window.pixelBatch("8511-16bit",[
function(){
const bg_tea_drying_bamboo_terrace_16bit = (() => {
  // 竹ざるに色とりどりの茶葉と花を干す山村景　12fps・48コマ
  const PAD = 1, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {}, later = [];
  let g = main;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      if (typeof r === "function") return r(x, y);
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(fn, line = K, around = false) {
    const prev = g, t = new Uint32Array(N * N);
    g = t; fn(); g = prev;
    if (line) {
      const o = col(line);
      for (let i = N; i < N * N - N; i++) {
        if (!t[i] && (around || prev[i]) && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
      }
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function after(fn) { later.push(fn); }
  function flush() {
    const o = col(K), edge = [];
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) edge.push(i);
    }
    for (const i of edge) main[i] = o;
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
    const clip = [[9, 6], [58, 6], [62, 10], [62, 58], [58, 62], [9, 62], [5, 58], [5, 10]];
    // 秋空と山
    poly(clip, (x, y) => y < 13 ? "#66b4ec" : y < 19 ? "#8cccf4" : y < 25 ? "#b8e2f8" : "#e0f2f8");
    for (const [cx, cy] of [[18, 12], [49, 16]]) {
      const x = cx + Math.sin(f * TAU / 48) * 2;
      ell(x, cy, 5, 2, ["#dceefc", "#ffffff"]); ell(x + 4, cy + 1, 4, 1.6, "#ffffff");
    }
    poly([[5, 30], [16, 18], [27, 27], [40, 15], [52, 24], [62, 19], [62, 40], [5, 40]], ["#5c5480", "#706a94", "#8a82a8"]);
    for (let i = 0; i < 26; i++) {
      const x = 7 + (i * 17) % 53, y = 27 + (i * 5) % 8;
      ell(x, y, 3, 2.6, [["#8c2c24", "#c4462c", "#ec7438"], ["#9c5c18", "#d48c24", "#f8c448"], ["#2c5434", "#46783c", "#74a44c"]][i % 3]);
    }
    // 斜面の石垣と土
    poly([[5, 34], [26, 34], [30, 42], [62, 44], [62, 58], [58, 62], [9, 62], [5, 58]], ["#4a3020", "#66442a", "#826038"]);
    for (let y = 55; y < 62; y += 3) for (let x = 7 + (y % 2) * 3; x < 61; x += 6) { rect(x, y, 4, 2, "#a89c8c"); px(x, y, "#d8cec0"); }
    const sieve = (x, y, rx, leaf) => {
      part(() => ell(x, y, rx, rx * 0.56, ["#9c6c24", "#c89840", "#ecc86c"]), "#4a2c10");
      ell(x, y, rx - 1.4, rx * 0.56 - 1, leaf);
      px(x - 1, y - 1, leaf[2]); px(x + 1, y, leaf[0]); px(x - 2, y + 1, leaf[2]); px(x + 2, y - 1, leaf[0]);
    };
    const RED = ["#8c1820", "#d02c28", "#ff6c48"], YEL = ["#b47810", "#ecb420", "#ffe466"], GRN = ["#2c5c20", "#4c8c2c", "#8cc04c"];
    const house = (x0, x1, ry, base) => {
      part(() => { rect(x0 + 3, ry + 9, x1 - x0 - 5, base - ry - 9, "#8c5830"); });
      for (let x = x0 + 4; x < x1 - 3; x += 4) seg(x, ry + 10, x, base - 1, "#5c3418");
      for (let x = x0 + 6; x < x1 - 6; x += 9) { part(() => rect(x, ry + 12, 4, 4, "#ffe0a0"), "#3c2010"); seg(x + 2, ry + 12, x + 2, ry + 15, "#8c5830"); }
      part(() => poly([[x0 + 4, ry], [x1 - 4, ry], [x1, ry + 10], [x0, ry + 10]], ["#3c3444", "#544a5c", "#706478"]));
      seg(x0 + 4, ry, x1 - 4, ry, "#a498ac"); seg(x0 + 1, ry + 9, x1 - 1, ry + 9, "#2c2434");
    };
    // 上段の家
    house(7, 33, 27, 43);
    sieve(14, 30, 4.6, RED); sieve(23, 30, 4.6, YEL); sieve(19, 34, 4.6, GRN); sieve(28, 34, 4, RED);
    // 中段の家
    house(34, 61, 31, 48);
    sieve(42, 34, 4.6, GRN); sieve(52, 34, 4.6, RED); sieve(47, 38, 4.6, YEL); sieve(56, 38, 4, GRN);
    // 下段の大屋根
    house(9, 49, 42, 57);
    sieve(17, 45, 5, YEL); sieve(27, 45, 5, RED); sieve(37, 45, 5, GRN); sieve(22, 49, 5, GRN); sieve(32, 49, 5, YEL); sieve(42, 49, 5, RED);
    // 軒先の白布
    seg(48, 49, 61, 47, "#4a2c10"); seg(60, 47, 60, 58, "#5c3418");
    for (let i = 0; i < 9; i++) {
      const x = 49 + i, top = 49 - Math.round(i * 0.17);
      const w = Math.sin(f * TAU / 16 - i * 0.7) * (0.3 + i * 0.16);
      const h = 9 + w;
      rect(x, top + 1, 1, h, Math.sin(f * TAU / 16 - i * 0.7 + 1.2) > 0.3 ? "#cbd4ec" : "#ffffff");
      px(x, top + 1 + h, "#5a5478");
    }
    seg(48, 50, 48, 58, "#5a5478");
    // 山風と落ち葉
    after(() => {
      for (const [x0, y, ph] of [[8, 21, 0], [30, 24, 24]]) {
        const x = x0 + ((f + ph) % 48) * 0.36;
        path([[x, y], [x + 5, y - 1], [x + 10, y], [x + 12, y - 2]], "#ffffff");
      }
      for (const [ph, y0, c] of [[0, 14, "#e85428"], [16, 24, "#f8b42c"], [32, 20, "#d83c24"]]) {
        const k = (f + ph) % 48;
        const x = 8 + k * 1.02, y = y0 + k * 0.28 + Math.sin(k * TAU / 12) * 2;
        part(() => { if (k % 8 < 4) rect(x, y, 3, 2, c); else rect(x, y, 2, 3, c); }, "#5c1c14", true);
      }
    });
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return bg_tea_drying_bamboo_terrace_16bit;
},
function(){
const sport_cricket_wickets_16bit = (() => {
  // 三本の木杭と横木が立つクリケットの三柱門　12fps・48コマ
  const PAD = 1, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {}, later = [];
  let g = main;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      if (typeof r === "function") return r(x, y);
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, line = K, around = false) {
    const prev = g, t = new Uint32Array(N * N);
    g = t; fn(); g = prev;
    if (line) {
      const o = col(line);
      for (let i = N; i < N * N - N; i++) {
        if (!t[i] && (around || prev[i]) && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
      }
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function after(fn) { later.push(fn); }
  function star(x, y, r, c = "#ffd84a", line = "#8a4a1c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, line, true);
  }
  function twinkle(f, at, x, y, c, line) {
    const t = (f - at + 48) % 48;
    if (t < 10) after(() => star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c, line));
  }
  function flush() {
    const o = col(K), edge = [];
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) edge.push(i);
    }
    for (const i of edge) main[i] = o;
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
    const WOOD = ["#a8875c", "#d4b884", "#f2e0b4", "#fff6da"];
    // 芝とピッチ
    part(() => poly([[6, 51], [61, 51], [63, 57], [60, 62], [8, 62], [4, 57]], ["#1f5c28", "#2c7832", "#3c923a", "#58ac44"]));
    poly([[16, 52], [50, 52], [53, 58], [13, 58]], ["#b49058", "#c8a86c", "#dcc084"]);
    seg(10, 55, 56, 55, "#fffdf0");
    for (let i = 0; i < 26; i++) { const x = 7 + (i * 19) % 54, y = 59 + (i % 3); px(x, y, "#80c850"); px(x, y - 1, "#58ac44"); }
    const hit = f >= 14 && f < 40;
    const shake = f >= 14 && f < 24 ? Math.sin((f - 14) * 1.9) * (24 - f) * 0.18 : 0;
    // 三本の柱
    for (let k = 0; k < 3; k++) {
      const x = 24 + k * 10, s = shake * (k === 0 ? 1.4 : k === 1 ? 0.9 : 0.6);
      part(() => {
        for (let y = 22; y <= 54; y++) {
          const dx = Math.round(s * (54 - y) / 32);
          px(x - 2 + dx, y, WOOD[1]); px(x - 1 + dx, y, WOOD[3]); px(x + dx, y, WOOD[2]); px(x + 1 + dx, y, WOOD[1]); px(x + 2 + dx, y, WOOD[0]);
        }
        const dx = Math.round(s);
        ell(x + dx, 22, 2.4, 1.2, ["#d4b884", "#fff6da"]);
        seg(x - 2, 46, x + 2, 46, "#c0282c"); seg(x - 2, 48, x + 2, 48, "#2454a8");
      });
      ell(x, 54, 4, 1.2, "#1f5c28");
    }
    // 横木
    const bail = (x, y, a) => {
      const dx = Math.cos(a) * 4.5, dy = Math.sin(a) * 4.5;
      part(() => { cap(x - dx, y - dy, x + dx, y + dy, 1.2, 1.2, WOOD); px(x, y, "#c8a064"); px(x - dx, y - dy, "#8c6438"); px(x + dx, y + dy, "#8c6438"); });
    };
    if (!hit) {
      const drop = f >= 40 ? Math.max(0, 43 - f) * 3 : 0;
      bail(29, 19.5 - drop, 0); bail(39, 19.5 - drop, 0);
    } else {
      const u = (f - 14) / 26;
      const y = 19 - Math.sin(u * Math.PI) * 13 + u * u * u * 28;
      bail(29 - u * 10, y, -u * 10); bail(39 + u * 17, y - Math.sin(u * Math.PI) * 2, u * 12);
    }
    // 赤い硬球
    let bx, by;
    if (f < 14) { bx = 7 + f * 1.1; by = 9 + f * 0.95; }
    else if (f < 30) { const u = (f - 14) / 16; bx = 22 - u * 12; by = 22 + u * u * 33 - Math.sin(u * Math.PI) * 6; }
    else { bx = 10; by = 55 - (f < 36 ? Math.sin((f - 30) / 6 * Math.PI) * 4 : 0); }
    if (f >= 40) { bx = 10 - (f - 40) * 0.4; by = 55 - (f - 40) * 5.7; }
    after(() => {
      if (f < 14) for (let k = 1; k <= 3; k++) seg(bx - k * 3.5 - 1, by - k * 3 - 1, bx - k * 3.5, by - k * 3, k === 1 ? "#ff8c6c" : "#f0c0b0");
      part(() => {
        ell(bx, by, 3.6, 3.6, ["#6c0c14", "#a8141c", "#dc2c28", "#ff7058"]);
        const a = f * 0.8;
        seg(bx - Math.cos(a) * 3, by - Math.sin(a) * 3, bx + Math.cos(a) * 3, by + Math.sin(a) * 3, "#ffd8b8");
        px(bx - 1, by - 2, W);
      }, K, true);
      if (f >= 14 && f < 19) {
        const r = 6 + (f - 14) * 1.6;
        for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8 + 0.3;
          part(() => seg(24 + Math.cos(a) * r * 0.6, 24 + Math.sin(a) * r * 0.6, 24 + Math.cos(a) * r, 24 + Math.sin(a) * r, "#ffd83c"), "#a85c14", true);
        }
      }
    });
    twinkle(f, 2, 52, 30);
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sport_cricket_wickets_16bit;
},
function(){
const cloth_japanese_eboshi_hat_16bit = (() => {
  // 漆黒の和紙に金紐が凛々しい平安の烏帽子　12fps・48コマ
  const PAD = 0, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {}, later = [];
  let g = main;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      if (typeof r === "function") return r(x, y);
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(fn, line = K, around = false) {
    const prev = g, t = new Uint32Array(N * N);
    g = t; fn(); g = prev;
    if (line) {
      const o = col(line);
      for (let i = N; i < N * N - N; i++) {
        if (!t[i] && (around || prev[i]) && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
      }
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function after(fn) { later.push(fn); }
  function star(x, y, r, c = "#ffd84a", line = "#8a4a1c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, line, true);
  }
  function twinkle(f, at, x, y, c, line) {
    const t = (f - at + 48) % 48;
    if (t < 10) after(() => star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c, line));
  }
  function flush() {
    const o = col(K), edge = [];
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) edge.push(i);
    }
    for (const i of edge) main[i] = o;
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
    const BLK = ["#0c0812", "#171120", "#261e34", "#3a3050", "#564a74"];
    const PUR = ["#3c146c", "#5c229c", "#8434cc", "#ac5cf0", "#d8a0ff"];
    // 烏帽子本体（頭が少し後ろへ折れる）
    const outline = [[17, 51], [18, 36], [20, 22], [24, 11], [30, 5], [39, 4], [46, 7], [49, 13], [47, 20], [46, 30], [48, 42], [50, 51]];
    part(() => poly(outline, BLK));
    // シボ模様
    for (let y = 9; y < 46; y += 3) {
      for (let x = 18 + (y % 2) * 2; x < 49; x += 4) {
        if (inside(outline, x, y) && inside(outline, x + 2, y + 1)) { px(x, y, "#4c4068"); px(x + 1, y + 1, "#08040c"); }
      }
    }
    path([[36, 8], [32, 18], [31, 30], [33, 42]], "#08040c");
    path([[37, 9], [33, 19], [32, 30], [34, 42]], "#5c5080");
    // 走る光沢
    const s = f * 1.8 - 18;
    for (let y = 7; y < 46; y++) {
      const x = s + (46 - y) * 0.35 + 8;
      if (inside(outline, x, y) && inside(outline, x + 2, y) && inside(outline, x - 2, y)) { px(x, y, "#8c80b8"); px(x + 1, y, "#c8c0ec"); }
    }
    path([[22, 30], [23, 20], [27, 11], [31, 8]], "#7a6ea4");
    // まねき（前の小折れ）と縁
    part(() => poly([[25, 40], [34, 45], [43, 40], [40, 48], [34, 50], [28, 48]], BLK));
    part(() => poly([[15, 49], [34, 52], [52, 49], [53, 55], [44, 58], [34, 59], [23, 58], [14, 55]], BLK));
    path([[16, 50], [25, 52], [34, 53], [43, 52], [51, 50]], "#706494");
    path([[18, 55], [34, 57], [49, 55]], "#3a3050");
    // 掛け紐と房
    for (const d of [-1, 1]) {
      const sw = Math.sin(f * TAU / 24 + (d > 0 ? 0.9 : 0)) * 2.4;
      const ax = 34 + d * 17, ex = ax + d * 4 + sw;
      part(() => {
        path([[34 + d * 8, 44], [ax - d * 2, 47], [ax + d * 3, 45]], PUR[2], 2);
        for (let k = 0; k <= 10; k++) {
          const u = k / 10;
          const x = ax + d * 3 + (ex - ax - d * 3) * u * u + d * Math.sin(u * Math.PI) * 2;
          rect(x, 45 + u * 9, 2, 2, k % 3 === 0 ? PUR[3] : PUR[2]);
        }
      }, "#20083c");
      part(() => ell(ex + 0.5, 55, 2.6, 2.4, PUR));
      part(() => {
        for (let i = -3; i <= 3; i++) seg(ex + i * 0.4, 57, ex + i * 1.05 + sw * 0.5, 62 - Math.abs(i) * 0.3, Math.abs(i) % 2 ? PUR[1] : PUR[3]);
      }, "#20083c");
      seg(ex - 2, 57, ex + 2, 57, "#f4cc4c");
    }
    // 結び目
    for (const d of [-1, 1]) part(() => ell(34 + d * 11, 45, 3, 2.6, PUR));
    twinkle(f, 12, 55, 12, "#e4c8ff", "#5c229c");
    twinkle(f, 34, 12, 24, "#e4c8ff", "#5c229c");
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return cloth_japanese_eboshi_hat_16bit;
},
function(){
const drink_japanese_kudzu_yu_16bit = (() => {
  // とろりと透き通る温かな葛湯の和茶碗　12fps・48コマ
  const PAD = 0, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {}, later = [];
  let g = main;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      if (typeof r === "function") return r(x, y);
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cyl(cx, y0, y1, rx, ry, r, bulge = 0) {
    area(cx - rx - bulge, y0, cx + rx + bulge, y1 + ry, (x, y) => {
      const w = rx + bulge * Math.sin(Math.PI * Math.max(0, Math.min(1, (y - y0) / (y1 - y0))));
      const u = (x - cx) / (w + 0.3);
      if (Math.abs(u) > 1 || y > y1 + ry * Math.sqrt(1 - u * u)) return null;
      return tone(r, Math.floor(Math.max(0, Math.cos((u + 0.38) * 1.2)) * r.length - 0.01));
    });
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, line = K, around = false) {
    const prev = g, t = new Uint32Array(N * N);
    g = t; fn(); g = prev;
    if (line) {
      const o = col(line);
      for (let i = N; i < N * N - N; i++) {
        if (!t[i] && (around || prev[i]) && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
      }
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function after(fn) { later.push(fn); }
  function steam(x, y, h, f, seed) {
    after(() => part(() => {
      for (let k = 0; k < h; k++) {
        if ((((k - f / 2 + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - f * TAU / 24 + seed * 2) * 1.8;
        px(sx, y - k, "#f6f8ff");
        if (k < h - 4) px(sx + 1, y - k, "#d9def4");
      }
    }, "#8f87ac", true));
  }
  function flush() {
    const o = col(K), edge = [];
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) edge.push(i);
    }
    for (const i of edge) main[i] = o;
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
    const POT = ["#4c2c20", "#74482c", "#9c6c44", "#c09464", "#dcb888"];
    // 木の茶托
    part(() => ell(34, 56, 28, 7, ["#3c1c10", "#5c2c18", "#7c4020", "#a05c30"]));
    arc(34, 55, 23, 4.6, 0, TAU, "#b87440");
    // 高台と碗
    part(() => cyl(34, 50, 55, 10, 3, POT));
    part(() => {
      const p = [[9, 32], [59, 32], [57, 41], [51, 49], [43, 53], [25, 53], [17, 49], [11, 41]];
      poly(p, (x, y) => tone(POT, Math.floor(Math.max(0, Math.cos(((x - 34) / 26 + 0.35) * 1.25)) * 5 - (y > 47 ? 1 : 0))));
    });
    // 流れ釉と斑点
    poly([[10, 33], [58, 33], [56, 38], [52, 37], [49, 43], [45, 38], [37, 39], [33, 45], [29, 39], [21, 40], [18, 44], [15, 38], [11, 37]],
      (x, y) => tone(["#2c4444", "#426464", "#5c8880", "#86b4a4"], Math.floor(Math.max(0, Math.cos(((x - 34) / 26 + 0.35) * 1.25)) * 4)));
    for (let i = 0; i < 36; i++) { const x = 14 + (i * 17) % 40, y = 40 + (i * 5) % 12; px(x, y, i % 3 ? "#4c2c20" : "#f0d4a8"); }
    seg(15, 36, 17, 45, "#e8fff0"); px(18, 47, "#e8fff0");
    // 口縁と葛湯
    part(() => ell(34, 31, 25.5, 9, ["#6c4430", "#a47450", "#d4ac7c", "#f0d4a4"]));
    ell(34, 31.5, 22.5, 7.2, "#4c2c20");
    ell(34, 32.5, 21.5, 6.2, ["#c49860", "#dcb878", "#ecd094", "#f6e4b4", "#fff4d4"]);
    // とろみの艶
    const s = Math.sin(f * TAU / 48);
    arc(34, 32.5, 17 + s, 4.2, 0.3 + s * 0.3, 1.5 + s * 0.3, "#fffbe8");
    arc(34, 32.5, 13, 3.2 + s * 0.4, 2.1 - s * 0.3, 2.9 - s * 0.3, "#fff8dc");
    arc(34, 32.5, 18, 4.8, 3.5, 4.3, "#c49860");
    seg(20 + s * 2, 30, 24 + s * 2, 29, W); px(48 - s * 2, 35, W); px(47 - s * 2, 36, W);
    // すりおろし生姜
    part(() => { ell(34, 30, 6.5, 3.6, ["#b88020", "#dcac34", "#f4d058", "#ffec94"]); ell(33, 28, 3.6, 2.6, ["#dcac34", "#f4d058", "#ffec94"]); }, "#8c5c1c");
    for (const [x, y] of [[30, 30], [36, 29], [38, 31], [33, 27], [32, 31]]) px(x, y, "#fff8c0");
    px(35, 31, "#b88020"); px(31, 29, "#b88020");
    // 金箔
    for (const [x, y, ph] of [[24, 33, 0], [43, 30, 16], [40, 35, 32]]) {
      const on = (f + ph) % 48 < 8;
      poly([[x - 2, y], [x, y - 2], [x + 2, y], [x, y + 1]], on ? "#fff6a0" : "#f0b820");
      px(x + 1, y + 1, "#a87410"); if (on) px(x, y - 1, W);
    }
    steam(19, 24, 17, f, 0);
    steam(34, 22, 18, f, 1);
    steam(49, 24, 16, f, 2);
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return drink_japanese_kudzu_yu_16bit;
},
function(){
const toy_wooden_abacus_rainbow_16bit = (() => {
  // 五段に虹色玉が並ぶ子ども用木製玉そろばん　12fps・48コマ
  const PAD = 1, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {}, later = [];
  let g = main;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      if (typeof r === "function") return r(x, y);
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(fn, line = K, around = false) {
    const prev = g, t = new Uint32Array(N * N);
    g = t; fn(); g = prev;
    if (line) {
      const o = col(line);
      for (let i = N; i < N * N - N; i++) {
        if (!t[i] && (around || prev[i]) && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
      }
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function after(fn) { later.push(fn); }
  function flush() {
    const o = col(K), edge = [];
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) edge.push(i);
    }
    for (const i of edge) main[i] = o;
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
    const WOOD = ["#8c5c2c", "#b88448", "#dcb070", "#f4d49c", "#fff0cc"];
    // アーチ枠
    part(() => {
      const p = [];
      for (let i = 0; i <= 14; i++) { const a = Math.PI + i * Math.PI / 14; p.push([34 + Math.cos(a) * 29, 19 + Math.sin(a) * 14]); }
      p.push([63, 58], [5, 58]);
      poly(p, WOOD);
    });
    const hole = [[11, 20], [15, 14], [24, 11], [34, 10], [44, 11], [53, 14], [57, 20], [57, 54], [11, 54]];
    poly(hole, "#4c2c18");
    poly([[12, 20], [16, 15], [24, 12], [34, 11], [44, 12], [52, 15], [56, 20], [56, 53], [12, 53]], ["#e8d0b0", "#f4e4c8", "#fff4e0"]);
    seg(8, 22, 8, 54, "#fff0cc"); path([[9, 14], [17, 8], [28, 6]], "#fff6dc");
    seg(60, 22, 60, 54, "#8c5c2c");
    // 足
    part(() => poly([[4, 57], [64, 57], [64, 62], [4, 62]], ["#8c5c2c", "#b88448", "#dcb070"]));
    seg(6, 58, 60, 58, "#fff0cc");
    for (const x of [8, 60]) { px(x, 19, "#8c5c2c"); px(x, 20, "#fff0cc"); px(x, 54, "#8c5c2c"); }
    const rows = [
      [18, ["#8c1424", "#d42c34", "#ff5c50", "#ffb0a0"], 4, 0],
      [25.5, ["#a8440c", "#e8701c", "#ff9c30", "#ffd490"], 5, 9],
      [33, ["#a87c08", "#e4b414", "#ffdc38", "#fff6a4"], 3, 18],
      [40.5, ["#1c6428", "#2c9438", "#50c050", "#b0f098"], 5, 27],
      [48, ["#14408c", "#2064c8", "#3c94f0", "#a0d8ff"], 4, 36]
    ];
    for (const [y, c, n, ph] of rows) {
      seg(11, y, 57, y, "#8c94b0"); seg(11, y - 1, 57, y - 1, "#d4dcf0");
      const t = (f + 48 - ph) % 48;
      const gap = 44 - n * 6;
      for (let i = 0; i < n; i++) {
        const delay = (n - 1 - i) * 2;
        let u = Math.max(0, Math.min(1, (t - delay) / 5)) - Math.max(0, Math.min(1, (t - 24 - i * 2) / 5));
        u = u * u * (3 - 2 * u);
        const moves = i >= Math.floor(n / 2);
        const x = 15 + i * 6 + (moves ? gap * u : 0);
        part(() => { ell(x, y - 0.5, 2.6, 3.2, c); px(x - 1, y - 2, W); });
        if (moves && ((t - delay >= 5 && t - delay < 7) && u === 1)) after(() => { seg(x + 1, y - 5, x + 2, y - 6, "#ffb020"); seg(x - 2, y - 5, x - 3, y - 6, "#ffb020"); });
      }
    }
    // てっぺんの星飾り
    part(() => {
      const p = [];
      for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2, r = i % 2 ? 2 : 4.5; p.push([34 + Math.cos(a) * r, 8 + Math.sin(a) * r]); }
      poly(p, ["#e4b414", "#ffdc38", "#fff6a4"]);
    });
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return toy_wooden_abacus_rainbow_16bit;
},
function(){
const deco_origami_kusudama_ball_16bit = (() => {
  // 十二枚の和紙花を組んだ色鮮やかな薬玉飾り　12fps・48コマ
  const PAD = 1, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {}, later = [];
  let g = main;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, line = K, around = false) {
    const prev = g, t = new Uint32Array(N * N);
    g = t; fn(); g = prev;
    if (line) {
      const o = col(line);
      for (let i = N; i < N * N - N; i++) {
        if (!t[i] && (around || prev[i]) && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
      }
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function after(fn) { later.push(fn); }
  function star(x, y, r, c = "#ffd84a", line = "#8a4a1c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, line, true);
  }
  function twinkle(f, at, x, y, c, line) {
    const t = (f - at + 48) % 48;
    if (t < 10) after(() => star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c, line));
  }
  function flush() {
    const o = col(K), edge = [];
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) edge.push(i);
    }
    for (const i of edge) main[i] = o;
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
    const HUES = [
      ["#a82c64", "#e45c94", "#ff94b8", "#ffd0e0"],
      ["#3c7c2c", "#70b440", "#a4dc60", "#dcf8a0"],
      ["#a86c0c", "#e4a418", "#ffd038", "#fff094"]
    ];
    const sway = Math.sin(f * TAU / 48) * 1.6;
    const cx = 34 + sway * 0.6, cy = 28;
    // 吊り紐と結び
    path([[34, 4], [34 + sway * 0.2, 9], [cx, 14]], "#c42430", 2);
    part(() => { arc(34, 5, 3, 2.4, 0, TAU, "#ff5c50"); }, K);
    // 正二十面体の頂点に花を置いて回す
    const P = 1.618, L = Math.hypot(1, P), verts = [];
    for (const a of [-1, 1]) for (const b of [-P, P]) verts.push([0, a / L, b / L], [a / L, b / L, 0], [b / L, 0, a / L]);
    const ry = f * TAU / 48, tilt = 0.42;
    const list = verts.map((v, i) => {
      const x = v[0] * Math.cos(ry) + v[2] * Math.sin(ry), z0 = -v[0] * Math.sin(ry) + v[2] * Math.cos(ry);
      return [x, v[1] * Math.cos(tilt) - z0 * Math.sin(tilt), v[1] * Math.sin(tilt) + z0 * Math.cos(tilt), i % 3];
    }).sort((a, b) => a[2] - b[2]);
    part(() => ell(cx, cy, 17, 17, ["#4c1c34", "#6c2c48", "#8c4060"]));
    for (const [x, y, z, h] of list) {
      if (z < -0.35) continue;
      const fx = cx + x * 16, fy = cy + y * 16;
      const sq = 0.5 + 0.5 * Math.max(0, z), ang = Math.atan2(y, x), c = HUES[h];
      const rad = [c[0], c[1], c[1], c[2]];
      part(() => {
        for (let k = 0; k < 5; k++) {
          const a = k * TAU / 5 + ang + ry * 0.2;
          let dx = Math.cos(a) * 5.2, dy = Math.sin(a) * 5.2;
          const d = dx * Math.cos(ang) + dy * Math.sin(ang);
          dx -= Math.cos(ang) * d * (1 - sq); dy -= Math.sin(ang) * d * (1 - sq);
          ell(fx + dx, fy + dy, 2.9, 2.9, z > 0.25 ? [c[1], c[2], c[2], c[3]] : rad);
          seg(fx, fy, fx + dx * 0.9, fy + dy * 0.9, z > 0.25 ? c[1] : c[0]);
        }
      }, "#3c1430");
      ell(fx, fy, 2, 2, ["#c4880c", "#ffd038", "#fff8b8"]);
      px(fx, fy, "#a8541c");
    }
    // 赤い絹房
    part(() => ell(cx, 46.5, 3.6, 2.6, ["#a86c0c", "#ffd038", "#fff094"]));
    const tx = 34 - sway * 1.1;
    path([[cx, 48], [(cx + tx) / 2, 50]], "#c42430", 2);
    part(() => ell(tx, 51.5, 3.4, 3, ["#8c101c", "#d02430", "#ff6c58"]));
    part(() => {
      for (let i = -5; i <= 5; i++) {
        const e = tx + i * 1.25 - sway * 1.2;
        path([[tx + i * 0.45, 54], [tx + i * 1.05 - sway * 0.4, 58], [e, 63 - Math.abs(i) * 0.25]], ["#a81420", "#d82c34", "#ff5c50"][(i + 9) % 3]);
      }
    }, "#40080c");
    seg(tx - 3, 54, tx + 3, 54, "#ffd038");
    twinkle(f, 6, 55, 14);
    twinkle(f, 30, 12, 40);
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return deco_origami_kusudama_ball_16bit;
},
function(){
const mat_raw_emerald_matrix_16bit = (() => {
  // 白い石英母岩から翠の六角柱が覗く原石塊　12fps・48コマ
  const PAD = 0, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {}, later = [];
  let g = main;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      if (typeof r === "function") return r(x, y);
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(fn, line = K, around = false) {
    const prev = g, t = new Uint32Array(N * N);
    g = t; fn(); g = prev;
    if (line) {
      const o = col(line);
      for (let i = N; i < N * N - N; i++) {
        if (!t[i] && (around || prev[i]) && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
      }
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function after(fn) { later.push(fn); }
  function star(x, y, r, c = "#ffd84a", line = "#8a4a1c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, line, true);
  }
  function twinkle(f, at, x, y, c, line) {
    const t = (f - at + 48) % 48;
    if (t < 10) after(() => star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c, line));
  }
  function flush() {
    const o = col(K), edge = [];
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) edge.push(i);
    }
    for (const i of edge) main[i] = o;
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
    const ROCK = ["#5c586c", "#847e90", "#aaa4b0", "#d0ccd0", "#f2efec"];
    const crystal = (bx, by, tx, ty, w, lit) => {
      const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      const at = (u, v) => [bx + ux * u + nx * v, by + uy * u + ny * v];
      part(() => {
        poly([at(0, -w), at(L, -w), at(L + 3, -w * 0.3), at(0, -w * 0.3)], lit ? "#6cf4ac" : "#3cd088");
        poly([at(0, -w * 0.3), at(L + 3, -w * 0.3), at(L + 3, w * 0.45), at(0, w * 0.45)], lit ? "#34d488" : "#18a068");
        poly([at(0, w * 0.45), at(L + 3, w * 0.45), at(L, w), at(0, w)], lit ? "#149464" : "#086444");
      }, "#06281c");
      // 頭の六角面
      part(() => poly([at(L, -w), at(L + 3, -w * 0.3), at(L + 3, w * 0.45), at(L, w), at(L - 2, w * 0.45), at(L - 2, -w * 0.3)], lit ? ["#8cffc0", "#c8ffe0", "#f4fff8"] : ["#40c890", "#78ecb4", "#b8ffd8"]), "#0c5c40");
      seg(...at(4, -w * 0.62), ...at(L - 3, -w * 0.62), lit ? "#f0fff8" : "#b4ffd4");
      seg(...at(3, w * 0.05), ...at(L * 0.55, w * 0.05), lit ? "#a4ffd0" : "#4cc894");
      path([at(L * 0.6, -w * 0.2), at(L * 0.72, w * 0.3), at(L * 0.68, w * 0.7)], lit ? "#d8fff0" : "#8cf0c0");
    };
    const t = f % 48;
    crystal(22, 45, 11, 23, 5.2, t < 12);
    crystal(46, 45, 55, 22, 5, t >= 32 && t < 44);
    crystal(33, 46, 34, 10, 7.5, t >= 16 && t < 28);
    // 白い母岩
    part(() => poly([[6, 52], [9, 44], [16, 39], [23, 42], [28, 37], [36, 41], [43, 38], [50, 41], [58, 40], [62, 49], [59, 57], [50, 61], [36, 62], [20, 61], [10, 59]], ROCK));
    const facet = (p, c) => poly(p, c);
    facet([[9, 45], [16, 40], [23, 43], [19, 49], [11, 50]], "#e4e0e0");
    facet([[23, 43], [28, 38], [35, 42], [31, 50], [19, 49]], "#c4c0c8");
    facet([[35, 42], [43, 39], [49, 42], [44, 48], [31, 50]], "#f2efec");
    facet([[49, 42], [57, 41], [61, 49], [52, 50], [44, 48]], "#aaa4b0");
    facet([[11, 50], [19, 49], [24, 58], [20, 60], [11, 58]], "#948ea0");
    facet([[31, 50], [44, 48], [40, 57], [29, 56]], "#bcb6c0");
    facet([[44, 48], [52, 50], [57, 56], [50, 60], [40, 57]], "#746e84");
    facet([[19, 49], [31, 50], [29, 56], [24, 58]], "#d6d2d6");
    path([[11, 50], [19, 49], [31, 50], [44, 48], [52, 50], [61, 49]], "#6c667c");
    path([[19, 49], [24, 58]], "#6c667c"); path([[31, 50], [29, 56], [36, 61]], "#6c667c"); path([[44, 48], [40, 57], [42, 61]], "#5c566c");
    path([[10, 45], [16, 40], [22, 42]], W); path([[36, 42], [43, 39], [48, 41]], W);
    for (let i = 0; i < 22; i++) px(12 + (i * 23) % 46, 44 + (i * 7) % 15, i % 3 ? "#ffffff" : "#54506a");
    // 根元の小結晶
    for (const [x, y] of [[26, 46], [41, 45], [52, 45]]) {
      part(() => { poly([[x - 2, y], [x - 1, y - 4], [x + 1, y - 5], [x + 2, y]], ["#086444", "#18a068", "#6cf4ac"]); }, "#06281c");
      px(x - 1, y - 3, "#c8ffe0");
    }
    twinkle(f, 1, 13, 24, "#c8ffe0", "#0c6c48");
    twinkle(f, 17, 34, 12, "#c8ffe0", "#0c6c48");
    twinkle(f, 33, 53, 23, "#c8ffe0", "#0c6c48");
    twinkle(f, 40, 17, 53, "#ffffff", "#6c667c");
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return mat_raw_emerald_matrix_16bit;
},
function(){
const inst_japanese_kokiriko_sticks_16bit = (() => {
  // 細竹を二本打ち合わせる伝統打楽器こきりこ　12fps・48コマ
  const PAD = 0, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {}, later = [];
  let g = main;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(fn, line = K, around = false) {
    const prev = g, t = new Uint32Array(N * N);
    g = t; fn(); g = prev;
    if (line) {
      const o = col(line);
      for (let i = N; i < N * N - N; i++) {
        if (!t[i] && (around || prev[i]) && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
      }
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function after(fn) { later.push(fn); }
  function star(x, y, r, c = "#ffd84a", line = "#8a4a1c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, line, true);
  }
  function flush() {
    const o = col(K), edge = [];
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) edge.push(i);
    }
    for (const i of edge) main[i] = o;
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
    const BAM = ["#1c5c28", "#2c8434", "#4cac40", "#84d050", "#c8f480"];
    const t = f % 16;
    const open = t < 2 ? [0, 0.15][t] : t < 8 ? 0.15 + (t - 2) / 6 * 0.85 : t < 12 ? 1 : 1 - (t - 11) / 5;
    const tassel = (x, y, red, ph) => {
      const s = Math.sin(f * TAU / 16 + ph) * 2.5;
      const c = red ? ["#a81420", "#e43438", "#ff7c64"] : ["#b4b8d0", "#e8ecf8", "#ffffff"];
      part(() => {
        for (let i = -3; i <= 3; i++) path([[x + i * 0.3, y + 2], [x + i * 0.8 + s * 0.5, y + 7], [x + i * 1.2 + s, y + 12 - Math.abs(i) * 0.4]], c[(i + 6) % 3]);
      }, red ? "#480810" : "#4c4c74");
      part(() => ell(x, y + 1, 2.8, 2.8, c));
    };
    const stick = d => {
      const a = 0.60 + open * 0.20;
      const mx = 34 - d * (open * 3), my = 31;
      const ux = d * Math.sin(a), uy = -Math.cos(a);
      const x0 = mx - ux * 23, y0 = my - uy * 23, x1 = mx + ux * 29, y1 = my + uy * 29;
      part(() => {
        cap(x0, y0, x1, y1, 3.2, 3.2, BAM);
        for (const u of [-15, -1, 13]) {
          const bx = mx + ux * u, by = my + uy * u;
          seg(bx + uy * 3.2, by - ux * 3.2, bx - uy * 3.2, by + ux * 3.2, "#164420");
          seg(bx + uy * 3 + ux * 1.3, by - ux * 3 + uy * 1.3, bx - uy * 3 + ux * 1.3, by + ux * 3 + uy * 1.3, "#e4fca0");
        }
        seg(mx + ux * 16 - 1, my + uy * 16, mx + ux * 25 - 1, my + uy * 25, "#dcff98");
      }, "#0c2c14");
      part(() => ell(x1, y1, 2.8, 2.8, ["#a8b44c", "#dce480", "#fcffc0"]), "#0c2c14");
      px(x1, y1, "#3c5c20");
      // 下端の赤白の飾り
      part(() => {
        cap(x0, y0, x0 + ux * 7, y0 + uy * 7, 3.6, 3.6, ["#a81420", "#e43438", "#ff7c64"]);
        for (const u of [2, 5]) seg(x0 + ux * u + uy * 3.4, y0 + uy * u - ux * 3.4, x0 + ux * u - uy * 3.4, y0 + uy * u + ux * 3.4, "#fffdf5");
      });
      tassel(x0, y0, d > 0, d > 0 ? 0 : 1.7);
    };
    stick(-1);
    stick(1);
    if (t < 5) after(() => {
      const r = 4 + t * 2.4;
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + 0.4;
        if (t < 3) part(() => seg(34 + Math.cos(a) * (r + 2), 31 + Math.sin(a) * (r + 2), 34 + Math.cos(a) * (r + 5), 31 + Math.sin(a) * (r + 5), "#ffd83c"), "#a85c14", true);
      }
      if (t < 3) star(34, 31, 4 - t);
    });
    // 弾む音の粒
    after(() => {
      for (const [dx, dy, x0, y0, c] of [[-1, -0.5, 24, 24, "#ff6c50"], [1, -0.5, 44, 24, "#38a0f0"], [-1, 0.4, 24, 37, "#f4b020"], [1, 0.4, 44, 37, "#a45ce8"]]) {
        const k = t / 16;
        const x = x0 + dx * k * 17, y = y0 + dy * k * 10 - Math.sin(k * Math.PI) * 6;
        part(() => { ell(x, y + 2, 2, 1.6, c); seg(x + 2, y + 1, x + 2, y - 3, c); seg(x + 2, y - 3, x + 4, y - 2, c); }, K, true);
      }
    });
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return inst_japanese_kokiriko_sticks_16bit;
},
function(){
const daily_wood_rice_tub_ohitsu_16bit = (() => {
  // 銅の箍が引き締める白木のおひつと蓋　12fps・48コマ
  const PAD = 0, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {}, later = [];
  let g = main;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      if (typeof r === "function") return r(x, y);
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cyl(cx, y0, y1, rx, ry, r, bulge = 0) {
    area(cx - rx - bulge, y0, cx + rx + bulge, y1 + ry, (x, y) => {
      const w = rx + bulge * Math.sin(Math.PI * Math.max(0, Math.min(1, (y - y0) / (y1 - y0))));
      const u = (x - cx) / (w + 0.3);
      if (Math.abs(u) > 1 || y > y1 + ry * Math.sqrt(1 - u * u)) return null;
      return tone(r, Math.floor(Math.max(0, Math.cos((u + 0.38) * 1.2)) * r.length - 0.01));
    });
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(fn, line = K, around = false) {
    const prev = g, t = new Uint32Array(N * N);
    g = t; fn(); g = prev;
    if (line) {
      const o = col(line);
      for (let i = N; i < N * N - N; i++) {
        if (!t[i] && (around || prev[i]) && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
      }
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function after(fn) { later.push(fn); }
  function star(x, y, r, c = "#ffd84a", line = "#8a4a1c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, line, true);
  }
  function twinkle(f, at, x, y, c, line) {
    const t = (f - at + 48) % 48;
    if (t < 10) after(() => star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c, line));
  }
  function steam(x, y, h, f, seed) {
    after(() => part(() => {
      for (let k = 0; k < h; k++) {
        if ((((k - f / 2 + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - f * TAU / 24 + seed * 2) * 1.8;
        px(sx, y - k, "#f6f8ff");
        if (k < h - 4) px(sx + 1, y - k, "#d9def4");
      }
    }, "#8f87ac", true));
  }
  function flush() {
    const o = col(K), edge = [];
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) edge.push(i);
    }
    for (const i of edge) main[i] = o;
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
    const WOOD = ["#a87c4c", "#cca068", "#e8c48c", "#fadcac", "#fff0cc"];
    const CU = ["#6c2c14", "#a0481c", "#cc6c2c", "#f09450", "#ffd0a0"];
    // 胴
    part(() => cyl(34, 34, 54, 24, 7, WOOD));
    for (let k = -3; k <= 3; k++) {
      const u = k / 3.6, x = 34 + u * 24;
      seg(x, 36 + Math.sqrt(1 - u * u) * 6, x, 53 + Math.sqrt(1 - u * u) * 7, "#a87c4c");
      seg(x + 1, 37 + Math.sqrt(1 - u * u) * 6, x + 1, 50 + Math.sqrt(1 - u * u) * 7, "#fff0cc");
      for (let j = 0; j < 3; j++) px(x + 4 + (j % 2), 42 + j * 5 + k % 2, "#cca068");
    }
    // 銅の箍
    for (const y of [39, 51]) {
      part(() => {
        area(9, y, 59, y + 10, (x, yy) => {
          const u = (x - 34) / 24.6;
          if (Math.abs(u) > 1) return null;
          const top = y + Math.sqrt(1 - u * u) * 6.5;
          if (yy < top - 0.5 || yy > top + 2.6) return null;
          const l = Math.max(0, Math.cos((u + 0.38) * 1.2));
          return tone(CU, Math.floor(l * 4 - (yy > top + 1.6 ? 1 : 0)));
        });
      }, "#4c1c0c");
      for (const x of [22, 46]) px(x, y + 7, "#ffe4c0");
    }
    // 口と飯
    part(() => ell(34, 33, 25, 9, ["#b88c58", "#dcb47c", "#f4d4a0", "#fff0cc"]));
    ell(34, 34, 21.5, 7, "#7c5430");
    part(() => { ell(34, 34, 20, 5.6, ["#c8c4cc", "#e4e0e0", "#f8f6ee", "#ffffff"]); ell(40, 32, 13, 7, ["#d8d4d8", "#ece8e4", "#fcfaf2", "#ffffff"]); }, "#8c847c");
    for (let i = 0; i < 46; i++) {
      const x = 18 + (i * 13) % 34, y = 27 + (i * 7) % 11;
      const v = ((x - 37) / 16) ** 2 + ((y - 33) / 5.5) ** 2;
      if (v < 1) { px(x, y, "#ffffff"); px(x + 1, y, "#cfcad0"); }
    }
    // ずれた蓋
    part(() => poly([[5, 24], [6, 28], [13, 31], [24, 30], [36, 24], [38, 18], [38, 22], [24, 27], [12, 27]], ["#a87c4c", "#cca068", "#e8c48c"]));
    part(() => ell(22, 20, 18, 7.6, WOOD, -0.2));
    for (const d of [-4, 0, 4]) path([[9 + Math.abs(d) * 0.6, 23 + d * 0.8], [22, 20 + d], [35 - Math.abs(d) * 0.6, 17 + d * 0.8]], "#cca068");
    part(() => poly([[15, 18], [28, 15], [30, 18], [17, 22]], ["#a87c4c", "#cca068", "#fadcac"]), "#6c4420");
    seg(16, 18, 27, 15, "#fff0cc");
    steam(43, 24, 18, f, 0);
    steam(52, 29, 17, f, 1);
    steam(34, 26, 11, f, 2);
    twinkle(f, 20, 13, 44);
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_wood_rice_tub_ohitsu_16bit;
},
function(){
const fx_origami_shuriken_burst_16bit = (() => {
  // 紅白の折り紙手裏剣が四方へ弾ける演出　12fps・48コマ
  const PAD = 0, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {}, later = [];
  let g = main;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      if (typeof r === "function") return r(x, y);
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, line = K, around = false) {
    const prev = g, t = new Uint32Array(N * N);
    g = t; fn(); g = prev;
    if (line) {
      const o = col(line);
      for (let i = N; i < N * N - N; i++) {
        if (!t[i] && (around || prev[i]) && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
      }
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function after(fn) { later.push(fn); }
  function star(x, y, r, c = "#ffd84a", line = "#8a4a1c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, line, true);
  }
  function flush() {
    const o = col(K), edge = [];
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) edge.push(i);
    }
    for (const i of edge) main[i] = o;
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
    const RED = ["#8c101c", "#d42830", "#ff6450"], WHT = ["#aab0cc", "#dce2f4", "#ffffff"];
    const shuriken = (x, y, r, a, c) => {
      if (r < 1.5) { after(() => star(x, y, 1, c[2], c[0])); return; }
      part(() => {
        const p = [];
        for (let i = 0; i < 4; i++) {
          const b = a + i * TAU / 4;
          p.push([x + Math.cos(b) * r, y + Math.sin(b) * r], [x + Math.cos(b + 1.15) * r * 0.42, y + Math.sin(b + 1.15) * r * 0.42]);
        }
        poly(p, c[1]);
        for (let i = 0; i < 4; i++) {
          const b = a + i * TAU / 4;
          poly([[x, y], [x + Math.cos(b) * r, y + Math.sin(b) * r], [x + Math.cos(b + 1.15) * r * 0.42, y + Math.sin(b + 1.15) * r * 0.42]], i < 2 ? c[2] : c[0]);
        }
        if (r > 4) { rect(x - 1, y - 1, 2, 2, "#f8c430"); }
      }, K, true);
    };
    // 中央の閃光
    const beat = (f + 11) % 24;
    const core = 9 - Math.min(beat, 12) * 0.42;
    const spikes = [];
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + Math.floor(f / 3) * 0.13, r = i % 2 ? core * 0.55 : core * (i % 4 ? 1.25 : 1.6);
      spikes.push([34 + Math.cos(a) * r, 34 + Math.sin(a) * r]);
    }
    part(() => poly(spikes, "#ff9c24"), "#a8340c");
    ell(34, 34, core * 0.75, core * 0.75, "#ffd83c");
    ell(34, 34, core * 0.45, core * 0.45, "#fffbe0");
    if (beat < 10) arc(34, 34, 8 + beat * 1.9, 8 + beat * 1.9, 0, TAU, beat < 5 ? "#ffd83c" : "#ffa030");
    // 八枚の手裏剣
    for (let i = 0; i < 8; i++) {
      const u = ((f + 11 + (i % 2) * 3) % 24) / 24;
      const a = i * TAU / 8 + 0.12 + u * 0.35;
      const d = 5 + Math.pow(u, 0.75) * 21;
      const r = u < 0.2 ? 4.4 + u * 21 : u < 0.68 ? 8.6 : Math.max(0, 8.6 * (1 - u) / 0.32);
      const c = i % 2 ? WHT : RED;
      const x = 34 + Math.cos(a) * d, y = 34 + Math.sin(a) * d;
      if (u > 0.15 && u < 0.7) {
        for (let k = 3; k < 8; k += 2) px(34 + Math.cos(a - k * 0.012) * (d - k - 3), 34 + Math.sin(a - k * 0.012) * (d - k - 3), i % 2 ? "#ffb030" : "#ff5438");
      }
      shuriken(x, y, r, a + u * TAU * 1.5, c);
    }
    // 紙片の火花
    after(() => {
      for (let i = 0; i < 8; i++) {
        const u = ((f + 6 + i * 5) % 24) / 24;
        const a = i * TAU / 8 + TAU / 16;
        const d = 9 + u * 20;
        if (u < 0.85) part(() => rect(34 + Math.cos(a) * d, 34 + Math.sin(a) * d, u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1, i % 2 ? "#ffd83c" : "#ff6450"), "#7c2410", true);
      }
    });
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return fx_origami_shuriken_burst_16bit;
}
]);
