window.pixelBatch("8961-16bit",[
function(){
const terr_coral_reef_lagoon_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = "#251728") {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ev = edge ? rgb(edge) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ev && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.55 * v + 0.65 * z), x, y, d);
    };
  }

  const EARTH = ["#462926", "#6b3e30", "#9c6244", "#c99264"];
  const SAND = ["#c9a876", "#e4cb98", "#f6e6c2", "#fff8e8"];
  const WATER = ["#0a4c5e", "#107a84", "#18a8a8", "#3cd2c8", "#88f0e4"];
  const PINK = ["#7a163c", "#c8285c", "#f45880", "#ff9cb4"];
  const ORNG = ["#842812", "#c85418", "#f48828", "#ffca5c"];
  const PURP = ["#401c68", "#743ca8", "#a86cd8", "#dcacf8"];
  const GOLD = ["#7a480c", "#c0801c", "#f0b830", "#ffea82"];

  function fish(cx, cy, dir, colBody, colStripe) {
    for (let j = -1; j <= 1; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) === 2 && Math.abs(j) === 1) continue;
        const x = cx + i * dir, y = cy + j;
        px(x, y, i === 0 && colStripe ? colStripe : colBody);
      }
    }
    px(cx - 3 * dir, cy - 1, colBody);
    px(cx - 3 * dir, cy + 1, colBody);
  }

  function brainCoral(cx, cy, rx, ry, ramp, ridge) {
    part(() => {
      oval(cx, cy, rx, ry, ball(cx - 1, cy - 1, rx + 0.5, ry + 0.5, ramp, 0.45));
      for (let y = -Math.floor(ry) + 1; y <= Math.floor(ry) - 1; y += 2) {
        const w = Math.max(1, Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y / ry) * (y / ry))) - 1));
        for (let x = -w; x <= w; x++) {
          if (((x + y * 2 + 12) % 4) !== 0) px(cx + x, cy + y, ridge);
        }
      }
    }, ramp[0]);
  }

  function stagCoral(bx, by, ramp, h) {
    part(() => {
      line(bx, by, bx, by - h, ramp[2], 2);
      line(bx, by - 3, bx - 4, by - h + 1, ramp[2], 2);
      line(bx, by - 4, bx + 4, by - h + 2, ramp[1], 2);
      line(bx - 3, by - h + 3, bx - 5, by - h - 1, ramp[3], 1);
      line(bx, by - h + 1, bx + 1, by - h - 2, ramp[3], 1);
      line(bx + 3, by - h + 3, bx + 5, by - h - 1, ramp[2], 1);
      px(bx - 5, by - h - 1, ramp[3]);
      px(bx + 1, by - h - 2, ramp[3]);
      px(bx + 5, by - h - 1, ramp[3]);
      px(bx - 1, by - 2, ramp[0]);
      px(bx + 1, by - 1, ramp[0]);
    }, ramp[0]);
  }

  function art(t) {
    const a = t * TAU / 48;
    // Cutaway sandstone base
    part(() => {
      poly([[6, 33], [12, 22], [27, 15], [47, 15], [60, 22], [65, 34], [65, 46], [56, 56], [42, 62], [24, 61], [12, 54], [6, 44]], (x, y) => {
        if (y > 50) return pick(EARTH, 0.15 + (62 - y) * 0.04, x, y, 0.6);
        const strata = ((y + Math.round(Math.sin(x * 0.25) * 1.4)) % 7) < 2 ? -0.14 : 0;
        return pick(EARTH, 0.62 - (x - 10) / 110 - (y - 34) / 38 + strata, x, y, 0.55);
      });
      // Translucent turquoise cutaway water wall on front edge
      poly([[11, 41], [27, 46], [45, 46], [59, 40], [59, 48], [45, 55], [27, 55], [11, 49]], (x, y) => {
        const l = 0.72 - (y - 40) / 22 + Math.sin(x * 0.3 + a) * 0.08;
        return pick(WATER, l, x, y, 0.5);
      });
      // Horizontal white sand strata
      for (let x = 11; x <= 59; x++) {
        if (Math.sin(x * 0.3) > -0.3) px(x, 51 + Math.round(Math.cos(x * 0.18)), "#c99264");
      }
    }, "#251728");

    // Sandy lagoon rim & shallow seafloor
    part(() => {
      poly([[6, 33], [12, 22], [27, 15], [47, 15], [60, 22], [65, 34], [58, 43], [44, 48], [26, 48], [12, 43]], (x, y) => {
        const wave = Math.sin(x * 0.22 + y * 0.15) * 0.12;
        return pick(SAND, 0.75 - (y - 16) / 60 + wave, x, y, 0.45);
      });
    }, "#6b4c32");

    // Crystal emerald-turquoise lagoon pool showing sandy bottom
    part(() => {
      poly([[12, 32], [17, 23], [29, 18], [47, 19], [57, 25], [60, 33], [54, 41], [41, 45], [25, 44], [14, 39]], (x, y) => {
        const dx = (x - 36) / 24, dy = (y - 31) / 14;
        const dist = Math.sqrt(dx * dx + dy * dy);
        // Subtle sandbank glows bright emerald, outer rim shallow mint
        const caustic = Math.sin(x * 0.38 + a) * Math.cos(y * 0.42 - a);
        let l = 0.88 - dist * 0.52 + caustic * 0.14;
        if (dist > 0.76) l += 0.22;
        return pick(WATER, l, x, y, 0.45);
      });
      // Soft underwater white sandbar patches
      oval(29, 34, 6, 3.5, "#60dccd");
      oval(42, 31, 7, 3.5, "#54d6c8");
      oval(30, 34, 3.5, 2, "#8cf0e4");
    }, "#185862");

    // Animated underwater fish silhouettes swimming smoothly
    const f1x = Math.round(32 + 10 * Math.cos(a + 0.5));
    const f1y = Math.round(31 + 4.5 * Math.sin(a + 0.5));
    const f1d = -Math.sin(a + 0.5) >= 0 ? 1 : -1;
    fish(f1x, f1y, f1d, "#083e50", "#186472");

    const f2x = Math.round(38 + 8 * Math.cos(a + 2.8));
    const f2y = Math.round(35 + 3.5 * Math.sin(a + 2.8));
    const f2d = -Math.sin(a + 2.8) >= 0 ? 1 : -1;
    fish(f2x, f2y, f2d, "#104c5c", "#ff9238");

    const f3x = Math.round(25 + 5.5 * Math.cos(a * 2 + 1.1));
    const f3y = Math.round(28 + 2.8 * Math.sin(a * 2 + 1.1));
    const f3d = -Math.sin(a * 2 + 1.1) >= 0 ? 1 : -1;
    fish(f3x, f3y, f3d, "#084256", null);

    // Sparkling surface caustics & gentle wave glints
    const glints = [[22, 26, 0], [34, 23, 1.3], [46, 27, 2.5], [27, 38, 3.8], [41, 39, 5.0], [36, 30, 0.7], [51, 33, 4.2]];
    for (const [gx, gy, ph] of glints) {
      const s = Math.sin(a * 2 + ph);
      const sx = gx + Math.round(Math.cos(a + ph) * 1.4);
      if (s > 0.2) {
        px(sx, gy, "#e8fffc");
        px(sx + 1, gy, "#c0fff8");
        if (s > 0.75) { px(sx - 1, gy, "#a0f4ec"); px(sx + 2, gy, "#ffffff"); }
      }
    }

    // Wet shore foam edge along sandy top
    for (let i = 0; i < 6; i++) {
      const ph = (t + i * 8) % 48;
      if (ph < 28) {
        const fx = 16 + i * 7 + Math.round(Math.sin(a + i) * 0.8);
        const fy = 22 + (i % 2) * 18 + (i === 0 || i === 5 ? 6 : 0);
        if (fy < 42 && fx > 12 && fx < 58) px(fx, fy, ph < 14 ? "#ffffff" : "#b8f8f0");
      }
    }

    // Coral clusters — layered back to front for depth
    stagCoral(21, 27, PINK, 9);
    stagCoral(48, 25, ORNG, 10);
    brainCoral(35, 21, 5.5, 4, GOLD, "#7a480c");
    // Swaying green kelp blades
    for (const [kx, ky, h, ph] of [[15, 34, 9, 0], [54, 34, 8, 2.1], [27, 21, 6, 1.0]]) {
      for (let j = 0; j < h; j++) {
        const bend = Math.round(Math.sin(a + ph + j * 0.5) * (j / h) * 1.6);
        px(kx + bend, ky - j, j > h - 3 ? "#80e870" : j > h / 2 ? "#3cb854" : "#1c6c34");
        px(kx + bend + 1, ky - j, j > h / 2 ? "#1c6c34" : "#104224");
      }
    }
    // Sea anemone & coral shelf in foreground
    brainCoral(19, 39, 5, 3.8, PURP, "#dcacf8");
    stagCoral(46, 38, PINK, 8);
    // Orange brain coral & fan
    brainCoral(52, 40, 4.2, 3.2, ORNG, "#842812");
    // Golden table coral cluster
    part(() => {
      oval(33, 42, 6, 2.6, ball(31, 41, 6.5, 3, GOLD, 0.4));
      oval(33, 45, 2, 2.2, "#9c6214");
    }, "#5e3408");
    // Small white sand beach starfish & shell details
    px(10, 35, "#ff6c50"); px(9, 36, "#f04834"); px(11, 36, "#ff9c78"); px(10, 37, "#ff6c50");
    px(59, 37, "#fff8e8"); px(60, 37, "#e4cb98"); px(59, 38, "#f0a0b0");
    px(13, 29, "#fff8e8"); px(14, 29, "#c9a876");

    // Twinkling water sparkles on lagoon crest
    const sp = [[39, 27, 4], [24, 32, 20], [34, 37, 36]];
    for (const [x, y, at] of sp) {
      const u = (t - at + 48) % 48;
      if (u < 6) {
        const r = [0, 1, 2, 2, 1, 0][u];
        px(x, y, "#ffffff");
        for (let k = 1; k <= r; k++) {
          px(x - k, y, k === r ? "#c8fff8" : "#ffffff");
          px(x + k, y, k === r ? "#c8fff8" : "#ffffff");
          px(x, y - k, k === r ? "#c8fff8" : "#ffffff");
          px(x, y + k, k === r ? "#c8fff8" : "#ffffff");
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_coral_reef_lagoon_16bit;
},
function(){
const terr_waterfall_cliff_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = "#251728") {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ev = edge ? rgb(edge) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ev && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  const ROCK = ["#242636", "#3b3f56", "#585f7c", "#7a84a4", "#a4b0cc"];
  const MOSS = ["#144224", "#246e34", "#3fa040", "#76cc50", "#b2ec68"];
  const WATER = ["#164e9c", "#2478d4", "#48aaf2", "#90dcff", "#e8fbff"];

  function pine(cx, by, h) {
    part(() => {
      rect(cx - 1, by - 4, 3, 5, "#5c341e");
      for (let k = 0; k < 3; k++) {
        const ty = by - h + k * 4;
        const hw = 4 + k * 2;
        poly([[cx, ty], [cx + hw, ty + 6], [cx - hw, ty + 6]], (x, y) => {
          return pick(MOSS, 0.72 - (x - cx) * 0.09 - (y - ty) * 0.04, x, y, 0.45);
        });
      }
    }, "#102d1c");
  }

  function art(t) {
    const a = t * TAU / 48;
    // Lower rocky diorama slab base
    part(() => {
      poly([[7, 45], [14, 38], [58, 38], [64, 45], [63, 54], [52, 62], [35, 65], [18, 62], [8, 54]], (x, y) => {
        const facet = ((x * 3 + y * 5) % 13) < 4 ? -0.14 : 0.08;
        return pick(ROCK, 0.56 - (x - 10) / 110 - (y - 42) / 36 + facet, x, y, 0.5);
      });
    }, "#1e1a2a");

    // Tall cliff wall rising at back
    part(() => {
      poly([[9, 20], [19, 13], [52, 13], [61, 20], [61, 44], [52, 48], [19, 48], [9, 43]], (x, y) => {
        // Vertical crag strata
        const crag = Math.sin(x * 0.42 + hash(x >> 2, 1) * 3) * 0.16;
        const ledge = ((y + (x % 5)) % 11) < 2 ? -0.16 : 0;
        return pick(ROCK, 0.52 - (x - 14) / 86 + crag + ledge - (y - 16) / 70, x, y, 0.55);
      });
      // Vertical crack highlights
      for (const [cx, y0, y1] of [[18, 22, 42], [23, 25, 45], [47, 23, 44], [53, 24, 41]]) {
        line(cx, y0, cx + (cx < 35 ? 1 : -1), y1, ROCK[0], 1);
        line(cx - 1, y0, cx - (cx < 35 ? 0 : 2), y1 - 3, ROCK[3], 1);
      }
    }, "#1a1826");

    // Plunge pool water surface
    part(() => {
      poly([[11, 45], [20, 41], [50, 41], [59, 45], [58, 52], [47, 58], [34, 60], [21, 58], [12, 52]], (x, y) => {
        const d = Math.hypot((x - 35) / 22, (y - 49) / 10);
        const rip = Math.sin(d * 10 - a * 2) * 0.16;
        return pick(WATER, 0.62 - d * 0.35 + rip, x, y, 0.45);
      });
    }, "#103268");

    // Lush mossy grassy top lip of cliff
    part(() => {
      poly([[8, 20], [18, 12], [53, 12], [62, 20], [60, 26], [51, 29], [44, 26], [26, 26], [19, 29], [9, 25]], (x, y) => {
        return pick(MOSS, 0.78 - (x - 10) / 96 - (y - 12) / 30, x, y, 0.5);
      });
      // Hanging moss tufts on upper cliff ledges
      for (const [mx, my, h] of [[14, 25, 5], [21, 28, 7], [46, 26, 6], [55, 25, 7], [17, 36, 4], [52, 35, 5]]) {
        line(mx, my, mx, my + h, MOSS[1], 2);
        px(mx, my + h, MOSS[3]);
        px(mx, my + 1, MOSS[4]);
      }
    }, "#10321b");

    // Upper winding river stream on cliff top leading organically to lip
    part(() => {
      poly([[29, 12], [43, 12], [45, 17], [46, 21], [44, 25], [27, 25], [25, 20], [27, 16]], (x, y) => {
        const streak = ((y - Math.floor(t / 2) + 48) % 6) < 2 ? 0.18 : 0;
        const bend = Math.abs(x - (35 + Math.sin(y * 0.3) * 1.5));
        return pick(WATER, 0.56 + streak + (bend < 5 ? 0.16 : -0.1), x, y, 0.35);
      });
      // Mossy lip boulders framing top of waterfall
      oval(25, 24, 2.5, 1.8, ROCK[2]); px(24, 23, MOSS[3]); px(25, 23, MOSS[4]);
      oval(45, 24, 2.5, 1.8, ROCK[1]); px(44, 23, MOSS[3]); px(45, 23, MOSS[2]);
    }, "#124280");

    // Energetic cascading waterfall body
    part(() => {
      rect(27, 24, 17, 24, "#2478d4");
      for (let x = 27; x <= 43; x++) {
        const edge = x <= 28 || x >= 42;
        const midBand = x === 31 || x === 32 || x === 36 || x === 39;
        for (let y = 24; y <= 47; y++) {
          const speed = (x % 3 === 0) ? 2 : 1;
          const phase = (y - t * speed + Math.round(hash(x, 7) * 16) + 96) % 10;
          let col = WATER[2];
          if (y <= 26) col = phase < 6 ? "#ffffff" : "#90dcff";
          else if (edge) col = phase < 4 ? "#ffffff" : WATER[1];
          else if (midBand && phase < 5) col = "#e8fbff";
          else if (phase < 2) col = "#ffffff";
          else if (phase < 5) col = WATER[3];
          else if (phase > 7) col = WATER[1];
          px(x, y, col);
        }
      }
      // Lip highlight curve where river tips over
      for (let x = 26; x <= 44; x++) {
        if ((x + t) % 4 !== 0) px(x, 24, "#ffffff");
        px(x, 25, "#c4f0ff");
      }
    }, "#124280");

    // Expanding ripple rings in plunge pool
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24) % 48) / 48;
      const rx = 8 + p * 16;
      const ry = 2.5 + p * 5;
      const steps = 28;
      for (let i = 0; i < steps; i++) {
        const th = i / steps * TAU;
        if (Math.sin(th) < -0.35) continue;
        const x = Math.round(35 + Math.cos(th) * rx);
        const y = Math.round(48 + Math.sin(th) * ry);
        if (x > 12 && x < 58 && y < 58) px(x, y, p < 0.55 ? "#d8f8ff" : "#70c8f8");
      }
    }

    // Churning white foam cloud & popping bubbles at waterfall base
    const bubbles = [
      [27, 46, 3.2, 0], [32, 47, 4.1, 1.1], [37, 47, 3.8, 2.4],
      [42, 46, 3.1, 3.7], [30, 49, 2.6, 4.5], [39, 49, 2.8, 0.8]
    ];
    for (const [bx, by, br, ph] of bubbles) {
      const r = br + Math.sin(a * 4 + ph) * 0.9;
      oval(bx, by, r, Math.max(1.5, r * 0.65), "#a8eaff");
      oval(bx, by - 0.8, Math.max(1, r * 0.7), Math.max(1, r * 0.45), "#ffffff");
    }

    // Flying water splash droplets
    for (let i = 0; i < 10; i++) {
      const u = ((t + i * 5) % 16) / 16;
      const side = i % 2 === 0 ? -1 : 1;
      const sx = 35 + side * (5 + u * 11 + (i % 3));
      const sy = 45 - Math.sin(u * Math.PI) * (5 + (i % 4) * 1.5);
      px(sx, sy, u < 0.5 ? "#ffffff" : "#9ce4ff");
    }

    // Cliffside boulders & mossy rocks framing pool
    part(() => oval(15, 50, 5, 4, (x, y) => pick(ROCK, 0.65 - (x - 12) / 14 - (y - 47) / 10, x, y, 0.45)), "#1a1826");
    px(13, 47, MOSS[3]); px(14, 47, MOSS[4]); px(15, 47, MOSS[2]);
    part(() => oval(55, 49, 4.5, 3.5, (x, y) => pick(ROCK, 0.62 - (x - 52) / 14 - (y - 46) / 10, x, y, 0.45)), "#1a1826");
    px(54, 46, MOSS[3]); px(55, 46, MOSS[2]);

    // Tiny pine trees flanking upper stream
    pine(15, 20, 11);
    pine(54, 21, 10);
    // Tiny flowers on mossy top
    px(22, 17, "#fff8a0"); px(23, 17, "#ff90b0");
    px(48, 17, "#ffffff"); px(49, 17, "#ffd848");
    // Swaying ferns on lower shore
    const sway = Math.round(Math.sin(a) * 0.8);
    line(20, 56, 18 + sway, 52, MOSS[2], 1);
    line(21, 56, 22 + sway, 52, MOSS[3], 1);
    line(50, 55, 52 + sway, 51, MOSS[2], 1);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_waterfall_cliff_16bit;
},
function(){
const terr_stepping_stones_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = "#251728") {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ev = edge ? rgb(edge) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ev && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const DIRT = ["#3b2218", "#5f3924", "#8a5a38", "#b88254"];
  const GRASS = ["#1c5a2a", "#2e8436", "#50b440", "#88d852", "#c2f270"];
  const BROOK = ["#1a5c9c", "#2d8cd0", "#56bcf0", "#98e4ff", "#e6fbff"];
  const STONE = ["#424456", "#646880", "#8c92aa", "#b6bcd2", "#e2e8f6"];

  function steppingStone(cx, cy, rx, ry, t, ph) {
    // Pulsing white water ripples hugging each stone
    const p = ((t + ph) % 24) / 24;
    const grow = p * 2.6;
    const colR = p < 0.55 ? "#ffffff" : "#9ce6ff";
    const steps = 26;
    for (let i = 0; i < steps; i++) {
      const th = i / steps * TAU;
      const sx = cx + Math.cos(th) * (rx + 1.2 + grow);
      const sy = cy + 1.5 + Math.sin(th) * (ry + 0.8 + grow * 0.6);
      if (Math.sin(th + 0.5) > -0.6 && (i % 3 !== 0)) px(sx, sy, colR);
    }
    // Stone submerged base rim & body
    part(() => {
      oval(cx, cy + 2, rx, ry, STONE[0]);
      oval(cx, cy + 1.5, rx, ry * 0.9, STONE[1]);
      oval(cx, cy, rx, ry * 0.88, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const l = 0.72 - u * 0.25 - v * 0.35;
        return pick(STONE.slice(1), l, x, y, 0.45);
      });
      // Bevel highlight on top-left face & tiny grain speckles
      px(cx - Math.floor(rx * 0.45), cy - 1, "#f2f6ff");
      px(cx - Math.floor(rx * 0.25), cy - 2, "#ffffff");
      px(cx + 1, cy + 1, STONE[1]);
      px(cx + 2, cy, STONE[2]);
    }, "#26283a");
  }

  function art(t) {
    const a = t * TAU / 48;
    // Cutaway earthy soil base slab
    part(() => {
      poly([[6, 33], [14, 21], [29, 15], [47, 15], [60, 22], [65, 34], [64, 48], [56, 57], [42, 62], [23, 61], [11, 55], [6, 44]], (x, y) => {
        const pebble = ((x * 7 + y * 13) % 19) === 0 ? 0.16 : 0;
        return pick(DIRT, 0.58 - (x - 10) / 110 - (y - 36) / 34 + pebble, x, y, 0.5);
      });
      // Cross-section cutaway of blue brook on lower-left and upper-right edges
      poly([[11, 44], [25, 49], [31, 50], [31, 58], [22, 57], [11, 52]], (x, y) => {
        return pick(BROOK, 0.65 - (y - 44) / 18, x, y, 0.4);
      });
    }, "#251728");

    // Lush meadow grass top
    part(() => {
      poly([[6, 33], [14, 21], [29, 15], [47, 15], [60, 22], [65, 34], [58, 43], [44, 49], [26, 49], [12, 43]], (x, y) => {
        return pick(GRASS, 0.78 - (x - 12) / 100 - (y - 16) / 56, x, y, 0.5);
      });
      // Dirt footpath approaching the stones from top-left and exiting bottom-right
      poly([[13, 25], [22, 20], [28, 25], [19, 32]], (x, y) => pick(["#a4784c", "#c89c6a", "#e4c28e"], 0.7 - (y - 20) / 20, x, y, 0.5));
      poly([[45, 37], [55, 33], [59, 41], [47, 46]], (x, y) => pick(["#a4784c", "#c89c6a", "#e4c28e"], 0.65 - (y - 34) / 20, x, y, 0.5));
    }, "#143d20");

    // Clear winding brook sweeping diagonally from top-right to front-left
    part(() => {
      poly([[38, 15], [53, 18], [49, 28], [42, 37], [34, 48], [16, 46], [19, 38], [26, 28], [31, 20]], (x, y) => {
        // Flow offset along diagonal stream vector
        const flow = (x + y * 1.4 - t * 0.9 + 96) % 10;
        const shore = x < 24 || x > 45 || y < 18;
        let l = 0.56 + (flow < 3 ? 0.16 : 0) + (shore ? -0.18 : 0.1);
        return pick(BROOK, l, x, y, 0.45);
      });
    }, "#1a4d7e");

    // Underwater sandy pebbles
    for (const [px0, py0] of [[36, 23], [43, 25], [30, 39], [23, 43]]) {
      px(px0, py0, "#2476b4"); px(px0 + 1, py0, "#4ca6da");
    }

    // Animated white stream lines rushing downward past stepping stones
    for (let i = 0; i < 6; i++) {
      const f = ((t + i * 8) % 48) / 48;
      const sy = 18 + f * 28;
      const sx = 43 - f * 19 + (i % 2 === 0 ? -4 : 4);
      if (sy > 17 && sy < 46 && sx > 16 && sx < 50) {
        line(sx, sy, sx - 2, sy + 2, f < 0.7 ? "#d6f6ff" : "#8cd8ff", 1);
      }
    }

    // Three classic flat round stepping stones laid across the brook
    steppingStone(26, 30, 5.2, 3.6, t, 0);
    steppingStone(35, 34, 5.6, 3.9, t, 8);
    steppingStone(44, 38, 5.0, 3.5, t, 16);

    // Subtle moss flecks touching the stones
    px(22, 30, GRASS[3]); px(40, 33, GRASS[2]); px(48, 38, GRASS[3]);

    // Shoreline smooth pebbles
    for (const [rx, ry, r] of [[18, 34, 2.2], [50, 29, 2.4], [14, 41, 1.8], [39, 46, 2.0]]) {
      part(() => oval(rx, ry, r, r * 0.7, (x, y) => pick(STONE, 0.75 - (y - ry) / 4, x, y, 0.3)), "#303242");
    }

    // Swaying reeds / cattails on upper-left & bottom-right banks
    const sway = Math.round(Math.sin(a) * 1.1);
    for (const [rx, ry, h] of [[14, 22, 10], [17, 20, 8], [56, 27, 10], [59, 30, 8]]) {
      line(rx, ry, rx + sway, ry - h, GRASS[1], 1);
      line(rx + 1, ry, rx + 1 + sway, ry - h + 2, GRASS[3], 1);
      rect(rx + sway, ry - h + 1, 2, 3, "#6b3820");
    }

    // Charming tiny meadow flowers & clover tufts
    const fl = [[11, 31, "#ffffff", "#ffe45c"], [22, 20, "#ff90b0", "#fff8d8"], [53, 22, "#ffe45c", "#ffffff"], [52, 43, "#90c8ff", "#ffffff"], [12, 37, "#ffffff", "#ffe45c"]];
    for (const [fx, fy, petal, center] of fl) {
      const fsw = Math.sin(a + fx * 0.2) > 0.4 ? 1 : 0;
      px(fx + fsw, fy, center);
      px(fx + fsw - 1, fy, petal); px(fx + fsw + 1, fy, petal);
      px(fx + fsw, fy - 1, petal); px(fx + fsw, fy + 1, GRASS[2]);
    }
    // Sparkle glints on clear brook surface
    for (const [gx, gy, at] of [[41, 21, 6], [29, 35, 22], [23, 42, 38]]) {
      const u = (t - at + 48) % 48;
      if (u < 6) {
        px(gx, gy, "#ffffff");
        if (u === 2 || u === 3) { px(gx - 1, gy, "#c4f4ff"); px(gx + 1, gy, "#c4f4ff"); }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_stepping_stones_16bit;
},
function(){
const terr_ice_floe_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = "#1a1834") {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ev = edge ? rgb(edge) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ev && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const SEA = ["#081634", "#0e285a", "#174284", "#2466ae", "#3c92d4"];
  const ICE_TOP = ["#cce8fa", "#e6f6ff", "#ffffff"];
  const ICE_SIDE = ["#2a70b0", "#489ad4", "#7ac8f0", "#b6e6fc"];
  const SUB_ICE = ["#1c5a98", "#2d84c0", "#58b4e4"];

  function drawFloe(topPoly, sidePolyLeft, sidePolyRight, dy) {
    const shift = (p) => p.map(q => [q[0], q[1] + dy]);
    const tP = shift(topPoly);
    // Submerged glacial skirt glowing slightly beneath cold dark ocean
    const subPoly = sidePolyLeft.concat(sidePolyRight.slice().reverse()).map(q => [q[0], q[1] + dy + 3]);
    poly(subPoly, (x, y) => pick(SUB_ICE, 0.72 - (y - 32 - dy) / 24, x, y, 0.5));

    // Left sunlit ice cliff facet & right shaded ice cliff facet
    part(() => {
      poly(shift(sidePolyLeft), (x, y) => pick(ICE_SIDE, 0.76 - (y - 30 - dy) / 18, x, y, 0.45));
      poly(shift(sidePolyRight), (x, y) => pick(ICE_SIDE, 0.34 - (y - 32 - dy) / 22, x, y, 0.45));
      // Snow cap top
      poly(tP, (x, y) => pick(ICE_TOP, 0.85 - (y - 18 - dy) / 40 - (x - 20) / 120, x, y, 0.45));
      // Crisp bright snow rim edge separating top from cliff wall
      for (let i = 1; i < tP.length; i++) {
        if (tP[i][1] > 28 + dy || tP[i - 1][1] > 28 + dy) line(tP[i - 1][0], tP[i - 1][1], tP[i][0], tP[i][1], "#ffffff", 1);
      }
      // Vertical crystalline fractures on cliff side
      for (let i = 1; i < sidePolyLeft.length - 1; i++) {
        const p = sidePolyLeft[i];
        line(p[0], p[1] + dy - 4, p[0], p[1] + dy, "#b6e6fc", 1);
      }
    }, "#1e3a6c");
  }

  function art(t) {
    const a = t * TAU / 48;
    const bob = Math.round(Math.sin(a) * 2.1);
    const bob2 = Math.round(Math.sin(a + 2.2) * 1.6);

    // Cold arctic deep ocean cutaway block
    part(() => {
      poly([[6, 33], [13, 21], [28, 15], [46, 15], [59, 22], [65, 34], [65, 47], [56, 57], [42, 62], [23, 61], [11, 55], [6, 44]], (x, y) => {
        if (y > 42) {
          const waveBand = Math.sin(x * 0.28 + a) * 0.08;
          return pick(SEA, 0.36 - (y - 43) / 36 + waveBand, x, y, 0.55);
        }
        const crest = Math.sin(x * 0.25 - a) * Math.cos(y * 0.22 + a) * 0.14;
        return pick(SEA, 0.62 - (y - 16) / 60 + crest, x, y, 0.5);
      });
      // Top surface border ripple line
      poly([[6, 33], [13, 21], [28, 15], [46, 15], [59, 22], [65, 34], [58, 43], [44, 49], [26, 49], [12, 43]], (x, y) => {
        const wave = Math.sin(x * 0.3 + y * 0.2 - a * 2) * 0.18;
        return pick(SEA.slice(1), 0.56 - (y - 18) / 56 + wave, x, y, 0.45);
      });
    }, "#0d1630");

    // Soft white waterline wave crests drifting across dark sea
    for (let i = 0; i < 6; i++) {
      const wx = 12 + ((i * 11 + Math.round(t * 0.8)) % 46);
      const wy = 20 + (i % 3) * 11 + (i === 5 ? 1 : 0);
      if (wx > 10 && wx < 59 && wy < 46) {
        line(wx, wy, wx + 4, wy, "#60b0ec", 1);
        if (i % 2 === 0) px(wx + 2, wy, "#d0f2ff");
      }
    }

    // Companion mini ice floe on top-left
    drawFloe(
      [[14, 24], [20, 21], [26, 23], [22, 27], [15, 27]],
      [[14, 24], [15, 27], [22, 27], [22, 31], [15, 31], [14, 28]],
      [[22, 27], [26, 23], [26, 27], [22, 31]],
      bob2
    );

    // Foam ring hugging main angular floe base (expands as floe dips down!)
    const ringGrow = bob > 0 ? 1 : 0;
    const foam = [[19 - ringGrow, 35], [27, 42 + ringGrow], [42, 42 + ringGrow], [52 + ringGrow, 35], [47, 27], [28, 26]];
    for (let i = 0; i < foam.length; i++) {
      const p1 = foam[i], p2 = foam[(i + 1) % foam.length];
      if (p1[1] > 28 || p2[1] > 28) {
        line(p1[0], p1[1] + bob * 0.3, p2[0], p2[1] + bob * 0.3, bob >= 0 ? "#e2f8ff" : "#80cef8", 2);
      }
    }

    // Main bold angular white ice floe slab bobbing smoothly
    drawFloe(
      [[17, 29], [23, 21], [31, 20], [37, 17], [46, 20], [54, 25], [51, 32], [44, 34], [36, 36], [24, 35]],
      [[17, 29], [24, 35], [36, 36], [36, 44], [24, 43], [17, 36]],
      [[36, 36], [44, 34], [51, 32], [54, 25], [54, 32], [51, 39], [44, 42], [36, 44]],
      bob
    );

    // Sharp angular snow ridge facets & ice crack lines on top of main floe
    poly([[23, 22 + bob], [31, 21 + bob], [37, 18 + bob], [45, 21 + bob], [41, 27 + bob], [26, 28 + bob]], "#ffffff");
    poly([[20, 29 + bob], [26, 28 + bob], [41, 27 + bob], [36, 35 + bob], [24, 34 + bob]], "#eaf6ff");
    poly([[41, 27 + bob], [45, 21 + bob], [53, 25 + bob], [50, 31 + bob], [36, 35 + bob]], "#cde6f8");
    // Crisp crystalline ridge & fracture lines
    line(24, 35 + bob, 36, 36 + bob, "#ffffff", 1);
    line(36, 36 + bob, 50, 32 + bob, "#eef8ff", 1);
    line(28, 25 + bob, 36, 29 + bob, "#b4dcf6", 1);
    line(36, 29 + bob, 43, 25 + bob, "#a4d0f0", 1);
    // Crisp icicle / bevel vertical ridge facets on front ice cliff wall
    line(24, 36 + bob, 24, 42 + bob, "#8fd2f8", 1);
    line(30, 36 + bob, 30, 42 + bob, "#bce8fc", 1);
    line(36, 36 + bob, 36, 43 + bob, "#5eb0e6", 1);
    line(44, 35 + bob, 44, 41 + bob, "#3880c0", 1);

    // Companion mini angular ice chunk on bottom-right
    drawFloe(
      [[48, 39], [54, 37], [59, 40], [54, 44], [47, 42]],
      [[47, 42], [54, 44], [54, 48], [47, 46]],
      [[54, 44], [59, 40], [59, 44], [54, 48]],
      -bob2
    );

    // Dark cold ocean depth shimmer lines on cutaway front face
    for (let x = 14; x <= 57; x += 7) {
      const wy = 48 + Math.round(Math.sin(x * 0.4 + a) * 1.4);
      line(x, wy, x + 3, wy, "#2a78bc", 1);
    }

    // Crisp icy sparkle stars twinkling on snow facets
    for (const [sx, sy, at] of [[31, 21, 5], [45, 24, 21], [53, 38, 36]]) {
      const u = (t - at + 48) % 48;
      if (u < 8) {
        const r = [0, 1, 2, 3, 2, 1, 0, 0][u];
        const yOff = sx > 50 ? -bob2 : bob;
        px(sx, sy + yOff, "#ffffff");
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy + yOff, k === r ? "#9be4ff" : "#ffffff");
          px(sx + k, sy + yOff, k === r ? "#9be4ff" : "#ffffff");
          px(sx, sy + yOff - k, k === r ? "#9be4ff" : "#ffffff");
          px(sx, sy + yOff + k, k === r ? "#9be4ff" : "#ffffff");
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_ice_floe_16bit;
},
function(){
const bg_sunny_meadow_16bit = (() => {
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
  const K = rgb("#251728");

  // Rounded-rect panel clip mask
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
    main[i] = typeof c === "number" ? c : rgb(c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function frameBorder() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }

  const SKY = ["#2c72d8", "#4898f0", "#76c0fa", "#a8dcff", "#d8f2ff"];
  const FAR = ["#4a9c84", "#68b894", "#90d0a8"];
  const MID = ["#24763c", "#389c44", "#5ec248", "#94dc5c"];
  const FORE = ["#1e642c", "#308e36", "#54b840", "#88dc50", "#bef46c"];

  function drawCumulus(cx, cy, sc) {
    const puffs = [[-8, 2.5, 4.2], [-3.5, -0.5, 5.2], [1.8, -2.5, 5.8], [6.5, 0.2, 4.8], [10.5, 3, 3.6]];
    // Cool lavender-blue cloud shadow base
    for (const [dx, dy, r] of puffs) oval(cx + dx * sc, cy + (dy + 1.3) * sc, r * sc, r * sc * 0.72, "#a8ccf0");
    // Soft cream mid layer
    for (const [dx, dy, r] of puffs) oval(cx + dx * sc, cy + dy * sc, r * sc, r * sc * 0.68, "#eaf4ff");
    // Bright pure white billowing crest
    for (const [dx, dy, r] of puffs) oval(cx + dx * sc - 0.6, cy + (dy - 1.0) * sc, r * sc * 0.76, r * sc * 0.54, "#ffffff");
    // Crisp flat cloud underside
    rect(cx - 10 * sc, cy + 3.5 * sc, 22 * sc, 1.8 * sc, "#98c0ea");
  }

  function art(t) {
    const a = t * TAU / 48;
    // Clear summer blue sky with Bayer gradient
    for (let y = Y0; y < Y0 + 36; y++) {
      for (let x = X0; x < X0 + W; x++) {
        px(x, y, pick(SKY, (y - Y0) / 34, x, y, 0.7));
      }
    }
    // Warm golden sun framed cleanly in clear upper-left sky
    const sunR = Math.sin(a) > 0 ? 4.8 : 4.3;
    oval(14, 15, sunR + 1.8, sunR + 1.8, "#ffe28a");
    oval(14, 15, 3.9, 3.9, "#fff4ad");
    oval(14, 15, 2.3, 2.3, "#ffffff");

    // Drifting billowing cumulonimbus clouds (clear blue sky between sun & main cloud)
    const drift1 = (t * 82 / 48);
    drawCumulus(((45 + drift1) % 82) - 10, 26, 0.92);
    drawCumulus(((16 + drift1) % 82) - 10, 29, 0.56);
    // Tiny soaring birds
    const bx1 = X0 + ((t * 58 / 48 + 24) % 58);
    const flap = Math.sin(a * 4) > 0 ? -1 : 1;
    px(bx1, 16, "#2c4c7c"); px(bx1 - 1, 16 + flap, "#2c4c7c"); px(bx1 + 1, 16 + flap, "#2c4c7c");
    const bx2 = X0 + ((t * 58 / 48 + 46) % 58);
    px(bx2, 20, "#3c6296"); px(bx2 - 1, 20 - flap, "#3c6296"); px(bx2 + 1, 20 - flap, "#3c6296");

    // Distant hazy blue-green hill ridge
    for (let x = X0; x < X0 + W; x++) {
      const yTop = Math.round(35 + 3.5 * Math.sin(x * 0.08 + 0.6));
      for (let y = yTop; y < Y0 + H; y++) px(x, y, pick(FAR, (y - yTop) / 16, x, y, 0.55));
      px(x, yTop, FAR[2]);
    }
    // Midground lush emerald hills
    for (let x = X0; x < X0 + W; x++) {
      const yTop = Math.round(40 - 4 * Math.sin(x * 0.095 - 0.5));
      for (let y = yTop; y < Y0 + H; y++) px(x, y, pick(MID, (y - yTop) / 18, x, y, 0.6));
      px(x, yTop, "#1c5830");
      px(x, yTop + 1, MID[3]);
    }
    // Foreground sunlit meadow slope
    for (let x = X0; x < X0 + W; x++) {
      const yTop = Math.round(47 + 3 * Math.sin(x * 0.11 + 1.8));
      for (let y = yTop; y < Y0 + H; y++) px(x, y, pick(FORE, (y - yTop) / 15, x, y, 0.55));
      px(x, yTop, "#184c26");
      px(x, yTop + 1, FORE[4]);
    }

    // Little cozy distant white fence peeking along midground ridge
    for (let fx = 14; fx <= 34; fx += 5) {
      const fy = Math.round(40 - 4 * Math.sin(fx * 0.095 - 0.5));
      rect(fx, fy - 3, 2, 4, "#fff6e2");
      px(fx + 1, fy - 2, "#d8bfa0");
    }
    line(14, 41, 34, 38, "#f0dfc0");

    // Foreground flower field swaying gently in a travelling wind wave
    const flowers = [
      [11, 51, "#ffffff", "#ffd840"], [16, 55, "#ff8ca8", "#fff6c0"], [21, 50, "#ffe448", "#d47818"],
      [26, 56, "#ffffff", "#ffd840"], [32, 52, "#ff8ca8", "#fff6c0"], [37, 57, "#ffe448", "#d47818"],
      [42, 51, "#8cc8ff", "#fff8d0"], [47, 55, "#ffffff", "#ffd840"], [52, 50, "#ff8ca8", "#fff6c0"],
      [57, 55, "#ffe448", "#d47818"], [14, 58, "#8cc8ff", "#fff8d0"], [45, 59, "#ff8ca8", "#fff6c0"],
      [30, 58, "#ffffff", "#ffd840"], [55, 58, "#ffffff", "#ffd840"], [23, 54, "#8cc8ff", "#fff8d0"]
    ];
    for (const [fx, fy, petal, center] of flowers) {
      const sway = Math.round(Math.sin(a * 2 - fx * 0.22) * 1.1);
      line(fx, fy + 2, fx + sway, fy - 1, FORE[0]);
      px(fx + sway, fy - 1, center);
      px(fx + sway - 1, fy - 1, petal);
      px(fx + sway + 1, fy - 1, petal);
      px(fx + sway, fy - 2, petal);
    }
    // Swaying front grass blades
    for (let gx = 8; gx <= 59; gx += 4) {
      const sway = Math.round(Math.sin(a * 2 - gx * 0.3) * 1.2);
      const gy = 60;
      px(gx, gy, FORE[0]);
      px(gx, gy - 1, FORE[2]);
      px(gx + sway, gy - 2, FORE[3]);
      px(gx + sway, gy - 3, FORE[4]);
    }

    frameBorder();
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_sunny_meadow_16bit;
},
function(){
const bg_sunset_beach_16bit = (() => {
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
  const K = rgb("#251728");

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
    main[i] = typeof c === "number" ? c : rgb(c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function frameBorder() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }

  const SKY = ["#361c5c", "#5e266c", "#9c3264", "#d64e50", "#f48238", "#ffc24c", "#fff0a6"];
  const SEA = ["#2a184c", "#4c2466", "#7a306a", "#a84464", "#d86454"];
  const SAND = ["#4c2624", "#7a402e", "#aa623c", "#d88e56", "#f0ba78"];

  function art(t) {
    const a = t * TAU / 48;
    const horizon = 34;

    // Sunset sky gradient
    for (let y = Y0; y < horizon; y++) {
      for (let x = X0; x < X0 + W; x++) {
        px(x, y, pick(SKY, (y - Y0) / (horizon - Y0), x, y, 0.75));
      }
    }

    // Distant twilight cloud ribbons glowing golden underneath
    for (const [cx0, cy, rw, colTop, colBot] of [[18, 17, 10, "#682a6c", "#f47e42"], [46, 20, 12, "#8c3268", "#ffc250"], [12, 26, 8, "#b03a5c", "#ffd668"]]) {
      const cx = X0 + ((cx0 + t * 58 / 48) % 72) - 8;
      oval(cx, cy, rw, 2.2, colTop);
      oval(cx + 2, cy - 1.2, rw * 0.65, 1.8, colTop);
      line(cx - rw * 0.7, cy + 1.5, cx + rw * 0.7, cy + 1.5, colBot, 1);
    }

    // Setting sun sinking at horizon with glowing halo
    const sunX = 29;
    oval(sunX, horizon - 1, 10, 10, "#ffbe4c");
    oval(sunX, horizon - 1, 7.2, 7.2, "#ffe276");
    oval(sunX, horizon - 1, 4.8, 4.8, "#fff8ca");

    // Ocean gradient below horizon
    for (let y = horizon; y < Y0 + H; y++) {
      const dy = (y - horizon) / (Y0 + H - horizon);
      for (let x = X0; x < X0 + W; x++) {
        const ripple = Math.sin(y * 1.15 - a * 2 + x * 0.14) * 0.08;
        px(x, y, pick(SEA, 0.85 - dy * 0.75 + ripple, x, y, 0.6));
      }
    }

    // Shimmering golden path reflection across the waves
    for (let y = horizon; y < 53; y++) {
      const p = (y - horizon) / (53 - horizon);
      const spread = 3 + p * 11;
      const sway = Math.sin(y * 0.8 - a * 2) * (1.2 + p * 1.6);
      const rowActive = Math.sin(y * 1.5 - a * 3) > -0.65;
      if (!rowActive) continue;
      const hw = Math.max(1, Math.round(spread * (0.65 + 0.35 * Math.sin(y * 1.2 + a * 2))));
      for (let dx = -hw; dx <= hw; dx++) {
        const dist = Math.abs(dx) / (hw + 0.5);
        const col = dist < 0.35 ? "#fff6be" : dist < 0.68 ? "#ffca4e" : "#f48238";
        px(sunX + sway + dx, y, col);
      }
    }

    // Distant silhouetted sea waves
    for (let i = 0; i < 6; i++) {
      const wx = X0 + 4 + ((i * 12 + Math.round(t * 0.5)) % 52);
      const wy = 39 + (i % 4) * 3;
      if (Math.abs(wx - sunX) > 10) line(wx, wy, wx + 4, wy, "#3c1c54", 1);
    }

    // Sweeping sandy beach curve at lower front + lapping white foam wave
    const lap = Math.sin(a * 2) * 1.5;
    for (let x = X0; x < X0 + W; x++) {
      const u = (x - X0) / W;
      const shore = Math.round(52 - u * 4 + Math.sin(u * 4.5 + 0.6) * 2.5);
      const foamY = shore + Math.round(lap * (0.5 + 0.5 * Math.sin(u * 5)));
      // Wet glossy dark sand rim
      px(x, foamY + 1, "#5e302c");
      px(x, foamY + 2, "#7a402e");
      // Animated white sea foam curling on shore
      if (Math.sin(x * 0.45 + a) > -0.5) {
        px(x, foamY, "#ffe8d6");
        px(x, foamY - 1, "#f4a890");
      }
      for (let y = foamY + 2; y < Y0 + H; y++) {
        const l = 0.25 + (x - X0) / 80 + (shore + 4 - y) * 0.04;
        px(x, y, pick(SAND, l, x, y, 0.5));
      }
    }
    // Small sparkling glint along wet sand edge
    for (let x = 14; x < 54; x += 9) {
      if (Math.sin(a * 2 + x) > 0.35) px(x, 53 + Math.round(lap), "#fff2be");
    }

    // Silhouetted swaying palm tree on right foreground shore
    const trunkBaseX = 56, trunkBaseY = 60;
    const frondSway = Math.sin(a) * 1.8;
    const trunkPts = [];
    for (let k = 0; k <= 16; k++) {
      const f = k / 16;
      const tx = trunkBaseX - f * f * 10;
      const ty = trunkBaseY - f * 31;
      trunkPts.push([tx, ty]);
    }
    for (let k = 0; k < trunkPts.length; k++) {
      const [tx, ty] = trunkPts[k];
      const w = k < 5 ? 3 : k < 12 ? 2 : 1;
      rect(tx - 1, ty, w + 1, 2, "#24122a");
      if (k % 3 === 0) px(tx - 1, ty, "#6c2c46");
    }
    const [topX, topY] = trunkPts[trunkPts.length - 1];
    // Coconuts under crown
    oval(topX, topY + 2, 2.2, 1.8, "#1e1026");
    // Gently arching palm fronds
    const angles = [-2.6, -2.0, -1.2, -0.4, 0.35, -3.05];
    for (let i = 0; i < angles.length; i++) {
      const ang = angles[i] + frondSway * 0.045;
      const len = i === 1 || i === 4 ? 12 : 14;
      for (let s = 0; s <= len; s++) {
        const f = s / len;
        const fx = topX + Math.cos(ang) * s;
        const fy = topY + Math.sin(ang) * s * 0.72 + f * f * 6.5;
        px(fx, fy, "#201028");
        px(fx, fy + 1, "#2a1432");
        if (s > 3 && s % 2 === 0) px(fx, fy + 2, "#201028");
        if (f < 0.7 && s > 2 && i < 3) px(fx, fy - 1, "#7c2e4c");
      }
    }

    // Tiny distant seabird silhouettes crossing warm glow
    const b1 = X0 + 8 + ((t * 50 / 48) % 50);
    const flap = Math.sin(a * 4) > 0 ? -1 : 1;
    px(b1, 22, "#3a1842"); px(b1 - 1, 22 + flap, "#3a1842"); px(b1 + 1, 22 + flap, "#3a1842");
    px(b1 + 7, 25, "#4c1c48"); px(b1 + 6, 25 - flap, "#4c1c48"); px(b1 + 8, 25 - flap, "#4c1c48");

    frameBorder();
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_sunset_beach_16bit;
},
function(){
const bg_starry_night_hill_16bit = (() => {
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
  const K = rgb("#141224");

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
    main[i] = typeof c === "number" ? c : rgb(c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function frameBorder() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }

  const SKY = ["#0b1026", "#111b40", "#1a2b5e", "#284282", "#3a5ca4"];
  const STARS = [
    [10, 14, 0, "#fff8d6"], [15, 22, 10, "#b8e0ff"], [22, 12, 22, "#ffffff"],
    [28, 19, 6, "#ffe896"], [34, 11, 18, "#ffffff"], [40, 16, 30, "#a8d4ff"],
    [45, 24, 4, "#fff6cc"], [52, 13, 14, "#ffffff"], [57, 20, 26, "#b8e0ff"],
    [12, 31, 34, "#ffffff"], [19, 28, 8, "#ffe896"], [31, 26, 40, "#a8d4ff"],
    [39, 30, 12, "#fff8d6"], [48, 31, 36, "#ffffff"], [56, 28, 20, "#ffe896"],
    [25, 34, 24, "#b8e0ff"], [50, 18, 42, "#ffffff"], [36, 21, 2, "#ffe896"],
    [8, 24, 16, "#b8e0ff"], [60, 15, 32, "#ffffff"], [42, 12, 28, "#fff8d6"],
    [29, 13, 38, "#b8e0ff"], [13, 19, 44, "#ffffff"]
  ];

  function art(t) {
    const a = t * TAU / 48;
    // Deep indigo starry night sky with faint diagonal Milky Way glow
    for (let y = Y0; y < Y0 + H; y++) {
      for (let x = X0; x < X0 + W; x++) {
        const mw = Math.exp(-Math.pow((y - (36 - (x - 10) * 0.45)) / 7.5, 2)) * 0.34;
        const l = (y - Y0) / 48 + mw;
        px(x, y, pick(SKY, l, x, y, 0.72));
      }
    }

    // Glowing crescent moon in upper-left sky with soft dithered halo
    const mx = 17, my = 18;
    for (let y = my - 10; y <= my + 10; y++) {
      for (let x = mx - 10; x <= mx + 10; x++) {
        const d = Math.hypot(x - mx, y - my);
        if (d < 9.5 && d > 4.8 && (BAYER[(y & 3) * 4 + (x & 3)] < (d < 7.2 ? 9 : 4))) px(x, y, "#34549a");
      }
    }
    for (let y = my - 6; y <= my + 6; y++) {
      for (let x = mx - 6; x <= mx + 6; x++) {
        const inOuter = Math.hypot(x - mx, y - my) <= 5.4;
        const inInner = Math.hypot(x - (mx + 2.6), y - (my - 1.3)) <= 4.6;
        if (inOuter && !inInner) {
          px(x, y, x < mx - 1 ? "#fffbe0" : "#ffdf6c");
        }
      }
    }

    // Twinkling stars of varied hues and phases
    for (let i = 0; i < STARS.length; i++) {
      const [sx, sy, ph, col] = STARS[i];
      const v = Math.sin(a * 2 + ph * 0.35);
      if (v > -0.65) px(sx, sy, col);
      if (v > 0.55 && i % 2 === 0) {
        px(sx, sy, "#ffffff");
        px(sx - 1, sy, "#8cb8f0"); px(sx + 1, sy, "#8cb8f0");
        px(sx, sy - 1, "#8cb8f0"); px(sx, sy + 1, "#8cb8f0");
      }
      if (v > 0.85 && i % 5 === 0) {
        px(sx - 1, sy, col); px(sx + 1, sy, col);
        px(sx, sy - 1, col); px(sx, sy + 1, col);
        px(sx - 2, sy, "#5880c0"); px(sx + 2, sy, "#5880c0");
        px(sx, sy - 2, "#5880c0"); px(sx, sy + 2, "#5880c0");
      }
    }

    // Dramatic shooting star gliding smoothly across upper right sky (frames 8..24)
    if (t >= 8 && t <= 24) {
      const p = (t - 8) / 16;
      const hx = 59 - p * 34;
      const hy = 11 + p * 16;
      for (let k = 0; k <= 12; k++) {
        const tx = hx + k * 0.9;
        const ty = hy - k * 0.42;
        if (k < 2) { px(tx, ty, "#ffffff"); px(tx - 1, ty, "#fff8d6"); px(tx, ty + 1, "#fff8d6"); }
        else if (k < 5) px(tx, ty, "#ffe896");
        else if (k < 9) px(tx, ty, "#8cb8ff");
        else px(tx, ty, "#3c62b4");
      }
    }
    // Second subtle distant shooting star (frames 32..42)
    if (t >= 32 && t <= 42) {
      const p = (t - 32) / 10;
      const hx = 40 - p * 20;
      const hy = 14 + p * 10;
      for (let k = 0; k <= 7; k++) {
        px(hx + k * 0.8, hy - k * 0.4, k < 2 ? "#ffffff" : k < 5 ? "#b8e0ff" : "#3a5ca4");
      }
    }

    // Distant twilight ridge silhouette
    for (let x = X0; x < X0 + W; x++) {
      const yTop = Math.round(45 - 3.5 * Math.sin(x * 0.08 + 2.2));
      for (let y = yTop; y < Y0 + H; y++) px(x, y, "#152044");
      px(x, yTop, "#284078");
    }

    // Main foreground night hill silhouette softly rim-lit by moonlight
    for (let x = X0; x < X0 + W; x++) {
      const hillTop = Math.round(46 - 7.5 * Math.exp(-Math.pow((x - 28) / 20, 2)) + 2.5 * Math.cos(x * 0.12));
      for (let y = hillTop; y < Y0 + H; y++) {
        px(x, y, y < hillTop + 3 ? "#131c36" : "#0b1024");
      }
      // Cool cyan moonlight crest rim
      px(x, hillTop, x < 34 ? "#5a82c4" : "#2c4680");
      if (x % 3 === 0) px(x, hillTop - 1, "#162448");
    }

    // Iconic lone tree silhouette perched atop the hill
    const tx = 27, ty = 41;
    const sway = Math.round(Math.sin(a) * 0.7);
    // Curved sturdy trunk & roots
    line(tx, ty + 1, tx, ty - 9, "#090c1a", 2);
    line(tx - 1, ty + 1, tx - 3, ty + 2, "#090c1a", 1);
    line(tx + 1, ty + 1, tx + 3, ty + 2, "#090c1a", 1);
    line(tx, ty - 5, tx - 4, ty - 8, "#090c1a", 1);
    line(tx, ty - 6, tx + 4, ty - 9, "#090c1a", 1);
    // Moonlit layered canopy puffs
    const puffs = [[-5, -10, 4.5], [4, -11, 4.2], [-2, -14, 5.2], [2, -13, 4.6], [0, -10, 4.8]];
    // Moonlight silver-blue rim on top-left facing the crescent moon
    for (const [dx, dy, r] of puffs) oval(tx + dx + sway - 0.8, ty + dy - 0.8, r, r * 0.85, "#4c72b4");
    for (const [dx, dy, r] of puffs) oval(tx + dx + sway, ty + dy, r, r * 0.85, "#0a0e20");
    // Moonlit leafy highlights on left canopy rim
    px(tx - 9 + sway, ty - 11, "#7aa6e8");
    px(tx - 7 + sway, ty - 14, "#7aa6e8");
    px(tx - 4 + sway, ty - 18, "#8cb8f0");
    px(tx - 2 + sway, ty - 18, "#5a82c4");

    // Two softly glowing fireflies drifting peacefully over the grass
    const ff1x = 40 + Math.sin(a) * 5;
    const ff1y = 48 + Math.cos(a * 2) * 2.5;
    px(ff1x, ff1y, Math.sin(a * 3) > -0.2 ? "#ffe878" : "#6a6c30");
    const ff2x = 16 + Math.cos(a + 1.4) * 4;
    const ff2y = 51 + Math.sin(a * 2) * 2;
    px(ff2x, ff2y, Math.cos(a * 3) > -0.2 ? "#d8ff90" : "#406c38");

    frameBorder();
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_starry_night_hill_16bit;
},
function(){
const bg_cherry_park_16bit = (() => {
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
  const K = rgb("#251728");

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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function frameBorder() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }

  const SKY = ["#3c88e0", "#68b4f8", "#a0d6ff", "#d4eeff"];
  const GRASS = ["#246c34", "#3c9844", "#68c250", "#9ee468"];
  const PATH = ["#9e8064", "#c4a886", "#e4cfa8", "#f6ebd4"];
  const SAKURA = ["#8c2e5a", "#c4527e", "#ec84aa", "#ffb8d2", "#ffe8f2"];
  const BARK = ["#2d181a", "#4a2a28", "#6e4238", "#925c4c"];

  function blossomCluster(cx, cy, rx, ry) {
    // Organic irregular scalloped sakura boughs instead of single smooth oval
    const sub = [
      [-rx * 0.45, ry * 0.15, rx * 0.56, ry * 0.55],
      [rx * 0.42, ry * 0.18, rx * 0.52, ry * 0.52],
      [-rx * 0.18, -ry * 0.3, rx * 0.58, ry * 0.55],
      [rx * 0.25, -ry * 0.22, rx * 0.48, ry * 0.5],
      [0, ry * 0.05, rx * 0.65, ry * 0.58]
    ];
    for (const [dx, dy, sr, sy] of sub) oval(cx + dx, cy + dy + 1.4, sr, sy, SAKURA[0]);
    for (const [dx, dy, sr, sy] of sub) oval(cx + dx, cy + dy + 0.4, sr * 0.94, sy * 0.9, SAKURA[1]);
    for (const [dx, dy, sr, sy] of sub) oval(cx + dx - 0.5, cy + dy - 0.4, sr * 0.82, sy * 0.78, SAKURA[2]);
    for (const [dx, dy, sr, sy] of sub) oval(cx + dx - 0.9, cy + dy - 1.2, sr * 0.55, sy * 0.5, SAKURA[3]);
    // Crisp sparkling blossom highlight flecks
    for (let i = 0; i < 6; i++) {
      const fx = cx + ((i * 5 + Math.round(cy)) % Math.max(3, Math.round(rx * 1.4))) - rx * 0.7;
      const fy = cy + ((i * 3) % Math.max(3, Math.round(ry))) - ry * 0.7;
      px(fx, fy, SAKURA[4]);
    }
    // Deep recessed petal underside flecks for lush 16bit depth
    for (let i = 0; i < 4; i++) {
      const fx = cx + ((i * 7 + Math.round(cx)) % Math.max(3, Math.round(rx * 1.2))) - rx * 0.6;
      const fy = cy + ry * 0.45 + (i % 2);
      px(fx, fy, SAKURA[0]);
    }
  }

  function art(t) {
    const a = t * TAU / 48;
    // Clear spring blue sky
    for (let y = Y0; y < 41; y++) {
      for (let x = X0; x < X0 + W; x++) px(x, y, pick(SKY, (y - Y0) / 34, x, y, 0.65));
    }
    // Soft wispy spring clouds
    oval(34, 15, 10, 3, "#eef6ff");
    oval(30, 14, 5, 2.5, "#ffffff");
    oval(39, 15, 5, 2, "#ffffff");

    // Lush park lawn verges
    for (let y = 39; y < Y0 + H; y++) {
      for (let x = X0; x < X0 + W; x++) px(x, y, pick(GRASS, 0.3 + (y - 39) / 28, x, y, 0.55));
    }
    // Central perspective park path narrowing to distant vanishing point
    poly([[30, 39], [38, 39], [52, 61], [16, 61]], (x, y) => pick(PATH, 0.72 - (y - 39) / 48 + Math.sin(x * 0.35 + y * 0.4) * 0.08, x, y, 0.5));
    line(30, 39, 16, 61, "#7c6248", 1);
    line(38, 39, 52, 61, "#7c6248", 1);

    // Distant pink sakura hedge & haze framing horizon
    for (let x = 22; x <= 46; x += 6) blossomCluster(x, 34, 5, 4);

    // Mid-depth park trunks lining path (left and right pairs)
    const trees = [
      { bx: 24, by: 45, h: 16, w: 3, canopy: [[22, 27, 8, 6], [28, 25, 7, 5]] },
      { bx: 44, by: 45, h: 16, w: 3, canopy: [[46, 27, 8, 6], [40, 25, 7, 5]] },
      { bx: 12, by: 56, h: 25, w: 5, canopy: [[12, 22, 12, 9], [23, 18, 10, 8], [16, 13, 11, 7], [28, 13, 7, 5]] },
      { bx: 56, by: 56, h: 25, w: 5, canopy: [[56, 22, 12, 9], [45, 18, 10, 8], [52, 13, 11, 7], [40, 13, 7, 5]] }
    ];
    for (const tr of trees) {
      // Soft ground shadow under trunk
      oval(tr.bx, tr.by + 1, tr.w + 3, 2, "#1c5428");
      // Textured dark bark trunk with curved branches
      for (let k = 0; k < tr.h; k++) {
        const lean = tr.bx < 34 ? k * 0.14 : -k * 0.14;
        const w = k < 5 ? tr.w + 1 : Math.max(2, tr.w - Math.floor(k / 10));
        rect(tr.bx - w / 2 + lean, tr.by - k, w, 1, BARK[1]);
        px(tr.bx - w / 2 + lean, tr.by - k, BARK[0]);
        px(tr.bx + w / 2 - 1 + lean, tr.by - k, BARK[2]);
      }
      // Lush overhanging blossom branches
      if (tr.bx < 34) line(tr.bx + 2, tr.by - tr.h + 5, tr.bx + 12, tr.by - tr.h - 3, BARK[0], 2);
      else line(tr.bx - 2, tr.by - tr.h + 5, tr.bx - 12, tr.by - tr.h - 3, BARK[0], 2);
    }

    // Back canopies first, then lush foreground arch
    const sway = Math.round(Math.sin(a) * 0.8);
    for (let i = 0; i < trees.length; i++) {
      for (const [cx, cy, rx, ry] of trees[i].canopy) {
        blossomCluster(cx + (i > 1 ? sway : 0), cy, rx, ry);
      }
    }

    // Scattered fallen pink sakura petals dusting grass & walkway
    const carpets = [
      [18, 52], [20, 56], [24, 59], [28, 53], [33, 57], [38, 52], [41, 58], [47, 54],
      [9, 59], [53, 59], [26, 48], [42, 47], [31, 44], [36, 46], [19, 49], [49, 50]
    ];
    for (let i = 0; i < carpets.length; i++) {
      const [px0, py0] = carpets[i];
      px(px0, py0, i % 3 === 0 ? "#ffe8f2" : "#ffb0cc");
      if (i % 2 === 0) px(px0 + 1, py0, "#f084aa");
    }

    // Classic park lamp post peeking subtly on left side
    rect(28, 34, 1, 9, "#2d2a3a");
    rect(27, 32, 3, 2, "#fff2b0");

    // Countless swirling sakura petals drifting diagonally across the entire park
    for (let i = 0; i < 20; i++) {
      const speed = 1 + (i % 2);
      const u = ((t * speed + i * 7) % 48) / 48;
      const px0 = X0 + ((i * 17 + 62 - u * 66 + Math.sin(u * TAU * 2 + i) * 5) % 62) - 2;
      const py0 = Y0 + ((i * 13 + u * 56) % 56);
      const col = i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#ffc8dc" : "#ff8ab4";
      px(px0, py0, col);
      if (i % 4 === 0) px(px0 + 1, py0 + 1, "#ffe8f2");
    }

    frameBorder();
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cherry_park_16bit;
},
function(){
const bg_cozy_library_16bit = (() => {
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
  const K = rgb("#251728");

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
    main[i] = typeof c === "number" ? c : rgb(c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function frameBorder() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }

  const WALL = ["#2e1b18", "#482a20", "#643c2c", "#845036"];
  const WOOD = ["#26140e", "#462418", "#6e3c24", "#985834", "#be7a48"];
  const BOOKS = [
    ["#7a1c28", "#c83848"], ["#1c4e38", "#348a5c"], ["#1c326e", "#3c62b8"],
    ["#8c5c18", "#dca434"], ["#582a68", "#9852aa"], ["#b09878", "#e8d6b8"],
    ["#1a5c68", "#389ca8"], ["#8c3822", "#d8643c"]
  ];

  function drawShelf(sx, sw) {
    // Frame backing
    rect(sx, Y0, sw, 43, WOOD[0]);
    rect(sx + 1, Y0, sw - 2, 42, WOOD[1]);
    // Five floor-to-ceiling book rows
    const rows = [9, 17, 25, 33, 41];
    for (let r = 0; r < rows.length; r++) {
      const sy = rows[r];
      // Colorful books across shelf
      let bx = sx + 2;
      let idx = r * 7 + sx;
      while (bx < sx + sw - 3) {
        const bw = 2 + (idx % 2);
        const bh = 5 + ((idx * 3) % 3);
        const [dk, lt] = BOOKS[idx % BOOKS.length];
        if (bx + bw <= sx + sw - 2) {
          rect(bx, sy + 6 - bh, bw, bh, lt);
          px(bx, sy + 6 - bh, dk);
          rect(bx + bw - 1, sy + 6 - bh, 1, bh, dk);
          // Gold spine band detail
          if (idx % 2 === 0) rect(bx, sy + 6 - bh + 2, bw, 1, "#f0d480");
        }
        bx += bw;
        idx++;
      }
      // Horizontal shelf plank with bevel highlight
      rect(sx, sy + 6, sw, 2, WOOD[2]);
      rect(sx, sy + 6, sw, 1, WOOD[3]);
      rect(sx, sy + 8, sw, 1, WOOD[0]);
    }
    // Outer side pilasters
    rect(sx, Y0, 1, 44, WOOD[2]);
    rect(sx + sw - 1, Y0, 1, 44, WOOD[0]);
  }

  function art(t) {
    const a = t * TAU / 48;
    // Warm cozy plaster back wall
    for (let y = Y0; y < 50; y++) {
      for (let x = X0; x < X0 + W; x++) {
        px(x, y, pick(WALL, 0.55 - (y - 24) * 0.015 - Math.abs(x - 34) / 70, x, y, 0.65));
      }
    }
    // Wooden plank floor
    for (let y = 50; y < Y0 + H; y++) {
      for (let x = X0; x < X0 + W; x++) {
        const seam = ((y - 50) % 3 === 0) || ((x + (y >> 1) * 9) % 14 === 0);
        const glow = Math.max(0, 1 - Math.abs(x - 37) / 14) * 0.35;
        px(x, y, seam ? WOOD[0] : pick(WOOD.slice(1), 0.3 + glow + (56 - y) * 0.02, x, y, 0.45));
      }
    }
    // Baseboard trim
    rect(X0, 49, W, 2, WOOD[2]);
    rect(X0, 49, W, 1, WOOD[4]);

    // Floor-to-ceiling wooden bookshelves on left & right walls
    drawShelf(5, 19);
    drawShelf(44, 19);

    // Classic wooden rolling ladder leaning slightly on right shelf
    line(48, 12, 46, 52, WOOD[3]);
    line(51, 12, 49, 52, WOOD[2]);
    for (let ly = 16; ly <= 48; ly += 6) line(47, ly, 50, ly, WOOD[4]);

    // Big iconic round sunlit casement in the center back wall
    const wx = 34, wy = 24, wr = 9.5;
    // Thick beveled wood round frame
    oval(wx, wy, wr + 2.2, wr + 2.2, WOOD[0]);
    oval(wx, wy, wr + 1.4, wr + 1.4, WOOD[3]);
    oval(wx, wy, wr + 0.4, wr + 0.4, WOOD[4]);
    // Bright sunlit sky & faint green treetops visible outside
    for (let y = Math.floor(wy - wr); y <= Math.ceil(wy + wr); y++) {
      for (let x = Math.floor(wx - wr); x <= Math.ceil(wx + wr); x++) {
        if ((x - wx) * (x - wx) + (y - wy) * (y - wy) <= wr * wr - 0.5) {
          if (y > 28 + Math.sin(x * 0.45) * 1.5) px(x, y, y > 30 ? "#4ca448" : "#7ad45c");
          else if (y > 24) px(x, y, "#e8f6ff");
          else px(x, y, "#9ad4ff");
        }
      }
    }
    // Cross mullions
    rect(wx - 1, wy - wr, 2, wr * 2, WOOD[2]);
    rect(wx - wr, wy - 1, wr * 2, 2, WOOD[2]);
    px(wx, wy - wr + 1, WOOD[4]);
    // Warm sunlit wooden sill with ledge trim
    rect(23, 35, 22, 2, WOOD[3]);
    rect(23, 37, 22, 1, WOOD[0]);

    // Cozy miniature wooden reading desk/bench & stack of books under sill
    rect(27, 45, 14, 2, WOOD[4]);
    rect(28, 47, 2, 5, WOOD[1]);
    rect(38, 47, 2, 5, WOOD[1]);
    // Little stacked books on table
    rect(30, 43, 5, 2, "#c83848");
    rect(30, 43, 5, 1, "#f07c7c");
    rect(31, 41, 4, 2, "#348a5c");
    px(35, 44, "#fff2c0");

    // Soft tasteful warm light pool across lower wooden floor from round pane
    oval(39, 55, 11, 3.2, "#b87e3e");
    oval(38, 55, 7, 2.0, "#e4b664");
    oval(37, 55, 4, 1.1, "#f6db96");

    // Subtle delicate diagonal sunbeam ribbons (light touch so desk & books stay crisp)
    for (let k = 0; k < 2; k++) {
      const offX = k * 7;
      for (let s = 0; s < 34; s++) {
        const bx = 30 + offX + s * 0.22;
        const by = 22 + s;
        if (by < 56 && mask[Math.round(by) * N + Math.round(bx)]) {
          if ((Math.round(by) % 3) === 0 && (Math.round(bx) < 28 || Math.round(bx) > 36 || by > 48 || by < 39)) {
            px(bx, by, "#f8e4a8");
          }
        }
      }
    }

    // Tiny luminous dust motes peacefully dancing inside the sunbeam
    for (let i = 0; i < 14; i++) {
      const p = ((t + i * 4) % 48) / 48;
      const mx = 29 + (i % 6) * 3.2 + Math.sin(a * 2 + i * 1.7) * 2.2 + p * 5;
      const my = 18 + ((i * 7 + p * 28) % 36);
      if (mx > 25 && mx < 50) {
        const bright = Math.sin(a * 2 + i) > -0.2;
        px(mx, my, bright ? "#fffbe0" : "#e8c46c");
      }
    }

    frameBorder();
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cozy_library_16bit;
},
function(){
const bg_dungeon_corridor_16bit = (() => {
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
  const K = rgb("#161420");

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
    main[i] = typeof c === "number" ? c : rgb(c);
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
  function frameBorder() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }

  const COOL = ["#181824", "#282a3d", "#3d415a", "#585e7c", "#7c84a4"];
  const WARM = ["#2a1c20", "#4d2f2b", "#7c4832", "#b46e38", "#e8a44c"];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function shadeBrick(x, y, base, glow) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const ramp = glow > 0.24 ? WARM : COOL;
    const l = Math.max(0, Math.min(0.99, base + glow * 0.55 + d * 0.18));
    return ramp[Math.floor(l * ramp.length)];
  }

  function drawTorch(tx, ty, t, phase) {
    const pulse = Math.sin((t * TAU / 12) + phase) * 0.5 + 0.5;
    const sway = Math.round(Math.sin((t * TAU / 16) + phase) * 0.9);
    // Iron bracket & sconce
    rect(tx - 1, ty + 2, 3, 7, "#242230");
    px(tx, ty + 2, "#606480");
    rect(tx - 2, ty + 1, 5, 2, "#4a4c62");
    px(tx - 2, ty + 1, "#8488a4");
    // Wooden handle stick
    rect(tx - 1, ty + 2, 2, 6, "#5c341e");
    // Animated layered flame
    const fh = 5 + Math.round(pulse * 2);
    for (let j = 0; j < fh; j++) {
      const f = j / fh;
      const sx = tx + Math.round(sway * f);
      const hw = Math.max(0, Math.round((1 - f * 0.9) * 2.2));
      for (let i = -hw; i <= hw; i++) {
        let col = "#e03418";
        if (Math.abs(i) < hw && f < 0.72) col = "#ff841c";
        if (Math.abs(i) === 0 && f < 0.48) col = "#ffe448";
        if (j === 1 && i === 0) col = "#fffbe0";
        px(sx + i, ty - j, col);
      }
    }
    // Floating ember spark rising from torch
    const emY = ty - fh - ((t + Math.round(phase * 3)) % 6);
    if ((t + Math.round(phase)) % 3 !== 0) px(tx + sway, emY, "#ffba48");
  }

  function art(t) {
    const a = t * TAU / 48;
    const flickL = 0.85 + Math.sin(a * 4) * 0.16 + Math.sin(a * 9) * 0.08;
    const flickR = 0.85 + Math.cos(a * 4 + 1.2) * 0.16 + Math.sin(a * 7) * 0.08;
    const cx = 34, cy = 32;

    // 1-point perspective stone brick corridor (ceiling, left/right walls, cobbled floor)
    for (let y = Y0; y < Y0 + H; y++) {
      for (let x = X0; x < X0 + W; x++) {
        if (!mask[y * N + x]) continue;
        const dx = x - cx, dy = y - cy;
        const distWallX = Math.abs(dx) / 29;
        const distWallY = Math.abs(dy) / 27;

        // Warm torchlight contribution from both wall torches
        const dL = Math.hypot(x - 16, y - 27);
        const dR = Math.hypot(x - 52, y - 27);
        const glow = Math.max(0, 1 - dL / 22) * flickL * 0.8 + Math.max(0, 1 - dR / 22) * flickR * 0.8;

        // Vanishing dark arched hallway doorway at center
        if (Math.abs(dx) <= 9 && dy >= -8 && dy <= 10) {
          const inArch = dy >= -2 || (dx * dx + (dy + 2) * (dy + 2) <= 81);
          if (inArch) {
            px(x, y, dy > 5 && Math.abs(dx) < 5 ? "#1c1c2a" : "#0b0b14");
            continue;
          }
        }

        const backWall = distWallX < 0.48 && distWallY < 0.56;
        let depth = Math.max(distWallX, distWallY);
        if (backWall) {
          // Far archway frame masonry
          const mortar = (y % 5 === 0) || ((x + (y / 5 | 0) * 4) % 8 === 0);
          px(x, y, mortar ? "#0e0e18" : shadeBrick(x, y, 0.25, glow * 0.55));
        } else if (distWallX >= distWallY) {
          // Left and right perspective stone walls
          const z = 12 / (Math.abs(dx) + 0.1);
          const wy = (dy) * z;
          const mortar = (Math.floor(Math.abs(z * 12)) % 6 === 0) || (Math.floor(wy * 0.9 + (Math.floor(z * 2) % 2) * 2.5) % 5 === 0);
          px(x, y, mortar ? "#10101a" : shadeBrick(x, y, 0.18 + depth * 0.42, glow));
        } else if (dy < 0) {
          // Perspective arched stone ceiling
          const z = 12 / (Math.abs(dy) + 0.1);
          const mortar = (Math.floor(z * 10) % 5 === 0) || (Math.floor(dx * z * 0.6) % 5 === 0);
          px(x, y, mortar ? "#0e0e18" : shadeBrick(x, y, 0.12 + depth * 0.34, glow * 0.8));
        } else {
          // Perspective cobbled dungeon floor
          const z = 12 / (Math.abs(dy) + 0.1);
          const u = dx * z * 0.65;
          const mortar = (Math.floor(z * 11) % 4 === 0) || (Math.floor(u + (Math.floor(z * 3) % 2) * 2) % 4 === 0);
          px(x, y, mortar ? "#10101a" : shadeBrick(x, y, 0.22 + depth * 0.4, glow * 0.9));
        }
      }
    }

    // Thick arched stone doorframe border around vanishing doorway
    for (let ang = 0; ang <= 16; ang++) {
      const th = Math.PI + (ang / 16) * Math.PI;
      const ax = cx + Math.cos(th) * 9.5;
      const ay = cy - 2 + Math.sin(th) * 7.5;
      oval(ax, ay, 1.4, 1.4, "#4a4e68");
      px(ax, ay - 0.5, "#747a98");
    }
    rect(23, 30, 2, 13, "#3c4058");
    rect(43, 30, 2, 13, "#3c4058");

    // Lush mossy patches clinging to damp stone corners and cracks
    const moss = [
      [10, 56, 3], [14, 58, 2], [20, 52, 2], [49, 55, 3], [55, 58, 2],
      [11, 47, 2], [56, 46, 2], [22, 43, 1], [46, 44, 1], [15, 16, 2]
    ];
    for (const [mx, my, r] of moss) {
      oval(mx, my, r, r * 0.6, "#1f4828");
      oval(mx - 0.5, my - 0.5, Math.max(0.8, r * 0.6), Math.max(0.6, r * 0.4), "#468c3e");
      px(mx - 1, my - 1, "#70ba52");
    }

    // Faint cold water puddle gleaming in stone floor near right side
    oval(36, 54, 6, 1.8, "#18243a");
    px(33, 54, "#4e72a4");
    px(38, 54, flickR > 0.88 ? "#ffb458" : "#3a5684");

    // Two blazing animated wall torches illuminating the stone corridor
    drawTorch(16, 27, t, 0);
    drawTorch(52, 27, t, 2.5);

    frameBorder();
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_dungeon_corridor_16bit;
}
]);
