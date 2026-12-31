window.pixelBatch("8701-16bit",[
function(){
const veh_micro_bubble_car_16bit = (() => {
  // 正面扉が開く丸い水色のレトロ三輪バブルカー　12fps・48コマ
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
    const BLUE = ["#3f7fa8", "#5ca6c8", "#83cbe0", "#ade6ee", "#dcfaf8"];
    const GLASS = ["#285078", "#3c74a0", "#5ea0c4", "#94cce2"];
    const TIRE = ["#171019", "#2b2230", "#453a4b"];
    const CHR = ["#6c6a86", "#a9abc2", "#e3e6f2", "#ffffff"];
    const dy = [0, -1, -1, -2, -1, -1, 0, 0][Math.floor(f / 2) % 8];
    function wheel(x, y, r) {
      part(() => ell(x, y, r - 1, r, TIRE));
      part(() => ell(x, y, 2.6, 3, CHR));
      px(x, y, "#6c6a86");
    }
    wheel(55, 52, 7);
    off(0, dy, () => {
      // 卵形の車体
      part(() => ell(34, 30, 28, 23, BLUE));
      part(() => cap(10, 45, 56, 45, 4, 4, BLUE));
      // 正面の大きな曲面窓
      part(() => ell(25, 24, 15, 12, CHR));
      part(() => ell(25, 24, 13, 10, GLASS));
      arc(25, 24, 10, 7, 3.3, 4.5, "#e8fbff");
      arc(25, 24, 8, 5, 3.4, 4.2, "#e8fbff");
      seg(32, 29, 35, 26, "#cbeefa"); seg(33, 31, 34, 30, "#cbeefa");
      // 運転席のハンドル
      arc(25, 33, 6, 3, 3.3, 6.1, "#1d2c48"); seg(25, 30, 25, 33, "#1d2c48");
      // 横窓
      part(() => poly([[43, 15], [50, 18], [56, 24], [57, 30], [44, 31]], GLASS));
      seg(46, 19, 52, 24, "#cbeefa");
      // 正面扉の合わせ目と取っ手
      path([[41, 12], [42, 20], [42, 40], [38, 45], [12, 45]], "#35698f");
      path([[42, 13], [43, 21], [43, 40], [39, 46]], "#dcfaf8");
      part(() => cap(36, 38, 39, 38, 1.2, 1.2, CHR));
      // 屋根の艶
      arc(34, 30, 23, 19, 3.8, 4.6, "#ffffff");
      px(15, 17, W); px(14, 19, W);
      // クリーム色の帯とバンパー
      seg(8, 36, 11, 39, "#fff1cf"); rect(43, 36, 19, 2, "#fff1cf");
      part(() => cap(14, 49, 34, 49, 1.8, 1.8, CHR));
      // 丸目ライト
      for (const [x, y] of [[13, 39], [33, 40]]) {
        part(() => ell(x, y, 5, 5, CHR));
        part(() => ell(x, y, 3, 3, ["#e0a426", "#ffd54a", "#fff29a", "#fffde0"]));
        px(x - 1, y - 1, W);
      }
      part(() => ell(23, 41, 3, 1.4, ["#b4343e", "#e8606a", "#ff9aa0"]));
    });
    wheel(12, 54, 8);
    wheel(44, 54, 8);
    off(0, dy, () => {
      part(() => poly([[5, 46], [8, 43], [16, 43], [20, 47], [17, 48], [9, 47]], BLUE));
      part(() => poly([[36, 47], [40, 43], [48, 43], [52, 48], [47, 47]], BLUE));
    });
    twinkle(f, 4, 11, 36);
    twinkle(f, 26, 35, 37);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return veh_micro_bubble_car_16bit;
},
function(){
const med_nasal_cannula_16bit = (() => {
  // 鼻へ酸素を届ける透明チューブ管　12fps・48コマ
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
    const TUBE = ["#7d9cbc", "#a8c8de", "#cfe8f4", "#eefbff"];
    const SOFT = ["#8fb0cc", "#bcd9ea", "#e2f4fc", "#ffffff"];
    const GRN = ["#1d6b45", "#2f9a5c", "#53c878", "#a4f0b0"];
    function bez(a, b, c, d, n) {
      const out = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n, v = 1 - u;
        out.push([v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0],
          v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]);
      }
      return out;
    }
    const sway = Math.round(Math.sin(t));
    const left = bez([34, 44], [2, 44], [-2, 10], [28, 14], 34);
    const right = bez([34, 44], [66, 44], [70, 10], [40, 14], 34);
    const tail = bez([34, 45], [34, 58], [22 + sway, 62], [12, 57], 20);
    function tube(p, r) {
      part(() => { for (const q of p) ell(q[0], q[1], r, r, "#a8c8de"); });
      for (const q of p) px(q[0] + 1, q[1] + 1, "#7d9cbc");
      for (const q of p) { px(q[0], q[1], "#d8f0fa"); px(q[0] - 1, q[1] - 1, "#f4fdff"); }
    }
    tube(left, 2.3);
    tube(right, 2.3);
    tube(tail, 2.3);
    // 鼻当て部分と突起
    part(() => cap(27, 15, 41, 15, 4, 4, SOFT));
    for (const x of [30, 38]) {
      part(() => cap(x, 12, x + (x < 34 ? -1 : 1), 6, 2.6, 1.8, SOFT));
      px(x + (x < 34 ? -1 : 1), 5, "#5d7c9e");
      seg(x - 1, 8, x - 1, 11, W);
    }
    seg(28, 13, 35, 13, W);
    px(34, 17, "#8fb0cc"); px(33, 17, "#8fb0cc"); px(35, 17, "#8fb0cc");
    // 緑の調節スライダー
    const sy = Math.round(Math.sin(t) * 1);
    off(0, sy, () => {
      part(() => cap(34, 39, 34, 48, 6, 6, GRN));
      seg(30, 40, 30, 47, "#b8ffc4");
      for (const y of [41, 44, 47]) { seg(32, y, 38, y, "#1d6b45"); seg(32, y - 1, 37, y - 1, "#7ce096"); }
    });
    // 接続口
    part(() => cap(14, 58, 8, 55, 4.2, 4.2, GRN));
    seg(9, 52, 12, 54, "#b8ffc4");
    seg(12, 60, 14, 55, "#1d6b45");
    // 上へ流れる気流の粒
    const route = tail.slice().reverse();
    function flow(pts, from) {
      for (let k = 0; k < 3; k++) {
        const u = ((f / 24 + k / 3) % 1);
        const i = Math.floor(u * (pts.length - 1));
        const q = pts[i];
        if (i < from) continue;
        dot(q[0], q[1], "#2fa8f0"); dot(q[0] + 1, q[1], "#2fa8f0"); dot(q[0], q[1] + 1, "#1c78c8");
        dot(q[0] + 1, q[1] + 1, "#8fe0ff");
      }
    }
    flow(route, 4);
    flow(left, 9);
    flow(right, 9);
    for (let k = 0; k < 2; k++) {
      const u = (f + k * 12) % 24;
      if (u < 14) {
        const y = 7 - Math.floor(u / 4);
        dot(k ? 43 : 25, y, "#6fd0ff"); dot(k ? 43 : 25, y + 1, "#2fa8f0");
      }
    }
    twinkle(f, 20, 55, 52, "#8fe0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return med_nasal_cannula_16bit;
},
function(){
const body_fish_swim_bladder_16bit = (() => {
  // 浮力を操る魚の銀白色の浮き袋　12fps・48コマ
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
    const PEARL = ["#8d8fb0", "#b7bcd6", "#d9e0ee", "#f2f6ff", "#ffffff"];
    const dy = Math.round(2.4 * Math.sin(t));
    const s = Math.sin(t + Math.PI / 2);
    off(0, dy, () => {
      const body = [[5, 33], [9, 25], [17, 18], [28, 15], [39, 17], [47, 23], [52, 28], [62, 18], [60, 33], [62, 48], [52, 39], [46, 45], [37, 50], [26, 51], [16, 47], [9, 41]];
      part(() => {
        poly(body, "#5fb4e0");
        const inner = [[8, 33], [12, 26], [18, 21], [28, 18], [38, 20], [46, 25], [52, 31], [59, 24], [57, 33], [59, 42], [52, 36], [44, 43], [36, 47], [26, 48], [18, 45], [11, 39]];
        area(6, 16, 62, 50, (x, y) => inside(inner, x, y) ? ((x + y * 2) % 5 === 0 ? "#cdefff" : y > 40 ? "#9ad2f0" : "#b4e2f8") : null);
      }, "#1f4a74");
      // ひれと目と背骨
      part(() => poly([[22, 16], [28, 9], [38, 11], [38, 17], [30, 15]], ["#5fb4e0", "#9ad2f0"]), "#1f4a74");
      part(() => poly([[25, 50], [30, 57], [38, 54], [37, 50]], ["#5fb4e0", "#9ad2f0"]), "#1f4a74");
      ell(13, 29, 3, 3, "#1f4a74"); ell(13, 29, 1.6, 1.6, "#24193a"); px(12, 28, W);
      path([[6, 35], [9, 36], [11, 35]], "#1f4a74");
      arc(12, 33, 9, 11, -0.9, 0.9, "#5fb4e0");
      for (let x = 24; x <= 48; x += 4) { seg(x, 21, x + 2, 24, "#7cc4ea"); }
      path([[18, 24], [30, 21], [42, 23], [52, 31]], "#e6f8ff");
      // 二室の浮き袋
      const a = 7.6 + s * 0.9, b = 11.5 + s * 1.4;
      part(() => { cap(23, 34, 16, 29, 1, 0.8, PEARL); });
      part(() => {
        ell(26, 35, a, a, PEARL);
        ell(42, 34, b, a + 2.2 + s * 0.6, PEARL);
      }, "#4a4470");
      // 真珠の照り
      arc(42, 34, b - 2.5, a - 0.2, 0.4, 1.9, "#d8c4ee");
      arc(26, 35, a - 2.2, a - 2.2, 0.5, 2.0, "#c2e4f4");
      arc(42, 34, b - 3, a - 1.2, 3.6, 4.5, W);
      ell(38, 29, 2.4, 1.6, W); ell(23, 31, 1.6, 1.2, W);
      seg(33, 31, 33, 39, "#9a9cc0"); px(32, 30, "#9a9cc0"); px(32, 40, "#9a9cc0");
      seg(36, 42, 46, 41, "#f4dcec");
    });
    // 気泡
    for (let k = 0; k < 3; k++) {
      const u = (f + k * 16) % 48;
      const x = 6 + k * 2 + Math.round(Math.sin(u / 5)), y = 22 - Math.floor(u / 3);
      if (y > 5) puff(x, y, k === 1 ? 2 : 1.2, "#cdefff", "#2f6c9c");
    }
    twinkle(f, 6, 38, 28 + dy);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return body_fish_swim_bladder_16bit;
},
function(){
const play_hex_connection_board_16bit = (() => {
  // 赤と青の六角駒を繋ぐ菱形ヘックス盤　12fps・48コマ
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
    const CELL = ["#c9c4dc", "#e6e4f2", "#f8f8ff"];
    const RED = ["#8a1c34", "#c93246", "#ee5860", "#ff9c94"];
    const BLU = ["#1c3a8a", "#2c62c8", "#4a92ee", "#9cd0ff"];
    const n = 5;
    const cell = (c, r) => [14 + c * 8 + r * 3, 17 + r * 7];
    // 厚みのある盤と陣地の枠
    part(() => poly([[6, 12], [49, 12], [63, 46], [63, 51], [21, 51], [6, 17]], ["#3c2a40", "#57405a"]));
    part(() => poly([[6, 11], [49, 11], [63, 46], [21, 46]], ["#8c8aa8", "#aaa8c4"]));
    part(() => poly([[9, 9], [48, 9], [46, 13], [11, 13]], RED), K);
    part(() => poly([[24, 44], [59, 44], [62, 49], [22, 49]], RED), K);
    part(() => poly([[6, 11], [10, 11], [25, 46], [21, 46]], BLU), K);
    part(() => poly([[47, 11], [50, 11], [63, 45], [60, 46]], BLU), K);
    function hex(x, y, r) {
      rect(x - 1, y - 4, 3, 1, r[2]);
      rect(x - 3, y - 3, 7, 2, r[2]);
      rect(x - 3, y - 1, 7, 3, r[1]);
      rect(x - 2, y + 2, 5, 1, r[0]);
      rect(x - 1, y + 3, 3, 1, r[0]);
    }
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const [x, y] = cell(c, r);
      part(() => hex(x, y, CELL), "#6a6488");
    }
    function stone(x, y, ramp) {
      part(() => ell(x, y, 3, 3, ramp));
      px(x - 1, y - 2, W);
    }
    // 赤は縦、青は横に道を伸ばす
    for (const [c, r] of [[3, 0], [3, 1], [1, 3], [1, 4]]) stone(...cell(c, r), RED);
    for (const [c, r] of [[0, 2], [1, 2], [3, 2], [4, 2]]) stone(...cell(c, r), BLU);
    const [mx, my] = cell(2, 2);
    const drop = f < 4 ? null : f < 12 ? -((12 - f) * 2) : f < 14 ? -2 : f < 16 ? -1 : 0;
    if (f >= 42 || f < 4) {
      const b = Math.floor(f / 3) % 2;
      arc(mx, my, 3 - b, 3 - b, 0, 6.3, "#4a92ee");
    }
    if (drop !== null && f < 42) stone(mx, my + drop, BLU);
    if (f >= 16 && f < 42) {
      const k = (f - 16) / 2;
      for (let i = 0; i < 4; i++) {
        const [x0, y0] = cell(i, 2), [x1] = cell(i + 1, 2);
        const c = Math.abs(k - i - 1) < 1.5 || f > 30 && f % 6 < 3 ? "#ffffff" : "#9cf0ff";
        seg(x0 + 3, y0, x1 - 3, y0, c); seg(x0 + 3, y0 + 1, x1 - 3, y0 + 1, "#2c62c8");
      }
    }
    if (f >= 14 && f < 22) {
      const r = f - 12;
      for (let i = 0; i < 6; i++) dot(mx + Math.cos(i * 1.047) * r, my + Math.sin(i * 1.047) * r, i % 2 ? "#ffffff" : "#ffe66d");
    }
    twinkle(f, 24, 58, 12, "#9cd0ff");
    twinkle(f, 2, 10, 52, "#ff9c94");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return play_hex_connection_board_16bit;
},
function(){
const appl_electric_garment_closet_16bit = (() => {
  // 吊るした服を蒸気で整える縦長衣類ケア庫　12fps・48コマ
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
    const BODY = ["#3a3852", "#57566f", "#7c7d96", "#a9abc0", "#d8dbe8"];
    const DARK = ["#171522", "#242235", "#343250"];
    const SHIRT = ["#2f6a9c", "#4790c0", "#6cb8dc", "#a6dcef"];
    part(() => rect(19, 59, 6, 3, "#2b2440"));
    part(() => rect(43, 59, 6, 3, "#2b2440"));
    part(() => {
      poly([[17, 7], [19, 5], [49, 5], [51, 7], [51, 59], [17, 59]], "#7c7d96");
      rect(18, 6, 4, 52, "#a9abc0"); rect(20, 6, 1, 52, "#e8ebf6");
      rect(45, 6, 5, 53, "#57566f");
    });
    // 操作パネル
    part(() => rect(23, 7, 22, 5, "#1c1a2c"));
    const lit = Math.floor(f / 8) % 3;
    for (let i = 0; i < 3; i++) rect(26 + i * 4, 8, 2, 2, i === lit ? "#7cf4ff" : "#3a5870");
    rect(39, 8, 4, 2, "#ffb347");
    // 半透明の窓と庫内
    part(() => rect(22, 14, 24, 42, "#324a68"));
    rect(23, 16, 22, 2, "#d8f4ff");
    rect(23, 18, 22, 2, "#5a7c9c");
    seg(24, 21, 44, 21, "#c8ccdc"); seg(24, 22, 44, 22, "#6c6a86");
    const sway = Math.round(1.6 * Math.sin(t * 2));
    // ハンガー
    path([[34, 21], [34, 19], [35, 19], [36, 20], [36, 21]], "#e8ebf6");
    seg(34, 22, 34, 25, "#e8ebf6");
    path([[34 + sway, 25], [28 + sway, 29], [40 + sway, 29], [34 + sway, 25]], "#e0b070");
    // 服
    off(sway, 0, () => {
      part(() => {
        poly([[29, 28], [34, 30], [39, 28], [44, 32], [42, 40], [39, 38], [40 + sway, 51], [28 + sway, 51], [29, 38], [26, 40], [24, 32]], SHIRT);
      }, "#132a48");
      path([[30, 29], [34, 34], [38, 29]], "#e8fbff");
      for (const y of [37, 41, 45]) px(34, y, W);
      seg(34, 35, 34, 49, "#3a78aa");
      seg(29, 38, 30, 32, "#24527e"); seg(39, 38, 38, 32, "#24527e");
      rect(36, 39, 2, 3, "#c4ecf8");
    });
    // 下から舞う蒸気
    for (let k = 0; k < 7; k++) {
      const u = (f + k * 7) % 24;
      const x = 26 + (k * 7) % 17 + Math.round(Math.sin(u / 3 + k) * 1.5);
      const y = 51 - u * 1.3;
      puff(x, y, u < 4 ? 1 : u < 18 ? 2 : 1, "#f4f8ff", u < 18 ? "#a8c4dc" : null);
    }
    rect(23, 53, 22, 2, "#1c1a2c");
    for (let x = 25; x < 44; x += 3) rect(x, 53, 2, 1, "#8fa0c0");
    // 鏡面の反射
    const gl = (f * 2) % 96;
    for (let j = 0; j < 37; j++) {
      const x = gl - 20 + Math.floor((40 - j) / 2);
      if (x > 23 && x < 44) { dot(x, 17 + j, "#d8f4ff"); }
    }
    seg(24, 24, 24, 34, "#90b8d8");
    part(() => cap(48, 28, 48, 40, 1.4, 1.4, BODY));
    rect(19, 57, 30, 1, DARK[2]);
    twinkle(f, 12, 47, 10);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return appl_electric_garment_closet_16bit;
},
function(){
const stat_eraser_sleeve_pen_16bit = (() => {
  // ノックで細芯が出るペン型ホルダー消しゴム　12fps・48コマ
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
    const BLU = ["#2a6a9e", "#418fc0", "#62b8de", "#96dcf0", "#d4f8fc"];
    const SIL = ["#54526e", "#8486a2", "#b9bdd2", "#e8ebf6", "#ffffff"];
    const WHT = ["#b4b8cc", "#dde0ec", "#f8f9ff", "#ffffff"];
    const press = f < 8 ? 0 : f < 12 ? Math.floor((f - 8) / 1) : f < 20 ? 3 : f < 24 ? 23 - f : 0;
    const out = f < 10 ? 0 : f < 18 ? (f - 10) * 0.7 : f < 36 ? 5.6 : f < 44 ? (44 - f) * 0.7 : 0;
    // 軸は右上から左下へ
    const P = (d, w) => [50 - d * 0.707 + (w || 0) * 0.707, 17 + d * 0.707 + (w || 0) * 0.707];
    const C = (a, b, r0, r1, ramp) => cap(P(a)[0], P(a)[1], P(b)[0], P(b)[1], r0, r1, ramp);
    // ノック
    part(() => C(-9 + press, 0, 3.6, 3.6, SIL));
    part(() => C(-10 + press, -8 + press, 3, 3, BLU));
    part(() => C(0, 39, 5.6, 5.6, BLU));
    seg(P(2, -3)[0], P(2, -3)[1], P(36, -3)[0], P(36, -3)[1], "#e8feff");
    // グリップと飾り輪
    part(() => C(26, 36, 5.8, 5.8, ["#1d4c78", "#2a6a9e", "#418fc0", "#62b8de"]));
    for (let d = 28; d <= 36; d += 3) seg(P(d, -4)[0], P(d, -4)[1], P(d, 4)[0], P(d, 4)[1], "#1d4c78");
    part(() => C(0, 3, 5.8, 5.8, SIL));
    part(() => C(39, 42, 5.4, 5.4, SIL));
    part(() => C(43, 48, 4.4, 3, SIL));
    // 白い細消しゴム
    part(() => C(49, 52 + out, 2.4, 2.4, WHT));
    // 銀のクリップ
    part(() => {
      cap(P(2, 6)[0], P(2, 6)[1], P(5, 9)[0], P(5, 9)[1], 1.8, 1.8, SIL);
      cap(P(4, 9)[0], P(4, 9)[1], P(23, 9)[0], P(23, 9)[1], 2.2, 2, SIL);
      cap(P(22, 9)[0], P(22, 9)[1], P(24, 7)[0], P(24, 7)[1], 1.6, 1.2, SIL);
    });
    seg(P(6, 8)[0], P(6, 8)[1], P(20, 8)[0], P(20, 8)[1], W);
    // カチッの集中線
    if (f >= 9 && f < 17) {
      const e = (f - 9) >> 1;
      seg(54 + e, 8 - e * 0.5, 57 + e, 5, "#ff9c32");
      seg(58 + e * 0.6, 15, 62 + e * 0.6, 14, "#ff9c32");
      seg(47, 7 - e * 0.5, 46, 4, "#ff9c32");
    }
    // 消しかす
    for (let k = 0; k < 3; k++) {
      const x = 22 + k * 7, y = 59 - k;
      part(() => cap(x, y, x + 3, y - (k % 2), 1.2, 1, WHT));
    }
    twinkle(f, 20, 10, 50, "#96dcf0");
    twinkle(f, 34, 38, 20);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return stat_eraser_sleeve_pen_16bit;
},
function(){
const furn_window_cat_perch_16bit = (() => {
  // 吸盤で窓辺に張る猫用のハンモック棚　12fps・48コマ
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
    const MAT = ["#2c2a38", "#403e50", "#565568", "#706f84"];
    const ROPE = ["#8a5a30", "#c08848", "#ecc478"];
    const CUP = ["#6f9cbc", "#9cc8de", "#cdeaf6", "#f4fdff"];
    const sag = Math.round(2 + 1.8 * Math.sin(t));
    function cup(x, y) {
      part(() => ell(x, y, 7, 7, CUP), "#2c4866");
      arc(x, y, 4.8, 4.8, 0, 6.3, "#7faac6");
      arc(x, y, 5.8, 5.8, 3.4, 4.5, W);
      part(() => ell(x, y, 2.8, 2.8, CUP), "#3c6080");
      px(x - 4, y - 3, W); px(x - 3, y - 4, W);
    }
    cup(15, 13);
    cup(53, 13);
    // 奥の支柱
    part(() => cap(14, 16, 12, 38 + 0, 1.2, 1.2, ROPE));
    part(() => cap(54, 16, 56, 38, 1.2, 1.2, ROPE));
    // 布マット（中央がたわむ）
    const top = [], bot = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, k = 4 * u * (1 - u);
      top.push([12 + u * 44, 36 + k * sag]);
      bot.push([9 + u * 50, 47 + k * (sag + 3)]);
    }
    part(() => poly(top.concat(bot.slice().reverse()), MAT));
    // 布目とくぼみ
    for (let y = 36; y < 58; y++) for (let x = 8; x < 60; x++) {
      if ((x + y) % 4 === 0 && y % 2 === 0 && inside(top.concat(bot.slice().reverse()), x, y)
        && inside(top.concat(bot.slice().reverse()), x, y + 2)) px(x, y, "#7c7b92");
    }
    // 肉球のしるし
    const py = 41 + sag;
    ell(34, py + 2, 3.4, 2.2, "#f4a8b8");
    for (const [x, y] of [[29, -1], [32, -3], [36, -3], [39, -1]]) ell(x, py + y, 1.1, 1.1, "#f4a8b8");
    // 前側の枠
    const rim = bot.map(q => [q[0], q[1] + 1]);
    part(() => { for (let i = 1; i < rim.length; i++) cap(rim[i - 1][0], rim[i - 1][1], rim[i][0], rim[i][1], 2.6, 2.6, ["#4a4860", "#75748e", "#a9a8c0"]); });
    for (let i = 1; i < rim.length - 1; i += 2) px(rim[i][0], rim[i][1] + 1, "#e8e8f4");
    part(() => cap(9, 48, 13, 37, 2, 2, MAT));
    part(() => cap(59, 48, 55, 37, 2, 2, MAT));
    // 二本の支え紐
    for (const [a, b] of [[15, 10], [53, 58]]) {
      part(() => cap(a, 13, b, 47, 1.4, 1.4, ROPE));
      for (let k = 1; k < 11; k++) px(a + (b - a) * k / 11, 13 + 34 * k / 11, "#7a4a28");
      part(() => ell(b, 47, 3, 3, ["#54526e", "#9a9cb6", "#e8ebf6"]));
      part(() => ell(a, 14, 2, 2, ["#54526e", "#9a9cb6", "#e8ebf6"]));
    }
    // 下のふさ飾りのおもちゃ
    const sw = Math.round(3 * Math.sin(t * 2));
    seg(46, 50 + sag, 46 + sw, 56, "#c08848");
    part(() => ell(46 + sw, 58, 2.8, 2.8, ["#b4343e", "#ee6a58", "#ffb08a"]));
    twinkle(f, 8, 57, 8, "#cdeaf6");
    twinkle(f, 30, 11, 8, "#cdeaf6");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return furn_window_cat_perch_16bit;
},
function(){
const dev_credit_card_imprinter_16bit = (() => {
  // カードを挟んで手引きで写す古典決済機　12fps・48コマ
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
    const NAVY = ["#111a3a", "#1d2c5c", "#2c4282", "#4562ac"];
    const SIL = ["#62607c", "#9496b0", "#c4c8da", "#eef0fa"];
    const BLK = ["#130d18", "#241c2c", "#3c3248", "#62586e"];
    // 台座
    part(() => poly([[6, 41], [62, 41], [62, 52], [6, 52]], NAVY));
    part(() => poly([[12, 22], [56, 22], [62, 42], [6, 42]], SIL));
    part(() => poly([[14, 25], [54, 25], [58, 39], [10, 39]], NAVY));
    seg(7, 43, 61, 43, "#eef0fa");
    for (const x of [10, 54]) rect(x, 52, 4, 3, "#241c2c");
    part(() => rect(24, 45, 20, 5, "#c4c8da"));
    for (let x = 27; x < 42; x += 3) rect(x, 47, 2, 1, "#54526e");
    // レール
    seg(10, 23, 58, 23, "#62607c");
    // 伝票
    part(() => poly([[30, 26], [50, 26], [53, 39], [31, 39]], ["#e8dcc0", "#fff6e0", "#fffdf4"]));
    for (let y = 29; y < 37; y += 3) seg(34, y, 47, y, "#b0a48c");
    seg(34, 37, 44, 37, "#e87878");
    // 青いカード
    part(() => poly([[14, 27], [31, 27], [31, 38], [12, 38]], ["#1c58b0", "#2c7cd8", "#54a8f4"]));
    rect(16, 29, 4, 3, "#ffd24a"); px(17, 30, "#b8872a");
    for (let x = 15; x < 29; x += 4) rect(x, 34, 3, 1, "#e8f6ff");
    rect(15, 36, 8, 1, "#bcdcff"); seg(22, 28, 27, 28, "#a8d8ff");
    // 左右に往復するローラー
    const u = f < 6 ? 0 : f < 22 ? (f - 6) / 16 : f < 28 ? 1 : f < 44 ? 1 - (f - 28) / 16 : 0;
    const e = u * u * (3 - 2 * u);
    const x = Math.round(16 + e * 34);
    part(() => {
      poly([[x - 7, 20], [x + 6, 20], [x + 8, 41], [x - 8, 41]], BLK);
    });
    seg(x - 5, 22, x - 6, 39, "#62586e");
    seg(x - 4, 22, x - 5, 39, "#8a80a0");
    part(() => ell(x - 6, 41, 2.5, 3, SIL));
    part(() => ell(x + 6, 41, 2.5, 3, SIL));
    part(() => cap(x, 30, x, 15, 2, 2, SIL));
    part(() => cap(x - 6, 13, x + 6, 13, 4.6, 4.6, BLK));
    seg(x - 6, 10, x + 4, 10, "#a89cc0");
    for (let i = -4; i <= 4; i += 4) seg(x + i, 14, x + i, 17, "#130d18");
    if (u > 0.05 && u < 0.95) {
      const dir = f < 25 ? -1 : 1;
      for (const [y, l] of [[11, 4], [17, 6], [23, 3]]) seg(Math.max(8, Math.min(60, x + dir * 10)), y, Math.max(8, Math.min(60, x + dir * (10 + l))), y, "#8fb4e8");
    }
    twinkle(f, 24, 14, 20);
    twinkle(f, 44, 56, 20);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return dev_credit_card_imprinter_16bit;
},
function(){
const street_park_acoustic_dish_16bit = (() => {
  // 声を遠くへ届ける公園の巨大な石の集音盤　12fps・48コマ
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
    const STONE = ["#77748e", "#a09eb2", "#c6c5d2", "#e4e4ea", "#fbfaf6"];
    const GRASS = ["#245c34", "#37843e", "#56ae48", "#92d65c"];
    // 芝生と土台
    part(() => ell(34, 55, 28, 7, GRASS));
    for (let i = 0; i < 26; i++) {
      const x = 9 + (i * 23) % 51, y = 52 + (i * 7) % 9;
      seg(x, y, x + (i % 2 ? 1 : -1), y - 2, i % 3 ? "#92d65c" : "#245c34");
    }
    part(() => poly([[22, 55], [26, 43], [44, 43], [49, 55]], STONE));
    part(() => rect(19, 54, 33, 4, "#a09eb2"));
    seg(20, 54, 50, 54, "#e4e4ea");
    // 椀型の反響盤
    part(() => ell(36, 30, 24, 23, ["#605d78", "#807d96", "#a09eb2"]));
    part(() => ell(33, 29, 24, 23, STONE));
    part(() => {
      area(12, 9, 54, 49, (x, y) => {
        const u = (x - 33) / 20, v = (y - 29) / 19, d = u * u + v * v;
        if (d > 1) return null;
        // 内側は左上が影、右下が明るい
        const l = 0.45 * u + 0.6 * v + 0.15 + 0.25 * (1 - d);
        return l < -0.4 ? "#8f8ca6" : l < -0.1 ? "#aeadc0" : l < 0.2 ? "#c9c8d4" : l < 0.55 ? "#dddde4" : "#f1f0ee";
      });
    }, "#6c6984");
    arc(33, 29, 14, 13.4, 0, 6.3, "#b4b3c6");
    arc(33, 29, 22, 21, 3.4, 4.6, W);
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + 0.39;
      px(33 + Math.cos(a) * 22, 29 + Math.sin(a) * 21, "#77748e");
    }
    // 青い焦点マーク
    part(() => ell(33, 29, 4.6, 4.6, ["#173c8c", "#2668c8", "#409cf0", "#8cd0ff"]));
    ell(33, 29, 1.4, 1.4, W);
    // 広がる音波リング
    for (let k = 0; k < 2; k++) {
      const u = (f + k * 24) % 48, r = 7 + u * 0.55;
      for (const [a0, a1] of [[-0.75, 0.75], [2.4, 3.9]]) {
        const n = Math.ceil((a1 - a0) * r);
        for (let i = 0; i <= n; i++) {
          const a = a0 + (a1 - a0) * i / n;
          const x = Math.max(5, Math.min(62, 33 + Math.cos(a) * r)), y = 29 + Math.sin(a) * r;
          dot(x, y, W); dot(x + (Math.cos(a) > 0 ? -1 : 1), y, "#5aaee8");
        }
      }
    }
    twinkle(f, 10, 52, 12);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return street_park_acoustic_dish_16bit;
},
function(){
const sci_bioluminescence_flask_16bit = (() => {
  // 振ると蒼く光る発光バクテリアの三角培養瓶　12fps・48コマ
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
    const rock = Math.sin(t * 2);
    const lean = y => Math.round(rock * (60 - y) / 16);
    const outline = [[26, 9], [42, 9], [41, 23], [57, 50], [58, 55], [54, 60], [14, 60], [10, 55], [11, 50], [27, 23]];
    const shape = outline.map(p => [p[0] + lean(p[1]), p[1]]);
    part(() => poly(shape, "#2c4c7c"), "#171a3c");
    const liquid = [];
    for (let x = 6; x <= 62; x++) liquid.push(Math.round(35 + rock * (x - 34) / 9 + Math.sin(x / 4 - t * 4) * 1.1));
    const wave = (f % 24) * 1.5;
    area(8, 30, 62, 59, (x, y) => {
      if (!inside(shape, x, y) || y < liquid[x - 6]) return null;
      if (y < liquid[x - 6] + 2) return "#d8ffff";
      const d = Math.sqrt((x - 34 - rock * 3) ** 2 + ((y - 49) * 1.4) ** 2);
      if (Math.abs(d - wave) < 1.6) return "#aafcff";
      if (d < 7) return "#8cf6ff";
      if (d < 13) return (x + y) % 2 ? "#38d8f4" : "#5ce8fc";
      if (d < 20) return "#1aa8dc";
      return (x + y) % 2 && d < 24 ? "#1aa8dc" : "#1474b4";
    });
    // 発光バクテリア
    for (let i = 0; i < 16; i++) {
      const x = 19 + (i * 13) % 31 + Math.round(Math.sin(t + i) * 2);
      const y = 40 + (i * 7) % 17 + Math.round(Math.cos(t * 2 + i) * 1);
      px(x, y, (i + Math.floor(f / 4)) % 3 ? "#d8ffff" : W);
      if (i % 4 === 0) { px(x + 1, y, "#d8ffff"); px(x, y + 1, "#8cf6ff"); }
    }
    // ガラスの縁と反射
    const L = (x, y) => x + lean(y);
    seg(L(29, 12), 12, L(29, 23), 23, "#bfe4ff");
    seg(L(29, 23), 23, L(15, 49), 49, "#bfe4ff");
    seg(L(30, 24), 24, L(18, 46), 46, "#7fb4e4");
    seg(L(14, 52), 52, L(14, 55), 55, W);
    seg(L(40, 24), 24, L(53, 48), 48, "#6c9cd4");
    for (const y of [28, 41, 47, 53]) seg(L(36, y), y, L(40, y), y, "#c4f0ff");
    // 口の縁とコルク
    part(() => cap(L(26, 9), 9, L(42, 9), 9, 2.4, 2.4, ["#5a86b8", "#9cc8ec", "#e4f6ff"]));
    part(() => poly([[L(28, 4), 4], [L(40, 4), 4], [L(39, 7), 7], [L(29, 7), 7]], ["#7c4a28", "#b8783c", "#e0a860"]));
    // ふわっと広がる光の波
    const u = f % 24;
    const R = 22 + u * 0.45;
    for (let i = 0; i < 40; i++) {
      const a = i * Math.PI / 20;
      if (u > 14 && i % 2) continue;
      const x = 34 + Math.cos(a) * (R + 4), y = 41 + Math.sin(a) * R;
      if (y < 33 && Math.abs(x - 34) < 14) continue;
      if (y > 61 || y < 5 || x < 6 || x > 61) continue;
      if (inside(shape, Math.round(x), Math.round(y))) continue;
      dot(x, y, u < 12 ? "#6ceaff" : "#2c9cd8");
    }
    twinkle(f, 0, 55, 25, "#6ceaff");
    twinkle(f, 24, 13, 30, "#6ceaff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sci_bioluminescence_flask_16bit;
}
]);
