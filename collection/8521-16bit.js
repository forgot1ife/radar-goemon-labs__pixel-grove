window.pixelBatch("8521-16bit",[
function(){
const gui_boss_phase_gems_16bit = (() => {
  // 強敵の残り段階を示す三連の紅玉マークUI　12fps・48コマ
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
    const IRON = ["#1c1a2c", "#2e2c44", "#474660", "#666884", "#9698b4"];
    // 両端の角飾り
    for (const d of [-1, 1]) {
      const X = v => 34 + d * v;
      part(() => poly([[X(23), 23], [X(30), 10], [X(28), 21], [X(31), 27], [X(26), 30]], IRON));
      part(() => poly([[X(23), 45], [X(30), 58], [X(28), 47], [X(31), 41], [X(26), 38]], IRON));
    }
    // 鉄枠プレート
    part(() => poly([[9, 19], [59, 19], [64, 27], [64, 41], [59, 49], [9, 49], [4, 41], [4, 27]], IRON));
    part(() => poly([[11, 23], [57, 23], [60, 28], [60, 40], [57, 45], [11, 45], [8, 40], [8, 28]], ["#0c0812", "#161020", "#22182c"]), "#8c8eac");
    seg(10, 20, 57, 20, "#b8bcd8"); seg(10, 47, 57, 47, "#2e2c44");
    for (const [x, y] of [[8, 25], [59, 25], [8, 42], [59, 42], [25, 21], [42, 21], [25, 46], [42, 46]]) { px(x, y, "#e8ecfc"); px(x + 1, y, "#9698b4"); px(x, y + 1, "#9698b4"); px(x + 1, y + 1, "#1c1a2c"); }
    // 上下の中央紋
    part(() => poly([[28, 18], [34, 10], [40, 18], [34, 22]], ["#6e4410", "#a06c18", "#d09c28", "#f4cc4c", "#fff0a4"]));
    part(() => poly([[29, 50], [34, 57], [39, 50], [34, 47]], ["#6e4410", "#a06c18", "#d09c28", "#f4cc4c"]));
    const pulse = 0.5 - 0.5 * Math.cos(f * TAU / 16);
    ell(34, 16, 2, 2, pulse > 0.5 ? ["#d42830", "#ff6450", "#ffd0c0"] : ["#8c101c", "#d42830", "#ff6450"]);
    // 三連の紅玉
    [18, 34, 50].forEach((x, i) => {
      const hot = i === 2 && pulse > 0.55;
      const y = 34;
      part(() => poly([[x, y - 11], [x + 8, y], [x, y + 11], [x - 8, y]], ["#6e4410", "#a06c18", "#d09c28", "#f4cc4c"]));
      const c = hot ? ["#e8202c", "#ff4c40", "#ff8c6c", "#ffd4c4"] : ["#5c0414", "#94081c", "#cc1428", "#f4384c"];
      part(() => poly([[x, y - 8], [x + 6, y], [x, y + 8], [x - 6, y]], c[1]), "#2c0410");
      poly([[x, y - 8], [x - 6, y], [x - 3, y], [x, y - 4]], c[3]);
      poly([[x, y - 8], [x + 6, y], [x + 3, y], [x, y - 4]], c[2]);
      poly([[x, y + 8], [x + 6, y], [x + 3, y], [x, y + 4]], c[0]);
      poly([[x, y - 4], [x + 3, y], [x, y + 4], [x - 3, y]], c[2]);
      px(x - 2, y - 2, W); px(x - 3, y - 1, W); px(x - 2, y - 1, "#ffd4c4"); px(x + 1, y + 3, c[3]);
      const g1 = (f - i * 6 + 48) % 48;
      if (g1 < 8) { const s = y - 6 + g1 * 1.6; const w = Math.max(0, 5 - Math.abs(s - y) * 0.7); seg(x - w, s + 1, x + w, s - 1, "#ffc0b0"); }
    });
    if (pulse > 0.55) after(() => {
      const r = 11 + Math.round((pulse - 0.55) * 6);
      for (const [dx, dy] of [[-0.75, -0.95], [0.75, -0.95], [-0.75, 0.95], [0.75, 0.95], [0.98, 0]]) {
        part(() => seg(50 + dx * r * 0.85, 34 + dy * r, 50 + dx * (r + 1.5), 34 + dy * (r + 2.5), "#ff4438"), "#5c0414", true);
      }
      star(48, 31, pulse > 0.85 ? 4 : 2, "#ffd4c4", "#a8101c");
    });
    twinkle(f, 30, 14, 14, "#f0f4ff", "#474660");
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return gui_boss_phase_gems_16bit;
},
function(){
const veh_airport_pushback_tug_16bit = (() => {
  // 旅客機を押し出す黄色いプッシュバック車　12fps・48コマ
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
    const YEL = ["#8c5c08", "#c48c0c", "#ecb814", "#ffd830", "#fff088"];
    const bob = f % 8 < 4 ? 0 : 1;
    // 牽引バー
    part(() => { cap(4, 47, 20, 45, 1.8, 1.8, ["#3c3856", "#7c84a0", "#c8d0e8"]); });
    part(() => { arc(6, 47, 2.6, 2.6, 0, TAU, "#aab2cc", 1); rect(14, 43, 3, 6, "#e43438"); });
    // 車体
    part(() => {
      poly([[14, 36 + bob], [18, 31 + bob], [34, 30 + bob], [38, 17 + bob], [53, 17 + bob], [56, 30 + bob], [62, 33 + bob], [63, 48 + bob], [59, 51 + bob], [18, 51 + bob], [13, 46 + bob]], YEL);
    });
    seg(19, 32 + bob, 33, 31 + bob, "#fff8b0"); seg(39, 18 + bob, 52, 18 + bob, "#fff8b0");
    // 運転席の窓
    part(() => poly([[39, 20 + bob], [51, 20 + bob], [53, 30 + bob], [36, 30 + bob]], ["#14406c", "#2468a0", "#3c94cc", "#8cd4f4"]));
    seg(46, 20 + bob, 46, 29 + bob, "#8c5c08");
    seg(40, 27 + bob, 43, 22 + bob, "#e8fbff"); seg(42, 28 + bob, 44, 25 + bob, "#e8fbff");
    // 腰の縞帯と灯火
    for (let x = 16; x < 62; x++) for (let y = 40; y < 43; y++) px(x, y + bob, (x + y) % 8 < 4 ? "#2c2438" : "#ffe044");
    seg(15, 39 + bob, 61, 39 + bob, "#8c5c08");
    part(() => ell(17, 36 + bob, 2.2, 2.2, ["#e8a020", "#fff0a0", "#ffffff"]));
    rect(60, 35 + bob, 2, 4, "#e43438"); px(60, 35 + bob, "#ff9c80");
    for (let y = 33; y < 38; y += 2) seg(23, y + bob, 31, y + bob, "#a8700c");
    seg(56, 32 + bob, 56, 38 + bob, "#8c5c08"); seg(57, 33 + bob, 57, 37 + bob, "#fff088");
    // 太い車輪
    for (const x of [25, 51]) {
      part(() => ell(x, 50, 10.5, 10.5, ["#14101c", "#221e30", "#38344c", "#504c68"]));
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12 - f * TAU / 48;
        seg(x + Math.cos(a) * 8.6, 50 + Math.sin(a) * 8.6, x + Math.cos(a) * 10.2, 50 + Math.sin(a) * 10.2, "#706c8c");
      }
      part(() => ell(x, 50, 5.5, 5.5, ["#5c6480", "#949cb8", "#ccd4e8", "#f4f8ff"]));
      for (let k = 0; k < 4; k++) {
        const a = k * TAU / 4 - f * TAU / 24;
        seg(x, 50, x + Math.cos(a) * 4, 50 + Math.sin(a) * 4, "#4c546c");
      }
      ell(x, 50, 1.6, 1.6, "#ffd830");
      part(() => arc(x, 50, 12, 12, Math.PI * 1.08, Math.PI * 1.92, "#c48c0c", 2));
    }
    // 青い回転灯
    const ph = Math.floor(f / 3) % 4;
    part(() => rect(21, 27 + bob, 9, 4, "#4c546c"));
    part(() => { ell(25, 24 + bob, 4, 4, ["#0c3c9c", "#1c68e0", "#3c9cff", "#b0e4ff"]); rect(21, 26 + bob, 9, 2, "#1c68e0"); });
    rect(22 + ph * 2, 22 + bob, 2, 5, "#e8fbff");
    after(() => {
      const d = ph < 2 ? -1 : 1, len = ph % 2 ? 9 : 6;
      for (const dy of [-0.5, 0.1]) part(() => seg(25 + d * 7, 24 + bob + dy * 7, 25 + d * len * 1.4, 24 + bob + dy * len * 1.6, "#4cb4ff"), "#0c3c9c", true);
      part(() => seg(25, 17 + bob, 25, 15 + bob - ph % 2 * 2, "#4cb4ff"), "#0c3c9c", true);
      for (const off of [0, 8]) {
        const k = (f + off) % 16;
        if (k < 11) ell(61 - k * 0.1, 56 - k * 0.6, 1 + k * 0.15, 1 + k * 0.15, k < 6 ? "#c4c8dc" : "#e0e4f0");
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
return veh_airport_pushback_tug_16bit;
},
function(){
const bld_wooden_beehouse_alpine_16bit = (() => {
  // 色分け巣箱の入口が並ぶアルプスの養蜂館　12fps・48コマ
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
    const WOOD = ["#4c2814", "#6c3c1c", "#8c5428", "#b07438", "#d09850"];
    // 石積みの基礎
    part(() => poly([[10, 54], [58, 54], [60, 62], [8, 62]], ["#5c586c", "#847e90", "#aaa4b0", "#d0ccd0"]));
    for (let x = 14; x < 58; x += 8) { seg(x, 55, x, 58, "#54506a"); seg(x + 4, 58, x + 4, 61, "#54506a"); }
    seg(10, 58, 58, 58, "#54506a");
    // 壁
    part(() => poly([[11, 29], [34, 14], [57, 29], [57, 54], [11, 54]], WOOD));
    for (let y = 27; y < 54; y += 4) seg(13, y, 55, y, "#6c3c1c");
    // 屋根窓
    part(() => ell(34, 23, 3.4, 3.4, ["#c48c2c", "#ffd86c", "#fff4b4"]), "#3c1c0c");
    seg(31, 23, 37, 23, "#6c3c1c"); seg(34, 20, 34, 26, "#6c3c1c");
    // 色分け巣箱パネル
    const HUE = [["#a81c28", "#e43c38", "#ff8470"], ["#1c50a0", "#2c7cd4", "#6cbcff"], ["#b4840c", "#f0c020", "#fff080"], ["#aab0cc", "#e4e8f8", "#ffffff"]];
    part(() => rect(14, 29, 40, 24, "#4c2814"));
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const h = HUE[(c + r * 2 + (r === 2 ? 1 : 0)) % 4], x = 15 + c * 10, y = 30 + r * 8;
        rect(x, y, 8, 6, h[1]); seg(x, y, x + 7, y, h[2]); seg(x, y, x, y + 5, h[2]); seg(x + 1, y + 5, x + 7, y + 5, h[0]);
        seg(x + 2, y + 3, x + 5, y + 3, "#24100c"); seg(x + 1, y + 4, x + 6, y + 4, "#d09850");
        px(x + 6, y + 1, h[0]);
      }
    }
    // 大屋根
    for (const d of [-1, 1]) {
      const X = v => 34 + d * v;
      part(() => poly([[X(0), 7], [X(29), 27], [X(29), 32], [X(0), 13]], ["#5c1c18", "#8c2c20", "#b84430", "#dc6440"]));
      path([[X(1), 8], [X(28), 27]], "#f8946c");
      for (let v = 5; v < 28; v += 5) seg(X(v), 7 + v * 0.69, X(v), 12 + v * 0.66, "#5c1c18");
    }
    part(() => { rect(10, 53, 48, 3, "#b07438"); });
    seg(11, 53, 56, 53, "#f0bc6c");
    // 風見
    const a = Math.sin(f * TAU / 48) * 0.9 + 0.2;
    const w = Math.cos(a) * 9;
    seg(34, 3, 34, 9, "#4c4868", 1);
    part(() => {
      seg(34 - w, 4, 34 + w, 4, "#e8b828");
      poly([[34 + w, 2], [34 + w + Math.sign(w) * 3, 4], [34 + w, 6]], "#ffd848");
      poly([[34 - w, 4], [34 - w - 3, 2], [34 - w - 1, 4], [34 - w - 3, 6]], "#e43c38");
      px(34, 3, "#fff4b4");
    }, "#3c2408", true);
    // 出入りする蜜蜂
    after(() => {
      const bees = [[19, 33, 8, 18, 0], [49, 41, 61, 30, 12], [29, 49, 8, 49, 24], [39, 33, 61, 50, 36]];
      for (const [hx, hy, ax, ay, ph] of bees) {
        const k = (f + ph) % 48;
        const u = k < 24 ? k / 24 : 1 - (k - 24) / 24;
        const x = hx + (ax - hx) * u + Math.sin(k * TAU / 12) * 2 * u, y = hy + (ay - hy) * u + Math.cos(k * TAU / 8) * 2 * u;
        part(() => { rect(x - 1, y, 4, 3, "#ffd020"); seg(x, y, x, y + 2, "#2c1808"); seg(x + 2, y, x + 2, y + 2, "#2c1808"); }, K, true);
        if (f % 4 < 2) part(() => { rect(x, y - 2, 2, 2, "#e8f8ff"); }, "#5c84b0", true);
        else part(() => { rect(x + 1, y - 1, 2, 1, "#e8f8ff"); }, "#5c84b0", true);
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
return bld_wooden_beehouse_alpine_16bit;
},
function(){
const eq_origami_crane_bow_16bit = (() => {
  // 折り鶴の翼が弓幹を成す和紙と竹の霊弓　12fps・48コマ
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
    const BAM = ["#8c9450", "#bcc474", "#e4e8a4", "#fbffd4"];
    const s = Math.sin(f * TAU / 48), flap = Math.sin(f * TAU / 24) * 2.2;
    // 弓弦
    path([[23, 6], [12, 34], [23, 62]], "#e8ecfc");
    path([[24, 7], [13, 34], [24, 61]], "#8c90b4");
    // 竹の弓幹
    part(() => {
      const p = [[21, 5], [27, 6], [36, 10], [44, 18], [48, 27], [46, 34], [48, 41], [44, 50], [36, 58], [27, 62], [21, 63]];
      for (let i = 1; i < p.length; i++) cap(...p[i - 1], ...p[i], 2.3, 2.3, BAM);
      for (const [x, y] of [[34, 9], [47, 24], [47, 44], [34, 59]]) { seg(x - 2, y + 2, x + 2, y - 2, "#6c7438"); }
    }, "#2c3018");
    for (const [x, y] of [[22, 6], [22, 62]]) part(() => ell(x, y, 2.6, 2.4, ["#8c101c", "#d42830", "#ff6450"]));
    // 折り紙の翼
    const wing = (d, c, lift, len) => {
      const Y = v => 34 + d * v;
      const tip = [59 + lift * 0.3, Y(24 + lift) ];
      part(() => poly([[44, Y(4)], [47, Y(14)], tip, [52, Y(9)]], c[1]));
      poly([[46, Y(7)], [47, Y(14)], tip], c[0]);
      poly([[46, Y(6)], tip, [52, Y(9)]], c[2]);
      part(() => poly([[45, Y(3)], [58 + len, Y(8 + lift * 0.6)], [62, Y(16 + lift)], [51, Y(10)]], c[2]));
      poly([[47, Y(5)], [60, Y(14 + lift)], [51, Y(10)]], c[1]);
      path([[45, Y(4)], tip], c[0]);
    };
    wing(-1, ["#8c101c", "#d42830", "#ff7460"], flap, 3);
    wing(1, ["#a4a8c8", "#e0e4f4", "#ffffff"], flap, 3);
    // 鶴の首と尾
    part(() => poly([[46, 30], [54, 26], [57, 18 - flap * 0.5], [58, 24], [55, 31], [48, 34]], ["#a4a8c8", "#e0e4f4", "#ffffff"]));
    part(() => poly([[57, 18 - flap * 0.5], [62, 21 - flap * 0.5], [57, 21]], "#d42830"));
    part(() => poly([[46, 37], [61, 46 + flap * 0.6], [50, 41], [47, 41]], ["#8c101c", "#d42830", "#ff7460"]));
    // 握り
    part(() => { rect(43, 29, 7, 11, "#7c2c8c"); });
    for (let y = 30; y < 40; y += 3) { seg(43, y + 1, 49, y - 1 + 1, "#f4cc4c"); }
    // 金の光矢
    const g1 = f % 12 < 6;
    part(() => {
      rect(8, 33, 47, 3, "#ffc828");
      seg(9, 33, 54, 33, "#fff6a8"); seg(9, 35, 54, 35, "#d89410");
    }, "#8c5408");
    part(() => { poly([[53, 29], [64, 34], [53, 40], [56, 34]], ["#d89410", "#ffc828", "#ffe870", "#fffce0"]); }, "#8c5408");
    for (const d of [-1, 1]) part(() => poly([[7, 34], [4, 34 + d * 7], [11, 34 + d * 6], [17, 34 + d * 1]], d < 0 ? ["#e4a418", "#ffd848", "#fff6a8"] : ["#b47c10", "#e4a418", "#ffd848"]), "#8c5408");
    for (let k = 0; k < 3; k++) px(15 + ((f * 2 + k * 16) % 46), 34, "#ffffff");
    after(() => {
      for (let k = 0; k < 4; k++) {
        const u = ((f + k * 12) % 48) / 48;
        const x = 40 - u * 30, y = 34 + (k % 2 ? 1 : -1) * (4 + u * 8 + s);
        if (u < 0.85) part(() => rect(x, y, u < 0.45 ? 2 : 1, u < 0.45 ? 2 : 1, "#ffd848"), "#a86c10", true);
      }
      const t = f % 24;
      star(60, 34, t < 12 ? [1, 2, 3, 4, 4, 3, 3, 2, 2, 1, 1, 1][t] : 1, "#ffe870");
    });
  }

  return function(frame = 0) {
    main.fill(0); later.length = 0; g = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return eq_origami_crane_bow_16bit;
},
function(){
const nat_snow_plant_crimson_16bit = (() => {
  // 雪解けの森から突き出る真っ赤なユキノハナ　12fps・48コマ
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
    const CR = ["#6c0414", "#a4081c", "#dc1c28", "#ff483c", "#ff9478"];
    const SNOW = ["#8c9cc8", "#b4c4e4", "#d8e4f8", "#eef4ff", "#ffffff"];
    // 落ち葉の積もる地面と残雪
    part(() => ell(34, 56, 28, 6.5, ["#2c180c", "#4c2c14", "#6c4420", "#8c5c2c"]));
    part(() => { ell(16, 53, 12, 6, SNOW); ell(10, 55, 6, 4, SNOW); });
    part(() => { ell(51, 54, 11, 5.6, SNOW); ell(58, 56, 5, 3.6, SNOW); });
    // 花茎
    part(() => cap(34, 52, 34, 24, 7.5, 5, CR));
    // 下の鱗片
    const bract = (x, y, tx, ty, w) => {
      part(() => {
        const mx = (x + tx) / 2 + (tx - x) * 0.25, my = (y + ty) / 2 + 2;
        poly([[x - w, y], [mx - 2, my - 3], [tx, ty], [mx + 1, my + 1], [x + w, y + 2]], tx < x ? [CR[2], CR[3], CR[4]] : [CR[1], CR[2], CR[3]]);
      }, "#48000c");
      seg(x, y, tx, ty, CR[4]);
    };
    const sw = Math.sin(f * TAU / 48) * 0.8;
    bract(29, 50, 19 + sw, 37, 3); bract(39, 49, 49 - sw, 36, 3);
    bract(30, 42, 21 + sw, 28, 2.6); bract(38, 40, 47 - sw, 27, 2.6);
    // 炎形の鱗片（先は上外へ反る）
    const scale = (x, y, d, w, h, light) => {
      const tip = [x + d * (w + 1) + sw * (d || 1), y - h];
      part(() => poly([[x - w * 0.8, y - 1], [x - w * 0.6, y - h * 0.5], tip, [x + w * 0.75, y - h * 0.45], [x + w * 0.8, y], [x, y + 3]], light ? [CR[2], CR[3], CR[4]] : [CR[1], CR[2], CR[3]]), "#48000c");
      path([[x, y], [x + d * w * 0.4, y - h * 0.5], tip], "#ff9c80");
      px(tip[0], tip[1], "#ffd8c0");
    };
    // 下向きの小さな鐘花
    const bell = (x, y) => {
      part(() => {
        poly([[x - 2, y - 2], [x + 2, y - 2], [x + 3, y + 3], [x + 4, y + 4], [x - 4, y + 4], [x - 3, y + 3]], [CR[2], CR[3], CR[4]]);
      }, "#48000c");
      seg(x - 2, y + 4, x + 2, y + 4, "#ffc0a8");
      seg(x - 2, y - 1, x - 2, y + 1, "#ffd0c0");
    };
    scale(34, 17, 0, 3.6, 11, true);
    scale(31, 21, -1, 4, 10, false); scale(37, 21, 1, 4, 10, false);
    scale(34, 26, 0, 4.4, 10, true);
    scale(29, 30, -1, 4.6, 11, true); scale(39, 29, 1, 4.6, 11, false);
    bell(34, 26);
    scale(34, 36, 0, 4.6, 9, false);
    scale(28, 40, -1, 5, 11, true); scale(40, 39, 1, 5, 11, false);
    bell(30, 33); bell(39, 34);
    scale(34, 45, 0, 4.8, 9, true);
    scale(28, 49, -1, 5, 11, false); scale(40, 48, 1, 5, 11, true);
    bell(34, 43);
    scale(32, 54, -1, 4.4, 9, true); scale(37, 53, 1, 4.4, 9, false);
    bell(28, 46); bell(40, 45);
    // 手前の鱗片と雪
    bract(31, 54, 23, 44, 2.4); bract(38, 54, 46, 45, 2.4);
    part(() => { ell(24, 57, 8, 4, SNOW); ell(43, 58, 9, 3.6, SNOW); ell(34, 59, 6, 2.6, SNOW); });
    // 針葉樹の落葉
    for (const [x0, y0, x1, y1] of [[7, 58, 16, 61], [12, 61, 19, 56], [47, 61, 57, 58], [52, 60, 56, 62], [27, 61, 34, 58], [14, 50, 19, 52], [50, 51, 55, 49]]) {
      seg(x0, y0, x1, y1, "#8c5420"); px(x0 + 1, y0, "#c48438");
    }
    // 瑞々しい光の移動
    const k = f % 48;
    if (k < 30) { const y = 46 - k * 1.2; px(31, y, "#ffe8e0"); px(31, y - 1, "#ffe8e0"); px(32, y - 2, "#ffb4a4"); }
    // きらめく雪粒
    twinkle(f, 0, 12, 50, "#d8f0ff", "#4c64a8");
    twinkle(f, 12, 55, 22, "#d8f0ff", "#4c64a8");
    twinkle(f, 24, 14, 20, "#d8f0ff", "#4c64a8");
    twinkle(f, 36, 53, 51, "#d8f0ff", "#4c64a8");
    after(() => {
      for (const [x, y0, ph] of [[9, 8, 0], [20, 6, 30], [48, 5, 14], [59, 12, 40], [56, 30, 6], [11, 30, 22]]) {
        const t = (f + ph) % 48;
        part(() => px(x + Math.sin(t * TAU / 24) * 2, y0 + t * 0.35, "#ffffff"), "#7c8cc0", true);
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
return nat_snow_plant_crimson_16bit;
},
function(){
const mon_music_box_fox_16bit = (() => {
  // オルゴール狐　12fps・48コマ
  const N = 72, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const POR = ["#8a86b4", "#b3b4d6", "#d6d9ee", "#f0f1fc", "#ffffff"];
  const GOLD = ["#8a4f14", "#c27f1c", "#eeb32e", "#ffdc5e", "#fff5ae"];
  const bob = Math.round(sn(f, 24) * 0.7);
  // 尻尾と金のぜんまい鍵
  part(() => { cap(26, 54, 14, 52, 5, 6, POR); cap(14, 52, 13, 42, 6, 3, POR); });
  const w = Math.cos(f / 24 * TAU), a = Math.abs(w);
  part(() => cap(13, 42, 13, 33, 1.6, 1.6, GOLD));
  part(() => {
    for (const s of [-1, 1]) {
      const cx = 13 + s * (1.5 + a * 4);
      area(cx - 7, 21, cx + 7, 35, (x, y) => {
        const u = (x - cx) / (1.6 + a * 3.6), v = (y - 28) / 6.3, d = u * u + v * v;
        if (d > 1 || (a > 0.35 && d < 0.2)) return null;
        return ink(GOLD, 0.6 - u * 0.25 - v * 0.35, x, y);
      });
    }
    ell(13, 29, 2.2, 3, GOLD);
  });
  part(() => ell(13, 36, 3.5, 1.5, GOLD));
  // 胴体
  part(() => ell(33, 49, 13, 11, POR));
  part(() => ell(27, 54, 8, 7, POR));
  part(() => ell(25, 59, 6, 2.5, POR));
  part(() => { cap(41, 47, 41, 59, 3.5, 3, POR); ell(42, 59, 4, 2.3, POR); });
  part(() => { cap(49, 46, 49, 59, 3.5, 3, POR); ell(50, 59, 4, 2.3, POR); });
  // 背中の音盤櫛（透けて見える窓）
  part(() => ell(30, 47, 8, 6, "#3b3463"), "#c27f1c");
  const hit = Math.floor(f / 4) % 6;
  for (let i = 0; i < 6; i++) {
    const x = 24 + i * 2.4, h = 9 - i, on = i === hit;
    rect(x, 43 + (on ? 1 : 0), 1, h, on ? "#ffffff" : "#c9d3ea");
    px(x, 43 + h + (on ? 1 : 0), "#7d88ac");
  }
  rect(23, 42, 15, 1, "#eeb32e");
  // 頭
  oy = bob;
  part(() => { poly([[34, 27], [34, 9], [46, 20]], POR); });
  poly([[36, 22], [36, 14], [42, 20]], "#ff9fb2");
  part(() => { poly([[47, 20], [58, 8], [59, 27]], POR); });
  poly([[50, 20], [56, 13], [56, 23]], "#ff9fb2");
  part(() => {
    ell(46, 29, 13, 11, POR);
    poly([[50, 28], [62, 34], [61, 36], [50, 40]], POR);
    poly([[33, 29], [31, 37], [39, 37]], POR);
  });
  rect(60, 33, 3, 3, K); px(60, 33, "#8a86b4");
  path([[56, 38], [59, 37]], "#8a86b4");
  const blink = f % 48 >= 30 && f % 48 < 34;
  for (const ex of [42, 52]) {
    if (blink) { path([[ex - 1, 29], [ex, 30], [ex + 1, 30], [ex + 2, 29]], K); continue; }
    rect(ex, 26, 3, 5, K); px(ex, 27, W); px(ex, 26, "#3b6fd0"); px(ex + 2, 30, "#6aa6ff");
  }
  rect(37, 33, 4, 2, "#ffb3c1"); rect(55, 33, 3, 2, "#ffb3c1");
  // 額の藍の文様
  path([[48, 19], [48, 23]], "#4a6fd0"); px(46, 21, "#4a6fd0"); px(50, 21, "#4a6fd0"); px(48, 24, "#eeb32e");
  oy = 0;
  // 金の首輪と鈴
  part(() => { path([[37, 39], [42, 41], [49, 41], [54, 39]], "#d2323e", 2); });
  part(() => ell(46, 44, 2.8, 2.8, GOLD));
  px(46, 45, K); px(46, 46, K);
  // 音符の粒
  for (let k = 0; k < 2; k++) {
    const t = (f + k * 24) % 48, y = 21 - Math.floor(t * 0.28), x = 10 + k * 13 + Math.round(sn(t, 24) * 2);
    if (t > 42) continue;
    const c = k ? "#ffdc5e" : "#ffc02e";
    dot(x, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x + 1, y - 1, c);
    dot(x + 2, y - 2, c); dot(x + 2, y - 3, c); dot(x + 2, y - 4, c); dot(x + 2, y - 5, c); dot(x + 3, y - 4, c);
  }
  twinkle(f, 12, 30, 45, "#bfe4ff");
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return mon_music_box_fox_16bit;
},
function(){
const char_washi_paper_maker_16bit = (() => {
  // 紙漉き職人　12fps・48コマ
  const N = 72, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const SKIN = ["#c9705a", "#ee9f7c", "#ffc7a2", "#ffdfc4"];
  const NAVY = ["#16204a", "#22336c", "#324a92", "#4c6cbc"];
  const WOOD = ["#6a3218", "#99502a", "#c57a3c", "#e6a860", "#f9d08c"];
  const WATER = ["#2d6fae", "#4a9cd4", "#7cc8ea", "#bdeaf8"];
  const s = sn(f, 24), dx = Math.round(s * 2), tl = Math.round(Math.cos(f / 24 * TAU) * 1.6);
  const bob = Math.round(Math.max(0, s));
  // 体
  part(() => poly([[25, 25 + bob], [43, 25 + bob], [50, 32 + bob], [49, 46], [19, 46], [18, 32 + bob]], NAVY));
  path([[29, 25 + bob], [34, 33 + bob], [39, 25 + bob]], "#e8ecff", 1);
  path([[34, 33 + bob], [34, 40]], "#16204a");
  // 頭
  ox = Math.round(s * 0.8); oy = bob;
  part(() => ell(34, 17, 11, 10, SKIN));
  part(() => {
    poly([[22, 16], [23, 9], [28, 5], [38, 4], [45, 8], [46, 17], [43, 13], [38, 11], [30, 11], [25, 13]], ["#1c1020", "#33202c", "#4e3440"]);
  });
  part(() => rect(23, 10, 23, 3, ["#c9d0e8", "#eef1fc", "#ffffff"]));
  part(() => { poly([[45, 11], [51, 7], [50, 12]], "#eef1fc"); poly([[45, 12], [52, 15], [47, 16]], "#c9d0e8"); ell(45, 11.5, 1.6, 1.6, "#ffffff"); });
  rect(32, 10, 4, 3, "#324a92");
  for (const ex of [28, 37]) path([[ex, 18], [ex + 1, 17], [ex + 2, 17], [ex + 3, 18]], K);
  rect(26, 20, 3, 2, "#ff8f86"); rect(40, 20, 3, 2, "#ff8f86");
  poly([[31, 21], [38, 21], [36, 24], [33, 24]], "#8c2440");
  rect(32, 21, 5, 1, W);
  ox = 0; oy = 0;
  // 水桶（漉き舟）
  part(() => poly([[10, 40], [58, 40], [63, 51], [5, 51]], WOOD));
  part(() => poly([[12, 42], [56, 42], [59, 49], [9, 49]], (x, y) => WATER[(Math.round(x + y * 2 - f * 0.5) % 12 + 12) % 12 < 2 ? 3 : y < 44 ? 0 : y < 47 ? 1 : 2]));
  // 簀桁
  const lx = 17 + dx, rx = 51 + dx;
  part(() => poly([[lx, 37 - tl], [rx, 37 + tl], [rx + 4, 48 + tl], [lx - 4, 48 - tl]], WOOD));
  part(() => poly([[lx + 2, 39 - tl], [rx - 2, 39 + tl], [rx + 1, 46 + tl], [lx - 1, 46 - tl]], (x, y) => {
    if ((x - dx) % 4 === 0) return "#d9e4f2";
    return y < 41 ? "#eef4ff" : "#ffffff";
  }), "#99502a");
  // 腕と手
  part(() => cap(21, 31 + bob, lx - 3, 39 - tl, 4.5, 3, NAVY));
  part(() => cap(47, 31 + bob, rx + 3, 39 + tl, 4.5, 3, NAVY));
  part(() => ell(lx - 2, 42 - tl, 3.2, 3, SKIN));
  part(() => ell(rx + 2, 42 + tl, 3.2, 3, SKIN));
  // 桶の前板
  part(() => poly([[5, 51], [63, 51], [59, 62], [9, 62]], WOOD));
  rect(8, 54, 53, 2, "#5a5468"); rect(9, 54, 20, 1, "#a8a4bc");
  for (const x of [19, 34, 49]) path([[x, 52], [x, 61]], "#6a3218");
  // 水しぶき
  for (let i = 0; i < 6; i++) {
    const t = (f + i * 5) % 12, side = i % 2 ? 1 : -1;
    if (t > 8) continue;
    const x = (side > 0 ? rx + 3 : lx - 3) + side * (t * 0.45 + (i % 3)) - side * 2;
    const y = 46 - t * 2 + t * t * 0.2 - (i % 3) * 2;
    dot(x, y, "#d8f6ff"); if (t < 5) dot(x, y + 1, "#6ac4ee");
  }
  twinkle(f, 20, 45, 43, "#8fdcff", 24);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return char_washi_paper_maker_16bit;
},
function(){
const tool_wood_mortise_gauge_16bit = (() => {
  // 白木の毛引き　12fps・48コマ
  const N = 72, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const OAK = ["#7a4420", "#a86530", "#d08e48", "#ecb76a", "#fbd999"];
  const PALE = ["#a5703c", "#cc9a5c", "#e8bf80", "#f8dca6", "#fff0c8"];
  const STEEL = ["#5b627e", "#8e97b4", "#c3cbe0", "#f4f7ff"];
  const BRASS = ["#7d4a12", "#b77a1c", "#e6ac30", "#ffd85c", "#fff3a8"];
  const s = Math.round(sn(f, 48) * 4);
  // 罫書き板と二本線
  part(() => poly([[11, 51], [62, 51], [58, 57], [5, 57]], PALE));
  part(() => poly([[5, 57], [58, 57], [58, 62], [5, 62]], ["#8a5a30", "#b0804a", "#c89860"]));
  path([[14, 53], [47 + s, 53]], "#6a3a1c");
  path([[12, 55], [50 + s, 55]], "#6a3a1c");
  // 竿
  part(() => poly([[10 + s, 30], [53 + s, 30], [58 + s, 34], [15 + s, 34]], PALE));
  part(() => poly([[15 + s, 34], [58 + s, 34], [58 + s, 43], [15 + s, 43]], ["#b77a3e", "#d9a262", "#efc283"]));
  part(() => poly([[10 + s, 30], [15 + s, 34], [15 + s, 43], [10 + s, 39]], OAK));
  for (let x = 17; x < 56; x += 9) { path([[x + s, 37], [x + 5 + s, 37]], "#a86530"); path([[x + 3 + s, 40], [x + 7 + s, 40]], "#c58a4c"); }
  path([[16 + s, 34], [57 + s, 34]], "#fff0c8");
  // 銀の針
  for (const x of [49, 55]) {
    part(() => rect(x + s - 1, 43, 3, 3, BRASS));
    part(() => { rect(x + s, 46, 2, 5, cyl(x + s, x + s + 2, STEEL)); px(x + s, 51, "#c3cbe0"); px(x + s, 52, "#f4f7ff"); });
  }
  // 定規台（胴）
  part(() => poly([[21, 21], [35, 21], [43, 27], [29, 27]], PALE));
  part(() => poly([[21, 21], [29, 27], [29, 50], [21, 44]], OAK));
  part(() => poly([[29, 27], [43, 27], [43, 50], [29, 50]], ["#b56e34", "#d69250", "#eab270"]));
  path([[32, 29], [31, 33], [32, 36]], "#a86530"); path([[39, 30], [40, 34], [39, 36]], "#a86530");
  path([[34, 45], [38, 46], [41, 45]], "#a86530"); ell(36, 31, 1.6, 1.2, "#a86530");
  part(() => rect(31, 35, 10, 8, ["#8a4f24", "#b0702e", "#d9a262"]));
  rect(32, 37, 8, 5, "#efc283"); path([[33, 39], [38, 39]], "#b77a3e");
  path([[30, 27], [42, 27]], "#fff0c8");
  // 真鍮の締めネジ
  part(() => cap(32, 23, 32, 17, 2.2, 2.2, BRASS));
  part(() => ell(32, 14, 6.5, 5, BRASS));
  part(() => path([[29, 16], [35, 12]], "#7d4a12", 1), null);
  for (const x of [27, 29, 35, 37]) px(x, x < 32 ? 17 : 17, "#b77a1c");
  sheen(((f % 24) * 4) - 4, 3, [STEEL, BRASS]);
  twinkle(f, 6, 29, 11);
  twinkle(f, 30, 55 + s, 46, "#bfe4ff");
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return tool_wood_mortise_gauge_16bit;
},
function(){
const ui_pipette_gradient_bar_16bit = (() => {
  // グラデーションUI　12fps・48コマ
  const N = 72, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const PANEL = ["#b9bfdc", "#d8ddf0", "#eef1fb", "#ffffff"];
  const GRAD = ["#ff4f98", "#f84fae", "#e955c4", "#d35cd6", "#b864e4", "#9b6cee", "#7f76f4", "#6782f8", "#4f8ffb", "#3a9dff"];
  const BAY = [0, 2, 3, 1];
  const s = sn(f, 48), kx = Math.round(34 + s * 12);
  const colorAt = (x, y) => {
    const t = clamp((x - 16) / 36 - s * 0.22, 0, 1);
    const i = Math.floor(t * 9 + (BAY[(y & 1) * 2 + (x & 1)] + 0.5) / 4);
    return GRAD[clamp(i, 0, 9)];
  };
  const cur = colorAt(kx, 0);
  const rbox = (x0, y0, x1, y1, r, p) => area(x0, y0, x1, y1, (x, y) => {
    const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
    return ex * ex + ey * ey <= r * r + 1 ? ink(p, 1 - (y - y0) / (y1 - y0 + 1), x, y) : null;
  });
  part(() => rbox(5, 32, 63, 61, 6, PANEL));
  part(() => rbox(11, 41, 57, 49, 4, colorAt));
  path([[15, 42], [53, 42]], "#ffffff");
  // 両端の丸点
  part(() => ell(13, 45, 7, 7, ["#a81c5c", "#dc2e78", "#ff4f98", "#ff86ba", "#ffc4dc"]));
  part(() => ell(55, 45, 7, 7, ["#1c4aa8", "#2a6cd8", "#3a9dff", "#7cc0ff", "#c4e4ff"]));
  rect(10, 41, 2, 2, W); rect(52, 41, 2, 2, W);
  // 色見本の点列
  for (let i = 0; i < 5; i++) part(() => rect(13 + i * 9, 54, 6, 4, GRAD[i * 2 + 1]));
  path([[13 + Math.round((s + 1) * 2) * 9, 59], [18 + Math.round((s + 1) * 2) * 9, 59]], "#5a5484");
  // 調整つまみ
  part(() => ell(kx, 45, 7, 7, PANEL));
  part(() => ell(kx, 45, 3.6, 3.6, cur), "#5a5484");
  px(kx - 2, 43, W);
  // スポイト
  const dy = Math.round(sn(f, 24) * 1);
  ox = kx - 34; oy = dy;
  part(() => {
    cap(34, 36, 36, 32, 0.6, 1.6, ["#5b627e", "#8e97b4", "#c3cbe0"]);
  });
  part(() => cap(36, 31, 42, 20, 3.4, 3.4, ["#8ea4c8", "#bcd4ee", "#e4f4ff", "#ffffff"]));
  cap(36, 31, 40, 24, 1.6, 1.6, cur);
  path([[36, 27], [39, 22]], "#ffffff");
  part(() => cap(39, 18, 47, 22, 2.4, 2.4, ["#1c1830", "#3a3458", "#5e5886", "#8c86b4"]));
  part(() => cap(44, 17, 48, 10, 4.5, 4.5, ["#1c1830", "#3a3458", "#5e5886", "#8c86b4"]));
  px(46, 8, "#d8d4f4"); px(45, 9, "#d8d4f4");
  ox = 0; oy = 0;
  // 選択色の吹き出し
  const bx = kx > 33 ? 7 : 45;
  part(() => rbox(bx, 13, bx + 15, 26, 3, PANEL));
  part(() => rbox(bx + 3, 16, bx + 12, 23, 2, cur), "#5a5484");
  px(bx + 4, 17, W); px(bx + 5, 17, W);
  twinkle(f, 4, 56, 36, "#9ad0ff", 24);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ui_pipette_gradient_bar_16bit;
},
function(){
const ani_tufted_deer_16bit = (() => {
  // マエガミジカ　12fps・48コマ
  const N = 76, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const FUR = ["#2c1c26", "#44303a", "#5e454a", "#7a5c58", "#967468"];
  const FACE = ["#4a3640", "#665054", "#857070", "#a08c88"];
  const hop = -Math.round(Math.max(0, sn(f, 24)) * 2);
  const tw = (f % 24 >= 8 && f % 24 < 16) ? [0, 0.15, 0.35, 0.45, 0.35, 0.15, 0, -0.1][f % 24 - 8] : 0;
  // 奥の脚
  part(() => { cap(20, 46 + hop, 18, 59, 2.6, 1.6, FUR); cap(37, 46 + hop, 39, 59, 2.6, 1.6, FUR); });
  part(() => { rect(16, 59, 4, 3, "#1c1018"); rect(38, 59, 4, 3, "#1c1018"); });
  oy = hop;
  part(() => ell(10, 39, 3.5, 5, ["#b9b4c8", "#e6e4f0", "#ffffff"], 0.6));
  part(() => ell(25, 45, 16, 11, FUR, -0.08));
  part(() => cap(34, 44, 42, 33, 7.5, 6, FUR));
  oy = 0;
  part(() => { cap(14, 48 + hop, 13, 59, 3.4, 1.8, FUR); cap(31, 49 + hop, 31, 59, 3.4, 1.8, FUR); });
  part(() => { rect(11, 59, 5, 3, "#1c1018"); rect(29, 59, 5, 3, "#1c1018"); });
  oy = hop;
  path([[16, 40], [22, 37], [30, 37]], "#967468");
  // 耳
  const ear = (bx, by, ang) => {
    const cx = bx + Math.cos(ang) * 7, cy = by + Math.sin(ang) * 7;
    part(() => ell(cx, cy, 8, 4.5, FUR, ang));
    ell(cx, cy, 5, 2.4, ["#b06a70", "#d8929a"], ang);
    ell(bx + Math.cos(ang) * 14, by + Math.sin(ang) * 14, 2, 1.6, "#f4f0fa", ang);
  };
  ear(39, 24, -2.6 - tw);
  ear(52, 23, -0.6 + tw);
  // 頭
  part(() => { ell(46, 29, 11, 10, FACE); ell(49, 35, 7.5, 5.5, FACE); });
  ell(49, 38, 6, 2.5, "#d6c6c0");
  // 目
  const blink = f >= 38 && f < 41;
  for (const ex of [39, 51]) {
    if (blink) { path([[ex, 30], [ex + 3, 30]], K); continue; }
    ell(ex + 1.5, 29, 2.4, 3, "#c8b4b0");
    rect(ex, 27, 3, 5, K); px(ex, 28, W); px(ex + 2, 31, "#9a6a58");
  }
  path([[38, 33], [41, 34]], "#2c1c26"); path([[55, 33], [53, 34]], "#2c1c26");
  part(() => ell(50, 34, 3, 2, ["#140a12", "#2a1a26", "#5a4450"]));
  path([[50, 36], [50, 38]], "#2c1c26");
  path([[46, 38], [48, 39], [50, 38], [52, 39], [54, 38]], "#2c1c26");
  // 二本の牙
  for (const x of [46, 53]) part(() => { rect(x, 39, 2, 3, W); px(x, 42, "#e4def0"); });
  // 黒い前髪
  const sw = Math.round(sn(f, 24, 0.9) * 2);
  part(() => {
    poly([[38, 23], [39, 16], [42, 18], [42 + sw, 9], [46, 15], [49 + sw, 7], [50, 16], [55 + sw, 12], [53, 23], [50, 21], [47, 25], [45, 21], [41, 24]], ["#120810", "#22121c", "#3a2430"]);
  });
  path([[43, 18], [43 + Math.round(sw / 2), 14]], "#6a4e58");
  path([[48, 18], [49 + Math.round(sw / 2), 12]], "#6a4e58");
  oy = 0;
  // 足元の草
  for (const x of [9, 48, 56]) {
    const s = Math.round(sn(f, 48, x));
    part(() => { path([[x, 62], [x - 1 + s, 58]], "#4a9a4a"); path([[x + 2, 62], [x + 3 + s, 57]], "#7cc45a"); path([[x, 62], [x + 3, 62]], "#2f7040"); });
  }
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ani_tufted_deer_16bit;
}
]);
