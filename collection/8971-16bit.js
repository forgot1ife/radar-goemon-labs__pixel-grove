window.pixelBatch("8971-16bit",[
function(){
const bg_winter_village_16bit = (() => {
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
  const K = rgb("#161a30");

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

  const SKY = ["#121a38", "#1d2d58", "#2d457c", "#4664a0"];
  const SNOW = ["#84a6d4", "#b4d0ec", "#dcebfa", "#ffffff"];

  function pine(cx, by, h) {
    for (let k = 0; k < 3; k++) {
      const ty = by - h + k * 4;
      const hw = 3 + k * 2;
      poly([[cx, ty], [cx + hw, ty + 6], [cx - hw, ty + 6]], (x, y) => (y < ty + 2.5 ? SNOW[2] : x < cx ? "#284c58" : "#182c3a"));
    }
  }

  function house(cx, by, w, h, wallCol, roofDark, lit, t) {
    const hw = Math.round(w / 2);
    // Warm golden light spill on snow under glowing panes
    if (lit) oval(cx, by + 2, hw + 3, 2.5, "#f0d494");
    // Chimney with curling puff of cozy smoke
    const chX = cx + Math.round(hw * 0.45);
    const chY = by - h - 7;
    rect(chX, chY, 3, 6, "#584448");
    px(chX, chY, "#ffffff"); px(chX + 1, chY, "#e8f4ff"); px(chX + 2, chY, "#b4d0ec");
    for (let s = 0; s < 3; s++) {
      const p = ((t + s * 16) % 48) / 48;
      const sx = chX + 1 + Math.sin(p * TAU + cx) * 2.2;
      const sy = chY - 2 - p * 9;
      oval(sx, sy, 1.4 - p * 0.4, 1.1, p < 0.5 ? "#c8d8ee" : "#708cb8");
    }
    // Cottage timber/plaster wall
    rect(cx - hw, by - h, w, h, wallCol);
    rect(cx + hw - 2, by - h, 2, h, "#3a2e38");
    // Wooden door
    rect(cx - 2, by - 5, 4, 5, "#4d2a1c");
    px(cx - 1, by - 4, "#6e3e28");
    // Warm glowing cottage pane with cross mullions
    const winCol = lit ? "#ffd858" : "#e8a838";
    rect(cx - hw + 2, by - h + 3, 4, 4, "#382422");
    rect(cx - hw + 2, by - h + 3, 4, 4, winCol);
    px(cx - hw + 3, by - h + 4, "#fffbe0");
    if (w >= 14) {
      rect(cx + hw - 6, by - h + 3, 4, 4, winCol);
      px(cx + hw - 5, by - h + 4, "#fffbe0");
    }
    // Steep pitched gable roof draped in thick scalloped snow
    poly([[cx, by - h - 9], [cx + hw + 2, by - h + 1], [cx - hw - 2, by - h + 1]], roofDark);
    poly([[cx, by - h - 10], [cx + hw + 3, by - h - 1], [cx + hw + 1, by - h + 1], [cx, by - h - 6], [cx - hw - 1, by - h + 1], [cx - hw - 3, by - h - 1]], (x, y) => (y < by - h - 4 ? "#ffffff" : x > cx ? "#c4dcf4" : "#eef6ff"));
  }

  function art(t) {
    const a = t * TAU / 48;
    // Deep quiet winter night sky
    for (let y = Y0; y < 38; y++) {
      for (let x = X0; x < X0 + W; x++) px(x, y, pick(SKY, (y - Y0) / 30, x, y, 0.7));
    }
    // Soft pale winter moon behind upper haze
    oval(48, 16, 6, 6, "#5c7cb4");
    oval(48, 16, 4, 4, "#d8e8fa");
    oval(48, 16, 2.5, 2.5, "#ffffff");

    // Distant snow-covered mountain ridge & evergreens
    for (let x = X0; x < X0 + W; x++) {
      const yTop = Math.round(35 + 4 * Math.sin(x * 0.09 + 1.0));
      for (let y = yTop; y < Y0 + H; y++) px(x, y, pick(SNOW, 0.25 + (38 - y) * 0.02, x, y, 0.5));
      px(x, yTop, "#e8f4ff");
    }
    pine(10, 38, 12); pine(18, 37, 10); pine(52, 38, 13); pine(59, 40, 11);

    // Midground village snow hill
    for (let x = X0; x < X0 + W; x++) {
      const yTop = Math.round(44 - 3 * Math.sin(x * 0.08));
      for (let y = yTop; y < Y0 + H; y++) px(x, y, pick(SNOW, 0.85 - (y - yTop) / 22, x, y, 0.5));
      px(x, yTop, "#ffffff");
    }

    // Three cozy snow-capped village cottages glowing warmly in the snow
    house(16, 49, 12, 9, "#8c7066", "#422c3c", true, t);
    house(48, 50, 13, 10, "#7c6864", "#3c2838", true, t);
    house(33, 55, 16, 11, "#9a7a68", "#4e2832", true, t);

    // Foreground snowy drift bank
    for (let x = X0; x < X0 + W; x++) {
      const yTop = Math.round(56 + 2 * Math.sin(x * 0.14 + 2.0));
      for (let y = yTop; y < Y0 + H; y++) px(x, y, pick(SNOW, 0.72 - (y - yTop) * 0.1, x, y, 0.45));
      px(x, yTop, "#ffffff");
    }

    // Little glowing village lantern post beside center house
    const glow = Math.sin(a * 4) > 0;
    rect(22, 47, 1, 9, "#222436");
    rect(21, 45, 3, 3, glow ? "#ffe878" : "#ffba48");
    px(22, 46, "#fffbe0");
    px(22, 44, "#2c3044");

    // Drifting layered snowflakes (big fluffy foreground + fine background)
    for (let i = 0; i < 26; i++) {
      const speed = i % 3 === 0 ? 2 : 1;
      const u = ((t * speed + i * 5) % 48) / 48;
      const sx = X0 + ((i * 19 + Math.sin(a + i) * 4 + 62) % 58);
      const sy = Y0 + ((i * 11 + u * 54) % 54);
      if (i % 5 === 0) {
        rect(sx, sy, 2, 2, "#ffffff");
      } else {
        px(sx, sy, i % 2 === 0 ? "#ffffff" : "#cce2fa");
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
return bg_winter_village_16bit;
},
function(){
const bg_autumn_forest_16bit = (() => {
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

  const SKY = ["#5c8ec8", "#94c2e8", "#f0d8a8", "#ffe8b4"];
  const RED_L = ["#5c141c", "#982424", "#d84028", "#ff723c"];
  const ORNG_L = ["#6c2410", "#b44c18", "#e88424", "#ffc244"];
  const GOLD_L = ["#784c0c", "#be8418", "#f0bc28", "#ffea74"];
  const BARK = ["#281614", "#46261e", "#6e3e2c", "#94583c"];

  function leafCluster(cx, cy, rx, ry, ramp) {
    // Organic scalloped autumn foliage puffs with crisp clustered leaf highlights
    const sub = [
      [-rx * 0.48, ry * 0.14, rx * 0.55, ry * 0.54],
      [rx * 0.44, ry * 0.18, rx * 0.52, ry * 0.5],
      [-rx * 0.16, -ry * 0.32, rx * 0.58, ry * 0.52],
      [rx * 0.28, -ry * 0.2, rx * 0.5, ry * 0.48],
      [0, ry * 0.08, rx * 0.64, ry * 0.56]
    ];
    for (const [dx, dy, sr, sy] of sub) oval(cx + dx, cy + dy + 1.5, sr, sy, ramp[0]);
    for (const [dx, dy, sr, sy] of sub) oval(cx + dx, cy + dy + 0.4, sr * 0.93, sy * 0.9, ramp[1]);
    for (const [dx, dy, sr, sy] of sub) oval(cx + dx - 0.6, cy + dy - 0.5, sr * 0.78, sy * 0.76, ramp[2]);
    for (const [dx, dy, sr, sy] of sub) oval(cx + dx - 1.0, cy + dy - 1.3, sr * 0.46, sy * 0.44, ramp[3]);
    for (let i = 0; i < 6; i++) {
      const fx = cx + ((i * 5 + Math.round(cy)) % Math.max(3, Math.round(rx * 1.4))) - rx * 0.7;
      const fy = cy + ((i * 3) % Math.max(3, Math.round(ry))) - ry * 0.6;
      px(fx, fy, ramp[3]);
    }
    for (let i = 0; i < 4; i++) {
      const fx = cx + ((i * 7 + Math.round(cx)) % Math.max(3, Math.round(rx * 1.2))) - rx * 0.6;
      const fy = cy + ry * 0.48 + (i % 2);
      px(fx, fy, ramp[0]);
    }
  }

  function art(t) {
    const a = t * TAU / 48;
    // Crisp golden autumn sky peeking through trees
    for (let y = Y0; y < 44; y++) {
      for (let x = X0; x < X0 + W; x++) px(x, y, pick(SKY, (y - Y0) / 36, x, y, 0.7));
    }

    // Distant warm woodland backdrop
    for (let y = 30; y < 45; y++) {
      for (let x = X0; x < X0 + W; x++) {
        const wave = Math.sin(x * 0.25) * 2;
        if (y > 32 + wave) px(x, y, pick(ORNG_L, 0.25 + Math.sin(x * 0.4 + y * 0.3) * 0.2, x, y, 0.6));
      }
    }

    // Fallen leaf carpet ground
    for (let y = 42; y < Y0 + H; y++) {
      for (let x = X0; x < X0 + W; x++) {
        const tex = ((x * 7 + y * 13) % 17) / 17;
        const ramp = tex < 0.4 ? RED_L : tex < 0.78 ? ORNG_L : GOLD_L;
        px(x, y, pick(ramp, 0.35 + (y - 42) / 30, x, y, 0.55));
      }
    }

    // Winding central forest trail dusted with fallen leaves
    poly([[30, 42], [38, 42], [48, 61], [19, 61]], (x, y) => pick(["#6c4428", "#94623c", "#c08854"], 0.68 - (y - 42) / 48, x, y, 0.55));
    for (let i = 0; i < 18; i++) {
      const lx = 23 + (i * 11) % 21;
      const ly = 45 + (i * 7) % 15;
      px(lx, ly, i % 3 === 0 ? "#ff723c" : i % 3 === 1 ? "#ffc244" : "#d84028");
    }

    // Midground tree trunks
    for (const [bx, by, h, w] of [[24, 46, 19, 3], [44, 46, 19, 3], [14, 54, 29, 5], [54, 55, 29, 5]]) {
      for (let k = 0; k < h; k++) {
        const tw = k < 5 ? w + 1 : w;
        rect(bx - tw / 2, by - k, tw, 1, BARK[1]);
        px(bx - tw / 2, by - k, BARK[0]);
        px(bx + tw / 2 - 1, by - k, BARK[2]);
      }
      if (bx < 34) line(bx + 1, by - h + 6, bx + 9, by - h, BARK[0], 2);
      else line(bx - 1, by - h + 6, bx - 9, by - h, BARK[0], 2);
    }

    // Rich crimson, vermilion, amber & golden maple canopies gently swaying
    const sway = Math.round(Math.sin(a) * 0.8);
    leafCluster(24, 24, 9, 7, GOLD_L);
    leafCluster(44, 24, 9, 7, RED_L);
    leafCluster(34, 22, 7, 5, ORNG_L);
    leafCluster(12 + sway, 22, 12, 9, RED_L);
    leafCluster(22 + sway, 15, 11, 8, ORNG_L);
    leafCluster(12 + sway, 12, 9, 6, GOLD_L);
    leafCluster(56 + sway, 22, 12, 9, ORNG_L);
    leafCluster(46 + sway, 15, 11, 8, GOLD_L);
    leafCluster(56 + sway, 12, 9, 6, RED_L);

    // Rich fallen leaf piles around tree roots
    oval(14, 55, 6, 2.2, "#c83822");
    oval(15, 55, 3, 1.2, "#ffc244");
    oval(54, 56, 6, 2.2, "#e87824");
    oval(53, 56, 3, 1.2, "#ff723c");

    // Swirling autumn maple leaves drifting gracefully down across the forest
    const leafCols = ["#ff5c34", "#ffa828", "#ffe448", "#d82c28"];
    for (let i = 0; i < 16; i++) {
      const speed = 1 + (i % 2);
      const u = ((t * speed + i * 6) % 48) / 48;
      const lx = X0 + ((i * 15 + 58 - u * 52 + Math.sin(u * TAU * 2 + i) * 5) % 58);
      const ly = Y0 + ((i * 11 + u * 54) % 54);
      const col = leafCols[i % leafCols.length];
      px(lx, ly, col);
      if (i % 3 === 0) px(lx + 1, ly + 1, "#ffca44");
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
return bg_autumn_forest_16bit;
},
function(){
const furn_wooden_desk_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#2e1a14";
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
  function part(draw, edge = K) {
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
  function pick(ramp, l, x, y, d = 0.45) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const OAK = ["#522c18", "#7e4b26", "#ad6e3a", "#d29654", "#ecc07e", "#fbe0aa"];
  const BRS = ["#6b4010", "#b0741c", "#e4b238", "#ffea82"];

  function art(t) {
    const a = t * TAU / 48;
    // Top drawer slides out gently by 0..3px and closes smoothly
    const open = Math.round(Math.max(0, Math.sin(a - 0.4)) * 2.6);
    const sheenX = -10 + ((t * 92 / 48));

    // Back modesty panel inside knee space
    part(() => {
      rect(14, 29, 25, 19, (x, y) => pick(OAK.slice(0, 3), 0.35 + (48 - y) * 0.015, x, y, 0.4));
    });

    // Left panel leg (sturdy oak slab)
    part(() => {
      rect(10, 29, 5, 29, (x, y) => pick(OAK.slice(0, 4), 0.72 - (y - 29) * 0.018 - (x - 10) * 0.05, x, y, 0.4));
      rect(10, 29, 1, 29, OAK[4]);
      rect(14, 29, 1, 29, OAK[0]);
      // Side foot pad
      rect(9, 57, 6, 2, OAK[0]);
    });

    // Right drawer pedestal carcass
    part(() => {
      poly([[37, 29], [57, 29], [57, 58], [37, 58]], (x, y) => pick(OAK.slice(0, 4), 0.65 - (y - 29) * 0.012, x, y, 0.4));
      // Right shadowed cabinet side depth
      poly([[57, 29], [60, 24], [60, 52], [57, 58]], (x, y) => pick(OAK.slice(0, 3), 0.32, x, y, 0.4));
      // Base plinth feet
      rect(37, 57, 20, 2, OAK[0]);
    });

    // Horizontal lower modesty crossbar
    part(() => {
      rect(15, 45, 22, 3, OAK[2]);
      rect(15, 45, 22, 1, OAK[4]);
      rect(15, 47, 22, 1, OAK[0]);
    });

    // Subtle dark recess shadow inside top drawer opening when slid forward
    rect(39, 32, 16, 7, "#24120c");

    // Three stacked drawers (bottom two static, top smoothly slides out!)
    const drawers = [
      { y: 49, dx: 0, dy: 0 },
      { y: 41, dx: 0, dy: 0 },
      { y: 32, dx: open * -0.5, dy: open }
    ];
    for (let i = 0; i < drawers.length; i++) {
      const dr = drawers[i];
      const dx = Math.round(dr.dx);
      const dy = Math.round(dr.dy);
      part(() => {
        if (i === 2 && open > 0) {
          // Draw tiny wooden drawer interior sides & white paper peek when opened!
          poly([[39, 32], [55, 32], [55 + dx, 32 + dy], [39 + dx, 32 + dy]], "#522c18");
          rect(42, 32, 9, Math.min(2, open), "#fff6e2");
        }
        // Drawer front face with natural horizontal woodgrain
        const fx = 39 + dx, fy = dr.y + dy;
        rect(fx, fy, 16, 7, (x, y) => {
          const grain = Math.sin(y * 1.4 + x * 0.12) * 0.08;
          let l = 0.65 - (y - fy) * 0.06 + grain;
          if (i === 2 && open > 0) l += 0.14;
          return pick(OAK.slice(1, 5), l, x, y, 0.35);
        });
        // Crisp top bevel & shadow bottom edge
        rect(fx, fy, 16, 1, OAK[5]);
        rect(fx, fy + 6, 16, 1, OAK[0]);
        // Gloss shimmer gliding across top drawer
        if (i === 2) {
          const sx = fx + Math.round(((t * 28 / 48) % 24) - 4);
          if (sx >= fx && sx < fx + 15) {
            line(sx, fy + 1, sx - 1, fy + 5, "#fff2cc");
          }
        }
        // Round brass drawer knob
        const kx = fx + 8, ky = fy + 3;
        rect(kx - 1, ky, 3, 2, BRS[1]);
        px(kx, ky, BRS[3]);
        px(kx + 1, ky + 1, BRS[0]);
      }, "#361e12");
    }

    // Center slim pencil apron drawer under left side
    part(() => {
      rect(15, 29, 22, 5, (x, y) => pick(OAK.slice(1, 4), 0.72 - (y - 29) * 0.1, x, y, 0.35));
      rect(15, 29, 22, 1, OAK[4]);
      rect(24, 31, 4, 1, BRS[2]);
      px(25, 31, BRS[3]);
    }, "#361e12");

    // Warm natural wood beveled desktop (3/4 perspective slab)
    part(() => {
      poly([[11, 17], [57, 17], [62, 24], [6, 24]], (x, y) => {
        const grain = Math.sin(y * 1.1 + Math.sin(x * 0.08) * 1.5) * 0.1;
        const gloss = Math.abs((x - sheenX) + (y - 17) * 0.8) < 2.6 ? 0.35 : 0;
        return pick(OAK.slice(2), 0.56 - (y - 17) / 22 + grain + gloss, x, y, 0.45);
      });
      // Thick rounded front lip of desktop
      rect(6, 24, 57, 5, (x, y) => pick(OAK.slice(1, 5), 0.75 - (y - 24) * 0.16, x, y, 0.35));
      rect(6, 24, 57, 1, OAK[5]);
      rect(6, 28, 57, 1, OAK[0]);
    }, K);

    // Subtle sparkle on desktop front lip
    const u = (t + 4) % 48;
    if (u < 6) {
      const rx = 20;
      px(rx, 24, "#ffffff");
      if (u === 2 || u === 3) { px(rx - 1, 24, "#fff2c8"); px(rx + 1, 24, "#fff2c8"); px(rx, 23, "#fff2c8"); }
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
return furn_wooden_desk_16bit;
},
function(){
const furn_office_chair_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#191a28";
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K) {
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
  function pick(ramp, l, x, y, d = 0.45) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const DARK = ["#181a24", "#282c3c", "#3c4256", "#58607a", "#7e88a6"];
  const CHROME = ["#565e78", "#8e98b4", "#c8d4ea", "#f4f8ff"];

  function drawCaster(wx, wy) {
    part(() => {
      oval(wx, wy, 2.5, 2.5, "#1a1c26");
      oval(wx - 0.5, wy - 0.5, 1.4, 1.4, "#3c4256");
      px(wx - 1, wy - 1, "#7e88a6");
    }, K);
  }

  function art(t) {
    const a = t * TAU / 48;
    // Gentle swivel rock of the upper chair assembly
    const sw = Math.round(Math.sin(a) * 1.4);
    const sheenY = 10 + ((t * 36 / 48) % 30);

    // 5-star caster base legs fixed below pneumatic cylinder
    const legs = [
      [21, 52], [47, 52], [15, 57], [53, 57], [34, 59]
    ];
    // Back legs first
    for (let i = 0; i < 2; i++) drawCaster(legs[i][0], legs[i][1] + 2);
    part(() => {
      for (let i = 0; i < 5; i++) line(34, 51, legs[i][0], legs[i][1], "#282c3c", 3);
      for (let i = 0; i < 5; i++) line(34, 50, legs[i][0], legs[i][1] - 1, "#58607a", 1);
      // Central hub cap
      oval(34, 51, 4, 2.5, "#3c4256");
    }, K);
    // Foreground casters
    for (let i = 2; i < 5; i++) drawCaster(legs[i][0], legs[i][1] + 2);

    // Chrome pneumatic gas-lift column
    part(() => {
      rect(32, 41, 5, 10, (x) => CHROME[x === 33 ? 3 : x === 34 ? 2 : x === 32 ? 1 : 0]);
      // Tilt adjustment lever sticking subtly right
      line(36, 43, 45, 44, "#282c3c", 2);
      px(45, 44, "#58607a");
      // Seat mounting bracket plate
      rect(28, 40, 12, 3, "#1f2230");
    }, K);

    // Curved spine stem connecting seat to backrest
    part(() => {
      rect(31 + sw, 33, 6, 8, "#282c3c");
      rect(32 + sw, 33, 2, 8, "#4c546c");
    }, K);

    // Back tall contoured breathable black mesh backrest
    part(() => {
      // Outer molded ergonomic frame
      poly([[22 + sw, 9], [46 + sw, 9], [48 + sw, 14], [46 + sw, 33], [22 + sw, 33], [20 + sw, 14]], (x, y) => {
        const gloss = Math.abs(y - sheenY) < 2.2 ? 0.35 : 0;
        return pick(DARK, 0.55 - Math.abs(x - (34 + sw)) / 30 + gloss, x, y, 0.4);
      });
      // Breathable inner dark mesh pattern
      for (let y = 12; y <= 30; y++) {
        for (let x = 23 + sw; x <= 45 + sw; x++) {
          const check = (x + y) % 2 === 0;
          const shine = Math.abs(y - sheenY) < 1.8 && x < 42 + sw;
          if (shine && check) px(x, y, "#8a94b4");
          else if (check) px(x, y, "#2d3246");
          else px(x, y, "#161822");
        }
      }
      // Curved lumbar support band across lower back
      rect(22 + sw, 26, 24, 3, "#3c4256");
      rect(22 + sw, 26, 24, 1, "#667090");
      // Glossy top rim highlight
      line(23 + sw, 9, 45 + sw, 9, "#7e88a6", 1);
    }, K);

    // Left and right T-shaped curved armrests (swivel with seat)
    for (const side of [-1, 1]) {
      const ax = 34 + sw + side * 16;
      part(() => {
        line(ax - side * 2, 39, ax, 35, "#282c3c", 3);
        line(ax, 35, ax, 28, "#282c3c", 3);
        // Padded curved arm cap
        oval(ax, 27, 4.5, 2, "#3c4256");
        line(ax - 3, 26, ax + 3, 26, "#7e88a6", 1);
      }, K);
    }

    // Thick padded contoured seat cushion
    part(() => {
      poly([[18 + sw, 33], [50 + sw, 33], [53 + sw, 37], [51 + sw, 41], [17 + sw, 41], [15 + sw, 37]], (x, y) => {
        const dx = (x - (34 + sw)) / 20;
        const l = 0.72 - dx * dx * 0.45 - (y - 33) * 0.08;
        return pick(DARK, l, x, y, 0.45);
      });
      // Soft contoured front bevel highlight
      line(18 + sw, 34, 49 + sw, 34, "#747e9e", 1);
      line(17 + sw, 40, 51 + sw, 40, "#141620", 1);
    }, K);

    // Subtle sparkle on chrome column
    const u = (t + 10) % 48;
    if (u < 6) px(33, 46, "#ffffff");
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
return furn_office_chair_16bit;
},
function(){
const furn_folding_table_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#2d1d16";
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K) {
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
  function pick(ramp, l, x, y, d = 0.45) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const WOOD = ["#6e4422", "#9e6836", "#ca9254", "#e8ba78", "#f6d89e", "#fff0c8"];
  const WHITE = ["#7a849e", "#b0bccf", "#d8e2f0", "#f8fbff"];

  function drawLeg(x0, y0, x1, y1, shineAt, t) {
    part(() => {
      line(x0, y0, x1, y1, WHITE[1], 3);
      line(x0 - 0.8, y0, x1 - 0.8, y1, WHITE[3], 1);
      line(x0 + 0.8, y0, x1 + 0.8, y1, WHITE[0], 1);
      // Black rubber floor cap foot
      oval(x1, y1 + 1, 2, 1.3, "#262834");
    }, "#2c3042");
    // Tiny subtle gleam on enameled steel leg
    const u = (t - shineAt + 48) % 48;
    if (u < 6) px((x0 + x1) / 2 - 1, (y0 + y1) / 2, "#ffffff");
  }

  function art(t) {
    const a = t * TAU / 48;
    const sheen = -12 + ((t * 96 / 48));
    // Gentle springy vertical stability breathing (subtle 0..1px cushion glint only on hinges)
    const glintOn = Math.sin(a * 2) > 0.4;

    // Back white folding steel legs (shorter/higher in perspective)
    drawLeg(18, 30, 15, 48, 2, t);
    drawLeg(50, 30, 53, 48, 24, t);
    // Horizontal folding brace bar connecting back legs
    part(() => line(17, 36, 51, 36, "#9aa6bc", 2), "#2c3042");

    // Foreground white folding metal legs + curved hinge brackets
    drawLeg(15, 36, 11, 56, 12, t);
    drawLeg(53, 36, 57, 56, 36, t);
    // Steel side folding hinge struts linking front & back pairs
    part(() => {
      line(14, 38, 17, 33, "#606880", 1);
      line(54, 38, 51, 33, "#606880", 1);
      rect(13, 35, 4, 3, glintOn ? "#c8d4ea" : "#707890");
      rect(51, 35, 4, 3, glintOn ? "#c8d4ea" : "#707890");
      px(14, 35, "#ffffff"); px(52, 35, "#ffffff");
    }, "#2c3042");

    // Soft under-table drop shadow lip
    poly([[10, 34], [58, 34], [54, 37], [14, 37]], "#5c361e");

    // Compact rounded-rect light natural wood tabletop (hero focus!)
    part(() => {
      poly([[15, 19], [53, 19], [60, 23], [61, 30], [54, 34], [14, 34], [7, 30], [8, 23]], (x, y) => {
        const grain = Math.sin(y * 0.95 + Math.sin(x * 0.08) * 1.4) * 0.09;
        const gloss = Math.abs((x - sheen) + (y - 19) * 1.1) < 3.0 ? 0.34 : 0;
        return pick(WOOD.slice(1), 0.58 - (y - 19) / 34 + grain + gloss, x, y, 0.45);
      });
      // Rounded front wooden apron / thickness lip
      poly([[7, 30], [14, 34], [54, 34], [61, 30], [61, 34], [54, 38], [14, 38], [7, 34]], (x, y) => {
        return pick(WOOD.slice(0, 4), 0.62 - (y - 31) * 0.14 - Math.abs(x - 34) / 80, x, y, 0.35);
      });
      // Crisp bright bevel edge highlight across front top rim
      line(14, 34, 54, 34, WOOD[5], 1);
      line(8, 30, 14, 34, WOOD[4], 1);
      line(54, 34, 60, 30, WOOD[4], 1);
    }, K);

    // Subtle gleaming sparkle star sweeping onto wood rim
    const u = (t + 6) % 48;
    if (u < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][u];
      const sx = 24, sy = 24;
      px(sx, sy, "#ffffff");
      for (let k = 1; k <= r; k++) {
        px(sx - k, sy, "#fff4d0"); px(sx + k, sy, "#fff4d0");
        px(sx, sy - k, "#fff4d0"); px(sx, sy + k, "#fff4d0");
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
return furn_folding_table_16bit;
},
function(){
const furn_green_sofa_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#14241e";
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = K) {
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
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.55) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z), x, y, d);
    };
  }

  const GRN = ["#123024", "#1d4e36", "#2c744c", "#449c62", "#6cc482", "#a2e2a8"];
  const YEL = ["#8c580e", "#c88818", "#f0ba2c", "#ffe064", "#fff6ae"];
  const WOOD = ["#2e1a14", "#5c3420", "#8c5432"];

  function art(t) {
    const a = t * TAU / 48;
    // Continuous cozy pofun bounce with gentle resting swell
    const cycle = t % 24;
    let hopY = 0, sqX = 1, sqY = 1;
    if (cycle < 12) {
      const u = cycle / 12;
      const arc = Math.sin(u * Math.PI);
      hopY = -Math.round(arc * 4.5);
      sqX = 1 - arc * 0.08;
      sqY = 1 + arc * 0.1;
    } else if (cycle < 18) {
      // Soft landing squash & gentle cushion rebound!
      const s = Math.sin((cycle - 12) / 6 * Math.PI);
      hopY = Math.round(s * 0.9);
      sqX = 1 + s * 0.13;
      sqY = 1 - s * 0.12;
    } else {
      // Soft subtle idle pillow breath
      const b = Math.sin((cycle - 18) / 6 * Math.PI);
      sqX = 1 + b * 0.04;
      sqY = 1 - b * 0.03;
    }
    const sheenX = 12 + (t * 48 / 48);

    // Turned dark walnut sofa legs
    for (const [lx, ly] of [[13, 52], [53, 52], [17, 50], [49, 50]]) {
      part(() => {
        poly([[lx - 2, ly], [lx + 2, ly], [lx + 1, ly + 5], [lx - 1, ly + 5]], WOOD[1]);
        px(lx - 1, ly + 1, WOOD[2]);
        px(lx + 1, ly + 4, WOOD[0]);
      }, "#1e100c");
    }

    // Plush backrest cushions (cohesive rounded loveseat back)
    part(() => {
      oval(34, 24, 23, 9, ball(31, 21, 24, 10, GRN.slice(0, 5), 0.5));
      // Subtle center seam separating twin tufted back cushions
      for (let y = 18; y <= 34; y++) {
        px(34, y, y < 22 ? GRN[2] : GRN[0]);
      }
      // Tufted button dimples on backrest
      for (const [bx, by] of [[24, 25], [44, 25]]) {
        px(bx, by, GRN[0]); px(bx + 1, by, GRN[1]);
        px(bx - 1, by - 1, GRN[4]); px(bx, by - 1, GRN[3]);
      }
      // Soft rounded top backrest piping highlight
      line(17, 17, 51, 17, GRN[5]);
      // Gentle traveling velvet sheen glint
      const gx = Math.round(sheenX);
      if (gx > 15 && gx < 52) { px(gx, 18, "#c2f4c4"); px(gx + 1, 18, GRN[5]); }
    }, K);

    // Lower upholstered sofa apron skirt
    part(() => {
      rect(11, 43, 46, 10, (x, y) => {
        return pick(GRN.slice(0, 4), 0.72 - (y - 43) * 0.08 - Math.abs(x - 34) / 70, x, y, 0.45);
      });
      rect(11, 51, 46, 2, GRN[0]);
    }, K);

    // Two plush deep seat cushions (left dips subtly when cushion lands)
    const dip = cycle >= 10 && cycle < 14 ? 1 : 0;
    part(() => {
      poly([[13, 35], [33, 35], [34, 44], [12, 44]], (x, y) => {
        const dent = Math.exp(-Math.pow((x - 24) / 7, 2)) * (dip ? -0.22 : -0.1);
        return pick(GRN.slice(1), 0.78 - (y - 35) * 0.08 + dent, x, y, 0.5);
      });
      line(14, 36, 32, 36, GRN[5]);
      line(13, 43, 33, 43, GRN[1]);
    }, K);

    part(() => {
      poly([[35, 35], [55, 35], [56, 44], [34, 44]], (x, y) => {
        return pick(GRN.slice(1), 0.76 - (y - 35) * 0.08, x, y, 0.5);
      });
      line(36, 36, 54, 36, GRN[5]);
      line(35, 43, 55, 43, GRN[1]);
    }, K);

    // Rounded plump left and right armrests
    for (const side of [-1, 1]) {
      const ax = side < 0 ? 11 : 57;
      part(() => {
        oval(ax, 34, 5.5, 4.5, ball(ax - 1, 32, 6, 5, GRN.slice(1), 0.45));
        rect(ax - 5, 34, 10, 18, (x, y) => {
          return pick(GRN.slice(0, 4), 0.65 - (x - ax) * side * 0.08 - (y - 34) * 0.025, x, y, 0.45);
        });
        line(ax - 3, 31, ax + 3, 31, GRN[5]);
      }, K);
    }

    // Soft cast shadow under yellow bouncing pillow
    const shR = hopY < -1 ? 5.5 : 7.5;
    oval(24, 37 + dip, shR, 1.8, GRN[0]);

    // Charming round yellow cushion bouncing softly ("ぽふん！")
    const px0 = 24, py0 = 32 + hopY;
    part(() => {
      oval(px0, py0, 7.2 * sqX, 6.2 * sqY, ball(px0 - 1.5, py0 - 1.5, 7.5 * sqX, 6.5 * sqY, YEL, 0.5));
      // Center button dimple & stitched pleat creases
      oval(px0, py0 + 0.5, 1.2, 1.0, YEL[0]);
      px(px0 - 1, py0 - 1, YEL[4]);
      px(px0 - 2, py0 - 2, YEL[4]);
      line(px0 - 4, py0 - 1, px0 - 1, py0, YEL[1]);
      line(px0 + 4, py0 - 1, px0 + 1, py0, YEL[1]);
    }, "#5e3608");

    // Subtle puff sparkle accent at bounce peak
    if (cycle >= 4 && cycle <= 6) {
      px(px0 - 9, py0 - 5, "#fff8c4");
      px(px0 + 9, py0 - 4, "#fff8c4");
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
return furn_green_sofa_16bit;
},
function(){
const furn_single_bed_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728";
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = K) {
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
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const WOOD = ["#4a2818", "#784624", "#ab6e38", "#d89e5a", "#f2ca86"];
  const SHEET = ["#96a4c2", "#c8d4ec", "#ecf4fc", "#ffffff"];
  const QUILT = ["#1c4e92", "#327ecc", "#60b0f2", "#9ad8ff", "#d4f0ff"];

  function art(t) {
    const a = t * TAU / 48;
    // Calm soft comforter swell breathing
    const puff = Math.round(Math.sin(a) * 1.4);
    const waveOffset = Math.sin(a) * 0.14;

    // Warm light wooden headboard (tall classic paneled single bed)
    part(() => {
      poly([[15, 13], [53, 13], [55, 16], [55, 36], [13, 36], [13, 16]], (x, y) => {
        const slat = (x > 18 && x < 50 && y > 17 && (x % 6 === 0)) ? -0.18 : 0;
        return pick(WOOD, 0.72 - (y - 13) / 36 + slat, x, y, 0.4);
      });
      // Rounded top rail highlight
      line(15, 13, 53, 13, WOOD[4]);
      line(15, 14, 53, 14, WOOD[3]);
      // Side bedposts with soft rounded finial caps
      rect(13, 12, 4, 24, WOOD[2]);
      rect(13, 12, 1, 24, WOOD[4]);
      rect(51, 12, 4, 24, WOOD[1]);
      rect(54, 12, 1, 24, WOOD[0]);
    }, "#2b1610");

    // Wooden mattress frame base
    part(() => {
      poly([[13, 34], [55, 34], [60, 48], [60, 56], [8, 56], [8, 48]], WOOD[2]);
      rect(8, 51, 52, 5, (x, y) => pick(WOOD.slice(0, 4), 0.7 - (y - 51) * 0.14, x, y, 0.4));
    }, "#2b1610");

    // Crisp white mattress sheet exposed near headboard
    part(() => {
      poly([[14, 29], [54, 29], [57, 38], [11, 38]], (x, y) => {
        return pick(SHEET, 0.88 - (y - 29) * 0.04, x, y, 0.45);
      });
    }, "#3a4464");

    // Fluffy cloud-like white pillow gently resting atop sheets
    part(() => {
      const py = 27 + (puff > 0 ? 0 : 0);
      poly([[19, py], [34, py - 1], [49, py], [51, py + 7], [46, py + 9], [22, py + 9], [17, py + 7]], (x, y) => {
        const dx = (x - 34) / 18;
        const l = 0.96 - dx * dx * 0.35 - (y - py) * 0.07;
        return pick(SHEET, l, x, y, 0.45);
      });
      // Soft pillow dimple crease
      line(27, py + 4, 34, py + 5, SHEET[1]);
      line(34, py + 5, 41, py + 4, SHEET[1]);
      line(21, py + 1, 47, py + 1, "#ffffff");
    }, "#3a4464");

    // Sky-blue puffy comforter / duvet gently billowing in soft breeze
    part(() => {
      const topY = 35 - puff;
      poly([[12, topY + 2], [24, topY], [44, topY], [56, topY + 2], [60, 47], [60, 52], [8, 52], [8, 47]], (x, y) => {
        const dx = (x - 34) / 26;
        const quiltWave = Math.sin(x * 0.25 + a) * 0.08 + Math.cos(y * 0.32 - a) * 0.05;
        const l = 0.78 - dx * dx * 0.3 - (y - topY) * 0.025 + quiltWave + waveOffset;
        return pick(QUILT, l, x, y, 0.48);
      });
      // Crisp white folded-down top sheet cuff along comforter edge
      poly([[13, topY + 1], [24, topY - 1], [44, topY - 1], [55, topY + 1], [56, topY + 5], [12, topY + 5]], (x, y) => {
        return pick(SHEET, 0.92 - (y - topY) * 0.1, x, y, 0.4);
      });
      // Soft quilted seam lines on blue duvet
      line(24, topY + 5, 21, 50, QUILT[1]);
      line(44, topY + 5, 47, 50, QUILT[1]);
      line(10, 47, 58, 47, QUILT[3]);
      line(9, 51, 59, 51, QUILT[0]);
      // Gentle top crest highlight when puff rises
      if (puff >= 0) line(22, topY + 7, 46, topY + 7, QUILT[4]);
    }, "#122b58");

    // Low natural wooden footboard & stubby legs
    part(() => {
      rect(8, 50, 52, 6, (x, y) => pick(WOOD.slice(1, 4), 0.72 - (y - 50) * 0.12, x, y, 0.4));
      line(8, 50, 60, 50, WOOD[4]);
      // Front corner posts & feet
      rect(7, 47, 4, 13, WOOD[2]);
      rect(7, 47, 1, 13, WOOD[4]);
      rect(57, 47, 4, 13, WOOD[1]);
      rect(60, 47, 1, 13, WOOD[0]);
      // Soft rail shadow inside footboard
      rect(11, 56, 46, 2, WOOD[0]);
    }, "#2b1610");

    // Clean faint sparkle floating above fluffy blanket
    const u = (t + 2) % 48;
    if (u < 6) px(43, 39 - puff, "#ffffff");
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
return furn_single_bed_16bit;
},
function(){
const furn_dining_table_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#2d1a14";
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K) {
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
  function pick(ramp, l, x, y, d = 0.45) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.45) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.55 * v + 0.65 * z), x, y, d);
    };
  }

  const WOOD = ["#4a2816", "#784422", "#a86634", "#d29250", "#eab874", "#fae0aa"];
  const VASE = ["#7c8ea8", "#b4c4dc", "#e2ecfa", "#ffffff"];
  const STEM = ["#1c5a2c", "#348a40", "#68c250"];
  const PETAL = ["#a86810", "#e4a418", "#ffcf34", "#fff490"];

  function leg(x, y, h, dark) {
    part(() => {
      poly([[x - 2, y], [x + 2, y], [x + 1.4, y + h], [x - 1.4, y + h]], (px0, py0) => {
        const l = (dark ? 0.28 : 0.72) - (px0 - x) * 0.12 - (py0 - y) * 0.012;
        return pick(WOOD, l, px0, py0, 0.35);
      });
      if (!dark) line(x - 1, y, x - 1, y + h - 1, WOOD[4]);
    }, K);
  }

  function art(t) {
    const a = t * TAU / 48;
    const sway = Math.sin(a) * 1.9;

    // Back wooden legs (shaded slightly darker for 3D depth)
    leg(18, 39, 17, true);
    leg(50, 39, 17, true);

    // Underside apron skirt frame beneath tabletop
    part(() => {
      rect(13, 37, 42, 6, (x, y) => pick(WOOD.slice(0, 3), 0.5 - (y - 37) * 0.08, x, y, 0.35));
    }, K);

    // Front sturdy tapered wooden dining legs
    leg(12, 39, 21, false);
    leg(56, 39, 21, false);

    // Warm square/rectangular honey-wood tabletop (3/4 perspective)
    part(() => {
      poly([[15, 22], [53, 22], [61, 35], [7, 35]], (x, y) => {
        const grain = Math.sin(y * 1.2 + Math.sin(x * 0.08) * 1.6) * 0.09;
        const plank = ((y - 22) % 4 === 0) ? -0.07 : 0;
        return pick(WOOD.slice(1), 0.64 - (y - 22) / 34 + grain + plank, x, y, 0.45);
      });
      // Thick beveled wooden front rim
      rect(7, 35, 55, 4, (x, y) => pick(WOOD.slice(0, 5), 0.72 - (y - 35) * 0.16, x, y, 0.35));
      line(7, 35, 61, 35, WOOD[5]);
      line(7, 38, 61, 38, WOOD[0]);
    }, K);

    // Soft cast oval shadow under ceramic vase on wood table
    oval(34, 30, 4.5, 1.8, "#6a3a1e");

    // Small cream-white ceramic flower vase centered on table
    part(() => {
      oval(34, 27, 4, 4.2, ball(33, 26, 4.5, 4.5, VASE));
      // Vase rim & neck
      rect(32, 21, 5, 3, VASE[2]);
      px(32, 21, VASE[3]); px(36, 21, VASE[0]);
      // Delicate sky-blue painted stripe band across vase belly
      line(31, 27, 37, 27, "#58a0e0");
      px(33, 27, "#9cd4ff");
      // Glossy rim ellipse
      oval(34, 21, 2.5, 0.8, "#7c8ea8");
    }, "#2b3248");

    // Gently swaying green flower stem & twin leaves
    const bx = 34, by = 21;
    const fx = bx + sway;
    const fy = 12;
    part(() => {
      line(bx, by, fx, fy, STEM[0], 2);
      line(bx - 0.5, by, fx - 0.5, fy, STEM[2], 1);
      // Two cute arched leaves swaying softly with stem
      line(bx + sway * 0.35, 17, bx + sway * 0.35 - 5, 15, STEM[1], 2);
      px(bx + sway * 0.35 - 6, 14, STEM[2]);
      line(bx + sway * 0.35, 18, bx + sway * 0.35 + 5, 16, STEM[1], 2);
      px(bx + sway * 0.35 + 6, 15, STEM[2]);
    }, "#14341e");

    // Single cheerful sunny yellow daisy/buttercup blossom gently bobbing
    part(() => {
      const petals = [
        [-3.5, -1], [3.5, -1], [-2, -3.2], [2, -3.2],
        [-2.2, 2.2], [2.2, 2.2], [0, -3.8], [0, 3.2]
      ];
      for (const [dx, dy] of petals) oval(fx + dx, fy + dy, 1.9, 1.7, PETAL[2]);
      oval(fx - 1, fy - 2, 1.8, 1.4, PETAL[3]);
      // Warm amber flower center
      oval(fx, fy, 2.2, 2.0, "#7c3c10");
      px(fx - 1, fy - 1, "#d87a1c");
      px(fx, fy - 1, "#ffb840");
    }, "#5e3608");

    // Tiny pollen sparkle drifting near flower
    const u = (t + 8) % 48;
    if (u < 8) px(fx + 5, fy - 4 - Math.floor(u / 3), "#fff8c4");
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
return furn_dining_table_16bit;
},
function(){
const furn_side_chest_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#2b1812";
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = K) {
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
  function pick(ramp, l, x, y, d = 0.45) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.55 * v + 0.65 * z), x, y, d);
    };
  }

  const WOOD = ["#4a2614", "#784220", "#ac6a34", "#d69650", "#f0c27a", "#fce2ac"];
  const BRS = ["#6a3c0c", "#b87a1c", "#ecc03a", "#fff2a0"];
  const CLK = ["#8a96b4", "#c4d0e6", "#eef4fc", "#ffffff"];

  function art(t) {
    const a = t * TAU / 48;
    // Gentle warm light shimmer sliding across wooden drawers
    const glowY = 26 + ((t * 36 / 48) % 34);
    // Cute periodic tick-wiggle for the small white alarm clock!
    const wig = (t % 24 < 6) ? Math.round(Math.sin(t * 2.1) * 1.1) : 0;
    const bob = (t % 24 < 6 && t % 2 === 0) ? -1 : 0;

    // Angled short wooden cabinet feet
    for (const [fx, fy, slant] of [[18, 55, -1], [47, 55, 1], [54, 51, 1]]) {
      part(() => {
        poly([[fx - 2, fy], [fx + 2, fy], [fx + 2 + slant, fy + 5], [fx - 2 + slant, fy + 5]], WOOD[1]);
        px(fx - 1, fy + 1, WOOD[3]);
      }, K);
    }

    // Main chest body (warm front face + shadowed right side panel)
    part(() => {
      // Right 3D perspective panel
      poly([[49, 28], [58, 22], [58, 49], [49, 55]], (x, y) => pick(WOOD.slice(0, 3), 0.35 + (48 - y) * 0.01, x, y, 0.4));
      // Front face cabinet frame
      rect(14, 28, 35, 27, (x, y) => {
        const grain = Math.sin(y * 1.1 + x * 0.08) * 0.06;
        return pick(WOOD.slice(1, 5), 0.56 + grain - (y - 28) * 0.008, x, y, 0.4);
      });
      rect(14, 28, 1, 27, WOOD[4]);
      rect(48, 28, 1, 27, WOOD[0]);
    }, K);

    // Three even horizontal drawers with warm woodgrain sheen & round brass pulls
    const ys = [30, 38, 46];
    for (const dy of ys) {
      part(() => {
        rect(17, dy, 29, 7, (x, y) => {
          const grain = Math.sin(y * 1.6 + x * 0.1) * 0.08;
          const sheen = Math.abs(y - glowY) < 2.2 ? 0.25 : 0;
          return pick(WOOD.slice(1), 0.6 - (y - dy) * 0.05 + grain + sheen, x, y, 0.35);
        });
        // Crisp drawer edge bevel highlight
        line(17, dy, 45, dy, WOOD[5]);
        line(17, dy + 6, 45, dy + 6, WOOD[0]);
        // Round brass drawer knob
        rect(30, dy + 2, 3, 3, BRS[1]);
        px(31, dy + 2, BRS[3]);
        px(32, dy + 4, BRS[0]);
      }, "#361c10");
    }

    // Overhanging beveled warm wood tabletop
    part(() => {
      poly([[21, 20], [58, 20], [51, 26], [12, 26]], (x, y) => {
        const grain = Math.sin(y * 1.3 + x * 0.08) * 0.09;
        return pick(WOOD.slice(2), 0.65 - (y - 20) / 18 + grain, x, y, 0.45);
      });
      // Thick rounded front lip edge
      poly([[12, 26], [51, 26], [58, 20], [58, 23], [51, 29], [12, 29]], (x, y) => {
        return pick(WOOD.slice(0, 4), 0.6 - (y - 26) * 0.16, x, y, 0.35);
      });
      line(12, 26, 51, 26, WOOD[5]);
    }, K);

    // Soft cast shadow under alarm clock
    oval(34, 23, 6.2, 1.5, "#6b3e20");

    // Cute small white twin-bell alarm clock perched atop the chest!
    const cx = 34 + wig, cy = 16 + bob;
    // Tiny angled brass feet
    line(cx - 4, cy + 5, cx - 5, cy + 7, BRS[1]);
    line(cx + 4, cy + 5, cx + 5, cy + 7, BRS[1]);
    // Twin round brass bells + top hammer
    part(() => {
      oval(cx - 5, cy - 5, 2.5, 2.0, ball(cx - 5.5, cy - 5.5, 2.8, 2.2, BRS));
      oval(cx + 5, cy - 5, 2.5, 2.0, ball(cx + 4.5, cy - 5.5, 2.8, 2.2, BRS));
      // Hammer bar between bells
      rect(cx - 1, cy - 7, 2, 2, BRS[2]);
      px(cx, cy - 7, BRS[3]);
    }, "#4a2a08");
    // Round enameled white clock body & bright dial face
    part(() => {
      oval(cx, cy, 6.2, 6.0, ball(cx - 1.5, cy - 1.5, 6.5, 6.2, CLK));
      oval(cx, cy, 4.4, 4.2, "#fffef8");
      // Tiny clock tick marks (12, 3, 6, 9)
      px(cx, cy - 3, "#444c64"); px(cx, cy + 3, "#444c64");
      px(cx - 3, cy, "#444c64"); px(cx + 3, cy, "#444c64");
      // Clock hands
      line(cx, cy, cx, cy - 2, "#251728");
      line(cx, cy, cx + 2, cy, "#c83232");
    }, "#2e344c");

    // Subtle bell ring vibration marks when clock wiggles
    if (t % 24 < 6) {
      px(cx - 9, cy - 6, "#ffe896");
      px(cx + 9, cy - 6, "#ffe896");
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
return furn_side_chest_16bit;
},
function(){
const furn_wooden_wardrobe_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251412";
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = K) {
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
  function pick(ramp, l, x, y, d = 0.45) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.35) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.55 * v + 0.65 * z), x, y, d);
    };
  }

  const WOOD = ["#321812", "#562a1a", "#824226", "#ae6034", "#d68a50", "#f0b878"];
  const BRS = ["#6e3e0c", "#b87a1c", "#ecc03a", "#fff49c"];

  function drawDoor(dx, dw, sheenX) {
    // Door outer frame slab
    rect(dx, 14, dw, 41, (x, y) => {
      const grain = Math.sin(x * 1.4 + Math.sin(y * 0.12) * 1.5) * 0.08;
      const sheen = Math.abs((x - sheenX) + (y - 34) * 0.42) < 3.0 ? 0.32 : 0;
      return pick(WOOD.slice(1), 0.58 + grain + sheen - (y - 14) * 0.006, x, y, 0.4);
    });
    // Left top highlight & bottom shadow bevel
    line(dx, 14, dx + dw - 1, 14, WOOD[5]);
    line(dx, 14, dx, 54, WOOD[4]);
    line(dx, 54, dx + dw - 1, 54, WOOD[0]);
    // Recessed classic shaker door molding panels (upper tall + lower square)
    for (const [py, ph] of [[17, 22], [42, 10]]) {
      const ix = dx + 3, iw = dw - 6;
      rect(ix, py, iw, ph, WOOD[0]);
      rect(ix + 1, py + 1, iw - 2, ph - 2, (x, y) => {
        const grain = Math.sin(x * 1.5 + y * 0.08) * 0.07;
        const sheen = Math.abs((x - sheenX) + (y - 34) * 0.42) < 2.6 ? 0.34 : 0;
        return pick(WOOD.slice(1), 0.5 + grain + sheen, x, y, 0.35);
      });
      // Inner lip highlight on bottom/right of recessed molding
      line(ix + 1, py + ph - 1, ix + iw - 1, py + ph - 1, WOOD[4]);
      line(ix + iw - 1, py + 1, ix + iw - 1, py + ph - 1, WOOD[3]);
    }
  }

  function sparkle(x, y, t, at) {
    const u = (t - at + 48) % 48;
    if (u < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][u];
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? "#fff2a0" : "#ffffff";
        px(x - k, y, col); px(x + k, y, col);
        px(x, y - k, col); px(x, y + k, col);
      }
    }
  }

  function art(t) {
    // Diagonal warm varnish gloss sweeping across both double doors
    const sheenX = -8 + (t * 88 / 48);

    // Classic turned wooden bun feet at bottom corners
    for (const fx of [18, 46]) {
      part(() => {
        oval(fx, 59, 3.2, 2.2, ball(fx - 1, 58, 3.5, 2.5, WOOD.slice(0, 4)));
      }, K);
    }

    // Tall cabinet carcass & shadowed 3D right side depth panel
    part(() => {
      // Right 3D perspective side wall
      poly([[49, 12], [55, 8], [55, 53], [49, 57]], (x, y) => {
        return pick(WOOD.slice(0, 3), 0.38 - (y - 12) * 0.005, x, y, 0.4);
      });
      // Front carcass surround
      rect(14, 12, 35, 45, WOOD[1]);
      // Base decorative plinth skirt
      rect(13, 55, 37, 4, (x, y) => pick(WOOD.slice(0, 4), 0.65 - (y - 55) * 0.16, x, y, 0.35));
      line(13, 55, 49, 55, WOOD[4]);
    }, K);

    // Double doors (観音開き) with gloss sheen & shaker molding
    part(() => {
      drawDoor(16, 15, sheenX);
      drawDoor(32, 15, sheenX);
      // Dark center seam splitting double doors
      rect(31, 14, 1, 41, "#1e0d0a");
    }, "#2b1410");

    // Grand sculpted cornice crown molding at top
    part(() => {
      poly([[19, 8], [55, 8], [51, 11], [12, 11]], (x, y) => pick(WOOD.slice(2), 0.72 - (y - 8) * 0.1, x, y, 0.35));
      rect(12, 11, 39, 3, (x, y) => pick(WOOD.slice(0, 5), 0.76 - (y - 11) * 0.24, x, y, 0.35));
      line(12, 11, 50, 11, WOOD[5]);
      // Stepped cornice right return edge
      poly([[51, 11], [55, 8], [55, 11], [51, 14]], WOOD[0]);
    }, K);

    // Two shining round brass door knobs sitting side-by-side
    for (const kx of [28, 35]) {
      part(() => {
        oval(kx, 34, 2.2, 2.2, ball(kx - 0.6, 33.4, 2.4, 2.4, BRS));
        px(kx - 1, 33, "#fffbd0");
      }, "#4a2a08");
    }

    // Subtle delicate glints sparkling on both round brass knobs
    sparkle(28, 34, t, 8);
    sparkle(35, 34, t, 30);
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
return furn_wooden_wardrobe_16bit;
}
]);
