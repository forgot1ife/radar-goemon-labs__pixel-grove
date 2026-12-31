window.pixelBatch("8501-16bit",[
function(){
const med_iv_drip_chamber_16bit = (() => {
  // 滴が落ちる点滴の透明点滴筒　12fps・48コマ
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
  function cyl(cx, y0, y1, rx, ry, r, bulge = 0) {
    area(cx - rx - bulge, y0, cx + rx + bulge, y1 + ry, (x, y) => {
      const w = rx + bulge * Math.sin(Math.PI * Math.max(0, Math.min(1, (y - y0) / (y1 - y0))));
      const u = (x - cx) / (w + 0.3);
      if (Math.abs(u) > 1 || y > y1 + ry * Math.sqrt(1 - u * u)) return null;
      return tone(r, Math.floor(Math.max(0, Math.cos((u + 0.38) * 1.2)) * r.length - 0.01));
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
    const PL = ["#7d8aa8", "#a9b7d0", "#d3deee", "#f4f8ff"];
    // 上の細い管と穿刺針の樹脂キャップ
    part(() => { cyl(33, 3, 11, 2.2, 0, ["#8fa6c4", "#bcd3ea", "#e8f5ff"]); });
    part(() => { cyl(33, 9, 14, 6, 1.5, PL); rect(26, 9, 15, 2, "#e9eefb"); rect(37, 11, 3, 4, "#8e9ab8"); });
    // 点滴筒
    part(() => cyl(33, 17, 43, 13, 3, ["#8fb0d2", "#aecbe6", "#cde3f5", "#e6f4ff", "#f8fdff"]));
    part(() => { cyl(33, 15, 18, 14.5, 2, PL); });
    // 薬液と水面
    cyl(33, 34, 43, 12, 3, ["#1f6fb4", "#2e93d4", "#4db8ea", "#86dcf7", "#4db8ea"]);
    ell(33, 34, 11.5, 2.6, "#9be6fb"); ell(33, 34, 8, 1.4, "#c9f3ff");
    // 滴下口
    rect(31, 19, 5, 4, "#8e9ab8"); rect(32, 19, 2, 4, "#eef4ff");
    const t = f % 24;
    if (t < 9) {
      ell(33, 23.5 + t / 8, 0.8 + t / 5, 1 + t / 4, ["#2e93d4", "#5cc4ee", "#d8f8ff"]);
    } else if (t < 14) {
      const y = [26, 27, 28.5, 30, 32][t - 9];
      part(() => { cap(33, y - 2, 33, y + 1, 0.4, 2, ["#2e93d4", "#56bdea", "#a6e8ff"]); px(32, y, W); }, "#1c5b94");
    } else {
      const r = (t - 14) * 1.2;
      arc(33, 34, 2 + r, 0.8 + r * 0.22, 0, TAU, "#2a86c4");
      if (t < 19) { px(30 - (t - 14), 31 + Math.abs(t - 16), "#56bdea"); px(36 + (t - 14), 31 + Math.abs(t - 16), "#56bdea"); }
    }
    // ガラスの反射と目盛り
    seg(23, 20, 23, 31, W, 2); seg(23, 36, 23, 40, "#c9f3ff");
    for (let y = 22; y <= 30; y += 4) seg(40, y, 43, y, "#6f8db4");
    // 下口と管
    part(() => cyl(33, 46, 48, 6, 2, PL));
    part(() => {
      for (let y = 49; y <= 62; y++) rect(31 + Math.round(Math.sin((y - 49) * 0.32) * 1), y, 4, 1, "#cfe9fb");
      for (let y = 49; y <= 62; y++) px(32 + Math.round(Math.sin((y - 49) * 0.32) * 1), y, W);
    }, "#3a4a6e");
    // 青い流量ローラー
    part(() => { poly([[26, 50], [41, 50], [43, 53], [41, 60], [26, 60], [24, 57]], ["#163f86", "#215cb4", "#3483dc", "#64b0f4"]); });
    part(() => {
      ell(33, 55, 4.5, 4.5, ["#8d9ab6", "#c3cee4", "#eef3ff"]);
      for (let k = 0; k < 4; k++) {
        const a = k * TAU / 4 + f * TAU / 96;
        seg(33, 55, 33 + Math.cos(a) * 3.6, 55 + Math.sin(a) * 3.6, "#5d6a8c");
      }
      px(33, 55, W);
    });
    seg(27, 51, 30, 51, "#a4d6ff");
    twinkle(f, 14, 47, 24);
    twinkle(f, 38, 17, 38);
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return med_iv_drip_chamber_16bit;
},
function(){
const body_penguin_flipper_16bit = (() => {
  // 海を飛ぶペンギンの流線翼びれ　12fps・48コマ
  const PAD = 3, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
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
    const t = f * TAU / 24;
    const pts = [], n = 10;
    let x = 51, y = 18, a = Math.PI * 0.78 + Math.sin(t) * 0.28;
    for (let i = 0; i <= n; i++) {
      pts.push([x, y, a]);
      a -= 0.03 + Math.sin(t - i * 0.32) * 0.028 - Math.sin(t) * 0.004;
      x += Math.cos(a) * 4.7; y += Math.sin(a) * 4.7;
    }
    const wid = [7.5, 9, 11, 12, 11.8, 10.8, 9.6, 8.4, 7, 5.4, 3];
    // s が正なら背側（左上）、負なら腹側（右下）
    const edge = (i, s) => {
      const p = pts[i];
      return [p[0] - Math.sin(p[2]) * wid[i] * s, p[1] + Math.cos(p[2]) * wid[i] * s];
    };
    // 翼びれ本体：黒い背側と白い腹側
    part(() => {
      const up = [], low = [];
      for (let i = 0; i <= n; i++) { up.push(edge(i, 1)); low.push(edge(i, -1)); }
      poly(up.concat(low.slice().reverse()), ["#141a33", "#1f2a4c", "#2e3f68", "#47608f"]);
      ell(pts[n][0], pts[n][1], 3, 3, "#1f2a4c");
      ell(pts[0][0], pts[0][1], 7.5, 7.5, ["#141a33", "#1f2a4c", "#2e3f68", "#47608f"]);
      const mid = [], belly = [];
      for (let i = 0; i <= n; i++) { mid.push(edge(i, 0.08 - i * 0.055)); belly.push(edge(i, -1)); }
      poly(mid.concat(belly.slice().reverse()), ["#b4c2de", "#d0dcf0", "#eaf1fc", "#ffffff"]);
      path(mid.slice(0, 10), "#7f90b8");
      path([1, 2, 3, 4, 5, 6, 7, 8].map(i => edge(i, 0.74)), "#6e8cc0");
      path([2, 3, 4, 5].map(i => edge(i, 0.52)), "#a8c8f0");
      for (let i = 2; i < 9; i++) {
        const p = edge(i, 0.32), q = edge(i, -0.6);
        px(p[0], p[1], "#55709f"); px(p[0] + 1, p[1] + 1, "#55709f"); px(q[0], q[1], "#8e9fc4");
      }
    });
    // 水泡
    after(() => {
      const list = [[10, 56, 3, 0], [20, 60, 2, 17], [56, 56, 3, 30], [46, 60, 2, 8], [12, 24, 2, 39], [25, 18, 2, 22]];
      for (const [bx, by, r, ph] of list) {
        const k = (f + ph) % 48;
        const cy = by - k * 0.2, cx = bx + Math.sin(k * TAU / 16) * 1.5;
        if (k > 43) { star(cx, cy, 1, "#d8f6ff", "#3a7cb0"); continue; }
        part(() => { arc(cx, cy, r, r, 0, TAU, "#a8e4ff"); px(cx - r + 1, cy - 1, W); }, "#32699c", true);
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
return body_penguin_flipper_16bit;
},
function(){
const play_bagatelle_board_16bit = (() => {
  // 釘のアーチを銀球が跳ねるバガテル盤　12fps・48コマ
  const PAD = 2, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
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
    const WOOD = ["#5a2c17", "#7e431f", "#a5622c", "#cb8a42", "#e8b466"];
    const arch = (x0, x1, top, bot) => {
      const cx = (x0 + x1) / 2, r = (x1 - x0) / 2, p = [];
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI + i * Math.PI / 14;
        p.push([cx + Math.cos(a) * r, top + r * 0.82 + Math.sin(a) * r * 0.82]);
      }
      p.push([x1, bot], [x0, bot]);
      return p;
    };
    part(() => poly(arch(8, 60, 4, 63), WOOD));
    part(() => poly(arch(12, 56, 8, 59), ["#155244", "#1d6a54", "#268064", "#319575"]));
    // 打ち出しレーンの仕切り
    part(() => { rect(49, 27, 2, 32, "#d99c4e"); rect(49, 27, 1, 32, "#f4c67a"); });
    // 真鍮の受け穴
    for (const hx of [18, 27, 36, 44]) {
      part(() => ell(hx, 54, 3.4, 2.8, ["#8a5a14", "#c99526", "#f2cb4e", "#fff0a0"]));
      ell(hx, 54.4, 2, 1.6, "#1a0f14");
    }
    part(() => { ell(31, 30, 4, 3.4, ["#8a5a14", "#c99526", "#f2cb4e", "#fff0a0"]); });
    ell(31, 30.5, 2.3, 1.8, "#1a0f14");
    // 釘
    const nails = [[22, 18], [30, 16], [39, 18], [17, 26], [24, 24], [39, 24], [45, 27], [20, 35], [27, 39], [36, 39], [43, 35], [16, 44], [23, 46], [31, 45], [39, 46], [45, 43]];
    for (const [nx, ny] of nails) {
      px(nx + 1, ny + 1, "#0f3a30"); px(nx + 2, ny + 1, "#0f3a30");
      px(nx, ny, "#fff3a8"); px(nx + 1, ny, "#e4ae34"); px(nx, ny - 1, "#f8d466");
    }
    // バネ棒
    const pull = f < 4 ? 0 : f >= 40 ? Math.min(4, (f - 39)) : 0;
    const rod = f >= 40 ? pull : f < 3 ? 4 - f * 2 : 0;
    const top = 52 + Math.max(0, rod);
    rect(53, top, 3, 2, "#e8eefc");
    for (let y = top + 2; y < 59; y += 2) { seg(52, y + 1, 56, y, "#c3cce0"); }
    part(() => { rect(53, 59, 3, 2 + Math.max(0, rod), "#b9c2d8"); ell(54, 61.5 + Math.max(0, rod) * 0.4, 3, 2, ["#8c1f28", "#d0363c", "#ff7a6a"]); });
    // 銀球の軌道
    const key = [[0, 54, 50], [2, 54, 44], [6, 53, 24], [9, 46, 14], [13, 34, 11], [17, 22, 15], [20, 17, 22], [23, 21, 33], [26, 17, 31], [29, 20, 42], [31, 27, 35], [34, 34, 43], [36, 31, 40], [39, 36, 51], [40, 36, 54], [43, 36, 54]];
    let bx = 54, by = 50 + Math.max(0, pull);
    for (let i = 1; i < key.length; i++) {
      const a = key[i - 1], b = key[i];
      if (f >= a[0] && f < b[0]) {
        const u = (f - a[0]) / (b[0] - a[0]);
        bx = a[1] + (b[1] - a[1]) * u; by = a[2] + (b[2] - a[2]) * u;
      }
    }
    if (f >= 43 && f < 46) { bx = 36; by = 54; }
    if (f >= 46) { bx = 54; by = 50 + pull; }
    part(() => { ell(bx, by, 2.8, 2.8, ["#5c6684", "#8f9cbc", "#c6d2ea", "#f2f7ff"]); px(bx - 1, by - 1, W); });
    seg(12, 34, 12, 50, "#49ab8a"); seg(18, 8, 26, 5, "#ffd694");
    for (const sx of [11, 57]) for (const sy of [36, 56]) { px(sx, sy, "#ffe27a"); px(sx, sy + 1, "#8a5a14"); }
    if (f >= 26 && f < 29) after(() => star(16, 29, 3 - (f - 26)));
    if (f >= 34 && f < 37) after(() => star(37, 41, 3 - (f - 34)));
    twinkle(f, 40, 36, 49);
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return play_bagatelle_board_16bit;
},
function(){
const appl_electric_rice_warmer_16bit = (() => {
  // ご飯をふっくら保つ木目調の電気おひつ　12fps・48コマ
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
    const WOOD = ["#4d2414", "#6e381c", "#935226", "#bb7436", "#d9984e"];
    const LID = ["#0e0c16", "#1d1a2a", "#322e46", "#504a6c"];
    // 台座と胴
    part(() => cyl(34, 52, 58, 19, 4, LID));
    part(() => cyl(34, 30, 52, 22, 5, WOOD, 3));
    // 木目
    for (const [bx, ph] of [[15, 0], [22, 2], [45, 1], [52, 3]]) {
      for (let y = 33; y < 55; y++) px(bx + Math.sin(y * 0.22 + ph) * 1.6, y, "#5e2e18");
    }
    for (const [bx, by] of [[18, 44], [48, 38], [27, 34]]) { arc(bx, by, 2.5, 1.5, 0.2, 5, "#6e381c"); }
    for (let y = 33; y < 52; y += 1) px(19 + Math.sin(y * 0.22) * 1.6, y, "#edb46a");
    // 金の縁
    arc(34, 30, 23, 5.5, 0, Math.PI, "#f1c255", 1); arc(34, 31, 23, 5.5, 0.05, Math.PI - 0.05, "#a8751e");
    // 蓋
    part(() => ell(34, 29, 22.5, 6, LID));
    part(() => {
      const p = [];
      for (let i = 0; i <= 16; i++) { const a = Math.PI + i * Math.PI / 16; p.push([34 + Math.cos(a) * 20, 27 + Math.sin(a) * 9]); }
      p.push([46, 29], [34, 30], [22, 29]);
      poly(p, LID);
    });
    arc(34, 27, 16, 7, Math.PI * 1.1, Math.PI * 1.42, "#9890c0", 1);
    seg(21, 23, 24, 21, W);
    part(() => { cyl(34, 14, 17, 5, 1.5, LID); ell(34, 14, 5, 2, ["#3a3458", "#645c86", "#9a92bc"]); });
    // 前面の操作板とランプ
    part(() => poly([[25, 42], [43, 42], [45, 45], [43, 53], [25, 53], [23, 45]], ["#8a5c18", "#c29030", "#e8bc4e", "#ffe28a"]));
    rect(27, 44, 15, 8, "#3a1c14");
    const on = 0.5 + 0.5 * Math.sin(f * TAU / 24);
    ell(31, 48, 2.6, 2.6, on > 0.5 ? ["#d9600e", "#ff9a1e", "#ffd24a", "#fff3b0"] : ["#8c2e10", "#c24a14", "#ee7a1e", "#ffb84a"]);
    if (on > 0.8) { px(31, 44, "#ffb02c"); px(27, 48, "#ffb02c"); px(35, 48, "#ffb02c"); }
    rect(36, 46, 4, 2, "#f4ead0"); rect(36, 49, 4, 2, "#b9a880");
    // 取っ手
    for (const s of [-1, 1]) part(() => { ell(34 + s * 25, 36, 2.5, 5, ["#1d1a2a", "#3a3458", "#6a6290"]); });
    steam(17, 24, 15, f, 0);
    steam(50, 24, 16, f, 1);
    steam(41, 14, 9, f, 2);
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return appl_electric_rice_warmer_16bit;
},
function(){
const stat_stapleless_stapler_16bit = (() => {
  // 針なしで紙を留める青いエコステープラー　12fps・48コマ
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
    const BLUE = ["#123a8c", "#1b57b8", "#2779dc", "#48a0f2", "#8cd0ff"];
    const DK = ["#0d2560", "#163a86", "#2054ac", "#3274cc"];
    let p = 0;
    if (f >= 8 && f < 14) p = (f - 8) / 6;
    else if (f >= 14 && f < 24) p = 1;
    else if (f >= 24 && f < 32) p = 1 - (f - 24) / 8;
    const slide = f >= 32 ? Math.sin((f - 32) / 16 * Math.PI) * 4 : 0;
    // 土台
    part(() => poly([[14, 50], [56, 49], [61, 53], [60, 59], [55, 61], [17, 61], [12, 57]], DK));
    seg(16, 52, 55, 51, "#5c9cf0"); rect(18, 61, 8, 2, "#2a2840"); rect(46, 61, 8, 2, "#2a2840");
    // 紙の束（左の口へ差し込む）
    const lift = f >= 32 ? Math.round(Math.sin((f - 32) / 16 * Math.PI) * 2) : 0;
    const sx = -slide;
    for (let k = 2; k >= 0; k--) {
      part(() => poly([[6 + sx + k, 39 + k * 2 - lift], [35 + sx, 37 + k * 2], [38 + sx, 46 + k * 2], [9 + sx + k, 49 + k - lift]], k ? "#c6cde0" : "#fffdf2"), "#5a6488");
    }
    for (let k = 0; k < 3; k++) seg(10 + sx, 42 + k * 2 - lift, 21 + sx, 41 + k * 2, "#9fb0d4");
    // 綴じ目：小さく切り折った舌
    if (f >= 16) {
      const x = 26 + sx;
      rect(x, 42, 4, 3, "#57628c");
      part(() => poly([[x, 42], [x + 4, 42], [x + 3, 39], [x + 1, 39]], "#ffffff"), "#57628c");
      px(x + 1, 41, "#d4dcf0");
    }
    // 刃の受け部
    part(() => poly([[34, 40], [55, 40], [59, 50], [34, 50]], BLUE));
    ell(49, 45, 3, 3, ["#8d9ab6", "#c3cee4", "#f4f8ff"]); px(49, 45, "#4a5478");
    // レバー
    const d = p * 11;
    const hx = 56, hy = 33;
    part(() => {
      poly([[hx + 4, hy - 4], [hx + 5, hy + 7], [hx - 6, hy + 8], [30, 29 + d], [17, 29 + d], [12, 25 + d], [14, 19 + d], [20, 14 + d * 1.05], [34, 14 + d * 0.9], [50, 22 + d * 0.3]], BLUE);
    });
    path([[18, 18 + d], [22, 16 + d], [33, 16 + d * 0.9], [46, 22 + d * 0.4]], "#bfeaff");
    seg(19, 20 + d, 23, 19 + d, W);
    path([[15, 26 + d], [30, 27 + d], [49, 37 + d * 0.15]], "#1b57b8");
    part(() => { ell(24, 22 + d, 6, 2.6, ["#d9dfee", "#eef2fc", "#ffffff"]); });
    // 押し刃
    part(() => rect(28, 29 + d, 5, Math.max(1, 8 - d * 0.8), "#cfd8ee"), "#3c466c");
    part(() => { ell(hx, hy + 2, 4, 4, ["#8d9ab6", "#c3cee4", "#f4f8ff"]); });
    seg(hx - 1, hy + 2, hx + 1, hy + 2, "#4a5478"); seg(hx, hy + 1, hx, hy + 3, "#4a5478");
    if (p === 0 && f < 8) { seg(20, 6, 20, 10, "#ffb02c"); seg(13, 9, 15, 12, "#ffb02c"); seg(27, 9, 25, 12, "#ffb02c"); }
    if (f >= 14 && f < 20) after(() => { star(10, 30, 2); star(43, 56, 1); });
    if (f >= 32 && f < 42) after(() => star(28 - slide, 33, f < 37 ? 3 : 2));
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return stat_stapleless_stapler_16bit;
},
function(){
const furn_shoe_shine_box_stool_16bit = (() => {
  // 足置きが付いた木製の靴磨き収納スツール　12fps・48コマ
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
    const WOOD = ["#4a2413", "#68361a", "#8c4e24", "#b06c33", "#d29250"];
    const TOP = ["#8c4e24", "#b06c33", "#d29250", "#edb870"];
    // 脚
    for (const [x, y] of [[10, 57], [39, 57], [54, 49]]) part(() => rect(x, y, 6, 6, "#4a2413"));
    // 箱：正面・側面・天板
    part(() => poly([[9, 34], [45, 34], [45, 59], [9, 59]], ["#68361a", "#8c4e24", "#a86430", "#bc7a3c"]));
    part(() => poly([[45, 34], [60, 26], [60, 50], [45, 59]], ["#3c1c10", "#55290f", "#6e381c"]));
    part(() => poly([[9, 34], [24, 26], [60, 26], [45, 34]], TOP));
    seg(10, 34, 44, 34, "#f2c27c");
    for (const y of [39, 55]) { seg(11, y, 43, y, "#6e381c"); seg(11, y + 1, 43, y + 1, "#c98846"); }
    for (let x = 13; x < 42; x += 7) seg(x, 36, x + 4, 36, "#c4843e");
    path([[47, 40], [52, 37], [58, 34]], "#8c4e24"); path([[47, 53], [53, 50], [58, 46]], "#8c4e24");
    // 引き出し
    const o = Math.round(2.5 - 2.5 * Math.cos(f * TAU / 48));
    rect(14, 42, 26, 12, "#2a130a");
    part(() => poly([[14 - o, 43 + o], [40 - o, 43 + o], [40 - o, 54 + o * 0.5], [14 - o, 54 + o * 0.5]], ["#7a421e", "#9c5a2a", "#b87238", "#d29250"]));
    if (o > 0) { poly([[14 - o, 43 + o], [16, 41], [40, 41], [40 - o, 43 + o]], "#3c1c10"); }
    seg(16 - o, 45 + o, 37 - o, 45 + o, "#e8ac64");
    part(() => ell(27 - o, 50 + o, 3, 2, ["#8a5a14", "#d9a22e", "#ffe27a"]));
    // 覗く磨き布
    part(() => poly([[30 - o, 40 + o], [38 - o, 40 + o], [40 - o, 46 + o], [39 - o, 52 + o], [35 - o, 49 + o], [32 - o, 51 + o], [31 - o, 45 + o]], ["#8c1f30", "#bc3040", "#e24c50", "#ff7c6c"]));
    seg(33 - o, 41 + o, 35 - o, 47 + o, "#ffe0c8"); px(37 - o, 44 + o, "#ffb098");
    // 湾曲した足置き台
    part(() => poly([[27, 28], [40, 28], [40, 22], [28, 21]], WOOD));
    part(() => poly([[40, 28], [45, 25], [44, 19], [40, 22]], "#55290f"));
    part(() => {
      poly([[17, 19], [21, 15], [28, 15], [34, 18], [41, 17], [50, 12], [54, 13], [54, 17], [46, 22], [34, 25], [22, 23]], TOP);
    });
    path([[20, 18], [28, 18], [34, 21], [42, 20], [51, 14]], "#f6d090");
    path([[19, 21], [27, 22], [35, 24], [45, 21], [53, 16]], "#8c4e24");
    px(23, 19, "#ffe27a"); px(49, 16, "#ffe27a");
    // 磨きワックス缶
    part(() => { cyl(14, 29, 31, 4, 1.5, ["#2a2a40", "#4a4a68", "#8a90ac", "#d0d8ec"]); ell(14, 29, 4, 1.8, ["#b9c2da", "#e4eaf8"]); });
    // 木肌の光
    const s = f * 2 - 20;
    for (let j = 0; j < 4; j++) if (s >= 0 && s < 27) { px(s - j + 14, 35 + j, "#ffe0a0"); px(s - j + 15, 35 + j, "#f2c27c"); }
    twinkle(f, 6, 57, 9);
    twinkle(f, 28, 8, 20);
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return furn_shoe_shine_box_stool_16bit;
},
function(){
const dev_film_light_loupe_box_16bit = (() => {
  // フィルムを並べて確認する透過ライト箱　12fps・48コマ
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
    const METAL = ["#1c2034", "#2e3450", "#475074", "#687498", "#93a0c0"];
    const glow = 0.5 - 0.5 * Math.cos(f * TAU / 48);
    // 筐体（手前が低い傾斜）
    part(() => poly([[5, 46], [63, 46], [63, 57], [59, 60], [9, 60], [5, 57]], METAL));
    part(() => poly([[13, 17], [55, 17], [63, 46], [5, 46]], METAL));
    const lit = glow > 0.6 ? ["#f4fbff", "#fcfeff", "#ffffff"] : glow > 0.25 ? ["#e4f4ff", "#f2faff", "#ffffff"] : ["#d2eafc", "#e4f4ff", "#f4fbff"];
    part(() => poly([[15, 20], [53, 20], [59, 43], [9, 43]], lit), "#56648c");
    // ネガフィルム二本
    for (const [y, x0, x1, hue] of [[23, 18, 50, 0], [34, 16, 52, 1]]) {
      part(() => poly([[x0, y], [x1, y], [x1 + 1, y + 6], [x0 - 1, y + 6]], "#6c3418"), "#2c1208");
      for (let x = x0 + 1; x < x1; x += 3) { px(x, y + 1, "#f6e6d0"); px(x, y + 5, "#f6e6d0"); }
      const tints = hue ? ["#d8742c", "#c05c40", "#c49030", "#a0628a"] : ["#cc8030", "#b47058", "#e09c38", "#c05c30"];
      for (let k = 0; k < 4; k++) {
        const w = Math.floor((x1 - x0) / 4), x = x0 + 1 + k * w;
        const bright = glow > 0.5 ? "#ffe0a0" : "#ffb858";
        rect(x, y + 2, w - 1, 3, tints[k]);
        px(x + 1, y + 2, bright); px(x + 2, y + 2, bright); px(x + w - 3, y + 4, "#6a2838");
        rect(x + 2 + (k % 2) * 2, y + 3, 2, 2, k % 2 ? "#ffc468" : "#7e3820");
      }
    }
    seg(17, 22, 30, 22, W); seg(11, 41, 16, 30, W);
    // 黒いルーペ
    part(() => ell(50, 42, 8, 3.4, ["#0c0a14", "#1c1928", "#34304a"]));
    part(() => cyl(50, 36, 40, 6.5, 2.6, ["#0c0a14", "#1c1928", "#34304a", "#58527a"]));
    for (let x = 45; x < 57; x += 2) px(x, 41, "#6a648c");
    part(() => ell(50, 35, 7, 3.2, ["#1c1928", "#34304a", "#58527a"]));
    ell(50, 35, 4.4, 1.8, ["#3c7ab0", "#78c0e8", "#d8f6ff"]);
    px(47 + Math.round(glow * 3), 34, W); px(48 + Math.round(glow * 3), 34, W);
    // 電源つまみと通風口
    part(() => ell(14, 53, 3.5, 3.5, ["#4a5478", "#8d9ab6", "#dfe6f6"]));
    seg(14, 53, 14 + Math.round(glow * 2), 51, "#1c2034");
    for (let x = 24; x < 42; x += 4) rect(x, 51, 2, 5, "#14182a");
    rect(51, 52, 3, 3, glow > 0.3 ? "#7cff9c" : "#2c8c50"); rect(56, 52, 2, 3, "#ffb03c");
    seg(7, 47, 61, 47, "#aab6d4");
    // 立ち上る白光
    after(() => part(() => {
      const h = Math.round(2 + glow * 5);
      for (const [x, b] of [[19, 0], [27, 2], [34, 4], [42, 2], [50, 0]]) rect(x, 14 - b - h, 1, h, "#fff6b8");
    }, "#b89a3c", true));
    twinkle(f, 20, 57, 17, "#e8f8ff", "#4a7cb0");
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return dev_film_light_loupe_box_16bit;
},
function(){
const street_tram_overhead_bell_16bit = (() => {
  // 交差点の空に吊られた路面電車の合図鐘　12fps・48コマ
  const PAD = 2, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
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
    const GREEN = ["#0f3c30", "#175a44", "#237a58", "#3aa070", "#70c894"];
    const BRASS = ["#6e4410", "#a06c18", "#d09c28", "#f4cc4c", "#fff0a4"];
    // 架線と碍子
    path([[4, 7], [20, 10], [34, 11], [48, 10], [63, 7]], "#4a4660");
    path([[4, 6], [20, 9], [34, 10], [48, 9], [63, 6]], "#9a96b4");
    seg(12, 3, 34, 11, "#6a6684"); seg(56, 3, 34, 11, "#6a6684");
    for (const x of [12, 56]) part(() => { ell(x, 8, 2, 3, ["#7a6a58", "#c4b498", "#f6ecd4"]); });
    part(() => { rect(31, 9, 7, 5, "#565070"); rect(32, 10, 2, 3, "#a8a2c4"); rect(33, 14, 3, 5, "#3c3856"); });
    // 緑の円盤笠
    part(() => {
      const p = [];
      for (let i = 0; i <= 14; i++) { const a = Math.PI + i * Math.PI / 14; p.push([34 + Math.cos(a) * 20, 28 + Math.sin(a) * 11]); }
      poly(p, GREEN);
    });
    part(() => ell(34, 28, 21, 3.6, GREEN));
    arc(34, 27, 16, 8, Math.PI * 1.12, Math.PI * 1.42, "#b4ecc4");
    for (const x of [20, 27, 41, 48]) px(x, 29, "#f4cc4c");
    part(() => ell(34, 17, 4, 2.4, BRASS));
    // 吊り金具と鐘
    const a = Math.sin(f * TAU / 16) * 0.22;
    const sx = Math.sin(a), sy = Math.cos(a);
    const at = (u, v) => [30 + u * sy - v * sx, 31 + u * sx + v * sy];
    const clap = Math.sin(f * TAU / 16 - 1.1) * 3.5;
    part(() => { const q = at(clap, 26); cap(...at(0, 12), ...q, 1, 1, "#7a5014"); ell(q[0], q[1], 2.4, 2.4, BRASS); });
    part(() => { const q = at(0, 0), r = at(0, 6); cap(q[0], q[1], r[0], r[1], 1.6, 1.6, ["#3c3856", "#6a6488", "#b0aacc"]); });
    part(() => {
      poly([at(-3, 6), at(3, 6), at(6.5, 9), at(7.5, 18), at(11, 23), at(-11, 23), at(-7.5, 18), at(-6.5, 9)], BRASS);
    });
    part(() => { const q = at(-10.5, 23), r = at(10.5, 23); cap(q[0], q[1], r[0], r[1], 2, 2, BRASS); });
    path([at(-4, 9), at(-5, 16), at(-6, 20)], "#fff6c4", 2);
    path([at(-7, 19), at(7, 19)], "#8a5a14"); path([at(-5, 10), at(5, 10)], "#fff0a4");
    // 赤い合図灯
    const on = f % 16 < 8;
    part(() => { rect(48, 30, 3, 6, "#3c3856"); rect(46, 35, 10, 3, "#175a44"); });
    part(() => ell(51, 43, 5.5, 5.5, on ? ["#c0141c", "#f02c28", "#ff6a48", "#ffc0a0"] : ["#4c0c18", "#74101e", "#981c28", "#c04448"]));
    part(() => rect(47, 49, 9, 3, "#3c3856"));
    px(49, 40, on ? W : "#d88080"); px(49, 41, on ? "#ffd8c8" : "#a85860");
    if (on) after(() => {
      for (const [dx, dy] of [[9, 0], [7, 7], [0, 10], [7, -7]]) seg(51 + dx * 0.85, 43 + dy * 0.85, 51 + dx * 1.15, 43 + dy * 1.15, "#ff4838");
    });
    // 音の波紋
    after(() => {
      const r = (f % 16) / 16;
      for (let k = 0; k < 2; k++) {
        const rr = 15 + ((r + k * 0.5) % 1) * 11;
        arc(30, 47, rr, rr * 0.75, Math.PI * 0.86, Math.PI * 1.14, "#e89a1c");
        if (k === 0) arc(30, 47, rr * 0.9, rr * 0.7, Math.PI * 0.3, Math.PI * 0.7, "#e89a1c");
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
return street_tram_overhead_bell_16bit;
},
function(){
const sci_crookes_maltese_cross_16bit = (() => {
  // 十字の影がくっきり映る陰極線管の実験　12fps・48コマ
  const PAD = 2, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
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
    const glow = 0.5 - 0.5 * Math.cos(f * TAU / 24);
    const WOOD = ["#4a2413", "#6e381c", "#935226", "#bb7436"];
    // 木の台と支柱
    part(() => poly([[10, 56], [54, 56], [58, 62], [6, 62]], WOOD));
    seg(11, 57, 52, 57, "#e0a054");
    part(() => { rect(29, 43, 5, 13, "#935226"); rect(29, 43, 2, 13, "#c9863e"); });
    part(() => rect(24, 43, 15, 3, "#bb7436"));
    // 洋梨型ガラス管
    const glass = [[5, 27], [16, 27], [24, 23], [33, 15], [43, 10], [51, 11], [57, 17], [59, 27], [57, 37], [51, 43], [43, 44], [33, 40], [24, 34], [16, 33], [5, 33]];
    part(() => poly(glass, ["#3a5478", "#476690", "#5a7ea8", "#7a9cc4", "#a4c4e4"]), "#1c2c4c");
    // 端面の蛍光面と十字の影
    const green = glow > 0.6 ? ["#8cf04c", "#bcff6c", "#eaffa8"] : glow > 0.25 ? ["#62c83c", "#92ec54", "#c8ff84"] : ["#409430", "#64bc40", "#94dc60"];
    part(() => ell(49, 27, 8, 15, green), "#2c6c34");
    const sh = "#173822";
    poly([[48, 27], [44, 17], [54, 17], [50, 27], [54, 37], [44, 37]], sh);
    poly([[49, 26], [42, 22], [42, 32], [49, 28], [56, 32], [56, 22]], sh);
    // 電子線
    for (const [ty, y0] of [[16, 28], [22, 29], [34, 31], [39, 32]]) {
      for (let x = 13; x < 45; x++) {
        const u = (x - 13) / 32;
        const k = (x - f * 1.5 + 480) % 9;
        if (k < 4) px(x, y0 + (ty - y0) * u * (x < 24 ? 0.7 : 1), k < 2 ? "#f4ffb0" : "#b4e858");
      }
    }
    // 陰極と端子
    part(() => { rect(10, 25, 3, 11, "#c8d0e4"); rect(10, 25, 1, 11, "#f8fbff"); });
    seg(5, 30, 10, 30, "#7c86a4");
    part(() => { cyl(5, 26, 33, 2.6, 0, ["#6e4410", "#a06c18", "#d09c28", "#f4cc4c", "#fff0a4"]); });
    // 銀の十字板
    part(() => { rect(31, 34, 2, 7, "#8c96b4"); });
    part(() => {
      poly([[24, 17], [38, 17], [32, 27], [30, 27]], "#f4f8ff");
      poly([[21, 21], [30, 27], [30, 29], [21, 35]], "#c4cce0");
      poly([[41, 21], [41, 35], [32, 29], [32, 27]], "#98a2c0");
      poly([[30, 29], [32, 29], [38, 39], [24, 39]], "#6c7698");
      rect(29, 26, 5, 5, "#e4eaf8");
    }, "#141830");
    seg(25, 18, 36, 18, W); seg(22, 23, 22, 33, "#eef4ff");
    px(31, 28, "#6c7698"); px(30, 27, W);
    // ガラスの反射
    path([[25, 24], [34, 17], [42, 13]], "#e8f6ff"); path([[36, 14], [44, 12], [49, 13]], W);
    seg(8, 28, 16, 28, "#d0e6fc"); path([[33, 39], [43, 42], [50, 41]], "#c0dcf4");
    if (glow > 0.55) after(() => part(() => {
      for (const [x, y, dx, dy] of [[60, 16, 1, -1], [62, 27, 1, 0], [60, 38, 1, 1]]) seg(x, y, x + dx * 2, y + dy * 2, "#b8ff60");
    }, "#3c7c34", true));
    twinkle(f, 10, 17, 14, "#c8ff84", "#2c6c34");
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sci_crookes_maltese_cross_16bit;
},
function(){
const terr_peat_bog_boardwalk_16bit = (() => {
  // 湿原の上を渡る素朴な木道タイル　12fps・48コマ
  const PAD = 3, N = 68 + PAD * 2, TAU = Math.PI * 2, K = "#251728", W = "#fffdf5";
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
    // 泥炭の断面
    part(() => poly([[6, 46], [61, 46], [61, 57], [56, 61], [47, 59], [38, 62], [27, 60], [17, 62], [6, 58]], ["#24120e", "#3a1e14", "#54301c", "#6c4224"]));
    for (let i = 0; i < 34; i++) px(8 + (i * 23) % 52, 50 + (i * 7) % 9, i % 3 ? "#8a5c30" : "#1c0e0a");
    path([[7, 53], [18, 54], [30, 52], [44, 55], [60, 52]], "#7c4c28");
    // 苔の上面
    part(() => poly([[12, 11], [55, 11], [61, 46], [6, 46]], ["#1c4c28", "#24602e", "#2e7434", "#3e8a38"]));
    for (let i = 0; i < 150; i++) {
      const x = 9 + (i * 29) % 50, y = 13 + (i * 13) % 32;
      px(x, y, i % 4 === 0 ? "#8cc04c" : i % 4 === 1 ? "#1a4224" : "#5aa03e");
      if (i % 5 === 0) px(x + 1, y, "#6cae42");
    }
    for (let x = 6; x <= 61; x++) { const h = 1 + ((x * 7) % 5 > 2 ? 2 : (x * 3) % 2); rect(x, 46, 1, h, h > 1 ? "#3e8a38" : "#6cae42"); }
    // 水溜まり
    for (const [x, y, rx, ry, ph] of [[15, 34, 7, 4, 0], [53, 22, 5, 3, 12]]) {
      ell(x, y, rx + 1, ry + 1, "#123420");
      ell(x, y, rx, ry, ["#1c4a6c", "#2c6c90", "#4c98b4", "#90d0dc"]);
      const k = (f + ph) % 24;
      if (k < 16) arc(x + 1, y, 1 + k / 4, 0.5 + k / 8, 0, TAU, "#b4e8f0");
      seg(x - rx + 2, y - 1, x - rx + 4, y - 1, "#e8fcff");
    }
    // 二列の濡れた木板
    for (const [t0, t1, b0, b1, ph] of [[24, 32, 21, 32, 0], [35, 43, 35, 46, 1]]) {
      const L = y => t0 + (b0 - t0) * (y - 10) / 38, R = y => t1 + (b1 - t1) * (y - 10) / 38;
      part(() => poly([[t0, 10], [t1, 10], [b1, 48], [b0, 48]], ["#57443c", "#6e584a", "#86705c", "#9c8870"]), "#241610");
      part(() => poly([[b0, 49], [b1, 49], [b1, 51], [b0, 51]], "#47342c"), "#241610");
      for (let y = 16 + ph * 4; y < 47; y += 9) {
        seg(L(y), y, R(y), y, "#2e1e18"); seg(L(y) + 1, y + 1, R(y) - 1, y + 1, "#bcae98");
        px(L(y) + 2, y + 3, "#3a2a24"); px(R(y) - 2, y - 2, "#3a2a24");
      }
      for (let y = 12; y < 46; y += 9) seg(L(y) + 3 + ph, y, L(y) + 3 + ph, y + 3, "#5c4a3e");
      const s = (f + ph * 24) % 48;
      const y = 12 + s * 0.7;
      seg(R(y) - 4, y, R(y) - 3, y + 1, "#eef6f8"); px(R(y) - 2, y + 2, "#c8dce4");
    }
    // 白い小花
    for (const [x, y] of [[13, 19], [18, 24], [10, 43], [53, 34], [56, 41], [49, 14], [17, 13], [50, 44]]) {
      px(x, y + 1, "#1a4224"); px(x, y + 2, "#1a4224");
      px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, "#dce4f0"); px(x, y, "#ffd23c");
    }
    // そよぐ草穂
    after(() => {
      for (const [bx, by, h, ph] of [[9, 28, 13, 0], [58, 33, 14, 2], [18, 46, 11, 4], [54, 47, 10, 1]]) {
        const s = Math.sin(f * TAU / 24 + ph) * 2.4;
        part(() => {
          for (let k = -1; k <= 1; k++) {
            const tx = bx + k * 4 + s, ty = by - h + Math.abs(k) * 3;
            path([[bx + k, by], [bx + k * 2 + s * 0.4, by - h * 0.6], [tx, ty]], k ? "#8cbc44" : "#b8dc60");
            rect(Math.round(tx), Math.round(ty) - 2, 2, 3, "#e8c470");
          }
        }, "#14301c", true);
      }
    });
    twinkle(f, 4, 16, 33, "#e8fcff", "#2c6c90");
    twinkle(f, 28, 52, 21, "#e8fcff", "#2c6c90");
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return terr_peat_bog_boardwalk_16bit;
}
]);
