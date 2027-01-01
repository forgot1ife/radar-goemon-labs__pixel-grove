window.pixelBatch("9261-16bit",[
function(){
const terr_pond_lily_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#211626");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = typeof v === "number" ? v : rgb(v);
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const DIRT = ["#402418", "#5e3622", "#7e4a2f", "#9e6340"];
  const GRASS = ["#1f4f28", "#337838", "#54a246", "#86c858", "#b4e070"];
  const WATER = ["#175282", "#1f74a8", "#369fd0", "#62c8ea", "#a0e8fa", "#ddfaff"];
  const STONE = ["#444656", "#666b7e", "#949aa8", "#c8ced8"];
  const PAD = ["#184e2b", "#2a7c3a", "#48a84a", "#7ad05c"];
  const FISH = ["#a82418", "#e84824", "#ff8438", "#ffd470"];

  function lilyPad(cx, cy, rx, ry, notchAng, bobY, t) {
    part(() => {
      const cyb = cy + bobY;
      for (let y = Math.ceil(cyb - ry - 1); y <= cyb + ry + 1; y++) {
        for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
          const dx = (x - cx) / rx, dy = (y - cyb) / ry;
          const r2 = dx * dx + dy * dy;
          if (r2 > 1) continue;
          let ang = Math.atan2(dy, dx) - notchAng;
          while (ang > Math.PI) ang -= TAU;
          while (ang < -Math.PI) ang += TAU;
          if (Math.abs(ang) < 0.36 && r2 > 0.04) continue;
          const l = 0.25 + 0.65 * Math.max(0, -0.45 * dx - 0.55 * dy + 0.55 * Math.sqrt(1 - r2));
          px(x, y, pick(PAD, l, x, y, 0.35));
          if (r2 > 0.72 && dy > 0.25) px(x, y, PAD[0]);
        }
      }
      // veins
      for (let k = -1; k <= 1; k++) {
        const a = notchAng + Math.PI + k * 0.9;
        line(cx, cyb, cx + Math.cos(a) * rx * 0.65, cyb + Math.sin(a) * ry * 0.65, PAD[1], 1);
      }
      px(cx, cyb, "#96e06a");
      if (Math.sin(t + notchAng) > 0.4) px(cx - 2, cyb - 1, "#b8f288");
    }, rgb("#12361f"));
  }

  function waterLily(cx, cy, bobY, phase) {
    const y0 = cy + bobY;
    const sway = Math.round(Math.sin(phase) * 0.5);
    part(() => {
      // outer shadow petals
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 0.25;
        oval(cx + Math.cos(a) * 3.8 + sway, y0 + Math.sin(a) * 2.5 + 0.3, 2.3, 1.5, "#d8b4c8");
      }
      // main white petals
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 0.2;
        oval(cx + Math.cos(a) * 3.0 + sway, y0 + Math.sin(a) * 1.9 - 0.4, 2.0, 1.4, i < 3 ? "#fff8fa" : "#f2dce8");
      }
      // inner upright petals
      for (let i = 0; i < 4; i++) {
        const a = i * TAU / 4 + 0.75;
        oval(cx + Math.cos(a) * 1.6 + sway, y0 + Math.sin(a) * 1.0 - 0.8, 1.2, 1.2, "#ffffff");
      }
      // golden stamen core
      oval(cx + sway, y0 - 0.8, 1.3, 1.0, "#ffaa24");
      px(cx + sway, y0 - 1.0, "#fff078");
    }, rgb("#4c283e"));
  }

  function goldfish(t) {
    // Swim along a calm oval path around the lily pads
    const ang = t;
    const fx = 34 + Math.cos(ang) * 13.5;
    const fy = 36 + Math.sin(ang) * 6.8;
    const vx = -Math.sin(ang) * 13.5;
    const vy = Math.cos(ang) * 6.8;
    const len = Math.hypot(vx, vy) || 1;
    const dx = vx / len, dy = vy / len;
    const nx = -dy, ny = dx;
    const wag = Math.sin(t * 6) * 2.1;

    // soft underwater shadow
    for (let s = -3; s <= 2; s++) {
      oval(fx + dx * s * 0.9, fy + dy * s * 0.65 + 2.2, 1.4, 0.8, "#166292");
    }
    // tail fin
    line(fx - dx * 3.5, fy - dy * 2.4, fx - dx * 6.8 + nx * (wag + 1.8), fy - dy * 4.2 + ny * (wag + 1.1), FISH[0], 1);
    line(fx - dx * 3.5, fy - dy * 2.4, fx - dx * 6.8 + nx * (wag - 1.8), fy - dy * 4.2 + ny * (wag - 1.1), FISH[1], 1);
    oval(fx - dx * 5.2 + nx * wag * 0.6, fy - dy * 3.2 + ny * wag * 0.4, 1.3, 1.0, FISH[2]);
    // side fins
    oval(fx + nx * 2.0, fy + ny * 1.4, 1.1, 0.7, FISH[2]);
    oval(fx - nx * 2.0, fy - ny * 1.4, 1.1, 0.7, FISH[1]);
    // body
    oval(fx - dx * 1.8, fy - dy * 1.2, 1.7, 1.3, FISH[1]);
    oval(fx + dx * 0.3, fy + dy * 0.2, 2.2, 1.6, FISH[2]);
    oval(fx + dx * 2.1, fy + dy * 1.3, 1.6, 1.2, FISH[2]);
    px(fx + dx * 1.0 - nx * 0.4, fy + dy * 0.6 - ny * 0.4, FISH[3]);
    px(fx + dx * 2.6 + nx * 0.5, fy + dy * 1.6 + ny * 0.3, "#211626");
  }

  function reed(bx, by, h, lean, t) {
    const sw = Math.sin(t + bx * 0.2) * 1.4;
    for (let k = 0; k <= h; k++) {
      const f = k / h;
      const x = bx + (lean + sw) * f * f;
      const y = by - k;
      px(x, y, f > 0.6 ? GRASS[3] : GRASS[1]);
      if (k < h * 0.55) px(x + 1, y, GRASS[0]);
    }
    const tx = bx + lean + sw, ty = by - h;
    // cattail head on taller reeds
    if (h >= 12) {
      oval(tx, ty + 2, 1.1, 2.1, "#5c2e1c");
      px(tx, ty + 1, "#8c4a2b");
    }
  }

  function flower(x, y, col) {
    px(x - 1, y, col); px(x + 1, y, col);
    px(x, y - 1, col); px(x, y + 1, col);
    px(x, y, "#ffd84c");
  }

  function scene(f) {
    const t = f / 48 * TAU;

    // 1. Earthen base rim & grassy island silhouette
    part(() => {
      // soil skirt
      oval(34, 41, 28, 17, (x, y) => {
        const dx = (x - 34) / 28, dy = (y - 41) / 17;
        const l = 0.25 + 0.55 * (-0.35 * dx - 0.55 * dy + 0.35);
        return pick(DIRT, l, x, y, 0.5);
      });
      // thick side soil striations
      for (let i = 0; i < 16; i++) {
        const a = Math.PI * 0.08 + i * Math.PI * 0.84 / 15;
        const sx = 34 + Math.cos(a) * 24, sy = 44 + Math.sin(a) * 11;
        px(sx, sy, DIRT[0]); px(sx + 1, sy + 1, DIRT[3]);
      }
      // top mossy meadow surface
      oval(34, 34, 28.2, 16.8, (x, y) => {
        const dx = (x - 34) / 28.2, dy = (y - 34) / 16.8;
        const noise = Math.sin(x * 0.7 + y * 0.4) * 0.08;
        const l = 0.22 + 0.78 * (-0.42 * dx - 0.55 * dy + 0.45) + noise;
        return pick(GRASS, l, x, y, 0.45);
      });
      // grassy overhang teeth over soil edge
      for (let a = 0.2; a < Math.PI - 0.2; a += 0.22) {
        const gx = 34 + Math.cos(a) * 26.8;
        const gy = 36 + Math.sin(a) * 15.8;
        oval(gx, gy + 1.2 + Math.sin(a * 5) * 0.8, 2.2, 1.8, GRASS[1]);
        px(gx - 0.5, gy - 0.2, GRASS[3]);
      }
    }, K);

    // 2. Recessed earthen bank edge around pond
    oval(34, 34, 22.8, 12.8, (x, y) => {
      const dy = (y - 34) / 12.8;
      return dy < 0 ? DIRT[0] : DIRT[2];
    });
    // sandy inner shore highlight on bottom half
    oval(34, 35.2, 22.0, 11.4, (x, y) => {
      const dy = (y - 35.2) / 11.4;
      if (dy < -0.25) return "#2d4c2c";
      return pick(["#7e6442", "#b09062", "#d8be88"], 0.35 + dy * 0.5, x, y, 0.4);
    });

    // 3. Pond water with depth gradient & shimmer
    oval(34, 35.5, 21.0, 10.7, (x, y) => {
      const dx = (x - 34) / 21.0, dy = (y - 35.5) / 10.7;
      const r = Math.hypot(dx, dy);
      const depth = 1 - r;
      const ripple = Math.sin(r * 13 - t * 2) * 0.08 + Math.sin(x * 0.35 + t) * 0.05;
      const l = 0.14 + depth * 0.52 - dy * 0.18 + ripple;
      return pick(WATER, l, x, y, 0.4);
    });

    // darker north water edge shadow under grass lip
    for (let x = 15; x <= 53; x++) {
      const dx = (x - 34) / 21.0;
      if (Math.abs(dx) >= 1) continue;
      const wy = Math.round(35.5 - Math.sqrt(1 - dx * dx) * 10.7);
      px(x, wy, WATER[0]);
      px(x, wy + 1, WATER[1]);
    }

    // 4. Underwater red goldfish
    goldfish(t);

    // 5. Soft concentric ripples & sparkling surface highlights
    const rip = (t / TAU * 2) % 1;
    const rx1 = 4 + rip * 10, ry1 = 2 + rip * 5;
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16;
      const px0 = Math.round(34 + Math.cos(a) * rx1), py0 = Math.round(36 + Math.sin(a) * ry1);
      if (rip < 0.75 && ((px0 - 34) / 19.5) ** 2 + ((py0 - 35.5) / 9.6) ** 2 < 1) {
        px(px0, py0, rip < 0.4 ? WATER[5] : WATER[4]);
      }
    }
    const glints = [
      [21, 31, 0.0], [44, 33, 1.8], [30, 42, 3.1], [48, 39, 4.5], [27, 38, 2.4]
    ];
    for (const [gx, gy, ph] of glints) {
      const v = Math.sin(t * 2 + ph);
      if (v > 0.35) {
        px(gx, gy, "#ffffff");
        px(gx - 1, gy, WATER[4]); px(gx + 1, gy, WATER[4]);
        if (v > 0.78) { px(gx, gy - 1, "#ffffff"); px(gx, gy + 1, "#ffffff"); }
      } else if (v > 0) {
        px(gx, gy, WATER[4]);
      }
    }

    // 6. Floating lily pads & blooming white flower
    const b1 = Math.sin(t) * 1.1;
    const b2 = Math.sin(t + 2.1) * 1.0;
    const b3 = Math.sin(t + 4.2) * 1.1;
    lilyPad(25, 36, 7.2, 4.2, 0.55, b1, t);
    lilyPad(43, 38, 6.4, 3.8, 2.65, b2, t);
    lilyPad(35, 31, 5.2, 3.1, -1.05, b3, t);
    waterLily(24, 34.5, b1, t);
    // small pink-white lily bud on right pad
    part(() => {
      oval(42, 36.2 + b2, 2.0, 2.2, "#ffdce8");
      oval(41.5, 35.6 + b2, 1.1, 1.4, "#ffffff");
      px(42, 37.8 + b2, "#387e3c");
    }, rgb("#4c283e"));

    // 7. Decorative bank rocks, reeds & wildflowers
    part(() => {
      oval(14, 29, 3.8, 2.7, (x, y) => pick(STONE, 0.35 - (y - 29) * 0.2 - (x - 14) * 0.1, x, y, 0.3));
      oval(18, 31.5, 2.3, 1.6, (x, y) => pick(STONE, 0.45 - (y - 31) * 0.25, x, y, 0.3));
    }, K);
    part(() => {
      oval(52, 41, 3.5, 2.3, (x, y) => pick(STONE, 0.4 - (y - 41) * 0.2 - (x - 52) * 0.12, x, y, 0.3));
      oval(48.5, 43.2, 1.9, 1.3, STONE[2]);
    }, K);

    // lush grass tufts & flowers
    const tufts = [[19, 44], [28, 47], [43, 47], [55, 33], [15, 36], [42, 22]];
    for (const [gx, gy] of tufts) {
      px(gx, gy - 1, GRASS[3]); px(gx - 1, gy, GRASS[2]); px(gx + 1, gy, GRASS[2]);
      px(gx - 2, gy - 1, GRASS[4]); px(gx + 2, gy - 1, GRASS[3]);
    }
    flower(21, 45, "#fff6f8");
    flower(54, 30, "#ffe46c");
    flower(45, 48, "#ffd2e0");

    // back reeds waving in breeze
    part(() => {
      reed(20, 24, 11, -2.5, t);
      reed(23, 22, 13, -0.5, t + 0.5);
      reed(26, 22, 9, 1.5, t + 1.0);
      reed(47, 23, 12, 1.5, t + 2.0);
      reed(50, 25, 10, 3.0, t + 2.5);
    }, K);

    // 8. Tiny sunlit sparkle over flower
    const sp = Math.sin(t * 2 + 0.7);
    if (sp > 0.72) {
      const sx = 29, sy = 28;
      px(sx, sy, "#fffde0");
      px(sx - 1, sy, "#ffe488"); px(sx + 1, sy, "#ffe488");
      px(sx, sy - 1, "#ffe488"); px(sx, sy + 1, "#ffe488");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_pond_lily_16bit;
},
function(){
const terr_cave_entrance_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#211626");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = typeof v === "number" ? v : rgb(v);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const ROCK = ["#36211a", "#563426", "#7a4c36", "#a46a4a", "#cf9468", "#e6ba8c"];
  const WARM = ["#6c341a", "#9c4e20", "#d47a28", "#f6b244", "#ffe488"];
  const MOSS = ["#215029", "#367c3a", "#5ea84a", "#98d462"];
  const PATH = ["#483022", "#6e4b34", "#986a48", "#c2946a"];
  const DARK = ["#0b0710", "#161020", "#261b34", "#3c2a4a"];

  function scene(f) {
    const t = f / 48 * TAU;
    const flick = 0.65 + 0.25 * Math.sin(t * 4) + 0.1 * Math.sin(t * 7 + 1.2);
    const tx = 50, ty = 43;

    // 1. Rocky ground plinth + dirt path emerging from cave
    part(() => {
      oval(34, 52, 26, 9, (x, y) => {
        const dx = (x - 34) / 26, dy = (y - 52) / 9;
        const l = 0.35 - 0.45 * dy - 0.2 * dx;
        return pick(ROCK, l, x, y, 0.5);
      });
      oval(34, 49, 26.5, 8.2, (x, y) => {
        const dx = (x - 34) / 26.5, dy = (y - 49) / 8.2;
        const distT = Math.hypot(x - tx, (y - ty) * 1.4);
        if (distT < 11 * flick) {
          return pick(WARM, 0.85 - distT / (12 * flick), x, y, 0.45);
        }
        return pick(PATH, 0.55 - 0.45 * dy - 0.2 * dx, x, y, 0.45);
      });
    }, K);

    // 2. Main craggy rocky mountain mound
    part(() => {
      const mtn = [
        [9, 49], [10, 38], [14, 28], [19, 19], [26, 13], [34, 10],
        [43, 12], [50, 18], [55, 27], [58, 37], [59, 48],
        [52, 51], [16, 51]
      ];
      poly(mtn, (x, y) => {
        const nx = (x - 33) / 25, ny = (y - 31) / 24;
        const ridge = Math.sin(x * 0.28 + Math.sin(y * 0.24) * 1.8) * 0.14
                    + Math.cos(y * 0.34 - x * 0.12) * 0.1;
        let l = 0.42 - 0.42 * nx - 0.38 * ny + ridge;
        const distT = Math.hypot(x - tx, y - (ty - 4));
        if (distT < 17 * flick && x > 32) {
          const glow = Math.max(0, 1 - distT / (18 * flick));
          if (glow > 0.32) return pick(WARM, Math.min(0.95, 0.25 + glow * 0.9), x, y, 0.45);
        }
        return pick(ROCK, l, x, y, 0.5);
      });

      // sculpted rock facet cracks
      line(18, 22, 23, 30, ROCK[0]);
      line(23, 30, 19, 39, ROCK[0]);
      line(19, 39, 15, 45, ROCK[1]);
      line(42, 16, 46, 25, ROCK[0]);
      line(46, 25, 49, 34, ROCK[1]);
      line(31, 14, 34, 20, ROCK[0]);
      line(27, 17, 29, 22, ROCK[4]);
      line(15, 29, 20, 25, ROCK[4]);
      line(35, 11, 39, 16, ROCK[4]);

      // overhanging moss & grass caps on top ridges
      const caps = [
        [27, 14, 7, 3.2], [35, 12.5, 8.5, 3.4], [43, 15, 6.2, 2.8], [21, 19.5, 5.2, 2.5]
      ];
      for (const [cx, cy, rx, ry] of caps) {
        oval(cx, cy, rx, ry, (x, y) => pick(MOSS, 0.45 - (y - cy) / ry * 0.45 - (x - cx) / rx * 0.25, x, y, 0.35));
      }
      // small hanging moss blades
      for (const [mx, my] of [[24, 17], [31, 16], [38, 16], [45, 18]]) {
        px(mx, my, MOSS[1]); px(mx, my + 1, MOSS[0]);
      }
    }, K);

    // 3. Stepped rocky arch stones around cave mouth
    const archStones = [
      [18, 46, 4.5, 3.2], [19, 40, 4.0, 3.0], [21, 34, 3.9, 3.0],
      [25, 28.5, 4.2, 3.0], [31, 26, 4.6, 2.9], [37, 26.5, 4.5, 2.9],
      [42, 30, 4.1, 3.0], [44.5, 36, 4.0, 3.2], [45, 43, 4.3, 3.4]
    ];
    for (let i = 0; i < archStones.length; i++) {
      const [sx, sy, rx, ry] = archStones[i];
      part(() => {
        oval(sx, sy, rx, ry, (x, y) => {
          const distT = Math.hypot(x - tx, y - (ty - 4));
          if (i >= 5 && distT < 15 * flick) {
            return pick(WARM, 0.78 - distT / (17 * flick), x, y, 0.35);
          }
          return pick(ROCK, 0.52 - (y - sy) / ry * 0.35 - (x - sx) / rx * 0.2, x, y, 0.35);
        });
      }, K);
    }

    // 4. Deep dark cave opening + hanging teeth + warm bounce inside right wall
    part(() => {
      oval(32, 42, 11.4, 13.8, (x, y) => {
        if (y > 49) return null;
        const dx = (x - 32) / 11.4, dy = (y - 42) / 13.8;
        const rim = Math.hypot(dx, dy);
        if (dx > 0.35 && rim > 0.65 && y < 48) {
          const d = Math.hypot(x - tx, y - (ty - 3));
          if (d < 16 * flick) return pick(WARM, Math.max(0.08, 0.52 - d / (24 * flick)), x, y, 0.5);
        }
        return pick(DARK, Math.max(0, (rim - 0.55) * 1.4 - 0.15 * dy), x, y, 0.45);
      });
      // rocky floor threshold stepping inside
      oval(32, 49.5, 11.0, 3.0, (x, y) => {
        const dx = (x - 32) / 11.0;
        if (dx > 0.2) return pick(WARM, 0.42 + dx * 0.35 * flick, x, y, 0.4);
        return pick(PATH, 0.35 + (dx + 1) * 0.2, x, y, 0.4);
      });
      // small stalactites hanging from arch top
      for (const [sx, sh] of [[26, 4], [31, 6], [37, 4]]) {
        for (let j = 0; j < sh; j++) {
          const w = Math.max(1, 2 - Math.floor(j / 2));
          rect(sx - Math.floor(w / 2), 29 + j, w, 1, j === sh - 1 ? ROCK[2] : DARK[3]);
        }
      }
      // cute faint sparkling eyes blinking deep inside cave once per loop
      const blink = f % 48;
      if (blink > 14 && blink < 32 && blink !== 23) {
        px(29, 39, "#ffe46c"); px(33, 39, "#ffe46c");
      }
    }, K);

    // 5. Little boulders and grass tufts at cave sides
    part(() => {
      oval(14, 48, 4.6, 3.2, (x, y) => pick(ROCK, 0.5 - (y - 48) * 0.2 - (x - 14) * 0.12, x, y, 0.3));
      oval(55, 49, 4.2, 2.8, (x, y) => pick(WARM, 0.55 - (y - 49) * 0.2 + (tx - x) * 0.04, x, y, 0.3));
    }, K);
    for (const [gx, gy] of [[18, 52], [11, 46], [56, 45], [46, 54]]) {
      px(gx, gy - 1, MOSS[3]); px(gx - 1, gy, MOSS[2]); px(gx + 1, gy, MOSS[1]);
    }

    // 6. Standing wooden torch beside entrance
    part(() => {
      // wooden post
      rect(tx - 1, ty, 3, 10, "#4a2a16");
      rect(tx - 1, ty, 1, 9, "#8a5632");
      rect(tx + 1, ty, 1, 9, "#361e10");
      // metal collar & flared cup
      rect(tx - 2, ty - 1, 5, 2, "#46485a");
      rect(tx - 2, ty - 1, 2, 1, "#8c94aa");
      rect(tx - 2, ty - 3, 5, 2, "#6c3c1e");
      px(tx - 1, ty - 3, "#a86430");
    }, K);

    // 7. Animated roaring torch flame & embers
    const sway = Math.sin(t * 4) * 1.4;
    const h = 7.5 + Math.sin(t * 6) * 1.5;
    // soft halo dots around flame
    for (let a = 0; a < 8; a++) {
      const ang = a * TAU / 8 + t;
      const rad = 5.5 + (flick * 2);
      const hx = Math.round(tx + Math.cos(ang) * rad);
      const hy = Math.round(ty - 6 + Math.sin(ang) * rad * 0.85);
      if ((f + a) % 3 === 0) px(hx, hy, "#ffba48");
    }
    part(() => {
      oval(tx, ty - 5.5, 3.6, 3.4, "#d83c18");
      oval(tx + sway * 0.4, ty - 5.5 - h * 0.25, 2.8, 3.2, "#ff781c");
      oval(tx + sway * 0.8, ty - 6 - h * 0.52, 1.7, 2.4, "#ff9e24");
      oval(tx + sway * 0.2, ty - 5.2, 2.0, 2.2, "#ffd84c");
      oval(tx, ty - 4.7, 1.1, 1.3, "#fffde0");
    }, rgb("#58180c"));

    // rising spark embers
    for (let i = 0; i < 3; i++) {
      const p = ((f / 48) + i / 3) % 1;
      const ex = tx + Math.sin(p * TAU * 2 + i * 2) * 3.5;
      const ey = ty - 9 - p * 14;
      if (p < 0.85) px(ex, ey, p < 0.4 ? "#fff080" : "#ff7e28");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_cave_entrance_16bit;
},
function(){
const terr_wheat_field_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#211626");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = typeof v === "number" ? v : rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 1), y0 = Math.max(3, by0 - 1);
    const x1 = Math.min(N - 4, bx1 + 1), y1 = Math.min(N - 4, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const SOIL = ["#3a2012", "#5c341e", "#804e2c", "#a46a3e"];
  const GRASS = ["#245828", "#3e8636", "#6ab246", "#a2d65e"];
  const WOOD = ["#4a2818", "#744428", "#a4663e", "#ca8b5a"];
  const WHEAT = ["#6b3c0a", "#9c5e12", "#cc8a1c", "#ecb932", "#ffdf64", "#fff6b0"];

  function drawStalk(bx, by, h, wave, depth) {
    const sway = wave * (h / 14);
    const tipX = bx + sway;
    const tipY = by - h;
    const base = depth; // 0 = darker back row, 1 = mid, 2 = bright front
    line(bx, by, tipX, tipY, WHEAT[base]);
    line(bx + 1, by - 1, tipX + 0.5, tipY + 1, WHEAT[Math.min(4, base + 1)]);
    // drooping slender golden wheat head made of beaded kernels
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const hx = bx + sway * (0.58 + 0.42 * f) + (f > 0.6 ? 0.6 : 0);
      const hy = by - h * (0.55 + 0.45 * f);
      const hi = Math.min(5, base + 2 + (wave > 0.9 ? 1 : 0) + (k >= 3 ? 1 : 0));
      px(hx - 1, hy, WHEAT[Math.max(0, hi - 2)]);
      px(hx, hy, WHEAT[Math.max(1, hi - 1)]);
      px(hx + 1, hy - 0.3, WHEAT[hi]);
    }
    px(tipX + (sway > 0 ? 1 : 0), tipY - 1, WHEAT[Math.min(5, base + 3)]);
  }

  function scene(f) {
    const t = f / 48 * TAU;

    // 1. Tilled earth diorama plinth with grass lip
    part(() => {
      poly([[9, 46], [59, 46], [54, 56], [14, 56]], (x, y) => {
        const l = 0.6 - (y - 46) * 0.055 + Math.sin(x * 0.45) * 0.08;
        return pick(SOIL, l, x, y, 0.45);
      });
      for (const [sx, sy] of [[20, 52], [32, 53], [45, 51], [26, 49]]) {
        px(sx, sy, SOIL[0]); px(sx + 1, sy, SOIL[3]);
      }
      poly([[16, 31], [52, 31], [59, 46], [9, 46]], (x, y) => {
        const furrow = Math.sin((y - 31) * 1.6) * 0.25;
        return pick(SOIL, 0.44 + furrow, x, y, 0.42);
      });
      line(16, 31, 52, 31, GRASS[2]);
      for (let x = 10; x <= 58; x += 2) {
        px(x, 46, GRASS[x % 4 === 0 ? 3 : 2]);
        if (x % 6 === 0) px(x + 1, 47, GRASS[1]);
      }
    }, K);

    // 2. Visible rustic wooden split-rail fence rising behind wheat
    part(() => {
      rect(17, 16, 34, 2, WOOD[1]);
      rect(17, 16, 34, 1, WOOD[3]);
      rect(17, 22, 34, 2, WOOD[1]);
      rect(17, 22, 34, 1, WOOD[2]);
      for (const px0 of [18, 29, 39, 50]) {
        rect(px0 - 1, 13, 3, 18, WOOD[1]);
        rect(px0 - 1, 13, 1, 17, WOOD[3]);
        rect(px0 + 1, 13, 1, 17, WOOD[0]);
        px(px0, 12, WOOD[3]);
      }
    }, K);

    // 3. Layered rows of golden wheat with clear row-by-row depth outlines!
    const rows = [
      { y: 31, x0: 16, x1: 52, n: 10, h: 10, d: 0, edge: "#3d2208" },
      { y: 35, x0: 14, x1: 54, n: 11, h: 11, d: 1, edge: "#4a280a" },
      { y: 39, x0: 12, x1: 56, n: 12, h: 11, d: 1, edge: "#522b08" },
      { y: 44, x0: 10, x1: 58, n: 13, h: 12, d: 2, edge: "#4c2606" }
    ];
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      part(() => {
        for (let i = 0; i < row.n; i++) {
          const xf = i / (row.n - 1);
          const x = row.x0 + (row.x1 - row.x0) * xf + ((i * 7 + r * 3) % 3 - 1) * 0.5;
          const wave = Math.sin(x * 0.16 - t * 2 + r * 0.5) * 1.9 + 1.0;
          drawStalk(x, row.y, row.h + ((i + r) % 2) * 1.5, wave, row.d);
        }
      }, rgb(row.edge));
    }

    // 4. Foreground grass blades & bright red field poppies
    for (const [gx, gy] of [[14, 48], [26, 48], [43, 48], [53, 48]]) {
      px(gx, gy - 1, GRASS[3]); px(gx - 1, gy, GRASS[2]); px(gx + 1, gy, GRASS[1]);
    }
    for (const [fx, fy] of [[17, 46], [46, 46]]) {
      part(() => {
        px(fx, fy + 1, GRASS[1]);
        px(fx - 1, fy, "#d82828"); px(fx + 1, fy, "#d82828");
        px(fx, fy - 1, "#ff5840"); px(fx, fy, "#ffaa30");
      }, K);
    }

    // 5. Drifting sunlit chaff sparkles
    for (let i = 0; i < 4; i++) {
      const p = ((f / 48) + i * 0.25) % 1;
      const mx = 14 + p * 40;
      const my = 15 + i * 4.5 + Math.sin(p * TAU * 2 + i) * 2.0;
      px(mx, my, p > 0.3 && p < 0.7 ? "#fff8c4" : "#ffd85c");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_wheat_field_16bit;
},
function(){
const terr_cherry_hill_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#211626");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = typeof v === "number" ? v : rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const GRASS = ["#1e4d28", "#327838", "#5ca846", "#90d25e", "#c4ec78"];
  const SOIL = ["#422618", "#683c24", "#8e5534"];
  const BARK = ["#2c1816", "#4c2a22", "#724032", "#9a5c44"];
  const SAKURA = ["#8c325a", "#be5482", "#e884ac", "#ffb2cc", "#ffd6e4", "#fff4f8"];

  function blossomCluster(cx, cy, rx, ry, sw) {
    const sub = [
      [-rx * 0.45, ry * 0.16, rx * 0.52, ry * 0.48],
      [rx * 0.48, ry * 0.14, rx * 0.50, ry * 0.46],
      [-rx * 0.12, -ry * 0.34, rx * 0.56, ry * 0.5],
      [rx * 0.28, -ry * 0.22, rx * 0.48, ry * 0.46],
      [0, ry * 0.08, rx * 0.62, ry * 0.52]
    ];
    for (const [ox, oy, sx, sy] of sub) {
      const px0 = cx + ox + sw, py0 = cy + oy;
      oval(px0, py0, sx, sy, (x, y) => {
        const dx = (x - px0) / sx, dy = (y - py0) / sy;
        const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        const bump = Math.sin(x * 1.1 + y * 0.8) * 0.08;
        const l = 0.2 + 0.8 * Math.max(0, -0.45 * dx - 0.55 * dy + 0.6 * z) + bump;
        return pick(SAKURA, l, x, y, 0.45);
      });
    }
    // tiny flower dot highlights
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4;
      const fx = Math.round(cx + sw + Math.cos(a) * rx * 0.5);
      const fy = Math.round(cy + Math.sin(a) * ry * 0.42 - 1);
      px(fx, fy, i % 2 ? "#ffffff" : "#ffe4ee");
    }
  }

  function scene(f) {
    const t = f / 48 * TAU;
    const sw = Math.sin(t) * 1.3;

    // 1. Lush rounded spring hill with earthy bottom lip
    part(() => {
      // earthy base under curve
      oval(34, 52, 26.5, 7.5, (x, y) => pick(SOIL, 0.35 - (y - 52) * 0.12 - (x - 34) * 0.01, x, y, 0.4));
      // grassy hill dome
      oval(34, 50, 26.8, 12.2, (x, y) => {
        if (y > 55) return null;
        const dx = (x - 34) / 26.8, dy = (y - 50) / 12.2;
        const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        const l = 0.18 + 0.82 * Math.max(0, -0.35 * dx - 0.6 * dy + 0.55 * z);
        // subtle tree cast shadow on hill top
        if (Math.hypot((x - 35) / 12, (y - 43) / 4.5) < 1) {
          return pick(GRASS, Math.max(0, l - 0.25), x, y, 0.4);
        }
        return pick(GRASS, l, x, y, 0.45);
      });
      // small grass edge scallops along underside
      for (let x = 10; x <= 58; x += 4) {
        const dy = Math.sqrt(Math.max(0, 1 - ((x - 34) / 26.8) ** 2));
        oval(x, 51 + dy * 4, 2.5, 1.4, GRASS[1]);
      }
      // scattered fallen pink sakura petals on hill grass
      const fallen = [
        [20, 47], [24, 49], [29, 46], [39, 45], [44, 48], [48, 50],
        [33, 51], [15, 51], [41, 52], [27, 52], [51, 46], [22, 44]
      ];
      for (let i = 0; i < fallen.length; i++) {
        const [fx, fy] = fallen[i];
        px(fx, fy, i % 3 === 0 ? "#fff0f6" : "#ffaac8");
        if (i % 2 === 0) px(fx + 1, fy, "#e87ca4");
      }
      // tiny grass blades & white daisy dots
      for (const [gx, gy] of [[16, 48], [46, 44], [52, 51], [23, 53]]) {
        px(gx, gy - 1, GRASS[4]); px(gx - 1, gy, GRASS[3]);
      }
    }, K);

    // 2. Back shadow canopy puff behind trunk
    part(() => {
      blossomCluster(34, 28, 17, 10, sw * 0.65);
    }, rgb("#5e1e3a"));

    // 3. Stout gnarled cherry tree trunk & spreading branches
    part(() => {
      // roots curving onto hill
      line(33, 40, 26, 45, BARK[0], 3);
      line(35, 40, 42, 45, BARK[0], 3);
      line(32, 39, 27, 44, BARK[2], 2);
      line(35, 39, 40, 44, BARK[1], 2);
      // trunk core
      for (let y = 26; y <= 43; y++) {
        const w = 3.2 + (y - 26) * 0.14;
        const cx = 34 + Math.sin((y - 26) * 0.25) * 1.1;
        oval(cx, y, w, 1.5, (x) => {
          const u = (x - cx) / w;
          return pick(BARK, 0.52 - u * 0.45, x, y, 0.3);
        });
      }
      // curving branches into blossom clouds
      line(33, 30, 22 + sw * 0.6, 25, BARK[1], 3);
      line(35, 29, 46 + sw * 0.6, 24, BARK[0], 3);
      line(34, 27, 33 + sw * 0.8, 19, BARK[2], 2);
    }, K);

    // 4. Layered full-bloom sakura canopy puffs
    part(() => {
      blossomCluster(20, 24, 10.5, 8.2, sw * 0.8);
      blossomCluster(47, 23, 10.5, 8.0, sw * 0.85);
      blossomCluster(34, 16, 13.5, 9.8, sw);
      blossomCluster(29, 21, 9.5, 7.2, sw * 0.9);
      blossomCluster(40, 20, 9.0, 7.0, sw * 0.9);
    }, rgb("#5e1e3a"));

    // 5. Drifting cherry petals fluttering down diagonally
    for (let i = 0; i < 8; i++) {
      const p = ((f / 48) + i / 8) % 1;
      const sx = 14 + (i * 19) % 36;
      const x = sx + Math.sin(p * TAU * 2 + i) * 3.8 + p * 8;
      const y = 18 + p * 36;
      if (x > 6 && x < 62 && y > 6 && y < 60) {
        const col = i % 2 === 0 ? "#ffd4e4" : "#fff4f8";
        px(x, y, col);
        if (Math.cos(p * TAU * 3 + i) > 0) px(x + 1, y, "#e884ac");
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_cherry_hill_16bit;
},
function(){
const bg_blue_sky_clouds_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const X0 = 5, Y0 = 7, W = 58, H = 54, R = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const cache = {};

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#211626");

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (!mask[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    main[i] = typeof v === "number" ? v : rgb(v);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function border() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const SKY = ["#1454b8", "#2478da", "#42a2f0", "#76c8fc", "#b4e8ff", "#dcf7ff"];
  const CLOUD = ["#668ec2", "#94bce4", "#c8dff6", "#eaf4ff", "#ffffff"];
  const HILL = ["#225832", "#3a8442", "#6ab252", "#9ad86a"];

  function puff(cx, cy, rx, ry, bias = 0) {
    oval(cx, cy, rx, ry, (x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
      const l = 0.16 + bias + 0.88 * Math.max(0, -0.5 * dx - 0.62 * dy + 0.54 * z);
      return pick(CLOUD, l, x, y, 0.42);
    });
  }

  function scene(f) {
    const t = f / 48 * TAU;
    const drift = Math.sin(t) * 2.0;
    const drift2 = Math.sin(t + 1.8) * 2.8;

    // 1. Vivid summer sky gradient
    for (let y = Y0; y < Y0 + H; y++) {
      const v = (y - Y0) / (H - 1);
      for (let x = X0; x < X0 + W; x++) {
        px(x, y, pick(SKY, v * 0.95 + 0.02, x, y, 0.7));
      }
    }

    // 2. Radiant sun peeking at upper left with crisp golden rays
    const sx = 15, sy = 17;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2);
    for (let a = 0; a < 8; a++) {
      const ang = a * TAU / 8 + t * 0.5;
      const len = 8.0 + (a % 2 === 0 ? 3.5 : 1.5) + pulse * 1.8;
      for (let r = 6.0; r <= len; r++) {
        px(sx + Math.cos(ang) * r, sy + Math.sin(ang) * r, r > len - 1.5 ? "#d8f4ff" : "#ffea92");
      }
    }
    oval(sx, sy, 5.2, 5.2, "#ffd966");
    oval(sx, sy, 4.0, 4.0, "#fff4b0");
    oval(sx - 0.8, sy - 0.8, 2.6, 2.6, "#ffffff");

    // 3. Distant wispy cloud on left
    const lx = 13 + drift2;
    puff(lx, 32, 6.2, 3.2, -0.05);
    puff(lx + 4.4, 30.2, 4.6, 2.8, 0.04);
    puff(lx - 4.0, 32.5, 3.8, 2.2, -0.08);

    // 4. Grand organic billowing cumulonimbus cloud (rounded puffy base, NO flat box!)
    const cx = 37 + drift;
    // soft billowing lavender-blue shadow underbelly puffs
    puff(cx - 14, 46, 8.5, 5.0, -0.26);
    puff(cx + 12, 46, 9.0, 5.2, -0.28);
    puff(cx - 2, 47, 10.5, 5.5, -0.24);
    puff(cx + 5, 45, 8.2, 4.8, -0.2);
    // mid billowing cauliflower volume
    puff(cx - 12, 40, 10.0, 7.2, -0.04);
    puff(cx + 12, 39, 10.8, 8.0, -0.08);
    puff(cx - 1, 37, 11.4, 8.8, 0.02);
    puff(cx - 8, 30, 8.8, 7.4, 0.06);
    puff(cx + 9, 28, 9.5, 8.0, 0.0);
    puff(cx + 1, 21, 10.2, 9.0, 0.12);
    // bright sunlit snowy crown caps
    oval(cx - 1.5, 16.5, 6.8, 5.4, "#ffffff");
    oval(cx - 7, 25.5, 5.2, 4.0, "#ffffff");
    oval(cx + 5.5, 23.5, 4.8, 3.8, "#f8fbff");
    oval(cx - 13, 35.5, 5.4, 3.8, "#ffffff");

    // 5. Lush layered summer hills with bright crest rim
    oval(19, 61, 24, 9.0, (x, y) => pick(HILL, 0.55 - (y - 52) * 0.08 + Math.sin(x * 0.4) * 0.08, x, y, 0.35));
    oval(49, 62, 23, 9.2, (x, y) => pick(HILL, 0.48 - (y - 53) * 0.08 + Math.cos(x * 0.35) * 0.08, x, y, 0.35));
    // sunlit grassy top ridge edge
    for (let x = X0; x < X0 + W; x++) {
      for (let y = 51; y < 56; y++) {
        if (main[y * N + x] === rgb(HILL[2]) && main[(y - 1) * N + x] !== rgb(HILL[2]) && main[(y - 1) * N + x] !== rgb(HILL[3])) {
          px(x, y, HILL[3]);
          break;
        }
      }
    }

    // 6. Small drifting foreground cloudlet
    const fx = ((f * 58 / 48) % 72) - 4;
    if (fx > 4 && fx < 62) {
      puff(fx, 49, 5.6, 2.5, 0.0);
      puff(fx + 3.4, 48.2, 3.8, 2.2, 0.08);
    }

    // 7. Crisp sky glints
    for (const [gx, gy, ph] of [[25, 13, 0.0], [54, 15, 2.1], [10, 25, 4.0]]) {
      const v = Math.sin(t * 2 + ph);
      if (v > 0.65) {
        px(gx, gy, "#ffffff");
        px(gx - 1, gy, "#c4f0ff"); px(gx + 1, gy, "#c4f0ff");
        px(gx, gy - 1, "#c4f0ff"); px(gx, gy + 1, "#c4f0ff");
      }
    }

    border();
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_blue_sky_clouds_16bit;
},
function(){
const bg_rainy_city_window_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const X0 = 5, Y0 = 7, W = 58, H = 54, R = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const cache = {};

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#211626");

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (!mask[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    main[i] = typeof v === "number" ? v : rgb(v);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function border() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const SKY = ["#2c3c54", "#3d5370", "#556e8e", "#7690ae", "#9ab2ca"];
  const WOOD = ["#3d2318", "#613924", "#8a5436", "#b87a52"];
  const CLAY = ["#6c2d20", "#a84a32", "#d8704a", "#f29c6e"];
  const LEAF = ["#1e4f2b", "#327c3e", "#5eb252", "#96dc6c"];

  const towers = [
    [9, 32, 9, "#36465e"], [17, 25, 8, "#2c3c52"], [24, 34, 7, "#3e506a"],
    [32, 22, 9, "#2d3c54"], [40, 29, 8, "#3a4b64"], [47, 26, 9, "#304058"],
    [55, 35, 7, "#3d4f6a"]
  ];

  function scene(f) {
    const t = f / 48 * TAU;

    // 1. Overcast rainy sky outside the glass
    for (let y = Y0; y < 50; y++) {
      const v = (y - Y0) / 43;
      for (let x = X0; x < X0 + W; x++) {
        px(x, y, pick(SKY, v, x, y, 0.7));
      }
    }
    // soft misty rainclouds drifting slowly
    const cd = Math.sin(t) * 2.0;
    for (const [cx, cy, rx, ry] of [[20 + cd, 15, 11, 5], [44 + cd, 14, 13, 5.5], [32 - cd, 19, 10, 4]]) {
      oval(cx, cy, rx, ry, (x, y) => pick(["#28364c", "#3a4e68", "#4e6480"], 0.45 + (y - cy) / ry * 0.4, x, y, 0.45));
    }

    // 2. Distant blurred city skyline silhouette + dim glowing apartment squares
    for (const [tx, ty, tw, col] of towers) {
      rect(tx, ty, tw, 50 - ty, col);
      // subtle top rim
      rect(tx, ty, tw, 1, "#5c7492");
      // tiny soft blurred apartment lights
      for (let ry = ty + 3; ry < 47; ry += 4) {
        for (let rx = tx + 2; rx < tx + tw - 2; rx += 3) {
          if ((rx * 5 + ry * 3) % 7 < 2) {
            const dim = Math.sin(t + rx + ry) > 0.2 ? "#e8d290" : "#9cb2c8";
            px(rx, ry, dim); px(rx + 1, ry, dim);
          }
        }
      }
    }
    // soft rain mist veil at lower city edge
    for (let y = 40; y < 50; y++) {
      for (let x = X0; x < X0 + W; x++) {
        if ((x + y) % 2 === 0 && y > 43) px(x, y, "#7a92aa");
      }
    }

    // 3. Soft diagonal rain streaks & glistening glass reflection
    for (let i = 0; i < 14; i++) {
      const rx = 8 + ((i * 17 + Math.floor(f * 0.6)) % 50);
      const ry = 8 + ((i * 23 + f * 3) % 40);
      if (ry < 46) {
        line(rx, ry, rx - 1, ry + 3, "#a8c6de");
      }
    }
    // soft diagonal glass sheen bands
    for (let k = -4; k <= 4; k++) {
      line(18 + k, 11, 10 + k, 32, k === 0 ? "#b8d6ea" : "#98b8d2");
    }

    // 4. Sliding raindrops trickling down the glass pane
    for (let i = 0; i < 7; i++) {
      const p = ((f / 48) + i * 0.17) % 1;
      const dx = 13 + (i * 19) % 42;
      const dy = 10 + p * 37;
      if (dy < 47) {
        // faint vertical streak trail
        for (let s = 1; s <= 5; s++) {
          if (dy - s > 9) px(dx, dy - s, s <= 2 ? "#c2dff0" : "#88a6c0");
        }
        // rounded gleaming drop bead
        px(dx, dy, "#f2faff");
        px(dx, dy + 1, "#c8e4f6");
        px(dx - 1, dy + 1, "#6c88a6");
      }
    }

    // 5. Cozy dark-wood casement frame & muntin cross bars
    // vertical center bar
    rect(32, Y0, 4, 42, WOOD[1]);
    rect(32, Y0, 1, 42, WOOD[3]);
    rect(35, Y0, 1, 42, WOOD[0]);
    // horizontal bar
    rect(X0, 29, W, 3, WOOD[1]);
    rect(X0, 29, W, 1, WOOD[3]);
    rect(X0, 31, W, 1, WOOD[0]);
    // outer side frame posts
    rect(X0, Y0, 4, 42, WOOD[1]);
    rect(X0 + 3, Y0, 1, 42, WOOD[0]);
    rect(X0 + W - 4, Y0, 4, 42, WOOD[1]);
    rect(X0 + W - 4, Y0, 1, 42, WOOD[3]);
    // top inner header rail
    rect(X0, Y0, W, 4, WOOD[1]);
    rect(X0, Y0 + 3, W, 1, WOOD[0]);

    // 6. Warm cozy wooden sill at bottom
    rect(X0, 49, W, 2, WOOD[3]);
    rect(X0, 51, W, 10, (x, y) => pick(WOOD, 0.52 - (y - 51) * 0.05, x, y, 0.3));
    rect(X0, 50, W, 1, "#d8a074");
    rect(X0, 52, W, 1, WOOD[0]);

    // 7. Cute little terracotta potted plant sitting on the sill
    const px0 = 46, py0 = 49;
    // shadow on sill
    oval(px0 + 1, py0 + 2.2, 6, 1.4, WOOD[0]);
    // terracotta pot
    rect(px0 - 4, py0 - 6, 8, 7, CLAY[1]);
    rect(px0 - 4, py0 - 6, 3, 7, CLAY[2]);
    rect(px0 - 3, py0 - 6, 1, 6, CLAY[3]);
    rect(px0 + 2, py0 - 6, 2, 7, CLAY[0]);
    // pot lip rim
    rect(px0 - 5, py0 - 8, 10, 3, CLAY[2]);
    rect(px0 - 5, py0 - 8, 4, 1, CLAY[3]);
    rect(px0 - 5, py0 - 5, 10, 1, CLAY[0]);
    // pot outline accent
    line(px0 - 5, py0 - 8, px0 - 5, py0 - 6, K);
    line(px0 + 4, py0 - 8, px0 + 4, py0 - 6, K);
    // dark soil line
    rect(px0 - 3, py0 - 8, 6, 1, "#2a1610");
    // cute green sprout leaves gently swaying
    const sw = Math.sin(t) * 0.6;
    oval(px0 - 2.5 + sw, py0 - 11.5, 2.5, 1.7, LEAF[2]);
    px(px0 - 3 + sw, py0 - 12, LEAF[3]);
    oval(px0 + 2.5 + sw, py0 - 12.2, 2.7, 1.8, LEAF[1]);
    px(px0 + 2 + sw, py0 - 13, LEAF[3]);
    line(px0, py0 - 8, px0 + sw, py0 - 14.5, LEAF[0]);
    oval(px0 + sw * 1.2, py0 - 15.2, 2.0, 2.3, LEAF[2]);
    px(px0 + sw * 1.2, py0 - 16.5, LEAF[3]);

    // tiny glistening bead on inner left frame edge
    px(10, 48, Math.sin(t * 2) > 0.3 ? "#ffffff" : "#9cc2dc");

    border();
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_rainy_city_window_16bit;
},
function(){
const bg_night_city_lights_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const X0 = 5, Y0 = 7, W = 58, H = 54, R = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const cache = {};

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#161020");

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (!mask[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    main[i] = typeof v === "number" ? v : rgb(v);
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
  function border() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const SKY = ["#0b0c22", "#141638", "#202454", "#322f6c", "#4c3e80"];
  const LITS = ["#ffe87c", "#ffb65c", "#7ee8ff", "#ff96bc", "#b8ffd6"];

  const backBld = [
    [6, 34, 8], [13, 28, 9], [23, 30, 10], [34, 24, 9], [44, 31, 8], [52, 27, 10]
  ];
  const frontBld = [
    [5, 39, 9, 0], [13, 33, 8, 1], [20, 41, 7, 0], [26, 29, 10, 2],
    [35, 36, 8, 0], [42, 32, 9, 1], [50, 38, 8, 0], [57, 34, 7, 0]
  ];

  const stars = [
    [11, 13, 0.0], [18, 19, 1.4], [25, 11, 2.7], [31, 17, 3.8],
    [38, 12, 0.8], [43, 21, 4.9], [14, 24, 2.0], [56, 23, 3.1], [29, 23, 5.5]
  ];

  function scene(f) {
    const t = f / 48 * TAU;

    // 1. Deep indigo night sky gradient
    for (let y = Y0; y < 53; y++) {
      const v = (y - Y0) / 46;
      for (let x = X0; x < X0 + W; x++) {
        px(x, y, pick(SKY, v, x, y, 0.72));
      }
    }

    // 2. Twinkling stars
    for (const [sx, sy, ph] of stars) {
      const v = Math.sin(t * 2 + ph);
      if (v > 0.55) {
        px(sx, sy, "#ffffff");
        px(sx - 1, sy, "#a8c6ff"); px(sx + 1, sy, "#a8c6ff");
        px(sx, sy - 1, "#a8c6ff"); px(sx, sy + 1, "#a8c6ff");
      } else if (v > -0.2) {
        px(sx, sy, "#dce8ff");
      } else {
        px(sx, sy, "#6a7ab4");
      }
    }

    // 3. Glowing crescent moon at upper right
    const mx = 50, my = 16;
    oval(mx, my, 8.2, 8.2, (x, y) => {
      const d = Math.hypot(x - mx, y - my);
      if (d > 6.5 && (x + y) % 2 === 0) return null;
      return d > 6.5 ? "#2e326e" : "#403c7c";
    });
    for (let y = my - 6; y <= my + 6; y++) {
      for (let x = mx - 6; x <= mx + 6; x++) {
        const d1 = Math.hypot(x - mx, y - my);
        const d2 = Math.hypot(x - (mx - 2.6), y - (my - 1.2));
        if (d1 <= 5.6 && d2 > 4.6) {
          px(x, y, d1 < 4.5 ? "#fff6c4" : "#ffd868");
        }
      }
    }
    px(mx + 2, my + 2, "#fffce0");

    // 4. Distant hazy indigo skyline
    for (const [bx, by, bw] of backBld) {
      rect(bx, by, bw, 53 - by, "#1c1f42");
      rect(bx, by, bw, 1, "#3a4072");
      for (let wy = by + 3; wy < 50; wy += 4) {
        for (let wx = bx + 2; wx < bx + bw - 1; wx += 3) {
          if ((wx * 7 + wy * 3) % 5 === 0) {
            px(wx, wy, Math.sin(t + wx * 0.8 + wy) > 0.3 ? "#ffd884" : "#6c78aa");
          }
        }
      }
    }

    // 5. Foreground dark navy skyscrapers + colorful lit apartments
    for (const [bx, by, bw, roof] of frontBld) {
      rect(bx, by, bw, 53 - by, "#0d0f22");
      rect(bx, by, 1, 53 - by, "#262c54");
      rect(bx, by, bw, 1, "#3e467c");
      // antenna spire & blinking red beacon
      if (roof > 0) {
        const ax = bx + Math.floor(bw / 2);
        rect(ax, by - 5, 1, 5, "#464e7c");
        if (roof === 2) rect(ax - 1, by - 2, 3, 2, "#242848");
        px(ax, by - 6, Math.sin(t * 2 + bx) > 0.0 ? "#ff4458" : "#6e1c28");
      }
      // colorful sparkling panes
      for (let wy = by + 3; wy < 51; wy += 3) {
        for (let wx = bx + 2; wx < bx + bw - 2; wx += 3) {
          const h = (wx * 13 + wy * 7) % 11;
          if (h < 5) {
            const col = LITS[h];
            const lit = Math.sin(t + wx * 0.9 + wy * 0.7) > -0.45;
            if (lit) {
              px(wx, wy, col);
              px(wx + 1, wy, col);
            } else {
              px(wx, wy, "#242a4e");
            }
          }
        }
      }
    }

    // 6. Dark bay harbor edge reflecting shimmering city lights
    rect(X0, 53, W, 8, "#0e122c");
    rect(X0, 53, W, 1, "#444c84");
    for (let ry = 55; ry < 61; ry++) {
      for (let rx = X0 + 2; rx < X0 + W - 2; rx++) {
        const hash = (rx * 11 + ry * 5) % 17;
        if (hash < 4) {
          const shift = Math.round(Math.sin(t * 2 + ry * 0.9 + rx * 0.2));
          px(rx + shift, ry, LITS[(hash + (rx % 2)) % LITS.length]);
        }
      }
    }

    border();
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_night_city_lights_16bit;
},
function(){
const bg_underwater_sea_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const X0 = 5, Y0 = 7, W = 58, H = 54, R = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const cache = {};

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#121a2e");

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (!mask[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    main[i] = typeof v === "number" ? v : rgb(v);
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function border() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const SEA = ["#0c3872", "#145ca0", "#1e88cc", "#36b6e8", "#78e0fa", "#cbf8ff"];
  const SAND = ["#684c30", "#9c7848", "#ceaa6c", "#f0d494"];
  const KELP = ["#104436", "#1d7448", "#3ca85c", "#74da74"];
  const CORAL = ["#6c1a3c", "#b83052", "#ec5c72", "#ff9ca8"];
  const CORAL2 = ["#6c3416", "#bc6424", "#f09a38", "#ffd46c"];

  function drawKelp(bx, by, h, ph, t) {
    for (let k = 0; k < h; k++) {
      const f = k / h;
      const sx = bx + Math.sin(t * 1.0 + f * 3.5 + ph) * (1.2 + f * 2.2);
      const sy = by - k;
      px(sx, sy, f > 0.6 ? KELP[3] : KELP[2]);
      px(sx - 1, sy, KELP[1]);
      if (k % 5 === 2 && k > 2) {
        const dir = ((k / 5) | 0) % 2 === 0 ? 1 : -1;
        oval(sx + dir * 2.4, sy - 0.5, 2.0, 1.0, dir > 0 ? KELP[2] : KELP[1]);
        px(sx + dir * 3, sy - 1, KELP[3]);
      }
    }
  }

  function fish(x, y, dir, col, hi) {
    oval(x, y, 2.4, 1.4, col);
    px(x + dir * 0.5, y - 0.6, hi);
    px(x + dir * 1.6, y - 0.2, "#121a2e");
    line(x - dir * 2.4, y, x - dir * 4.2, y - 1.4, col, 1);
    line(x - dir * 2.4, y, x - dir * 4.2, y + 1.4, col, 1);
  }

  function scene(f) {
    const t = f / 48 * TAU;

    // 1. Deep ocean blue gradient with sunlit god-rays
    for (let y = Y0; y < Y0 + H; y++) {
      const v = (y - Y0) / (H - 1);
      for (let x = X0; x < X0 + W; x++) {
        let l = 0.92 - v * 0.92;
        // shimmering sunbeam shafts descending from top
        const rayU = (x - 10) - (y - Y0) * 0.34;
        const r1 = Math.max(0, 1 - Math.abs(rayU - (8 + Math.sin(t) * 2.2)) / 6.5);
        const r2 = Math.max(0, 1 - Math.abs(rayU - (25 + Math.sin(t + 2.0) * 2.5)) / 7.5);
        const r3 = Math.max(0, 1 - Math.abs(rayU - (42 + Math.sin(t + 4.1) * 2.0)) / 5.5);
        const beam = Math.max(r1, r2, r3) * Math.max(0, 1 - v * 0.72);
        if (beam > 0.3) l += beam * 0.32;
        px(x, y, pick(SEA, l, x, y, 0.7));
      }
    }

    // sunlit rippling surface crest near top edge
    for (let x = X0; x < X0 + W; x++) {
      const wave = Math.sin(x * 0.25 + t * 2) * 1.1;
      px(x, Y0 + 2 + wave, SEA[5]);
      if ((x + f) % 3 !== 0) px(x, Y0 + 3 + wave, SEA[4]);
    }

    // 2. Distant tiny coral silhouette ridge
    oval(22, 54, 15, 7, "#0f4e84");
    oval(46, 54, 14, 6, "#104c80");

    // 3. Schooling little fish silhouettes in midwater
    for (let i = 0; i < 4; i++) {
      const p = ((f / 48) + i * 0.26) % 1;
      const fx = X0 + 2 + p * (W - 4);
      const fy = 22 + (i % 2) * 6 + Math.sin(t * 2 + i * 1.7) * 2.2;
      fish(fx, fy, 1, i % 2 === 0 ? "#185a98" : "#ff9644", i % 2 === 0 ? "#5cc8f0" : "#ffdc88");
    }
    for (let i = 0; i < 2; i++) {
      const p = ((f / 48) + i * 0.52) % 1;
      const fx = X0 + W - 2 - p * (W - 4);
      const fy = 36 + i * 4 + Math.sin(t * 2 + i * 2.4) * 1.6;
      fish(fx, fy, -1, "#184c82", "#4eb2dc");
    }

    // 4. Gently swaying kelp fronds behind sand edge
    drawKelp(11, 56, 25, 0.0, t);
    drawKelp(16, 57, 19, 1.4, t);
    drawKelp(56, 57, 23, 2.8, t);

    // 5. Sandy seafloor dunes
    for (let x = X0; x < X0 + W; x++) {
      const h = 52 + Math.sin((x - X0) * 0.14) * 2.8 + Math.cos((x - X0) * 0.07) * 1.5;
      for (let y = Math.round(h); y < Y0 + H; y++) {
        const d = (y - h) / 10;
        const ripple = Math.sin(x * 0.35 + y * 0.6) * 0.12;
        px(x, y, pick(SAND, 0.85 - d * 0.65 + ripple, x, y, 0.45));
      }
      px(x, Math.round(h), SAND[3]);
    }
    // little rounded seafloor rocks
    oval(27, 56, 4.2, 2.3, (x, y) => pick(["#283a52", "#48607a", "#7892aa"], 0.4 - (y - 56) * 0.25, x, y, 0.3));
    oval(33, 57, 2.4, 1.4, "#48607a");

    // 6. Colorful branching coral reefs
    // pink branch coral left-mid
    const cx = 21, cy = 54;
    line(cx, cy, cx - 3, cy - 6, CORAL[1], 3);
    line(cx - 3, cy - 6, cx - 6, cy - 11, CORAL[2], 2);
    line(cx - 3, cy - 6, cx - 1, cy - 12, CORAL[2], 2);
    line(cx, cy, cx + 3, cy - 7, CORAL[1], 3);
    line(cx + 3, cy - 7, cx + 6, cy - 11, CORAL[2], 2);
    line(cx + 3, cy - 7, cx + 2, cy - 13, CORAL[3], 2);
    px(cx - 6, cy - 11, CORAL[3]); px(cx - 1, cy - 12, CORAL[3]); px(cx + 6, cy - 11, CORAL[3]);
    // golden fan coral right
    const fx2 = 47, fy2 = 54;
    line(fx2, fy2, fx2 - 4, fy2 - 6, CORAL2[1], 2);
    line(fx2 - 4, fy2 - 6, fx2 - 6, fy2 - 11, CORAL2[2], 2);
    line(fx2, fy2, fx2, fy2 - 10, CORAL2[2], 2);
    line(fx2, fy2, fx2 + 4, fy2 - 7, CORAL2[1], 2);
    line(fx2 + 4, fy2 - 7, fx2 + 5, fy2 - 12, CORAL2[3], 2);
    px(fx2 - 6, fy2 - 11, CORAL2[3]); px(fx2, fy2 - 10, CORAL2[3]);
    // tiny purple starfish resting on sand
    const sx = 39, sy = 57;
    px(sx, sy, "#ff88cc"); px(sx - 1, sy, "#d84898"); px(sx + 1, sy, "#d84898");
    px(sx, sy - 1, "#d84898"); px(sx, sy + 1, "#9a2a6c");

    // 7. Rising sparkling white bubbles
    for (let i = 0; i < 9; i++) {
      const p = ((f / 48) + i * 0.125) % 1;
      const bx = 14 + (i * 17) % 40 + Math.sin(p * TAU * 2 + i) * 1.6;
      const by = 52 - p * 44;
      if (by > Y0 + 3) {
        const big = i % 3 === 0;
        if (big) {
          oval(bx, by, 1.5, 1.5, "#68c8f0");
          px(bx - 1, by - 1, "#ffffff");
          px(bx + 1, by + 1, "#2a86c8");
        } else {
          px(bx, by, "#e8fbff");
          px(bx, by + 1, "#72d4f8");
        }
      }
    }

    border();
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_underwater_sea_16bit;
},
function(){
const bg_space_nebula_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const X0 = 5, Y0 = 7, W = 58, H = 54, R = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const cache = {};

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#120d1e");

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (!mask[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    main[i] = typeof v === "number" ? v : rgb(v);
  }
  function border() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.78) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const VOID = ["#090514", "#120a24", "#1f123a", "#30184e"];
  const BLUE_NEB = ["#1b164c", "#1e3a88", "#2c6ec4", "#54b2ee", "#a6e6ff"];
  const PINK_NEB = ["#2c1042", "#681d6c", "#ae328c", "#e864b4", "#ffbee2"];
  const CORE_NEB = ["#7842a8", "#ba76d8", "#f4b8f0", "#fff4ff"];
  const PLANET = ["#2c244c", "#504488", "#8476be", "#bcb0ec", "#f2eeff"];

  const stars = [
    [11, 14, 0.0, "#ffffff"], [19, 25, 1.3, "#9ae4ff"], [28, 12, 2.5, "#ffe8b4"],
    [39, 34, 3.6, "#ffbee4"], [13, 46, 4.7, "#ffffff"], [52, 49, 0.9, "#9ae4ff"],
    [33, 52, 2.1, "#ffffff"], [55, 31, 3.2, "#ffe8b4"], [24, 41, 5.1, "#ffbee4"],
    [43, 13, 1.8, "#ffffff"], [16, 35, 4.2, "#ffe8b4"], [47, 42, 0.4, "#9ae4ff"]
  ];

  function scene(f) {
    const t = f / 48 * TAU;

    // 1. Organic swirling blue-violet-pink cosmic nebula clouds (smoothly blended via Bayer)
    for (let y = Y0; y < Y0 + H; y++) {
      for (let x = X0; x < X0 + W; x++) {
        const u = (x - 34) / 28, v = (y - 34) / 26;
        const w1 = Math.sin(u * 2.5 + v * 1.9 + 0.6) * 0.35 + Math.cos(v * 3.6 - u * 2.1) * 0.25;
        const w2 = Math.cos(u * 3.8 - v * 2.6 + 1.2) * 0.22 + Math.sin(v * 2.9 + u * 4.2) * 0.14;
        const drift = Math.sin(t + u * 1.5 - v * 1.2) * 0.05;

        const dBlue1 = Math.exp(-((u + 0.42 + w1 * 0.25) ** 2 / 0.28 + (v - 0.18 + w2 * 0.3) ** 2 / 0.22));
        const dBlue2 = Math.exp(-((u - 0.18 + w2 * 0.35) ** 2 / 0.22 + (v + 0.34 - w1 * 0.2) ** 2 / 0.18));
        const dPink1 = Math.exp(-((u - 0.12 + w1 * 0.3) ** 2 / 0.25 + (v - 0.05 + w2 * 0.25) ** 2 / 0.18));
        const dPink2 = Math.exp(-((u + 0.12 - w2 * 0.25) ** 2 / 0.18 + (v - 0.42 + w1 * 0.22) ** 2 / 0.16));

        const ridge = Math.max(0, 1 - Math.abs(v + u * 0.48 - w1 * 0.62 - w2 * 0.4) * 1.9);
        const bAmt = Math.min(1, dBlue1 * 0.85 + dBlue2 * 0.62 + ridge * 0.28 + drift);
        const pAmt = Math.min(1, dPink1 * 0.84 + dPink2 * 0.58 + ridge * 0.24 - drift);
        const total = Math.min(1, (bAmt + pAmt) * 0.62);
        const mixT = (pAmt + 0.05) / (bAmt + pAmt + 0.1);

        if (total > 0.82 && bAmt > 0.45 && pAmt > 0.45) {
          px(x, y, pick(CORE_NEB, (total - 0.72) * 2.2, x, y, 0.82));
        } else if (total > 0.22) {
          const usePink = bayer(x, y) < (mixT - 0.06) * 1.15;
          const ramp = usePink ? PINK_NEB : BLUE_NEB;
          px(x, y, pick(ramp, Math.min(0.92, (total - 0.16) * 1.18), x, y, 0.85));
        } else {
          px(x, y, pick(VOID, total * 2.4, x, y, 0.7));
        }
      }
    }

    // 2. Fine cosmic dust stars
    for (let i = 0; i < 30; i++) {
      const sx = X0 + 2 + ((i * 19 + 5) % (W - 4));
      const sy = Y0 + 2 + ((i * 23 + 7) % (H - 4));
      px(sx, sy, i % 3 === 0 ? "#a4b8ec" : i % 3 === 1 ? "#e6d8ff" : "#7884bc");
    }

    // 3. Distant ringed planet (back ring -> planet -> front ring)
    const cx = 48, cy = 20, pr = 6.2;
    const drawRing = (front) => {
      for (let a = 0; a < 56; a++) {
        const ang = a * TAU / 56;
        const isFront = Math.sin(ang) > 0;
        if (isFront !== front) continue;
        const rx = cx + Math.cos(ang) * 11.4 - Math.sin(ang) * 1.2;
        const ry = cy + Math.sin(ang) * 3.0 - Math.cos(ang) * 2.1;
        if (front || Math.hypot(rx - cx, ry - cy) > pr) {
          px(rx, ry, isFront ? "#f6c6ec" : "#8c6cb4");
          const rx2 = cx + Math.cos(ang) * 9.6 - Math.sin(ang) * 1.0;
          const ry2 = cy + Math.sin(ang) * 2.4 - Math.cos(ang) * 1.8;
          if (front || Math.hypot(rx2 - cx, ry2 - cy) > pr) {
            px(rx2, ry2, isFront ? "#ffe8f8" : "#6c5294");
          }
        }
      }
    };
    drawRing(false);
    for (let y = Math.ceil(cy - pr); y <= cy + pr; y++) {
      for (let x = Math.ceil(cx - pr); x <= cx + pr; x++) {
        const dx = (x - cx) / pr, dy = (y - cy) / pr;
        const r2 = dx * dx + dy * dy;
        if (r2 > 1) continue;
        const z = Math.sqrt(1 - r2);
        const stripe = Math.sin(dy * 7 + dx * 2) * 0.1;
        const l = 0.14 + 0.86 * Math.max(0, -0.58 * dx - 0.52 * dy + 0.58 * z) + stripe;
        px(x, y, pick(PLANET, l, x, y, 0.35));
      }
    }
    drawRing(true);

    // 4. Tiny distant turquoise moon
    const mx = 16, my = 19;
    for (let y = my - 3; y <= my + 3; y++) {
      for (let x = mx - 3; x <= mx + 3; x++) {
        const d = Math.hypot(x - mx, y - my);
        if (d <= 2.6) px(x, y, x - mx < 0 && y - my < 1 ? "#a4f4ff" : "#3a88b8");
      }
    }

    // 5. Twinkling cross & diamond stars
    for (const [sx, sy, ph, col] of stars) {
      const v = Math.sin(t * 2 + ph);
      if (v > 0.55) {
        px(sx, sy, "#ffffff");
        px(sx - 1, sy, col); px(sx + 1, sy, col);
        px(sx, sy - 1, col); px(sx, sy + 1, col);
        if (v > 0.85) { px(sx - 2, sy, "#7a88cc"); px(sx + 2, sy, "#7a88cc"); }
      } else if (v > -0.1) {
        px(sx, sy, col);
      } else {
        px(sx, sy, "#6a6ea0");
      }
    }

    // 6. Shooting star streaking smoothly diagonally
    const sp = (f % 48) / 48;
    if (sp < 0.44) {
      const p = sp / 0.44;
      const hx = 10 + p * 38;
      const hy = 20 + p * 26;
      for (let k = 1; k <= 12; k++) {
        const tx = hx - k * 1.1;
        const ty = hy - k * 0.75;
        if (tx > X0 + 1 && ty > Y0 + 1) {
          px(tx, ty, k <= 3 ? "#fff4be" : k <= 7 ? "#76d8ff" : "#e864b4");
        }
      }
      px(hx, hy, "#ffffff");
      px(hx + 1, hy, "#fff0a8");
      px(hx, hy - 1, "#fff0a8");
    }

    border();
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_space_nebula_16bit;
},
function(){
const bg_bamboo_grove_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const X0 = 5, Y0 = 7, W = 58, H = 54, R = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const cache = {};

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#16201a");

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (!mask[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    main[i] = typeof v === "number" ? v : rgb(v);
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function border() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const MIST = ["#1c402c", "#2d623e", "#4e8e52", "#88c274", "#d0efa6"];
  const FAR = ["#245034", "#366c40", "#549252"];
  const CULM = ["#163820", "#265e32", "#489044", "#78be58", "#b4e478"];
  const LEAF = ["#143c22", "#246634", "#4ea44a", "#92da66"];

  function drawStalk(x, w, nodeOff, tilt, cols) {
    for (let y = Y0; y < 56; y++) {
      const f = (y - Y0) / 48;
      const cx = Math.round(x + tilt * f);
      const isNode = (y + nodeOff) % 11 === 0;
      const isLip = (y + nodeOff) % 11 === 1;
      for (let i = 0; i < w; i++) {
        const u = w > 1 ? i / (w - 1) : 0.5;
        if (isNode) {
          px(cx + i, y, cols[0]);
        } else if (isLip) {
          px(cx + i, y, u < 0.6 ? cols[cols.length - 1] : cols[1]);
        } else {
          const l = 0.85 - Math.abs(u - 0.32) * 1.15;
          const idx = Math.max(0, Math.min(cols.length - 1, Math.floor(l * cols.length)));
          px(cx + i, y, cols[idx]);
        }
      }
      if (w >= 4) {
        px(cx - 1, y, "#122618");
        px(cx + w, y, "#122618");
      }
    }
  }

  function leafSpray(cx, cy, dir, sw, dark) {
    const col1 = dark ? LEAF[1] : LEAF[2];
    const col2 = dark ? LEAF[2] : LEAF[3];
    // arching slender stem
    line(cx, cy, cx + dir * 7 + sw, cy + 2, LEAF[0], 1);
    const blades = [
      [2, 1, 6, 4], [4, 0, 10, 1], [6, 1, 11, 5], [3, -1, 7, -3]
    ];
    for (let i = 0; i < blades.length; i++) {
      const [ox, oy, dx, dy] = blades[i];
      line(cx + dir * ox + sw * 0.5, cy + oy, cx + dir * dx + sw, cy + dy, i % 2 ? col1 : col2, 1);
      line(cx + dir * ox + sw * 0.5, cy + oy + 1, cx + dir * (dx - 1) + sw, cy + dy + 1, LEAF[0], 1);
    }
  }

  function scene(f) {
    const t = f / 48 * TAU;
    const sw = Math.sin(t) * 1.4;

    // 1. Peaceful misty canopy light gradient
    for (let y = Y0; y < Y0 + H; y++) {
      const v = (y - Y0) / (H - 1);
      for (let x = X0; x < X0 + W; x++) {
        const sunGap = Math.max(0, 1 - Math.abs(x - 35) / 22) * Math.max(0, 1 - v * 0.9);
        const l = Math.min(0.95, 0.2 + (1 - v) * 0.45 + sunGap * 0.48);
        px(x, y, pick(MIST, l, x, y, 0.65));
      }
    }

    // 2. Soft sunlit komorebi rays slanting diagonally
    for (let y = Y0; y < 56; y++) {
      for (let x = X0; x < X0 + W; x++) {
        const u = (x - 12) + (y - Y0) * 0.35;
        const glow = Math.sin(t * 2) * 1.0;
        const hit1 = Math.abs(u - (26 + glow)) < 3.2;
        const hit2 = Math.abs(u - (42 - glow * 0.6)) < 2.6;
        if ((hit1 || hit2) && (x + y) % 2 === 0 && y < 50) {
          px(x, y, "#e6fca8");
        }
      }
    }

    // 3. Distant misty bamboo stalks
    drawStalk(13, 2, 2, 0.5, FAR);
    drawStalk(24, 2, 6, -1, FAR);
    drawStalk(33, 2, 4, 0, FAR);
    drawStalk(41, 2, 8, 1, FAR);
    drawStalk(50, 2, 3, -0.5, FAR);

    // 4. Midground bamboo stalks
    drawStalk(18, 3, 5, -0.5, [CULM[0], CULM[1], CULM[2], CULM[3]]);
    drawStalk(38, 3, 1, 1.0, [CULM[0], CULM[1], CULM[2], CULM[3]]);
    drawStalk(55, 3, 7, -1.0, [CULM[0], CULM[1], CULM[2], CULM[3]]);

    // 5. Mossy forest floor + quiet stone stepping path
    for (let y = 51; y < Y0 + H; y++) {
      for (let x = X0; x < X0 + W; x++) {
        const l = 0.25 + (55 - y) * 0.08 + Math.sin(x * 0.4) * 0.1;
        px(x, y, pick(["#163820", "#265830", "#42843e"], l, x, y, 0.45));
      }
    }
    oval(34, 56, 7.5, 2.2, "#8a9288");
    oval(33, 55.6, 6.2, 1.5, "#b6beb4");
    oval(36, 60, 9.0, 2.2, "#767e74");

    // 6. Bold foreground emerald bamboo culms
    drawStalk(9, 4, 3, 0.5, CULM);
    drawStalk(26, 4, 8, -1.2, CULM);
    drawStalk(48, 4, 6, 0.8, CULM);

    // 7. Arching swaying bamboo leaf clusters framing view
    leafSpray(12, 18, 1, sw, false);
    leafSpray(11, 30, 1, sw * 0.8, true);
    leafSpray(28, 14, 1, sw, false);
    leafSpray(27, 25, -1, sw * 0.7, true);
    leafSpray(49, 17, -1, sw * 0.9, false);
    leafSpray(48, 29, -1, sw * 0.8, false);
    leafSpray(55, 21, -1, sw * 0.6, true);

    // 8. Soft sparkling dappled light motes drifting between stalks
    const motes = [[22, 24, 0.0], [34, 32, 1.8], [43, 21, 3.2], [31, 44, 4.5], [19, 40, 2.6]];
    for (const [mx, my, ph] of motes) {
      const v = Math.sin(t * 2 + ph);
      if (v > 0.3) {
        const dx = Math.sin(t + ph) * 1.4;
        const dy = Math.cos(t + ph) * 1.2;
        px(mx + dx, my + dy, v > 0.75 ? "#ffffff" : "#e8ffaa");
      }
    }

    border();
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_bamboo_grove_16bit;
}
]);
