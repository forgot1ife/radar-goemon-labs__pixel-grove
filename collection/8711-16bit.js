window.pixelBatch("8711-16bit",[
function(){
const terr_badlands_hoodoo_stripes_16bit = (() => {
  // 橙と白の縞層が削り出された悪地の岩丘　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [], rgb = {}, pool = [];
  let depth = 0;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 左上から光が当たる楕円。ramp は暗い順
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
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(fn, line) {
    const o = line === undefined ? K : line;
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    depth++; g = t; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = prev; depth--;
    if (bx1 >= bx0) {
      if (o) {
        for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (t[i]) { prev[i] = t[i]; t[i] = null; }
      }
    }
    bx0 = Math.min(sx0, bx0); by0 = Math.min(sy0, by0); bx1 = Math.max(sx1, bx1); by1 = Math.max(sy1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  // 輪郭処理の後に置く光・粒
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = c || "#ffe66d";
    for (const s of [-1, 1]) for (const q of [-1, 1]) if (r > 1) dot(x + s, y + q, K);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? col : W;
      dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
    }
    dot(x, y, W);
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }
  function puff(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y);
    const q = Math.ceil(r + 1);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= r) dot(x + i, y + j, c);
      else if (e && d <= r + 0.9) dot(x + i, y + j, e);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  function art(f, t) {
    // 地層の色 [影, 中, 光]
    const BANDS = [
      ["#8c2c24", "#c04830", "#e8704a"], ["#b06428", "#e09438", "#fcc05c"],
      ["#a89c94", "#ddd2c4", "#fffaec"], ["#9c3c28", "#d0603a", "#f48c58"],
      ["#8c5428", "#c88038", "#e8ac58"]
    ];
    const top = [[5, 44], [9, 40], [11, 27], [13, 25], [17, 26], [19, 36], [23, 37], [25, 14], [27, 9], [31, 8], [36, 10], [38, 16], [39, 30], [44, 32], [46, 22], [44, 19], [46, 16], [54, 16], [56, 19], [53, 22], [55, 34], [59, 38], [63, 44]];
    const shape = top.concat([[63, 53], [5, 53]]);
    part(() => poly([[4, 50], [64, 50], [61, 60], [8, 60]], ["#6c2c20", "#8c3c28", "#b05434"]));
    part(() => {
      area(5, 8, 63, 53, (x, y) => {
        if (!inside(shape, x, y)) return null;
        const wy = y + Math.round(Math.sin(x / 5) * 1.2);
        const b = BANDS[Math.floor((wy + 2) / 5) % 5];
        const l = !inside(shape, x - 3, y) ? 2 : !inside(shape, x + 3, y) ? 0 : 1;
        if ((wy + 2) % 5 === 0) return b[0];
        // 雨が刻んだ縦溝
        const gx = x + Math.round(Math.sin(y / 3 + x / 7) * 0.8);
        if (gx % 7 === 3 && y > 20 + (x * 3) % 13) return b[0];
        if (gx % 7 === 4 && y > 20 + (x * 3) % 13) return b[2];
        if (!inside(shape, x, y - 2)) return b[2];
        return b[l];
      });
    });
    // 岩の割れ目と足元の砕石
    path([[31, 11], [30, 18], [32, 23], [31, 28]], "#5c2018");
    path([[49, 20], [50, 27], [48, 31]], "#5c2018");
    for (const [x, y, r] of [[10, 52, 4], [20, 54, 3], [44, 53, 4], [56, 54, 3], [32, 55, 2.4]]) {
      part(() => ell(x, y, r, r * 0.7, ["#8c3424", "#c45434", "#ec8450", "#fcb47c"]));
    }
    for (let i = 0; i < 20; i++) px(9 + (i * 19) % 50, 55 + (i * 3) % 5, i % 2 ? "#e8a060" : "#6c2c20");
    // 枯れ草
    for (const x of [15, 51]) for (const d of [-3, -1, 1, 3]) seg(x, 58, x + d, 53 + Math.abs(d) / 2, d > 0 ? "#c8b458" : "#8c7c30");
    // 風に舞う砂粒
    for (let k = 0; k < 16; k++) {
      const u = (f + k * 11) % 48;
      const x = 6 + u * 1.15 + (k % 3) * 2, y = 8 + (k * 13) % 44 - u * 0.15 + Math.sin(u / 4 + k) * 2;
      if (x > 61 || y < 4) continue;
      dot(x, y, k % 2 ? "#f8c478" : "#e0945c");
      if (k % 3 === 0) dot(x - 1, y, "#b87048");
    }
    twinkle(f, 14, 58, 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return terr_badlands_hoodoo_stripes_16bit;
},
function(){
const bg_lighthouse_storm_waves_16bit = (() => {
  // 荒波と稲光に立ち向かう岬の白灯台の夜景　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [], rgb = {}, pool = [];
  let depth = 0;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 左上から光が当たる楕円。ramp は暗い順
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
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(fn, line) {
    const o = line === undefined ? K : line;
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    depth++; g = t; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = prev; depth--;
    if (bx1 >= bx0) {
      if (o) {
        for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (t[i]) { prev[i] = t[i]; t[i] = null; }
      }
    }
    bx0 = Math.min(sx0, bx0); by0 = Math.min(sy0, by0); bx1 = Math.max(sx1, bx1); by1 = Math.max(sy1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  // 輪郭処理の後に置く光・粒
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = c || "#ffe66d";
    for (const s of [-1, 1]) for (const q of [-1, 1]) if (r > 1) dot(x + s, y + q, K);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? col : W;
      dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
    }
    dot(x, y, W);
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }
  function puff(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y);
    const q = Math.ceil(r + 1);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= r) dot(x + i, y + j, c);
      else if (e && d <= r + 0.9) dot(x + i, y + j, e);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  function art(f, t) {
    part(() => {
      area(5, 5, 62, 62, (x, y) => {
        const cx = Math.max(10, Math.min(57, x)), cy = Math.max(10, Math.min(57, y));
        if ((x - cx) ** 2 + (y - cy) ** 2 > 30) return null;
        const c = Math.sin(x / 6 + y / 11) + Math.sin(x / 11 - y / 5);
        if (y < 30 && c > 0.9) return "#33305c";
        if (y < 36 && c > 0.3) return "#24224a";
        return y < 40 ? "#141432" : "#1c2448";
      });
    });
    const flash = (f >= 6 && f < 10) || (f >= 30 && f < 33) || f === 12;
    // 稲妻
    if (flash) {
      const bolt = f < 20 ? [[51, 6], [47, 14], [51, 15], [45, 24], [49, 25], [46, 33]] : [[13, 6], [17, 12], [13, 14], [17, 20], [14, 26]];
      for (let i = 1; i < bolt.length; i++) {
        const [a, b] = bolt[i - 1], [c, d] = bolt[i];
        seg(a - 1, b, c - 1, d, "#8c84e0"); seg(a + 1, b, c + 1, d, "#8c84e0"); seg(a, b, c, d, W);
      }
    }
    // 回転する光条
    const ang = t * 1;
    const c = Math.cos(ang), s = Math.sin(ang);
    const lx = 26, ly = 17;
    area(5, 6, 62, 40, (x, y) => {
      const dx = x - lx, dy = y - ly, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 4) return null;
      const reach = Math.abs(c) * 30 + 8;
      for (const dir of [1, -1]) {
        const ax = dir * (c >= 0 ? 1 : -1), ay = dir * s * 0.45;
        const along = (dx * ax + dy * ay) / Math.hypot(ax, ay);
        const across = Math.abs(dx * ay - dy * ax) / Math.hypot(ax, ay);
        const w = 1 + along * 0.2;
        if (along > 0 && along < reach && across < w) {
          return across < w * 0.4 ? "#fff6a8" : (x + y) % 2 ? "#e8ac38" : "#ffd454";
        }
      }
      return null;
    });
    // 黒い岬
    part(() => poly([[5, 58], [7, 45], [13, 42], [18, 36], [33, 35], [38, 41], [43, 43], [46, 52], [50, 58]], ["#0c0814", "#181222", "#2a2238", "#403452"]));
    path([[13, 43], [19, 38], [31, 37]], flash ? "#c8c0f0" : "#6c5c84");
    path([[36, 42], [41, 50], [40, 56]], "#54466c"); path([[16, 45], [20, 52], [18, 56]], "#0c0814");
    // 灯台
    part(() => poly([[22, 22], [30, 22], [33, 37], [19, 37]], ["#8c8cb4", "#c8ccdc", "#f4f4f8", "#ffffff"]));
    poly([[21, 27], [31, 27], [31, 30], [21, 30]], "#c83c44");
    rect(29, 27, 2, 4, "#8c2434");
    rect(25, 33, 3, 4, "#2c2450");
    part(() => rect(19, 20, 15, 2, "#34284c"));
    part(() => rect(22, 14, 9, 6, "#ffd454"));
    rect(24, 15, 5, 4, "#fff6a8"); rect(26, 16, 2, 2, W); seg(23, 14, 23, 19, "#34284c"); seg(30, 14, 30, 19, "#34284c");
    part(() => poly([[20, 13], [26, 8], [27, 8], [33, 13]], ["#801c30", "#c83c44", "#f07060"]));
    px(26, 7, "#ffd454"); px(27, 7, "#ffd454");
    // 荒波
    const SEA = ["#12335c", "#1c5484", "#2c7ca8"];
    for (let layer = 0; layer < 3; layer++) {
      part(() => {
        area(5, 40, 62, 62, (x, y) => {
          const cx = Math.max(10, Math.min(57, x)), cy = Math.min(57, y);
          if ((x - cx) ** 2 + (y - cy) ** 2 > 30) return null;
          const h = 49 + layer * 4 + Math.sin(x / (4 + layer) - t * (layer % 2 ? -2 : 2) + layer * 2) * (3 - layer * 0.6)
            - (layer === 0 ? Math.max(0, x - 40) * 0.25 : 0);
          if (y < h) return null;
          if (y < h + 1.3) return "#eef8ff";
          if (y < h + 2.6) return (x + y) % 2 ? "#8cc8e0" : SEA[2];
          return SEA[2 - layer];
        });
      }, "#0c1c3c");
    }
    // 岩壁で砕ける白波
    const u = f % 24;
    if (u < 18) {
      const k = Math.sin(u / 18 * Math.PI);
      puff(46, 50 - k * 4, 1 + k * 3, "#eef8ff", "#6ca8d0");
      puff(41, 53 - k * 2, 1 + k * 2, "#ffffff", "#6ca8d0");
      for (let i = 0; i < 9; i++) {
        const a = -2.7 + i * 0.3;
        dot(46 + Math.cos(a) * u * 0.8, 50 + Math.sin(a) * u * 0.9 + u * u * 0.03, i % 2 ? W : "#a8dcf4");
      }
    }
    // 雨
    for (let k = 0; k < 16; k++) {
      const y = 7 + (k * 17 + f * 3) % 36, x = 8 + (k * 23) % 50 - ((f * 1) % 8) * 0.5;
      if (y > 33 && x > 8 && x < 44) continue;
      dot(x, y, "#6c78b0"); dot(x - 1, y + 2, "#48508c");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bg_lighthouse_storm_waves_16bit;
},
function(){
const sport_swimming_hand_paddles_16bit = (() => {
  // 水を掴む穴あき青い水泳トレーニングパドル　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [], rgb = {}, pool = [];
  let depth = 0;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 左上から光が当たる楕円。ramp は暗い順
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
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(fn, line) {
    const o = line === undefined ? K : line;
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    depth++; g = t; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = prev; depth--;
    if (bx1 >= bx0) {
      if (o) {
        for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (t[i]) { prev[i] = t[i]; t[i] = null; }
      }
    }
    bx0 = Math.min(sx0, bx0); by0 = Math.min(sy0, by0); bx1 = Math.max(sx1, bx1); by1 = Math.max(sy1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  // 輪郭処理の後に置く光・粒
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = c || "#ffe66d";
    for (const s of [-1, 1]) for (const q of [-1, 1]) if (r > 1) dot(x + s, y + q, K);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? col : W;
      dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
    }
    dot(x, y, W);
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }
  function puff(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y);
    const q = Math.ceil(r + 1);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= r) dot(x + i, y + j, c);
      else if (e && d <= r + 0.9) dot(x + i, y + j, e);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  function art(f, t) {
    const BLU = ["#1468a8", "#1c8cd0", "#30b4ec", "#70d8fc", "#c0f4ff"];
    const YEL = ["#b87810", "#f0b420", "#ffe048", "#fff8a8"];
    const d = Math.round(3.4 * Math.sin(t * 2));
    function paddle(cx, cy, m) {
      part(() => {
        ell(cx, cy + 5, 12.6, 15, BLU);
        for (let i = 0; i < 4; i++) {
          const x = cx - 9 + i * 6, h = i === 0 || i === 3 ? 11 : 16;
          cap(x, cy, x + (i - 1.5) * 0.6, cy - h, 3.2, 3, BLU);
        }
        cap(cx + m * 9, cy + 9, cx + m * 15, cy - 1, 4, 3.2, BLU);
      }, "#082c58");
      // 縁の溝
      arc(cx, cy + 5, 10.4, 12.8, 0.3, 2.8, "#1468a8");
      for (const x of [-6, 0, 6]) seg(cx + x, cy - (x ? 11 : 16), cx + x, cy - 5, "#082c58");
      // 通水穴
      for (const [x, y] of [[-6, 0], [0, -3], [6, 0], [-3, 6], [3, 6], [-9, -7], [-3, -11], [3, -11], [9, -7], [0, 14], [-6, 12], [6, 12]]) {
        ell(cx + x, cy + y, 1.7, 1.7, "#0c4478");
        px(cx + x + 1, cy + y + 1, "#c0f4ff"); px(cx + x, cy + y + 1, "#70d8fc");
      }
      // 指バンドと手首バンド
      part(() => cap(cx - 7, cy - 6, cx + 7, cy - 6, 1.8, 1.8, YEL));
      part(() => cap(cx - 9, cy + 9, cx + 9, cy + 9, 2.4, 2.4, YEL));
      seg(cx - 7, cy + 8, cx + 5, cy + 8, "#fffcd0");
      seg(cx - 7, cy - 10, cx - 8, cy - 13, W);
    }
    paddle(20, 30 + d, 1);
    paddle(48, 32 - d, -1);
    // 水滴
    for (let k = 0; k < 7; k++) {
      const u = (f + k * 7) % 24;
      const x = [7, 34, 60, 12, 56, 33, 35][k], y = [40, 10, 14, 52, 50, 48, 28][k] + u * 0.45;
      if (u > 18) continue;
      dot(x, y - 2, "#30b4ec"); dot(x, y - 1, "#70d8fc");
      for (const [a, b] of [[-1, 0], [0, 0], [1, 0], [0, 1]]) dot(x + a, y + b, a < 0 ? W : "#30b4ec");
    }
    twinkle(f, 10, 11, 14);
    twinkle(f, 34, 57, 46);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sport_swimming_hand_paddles_16bit;
},
function(){
const cloth_indian_mojari_shoes_16bit = (() => {
  // 金糸と鏡粒の刺繍が輝く紅色の反りつま先靴　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [], rgb = {}, pool = [];
  let depth = 0;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 左上から光が当たる楕円。ramp は暗い順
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
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(fn, line) {
    const o = line === undefined ? K : line;
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    depth++; g = t; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = prev; depth--;
    if (bx1 >= bx0) {
      if (o) {
        for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (t[i]) { prev[i] = t[i]; t[i] = null; }
      }
    }
    bx0 = Math.min(sx0, bx0); by0 = Math.min(sy0, by0); bx1 = Math.max(sx1, bx1); by1 = Math.max(sy1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  // 輪郭処理の後に置く光・粒
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = c || "#ffe66d";
    for (const s of [-1, 1]) for (const q of [-1, 1]) if (r > 1) dot(x + s, y + q, K);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? col : W;
      dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
    }
    dot(x, y, W);
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }
  function puff(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y);
    const q = Math.ceil(r + 1);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= r) dot(x + i, y + j, c);
      else if (e && d <= r + 0.9) dot(x + i, y + j, e);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  function art(f, t) {
    const RED = ["#70101c", "#a41828", "#d02a34", "#ee5048", "#ff8c70"];
    const GOLD = "#ffd040", GD = "#b87818";
    const bob = Math.round(Math.sin(t));
    function shoe(x, y, which) {
      off(x, y, () => {
        // 底と反り返るつま先
        part(() => poly([[6, 22], [44, 23], [44, 27], [40, 29], [14, 29], [8, 26]], ["#5c3018", "#8c5028", "#b87838"]));
        part(() => {
          poly([[8, 25], [6, 20], [11, 18], [20, 15], [26, 13], [29, 17], [34, 17], [38, 11], [43, 8], [46, 15], [46, 23], [42, 27], [16, 27]], RED);
          const curl = [[12, 22], [6, 19], [3, 14], [3, 9], [6, 6], [9, 7], [9, 10]];
          for (let i = 1; i < curl.length; i++) {
            cap(curl[i - 1][0], curl[i - 1][1], curl[i][0], curl[i][1], Math.max(1.2, 4.4 - i * 0.65), Math.max(1.1, 3.8 - i * 0.65), RED);
          }
        }, "#3c0814");
        // 履き口
        part(() => poly([[27, 15], [31, 19], [36, 17], [40, 12], [37, 13], [33, 16]], "#3c0c1c"), GOLD);
        // 金糸の縁取り
        path([[9, 23], [18, 25], [42, 25], [45, 22]], GOLD);
        path([[11, 21], [6, 17], [5, 12], [6, 8]], GOLD);
        path([[43, 10], [44, 16], [44, 21]], GD);
        // 花刺繍と鏡粒
        const flower = (a, b) => {
          for (const [i, j] of [[0, -2], [2, 0], [0, 2], [-2, 0], [-1, -1], [1, 1], [1, -1], [-1, 1]]) px(a + i, b + j, GOLD);
          px(a, b, "#e8fcff");
        };
        flower(19, 20); flower(28, 22); flower(37, 20);
        for (const [a, b] of [[13, 20], [24, 17], [24, 22], [33, 21], [41, 17], [41, 22]]) { px(a, b, "#d8f4ff"); px(a + 1, b, "#7cb0c8"); }
        for (let a = 14; a < 41; a += 3) px(a, 27, GD);
        px(9, 9, GOLD); part(() => ell(9, 10, 1.6, 1.6, [GD, GOLD, "#fff8b0"]));
        // 交互に走る金糸のきらめき
        const at = which ? 28 : 4;
        twinkle(f, at, 19, 20);
        twinkle(f, (at + 7) % 48, 5, 9);
        twinkle(f, (at + 12) % 48, 37, 20);
      });
    }
    shoe(17, 7 - bob, 0);
    shoe(4, 30 + bob, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cloth_indian_mojari_shoes_16bit;
},
function(){
const drink_italian_chinotto_soda_16bit = (() => {
  // 苦み柑橘と氷が香る深い琥珀のキノット杯　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [], rgb = {}, pool = [];
  let depth = 0;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 左上から光が当たる楕円。ramp は暗い順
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
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(fn, line) {
    const o = line === undefined ? K : line;
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    depth++; g = t; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = prev; depth--;
    if (bx1 >= bx0) {
      if (o) {
        for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (t[i]) { prev[i] = t[i]; t[i] = null; }
      }
    }
    bx0 = Math.min(sx0, bx0); by0 = Math.min(sy0, by0); bx1 = Math.max(sx1, bx1); by1 = Math.max(sy1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  // 輪郭処理の後に置く光・粒
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = c || "#ffe66d";
    for (const s of [-1, 1]) for (const q of [-1, 1]) if (r > 1) dot(x + s, y + q, K);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? col : W;
      dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
    }
    dot(x, y, W);
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }
  function puff(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y);
    const q = Math.ceil(r + 1);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= r) dot(x + i, y + j, c);
      else if (e && d <= r + 0.9) dot(x + i, y + j, e);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  function art(f, t) {
    const SODA = ["#3c0c08", "#5c140c", "#842410", "#ac3c14", "#d86420"];
    const half = y => 17 - (y - 16) * 0.14;
    const glass = [[15, 14], [51, 14], [47, 55], [44, 58], [22, 58], [19, 55]];
    part(() => poly(glass, "#a8cce4"), "#2c3c60");
    // 炭酸飲料
    area(17, 21, 50, 53, (x, y) => {
      if (Math.abs(x - 33) > half(y) - 2) return null;
      const u = (x - 33) / (half(y) - 2);
      if (y === 21) return "#ffb860";
      if (y === 22) return "#e88030";
      let k = u < -0.6 ? 3 : u < -0.2 ? 2 : u < 0.55 ? 1 : 0;
      if (y > 45 && (x + y) % 2) k++;
      return SODA[Math.min(4, k)];
    });
    // カット模様
    for (let x = 20; x <= 42; x += 7) {
      for (let i = 0; i < 8; i++) {
        px(x + i * 0.5, 45 + i, "#f0a050"); px(x + 7 - i * 0.5, 45 + i, "#f0a050");
      }
      seg(x, 45, x + 3, 42, "#d86420"); seg(x + 7, 45, x + 4, 42, "#d86420");
    }
    seg(20, 53, 46, 53, "#e4f4ff");
    rect(22, 54, 23, 3, "#cce6f6"); seg(24, 55, 42, 55, W);
    // 氷
    const b = Math.round(Math.sin(t));
    for (const [x, y, s] of [[22, 23, 1], [34, 26, -1], [25, 33, 1]]) {
      part(() => poly([[x, y + 1 + b * s], [x + 9, y - 1 + b * s], [x + 11, y + 7 + b * s], [x + 2, y + 9 + b * s]], ["#c86830", "#e8a060", "#fcd8a8"]), "#8c3414");
      seg(x + 2, y + 2 + b * s, x + 7, y + 1 + b * s, W); px(x + 2, y + 3 + b * s, W);
    }
    // 立ちのぼる黄金の泡
    for (let k = 0; k < 14; k++) {
      const u = (f * (k % 3 === 0 ? 2 : 1) + k * 11) % 24;
      const y = 51 - u * 1.2, x = 23 + (k * 9) % 22 + Math.round(Math.sin(u / 3 + k));
      if (k % 4 === 0) { px(x, y - 1, "#ffe478"); px(x - 1, y, "#ffe478"); px(x + 1, y, "#ffc438"); px(x, y + 1, "#ffc438"); }
      else { px(x, y, "#ffd454"); }
    }
    // グラスの反射と口
    seg(19, 17, 22, 50, "#e8f8ff"); seg(20, 17, 23, 44, "#a8d4ec");
    seg(47, 18, 45, 40, "#c8e4f8");
    arc(33, 15, 17, 2.4, 0, 6.3, "#f4fcff");
    // ミント
    part(() => ell(22, 11, 6.5, 3.6, ["#146834", "#229848", "#48c860", "#9cf08c"], 0.55), "#0c3c20");
    part(() => ell(28, 8, 5, 3, ["#146834", "#229848", "#48c860", "#9cf08c"], -0.6), "#0c3c20");
    path([[18, 9], [22, 11], [27, 14]], "#146834"); path([[30, 6], [27, 9], [27, 14]], "#146834");
    // 緑の柑橘の輪切り
    part(() => ell(47, 15, 11, 11, ["#186028", "#288c34", "#48b83c"]), "#0c3818");
    ell(47, 15, 8.6, 8.6, "#eef8c0");
    ell(47, 15, 7, 7, "#a4dc40");
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + 0.3;
      seg(47, 15, 47 + Math.cos(a) * 7, 15 + Math.sin(a) * 7, "#eef8c0");
      px(47 + Math.cos(a + 0.39) * 4, 15 + Math.sin(a + 0.39) * 4, "#d4f870");
    }
    ell(47, 15, 1.4, 1.4, "#fcffe0");
    twinkle(f, 8, 18, 27);
    twinkle(f, 32, 52, 10);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return drink_italian_chinotto_soda_16bit;
},
function(){
const toy_wooden_castle_blocks_16bit = (() => {
  // 赤青の三角屋根が映える木製の城積み木セット　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [], rgb = {}, pool = [];
  let depth = 0;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 左上から光が当たる楕円。ramp は暗い順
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
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(fn, line) {
    const o = line === undefined ? K : line;
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    depth++; g = t; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = prev; depth--;
    if (bx1 >= bx0) {
      if (o) {
        for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (t[i]) { prev[i] = t[i]; t[i] = null; }
      }
    }
    bx0 = Math.min(sx0, bx0); by0 = Math.min(sy0, by0); bx1 = Math.max(sx1, bx1); by1 = Math.max(sy1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  // 輪郭処理の後に置く光・粒
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = c || "#ffe66d";
    for (const s of [-1, 1]) for (const q of [-1, 1]) if (r > 1) dot(x + s, y + q, K);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? col : W;
      dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
    }
    dot(x, y, W);
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }
  function puff(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y);
    const q = Math.ceil(r + 1);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= r) dot(x + i, y + j, c);
      else if (e && d <= r + 0.9) dot(x + i, y + j, e);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  function art(f, t) {
    const WOOD = ["#8c5830", "#b8804c", "#dcac70", "#f4d49c", "#fff0c8"];
    const RED = ["#84142c", "#bc2434", "#e8443c", "#ff8464"];
    const BLU = ["#18347c", "#2458b4", "#3884e4", "#80c4ff"];
    function cyl(x0, y0, x1, y1) {
      part(() => area(x0, y0, x1, y1, (x, y) => {
        const u = (x - x0) / (x1 - x0);
        return WOOD[u < 0.12 ? 2 : u < 0.4 ? 4 : u < 0.62 ? 3 : u < 0.82 ? 2 : 1];
      }), "#4c2814");
      seg(x0 + 1, y0 + 1, x1 - 1, y0 + 1, "#fff0c8");
      for (let y = y0 + 6; y < y1; y += 8) seg(x0 + 4, y, x0 + 7, y, "#c89058");
    }
    function cone(cx, y, w, h, r) {
      part(() => area(cx - w, y - h, cx + w, y + 1, (x, yy) => {
        const q = (yy - (y - h)) / h, hw = Math.max(0.6, q * w);
        if (Math.abs(x - cx) > hw) return null;
        const u = (x - cx) / hw;
        return r[u < -0.55 ? 2 : u < -0.15 ? 3 : u < 0.3 ? 2 : u < 0.7 ? 1 : 0];
      }), "#34102c");
    }
    function arch(x, y, w, h) {
      ell(x + (w - 1) / 2, y, (w - 1) / 2, (w - 1) / 2, "#4c2814");
      rect(x, y, w, h, "#4c2814");
      seg(x, y + h - 1, x + w - 1, y + h - 1, "#8c5830");
    }
    // 中央の角積み木
    part(() => rect(22, 34, 24, 25, "#dcac70"), "#4c2814");
    rect(23, 35, 22, 2, "#fff0c8"); rect(42, 37, 3, 21, "#b8804c"); rect(23, 37, 2, 21, "#f4d49c");
    for (const x of [23, 31, 39]) part(() => rect(x, 30, 6, 5, "#f4d49c"), "#4c2814");
    // 中央塔
    cyl(27, 23, 41, 30);
    cone(34, 24, 10, 12, RED);
    arch(32, 27, 5, 2);
    // アーチ門
    ell(34, 49, 6.4, 6.4, "#b8804c");
    arch(29, 49, 11, 10);
    seg(34, 45, 34, 57, "#6c3c1c");
    px(32, 52, "#ffd454"); px(36, 52, "#ffd454");
    for (const [x, y] of [[25, 40], [39, 40]]) { rect(x, y, 4, 4, "#4c2814"); rect(x + 1, y + 1, 2, 2, "#ffd454"); }
    // 左右の円柱塔
    cyl(9, 33, 21, 58);
    cyl(47, 33, 59, 58);
    part(() => rect(7, 30, 16, 4, "#f4d49c"), "#4c2814");
    part(() => rect(45, 30, 16, 4, "#f4d49c"), "#4c2814");
    cone(15, 29, 10, 16, BLU);
    cone(53, 29, 10, 16, RED);
    arch(13, 40, 5, 5); arch(51, 40, 5, 5);
    arch(13, 51, 5, 7); arch(51, 51, 5, 7);
    part(() => ell(15, 12, 1.6, 1.6, "#ffd454"));
    part(() => ell(53, 12, 1.6, 1.6, "#ffd454"));
    // そよぐ赤い旗
    seg(34, 4, 34, 12, "#6c3c1c"); seg(35, 4, 35, 12, "#dcac70");
    part(() => {
      for (let i = 0; i < 12; i++) {
        const w = Math.round(Math.sin(i * 0.65 - t * 3) * 1.4 * Math.min(1, i / 4));
        const h = 7 - Math.floor(i / 3);
        rect(36 + i, 4 + w + Math.floor(i / 6), 1, h, Math.sin(i * 0.65 - t * 3) > 0.3 ? "#ff8464" : "#e8443c");
      }
    }, "#5c0c20");
    // 足元の小さな積み木
    part(() => rect(5, 57, 7, 5, "#3884e4"), "#18204c");
    part(() => rect(56, 57, 7, 5, "#e8443c"), "#5c0c20");
    seg(6, 58, 10, 58, "#80c4ff"); seg(57, 58, 61, 58, "#ff8464");
    part(() => rect(12, 59, 44, 3, "#b8804c"), "#4c2814");
    seg(13, 59, 54, 59, "#f4d49c");
    twinkle(f, 6, 12, 23);
    twinkle(f, 30, 55, 34);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return toy_wooden_castle_blocks_16bit;
},
function(){
const deco_mexican_tin_heart_milagro_16bit = (() => {
  // 炎と翼が彫られた鮮やかな赤のブリキハート飾り　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [], rgb = {}, pool = [];
  let depth = 0;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 左上から光が当たる楕円。ramp は暗い順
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
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(fn, line) {
    const o = line === undefined ? K : line;
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    depth++; g = t; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = prev; depth--;
    if (bx1 >= bx0) {
      if (o) {
        for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (t[i]) { prev[i] = t[i]; t[i] = null; }
      }
    }
    bx0 = Math.min(sx0, bx0); by0 = Math.min(sy0, by0); bx1 = Math.max(sx1, bx1); by1 = Math.max(sy1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  // 輪郭処理の後に置く光・粒
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = c || "#ffe66d";
    for (const s of [-1, 1]) for (const q of [-1, 1]) if (r > 1) dot(x + s, y + q, K);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? col : W;
      dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
    }
    dot(x, y, W);
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }
  function puff(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y);
    const q = Math.ceil(r + 1);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= r) dot(x + i, y + j, c);
      else if (e && d <= r + 0.9) dot(x + i, y + j, e);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  function art(f, t) {
    const RED = ["#68081c", "#9c1026", "#d01c30", "#f4463c", "#ff8c70"];
    const GOLD = ["#9c5c10", "#d8901c", "#ffc430", "#ffe860", "#fffcc8"];
    const SIL = ["#5c6488", "#8c98b8", "#bcc8dc", "#e4ecf8", "#ffffff"];
    const beat = f % 24 < 3 ? 1 : 0;
    const flap = Math.round(Math.sin(t * 2));
    const wingLit = Math.floor(f / 12) % 2 === 1;
    // 銀の小翼
    for (const m of [-1, 1]) {
      const X = x => 34 + m * x;
      part(() => {
        const tips = [[24, 20], [25, 29], [23, 37], [19, 43]];
        for (let i = 3; i >= 0; i--) cap(X(13), 31 + i * 3, X(tips[i][0]), tips[i][1] - flap * (3 - i > 1 ? 2 : 1), 4, 2.8, SIL);
      }, "#1c2444");
      for (const [x, y] of [[24, 20], [25, 29], [23, 37]]) seg(X(16), 33 + (y - 20) * 0.35, X(x - 2), y - flap, "#5c6488");
      for (let i = 0; i < 4; i++) px(X(17 + i * 2), 30 - i * 2 - (flap > 0 ? 1 : 0), W);
      if (wingLit) { seg(X(18), 29, X(23), 21 - flap, W); seg(X(19), 34, X(24), 30 - flap, W); }
    }
    // 黄金の炎
    const fl = [0, 1, 2, 1, 0, -1, -2, -1][Math.floor(f / 3) % 8];
    part(() => {
      poly([[26, 22], [23, 15], [26, 10], [27, 15], [30, 11], [32 + fl, 6], [38, 9], [39, 14], [42 + fl * 0.5, 10], [45, 17], [42, 23], [34, 25]], ["#d8641c", "#f4961c", "#ffc430"]);
    }, "#6c1c10");
    part(() => poly([[29, 22], [29, 16], [33 + fl, 9], [37, 15], [39, 17], [38, 22], [34, 24]], ["#ffc430", "#ffe860"]), "#d8641c");
    ell(34, 20, 2.4, 3.4, "#fffcc8");
    // 打ち出しブリキのハート
    const heart = (k, ramp, line) => part(() => {
      area(12, 18, 56, 62, (x, y) => {
        const u = (x - 34) / (18.5 * k), v = -(y - 36 - (1 - k) * 2) / (18.5 * k);
        const q = u * u + v * v - 0.82;
        if (q * q * q - u * u * v * v * v * 1.1 > 0) return null;
        const l = -0.5 * u + 0.6 * v + 0.35 * (1 - u * u - v * v);
        return ramp[l > 0.75 ? 4 : l > 0.45 ? 3 : l > 0 ? 2 : l > -0.5 ? 1 : 0];
      });
    }, line);
    heart(1.08 + beat * 0.03, GOLD, K);
    heart(0.92 + beat * 0.03, RED, "#68081c");
    // 打ち出し模様
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2, u = Math.sin(a) ** 3, v = 0.8125 * Math.cos(a) - 0.3125 * Math.cos(2 * a) - 0.125 * Math.cos(3 * a) - 0.0625 * Math.cos(4 * a);
      const x = 34 + u * 13, y = 36 - v * 13;
      px(x, y, "#ffe860"); px(x + 1, y + 1, "#68081c");
    }
    // 中央の花飾り
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      part(() => ell(34 + Math.cos(a) * 5, 37 + Math.sin(a) * 5, 2.4, 2.4, GOLD), "#68081c");
    }
    part(() => ell(34, 37, 3.2, 3.2, ["#0c4c6c", "#1484a0", "#2cc0c8", "#a4fcf0"]));
    px(33, 36, W);
    seg(22, 31, 24, 28, "#ffd8c8"); seg(24, 27, 27, 27, "#ffd8c8");
    // 吊り輪
    arc(34, 58, 2.2, 2.2, 0, 6.3, "#d8901c");
    twinkle(f, 0, 34 + fl, 10);
    twinkle(f, 12, 8, 24, "#bcc8dc");
    twinkle(f, 14, 60, 24, "#bcc8dc");
    twinkle(f, 26, 37, 15);
    twinkle(f, 36, 22, 40);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return deco_mexican_tin_heart_milagro_16bit;
},
function(){
const mat_raw_indigo_sashiko_skein_16bit = (() => {
  // 刺し子用の生成りと藍の太綿糸の綛二束　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [], rgb = {}, pool = [];
  let depth = 0;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 左上から光が当たる楕円。ramp は暗い順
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
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(fn, line) {
    const o = line === undefined ? K : line;
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    depth++; g = t; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = prev; depth--;
    if (bx1 >= bx0) {
      if (o) {
        for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (t[i]) { prev[i] = t[i]; t[i] = null; }
      }
    }
    bx0 = Math.min(sx0, bx0); by0 = Math.min(sy0, by0); bx1 = Math.max(sx1, bx1); by1 = Math.max(sy1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  // 輪郭処理の後に置く光・粒
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = c || "#ffe66d";
    for (const s of [-1, 1]) for (const q of [-1, 1]) if (r > 1) dot(x + s, y + q, K);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? col : W;
      dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
    }
    dot(x, y, W);
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }
  function puff(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y);
    const q = Math.ceil(r + 1);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= r) dot(x + i, y + j, c);
      else if (e && d <= r + 0.9) dot(x + i, y + j, e);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  function art(f, t) {
    const CREAM = ["#a48c6c", "#ccb894", "#eee0c0", "#fff8e4", "#ffffff"];
    const INDIGO = ["#0c1440", "#18286c", "#2844a0", "#4470cc", "#8cb4f0"];
    const br = Math.round(Math.sin(t) * 1);
    function skein(x0, y0, x1, y1, R, line, edge) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      part(() => {
        const reach = R + 14;
        area(Math.min(x0, x1) - reach, Math.min(y0, y1) - reach, Math.max(x0, x1) + reach, Math.max(y0, y1) + reach, (x, y) => {
          const a = (x - x0) * ux + (y - y0) * uy, b = -(x - x0) * uy + (y - y0) * ux;
          if (a < -6 || a > L + 6) return null;
          const q = a / L;
          // 両端の輪と中央のふくらみ
          let w = R * (0.78 + 0.3 * Math.sin(Math.max(0, Math.min(1, q)) * Math.PI));
          if (a < 2) w = R * 0.86 * Math.sqrt(Math.max(0, 1 - ((2 - a) / 8) ** 2));
          if (a > L - 2) w = R * 0.86 * Math.sqrt(Math.max(0, 1 - ((a - L + 2) / 8) ** 2));
          if (Math.abs(b) > w) return null;
          if ((a < 0 || a > L) && Math.abs(b) < w * 0.3) return line[0];
          const tw = ((a + b * 1.3 + 80) % 7);
          let k = b < -w * 0.55 ? 3 : b < 0 ? 2 : b < w * 0.55 ? 2 : 1;
          if (tw < 1.2) k -= 2; else if (tw < 2.4) k -= 1; else if (tw > 5) k += 1;
          const sweep = (f * 2.2) - 20;
          if (Math.abs(a + b * 0.5 - sweep) < 2) k += 1;
          return line[Math.max(0, Math.min(4, k))];
        });
      }, edge);
    }
    function band(cx, cy, ux, uy, R, col) {
      part(() => cap(cx - uy * R, cy + ux * R, cx + uy * R, cy - ux * R, 3.4, 3.4, col), K);
    }
    const s2 = Math.SQRT1_2;
    off(0, br, () => {
      skein(14, 49, 52, 13, 10, CREAM, "#4c3820");
      band(23, 40.5, s2, -s2, 9, ["#8c5c38", "#c08c58", "#e8bc84"]);
    });
    off(0, -br, () => {
      skein(15, 14, 53, 50, 10, INDIGO, "#06081c");
      band(43, 40.5, s2, s2, 9, ["#a48c6c", "#dccca4", "#fff4d8"]);
      // 帯の刺し子模様
      for (let i = -2; i <= 2; i += 2) {
        const x = 43 - s2 * i * 3, y = 40.5 + s2 * i * 3;
        px(x, y, "#18286c"); px(x - 1, y, "#2844a0"); px(x + 1, y, "#2844a0"); px(x, y - 1, "#2844a0"); px(x, y + 1, "#2844a0");
      }
    });
    // 糸端と針
    path([[52, 56], [46, 60], [36, 58], [28, 61], [18, 59]], "#2844a0");
    path([[52, 55], [46, 59], [36, 57], [28, 60], [18, 58]], "#4470cc");
    part(() => cap(8, 61, 20, 54, 0.8, 0.8, ["#8c8ca8", "#dce0ec", "#ffffff"]));
    twinkle(f, 6, 46, 14);
    twinkle(f, 30, 19, 18, "#8cb4f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mat_raw_indigo_sashiko_skein_16bit;
},
function(){
const inst_baroque_glass_armonica_16bit = (() => {
  // 大小の硝子椀が横軸で回るグラスアルモニカ　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [], rgb = {}, pool = [];
  let depth = 0;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 左上から光が当たる楕円。ramp は暗い順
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
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(fn, line) {
    const o = line === undefined ? K : line;
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    depth++; g = t; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = prev; depth--;
    if (bx1 >= bx0) {
      if (o) {
        for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (t[i]) { prev[i] = t[i]; t[i] = null; }
      }
    }
    bx0 = Math.min(sx0, bx0); by0 = Math.min(sy0, by0); bx1 = Math.max(sx1, bx1); by1 = Math.max(sy1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  // 輪郭処理の後に置く光・粒
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = c || "#ffe66d";
    for (const s of [-1, 1]) for (const q of [-1, 1]) if (r > 1) dot(x + s, y + q, K);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? col : W;
      dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
    }
    dot(x, y, W);
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }
  function puff(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y);
    const q = Math.ceil(r + 1);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= r) dot(x + i, y + j, c);
      else if (e && d <= r + 0.9) dot(x + i, y + j, e);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  function art(f, t) {
    const WOOD = ["#3c1810", "#6c2c18", "#984824", "#c46c34", "#eca058"];
    const BRASS = ["#8c5c18", "#c89028", "#ffd454", "#fff8b0"];
    // 脚と木箱
    for (const x of [10, 52]) part(() => poly([[x, 45], [x + 6, 45], [x + 4, 62], [x + 1, 62]], WOOD));
    part(() => rect(12, 56, 44, 3, "#6c2c18"));
    // 奥の内張り
    part(() => rect(9, 36, 50, 9, "#3c1810"));
    // 軸
    part(() => cap(8, 33, 60, 33, 1.4, 1.4, BRASS));
    // 入れ子の硝子椀（大→小）
    const bowls = [[14, 17], [22, 15.5], [29, 14], [36, 12], [42, 10.5], [48, 9], [53, 7.5]];
    for (let i = 0; i < bowls.length; i++) {
      const [x, r] = bowls[i];
      part(() => {
        area(x - 6, 33 - r, x + 5, 33 + r, (a, b) => {
          const u = (a - x) / 5.4, v = (b - 33) / r;
          if (u * u + v * v > 1) return null;
          const inner = ((a - x - 1.6) / 3) ** 2 + (v / 0.82) ** 2 < 1;
          if (inner) return v < -0.3 ? "#4c84b4" : v < 0.4 ? "#6ca8d0" : "#8cc8e4";
          return v < -0.55 ? "#e8faff" : v < -0.1 ? "#bce4f8" : v < 0.5 ? "#94c8e8" : "#c4ecfc";
        });
      }, "#1c3c6c");
      // 回転で流れる反射
      const ph = (t * 3 + i * 0.9) % (Math.PI * 2);
      const v = -Math.cos(ph);
      if (Math.sin(ph) > -0.2) {
        const y = 33 + v * (r - 2), w = 4.6 * Math.sqrt(Math.max(0, 1 - v * v));
        seg(x - w, y, x - w * 0.2, y - 1, W);
      }
      px(x - 3, 33 - r * 0.6, W);
      arc(x, 33, 5.4, r, -0.9, 0.9, "#f4feff");
    }
    part(() => ell(59, 33, 3, 3, BRASS));
    part(() => ell(9, 33, 2.6, 2.6, BRASS));
    // 前面の木箱
    part(() => poly([[7, 42], [61, 42], [58, 54], [10, 54]], WOOD));
    seg(9, 43, 59, 43, "#eca058");
    part(() => poly([[13, 46], [55, 46], [54, 51], [14, 51]], ["#6c2c18", "#984824", "#b45c2c"]), "#3c1810");
    for (let x = 16; x < 56; x += 9) { seg(x, 49, x + 4, 48, "#c46c34"); }
    for (const x of [11, 56]) { rect(x, 45, 2, 2, "#ffd454"); }
    part(() => ell(34, 48.5, 3, 2.2, BRASS));
    part(() => rect(26, 59, 16, 2, "#c89028"));
    // 立ちのぼる青い光輪
    for (let k = 0; k < 3; k++) {
      const u = (f + k * 16) % 48;
      const x = 20 + k * 14 + Math.sin(u / 7 + k) * 2, y = 19 - u * 0.28, rx = 2.5 + u * 0.12;
      const n = 26;
      for (let i = 0; i < n; i++) {
        if (u > 36 && i % 2) continue;
        const a = i / n * Math.PI * 2;
        const yy = y + Math.sin(a) * rx * 0.42;
        if (yy < 4) continue;
        dot(x + Math.cos(a) * rx, yy, Math.sin(a) > 0 ? "#2c8ce0" : "#6cd0ff");
      }
    }
    twinkle(f, 8, 12, 21, "#8cd8ff");
    twinkle(f, 32, 49, 26, "#8cd8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return inst_baroque_glass_armonica_16bit;
},
function(){
const ui_waveform_trim_handles_16bit = (() => {
  // 音の波形を左右の黄色い枠で切り抜く編集UI　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [], rgb = {}, pool = [];
  let depth = 0;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 左上から光が当たる楕円。ramp は暗い順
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
      const t = (x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(fn, line) {
    const o = line === undefined ? K : line;
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    depth++; g = t; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = prev; depth--;
    if (bx1 >= bx0) {
      if (o) {
        for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (t[i]) { prev[i] = t[i]; t[i] = null; }
      }
    }
    bx0 = Math.min(sx0, bx0); by0 = Math.min(sy0, by0); bx1 = Math.max(sx1, bx1); by1 = Math.max(sy1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  // 輪郭処理の後に置く光・粒
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = c || "#ffe66d";
    for (const s of [-1, 1]) for (const q of [-1, 1]) if (r > 1) dot(x + s, y + q, K);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? col : W;
      dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
    }
    dot(x, y, W);
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }
  function puff(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y);
    const q = Math.ceil(r + 1);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= r) dot(x + i, y + j, c);
      else if (e && d <= r + 0.9) dot(x + i, y + j, e);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  function art(f, t) {
    const YEL = ["#a86c08", "#dc9c10", "#ffcc28", "#ffe85c", "#fffcc0"];
    const c = f < 8 ? 0 : f < 20 ? (f - 8) / 12 : f < 34 ? 1 : f < 46 ? 1 - (f - 34) / 12 : 0;
    const inset = Math.round(6 * c * c * (3 - 2 * c));
    const L = 13 + inset, R = 54 - inset;
    part(() => {
      area(5, 10, 62, 57, (x, y) => {
        const cx = Math.max(10, Math.min(57, x)), cy = Math.max(15, Math.min(52, y));
        if ((x - cx) ** 2 + (y - cy) ** 2 > 28) return null;
        return y < 12 ? "#565a84" : y > 55 ? "#1c1c38" : "#2c2c50";
      });
    });
    // 選択区間の下地
    rect(L, 16, R - L + 1, 36, c > 0.9 ? "#3c5890" : "#38447c");
    for (let x = 8; x < 61; x += 3) px(x, 34, "#565a84");
    // 波形の青い棒
    const hs = [4, 7, 5, 10, 8, 13, 9, 15, 11, 7, 14, 16, 10, 12, 8, 6, 9, 5, 3];
    for (let i = 0; i < 17; i++) {
      const x = 9 + i * 3;
      const sel = x >= L + 1 && x <= R - 2;
      const h = hs[(i + 1) % hs.length] + (sel ? Math.round(Math.sin(t * 4 + i * 1.3) * 1.4) : 0);
      const lit = sel && c > 0.5;
      rect(x, 34 - h, 2, h * 2 + 1, !sel ? "#4a5478" : lit ? "#58c4ff" : "#3890e8");
      if (sel) {
        rect(x, 34 - h, 1, h * 2 + 1, lit ? "#c4f4ff" : "#7cc8ff");
        px(x + 1, 34 + h, "#2460b0");
      }
    }
    // 上下の枠線
    rect(L, 13, R - L + 1, 3, "#ffcc28"); rect(L, 13, R - L + 1, 1, "#fff08c");
    rect(L, 52, R - L + 1, 3, "#dc9c10");
    // 左右の黄色いトリムバー
    for (const [x, m] of [[L - 3, 1], [R + 3, -1]]) {
      part(() => {
        cap(x, 14, x, 53, 4.2, 4.2, "#ffcc28");
        rect(x - 3, 13, 2, 41, "#fff08c"); rect(x + 2, 13, 2, 41, "#dc9c10");
      });
      rect(x - 1, 27, 1, 14, "#6c4408"); rect(x + 1, 27, 1, 14, "#6c4408");
      px(x - 2, 14, W); px(x - 2, 15, W);
      // 内向きの矢じり
      if (c > 0.02 && c < 0.98) {
        const tip = x - m * (f < 24 ? 0 : 0);
        seg(tip, 7, tip + m * 3, 7, "#ffe85c");
        px(tip + m * 2, 6, "#ffe85c"); px(tip + m * 2, 8, "#ffe85c");
      }
    }
    // 再生位置
    const play = L + 2 + ((f % 24) / 23) * (R - L - 4);
    seg(play, 17, play, 51, W);
    part(() => poly([[play - 2, 17], [play + 3, 17], [play, 21]], W), "#2c2c50");
    // 下の再生ボタンと目盛り
    for (let x = 10; x <= 58; x += 4) seg(x, 59, x, x % 8 === 2 ? 61 : 60, "#8c90b8");
    twinkle(f, 20, L + 1, 12);
    twinkle(f, 24, R - 1, 54);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ui_waveform_trim_handles_16bit;
}
]);
