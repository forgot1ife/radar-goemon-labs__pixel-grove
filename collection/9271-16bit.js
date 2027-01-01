window.pixelBatch("9271-16bit",[
function(){
const bg_sunny_park_16bit = (() => {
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

  const SKY = ["#2278d8", "#46a6f0", "#82cff8", "#c2eeff"];
  const LEAF = ["#1b4e2b", "#2f7c3c", "#58ac48", "#94d862"];
  const GRASS = ["#286c32", "#469840", "#76c04e", "#a8de68"];
  const WOOD = ["#4a2a18", "#7c4828", "#b47240", "#dda068"];
  const PATH = ["#968060", "#beaa84", "#dfd0ae"];
  const IRON = ["#1c1a2a", "#323044", "#54526c"];

  function drawTree(cx, cy, r, sw) {
    // trunk
    rect(cx - 2, cy + r - 3, 5, 13, WOOD[0]);
    rect(cx - 1, cy + r - 3, 2, 12, WOOD[1]);
    // scalloped foliage dome
    const sub = [[-r * 0.45, r * 0.12, r * 0.6], [r * 0.45, r * 0.15, r * 0.58], [0, -r * 0.28, r * 0.68], [0, r * 0.1, r * 0.68]];
    for (const [ox, oy, sr] of sub) {
      oval(cx + ox + sw, cy + oy, sr, sr * 0.85, (x, y) => {
        const dx = (x - (cx + ox + sw)) / sr, dy = (y - (cy + oy)) / (sr * 0.85);
        const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        return pick(LEAF, 0.16 + 0.84 * Math.max(0, -0.45 * dx - 0.55 * dy + 0.6 * z), x, y, 0.45);
      });
    }
  }

  function cloud(cx, cy, sc) {
    oval(cx, cy, 6.2 * sc, 2.8 * sc, "#e8f6ff");
    oval(cx - 3.5 * sc, cy + 0.6 * sc, 3.8 * sc, 2.1 * sc, "#f6fbff");
    oval(cx + 3.2 * sc, cy + 0.4 * sc, 4.0 * sc, 2.2 * sc, "#ffffff");
    oval(cx - 0.5 * sc, cy - 1.5 * sc, 3.8 * sc, 2.4 * sc, "#ffffff");
    rect(Math.round(cx - 5.5 * sc), Math.round(cy + 1.5 * sc), Math.round(11 * sc), 1, "#c4dcf4");
  }

  function scene(f) {
    const t = f / 48 * TAU;
    const sw = Math.sin(t) * 0.9;

    // 1. Bright sunny blue sky
    for (let y = Y0; y < 40; y++) {
      const v = (y - Y0) / 33;
      for (let x = X0; x < X0 + W; x++) {
        px(x, y, pick(SKY, v, x, y, 0.65));
      }
    }

    // 2. Drifting fluffy clouds
    const c1 = 10 + ((f * 64 / 48) % 68) - 4;
    const c2 = 42 - Math.sin(t) * 3.0;
    cloud(c1, 16, 0.95);
    cloud(c2, 13, 0.72);

    // 3. Distant soft green tree line
    for (let x = X0; x < X0 + W; x += 6) {
      oval(x, 38 + Math.sin(x) * 1.5, 5.5, 4.2, x % 12 === 0 ? LEAF[1] : LEAF[2]);
    }

    // 4. Rolling sunlit lawn meadow
    for (let y = 37; y < Y0 + H; y++) {
      for (let x = X0; x < X0 + W; x++) {
        const slope = 38 + Math.sin((x - X0) * 0.08) * 2.2;
        if (y < slope) continue;
        const v = (y - slope) / 24;
        px(x, y, pick(GRASS, 0.85 - v * 0.62, x, y, 0.5));
      }
    }

    // 5. Midground park trees rustling gently
    drawTree(15, 29, 8.2, sw);
    drawTree(52, 27, 9.2, sw * 0.85);
    drawTree(31, 31, 6.2, sw * 0.6);

    // 6. Gentle sunlit gravel walkway beneath bench
    for (let y = 51; y < Y0 + H; y++) {
      const half = 24 + (y - 51) * 0.8;
      for (let x = Math.round(34 - half); x <= Math.round(34 + half); x++) {
        px(x, y, pick(PATH, 0.8 - (y - 51) * 0.06, x, y, 0.45));
      }
    }

    // 7. Ground shadow & classic wooden park bench
    const bx = 20, by = 43;
    oval(bx + 14, by + 11.5, 15.5, 2.5, "#6c6252");
    // back wooden slats
    for (let s = 0; s < 3; s++) {
      const sy = by + s * 3;
      rect(bx, sy, 28, 2, WOOD[1]);
      rect(bx, sy, 28, 1, WOOD[2 + (s === 0 ? 1 : 0)]);
      px(bx, sy, WOOD[0]); px(bx + 27, sy, WOOD[0]);
    }
    // iron backrest frame posts
    rect(bx + 2, by - 1, 2, 13, IRON[0]);
    rect(bx + 24, by - 1, 2, 13, IRON[0]);
    rect(bx + 2, by - 1, 1, 8, IRON[2]);
    rect(bx + 24, by - 1, 1, 8, IRON[2]);
    // seat slats
    rect(bx - 1, by + 7, 30, 3, WOOD[2]);
    rect(bx - 1, by + 7, 30, 1, WOOD[3]);
    rect(bx - 1, by + 9, 30, 1, WOOD[0]);
    // armrests & legs
    rect(bx + 1, by + 5, 3, 2, IRON[1]);
    rect(bx + 24, by + 5, 3, 2, IRON[1]);
    rect(bx + 2, by + 9, 2, 4, IRON[0]);
    rect(bx + 24, by + 9, 2, 4, IRON[0]);
    rect(bx + 1, by + 12, 4, 1, IRON[1]);
    rect(bx + 23, by + 12, 4, 1, IRON[1]);

    // 8. Cute park wildflowers & tiny swaying bush
    oval(10, 48, 4.2, 2.8, LEAF[1]);
    oval(9, 47.2, 3.0, 2.0, LEAF[2]);
    for (const [fx, fy, col] of [[12, 52, "#fff8e0"], [54, 49, "#ffe464"], [58, 53, "#fff8e0"], [16, 56, "#ffd2dc"]]) {
      px(fx, fy, col); px(fx + 1, fy, "#ffaa24");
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
return bg_sunny_park_16bit;
},
function(){
const bg_castle_town_16bit = (() => {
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

  const SKY = ["#226ad0", "#489cf0", "#82caf8", "#c2ebff"];
  const HILL = ["#225a34", "#3c8442", "#68b04c", "#98d464"];
  const STONE = ["#8c8ea6", "#b8bcd0", "#dee2f0", "#ffffff"];
  const BLUE_R = ["#1a3678", "#2d5ca8", "#4f88d8", "#8cbef2"];
  const RED_R = ["#6e1a24", "#a82a2a", "#d84836", "#ff7a52"];
  const WALL = ["#a88e72", "#d8c4a0", "#f4e6ca", "#fff8e8"];

  function drawHouse(x, y, w, h, roofH) {
    // cream walls
    rect(x, y, w, h, WALL[2]);
    rect(x, y, 2, h, WALL[3]);
    rect(x + w - 2, y, 2, h, WALL[1]);
    // dark timber cross beam
    rect(x, y + 2, w, 1, "#5c3620");
    // arched door
    const dx = x + Math.floor(w / 2) - 1;
    rect(dx, y + h - 4, 3, 4, "#4a2614");
    px(dx + 1, y + h - 4, "#6e3b1e");
    // cute glowing pane
    if (w >= 9) {
      px(x + 2, y + 4, "#ffe488"); px(x + w - 3, y + 4, "#ffe488");
    } else {
      px(x + 2, y + 3, "#ffe488");
    }
    // pitched red roof
    poly([[x - 2, y + 1], [x + w / 2, y - roofH], [x + w + 1, y + 1]], (px0, py0) => {
      const side = px0 < x + w / 2 ? 0.8 : 0.35;
      const tile = ((py0 - y) % 2 === 0 ? 0.1 : -0.08);
      return pick(RED_R, side + tile, px0, py0, 0.3);
    });
    rect(x - 1, y, w + 2, 1, RED_R[0]);
  }

  function spire(cx, topY, baseY, w, hasFlag, wave) {
    // white tower shaft
    rect(cx - Math.floor(w / 2), topY + 6, w, baseY - (topY + 6), STONE[2]);
    rect(cx - Math.floor(w / 2), topY + 6, 1, baseY - (topY + 6), STONE[3]);
    rect(cx + Math.floor(w / 2), topY + 6, 1, baseY - (topY + 6), STONE[0]);
    // tiny arched slit
    px(cx, topY + 9, "#2d3254");
    // blue conical turret roof
    poly([[cx - w / 2 - 1, topY + 7], [cx, topY], [cx + w / 2 + 1, topY + 7]], (x, y) => {
      return pick(BLUE_R, x < cx ? 0.82 : 0.32, x, y, 0.3);
    });
    if (hasFlag) {
      rect(cx, topY - 5, 1, 5, "#f0c848");
      const fy = topY - 5;
      px(cx + 1, fy, "#e83038");
      px(cx + 2, fy + wave * 0.5, "#ff584c");
      px(cx + 3, fy + wave, "#ff7854");
      px(cx + 4, fy + wave * 1.1, "#ffaa30");
      px(cx + 1, fy + 1, "#c8202c");
      px(cx + 2, fy + 1 + wave * 0.5, "#e83038");
    }
  }

  function scene(f) {
    const t = f / 48 * TAU;
    const wave = Math.sin(t * 2) > 0.3 ? 1 : Math.sin(t * 2) < -0.3 ? -1 : 0;

    // 1. Bright RPG adventure sky
    for (let y = Y0; y < 44; y++) {
      const v = (y - Y0) / 37;
      for (let x = X0; x < X0 + W; x++) {
        px(x, y, pick(SKY, v, x, y, 0.65));
      }
    }

    // 2. Slow drifting white clouds
    const cx1 = 12 + Math.sin(t) * 3.0;
    const cx2 = 48 + Math.cos(t) * 2.5;
    for (const [cx, cy] of [[cx1, 14], [cx2, 16]]) {
      oval(cx, cy, 5.5, 2.5, "#e4f4ff");
      oval(cx - 2.5, cy - 1, 3.2, 2.0, "#ffffff");
      oval(cx + 2.2, cy - 0.6, 3.5, 2.2, "#ffffff");
    }

    // 3. Majestic distant white castle crowning hilltop
    oval(34, 41, 18, 12, (x, y) => pick(HILL, 0.65 - (y - 29) * 0.04, x, y, 0.45));
    // castle curtain walls
    rect(23, 27, 22, 11, STONE[2]);
    rect(23, 27, 22, 2, STONE[3]);
    rect(43, 27, 2, 11, STONE[0]);
    for (let x = 23; x <= 44; x += 3) rect(x, 26, 2, 1, STONE[3]);
    // arched gate
    oval(34, 35, 3, 3, "#2b243c");
    rect(31, 35, 6, 3, "#2b243c");
    // flanking & central spires
    spire(24, 18, 37, 5, false, 0);
    spire(44, 19, 37, 5, false, 0);
    spire(34, 13, 31, 7, true, wave);

    // 4. Rolling green hills framing castle town
    oval(14, 49, 20, 11, (x, y) => pick(HILL, 0.72 - (y - 38) * 0.05, x, y, 0.4));
    oval(54, 49, 20, 11, (x, y) => pick(HILL, 0.58 - (y - 38) * 0.05, x, y, 0.4));

    // 5. Cobblestone town plaza terrace
    for (let y = 46; y < Y0 + H; y++) {
      for (let x = X0; x < X0 + W; x++) {
        const brick = ((x + (y % 2) * 2) % 4 === 0 || y % 3 === 0);
        px(x, y, brick ? "#8c7e70" : "#bfb09e");
      }
    }

    // 6. Charming cluster of red-roofed village cottages
    drawHouse(18, 43, 9, 8, 5);
    drawHouse(39, 43, 9, 8, 5);
    drawHouse(8, 48, 10, 9, 6);
    drawHouse(47, 48, 11, 9, 6);
    drawHouse(28, 46, 11, 10, 6);

    // tiny cozy chimney puff drifting up from center cottage
    const p = (f % 48) / 48;
    const smX = 36 + Math.sin(p * TAU) * 1.6;
    const smY = 41 - p * 9;
    if (p < 0.8) {
      px(smX, smY, "#f2f6ff");
      if (p < 0.5) px(smX + 1, smY - 1, "#d8e4f6");
    }

    // miniature foreground town trees
    oval(14, 59, 4, 3, HILL[1]);
    oval(54, 59, 4, 3, HILL[1]);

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
return bg_castle_town_16bit;
},
function(){
const furn_armchair_cozy_16bit = (() => {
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
  function roundBox(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - i : i >= w - r ? i - (w - r - 1) : 0;
        const dy = j < r ? r - j : j >= h - r ? j - (h - r - 1) : 0;
        if (dx * dx + dy * dy <= r * r + 0.5) px(x + i, y + j, c);
      }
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
  function pick(ramp, l, x, y, d = 0.45) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const YEL = ["#6e3e0c", "#9f6012", "#d08c1e", "#f0ba36", "#ffda6e", "#fff2aa"];
  const WOOD = ["#3d2214", "#6b3e22", "#9c6036", "#c68452"];

  function scene(f) {
    const t = f / 48 * TAU;
    const bounce = Math.sin(t * 2) * 1.1;
    const sheenPos = 14 + (f % 48) * 42 / 48;

    // 1. Turned wooden tapered legs
    part(() => {
      for (const lx of [18, 46]) {
        rect(lx, 49, 4, 7, WOOD[0]);
        rect(lx + 1, 49, 1, 7, WOOD[1]);
      }
    }, K);
    part(() => {
      for (const [lx, tilt] of [[15, -1], [49, 1]]) {
        for (let j = 0; j < 10; j++) {
          const w = j < 5 ? 5 : 4;
          const ox = lx + (j > 5 ? tilt : 0);
          rect(ox, 49 + j, w, 1, (x) => pick(WOOD, 0.85 - (x - ox) / w * 0.75, x, 49 + j, 0.2));
        }
      }
    }, K);

    // 2. Plump rounded tufted backrest cushion (vertical channel seams + soft button row)
    part(() => {
      roundBox(15, 11, 38, 28, 9, (x, y) => {
        const dx = (x - 34) / 20, dy = (y - 23) / 16;
        const channel = Math.abs(Math.sin((x - 16) * Math.PI / 12)) * 0.14;
        const shine = Math.max(0, 1 - Math.abs((x + y * 0.4) - (sheenPos + 8)) / 4.2) * 0.22;
        const l = 0.56 - 0.3 * dx - 0.38 * dy + channel + shine;
        return pick(YEL, l, x, y, 0.42);
      });
      // soft subtle vertical channel seams so it reads unmistakably as an armchair
      for (const cx of [28, 40]) {
        for (let y = 14; y <= 34; y++) {
          px(cx, y, YEL[1]);
          px(cx - 1, y, YEL[3]);
        }
        px(cx, 23, YEL[0]); px(cx, 24, YEL[0]);
      }
      // top stitched piping seam highlight
      for (let x = 22; x <= 46; x++) {
        px(x, 12, YEL[4]);
        if (x % 3 === 0) px(x, 13, YEL[5]);
      }
    }, K);

    // 3. Wooden base apron rail
    part(() => {
      roundBox(14, 43, 40, 8, 3, (x, y) => pick(WOOD, 0.68 - (y - 43) * 0.09 - (x - 34) * 0.01, x, y, 0.35));
      rect(16, 44, 36, 1, WOOD[3]);
    }, K);

    // 4. Bouncy plush seat cushion
    const sy = Math.round(33 + bounce);
    const sh = Math.round(13 - bounce * 0.7);
    part(() => {
      roundBox(17, sy, 34, sh, 5, (x, y) => {
        const dx = (x - 34) / 18, dy = (y - (sy + 4)) / 8;
        const shine = Math.max(0, 1 - Math.abs((x + (y - sy) * 0.9) - sheenPos) / 3.8) * 0.3;
        return pick(YEL, 0.68 - 0.25 * dx - 0.45 * dy + shine, x, y, 0.42);
      });
      for (let x = 20; x <= 47; x++) px(x, sy + 5, YEL[4]);
      for (let x = 20; x <= 47; x++) px(x, sy + 6, YEL[2]);
    }, K);

    // 5. Left & right chubby rolled armrests
    for (const [ax, side] of [[8, -1], [48, 1]]) {
      part(() => {
        roundBox(ax, 27, 12, 21, 5, (x, y) => {
          const u = (x - ax) / 11, v = (y - 27) / 20;
          const roll = Math.cos((u - 0.42) * 2.2) * 0.3;
          return pick(YEL, 0.56 - v * 0.36 + roll + (side < 0 ? 0.08 : -0.06), x, y, 0.45);
        });
        oval(ax + 6, 33, 5.2, 5.2, (x, y) => {
          const dx = (x - (ax + 6)) / 5.2, dy = (y - 33) / 5.2;
          const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
          return pick(YEL, 0.22 + 0.78 * Math.max(0, -0.45 * dx - 0.55 * dy + 0.55 * z), x, y, 0.35);
        });
        oval(ax + 6, 33, 2.2, 2.2, YEL[1]);
        px(ax + 5, 32, YEL[4]);
      }, K);
    }

    // 6. Sunlit gleam sparkle on seat corner
    const sp = Math.sin(t * 2 + 0.6);
    if (sp > 0.62) {
      const gx = 24, gy = sy + 1;
      px(gx, gy, "#ffffff");
      px(gx - 1, gy, YEL[5]); px(gx + 1, gy, YEL[5]);
      px(gx, gy - 1, YEL[5]); px(gx, gy + 1, YEL[5]);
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
return furn_armchair_cozy_16bit;
},
function(){
const furn_bookshelf_mini_16bit = (() => {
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
  function pick(ramp, l, x, y, d = 0.4) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const WOOD = ["#4a2a16", "#7a4a24", "#b0723e", "#d89c62", "#f2c68c"];
  const BACK = ["#2c180e", "#462818", "#5e3620"];
  const POT = ["#703020", "#b25034", "#de784c", "#f4a472"];
  const SUCC = ["#1f5642", "#348864", "#62bc86", "#a8e6aa"];

  function drawBook(x, botY, w, h, col, hi, dark, band) {
    rect(x, botY - h, w, h, col);
    rect(x, botY - h, 1, h, hi);
    rect(x + w - 1, botY - h, 1, h, dark);
    rect(x, botY - h, w, 1, hi);
    rect(x, botY - 1, w, 1, dark);
    if (band) {
      rect(x + 1, botY - h + 3, Math.max(1, w - 2), 1, band);
      rect(x + 1, botY - 3, Math.max(1, w - 2), 1, band);
    }
  }

  function scene(f) {
    const t = f / 48 * TAU;
    const sw = Math.sin(t) * 0.7;
    const glow = 0.5 + 0.5 * Math.sin(t * 2);

    // 1. Two-tier natural-wood mini bookshelf carcass (3/4 top rim)
    part(() => {
      // top flat bevel plane
      poly([[15, 22], [53, 22], [56, 26], [12, 26]], (x, y) => {
        const grain = Math.sin(y * 1.4 + x * 0.1) * 0.08;
        return pick(WOOD, 0.78 - (y - 22) * 0.06 + grain + glow * 0.1, x, y, 0.35);
      });
      // main front cabinet frame
      rect(12, 26, 44, 31, (x, y) => {
        const grain = Math.sin(y * 0.65) * 0.08;
        return pick(WOOD, 0.64 - (x - 12) * 0.008 - (y - 26) * 0.008 + grain + glow * 0.08, x, y, 0.4);
      });
      // crisp bright wood frame edges
      rect(12, 26, 44, 1, WOOD[4]);
      rect(12, 26, 1, 31, WOOD[3]);
      rect(55, 26, 1, 31, WOOD[0]);
      // short wooden feet
      rect(14, 57, 5, 3, WOOD[1]); rect(14, 57, 2, 2, WOOD[3]);
      rect(49, 57, 5, 3, WOOD[1]); rect(49, 57, 2, 2, WOOD[3]);

      // upper recessed cubby cavity
      rect(16, 29, 36, 12, (x, y) => pick(BACK, 0.45 + (y - 29) * 0.03, x, y, 0.35));
      rect(16, 29, 36, 2, BACK[0]);
      rect(16, 40, 36, 1, WOOD[3]); // shelf top catchlight

      // lower recessed cubby cavity
      rect(16, 44, 36, 11, (x, y) => pick(BACK, 0.38 + (y - 44) * 0.03, x, y, 0.35));
      rect(16, 44, 36, 2, BACK[0]);
      rect(16, 54, 36, 1, WOOD[3]);
    }, K);

    // 2. Top shelf colorful books + tiny leaning book
    drawBook(17, 40, 4, 10, "#c83838", "#f47864", "#7c1c20", "#ffe080");
    drawBook(21, 40, 5, 11, "#2a6eb8", "#68b0f0", "#184074", "#d8ecff");
    drawBook(26, 40, 3, 9, "#e8a828", "#ffe070", "#9c6812", null);
    drawBook(29, 40, 4, 10, "#2f8c54", "#6ed488", "#1a5230", "#fff0aa");
    // small leaning lavender book on right
    for (let j = 0; j < 9; j++) {
      const lx = 34 + Math.floor(j * 0.3);
      rect(lx, 31 + j, 3, 1, j === 0 ? "#d09ce8" : "#8e52b4");
      px(lx + 2, 31 + j, "#542a72");
    }
    // colorful right-side duo of books filling shelf warmly
    drawBook(41, 40, 4, 8, "#d8643a", "#ffa880", "#8c3216", "#fff0be");
    drawBook(45, 40, 5, 10, "#4c6eb8", "#88b0f0", "#263c78", "#e0efff");

    // 3. Lower shelf colorful books + stacked duo
    drawBook(18, 54, 4, 9, "#248692", "#6cd0dc", "#144e56", "#e0fbff");
    drawBook(22, 54, 4, 10, "#d85e2a", "#ffa46c", "#883214", "#ffe4a0");
    drawBook(26, 54, 5, 8, "#7e3a8e", "#c474d6", "#4a1c58", null);
    // neat horizontal stack of 2 books on right half
    rect(36, 51, 14, 3, "#c83848");
    rect(36, 51, 14, 1, "#f47888");
    rect(47, 52, 2, 1, "#fff6dc");
    rect(38, 48, 11, 3, "#2f78c8");
    rect(38, 48, 11, 1, "#6eb8ff");
    rect(46, 49, 2, 1, "#fff6dc");

    // 4. Cute little stack on top left of bookshelf
    part(() => {
      rect(16, 20, 12, 3, "#d84c38");
      rect(16, 20, 12, 1, "#ff8868");
      rect(24, 21, 3, 1, "#fff4d8");
      rect(18, 17, 9, 3, "#3c9452");
      rect(18, 17, 9, 1, "#78d888");
      rect(23, 18, 3, 1, "#fff4d8");
    }, K);

    // 5. Potted succulent sitting on top right (gently swaying!)
    const sx = 43, sy = 23;
    part(() => {
      // terracotta mini pot
      rect(sx - 4, sy - 5, 8, 5, POT[1]);
      rect(sx - 4, sy - 5, 3, 5, POT[2]);
      rect(sx + 2, sy - 5, 2, 5, POT[0]);
      rect(sx - 5, sy - 7, 10, 2, POT[2]);
      rect(sx - 5, sy - 7, 4, 1, POT[3]);
      rect(sx - 4, sy - 5, 8, 1, POT[0]);
      // plump rosette succulent leaves swaying softly
      oval(sx - 3.5 + sw, sy - 9.5, 3.0, 2.0, SUCC[1]);
      px(sx - 4 + sw, sy - 10, SUCC[3]);
      oval(sx + 3.5 + sw, sy - 9.5, 3.0, 2.0, SUCC[1]);
      px(sx + 3 + sw, sy - 10, SUCC[2]);
      oval(sx - 1.5 + sw * 1.1, sy - 11.5, 2.6, 2.4, SUCC[2]);
      px(sx - 2 + sw * 1.1, sy - 12.5, SUCC[3]);
      oval(sx + 1.8 + sw * 1.1, sy - 11.2, 2.4, 2.2, SUCC[2]);
      oval(sx + sw * 1.2, sy - 13.0, 2.0, 2.2, SUCC[3]);
      px(sx + sw * 1.2, sy - 14.0, "#d8f8ca");
    }, K);

    // 6. Soft warm sunlit sparkle floating beside wood shelf
    const sp = Math.sin(t * 2);
    if (sp > 0.65) {
      const gx = 32, gy = 17;
      px(gx, gy, "#fffde4");
      px(gx - 1, gy, "#ffe084"); px(gx + 1, gy, "#ffe084");
      px(gx, gy - 1, "#ffe084"); px(gx, gy + 1, "#ffe084");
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
return furn_bookshelf_mini_16bit;
},
function(){
const furn_kitchen_table_16bit = (() => {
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
  function pick(ramp, l, x, y, d = 0.4) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const TOP = ["#a8b4c8", "#cad4e4", "#e8eef8", "#f6f9ff", "#ffffff"];
  const BASE = ["#6e788e", "#949eb4", "#bec8dc", "#e2e8f2", "#ffffff"];
  const RED = ["#8c1c28", "#c83238", "#e85c58", "#ff8e84"];
  const GING = (x, y, shade = 0) => {
    const gx = Math.floor(x / 3) % 2;
    const gy = Math.floor(y / 3) % 2;
    if (gx && gy) return shade ? RED[0] : RED[1];
    if (gx || gy) return shade ? RED[1] : RED[2];
    return shade ? "#e6d2d8" : "#fff8f6";
  };

  function scene(f) {
    const t = f / 48 * TAU;
    const flut = Math.sin(t) * 1.9;
    const lift = Math.cos(t * 2) * 0.9;
    const sheenX = 12 + ((f % 48) / 48) * 44;

    // 1. Wide tulip pedestal base disc + curved center stem
    part(() => {
      oval(34, 54, 15.5, 5.2, (x, y) => pick(BASE, 0.42 - (x - 34) / 15.5 * 0.25 - (y - 54) / 5.2 * 0.35, x, y, 0.35));
      oval(34, 52.8, 15.0, 4.4, (x, y) => pick(BASE, 0.72 - (x - 34) / 15.0 * 0.32 - (y - 52.8) / 4.4 * 0.3, x, y, 0.35));
      for (let y = 30; y <= 52; y++) {
        const p = (y - 30) / 22;
        const flare = Math.pow(Math.max(0, p - 0.55) / 0.45, 2) * 5.2 + Math.pow(Math.max(0, 0.25 - p) / 0.25, 2) * 3.8;
        const hw = 2.6 + flare;
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const u = (x - 34) / hw;
          px(x, y, pick(BASE, 0.75 - Math.abs(u + 0.35) * 0.68, x, y, 0.3));
        }
      }
      rect(31, 31, 7, 3, BASE[0]);
    }, K);

    // 2. Round glossy white bistro tabletop with beveled thickness edge
    part(() => {
      oval(34, 27.5, 24.5, 11.5, (x, y) => pick(BASE, 0.52 - (x - 34) / 24.5 * 0.32, x, y, 0.35));
      oval(34, 24.5, 24.5, 11.2, (x, y) => {
        const dx = (x - 34) / 24.5, dy = (y - 24.5) / 11.2;
        const sheen = Math.max(0, 1 - Math.abs(x + y * 0.5 - (sheenX + 12)) / 5.0) * 0.28;
        return pick(TOP, 0.68 - dx * 0.2 - dy * 0.2 + sheen, x, y, 0.32);
      });
      for (let a = Math.PI * 0.9; a < Math.PI * 1.9; a += 0.08) {
        px(34 + Math.cos(a) * 23.2, 24.5 + Math.sin(a) * 10.2, "#ffffff");
      }
    }, K);

    // 3. Neat tailored red gingham checkered runner draped smoothly over front table edge
    part(() => {
      // flat main runner lying neatly on center of table
      poly([[22, 16], [46, 16], [44, 34], [24, 34]], (x, y) => GING(x, y, 0));
      // gently curving sunlit front overhang flap fluttering calmly in breeze
      poly([
        [24, 34], [44, 34], [43 + flut, 42 + lift], [25 + flut * 0.85, 42 - lift * 0.4]
      ], (x, y) => GING(x - Math.round(flut * 0.4), y, 1));
      // soft cream hem stitch dots
      for (let x = 25; x <= 42; x += 2) {
        px(x + flut * 0.8, 41 + (x > 34 ? lift * 0.6 : -lift * 0.2), "#fff0e8");
      }
      // crisp white fold highlight along table front rim
      for (let x = 24; x <= 43; x++) px(x, 34, x % 3 === 0 ? "#ffffff" : RED[3]);
    }, rgb("#5c121e"));

    // 4. Glossy moving sparkle glints on tabletop rim
    const sp = Math.sin(t * 2 + 0.5);
    if (sp > 0.5) {
      const gx = 15, gy = 22;
      px(gx, gy, "#ffffff");
      px(gx - 1, gy, "#d4e6ff"); px(gx + 1, gy, "#d4e6ff");
      px(gx, gy - 1, "#d4e6ff"); px(gx, gy + 1, "#d4e6ff");
    }
    const sp2 = Math.sin(t * 2 + 3.6);
    if (sp2 > 0.55) {
      const gx = 52, gy = 21;
      px(gx, gy, "#ffffff");
      px(gx - 1, gy, "#d4e6ff"); px(gx + 1, gy, "#d4e6ff");
      px(gx, gy - 1, "#d4e6ff"); px(gx, gy + 1, "#d4e6ff");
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
return furn_kitchen_table_16bit;
},
function(){
const furn_loft_bed_16bit = (() => {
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
  function pick(ramp, l, x, y, d = 0.4) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const WOOD = ["#4a2a16", "#7a4824", "#b2743e", "#dc9e62", "#f4ca8e"];
  const BLUE = ["#1e467c", "#326eb6", "#589ce2", "#92ccfa", "#d8f0ff"];
  const CREAM = ["#c8bea8", "#ece4d2", "#ffffff"];

  function scene(f) {
    const t = f / 48 * TAU;
    const puff = Math.sin(t) * 1.1;

    // 1. Back wooden loft posts & cross braces behind desk nook
    part(() => {
      rect(14, 12, 3, 45, WOOD[0]);
      rect(51, 12, 3, 45, WOOD[0]);
      // back top safety slat
      rect(15, 16, 38, 2, WOOD[1]);
      rect(15, 22, 38, 2, WOOD[1]);
      // under-bunk desk back board
      rect(16, 35, 36, 4, WOOD[0]);
    }, K);

    // 2. Cozy lower study desk nook + stool + mini lamp & notebook
    part(() => {
      // study desk slab
      rect(15, 45, 27, 4, (x, y) => pick(WOOD, 0.72 - (y - 45) * 0.14, x, y, 0.3));
      rect(15, 45, 27, 1, WOOD[4]);
      // desk side panel leg
      rect(16, 49, 3, 8, WOOD[1]);
      rect(39, 49, 3, 8, WOOD[0]);
      // tiny open notebook & cup on desk
      rect(19, 43, 7, 2, "#fff8e8");
      rect(20, 44, 5, 1, "#d84c48");
      rect(29, 42, 3, 3, "#e8b43c");
      rect(30, 40, 1, 2, "#785c28");
      rect(28, 39, 5, 2, "#ffe896");
      // little wooden study stool
      rect(22, 52, 11, 2, WOOD[2]);
      rect(22, 52, 11, 1, WOOD[4]);
      rect(23, 54, 2, 4, WOOD[1]);
      rect(30, 54, 2, 4, WOOD[0]);
    }, K);

    // 3. Upper bunk wooden mattress box deck
    part(() => {
      rect(10, 29, 48, 5, (x, y) => pick(WOOD, 0.68 - (y - 29) * 0.1, x, y, 0.35));
      rect(10, 29, 48, 1, WOOD[4]);
      rect(10, 33, 48, 1, WOOD[0]);
    }, K);

    // 4. Fluffy cream pillow & gently breathing blue quilted duvet
    part(() => {
      // cream pillow on left side
      oval(18.5, 25.5, 5.8, 3.2, (x, y) => pick(CREAM, 0.72 - (y - 25) * 0.15 - (x - 18) * 0.04, x, y, 0.3));
      // billowing blue blanket mound
      for (let x = 20; x <= 53; x++) {
        const u = (x - 20) / 33;
        const arch = Math.sin(u * Math.PI) * (3.6 + puff);
        const fold = Math.sin(u * Math.PI * 3) * 0.7;
        const topY = Math.round(24 - arch + fold);
        for (let y = topY; y <= 30; y++) {
          const v = (y - topY) / (30 - topY + 1);
          const l = 0.88 - v * 0.55 - u * 0.16 + Math.sin(u * 12) * 0.08;
          px(x, y, pick(BLUE, l, x, y, 0.4));
        }
        px(x, topY, BLUE[4]);
      }
      // crisp turned-down white sheet collar near pillow
      rect(20, 22, 4, 7, CREAM[2]);
      rect(20, 22, 1, 7, CREAM[1]);
      // quilted diamond stitch dots across duvet
      for (let x = 28; x <= 48; x += 6) {
        px(x, 26, BLUE[1]); px(x + 3, 24, BLUE[3]);
      }
    }, K);

    // 5. Front sturdy wooden corner posts & safety guardrails
    part(() => {
      // tall left post
      rect(9, 10, 4, 49, (x) => pick(WOOD, 0.82 - (x - 9) * 0.22, x, 20, 0.2));
      rect(9, 9, 4, 2, WOOD[4]);
      // tall right post
      rect(55, 10, 4, 49, (x) => pick(WOOD, 0.76 - (x - 55) * 0.24, x, 20, 0.2));
      rect(55, 9, 4, 2, WOOD[4]);
      // front safety rail (leaves right opening for ladder!)
      rect(13, 17, 30, 3, WOOD[2]);
      rect(13, 17, 30, 1, WOOD[4]);
      rect(13, 19, 30, 1, WOOD[0]);
      // vertical guardrail spindles
      for (const sx of [18, 25, 32, 39]) {
        rect(sx, 20, 2, 9, WOOD[2]);
        rect(sx, 20, 1, 9, WOOD[3]);
      }
      // lower side brace
      rect(13, 30, 30, 3, WOOD[1]);
      rect(13, 30, 30, 1, WOOD[3]);
    }, K);

    // 6. Sturdy wooden climbing ladder on front right
    part(() => {
      // left & right rails
      rect(44, 19, 2, 40, WOOD[2]);
      rect(44, 19, 1, 40, WOOD[4]);
      rect(52, 19, 2, 40, WOOD[1]);
      rect(52, 19, 1, 40, WOOD[3]);
      // 4 crisp ladder rungs
      for (const ry of [26, 34, 42, 50]) {
        rect(46, ry, 6, 2, WOOD[2]);
        rect(46, ry, 6, 1, WOOD[4]);
      }
    }, K);

    // 7. Gentle floating sleepy sparkle above pillow
    const sp = Math.sin(t * 2 + 1.0);
    if (sp > 0.65) {
      const sx = 20, sy = 13;
      px(sx, sy, "#ffffff");
      px(sx - 1, sy, "#92ccfa"); px(sx + 1, sy, "#92ccfa");
      px(sx, sy - 1, "#92ccfa"); px(sx, sy + 1, "#92ccfa");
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
return furn_loft_bed_16bit;
},
function(){
const furn_dressing_mirror_16bit = (() => {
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
  function roundArch(x, y, w, h, c) {
    const r = w / 2;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (j < r) {
          const dx = i - (r - 0.5), dy = j - (r - 0.5);
          if (dx * dx + dy * dy > r * r + 0.25) continue;
        }
        px(x + i, y + j, c);
      }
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
  function pick(ramp, l, x, y, d = 0.45) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const WOOD = ["#523018", "#824e28", "#b87c44", "#e0a868", "#f6d496"];
  const GLASS = ["#5e82a8", "#84b0d6", "#b2daf2", "#daf2ff", "#ffffff"];

  function scene(f) {
    const t = f / 48 * TAU;
    const bandPos = -18 + ((f % 48) / 48) * 108;

    // 1. Rear wooden stand support legs & side tilt arms
    part(() => {
      // rear slanted easel legs peeking behind mirror base
      rect(14, 48, 4, 11, WOOD[0]);
      rect(15, 49, 1, 9, WOOD[1]);
      rect(50, 48, 4, 11, WOOD[0]);
      rect(51, 49, 1, 9, WOOD[1]);
      // floor crossbar stabilizer behind bottom
      rect(12, 57, 44, 3, WOOD[1]);
      rect(12, 57, 44, 1, WOOD[3]);
      // side mounting brackets / brass pivot knobs
      rect(16, 34, 4, 4, WOOD[1]);
      rect(48, 34, 4, 4, WOOD[1]);
      px(17, 35, "#f0c858"); px(50, 35, "#f0c858");
    }, K);

    // 2. Smooth light-wood arched standing mirror outer frame
    part(() => {
      roundArch(20, 7, 28, 48, (x, y) => {
        const grain = Math.sin(x * 0.45 + y * 0.08) * 0.06;
        const l = 0.72 - (x - 20) * 0.015 - (y - 7) * 0.005 + grain;
        return pick(WOOD, l, x, y, 0.35);
      });
      // bright top-left highlight bevel around frame
      roundArch(21, 8, 26, 46, (x, y) => {
        if (x === 21 || y === 8) return WOOD[4];
        if (x === 46 || y === 53) return WOOD[0];
        return null;
      });
    }, K);

    // 3. Recessed crisp sky-blue mirror glass with diagonal sliding light band!
    part(() => {
      roundArch(24, 11, 20, 40, (x, y) => {
        const diag = (x - 24) + (y - 11) * 0.85;
        const distBand = Math.abs(diag - bandPos);
        const distBand2 = Math.abs(diag - (bandPos - 10));
        if (distBand < 3.6) return "#ffffff";
        if (distBand < 5.2) return GLASS[3];
        if (distBand2 < 1.8) return "#ffffff";
        // static soft specular reflection sheen near upper left + depth gradient
        const l = 0.62 - (x - 24) * 0.012 - (y - 11) * 0.01 + Math.sin(diag * 0.25) * 0.05;
        return pick(GLASS, l, x, y, 0.42);
      });
      // crisp dark inner edge groove shadow along left & top of glass
      for (let y = 21; y <= 50; y++) px(24, y, "#426288");
    }, rgb("#3d2414"));

    // 4. Sturdy arched front feet pedestals
    part(() => {
      rect(18, 55, 6, 4, WOOD[2]); rect(18, 55, 6, 1, WOOD[4]);
      rect(44, 55, 6, 4, WOOD[2]); rect(44, 55, 6, 1, WOOD[4]);
      // floor shadow strip underneath stand
      rect(14, 59, 40, 1, "#3a2822");
    }, K);

    // 5. Crisp twinkling mirror sparkles dancing across loop
    const sp1 = Math.sin(t * 2 + 0.4);
    const sp2 = Math.sin(t * 2 + 3.2);
    if (sp1 > 0.55) {
      const sx = 28, sy = 19;
      px(sx, sy, "#ffffff");
      px(sx - 1, sy, "#d8f4ff"); px(sx + 1, sy, "#d8f4ff");
      px(sx, sy - 1, "#d8f4ff"); px(sx, sy + 1, "#d8f4ff");
    }
    if (sp2 > 0.65) {
      const sx = 39, sy = 40;
      px(sx, sy, "#ffffff");
      px(sx - 1, sy, "#d8f4ff"); px(sx + 1, sy, "#d8f4ff");
      px(sx, sy - 1, "#d8f4ff"); px(sx, sy + 1, "#d8f4ff");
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
return furn_dressing_mirror_16bit;
},
function(){
const furn_shoe_rack_16bit = (() => {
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
  function pick(ramp, l, x, y, d = 0.4) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const WOOD = ["#4a2a16", "#7a4a24", "#b27640", "#dc9e62", "#f4ca92"];
  const RED = ["#7c1a24", "#be2d32", "#e85046", "#ff8470"];
  const BLUE = ["#1e467a", "#306eb4", "#5aa0e6", "#98d2fa"];

  function drawSneaker(x, y, bounce) {
    const sy = Math.round(y + bounce);
    part(() => {
      // white rubber sole
      rect(x, sy + 5, 13, 2, "#eef2f8");
      rect(x, sy + 6, 13, 1, "#aeb8cc");
      // red canvas body
      poly([[x + 1, sy + 5], [x + 1, sy - 1], [x + 5, sy - 2], [x + 9, sy + 2], [x + 12, sy + 3], [x + 12, sy + 5]], (px0, py0) => {
        return pick(RED, 0.72 - (py0 - sy) * 0.1 - (px0 - x) * 0.02, px0, py0, 0.3);
      });
      // crisp white toe cap
      oval(x + 11.2, sy + 4.0, 2.0, 1.4, "#ffffff");
      // white ankle collar & laces
      px(x + 2, sy - 1, "#fff8f8"); px(x + 3, sy - 1, "#fff8f8");
      px(x + 6, sy + 0, "#ffffff");
      px(x + 7, sy + 1, "#ffffff");
      px(x + 8, sy + 2, "#ffffff");
      // subtle side stripe
      px(x + 3, sy + 3, "#ffe4de"); px(x + 4, sy + 3, "#ffe4de"); px(x + 5, sy + 2, "#ffe4de");
    }, K);
  }

  function drawSlipper(x, y) {
    part(() => {
      // soft cushion sole
      rect(x, y + 4, 12, 2, "#dce6f2");
      rect(x, y + 5, 12, 1, "#9aa6ba");
      // cozy blue fabric upper
      poly([[x, y + 4], [x + 1, y + 1], [x + 5, y + 1], [x + 9, y + 0], [x + 12, y + 2], [x + 12, y + 4]], (px0, py0) => {
        return pick(BLUE, 0.78 - (py0 - y) * 0.14, px0, py0, 0.3);
      });
      // fluffy cream opening cuff inside slipper
      oval(x + 4.2, y + 1.4, 2.8, 1.2, "#fff8ec");
      oval(x + 3.6, y + 1.6, 1.6, 0.7, "#b2aa9c");
      // top soft stitch sheen
      px(x + 9, y + 1, BLUE[3]); px(x + 10, y + 1, "#dff2ff");
    }, K);
  }

  function scene(f) {
    const t = f / 48 * TAU;
    const bounce = Math.min(0, Math.sin(t * 2) * 1.4);
    const glow = 0.5 + 0.5 * Math.sin(t);

    // 1. Rear wooden rack corner posts
    part(() => {
      rect(12, 26, 3, 28, WOOD[0]);
      rect(53, 26, 3, 28, WOOD[0]);
      rect(14, 30, 40, 2, WOOD[0]);
      rect(14, 44, 40, 2, WOOD[0]);
    }, K);

    // 2. Lower slatted wooden shelf
    part(() => {
      poly([[11, 46], [57, 46], [60, 50], [8, 50]], (x, y) => {
        const slat = (y - 46) % 2 === 0 ? 0.1 : -0.1;
        return pick(WOOD, 0.62 + slat + glow * 0.12, x, y, 0.3);
      });
      rect(8, 50, 52, 3, WOOD[1]);
      rect(8, 50, 52, 1, WOOD[3]);
      rect(8, 52, 52, 1, WOOD[0]);
      // tidy matching lower-shelf pair tucked below (subtle deeper shade)
      rect(16, 44, 11, 4, "#9e242c"); rect(16, 47, 11, 1, "#d8dce6");
      rect(39, 45, 11, 3, "#265c9c"); rect(39, 47, 11, 1, "#c8d6e8");
    }, K);

    // 3. Upper slatted wooden top shelf
    part(() => {
      poly([[11, 29], [57, 29], [60, 34], [8, 34]], (x, y) => {
        const grain = Math.sin(y * 1.4 + x * 0.08) * 0.08;
        return pick(WOOD, 0.72 + grain + glow * 0.14, x, y, 0.35);
      });
      rect(8, 34, 52, 4, WOOD[2]);
      rect(8, 34, 52, 1, WOOD[4]);
      rect(8, 37, 52, 1, WOOD[0]);
      // horizontal decorative slat groove lines on top face
      rect(12, 31, 44, 1, WOOD[1]);
    }, K);

    // 4. Front stout wooden corner posts/legs
    part(() => {
      rect(8, 28, 4, 30, (x) => pick(WOOD, 0.8 - (x - 8) * 0.2, x, 35, 0.2));
      rect(8, 28, 4, 1, WOOD[4]);
      rect(56, 28, 4, 30, (x) => pick(WOOD, 0.74 - (x - 56) * 0.22, x, 35, 0.2));
      rect(56, 28, 4, 1, WOOD[4]);
    }, K);

    // 5. Neatly arranged hero footwear on TOP shelf: Red Sneakers (left) + Blue Slippers (right)
    drawSneaker(16, 25, bounce);
    drawSlipper(39, 26);

    // 6. Warm wood gleam sparkle
    const sp = Math.sin(t * 2 + 0.8);
    if (sp > 0.6) {
      const gx = 32, gy = 32;
      px(gx, gy, "#fffde4");
      px(gx - 1, gy, "#ffe084"); px(gx + 1, gy, "#ffe084");
      px(gx, gy - 1, "#ffe084"); px(gx, gy + 1, "#ffe084");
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
return furn_shoe_rack_16bit;
},
function(){
const furn_chest_drawers_16bit = (() => {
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
  function pick(ramp, l, x, y, d = 0.38) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const WOOD = ["#4a2a16", "#7a4a24", "#b27640", "#dc9e62", "#f4ca92"];
  const VASE = ["#4c7a7c", "#74b0ae", "#a8e0d8", "#e2fff8"];
  const PETAL = ["#e26088", "#ff98b6", "#ffd8e4"];

  function scene(f) {
    const t = f / 48 * TAU;
    const sw = Math.sin(t) * 1.4;

    // 1. Short tapered wooden dresser feet
    part(() => {
      for (const lx of [16, 47]) {
        rect(lx, 56, 5, 4, WOOD[1]);
        rect(lx, 56, 2, 4, WOOD[3]);
        rect(lx + 4, 56, 1, 4, WOOD[0]);
      }
    }, K);

    // 2. Main natural-oak four-drawer chest body (3/4 top rim)
    part(() => {
      // flat beveled top slab
      poly([[15, 22], [53, 22], [56, 26], [12, 26]], (x, y) => {
        const grain = Math.sin(y * 1.5 + x * 0.08) * 0.07;
        return pick(WOOD, 0.8 - (y - 22) * 0.06 + grain, x, y, 0.32);
      });
      // main wood frame front
      rect(13, 26, 42, 30, (x, y) => {
        const grain = Math.sin(y * 0.6) * 0.06;
        return pick(WOOD, 0.58 - (x - 13) * 0.008 - (y - 26) * 0.006 + grain, x, y, 0.35);
      });
      // crisp overhanging lip shadow under top slab
      rect(12, 26, 44, 2, WOOD[3]);
      rect(12, 26, 44, 1, WOOD[4]);
      rect(13, 28, 42, 1, WOOD[0]);

      // 4 crisp stacked wooden drawer fronts with dark seams & round wooden knobs
      for (let d = 0; d < 4; d++) {
        const dy = 29 + d * 7;
        rect(16, dy, 36, 6, (x, y) => {
          const grain = Math.sin(x * 0.14 + d * 2.1) * 0.06;
          return pick(WOOD, 0.72 - (y - dy) * 0.08 - (x - 34) * 0.008 + grain, x, y, 0.3);
        });
        // drawer top highlight & recessed bottom groove
        rect(16, dy, 36, 1, WOOD[4]);
        rect(16, dy + 5, 36, 1, WOOD[0]);
        rect(16, dy, 1, 5, WOOD[3]);
        rect(51, dy, 1, 5, WOOD[0]);
        // cute round turned wooden knobs (2 per drawer)
        for (const kx of [25, 42]) {
          oval(kx + 0.5, dy + 3.2, 1.8, 1.6, WOOD[0]);
          oval(kx, dy + 2.6, 1.6, 1.4, WOOD[2]);
          px(kx - 1, dy + 2, WOOD[4]);
          px(kx, dy + 2, "#fff2c8");
        }
      }
      // vertical edge frame highlights
      rect(13, 28, 1, 28, WOOD[3]);
      rect(54, 28, 1, 28, WOOD[0]);
    }, K);

    // 3. Small pastel ceramic vase on top center-right holding a swaying single flower
    const vx = 34, vy = 23;
    // swaying stem & tiny leaves
    part(() => {
      line(vx, vy - 7, vx + sw * 0.9, vy - 14.5, "#2d7838");
      oval(vx - 2.6 + sw * 0.3, vy - 10.5, 2.2, 1.0, "#4ca64a");
      oval(vx + 2.4 + sw * 0.4, vy - 11.5, 2.0, 1.0, "#388c3e");
      // cheerful single pink-white blossom
      const fx = vx + sw, fy = vy - 15;
      oval(fx - 2.2, fy, 1.5, 1.5, PETAL[1]);
      oval(fx + 2.2, fy, 1.5, 1.5, PETAL[1]);
      oval(fx, fy - 2.0, 1.5, 1.5, PETAL[2]);
      oval(fx, fy + 2.0, 1.5, 1.5, PETAL[0]);
      oval(fx, fy, 1.5, 1.4, "#ffca34");
      px(fx - 0.5, fy - 0.5, "#fff89e");
    }, K);

    part(() => {
      // shadow dot on chest top
      oval(vx, vy + 0.8, 3.8, 1.0, WOOD[1]);
      // rounded ceramic bulb body
      oval(vx, vy - 2.8, 4.0, 3.4, (x, y) => {
        const dx = (x - vx) / 4.0, dy = (y - (vy - 2.8)) / 3.4;
        const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        return pick(VASE, 0.25 + 0.78 * Math.max(0, -0.45 * dx - 0.5 * dy + 0.6 * z), x, y, 0.3);
      });
      // slender flared neck & rim lip
      rect(vx - 2, vy - 8, 4, 3, VASE[1]);
      rect(vx - 2, vy - 8, 2, 3, VASE[2]);
      rect(vx - 3, vy - 8, 6, 1, VASE[3]);
      px(vx - 2, vy - 4, "#ffffff");
    }, K);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_chest_drawers_16bit;
},
function(){
const furn_desk_lamp_green_16bit = (() => {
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
  const K = rgb("#1a1420");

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

  const GREEN = ["#0c3222", "#175a38", "#2a8c54", "#54c274", "#a2eca4"];
  const BRASS = ["#563810", "#986e1c", "#d6a636", "#f8dc74", "#fff6be"];
  const GLOW = ["#e89e28", "#ffcb54", "#ffea92", "#fff9d4"];

  function scene(f) {
    const t = f / 48 * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2);

    // 1. Warm pulsing downward glow pool & dithered cone (drawn underneath solid parts!)
    const poolRx = 16 + pulse * 3.5;
    oval(36, 54.5, poolRx, 4.6 + pulse * 0.8, (x, y) => {
      const r = Math.hypot((x - 36) / poolRx, (y - 54.5) / 5.4);
      if (r > 0.72 && (x + y) % 2 === 1) return null;
      return pick(GLOW, Math.max(0, 0.92 - r * 0.88), x, y, 0.6);
    });
    // crisp airy dithered light rays falling beneath shade
    for (let y = 30; y <= 53; y++) {
      const v = (y - 30) / 23;
      const hw = 10.5 + v * (6.5 + pulse * 2.5);
      for (let x = Math.round(36 - hw); x <= Math.round(36 + hw); x++) {
        const edge = Math.abs(x - 36) / hw;
        const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        const strength = (1 - edge * 0.92) * (1 - v * 0.68) * (0.42 + pulse * 0.28);
        if (strength > b * 0.85) {
          px(x, y, pick(GLOW, Math.min(0.95, 0.25 + strength * 0.9), x, y, 0.35));
        }
      }
    }

    // 2. Classic heavy sculpted stepped brass base
    part(() => {
      oval(28, 54.5, 13.5, 4.6, (x, y) => {
        const dx = (x - 28) / 13.5, dy = (y - 54.5) / 4.6;
        return pick(BRASS, 0.5 - dx * 0.35 - dy * 0.3, x, y, 0.35);
      });
      oval(28, 52.8, 12.2, 4.0, (x, y) => {
        const dx = (x - 28) / 12.2, dy = (y - 52.8) / 4.0;
        return pick(BRASS, 0.72 - dx * 0.35 - dy * 0.25, x, y, 0.3);
      });
      oval(28, 50.8, 6.2, 2.5, (x, y) => pick(BRASS, 0.78 - (x - 28) * 0.08, x, y, 0.25));
      // toggle switch stud on base
      oval(35, 52.5, 1.5, 1.2, BRASS[3]);
      px(35, 52, "#ffffff");
    }, K);

    // 3. Arched gleaming brass arm curving up from base to shade pivot
    part(() => {
      // curved gooseneck stem
      const pts = [
        [28, 49], [23, 41], [19, 32], [19, 22], [23, 14], [30, 11], [35, 14]
      ];
      for (let i = 1; i < pts.length; i++) {
        line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], BRASS[1], 3);
      }
      for (let i = 1; i < pts.length; i++) {
        line(pts[i - 1][0] - 0.5, pts[i - 1][1] - 0.5, pts[i][0] - 0.5, pts[i][1] - 0.5, BRASS[3], 1.5);
      }
      // decorative brass hinge joint ball at elbow
      oval(19, 29, 2.6, 2.6, (x, y) => pick(BRASS, 0.75 - (x - 19) * 0.16 - (y - 29) * 0.16, x, y, 0.2));
      // finial cap on shade apex
      oval(36, 13, 3.0, 2.0, (x, y) => pick(BRASS, 0.8 - (x - 36) * 0.15, x, y, 0.25));
      px(35, 12, "#ffffff");
    }, K);

    // 4. Tiny brass beaded pull chain hanging down from inside shade
    for (let k = 0; k < 7; k++) {
      px(30, 31 + k, k % 2 === 0 ? BRASS[3] : BRASS[1]);
    }
    oval(30, 38.5, 1.3, 1.6, BRASS[3]);
    px(30, 38, "#fff8d8");

    // 5. Bright cream inner reflector + glowing warm bulb beneath shade
    part(() => {
      oval(36, 28.5, 12.2, 3.5, "#fff8da");
      oval(36, 29.2, 11.4, 2.8, pulse > 0.5 ? "#fffde8" : "#ffe896");
      // bright glowing lightbulb sphere tucked inside
      oval(36, 29.8, 3.6, 2.8, "#fff8bc");
      oval(36, 30.0, 2.4, 2.0, "#ffffff");
    }, rgb("#4c3210"));

    // 6. Iconic deep glossy emerald-green domed metal shade
    part(() => {
      poly([
        [29, 15], [43, 15], [50, 26], [49, 29], [23, 29], [22, 26]
      ], (x, y) => {
        const u = (x - 36) / 14;
        const v = (y - 15) / 14;
        const spec = Math.max(0, 1 - Math.abs(u + 0.42) * 3.2) * 0.35;
        const l = 0.52 - u * 0.28 - v * 0.18 + spec;
        return pick(GREEN, l, x, y, 0.45);
      });
      // flared crown dome cap
      oval(36, 16, 8.2, 2.6, (x, y) => pick(GREEN, 0.65 - (x - 36) * 0.05, x, y, 0.3));
      // glossy crisp curved highlight stripe down left side
      line(31, 17, 26, 26, GREEN[4], 1.5);
      px(30, 18, "#e6ffea"); px(29, 20, "#e6ffea");
      // subtle dark rolled rim bottom lip
      rect(23, 28, 26, 1, GREEN[0]);
      // brass trim lip edge right along bottom corner
      px(23, 28, BRASS[3]); px(48, 28, BRASS[2]);
    }, K);

    // 7. Pulsing sparkle next to shade glow
    if (pulse > 0.7) {
      const gx = 45, gy = 36;
      px(gx, gy, "#ffffff");
      px(gx - 1, gy, "#ffea92"); px(gx + 1, gy, "#ffea92");
      px(gx, gy - 1, "#ffea92"); px(gx, gy + 1, "#ffea92");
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
return furn_desk_lamp_green_16bit;
}
]);
