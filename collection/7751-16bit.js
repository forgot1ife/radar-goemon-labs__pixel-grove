window.pixelBatch("7751-16bit",[
function(){
const electric_heel_buffer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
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

  const WHT = ["#9aa6c4", "#c4d0e6", "#e8eefa", "#ffffff"];
  const AQUA = ["#2f7fb4", "#4fa8d8", "#7fd0ee", "#bdeeff"];
  const BLUE = ["#14307a", "#1f4cb0", "#2f70d8", "#52a0f0", "#9ad4ff"];
  function scene(f) {
    const b = f % 4 < 2 ? 0 : 1;
    off(0, b, () => {
      part(() => {
        cap(16, 57, 19, 46, 6, 5.5, WHT);
        cap(19, 46, 28, 37, 5.5, 6, WHT);
        cap(28, 37, 36, 32, 6, 8, WHT);
      });
      part(() => { cap(17, 53, 20, 46, 2.6, 2.4, AQUA); cap(20, 46, 25, 41, 2.4, 2.2, AQUA); }, "#2b4a78");
      for (let k = 0; k < 4; k++) seg(16 + k * 2, 51 - k * 3, 19 + k * 2, 52 - k * 3, "#2f7fb4");
      part(() => ell(29, 36, 2.6, 2.6, ["#2f7fb4", "#4fd0b0", "#b8fff0"]), "#2b4a78");
      glint(28, 35, f % 24 < 12 ? W : "#4fd0b0");
      part(() => poly([[18, 22], [24, 21], [28, 29], [44, 31], [56, 24], [60, 26], [55, 34], [44, 39], [30, 38], [22, 33]], WHT));
      path([[24, 31], [31, 35], [44, 36], [54, 30]], "#4fa8d8");
      part(() => {
        area(22, 9, 56, 29, (x, y) => {
          const cy = 19 - (x - 39) * 0.06, v = (y - cy) / 10, e = Math.abs(x - 39) - 13;
          if (Math.abs(v) > 1) return null;
          if (e > 0 && e * e / 16 + v * v > 1) return null;
          const l = 0.62 - Math.abs(v + 0.4);
          return tone(BLUE, Math.floor((l + 0.55) * 4));
        });
      });
      for (let k = 0; k < 12; k++) {
        const a = (k + (f % 8) / 8) * Math.PI / 6;
        if (Math.cos(a) < 0.15) continue;
        const v = Math.sin(a);
        for (let x = 27 + (k % 3) * 2; x < 52; x += 6) {
          const y = 19 - (x - 39) * 0.06 + v * 9;
          px(x, y, v < -0.2 ? "#d8f4ff" : v < 0.45 ? "#8ac4fa" : "#3a6cc8");
          px(x + 1, y, v < 0.45 ? "#1f4cb0" : "#14307a");
        }
      }
      seg(30, 13, 46, 12, "#bfe8ff");
      part(() => { ell(23, 20, 3.6, 8.5, WHT); });
      part(() => { ell(56, 18, 3.6, 8.5, WHT); });
      ell(23, 20, 1.4, 2.6, AQUA); ell(56, 18, 1.4, 2.6, AQUA);
    });
    const d = f % 12;
    for (let k = 0; k < 3; k++) {
      const a = (d + k * 4) % 12;
      glint(48 + a + k, 8 + k * 2 - (a >> 2), a < 6 ? "#bfe8ff" : "#7fd0ee");
    }
    twinkle(f, 6, 33, 14, "#9ad4ff");
    twinkle(f, 28, 47, 22, "#9ad4ff");
    twinkle(f, 18, 52, 46, "#9ad4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return electric_heel_buffer_16bit;
},
function(){
const eyelet_punch_pliers_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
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

  const STEEL = ["#47506e", "#737f9e", "#a6b2cb", "#d3dcec", "#ffffff"];
  const GRIP = ["#10286a", "#1c46a4", "#2a6ad2", "#55a0f0"];
  const GOLD = ["#8a4f0c", "#c8861a", "#f4bd32", "#ffe77c", "#fffad0"];
  function eyelet(x, y, rx, ry) {
    part(() => area(x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1, (i, j) => {
      const u = (i - x) / (rx + 0.3), v = (j - y) / (ry + 0.3), d = u * u + v * v;
      if (d > 1 || d < 0.17) return null;
      return tone(GOLD, Math.floor((-u - v + 1.4) * 1.7));
    }), "#4a2408");
  }
  function scene(f) {
    const press = f < 10 ? 0 : f < 18 ? (f - 10) / 8 : f < 30 ? 1 : f < 40 ? 1 - (f - 30) / 10 : 0;
    const s = Math.round((1 - press) * 6);
    for (const d of [-1, 1]) {
      const X = v => 31 + d * v;
      part(() => {
        cap(X(2), 33, X(7 + s / 2), 42, 3, 2.6, STEEL);
        cap(X(-1), 31, X(2), 34, 3.6, 3, STEEL);
      });
      part(() => {
        cap(X(7 + s / 2), 42, X(11 + s), 52, 4, 4.3, GRIP);
        cap(X(11 + s), 52, X(10 + s), 59, 4.3, 3.6, GRIP);
      });
      for (let k = 0; k < 4; k++) seg(X(9 + s) - 1, 46 + k * 3, X(9 + s) + 2, 47 + k * 3, "#10286a");
      seg(X(6 + s / 2) - 1, 43, X(9 + s) - 2, 56, "#9fd0ff");
    }
    for (let k = 0; k <= 8; k++) {
      const w = 5 + s * 0.6;
      px(31 - w + k * w / 4, 43 + (k % 2 ? 2 : 0), "#d3dcec");
      px(31 - w + k * w / 4, 44 + (k % 2 ? 2 : 0), "#737f9e");
    }
    const gap = Math.round((1 - press) * 4);
    part(() => {
      cap(29, 29, 19 - gap, 22, 4, 3.8, STEEL);
      cap(19 - gap, 22, 20 - gap, 13, 3.8, 3.4, STEEL);
      cap(20 - gap, 13, 25 - gap, 11, 3.4, 3, STEEL);
    });
    part(() => {
      cap(33, 29, 43 + gap, 22, 4, 3.8, STEEL);
      cap(43 + gap, 22, 42 + gap, 13, 3.8, 3.4, STEEL);
      cap(42 + gap, 13, 37 + gap, 11, 3.4, 3, STEEL);
    });
    eyelet(31, 13, 3, 5);
    part(() => poly([[26 - gap, 9], [29 - gap, 11], [31 - gap, 13], [29 - gap, 15], [26 - gap, 15]], STEEL));
    part(() => poly([[34 + gap, 8], [37 + gap, 9], [37 + gap, 17], [34 + gap, 18]], STEEL));
    part(() => ell(31, 31, 5, 5, STEEL));
    ell(31, 31, 2, 2, ["#47506e", "#737f9e", "#d3dcec"]);
    seg(30, 32, 32, 30, K);
    eyelet(53, 27, 5, 3);
    eyelet(56, 37, 4, 3);
    eyelet(10, 33, 5, 3);
    if (f >= 18 && f < 28) {
      const k = f - 18;
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 0], [1, 0], [0, -1]]) {
        glint(31 + a * (8 + k), 13 + b * (6 + k / 2), k % 2 ? W : "#ffe77c");
      }
    }
    twinkle(f, 19, 31, 9);
    twinkle(f, 2, 52, 25);
    twinkle(f, 34, 11, 31);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return eyelet_punch_pliers_16bit;
},
function(){
const moroccan_octagonal_table_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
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

  const WOOD = ["#3a150c", "#5c2614", "#83391c", "#a85428", "#cf7a3c"];
  const PEARL = ["#fffdf4", "#ffd9ee", "#cdf4ff", "#e2d8ff", "#d4ffdf", "#fff1b8"];
  function scene(f) {
    const hue = i => PEARL[(i + Math.floor(f / 4)) % 6];
    part(() => { rect(17, 30, 4, 22, "#3a150c"); rect(47, 30, 4, 22, "#3a150c"); });
    const faces = [[6, 27, 21, 35, 0], [21, 35, 47, 35, 1], [47, 35, 62, 27, 2]];
    for (const [x0, y0, x1, y1, id] of faces) {
      part(() => area(x0, Math.min(y0, y1), x1, Math.max(y0, y1) + 27, (x, y) => {
        const u = (x - x0) / (x1 - x0), top = y0 + (y1 - y0) * u, v = y - top;
        if (v < 0 || v > 27) return null;
        const half = (x1 - x0) / 2, dx = Math.abs(x - (x0 + x1) / 2), hw = half - 3.5;
        if (dx < hw) {
          const arch = 10 + Math.pow(dx / hw, 2.2) * 6 - (dx < 1.5 ? 1.5 : 0);
          if (v > arch) return null;
          if (v > arch - 1.3) return "#e8b85a";
        }
        const tn = id === 0 ? 3 : id === 1 ? 2 : 1;
        if (v < 1.5) return WOOD[tn + 1];
        if (v > 6 && v < 7.2) return WOOD[tn - 1];
        if (v > 25) return WOOD[tn - 1];
        return dx > half - 1.5 ? WOOD[tn - 1] : WOOD[tn];
      }));
    }
    for (let i = 0; i < 6; i++) { px(9 + i * 2, 31 + i, hue(i)); px(48 + i * 2 + 1, 37 - i, hue(i + 3)); }
    for (let i = 0; i < 7; i++) {
      const x = 23 + i * 4;
      px(x, 39, hue(i + 1)); px(x - 1, 39, hue(i + 1)); px(x - 1, 38, W); px(x, 40, "#b9a8d8");
    }
    for (const x of [8, 19, 23, 45, 49, 60]) {
      const t = x < 21 ? 27 + (x - 6) * 8 / 15 : x > 47 ? 35 - (x - 47) * 8 / 15 : 35;
      px(x, t + 17, hue(x)); px(x, t + 21, hue(x + 2));
    }
    part(() => poly([[22, 8], [46, 8], [62, 17], [62, 26], [47, 35], [21, 35], [6, 26], [6, 17]], WOOD));
    part(() => poly([[23, 11], [45, 11], [57, 18], [57, 25], [45, 32], [23, 32], [11, 25], [11, 18]], ["#4a1c10", "#64280f", "#7a3418"]), "#e8b85a");
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      const x = 34 + Math.cos(a) * 25.5, y = 21.5 + Math.sin(a) * 12;
      px(x, y, hue(i)); px(x + 1, y, hue(i));
    }
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? 0.52 : 1;
      pts.push([34 + Math.cos(a) * 19 * r, 21.5 + Math.sin(a) * 9.5 * r]);
    }
    part(() => area(14, 11, 54, 32, (x, y) => {
      let inside = false;
      for (let i = 0, j = 15; i < 16; j = i++) {
        const [a, b] = pts[i], [c, d] = pts[j];
        if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) inside = !inside;
      }
      if (!inside) return null;
      const s = Math.floor((Math.atan2((y - 21.5) * 2, x - 34) + Math.PI) * 8 / Math.PI);
      return hue(s >> 1);
    }), "#2a7a80");
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      seg(34, 21.5, 34 + Math.cos(a) * 9, 21.5 + Math.sin(a) * 4.5, "#8fb8c8");
    }
    part(() => ell(34, 21.5, 5, 3, ["#1c6a78", "#2f9aa4", "#6fd8d4"]), "#e8b85a");
    px(33, 21, W);
    twinkle(f, 4, 19, 17, "#cdf4ff");
    twinkle(f, 20, 49, 26, "#ffd9ee");
    twinkle(f, 34, 38, 13, "#d4ffdf");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return moroccan_octagonal_table_16bit;
},
function(){
const tape_echo_unit_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
  function box(x, y, w, h, r, round) {
    const q = round || 0, n = r.length;
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const a = Math.min(i - x, x + w - 1 - i), b = Math.min(j - y, y + h - 1 - j);
      if (a < q && b < q && (q - a) * (q - a) + (q - b) * (q - b) > q * q + 0.5) return null;
      if (j - y < 2 || i - x < 1) return tone(r, n - 1);
      if (y + h - 1 - j < 2 || x + w - 1 - i < 2) return tone(r, 0);
      return tone(r, (i - x) + (j - y) < (w + h) * 0.45 ? n - 2 : Math.max(1, n - 3));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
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

  const BLK = ["#17131f", "#2a2536", "#443e55", "#675f7c"];
  const SIL = ["#666f88", "#949db4", "#c3cad9", "#eef1f8"];
  function scene(f, t) {
    part(() => { cap(20, 13, 23, 10, 1.6, 1.6, SIL); cap(23, 10, 45, 10, 1.6, 1.6, SIL); cap(45, 10, 48, 13, 1.6, 1.6, SIL); });
    part(() => { rect(10, 56, 8, 4, "#2a2536"); rect(50, 56, 8, 4, "#2a2536"); });
    part(() => box(5, 13, 58, 44, BLK, 4));
    rect(8, 15, 52, 27, "#0f2430");
    rect(9, 16, 50, 25, "#163646");
    for (let k = 0; k < 9; k++) { px(12 + k, 30 - k, "#2c5c6c"); px(15 + k, 33 - k, "#24505f"); }
    const wheels = [[18, 26, 8], [50, 26, 8], [34, 34, 4.5], [34, 20, 3]];
    for (const [x, y, r] of wheels) {
      part(() => ell(x, y, r, r, SIL));
      if (r > 4) {
        ell(x, y, r - 2.5, r - 2.5, "#3b4258");
        const n = 3, a0 = t * 4 / n;
        for (let k = 0; k < n; k++) {
          const a = a0 + k * Math.PI * 2 / n;
          cap(x, y, x + Math.cos(a) * (r - 2.5), y + Math.sin(a) * (r - 2.5), 0.8, 0.8, "#c3cad9");
        }
        ell(x, y, 1.6, 1.6, ["#8a4f0c", "#f4bd32", "#ffe77c"]);
      } else {
        const a = t * 4;
        px(x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5, "#3b4258");
        px(x, y, "#3b4258");
      }
    }
    const tape = [[18, 17], [27, 18], [34, 16], [41, 18], [50, 17], [57, 20], [59, 27], [55, 34], [48, 35], [38, 38], [34, 39], [30, 38], [20, 35], [13, 34], [9, 27], [11, 20], [18, 17]];
    let d = 0;
    const move = Math.floor(f / 2) % 6;
    for (let i = 1; i < tape.length; i++) {
      const [a, b] = tape[i - 1], [c, e] = tape[i];
      const n = Math.max(Math.abs(c - a), Math.abs(e - b));
      for (let k = 0; k < n; k++, d++) {
        const x = a + (c - a) * k / n, y = b + (e - b) * k / n;
        const hi = (d - move + 600) % 6 < 2;
        px(x, y, hi ? "#e8a860" : "#8a4a22");
        px(x, y + 1, hi ? "#a8682e" : "#5a2a14");
      }
    }
    part(() => box(8, 43, 52, 11, SIL, 2), "#17131f");
    for (let k = 0; k < 3; k++) {
      const x = 15 + k * 10;
      part(() => ell(x, 48.5, 3.6, 3.6, BLK));
      const a = -2.2 + k * 0.9 + (k === 1 ? Math.round(Math.sin(t) * 2) * 0.25 : 0);
      seg(x, 48.5, x + Math.cos(a) * 3, 48.5 + Math.sin(a) * 3, "#ffffff");
    }
    rect(43, 46, 6, 6, "#2a2536");
    for (let k = 0; k < 3; k++) {
      const h = 1 + Math.round((Math.sin(t * 4 + k * 2) + 1) * 1.8);
      rect(44 + k * 2, 51 - h, 1, h, "#ffcf4a");
    }
    const lv = Math.floor((Math.sin(t * 4) + 1) * 1.49);
    part(() => ell(54, 48.5, 3, 3, [["#14502c", "#1e7a40", "#2fa854"], ["#1e7a40", "#34c860", "#7cf09a"], ["#34c860", "#7cf09a", "#e8ffe0"]][lv]), "#17131f");
    if (lv === 2) star(54, 48, 4, "#7cf09a");
    twinkle(f, 14, 17, 21, "#c3cad9");
    twinkle(f, 36, 52, 16, "#c3cad9");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tape_echo_unit_16bit;
},
function(){
const catalase_potato_foam_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
  function box(x, y, w, h, r, round) {
    const q = round || 0, n = r.length;
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const a = Math.min(i - x, x + w - 1 - i), b = Math.min(j - y, y + h - 1 - j);
      if (a < q && b < q && (q - a) * (q - a) + (q - b) * (q - b) > q * q + 0.5) return null;
      if (j - y < 2 || i - x < 1) return tone(r, n - 1);
      if (y + h - 1 - j < 2 || x + w - 1 - i < 2) return tone(r, 0);
      return tone(r, (i - x) + (j - y) < (w + h) * 0.45 ? n - 2 : Math.max(1, n - 3));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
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

  const GLASS = ["#8fb4d0", "#b8d8ea", "#def1fa", "#ffffff"];
  const POT = ["#a8741c", "#d8a82c", "#f4d050", "#ffec98"];
  const FOAM = ["#b8c8e4", "#dce8f8", "#ffffff"];
  function inside(x, y) {
    if (y < 8 || y > 63) return false;
    if (y <= 50) return Math.abs(x - 34) <= 13;
    return (x - 34) * (x - 34) + (y - 50) * (y - 50) <= 172;
  }
  function bubble(x, y, r) {
    part(() => ell(x, y, r, r, FOAM), "#7f98bc");
    px(x - r * 0.4, y - r * 0.4, W);
  }
  function scene(f, t) {
    part(() => area(21, 8, 47, 63, (x, y) => {
      if (!inside(x, y)) return null;
      if (y > 28) return x < 25 ? "#c4ecf8" : x > 42 ? "#6cbcdc" : x > 38 ? "#8ad2ea" : "#a6e0f2";
      return x < 25 ? "#f4fcff" : x > 42 ? "#b8d8ea" : "#def1fa";
    }));
    part(() => poly([[27, 51], [34, 49], [42, 52], [43, 58], [37, 61], [29, 60], [25, 56]], POT), "#6a4410");
    part(() => poly([[29, 52], [33, 50], [38, 52], [34, 54]], ["#f4d050", "#ffec98", "#fff8c8"]), "#d8a82c");
    px(31, 57, "#a8741c"); px(38, 56, "#a8741c"); px(35, 59, "#ffec98");
    for (let k = 0; k < 9; k++) {
      const p = (f + k * 16 / 3 * 1) % 24 / 24, x = 28 + (k * 5) % 13 + Math.sin(p * 9 + k) * 1.6, y = 50 - p * 21;
      const r = k % 3 === 0 ? 2 : 1.2;
      ell(x, y, r + 0.8, r + 0.8, "#3f90b8"); ell(x, y, r - 0.3, r - 0.3, "#ffffff");
      if (r > 1.5) px(x + 1, y + 1, "#8ac4e0");
    }
    const puff = k => Math.sin(t * 4 + k * 1.7) * 0.8;
    const mound = [[25, 28, 4], [34, 29, 4.5], [43, 28, 4], [29, 23, 4.5], [39, 22, 5], [33, 17, 4.5], [40, 15, 3.5], [27, 16, 3.5], [34, 11, 3.8]];
    mound.forEach(([x, y, r], k) => bubble(x, y + Math.round(puff(k + 3)), r + puff(k)));
    for (let k = 0; k < 4; k++) {
      const p = (f + k * 12) % 48 / 48;
      const d = k % 2 ? 1 : -1;
      if (p < 0.75) bubble(34 + d * (6 + p * 16), 11 - Math.sin(p * 4) * 4 + p * p * 14, k < 2 ? 2 : 1.5);
    }
    part(() => { box(19, 7, 5, 4, GLASS, 1); box(45, 7, 5, 4, GLASS, 1); });
    seg(23, 14, 23, 46, "#ffffff"); seg(24, 14, 24, 30, "#ffffff"); seg(45, 30, 45, 48, "#d8f4ff");
    for (let y = 34; y <= 46; y += 4) seg(42, y, y % 8 === 2 ? 45 : 46, y, "#3f7ca0");
    twinkle(f, 10, 25, 36, "#bfe8ff");
    twinkle(f, 34, 42, 20, "#bfe8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return catalase_potato_foam_16bit;
},
function(){
const orchard_fruit_picker_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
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

  const WOOD = ["#5a3214", "#84501f", "#b4782f", "#dca650"];
  const REDM = ["#6e0f18", "#a81c22", "#da342c", "#ff6a4c"];
  const BAG = ["#a8946c", "#cdba90", "#e8d9b4", "#fbf2d8"];
  const APPLE = ["#7c0a1c", "#b81426", "#e62c34", "#ff6456", "#ffb4a0"];
  function scene(f, t) {
    const sw = Math.round(Math.sin(t) * 1.6);
    part(() => cap(9, 60, 33 + sw, 34, 3, 2.6, WOOD));
    seg(10, 59, 30 + sw, 37, "#ecc070");
    for (let k = 0; k < 3; k++) seg(9 + k * 2, 56 - k * 2, 13 + k * 2, 60 - k * 2, "#d8cba8");
    off(sw, 0, () => {
      part(() => { cap(31, 36, 37, 30, 3.6, 3.6, REDM); cap(36, 31, 30, 24, 1.6, 1.6, REDM); });
      part(() => { cap(31, 24, 29, 13, 1.5, 1.2, REDM); cap(29, 13, 33, 9, 1.2, 1, REDM); });
      part(() => { cap(43, 21, 43, 9, 1.4, 1.2, REDM); cap(43, 9, 44, 8, 1.2, 1, REDM); });
      part(() => { cap(55, 24, 58, 13, 1.5, 1.2, REDM); cap(58, 13, 54, 9, 1.2, 1, REDM); });
      part(() => ell(43, 24, 13.5, 5, ["#3a0810", "#5a0c14"]));
      const hop = Math.round(Math.abs(Math.sin(t * 2)) * 4);
      off(0, -hop, () => {
        part(() => { ell(39.5, 23, 7, 7.5, APPLE); ell(47, 23, 7, 7.5, APPLE); }, "#4a0410");
        px(43, 16, "#7c0a1c"); px(43, 17, "#7c0a1c");
        cap(43, 16, 45, 12, 0.8, 0.8, "#5a3214");
        part(() => poly([[45, 13], [49, 10], [53, 11], [50, 14]], ["#1e6a24", "#3a9c34", "#7cd050"]), "#123c14");
        ell(38, 20, 1.6, 2, "#ffb4a0"); px(37, 19, W);
      });
      part(() => area(29, 25, 57, 52, (x, y) => {
        const u = (x - 43) / 13.5, rim = 24 + Math.sqrt(Math.max(0, 1 - u * u)) * 5;
        const bulge = 43 + Math.sin(t * 2 - 0.8) * 0.8;
        const low = 30 + Math.sqrt(Math.max(0, 1 - u * u * u * u)) * (bulge - 24) + 1;
        if (Math.abs(u) > 1 || y < rim || y > low) return null;
        const fold = Math.sin(u * 7 + y * 0.12);
        const k = u < -0.45 ? 3 : u > 0.55 ? 1 : 2;
        return BAG[fold > 0.65 ? k - 1 : k];
      }));
      for (let x = 32; x <= 54; x += 4) { const u = (x - 43) / 13.5; const y = 26 + Math.sqrt(1 - u * u) * 5; px(x, y + 1, "#8a7650"); px(x + 1, y + 1, "#8a7650"); }
      part(() => area(28, 22, 58, 31, (x, y) => {
        const u = (x - 43) / 14, v = (y - 24) / 5.6, d = u * u + v * v;
        if (d > 1.08 || v < 0 || d < 0.62) return null;
        return x < 38 ? "#ff6a4c" : x < 50 ? "#da342c" : "#a81c22";
      }));
    });
    twinkle(f, 6, 57 + sw, 12);
    twinkle(f, 24, 31 + sw, 11);
    twinkle(f, 38, 35 + sw, 39, "#fbf2d8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return orchard_fruit_picker_16bit;
},
function(){
const mon_star_origami_drake_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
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

  const N0 = "#111a48", N1 = "#1c2a6a", N2 = "#2c4094", N3 = "#4660c0", N4 = "#7490e4";
  const GD = "#ffd450", GL = "#fff4b0";
  function fold(p, c) { part(() => poly(p, c), "#0a0f2c"); }
  function scene(f, t) {
    const a = Math.sin(t * 2), bob = Math.round(a * 1.6);
    off(0, bob, () => {
      const wy = Math.round(a * 13);
      fold([[34, 34], [40, 19 + wy], [44, 29 + wy * 0.6], [47, 25 + wy * 0.6], [45, 37]], N1);
      fold([[38, 40], [50, 45], [55, 52], [62, 43], [58, 56], [51, 57], [42, 49]], N2);
      fold([[58, 47], [62, 39], [62, 46]], GD);
      fold([[38, 44], [50, 49], [55, 54], [51, 57], [42, 49]], N1);
      fold([[20, 42], [30, 33], [44, 38], [42, 50], [28, 52]], N2);
      fold([[20, 42], [30, 33], [32, 44], [28, 52]], N3);
      fold([[32, 44], [44, 38], [42, 50]], N1);
      fold([[27, 49], [33, 49], [34, 58], [27, 58], [30, 55]], N1);
      fold([[37, 48], [43, 46], [46, 57], [39, 57], [41, 54]], N2);
      fold([[20, 42], [22, 25], [30, 27], [31, 36], [28, 41]], N3);
      fold([[20, 42], [22, 25], [25, 35]], N4);
      fold([[25, 16], [33, 8], [31, 19]], GD);
      fold([[20, 15], [23, 7], [26, 17]], "#e0a828");
      fold([[18, 16], [28, 14], [34, 22], [30, 30], [19, 30], [7, 27], [6, 23]], N3);
      fold([[18, 16], [28, 14], [24, 21], [6, 23]], N4);
      fold([[6, 23], [19, 27], [30, 30], [19, 30], [7, 27]], N2);
      seg(8, 27, 19, 28, "#0a0f2c");
      px(9, 23, N0); px(10, 23, N0);
      const shut = f % 48 > 43;
      if (shut) seg(19, 22, 23, 22, GL);
      else { ell(21, 21.5, 2.6, 3, "#fffdf0"); rect(20, 20, 2, 4, K); px(20, 20, W); }
      px(24, 26, "#ff8ab0"); px(25, 26, "#ff8ab0"); px(26, 26, "#ff8ab0");
      const wx = Math.round(Math.abs(a) * 2);
      const tip = [59 - wx, 24 + wy * 1.35];
      const e1 = [58, 34 + wy * 0.5], e2 = [50, 35 + wy * 0.35], e3 = [48, 43];
      fold([[30, 37], [38, 30 + wy * 0.45], tip, e1, e2, e3, [40, 42]], N2);
      fold([[30, 37], [38, 30 + wy * 0.45], tip, [40, 39]], N3);
      fold([[30, 37], [40, 39], e3, [40, 42]], N1);
      seg(33, 37, tip[0], tip[1], N4);
      seg(40, 39, e1[0], e1[1], "#0a0f2c"); seg(40, 39, e2[0], e2[1], "#0a0f2c");
      const stars = [[38, 37], [44, 33 + wy * 0.4], [tip[0] - 3, tip[1] + 2], [53, 34 + wy * 0.45]];
      for (let i = 1; i < stars.length; i++) seg(stars[i - 1][0], stars[i - 1][1], stars[i][0], stars[i][1], "#b08a30");
      stars.forEach(([x, y], i) => { rect(x, y, 2, 2, (Math.floor(f / 4) + i) % 4 ? GD : GL); });
      path([[23, 44], [28, 41], [33, 47], [39, 44]], "#b08a30");
      for (const [x, y] of [[23, 44], [28, 41], [33, 47], [39, 44], [52, 52], [23, 31], [27, 35]]) { px(x, y, GL); px(x + 1, y, GD); }
    });
    for (let k = 0; k < 7; k++) {
      const p = (f + k * 7) % 48 / 48;
      const x = 12 + (k * 19) % 46, y = 36 + (k * 11) % 16 + p * 12;
      if (p < 0.6 && k % 2 === 0) star(x, Math.min(61, y), p < 0.3 ? 1 : 0, "#ffd450");
      else if (p < 0.8) glint(x, Math.min(61, y), GD);
    }
    twinkle(f, 12, 50, 12);
    twinkle(f, 32, 10, 46);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mon_star_origami_drake_16bit;
},
function(){
const person_mosaic_tiler_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function box(x, y, w, h, r, round) {
    const q = round || 0, n = r.length;
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const a = Math.min(i - x, x + w - 1 - i), b = Math.min(j - y, y + h - 1 - j);
      if (a < q && b < q && (q - a) * (q - a) + (q - b) * (q - b) > q * q + 0.5) return null;
      if (j - y < 2 || i - x < 1) return tone(r, n - 1);
      if (y + h - 1 - j < 2 || x + w - 1 - i < 2) return tone(r, 0);
      return tone(r, (i - x) + (j - y) < (w + h) * 0.45 ? n - 2 : Math.max(1, n - 3));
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
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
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

  const SKIN = ["#b86a48", "#e09470", "#f8bc94", "#ffdcbc"];
  const HAIR = ["#3a1a10", "#5e2c18", "#8a4424", "#b86434"];
  const SHIRT = ["#1d5a5a", "#2a8076", "#3ea894", "#70d0b4"];
  const APRON = ["#8a3a12", "#c05c1c", "#e8842c", "#ffb04c"];
  const TR = ["#8a1020", "#c82430", "#f04a40", "#ff8a70"];
  const TG = ["#9a5c0c", "#d8961c", "#ffc83c", "#ffec90"];
  const TB = ["#122a78", "#1e48b4", "#3470e0", "#74b0ff"];
  const TW = ["#a89c84", "#d4c8ac", "#f2e9d0", "#fffaea"];
  function scene(f, t) {
    const bob = f % 24 < 12 ? 0 : 1;
    off(0, bob, () => {
      part(() => ell(21, 20, 14, 13, HAIR));
      part(() => poly([[9, 36], [16, 31], [28, 31], [35, 37], [36, 52], [8, 52]], SHIRT));
      part(() => poly([[15, 38], [28, 38], [33, 55], [10, 55]], APRON));
      seg(15, 38, 17, 32, "#c05c1c"); seg(28, 38, 26, 32, "#c05c1c");
      rect(16, 44, 11, 1, "#8a3a12");
      rect(17, 46, 3, 3, "#3470e0"); rect(21, 46, 3, 3, "#ffc83c"); rect(25, 46, 3, 3, "#3ea894");
      part(() => ell(22, 23, 11, 10, SKIN));
      part(() => poly([[10, 21], [12, 12], [20, 8], [30, 10], [34, 18], [28, 16], [24, 19], [18, 16], [14, 18]], HAIR));
      part(() => { poly([[11, 14], [32, 12], [32, 16], [11, 18]], TR); ell(10, 17, 2.5, 2.5, TR); });
      px(16, 15, "#ffec90"); px(21, 15, "#ffec90"); px(26, 14, "#ffec90");
      if (f % 48 > 20 && f % 48 < 36) {
        path([[16, 23], [18, 21], [20, 23]], K); path([[25, 23], [27, 21], [29, 23]], K);
      } else {
        rect(17, 21, 2, 4, K); rect(26, 21, 2, 4, K); px(17, 21, W); px(26, 21, W);
      }
      path([[20, 27], [22, 29], [24, 29], [26, 27]], "#8a2030");
      seg(22, 28, 24, 28, "#ff6a78");
      rect(14, 26, 3, 2, "#ff8a8a"); rect(28, 26, 3, 2, "#ff8a8a");
    });
    part(() => poly([[20, 49], [62, 49], [62, 62], [20, 62]], ["#5a3214", "#84501f", "#b4782f"]));
    part(() => rect(23, 37, 37, 23, "#d4c8ac"), "#4a2a10");
    const placed = f >= 16 && f < 42;
    const cols = 7, rows = 4;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = 24 + c * 5 + (c > 3 ? 1 : 0), y = 38 + r * 5 + (r > 1 ? 1 : 0);
                const isStar = ["...#...", "#######", ".#####.", ".##.##."][r][c] === "#";
        let ramp = isStar ? TB : TW;
        if (c === 3 && r === 2) ramp = TG;
        if (c === 3 && r === 1) {
          if (!placed) { rect(x, y, 4, 4, "#6a5a48"); continue; }
          ramp = TR;
        }
        rect(x, y, 4, 4, ramp[2]);
        rect(x, y, 4, 1, ramp[3]); rect(x, y + 3, 4, 1, ramp[1]);
        px(x, y, ramp[3]);
      }
    }
    let p = f < 16 ? f / 16 : f < 24 ? 1 : f < 40 ? 1 - (f - 24) / 16 : 0;
    p = p * p * (3 - 2 * p);
    const tx = Math.round(45 - 6 * p), ty = Math.round(23 + 20 * p);
    const carry = f < 16 || f >= 42;
    part(() => cap(32, 37, 43, 36 + p * 3, 3.6, 3, SHIRT));
    part(() => cap(43, 36 + p * 3, tx + 5, ty - 1, 2.6, 2.4, SKIN));
    if (carry) part(() => box(tx, ty, 6, 6, TR), "#4a0410");
    part(() => { ell(tx + 5, ty - 1, 3.2, 2.8, SKIN); cap(tx + 4, ty, tx + 2, ty + 1, 1.2, 1, SKIN); }, "#6a2c18");
    if (f >= 16 && f < 26) {
      const k = f - 16;
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 0], [1, 0], [0, -1], [1, 1], [-1, 1]]) {
        glint(41 + a * (4 + k * 1.6), 45 + b * (4 + k), k % 2 ? W : "#ffec90");
      }
    }
    twinkle(f, 20, 34, 43);
    twinkle(f, 25, 55, 49);
    twinkle(f, 29, 30, 54);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return person_mosaic_tiler_16bit;
},
function(){
const ui_web_webhook_pulse_ring_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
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

  const UB = ["#0e3a94", "#1666d8", "#2c96fa", "#7cd0ff"];
  const UP = ["#46148a", "#6c24c4", "#9a48f0", "#cc98ff"];
  const UG = ["#0a6438", "#129450", "#20c468", "#86f0a8"];
  function node(x, y, r, ramp) {
    part(() => ell(x, y, r + 2, r + 2, ["#a9b4d4", "#d5ddf2", "#f5f8ff"]), "#2a2c58");
    part(() => ell(x, y, r - 1, r - 1, ramp), ramp[0]);
    px(x - 4, y - 3, W); px(x - 3, y - 4, W);
  }
  function ring(x, y, r, c, c2) {
    const n = Math.ceil(r * 7);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, i % 3 ? c : c2);
    }
  }
  function scene(f) {
    const A = [34, 17], B = [18, 47], C = [50, 47];
    const go = f < 8 ? 0 : f < 24 ? (f - 8) / 16 : 1;
    const flow = Math.floor(f / 2) % 6;
    for (const [p, q] of [[A, B], [A, C], [B, C]]) {
      part(() => cap(p[0], p[1], q[0], q[1], 2.2, 2.2, ["#5a78c8", "#86aef0", "#c4e4ff"]), "#232a5c");
      for (let k = flow; k < 38; k += 6) {
        const u = k / 38;
        px(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, W);
      }
    }
    const hitA = f >= 2 && f < 14, hitBC = f >= 24 && f < 40;
    node(A[0], A[1], f >= 4 && f < 8 ? 9 : 8, UB);
    node(B[0], B[1], f >= 24 && f < 28 ? 9 : 8, UP);
    node(C[0], C[1], f >= 24 && f < 28 ? 9 : 8, UG);
    part(() => poly([[36, 11], [30, 18], [33, 18], [31, 23], [38, 15], [35, 15]], ["#ffd84a", "#fff4a0", "#ffffff"]), "#0e3a94");
    part(() => { ell(18, 44, 2.8, 2.8, "#ffffff"); poly([[13, 52], [15, 48], [21, 48], [23, 52]], "#ffffff"); }, "#46148a");
    part(() => path([[45, 47], [48, 50], [54, 43]], "#ffffff"), "#0a6438");
    path([[45, 48], [48, 51], [54, 44]], "#ffffff");
    if (go > 0 && go < 1) {
      for (const q of [B, C]) {
        for (let k = 3; k >= 0; k--) {
          const u = Math.max(0, go - k * 0.07);
          const x = A[0] + (q[0] - A[0]) * u, y = A[1] + (q[1] - A[1]) * u;
          if (k) ell(x, y, 3.2 - k * 0.6, 3.2 - k * 0.6, ["#8ae0ff", "#a8e8ff", "#d4f4ff"][3 - k]);
          else { part(() => ell(x, y, 4, 4, ["#7cd0ff", "#d4f4ff", "#ffffff"]), "#1666d8"); star(x, y, 2, "#d4f4ff"); }
        }
      }
    }
    if (hitA) ring(A[0], A[1], 10 + (f - 2) * 0.2, "#2c96fa", "#7cd0ff");
    if (hitBC) {
      const r = 10 + (f - 24) % 8 * 0.45;
      ring(B[0], B[1], r, f < 32 ? "#9a48f0" : "#cc98ff", "#ffffff");
      ring(C[0], C[1], r, f < 32 ? "#20c468" : "#86f0a8", "#ffffff");
    }
    twinkle(f, 40, 56, 24, "#7cd0ff");
    twinkle(f, 14, 10, 30, "#cc98ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ui_web_webhook_pulse_ring_16bit;
},
function(){
const beach_lifeguard_chair_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
  function box(x, y, w, h, r, round) {
    const q = round || 0, n = r.length;
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const a = Math.min(i - x, x + w - 1 - i), b = Math.min(j - y, y + h - 1 - j);
      if (a < q && b < q && (q - a) * (q - a) + (q - b) * (q - b) > q * q + 0.5) return null;
      if (j - y < 2 || i - x < 1) return tone(r, n - 1);
      if (y + h - 1 - j < 2 || x + w - 1 - i < 2) return tone(r, 0);
      return tone(r, (i - x) + (j - y) < (w + h) * 0.45 ? n - 2 : Math.max(1, n - 3));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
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

  const WD = ["#8894b4", "#bcc8de", "#e6ecf8", "#ffffff"];
  const RD = ["#8a1018", "#c42024", "#ee4436", "#ff8468"];
  const CN = ["#c8a870", "#ead4a0", "#fff0c8", "#fffbe8"];
  function scene(f, t) {
    const s = Math.round(Math.sin(t * 2) * 1.6);
    part(() => ell(34, 59, 26, 3.2, ["#b88c48", "#dcb468", "#f4d88c"]));
    part(() => { cap(25, 36, 19, 55, 1.8, 2, ["#6c7898", "#98a4c4", "#bcc8de"]); cap(43, 36, 49, 55, 1.8, 2, ["#6c7898", "#98a4c4", "#bcc8de"]); });
    part(() => { cap(22, 34, 13, 59, 2.3, 2.6, WD); });
    part(() => { cap(46, 34, 55, 59, 2.3, 2.6, WD); });
    part(() => { cap(18, 45, 49, 57, 1, 1, WD); cap(50, 45, 19, 57, 1, 1, WD); });
    part(() => { cap(28, 36, 25, 58, 1.4, 1.4, WD); cap(40, 36, 43, 58, 1.4, 1.4, WD); });
    for (let y = 40; y <= 56; y += 5) {
      const d = (y - 36) / 23 * 3;
      part(() => box(Math.round(28 - d), y, Math.round(13 + d * 2), 3, WD));
    }
    part(() => { box(23, 22, 3, 13, WD); box(42, 22, 3, 13, WD); });
    part(() => { box(26, 24, 16, 3, WD); box(26, 28, 16, 3, WD); });
    part(() => box(16, 32, 36, 6, WD, 1));
    part(() => { box(17, 26, 7, 3, WD); box(44, 26, 7, 3, WD); box(18, 29, 3, 3, WD); box(47, 29, 3, 3, WD); });
    part(() => cap(34, 8, 34, 30, 1.2, 1.2, ["#666f88", "#949db4", "#e6ecf8"]));
    part(() => area(12, 4, 58, 24, (x, y) => {
      const u = (x - 34 - s * (y - 6) / 14) / 21;
      if (Math.abs(u) > 1) return null;
      const top = 18 - Math.sqrt(1 - u * u) * 10.5;
      const wave = Math.sin((x * 0.8) - t * 4);
      const bot = 18 + (Math.abs(Math.sin((x - 34 - s) * Math.PI / 7)) * 2.6) + (wave > 0.5 ? 1 : 0);
      if (y < top || y > bot) return null;
      const stripe = Math.floor((u / Math.max(0.35, Math.sqrt((y - top) / 14 + 0.12)) + 5) * 2.2) % 2;
      const ramp = stripe ? RD : CN;
      const k = y > 17 ? 1 : u < -0.4 ? 3 : u > 0.5 ? 1 : 2;
      return ramp[k];
    }));
    seg(14, 18, 54, 18, "#8a1018");
    part(() => ell(34, 7, 1.8, 1.8, RD));
    const sw = Math.round(Math.sin(t * 2 - 1));
    seg(46, 32, 48 + sw, 38, "#d8cba8");
    part(() => area(40, 36, 58, 54, (x, y) => {
      const dx = x - 49 - sw, dy = y - 45, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 7.8 || d < 3) return null;
      const white = Math.abs(dx) < 2 || Math.abs(dy) < 2;
      const l = (-dx - dy) / 9;
      return white ? (l < -0.2 ? "#bcc8de" : "#ffffff") : RD[l > 0.45 ? 3 : l > -0.3 ? 2 : 1];
    }));
    twinkle(f, 12, 22, 13);
    twinkle(f, 34, 52, 58, "#fff0c8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return beach_lifeguard_chair_16bit;
}
]);
