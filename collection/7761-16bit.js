window.pixelBatch("7761-16bit",[
function(){
const fragile_glass_walkway_16bit = (() => {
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

  const SV = ["#565f7c", "#8a94b0", "#c2cade", "#f4f7ff"];
  const CRACKS = [
    [[33, 32], [28, 29], [24, 30], [19, 26], [16, 26]],
    [[33, 32], [38, 28], [40, 24], [46, 23], [48, 21]],
    [[33, 32], [37, 36], [44, 36], [48, 40], [54, 41]],
    [[33, 32], [30, 37], [22, 38], [18, 42], [13, 43]],
    [[33, 32], [33, 26], [30, 23], [31, 20]],
    [[24, 30], [21, 33], [15, 34]],
    [[44, 36], [49, 32], [54, 33]]
  ];
  function scene(f, t) {
    const b = Math.round(Math.sin(t) * 2);
    for (const [x, y, s, ph] of [[15, 57, 3.6, 0], [34, 59, 2.6, 2], [52, 56, 4, 4]]) {
      const d = Math.round(Math.sin(t * 2 + ph) * 1.4);
      part(() => poly([[x - s, y + d], [x, y - s + d], [x + s, y + d], [x + 1, y + s + d]], ["#4a90c4", "#86c8ec", "#d8f4ff"]), "#22406a");
    }
    off(0, b, () => {
      part(() => poly([[5, 42], [63, 42], [63, 49], [59, 52], [9, 52], [5, 49]], ["#2c6c9c", "#44906c", "#44906c"].map((c, i) => ["#2a6494", "#3c88b8", "#5cacd4"][i])));
      part(() => poly([[17, 15], [51, 15], [63, 42], [5, 42]], ["#78c0e8", "#96d4f4", "#b4e6fc", "#d4f4ff"]), "#22406a");
      for (let i = 0; i < 12; i++) {
        px(40 - i, 18 + i, "#eefcff"); px(41 - i, 18 + i, "#eefcff"); px(44 - i, 18 + i, "#eefcff");
        px(54 - i, 28 + i, "#eefcff");
      }
      seg(8, 45, 60, 45, "#8ad0ee"); seg(12, 48, 26, 48, "#8ad0ee"); seg(48, 47, 56, 47, "#c8f0ff");
      seg(19, 17, 49, 17, "#f4fdff");
      const n = f < 6 ? 0 : f < 14 ? (f - 5) / 8 : f < 34 ? 1 : f < 42 ? 1 - (f - 34) / 8 : 0;
      for (const c of CRACKS) {
        const m = (c.length - 1) * n;
        for (let i = 0; i < Math.ceil(m); i++) {
          const u = Math.min(1, m - i);
          const x = c[i][0] + (c[i + 1][0] - c[i][0]) * u, y = c[i][1] + (c[i + 1][1] - c[i][1]) * u;
          seg(c[i][0], c[i][1] + 1, x, y + 1, "#3a78ac");
          seg(c[i][0], c[i][1], x, y, f >= 14 && f < 22 ? "#ffffff" : "#eefaff");
        }
      }
      if (f >= 6 && f < 18) star(33, 32, f < 10 ? 2 : f < 14 ? 4 : 2, "#bfeaff");
      for (const p of [
        [[16, 14], [25, 14], [24, 18], [19, 18], [17, 23], [12, 23]],
        [[52, 14], [43, 14], [44, 18], [49, 18], [51, 23], [56, 23]],
        [[5, 42], [8, 34], [12, 34], [10, 39], [17, 39], [17, 43], [5, 43]],
        [[63, 42], [60, 34], [56, 34], [58, 39], [51, 39], [51, 43], [63, 43]]
      ]) part(() => poly(p, SV));
      for (const [x, y] of [[19, 16], [49, 16], [9, 41], [59, 41]]) { px(x, y, "#ffffff"); px(x + 1, y, "#565f7c"); }
      part(() => { box(5, 44, 4, 6, SV); box(59, 44, 4, 6, SV); });
    });
    twinkle(f, 18, 18, 16 + b);
    twinkle(f, 38, 54, 38 + b);
    twinkle(f, 2, 24, 50);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return fragile_glass_walkway_16bit;
},
function(){
const bg_desert_star_caravan_16bit = (() => {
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

  function camel(x, y, f, ph) {
    const C = "#1a0d24", RIM = "#c87868";
    const st = Math.floor((f + ph) / 6) % 4;
    const l = [[-1, 1], [0, 0], [1, -1], [0, 0]][st];
    part(() => {
      seg(x - 4, y - 4, x - 4 + l[0], y + 1, C); seg(x - 2, y - 4, x - 2 + l[1], y + 1, C);
      seg(x + 2, y - 4, x + 2 + l[1], y + 1, C); seg(x + 4, y - 4, x + 4 + l[0], y + 1, C);
      ell(x, y - 5, 5.2, 2.4, C);
      ell(x - 1, y - 8, 2.4, 2.4, C);
      cap(x + 4, y - 5, x + 7, y - 10, 1.2, 0.9, C);
      rect(x + 6, y - 11, 4, 2, C);
      rect(x - 2, y - 13, 2, 3, C); rect(x - 2, y - 14, 2, 1, C);
      seg(x - 6, y - 5, x - 7, y - 2, C);
    }, null);
    px(x - 2, y - 10, RIM); px(x - 1, y - 10, RIM); px(x + 8, y - 11, RIM); px(x - 4, y - 7, RIM);
    rect(x - 2, y - 7, 3, 2, "#a82c40");
  }
  function ridge(x) { return 41 + Math.sin(x * 0.11 + 0.8) * 3.2; }
  function panel(fn) {
    area(5, 6, 62, 61, (x, y) => {
      const a = Math.min(x - 5, 62 - x), b = Math.min(y - 6, 61 - y);
      if (a < 6 && b < 6 && (6 - a) * (6 - a) + (6 - b) * (6 - b) > 38) return null;
      return fn(x, y);
    });
  }
  function scene(f, t) {
    part(() => panel((x, y) => {
      const bands = ["#0c0c34", "#141650", "#1f226a", "#31307e", "#4e3c88", "#7c4c88"];
      const v = (y - 5) / 7 + ((x + y) % 2 ? 0.25 : 0);
      return bands[Math.min(5, Math.floor(v))];
    }));
    const stars = [[9, 12], [16, 10], [22, 18], [29, 8], [36, 15], [40, 9], [58, 24], [12, 24], [30, 24], [55, 9], [46, 27], [19, 29], [38, 30], [60, 15]];
    stars.forEach(([x, y], i) => {
      const k = (Math.floor(f / 3) + i * 5) % 16;
      if (k < 3 && i % 3 === 0) star(x, Math.max(10, y), k === 1 ? 2 : 1, "#c8d4ff");
      else px(x, y, k < 8 ? "#ffffff" : "#8890d0");
    });
    part(() => area(42, 8, 56, 22, (x, y) => {
      const a = (x - 49) * (x - 49) + (y - 15) * (y - 15);
      const b = (x - 52.5) * (x - 52.5) + (y - 13) * (y - 13);
      if (a > 38 || b < 30) return null;
      return x < 45 ? "#fffbe0" : "#ffe68a";
    }), "#6a5aa0");
    panel((x, y) => y > 36 + Math.sin(x * 0.085 + 3.6) * 4 ? "#5a3470" : null);
    panel((x, y) => {
      const r = ridge(x);
      if (y < r) return null;
      if (y < r + 1.5) return "#f0a878";
      if (y < r + 6 + Math.sin(x * 0.2) * 2) return "#b86468";
      return "#8a4464";
    });
    panel((x, y) => {
      const r = 53 + Math.sin(x * 0.09 - 0.6) * 4;
      if (y < r) return null;
      if (y < r + 1.5) return "#8a4c70";
      return (x * 3 + y * 5) % 29 === 0 ? "#6a3660" : "#452450";
    });
    [[13, 0], [30, 8], [47, 16]].forEach(([x, ph]) => {
      const y = Math.round(ridge(x)) - 1;
      const bob = Math.floor((f + ph) / 6) % 2;
      camel(x, y - bob, f, ph);
      const lx = x + 11, ly = y - 6 - bob;
      seg(x + 8, y - 11 - bob, lx, ly - 2, "#1a0d24");
      const g2 = Math.sin(t * 3 + ph) > 0 ? 3.2 : 2.6;
      ell(lx, ly, g2, g2, "#d87838");
      ell(lx, ly, 1.8, 1.8, "#ffc84a");
      px(lx, ly, "#fffbe0");
    });
    twinkle(f, 6, 26, 12, "#c8d4ff");
    twinkle(f, 30, 14, 17, "#c8d4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bg_desert_star_caravan_16bit;
},
function(){
const toy_wooden_bowling_animals_16bit = (() => {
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

  const WOOD = ["#8a5220", "#b97c34", "#dea85a", "#f6d08a"];
  const BEAR = ["#5a2c12", "#86481e", "#ae6a30", "#d49250"];
  const RAB = ["#b09ab4", "#d8c8dc", "#f4ecf6", "#ffffff"];
  const PAN = ["#a8aec4", "#d4d8e8", "#f4f5fc", "#ffffff"];
  const BLK = ["#1c1428", "#2e2440", "#4a3c60"];
  const RB = ["#6e0814", "#b01420", "#e4302c", "#ff6c50", "#ffc4b0"];
  function pin(x, kind, lean) {
    const sk = (y, fn) => off(lean * (52 - y) / 34, 0, fn);
    const head = kind === 0 ? BEAR : kind === 1 ? RAB : PAN;
    const body = kind === 0 ? ["#1e5a9a", "#2c7cc8", "#48a4e8", "#88ccff"] : kind === 1 ? ["#a82c60", "#d84884", "#f874a8", "#ffaccc"] : ["#1c6a34", "#2a9448", "#48bc60", "#8ce48c"];
    sk(46, () => part(() => { ell(x, 45, 8, 9.5, WOOD); }));
    sk(36, () => part(() => { ell(x, 36, 5, 4, WOOD); }, null));
    sk(44, () => { part(() => area(x - 8, 40, x + 8, 47, (i, j) => {
      const u = (i - x) / 8.2, v = (j - 45) / 9.7;
      return u * u + v * v > 1 ? null : body[i - x < -4 ? 3 : i - x < 1 ? 2 : i - x < 5 ? 1 : 0];
    }), body[0]); px(x, 43, W); px(x - 1, 44, "#ffe66d"); px(x, 44, "#ffe66d"); px(x + 1, 44, "#ffe66d"); px(x, 45, "#ffe66d"); });
    sk(26, () => {
      part(() => {
        if (kind === 1) { ell(x - 3.5, 15, 2.6, 8, RAB, -0.12); ell(x + 3.5, 15, 2.6, 8, RAB, 0.12); }
        else { const e = kind === 0 ? BEAR : BLK; ell(x - 6, 20, 3.4, 3.4, e); ell(x + 6, 20, 3.4, 3.4, e); }
      });
      if (kind === 1) { cap(x - 3.7, 11, x - 3.2, 19, 0.7, 0.7, "#ff9cbc"); cap(x + 3.7, 11, x + 3.2, 19, 0.7, 0.7, "#ff9cbc"); }
      if (kind === 0) { px(x - 6, 20, "#f0b080"); px(x + 6, 20, "#f0b080"); }
      part(() => ell(x, 28, 8.6, 8.4, head));
      if (kind === 2) { ell(x - 3.5, 28, 2.4, 3, BLK[1], 0.6); ell(x + 3.5, 28, 2.4, 3, BLK[1], -0.6); }
      if (kind === 0) ell(x, 32, 4, 3, ["#e8b880", "#ffd8a8", "#fff0d0"]);
      rect(x - 4, 27, 2, 3, K); rect(x + 3, 27, 2, 3, K); px(x - 4, 27, W); px(x + 3, 27, W);
      rect(x - 1, 31, 2, 1, kind === 1 ? "#e04878" : K); px(x - 1, 33, K); px(x, 32, K); px(x + 1, 33, K);
      px(x - 6, 31, "#ff8a9a"); px(x - 5, 31, "#ff8a9a"); px(x + 5, 31, "#ff8a9a"); px(x + 6, 31, "#ff8a9a");
    });
  }
  function scene(f, t) {
    const wob = f >= 16 && f < 44 ? Math.sin((f - 16) * Math.PI / 6) * (44 - f) / 28 * 2.6 : 0;
    pin(17, 0, -wob);
    pin(51, 2, wob);
    pin(34, 1, wob * 0.6);
    let bx, by;
    if (f < 16) { const p = f / 16; bx = 13 + 15 * p * p; by = 57 - 3 * p; }
    else { const p = (f - 16) / 32, q = p * p * (3 - 2 * p); bx = 28 - 15 * q; by = 54 + 3 * q - Math.abs(Math.sin(p * Math.PI * 2)) * 2 * (1 - p); }
    part(() => ell(bx, by, 6.8, 6.8, RB));
    const ang = bx / 6;
    for (let k = 0; k < 3; k++) {
      const a = ang + k * Math.PI * 2 / 3;
      px(bx + Math.cos(a) * 4, by + Math.sin(a) * 4, "#8a0c18");
    }
    px(bx - 3, by - 3, "#ffc4b0"); px(bx - 2, by - 4, "#ffffff"); px(bx - 3, by - 2, "#ffffff");
    if (f > 6 && f < 16) for (let k = 0; k < 3; k++) seg(bx - 8 - k, by - 3 + k * 3, bx - 8, by - 3 + k * 3, "#c89460");
    if (f >= 15 && f < 22) { star(31, 50, f < 18 ? 3 : 2, "#ffd840"); star(38, 55, 1, "#ffd840"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return toy_wooden_bowling_animals_16bit;
},
function(){
const resistance_band_loop_16bit = (() => {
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

  const CORAL = ["#98203c", "#d8405c", "#fc6c78", "#ff9c98", "#ffd4cc"];
  const SKY = ["#105c8c", "#1c8cc4", "#38bce8", "#80e0fa", "#d4f8ff"];
  function scene(f) {
    let p = f < 8 ? 0 : f < 22 ? (f - 8) / 14 : f < 30 ? 1 : f < 36 ? 1 - (f - 30) / 6 * 1.12 : f < 42 ? -0.12 + (f - 36) / 6 * 0.18 : 0.06 - (f - 42) / 6 * 0.06;
    if (f >= 8 && f < 22) p = p * p * (3 - 2 * p);
    const rx = 19 + p * 9, ry = 15 - p * 5.5, th = 5.6 - p * 1.4;
    function loop(cx, cy, a, ramp, from, to) {
      const ca = Math.cos(a), sa = Math.sin(a);
      const pts = [];
      for (let i = from; i <= to; i++) {
        const q = i / 90 * Math.PI * 2;
        const u = Math.cos(q) * (rx - th / 2), v = Math.sin(q) * (ry - th / 2);
        pts.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
      }
      part(() => pts.forEach(([x, y]) => ell(x, y, th / 2, th / 2, ramp[1])), ramp[0]);
      pts.forEach(([x, y]) => ell(x - 0.4, y - 0.7, th / 2 - 1.2, th / 2 - 1.2, ramp[2]));
      pts.forEach(([x, y], i) => {
        const q = from + i;
        if (y - cy < 0 && q % 3 !== 0) px(x - 1, y - 1.4, ramp[3]);
        if ((q + 90) % 18 === 0) { px(x, y - 1, ramp[4]); px(x, y, ramp[4]); px(x, y + 1, ramp[3]); }
      });
    }
    const wob = f >= 30 && f < 42 ? Math.round(Math.sin(f * 1.6) * 1.2) : 0;
    loop(34, 30 + wob, 0.42, CORAL, 0, 90);
    loop(34, 38 - wob, -0.42, SKY, 0, 90);
    for (let q = 0; q < 90; q++) {
      const a = q / 90 * Math.PI * 2, u = Math.cos(a) * (rx - th / 2), v = Math.sin(a) * (ry - th / 2);
      const x = 34 + u * Math.cos(0.42) - v * Math.sin(0.42), y = 30 + wob + u * Math.sin(0.42) + v * Math.cos(0.42);
      if (x < 34 && y > 30) { loop(34, 30 + wob, 0.42, CORAL, q - 3, q + 3); break; }
    }
    if (f >= 10 && f < 30) {
      const k = Math.floor(f / 3) % 2;
      for (const d of [-1, 1]) {
        const x = 34 + d * (23 + k);
        path([[x, 11], [x + d * 4, 15], [x, 19]], "#6a5a9c");
        path([[x, 49], [x + d * 4, 53], [x, 57]], "#6a5a9c");
      }
    }
    if (f >= 30 && f < 38) {
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]]) {
        const x = 34 + a * (18 + (f - 30)), y = 34 + b * 22;
        seg(x, y, x + a * 2, y + b * 2, "#fc6c78");
      }
    }
    twinkle(f, 2, 19, 21);
    twinkle(f, 20, 50, 46);
    twinkle(f, 34, 48, 22);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return resistance_band_loop_16bit;
},
function(){
const beefeater_tudor_bonnet_16bit = (() => {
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

  const VEL = ["#171020", "#281b36", "#3e2c52", "#5a4474", "#7e66a0"];
  const RD = ["#860c1c", "#c41c28", "#ee3c38"];
  const GD = ["#8a5408", "#d0921c", "#fcc838", "#ffec88"];
  function scene(f, t) {
    const b = Math.round(Math.sin(t) * 1.2);
    part(() => ell(34, 47, 29, 11, VEL));
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI;
      px(34 + Math.cos(a) * 27, 47 + Math.sin(a) * 9.4, i % 2 ? "#5a4474" : "#7e66a0");
    }
    part(() => area(12, 31, 56, 50, (x, y) => {
      const u = (x - 34) / 20.5;
      if (Math.abs(u) > 1) return null;
      const d = Math.sqrt(1 - u * u) * 4;
      if (y < 31 + d || y > 43 + d) return null;
      const v = y - 31 - d, k = u < -0.55 ? 2 : u > 0.6 ? 0 : 1;
      if (v < 2) return ["#c8c0d8", "#ffffff", "#ffffff"][k];
      if (v < 4) return RD[k];
      if (v < 8) return GD[k + 1];
      if (v < 10) return RD[k];
      return ["#c8c0d8", "#f0ecf8", "#ffffff"][k];
    }));
    const edge = u => 31 + Math.sqrt(1 - u * u) * 4;
    for (let x = 17; x <= 52; x += 7) {
      const u = (x - 34) / 20.5, y = Math.round(edge(u)) + 6;
      part(() => ell(x, y, 2.6, 2.6, GD), "#5a2c04");
      px(x, y, "#c41c28"); px(x - 1, y - 1, "#fffbe0");
    }
    off(b, -2, () => {
      part(() => area(5, 9, 63, 40, (x, y) => {
        const u = (x - 34) / 27, s = Math.sin(Math.atan2(y - 22, (x - 34) * 0.5) * 14);
        const v = (y - 25) / (y < 25 ? 13 : 11.5);
        const r = 1 + Math.sin(Math.atan2(v, u) * 14) * 0.028;
        if (u * u + v * v > r * r) return null;
        const l = -0.45 * u - 0.6 * v + 0.35;
        let k = l > 0.65 ? 3 : l > 0.25 ? 2 : l > -0.3 ? 1 : 0;
        const d = u * u + v * v;
        if (d > 0.08) { if (s > 0.7) k = Math.min(4, k + 1); else if (s < -0.7) k = Math.max(0, k - 1); }
        return VEL[k];
      }));
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * Math.PI * 2 + 0.11;
        seg(34 + Math.cos(a) * 6, 21 + Math.sin(a) * 2.6, 34 + Math.cos(a) * 18, 22 + Math.sin(a) * 8, VEL[1]);
      }
      part(() => ell(34, 20.5, 5, 2.6, VEL), "#171020");
      px(32, 19, "#a48cc8");
    });
    part(() => { poly([[52, 40], [58, 52], [55, 51], [53, 55], [49, 43]], RD); poly([[53, 40], [63, 49], [59, 49], [58, 53], [52, 44]], ["#c8c0d8", "#f0ecf8", "#ffffff"]); });
    part(() => ell(51, 40, 4.6, 4.6, GD), "#5a2c04");
    ell(51, 40, 2.4, 2.4, RD); px(50, 39, W);
    const gx = 14 + (f % 24) * 1.8;
    if (gx < 54) { const u = (gx - 34) / 20.5; const y = Math.round(edge(u)) + 6; if (Math.abs(u) < 0.96) star(gx, y, 2, "#ffec88"); }
    twinkle(f, 12, 51, 37);
    twinkle(f, 36, 17, 40);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return beefeater_tudor_bonnet_16bit;
},
function(){
const oat_milk_maple_latte_16bit = (() => {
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 3) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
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

  const CER = ["#a88058", "#cca878", "#e8cc9c", "#f8e4bc", "#fff6dc"];
  const FOAM = ["#d8b890", "#eed8b4", "#fcefd6", "#fffbf0"];
  const AMB = ["#7a2e04", "#b4520a", "#e48416", "#ffb830", "#ffe694"];
  function scene(f, t) {
    part(() => ell(29, 58, 24, 5.5, ["#3a6a5c", "#549480", "#7cbca4", "#a8dcc4"]));
    part(() => area(44, 30, 62, 52, (x, y) => {
      const u = (x - 46) / 12, v = (y - 41) / 10.5, d = u * u + v * v;
      if (d > 1 || d < 0.3 || x < 46) return null;
      return CER[v < -0.5 ? 3 : u > 0.5 && v > 0 ? 1 : 2];
    }));
    part(() => poly([[11, 30], [47, 30], [46, 48], [42, 57], [36, 60], [22, 60], [16, 57], [12, 48]], ["#cca878", "#cca878", "#e8cc9c", "#f8e4bc", "#f8e4bc"]));
    seg(15, 34, 16, 50, "#fff6dc"); seg(16, 34, 17, 46, "#fff6dc");
    seg(43, 36, 41, 52, "#cca878");
    part(() => ell(29, 30, 18.5, 5, CER));
    part(() => {
      ell(29, 29, 16.5, 4, FOAM);
      ell(20, 27, 7, 5.5, FOAM); ell(38, 27, 7, 5.5, FOAM);
      ell(29, 24, 10, 7.5, FOAM);
    }, "#8a6440");
    for (const [x, y] of [[18, 28], [23, 30], [36, 29], [41, 27], [26, 20], [33, 26], [21, 24]]) { px(x, y, "#d8b890"); px(x, y - 1, "#ffffff"); }
    const drip = [[17, 27], [22, 29], [27, 25], [32, 29], [37, 25], [42, 29]];
    const top = [[22, 21], [26, 23], [31, 19], [36, 22]];
    part(() => {
      for (let i = 1; i < drip.length; i++) cap(drip[i - 1][0], drip[i - 1][1], drip[i][0], drip[i][1], 1.2, 1.2, AMB[2]);
      for (let i = 1; i < top.length; i++) cap(top[i - 1][0], top[i - 1][1], top[i][0], top[i][1], 1.1, 1.1, AMB[2]);
      const len = 36 + Math.round((Math.sin(t) + 1) * 3);
      cap(18, 28, 18, len, 1.4, 1.1, AMB[2]);
      ell(18, len, 2, 2.4, AMB);
    }, AMB[0]);
    let d = 0;
    for (let i = 1; i < drip.length; i++) {
      const [a, b] = drip[i - 1], [c, e] = drip[i];
      for (let k = 0; k < 6; k++, d++) {
        const on = (d - f * 1.5 + 144) % 36 < 6;
        px(a + (c - a) * k / 6, b + (e - b) * k / 6 - 1, on ? "#fffbe0" : AMB[3]);
      }
    }
    seg(17, 29, 17, 34, AMB[3]);
    for (let i = 1; i < top.length; i++) seg(top[i - 1][0], top[i - 1][1] - 1, top[i][0], top[i][1] - 1, AMB[3]);
    part(() => poly([[30, 39], [32, 43], [35, 41], [35, 45], [39, 45], [36, 48], [38, 51], [33, 50], [31, 52], [30, 50], [29, 52], [27, 50], [22, 51], [25, 48], [22, 45], [26, 45], [26, 41], [29, 43]], ["#a83c08", "#d86410", "#f49020"]), "#6a2404");
    seg(30, 44, 30, 55, "#8a3004"); seg(30, 49, 34, 46, "#ffc050"); seg(30, 49, 27, 46, "#ffc050");
    steam(21, 18, 11, f, 0);
    steam(31, 14, 10, f, 2);
    steam(40, 19, 11, f, 4);
    twinkle(f, 10, 30, 19, "#ffe694");
    twinkle(f, 32, 16, 40);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return oat_milk_maple_latte_16bit;
},
function(){
const enamel_cloisonne_jar_16bit = (() => {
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

  const LAP = ["#0a1050", "#122078", "#1a34a8", "#2854d4", "#5c90f4"];
  const GD = ["#7a4a08", "#c08a18", "#f0c434", "#fff088"];
  const PEO = ["#a0125c", "#d82c7c", "#fc589c", "#ff8cbc", "#ffd0e4"];
  const LEAF = ["#0c5c48", "#149470", "#38c494"];
  function petal(x, y, rx, ry, a, lv) {
    part(() => ell(x, y, rx, ry, [PEO[lv], PEO[lv + 1], PEO[lv + 2]], a), GD[2]);
  }
  function scene(f, t) {
    part(() => poly([[22, 55], [46, 55], [49, 61], [19, 61]], GD));
    const rad = y => y < 20 ? 0 : 23.5 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 38) / 20.5, 2)));
    part(() => area(10, 21, 58, 57, (x, y) => {
      const r = rad(y);
      if (Math.abs(x - 34) > r) return null;
      const u = (x - 34) / 24, v = (y - 38) / 20;
      const l = -0.5 * u - 0.5 * v + 0.6 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return LAP[l > 0.72 ? 4 : l > 0.45 ? 3 : l > 0.15 ? 2 : l > -0.2 ? 1 : 0];
    }));
    for (const [x, y, d] of [[16, 30, 1], [52, 30, -1], [16, 47, 1], [52, 47, -1]]) {
      path([[x, y + 3], [x - d, y], [x + d, y - 2], [x + d * 4, y - 1], [x + d * 4, y + 1], [x + d * 2, y + 2], [x + d, y]], GD[1]);
    }
    part(() => { ell(20, 42, 6, 3.2, LEAF, 0.6); ell(47, 33, 6, 3.2, LEAF, -0.7); ell(44, 49, 6.5, 3, LEAF, 0.5); ell(24, 50, 5, 2.6, LEAF, -0.5); }, GD[2]);
    seg(16, 40, 24, 45, GD[2]); seg(43, 36, 51, 30, GD[2]); seg(40, 47, 49, 52, GD[2]);
    petal(34, 30, 5.5, 5, 0, 0); petal(25.5, 35, 5.5, 5, -0.6, 0); petal(42.5, 35, 5.5, 5, 0.6, 0);
    petal(27, 43, 6, 5, 0.6, 0); petal(41, 43, 6, 5, -0.6, 0); petal(34, 46, 6.5, 4.6, 0, 0);
    petal(30, 36, 4.5, 4.5, -0.5, 1); petal(38, 36, 4.5, 4.5, 0.5, 1);
    petal(34, 41, 6, 4, 0, 2);
    part(() => ell(34, 37.5, 3, 2.6, GD), PEO[0]);
    px(33, 36, W); px(35, 38, "#7a4a08");
    part(() => area(18, 17, 50, 22, (x, y) => GD[y < 19 ? 3 : y < 21 ? 2 : 1]));
    part(() => area(19, 10, 49, 17, (x, y) => {
      const u = (x - 34) / 15, v = (y - 17) / 7;
      if (u * u + v * v > 1) return null;
      return LAP[u < -0.45 ? 4 : u < 0 ? 3 : u < 0.55 ? 2 : 1];
    }));
    for (let x = 22; x <= 44; x += 5) { px(x, 15, GD[2]); px(x + 1, 14, GD[2]); px(x + 2, 15, GD[2]); px(x + 1, 16, "#fc589c"); }
    part(() => ell(34, 8, 3.6, 3.2, GD), "#4a2804");
    px(33, 7, W);
    seg(16, 54, 52, 54, GD[1]);
    for (let x = 22; x <= 46; x += 4) px(x, 58, "#2854d4");
    const s = (f % 48) * 2.4 - 10;
    for (let y = 23; y <= 55; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(s + 46 - y * 0.6) + k * 2;
        if (x >= 0 && x < S) { const c = g[y * S + x]; if (c === GD[1] || c === GD[2]) glint(x, y, W); else if (c && c.slice(0, 2) === "#1") glint(x, y, LAP[4]); }
      }
    }
    twinkle(f, 6, 34, 8);
    twinkle(f, 24, 19, 31);
    twinkle(f, 38, 49, 44);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return enamel_cloisonne_jar_16bit;
},
function(){
const raw_rubber_crepe_sheet_16bit = (() => {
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

  const CRP = ["#9a6c38", "#c4945a", "#e2bc80", "#f4d8a0", "#fff0c8"];
  function scene(f, t) {
    const amp = 0.6 + 1.6 * Math.max(0, Math.sin(t));
    const wav = u => Math.round(Math.sin(t * 3 - u * 4.2) * amp * (0.3 + u));
    function slab(x0, y0, w, d, sk, thick, shade) {
      part(() => area(x0, y0 - 6, x0 + w + sk, y0 + d + thick + 6, (x, y) => {
        for (let k = 0; k <= thick; k++) {
          const v = (y - k - y0 - wav((x - x0) / (w + sk))) / d;
          if (v < 0 || v > 1) continue;
          const xx = x - sk * (1 - v);
          if (xx < x0 || xx > x0 + w) continue;
          if (k === 0) {
            const u = (xx - x0) / w;
            const r = ((xx - x0) + Math.sin(v * d * 0.9) * 2.2 + 70) % 7;
            let c = r < 1.5 ? 4 : r < 3.5 ? 3 : r < 5.5 ? 2 : 1;
            if (u > 0.82) c = Math.max(1, c - 1);
            return CRP[Math.max(0, c - shade)];
          }
          return CRP[(x - x0) % 7 < 2 ? 1 : k > thick - 2 ? 0 : 1];
        }
        return null;
      }), "#4a2c10");
    }
    slab(8, 40, 41, 14, 10, 4, 1);
    slab(7, 24, 42, 20, 11, 5, 0);
    const w = wav(0.95);
    off(0, w, () => {
      part(() => { cap(56, 25, 46, 44, 5, 5, ["#c4945a", "#e2bc80", "#f4d8a0", "#fff0c8"]); }, "#4a2c10");
      for (let k = 0; k < 5; k++) seg(52 - k * 2.4, 26 + k * 4, 56 - k * 2.4, 29 + k * 4, "#c4945a");
      part(() => ell(46, 44, 4.8, 4.8, ["#e2bc80", "#f4d8a0", "#fff0c8"]), "#4a2c10");
      for (let i = 0; i < 26; i++) {
        const a = i * 0.45, r = 4 - i * 0.14;
        px(46 + Math.cos(a) * r, 44 + Math.sin(a) * r, "#9a6c38");
      }
    });
    twinkle(f, 8, 24, 30 + wav(0.3), "#fff0c8");
    twinkle(f, 24, 40, 36 + wav(0.6), "#fff0c8");
    twinkle(f, 38, 51, 29 + w, "#fff0c8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return raw_rubber_crepe_sheet_16bit;
},
function(){
const cuatro_venezuela_guitar_16bit = (() => {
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

  const AX = 0.616, AY = 0.788;
  const WD = ["#5a2408", "#8a3c10", "#b85a18", "#de8428", "#f8b048"];
  function P(u, v) { return [24 + u * AY + v * AX, 45 + u * AX - v * AY]; }
  function local(fn) {
    area(6, 6, 62, 63, (x, y) => {
      const u = (x - 24) * AY + (y - 45) * AX, v = (x - 24) * AX - (y - 45) * AY;
      return fn(u, v);
    });
  }
  function scene(f, t) {
    const body = (u, v, m) => {
      const lower = u * u / ((14.5 - m) * (14.5 - m)) + (v + 3) * (v + 3) / ((13.5 - m) * (13.5 - m)) <= 1;
      const upper = u * u / ((10.5 - m) * (10.5 - m)) + (v - 13) * (v - 13) / ((9 - m) * (9 - m)) <= 1;
      const waist = v > 2 && v < 11 && Math.abs(u) <= 8.6 - m + Math.pow((v - 6.5) / 4.5, 2) * 1.4;
      return lower || upper || waist;
    };
    part(() => local((u, v) => {
      if (!body(u, v, 0)) return null;
      if (!body(u, v, 1.4)) return u < 0 ? "#fff0d0" : "#e0c090";
      const l = -u * 0.05 + (v - 3) * 0.02 + Math.sin(u * 1.9) * 0.08;
      return WD[l > 0.4 ? 4 : l > 0.05 ? 3 : l > -0.45 ? 2 : 1];
    }), "#2c0e04");
    part(() => local((u, v) => u > 0.5 && u < 9.5 && v > 0 && v < 13 && (u - 3) * (u - 3) / 40 + (v - 7) * (v - 7) / 40 <= 1 ? "#24141c" : null), null);
    local((u, v) => {
      const d = u * u + (v - 8) * (v - 8);
      if (d <= 17) return d < 9 && v > 8 ? "#0c0408" : "#2a0e08";
      return d <= 30 ? (d <= 23 ? "#ffd470" : "#6a2a08") : null;
    });
    part(() => local((u, v) => v > 18 && v < 39 && Math.abs(u) <= 3.2 ? (u < -1.5 ? "#8a4a24" : u > 1.5 ? "#3a1808" : "#5c2c14") : null), "#1e0a04");
    local((u, v) => v > 20 && v < 38 && (v - 20) % 3.6 < 1.1 && Math.abs(u) <= 3 ? "#d8c8a8" : null);
    part(() => local((u, v) => v >= 38 && v <= 47 && Math.abs(u) <= 3.6 + (v - 38) * 0.22 && !(v > 45.5 && Math.abs(u) < 1.5) ? (u < -1 ? WD[3] : u > 2 ? WD[1] : WD[2]) : null), "#2c0e04");
    for (const v of [40, 44.5]) for (const d of [-1, 1]) {
      const [x, y] = P(d * 7, v);
      part(() => ell(x, y, 1.7, 1.7, ["#949db4", "#e6ecf8", "#ffffff"]));
    }
    part(() => local((u, v) => v > -9 && v < -5.5 && Math.abs(u) <= 6.5 ? "#3a1808" : null), "#1a0804");
    const strum = f % 12, amp = strum < 8 ? (8 - strum) / 8 * 1.3 : 0;
    for (let k = 0; k < 4; k++) {
      const u0 = -2.4 + k * 1.6;
      for (let v = -7; v <= 40; v += 0.6) {
        const w = v < 30 ? Math.sin((v + 7) / 37 * Math.PI) * amp * (f % 2 ? 1 : -1) * (k % 2 ? 1 : -1) : 0;
        const [x, y] = P(u0 + w, v);
        px(x, y, k % 2 ? "#fff6c0" : "#e8ecf8");
      }
    }
    local((u, v) => Math.abs(v + 7.5) < 0.6 && Math.abs(u) < 3.5 ? "#fffaf0" : null);
    const note = (x, y, c) => part(() => { ell(x, y, 2, 1.6, c); seg(x + 2, y, x + 2, y - 6, c); seg(x + 2, y - 6, x + 4, y - 4, c); });
    const q = f % 24;
    note(12, 24 - q * 0.6, f < 24 ? "#ff6488" : "#38bce8");
    if (q > 6) note(52, 50 - (q - 6) * 0.8, f < 24 ? "#48c468" : "#fcb028");
    if (strum < 6) {
      for (let i = 0; i < 9; i++) {
        const a = 0.55 + i * 0.09 + strum * 0.04;
        glint(24 + Math.cos(a) * 21, 45 + Math.sin(a) * 18, "#e88830");
      }
    }
    twinkle(f, 14, 19, 39);
    twinkle(f, 34, 40, 25);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cuatro_venezuela_guitar_16bit;
},
function(){
const swan_curved_neck_16bit = (() => {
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

  const FE = ["#8f9cc4", "#b9c4e2", "#e2e8f8", "#ffffff"];
  const OR = ["#a83c08", "#e06410", "#ff9020", "#ffc05c"];
  function scene(f, t) {
    const sw = Math.sin(t), nod = Math.sin(t - 1);
    part(() => ell(34, 59, 29, 4.5, ["#3484bc", "#54aedc", "#84d0f0"]));
    for (let k = 0; k < 3; k++) {
      const x = 9 + ((f + k * 16) % 48);
      seg(x, 60 + (k % 2), x + 5, 60 + (k % 2), "#d4f4ff");
    }
    part(() => {
      poly([[47, 47], [56, 43], [63, 36], [61, 46], [63, 47], [58, 53], [50, 58]], ["#b9c4e2", "#e2e8f8", "#ffffff"]);
    });
    part(() => ell(43, 51, 17, 9.5, FE));
    const P0 = [31, 52], P1 = [17 - sw * 2, 40], P2 = [53 + sw * 3, 27], P3 = [30 + sw * 3, 13 + nod * 1.5];
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, v = 1 - u;
      pts.push([0, 1].map(j => v * v * v * P0[j] + 3 * v * v * u * P1[j] + 3 * v * u * u * P2[j] + u * u * u * P3[j]));
    }
    const R = i => 7.6 - Math.min(1, i / 26) * 3.9;
    part(() => pts.forEach(([x, y], i) => ell(x, y, R(i), R(i), "#b9c4e2")));
    pts.forEach(([x, y], i) => ell(x - 0.7, y - 0.5, R(i) - 1.1, R(i) - 1.1, "#e2e8f8"));
    pts.forEach(([x, y], i) => { if (R(i) > 2) ell(x - 1.4, y - 0.8, R(i) - 3, R(i) - 3, "#ffffff"); });
    for (let i = 4; i < 34; i += 5) { const [x, y] = pts[i]; px(x + 2, y, "#b9c4e2"); px(x + 1, y + 1, "#b9c4e2"); }
    part(() => { ell(41, 50, 13, 6.5, FE, -0.15); poly([[47, 45], [62, 43], [52, 53]], ["#b9c4e2", "#e2e8f8", "#ffffff"]); });
    for (let k = 0; k < 4; k++) path([[36 + k * 5, 50 + k % 2], [42 + k * 5, 52 - k], [47 + k * 4, 50 - k * 1.4]], "#8f9cc4");
    const hx = P3[0], hy = P3[1], tip = Math.round(nod * 2);
    part(() => ell(hx - 1, hy, 6.8, 5.6, FE, -0.2));
    part(() => poly([[hx - 6, hy - 2], [hx - 10, hy - 1], [hx - 19, hy + 5 + tip], [hx - 17, hy + 7 + tip], [hx - 6, hy + 3]], OR), "#5a1c04");
    seg(hx - 16, hy + 5 + tip, hx - 7, hy + 1, "#a83c08");
    poly([[hx - 7, hy - 3], [hx - 2, hy - 2], [hx - 4, hy + 1], [hx - 8, hy + 2]], "#251728");
    part(() => ell(hx - 8, hy - 3, 2.2, 2, ["#17101c", "#2e2240", "#5a4870"]), null);
    if (f > 30 && f < 35) seg(hx - 3, hy - 1, hx, hy - 1, K);
    else { rect(hx - 2, hy - 2, 2, 3, K); px(hx - 2, hy - 2, W); }
    px(hx + 1, hy + 2, "#ffb0bc"); px(hx + 2, hy + 2, "#ffb0bc");
    twinkle(f, 6, 52, 22, "#bfe0ff");
    twinkle(f, 22, 14, 44, "#bfe0ff");
    twinkle(f, 38, 46, 9, "#bfe0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return swan_curved_neck_16bit;
}
]);
