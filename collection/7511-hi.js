window.pixelBatch("7511-hi",[
function(){
const salt_marsh_creek_bend_hi = (() => {
  // 紅色の塩生植物が縁取る蛇行干潟水路　12fps・48コマ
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

  const MUD = R("#160a08 #2c1810 #4a2a18 #6c4222 #8c5c30 #b08450");
  const SOIL = R("#3c3c24 #5c5830 #7c743c #9c944c #bcb460 #dcd488");
  const SAND = R("#6c4c30 #9c7848 #c4a468 #e4cc90 #f8ecbc");
  const WATER = R("#061440 #0c2460 #123a8c #1c58b4 #2c7cd4 #54a8ec #a4dcfc");
  const PINK = R("#3c0420 #6c0c28 #a81838 #dc3448 #fc6c70 #ffb0a4");
  const GREEN = R("#06281c #105028 #1c7834 #34a848 #74d85c #c4f890");
  const outline = [];
  for (let i = 0; i < 72; i++) {
    const a = i / 72 * TAU, r = 1 + Math.sin(a * 5 + 1) * 0.035 + Math.sin(a * 3) * 0.03 + (H(i, 4) - 0.5) * 0.02;
    outline.push([82 + Math.cos(a) * 68 * r, 72 + Math.sin(a) * 55 * r]);
  }
  const course = s => [82 + Math.sin(s * TAU + 0.25) * 34 * (1 - 0.15 * s) + (s - 0.5) * 6, 19 + s * 105];
  const width = s => 8 + s * 10;
  // 水路の各画素に流れ方向の位置と中心からの距離を持たせる
  const wet = [], bank = [];
  {
    const best = new Float32Array(N).fill(99), at = new Float32Array(N);
    for (let i = 0; i <= 200; i++) {
      const s = i / 200, p = course(s), w = width(s), m = w + 8;
      for (let y = Math.max(3, Math.floor(p[1] - m)); y <= Math.min(S - 4, p[1] + m); y++)
        for (let x = Math.max(3, Math.floor(p[0] - m)); x <= Math.min(S - 4, p[0] + m); x++) {
          const d = Math.hypot(x - p[0], (y - p[1]) * 1.35) - w, j = y * S + x;
          if (d < best[j]) { best[j] = d; at[j] = s; }
        }
    }
    for (let j = 0; j < N; j++) {
      const x = j % S, y = (j / S) | 0, d = best[j];
      if (d >= 7 || !inside(outline, x, y)) continue;
      if (d > -1.3) {
        const c = d > 3.5 ? T(SAND, 0.62 - (d - 3.5) * 0.08 + (H(x, y) - 0.5) * 0.4, x, y)
          : d > 0 ? T(MUD, 0.62 - d * 0.1 + (NZ(x * 0.4, y * 0.4) - 0.5) * 0.3, x, y) : C("#a4dcfc");
        bank.push([j, c]);
      } else wet.push([x, y, d, at[j] * TAU * 9 + d * 0.45, 0.18 - d * 0.035]);
    }
  }
  function tuft(x, y, ramp, sway, seed) {
    part(() => {
      ell(x, y + 2, 9, 3.4, ramp[2]);
      for (let k = -4; k <= 4; k++) {
        const h = 13 - Math.abs(k) * 1.6 + H(k, seed) * 4;
        const bx = x + k * 2, tx = x + k * 3 + sway, ty = y + 2 - h;
        rod(bx, y + 1, tx, ty, 1.8, 1, ramp);
        for (let j = 0.35; j < 0.95; j += 0.3) bead(bx + (tx - bx) * j + (k + seed & 1 ? 1.6 : -1.6), y + 1 + (ty - y - 1) * j, 1.5, 1.5, ramp);
        px(tx, ty - 1, ramp[ramp.length - 1]);
      }
    }, "#24101c", 3);
  }
  function land() {
    part(() => {
      for (let d = 21; d >= 1; d--) {
        poly(outline.map(p => [p[0], p[1] + d]), (x, y) => {
          const layer = d > 14 ? 0.16 : d > 6 ? 0.34 : 0.52;
          return T(MUD, layer - (x - 82) / 380 + (NZ(x * 0.24, y * 0.3) - 0.5) * 0.36, x, y);
        });
      }
      for (let i = 0; i < 46; i++) {
        const x = 20 + (i * 47) % 125, y = 72 + 55 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 82) / 68, 2))) + 5 + (i * 7) % 12;
        bead(x, y, 1.6 + H(i, 1) * 1.8, 1.2 + H(i, 2), i % 3 ? MUD : SAND);
      }
    }, "#100404");
    part(() => poly(outline, (x, y) => T(SOIL, 0.74 - (x + y) / 700 + (NZ(x * 0.16, y * 0.16) - 0.5) * 0.55 + (NZ(x * 0.8, y * 0.35) - 0.5) * 0.3, x, y)), "#24200c");
    // 草むら
    for (let i = 0; i < 240; i++) {
      const x = 17 + H(i, 9) * 130, y = 22 + H(9, i) * 100;
      if (!inside(outline, x, y)) continue;
      line(x, y, x - 1, y - 2 - H(i, i) * 2, i % 3 ? "#5c5830" : "#dcd488");
      px(x + 1, y - 1, "#9c944c");
    }
  }
  function paint(t) {
    const ph = t / 48 * TAU;
    still("land", land);
    // 水面。流れに沿って波紋が進む
    for (const [j, c] of bank) g[j] = c;
    for (const [x, y, d, phase, base] of wet) {
      const wave = Math.sin(phase - ph * 3);
      g[y * S + x] = T(WATER, base + wave * 0.09 + (wave > 0.9 && d < -3 ? 0.26 : 0), x, y);
    }
    for (let i = 0; i < 12; i++) {
      const s = (i / 12 + t / 48 / 4) % 1, p = course(s), off = Math.sin(i * 2.6) * width(s) * 0.45;
      const x = Math.round(p[0] + off), y = Math.round(p[1]);
      if (y > 120) continue;
      line(x - 4, y, x - 2, y - 1, "#e4f8ff");
      line(x - 1, y - 1, x + 2, y - 1, "#ffffff");
      line(x + 3, y - 1, x + 5, y, "#e4f8ff");
      line(x - 2, y + 2, x + 3, y + 2, "#54a8ec");
    }
    for (const [x, y, rx] of [[104, 112, 6], [45, 66, 5], [124, 54, 5.5], [57, 30, 4]]) {
      part(() => bead(x, y, rx, rx * 0.65, R("#4c4450 #7c7480 #aca4a8 #d8d0cc #fcf8f0")), "#2c1c18", 3);
    }
    const tufts = [[56, 36, PINK], [36, 54, GREEN], [62, 57, PINK], [130, 40, PINK], [137, 66, GREEN], [31, 82, PINK],
      [119, 81, PINK], [131, 98, GREEN], [101, 98, PINK], [46, 115, GREEN], [116, 116, PINK], [112, 36, GREEN], [33, 101, GREEN], [66, 119, PINK]];
    tufts.sort((a, b) => a[1] - b[1]).forEach(([x, y, c], i) => {
      const sway = Math.round(Math.sin(ph * 2 + i * 0.9) * 1.6);
      still("tuft" + i + "s" + sway, () => tuft(x, y, c, sway, i));
    });
    // 小さな蟹
    const cx = 105 + Math.round(Math.sin(ph) * 5), cy = 69, step = t % 6 < 3 ? 1 : 0;
    part(() => {
      for (const d of [-1, 1]) {
        for (let k = 0; k < 3; k++) line(cx + d * 4, cy + k - 1, cx + d * (9 - k), cy + 1 + k * 2 + (k + step) % 2, "#d85c10", 1);
        line(cx + d * 5, cy - 2, cx + d * 8, cy - 5, "#ff8c28", 2);
        bead(cx + d * 9, cy - 6 - step, 2.6, 2.4, R("#a83c08 #ff7c20 #ffc070"));
      }
      bead(cx, cy, 6, 4.2, R("#8c2c04 #d85c10 #ff8c28 #ffc070 #ffe8c0"));
    }, "#3c1000", 3);
    for (const d of [-2, 2]) { rect(cx + d - 1, cy - 6, 2, 3, "#ff8c28"); rect(cx + d - 1, cy - 7, 2, 2, "#14080c"); }
    twinkle(t, 3, 68, 46, 8, "#9fe4ff", "#123a8c");
    twinkle(t, 19, 96, 77, 9, "#9fe4ff", "#123a8c");
    twinkle(t, 35, 72, 107, 8, "#9fe4ff", "#123a8c");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return salt_marsh_creek_bend_hi;
},
function(){
const bg_observatory_dome_open_hi = (() => {
  // 丸い天蓋が開いて星空を望む天文台内部　12fps・48コマ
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

  const WALL = R("#08061a #120f2c #1e1a40 #2e2a58 #443e74 #625c94 #8c86bc");
  const SKY = R("#04061c #0a0e34 #121c54 #1e2e74 #304894 #4a68b0");
  const BRASS = R("#3c2004 #6c3c08 #a86c10 #dca424 #ffd850 #fff6b8");
  const TUBE = R("#141c38 #28345c #465888 #6c84b4 #9cb4d8 #d0e0f4 #ffffff");
  const WOOD = R("#10060a #24100c #3c1c10 #5c2c14 #84441c #ac6428");
  const dome = [[14, 147], [14, 76]];
  for (let i = 0; i <= 40; i++) {
    const a = Math.PI + i / 40 * Math.PI;
    dome.push([82 + Math.cos(a) * 68, 76 + Math.sin(a) * 62]);
  }
  dome.push([150, 76], [150, 147]);
  const slit = [[46, 118], [50, 62], [58, 34], [70, 19], [98, 17], [106, 34], [114, 62], [118, 118]];
  function room() {
    part(() => poly(dome, (x, y) => {
      // 天蓋の放射状の板と鋲
      const a = Math.atan2(y - 100, x - 82), d = Math.hypot(x - 82, y - 100);
      const rib = ((a * 8.5 / Math.PI) % 1 + 1) % 1;
      let l = 0.42 - (x - 82) / 420 - (y - 70) / 500;
      if (rib < 0.07) l += 0.24;
      else if (rib < 0.14) l -= 0.2;
      if (Math.abs(d - 74) < 1.2) l += 0.2;
      return T(WALL, l + (H(x, y) - 0.5) * 0.06, x, y);
    }), "#020108");
    for (let i = 0; i < 22; i++) {
      const a = Math.PI + (i + 0.5) / 22 * Math.PI;
      const x = 82 + Math.cos(a) * 63, y = 76 + Math.sin(a) * 57;
      bead(x, y, 1.6, 1.6, WALL); px(x - 1, y - 1, "#c4c0e8");
    }
  }
  const sky = [];
  for (let y = 17; y < 119; y++)
    for (let x = 46; x < 119; x++)
      if (inside(slit, x, y)) {
        const neb = NZ(x * 0.07 + y * 0.03, y * 0.09) + NZ(x * 0.2, y * 0.2) * 0.35;
        const band = Math.max(0, 1 - Math.abs((x - 60) * 0.8 + (y - 20) * 0.55 - 28) / 26);
        const l = 0.1 + (y - 17) / 300 + band * neb * 0.5;
        const c = band * neb > 0.62 && BAYER[(y & 3) << 2 | (x & 3)] < 7 ? C("#6c4c9c") : T(SKY, l, x, y);
        sky.push([y * S + x, c]);
      }
  function frame() {
    // 開口部の縁
    part(() => {
      for (let i = 0; i < slit.length - 1; i++) rod(slit[i][0], slit[i][1], slit[i + 1][0], slit[i + 1][1], 3.2, 3.2, WALL);
      rod(46, 118, 118, 118, 3, 3, WALL);
    }, "#04020c");
    for (let i = 1; i < slit.length - 1; i++) { bead(slit[i][0], slit[i][1], 2, 2, BRASS); }
    // 回廊の手すりと床
    part(() => box(14, 120, 137, 6, BRASS, null, 0.45, 0.3), "#10060a", 4);
    part(() => rect(14, 126, 137, 22, (x, y) => {
      const plank = (y - 126) % 7 === 0 ? -0.3 : 0, seam = (x + ((y - 126) / 7 | 0) * 23) % 34 === 0 ? -0.3 : 0;
      return T(WOOD, 0.55 - (y - 126) / 60 + plank + seam + (NZ(x * 0.08, y * 0.6) - 0.5) * 0.3 + Math.max(0, 0.3 - Math.hypot(x - 136, y - 132) / 90), x, y);
    }), "#08020a");
    for (let x = 20; x < 150; x += 16) part(() => rod(x, 108, x, 122, 1.6, 1.6, BRASS), "#10060a");
    part(() => rod(15, 108, 149, 108, 2.4, 2.4, BRASS), "#10060a");
  }
  function scope() {
    // 支柱
    part(() => slab([[62, 147], [68, 130], [74, 96], [90, 96], [96, 130], [102, 147]], TUBE, null, 0.4, 0.55), "#06081a", 4);
    for (const y of [112, 128]) line(72, y, 92, y, "#28345c", 2);
    part(() => box(58, 143, 48, 6, BRASS, null, 0.4, 0.3), "#10060a");
    // 鏡筒
    part(() => {
      rod(52, 112, 70, 101, 7, 8, TUBE);
      rod(68, 102, 118, 56, 11, 13, TUBE);
      rod(114, 60, 127, 48, 15, 15, TUBE);
    }, "#06081a", 5);
    for (const [x, y, r] of [[72, 98, 12], [96, 76, 13], [114, 59, 16]]) {
      part(() => rod(x - r * 0.68, y - r * 0.74, x + r * 0.68, y + r * 0.74, 3, 3, BRASS), "#2c1404");
    }
    part(() => ell(128, 47, 6, 15, lin(TUBE, 120, 34, 134, 62), 0.77), "#06081a");
    part(() => ell(129, 46, 3.6, 11, lin(R("#1c3c8c #3c7cd4 #9cd4fc #ffffff"), 122, 36, 134, 56), 0.77), "#141c38");
    part(() => rod(50, 113, 40, 119, 4.5, 4, BRASS), "#10060a");
    part(() => rod(78, 84, 102, 62, 3.4, 3.4, BRASS), "#10060a", 3);
    part(() => bead(83, 98, 9, 9, BRASS), "#2c1404", 4);
    part(() => bead(83, 98, 4, 4, TUBE), "#2c1404");
  }
  const STARS = [];
  for (let i = 0; i < 90; i++) {
    const x = Math.round(48 + H(i, 21) * 69), y = Math.round(20 + H(21, i) * 94);
    if (inside(slit, x - 3, y) && inside(slit, x + 3, y)) STARS.push([x, y, i]);
  }
  function paint(t) {
    const ph = t / 48 * TAU;
    still("room", room);
    for (const [j, c] of sky) g[j] = c;
    for (const [x, y, i] of STARS) {
      const w = Math.sin(ph * (2 + i % 3) + i * 1.7);
      px(x, y, w > 0.3 ? "#ffffff" : w > -0.5 ? "#a4c4fc" : "#4a68b0");
      if (i % 9 === 0 && w > 0.3) { px(x - 1, y, "#a4c4fc"); px(x + 1, y, "#a4c4fc"); px(x, y - 1, "#a4c4fc"); px(x, y + 1, "#a4c4fc"); }
    }
    // 三日月
    ell(68, 42, 9, 9, (x, y) => Math.hypot(x - 72, y - 39) > 8.4 ? T(BRASS, 1.05 - Math.hypot(x - 62, y - 46) / 30, x, y) : 0);
    // 流れ星
    if (t >= 12 && t < 30) {
      const k = (t - 12) / 18, x = 104 - k * 48, y = 34 + k * 36;
      for (let i = 0; i < 26; i++) {
        const xx = x + i * 0.8, yy = y - i * 0.6;
        if (inside(slit, xx, yy) && (i < 16 || i % 2)) px(xx, yy, i < 4 ? "#ffffff" : i < 14 ? "#cce4ff" : "#6c8cd0");
      }
      if (inside(slit, x - 3, y)) spark(x, y, 4, "#cce4ff");
    }
    spark(100, 30, 4 + 2 * Math.sin(ph * 3), "#a4c4fc");
    spark(56, 80, 3.5 + 2 * Math.sin(ph * 2 + 2), "#fff6b8");
    still("frame", frame);
    still("scope", scope);
    // ランタン
    const glow = Math.sin(ph * 4), lx = 132, ly = 134;
    ell(lx, ly, 14 + glow, 13 + glow, (x, y) => {
      const d = Math.hypot(x - lx, y - ly);
      return d > 8 && (x + y) % 2 === 0 && BAYER[(y & 3) << 2 | (x & 3)] > d - 6 ? "#c87818" : 0;
    });
    part(() => {
      box(lx - 7, ly - 8, 15, 18, R("#a84c04 #f89c14 #ffd850 #fff6b8"), null, 0.6 + glow * 0.08, 0.5);
      box(lx - 9, ly - 12, 19, 4, BRASS, null, 0.45, 0.3);
      box(lx - 9, ly + 10, 19, 4, BRASS, null, 0.35, 0.3);
      rect(lx - 2, ly - 16, 5, 4, "#6c3c08");
      line(lx, ly - 7, lx, ly + 9, "#6c3c08");
    }, "#1c0a04", 3);
    ell(lx - 3, ly + 2, 1.6, 3 + glow, "#ffffff");
    twinkle(t, 6, 128, 47, 10, "#9cd4fc", "#141c38");
    twinkle(t, 28, 83, 98, 8, "#ffd850", "#3c2004");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_observatory_dome_open_hi;
},
function(){
const ui_game_alchemy_flask_hi = (() => {
  // 色液が混ざり光を放つ調合レシピボタンUI　12fps・48コマ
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

  const BLUE = R("#08103c #142468 #1e3c9c #2c60cc #4c90ec #8cc4fc #d4ecff");
  const GOLD = R("#3c1c04 #6c3c08 #a86c10 #dca424 #ffd850 #fff098 #ffffe0");
  const NIGHT = R("#06041a #0c0a2c #16124a #241c6c #343090");
  const LIQ = R("#043420 #086034 #109448 #24c45c #5cec74 #b0fc9c #f0ffd8");
  const GLASS = R("#3c5c9c #6c94c8 #a4c8ec #d4ecfc #ffffff");
  function panel() {
    const oct = (m, c) => [[m + c, m], [164 - m - c, m], [164 - m, m + c], [164 - m, 164 - m - c], [164 - m - c, 164 - m], [m + c, 164 - m], [m, 164 - m - c], [m, m + c]];
    part(() => slab(oct(11, 9), GOLD, null, 0.55, 0.5), "#14080c");
    part(() => slab(oct(15, 7), BLUE, (x, y) => (NZ(x * 0.11, y * 0.11) - 0.5) * 0.22, 0.48, 0.55), "#14080c");
    part(() => slab(oct(23, 5), GOLD, null, 0.45, 0.4), "#08103c");
    part(() => poly(oct(26, 4), (x, y) => {
      const d = Math.hypot(x - 82, y - 94), a = Math.atan2(y - 94, x - 82);
      const ray = Math.sin(a * 12) > 0.55 && d > 34 ? 0.1 : 0;
      const ring = Math.abs(d - 50) < 0.8 || Math.abs(d - 45) < 0.5 ? 0.3 : 0;
      return T(NIGHT, 0.78 - d / 110 + ray + ring, x, y);
    }), "#08103c");
    // 辺の中央と四隅の宝石
    for (const [x, y] of [[82, 19], [82, 145], [19, 82], [145, 82]]) {
      part(() => { poly([[x, y - 7], [x + 7, y], [x, y + 7], [x - 7, y]], GOLD[9]); }, "#14080c");
      part(() => slab([[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]], R("#7c0c34 #d42c54 #ff6c84 #ffd0d8"), null, 0.55, 0.7), "#3c1c04");
    }
    for (const [x, y] of [[19, 19], [145, 19], [19, 145], [145, 145]]) {
      part(() => bead(x, y, 9, 9, GOLD), "#14080c", 3);
      part(() => slab([[x - 3, y - 5], [x + 3, y - 5], [x + 6, y], [x + 3, y + 5], [x - 3, y + 5], [x - 6, y]], BLUE, null, 0.7, 0.8), "#3c1c04");
      px(x - 2, y - 2, "#ffffff"); px(x - 1, y - 2, "#ffffff");
    }
  }
  const CY = 98, RAD = 35;
  function paint(t) {
    const ph = t / 48 * TAU;
    still("panel", panel);
    const tilt = Math.round(Math.sin(ph) * 2.4);
    const cx = 82, nx = cx + tilt;
    // 影
    ell(cx, 137, 26, 4, "#06041a");
    // ガラスの胴と首
    part(() => {
      poly([[nx - 10, 48], [nx + 10, 48], [cx + 11 + tilt * 0.4, 68], [cx - 11 + tilt * 0.4, 68]], lin(GLASS, 60, 40, 120, 90));
      ell(cx, CY, RAD, RAD, (x, y) => {
        const d = Math.hypot(x - cx, y - CY) / RAD;
        return d > 0.9 ? T(GLASS, 0.75 - (x - cx) / 90 - (y - CY) / 110, x, y) : T(NIGHT, 0.75 - d * 0.3, x, y);
      });
    }, "#c4e4fc");
    // 液体
    const surf = x => 90 + Math.sin(x * 0.13 + ph * 2) * 2.2 + (x - cx) * Math.cos(ph) * 0.09;
    ell(cx, CY, RAD - 4, RAD - 4, (x, y) => {
      const top = surf(x);
      if (y < top) return 0;
      if (y < top + 2) return "#e4ffc8";
      if (y < top + 5) return T(LIQ, 0.72, x, y);
      const u = (x - cx) / RAD, v = (y - CY) / RAD;
      const swirl = NZ(x * 0.09 + Math.cos(ph) * 1.5, y * 0.11 + Math.sin(ph) * 1.5);
      return T(LIQ, 0.62 - u * 0.24 - v * 0.36 + (swirl - 0.5) * 0.45 + (u * u + v * v > 0.66 && v > 0.2 && u > 0.1 ? 0.16 : 0), x, y);
    });
    // 泡
    for (let i = 0; i < 9; i++) {
      const k = (t + i * 16) % 24, x = cx - 20 + (i * 19) % 41 + Math.sin(k * 0.5 + i) * 2, y = 124 - k * 1.55, r = 1.6 + (i % 3) * 1.1;
      if (y < surf(x) + 3 || Math.hypot(x - cx, y - CY) > RAD - 7) continue;
      ell(x, y, r, r, "#b0fc9c"); ell(x + 0.6, y + 0.6, r - 1, r - 1, "#24c45c"); px(x - r * 0.5, y - r * 0.5, "#ffffff");
    }
    // 首の中を昇る星泡
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48, x = cx + tilt * k / 40 + Math.sin(k * 0.3 + i * 2) * 4, y = 86 - k * 0.9;
      if (y > 52) spark(x, y, 2.5 + (i % 2), "#b0fc9c");
    }
    // ガラスの反射
    for (let a = 2.6; a < 4.3; a += 0.012) {
      for (let w = 0; w < 3; w++) px(cx + Math.cos(a) * (RAD - 5 - w), CY + Math.sin(a) * (RAD - 5 - w), w === 1 ? "#ffffff" : "#d4ecfc");
    }
    bead(cx - 19, CY - 22, 3, 3, GLASS);
    for (let a = 0.35; a < 1.15; a += 0.012) px(cx + Math.cos(a) * (RAD - 4), CY + Math.sin(a) * (RAD - 4), "#d4ecfc");
    line(nx - 6, 52, cx - 7 + tilt * 0.4, 66, "#ffffff", 2);
    // 口の金具と栓
    part(() => box(nx - 14, 45, 28, 7, GOLD, null, 0.55, 0.5), "#14080c", 3);
    part(() => box(nx - 9, 33, 19, 12, R("#3c1c0c #6c3818 #a46830 #d4a060 #f4d498"), (x, y) => (NZ(x * 0.7, y * 0.7) - 0.5) * 0.4, 0.55, 0.45), "#14080c");
    part(() => rod(cx - 11 + tilt * 0.4, 67, cx + 11 + tilt * 0.4, 67, 2.4, 2.4, GOLD), "#14080c");
    // 立ち昇る星泡
    for (let i = 0; i < 7; i++) {
      const k = (t + i * 48 / 7 | 0) % 48;
      const x = 82 + (i % 2 ? 1 : -1) * (17 + (i * 11) % 26) + Math.sin(k * 0.25 + i) * 3, y = 78 - k * 1.05;
      if (y < 33) continue;
      if (i % 3 === 0) spark(x, y, 3 + 3 * Math.sin(k / 48 * Math.PI), "#b0fc9c", "#086034");
      else part(() => { const r = 1.5 + (i % 3); bead(x, y, r, r, LIQ); px(x - 1, y - 1, "#ffffff"); }, "#043420");
    }
    twinkle(t, 8, 125, 64, 10, "#ffd850", "#6c3c08");
    twinkle(t, 26, 38, 112, 9, "#8cc4fc", "#142468");
    twinkle(t, 38, 121, 122, 7, "#b0fc9c", "#086034");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_alchemy_flask_hi;
},
function(){
const thai_floating_market_boat_hi = (() => {
  // 色とりどりの果物を山積みにした水上市場舟　12fps・48コマ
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

  const WOOD = R("#140604 #2c100a #4c1e10 #6c3018 #944a24 #bc6c34 #e49c54");
  const MANGO = R("#8c4408 #c87408 #f4a810 #ffd020 #ffe85c #fffab0");
  const MELON = R("#042c14 #0c501c #1c7c28 #3cac34 #78d448 #c0f48c");
  const RED = R("#4c0418 #8c0c24 #c81c2c #f43c3c #ff7c64 #ffc4b0");
  const DRAGON = R("#5c0840 #a01468 #dc2c8c #fc64ac #ffa8d0 #ffe4f0");
  const WATER = R("#062048 #0c3c74 #1464a4 #2494c8 #4cc4e0 #a4ecf4 #f0ffff");
  function mango(x, y, a) {
    part(() => {
      ell(x, y, 11, 8, ball(MANGO, x, y, 12, 9, (i, j) => (i - x + j - y < -2 ? 0 : (H(i, j) > 0.9 ? -0.18 : 0)) - (i - x > 3 && j - y < 0 ? 0.08 : 0)), a);
      line(x - 9 * Math.cos(a), y - 9 * Math.sin(a), x - 11 * Math.cos(a) - 1, y - 11 * Math.sin(a) - 2, "#3c7c24", 2);
    }, "#4c1c04", 3);
  }
  function melon(x, y, r) {
    part(() => bead(x, y, r, r, MELON, (i, j) => {
      const u = (i - x) / r, v = (j - y) / r, lon = Math.asin(clamp(u / Math.sqrt(Math.max(0.05, 1 - v * v)), -1, 1));
      return Math.sin(lon * 9 + NZ(i * 0.45, j * 0.45) * 3) > 0.25 ? -0.46 : -0.04;
    }), "#02180c", 4);
    part(() => curve([[x + 1, y - r], [x + 3, y - r - 4], [x + 7, y - r - 4]], "#8cb438", 2), "#1c3c08");
  }
  function apple(x, y) {
    part(() => {
      bead(x - 2, y, 6, 6.6, RED); bead(x + 2.5, y, 6, 6.6, RED);
      px(x - 4, y - 3, "#ffffff"); px(x - 3, y - 4, "#ffffff");
    }, "#2c0410", 3);
    line(x, y - 6, x + 2, y - 10, "#5c3410", 2);
    ell(x + 5, y - 9, 3, 1.6, "#3cac34", -0.5);
  }
  function dragonfruit(x, y) {
    part(() => {
      ell(x, y, 9, 11, ball(DRAGON, x, y, 10, 12));
      for (const [dx, dy] of [[-6, -6], [5, -8], [-8, 2], [7, 0], [-1, -11], [1, -2]])
        rod(x + dx * 0.7, y + dy * 0.7 + 2, x + dx * 1.2, y + dy * 1.2 - 2, 2.2, 0.8, MELON);
    }, "#340424", 3);
  }
  function cargo(k) {
    if (k === 0) {
      // 奥の列
      melon(52, 76, 14); dragonfruit(72, 69); melon(92, 72, 15); dragonfruit(112, 72);
      mango(42, 85, -0.6); mango(121, 84, 0.5);
    } else if (k === 1) {
      mango(68, 55, -0.3); mango(87, 52, 0.2); mango(77, 45, 0.05); apple(101, 58); apple(53, 62);
      mango(62, 70, 0.4); mango(101, 71, -0.5); mango(82, 66, -0.1);
    } else {
      apple(42, 98); apple(48, 92); mango(62, 90, -0.4); mango(76, 85, 0.15); apple(90, 90); apple(100, 85);
      mango(113, 91, 0.45); apple(121, 97); mango(92, 103, -0.15); apple(110, 104); mango(48, 103, 0.3); melon(66, 96, 14); melon(103, 93, 12); apple(83, 102);
    }
  }
  function hull() {
    // 奥の舷
    part(() => {
      curve([[21, 78], [30, 94], [51, 99], [113, 99], [135, 93], [145, 74]], WOOD[5], 4);
    }, "#140604");
  }
  function front() {
    part(() => {
      poly(spline([[18, 74], [28, 100], [46, 108], [82, 111], [118, 108], [137, 98], [147, 70]], 10).concat(spline([[147, 70], [143, 111], [123, 131], [82, 137], [41, 131], [22, 110], [18, 74]], 10)), (x, y) => {
        const bow = (x - 82) * (x - 82) / 560, v = y + bow;
        const plank = ((v % 9) + 9) % 9;
        let l = 0.62 - (y - 100) / 70 - (x - 82) / 420;
        if (plank < 1.2) l -= 0.3; else if (plank < 2.4) l += 0.14;
        l += (NZ(x * 0.09, v * 0.75) - 0.5) * 0.34;
        return T(WOOD, l, x, y);
      });
    }, "#0c0202");
    part(() => {
      const q = spline([[18, 74], [28, 100], [46, 108], [82, 111], [118, 108], [137, 98], [147, 70]], 14);
      for (let i = 1; i < q.length; i++) rod(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], 3.4, 3.4, WOOD.slice(6));
    }, "#1c0804", 4);
    // 彫り飾りと鋲
    curve([[20, 105], [46, 118], [82, 121], [118, 118], [144, 103]], "#f8c04c", 2);
    for (let i = 0; i < 11; i++) {
      const x = 32 + i * 10, y = 119.5 + 6 - (x - 82) * (x - 82) / 620;
      poly([[x, y - 3], [x + 3, y], [x, y + 3], [x - 3, y]], i % 2 ? "#24a4a0" : "#f8c04c");
      px(x, y - 1, "#ffffff");
    }
    // 舳先の飾り布
    for (const [x, y, d] of [[20, 77, -1], [145, 73, 1]]) {
      part(() => {
        rod(x, y + 2, x + d * 2, y - 12, 4, 2.4, WOOD);
        bead(x + d * 2, y - 14, 4, 4, MANGO);
      }, "#140604");
      for (const [c, o] of [["#f43c3c", -3], ["#ffe040", 1], ["#24b4a8", 4]]) curve([[x, y - 5], [x + o * 0.6 + d, y + 6], [x + o, y + 15]], c, 2);
    }
  }
  const sea = [];
  for (let y = 112; y < 155; y++)
    for (let x = 8; x < 157; x++) {
      const u = (x - 82) / 66, v = (y - 137) / 15;
      if (u * u + v * v <= 1) sea.push([x, y, u * u + v * v]);
    }
  function paint(t) {
    const ph = t / 48 * TAU;
    const roll = Math.sin(ph), bob = Math.round(Math.sin(ph * 2) * 1.6);
    // 水面
    part(() => {
      for (const [x, y, d] of sea) {
        const w = Math.sin(y * 0.85 + Math.sin(x * 0.09 + ph) * 2.2) + Math.sin(x * 0.17 - ph * 2 + y * 0.3) * 0.7;
        px(x, y, T(WATER, 0.62 - (y - 122) / 70 - d * 0.16 + (w > 1.05 ? 0.32 : w > 0.6 ? 0.12 : w < -1 ? -0.2 : 0), x, y));
      }
    }, "#04142c");
    // 舟と積み荷は傾きに合わせて列ごとにずれる
    const shift = (x) => Math.round(roll * (x - 82) / 22) + bob - 2;
    const lean = Math.round(roll * 2);
    const layer = (key, draw, dx, hop) => {
      const under = g, t2 = pool.pop() || new Uint32Array(N);
      t2.fill(0); g = t2; still(key, draw); g = under;
      for (let x = 6; x < 158; x++) {
        const dy = shift(x) - hop;
        for (let y = 20; y < 150; y++) {
          const c = t2[y * S + x];
          if (c) g[(y + dy) * S + x + dx] = c;
        }
      }
      t2.fill(0); pool.push(t2);
    };
    layer("hull", hull, lean, 0);
    layer("back", () => cargo(0), lean, Math.round(Math.max(0, Math.sin(ph * 4)) * 1.6));
    layer("top", () => cargo(1), lean, Math.round(Math.max(0, Math.sin(ph * 4 - 1.6)) * 3));
    layer("near", () => cargo(2), lean, Math.round(Math.max(0, Math.sin(ph * 4 - 3.2)) * 2));
    layer("front", front, lean, 0);
    // 舟べりの波
    for (let x = 32; x < 133; x++) {
      const y = 136 - (x - 82) * (x - 82) / 380 + bob + Math.sin(x * 0.24 + ph * 3) * 1.8;
      px(x, y, "#f0ffff"); px(x, y + 1, "#f0ffff"); px(x, y + 2, x % 5 < 3 ? "#a4ecf4" : "#4cc4e0");
    }
    for (let i = 0; i < 6; i++) {
      const k = (t + i * 8) % 24, x = i < 3 ? 31 - k * 0.35 - i * 2 : 133 + k * 0.35 + (i - 3) * 2, y = 130 + i % 3 * 4 - Math.sin(k / 24 * Math.PI) * 7;
      if (k < 18) rect(x, y, 2, 2, "#f0ffff");
    }
    twinkle(t, 5, 71, 41, 9, "#ffe85c", "#8c4408");
    twinkle(t, 21, 96, 63, 8, "#ffc4b0", "#8c0c24");
    twinkle(t, 37, 45, 68, 9, "#c0f48c", "#0c501c");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return thai_floating_market_boat_hi;
},
function(){
const dutch_cheese_weigh_house_hi = (() => {
  // 赤い鎧戸と天秤看板が映えるオランダ計量館　12fps・48コマ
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

  const BRICK = R("#2c0c0c #501810 #782818 #a03c20 #c4582c #e07c40 #f4ac6c");
  const STONE = R("#48404c #6c6470 #948c94 #bcb4b4 #e0d8d0 #fcf6ec");
  const ROOF = R("#0c1024 #1c2444 #2c3864 #445488 #6478ac #94a8d0");
  const RED = R("#4c0410 #84081c #bc1824 #e83430 #ff6c54 #ffb098");
  const GOLD = R("#5c3004 #94580a #cc8c14 #f4bc28 #ffe058 #fff8b8");
  const WOOD = R("#1c0a06 #3c180c #5c2a12 #84421c #ac6428 #d49048");
  const CHEESE = R("#8c5004 #c47c08 #eca814 #ffcc2c #ffe468 #fff8b0");
  const brick = (x, y) => {
    const row = Math.floor(y / 5), u = x + (row & 1) * 5;
    if (y % 5 === 0 || u % 10 === 0) return 0.34;
    return (H(Math.floor(u / 10), row) - 0.5) * 0.34 + (y % 5 === 1 ? 0.1 : 0) + (H(x, y) - 0.5) * 0.08;
  };
  // 上下二段の鎧戸付き飾り窓
  function pane(x, y) {
    part(() => box(x - 2, y - 2, 15, 22, STONE, null, 0.65, 0.3), "#24141c", 3);
    rect(x, y, 11, 18, (i, j) => T(R("#0c1434 #24447c #5c94c4 #c4ecfc"), 0.75 - (i - x) / 20 - (j - y) / 40 + ((i - x + j - y) % 13 < 3 ? 0.3 : 0), i, j));
    rect(x + 5, y, 1, 18, "#fcf6ec"); rect(x, y + 8, 11, 2, "#fcf6ec");
    for (const [sx, lit] of [[x - 10, 0.72], [x + 13, 0.5]]) {
      part(() => rect(sx, y - 1, 8, 20, (i, j) => T(RED, lit + (i === sx ? 0.2 : i === sx + 7 ? -0.2 : 0) + ((j - y) % 4 === 0 ? -0.24 : (j - y) % 4 === 1 ? 0.14 : 0), i, j)), "#2c0408", 3);
      px(sx + 3, y + 8, "#ffe058"); px(sx + 4, y + 8, "#ffe058");
    }
    part(() => box(x - 4, y + 19, 19, 4, STONE, null, 0.55, 0.4), "#24141c", 3);
  }
  function cheese(x, y, rx) {
    part(() => {
      rect(x - rx, y, rx * 2 + 1, 6, (i, j) => T(CHEESE, 0.5 - (i - x) / (rx * 3), i, j));
      ell(x, y + 6, rx, 3.4, ball(CHEESE, x - 4, y + 2, rx * 1.6, 9));
      ell(x, y, rx, 3.4, ball(CHEESE, x - 3, y - 1, rx * 1.7, 7));
    }, "#4c2400", 3);
    line(x - rx + 2, y + 4, x + rx - 2, y + 4, "#c47c08");
    px(x - 4, y - 1, "#fff8b0"); px(x - 3, y - 1, "#fff8b0");
  }
  function house() {
    // 煙突
    part(() => box(115, 22, 14, 34, BRICK, brick, 0.52, 0.35), "#1c0408");
    part(() => box(113, 18, 18, 6, STONE, null, 0.55, 0.4), "#24141c");
    // 壁と切妻
    part(() => poly([[22, 76], [82, 28], [142, 76], [142, 140], [22, 140]], (x, y) => T(BRICK, 0.62 - (x - 82) / 330 - Math.max(0, 80 - y) / 900 + brick(x, y), x, y)), "#1c0408");
    // 屋根
    part(() => {
      poly([[82, 14], [153, 72], [149, 80], [140, 79], [82, 31], [24, 79], [15, 80], [11, 72]], (x, y) => {
        const d = y - 0.8 * Math.abs(x - 82), row = Math.floor(d / 5);
        const tile = ((d % 5) + 5) % 5 < 1.2 ? -0.28 : (x + row * 4) % 9 === 0 ? -0.2 : 0.02;
        return T(ROOF, (x < 82 ? 0.68 : 0.4) + tile + (H(x >> 3, row) - 0.5) * 0.14, x, y);
      });
    }, "#06040c", 5);
    part(() => {
      rod(13, 73, 82, 15, 2.6, 2.6, STONE);
      rod(82, 15, 151, 73, 2.6, 2.6, STONE);
    }, "#24141c", 3);
    part(() => { bead(82, 14, 5, 5, GOLD); rect(81, 6, 3, 5, "#f4bc28"); }, "#3c1c04");
    // 丸い飾り窓
    part(() => bead(82, 47, 11, 11, STONE), "#24141c", 3);
    ell(82, 47, 7, 7, (x, y) => T(R("#0c1434 #2c548c #6ca8d0 #d4f4fc"), 0.7 - (x - 75 + y - 40) / 26, x, y));
    line(82, 40, 82, 54, "#fcf6ec"); line(75, 47, 89, 47, "#fcf6ec");
    // 軒の石帯
    part(() => box(19, 66, 127, 7, STONE, (x) => (x % 16 === 0 ? -0.3 : 0), 0.6, 0.35), "#24141c", 4);
    pane(39, 80); pane(114, 80);
    // 正面の扉
    part(() => { ell(82, 108, 17, 17, lin(STONE, 66, 90, 100, 130)); rect(65, 108, 35, 32, lin(STONE, 66, 90, 100, 140)); }, "#24141c", 3);
    for (let a = Math.PI; a < TAU + 0.1; a += Math.PI / 7) line(82 + Math.cos(a) * 13, 108 + Math.sin(a) * 13, 82 + Math.cos(a) * 17, 108 + Math.sin(a) * 17, "#6c6470");
    part(() => {
      const plank = (x, y) => T(WOOD, 0.6 - (x - 70) / 60 + ((x - 70) % 6 === 0 ? -0.36 : (x - 70) % 6 === 1 ? 0.14 : 0) + (NZ(x * 0.6, y * 0.1) - 0.5) * 0.25, x, y);
      ell(82, 108, 12, 12, plank); rect(70, 108, 25, 32, plank);
    }, "#14040a");
    line(82, 96, 82, 139, "#1c0a06", 2);
    for (const y of [113, 130]) { line(71, y, 77, y, "#241c24", 2); line(87, y, 93, y, "#241c24", 2); }
    for (const x of [78, 87]) bead(x, 122, 2, 2, GOLD);
    // 土台の石
    part(() => box(17, 138, 131, 11, STONE, (x, y) => ((x + (y > 143 ? 8 : 0)) % 17 === 0 || y === 143 ? -0.35 : (NZ(x * 0.3, y * 0.3) - 0.5) * 0.3), 0.55, 0.3), "#1c1018", 3);
    cheese(31, 129, 11); cheese(52, 131, 9); cheese(40, 118, 10);
    cheese(133, 129, 11); cheese(112, 131, 9); cheese(124, 118, 10);
  }
  function paint(t) {
    const ph = t / 48 * TAU;
    // 煙
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48, x = 122 + k * 0.45 + Math.sin(k * 0.22) * 2, y = 16 - k * 0.12, r = 2.5 + 3 * Math.sin((k + 2) / 52 * Math.PI);
      if (k < 40 && y - r > 8) part(() => bead(x, y, r, r, STONE.slice(8)), "#6c6470");
    }
    still("house", house);
    // 軒から下がる黄金の天秤
    const a = Math.sin(ph) * 0.2, cx = 82, cy = 76;
    line(cx, 68, cx, cy, "#5c3004", 2);
    const ends = [-1, 1].map(d => [cx + d * 24 * Math.cos(a), cy + d * 24 * Math.sin(a)]);
    ends.forEach(([x, y], i) => {
      const sw = Math.sin(ph - 0.9 + i) * 2;
      const px0 = x + sw, py = y + 16;
      part(() => {
        line(x, y, px0 - 8, py, "#f4bc28"); line(x, y, px0 + 8, py, "#cc8c14");
        ell(px0, py + 1, 10, 4.5, (i2, j2) => (j2 >= py + 1 ? T(GOLD, 0.7 - (i2 - px0) / 22, i2, j2) : 0));
        line(px0 - 10, py, px0 + 10, py, "#fff8b8", 2);
      }, "#3c1c04", 3);
    });
    part(() => rod(ends[0][0], ends[0][1], ends[1][0], ends[1][1], 2.4, 2.4, GOLD), "#3c1c04", 3);
    part(() => bead(cx, cy, 4.6, 4.6, GOLD), "#3c1c04");
    for (const [x, y] of ends) part(() => bead(x, y, 2.6, 2.6, GOLD), "#3c1c04");
    twinkle(t, 3, ends[0][0], ends[0][1] + 16, 9, "#ffe058", "#94580a");
    twinkle(t, 19, 82, 14, 8, "#ffe058", "#94580a");
    twinkle(t, 33, ends[1][0], ends[1][1] + 16, 9, "#ffe058", "#94580a");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dutch_cheese_weigh_house_hi;
},
function(){
const lantern_halberd_polearm_hi = (() => {
  // 穂先の下に蒼火のランタンが揺れる騎士槍斧　12fps・48コマ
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

  const STEEL = R("#20243c #3c4460 #626c8c #929cbc #c0c8e0 #e8ecf8 #ffffff");
  const IRON = R("#06060c #14141e #28283a #42425a #64647e #9494ac");
  const WOOD = R("#1c0804 #38140a #5c2812 #84421c #ac622a #d08c44");
  const GOLD = R("#4c2804 #84500c #c08814 #ecbc30 #ffe468 #fffac0");
  const RED = R("#3c0410 #6c0818 #a81420 #dc3430 #ff6c54");
  const BLUEF = R("#0c1c6c #1c44c0 #2c80f0 #54c0fc #b4f0ff #ffffff");
  const PX = 64;
  const metal = (x, y) => (NZ(x * 0.09 + y * 0.09, (x - y) * 0.45) - 0.5) * 0.2;
  function weapon() {
    // 柄
    part(() => rod(PX, 52, PX, 149, 4.6, 4.6, WOOD, (x, y) => (NZ(x * 0.9, y * 0.09) - 0.5) * 0.3), "#100402", 4);
    // 赤い握り革
    part(() => rect(PX - 6, 90, 13, 34, (x, y) => {
      const u = (x - PX) / 7, band = ((y + x * 0.7) % 7 + 7) % 7;
      return T(RED, 0.2 + 0.7 * Math.max(0, Math.cos((u + 0.4) * 1.3)) + (band < 1.4 ? -0.34 : band < 2.8 ? 0.14 : 0), x, y);
    }), "#1c0208");
    for (const y of [87, 124, 143]) part(() => { rod(PX - 5, y, PX + 5, y, 3, 3, GOLD); }, "#2c1404", 3);
    part(() => { poly([[PX - 4, 146], [PX + 4, 146], [PX, 154]], lin(STEEL, PX - 4, 146, PX + 4, 153)); }, "#06081a");
    // 三日月の斧刃
    part(() => poly(spline([[PX - 6, 39], [42, 34], [27, 22], [24, 36], [16, 52], [18, 68], [27, 88], [33, 72], [45, 65], [PX - 6, 64]], 9), (x, y) => {
      const d = Math.hypot(x - 57, y - 54);
      let l = 0.62 - (x - 30) / 150 - (y - 45) / 160 + metal(x, y);
      if (d > 36) l += 0.3;
      else if (d > 33) l -= 0.34;
      return T(STEEL, l, x, y);
    }), "#06081a", 4);
    curve([[27, 25], [24, 40], [18, 54], [20, 68], [27, 83]], "#ffffff", 2);
    // 透かし模様
    for (const [x, y, r] of [[40, 50, 4], [47, 43, 2], [46, 58, 2.4]]) {
      ell(x, y, r + 1, r + 1, "#3c4460"); ell(x + 0.5, y + 0.5, r, r, "#14182c"); px(x + r, y + r, "#e8ecf8");
    }
    curve([[56, 40], [46, 36], [38, 40], [32, 50], [34, 62], [44, 62]], "#929cbc");
    // 背面の鉤
    part(() => poly(spline([[PX + 5, 44], [78, 40], [90, 30], [89, 45], [81, 55], [PX + 5, 58]], 8), lin(STEEL, 72, 32, 88, 60, metal)), "#06081a", 4);
    // 槍の穂先
    part(() => {
      poly([[PX, 11], [PX + 8, 25], [PX + 5, 38], [PX, 42], [PX - 5, 38], [PX - 8, 25]], (x, y) =>
        T(STEEL, (x < PX ? 0.82 : 0.42) - (y - 11) / 160 + metal(x, y), x, y));
    }, "#06081a", 3);
    line(PX, 14, PX, 39, "#ffffff");
    // 金具
    part(() => box(PX - 7, 38, 15, 30, IRON, null, 0.55, 0.5), "#000004", 4);
    for (const y of [38, 66]) part(() => rod(PX - 7, y, PX + 7, y, 3.4, 3.4, GOLD), "#2c1404", 3);
    for (const y of [46, 58]) { bead(PX, y, 2.6, 2.6, GOLD); px(PX - 1, y - 1, "#ffffff"); }
    part(() => { poly([[PX, 48], [PX + 4, 52], [PX, 56], [PX - 4, 52]], lin(BLUEF, PX - 3, 48, PX + 3, 56)); }, "#3c1c04");
    // ランタンを吊る腕
    part(() => {
      const q = spline([[PX + 6, 70], [86, 66], [104, 62], [118, 66], [120, 74]], 14);
      for (let i = 1; i < q.length; i++) rod(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], 2.6, 2.6, IRON.slice(5));
      const c = spline([[PX + 6, 82], [80, 80], [90, 68], [82, 70], [84, 74]], 10);
      for (let i = 1; i < c.length; i++) rod(c[i - 1][0], c[i - 1][1], c[i][0], c[i][1], 1.6, 1.6, IRON.slice(5));
    }, "#000004", 3);
    bead(120, 74, 3.4, 3.4, GOLD);
  }
  function paint(t) {
    const ph = t / 48 * TAU;
    still("weapon", weapon);
    const swing = Math.sin(ph) * 0.16, ax = 120, ay = 75;
    const at = (u, v) => [ax + u * Math.cos(swing) - v * Math.sin(swing), ay + u * Math.sin(swing) + v * Math.cos(swing)];
    const beat = Math.sin(ph * 4);
    // 鎖
    for (let i = 0; i < 4; i++) {
      const [x, y] = at(0, 3 + i * 5);
      part(() => { ell(x, y, i % 2 ? 1.6 : 3, 3.6, (a, b) => (i % 2 === 0 && Math.hypot(a - x, b - y) < 1.4 ? 0 : T(IRON, 0.75 - (a - x) / 8, a, b))); }, "#000004");
    }
    const [cx, cy] = at(0, 45);
    // 青い光のにじみ
    ell(cx, cy, 27 + beat, 29 + beat, (x, y) => {
      const d = Math.hypot(x - cx, (y - cy) * 0.93);
      return d > 17 && (x + y) % 2 === 0 && BAYER[(y & 3) << 2 | (x & 3)] > (d - 17) * 1.7 ? (d < 21 ? "#54c0fc" : "#2c80f0") : 0;
    });
    const shape = list => list.map(([u, v]) => at(u, v));
    // 硝子と炎
    part(() => poly(shape([[-13, 33], [13, 33], [15, 57], [-15, 57]]), (x, y) => {
      const d = Math.hypot(x - cx, (y - cy - 3) * 0.85);
      return T(R("#04081c #0c1844 #142c74 #2454b0 #3c90dc #8cd4fc"), 1 - d / 19 + beat * 0.04, x, y);
    }), "#000004");
    const flame = (w, h, col) => {
      const sway = Math.sin(ph * 6) * 1.6;
      const pts = spline([[0, 55], [w, 51], [w * 0.8, 45], [sway, 55 - h], [-w * 0.8, 45], [-w, 51], [0, 55]], 8);
      poly(pts.map(([u, v]) => at(u, v)), col);
    };
    flame(8.5, 20 + beat * 2, "#2c80f0");
    flame(6, 15 + beat * 1.6, "#54c0fc");
    flame(3.6, 10 + Math.sin(ph * 6 + 1), "#b4f0ff");
    flame(1.8, 6, "#ffffff");
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 6) % 24, [x, y] = at(Math.sin(i * 2 + k * 0.3) * 6, 46 - k * 0.5);
      if (k < 18) rect(x, y, k < 8 ? 2 : 1, k < 8 ? 2 : 1, "#b4f0ff");
    }
    // 鉄の枠
    part(() => {
      for (const [a, b] of [[[-13, 33], [-15, 57]], [[13, 33], [15, 57]]]) {
        const p = at(a[0], a[1]), q = at(b[0], b[1]);
        rod(p[0], p[1], q[0], q[1], 2.2, 2.2, IRON.slice(4));
      }
      poly(shape([[-19, 32], [-11, 24], [-4, 22], [4, 22], [11, 24], [19, 32], [17, 35], [-17, 35]]), lin(IRON, cx - 18, cy - 24, cx + 14, cy - 8));
      poly(shape([[-17, 56], [17, 56], [15, 62], [6, 65], [-6, 65], [-15, 62]]), lin(IRON, cx - 16, cy + 8, cx + 14, cy + 22));
      const [hx, hy] = at(0, 22); bead(hx, hy, 4, 3.4, IRON);
      const [bx, by] = at(0, 68); bead(bx, by, 3, 3.6, IRON);
    }, "#000004", 3);
    for (const [a, b] of [[[-16, 33], [16, 33]], [[-15, 58], [15, 58]]]) {
      const p = at(a[0], a[1]), q = at(b[0], b[1]);
      line(p[0], p[1], q[0], q[1], "#9494ac");
    }
    const [g0, g1] = at(-9, 38), [g2, g3] = at(-10, 48);
    line(g0, g1, g2, g3, "#cce8ff", 2);
    // 刃を走る光
    if (t < 20) {
      const y = 28 + t * 2.8, x = 26 - Math.sin(t / 20 * Math.PI) * 9 + (t > 14 ? (t - 14) * 1.4 : 0);
      spark(x, y, 7 * Math.sin((t + 1) / 21 * Math.PI), "#c0d8ff", "#3c4460");
    }
    twinkle(t, 22, PX, 16, 8, "#c0d8ff", "#3c4460");
    twinkle(t, 34, 87, 32, 8, "#c0d8ff", "#3c4460");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return lantern_halberd_polearm_hi;
},
function(){
const ghost_orchid_bloom_hi = (() => {
  // 細い根だけで木に宿り浮かぶ純白の幽霊蘭　12fps・48コマ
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

  const BARK = R("#100804 #24140c #3c2416 #583824 #785034 #9c7048 #c09868");
  const ROOT = R("#1c2c20 #34483a #506854 #728c70 #98b090 #c4d4b4 #e8f0d8");
  const PETAL = R("#5c6490 #8c96bc #b8c2dc #dce4f2 #f2f6fc #ffffff #ffffff");
  const MOSS = R("#14280c #2c4814 #4c6c1c #789428 #acc044");
  function trunk() {
    part(() => {
      const edge = (y, side) => 36 + side * (17 + NZ(y * 0.09, side * 5 + 9) * 6 - 3);
      for (let y = 17; y <= 147; y++) {
        const a = edge(y, -1), b = edge(y, 1);
        for (let x = Math.round(a); x <= b; x++) {
          const u = (x - a) / (b - a) * 2 - 1;
          const ridge = NZ(x * 0.32 + NZ(x * 0.1, y * 0.04) * 4, y * 0.055);
          let l = 0.12 + 0.6 * Math.max(0, Math.cos((u + 0.4) * 1.2)) + (ridge - 0.5) * 0.85 + (NZ(x * 0.5, y * 0.4) - 0.5) * 0.16;
          if (Math.abs(ridge - 0.5) < 0.05) l -= 0.3;
          px(x, y, T(BARK, l, x, y));
        }
      }
    }, "#0c0402");
    for (const y of [17, 147]) {
      part(() => ell(36, y, 17, 4.6, (x, j) => T(BARK, 0.66 + (Math.sin(Math.hypot(x - 36, (j - y) * 3.4) * 1.3) > 0.4 ? -0.2 : 0.12), x, j)), "#0c0402");
    }
    // 苔
    for (let i = 0; i < 90; i++) {
      const a = [[27, 36], [44, 118], [30, 140]][i % 3], r = H(i, 5) * 9, q = H(5, i) * TAU;
      bead(a[0] + Math.cos(q) * r, a[1] + Math.sin(q) * r * 0.7, 1.6 + H(i, i), 1.4, MOSS.slice(i % 4));
    }
  }
  const ROOTS = [
    [[62, 70], [50, 62], [34, 56], [20, 46], [22, 34], [34, 26], [30, 16]],
    [[62, 72], [52, 80], [36, 84], [19, 96], [22, 112], [40, 120], [50, 134], [44, 152]],
    [[62, 70], [56, 58], [54, 40], [40, 36], [20, 26], [16, 18]],
    [[61, 75], [58, 90], [44, 100], [28, 104], [18, 122], [26, 138], [20, 150]],
    [[63, 73], [68, 84], [62, 104], [50, 110], [48, 126], [60, 138], [58, 150]],
    [[64, 68], [72, 56], [66, 42], [54, 32], [52, 20], [60, 12]]
  ];
  function roots() {
    ROOTS.forEach((p, i) => {
      part(() => {
        const q = spline(p.map(([x, y]) => [x, 82 + (y - 82) * 0.9]), 12);
        for (let k = 1; k < q.length; k++) {
          const s = k / q.length, r = (i < 2 ? 3.6 : 2.8) * (1 - s * 0.5);
          rod(q[k - 1][0], q[k - 1][1], q[k][0], q[k][1], r, r, ROOT, (x, y) => (NZ(x * 0.7, y * 0.7) - 0.5) * 0.18);
        }
        const e = q[q.length - 1];
        bead(e[0], e[1], 2, 2, R("#4c7c24 #8cbc3c #d4f47c"));
      }, "#0c1810", 3);
    });
    part(() => bead(62, 71, 7, 7, ROOT), "#0c1810", 3);
  }
  function petal(pts, baseX, baseY) {
    part(() => {
      const q = spline(pts, 10);
      poly(q, (x, y) => {
        const d = Math.hypot(x - baseX, y - baseY);
        return T(PETAL, 0.26 + d / 62 - (x - baseX + y - baseY) / 130 + (NZ(x * 0.2, y * 0.2) - 0.5) * 0.2, x, y);
      });
    }, "#343c6c", 3);
  }
  function vein(x0, y0, x1, y1) {
    curve([[x0, y0], [(x0 + x1) / 2 + (y1 - y0) * 0.07, (y0 + y1) / 2 - (x1 - x0) * 0.07], [x1, y1]], "#b8c2dc");
  }
  function paint(t) {
    const ph = t / 48 * TAU;
    still("trunk", trunk);
    still("roots", roots);
    const dx = Math.round(Math.sin(ph) * 3), dy = Math.round(Math.sin(ph * 2) * 2.4);
    const cx = 108 + dx, cy = 62 + dy, f = Math.sin(ph * 2 - 0.8) * 2;
    // 花茎
    curve([[62, 71], [76, 52], [94, 44], [cx - 2, cy - 8]], "#1c3418", 5);
    curve([[62, 71], [76, 52], [94, 44], [cx - 2, cy - 8]], "#6c9444", 3);
    curve([[62, 70], [76, 51], [94, 43], [cx - 2, cy - 9]], "#b4d478");
    still("flower" + t % 24, () => flower(ph, 108, 62, f), dx, dy);
    motes(t, cx, cy);
  }
  function flower(ph, cx, cy, f) {
    // 後ろの細いがく片と花弁
    petal([[cx - 4, cy - 4], [cx - 10, cy - 24], [cx - 2, cy - 48 - f], [cx + 3, cy - 46 - f], [cx + 8, cy - 24], [cx + 4, cy - 4]], cx, cy);
    petal([[cx - 4, cy - 2], [cx - 22, cy - 6], [cx - 40, cy - 20 + f], [cx - 38, cy - 24 + f], [cx - 20, cy - 16], [cx, cy - 8]], cx, cy);
    petal([[cx + 4, cy - 2], [cx + 22, cy - 6], [cx + 42, cy - 22 + f], [cx + 39, cy - 27 + f], [cx + 20, cy - 16], [cx, cy - 8]], cx, cy);
    petal([[cx - 4, cy + 1], [cx - 18, cy + 8], [cx - 30, cy + 26 - f], [cx - 26, cy + 28 - f], [cx - 12, cy + 16], [cx, cy + 6]], cx, cy);
    petal([[cx + 4, cy + 1], [cx + 18, cy + 8], [cx + 34, cy + 24 - f], [cx + 30, cy + 28 - f], [cx + 12, cy + 16], [cx, cy + 6]], cx, cy);
    for (const [u, v] of [[1, -38 - f], [-30, -17 + f], [31, -19 + f], [-23, 21 - f], [26, 21 - f]]) vein(cx + Math.sign(u) * 3, cy + Math.sign(v) * 4, cx + u, cy + v);
    // 蛙の形をした唇弁
    petal([[cx - 6, cy + 2], [cx - 16, cy + 14], [cx - 20, cy + 28], [cx - 12, cy + 38], [cx - 5, cy + 30], [cx, cy + 36], [cx + 5, cy + 30], [cx + 12, cy + 38], [cx + 20, cy + 28], [cx + 16, cy + 14], [cx + 6, cy + 2]], cx, cy);
    for (const d of [-1, 1]) { vein(cx + d * 3, cy + 8, cx + d * 13, cy + 32); vein(cx + d * 4, cy + 6, cx + d * 16, cy + 21); }
    // 長く巻くひげ
    for (const d of [-1, 1]) {
      const s = Math.sin(ph * 2 - 1.6 + d) * 4;
      const p = [[cx + d * 11, cy + 36], [cx + d * 15, cy + 50], [cx + d * 7 + s, cy + 62], [cx + d * 17 + s, cy + 75], [cx + d * 28 + s, cy + 72], [cx + d * 26 + s, cy + 63], [cx + d * 20 + s, cy + 66]];
      part(() => {
        const q = spline(p.map(([x, y]) => [x, 82 + (y - 82) * 0.9]), 12);
        for (let k = 1; k < q.length; k++) {
          const r = 2.8 * (1 - k / q.length) + 0.8;
          rod(q[k - 1][0], q[k - 1][1], q[k][0], q[k][1], r, r, PETAL.slice(6));
        }
      }, "#343c6c");
    }
    // ずい柱と花の芯
    part(() => bead(cx, cy + 1, 7, 9, PETAL), "#343c6c", 3);
    part(() => bead(cx, cy - 4, 4.6, 4.6, R("#5c8c34 #a4cc5c #e4f8a4 #ffffff")), "#243c14");
    px(cx - 2, cy - 5, "#24140c"); px(cx + 2, cy - 5, "#24140c");
    ell(cx, cy + 7, 2.6, 3.4, "#c4e47c"); line(cx, cy + 11, cx, cy + 24, "#b8c2dc");
    for (const d of [-1, 1]) curve([[cx + d * 2, cy + 12], [cx + d * 8, cy + 20], [cx + d * 13, cy + 30]], "#b8c2dc");
  }
  function motes(t, cx, cy) {
    // 夜風に舞う光の粒
    for (let i = 0; i < 8; i++) {
      const k = (t + i * 13) % 48, x = 150 - k * 1.7 - (i % 3) * 9, y = 30 + (i * 37) % 110 + Math.sin(k * 0.2 + i) * 5;
      if (x > 62 && x < 154 && k % 16 < 12) {
        part(() => { rect(x, y, 2, 2, "#e4f4ff"); if (k % 16 < 6) { px(x - 1, y, "#b8d4fc"); px(x + 2, y + 1, "#b8d4fc"); } }, "#6c7cac");
      }
    }
    twinkle(t, 7, cx + 30, cy - 36, 9, "#cce0ff", "#4c5c94");
    twinkle(t, 26, cx - 34, cy + 4, 8, "#cce0ff", "#4c5c94");
    twinkle(t, 39, cx + 6, cy - 34, 7, "#e4f8a4", "#5c8c34");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ghost_orchid_bloom_hi;
},
function(){
const wood_turning_gouge_hi = (() => {
  // ろくろで木を丸く削る溝付きの挽物ノミ　12fps・48コマ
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

  const WOOD = R("#200a04 #401606 #682a0c #944614 #bc6820 #e09038 #fcc46c");
  const BRASS = R("#4c2c04 #84540c #c08c18 #ecbc30 #ffe264 #fffbd0");
  const STEEL = R("#1c2038 #3c4460 #606a8a #8c96b6 #bcc4dc #e4e8f6 #ffffff");
  const CURL = R("#8c5420 #bc8038 #e4ac5c #fcd48c #fff0c4");
  const AX = 0.7071, AY = -0.7071;
  // 軸に沿った距離 s と幅方向 v で位置を表す(左下が持ち手)
  const at = (s, v) => [16 + s * AX - v * AY, 148 + s * AY + v * AX];
  function body(s0, s1, profile, ramp, tex) {
    const a = at(s0, 0), b = at(s1, 0);
    fill(Math.min(a[0], b[0]) - 17, Math.min(a[1], b[1]) - 17, Math.max(a[0], b[0]) + 17, Math.max(a[1], b[1]) + 17, (x, y) => {
      const s = (x - 16) * AX + (y - 148) * AY, v = (x - 16) * -AY + (y - 148) * AX;
      if (s < s0 || s > s1) return 0;
      const w = profile(s);
      if (Math.abs(v) > w + 0.3) return 0;
      const n = v / (w + 0.3);
      return T(ramp, 0.1 + 0.76 * Math.max(0, Math.cos((n + 0.45) * 1.25)) + (n > 0.8 ? 0.16 : 0) + (tex ? tex(s, v, n, x, y) : 0), x, y);
    });
  }
  const grain = (s, v, n) => {
    const w = n * 9 + NZ(s * 0.035, n * 2) * 7;
    return (((w % 2.6) + 2.6) % 2.6 < 0.6 ? -0.15 : 0) + (NZ(s * 0.3, v) - 0.5) * 0.12 + (n > -0.62 && n < -0.44 ? 0.2 : 0);
  };
  function tool() {
    // 柄
    part(() => {
      body(3, 82, s => {
        if (s < 14) return 6 + Math.sqrt(Math.max(0, 1 - Math.pow((14 - s) / 12, 2))) * 6;
        if (s < 40) return 12 - Math.sin((s - 14) / 26 * Math.PI / 2) * 3.4;
        return 8.6 + Math.sin((s - 40) / 42 * Math.PI) * 3.2;
      }, WOOD, grain);
    }, "#120400", 5);
    for (const s of [20, 24]) {
      const a = at(s, -10), b = at(s, 10);
      line(a[0], a[1], b[0], b[1], "#401606", 2);
      line(a[0] + 2, a[1] - 2, b[0] + 2, b[1] - 2, "#e09038");
    }
    // 真鍮の口金
    part(() => body(81, 101, s => (s < 84 || s > 98 ? 11.4 : 10.4), BRASS, (s, v) => (NZ(s * 1.3, v * 0.1) - 0.5) * 0.14 + (s > 88 && s < 90 ? -0.34 : s >= 90 && s < 92 ? 0.2 : 0)), "#2c1400", 4);
    // 鋼の刃
    part(() => body(100, 180, s => (s < 160 ? 7.6 : 7.6 * Math.sqrt(Math.max(0.04, 1 - Math.pow((s - 160) / 20, 2)))), STEEL,
      (s, v) => (NZ(s * 0.04, v * 1.2) - 0.5) * 0.2), "#04061a", 4);
    // U字の溝
    part(() => body(106, 176, s => {
      const open = Math.min(1, (s - 106) / 8);
      return (s < 160 ? 4 : 4 * Math.sqrt(Math.max(0.05, 1 - Math.pow((s - 160) / 17, 2)))) * open;
    }, STEEL.slice().reverse(), () => -0.16), "#3c4460");
    const lip = (v, c, s1) => { const a = at(108, v), b = at(s1, v); line(a[0], a[1], b[0], b[1], c); };
    lip(-5, "#ffffff", 164); lip(5, "#1c2038", 164); lip(1.6, "#bcc4dc", 168);
  }
  // 削り屑の巻き
  function curl(x, y, r, turn, ramp) {
    part(() => {
      let px0 = null;
      for (let i = 0; i <= 80; i++) {
        const s = i / 80, a = turn + s * TAU * 1.85, rr = r * (1 - s * 0.62);
        const p = [x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.84];
        if (px0) rod(px0[0], px0[1], p[0], p[1], 2.8 - s * 1.2, 2.8 - s * 1.2, ramp);
        px0 = p;
      }
    }, "#4c2404", 3);
  }
  function paint(t) {
    const ph = t / 48 * TAU;
    still("tool", tool);
    const bob = k => Math.round(Math.sin(ph * 2 + k) * 2);
    still("c0", () => curl(34, 40, 17, 0.4, CURL), 0, bob(0));
    still("c1", () => curl(119, 101, 20, 2.6, CURL), bob(2), bob(3.4));
    still("c2", () => curl(97, 137, 12, 4.4, CURL), 0, bob(1.7));
    still("c3", () => curl(140, 134, 11, 1.2, CURL), 0, bob(4.6));
    for (let i = 0; i < 14; i++) {
      const x = 22 + (i * 29) % 126, y = 22 + (i * 43) % 120;
      const s = (x - 16) * AX + (y - 148) * AY, v = (x - 16) * -AY + (y - 148) * AX;
      if (Math.abs(v) < 20 || s < 0) continue;
      const yy = y + bob(i);
      part(() => { rect(x, yy, 3, 2, "#e4ac5c"); px(x + 2, yy + 2, "#e4ac5c"); px(x, yy, "#fff0c4"); }, "#6c3c10");
    }
    // 刃の縁を走る白い光
    const s = 104 + (t % 32) * 2.7;
    if (t % 32 < 28) {
      for (let k = -9; k <= 3; k++) {
        const ss = s + k;
        if (ss < 104 || ss > 174) continue;
        const a = at(ss, ss < 160 ? -5.6 : -5.6 * Math.sqrt(Math.max(0, 1 - Math.pow((ss - 160) / 20, 2))));
        rect(a[0], a[1], k > -4 ? 2 : 1, k > -4 ? 2 : 1, "#ffffff");
      }
      const p = at(Math.min(s, 174), -5);
      spark(p[0], p[1], 5, "#c0d0ff", "#3c4460");
    }
    const tip = at(176, -2);
    twinkle(t, 28, tip[0], tip[1], 13, "#c0d0ff", "#3c4460");
    const f = at(91, -8);
    twinkle(t, 6, f[0], f[1], 9, "#ffe264", "#84540c");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wood_turning_gouge_hi;
},
function(){
const plush_hedgehog_ball_hi = (() => {
  // ころんと丸まるふわふわハリネズミぬいぐるみ　12fps・48コマ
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

  const FUR = R("#2c1408 #4c2814 #704424 #946238 #b88450 #d8a870 #f4d4a0 #fff0d0");
  const FACE = R("#a8745c #cc9c7c #e8c4a0 #f8e0c0 #fff0da #fffaf0");
  const PINK = R("#8c2848 #c44468 #f06c8c #ff9cb0 #ffd4dc");
  const FOOT = R("#8c4c3c #bc7860 #e4a488 #fcccb0 #ffe8d8");
  const fuzz = (x, y) => (NZ(x * 0.75, y * 0.75) - 0.5) * 0.2 + (H(x, y) - 0.5) * 0.09;
  // 針毛を1本。根元が太く先が明るい
  function quill(x, y, a, len, w, l) {
    const tx = x + Math.cos(a) * len, ty = y + Math.sin(a) * len, nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    part(() => poly([[x + nx, y + ny], [tx, ty], [x - nx, y - ny]], (i, j) => {
      const s = ((i - x) * Math.cos(a) + (j - y) * Math.sin(a)) / len;
      const side = ((i - x) * nx + (j - y) * ny) / (w * w);
      return T(FUR, l + s * 0.36 - 0.14 - side * 0.12, i, j);
    }), "#3c1c0c");
  }
  function hog(sx, sy) {
    const cx = 82, base = 148, X = x => cx + (x - cx) * sx, Y = y => base + (y - base) * sy;
    const bx = X(82), by = Y(88), rx = 58 * sx, ry = 54 * sy;
    // 足
    for (const d of [-1, 1]) part(() => bead(X(82 + d * 27), 142, 14, 9, FOOT, fuzz), "#3c1408", 3);
    // 外周の針毛
    for (let i = 0; i < 52; i++) {
      const a = i / 52 * TAU + H(i, 3) * 0.08;
      if (a > 0.75 && a < 2.4) continue;
      const lit = 0.5 - 0.22 * Math.cos(a) - 0.28 * Math.sin(a);
      quill(bx + Math.cos(a) * rx * 0.82, by + Math.sin(a) * ry * 0.82, a + (H(3, i) - 0.5) * 0.3, 15 * sx + H(i, i) * 5, 5, lit);
    }
    part(() => bead(bx, by, rx, ry, FUR, fuzz), "#2c1408");
    // 内側の針毛を重ねる
    const list = [];
    for (let i = 0; i < 230; i++) {
      const r = Math.sqrt((i + 0.5) / 230) * 0.95, a = i * 2.39996;
      list.push([Math.cos(a) * r, Math.sin(a) * r, i]);
    }
    list.sort((a, b) => a[1] - b[1]);
    for (const [u, v, i] of list) {
      const fx = u / 0.66, fy = (v - 0.26) / 0.66;
      if (fx * fx + fy * fy < 1) continue;
      const lit = 0.5 + 0.3 * (-0.55 * u - 0.7 * v) + (H(i, 8) - 0.5) * 0.34;
      quill(bx + u * rx, by + v * ry, Math.atan2(v - 0.3, u) + (H(8, i) - 0.5) * 0.3, 11, 3, lit);
    }
    // 顔
    part(() => {
      const fx = X(82), fy = Y(105);
      poly(spline([[fx - 39 * sx, fy + 6], [fx - 36 * sx, fy - 18 * sy], [fx - 18 * sx, fy - 26 * sy], [fx, fy - 18 * sy], [fx + 18 * sx, fy - 26 * sy], [fx + 36 * sx, fy - 18 * sy], [fx + 39 * sx, fy + 6], [fx + 26 * sx, fy + 30 * sy], [fx, fy + 37 * sy], [fx - 26 * sx, fy + 30 * sy], [fx - 39 * sx, fy + 6]], 10),
        ball(FACE, fx - 5, fy - 6, 52, 48, fuzz));
    }, "#8c5434");
    // 顔の縁の産毛
    for (let i = 0; i < 40; i++) {
      const a = Math.PI + (i + 0.5) / 40 * Math.PI;
      const x = X(82 + Math.cos(a) * 35), y = Y(104 + Math.sin(a) * 20);
      line(x, y, x + Math.cos(a) * 3, y + 4, i % 2 ? "#f8e0c0" : "#cc9c7c");
    }
    // 耳
    for (const d of [-1, 1]) {
      part(() => bead(X(82 + d * 36), Y(80), 10 * sx, 10 * sy, FOOT, fuzz), "#3c1408", 3);
      ell(X(82 + d * 36), Y(81), 5 * sx, 5 * sy, "#e88c94");
    }
    // ボタンの目
    for (const d of [-1, 1]) {
      const x = X(82 + d * 19), y = Y(103);
      part(() => bead(x, y, 7, 8 * sy, R("#06040c #120c18 #241a2c #443450 #6c5878")), "#100408", 3);
      ell(x - 2.4, y - 3, 2.2, 2.4, "#ffffff"); px(x + 3, y + 3, "#c4b4d8"); px(x + 2, y + 4, "#c4b4d8");
      ell(X(82 + d * 29), Y(118), 7.5 * sx, 4.5 * sy, (i, j) => ((i + j) % 2 ? "#ff94a0" : (i % 2 ? "#ffb0b4" : 0)));
    }
    // 鼻と口
    part(() => bead(X(82), Y(116), 8 * sx, 6.4 * sy, PINK), "#5c1028", 3);
    ell(X(79), Y(114), 2, 1.4, "#ffffff");
    const my = Y(123);
    curve([[X(75), my + 3], [X(78), my + 6], [X(82), my + 2], [X(86), my + 6], [X(89), my + 3]], "#6c2c24", 2);
    line(X(82), my - 1, X(82), my + 2, "#6c2c24", 2);
    // 胸の前の手
    for (const d of [-1, 1]) {
      part(() => bead(X(82 + d * 13), Y(137), 8 * sx, 6.4 * sy, FOOT, fuzz), "#3c1408", 3);
      for (const k of [-3, 2]) line(X(82 + d * 13) + k, Y(139), X(82 + d * 13) + k, Y(142), "#8c4c3c");
    }
  }
  // 縮んでから弾んで戻る
  const POSE = [0, 0, 0, 1, 2, 3, 4, 5, 6, 6, 6, 5, 3, 1, -1, -3, -4, -4, -3, -2, -1, 0, 1, 2, 2, 1, 0, -1, -1, -1, 0, 0];
  function paint(t) {
    const k = POSE[t] || 0, sx = 1 + k * 0.012, sy = 1 - k * 0.022;
    const hop = k < 0 ? k * 2 : 0;
    ell(82, 150, 50 * sx + hop * 2, 5, (x, y) => ((x + y) % 2 ? "#a49cbc" : 0));
    still("hog" + k, () => hog(sx, sy), 0, hop);
    if (t >= 13 && t < 22) {
      part(() => {
        for (const d of [-1, 1]) {
          const x = 82 + d * (56 + (t - 13));
          line(x, 143, x + d * 6, 139, "#ffe4a8", 2); line(x, 149, x + d * 7, 149, "#ffe4a8", 2);
        }
      }, "#8c5c2c");
    }
    for (let i = 0; i < 3; i++) {
      const s = (t + i * 16) % 48, x = [23, 143, 135][i] + Math.sin(s * 0.26) * 3, y = [58, 48, 22][i] - s * 0.3 + 6;
      const r = 4.4 * Math.sin(s / 48 * Math.PI);
      if (r > 1.6) part(() => {
        bead(x - r * 0.55, y, r * 0.66, r * 0.66, PINK); bead(x + r * 0.55, y, r * 0.66, r * 0.66, PINK);
        poly([[x - r * 1.2, y + r * 0.2], [x + r * 1.2, y + r * 0.2], [x, y + r * 1.5]], PINK[9]);
      }, "#8c2848");
    }
    twinkle(t, 2, 28, 34, 9, "#ffe46c", "#a86c10");
    twinkle(t, 25, 138, 92, 8, "#ffe46c", "#a86c10");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return plush_hedgehog_ball_hi;
},
function(){
const baseball_pitching_machine_hi = (() => {
  // 二つの車輪で白球を放つピッチング機械　12fps・48コマ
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

  const BLUE = R("#08103c #102468 #1c409c #2c68d4 #4c94f4 #8cc4ff #d4ecff");
  const STEEL = R("#20243c #3c4460 #687290 #98a2c0 #c8d0e4 #f0f2fc #ffffff");
  const RUBBER = R("#04040a #0e0e18 #1c1c2a #30303e #4a4a5c #6c6c82");
  const BALL = R("#8c8498 #b8b0bc #dcd4d8 #f4eee8 #fffcf6 #ffffff");
  const GOLD = R("#6c3c04 #b47808 #ecb418 #ffe058 #fff8b4");
  function baseball(x, y, r, a) {
    part(() => {
      bead(x, y, r, r, BALL);
      // 回転する赤い縫い目
      const co = Math.cos(a), si = Math.sin(a);
      for (const d of [-1, 1]) {
        for (let k = -6; k <= 6; k++) {
          const q = k / 6 * 1.15, u = d * (r * 1.12 - Math.cos(q) * r * 0.66), v = Math.sin(q) * r * 0.95;
          if (u * u + v * v > (r - 0.8) * (r - 0.8)) continue;
          px(x + u * co - v * si, y + u * si + v * co, "#d4202c");
          if (k % 2 === 0) px(x + (u + d * 1.4) * co - v * si, y + (u + d * 1.4) * si + v * co, "#8c0c1c");
        }
      }
    }, "#241c30", 3);
  }
  function stand() {
    // 三本脚
    for (const [x, y] of [[20, 143], [96, 139], [64, 146]]) {
      part(() => rod(58, 100, x, y, 4, 3.4, STEEL), "#06081a", 3);
      part(() => ell(x, y + 2, 9, 4, ball2(x, y + 2)), "#000004");
    }
    part(() => { rod(33, 130, 63, 134, 2, 2, STEEL); rod(63, 134, 84, 128, 2, 2, STEEL); }, "#06081a");
    part(() => rod(58, 90, 58, 106, 8, 8, STEEL), "#06081a", 3);
    part(() => box(44, 104, 29, 9, STEEL, null, 0.45, 0.4), "#06081a", 3);
    // 投球機の本体
    part(() => slab([[22, 56], [30, 48], [86, 48], [92, 58], [92, 92], [84, 98], [28, 98], [22, 90]], BLUE, (x, y) => (H(x, y) - 0.5) * 0.06, 0.54, 0.5), "#04061c", 4);
    box(25, 60, 64, 4, BLUE, null, 0.8, 0.1);
    part(() => box(30, 69, 42, 12, GOLD, null, 0.6, 0.4), "#3c2004");
    for (let x = 33; x < 70; x += 9) poly([[x, 79], [x + 5, 71], [x + 8, 71], [x + 3, 79]], "#14102c");
    for (let i = 0; i < 4; i++) { rect(33 + i * 7, 86, 4, 8, "#08103c"); rect(33 + i * 7, 94, 4, 1, "#8cc4ff"); }
    for (const [x, y] of [[27, 55], [85, 55], [27, 92], [85, 92]]) bead(x, y, 2.4, 2.4, STEEL);
    // 球の筒と受け皿
    part(() => slab([[24, 30], [72, 30], [62, 48], [36, 48]], STEEL, null, 0.5, 0.6), "#06081a", 3);
    line(25, 32, 71, 32, "#ffffff");
    // 車輪を支える腕
    part(() => { rod(88, 72, 112, 40, 4.6, 4.6, STEEL); rod(88, 80, 112, 112, 4.6, 4.6, STEEL); }, "#06081a", 3);
  }
  const ball2 = (x, y) => (i, j) => T(RUBBER, 0.6 - (i - x) / 22 - (j - y) / 8, i, j);
  function tire(cx, cy, turn) {
    part(() => ell(cx, cy, 24, 24, (x, y) => {
      const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx) - turn;
      let l = 0.46 - (x - cx + y - cy) / 74;
      if (d > 18) l += ((a * 18 / TAU) % 1 + 1) % 1 < 0.34 ? 0.3 : -0.06;
      else if (d > 16.6) l = 0.1;
      return T(RUBBER, l, x, y);
    }), "#000004", 5);
    part(() => bead(cx, cy, 13.5, 13.5, STEEL), "#06081a");
    for (let i = 0; i < 5; i++) {
      const a = turn + i / 5 * TAU;
      ell(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 2.8, 2.8, "#3c4460");
      px(cx + Math.cos(a) * 8 + 1, cy + Math.sin(a) * 8 + 2, "#f0f2fc");
    }
    part(() => bead(cx, cy, 4, 4, GOLD), "#3c2004");
    // 回転を示すつや
    for (let a = 3.5; a < 4.5; a += 0.03) px(cx + Math.cos(a) * 21, cy + Math.sin(a) * 21, "#9c9cb4");
  }
  function paint(t) {
    const ph = t / 48 * TAU, k = t % 16;
    still("stand", stand);
    // 筒に積まれた球が順に落ちる
    const drop = k < 6 ? (6 - k) * 2 : 0;
    baseball(37, 29 - Math.min(drop, 5), 9, 0.4);
    baseball(56, 27 - Math.min(drop, 5), 9, 2.2);
    baseball(48, 40 + (k > 9 ? (k - 9) : 0), 8, ph * 2);
    part(() => slab([[30, 36], [66, 36], [62, 48], [36, 48]], STEEL, null, 0.42, 0.6), "#06081a");
    line(31, 37, 65, 37, "#ffffff");
    tire(112, 41, ph * 6);
    tire(112, 111, -ph * 6);
    // 給球口
    part(() => { rod(88, 76, 104, 76, 8, 8, BLUE); ell(104, 76, 4, 8, "#08103c"); }, "#04061c", 3);
    // 打ち出される球
    if (k < 9) {
      const x = 104 + k * 4.2, y = 76 + (k * k) * 0.06;
      for (let i = 0; i < 3; i++) {
        const len = 8 + k * 2 - i * 3;
        line(x - 12 - len, y - 7 + i * 7, x - 12, y - 7 + i * 7, "#ffffff", i === 1 ? 2 : 1);
        line(x - 12 - len, y - 6 + i * 7, x - 15, y - 6 + i * 7, "#8cc4ff");
      }
      baseball(x, y, 10, k * 0.8);
      if (k < 3) spark(116, 61 - k, 8 - k * 2, "#ffe058", "#8c5c04");
    } else if (k >= 12) baseball(92 + (k - 12) * 3, 76, 5 + (k - 12), k);
    part(() => rect(74, 86, 7, 7, t % 8 < 5 ? "#ff5038" : "#8c1810"), "#04061c");
    px(75, 87, "#ffffff");
    twinkle(t, 8, 30, 52, 9, "#8cc4ff", "#102468");
    twinkle(t, 30, 140, 22, 9, "#ffe058", "#8c5c04");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return baseball_pitching_machine_hi;
}
]);
