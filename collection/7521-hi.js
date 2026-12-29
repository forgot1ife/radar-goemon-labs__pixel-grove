window.pixelBatch("7521-hi",[
function(){
const sailor_souwester_hat_hi = (() => {
  // 後つばが長い漁師の黄色い防水雨帽子　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const hexes = new Map(), ramps = new Map(), stills = new Map(), pool = [];
  let g = screen, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      hexes.set(h, c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
    }
    return c;
  }
  // 暗い順の基準色から中間階調を補う
  function R(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(C);
    out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const a = src[i], b = src[i + 1], t = k / 3;
        const m = s => Math.round((a >>> s & 255) * (1 - t) + (b >>> s & 255) * t) << s;
        out.push((0xff000000 | m(16) | m(8) | m(0)) >>> 0);
      }
    }
    out.push(src[src.length - 1]);
    ramps.set(list, out);
    return out;
  }
  function H(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function NZ(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const a = H(i, j), b = H(i + 1, j), c = H(i, j + 1), d = H(i + 1, j + 1);
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function T(r, l, x, y) {
    const i = Math.floor(l * (r.length - 1) + BAYER[(y & 3) << 2 | (x & 3)] / 16);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    g[y * S + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, s) {
    const f = typeof s === "function" ? s : null, flat = f ? 0 : typeof s === "string" ? C(s) : s;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = f ? f(x, y) : flat;
        if (c) px(x, y, c);
      }
  }
  function rect(x, y, w, h, s) { fill(x, y, x + w - 1, y + h - 1, s); }
  function ell(cx, cy, rx, ry, s, ang = 0) {
    const co = Math.cos(ang), si = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const f = typeof s === "function" ? s : null;
    fill(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * co + (y - cy) * si) / (rx + 0.3), v = ((y - cy) * co - (x - cx) * si) / (ry + 0.3);
      return u * u + v * v > 1 ? 0 : f ? f(x, y) : s;
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    return c;
  }
  function poly(p, s) {
    const ys = p.map(q => q[1]), f = typeof s === "function" ? s : null;
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const at = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++)
        if ((p[i][1] > at) !== (p[j][1] > at)) xs.push((p[j][0] - p[i][0]) * (at - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]);
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.01); x + 0.01 < xs[i + 1]; x++) px(x, y, f ? f(x, y) : s);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 左上光源の球面陰影
  function ball(r, cx, cy, rx, ry, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return T(r, 0.14 + 0.86 * (-0.48 * u - 0.56 * v + 0.66 * z) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function bead(cx, cy, rx, ry, r, tex) { ell(cx, cy, rx, ry, ball(r, cx, cy, rx + 0.5, ry + 0.5, tex)); }
  // (x0,y0)側が明るい直線グラデーション
  function lin(r, x0, y0, x1, y1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => T(r, 1 - clamp(((x - x0) * dx + (y - y0) * dy) / L) + (tex ? tex(x, y) : 0), x, y);
  }
  // 太さが変化する丸棒。円柱状の陰影を自動で付ける
  function rod(x0, y0, x1, y1, r0, r1, r, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L), w = r0 + (r1 - r0) * s + 0.3;
      const u = (x - x0 - dx * s) / w, v = (y - y0 - dy * s) / w, d = u * u + v * v;
      if (d > 1) return 0;
      return T(r, 0.14 + 0.86 * (-0.5 * u - 0.55 * v + 0.64 * Math.sqrt(1 - d)) + (tex ? tex(x, y, s) : 0), x, y);
    });
  }
  // 面取り付きの多角形
  function slab(p, r, tex, base = 0.55, tilt = 0.3) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), w = Math.max(...xs) - a || 1, h = Math.max(...ys) - b || 1;
    poly(p, (x, y) => {
      let l = base + tilt * (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55);
      if (!inside(p, x - 1.4, y - 1.8)) l += 0.24;
      else if (!inside(p, x + 1.8, y + 2.2)) l -= 0.24;
      return T(r, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, base, tilt) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, base, tilt); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる
  function part(draw, edge = "#251728", shadow = 0) {
    const under = g, t = pool.pop() || new Uint32Array(N), keep = [bx0, by0, bx1, by1];
    g = t; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = under;
    if (bx1 >= bx0) {
      const e = edge ? C(edge) : 0, d = shadow * S + (shadow >> 1);
      for (let y = by0 - 1; y <= Math.min(S - 2, by1 + 1 + shadow); y++)
        for (let x = bx0 - 1; x <= Math.min(S - 2, bx1 + 1 + shadow); x++) {
          const i = y * S + x;
          if (t[i]) g[i] = t[i];
          else if (e && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) g[i] = e;
          else if (shadow && g[i] && t[i - d]) g[i] = (0xff000000 | ((g[i] >>> 1) & 0x7f7f7f) + ((g[i] >>> 3) & 0x1f1f1f)) >>> 0;
        }
      for (let y = by0; y <= by1; y++) t.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    pool.push(t);
    bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, draw, dx = 0, dy = 0) {
    let s = stills.get(key);
    if (!s) {
      const under = g, t = pool.pop() || new Uint32Array(N), keep = [bx0, by0, bx1, by1];
      g = t; bx0 = by0 = S; bx1 = by1 = 0; draw(); g = under;
      const at = [], col = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 5); y++)
        for (let i = y * S + Math.max(0, bx0 - 1), end = y * S + Math.min(S - 1, bx1 + 5); i <= end; i++)
          if (t[i]) { at.push(i); col.push(t[i]); t[i] = 0; }
      pool.push(t);
      [bx0, by0, bx1, by1] = keep;
      stills.set(key, s = { at: Int32Array.from(at), col: Uint32Array.from(col) });
    }
    const d = dy * S + dx, at = s.at, col = s.col;
    for (let i = 0; i < at.length; i++) g[at[i] + d] = col[i];
    if (at.length) {
      bx0 = Math.min(bx0, 2); by0 = Math.min(by0, 2); bx1 = Math.max(bx1, S - 3); by1 = Math.max(by1, S - 3);
    }
  }
  // 十字のきらめき
  function spark(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k > r * 0.55 ? c : "#ffffff";
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      const k = r >> 2;
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, "#ffffff");
      if (r > 4) { px(x - k - 1, y - k - 1, c); px(x + k + 1, y - k - 1, c); px(x - k - 1, y + k + 1, c); px(x + k + 1, y + k + 1, c); }
    }, edge);
  }
  // at コマ目から10コマだけ光る
  function twinkle(t, at, x, y, r, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }

  const YEL = R("#5c2c04 #8c4c04 #c07804 #eca80c #ffd01c #ffe854 #fff8a8 #fffff0");
  const LEATHER = R("#2c1004 #542408 #84400c #b46418 #dc9030 #fcc464");
  const METAL = R("#3c4460 #6c7894 #a0aac4 #d4dcee #ffffff");
  const DROP = R("#1c4c9c #3c8cd8 #74c4f4 #c0ecff #ffffff");
  const oil = (x, y) => (NZ(x * 0.05 + y * 0.03, y * 0.09) - 0.5) * 0.2;
  const shape = (p, s, edge = "#3c1800", sh = 5) => part(() => poly(spline(p, 12), s), edge, sh);
  function seam(p) {
    curve(p, "#8c4c04", 2);
    const q = spline(p, 14);
    for (let i = 2; i < q.length - 2; i += 4) line(q[i][0], q[i][1] - 3, q[i + 1][0], q[i + 1][1] - 3, "#fff8a8");
  }
  function hat() {
    // 後ろの長いつば
    shape([[82, 82], [112, 76], [130, 84], [142, 102], [154, 124], [150, 134], [134, 136], [112, 128], [94, 116], [78, 102], [82, 82]], (x, y) => {
      const fold = Math.sin((x - y * 0.75) * 0.16) * 0.1;
      return T(YEL, 0.56 - (y - 100) / 130 + fold + oil(x, y), x, y);
    });
    seam([[96, 90], [118, 92], [132, 106], [144, 126]]);
    seam([[90, 102], [108, 112], [124, 124], [140, 129]]);
    // 前のつば
    shape([[18, 92], [28, 84], [54, 80], [92, 84], [108, 98], [96, 106], [66, 105], [36, 108], [18, 104], [12, 98], [18, 92]],
      (x, y) => T(YEL, 0.68 - (y - 92) / 44 - (x - 60) / 420 + oil(x, y), x, y));
    // 山
    shape([[28, 90], [29, 66], [39, 43], [58, 29], [78, 25], [100, 31], [116, 46], [124, 68], [126, 86], [104, 92], [70, 90], [42, 93], [28, 90]], (x, y) => {
      const u = (x - 75) / 52, v = (y - 68) / 46;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const gloss = Math.hypot((x - 52) * 1.5 + (y - 50) * 0.7, (y - 50) * 0.8 - (x - 52) * 0.3);
      return T(YEL, 0.18 + 0.62 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z) + (gloss < 11 ? 0.3 : gloss < 15 ? 0.14 : 0) + oil(x, y), x, y);
    });
    seam([[77, 28], [56, 46], [48, 68], [46, 88]]);
    seam([[81, 28], [96, 46], [103, 66], [104, 88]]);
    // 帯
    part(() => poly(spline([[28, 77], [52, 82], [78, 80], [104, 81], [126, 73], [126, 86], [104, 92], [70, 91], [42, 94], [28, 90], [28, 77]], 10),
      (x, y) => T(YEL, 0.44 - (x - 40) / 260 + ((y % 6) < 1 ? 0.16 : 0), x, y)), "#5c2c04", 3);
    for (let x = 34; x < 122; x += 8) line(x, x < 80 ? 85 + (x % 3) : 86 - (x - 80) / 12, x + 4, x < 80 ? 85 + ((x + 1) % 3) : 85.6 - (x - 80) / 12, "#fff8a8");
    // てっぺんの飾りボタン
    part(() => bead(78, 24, 9, 6, YEL), "#3c1800", 3);
    // あご紐の金具
    for (const [x, y] of [[50, 94], [101, 92]]) { part(() => bead(x, y, 5, 5, METAL), "#14182c", 3); ell(x, y, 1.6, 1.6, "#3c4460"); }
  }
  function strap(sway) {
    part(() => {
      for (const p of [[[50, 96], [46 + sway, 116], [50 + sway, 134], [64 + sway, 143]], [[101, 94], [96 + sway, 116], [82 + sway, 134], [66 + sway, 143]]]) {
        const q = spline(p, 14);
        for (let i = 1; i < q.length; i++) rod(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], 2.8, 2.8, LEATHER);
      }
    }, "#1c0800", 3);
    // 長さを調える留め具と紐の端
    part(() => {
      rod(65 + sway, 144, 56 + sway, 153, 2.6, 2, LEATHER);
      rod(66 + sway, 144, 74 + sway, 154, 2.6, 2, LEATHER);
      bead(65 + sway, 143, 7, 6, LEATHER);
    }, "#1c0800", 3);
    bead(65 + sway, 142, 3, 2.4, METAL);
  }
  function drop(x, y, r) {
    part(() => {
      bead(x, y, r, r, DROP);
      poly([[x - r * 0.85, y - r * 0.4], [x, y - r * 2.1], [x + r * 0.85, y - r * 0.4]], DROP[7]);
    }, "#14408c");
    px(x - r * 0.4, y - r * 0.3, "#ffffff"); px(x - r * 0.4, y - r * 0.3 + 1, "#ffffff");
  }
  function paint(t) {
    const ph = t / 48 * TAU;
    const sway = Math.round(Math.sin(ph) * 2);
    still("strap" + sway, () => strap(sway));
    still("hat", hat);
    // つばの端にたまってこぼれる雨粒
    if (t < 16) drop(16 + t * 0.14, 107 + t * 0.2, 1.5 + t * 0.22);
    else if (t < 34) {
      const k = t - 16;
      drop(18.5 - k * 0.04, 110 + k * k * 0.1 + k * 0.4, 5);
    } else if (t < 42) {
      const k = t - 34;
      part(() => {
        for (const d of [-1, 1]) { rect(18 + d * (3 + k * 0.7), 149 - Math.sin(k / 8 * Math.PI) * 8, 2, 2, "#c0ecff"); rect(18 + d * (2 + k * 0.4), 148 - Math.sin(k / 8 * Math.PI) * 13, 2, 2, "#74c4f4"); }
      }, "#14408c");
    }
    // 降る雨
    for (let i = 0; i < 9; i++) {
      const k = (t + i * 11) % 24, x = [22, 38, 128, 142, 112, 148, 30, 135, 53][i] - k * 0.35, y = 14 + (i * 29) % 40 + k * 1.6;
      if (k < 18 && (x < 30 || x > 118 || y < 26)) part(() => { line(x + 2, y - 4, x, y + 3, "#74c4f4", 2); px(x, y + 3, "#c0ecff"); }, "#1c4c9c");
    }
    // 表面を流れる水滴
    for (const [x0, y0, dx, dy, o] of [[60, 34, -18, 40, 0], [103, 45, 12, 32, 20], [124, 96, 18, 30, 33]]) {
      const k = (t + o) % 48 / 48, x = x0 + dx * k * k, y = y0 + dy * k * k;
      for (let i = 1; i < 9 * k; i++) px(x - dx * i * 0.012, y - i * 1.4, "#fff8a8");
      part(() => bead(x, y, 2.6, 3, R("#c07804 #ffd01c #fff8a8 #ffffff")), "#8c4c04");
      px(x - 1, y - 1, "#ffffff");
    }
    twinkle(t, 4, 52, 49, 11, "#fff8a8", "#c07804");
    twinkle(t, 22, 139, 108, 9, "#fff8a8", "#c07804");
    twinkle(t, 37, 101, 92, 7, "#d4dcee", "#3c4460");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sailor_souwester_hat_hi;
},
function(){
const kelp_kombu_tea_cup_hi = (() => {
  // 角切りの昆布が浮かぶ香り豊かな昆布茶　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const hexes = new Map(), ramps = new Map(), stills = new Map(), pool = [];
  let g = screen, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      hexes.set(h, c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
    }
    return c;
  }
  // 暗い順の基準色から中間階調を補う
  function R(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(C);
    out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const a = src[i], b = src[i + 1], t = k / 3;
        const m = s => Math.round((a >>> s & 255) * (1 - t) + (b >>> s & 255) * t) << s;
        out.push((0xff000000 | m(16) | m(8) | m(0)) >>> 0);
      }
    }
    out.push(src[src.length - 1]);
    ramps.set(list, out);
    return out;
  }
  function H(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function NZ(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const a = H(i, j), b = H(i + 1, j), c = H(i, j + 1), d = H(i + 1, j + 1);
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function T(r, l, x, y) {
    const i = Math.floor(l * (r.length - 1) + BAYER[(y & 3) << 2 | (x & 3)] / 16);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    g[y * S + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, s) {
    const f = typeof s === "function" ? s : null, flat = f ? 0 : typeof s === "string" ? C(s) : s;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = f ? f(x, y) : flat;
        if (c) px(x, y, c);
      }
  }
  function rect(x, y, w, h, s) { fill(x, y, x + w - 1, y + h - 1, s); }
  function ell(cx, cy, rx, ry, s, ang = 0) {
    const co = Math.cos(ang), si = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const f = typeof s === "function" ? s : null;
    fill(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * co + (y - cy) * si) / (rx + 0.3), v = ((y - cy) * co - (x - cx) * si) / (ry + 0.3);
      return u * u + v * v > 1 ? 0 : f ? f(x, y) : s;
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    return c;
  }
  function poly(p, s) {
    const ys = p.map(q => q[1]), f = typeof s === "function" ? s : null;
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const at = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++)
        if ((p[i][1] > at) !== (p[j][1] > at)) xs.push((p[j][0] - p[i][0]) * (at - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]);
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.01); x + 0.01 < xs[i + 1]; x++) px(x, y, f ? f(x, y) : s);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 左上光源の球面陰影
  function ball(r, cx, cy, rx, ry, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return T(r, 0.14 + 0.86 * (-0.48 * u - 0.56 * v + 0.66 * z) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function bead(cx, cy, rx, ry, r, tex) { ell(cx, cy, rx, ry, ball(r, cx, cy, rx + 0.5, ry + 0.5, tex)); }
  // (x0,y0)側が明るい直線グラデーション
  function lin(r, x0, y0, x1, y1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => T(r, 1 - clamp(((x - x0) * dx + (y - y0) * dy) / L) + (tex ? tex(x, y) : 0), x, y);
  }
  // 太さが変化する丸棒。円柱状の陰影を自動で付ける
  function rod(x0, y0, x1, y1, r0, r1, r, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L), w = r0 + (r1 - r0) * s + 0.3;
      const u = (x - x0 - dx * s) / w, v = (y - y0 - dy * s) / w, d = u * u + v * v;
      if (d > 1) return 0;
      return T(r, 0.14 + 0.86 * (-0.5 * u - 0.55 * v + 0.64 * Math.sqrt(1 - d)) + (tex ? tex(x, y, s) : 0), x, y);
    });
  }
  // 面取り付きの多角形
  function slab(p, r, tex, base = 0.55, tilt = 0.3) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), w = Math.max(...xs) - a || 1, h = Math.max(...ys) - b || 1;
    poly(p, (x, y) => {
      let l = base + tilt * (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55);
      if (!inside(p, x - 1.4, y - 1.8)) l += 0.24;
      else if (!inside(p, x + 1.8, y + 2.2)) l -= 0.24;
      return T(r, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, base, tilt) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, base, tilt); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる
  function part(draw, edge = "#251728", shadow = 0) {
    const under = g, t = pool.pop() || new Uint32Array(N), keep = [bx0, by0, bx1, by1];
    g = t; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = under;
    if (bx1 >= bx0) {
      const e = edge ? C(edge) : 0, d = shadow * S + (shadow >> 1);
      for (let y = by0 - 1; y <= Math.min(S - 2, by1 + 1 + shadow); y++)
        for (let x = bx0 - 1; x <= Math.min(S - 2, bx1 + 1 + shadow); x++) {
          const i = y * S + x;
          if (t[i]) g[i] = t[i];
          else if (e && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) g[i] = e;
          else if (shadow && g[i] && t[i - d]) g[i] = (0xff000000 | ((g[i] >>> 1) & 0x7f7f7f) + ((g[i] >>> 3) & 0x1f1f1f)) >>> 0;
        }
      for (let y = by0; y <= by1; y++) t.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    pool.push(t);
    bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, draw, dx = 0, dy = 0) {
    let s = stills.get(key);
    if (!s) {
      const under = g, t = pool.pop() || new Uint32Array(N), keep = [bx0, by0, bx1, by1];
      g = t; bx0 = by0 = S; bx1 = by1 = 0; draw(); g = under;
      const at = [], col = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 5); y++)
        for (let i = y * S + Math.max(0, bx0 - 1), end = y * S + Math.min(S - 1, bx1 + 5); i <= end; i++)
          if (t[i]) { at.push(i); col.push(t[i]); t[i] = 0; }
      pool.push(t);
      [bx0, by0, bx1, by1] = keep;
      stills.set(key, s = { at: Int32Array.from(at), col: Uint32Array.from(col) });
    }
    const d = dy * S + dx, at = s.at, col = s.col;
    for (let i = 0; i < at.length; i++) g[at[i] + d] = col[i];
    if (at.length) {
      bx0 = Math.min(bx0, 2); by0 = Math.min(by0, 2); bx1 = Math.max(bx1, S - 3); by1 = Math.max(by1, S - 3);
    }
  }
  // 十字のきらめき
  function spark(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k > r * 0.55 ? c : "#ffffff";
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      const k = r >> 2;
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, "#ffffff");
      if (r > 4) { px(x - k - 1, y - k - 1, c); px(x + k + 1, y - k - 1, c); px(x - k - 1, y + k + 1, c); px(x + k + 1, y + k + 1, c); }
    }, edge);
  }
  // at コマ目から10コマだけ光る
  function twinkle(t, at, x, y, r, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }

  const CLAY = R("#565072 #8884a4 #b4b4cc #d8dae8 #eef0f8 #ffffff");
  const INDIGO = R("#0c1850 #1c2c7c #2c48a8 #4c74d0 #84a8ec");
  const TEA = R("#4c4804 #746c08 #9c9414 #c4bc28 #e4dc54 #f8f49c");
  const KELP = R("#04140c #0c2c18 #184824 #286830 #44883c #7cb454");
  const WOOD = R("#1c0804 #38140a #5c2812 #7c3c1a #a45c28 #cc8840 #f0b870");
  const grain = (x, y) => {
    const d = Math.hypot((x - 90) * 0.42, (y - 135) * 1.9) + NZ(x * 0.06, y * 0.1) * 5;
    return (d % 4 < 1 ? -0.14 : 0) + (NZ(x * 0.5, y * 0.8) - 0.5) * 0.1;
  };
  const MX = 82, RIM = 71;
  function cup() {
    // 茶たく
    part(() => {
      ell(MX, 140, 70, 15, (x, y) => T(WOOD, 0.34 - (x - MX) / 260, x, y));
      ell(MX, 134, 70, 15, lin(WOOD, 30, 118, 150, 155, grain));
    }, "#0c0202");
    for (let a = 3.3; a < 6.1; a += 0.006) px(MX + Math.cos(a) * 66, 134 + Math.sin(a) * 12, "#38140a");
    for (let a = 0.2; a < 2.9; a += 0.006) px(MX + Math.cos(a) * 66, 134 + Math.sin(a) * 12, "#f0b870");
    ell(MX + 6, 135, 46, 8, "#38140a");
    // 高台と胴
    part(() => rect(MX - 30, 126, 61, 8, (x, y) => T(CLAY, 0.62 - (x - MX) / 90 - (y - 126) / 20, x, y)), "#24203c");
    part(() => {
      const side = spline([[MX - 54, RIM], [MX - 52, 96], [MX - 43, 118], [MX - 30, 128], [MX, 131], [MX + 30, 128], [MX + 43, 118], [MX + 52, 96], [MX + 54, RIM]], 12);
      poly(side, (x, y) => {
        const half = y < 96 ? 54 : 54 - Math.pow((y - 96) / 35, 2) * 20;
        const u = clamp((x - MX) / half, -1, 1);
        let l = 0.2 + 0.72 * Math.max(0, Math.cos((u + 0.42) * 1.2)) + (u > 0.84 ? 0.16 : 0);
        if (u > -0.62 && u < -0.48) l = 1;
        const lon = Math.asin(u) * 34;
        // 藍の染付模様
        const v = y - 10 * u * u;
        let blue = (v > 86 && v < 89) || (v > 116 && v < 119) || (v > 91 && v < 92.5);
        const cell = ((lon % 17) + 17) % 17 - 8.5, dy = v - 103;
        const d = Math.abs(cell) + Math.abs(dy);
        if (d < 3 || (d > 5.6 && d < 7.6)) blue = true;
        if ((Math.abs(cell) > 7.6 && Math.abs(dy) < 1.4)) blue = true;
        if (blue) return T(INDIGO, l * 0.9 + 0.06, x, y);
        return T(CLAY, l + (H(x, y) > 0.985 ? -0.3 : 0), x, y);
      });
    }, "#24203c", 4);
    // 口縁と茶の面
    part(() => ell(MX, RIM, 54, 20, lin(CLAY, 40, 55, 130, 92)), "#24203c");
    ell(MX, RIM + 0.5, 48, 16.5, lin(CLAY, 140, 100, 40, 50));
    ell(MX, RIM + 3, 46, 13.5, (x, y) => {
      const d = Math.hypot((x - MX) / 46, (y - RIM - 3) / 13.5);
      return d > 0.95 && y < RIM + 3 ? "#746c08" : T(TEA, 0.42 + (y - RIM) / 40 + d * 0.16 + (NZ(x * 0.07, y * 0.2) - 0.5) * 0.22, x, y);
    });
    for (let a = 0.3; a < 2.85; a += 0.008) px(MX + Math.cos(a) * 51, RIM + Math.sin(a) * 18, "#ffffff");
  }
  // 回りながら浮かぶ角切り昆布
  function kombu(x, y, r, a) {
    const pts = [0, 1, 2, 3].map(i => [x + Math.cos(a + i * Math.PI / 2) * r, y + Math.sin(a + i * Math.PI / 2) * r * 0.46]);
    for (let k = 1; k <= 2; k++) ell(x, y + 3, r + k * 2.6, r * 0.46 + k * 1.3, (i, j) => {
      const d = Math.hypot((i - x) / (r + k * 2.6), (j - y - 3) / (r * 0.46 + k * 1.3));
      return d > 0.86 && j > y && (i + j) % (k + 1) === 0 ? "#f8f49c" : 0;
    });
    part(() => {
      poly(pts.map(p => [p[0], p[1] + 4]), KELP[2]);
      for (let i = 0; i < 4; i++) {
        const p = pts[i], q = pts[(i + 1) % 4];
        poly([p, q, [q[0], q[1] + 4], [p[0], p[1] + 4]], KELP[i % 2 ? 2 : 4]);
      }
      poly(pts, (i, j) => {
        const u = (i - x) * Math.cos(a) + (j - y) * 2.1 * Math.sin(a), v = -(i - x) * Math.sin(a) + (j - y) * 2.1 * Math.cos(a);
        return T(KELP, 0.52 - (i - x + j - y) / (r * 5) + (NZ(u * 0.35 + 9, v * 0.35) - 0.5) * 0.55 + (Math.abs(v) < 0.8 ? 0.2 : 0), i, j);
      });
      for (let i = 0; i < 4; i++) line(pts[i][0], pts[i][1], pts[(i + 1) % 4][0], pts[(i + 1) % 4][1], i % 2 ? "#44883c" : "#7cb454");
    }, "#04140c");
  }
  function paint(t) {
    const ph = t / 48 * TAU;
    still("cup", cup);
    const bob = k => Math.sin(ph * 2 + k) * 1.2;
    kombu(61 + Math.cos(ph) * 2, 74 + bob(0), 13, ph / 4 + 0.3);
    kombu(101 - Math.cos(ph) * 2, 72 + bob(2), 11, -ph / 4 + 0.9);
    kombu(84 + Math.sin(ph) * 2, 82 + bob(4), 9, ph / 4 + 1.2);
    // 立ち昇る湯気
    for (let s = 0; s < 3; s++) {
      const bx = [58, 84, 108][s], height = [40, 50, 36][s];
      for (let k = 0; k < height; k++) {
        const y = 60 - k, phase = ((k - t * 2 + s * 17) % 48 + 48) % 48;
        if (phase > 34) continue;
        const x = bx + Math.sin(k * 0.17 - ph * 2 + s * 2) * (2 + k * 0.1);
        const w = Math.sin(phase / 34 * Math.PI) * 3.6 * (1 - k / height * 0.4);
        if (w < 0.8) continue;
        ell(x, y, w, 1, (i, j) => (i < x - w * 0.45 || i > x + w * 0.45 ? "#a8a4c8" : "#f4f4fc"));
      }
    }
    // 器のつや
    const gy = 92 + Math.sin(ph) * 3;
    line(36, gy, 37, gy + 12, "#ffffff", 2);
    twinkle(t, 9, 34, 66, 9, "#c8d4f8", "#4c64a8");
    twinkle(t, 25, 122, 84, 8, "#c8d4f8", "#4c64a8");
    twinkle(t, 38, 104, 66, 7, "#f8f49c", "#746c08");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kelp_kombu_tea_cup_hi;
},
function(){
const brass_door_knocker_lion_hi = (() => {
  // 口に輪を咥えた重厚な真鍮の獅子ドア叩き　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const hexes = new Map(), ramps = new Map(), stills = new Map(), pool = [];
  let g = screen, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      hexes.set(h, c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
    }
    return c;
  }
  // 暗い順の基準色から中間階調を補う
  function R(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(C);
    out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const a = src[i], b = src[i + 1], t = k / 3;
        const m = s => Math.round((a >>> s & 255) * (1 - t) + (b >>> s & 255) * t) << s;
        out.push((0xff000000 | m(16) | m(8) | m(0)) >>> 0);
      }
    }
    out.push(src[src.length - 1]);
    ramps.set(list, out);
    return out;
  }
  function H(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function NZ(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const a = H(i, j), b = H(i + 1, j), c = H(i, j + 1), d = H(i + 1, j + 1);
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function T(r, l, x, y) {
    const i = Math.floor(l * (r.length - 1) + BAYER[(y & 3) << 2 | (x & 3)] / 16);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    g[y * S + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, s) {
    const f = typeof s === "function" ? s : null, flat = f ? 0 : typeof s === "string" ? C(s) : s;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = f ? f(x, y) : flat;
        if (c) px(x, y, c);
      }
  }
  function rect(x, y, w, h, s) { fill(x, y, x + w - 1, y + h - 1, s); }
  function ell(cx, cy, rx, ry, s, ang = 0) {
    const co = Math.cos(ang), si = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const f = typeof s === "function" ? s : null;
    fill(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * co + (y - cy) * si) / (rx + 0.3), v = ((y - cy) * co - (x - cx) * si) / (ry + 0.3);
      return u * u + v * v > 1 ? 0 : f ? f(x, y) : s;
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    return c;
  }
  function poly(p, s) {
    const ys = p.map(q => q[1]), f = typeof s === "function" ? s : null;
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const at = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++)
        if ((p[i][1] > at) !== (p[j][1] > at)) xs.push((p[j][0] - p[i][0]) * (at - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]);
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.01); x + 0.01 < xs[i + 1]; x++) px(x, y, f ? f(x, y) : s);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 左上光源の球面陰影
  function ball(r, cx, cy, rx, ry, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return T(r, 0.14 + 0.86 * (-0.48 * u - 0.56 * v + 0.66 * z) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function bead(cx, cy, rx, ry, r, tex) { ell(cx, cy, rx, ry, ball(r, cx, cy, rx + 0.5, ry + 0.5, tex)); }
  // (x0,y0)側が明るい直線グラデーション
  function lin(r, x0, y0, x1, y1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => T(r, 1 - clamp(((x - x0) * dx + (y - y0) * dy) / L) + (tex ? tex(x, y) : 0), x, y);
  }
  // 太さが変化する丸棒。円柱状の陰影を自動で付ける
  function rod(x0, y0, x1, y1, r0, r1, r, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L), w = r0 + (r1 - r0) * s + 0.3;
      const u = (x - x0 - dx * s) / w, v = (y - y0 - dy * s) / w, d = u * u + v * v;
      if (d > 1) return 0;
      return T(r, 0.14 + 0.86 * (-0.5 * u - 0.55 * v + 0.64 * Math.sqrt(1 - d)) + (tex ? tex(x, y, s) : 0), x, y);
    });
  }
  // 面取り付きの多角形
  function slab(p, r, tex, base = 0.55, tilt = 0.3) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), w = Math.max(...xs) - a || 1, h = Math.max(...ys) - b || 1;
    poly(p, (x, y) => {
      let l = base + tilt * (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55);
      if (!inside(p, x - 1.4, y - 1.8)) l += 0.24;
      else if (!inside(p, x + 1.8, y + 2.2)) l -= 0.24;
      return T(r, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, base, tilt) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, base, tilt); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる
  function part(draw, edge = "#251728", shadow = 0) {
    const under = g, t = pool.pop() || new Uint32Array(N), keep = [bx0, by0, bx1, by1];
    g = t; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = under;
    if (bx1 >= bx0) {
      const e = edge ? C(edge) : 0, d = shadow * S + (shadow >> 1);
      for (let y = by0 - 1; y <= Math.min(S - 2, by1 + 1 + shadow); y++)
        for (let x = bx0 - 1; x <= Math.min(S - 2, bx1 + 1 + shadow); x++) {
          const i = y * S + x;
          if (t[i]) g[i] = t[i];
          else if (e && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) g[i] = e;
          else if (shadow && g[i] && t[i - d]) g[i] = (0xff000000 | ((g[i] >>> 1) & 0x7f7f7f) + ((g[i] >>> 3) & 0x1f1f1f)) >>> 0;
        }
      for (let y = by0; y <= by1; y++) t.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    pool.push(t);
    bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, draw, dx = 0, dy = 0) {
    let s = stills.get(key);
    if (!s) {
      const under = g, t = pool.pop() || new Uint32Array(N), keep = [bx0, by0, bx1, by1];
      g = t; bx0 = by0 = S; bx1 = by1 = 0; draw(); g = under;
      const at = [], col = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 5); y++)
        for (let i = y * S + Math.max(0, bx0 - 1), end = y * S + Math.min(S - 1, bx1 + 5); i <= end; i++)
          if (t[i]) { at.push(i); col.push(t[i]); t[i] = 0; }
      pool.push(t);
      [bx0, by0, bx1, by1] = keep;
      stills.set(key, s = { at: Int32Array.from(at), col: Uint32Array.from(col) });
    }
    const d = dy * S + dx, at = s.at, col = s.col;
    for (let i = 0; i < at.length; i++) g[at[i] + d] = col[i];
    if (at.length) {
      bx0 = Math.min(bx0, 2); by0 = Math.min(by0, 2); bx1 = Math.max(bx1, S - 3); by1 = Math.max(by1, S - 3);
    }
  }
  // 十字のきらめき
  function spark(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k > r * 0.55 ? c : "#ffffff";
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      const k = r >> 2;
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, "#ffffff");
      if (r > 4) { px(x - k - 1, y - k - 1, c); px(x + k + 1, y - k - 1, c); px(x - k - 1, y + k + 1, c); px(x + k + 1, y + k + 1, c); }
    }, edge);
  }
  // at コマ目から10コマだけ光る
  function twinkle(t, at, x, y, r, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }

  const BRASS = R("#2c1400 #542c04 #84500c #b47c14 #dca824 #fcd448 #fff08c #fffcd8");
  const speck = (x, y) => (NZ(x * 0.35, y * 0.35) - 0.5) * 0.12;
  const MX = 82, MY = 68;
  // たてがみの一房。根元から先へ曲がって尖る
  function lock(a, r0, r1, w, bend, lit) {
    const at = (ang, r) => [MX + Math.cos(ang) * r, MY + Math.sin(ang) * r * 1.02];
    part(() => {
      poly(spline([at(a - w, r0), at(a - w * 0.55 + bend * 0.5, (r0 + r1) / 2 + 3), at(a + bend, r1), at(a + w * 0.7 + bend * 0.3, (r0 + r1) / 2), at(a + w, r0), at(a - w, r0)], 8), (x, y) => {
        const d = Math.hypot(x - MX, y - MY), th = Math.atan2(y - MY, x - MX);
        let off = th - a - bend * clamp((d - r0) / (r1 - r0));
        off = Math.atan2(Math.sin(off), Math.cos(off)) / w;
        const groove = Math.abs(off - 0.1) < 0.14 || Math.abs(off + 0.52) < 0.09 ? -0.26 : 0;
        return T(BRASS, lit - off * 0.16 + (d - r0) / (r1 - r0) * 0.2 - 0.08 + groove + speck(x, y), x, y);
      });
    }, "#2c1400", 3);
  }
  function mane() {
    for (const [n, r0, r1, w, shift, base] of [[18, 36, 59, 0.24, 0, 0.42], [16, 28, 48, 0.25, 0.5, 0.56], [13, 22, 37, 0.27, 0, 0.62]]) {
      for (let i = 0; i < n; i++) {
        const a = (i + shift) / n * TAU - Math.PI / 2 + 0.08;
        const side = Math.cos(a) < 0 ? -1 : 1;
        lock(a, r0 - 8, r1 - (i % 2) * 3, w, side * 0.2, base - 0.16 * Math.cos(a) - 0.26 * Math.sin(a));
      }
    }
    // 耳
    for (const d of [-1, 1]) {
      part(() => bead(MX + d * 27, 38, 11, 11, BRASS, speck), "#2c1400", 5);
      part(() => ell(MX + d * 26, 39, 5.5, 6, lin(BRASS.slice(3, 16), MX + d * 26 + 8, 48, MX + d * 26 - 8, 30)), "#54300c");
    }
  }
  const soft = (pts, l, sh = 3) => part(() => poly(spline(pts, 10), l), "#54300c", sh);
  function face() {
    // 顔の土台
    part(() => poly(spline([[MX - 29, 46], [MX - 14, 36], [MX, 38], [MX + 14, 36], [MX + 29, 46], [MX + 31, 66], [MX + 25, 84], [MX + 12, 94], [MX, 96], [MX - 12, 94], [MX - 25, 84], [MX - 31, 66], [MX - 29, 46]], 10),
      ball(BRASS, MX - 4, 60, 46, 50, speck)), "#2c1400", 6);
    // 額の彫り
    curve([[MX, 40], [MX, 50], [MX, 56]], "#84500c", 2);
    for (const d of [-1, 1]) {
      curve([[MX + d * 3, 45], [MX + d * 9, 42], [MX + d * 17, 45]], "#b47c14");
      // 眉の盛り上がり
      soft([[MX + d * 4, 58], [MX + d * 11, 50], [MX + d * 23, 49], [MX + d * 28, 56], [MX + d * 20, 54], [MX + d * 11, 55], [MX + d * 4, 58]], lin(BRASS, MX - 30, 44, MX + 34, 68));
      // 目
      part(() => poly(spline([[MX + d * 7, 62], [MX + d * 13, 57], [MX + d * 21, 58], [MX + d * 23, 62], [MX + d * 15, 65], [MX + d * 7, 62]], 10), BRASS[1]), "#2c1400");
      ell(MX + d * 14, 61, 3.6, 3.4, "#fcd448"); ell(MX + d * 14, 61, 1.8, 2.8, "#1c0c00");
      px(MX + d * 14 - 2, 59, "#ffffff"); px(MX + d * 14 - 1, 59, "#ffffff");
      curve([[MX + d * 7, 66], [MX + d * 15, 69], [MX + d * 24, 65]], "#84500c");
      curve([[MX + d * 9, 68], [MX + d * 17, 73], [MX + d * 27, 71]], "#b47c14", 2);
    }
    // 鼻筋
    soft([[MX - 5, 57], [MX + 5, 57], [MX + 6, 70], [MX + 11, 76], [MX, 80], [MX - 11, 76], [MX - 6, 70], [MX - 5, 57]], lin(BRASS, MX - 14, 56, MX + 16, 82));
    line(MX - 2, 59, MX - 3, 72, "#fff08c", 2);
    soft([[MX - 9, 73], [MX, 71], [MX + 9, 73], [MX + 6, 80], [MX, 84], [MX - 6, 80], [MX - 9, 73]], lin(BRASS, MX - 30, 56, MX + 14, 88));
    for (const d of [-1, 1]) ell(MX + d * 5, 78, 2, 1.6, "#2c1400");
    px(MX - 4, 74, "#fffcd8"); px(MX - 3, 74, "#fffcd8");
    // 頬ひげの膨らみと口
    for (const d of [-1, 1]) {
      part(() => bead(MX + d * 12, 89, 12.5, 9.5, BRASS, speck), "#54300c", 4);
      for (const [u, v] of [[8, 88], [13, 86], [18, 89], [12, 91], [17, 93]]) px(MX + d * u, v, "#54300c");
      for (const k of [0, 1, 2]) curve([[MX + d * 18, 87 + k * 3], [MX + d * 29, 85 + k * 4], [MX + d * 36, 87 + k * 6]], "#fff08c");
      part(() => poly([[MX + d * 9, 97], [MX + d * 15, 97], [MX + d * 12, 108]], BRASS[19]), "#54300c");
    }
    line(MX, 84, MX, 90, "#54300c", 2);
  }
  function ring(cx, cy) {
    part(() => ell(cx, cy, 30, 29, (x, y) => {
      const d = Math.hypot(x - cx, (y - cy) * 30 / 29);
      if (d < 18) return 0;
      const n = (d - 24.2) / 6.2, a = Math.atan2(y - cy, x - cx);
      const ux = Math.cos(a) * n, uy = Math.sin(a) * n, z = Math.sqrt(Math.max(0, 1 - n * n));
      const h = -0.45 * ux - 0.55 * uy + 0.7 * z;
      return T(BRASS, 0.12 + 0.72 * Math.max(0, h) + (h > 0.9 ? (h - 0.9) * 3 : 0) + (n > 0.7 && Math.sin(a) > 0.4 ? 0.16 : 0), x, y);
    }), "#2c1400", 5);
    // ねじり飾り
    part(() => bead(cx, cy + 24, 9, 8, BRASS), "#2c1400", 3);
    for (const d of [-1, 1]) {
      for (const k of [11, 15]) line(cx + d * k, cy + 27 - (k - 11) * 0.8, cx + d * (k - 3), cy + 19 - (k - 11) * 0.8, "#84500c", 2);
    }
  }
  function mouth() {
    // 輪をくわえる下あご
    part(() => bead(MX, 101, 12, 7, BRASS, speck), "#2c1400", 3);
    for (const d of [-1, 1]) part(() => poly([[MX + d * 5, 95], [MX + d * 10, 95], [MX + d * 7.5, 103]], "#fffcd8"), "#84500c");
  }
  function paint(t) {
    const ph = t / 48 * TAU;
    still("mane", mane);
    // 扉の当たり金
    part(() => { bead(MX, 147, 13, 6, BRASS); }, "#2c1400", 3);
    still("face", face, 0, 2);
    // 持ち上がって、こつんと落ちて戻る
    let lift = 0;
    if (t < 18) lift = Math.round(9 * (1 - Math.cos(t / 18 * Math.PI)) / 2);
    else if (t < 24) lift = 9;
    else if (t < 29) lift = Math.round(9 * (1 - Math.pow((t - 24) / 5, 2)));
    else if (t < 34) lift = [2, 3, 2, 1, 0][t - 29];
    still("ring" + lift, () => ring(MX, 121 - lift));
    still("mouth", mouth, 0, 2);
    if (t >= 29 && t < 37) {
      const k = t - 29;
      part(() => {
        for (const d of [-1, 1]) for (const [dx, dy] of [[16, -4], [18, 3], [14, 8]]) {
          const x = MX + d * (18 + k * 1.4), y = 147 + dy * 0.4;
          line(x, y, x + d * dx * 0.4, y + dy * 0.7, "#fff08c", 2);
        }
      }, "#84500c");
    }
    // 金属を横切る光
    const s = -30 + t * 7;
    for (let y = 40; y < 100; y++) {
      const x = Math.round(s - (y - 40) * 0.5);
      for (let i = 0; i < 5; i++)
        if (Math.hypot(x + i - MX, y - 68) < 27 && (i + y) % 2 === 0) px(x + i, y, "#fffcd8");
    }
    twinkle(t, 6, 56, 42, 10, "#fff08c", "#b47c14");
    twinkle(t, 20, 128, 34, 9, "#fff08c", "#b47c14");
    twinkle(t, 38, 61, 108, 8, "#fff08c", "#b47c14");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_door_knocker_lion_hi;
},
function(){
const chrysocolla_teal_ore_hi = (() => {
  // 青緑の海色模様が広がる珪孔雀石の塊　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const hexes = new Map(), ramps = new Map(), stills = new Map(), pool = [];
  let g = screen, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      hexes.set(h, c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
    }
    return c;
  }
  // 暗い順の基準色から中間階調を補う
  function R(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(C);
    out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const a = src[i], b = src[i + 1], t = k / 3;
        const m = s => Math.round((a >>> s & 255) * (1 - t) + (b >>> s & 255) * t) << s;
        out.push((0xff000000 | m(16) | m(8) | m(0)) >>> 0);
      }
    }
    out.push(src[src.length - 1]);
    ramps.set(list, out);
    return out;
  }
  function H(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function NZ(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const a = H(i, j), b = H(i + 1, j), c = H(i, j + 1), d = H(i + 1, j + 1);
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function T(r, l, x, y) {
    const i = Math.floor(l * (r.length - 1) + BAYER[(y & 3) << 2 | (x & 3)] / 16);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    g[y * S + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, s) {
    const f = typeof s === "function" ? s : null, flat = f ? 0 : typeof s === "string" ? C(s) : s;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = f ? f(x, y) : flat;
        if (c) px(x, y, c);
      }
  }
  function rect(x, y, w, h, s) { fill(x, y, x + w - 1, y + h - 1, s); }
  function ell(cx, cy, rx, ry, s, ang = 0) {
    const co = Math.cos(ang), si = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const f = typeof s === "function" ? s : null;
    fill(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * co + (y - cy) * si) / (rx + 0.3), v = ((y - cy) * co - (x - cx) * si) / (ry + 0.3);
      return u * u + v * v > 1 ? 0 : f ? f(x, y) : s;
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    return c;
  }
  function poly(p, s) {
    const ys = p.map(q => q[1]), f = typeof s === "function" ? s : null;
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const at = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++)
        if ((p[i][1] > at) !== (p[j][1] > at)) xs.push((p[j][0] - p[i][0]) * (at - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]);
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.01); x + 0.01 < xs[i + 1]; x++) px(x, y, f ? f(x, y) : s);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 左上光源の球面陰影
  function ball(r, cx, cy, rx, ry, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return T(r, 0.14 + 0.86 * (-0.48 * u - 0.56 * v + 0.66 * z) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function bead(cx, cy, rx, ry, r, tex) { ell(cx, cy, rx, ry, ball(r, cx, cy, rx + 0.5, ry + 0.5, tex)); }
  // (x0,y0)側が明るい直線グラデーション
  function lin(r, x0, y0, x1, y1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => T(r, 1 - clamp(((x - x0) * dx + (y - y0) * dy) / L) + (tex ? tex(x, y) : 0), x, y);
  }
  // 太さが変化する丸棒。円柱状の陰影を自動で付ける
  function rod(x0, y0, x1, y1, r0, r1, r, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L), w = r0 + (r1 - r0) * s + 0.3;
      const u = (x - x0 - dx * s) / w, v = (y - y0 - dy * s) / w, d = u * u + v * v;
      if (d > 1) return 0;
      return T(r, 0.14 + 0.86 * (-0.5 * u - 0.55 * v + 0.64 * Math.sqrt(1 - d)) + (tex ? tex(x, y, s) : 0), x, y);
    });
  }
  // 面取り付きの多角形
  function slab(p, r, tex, base = 0.55, tilt = 0.3) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), w = Math.max(...xs) - a || 1, h = Math.max(...ys) - b || 1;
    poly(p, (x, y) => {
      let l = base + tilt * (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55);
      if (!inside(p, x - 1.4, y - 1.8)) l += 0.24;
      else if (!inside(p, x + 1.8, y + 2.2)) l -= 0.24;
      return T(r, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, base, tilt) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, base, tilt); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる
  function part(draw, edge = "#251728", shadow = 0) {
    const under = g, t = pool.pop() || new Uint32Array(N), keep = [bx0, by0, bx1, by1];
    g = t; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = under;
    if (bx1 >= bx0) {
      const e = edge ? C(edge) : 0, d = shadow * S + (shadow >> 1);
      for (let y = by0 - 1; y <= Math.min(S - 2, by1 + 1 + shadow); y++)
        for (let x = bx0 - 1; x <= Math.min(S - 2, bx1 + 1 + shadow); x++) {
          const i = y * S + x;
          if (t[i]) g[i] = t[i];
          else if (e && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) g[i] = e;
          else if (shadow && g[i] && t[i - d]) g[i] = (0xff000000 | ((g[i] >>> 1) & 0x7f7f7f) + ((g[i] >>> 3) & 0x1f1f1f)) >>> 0;
        }
      for (let y = by0; y <= by1; y++) t.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    pool.push(t);
    bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, draw, dx = 0, dy = 0) {
    let s = stills.get(key);
    if (!s) {
      const under = g, t = pool.pop() || new Uint32Array(N), keep = [bx0, by0, bx1, by1];
      g = t; bx0 = by0 = S; bx1 = by1 = 0; draw(); g = under;
      const at = [], col = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 5); y++)
        for (let i = y * S + Math.max(0, bx0 - 1), end = y * S + Math.min(S - 1, bx1 + 5); i <= end; i++)
          if (t[i]) { at.push(i); col.push(t[i]); t[i] = 0; }
      pool.push(t);
      [bx0, by0, bx1, by1] = keep;
      stills.set(key, s = { at: Int32Array.from(at), col: Uint32Array.from(col) });
    }
    const d = dy * S + dx, at = s.at, col = s.col;
    for (let i = 0; i < at.length; i++) g[at[i] + d] = col[i];
    if (at.length) {
      bx0 = Math.min(bx0, 2); by0 = Math.min(by0, 2); bx1 = Math.max(bx1, S - 3); by1 = Math.max(by1, S - 3);
    }
  }
  // 十字のきらめき
  function spark(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k > r * 0.55 ? c : "#ffffff";
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      const k = r >> 2;
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, "#ffffff");
      if (r > 4) { px(x - k - 1, y - k - 1, c); px(x + k + 1, y - k - 1, c); px(x - k - 1, y + k + 1, c); px(x + k + 1, y + k + 1, c); }
    }, edge);
  }
  // at コマ目から10コマだけ光る
  function twinkle(t, at, x, y, r, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }

  const SEA = R("#04283c #064c5c #08747c #10a09c #2cccb8 #6cecd0 #c4fce8 #ffffff");
  const JADE = R("#032418 #054434 #08684c #108c64 #28b47c #5cd89c #b0f4cc");
  const BLUE = R("#061c4c #0a347c #1058a8 #1884cc #38b4e4 #84dcf4 #d8f8ff");
  const ROCK = R("#10080a #241410 #3c241a #583a26 #7c5838 #a47c50 #d0a878");
  const C0 = [86, 66];
  // 外形の頂点と、手前の稜線で区切った面
  const V = { a: [50, 23], b: [94, 13], c: [134, 31], d: [150, 74], e: [139, 119], f: [100, 136], g: [48, 134], h: [18, 108], i: [13, 66], j: [26, 38] };
  const M = [62, 48], Q = [116, 54], U = [92, 92], W = [46, 90];
  const FACES = [
    [[V.a, V.b, Q, M], 0.82], [[V.b, V.c, Q], 0.62], [[V.j, V.a, M, W], 0.72], [[V.i, V.j, W], 0.62], [[M, Q, U, W], 0.58],
    [[V.c, V.d, Q], 0.46], [[Q, V.d, V.e, U], 0.36], [[V.h, V.i, W], 0.46], [[W, U, V.f, V.g], 0.38], [[V.h, W, V.g], 0.3], [[U, V.e, V.f], 0.22]
  ];
  const pix = [];
  {
    const taken = new Uint8Array(N);
    for (const [p, light] of FACES) {
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
      for (let y = Math.min(...ys); y <= Math.max(...ys); y++)
        for (let x = Math.min(...xs); x <= Math.max(...xs); x++) {
          const j = y * S + x;
          if (taken[j] || !inside(p, x + 0.01, y + 0.01)) continue;
          taken[j] = 1;
          // 模様の流れ、鉱脈の位置、明るさ
          const warp = NZ(x * 0.035, y * 0.035) * 34 + NZ(x * 0.09 + 7, y * 0.09) * 12;
          const flow = y * 0.82 + x * 0.36 + warp;
          const patch = NZ(x * 0.04 + 31, y * 0.05 + 11) + (NZ(x * 0.13, y * 0.13) - 0.5) * 0.35;
          const vein = Math.abs(NZ(x * 0.055 + 3, y * 0.055 + 19) + (NZ(x * 0.2, y * 0.2) - 0.5) * 0.14 - 0.5);
          let l = light - 0.1 - (x - C0[0]) / 520 - (y - C0[1]) / 420 + (H(x, y) - 0.5) * 0.05;
          if (!inside(p, x - 1.6, y - 2)) l += light > 0.34 ? 0.24 : 0.1;
          pix.push([x, y, j, Math.floor(flow * 0.17 / TAU * 1024), Math.floor(flow * 0.055 / TAU * 1024), patch > 0.63 ? JADE : patch < 0.4 ? BLUE : SEA, vein, l]);
        }
    }
  }
  const WAVE = Float32Array.from({ length: 1024 }, (_, i) => Math.sin(i / 1024 * TAU));
  function matrix() {
    part(() => poly([[18, 108], [48, 134], [100, 136], [139, 119], [146, 128], [130, 147], [96, 154], [52, 151], [24, 138], [12, 118]], (x, y) => {
      const n = NZ(x * 0.16, y * 0.16), m = NZ(x * 0.55, y * 0.55);
      return T(ROCK, 0.5 - (y - 120) / 70 - (x - 82) / 330 + (n - 0.5) * 0.7 + (m - 0.5) * 0.36, x, y);
    }), "#080204");
    for (let i = 0; i < 26; i++) {
      const x = 24 + (i * 41) % 114, y = 134 + (i * 7) % 16;
      if (y > 149 && (x < 52 || x > 112)) continue;
      const teal = i % 4 === 0;
      part(() => bead(x, y, 2 + H(i, 2) * 2, 1.6 + H(2, i), teal ? SEA : ROCK), "#10080a");
    }
  }
  function paint(t) {
    const ph = t / 48 * TAU, cx = Math.cos(ph), cy = Math.sin(ph);
    still("matrix", matrix);
    part(() => {
      const shiftA = Math.round(cy * 1.3 / TAU * 1024) + 4096, shiftB = 4096 - Math.round(t / 48 * 1024);
      for (const [x, y, j, a, b, ramp, vein, base] of pix) {
        const wave = WAVE[(a + shiftA) & 1023];
        let l = base + wave * 0.14 + WAVE[(b + shiftB) & 1023] * 0.07;
        if (vein < 0.018) l += 0.34;
        else if (vein < 0.04) l -= 0.18;
        else if (wave > 0.93) l += 0.16;
        // 表面を斜めに流れる光沢
        const sheen = ((x + y * 0.7 - t * 5) % 240 + 240) % 240;
        if (sheen < 12) l += 0.2 - Math.abs(sheen - 6) * 0.012;
        g[j] = T(ramp, l, x, y);
      }
      bx0 = 11; by0 = 11; bx1 = 152; by1 = 138;
    }, "#021418", 0);
    // 面の稜線
    for (const [p, q, c] of [[V.a, M, "#c4fce8"], [M, W, "#c4fce8"], [V.j, M, "#6cecd0"], [M, Q, "#6cecd0"], [Q, V.c, "#2cccb8"], [W, U, "#054434"], [Q, U, "#054434"], [U, V.f, "#054434"], [W, V.g, "#2cccb8"], [U, V.e, "#064c5c"]])
      line(p[0], p[1], q[0], q[1], c);
    // 晶洞の小さな粒
    for (let i = 0; i < 16; i++) {
      const x = Math.round(54 + H(i, 31) * 72), y = Math.round(30 + H(31, i) * 80);
      const w = Math.sin(ph * 2 + i * 1.9);
      if (w > 0.2) { px(x, y, "#ffffff"); if (w > 0.8) { px(x + 1, y, "#c4fce8"); px(x, y + 1, "#c4fce8"); px(x - 1, y, "#c4fce8"); px(x, y - 1, "#c4fce8"); } }
    }
    // 光の当たる角
    bead(56 + cx * 2, 36 + cy * 2, 4, 2.6, R("#6cecd0 #c4fce8 #ffffff"));
    line(30, 48, 37, 38, "#ffffff", 2);
    twinkle(t, 3, 62, 48, 12, "#c4fce8", "#08747c");
    twinkle(t, 18, 128, 36, 9, "#c4fce8", "#08747c");
    twinkle(t, 33, 47, 89, 10, "#c4fce8", "#08747c");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return chrysocolla_teal_ore_hi;
},
function(){
const gusli_winged_psaltery_hi = (() => {
  // 翼のような木枠に弦が張られたロシアのグースリ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const hexes = new Map(), ramps = new Map(), stills = new Map(), pool = [];
  let g = screen, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      hexes.set(h, c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
    }
    return c;
  }
  // 暗い順の基準色から中間階調を補う
  function R(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(C);
    out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const a = src[i], b = src[i + 1], t = k / 3;
        const m = s => Math.round((a >>> s & 255) * (1 - t) + (b >>> s & 255) * t) << s;
        out.push((0xff000000 | m(16) | m(8) | m(0)) >>> 0);
      }
    }
    out.push(src[src.length - 1]);
    ramps.set(list, out);
    return out;
  }
  function H(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function NZ(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const a = H(i, j), b = H(i + 1, j), c = H(i, j + 1), d = H(i + 1, j + 1);
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function T(r, l, x, y) {
    const i = Math.floor(l * (r.length - 1) + BAYER[(y & 3) << 2 | (x & 3)] / 16);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    g[y * S + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, s) {
    const f = typeof s === "function" ? s : null, flat = f ? 0 : typeof s === "string" ? C(s) : s;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = f ? f(x, y) : flat;
        if (c) px(x, y, c);
      }
  }
  function rect(x, y, w, h, s) { fill(x, y, x + w - 1, y + h - 1, s); }
  function ell(cx, cy, rx, ry, s, ang = 0) {
    const co = Math.cos(ang), si = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const f = typeof s === "function" ? s : null;
    fill(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * co + (y - cy) * si) / (rx + 0.3), v = ((y - cy) * co - (x - cx) * si) / (ry + 0.3);
      return u * u + v * v > 1 ? 0 : f ? f(x, y) : s;
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    return c;
  }
  function poly(p, s) {
    const ys = p.map(q => q[1]), f = typeof s === "function" ? s : null;
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const at = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++)
        if ((p[i][1] > at) !== (p[j][1] > at)) xs.push((p[j][0] - p[i][0]) * (at - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]);
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.01); x + 0.01 < xs[i + 1]; x++) px(x, y, f ? f(x, y) : s);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 左上光源の球面陰影
  function ball(r, cx, cy, rx, ry, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return T(r, 0.14 + 0.86 * (-0.48 * u - 0.56 * v + 0.66 * z) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function bead(cx, cy, rx, ry, r, tex) { ell(cx, cy, rx, ry, ball(r, cx, cy, rx + 0.5, ry + 0.5, tex)); }
  // (x0,y0)側が明るい直線グラデーション
  function lin(r, x0, y0, x1, y1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => T(r, 1 - clamp(((x - x0) * dx + (y - y0) * dy) / L) + (tex ? tex(x, y) : 0), x, y);
  }
  // 太さが変化する丸棒。円柱状の陰影を自動で付ける
  function rod(x0, y0, x1, y1, r0, r1, r, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L), w = r0 + (r1 - r0) * s + 0.3;
      const u = (x - x0 - dx * s) / w, v = (y - y0 - dy * s) / w, d = u * u + v * v;
      if (d > 1) return 0;
      return T(r, 0.14 + 0.86 * (-0.5 * u - 0.55 * v + 0.64 * Math.sqrt(1 - d)) + (tex ? tex(x, y, s) : 0), x, y);
    });
  }
  // 面取り付きの多角形
  function slab(p, r, tex, base = 0.55, tilt = 0.3) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), w = Math.max(...xs) - a || 1, h = Math.max(...ys) - b || 1;
    poly(p, (x, y) => {
      let l = base + tilt * (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55);
      if (!inside(p, x - 1.4, y - 1.8)) l += 0.24;
      else if (!inside(p, x + 1.8, y + 2.2)) l -= 0.24;
      return T(r, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, base, tilt) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, base, tilt); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる
  function part(draw, edge = "#251728", shadow = 0) {
    const under = g, t = pool.pop() || new Uint32Array(N), keep = [bx0, by0, bx1, by1];
    g = t; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = under;
    if (bx1 >= bx0) {
      const e = edge ? C(edge) : 0, d = shadow * S + (shadow >> 1);
      for (let y = by0 - 1; y <= Math.min(S - 2, by1 + 1 + shadow); y++)
        for (let x = bx0 - 1; x <= Math.min(S - 2, bx1 + 1 + shadow); x++) {
          const i = y * S + x;
          if (t[i]) g[i] = t[i];
          else if (e && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) g[i] = e;
          else if (shadow && g[i] && t[i - d]) g[i] = (0xff000000 | ((g[i] >>> 1) & 0x7f7f7f) + ((g[i] >>> 3) & 0x1f1f1f)) >>> 0;
        }
      for (let y = by0; y <= by1; y++) t.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    pool.push(t);
    bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, draw, dx = 0, dy = 0) {
    let s = stills.get(key);
    if (!s) {
      const under = g, t = pool.pop() || new Uint32Array(N), keep = [bx0, by0, bx1, by1];
      g = t; bx0 = by0 = S; bx1 = by1 = 0; draw(); g = under;
      const at = [], col = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 5); y++)
        for (let i = y * S + Math.max(0, bx0 - 1), end = y * S + Math.min(S - 1, bx1 + 5); i <= end; i++)
          if (t[i]) { at.push(i); col.push(t[i]); t[i] = 0; }
      pool.push(t);
      [bx0, by0, bx1, by1] = keep;
      stills.set(key, s = { at: Int32Array.from(at), col: Uint32Array.from(col) });
    }
    const d = dy * S + dx, at = s.at, col = s.col;
    for (let i = 0; i < at.length; i++) g[at[i] + d] = col[i];
    if (at.length) {
      bx0 = Math.min(bx0, 2); by0 = Math.min(by0, 2); bx1 = Math.max(bx1, S - 3); by1 = Math.max(by1, S - 3);
    }
  }
  // 十字のきらめき
  function spark(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k > r * 0.55 ? c : "#ffffff";
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      const k = r >> 2;
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, "#ffffff");
      if (r > 4) { px(x - k - 1, y - k - 1, c); px(x + k + 1, y - k - 1, c); px(x - k - 1, y + k + 1, c); px(x + k + 1, y + k + 1, c); }
    }, edge);
  }
  // at コマ目から10コマだけ光る
  function twinkle(t, at, x, y, r, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }

  const RED = R("#1c0604 #3c0e08 #64180c #8c2a10 #b44418 #d86828 #f49848 #ffcc80");
  const GOLD = R("#5c3404 #94600c #cc9418 #f4c030 #ffe264 #fff8b4 #ffffff");
  const DARK = R("#0c0202 #240806 #40120a #5c2010");
  const grain = (x, y) => {
    const u = (x + y) * 0.707, v = (x - y) * 0.707;
    const w = u * 0.5 + NZ(v * 0.04, u * 0.09) * 9 + NZ(v * 0.12, u * 0.14) * 2;
    return (w % 3.4 < 0.7 ? -0.12 : w % 9 < 1.4 ? 0.07 : 0) + (NZ(v * 0.5, u * 0.9) - 0.5) * 0.09;
  };
  // 左下の胴から右上の翼へ伸びる外形
  const OUT = spline([[12, 112], [20, 92], [46, 72], [72, 48], [96, 26], [118, 16], [140, 14], [150, 21], [149, 34], [134, 40], [144, 46], [138, 58], [124, 60], [132, 68], [123, 80], [111, 80], [112, 92], [96, 116], [72, 136], [56, 147], [42, 145], [20, 130], [12, 112]], 10);
  const HOLE = [97, 75];
  // 弦の両端
  const strings = [];
  for (let i = 0; i < 10; i++) {
    const s = i / 9;
    strings.push([[27 + s * 27, 112 + s * 28], [64 + s * 56 + s * s * 6, 63 - s * 36 + (1 - s) * 6 * s]]);
  }
  function body() {
    part(() => poly(OUT.map(p => [p[0] + 2, p[1] + 5]), (x, y) => T(RED, 0.2 - (y - 100) / 400 + grain(x, y), x, y)), "#0c0000");
    part(() => poly(OUT, (x, y) => T(RED, 0.64 - (x - 80) / 420 - (y - 80) / 320 + grain(x, y), x, y)), "#140200", 4);
    // 縁取りの象嵌
    for (let i = 1; i < OUT.length; i++) {
      const a = OUT[i - 1], b = OUT[i];
      const dx = v => (82 - v[0]) * 0.06, dy = v => (82 - v[1]) * 0.06;
      line(a[0] + dx(a), a[1] + dy(a), b[0] + dx(b), b[1] + dy(b), "#f49848");
      if (i % 7 === 0) bead(b[0] + dx(b) * 2, b[1] + dy(b) * 2, 1.6, 1.6, GOLD);
    }
    // 翼の羽根の彫刻
    for (const [p, q, r] of [[[96, 34], [142, 18], -8], [[104, 40], [142, 33], -5], [[108, 49], [136, 50], -4], [[108, 58], [126, 70], -5], [[102, 66], [116, 76], -4]]) {
      const mid = [(p[0] + q[0]) / 2 + r * 0.2, (p[1] + q[1]) / 2 + r * 0.6];
      curve([p, mid, q], "#3c0e08", 3);
      curve([[p[0], p[1] + 3], [mid[0], mid[1] + 3], [q[0], q[1] + 2]], "#f49848");
      for (let k = 0.3; k < 0.95; k += 0.16) {
        const x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k + r * 2 * k * (1 - k);
        line(x, y, x + 4, y + 4, "#64180c");
      }
    }
    // 鳥の頭の目と、胴の花模様
    part(() => bead(142, 20, 4.6, 4.6, GOLD), "#240600", 3);
    ell(142, 20, 1.6, 1.6, "#240600"); px(141, 19, "#ffffff");
    for (const [x, y] of [[29, 129], [43, 138]]) {
      for (let k = 0; k < 6; k++) bead(x + Math.cos(k / 6 * TAU) * 4, y + Math.sin(k / 6 * TAU) * 4, 2, 2, GOLD);
      bead(x, y, 1.8, 1.8, RED);
    }
    // 響き穴
    part(() => ell(HOLE[0], HOLE[1], 13, 13, lin(GOLD, HOLE[0] - 11, HOLE[1] - 11, HOLE[0] + 11, HOLE[1] + 11)), "#240600", 3);
    part(() => ell(HOLE[0], HOLE[1], 9, 9, lin(DARK, HOLE[0] + 8, HOLE[1] + 8, HOLE[0] - 6, HOLE[1] - 6)), "#240600");
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU;
      line(HOLE[0] + Math.cos(a) * 2, HOLE[1] + Math.sin(a) * 2, HOLE[0] + Math.cos(a) * 8, HOLE[1] + Math.sin(a) * 8, "#94600c");
      px(HOLE[0] + Math.cos(a + 0.4) * 11, HOLE[1] + Math.sin(a + 0.4) * 11, "#5c3404");
    }
    // 弦を張る木枕
    for (const [p, q] of [[strings[0][0], strings[9][0]], [strings[0][1], strings[9][1]]]) {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l;
      part(() => rod(p[0] - ux * 6, p[1] - uy * 6, q[0] + ux * 6, q[1] + uy * 6, 4, 4, DARK.concat(RED.slice(12, 18))), "#0c0000", 4);
    }
    for (const [p, q] of strings) {
      line(p[0] + 2, p[1] + 3, q[0] + 2, q[1] + 3, "#40120a");
      line(p[0], p[1], q[0], q[1], "#f4c030");
      line(p[0], p[1] - 1, q[0], q[1] - 1, "#94600c");
      for (const e of [p, q]) { part(() => bead(e[0], e[1], 2.2, 2.2, GOLD), "#240600"); }
    }
  }
  function paint(t) {
    const ph = t / 48 * TAU;
    still("body", body);
    // 弦を順に撫でる黄金のきらめき
    strings.forEach(([p, q], i) => {
      const k = (t - i * 3 + 48) % 48;
      if (k >= 16) return;
      const amp = Math.sin(k * 2.1) * 2.4 * (1 - k / 16);
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l;
      for (let s = 0.04; s < 0.97; s += 0.006) {
        const w = Math.sin(s * Math.PI) * amp;
        px(p[0] + (q[0] - p[0]) * s + nx * w, p[1] + (q[1] - p[1]) * s + ny * w, k < 8 ? "#fff8b4" : "#ffe264");
      }
      if (k < 10) {
        const s = 0.12 + k / 10 * 0.76, x = p[0] + (q[0] - p[0]) * s, y = p[1] + (q[1] - p[1]) * s;
        spark(x, y, 4 + 3 * Math.sin(k / 10 * Math.PI), "#ffe264", "#94600c");
      }
    });
    // 音の粒
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48, x = [22, 40, 138, 122][i] + Math.sin(k * 0.2 + i) * 4, y = [72, 46, 108, 132][i] - k * 0.55;
      if (k < 36) part(() => {
        ell(x, y, 3.4, 2.6, "#ffe264", -0.4);
        line(x + 3, y, x + 3, y - 11, "#ffe264", 2);
        line(x + 4, y - 11, x + 8, y - 7, "#ffe264", 2);
        px(x - 1, y - 1, "#ffffff");
      }, "#7c4404");
    }
    const h = 0.5 + 0.5 * Math.sin(ph);
    spark(142, 20, 3 + h * 6, "#ffe264", "#94600c");
    twinkle(t, 14, 30, 100, 9, "#ffcc80", "#8c2a10");
    twinkle(t, 36, 84, 134, 8, "#ffcc80", "#8c2a10");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gusli_winged_psaltery_hi;
},
function(){
const mon_umbrella_jelly_wisp_hi = (() => {
  // レース傘の雫精霊　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  // 円柱陰影の太線
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? C(m) : 0, R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      return tone(m, (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.4, x, y);
    });
  }
  function spline(p, n) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (n || 8); s++) {
        const t = s / (n || 8), t2 = t * t, t3 = t2 * t, q = [];
        for (let k = 0; k < 2; k++) q.push(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3));
        out.push(q);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function tube(pts, r0, r1, m, n) {
    const p = spline(pts, n || 5), last = p.length - 1, seen = [], flat = typeof m === "string" ? C(m) : 0;
    for (let i = 0; i < last; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * i / last + 0.3, rb = r0 + (r1 - r0) * (i + 1) / last + 0.3, R = Math.max(ra, rb);
      const xa = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 1, Math.max(x0, x0 + dx) + R);
      const ya = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 1, Math.max(y0, y0 + dy) + R);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = ra + (rb - ra) * s, nx = (x - x0 - s * dx) / w, ny = (y - y0 - s * dy) / w, d = nx * nx + ny * ny, k = y * S + x;
          if (d > 1 || d >= near[k]) continue;
          if (near[k] > 1) seen.push(k);
          near[k] = d; nxs[k] = nx; nys[k] = ny;
        }
      }
    }
    for (const k of seen) {
      const x = k % S, y = k / S | 0;
      put(x, y, flat || tone(m, (-0.5 * nxs[k] - 0.6 * nys[k] + 0.62 * Math.sqrt(Math.max(0, 1 - near[k])) + 0.4) / 1.4, x, y));
      near[k] = 2;
    }
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function rect(x, y, w, h, c) { const col = C(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col); }

  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) glint(x, y, Math.round(Math.sin(Math.PI * (t + 0.5) / 10) * (r || 5)), c);
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const LACE = M("5f7fb8 86abd8 aed0ee d2eafa eef9ff ffffff", TX.weave);
  const DROP = M("3f6fb0 5d98d2 82bfea aadcf6 d6f3ff f6ffff", TX.soft, 1);
  const GLOW = M("5fa8d8 93d4ee c4f0fa f2ffff", TX.flat);
  const STICK = M("6d5a86 a896bc ddd0e8 fff8ff", TX.flat);

  function canopy(open) {
    const W = 66 * open, top = 20 + (1 - open) * 46, base = 68 + (open - 1) * 22, cx = 82, H = base - top;
    const hem = u => base - 7 * u * u + 7 * Math.abs(Math.sin((u + 1) * Math.PI * 3));
    area(cx - W, top - 2, cx + W, base + 14, (x, y) => {
      const u = (x - cx) / W;
      if (u < -1 || u > 1) return 0;
      const crest = top + H * (1 - Math.sqrt(Math.max(0, 1 - u * u * 0.96)));
      const low = hem(u);
      if (y < crest || y > low) return 0;
      const rib = (u + 1) * 3, seam = Math.abs(rib - Math.round(rib)), panel = rib - Math.floor(rib);
      const v = (y - crest) / (low - crest || 1);
      // レースの透かし穴
      if (low - y > 3 && low - y < 8) {
        const k = ((x + 1) % 7 + 7) % 7;
        if (k > 1 && k < 5 && low - y > 4 && low - y < 7) return 0;
      }
      let t = 0.72 - u * 0.24 - v * 0.2 + Math.sin(panel * Math.PI) * 0.16 - 0.06;
      const petal = Math.hypot((panel - 0.5) * W / 3, (y - (crest + (low - crest) * 0.55)) * 1.1);
      if (petal < 8 && Math.floor(petal) % 3 === 0) t += 0.24;
      if (petal < 2.2) t -= 0.3;
      if (low - y < 2) t += 0.25;
      else if (low - y < 3 || Math.abs(low - y - 10) < 1) t -= 0.28;
      if (seam < 0.035) t -= 0.3;
      else if (seam < 0.075) t += 0.14;
      if (u < -0.3 && u > -0.62 && v > 0.08 && v < 0.2) t += 0.3;
      return tone(LACE, t, x, y);
    });
    for (let i = 0; i <= 6; i++) {
      const u = i / 3 - 1, x = cx + u * W * 0.995, y = base - 7 * u * u + 1;
      ell(x, y + 2, 2.6, 2.6, GLOW);
    }
    cap(cx, top - 7, cx, top + 2, 1.4, 2.4, STICK);
    ell(cx, top - 8, 3, 3, GLOW);
  }

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    begin();
    const open = Math.round((0.93 + 0.07 * Math.sin(th)) * 100) / 100;
    const bob = Math.round(5 * Math.sin(th - 1.1));
    // 光の触手
    for (let i = 0; i < 5; i++) {
      const x = 82 + (i - 2) * 12, s = Math.sin(th * 2 - i * 1.3), len = 143 - Math.abs(i - 2) * 9;
      part(() => {
        const pts = [[x, 102 + bob], [x + (i - 2) * 3 + s * 4, 117 + bob], [x + (i - 2) * 5 - s * 4, 131 + bob], [x + (i - 2) * 6 + s * 5, len + bob]];
        tube(pts, 2.6, 0.7, GLOW);
        ell(pts[3][0], len + bob + 2, 2.4, 2.4, GLOW);
      }, { line: "5a7fb4", shadow: false });
    }
    // 雫の体
    part(() => {
      const cy = 90 + bob, sq = Math.sin(th) * 1.5;
      area(52, 54 + bob, 112, 118 + bob, (x, y) => {
        const dy = y - cy;
        const w = dy > 0 ? (25 + sq) * Math.sqrt(Math.max(0, 1 - (dy / (22 - sq)) ** 2)) : (25 + sq) * Math.pow(Math.max(0, 1 + dy / 34), 0.62) * (1 - 0.1 * Math.sin(-dy / 34 * Math.PI));
        const dx = x - 82;
        if (Math.abs(dx) > w || w < 0.5) return 0;
        const e = Math.abs(dx) / w;
        let t = 0.62 - dx * 0.009 - dy * 0.006;
        if (e > 0.82 || dy > 17) t += 0.16 * (dx > 0 ? 1 : 0.4) - (dx < 0 ? 0.08 : 0);
        t += Math.sin((dx * 0.12 + dy * 0.2) - th * 2) * 0.06;
        return tone(DROP, t, x, y);
      });
      ell(70, 80 + bob, 3, 7, "f6ffff", 0.5);
      ell(68, 92 + bob, 1.6, 2, "f6ffff");
      const blink = f > 30 && f < 34;
      for (const s of [-1, 1]) {
        const ex = 82 + s * 10, ey = 92 + bob;
        if (blink) curve([[ex - 4, ey], [ex, ey + 2], [ex + 4, ey]], "1f2f5c", 2);
        else { ell(ex, ey, 3.6, 5, "1f2f5c"); ell(ex, ey + 2, 2, 2, "4f78bc"); rect(ex - 2, ey - 3, 2, 3, "ffffff"); dot(ex + 1, ey + 2, "d8f4ff"); }
        ell(ex + s * 6, ey + 7, 3.4, 1.6, "f2a9c4");
      }
      curve([[79, 100 + bob], [82, 102 + bob], [85, 100 + bob]], "1f2f5c", 1);
    }, { line: "2f558e" });
    blit(keep("canopy" + open, () => canopy(open), { line: "3c5590" }));
    // まわりの雨粒
    [[22, 92, 0], [142, 100, 17], [34, 122, 31], [132, 130, 9]].forEach(([x, y, o]) => {
      const u = ((f + o) % 48) / 48, yy = y - 14 + u * 28;
      if (u > 0.88) return;
      part(() => { ell(x, yy, 3, 3, DROP); poly([[x - 2.6, yy - 1], [x, yy - 8], [x + 2.6, yy - 1]], DROP, "h"); dot(x - 1, yy - 1, "ffffff"); }, { shadow: false });
    });
    twinkle(f, 4, 30, 40, 5, "bfefff");
    twinkle(f, 28, 140, 66, 4, "bfefff");
    return end();
  };
})();
return mon_umbrella_jelly_wisp_hi;
},
function(){
const tea_cozy_knitted_dome_hi = (() => {
  // 花柄ニットのポットカバー　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  function spline(p, n) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (n || 8); s++) {
        const t = s / (n || 8), t2 = t * t, t3 = t2 * t, q = [];
        for (let k = 0; k < 2; k++) q.push(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3));
        out.push(q);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function tube(pts, r0, r1, m, n) {
    const p = spline(pts, n || 5), last = p.length - 1, seen = [], flat = typeof m === "string" ? C(m) : 0;
    for (let i = 0; i < last; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * i / last + 0.3, rb = r0 + (r1 - r0) * (i + 1) / last + 0.3, R = Math.max(ra, rb);
      const xa = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 1, Math.max(x0, x0 + dx) + R);
      const ya = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 1, Math.max(y0, y0 + dy) + R);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = ra + (rb - ra) * s, nx = (x - x0 - s * dx) / w, ny = (y - y0 - s * dy) / w, d = nx * nx + ny * ny, k = y * S + x;
          if (d > 1 || d >= near[k]) continue;
          if (near[k] > 1) seen.push(k);
          near[k] = d; nxs[k] = nx; nys[k] = ny;
        }
      }
    }
    for (const k of seen) {
      const x = k % S, y = k / S | 0;
      put(x, y, flat || tone(m, (-0.5 * nxs[k] - 0.6 * nys[k] + 0.62 * Math.sqrt(Math.max(0, 1 - near[k])) + 0.4) / 1.4, x, y));
      near[k] = 2;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) glint(x, y, Math.round(Math.sin(Math.PI * (t + 0.5) / 10) * (r || 5)), c);
  }
  // 立ちのぼる湯気：細くほどける帯
  function steam(x, y, h, f, seed, w) {
    for (let k = 0; k < h; k++) {
      const u = k / h, flow = ((k - f * h / 48 * 2 + seed * 17) % (h / 2) + h / 2) % (h / 2) / (h / 2);
      if (flow > 0.86) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (2 + u * 4);
      const r = (w || 3) * Math.sin(Math.PI * flow / 0.86) * (1 - u * 0.45);
      if (r < 0.6) continue;
      const yy = Math.round(y - k), a = Math.round(sx - r), b = Math.round(sx + r);
      for (let X = a; X <= b; X++) {
        if (u > 0.7 && ((X + yy) & 1)) continue;
        put(X, yy, C(X === a || X === b ? "a9a6c8" : X < sx ? "ffffff" : "dfe3f6"));
      }
    }
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const RED = M("4a0f20 7a1426 a61e2c cc3232 e8503f f67a58", TX.grain);
  const WOOL = M("8c86a0 bdb6c8 e4ddde fbf6ee ffffff", TX.grain);
  const CHINA = M("6e6a92 9a9cc0 c8cee2 eef1f6 ffffff", TX.soft, 1);
  const GOLD = M("7a4a12 b07c20 e0ae3c ffe27a fff6c4", TX.flat, 1);

  // メリヤス編みの目（V字）
  function knit(x, y, t) {
    const col = ((x % 6) + 6) % 6, row = ((y + (col < 3 ? col : 5 - col)) % 5 + 5) % 5;
    if (col === 0) t -= 0.17;
    if (row === 0) t -= 0.14;
    if (row === 2 && (col === 2 || col === 4)) t += 0.14;
    return t;
  }
  const domeW = y => y < 40 || y > 126 ? 0 : y < 96 ? 49 * Math.sqrt(Math.max(0, 1 - ((96 - y) / 56) ** 2)) : 49 + (y - 96) * 0.06;
  const FLOWERS = [[60, 87], [86, 92], [112, 87], [74, 66], [99, 66]];

  const pot = layer(() => {
    tube([[126, 80], [146, 84], [150, 101], [140, 116], [126, 119]], 5.5, 5, CHINA);
    tube([[46, 122], [31, 118], [24, 104], [15, 95]], 8, 4, CHINA);
    ell(15, 95, 4.6, 2.6, GOLD, -0.75);
    ell(15, 95, 2.8, 1.2, "4a3a5c", -0.75);
    ell(84, 130, 46, 14, CHINA);
    curve([[40, 133], [60, 141], [84, 143], [108, 141], [128, 133]], "e0ae3c", 2);
    ell(84, 143, 26, 5, CHINA);
    for (const x of [58, 84, 110]) { ell(x, 136, 2.6, 2.2, "5f7cc0"); dot(x - 5, 137, "7da06a"); dot(x + 5, 137, "7da06a"); }
  });
  const dome = layer(() => {
    area(32, 40, 136, 126, (x, y) => {
      const w = domeW(y), dx = x - 84;
      if (Math.abs(dx) > w) return 0;
      const u = dx / (w || 1);
      let t = 0.66 - u * 0.3 - (y - 80) * 0.0028 + Math.sqrt(1 - u * u) * 0.14 - 0.08;
      // 球面に沿って編み目を寄せる
      const sx = Math.round(Math.asin(Math.max(-1, Math.min(1, u))) * 46);
      t = knit(sx, y, t);
      const belt = y - Math.round(7 * Math.cos(u * 1.4));
      if ((belt >= 100 && belt <= 103) || (belt >= 68 - 14 && belt <= 56)) {
        const z = Math.abs(((sx % 8) + 8) % 8 - 4);
        if ((belt === 100 + (z >> 1)) || belt === 54 + (z >> 1)) return tone(WOOL, t + 0.16, x, y);
      }
      return tone(RED, t, x, y);
    });
    for (const [fx, fy] of FLOWERS) {
      const sx = 84 + (fx - 84);
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * TAU - Math.PI / 2;
        ell(sx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 3.6, 3.6, WOOL);
      }
      ell(sx, fy, 3, 3, GOLD);
      dot(sx - 1, fy - 1, "fff6c4");
      for (const s of [-1, 1]) { ell(sx + s * 10, fy + 7, 3.4, 1.8, "5f9c52", s * 0.6); dot(sx + s * 10, fy + 7, "a5d47c"); }
    }
    // 裾のゴム編み
    area(32, 116, 136, 130, (x, y) => {
      const dx = x - 84, lim = 51 - (y > 127 ? 2 : 0);
      if (Math.abs(dx) > lim || y < 116 || y > 129) return 0;
      const k = ((Math.round(Math.asin(dx / 52) * 52) % 7) + 7) % 7;
      let t = 0.62 - dx * 0.005 + [-0.3, -0.05, 0.14, 0.22, 0.12, 0, -0.12][k];
      if (y < 118) t += 0.16;
      if (y > 126) t -= 0.18;
      return tone(RED, t, x, y);
    });
  });
  const pom = layer(() => {
    ell(84, 30, 15, 14, WOOL);
    for (let i = 0; i < 150; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 150) * 16.5;
      const x = 84 + Math.cos(a) * r, y = 30 + Math.sin(a) * r * 0.94;
      const lit = (x - 84) * 0.6 + (y - 30) < 2;
      line(x, y, x + Math.cos(a) * 2.5, y + Math.sin(a) * 2.5, lit ? (i % 3 ? "ffffff" : "e4ddde") : (i % 3 ? "cdc5d4" : "a79fb8"), 1);
    }
  }, { line: "7d7494" });
  const neck = layer(() => {
    ell(84, 43, 10, 4.5, RED);
    curve([[77, 43], [84, 45], [91, 43]], "f4eee8", 2);
  });

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    begin();
    blit(pot);
    blit(dome);
    blit(neck);
    blit(pom, Math.round(2.6 * Math.sin(th)), Math.round(Math.abs(Math.cos(th)) * -1.4));
    steam(19, 89, 58, f, 1, 4);
    twinkle(f, 12, 49, 72, 4);
    return end();
  };
})();
return tea_cozy_knitted_dome_hi;
},
function(){
const fx_cherry_blade_flurry_hi = (() => {
  // 桜斬りの軌跡　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) glint(x, y, Math.round(Math.sin(Math.PI * (t + 0.5) / 10) * (r || 5)), c);
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const PINK = M("8e1f5c c53478 ee5a9a ff8cbc ffbfda ffe6f0 ffffff", TX.flat);
  const PETAL = M("d0588e f893bc ffbcd6 ffdcea fff8fb", TX.soft);
  // 左上から右下へ走る三重の弧
  const ARCS = [
    { p0: [21, 30], p1: [152, 24], p2: [140, 148], w: 15, lag: 0 },
    { p0: [18, 56], p1: [108, 50], p2: [106, 146], w: 8, lag: 3 },
    { p0: [48, 18], p1: [164, 6], p2: [152, 112], w: 6, lag: 6 }
  ];
  const at = (a, u) => {
    const v = 1 - u;
    return [v * v * a.p0[0] + 2 * u * v * a.p1[0] + u * u * a.p2[0], v * v * a.p0[1] + 2 * u * v * a.p1[1] + u * u * a.p2[1]];
  };
  function slash(a, head, power) {
    const steps = 110, outer = [], inner = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps * head, q = at(a, u), r = at(a, Math.min(1, u + 0.01)), l = at(a, Math.max(0, u - 0.01));
      let nx = -(r[1] - l[1]), ny = r[0] - l[0];
      const d = Math.hypot(nx, ny) || 1;
      nx /= d; ny /= d;
      const s = i / steps, w = a.w * power * Math.pow(Math.sin(Math.PI * Math.pow(s, 1.5) * 0.96 + 0.02), 0.85);
      outer.push([q[0] - nx * w * 0.35, q[1] - ny * w * 0.35]);
      inner.push([q[0] + nx * w * 0.65, q[1] + ny * w * 0.65]);
    }
    for (let i = 0; i < steps; i++) {
      for (let k = 0; k <= 6; k++) {
        const v = k / 6, s = i / steps;
        const x0 = outer[i][0] + (inner[i][0] - outer[i][0]) * v, y0 = outer[i][1] + (inner[i][1] - outer[i][1]) * v;
        const x1 = outer[i + 1][0] + (inner[i + 1][0] - outer[i + 1][0]) * v, y1 = outer[i + 1][1] + (inner[i + 1][1] - outer[i + 1][1]) * v;
        const t = [1, 0.96, 0.8, 0.62, 0.46, 0.34, 0.2][k] - (1 - s) * 0.34;
        line(x0, y0, x1, y1, PINK.r[Math.max(0, Math.min(PINK.r.length - 1, Math.round(t * (PINK.r.length - 1))))], 2);
      }
    }
  }
  function petal(x, y, r, a, flip) {
    const ca = Math.cos(a), sa = Math.sin(a), sq = 0.35 + 0.65 * Math.abs(Math.cos(flip));
    const P = [[-1, 0], [-0.45, -0.68], [0.35, -0.72], [1, -0.34], [0.66, 0], [1, 0.34], [0.35, 0.72], [-0.45, 0.68]]
      .map(([u, v]) => [x + (u * ca - v * sq * sa) * r, y + (u * sa + v * sq * ca) * r]);
    poly(P, PETAL, "d", Math.cos(flip) > 0 ? 0.06 : -0.14);
    line(x - ca * r * 0.8, y - sa * r * 0.8, x - ca * r * 0.2, y - sa * r * 0.2, "d4508c", 1);
  }

  return function(frame = 0) {
    const f = frame % 48, t = (f + 20) % 48;
    begin();
    for (let i = ARCS.length - 1; i >= 0; i--) {
      const a = ARCS[i], k = t - a.lag;
      let head = 1, power = 1;
      if (k >= 0 && k < 9) { head = 0.25 + 0.75 * Math.sin(k / 9 * Math.PI / 2); power = 1.15; }
      else if (k >= 9 && k < 22) power = 1.05 - (k - 9) * 0.012;
      else if (k >= 22) power = Math.max(0.28, 0.9 - (k - 22) * 0.04);
      else power = 0.28;
      part(() => slash(a, head, power), { line: "7a1a55", shadow: false });
      if (k >= 0 && k < 12) { const q = at(a, head); glint(q[0], q[1], Math.round(9 - k * 0.6 - i), "ffd2e8"); }
    }
    for (let i = 0; i < 17; i++) {
      const u = ((f + i * 17) % 48) / 48, a = ARCS[i % 3], base = at(a, 0.1 + (i * 0.0556) % 0.86);
      const x = base[0] + Math.sin(u * TAU + i) * 5 - 10 + u * 17 + ((i * 7) % 11) - 5;
      const y = base[1] - 12 + u * 25 + ((i * 5) % 13) - 6;
      const r = (5.5 + (i % 4) * 1.3) * Math.min(1, Math.sin(Math.PI * u) * 2.2);
      if (r > 1.8) part(() => petal(Math.max(19, Math.min(148, x)), Math.max(16, Math.min(148, y)), r, u * TAU * (i % 2 ? 1 : -1) + i, u * TAU * 2 + i), { line: "8e2a62", shadow: false });
    }
    twinkle(f, 30, 36, 26, 6, "ffd2e8");
    twinkle(f, 6, 128, 136, 5, "ffd2e8");
    return end();
  };
})();
return fx_cherry_blade_flurry_hi;
},
function(){
const octopus_beak_mouth_hi = (() => {
  // タコのくちばしと吸盤　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  function spline(p, n) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (n || 8); s++) {
        const t = s / (n || 8), t2 = t * t, t3 = t2 * t, q = [];
        for (let k = 0; k < 2; k++) q.push(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3));
        out.push(q);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function tube(pts, r0, r1, m, n) {
    const p = spline(pts, n || 5), last = p.length - 1, seen = [], flat = typeof m === "string" ? C(m) : 0;
    for (let i = 0; i < last; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * i / last + 0.3, rb = r0 + (r1 - r0) * (i + 1) / last + 0.3, R = Math.max(ra, rb);
      const xa = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 1, Math.max(x0, x0 + dx) + R);
      const ya = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 1, Math.max(y0, y0 + dy) + R);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = ra + (rb - ra) * s, nx = (x - x0 - s * dx) / w, ny = (y - y0 - s * dy) / w, d = nx * nx + ny * ny, k = y * S + x;
          if (d > 1 || d >= near[k]) continue;
          if (near[k] > 1) seen.push(k);
          near[k] = d; nxs[k] = nx; nys[k] = ny;
        }
      }
    }
    for (const k of seen) {
      const x = k % S, y = k / S | 0;
      put(x, y, flat || tone(m, (-0.5 * nxs[k] - 0.6 * nys[k] + 0.62 * Math.sqrt(Math.max(0, 1 - near[k])) + 0.4) / 1.4, x, y));
      near[k] = 2;
    }
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) glint(x, y, Math.round(Math.sin(Math.PI * (t + 0.5) / 10) * (r || 5)), c);
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const SKIN = M("6e2440 9c3a50 c45a62 e27c74 f49e8a fdc2a6", TX.speck);
  const CUP = M("9c4652 d27a78 f2a898 ffd2bc fff0e0", TX.soft, 1);
  const BEAK = M("12090c 2a1512 4a2618 70401f a0682e d09a50", TX.brush, 1);
  const LIP = M("521830 82283e b04452 da6a68 f49a88", TX.soft);
  const cx = 82, cy = 82;

  const disc = layer(() => {
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.2, c = Math.cos(a), s = Math.sin(a);
      tube([[cx + c * 20, cy + s * 20], [cx + c * 46, cy + s * 46], [cx + c * 62 - s * 9, cy + s * 62 + c * 9]], 16, 4, SKIN);
    }
    ell(cx, cy, 45, 45, SKIN);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.2 + TAU / 16, c = Math.cos(a), s = Math.sin(a);
      curve([[cx + c * 24, cy + s * 24], [cx + c * 36 + s * 2, cy + s * 36 - c * 2], [cx + c * 45, cy + s * 45]], "9c3a50", 2);
    }
    for (let i = 0; i < 260; i++) {
      const a = i * 2.39996, r = 20 + Math.sqrt(i / 260) * 27;
      if (i % 3 === 0) dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, i % 2 ? "fdc2a6" : "a84458");
    }
  });
  function cup(x, y, r, a) {
    ell(x, y, r, r * 0.88, CUP, a);
    ell(x, y, r * 0.66, r * 0.56, "a8525a", a);
    ell(x + 0.6, y + 0.8, r * 0.46, r * 0.38, "e79a90", a);
    ell(x - 0.4, y - 0.2, r * 0.3, r * 0.24, "6c2a3c", a);
    if (r > 4) for (let k = 0; k < 10; k++) {
      const q = k / 10 * TAU;
      dot(x + Math.cos(q) * r * 0.78, y + Math.sin(q) * r * 0.7, "c4706e");
    }
    dot(x - r * 0.55, y - r * 0.55, "ffffff");
  }

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    begin();
    blit(disc);
    // 吸盤は外へ向かって波打つ
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.2, c = Math.cos(a), s = Math.sin(a);
      [[31, 8.4, 0], [46, 6.6, 1], [57.5, 4.6, 2], [65, 2.8, 3]].forEach(([d, r, j]) => {
        const w = Math.sin(th * 2 - j * 1.2 + k * 0.4);
        const side = j === 3 ? 7 : j === 2 ? 3.5 : 0;
        part(() => cup(cx + c * (d + w * 1.6) - s * (side + w), cy + s * (d + w * 1.6) + c * (side + w), r + w * 0.5, a + Math.PI / 2), { line: "6e2440" });
      });
    }
    const open = Math.pow(Math.max(0, Math.sin(th * 2)), 0.7);
    part(() => {
      ell(cx, cy, 22, 22, LIP);
      for (let k = 0; k < 18; k++) {
        const a = k / 18 * TAU;
        line(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, cx + Math.cos(a) * (20 + open), cy + Math.sin(a) * (20 + open), "82283e", 1);
      }
      ell(cx, cy, 15 + open, 15 + open, "2c0a18");
    }, { line: "521830" });
    const g = Math.round(open * 5);
    part(() => {
      const y = cy + 2 + g;
      poly([[cx - 11, y - 1], [cx - 5, y + 2], [cx, y - 3], [cx + 5, y + 2], [cx + 11, y - 1], [cx + 8, y + 8], [cx, y + 12], [cx - 8, y + 8]], BEAK, "h", -0.06);
      curve([[cx - 7, y + 6], [cx, y + 9], [cx + 7, y + 6]], "a0682e", 1);
    }, { line: "0c0508" });
    part(() => {
      const y = cy - g;
      poly([[cx - 12, y - 4], [cx - 8, y - 11], [cx, y - 14], [cx + 8, y - 11], [cx + 12, y - 4], [cx + 6, y - 2], [cx + 3, y + 3], [cx, y + 8], [cx - 3, y + 3], [cx - 6, y - 2]], BEAK, "h", 0.08);
      curve([[cx - 7, y - 8], [cx - 3, y - 11], [cx + 2, y - 11]], "d09a50", 2);
      dot(cx - 8, y - 6, "ffe0a8");
      line(cx, y - 2, cx, y + 5, "2a1512", 1);
    }, { line: "0c0508" });
    twinkle(f, 8, 58, 54, 4);
    return end();
  };
})();
return octopus_beak_mouth_hi;
},
function(){
const orthopedic_sling_boot_hi = (() => {
  // 医療用の歩行ブーツ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  function spline(p, n) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (n || 8); s++) {
        const t = s / (n || 8), t2 = t * t, t3 = t2 * t, q = [];
        for (let k = 0; k < 2; k++) q.push(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3));
        out.push(q);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function rect(x, y, w, h, c) { const col = C(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col); }

  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 部品を(px,py)中心に回転して貼る（画素は最近傍）
  function stamp(L) {
    const b = new Uint32Array(N);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    const add = (i, c) => { b[i] = c; const x = i % S, y = i / S | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
    L.oi.forEach((i, k) => add(i, L.oc[k]));
    L.idx.forEach((i, k) => add(i, L.col[k]));
    return { b, x0, y0, x1, y1 };
  }
  function turn(s, a, px, py, dx, dy) {
    const ca = Math.cos(a), sa = Math.sin(a), mx = dx || 0, my = dy || 0;
    let lx = S, ly = S, hx = 0, hy = 0;
    for (const [x, y] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const X = px + (x - px) * ca - (y - py) * sa + mx, Y = py + (x - px) * sa + (y - py) * ca + my;
      lx = Math.min(lx, X); ly = Math.min(ly, Y); hx = Math.max(hx, X); hy = Math.max(hy, Y);
    }
    for (let y = Math.max(1, Math.floor(ly)); y <= Math.min(S - 2, Math.ceil(hy)); y++) {
      for (let x = Math.max(1, Math.floor(lx)); x <= Math.min(S - 2, Math.ceil(hx)); x++) {
        const ux = x - mx - px, uy = y - my - py;
        const sx = Math.round(px + ux * ca + uy * sa), sy = Math.round(py - ux * sa + uy * ca);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && s.b[sy * S + sx]) G[y * S + x] = s.b[sy * S + sx];
      }
    }
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) glint(x, y, Math.round(Math.sin(Math.PI * (t + 0.5) / 10) * (r || 5)), c);
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const NAVY = M("0d1230 18224a 263468 394c88 5470ac 809cd0", TX.weave);
  const PAD = M("3a3d52 575c74 7c8298 a8aec0 d0d5e0", TX.grain);
  const STRAP = M("0e0e18 1c1d2c 2e3044 474a62 6a6e88", TX.weave);
  const SOLE = M("14131c 25242f 3a3945 565562 787784", TX.grain);
  const STEEL = M("4a5068 7c849c b4bccc e8edf4 ffffff", TX.brush, 1);

  const boot = layer(() => {
    part(() => {
      poly([[50, 24], [88, 22], [92, 34], [52, 37]], PAD, "h");
      for (let x = 54; x < 90; x += 4) line(x, 26, x + 1, 33, "575c74", 1);
    });
    part(() => {
      // ライナー（足先の開口部まで）
      poly([[49, 33], [92, 31], [96, 82], [112, 96], [140, 102], [146, 112], [142, 124], [52, 126], [46, 102]], PAD, "d");
      for (const [x, y] of [[132, 108], [138, 113], [134, 119]]) { ell(x, y, 5, 4, "d8b9a8"); ell(x - 1, y - 1, 3, 2, "f4ddd0"); }
    });
    part(() => {
      poly([[48, 42], [86, 40], [90, 80], [98, 94], [126, 102], [128, 124], [60, 130], [44, 112], [45, 80]], NAVY, "h", -0.02);
      curve([[56, 46], [55, 80], [58, 100], [66, 112], [88, 116], [122, 112]], "0d1230", 2);
      curve([[58, 46], [57, 80], [60, 99], [68, 110], [88, 114], [122, 110]], "5470ac", 1);
      ell(66, 106, 10, 10, STEEL);
      ell(66, 106, 5, 5, NAVY);
      ell(66, 106, 2, 2, STEEL);
      for (let y = 50; y < 92; y += 8) { ell(51, y, 1.6, 1.6, STEEL); }
      for (let x = 92; x < 122; x += 7) rect(x, 119, 4, 2, "0d1230");
    });
    // 三本のマジック帯
    [[43, 48, 50], [42, 70, 53], [0, 0, 0]].forEach(([x, y, w], i) => {
      part(() => {
        const p = i < 2 ? [[x, y], [x + w * 0.5, y - 2], [x + w, y - 1], [x + w + 1, y + 11], [x + w * 0.5, y + 12], [x + 1, y + 13]] : [[86, 90], [96, 87], [118, 118], [105, 125]];
        poly(p, STRAP, i < 2 ? "h" : "d", 0.04);
        if (i < 2) {
          line(x + 3, y + 2, x + w - 3, y + 1, "6a6e88", 1);
          line(x + 3, y + 10, x + w - 3, y + 9, "474a62", 1);
          for (let k = x + 5; k < x + w - 14; k += 4) dot(k, y + 6, "6a6e88");
          poly([[x + w - 13, y + 1], [x + w + 3, y], [x + w + 4, y + 10], [x + w - 13, y + 11]], NAVY, "d", 0.14);
          line(x + w - 10, y + 5, x + w, y + 4, "e8edf4", 2);
          rect(x - 2, y + 2, 6, 9, "7c849c"); rect(x - 1, y + 3, 4, 2, "e8edf4"); rect(x, y + 6, 2, 3, "1c1d2c");
        } else {
          line(91, 92, 110, 118, "6a6e88", 1);
          line(96, 92, 114, 116, "474a62", 1);
        }
      });
    });
    part(() => {
      // 舟底の厚いソール
      poly([[42, 114], [50, 122], [86, 126], [130, 120], [148, 110], [152, 118], [146, 128], [128, 138], [92, 143], [58, 140], [44, 132]], SOLE, "v", 0.04);
      curve([[45, 124], [62, 131], [92, 133], [126, 128], [149, 116]], "787784", 2);
      curve([[46, 127], [62, 134], [92, 136], [126, 131], [148, 120]], "14131c", 1);
      for (let x = 54; x < 138; x += 9) {
        const y = 141 - Math.pow((x - 94) / 17, 2) * 1.6;
        line(x, y - 4, x + 2, y + 1, "14131c", 2);
      }
    });
  }, { shadow: false });
  const whole = stamp(boot);

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    begin();
    const a = Math.sin(th) * 0.09;
    turn(whole, a, 92, 138, Math.round(Math.sin(th) * 4) - 14 + 5, -3);
    // 接地の衝撃を示す短い線
    const hit = Math.abs(Math.sin(th));
    if (hit > 0.55) {
      const s = Math.sin(th) > 0 ? 1 : -1, x = 82 + s * 52, len = Math.round((hit - 0.55) * 16);
      for (let k = 0; k < 3; k++) line(x + s * k * 4, 146 - k * 5, x + s * (k * 4 + len), 147 - k * 7, "8a92b4", 2);
    }
    twinkle(f, 10, 62, 52, 4, "cfe0ff");
    return end();
  };
})();
return orthopedic_sling_boot_hi;
}
]);
