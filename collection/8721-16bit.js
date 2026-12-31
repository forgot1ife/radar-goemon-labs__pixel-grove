window.pixelBatch("8721-16bit",[
function(){
const ani_picasso_bug_16bit = (() => {
  // 虹色の幾何学模様を背負うピカソ甲虫　12fps・48コマ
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
    const GRN = ["#08584c", "#0c8c64", "#18bc7c", "#5ce8a0", "#c8ffd4"];
    const GOLD = ["#b87410", "#f4b020", "#ffe050"];
    const RED = ["#8c1028", "#d02030", "#ff5c48"];
    const sweep = (f * 2.5) - 30;
    const step = Math.floor(f / 4) % 2;
    // 脚と触角
    const legs = [[[20, 24], [11, 19], [9, 12]], [[18, 36], [10, 37], [7, 44]], [[22, 47], [14, 52], [12, 59]]];
    legs.forEach((p, i) => {
      for (const m of [1, -1]) {
        const d = ((i + (m > 0 ? 0 : 1)) % 2 === step) ? 1 : 0;
        const q = p.map((v, k) => [34 + m * (v[0] - 34), v[1] + (k === 2 ? d : 0)]);
        part(() => {
          cap(q[0][0], q[0][1], q[1][0], q[1][1], 2.4, 1.8, ["#141c30", "#28405c", "#4c7090"]);
          cap(q[1][0], q[1][1], q[2][0], q[2][1], 1.7, 1, ["#141c30", "#28405c", "#4c7090"]);
        });
      }
    });
    const wig = Math.round(Math.sin(t * 3));
    for (const m of [1, -1]) {
      part(() => {
        cap(34 + m * 4, 12, 34 + m * 10, 7, 0.9, 0.9, "#28405c");
        cap(34 + m * 10, 7, 34 + m * (17 + wig), 6 + wig * m * 0.5, 0.9, 0.9, "#28405c");
      });
      part(() => ell(34 + m * (17 + wig), 6.5 + wig * m * 0.5, 1.6, 1.6, "#ffb020"));
    }
    // 頭
    part(() => ell(34, 15, 10, 8, GRN));
    for (const m of [1, -1]) {
      part(() => ell(34 + m * 8, 14, 4, 4.4, ["#140c1c", "#2c1c34", "#4c3454"]));
      px(34 + m * 8 - 1, 12, W); px(34 + m * 8 - 1, 13, W); px(34 + m * 8 - 2, 12, W); px(34 + m * 8 + 1, 15, "#a88cc8");
    }
    // 丸い背中
    part(() => ell(34, 40, 21.5, 21, GRN));
    // 前胸の紋様
    part(() => area(16, 18, 52, 33, (x, y) => {
      const u = (x - 34) / 18, v = (y - 30) / 11;
      if (u * u + v * v > 1 || y > 29 + u * u * 3) return null;
      return u < -0.35 ? "#5ce8a0" : u < 0.45 ? "#18bc7c" : "#0c8c64";
    }), "#0c2830");
    function jewel(x, y, rx, ry) {
      ell(x, y, rx + 1.6, ry + 1.6, GOLD);
      ell(x, y, rx, ry, "#171028");
      if (rx > 2.4) { ell(x, y, rx - 1.6, ry - 1.6, RED); px(x - 1, y - 1, "#ffc8b0"); }
      else px(x - 1, y - 1, "#a8d8ff");
    }
    jewel(27, 24, 2, 1.6); jewel(41, 24, 2, 1.6);
    jewel(34, 36, 3.6, 3);
    jewel(23, 37, 3, 3.4); jewel(45, 37, 3, 3.4);
    jewel(27, 49, 3.4, 3.4); jewel(41, 49, 3.4, 3.4);
    jewel(34, 57, 2, 1.4);
    jewel(18, 47, 1.4, 1.8); jewel(50, 47, 1.4, 1.8);
    // 背中の合わせ目
    seg(34, 41, 34, 54, "#062c2c"); seg(35, 42, 35, 54, "#5ce8a0");
    // 七色に走る照り返し
    const hue = ["#ff8ca8", "#ffd470", "#f8ff90", "#90ffb0", "#80e8ff", "#a8b0ff", "#e0a0ff"];
    area(13, 20, 55, 61, (x, y) => {
      if (((x - 34) / 21) ** 2 + ((y - 40) / 20.5) ** 2 > 1) return null;
      const d = x + y * 0.6 - 10 - sweep * 1.2;
      return d >= 0 && d < 7 && (x + y) % 2 === 0 ? hue[Math.floor(d)] : null;
    });
    arc(34, 40, 18, 17.5, 3.5, 4.4, "#e8fff0");
    ell(23, 28, 2.2, 1.4, W); px(20, 31, W);
    twinkle(f, 10, 24, 29);
    twinkle(f, 30, 46, 46, "#90ffb0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ani_picasso_bug_16bit;
},
function(){
const food_mexican_elote_corn_16bit = (() => {
  // チーズと赤い香辛料を塗った串刺し焼き玉蜀黍　12fps・48コマ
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
    const CORN = ["#a85c0c", "#dc9414", "#fcc828", "#ffe458", "#fff8ac"];
    const WOOD = ["#8c5830", "#c89058", "#f4d49c"];
    // 軸は左下から右上
    const P = (a, b) => [20 + a * 0.62 + b * 0.785, 49 - a * 0.785 + b * 0.62];
    part(() => cap(P(-16, 0)[0], P(-16, 0)[1], P(4, 0)[0], P(4, 0)[1], 2.3, 2.3, WOOD));
    // 皮
    for (const m of [-1, 1]) {
      part(() => poly([P(2, 0), P(1, m * 9), P(-4, m * 14), P(6, m * 13), P(15, m * 9), P(8, m * 4)], ["#4c6c1c", "#789c28", "#a8c848", "#d4e880"]), "#24380c");
      path([P(2, m * 2), P(5, m * 9), P(1, m * 12)], "#d4e880");
    }
    // 実
    part(() => {
      area(12, 5, 62, 55, (x, y) => {
        const dx = x - 20, dy = y - 49;
        const a = dx * 0.62 - dy * 0.785, b = dx * 0.785 + dy * 0.62;
        const q = (a - 24) / 22;
        const w = 11.6 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q), 3)), 0.5) * (1 - Math.max(0, q) * 0.22);
        if (a < 2 || a > 46 || Math.abs(b) > w) return null;
        const ga = (a + Math.abs(b) * 0.18) % 4.2, gb = (b + 40) % 4.4;
        let k = b < -w * 0.5 ? 3 : b < w * 0.25 ? 2 : 1;
        if (ga < 1 || gb < 1) k -= 1; else if (ga < 2.2 && gb < 2.4) k += 1;
        const ch = Math.sin(a * 0.55 + b * 0.3) + Math.sin(a * 0.2 - b * 0.7);
        if (ch > 1.45) return ga < 1 || gb < 1 ? "#5c2808" : "#984c10";
        return CORN[Math.max(0, Math.min(4, k))];
      });
    }, "#4c2404");
    // 白いクリームのかけ筋
    const zig = [P(7, -7), P(12, 8), P(18, -10), P(24, 9), P(30, -9), P(36, 7), P(41, -4)];
    part(() => { for (let i = 1; i < zig.length; i++) cap(zig[i - 1][0], zig[i - 1][1], zig[i][0], zig[i][1], 1.4, 1.4, ["#dcd0c0", "#fff8ec", "#ffffff"]); }, "#c08030");
    // 粉チーズと赤いチリ粉
    for (let i = 0; i < 70; i++) {
      const a = 5 + (i * 29) % 39, b = -9 + (i * 13) % 19;
      if (a > 38 && Math.abs(b) > 6) continue;
      const [x, y] = P(a, b);
      if (i % 5 < 2) { px(x, y, "#fffdf4"); if (i % 2) px(x + 1, y, "#f0e4cc"); }
    }
    for (let i = 0; i < 44; i++) {
      const a = 6 + (i * 23) % 38, b = -8 + (i * 11) % 17;
      if (a > 38 && Math.abs(b) > 5) continue;
      const [x, y] = P(a, b);
      px(x, y, i % 3 ? "#e02c1c" : "#a80c14");
      if (i % 4 === 0) px(x + 1, y, "#ff6838");
    }
    // ライム片
    part(() => area(36, 41, 62, 62, (x, y) => {
      const u = x - 49, v = y - 45, d = Math.sqrt(u * u + v * v);
      if (v < 0 || d > 13) return null;
      if (d > 11 || v < 0.5) return d > 11 ? "#2c8c24" : "#d8f878";
      if (d > 9.5) return "#f0fcc8";
      const a = Math.atan2(v, u);
      return Math.abs((a % 0.78) - 0.39) > 0.32 ? "#f0fcc8" : (x + y) % 3 ? "#a0dc30" : "#c8f060";
    }), "#144c14");
    // 香ばしい湯気
    for (let k = 0; k < 3; k++) {
      const u = (f + k * 16) % 24;
      const x0 = [13, 22, 56][k], y0 = [30, 20, 32][k];
      for (let j = 0; j < 6; j++) {
        const y = y0 - u * 0.6 - j;
        if (y < 5) continue;
        if (u > 19 && j % 2) continue;
        const x = x0 + Math.sin((j + u) / 2.4 + k) * 2;
        dot(x, y, W); dot(x + 1, y, "#a8a4c4");
      }
    }
    twinkle(f, 12, 42, 14);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return food_mexican_elote_corn_16bit;
},
function(){
const tool_hat_block_wooden_16bit = (() => {
  // 優雅な丸頭を形作る帽子職人の木製ハット型　12fps・48コマ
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
    const WOOD = ["#8c5428", "#b47840", "#d8a464", "#f0c888", "#fce4b4", "#fff8e0"];
    const DARK = ["#4c2410", "#744020", "#a4642c", "#c88848"];
    const spin = f / 48;
    // 台座
    part(() => ell(34, 58, 17, 4.4, DARK));
    part(() => cap(34, 50, 34, 56, 4.6, 5.6, DARK));
    function body(x, y) {
      // 上は丸いドーム、下は胴
      let w;
      if (y < 31) w = 24 * Math.sqrt(Math.max(0, 1 - ((31 - y) / 25) ** 2));
      else if (y <= 50) w = 24 + (y > 43 ? 1 : 0);
      else w = 0;
      return Math.abs(x - 34) <= w ? w : 0;
    }
    part(() => {
      area(8, 6, 60, 50, (x, y) => {
        const w = body(x, y);
        if (!w) return null;
        const u = (x - 34) / w;
        const v = (y - 31) / 26;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let l = -0.55 * u - 0.45 * Math.min(0, v) + 0.55 * nz;
        let k = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.28 ? 2 : l > -0.1 ? 1 : 0;
        // 回転にあわせて流れる木目
        const lon = Math.asin(Math.max(-1, Math.min(1, u))) / (Math.PI * 2) + spin;
        const g = ((lon * 9 + Math.sin(y / 5.5 + lon * 12.566) * 0.3) % 1 + 1) % 1;
        if (g < 0.1) k = Math.max(0, k - 1);
        else if (g > 0.55 && g < 0.6) k = Math.min(5, k + 1);
        return WOOD[k];
      });
    }, "#4c2410");
    // 節
    const lonx = ((spin + 0.5) % 1) - 0.5;
    if (Math.abs(lonx) < 0.2) {
      const x = 34 + Math.sin(lonx * Math.PI * 2) * 21;
      ell(x, 25, 2.4 * Math.cos(lonx * 6.28), 1.8, "#8c5428"); px(x, 25, "#4c2410");
    }
    // 底の細い溝と赤い採寸リボン
    rect(10, 39, 49, 1, "#8c5428"); rect(10, 47, 49, 1, "#8c5428");
    part(() => area(9, 40, 59, 46, (x, y) => {
      const u = (x - 34) / 25;
      const yy = y - Math.round((1 - u * u) * 1.4);
      if (yy < 39 || yy > 44 || Math.abs(u) > 1) return null;
      return u < -0.6 ? "#e83c40" : u < -0.25 ? "#ff6c60" : u < 0.45 ? "#d4202c" : "#9c0c24";
    }), "#54081c");
    // 採寸の目盛り
    for (let i = 0; i < 24; i++) {
      const a = ((i / 24 + spin) % 1) * Math.PI * 2;
      if (Math.cos(a) < 0.2) continue;
      const u = Math.sin(a);
      const x = 34 + u * 24, y = 40 + Math.round((1 - u * u) * 1.4);
      seg(x, y, x, y + (i % 4 ? 1 : 3), "#ffe8c0");
    }
    // リボンの結び目と垂れ
    const bx = 34 + Math.sin((spin % 1) * Math.PI * 2) * 3 + 12;
    part(() => {
      poly([[bx, 43], [bx - 4, 53], [bx - 1, 52], [bx + 1, 55], [bx + 3, 44]], ["#9c0c24", "#d4202c", "#ff6c60"]);
      ell(bx + 1, 43, 3, 2.6, ["#9c0c24", "#d4202c", "#ff6c60"]);
    }, "#54081c");
    for (let y = 46; y < 53; y += 2) px(bx - 2 + (y > 49 ? -1 : 0), y, "#ffe8c0");
    // 艶
    const gl = Math.round(Math.sin(t) * 2);
    arc(34, 31, 19, 20, 3.5 + gl * 0.04, 4.35 + gl * 0.04, "#fffdf0");
    ell(24 + gl, 17, 2.4, 3, W);
    seg(15 + gl, 29, 14 + gl, 36, "#fff8e0");
    twinkle(f, 8, 25, 14);
    twinkle(f, 32, 52, 20);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tool_hat_block_wooden_16bit;
},
function(){
const bld_japanese_tea_roasting_shop_16bit = (() => {
  // 軒先で焙じ茶を煎る香り豊かな木造のお茶屋　12fps・48コマ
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
    const DARK = ["#24100c", "#3c1c14", "#5c2c1c", "#80442c"];
    const TILE = ["#20243c", "#343c5c", "#50607c", "#7c8ca4"];
    const PLASTER = ["#c4b498", "#e4d8bc", "#fcf4dc"];
    const GRN = ["#0c4428", "#166838", "#269050", "#54bc68"];
    // 石の土台と壁
    part(() => rect(8, 56, 52, 5, "#9c98a8"));
    for (let x = 12; x < 58; x += 8) seg(x, 57, x, 60, "#6c687c");
    seg(9, 56, 58, 56, "#d4d0dc");
    part(() => poly([[11, 24], [57, 24], [57, 55], [11, 55]], PLASTER));
    for (const x of [11, 55]) part(() => rect(x, 24, 3, 32, "#5c2c1c"));
    // 二階の格子窓
    part(() => rect(21, 16, 26, 9, "#f4d890"));
    for (let x = 23; x < 46; x += 3) seg(x, 16, x, 24, "#3c1c14");
    // 上の屋根
    function roof(y0, y1, a, b, c, d) {
      part(() => area(c - 1, y0, d + 1, y1, (x, y) => {
        const q = (y - y0) / (y1 - y0);
        if (x < a + (c - a) * q || x > b + (d - b) * q) return null;
        if (y === y1) return TILE[0];
        const m = (x + 100) % 4;
        return m === 0 ? TILE[1] : m === 1 ? TILE[3] : TILE[2];
      }), "#10101c");
      seg(a, y0, b, y0, "#a8b8cc");
      for (let x = c + 2; x < d; x += 4) px(x, y1 - 1, "#c8d4e4");
    }
    roof(8, 16, 19, 49, 9, 59);
    part(() => cap(20, 7, 48, 7, 2, 2, TILE));
    for (const x of [19, 49]) part(() => ell(x, 6, 2.4, 2.4, TILE));
    // 下屋
    roof(24, 31, 10, 58, 5, 62);
    // 格子戸
    part(() => rect(15, 33, 24, 22, "#f0c878"), "#24100c");
    for (let x = 15; x < 39; x += 4) rect(x, 33, 2, 22, "#3c1c14");
    for (const y of [42, 49, 54]) rect(15, y, 24, 1, "#5c2c1c");
    rect(26, 33, 2, 22, "#24100c");
    // 揺れる緑の暖簾
    for (let i = 0; i < 3; i++) {
      const sw = Math.sin(t * 2 - i * 1.1) * 1.7;
      const x = 15 + i * 8;
      part(() => poly([[x, 33], [x + 7, 33], [x + 7 + sw, 45], [x + sw, 45]], GRN), "#06281c");
      if (i === 1) {
        const c = x + 3.5 + sw * 0.6;
        arc(c, 39, 2.6, 2.6, 0, 6.3, "#f4fcdc"); px(c, 39, "#f4fcdc"); px(c + 1, 38, "#f4fcdc");
      }
    }
    part(() => rect(14, 32, 26, 2, "#80442c"), "#24100c");
    // 看板と茶壺
    part(() => rect(43, 34, 10, 9, "#80442c"), "#24100c");
    ell(48, 38, 3, 2, "#54bc68", -0.6); seg(46, 40, 50, 36, "#0c4428");
    part(() => ell(19, 57, 3, 1, "#3c1c14"), K);
    // 焙煎台と丸い焙煎籠
    part(() => poly([[41, 51], [58, 51], [56, 61], [43, 61]], DARK));
    const gl = Math.floor(f / 3) % 2;
    rect(46, 55, 7, 4, "#24100c"); rect(47, 57, 5, 2, gl ? "#ff8420" : "#e8501c"); px(49, 56, "#ffd040"); px(48 + gl * 2, 56, "#ff8420");
    part(() => ell(49.5, 48, 10, 5, ["#8c5c20", "#bc8834", "#e4b858", "#fce08c"]), "#4c2c08");
    ell(49.5, 46.5, 7.6, 2.8, "#5c7c28");
    for (let i = 0; i < 12; i++) px(43 + (i * 5) % 14, 45 + (i * 3) % 4, i % 2 ? "#a8c048" : "#8c6020");
    for (let x = 42; x < 58; x += 3) seg(x, 50, x + 1, 52, "#8c5c20");
    // 立ちのぼる香ばしい煙
    for (let k = 0; k < 5; k++) {
      const u = (f + k * 48 / 5) % 48;
      const x = 50 + Math.sin(u / 6 + k) * 2.4 + u * 0.12, y = 43 - u * 0.75;
      const r = 1.2 + Math.sin(Math.min(1, u / 44) * Math.PI) * 2.2;
      if (y - r < 5) continue;
      puff(Math.min(x, 58), y, r, u < 24 ? "#ffffff" : "#eceaf6", "#9c96b8");
    }
    twinkle(f, 18, 12, 11);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bld_japanese_tea_roasting_shop_16bit;
},
function(){
const eq_brass_compass_greaves_16bit = (() => {
  // 膝に羅針盤が輝く冒険航海士の革すね当て　12fps・48コマ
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
    const LEA = ["#2c1408", "#4c240c", "#743c18", "#a05c28", "#c8843c"];
    const BR = ["#6c440c", "#a87418", "#dca830", "#ffd85c", "#fff6b8"];
    // 針は回ってから北を指して落ち着く
    const ang = f < 28 ? Math.pow(f / 28, 0.7) * Math.PI * 4
      : f < 40 ? Math.sin((f - 28) * 0.9) * 0.5 * (1 - (f - 28) / 12) : 0;
    const bob = Math.round(Math.sin(t));
    function greave(cx, y0, phase) {
      off(0, y0, () => {
        // すね本体
        part(() => poly([[cx - 12, 20], [cx - 6, 17], [cx + 6, 17], [cx + 12, 20], [cx + 11, 34], [cx + 8, 47], [cx + 8, 56], [cx - 8, 56], [cx - 8, 47], [cx - 11, 34]], LEA), "#1c0a04");
        // 革の縫い目
        for (let y = 27; y < 54; y += 3) {
          const w = y < 36 ? 9 : y < 48 ? 9 - (y - 36) * 0.25 : 6;
          px(cx - w, y, "#e8bc78"); px(cx + w, y, "#e8bc78");
        }
        // 中央の真鍮板
        part(() => poly([[cx - 4, 28], [cx + 4, 28], [cx + 3, 46], [cx, 52], [cx - 3, 46]], BR), "#3c2004");
        seg(cx, 31, cx, 48, "#fff6b8"); seg(cx + 1, 31, cx + 1, 46, "#a87418");
        // 締め帯と留め具
        for (const y of [36, 49]) {
          const w = y === 36 ? 11 : 9;
          part(() => rect(cx - w, y, w * 2 + 1, 4, "#4c240c"), "#1c0a04");
          seg(cx - w, y, cx + w, y, "#a05c28");
          part(() => rect(cx + 3, y - 1, 4, 5, "#dca830"), "#3c2004");
          rect(cx + 4, y + 1, 2, 1, "#3c2004"); px(cx + 3, y - 1, "#fff6b8");
          px(cx - w + 2, y + 2, "#ffd85c"); px(cx - 4, y + 2, "#ffd85c");
        }
        // 足首の真鍮縁
        part(() => cap(cx - 8, 57, cx + 8, 57, 2.4, 2.4, BR), "#3c2004");
        // 膝当てと羅針盤
        part(() => poly([[cx - 8, 7], [cx, 4], [cx + 8, 7], [cx + 13, 15], [cx + 10, 25], [cx, 30], [cx - 10, 25], [cx - 13, 15]], LEA), "#1c0a04");
        part(() => ell(cx, 16, 11, 11, BR), "#3c2004");
        part(() => ell(cx, 16, 8, 8, ["#c8b890", "#eee0bc", "#fff8e4"]), "#6c440c");
        for (const [a, b] of [[0, -7], [7, 0], [0, 7], [-7, 0]]) px(cx + a, 16 + b, "#4c2c14");
        for (const [a, b] of [[5, -5], [5, 5], [-5, 5], [-5, -5]]) px(cx + a, 16 + b, "#a88c60");
        rect(cx - 1, 9, 2, 1, "#24100c");
        const a = ang + phase * (f < 40 ? 1 - f / 40 : 0);
        const s = Math.sin(a), c = Math.cos(a);
        for (let r = 1; r <= 6; r++) {
          const x = cx + s * r, y = 16 - c * r;
          px(x, y, "#e81c24"); if (r < 4) px(x + c * 0.9, y + s * 0.9, "#9c0c1c");
          px(cx - s * r, 16 + c * r, "#3c5c9c");
        }
        part(() => ell(cx, 16, 1.4, 1.4, "#ffd85c"), "#3c2004");
        arc(cx, 16, 6.6, 6.6, 3.5, 4.4, W);
        for (const [a2, b] of [[-9, 16], [9, 16], [0, 25]]) { px(cx + a2, b, "#fff6b8"); px(cx + a2, b + 1, "#6c440c"); }
      });
    }
    greave(19, 2 + (bob > 0 ? 1 : 0), 0);
    greave(48, 2 + (bob < 0 ? 1 : 0), 1.6);
    twinkle(f, 40, 19, 9);
    twinkle(f, 14, 57, 12);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0; depth = 0;
    art(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return eq_brass_compass_greaves_16bit;
},
function(){
const nat_sea_palm_kelp_16bit = (() => {
  // 波しぶきに耐えて立つヤシ形の海藻ウミヤシ　12fps・48コマ
  const N = 74, OFF = 3, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const KELP = ["#3b3614", "#5a5119", "#7b7122", "#a29530", "#ccbc4e", "#eadd7c"];
  const DEEP = ["#2a2a12", "#423f16", "#5c561c", "#766e24", "#918630"];
  const ROCK = ["#1f2233", "#333a4f", "#4a546a", "#67748a", "#8d9cae"];

  function frond(cx, cy, dx, up, drop, lag, t, ramp) {
    const s = wave(t, 48, -lag) * 3.2;
    const mx = cx + dx * 0.55 + s * 0.4, my = cy - up;
    const ex = cx + dx + s, ey = cy + drop + wave(t, 24, dx * 0.1);
    part(() => {
      let qx = cx, qy = cy;
      for (let i = 1; i <= 10; i++) {
        const u = i / 10, v = 1 - u;
        const x = v * v * cx + 2 * v * u * mx + u * u * ex;
        const y = v * v * cy + 2 * v * u * my + u * u * ey;
        cap(qx, qy, x, y, 2.1 - u * 1.2, 2 - u * 1.2, ramp);
        qx = x; qy = y;
      }
    }, "#24200c");
  }
  function stipe(bx, by, tx, ty, r, t, big) {
    part(() => {
      let qx = bx, qy = by;
      for (let i = 1; i <= 8; i++) {
        const u = i / 8;
        const x = bx + (tx - bx) * u * u, y = by + (ty - by) * u;
        cap(qx, qy, x, y, r, r - 0.15, KELP);
        qx = x; qy = y;
      }
    }, "#24200c");
    if (big) for (let i = 2; i < 8; i += 2) px(bx + (tx - bx) * i * i / 64 - 2, by + (ty - by) * i / 8, "#eadd7c");
  }
  function crown(x, y, k, t) {
    frond(x, y, -13 * k, 9 * k, 6 * k, 1.4, t, DEEP);
    frond(x, y, 13 * k, 9 * k, 7 * k, 1.6, t, DEEP);
    frond(x, y, -5 * k, 15 * k, -4 * k, 1.0, t, DEEP);
    frond(x, y, -22 * k, 7 * k, 16 * k, 1.8, t, KELP);
    frond(x, y, 22 * k, 7 * k, 17 * k, 2.1, t, KELP);
    frond(x, y, 6 * k, 16 * k, -3 * k, 1.1, t, KELP);
    frond(x, y, -15 * k, 11 * k, 20 * k, 2.2, t, KELP);
    frond(x, y, 15 * k, 11 * k, 21 * k, 2.4, t, KELP);
    frond(x, y, -7 * k, 6 * k, 17 * k, 2.0, t, KELP);
    frond(x, y, 8 * k, 6 * k, 15 * k, 2.3, t, KELP);
    part(() => oval(x, y, 3.5 * k, 3 * k, ball(x, y, 4, 4, KELP)), "#24200c");
  }
  function art(t) {
    const sway = Math.round(wave(t, 48) * 3);
    stipe(22, 52, 17 + sway * 0.7, 36, 1.9, t, false);
    crown(17 + sway * 0.7, 36, 0.55, t + 8);
    stipe(36, 52, 36 + sway, 20, 3.1, t, true);
    crown(36 + sway, 20, 1, t);
    part(() => {
      poly([[6, 62], [9, 55], [16, 50], [24, 49], [30, 47], [42, 49], [49, 48], [57, 54], [61, 62]], vgrad(47, 62, [ROCK[3], ROCK[2], ROCK[1], ROCK[0]]));
      poly([[10, 55], [17, 51], [24, 51], [19, 56]], ROCK[3]);
      poly([[40, 50], [49, 49], [54, 53], [46, 54]], ROCK[3]);
      line(17, 51, 23, 50, ROCK[4]); line(43, 50, 49, 49, ROCK[4]);
      path([[30, 53], [28, 58], [32, 61]], ROCK[0]);
    });
    for (const [x, y] of [[36, 52], [23, 53]]) {
      part(() => { oval(x - 2, y + 1, 2, 1, "#8a6a1f"); oval(x + 2, y + 1, 2, 1, "#a29530"); }, "#24200c");
    }
    for (const [x, y] of [[13, 58], [50, 57], [53, 59], [44, 58]]) { px(x, y, "#e8ddc4"); px(x + 1, y, "#b5a78c"); px(x, y - 1, "#ffffff"); }
    part(() => {
      for (let x = 4; x <= 63; x++) {
        const y = Math.round(60 + Math.sin(x * 0.42 - t * Math.PI / 12) * 1.6);
        for (let j = y; j <= 63; j++) px(x, j, j === y ? "#e9fbff" : j === y + 1 ? "#7fd0e8" : "#3f8fc4");
      }
    }, "#1d4a78");
    const s = wave(t, 24);
    for (const [x, y, p] of [[7, 52, 0], [59, 50, 12], [55, 45, 30], [10, 46, 36]]) {
      const a = (t + p) % 24;
      if (a < 14) {
        const yy = y - Math.round(Math.sin(a / 14 * Math.PI) * 4) + Math.round(s);
        part(() => { px(x, yy, "#e9fbff"); if (a > 3 && a < 10) px(x, yy - 1, "#7fd0e8"); }, "#1d4a78");
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_sea_palm_kelp_16bit;
},
function(){
const mon_teru_teru_cloud_imp_16bit = (() => {
  // 雨粒の尾を引いて宙を泳ぐ白い照る照る精　12fps・48コマ
  const N = 72, OFF = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const CLOTH = ["#9b98c4", "#c4c4e4", "#e2e5f7", "#f7f8ff", "#ffffff"];
  const CLOUD = ["#2c4f93", "#3f70bd", "#5c99dc", "#87c1f2", "#c2e6ff"];

  function drop(x, y, big) {
    part(() => {
      px(x, y - 2, "#87c1f2");
      if (big) { rect(x - 1, y - 1, 3, 2, "#5c99dc"); px(x, y + 1, "#5c99dc"); px(x - 1, y - 1, "#e8f7ff"); }
      else { px(x, y - 1, "#5c99dc"); px(x, y, "#5c99dc"); }
    }, "#24386b");
  }
  function art(t) {
    const b = Math.round(wave(t, 48) * 2.4);
    const hem = t * Math.PI / 12;
    // 雨粒の尾
    for (let i = 0; i < 4; i++) {
      const a = (t + i * 6) % 24;
      drop(30 - Math.round(a * 0.55) - (i % 2) * 2, 51 + b + Math.round(a * 0.38) - (i % 2) * 2, a < 12);
    }
    // 頭の吊り紐
    part(() => { path([[30, 10 + b], [29, 6 + b], [32, 4 + b], [35, 6 + b], [33, 10 + b]], "#e85a6a"); }, "#6b1e38");
    // 布の胴
    part(() => {
      const p = [[27, 36 + b], [41, 36 + b]];
      for (let i = 0; i <= 8; i++) {
        const x = 52 - i * 4.6;
        p.push([x + Math.sin(hem + i) * 1.2, (i % 2 ? 51 : 56) + b + Math.sin(hem + i * 1.4) * 1.5 - Math.abs(i - 4) * 0.7]);
      }
      poly(p, tube(16, 52, CLOTH));
    });
    path([[28, 41 + b], [24, 47 + b], [23, 52 + b]], CLOTH[1]);
    path([[36, 43 + b], [37, 50 + b], [36, 54 + b]], CLOTH[1]);
    path([[42, 42 + b], [45, 48 + b], [47, 52 + b]], CLOTH[0]);
    // ちいさな手
    const arm = Math.round(wave(t, 24) * 2);
    part(() => cap(22, 42 + b, 16, 40 + b - arm, 3, 2.4, CLOTH));
    part(() => cap(46, 42 + b, 52, 40 + b - arm, 3, 2.4, CLOTH));
    // 頭
    part(() => oval(34, 23 + b, 15, 14, ball(34, 23 + b, 16, 15, CLOTH, 0.8)));
    // 雨雲の襟
    part(() => {
      const puffs = [[22, 38, 4], [46, 38, 4], [28, 39, 5], [40, 39, 5], [34, 40, 5]];
      for (const [x, y, r] of puffs) oval(x, y + b, r, r - 1, ball(x, y + b - 1, r + 1, r, CLOUD));
    }, "#1d2f63");
    for (const x of [26, 33, 40]) px(x, 36 + b, "#eaf8ff");
    // 顔
    const blink = t >= 33 && t <= 35;
    for (const x of [28, 39]) {
      if (blink) rect(x - 1, 23 + b, 4, 1, K);
      else { rect(x, 20 + b, 2, 5, K); rect(x - 1, 21 + b, 4, 3, K); rect(x, 21 + b, 1, 2, "#ffffff"); }
    }
    oval(24, 27 + b, 2, 1, "#ff9fb4"); oval(45, 27 + b, 2, 1, "#ff9fb4");
    poly([[31, 27 + b], [38, 27 + b], [36, 31 + b], [33, 31 + b]], "#8c2448");
    rect(33, 30 + b, 3, 1, "#ff7f93");
    path([[30, 26 + b], [31, 27 + b], [38, 27 + b], [39, 26 + b]], K);
    // 弾ける太陽星粒
    const a = (t + 12) % 48;
    if (a < 30) {
      const sx = 49 + Math.round(a * 0.22), sy = 24 - Math.round(a * 0.5);
      const r = a < 4 ? 2 : a < 22 ? 3 : 2;
      part(() => {
        oval(sx, sy, r, r, ball(sx, sy, r + 1, r + 1, ["#e9861c", "#ffb627", "#ffe04a", "#fff6a8"]));
        if (a % 8 < 4) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(sx + u * (r + 2), sy + v * (r + 2), "#ffd23a");
        else for (const [u, v] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) px(sx + u * (r + 1), sy + v * (r + 1), "#ffd23a");
      }, "#8a3d12");
    }
    star(12, 17 + b, 3 * pulse(t, 18, 24, 30, 38));
    star(55, 50, 2.6 * pulse(t, 0, 5, 9, 16), "#aee6ff");
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_teru_teru_cloud_imp_16bit;
},
function(){
const char_copper_kettle_smith_16bit = (() => {
  // 丸槌で赤銅の板を打ち出す鎚起銅器の職人　12fps・48コマ
  const N = 68, OFF = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const SKIN = ["#a5583c", "#cc7c54", "#eaa577", "#ffcb9c"];
  const NAVY = ["#151a3a", "#1f2a58", "#2e3f7c", "#465ea6"];
  const CU = ["#6a2416", "#9c3b1d", "#cf5f29", "#ee8b45", "#ffbd73", "#ffe4b4"];
  const IRON = ["#252833", "#414757", "#646d80", "#97a2b4"];
  const WOOD = ["#4d2a17", "#754222", "#9d6030", "#c58a4a"];
  const SHIRT = ["#8d8ca0", "#b9b8c8", "#dddce6", "#f6f5fa"];

  function art(t) {
    const k = t % 12;
    // 0 が打撃。振り上げて戻る
    const ang = [0.36, 0.1, -0.2, -0.5, -0.8, -1.05, -1.2, -1.28, -1.3, -1.2, -0.7, -0.1][k];
    const hit = k < 3;
    const nod = k < 2 ? 1 : 0;
    // あぐらの脚
    part(() => {
      cap(12, 53, 34, 57, 5.5, 4.5, NAVY);
      cap(30, 52, 14, 58, 4.5, 4, NAVY);
    });
    part(() => oval(34, 58, 4, 2, ball(34, 57, 5, 3, SKIN)));
    // 胴と半纏
    part(() => {
      poly([[13, 32], [18, 28], [27, 28], [32, 34], [32, 52], [10, 52]], tube(8, 34, SHIRT));
    });
    part(() => {
      poly([[17, 35], [29, 35], [33, 55], [13, 55]], tube(12, 34, NAVY));
      line(18, 36, 15, 30, NAVY[2]); line(28, 36, 30, 31, NAVY[2]);
    });
    line(17, 40, 29, 40, "#c9b16a");
    rect(20, 43, 7, 5, NAVY[1]); line(20, 43, 26, 43, NAVY[3]);
    for (const [x, y] of [[18, 51], [23, 52], [28, 51]]) { px(x, y, NAVY[3]); px(x - 1, y + 1, NAVY[3]); px(x + 1, y + 1, NAVY[3]); }
    // 頭
    part(() => oval(22, 19 + nod, 9, 9.5, ball(22, 19 + nod, 10, 11, SKIN)));
    part(() => oval(13, 21 + nod, 2, 2.5, SKIN[2]));
    px(13, 21 + nod, SKIN[0]);
    part(() => {
      poly([[14, 24 + nod], [17, 25 + nod], [22, 24 + nod], [30, 24 + nod], [29, 28 + nod], [25, 31 + nod], [19, 30 + nod]], vgrad(24 + nod, 31 + nod, ["#f4f1ea", "#d8d4cc", "#aaa6a6"]));
    });
    line(22, 25 + nod, 28, 25 + nod, "#7a3b2c");
    part(() => {
      poly([[12, 17 + nod], [13, 11 + nod], [18, 8 + nod], [26, 8 + nod], [31, 12 + nod], [32, 16 + nod], [22, 15 + nod]], vgrad(8, 17, ["#ffffff", "#e6e6f0", "#c6c6da"]));
      cap(12, 15 + nod, 7, 18 + nod, 1.6, 1, SHIRT);
      cap(12, 15 + nod, 8, 12 + nod, 1.4, 1, SHIRT);
    });
    line(13, 15 + nod, 31, 14 + nod, "#d8404a"); line(14, 13 + nod, 30, 12 + nod, NAVY[2]);
    line(24, 18 + nod, 27, 17 + nod, "#5b4a52"); rect(25, 20 + nod, 2, 2, K); px(30, 20 + nod, K);
    px(30, 22 + nod, SKIN[0]); px(31, 22 + nod, SKIN[1]);
    rect(21, 23 + nod, 3, 1, "#e57d68");
    // 台木と当て金
    part(() => { cap(48, 45, 48, 57, 2.5, 3, IRON); oval(48, 45, 6, 2, IRON[2]); });
    part(() => {
      poly([[39, 54], [58, 54], [57, 62], [40, 62]], tube(38, 60, WOOD));
      oval(48.5, 54, 9, 2, WOOD[3]);
    });
    oval(48.5, 54, 4, 0.6, WOOD[2]); line(44, 57, 43, 61, WOOD[0]); line(53, 56, 54, 60, WOOD[0]);
    part(() => { cap(48, 52, 48, 56, 2.6, 2.6, IRON); });
    // 銅の器（伏せた丸鍋）
    part(() => {
      const dome = ball(49, 40, 13, 12, CU, 0.8);
      for (let y = 31; y <= 45; y++) {
        const w = y < 41 ? Math.sqrt(Math.max(0, 1 - ((41 - y) / 10.5) ** 2)) * 11 : 11;
        for (let x = Math.round(49 - w); x <= Math.round(49 + w); x++) px(x, y, dome);
      }
      cap(38, 45, 60, 45, 1.4, 1.4, CU);
    }, "#3d130e");
    // 鎚目
    for (const [x, y] of [[44, 36], [48, 35], [52, 37], [42, 40], [46, 39], [50, 41], [55, 40], [53, 43], [45, 43]]) {
      px(x, y, CU[4]); px(x + 1, y + 1, CU[1]);
    }
    const gl = (t * 2) % 48;
    if (gl < 20) line(40 + gl, 34, 37 + gl, 42, (x, y) => ((x - 49) ** 2 + (y - 42) ** 2 < 100 && y > 32 ? "#fff3da" : null));
    // 支える手
    part(() => { cap(19, 34, 27, 43, 3.4, 3, SHIRT); cap(28, 43, 36, 42, 2.4, 2.2, SKIN); });
    part(() => oval(38, 42, 2.6, 2.6, ball(38, 42, 3, 3, SKIN)));
    // 槌を持つ腕
    const hx = 36 + Math.round(ang * 0.6), hy = 27 + Math.round(ang * 2);
    part(() => cap(26, 32, 29, 37, 4, 3.4, SHIRT));
    part(() => cap(29, 37, hx, hy, 2.8, 2.2, SKIN));
    const tx = hx + Math.cos(ang) * 11, ty = hy + Math.sin(ang) * 11;
    part(() => cap(hx - Math.cos(ang) * 2, hy - Math.sin(ang) * 2, tx, ty, 1.2, 1.2, WOOD));
    part(() => {
      const ux = -Math.sin(ang), uy = Math.cos(ang);
      cap(tx - ux * 3.5, ty - uy * 3.5, tx + ux * 3, ty + uy * 3, 2.6, 2.6, IRON);
    });
    part(() => oval(hx, hy, 2.8, 2.8, ball(hx, hy, 3.5, 3.5, SKIN)));
    if (hit) {
      const r = k + 1;
      star(50, 29, 4 - k);
      for (const [u, v] of [[-1, -1], [1.6, -0.6], [2, 0.4], [0.4, -1.8]]) {
        const x = 50 + u * (3 + r * 2), y = 29 + v * (2 + r * 1.6);
        part(() => { px(x, y, "#fff2a0"); px(x - u, y - v, "#ffb03a"); }, "#8a3d12");
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_copper_kettle_smith_16bit;
},
function(){
const daily_metal_egg_topper_16bit = (() => {
  // ゆで卵の殻を丸く切り抜く銀の卵カッター　12fps・48コマ
  const N = 68, OFF = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const SILVER = ["#454a63", "#6d7591", "#9aa4bd", "#c8d1e2", "#eef3fb", "#ffffff"];
  const EGG = ["#b07a52", "#d29e70", "#ecc294", "#fadfb8", "#fff3da"];
  const CUP = ["#27477c", "#3766a8", "#4f8cd0", "#7fb8ea", "#c4e6ff"];

  function art(t) {
    // 玉の高さ: 静止 → 持ち上げ → 落下 → 衝撃
    let y = 21;
    if (t >= 8 && t < 26) y = 21 - 10 * (1 - Math.pow(1 - (t - 8) / 18, 2));
    else if (t >= 26 && t < 34) y = 11;
    else if (t >= 34 && t < 38) y = 11 + 10 * Math.pow((t - 34) / 4, 2);
    y = Math.round(y);
    const jolt = t >= 38 && t < 41 ? 1 : 0;
    // 卵立て
    part(() => {
      oval(34, 61, 11, 1.5, tube(22, 47, CUP));
      poly([[31, 56], [37, 56], [39, 61], [29, 61]], tube(27, 41, CUP));
    });
    part(() => oval(34, 46, 12, 12.5, ball(33, 44, 14, 14, EGG, 0.9)), "#5a3220");
    for (const [x, yy] of [[28, 46], [40, 44], [36, 49], [31, 50], [42, 48]]) px(x, yy, EGG[1]);
    part(() => {
      poly([[22, 52], [46, 52], [43, 56], [38, 58], [30, 58], [25, 56]], tube(21, 47, CUP));
      line(23, 52, 45, 52, CUP[4]);
    });
    line(26, 55, 42, 55, "#f6f8ff");
    // 棒と上の止め
    part(() => cap(34, 6, 34, 28, 1.3, 1.3, SILVER), "#20233a");
    part(() => oval(34, 6, 2.8, 2.2, ball(34, 6, 3.5, 3, SILVER)), "#20233a");
    // 鐘型カップ
    part(() => {
      poly([[31, 27 + jolt], [37, 27 + jolt], [42, 30 + jolt], [44, 35 + jolt], [46, 39 + jolt], [22, 39 + jolt], [24, 35 + jolt], [26, 30 + jolt]], tube(21, 47, SILVER, 0.5));
      cap(23, 39 + jolt, 45, 39 + jolt, 1.2, 1.2, tube(21, 47, SILVER));
    }, "#20233a");
    line(28, 31 + jolt, 26, 36 + jolt, "#ffffff");
    line(24, 37 + jolt, 44, 37 + jolt, SILVER[1]);
    part(() => oval(34, 28 + jolt, 4, 1.4, SILVER[3]), "#20233a");
    // ひび
    if (t >= 38 || t < 6) {
      path([[23, 42], [26, 41], [28, 44], [31, 41], [34, 43], [37, 41], [40, 43], [43, 41], [45, 42]], "#5a3220");
      path([[31, 43], [30, 46], [32, 48]], "#8a5a38");
    }
    // 重り玉
    part(() => oval(34, y, 6.5, 6, ball(34, y, 7.5, 7, SILVER, 0.5)), "#20233a");
    rect(30, y - 3, 2, 2, "#ffffff"); px(32, y - 3, SILVER[4]);
    line(30, y + 3, 38, y + 3, SILVER[4]);
    line(29, y + 1, 39, y + 1, SILVER[1]);
    if (t >= 37 && t < 45) {
      const d = t - 37;
      for (const s of [-1, 1]) {
        part(() => {
          line(34 + s * (13 + d), 31 - d, 34 + s * (16 + d), 28 - d, "#fff2a0");
          line(34 + s * (14 + d), 37, 34 + s * (17 + d), 37, "#fff2a0");
        }, "#8a5a12");
      }
    }
    star(17, 16, 4 * pulse(t, 22, 27, 30, 37), "#bfe8ff");
    star(50, 14, 3 * pulse(t, 28, 32, 34, 40));
    star(49, 24, 3 * pulse(t, 0, 4, 6, 12), "#bfe8ff");
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_metal_egg_topper_16bit;
},
function(){
const fx_retro_pixel_explosion_16bit = (() => {
  // 橙と黄の四角粒が弾け飛ぶ古典ドット爆風　12fps・48コマ
  const N = 72, OFF = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  const FIRE = ["#8f1724", "#d0302a", "#f4641f", "#ff9d1f", "#ffd735", "#fff4a0", "#ffffff"];
  const SMOKE = ["#4a4358", "#6e677e", "#9a93a8", "#c6c1d2"];

  function hash(a, b) { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  // 3ドット四角の集合で火球を組む
  function blocks(R, hole, heat, t) {
    part(() => {
      for (let j = -9; j <= 9; j++) {
        for (let i = -9; i <= 9; i++) {
          const x = 34 + i * 3, y = 34 + j * 3;
          const d = Math.hypot(i * 3, j * 3);
          const n = hash(i, j + Math.floor(t / 3) * 7);
          const rim = R * (0.82 + n * 0.3);
          if (d > rim || d < hole * (0.7 + n * 0.6)) continue;
          const q = d / (rim + 0.01);
          let c = Math.floor(heat - q * 4.2 + (n - 0.5) * 1.6);
          c = Math.max(0, Math.min(6, c));
          rect(x - 1, y - 1, 3, 3, FIRE[c]);
          if (n > 0.62 && c < 6) px(x - 1, y - 1, FIRE[c + 1]);
          if (n < 0.3 && c > 0) rect(x, y + 1, 2, 1, FIRE[c - 1]);
        }
      }
    }, "#3d0e1c");
  }
  function smoke(x, y, s) {
    part(() => {
      rect(x - s, y - s + 1, s * 2 + 1, s * 2 - 1, SMOKE[1]);
      rect(x - s + 1, y - s, s * 2 - 1, s * 2 + 1, SMOKE[1]);
      rect(x - s + 1, y - s, s + 1, s, SMOKE[2]);
      rect(x - s + 1, y - s + 1, 2, 2, SMOKE[3]);
      rect(x, y + 1, s, s - 1, SMOKE[0]);
    }, "#2a2436");
  }
  function art(tick) {
    const t = (tick + 12) % 48;
    // 煙
    if (t >= 12) {
      const a = t - 12;
      for (let i = 0; i < 7; i++) {
        const ang = i * 0.9 + 0.35, d = 9 + a * 0.45 + (i % 3) * 2;
        const s = a < 22 ? 2 + (a > 5 ? 1 : 0) + (i % 2) : Math.max(1, 3 - Math.floor((a - 22) / 5));
        smoke(Math.round(34 + Math.cos(ang) * d), Math.round(34 + Math.sin(ang) * d - a * 0.2), s);
      }
    }
    // 火球
    if (t >= 3 && t < 34) {
      const R = t < 14 ? 9 + (t - 3) * 1.55 : 26 - (t - 14) * 0.25;
      const hole = t < 18 ? 0 : (t - 18) * 1.6;
      const heat = t < 9 ? 7.5 : 7.5 - (t - 9) * 0.22;
      blocks(Math.min(24, R), hole, heat, t);
    }
    // 飛び散る四角粒
    if (t >= 6) {
      const a = t - 6;
      for (let i = 0; i < 18; i++) {
        const ang = i * Math.PI / 9 + hash(i, 3) * 0.25;
        const sp = 27 * (1 - Math.exp(-a / (9 + hash(i, 1) * 8)));
        const x = Math.round(34 + Math.cos(ang) * sp);
        const y = Math.round(34 + Math.sin(ang) * sp + a * a * 0.0022);
        const s = a < 20 ? 3 + (i % 3 === 0 ? 1 : 0) : a < 32 ? 2 : 1 + (i % 2);
        if (a > 36 && i % 3) continue;
        const c = a < 12 ? 5 - (i % 2) : a < 26 ? 4 - (i % 3) : 2 - (i % 2);
        part(() => {
          rect(x - 1, y - 1, s, s, FIRE[c]);
          px(x - 1, y - 1, FIRE[Math.min(6, c + 2)]);
        }, "#3d0e1c");
      }
    }
    // 閃光
    if (t < 7 || t >= 44) {
      const r = t >= 44 ? (t - 43) * 3 : t < 4 ? 15 + t * 2 : (7 - t) * 5;
      part(() => {
        for (let j = -r; j <= r; j++) {
          for (let i = -r; i <= r; i++) {
            const bi = Math.floor((i + 1) / 3) * 3, bj = Math.floor((j + 1) / 3) * 3;
            const d = Math.abs(bi) + Math.abs(bj);
            if (d > r && !(Math.abs(bi) < 2 && Math.abs(bj) < r * 1.3) && !(Math.abs(bj) < 2 && Math.abs(bi) < r * 1.3)) continue;
            px(34 + i, 34 + j, d < r * 0.6 ? "#ffffff" : d < r * 0.9 ? "#fff4a0" : "#ffd735");
          }
        }
      }, "#d0302a");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_retro_pixel_explosion_16bit;
}
]);
