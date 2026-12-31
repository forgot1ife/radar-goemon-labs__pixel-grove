window.pixelBatch("8571-16bit",[
function(){
const sport_golf_bag_clubs_16bit = (() => {
  // 鮮やかな赤白のキャディバッグと並ぶゴルフ杖　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const SILVER = ["#4c5270", "#737b9c", "#a5aec8", "#d3daec", "#f8faff"];
  const RED = ["#6e1028", "#a3182c", "#d8342f", "#f2634a", "#ff9a72"];
  const WHITE = ["#9aa0c0", "#c4cbe0", "#e4e9f5", "#ffffff"];
  const STEEL = ["#15131f", "#2a2838", "#45455c", "#6c6f8a", "#a4a9c2"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }

  function scene(f, t) {
    const sw = Math.round(Math.sin(t) * 1.4);
    part(() => cap(40, 34, 54, 58, 1.6, 1.4, SILVER));
    part(() => cap(38, 40, 47, 59, 1.6, 1.4, SILVER));
    part(() => { ell(54, 59, 3, 1.6, STEEL); });
    part(() => { ell(47, 60, 3, 1.6, STEEL); });
    function shaft(x0, x1, y1) { part(() => cap(x0 + sw * 0.5, 30, x1 + sw, y1, 1, 1, SILVER)); }
    shaft(24, 17, 20);
    part(() => poly([[10 + sw, 18], [19 + sw, 17], [20 + sw, 22], [11 + sw, 23]], SILVER));
    shaft(37, 42, 14);
    part(() => poly([[40 + sw, 14], [42 + sw, 8], [50 + sw, 8], [48 + sw, 15]], SILVER));
    for (let k = 0; k < 3; k++) seg(43 + sw, 10 + k * 2, 47 + sw, 10 + k * 2, "#4c5270");
    shaft(40, 48, 22);
    part(() => poly([[46 + sw, 22], [49 + sw, 16], [56 + sw, 18], [53 + sw, 24]], SILVER));
    for (let k = 0; k < 2; k++) seg(49 + sw, 19 + k * 2, 53 + sw, 20 + k * 2, "#4c5270");
    shaft(30, 29, 14);
    part(() => ell(28 + sw, 11, 6.4, 5, STEEL));
    seg(25 + sw, 10, 30 + sw, 8, "#d3daec");
    rect(26 + sw, 13, 5, 1, "#f4b400");
    shaft(34, 36, 20);
    part(() => ell(36 + sw, 19, 4, 3.4, ["#5c1c10", "#8c3418", "#c05c28", "#f09048"]));
    shaft(27, 21, 18);
    part(() => { cap(20 + sw, 12, 22 + sw, 20, 5.4, 3, RED); });
    part(() => { rect(17 + sw, 12, 8, 2, "#f8faff"); rect(19 + sw, 17, 6, 2, "#f8faff"); });
    part(() => ell(19 + sw, 7, 3, 3, WHITE));
    part(() => {
      area(17, 29, 47, 60, (x, y) => {
        const s = sw * Math.max(0, (48 - y) / 20), u = (x - 19 - s) / 26;
        if (u < 0 || u > 1 || y < 29 + 3.6 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) - 3) return null;
        if (y > 57 + 2.6 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2))) return null;
        const i = u < 0.1 ? 1 : u < 0.3 ? 3 : u < 0.62 ? 2 : u < 0.86 ? 1 : 0;
        const white = y >= 36 && y < 42;
        return white ? ["#9aa0c0", "#c4cbe0", "#f8faff", "#ffffff"][i] : RED[i];
      });
    });
    rect(19, 43, 26, 1, "#ffd45a");
    part(() => { ell(32 + sw, 29, 14, 4.4, WHITE); });
    part(() => { ell(32 + sw, 29, 11, 2.8, STEEL); }, null);
    for (const x of [21, 27, 30, 34, 37, 40]) { seg(x + sw, 27, x + sw, 30, "#d3daec"); px(x + sw + 1, 30, "#4c5270"); }
    part(() => poly([[22, 45], [37, 45], [39, 48], [38, 57], [23, 57], [21, 48]], ["#c4cbe0", "#e4e9f5", "#f8faff", "#ffffff"]));
    seg(23, 48, 36, 48, "#45455c"); rect(35, 48, 2, 4, "#ffd45a");
    part(() => { ell(29, 53, 3, 3, RED); px(28, 52, "#ffffff"); });
    part(() => { poly([[18, 58], [46, 58], [44, 62], [20, 62]], STEEL); });
    part(() => { path([[44 + sw, 33], [50 + sw, 37], [51, 45], [45, 53]], "#45455c"); path([[44 + sw, 34], [49 + sw, 38], [50, 45], [45, 52]], "#6c6f8a"); });
    part(() => { rect(9, 59, 2, 4, "#cf8440"); rect(7, 58, 6, 1, "#eeb066"); });
    part(() => ell(10, 54, 4, 4, WHITE));
    px(10, 53, "#c4cbe0"); px(12, 55, "#c4cbe0"); px(9, 56, "#c4cbe0");
    twinkle(f, 2, 45 + sw, 9);
    twinkle(f, 16, 14 + sw, 19);
    twinkle(f, 30, 51 + sw, 18);
    twinkle(f, 40, 26 + sw, 8);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sport_golf_bag_clubs_16bit;
},
function(){
const cloth_turkish_kaftan_coat_16bit = (() => {
  // 金糸の唐草模様が華やかな深青のカフタン　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const GOLD = ["#7a4412", "#b5701c", "#e8a628", "#ffd45a", "#fff2b0"];
  const RED = ["#6e1028", "#a3182c", "#d8342f", "#f2634a", "#ff9a72"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }

  function scene(f, t) {
    const LAP = ["#0c1450", "#162470", "#223c9c", "#3458c4", "#5884e0"];
    const sway = y => Math.round(Math.sin(t - y * 0.06) * 2.6 * Math.max(0, (y - 30) / 30));
    for (const s of [-1, 1]) {
      const w = Math.round(Math.sin(t - 1 + s) * 1.2);
      const X = v => 33.5 + s * v;
      part(() => poly([[X(9), 13], [X(16), 17], [X(22), 30], [X(27) + w, 45], [X(20) + w, 49], [X(15), 34], [X(10), 26]], LAP));
      part(() => { poly([[X(27) + w, 43], [X(28) + w, 47], [X(20) + w, 51], [X(19) + w, 47]], GOLD); });
      seg(X(14), 18, X(21) + w * 0.5, 37, s < 0 ? "#5884e0" : "#162470");
      px(X(19), 30, "#ffd45a"); px(X(20), 32, "#d8342f"); px(X(18), 32, "#ffd45a"); px(X(21), 39, "#ffd45a");
    }
    function half(y) { return y < 17 ? 10 + (y - 12) : y < 34 ? 14 - (y - 17) * 0.2 : 10.6 + (y - 34) * 0.5; }
    function gap(y) { return y < 37 ? 0 : (y - 37) * 0.2; }
    part(() => area(6, 12, 62, 62, (x, y) => {
      if (y < 12 || y > 60 + Math.round(Math.sin(x * 0.55 + t) * 0.8)) return null;
      const rel = x - 33.5 - sway(y), a = Math.abs(rel), h = half(y);
      if (a > h) return null;
      if (y < 22 && a < (22 - y) * 0.55) return y < 16 ? "#cfb08c" : "#fbeaca";
      if (a < gap(y)) return rel < 0 ? "#c8243c" : "#8c1430";
      if (a < gap(y) + 1) return "#fff2b0";
      if (a < gap(y) + 2.6) return (y + x) % 3 === 0 ? "#b5701c" : "#ffd45a";
      if (y > 57 + Math.round(Math.sin(x * 0.55 + t) * 0.8)) return "#ffd45a";
      if (y === 57 + Math.round(Math.sin(x * 0.55 + t) * 0.8)) return "#b5701c";
      if (a > h - 1.4) return rel < 0 ? "#3458c4" : "#0c1450";
      const fold = Math.sin(rel * 0.62 + (y > 36 ? Math.sin(t) * 0.8 : 0));
      const i = y > 38 ? (fold > 0.6 ? 3 : fold < -0.55 ? 1 : 2) : rel < -5 ? 3 : rel > 6 ? 1 : 2;
      return LAP[i];
    }));
    for (const s of [-1, 1]) {
      seg(33.5 + s * 7, 13, 33.5 + s * 1, 24, "#ffd45a");
      seg(33.5 + s * 8, 13, 33.5 + s * 2, 24, "#b5701c");
    }
    function tulip(x, y) {
      x += sway(y);
      for (const q of [[-2, -2], [0, -3], [2, -2]]) px(x + q[0], y + q[1], "#ff8c70");
      rect(x - 2, y - 1, 5, 2, "#e8383c"); rect(x - 1, y + 1, 3, 1, "#a3182c");
      px(x - 1, y - 2, "#e8383c"); px(x + 1, y - 2, "#e8383c");
      rect(x, y + 2, 1, 3, "#ffd45a");
      px(x - 1, y + 3, "#e8a628"); px(x - 2, y + 2, "#e8a628"); px(x + 1, y + 3, "#e8a628"); px(x + 2, y + 2, "#e8a628");
    }
    for (const q of [[25, 25], [42, 25], [24, 45], [43, 45], [20, 53], [28, 52], [39, 52], [47, 53]]) tulip(q[0], q[1]);
    part(() => { rect(23, 33, 22, 4, "#e8a628"); rect(23, 33, 22, 1, "#fff2b0"); for (let x = 25; x < 44; x += 4) rect(x, 34, 2, 2, "#c8243c"); });
    const tw = Math.round(Math.sin(t - 1) * 1.5);
    part(() => { cap(31, 37, 29 + tw, 47, 1.4, 1.4, RED); cap(34, 37, 35 + tw, 45, 1.4, 1.4, RED); rect(27 + tw, 47, 4, 4, "#ffd45a"); rect(33 + tw, 45, 4, 4, "#e8a628"); });
    part(() => ell(33.5, 35, 3.4, 3.4, GOLD));
    px(33, 34, "#5fd8ff"); px(34, 35, "#3a72d4");
    part(() => { rect(26, 9, 5, 5, "#e8a628"); rect(37, 9, 5, 5, "#e8a628"); rect(26, 9, 5, 1, "#fff2b0"); rect(37, 9, 5, 1, "#fff2b0"); rect(31, 9, 6, 2, "#b5701c"); });
    const gy = 24 + (f % 24) * 1.5;
    star(33.5 - gap(gy) - 2 + sway(gy), gy, f % 24 < 3 || f % 24 > 20 ? 1 : 2);
    twinkle(f, 10, 45, 20);
    twinkle(f, 30, 16 + sway(57), 57);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cloth_turkish_kaftan_coat_16bit;
},
function(){
const drink_chinese_eight_treasure_tea_16bit = (() => {
  // 棗やクコの実が彩る蓋碗の八宝茶　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const GOLD = ["#7a4412", "#b5701c", "#e8a628", "#ffd45a", "#fff2b0"];
  const RED = ["#6e1028", "#a3182c", "#d8342f", "#f2634a", "#ff9a72"];
  const BLUE = ["#1c2a66", "#2a48a0", "#3a72d4", "#5fa4ee", "#a8d8ff"];
  const GREEN = ["#124a34", "#1e7344", "#35a04c", "#6cc85a", "#b4ea80"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx, Math.round(y - k)]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k)]);
    }
  }

  function scene(f, t) {
    const PO = ["#8c94bc", "#bcc4e0", "#e4eaf8", "#ffffff"];
    const COB = "#2a48a0", COB2 = "#5c84d8";
    part(() => ell(32, 55, 28, 7.5, PO));
    part(() => ell(32, 54.5, 22, 4.8, ["#bcc4e0", "#d0d8ee", "#e4eaf8"]), COB2);
    part(() => ell(50, 17, 12, 8, PO, -0.55));
    part(() => ell(51, 16, 6, 3.6, PO, -0.55), COB);
    part(() => ell(53.5, 12, 3.4, 2.8, BLUE, -0.55));
    for (const q of [[42, 21], [46, 23], [44, 18], [57, 18], [59, 14], [52, 22]]) { px(q[0], q[1], COB); px(q[0] + 1, q[1], COB2); }
    part(() => poly([[9, 33], [55, 33], [53, 42], [47, 50], [41, 54], [23, 54], [17, 50], [11, 42]], PO));
    part(() => { rect(23, 53, 18, 4, "#e4eaf8"); rect(36, 53, 5, 4, "#bcc4e0"); rect(23, 56, 18, 1, COB); });
    function bloom(x, y) {
      for (const q of [[0, -3], [3, 0], [0, 3], [-3, 0]]) { rect(x + q[0] - 1, y + q[1] - 1, 3, 3, COB); px(x + q[0], y + q[1], COB2); }
      rect(x - 1, y - 1, 3, 3, COB2); px(x, y, "#ffffff");
    }
    bloom(22, 45); bloom(40, 46);
    path([[12, 39], [16, 45], [19, 45]], COB); path([[25, 45], [29, 50], [33, 48], [37, 46]], COB); path([[43, 45], [48, 43], [51, 39]], COB);
    for (const q of [[15, 43], [28, 47], [34, 50], [47, 41], [31, 43]]) { rect(q[0], q[1], 2, 1, COB2); px(q[0] + 1, q[1] - 1, COB); }
    for (let x = 14; x < 52; x += 4) { rect(x, 50 - (x < 19 || x > 45 ? 3 : 0), 2, 1, COB2); }
    part(() => ell(32, 32, 24, 9, PO));
    part(() => ell(32, 32, 21, 7, ["#8c4404", "#b86408", "#d88818", "#f0ac34"]), COB);
    const bob = k => Math.round(Math.sin(t * 2 + k * 1.7));
    part(() => { ell(20, 31 + bob(0), 6, 2.6, GREEN, 0.3); seg(16, 30 + bob(0), 24, 32 + bob(0), "#b4ea80"); }, "#0c3020");
    part(() => { ell(45, 33 + bob(1), 5.4, 2.4, GREEN, -0.4); seg(41, 34 + bob(1), 49, 31 + bob(1), "#b4ea80"); }, "#0c3020");
    function jujube(x, y) {
      part(() => { ell(x, y, 5.4, 3.8, ["#4c0814", "#741018", "#a01c20", "#c43830"], -0.2); px(x - 2, y - 2, "#ff9478"); px(x - 1, y - 2, "#ff9478"); seg(x - 1, y + 1, x + 3, y, "#5c0c14"); px(x + 2, y - 2, "#5c0c14"); }, "#2c040c");
    }
    jujube(27, 27 + bob(2)); jujube(40, 35 + bob(3));
    const my = 30 + bob(4);
    part(() => {
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI / 5;
        ell(37 + Math.cos(a) * 4.2, my - 3 + Math.sin(a) * 2.8, 2.6, 1.4, ["#d8b83c", "#f8e474", "#fff8c4"], Math.atan2(Math.sin(a) * 0.7, Math.cos(a)));
      }
    }, "#8c6010");
    part(() => ell(37, my - 3, 2.6, 2, GOLD), "#8c6010");
    function sugar(x, y) {
      part(() => { poly([[x - 3, y], [x - 1, y - 4], [x + 3, y - 3], [x + 4, y + 1], [x, y + 3]], ["#9cc4e8", "#c8e4fc", "#ecf8ff", "#ffffff"]); seg(x - 1, y - 3, x, y + 2, "#ffffff"); }, "#4c6c9c");
    }
    sugar(17, 36 + bob(5)); sugar(30, 36 + bob(1));
    for (const q of [[23, 34, 0], [33, 29, 2], [47, 28, 4], [25, 38, 3], [35, 37, 5], [13, 32, 1]]) {
      part(() => { ell(q[0], q[1] + bob(q[2]), 3, 1.8, RED, -0.5); px(q[0] - 1, q[1] - 1 + bob(q[2]), "#ffc0a8"); }, "#4c0814");
    }
    for (let a = 0.45; a < 2.7; a += 0.05) px(32 + Math.cos(a) * 22.5, 32 + Math.sin(a) * 8, "#ffffff");
    seg(13, 36, 16, 45, "#ffffff"); seg(14, 36, 17, 44, "#ffffff");
    steam(19, 24, 16, f, 0);
    steam(31, 21, 17, f, 1);
    twinkle(f, 12, 30, 34);
    twinkle(f, 32, 54, 52);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return drink_chinese_eight_treasure_tea_16bit;
},
function(){
const toy_cloth_quiet_book_16bit = (() => {
  // ボタンやファスナーが付いた布製のしかけ絵本　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const RED = ["#6e1028", "#a3182c", "#d8342f", "#f2634a", "#ff9a72"];
  const BLUE = ["#1c2a66", "#2a48a0", "#3a72d4", "#5fa4ee", "#a8d8ff"];
  const GREEN = ["#124a34", "#1e7344", "#35a04c", "#6cc85a", "#b4ea80"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function ease(a, b, f) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f, t) {
    const COVER = ["#5c3c90", "#7c58b0", "#a07cd0", "#c4a4ec"];
    part(() => poly([[4, 16], [20, 14], [33.5, 18], [47, 14], [63, 16], [63, 56], [47, 55], [33.5, 60], [20, 55], [4, 56]], COVER));
    part(() => poly([[7, 16], [20, 13], [33, 18], [33, 55], [20, 51], [7, 53]], ["#f4a4b4", "#ffc0cc", "#ffd4dc", "#ffe8ec"]), "#5c3050");
    part(() => poly([[34, 18], [47, 13], [60, 16], [60, 53], [47, 51], [34, 55]], ["#90c4e4", "#acdcf0", "#c4ecfa", "#dcf6ff"]), "#2c4c70");
    for (let x = 9; x < 32; x += 3) { const top = x < 20 ? 18 - (x - 7) * 0.2 : 15 + (x - 20) * 0.36, bot = x < 20 ? 51 - (x - 7) * 0.15 : 49 + (x - 20) * 0.3; rect(x, top, 2, 1, "#c8507c"); rect(x, bot, 2, 1, "#c8507c"); }
    for (let x = 36; x < 59; x += 3) { const top = x < 47 ? 20 - (x - 34) * 0.38 : 15 + (x - 47) * 0.2, bot = x < 47 ? 52 - (x - 34) * 0.3 : 49 + (x - 47) * 0.1; rect(x, top, 2, 1, "#3c74b0"); rect(x, bot, 2, 1, "#3c74b0"); }
    for (let y = 20; y < 52; y += 6) part(() => { rect(31, y, 6, 2, "#ffd45a"); rect(31, y, 6, 1, "#fff2b0"); });
    part(() => poly([[9, 46], [13, 43], [18, 46], [24, 43], [30, 48], [30, 50], [20, 48], [9, 49]], GREEN), "#124a34");
    part(() => { rect(19, 32, 2, 14, "#35a04c"); ell(15, 40, 4.4, 2.4, GREEN, 0.5); ell(25, 38, 4.4, 2.4, GREEN, -0.5); }, "#124a34");
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 - Math.PI / 2;
      part(() => ell(20 + Math.cos(a) * 7, 28 + Math.sin(a) * 7, 4.4, 4.4, ["#c83c78", "#f06098", "#ff8cb4", "#ffb8d0"]), "#8c2050");
    }
    part(() => ell(20, 28, 5.6, 5.6, RED));
    part(() => ell(20, 28, 3.8, 3.8, RED), "#a3182c");
    for (const q of [[18, 26], [21, 26], [18, 29], [21, 29]]) rect(q[0], q[1], 2, 2, "#4c0814");
    seg(19, 27, 22, 30, "#fbeaca"); seg(22, 27, 19, 30, "#fbeaca");
    const o = ease(5, 19, f) - ease(31, 45, f);
    part(() => {
      ell(47, 33, 11, 7, "#ffffff"); ell(42, 30, 5, 5, "#ffffff"); ell(49, 27, 6, 6, "#ffffff"); ell(54, 33, 5, 5, "#ffffff");
      area(36, 34, 59, 40, (x, y) => ((x - 47) / 11) ** 2 + ((y - 33) / 7) ** 2 <= 1 ? "#d8e4f8" : null);
    }, "#5c74ac");
    const x0 = 39, pull = x0 + 1 + o * 16, H = o * 8;
    if (o > 0.04) {
      part(() => area(x0, 20, pull, 45, (x, y) => {
        if (x < x0 || x > pull) return null;
        const u = (x - x0) / (pull - x0), h = H * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2));
        if (Math.abs(y - 33) > h) return null;
        const d = (x - 47) ** 2 + (y - 33) ** 2;
        if (d <= 30) return d < 14 && x < 47 && y < 33 ? "#fff6a0" : "#ffd828";
        return (Math.atan2(y - 33, x - 47) * 4 / Math.PI + 8) % 2 < 0.7 && d < 72 ? "#ffa820" : "#5ca8e8";
      }), "#737b9c");
      if (H > 5) {
        for (const s of [45, 49]) { rect(s, 31, 1, 2, "#75391e"); }
        path([[45, 35], [46, 36], [48, 36], [49, 35]], "#a3182c");
        rect(43, 34, 2, 1, "#ff8070"); rect(50, 34, 2, 1, "#ff8070");
      }
      for (let x = x0; x <= pull; x += 2) {
        const u = (x - x0) / (pull - x0), h = H * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2));
        px(x, 33 - h - 1, "#737b9c"); px(x + 1, 33 + h + 1, "#737b9c");
      }
    }
    for (let x = Math.ceil(pull); x <= 56; x++) { px(x, 33, x % 2 ? "#737b9c" : "#d3daec"); px(x, 34, x % 2 ? "#d3daec" : "#737b9c"); }
    part(() => { rect(pull - 1, 32, 3, 3, "#ffd45a"); rect(pull, 35, 2, 4, "#e8a628"); rect(pull - 1, 39, 4, 3, "#f2634a"); px(pull - 1, 32, "#fff2b0"); });
    part(() => { for (let k = 0; k < 3; k++) ell(40 + k * 7, 46 - (k % 2) * 2, 1.6, 2.4, BLUE); }, "#2c4c70");
    part(() => poly([[24, 9], [29, 9], [29, 19], [26.5, 17], [24, 17]], RED));
    twinkle(f, 22, 54, 22);
    twinkle(f, 40, 11, 21);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return toy_cloth_quiet_book_16bit;
},
function(){
const deco_japanese_suzu_bell_cord_16bit = (() => {
  // 紅白の組紐に五つの金鈴が揺れる和の吊り飾り　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const RED = ["#6e1028", "#a3182c", "#d8342f", "#f2634a", "#ff9a72"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f, t) {
    const BELL = ["#8a4c0c", "#c07c14", "#eeb020", "#ffd848", "#fff6b0"];
    function braid(pts, w) {
      part(() => {
        let n = 0;
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i], L = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
          for (let j = 0; j < L; j++, n++) {
            const x = a[0] + (b[0] - a[0]) * j / L, y = a[1] + (b[1] - a[1]) * j / L;
            const red = Math.floor(n / 3) % 2 === 0;
            ell(x, y, w, w, red ? ["#a3182c", "#d8342f", "#f2634a"] : ["#c4cbe0", "#f8faff", "#ffffff"]);
          }
        }
      }, "#4a0c1c");
    }
    const targets = [[12, 37], [22.5, 46], [33.5, 51], [44.5, 46], [55, 37]];
    const pos = targets.map((q, i) => {
      const s = Math.sin(t * 2 - i * 0.9);
      return [q[0] + s * 1.6, q[1] - Math.abs(s) * 0.6];
    });
    part(() => area(27, 3, 40, 14, (x, y) => {
      const d = Math.hypot(x - 33.5, y - 8.5);
      return d > 5 || d < 2.6 ? null : x + y < 40 ? "#fff2b0" : x + y > 45 ? "#b5701c" : "#e8a628";
    }));
    for (const i of [0, 4, 1, 3, 2]) {
      const q = pos[i];
      braid([[33.5, 22], [(33.5 + targets[i][0]) / 2 + (i - 2) * 1.5, 25 + (i === 2 ? 8 : 4)], [q[0], q[1] - 7]], 1.4);
    }
    for (const s of [-1, 1]) {
      braid([[33.5 + s * 2, 17], [33.5 + s * 9, 11], [33.5 + s * 16, 13], [33.5 + s * 16, 19], [33.5 + s * 9, 21], [33.5 + s * 2, 19]], 1.8);
    }
    part(() => ell(33.5, 18, 6.6, 5.6, RED));
    for (let k = -2; k <= 2; k++) { seg(29 + k * 2 + 2, 14, 33 + k * 2 + 2, 22, k % 2 ? "#ff9a72" : "#f8faff"); }
    part(() => { rect(28, 22, 12, 3, "#e8a628"); rect(28, 22, 12, 1, "#fff2b0"); });
    for (let i = 0; i < 5; i++) {
      const x = pos[i][0], y = pos[i][1];
      part(() => ell(x, y - 6, 2, 2, BELL));
      part(() => ell(x, y, 5.8, 5.6, BELL));
      seg(x - 5, y, x + 5, y, "#8a4c0c"); seg(x - 4, y - 1, x + 3, y - 1, "#fff6b0");
      rect(x - 3, y - 4, 2, 2, "#ffffff");
      seg(x - 3, y + 3, x + 3, y + 3, "#4a2408");
      rect(x - 4, y + 2, 2, 2, "#4a2408"); rect(x + 3, y + 2, 2, 2, "#4a2408");
      px(x + 3, y - 3, "#c07c14");
    }
    const sw = Math.sin(t * 2 - 3);
    part(() => {
      for (let j = 0; j < 4; j++) {
        const x = pos[2][0] + sw * j * 0.4;
        for (let i = -1 - Math.floor(j / 2); i <= 1 + Math.floor(j / 2); i++) px(x + i, pos[2][1] + 7 + j, j === 0 ? "#ffd848" : (i + 8) % 2 ? "#a3182c" : "#e8383c");
      }
    }, "#4a0c1c");
    for (let k = 0; k < 6; k++) {
      const at = k * 8, p = (f - at + 48) % 48;
      const q = [[8, 28], [59, 27], [13, 55], [55, 55], [21, 34], [47, 33]][k];
      if (p < 14) {
        const y = q[1] - Math.floor(p / 3);
        star(q[0], y, p < 3 || p > 10 ? 0 : p < 5 || p > 8 ? 1 : 2);
      }
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return deco_japanese_suzu_bell_cord_16bit;
},
function(){
const mat_raw_galena_cubes_16bit = (() => {
  // 鏡面のような銀灰立方体が連なる方鉛鉱塊　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const TOP = ["#96a5bd", "#b3c1d6", "#d3deec", "#f1f7ff"];
  const FRONT = ["#56617c", "#6d7a96", "#8694ae", "#a5b3ca"];
  const SIDE = ["#343a52", "#424a66", "#555f7c", "#69748f"];
  function cube(x, y, s, t) {
    const d = Math.round(s * 0.38), band = (t * 3) % 144 - 16;
    const shine = (base) => (px0, py0) => {
      const k = px0 + py0 * 0.7 - band;
      if (k >= 0 && k < 3) return W;
      if (k >= 3 && k < 6) return "#e4eefc";
      if ((px0 * 7 + py0 * 13) % 41 === 0) return "#7b86a0";
      return base(px0, py0);
    };
    part(() => {
      poly([[x, y], [x + d, y - d], [x + s + d, y - d], [x + s, y]], shine(slope(x, y - d, x + s, y + 2, TOP)));
      poly([[x + s, y], [x + s + d, y - d], [x + s + d, y + s - d], [x + s, y + s]], slope(x + s, y - d, x + s + d, y + s, SIDE));
      rect(x, y, s, s + 1, shine(slope(x, y, x + s, y + s, FRONT)));
      line(x, y, x + s - 1, y, "#eef5ff");
      line(x, y + 1, x, y + s - 1, "#b9c7de");
      line(x + s, y, x + s, y + s - 1, "#2c3148");
      line(x + s, y, x + s + d - 1, y - d + 1, "#8f9cb6");
      line(x + 3, y + s - 4, x + 7, y + s - 4, "#4a536d");
      line(x + 3, y + 3, x + 6, y + 3, "#c4d1e6");
    });
  }
  function art(t) {
    cube(29, 17, 12, t);
    cube(10, 37, 21, t);
    cube(17, 23, 15, t);
    cube(33, 34, 14, t);
    cube(30, 44, 15, t);
    cube(47, 49, 9, t);
    cube(7, 52, 7, t);
    rim();
    twinkle(t, 2, 19, 24);
    twinkle(t, 18, 45, 35);
    twinkle(t, 32, 31, 45);
    twinkle(t, 40, 40, 14);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_raw_galena_cubes_16bit;
},
function(){
const inst_indian_tanpura_gourd_16bit = (() => {
  // 大きな丸ひょうたん胴が優雅なインドのタンプーラ　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const GOLD = ["#6e2c12", "#9a4a18", "#c97522", "#eca22f", "#ffc94f", "#ffe595"];
  const WOOD = ["#4a1c14", "#6f2f1a", "#97481f", "#bd682a"];
  const BX = 27, BY = 47, UX = 0.41, UY = -0.912;
  function at(s, o) { return [BX + UX * s - UY * o, BY + UY * s + UX * o]; }
  function art(t) {
    part(() => {
      oval(BX, BY, 15, 14.5, ball(BX, BY, 16, 15.5, GOLD));
      arc(BX, BY, 12, 11.5, 2.0, 3.2, "#8a3c14");
      arc(BX, BY, 13, 12.5, 0.3, 1.5, "#7a3010");
    });
    part(() => {
      const [cx, cy] = at(0, 1);
      oval(cx, cy, 9, 10.5, ball(cx - 2, cy - 2, 14, 15, ["#b96a26", "#dd9438", "#f4bb55", "#ffdc8a"]), 0.42);
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2, u = Math.cos(a) * 8, v = Math.sin(a) * 9.5;
        px(cx + u * 0.91 - v * 0.41, cy + u * 0.41 + v * 0.91, i % 2 ? "#fff3d2" : "#8a3c14");
      }
    });
    part(() => {
      poly([at(10, -3.6), at(40, -3), at(40, 3), at(10, 3.6)], (x, y) => {
        const o = (x - BX) * -UY + (y - BY) * UX;
        return o < -1.5 ? WOOD[3] : o < 0.8 ? WOOD[2] : o < 2.4 ? WOOD[1] : WOOD[0];
      });
      poly([at(9, -6), at(14, -3.6), at(14, 3.6), at(9, 6), at(11, 0)], "#fff0cc");
      for (const s of [18, 25, 32]) { const [x, y] = at(s, 2); rect(x, y, 2, 2, "#fff0cc"); }
    });
    part(() => {
      poly([at(38, -4), at(45, -3.5), at(46, 0), at(45, 3.5), at(38, 4)], slope(40, 4, 52, 16, WOOD));
      const [x, y] = at(43, 0); oval(x, y, 1.6, 1.6, "#fff0cc");
    });
    for (const [s, side] of [[34, -1], [38, 1], [41, -1], [44, 1]]) {
      part(() => {
        const a = at(s, side * 3), b = at(s, side * 7);
        line(a[0], a[1], b[0], b[1], WOOD[2], 2);
        oval(b[0], b[1], 2.2, 2.2, ball(b[0], b[1], 3, 3, ["#c99b5e", "#ecd29a", "#fff0cc", "#ffffff"]));
      });
    }
    part(() => { poly([at(-7, -4), at(-4, -5), at(-4, 5), at(-7, 4)], "#fff0cc"); });
    for (let i = 0; i < 4; i++) {
      const o = -2.4 + i * 1.6;
      let prev = null;
      for (let j = 0; j <= 16; j++) {
        const u = j / 16, s = -5 + 43 * u;
        const amp = 1.5 * Math.sin(Math.PI * u) * wave(t, 8, i * 1.7) * (0.6 + 0.4 * Math.sin(u * 9));
        const p = at(s, o + amp);
        if (prev) line(prev[0], prev[1], p[0], p[1], i % 2 ? "#fff8dc" : "#e3dff0");
        prev = p;
      }
    }
    rim();
    const k = (t % 16) / 16;
    for (let i = 0; i < 2; i++) {
      const q = (k + i * 0.5) % 1, r = 17 + q * 5;
      const c = q < 0.5 ? "#ffd65c" : "#f29b38";
      arc(BX, BY, r, r, 2.75, 3.55, c, 2);
      arc(BX + 2, BY - 2, r, r, 0.05, 0.75, c, 2);
    }
    twinkle(t, 6, 19, 41);
    twinkle(t, 30, 52, 20);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_indian_tanpura_gourd_16bit;
},
function(){
const ui_snap_magnet_grid_16bit = (() => {
  // 磁石マークへ四角枠がぴたりと吸着するUI　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const RED = ["#8c1431", "#c22238", "#ea3b45", "#ff7a6e"];
  const SIL = ["#69708f", "#9aa4bf", "#cfd8ea", "#ffffff"];
  function magnet(cx, cy) {
    const ax = -0.707, ay = 0.707;
    part(() => {
      for (let y = cy - 16; y <= cy + 16; y++) {
        for (let x = cx - 16; x <= cx + 16; x++) {
          const a = (x - cx) * ax + (y - cy) * ay, b = (x - cx) * -ay + (y - cy) * ax;
          const r = a < 0 ? Math.hypot(a, b) : Math.abs(b);
          if (r < 3.6 || r > 9.4 || a > 10) continue;
          const l = 1 - (r - 3.6) / 5.8;
          const lit = b > 0 ? l : 1 - l;
          if (a >= 5) px(x, y, a < 6 ? "#4a4666" : pick(SIL, 0.25 + lit * 0.7));
          else px(x, y, pick(RED, 0.15 + lit * 0.8));
        }
      }
    });
  }
  function art(t) {
    part(() => {
      rect(7, 16, 46, 43, "#eef4ff");
      rect(8, 15, 44, 45, "#eef4ff");
      rect(8, 57, 44, 3, "#c3d0ea");
      for (let x = 12; x < 52; x += 8) line(x, 16, x, 56, "#b9cbee");
      for (let y = 21; y < 56; y += 8) line(8, y, 51, y, "#b9cbee");
      for (let x = 8; x < 52; x += 2) px(x, 29, "#6f93dc");
      for (let y = 16; y < 57; y += 2) px(36, y, "#6f93dc");
    });
    const pull = t < 30 ? Math.pow(ease(t, 8, 22), 2) : 1 - ease(t, 36, 48);
    const jolt = t >= 22 && t < 26 ? [1, -1, 1, 0][t - 22] : 0;
    const sx = Math.round(11 + 9 * pull) + jolt, sy = Math.round(39 - 10 * pull);
    part(() => {
      rect(sx, sy, 17, 17, "#3c8cff");
      rect(sx + 3, sy + 3, 11, 11, "#a8d4ff");
      rect(sx + 1, sy + 1, 15, 1, "#94c8ff");
      rect(sx + 1, sy + 15, 15, 2, "#2458c0");
      rect(sx + 3, sy + 3, 11, 1, "#2458c0");
    });
    for (const [hx, hy] of [[0, 0], [16, 0], [0, 16], [16, 16]]) {
      part(() => rect(sx + hx - 1, sy + hy - 1, 3, 3, W));
    }
    const hum = t >= 8 && t < 22 ? (t % 2) : 0;
    magnet(48 - hum, 19 + hum);
    rim();
    if (t >= 8 && t < 22) {
      for (let i = 0; i < 3; i++) {
        const r = 14 - ((t + i * 3) % 9);
        if (r > 5) arc(41, 26, r, r, 1.9, 2.8, i ? "#ff8a3c" : "#ffd23c", 1);
      }
    }
    if (t >= 22 && t < 32) {
      const d = t - 22, cx = sx + 17, cy = sy;
      spark(cx, cy, [4, 5, 5, 4, 4, 3, 3, 2, 2, 1][d]);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2 + 0.3, r = 7 + d;
        if (d < 7) line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + 2), cy + Math.sin(a) * (r + 2), "#ffb000", 2);
      }
    }
    twinkle(t, 40, 54, 11);
    twinkle(t, 0, 33, 27);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_snap_magnet_grid_16bit;
},
function(){
const ani_royal_flycatcher_16bit = (() => {
  // 扇状の赤い冠羽をぱっと開くオウギタイランチョウ　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const BROWN = ["#4e2a1c", "#75422a", "#a06236", "#c98a4c", "#e8b16c"];
  const BELLY = ["#b9783e", "#e0a558", "#f8cd7d", "#ffe8ac"];
  function art(t) {
    const open = 1 - ease(t, 22, 29) + ease(t, 37, 44);
    const bob = Math.round(wave(t, 24) * 0.8);
    part(() => {
      poly([[6, 53], [62, 56], [62, 59], [40, 59], [20, 57], [6, 57]], roll(53, 60, ["#3d2018", "#5f3524", "#86522f", "#ab7646"]));
      line(46, 56, 53, 50, "#86522f", 2);
      line(12, 55, 24, 56, "#ab7646");
    });
    part(() => { oval(54, 49, 3.5, 2, "#3f9a4a", -0.6); px(54, 49, "#8fd468"); px(55, 48, "#8fd468"); });
    part(() => {
      poly([[41, 41], [60, 45 + bob], [62, 51 + bob], [55, 52 + bob], [39, 49]], slope(48, 41, 46, 53, BROWN));
      line(44, 45, 58, 49 + bob, "#4e2a1c");
    });
    part(() => oval(34, 42 + bob, 13, 11, ball(32, 39 + bob, 17, 15, BROWN), 0.35));
    part(() => oval(29, 45 + bob, 8, 7, ball(27, 42 + bob, 11, 10, BELLY), 0.35));
    part(() => {
      poly([[33, 36 + bob], [45, 39 + bob], [52, 49 + bob], [40, 47 + bob], [33, 43 + bob]], slope(36, 36, 44, 49, BROWN));
      line(37, 41 + bob, 47, 46 + bob, "#4e2a1c");
      line(37, 44 + bob, 44, 47 + bob, "#4e2a1c");
      line(36, 39 + bob, 42, 40 + bob, "#f4c27c");
    });
    const hx = 27, hy = 31 + bob;
    const order = [0, 8, 1, 7, 2, 6, 3, 5, 4];
    for (const i of order) {
      const wide = -172 + i * 20.5, shut = -20 + i * 1.6;
      const a = (shut + (wide - shut) * open + wave(t, 12, i) * 1.5 * open) * Math.PI / 180;
      const len = 14 + 7 * open - Math.abs(i - 4) * 0.5 * open;
      const bx = hx + 2, by = hy - 4;
      const tx = bx + Math.cos(a) * len, ty = by + Math.sin(a) * len;
      part(() => {
        line(bx, by, tx, ty, "#e32a2f", 3);
        line(bx + Math.cos(a) * 4, by + Math.sin(a) * 4, bx + Math.cos(a) * (len - 5), by + Math.sin(a) * (len - 5), "#ff7b3d");
        oval(tx, ty, 2.6, 2.6, "#ff3b38");
        oval(tx, ty, 1.5, 1.5, "#1f2a6b");
        px(tx - 1, ty - 1, "#62a8ff");
      });
    }
    part(() => oval(hx, hy, 10, 9.5, ball(hx - 2, hy - 3, 13, 12, BROWN)));
    part(() => {
      poly([[hx - 8, hy], [hx - 19, hy + 3], [hx - 8, hy + 5]], "#4a3038");
      poly([[hx - 8, hy + 3], [hx - 16, hy + 4], [hx - 8, hy + 6]], "#e89a3a");
      line(hx - 9, hy + 1, hx - 16, hy + 3, "#8a6a70");
    });
    oval(hx - 2, hy + 6, 5, 2.5, "#ffe8ac");
    if (t >= 14 && t < 17) line(hx - 5, hy, hx - 1, hy, K);
    else {
      oval(hx - 3, hy - 1, 3, 3.2, "#ffe8ac");
      rect(hx - 4, hy - 3, 3, 5, K);
      px(hx - 4, hy - 2, W);
    }
    line(hx - 6, hy - 5, hx - 1, hy - 5, "#4e2a1c");
    for (const lx of [31, 39]) {
      part(() => { line(lx, 52, lx, 55, "#d98a62"); rect(lx - 2, 55, 5, 1, "#d98a62"); });
    }
    rim();
    if (t >= 2 && t < 10) spark(56, 12, [1, 2, 3, 3, 3, 2, 2, 1][t - 2]);
    twinkle(t, 14, 9, 14);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_royal_flycatcher_16bit;
},
function(){
const food_japanese_nikumaki_onigiri_16bit = (() => {
  // 甘辛い照り焼き肉で俵ご飯を巻く肉巻きおにぎり　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const MEAT = ["#4a1a10", "#73290f", "#a14414", "#cc681c", "#ee9430", "#ffc05a"];
  function onigiri(x, y, w, h, t, seed) {
    const top = y - h / 2, bot = y + h / 2, sh = (t * 2 + seed * 11) % 64 - 16;
    part(() => {
      const body = roll(top, bot + 1, MEAT);
      const shade = (a, b) => {
        const k = a - (x - w / 2) - sh + (b - y) * 0.6;
        if (b < y - 1 && k >= 0 && k < 3) return k < 1 ? "#fff1c4" : "#ffd27a";
        return body(a, b);
      };
      poly([[x - w / 2, top + 1], [x - w / 2 + 6, top - 1], [x + w / 2 - 6, top - 1], [x + w / 2 - 1, top + 3], [x + w / 2 + 1, y],
        [x + w / 2 - 1, bot - 3], [x + w / 2 - 6, bot], [x - w / 2 + 4, bot], [x - w / 2, bot - 3]], shade);
      for (const dx of [-1, 8]) {
        path([[x + dx - 1, top], [x + dx + 2, y - 3], [x + dx + 1, y + 3], [x + dx - 2, bot]], "#6b2410");
        path([[x + dx, top + 1], [x + dx + 3, y - 3], [x + dx + 2, y + 2]], "#f0a044");
      }
    });
    part(() => {
      const ex = x - w / 2 + 2;
      oval(ex, y, 4, h / 2 - 1, ball(ex, y, 5, h / 2, MEAT));
      oval(ex, y, 2.2, h / 2 - 3.5, "#fff6e0");
      px(ex, y - 1, "#e4d3b4"); px(ex - 1, y + 2, "#e4d3b4"); px(ex + 1, y + 1, "#e4d3b4");
      px(ex - 1, y - 2, W);
    }, "#3a1408");
  }
  function sesame(list) {
    for (const [x, y] of list) { px(x, y, "#fff8e2"); px(x + 1, y, "#fff8e2"); px(x + 1, y + 1, "#c99b5e"); }
  }
  function negi(x, y) {
    part(() => { rect(x, y, 3, 3, "#5fbf3c"); px(x + 1, y + 1, "#d8f59a"); px(x, y, "#a6e45c"); }, "#1f4a1c");
  }
  function art(t) {
    part(() => {
      oval(34, 50, 27, 11, slope(20, 40, 48, 62, ["#b6c0da", "#d5ddee", "#f1f4fb", "#ffffff"]));
      arc(34, 49, 24, 8, 0.15, 3.0, "#aab5d4");
      arc(34, 51, 26, 9, 0.5, 2.6, "#5c7ed0");
    });
    onigiri(22, 44, 23, 17, t, 1);
    onigiri(46, 45, 23, 17, t, 2);
    onigiri(35, 31, 27, 18, t, 0);
    sesame([[27, 25], [33, 24], [41, 26], [31, 29], [43, 31], [16, 39], [21, 37], [44, 39], [52, 41], [49, 46], [22, 47]]);
    negi(30, 24); negi(37, 23); negi(36, 28); negi(19, 40); negi(48, 39);
    rim();
    for (const [sx, ph] of [[18, 0], [36, 17], [51, 31]]) {
      const k = (t + ph) % 48;
      const base = 28 - (k % 24) * 0.6;
      const len = k % 24 < 18 ? 9 : 5;
      const cx = sx === 36 ? 36 : sx;
      const lift = sx === 36 ? -3 : 2;
      part(() => {
        for (let j = 0; j < len; j++) {
          const y = base + lift - j;
          line(cx + wave(j * 3 + t, 24, ph) * 2, y, cx + wave(j * 3 + t, 24, ph) * 2 + (j > 1 && j < len - 2 ? 1 : 0), y, "#f7f8ff");
        }
      }, "#9c95bb");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_japanese_nikumaki_onigiri_16bit;
}
]);
