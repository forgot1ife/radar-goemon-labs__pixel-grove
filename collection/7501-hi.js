window.pixelBatch("7501-hi",[
function(){
const fx_solar_eclipse_corona_hi = (() => {
  // 黒い太陽から黄金の炎冠が揺らめく日食光輪　12fps・48コマ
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

  const FIRE = R("#5c1406 #9c2c08 #d4560c #f88c14 #ffba2c #ffdc50 #fff094 #fffbe0 #ffffff");
  const MX = 82, MY = 82, ring = [];
  for (let y = 4; y < S - 4; y++)
    for (let x = 4; x < S - 4; x++) {
      const d = Math.hypot(x - MX, y - MY);
      if (d >= 36 && d <= 72) {
        const a = (Math.atan2(y - MY, x - MX) / TAU + 1) % 1, nz = NZ(x * 0.22, y * 0.22) - 0.5;
        ring.push([x, y, d, a * 512 + 512, 0.09 * Math.sin(a * TAU * 57 + nz * 5) + nz * 0.16 + 0.14]);
      }
    }
  const reach = new Float32Array(512), bends = new Float32Array(160);
  function paint(t) {
    const ph = t / 48 * TAU;
    const tongues = [];
    for (let i = 0; i < 14; i++) {
      const big = i % 2 === 0;
      tongues.push([(i + 0.3 * H(i, 7)) / 14 + 0.012 * Math.sin(ph + i * 2.3),
        (big ? 23 : 13) + 5 * Math.sin(ph * 2 + i * 1.9) + (i % 4 === 0 ? 4 : 0), big ? 0.056 : 0.04]);
    }
    for (let k = 0; k < 512; k++) {
      const a = k / 512;
      let v = 44 + 2.4 * Math.sin(a * TAU * 23 - ph * 3) + 1.6 * Math.sin(a * TAU * 41 + ph * 2);
      for (const [c, len, w] of tongues) {
        let d = Math.abs(a - c); d = Math.min(d, 1 - d) / w;
        if (d < 1) v = Math.max(v, 43 + len * Math.pow(1 - d, 1.7));
      }
      reach[k] = v;
    }
    for (let d = 36; d <= 73; d++) {
      const q = (d - 40) / 30;
      bends[d] = q > 0 ? (0.05 * q + 0.014 * Math.sin(d * 0.24 - ph * 2)) * Math.min(1, q * 3) * 512 : 0;
    }
    part(() => {
      for (const [x, y, d, a, tone] of ring) {
        const end = reach[(a - bends[d | 0]) & 511];
        if (d > end) continue;
        const v = clamp((end - d) / (end - 37));
        g[y * S + x] = T(FIRE, tone + 0.82 * v * (1.35 - 0.35 * v), x, y);
      }
      bx0 = by0 = 8; bx1 = by1 = S - 9;
    }, "#3c0c08");
    // 外側へ伸びる細い光の筋
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU + 0.11, k = Math.floor(((a / TAU + 0.05) % 1) * 512);
      const from = reach[k] + 3, to = from + 4 + 5 * Math.max(0, Math.sin(ph * 2 + i * 1.7));
      for (let d = from; d < Math.min(to, 71); d += 1) {
        const b = a + 0.05 * (d - 40) / 30 * TAU * 0.4;
        px(MX + Math.cos(b) * d, MY + Math.sin(b) * d, d > to - 3 ? "#d4560c" : "#ffba2c");
      }
    }
    // 白金のリング
    for (const [x, y, d] of band) g[y * S + x] = halo(x, y, d, ph);
    moonAndFlares(t, ph);
  }
  const band = [];
  for (let y = 40; y < 125; y++)
    for (let x = 40; x < 125; x++) {
      const d = Math.hypot(x - MX, y - MY);
      if (d > 29 && d <= 38.3) band.push([x, y, d, Math.atan2(y - MY, x - MX)]);
    }
  const halo = (x, y, d, ph) => {
      if (d <= 34) return C("#fff094");
      const a = Math.atan2(y - MY, x - MX);
      const l = 0.5 + 0.3 * Math.sin(a * 3 - ph * 2) + 0.2 * Math.sin(a * 7 + ph * 3);
      return C(d > 36.5 ? (l > 0.55 ? "#fffbe0" : "#ffdc50") : "#ffffff");
  };
  function moon() {
    ell(MX, MY, 32.5, 32.5, "#3c1c30");
    ell(MX, MY, 31, 31, "#160a20");
    ell(MX + 2, MY + 2, 27, 27, (x, y) => {
      const n = NZ(x * 0.13, y * 0.13) + NZ(x * 0.34, y * 0.34) * 0.4;
      return n > 0.92 ? "#130a1e" : "#08040e";
    });
    for (let a = 3.3; a < 4.7; a += 0.015) {
      px(MX + Math.cos(a) * 29, MY + Math.sin(a) * 29, "#3a2450");
      if (a > 3.6 && a < 4.4) px(MX + Math.cos(a) * 26, MY + Math.sin(a) * 26, "#241636");
    }
  }
  function moonAndFlares(t, ph) {
    // 紅炎
    const lift = Math.sin(ph * 2);
    for (const [at, size, o] of [[2.45, 7, 0], [0.95, 5.5, 2.1], [4.15, 4.5, 4.2]]) {
      const h = size + 1.8 * Math.sin(ph * 2 + o);
      const p = k => [MX + Math.cos(at + k) * 36, MY + Math.sin(at + k) * 36];
      const q = (k, r) => [MX + Math.cos(at + k) * r, MY + Math.sin(at + k) * r];
      part(() => curve([p(-0.11), q(-0.15 + 0.02 * lift, 35 + h), q(0.02 * lift, 37 + h * 1.5), q(0.15, 35 + h), p(0.11)], "#ff4a58", 2), "#7c0c20");
      curve([p(-0.08), q(-0.07, 34 + h), q(0.02 * lift, 35 + h * 1.4)], "#ff9c80");
    }
    still("moon", moon);
    // ダイヤモンドリング
    const s = 0.5 + 0.5 * Math.sin(ph * 2);
    bead(MX + 25.5, MY - 25.5, 5 + s, 5 + s, R("#ffdc50 #fff094 #ffffff #ffffff"));
    spark(MX + 26, MY - 26, 13 + 8 * s, "#ffe58a");
    // 舞う火の粉
    for (let i = 0; i < 9; i++) {
      const k = (t + i * 16) % 48, a = i * 2.4 + 0.5, d = 57 + k * 0.3;
      if (k >= 38) continue;
      const x = Math.round(MX + Math.cos(a + k * 0.006) * d), y = Math.round(MY + Math.sin(a + k * 0.006) * d);
      part(() => { rect(x, y, k < 22 ? 2 : 1, k < 22 ? 2 : 1, k < 14 ? "#fff094" : "#ffba2c"); }, "#7c2008");
    }
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_solar_eclipse_corona_hi;
},
function(){
const chameleon_curled_tail_hi = (() => {
  // 渦巻き状に丸まるカメレオン尾　12fps・48コマ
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

  const SKIN = R("#0c3c2c #17602c #258a34 #40b23a #6cd442 #a4ec54 #e0fc8c");
  const BAND = R("#6c3c08 #a86a0c #d89812 #f8c420 #ffe04c #fff090 #fffcd0");
  const depth = new Float32Array(N), owner = new Int16Array(N);
  function tail(k) {
    const u = 0.5 - 0.5 * Math.cos(k / 48 * TAU);
    const sweep = TAU * (2.05 - 0.5 * u), cx = 76, cy = 92;
    const pts = [];
    // 右上の付け根から渦の外周へ
    for (const q of spline([[133, 20], [138, 40], [132, 62], [128, 92]], 16)) pts.push(q);
    for (let i = 1; i <= 190; i++) {
      const s = i / 190, a = s * sweep, r = 52 * (1 - (0.85 - 0.14 * u) * Math.pow(s, 0.8));
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1];
    const rads = len.map(v => 14.5 - 11.5 * Math.pow(v / total, 0.85));
    const rad = i => rads[i];
    const tans = pts.map((_, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    });
    const tan = i => tans[i];
    // 背の小突起
    part(() => {
      for (let i = 3; i < pts.length - 30; i += 5) {
        const [tx, ty] = tan(i), r = rad(i), nx = ty, ny = -tx, p = pts[i];
        const h = 2 + r * 0.22;
        poly([[p[0] + nx * (r - 2) - tx * 3, p[1] + ny * (r - 2) - ty * 3], [p[0] + nx * (r + h), p[1] + ny * (r + h)], [p[0] + nx * (r - 2) + tx * 3, p[1] + ny * (r - 2) + ty * 3]],
          (x, y) => T(BAND, 0.42 + ((x - p[0]) * nx + (y - p[1]) * ny - r) * 0.1, x, y));
      }
    }, "#2a1808");
    depth.fill(9);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], r = rad(i), rr = r + 0.3;
      for (let y = Math.max(3, Math.ceil(p[1] - rr)); y <= Math.min(S - 4, p[1] + rr); y++)
        for (let x = Math.max(3, Math.ceil(p[0] - rr)); x <= Math.min(S - 4, p[0] + rr); x++) {
          const d = ((x - p[0]) * (x - p[0]) + (y - p[1]) * (y - p[1])) / (rr * rr), j = y * S + x;
          if (d <= 1 && d < depth[j]) { depth[j] = d; owner[j] = i; }
        }
    }
    part(() => {
      for (let j = S * 3; j < N - S * 3; j++) {
        if (depth[j] > 1) continue;
        const x = j % S, y = (j / S) | 0, i = owner[j], p = pts[i], r = rad(i) + 0.3;
        const [tx, ty] = tan(i), dx = x - p[0], dy = y - p[1];
        const along = len[i] + dx * tx + dy * ty, side = (tx * dy - ty * dx) / r;
        let l = 0.1 + 0.8 * Math.max(0, -0.5 * dx / r - 0.6 * dy / r + 0.62 * Math.sqrt(1 - depth[j]));
        const stripe = ((along + side * side * 7) % 27 + 27) % 27 < 9;
        // 丸いうろこ
        const row = Math.floor((side + 2) * r / 4.4), col = along / 4.8 + (row & 1) * 0.5;
        const su = col - Math.floor(col) - 0.5, sv = (side + 2) * r / 4.4 - row - 0.5;
        const q = su * su + sv * sv;
        if (r > 4.5) l += q > 0.27 ? -0.15 : su + sv < -0.34 ? 0.14 : 0;
        if (side > 0.62) l += 0.1;
        px(x, y, T(stripe ? BAND : SKIN, l, x, y));
      }
    }, "#10241c", 4);
    // 内側の腹のしわ
    for (let i = 8; i < pts.length - 24; i += 4) {
      const [tx, ty] = tan(i), r = rad(i), p = pts[i];
      line(p[0] - ty * r * 0.62, p[1] + tx * r * 0.62, p[0] - ty * (r - 1), p[1] + tx * (r - 1), "#c8e870");
    }
  }
  // 最初の数コマは先に作り、再生中の負担をならす
  for (let k = 0; k < 3; k++) still("tail" + k, () => tail(k));
  function paint(t) {
    const k = t <= 24 ? t : 48 - t;
    still("tail" + k, () => tail(k));
    // 背をすべるつや
    const s = t / 48;
    if (s < 0.7) {
      const a = -1.35 + s * 3.6;
      for (let i = 0; i < 9; i++) {
        const b = a + i * 0.035, x = 82 + Math.cos(b) * 49, y = 92 + Math.sin(b) * 49;
        if (i > 1 && i < 7) { px(x, y, "#fbffe0"); px(x, y + 1, "#e0fc8c"); } else px(x, y, "#e0fc8c");
      }
    }
    twinkle(t, 6, 30, 33, 9, "#c8f870", "#17602c");
    twinkle(t, 22, 143, 118, 7, "#ffe04c", "#a86a0c");
    twinkle(t, 36, 22, 137, 8, "#c8f870", "#17602c");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return chameleon_curled_tail_hi;
},
function(){
const hematocrit_slide_tray_hi = (() => {
  // 血球を数える医療用血球計算盤　12fps・48コマ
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

  const GLASS = R("#4c84a8 #78b4d0 #a4d8e8 #c8ecf4 #e4f8fc #ffffff");
  const EDGE = R("#1c3454 #2e5880 #4a86ac #74b8d0 #b0e4ee");
  const SILVER = R("#5c6888 #8490ac #a8b4cc #c8d2e2 #e4ecf4 #ffffff");
  const CELL = R("#7c1830 #b02c44 #dc5060 #f88880 #ffc4b4");
  // 台形の面上の座標 u(横 0..1) v(奥行 0..1)
  function at(u, v) {
    const l = 30 - v * 18, r = 134 + v * 18;
    return [l + (r - l) * u, 30 + v * 84];
  }
  const face = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
  function seg(u0, v0, u1, v1, c, w) {
    const a = at(u0, v0), b = at(u1, v1);
    line(a[0], a[1], b[0], b[1], c, w);
  }
  function slide() {
    // ガラスの厚み
    part(() => {
      poly([[12, 114], [152, 114], [151, 133], [147, 137], [17, 137], [13, 133]], (x, y) =>
        T(EDGE, 0.95 - (y - 114) / 27 + (H(x >> 1, 3) > 0.8 ? 0.12 : 0) - (x > 144 ? 0.2 : 0), x, y));
      line(14, 117, 150, 117, "#d8f8fc");
      line(14, 118, 150, 118, "#a4d8e8");
      line(18, 131, 146, 131, "#74b8d0");
      line(19, 136, 145, 136, "#1c3454");
    }, "#14243c");
    part(() => {
      poly(face(0, 0, 1, 1), (x, y) => {
        const d = (x + y * 1.3) % 90;
        return T(GLASS, 0.78 - (x * 0.25 + y) / 420 + (d < 14 ? 0.14 : d < 20 ? 0.07 : 0), x, y);
      });
    }, "#14243c");
    seg(0.008, 0.012, 0.992, 0.012, "#ffffff", 2);
    seg(0.008, 0.02, 0.008, 0.985, "#ffffff", 2);
    seg(0.99, 0.02, 0.99, 0.985, "#78b4d0", 2);
    seg(0.012, 0.99, 0.988, 0.99, "#ffffff", 2);
    // 両端のすりガラス
    for (const u of [0.035, 0.875]) {
      part(() => poly(face(u, 0.07, u + 0.09, 0.93), (x, y) => {
        const n = H(x, y);
        return n > 0.72 ? "#ffffff" : n > 0.28 ? "#dcecf2" : "#bcd8e6";
      }), "#78b4d0");
    }
    // 溝
    for (const u of [0.15, 0.82]) {
      poly(face(u, 0.02, u + 0.03, 0.98), (x, y) => T(EDGE, 0.55 + 0.2 * NZ(x * 0.3, y * 0.05), x, y));
      seg(u, 0.02, u, 0.98, "#2e5880");
      seg(u + 0.034, 0.02, u + 0.034, 0.98, "#ffffff", 2);
    }
    // 銀の計算室
    part(() => poly(face(0.21, 0.07, 0.79, 0.93), lin(SILVER, 30, 25, 140, 135)), "#2c3c60", 3);
    seg(0.217, 0.08, 0.783, 0.08, "#ffffff");
    seg(0.217, 0.08, 0.217, 0.92, "#ffffff");
    poly(face(0.245, 0.12, 0.755, 0.88), lin(SILVER, -40, -30, 170, 150, (x, y) => (H(x, y) - 0.5) * 0.05));
    // 細かな格子
    for (let i = 0; i <= 12; i++) {
      const u = 0.245 + i * 0.0425, v = 0.12 + i * 0.76 / 12, major = i % 4 === 0;
      seg(u, 0.12, u, 0.88, major ? "#2c3458" : "#8490ac");
      seg(0.245, v, 0.755, v, major ? "#2c3458" : "#8490ac");
      if (major) {
        seg(u + 0.006, 0.12, u + 0.006, 0.88, "#ffffff");
        seg(0.245, v + 0.012, 0.755, v + 0.012, "#ffffff");
      }
    }
    for (const [u, v] of [[0.19, 0.1], [0.81, 0.1], [0.19, 0.9], [0.81, 0.9]]) {
      const p = at(u, v);
      bead(p[0], p[1], 2, 2, SILVER);
    }
  }
  const cells = [[0.29, 0.2, 0, 4], [0.34, 0.27, 2, 3.4], [0.47, 0.38, 1.7, 4.2], [0.31, 0.55, 5.2, 4.4], [0.4, 0.75, 3.1, 4.6], [0.44, 0.69, 0.8, 3.4],
    [0.59, 0.18, 2.4, 3.8], [0.54, 0.55, 4, 4], [0.68, 0.67, 4.4, 4.6], [0.72, 0.8, 1.2, 3.6], [0.62, 0.79, 3.6, 3.2], [0.71, 0.48, 5.8, 3.4]];
  function paint(t) {
    const ph = t / 48 * TAU;
    still("slide", slide);
    for (const [u, v, o, r] of cells) {
      const p = at(u + Math.cos(ph + o) * 0.009, v + Math.sin(ph + o) * 0.012);
      const x = Math.round(p[0]), y = Math.round(p[1]);
      part(() => bead(x, y, r, r * 0.74, CELL), "#5c1028", 2);
      ell(x, y, r * 0.42, r * 0.28, "#b02c44");
      line(x - 1, y + 1, x + 1, y + 1, "#f88880");
      px(x - r * 0.5, y - r * 0.4, "#ffffff");
    }
    // 赤い光の粒
    const hot = at(0.69, 0.245), pulse = Math.sin(ph * 2), r = 7 + pulse * 1.6;
    ell(hot[0], hot[1], r + 7, (r + 7) * 0.8, (x, y) => {
      const d = Math.hypot(x - hot[0], (y - hot[1]) / 0.8);
      return d > r && BAYER[(y & 3) << 2 | (x & 3)] / 16 > (d - r) / 7 ? (d < r + 3 ? "#ff6c70" : "#f8a0ac") : 0;
    });
    part(() => bead(hot[0], hot[1], r, r, R("#8c0c28 #d41c34 #ff4450 #ff8c80 #ffdcd0")), "#5c0820");
    bead(hot[0] - 1, hot[1] - 1, r * 0.4, r * 0.4, R("#ff8c80 #ffdcd0 #ffffff"));
    spark(hot[0], hot[1], 11 + 5 * pulse, "#ff7c78");
    // ガラスを走る反射
    const sweep = -40 + t * 6;
    for (let y = 33; y < 112; y++) {
      const v = (y - 30) / 84, x = Math.round(sweep + (114 - y) * 0.55);
      for (const [dx, w] of [[0, 4], [7, 1]])
        for (let i = 0; i < w; i++) {
          const xx = x + dx + i;
          if (xx > 32 - v * 18 && xx < 132 + v * 18 && (i + y) % 2 === 0) px(xx, y, "#ffffff");
        }
    }
    twinkle(t, 12, 141, 31, 10, "#9fe4ff", "#2e5880");
    twinkle(t, 34, 24, 79, 9, "#9fe4ff", "#2e5880");
    twinkle(t, 40, 126, 127, 7, "#d8f8fc", "#2e5880");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hematocrit_slide_tray_hi;
},
function(){
const sudoku_number_grid_hi = (() => {
  // 色タイルで埋める九マスの数独盤　12fps・48コマ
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

  const WOOD = R("#2c1008 #52240e #7c3c16 #a45a22 #c87c34 #e4a052 #f8c880 #ffe8b4");
  const TILE = {
    r: R("#5c0c28 #8c1830 #c4283c #ec4848 #ff7c70 #ffb4a4 #ffe4d8"),
    b: R("#101c5c #1c348c #2a58c0 #3c84e8 #6cb4ff #acdcff #e4f6ff"),
    y: R("#6c3804 #a86408 #dc980c #fac41c #ffe048 #fff298 #fffce0"),
    g: R("#08382c #105c34 #1c8844 #30b454 #60d870 #a8f4a0 #e4ffd8")
  };
  const grain = (x, y) => {
    const w = y * 0.55 + NZ(x * 0.045, y * 0.12) * 9 + NZ(x * 0.2, y * 0.2) * 1.5;
    return (w % 3.2 < 0.7 ? -0.15 : w % 7 < 1 ? 0.08 : 0) + (H(x >> 2, y) - 0.5) * 0.07;
  };
  const vgrain = (x, y) => grain(y, x);
  const XS = [32, 65, 98], YS = [28, 61, 94];
  function board() {
    part(() => box(14, 130, 136, 16, WOOD, grain, 0.22, 0.2), "#1c0804");
    part(() => box(14, 10, 136, 126, WOOD, null, 0.45, 0.2), "#1c0804");
    // 四辺の板を斜めに継ぐ
    part(() => slab([[16, 12], [148, 12], [134, 26], [30, 26]], WOOD, grain, 0.72, 0.16), null);
    part(() => slab([[16, 134], [30, 124], [134, 124], [148, 134]], WOOD, grain, 0.5, 0.12), null);
    part(() => slab([[16, 12], [30, 26], [30, 124], [16, 134]], WOOD, vgrain, 0.62, 0.18), null);
    part(() => slab([[148, 12], [148, 134], [134, 124], [134, 26]], WOOD, vgrain, 0.42, 0.18), null);
    for (const [a, b, c, d] of [[16, 12, 30, 26], [148, 12, 134, 26], [16, 134, 30, 124], [148, 134, 134, 124]]) line(a, b, c, d, "#52240e");
    part(() => rect(29, 25, 106, 100, lin(WOOD, 135, 125, 10, -40, (x, y) => grain(x, y) * 0.5 - 0.22)), "#2c1008");
    line(30, 125, 134, 125, "#f8c880");
    line(135, 26, 135, 125, "#c87c34");
    for (const x of XS)
      for (const y of YS) {
        rect(x, y, 34 - 1, 31, "#2c1008");
        rect(x + 2, y + 3, 30, 27, (i, j) => T(WOOD, 0.14 + grain(i, j) * 0.5 - (j < y + 7 ? 0.1 : 0), i, j));
        line(x + 2, y + 30, x + 31, y + 30, "#a45a22");
      }
    for (const [x, y] of [[21, 17], [143, 17], [21, 130], [143, 130]]) {
      part(() => bead(x, y, 4, 4, TILE.y), "#3c1c04");
      line(x - 2, y - 2, x + 2, y + 2, "#a86408");
      px(x - 2, y - 1, "#fffce0");
    }
  }
  function tile(x, y, ramp) {
    part(() => {
      const w = 29, h = 29;
      poly([[x + 3, y], [x + w - 3, y], [x + w, y + 3], [x + w, y + h - 3], [x + w - 3, y + h], [x + 3, y + h], [x, y + h - 3], [x, y + 3]], (i, j) => {
        const a = i - x, b = j - y;
        let l;
        if (b > h - 6) l = 0.2 - (b - h + 6) * 0.03;
        else if (b < 3 || a < 3) l = a > w - 5 ? 0.5 : 0.8;
        else if (a > w - 4) l = 0.34;
        else l = 0.66 - (a + b) / 120 + ((a + b) < 24 && (a + b) > 17 ? 0.07 : 0);
        return T(ramp, l, i, j);
      });
      // ガラス質のハイライトと内側の彫り
      line(x + 5, y + 4, x + 13, y + 4, ramp[ramp.length - 1], 2);
      line(x + 4, y + 5, x + 4, y + 12, ramp[ramp.length - 1], 2);
      px(x + 17, y + 5, ramp[ramp.length - 2]);
      for (let k = 0; k < 24; k++) {
        const a = k / 24 * TAU, c = Math.cos(a) + Math.sin(a);
        px(x + 14.5 + Math.cos(a) * 7, y + 12.5 + Math.sin(a) * 7, ramp[c < 0 ? 5 : 14]);
      }
      bead(x + 14.5, y + 12.5, 5, 5, ramp);
    }, "#1c0804", 3);
  }
  const SET = ["r", "y", "b", "g", null, "r", "y", "b", "g"];
  function paint(t) {
    still("board", board);
    const sweep = 10 + t * 9;
    SET.forEach((k, i) => {
      if (!k) return;
      const x = XS[i % 3] + 2, y = YS[(i / 3) | 0] - 1;
      still("tile" + i, () => tile(x, y, TILE[k]));
      // 盤を斜めに流れる光
      for (let j = 2; j < 22; j++) {
        const a = sweep - y - j - x;
        for (let w = 0; w < 4; w++) if (a + w > 2 && a + w < 26 && (w + j) % 2 === 0) px(x + a + w, y + j, TILE[k][17]);
      }
    });
    let lift;
    if (t < 16) lift = Math.round(30 * (1 - Math.pow(t / 16, 3)));
    else if (t < 36) lift = t === 18 || t === 19 ? 3 : t === 20 ? 1 : 0;
    else lift = Math.round(30 * (0.5 - 0.5 * Math.cos((t - 36) / 12 * Math.PI)));
    if (t >= 16 && t < 32) rect(65, 61, 33, 31, t % 4 < 2 ? "#fff298" : "#ffe048");
    else rect(71 + (lift >> 3), 68 + (lift >> 3), 22 - (lift >> 2), 19 - (lift >> 3), "#180804");
    tile(67, 60 - lift, TILE.y);
    if (lift > 4) for (let k = 0; k < 3; k++) line(73 + k * 8, 92 - lift, 73 + k * 8, 96 - lift + (k % 2) * 4, "#ffe048");
    spark(72, 65 - lift, 6 + 2 * Math.sin(t / 6 * Math.PI), "#fff298");
    if (t >= 16 && t < 32) {
      const d = 19 + (t - 16) * 2.2;
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * TAU + 0.3, x = 81.5 + Math.cos(a) * d, y = 76 + Math.sin(a) * d;
        spark(x, y, (t < 24 ? 7 : 5 - (t - 24) / 2) - (i % 2) * 2, "#ffe048", "#7a4a08");
      }
    }
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sudoku_number_grid_hi;
},
function(){
const electric_skewer_rotisserie_hi = (() => {
  // 串がくるくる回る卓上自動焼き鳥機　12fps・48コマ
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

  const STEEL = R("#2c3048 #4a526c #737e9c #9ea9c4 #c6d0e4 #e8eef8 #ffffff");
  const RED = R("#3c0818 #6c0c20 #9c1428 #cc242c #ee4838 #ff7c60 #ffc0a8");
  const MEAT = R("#3c1408 #6c2a0c #9c4412 #cc681c #ec9430 #ffc058 #ffe8a0");
  const LEEK = R("#2c4814 #547820 #84ac38 #b4d858 #dcf08c #f8fcc8 #ffffe8");
  // 縦置き円筒の陰影
  const tube = (r, x0, x1, tex) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    let l = 0.08 + 0.8 * Math.max(0, Math.cos((u + 0.42) * 1.2));
    if (u > 0.8) l += 0.2;
    return T(r, l + (tex ? tex(x, y) : 0), x, y);
  };
  const brushed = (x, y) => (H(x, 5) - 0.5) * 0.13 + (NZ(x * 0.5, y * 0.08) - 0.5) * 0.1;
  function body() {
    part(() => {
      ell(82, 38, 52, 17, tube(STEEL, 30, 134, brushed));
      rect(30, 38, 105, 10, tube(STEEL, 30, 134, brushed));
    }, "#1c1c30");
    for (let a = 3.5; a < 5.9; a += 0.012) px(82 + Math.cos(a) * 45, 38 + Math.sin(a) * 13, "#ffffff");
    // つまみ
    part(() => rect(72, 16, 21, 9, tube(RED, 72, 92)), "#1c1c30");
    part(() => ell(82, 15, 13, 5, ball(RED, 79, 13, 15, 8)), "#1c1c30");
    line(75, 13, 82, 11, "#ffc0a8", 2);
    line(31, 45, 133, 45, "#4a526c");
    line(31, 47, 133, 47, "#ffffff");
    part(() => rect(30, 48, 105, 74, tube(STEEL, 30, 134, brushed)), "#1c1c30");
  }
  function chamber(glow) {
    part(() => rect(40, 50, 85, 71, (x, y) => {
      const d = Math.hypot((x - 82) / 52, (y - 124) / 58);
      const rib = (x - 40) % 12 < 2 ? -0.07 : 0;
      return T(R("#14060c #2a0a12 #4c1014 #7c1c10 #b03408 #e45c08 #ff9418"), 1.08 - d + glow + rib, x, y);
    }), "#2c2438");
    // 奥のヒーター管
    for (const y of [103, 111]) {
      line(42, y, 122, y, "#8c200c", 4);
      for (let x = 42; x <= 122; x++) {
        const hot = Math.sin(x * 0.35 + glow * 60 + y);
        rect(x, y - 1, 1, 2, hot > 0.4 ? "#fff6b0" : hot > -0.4 ? "#ffb428" : "#ff6c14");
      }
    }
  }
  function chunk(cx, y, hw, ramp, rot, onion) {
    part(() => {
      poly([[cx - hw + 3, y], [cx + hw - 3, y], [cx + hw, y + 3], [cx + hw, y + 11], [cx + hw - 3, y + 14], [cx - hw + 3, y + 14], [cx - hw, y + 11], [cx - hw, y + 3]], (x, yy) => {
        const u = (x - cx) / (hw + 1), v = (yy - y - 7) / 8;
        // 回転に合わせて表面の模様が流れる
        const lon = Math.asin(clamp(u, -1, 1)) - rot, n = NZ(lon * 4.2 + 20, yy * 0.45);
        let l = 0.14 + 0.72 * Math.max(0, -0.55 * u - 0.45 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u * 0.9))) + (n - 0.5) * 0.34;
        if (onion) l += (yy - y) % 4 === 0 ? -0.16 : 0.1;
        const seg = ((lon % 1.57) + 1.57) % 1.57;
        if (seg < 0.3 && Math.abs(v) < 0.75 && n > 0.28) l -= onion ? 0.3 : 0.42;
        else if (seg < 0.48 && seg > 0.3) l += 0.14;
        return T(ramp, l, x, yy);
      });
      line(cx - hw + 3, y + 2, cx - hw + 6, y + 2, "#fff6c0");
      px(cx - hw + 2, y + 4, "#fff6c0");
    }, "#260a04", 3);
  }
  function skewer(cx, k, ph) {
    const rot = ph * 3 + k * 2.1;
    line(cx, 52, cx, 118, "#e8d2a0", 3);
    line(cx + 1, 52, cx + 1, 118, "#9c7844");
    [61, 78, 95].forEach((y, i) => {
      const hw = 10 + Math.cos(rot + i * 1.9) * 1.6, sway = Math.round(Math.sin(rot + i) * 1.4);
      chunk(cx + sway, y, Math.round(hw), i === 1 ? LEEK : MEAT, rot + i * 1.3, i === 1);
    });
    part(() => rect(cx - 7, 52, 15, 6, tube(STEEL, cx - 7, cx + 7)), "#1c1c30");
    for (let m = 0; m < 6; m++) {
      const a = rot + m * TAU / 6;
      if (Math.cos(a) > 0.1) line(cx + Math.sin(a) * 6, 53, cx + Math.sin(a) * 6, 56, "#2c3048");
    }
  }
  function base() {
    part(() => ell(82, 123, 56, 9, tube(STEEL, 26, 138, brushed)), "#1c1c30", 3);
    part(() => {
      rect(26, 123, 113, 22, tube(RED, 26, 138));
      ell(82, 144, 56, 6, tube(RED, 26, 138));
    }, "#240610");
    for (let a = 0.12; a < 3.02; a += 0.01) {
      px(82 + Math.cos(a) * 55, 123 + Math.sin(a) * 8, "#ffffff");
      px(82 + Math.cos(a) * 55, 138 + Math.sin(a) * 7, a > 1.4 ? "#ff7c60" : "#6c0c20");
    }
    part(() => ell(82, 138, 9, 8, ball(STEEL, 79, 135, 12, 11)), "#240610");
    part(() => ell(82, 138, 5, 4.5, ball(STEEL, 85, 141, 9, 8)), "#4a526c");
    for (let i = 0; i < 4; i++) { rect(41 + i * 5, 135, 2, 8, "#3c0818"); rect(43 + i * 5, 136, 1, 8, "#ff7c60"); }
    for (const x of [38, 116]) part(() => box(x, 149, 12, 4, STEEL, null, 0.2, 0.2), "#14101c");
  }
  function paint(t) {
    const ph = t / 48 * TAU, glow = 0.035 * Math.sin(ph * 4);
    // 香ばしい湯気
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 4; i++) {
        const s = (i * 6 + t / 2 + k * 3) % 24;
        if (s > 21) continue;
        const x = 45 + k * 75 + Math.sin(s * 0.33 + ph + k * 2) * 4, y = 34 - s;
        const r = 1.6 + 2.6 * Math.sin((s + 1) / 23 * Math.PI);
        part(() => bead(x, y, r, r, R("#c8c4dc #e8e6f4 #ffffff")), "#8884a4");
      }
    still("body", body);
    still("chamber" + t % 12, () => chamber(glow));
    [57, 82, 107].forEach((cx, k) => skewer(cx, k, ph));
    // 硝子の映り込み
    for (let y = 60; y < 100; y++) {
      if (y % 9 > 6) continue;
      const x = 43 + ((100 - y) >> 2);
      px(x, y, "#e8c8d8"); px(x + 1, y, "#b88c9c");
    }
    still("base", base);
    const a = -1.4 + 0.8 * Math.sin(ph);
    line(82, 138, 82 + Math.cos(a) * 4, 138 + Math.sin(a) * 3.6, "#cc242c", 2);
    part(() => rect(106, 134, 8, 6, t % 16 < 12 ? "#ffe458" : "#ff8a20"), "#3c0818");
    px(107, 135, "#ffffff"); px(108, 135, "#ffffff");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_skewer_rotisserie_hi;
},
function(){
const paper_stump_blender_hi = (() => {
  // 木炭をぼかす紙巻きの擦筆三本セット　12fps・48コマ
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

  const PAPER = R("#6c6080 #948aa0 #b8aebc #d8cfd4 #eee8e2 #faf6ee #fffffc");
  const LEAD = R("#14121e #262336 #3c384c #575366 #767286 #9995a6 #bcb8c6");
  // 中心(cx,cy)を通る右上がりの擦筆。s は軸方向、v は幅方向
  function stump(cx, cy, half, wid, seed) {
    const ax = 0.7071, ay = -0.7071, cone = half - 27;
    part(() => fill(cx - half, cy - half, cx + half, cy + half, (x, y) => {
      const dx = x - cx, dy = y - cy, s = dx * ax + dy * ay, v = dx * -ay + dy * ax, a = Math.abs(s);
      if (a > half) return 0;
      const w = a < cone ? wid : 1.2 + (wid - 1.2) * (1 - (a - cone) / 27);
      if (Math.abs(v) > w + 0.3) return 0;
      const n = v / (w + 0.3);
      let l = 0.1 + 0.86 * Math.max(0, Math.cos((n + 0.42) * 1.22)) + (n > 0.82 ? 0.14 : 0);
      // 紙の繊維
      l += (NZ(s * 0.22 + seed, v * 1.3) - 0.5) * 0.14 + (H(x, y) - 0.5) * 0.07;
      const tip = a - (half - 19) + (NZ(v * 0.5 + seed, s * 0.3) - 0.5) * 11;
      if (tip > 0) {
        const rub = NZ(s * 0.6, v * 0.6 + seed);
        return T(LEAD, l * 0.85 + (rub - 0.5) * 0.3 + (a > half - 4 ? 0.12 : 0), x, y);
      }
      // 巻き紙のらせん段差
      const wrap = ((s + v * n * 0.45 + v * 1.25 + seed * 9) % 29 + 29) % 29;
      if (wrap < 1.3) l -= 0.34;
      else if (wrap < 2.8) l += 0.13;
      else if (wrap < 6) l -= 0.05;
      if (tip > -9 && H(x + 7, y) < 0.5 + tip * 0.05) l -= 0.26;
      return T(PAPER, l, x, y);
    }), "#2c2438", 6);
  }
  // こすった炭の跡
  function smudge(x0, y0, x1, y1, r, grow, seed) {
    const dx = x1 - x0, dy = y1 - y0;
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, grow);
      const d = Math.hypot(x - x0 - dx * s, y - y0 - dy * s) / r;
      if (d > 1) return 0;
      const dens = (1 - d * d) * (0.45 + NZ(x * 0.18 + seed, y * 0.5) * 0.9);
      return BAYER[(y & 3) << 2 | (x & 3)] / 16 + 0.04 < dens ? (dens > 0.85 ? "#605c74" : dens > 0.5 ? "#8c889e" : "#aaa6ba") : 0;
    });
  }
  function paint(t) {
    const ph = t / 48 * TAU;
    const grow = t < 32 ? t / 32 : t < 40 ? 1 : 1 - (t - 40) / 8;
    if (grow > 0.02) {
      smudge(83, 139, 142, 128, 10, grow, 3);
      smudge(20, 100, 25, 62, 8, grow, 8);
    }
    const b = k => Math.round(Math.sin(ph * 2 - k * 1.4) * 2.6);
    still("s0", () => stump(60, 64, 61, 10.5, 1), b(0), -b(0));
    still("s1", () => stump(86, 86, 68, 14, 2), b(1), -b(1));
    still("s2", () => stump(110, 108, 54, 9.5, 3), b(2), -b(2));
    // 穂先から舞う炭の粉
    for (let i = 0; i < 6; i++) {
      const k = (t * 1 + i * 8) % 24, x = [24, 41, 76][i % 3] - 4 + Math.sin(i * 3 + k * 0.2) * 5, y = [106, 135, 139][i % 3] - k * 0.5;
      if (k < 14) rect(x - (i % 3 ? 3 : 7), y, k < 7 ? 2 : 1, k < 7 ? 2 : 1, "#6c6880");
    }
    twinkle(t, 4, 126, 37, 11, "#c8c0e8", "#4c4470");
    twinkle(t, 20, 35, 33, 9, "#c8c0e8", "#4c4470");
    twinkle(t, 33, 138, 88, 8, "#c8c0e8", "#4c4470");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return paper_stump_blender_hi;
},
function(){
const gossip_telephone_bench_hi = (() => {
  // 小机と椅子が一体化したレトロ電話台　12fps・48コマ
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

  const WOOD = R("#200a08 #44180c #6c2a10 #944216 #bc6224 #dc8a38 #f8b860");
  const CUSH = R("#4c0820 #7c0c28 #ac1830 #d83438 #f4605c #ff9c8c #ffd4c4");
  const BAKE = R("#06040c #14101e #241e34 #3c344e #5c5474 #8c84a8 #d0c8e8");
  const BRASS = R("#6c4008 #a86c10 #dca420 #ffd44c #fff4b0");
  const grain = (x, y) => {
    const w = x * 0.75 + NZ(x * 0.1, y * 0.05) * 7;
    return (w % 3.6 < 0.8 ? -0.13 : 0) + (NZ(x * 0.7, y * 0.12) - 0.5) * 0.13;
  };
  const flat = (x, y) => grain(y, x);
  // ろくろ挽きの脚
  function leg(x, y0, y1, r) {
    part(() => {
      rod(x, y0, x, y1, r, r, WOOD, grain);
      for (const k of [0.16, 0.72]) {
        const y = y0 + (y1 - y0) * k;
        bead(x, y, r + 1.6, 3, WOOD, grain);
        line(x - r, y + 4, x + r, y + 4, "#44180c");
      }
      rect(x - r - 1, y1 - 3, r * 2 + 3, 4, "#44180c");
      line(x - r, y1 - 2, x + r - 1, y1 - 2, "#bc6224");
    }, "#140604");
  }
  function furniture() {
    leg(22, 108, 140, 3); leg(73, 108, 136, 3);
    // 背もたれ
    leg(17, 30, 112, 4.5); leg(68, 36, 100, 3.5);
    part(() => {
      poly([[13, 38], [16, 28], [26, 22], [42, 19], [58, 22], [70, 30], [73, 40], [70, 46], [13, 46]], lin(WOOD, 25, 10, 60, 62, flat));
    }, "#140604", 3);
    curve([[18, 33], [42, 23], [68, 34]], "#f8b860");
    curve([[19, 42], [42, 40], [68, 42]], "#44180c", 2);
    part(() => bead(42, 32, 9, 5.5, WOOD), "#44180c");
    bead(42, 32, 3, 2, BRASS);
    for (const x of [30, 42, 54]) {
      part(() => {
        rod(x, 47, x, 90, 2.4, 2.4, WOOD, grain);
        bead(x, 64, 4, 9, WOOD, grain);
      }, "#140604", 2);
    }
    // 座面
    part(() => box(14, 98, 68, 10, WOOD, flat, 0.45, 0.4), "#140604");
    part(() => {
      ell(48, 94, 33, 9, ball(CUSH, 40, 89, 40, 15, (x, y) => ((x + y) % 4 === 0 ? -0.07 : (x - y) % 4 === 0 ? 0.05 : 0)));
      rect(16, 94, 65, 5, (x, y) => T(CUSH, 0.56 - (x - 16) / 200 - (y - 94) / 16, x, y));
    }, "#2c0414", 3);
    curve([[17, 95], [30, 101], [66, 101], [80, 95]], "#ffd44c");
    for (const x of [30, 48, 66]) {
      bead(x, 92, 2.4, 2, CUSH);
      line(x - 5, 89, x - 2, 91, "#ac1830"); line(x + 5, 89, x + 2, 91, "#ac1830");
    }
    leg(18, 106, 149, 4.5); leg(77, 106, 149, 4.5);
    part(() => box(22, 130, 52, 5, WOOD, flat, 0.42, 0.4), "#140604");
    // 小机
    leg(89, 88, 149, 4); leg(145, 88, 149, 4);
    part(() => box(87, 90, 61, 18, WOOD, flat, 0.42, 0.3), "#140604");
    box(92, 93, 51, 12, WOOD, flat, 0.62, 0.3);
    line(92, 105, 143, 105, "#f8b860"); line(92, 93, 143, 93, "#44180c");
    part(() => bead(117.5, 99, 4, 3.6, BRASS), "#44180c");
    px(116, 97, "#ffffff");
    part(() => poly([[84, 80], [150, 80], [155, 87], [155, 90], [79, 90], [79, 87]], (x, y) =>
      y < 86 ? T(WOOD, 0.82 - (x - 80) / 260 + flat(x, y), x, y) : T(WOOD, y === 86 ? 1 : 0.42 + flat(x, y), x, y)), "#140604", 4);
    // 下の棚と電話帳
    part(() => box(88, 130, 58, 7, WOOD, flat, 0.56, 0.4), "#140604", 3);
    part(() => box(96, 122, 42, 8, R("#7c4c08 #bc800c #ecb420 #ffe068"), null, 0.55, 0.3), "#3c1c04");
    rect(98, 126, 39, 2, "#fff4d8"); rect(98, 128, 39, 1, "#d8c8a0");
    part(() => box(99, 115, 38, 7, R("#0c3c48 #146470 #249098 #70ccc4"), null, 0.55, 0.3), "#04181c");
    rect(101, 118, 34, 2, "#fff4d8"); line(106, 116, 126, 116, "#b4ece0");
  }
  function phone() {
    part(() => {
      poly([[101, 57], [134, 57], [139, 63], [147, 82], [146, 85], [89, 85], [88, 82], [96, 63]], (x, y) => {
        const u = (x - 117) / 30;
        return T(BAKE, 0.55 - u * 0.34 - (y - 57) / 80 + (u > -0.75 && u < -0.6 ? 0.28 : 0), x, y);
      });
    }, "#000004", 3);
    line(102, 59, 132, 59, "#8c84a8"); line(90, 82, 145, 82, "#3c344e");
    part(() => ell(117.5, 72, 14, 11, ball(R("#6c6c84 #a4a4bc #d8d8e8 #ffffff"), 112, 67, 19, 16)), "#06040c");
    ell(117.5, 72, 5, 4, "#fff4d0");
    line(116, 72, 120, 72, "#a86c10"); line(116, 74, 118, 74, "#a86c10");
    for (let i = 0; i < 9; i++) {
      const a = i / 10 * TAU + 0.9;
      const x = Math.round(117.5 + Math.cos(a) * 10), y = Math.round(72 + Math.sin(a) * 7.6);
      ell(x, y, 2.2, 1.8, "#14101e"); px(x - 1, y - 1, "#5c5474");
    }
    for (const x of [99, 133]) part(() => box(x, 49, 6, 10, BRASS, null, 0.5, 0.4), "#06040c");
  }
  function handset() {
    part(() => {
      const q = spline([[96, 48], [103, 39], [118, 36], [133, 39], [140, 48]], 12);
      for (const [x, y] of q) bead(x, y, 4.6, 4.6, BAKE);
      for (const x of [95, 141]) {
        bead(x, 49, 10, 7.5, BAKE);
        ell(x, 54, 8, 3, "#14101e");
      }
    }, "#000004", 4);
    curve([[101, 38], [111, 33], [123, 33], [133, 37]], "#d0c8e8");
    for (const x of [91, 137]) { line(x, 45, x + 4, 44, "#d0c8e8"); px(x - 1, 47, "#d0c8e8"); }
  }
  function paint(t) {
    const ph = t / 48 * TAU, ring = t < 22;
    still("furniture", furniture);
    still("phone", phone);
    const j = ring ? [0, 2, 0, -2][t % 4] : 0;
    still("handset", handset, j, ring && t % 4 === 1 ? -2 : 0);
    // うねるコード
    let ox = 143 + j, oy = 55;
    for (let i = 1; i <= 90; i++) {
      const s = i / 90, x = 143 + j * (1 - s) + Math.sin(s * Math.PI) * 9 + Math.cos(i * 0.8 + ph * 2) * 3, y = 55 + s * 27 + Math.sin(i * 0.8 + ph * 2) * 1.6;
      line(ox, oy, x, y, i % 8 < 3 ? "#8c84a8" : "#241e34", 2);
      ox = x; oy = y;
    }
    if (ring && t % 8 < 5) {
      const d = (t % 8);
      part(() => {
        for (const [x0, y0, x1, y1] of [[86, 37, 81, 33], [97, 27, 94, 20], [117, 25, 117, 17], [137, 27, 141, 20], [148, 37, 152, 34]]) {
          const dx = (x1 - x0) * d * 0.08, dy = (y1 - y0) * d * 0.08;
          line(x0 + dx, y0 + dy, x1 + dx, y1 + dy, "#ffe458", 2);
        }
      }, "#7a4a08");
    }
    twinkle(t, 26, 30, 91, 9, "#ffc0b0", "#7c0c28");
    twinkle(t, 34, 103, 66, 8, "#c8c0f0", "#14101e");
    twinkle(t, 40, 146, 82, 9, "#ffd078", "#6c2a10");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gossip_telephone_bench_hi;
},
function(){
const slide_carousel_projector_hi = (() => {
  // 円盤トレイが回るレトロなスライド映写機　12fps・48コマ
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

  const CREAM = R("#5c4038 #8c6c58 #b49474 #d4bc94 #ecdcb4 #faf0d0 #fffcec");
  const DARK = R("#08060e #141220 #262336 #3e3a54 #5c5874 #8884a0 #c0bcd8");
  const CHROME = R("#3c4460 #6c7894 #a0aac4 #ccd4e8 #ffffff");
  const speck = (x, y) => (H(x, y) - 0.5) * 0.08;
  function body() {
    for (const x of [58, 134]) part(() => box(x, 140, 14, 8, DARK, null, 0.35, 0.3), "#05040a");
    // 上面、正面、側面
    part(() => poly([[46, 85], [62, 72], [154, 72], [141, 87]], lin(CREAM, 40, 62, 210, 100, speck)), "#2c180c");
    part(() => poly([[141, 87], [154, 72], [154, 126], [141, 142]], lin(CREAM, 70, 30, 170, 150, speck)), "#2c180c");
    part(() => slab([[46, 86], [142, 86], [142, 143], [46, 143]], CREAM, speck, 0.66, 0.24), "#2c180c");
    line(47, 87, 141, 87, "#fffcec", 2);
    part(() => rect(47, 124, 95, 9, (x, y) => T(R("#6c140c #a8281c #d8482c #f87c48 #ffc090"), 0.8 - (x - 47) / 170 - (y - 124) / 16, x, y)), "#2c180c");
    poly([[142, 124], [153, 110], [153, 118], [142, 133]], "#8c2014");
    // 放熱の溝
    for (let i = 0; i < 6; i++) {
      const x = 106 + i * 6;
      rect(x, 95, 3, 23, "#5c4038"); rect(x + 3, 95, 1, 23, "#fffcec"); rect(x, 95, 1, 23, "#3c241c");
    }
    part(() => bead(70, 108, 10, 10, CHROME), "#2c180c");
    part(() => bead(70, 108, 6.5, 6.5, DARK), "#05040a");
    part(() => box(88, 96, 9, 7, R("#7c1408 #c42c1c #f85c3c #ffb090"), null, 0.55, 0.3), "#2c180c");
    for (const [x, y] of [[50, 90], [137, 90], [50, 138], [137, 138]]) { bead(x, y, 2.4, 2.4, CHROME); line(x - 1, y + 1, x + 1, y - 1, "#3c4460"); }
    // レンズ鏡筒
    part(() => rect(32, 93, 17, 33, (x, y) => T(DARK, 0.1 + 0.75 * Math.max(0, Math.cos((y - 101) / 17)), x, y)), "#05040a");
    part(() => rect(17, 97, 17, 25, (x, y) => T(DARK, 0.1 + 0.8 * Math.max(0, Math.cos((y - 103) / 13)) + ((x % 3) === 0 ? -0.16 : 0.04), x, y)), "#05040a");
    part(() => ell(17, 109.5, 6, 13, lin(CHROME, 12, 92, 24, 128)), "#05040a");
    line(46, 94, 46, 125, "#c0bcd8", 2);
  }
  function tray() {
    part(() => {
      ell(96, 65, 54, 19, DARK[3]);
      rect(42, 50, 109, 15, (x, y) => {
        const u = (x - 96) / 55;
        return T(DARK, 0.1 + 0.62 * Math.max(0, Math.cos((u + 0.45) * 1.25)) + (y === 53 ? 0.25 : 0), x, y);
      });
    }, "#05040a", 5);
    part(() => ell(96, 49, 54, 19, lin(DARK, 40, 25, 180, 90, speck)), "#05040a");
    for (let a = 3.2; a < 5.6; a += 0.008) px(96 + Math.cos(a) * 51, 49 + Math.sin(a) * 17, "#8884a0");
    for (let a = 0.3; a < 2.9; a += 0.008) px(96 + Math.cos(a) * 52, 49 + Math.sin(a) * 18, "#5c5874");
  }
  const TINT = [R("#8c1c18 #e84c3c #ff9c84"), R("#14548c #2c9ce8 #94dcff"), R("#8c6408 #e8b41c #fff094"), R("#186c34 #3cc458 #b0f49c"), R("#5c2484 #b460d8 #ecb4ff")];
  function paint(t) {
    const k = t % 16, step = Math.floor(t / 16) + (k < 6 ? (1 - Math.cos(k / 6 * Math.PI)) / 2 : 1);
    const turn = step * TAU / 20, changing = k < 4;
    // 光束
    if (!changing) {
      const flash = k < 8 ? 0.2 : 0;
      fill(11, 80, 18, 139, (x, y) => {
        const s = (18 - x) / 7, half = 11 + s * 18, d = Math.abs(y - 109.5) / half;
        if (d > 1) return 0;
        const flow = (x + t) % 8 < 2 ? 0.18 : 0;
        return BAYER[(y & 3) << 2 | (x & 3)] / 16 < (1 - s * 0.45) * (1 - d * 0.6) + flow + flash ? (d < 0.35 ? "#fffbe0" : d < 0.7 ? "#ffe468" : "#f4ac28") : 0;
      });
    }
    still("body", body);
    ell(16, 109.5, 3.4, 10, changing ? "#3c6ca8" : "#fff4a8");
    ell(16, 107, 2, 4, changing ? "#8cc4f0" : "#ffffff");
    line(70 + Math.cos(turn * 4) * 1, 108, 70 + Math.round(Math.cos(turn * 5) * 5), 108 + Math.round(Math.sin(turn * 5) * 5), "#e8e4f4", 2);
    part(() => rect(88, 109, 9, 7, t % 12 < 8 ? "#5cf884" : "#1c8448"), "#2c180c");
    still("tray", tray);
    const list = [];
    for (let i = 0; i < 20; i++) list.push([i / 20 * TAU + turn, i]);
    list.sort((a, b) => Math.sin(a[0]) - Math.sin(b[0]));
    for (const [a, i] of list) {
      const x = Math.round(96 + Math.cos(a) * 43), y = Math.round(49 + Math.sin(a) * 14), tint = TINT[i % 5];
      part(() => {
        rect(x - 3, y - 9, 7, 9, (xx, yy) => (xx - x > 1 ? "#c0b8c8" : "#f8f4ec"));
        rect(x - 1, y - 7, 4, 4, (xx, yy) => T(tint, 1 - (xx - x + 1 + yy - y + 7) / 7, xx, yy));
      }, "#14101c");
    }
    // 中央の固定リング
    part(() => {
      ell(96, 47, 23, 8, lin(CREAM, 70, 30, 130, 70));
      rect(73, 37, 47, 10, (x, y) => T(CREAM, 0.15 + 0.7 * Math.max(0, Math.cos(((x - 96) / 24 + 0.45) * 1.25)), x, y));
    }, "#2c180c", 4);
    part(() => ell(96, 37, 23, 8, lin(CREAM, 70, 25, 135, 55)), "#2c180c");
    part(() => ell(96, 36, 9, 3, "#c4442c"), "#5c140c");
    line(91, 34, 97, 34, "#ff9c74");
    const m = turn;
    part(() => bead(96 + Math.cos(m) * 16, 37 + Math.sin(m) * 5, 3, 2, CHROME), "#2c180c");
    if (k === 6 || k === 7) part(() => { line(143, 26, 149, 20, "#ffe458", 2); line(137, 22, 138, 14, "#ffe458", 2); }, "#7a4a08");
    twinkle(t, 7, 18, 108, 7, "#ffe458", "#a86c10");
    twinkle(t, 23, 134, 45, 9, "#c0bcd8", "#141220");
    twinkle(t, 39, 52, 92, 10, "#fff094", "#8c6c58");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return slide_carousel_projector_hi;
},
function(){
const wheatstone_bridge_lab_hi = (() => {
  // 菱形回路で抵抗を測るブリッジ実験板　12fps・48コマ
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

  const BOARD = R("#3c1808 #6c3414 #9c5420 #c47c34 #e0a050 #f4c478 #ffe4ac");
  const BRASS = R("#4c2c04 #84540c #c08c18 #ecbc30 #ffe264 #fffbd0");
  const BODY = R("#6c4420 #9c6c38 #c89860 #ecc488 #ffe4b4 #fff6dc");
  const STEEL = R("#44485c #787c94 #b0b4c8 #e0e4f0 #ffffff");
  const grain = (x, y) => {
    const w = y * 0.42 + NZ(x * 0.035, y * 0.08) * 8 + NZ(x * 0.16, y * 0.1) * 1.4;
    return (w % 3 < 0.6 ? -0.13 : w % 8 < 1.2 ? 0.07 : 0) + (H(x >> 2, y) - 0.5) * 0.06;
  };
  const T0 = [82, 25], L = [27, 73], Rt = [137, 73], B = [82, 122];
  const EDGES = [[T0, L], [T0, Rt], [L, B], [Rt, B]];
  const BANDS = [["#d42430", "#8c4414", "#fcd024", "#d8a838"], ["#2458d0", "#28a448", "#fcd024", "#d8a838"], ["#f87818", "#fcf8f0", "#9438b0", "#d8a838"], ["#8c4414", "#18101c", "#d42430", "#d8a838"]];
  function board() {
    part(() => box(11, 136, 142, 14, BOARD, grain, 0.24, 0.24), "#1c0804");
    part(() => box(11, 12, 142, 126, BOARD, grain, 0.56, 0.3), "#1c0804", 3);
    line(13, 14, 150, 14, "#ffe4ac"); line(13, 14, 13, 135, "#ffe4ac");
    line(14, 136, 151, 136, "#3c1808");
    // 節目
    for (const [x, y] of [[42, 36], [124, 114], [120, 30]]) {
      ell(x, y, 6, 3, "#9c5420"); ell(x, y, 3.5, 1.6, "#6c3414");
    }
    for (const [x, y] of [[19, 20], [145, 20], [19, 129], [145, 129]]) {
      part(() => bead(x, y, 3.6, 3.6, STEEL), "#2c1008");
      line(x - 2, y + 1, x + 2, y - 1, "#44485c");
    }
    // 被覆線と銅線
    const wire = (p, main, lit, dark) => {
      curve(p.map(q => [q[0] + 2, q[1] + 3]), "#6c3414", 3);
      curve(p, dark, 4); curve(p, main, 2); curve(p.map(q => [q[0] - 1, q[1] - 1]), lit);
    };
    wire([T0, [70, 17], [40, 20], [24, 34], [22, 58], L], "#e8a858", "#ffe0a8", "#8c4414");
    wire([L, [50, 68], [62, 73]], "#b860c8", "#ecb0f4", "#5c2468");
    wire([[102, 73], [114, 78], Rt], "#b860c8", "#ecb0f4", "#5c2468");
    wire([T0, [86, 16], [106, 15], [118, 18]], "#e4303c", "#ff9c94", "#7c0c18");
    wire([B, [88, 132], [108, 132], [120, 128]], "#2c60d8", "#94c4ff", "#0c2468");
    for (const [x, y] of [[121, 19], [123, 128]]) {
      part(() => { bead(x, y, 5, 5, y < 60 ? R("#7c0c18 #d42430 #ff6c64 #ffc8c0") : R("#0c2468 #2458c8 #5c98f8 #c8e4ff")); ell(x, y, 2, 2, "#14101c"); }, "#1c0804", 3);
    }
    for (const [a, b] of EDGES) {
      line(a[0] + 2, a[1] + 3, b[0] + 2, b[1] + 3, "#6c3414", 3);
      line(a[0], a[1], b[0], b[1], "#8c4414", 4);
      line(a[0], a[1], b[0], b[1], "#f09c4c", 2);
      line(a[0] - 1, a[1] - 1, b[0] - 1, b[1] - 1, "#ffd898");
    }
    // 色帯抵抗
    EDGES.forEach(([a, b], n) => {
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
      if (ux < 0) { ux = -ux; uy = -uy; }
      part(() => fill(mx - 22, my - 22, mx + 22, my + 22, (x, y) => {
        const s = (x - mx) * ux + (y - my) * uy, v = (y - my) * ux - (x - mx) * uy, q = Math.abs(s);
        const w = q > 10 ? 8 : q > 8 ? 7 : 6.2;
        if (q > 17 || Math.abs(v) > w || (q > 15.5 && Math.abs(v) > w - 2)) return 0;
        const k = v / w;
        const light = 0.12 + 0.82 * Math.max(0, Math.cos((k + 0.45) * 1.2));
        const band = s > -10 && s < -6 ? 0 : s > -3 && s < 1 ? 1 : s > 4 && s < 8 ? 2 : s > 11 && s < 13.5 ? 3 : -1;
        if (band >= 0) return k < -0.45 && k > -0.75 ? "#fff6dc" : k > 0.45 ? "#3c2030" : BANDS[n][band];
        return T(BODY, light, x, y);
      }), "#2c1008", 4);
    });
    for (const [x, y] of [T0, L, Rt, B]) {
      part(() => bead(x, y, 8, 8, BRASS), "#2c1008", 4);
      part(() => bead(x, y, 4.5, 4.5, BRASS), "#84540c");
      line(x - 2, y + 2, x + 2, y - 2, "#4c2c04", 2);
      px(x - 4, y - 5, "#ffffff"); px(x - 5, y - 4, "#ffffff");
    }
    // 検流計
    part(() => bead(82, 73, 28, 28, BRASS), "#2c1008", 6);
    part(() => ell(82, 73, 22.5, 22.5, ball(BRASS, 92, 84, 36, 36)), "#4c2c04");
    part(() => ell(82, 73, 20, 20, (x, y) => T(R("#d8ccac #ece4c8 #fcf8e8 #fffef8"), 1.1 - Math.hypot(x - 74, y - 64) / 42, x, y)), "#84540c");
    for (let i = -10; i <= 10; i++) {
      const a = -Math.PI / 2 + i * 0.1, r = i % 5 ? 15 : 13;
      line(82 + Math.cos(a) * r, 78 + Math.sin(a) * r, 82 + Math.cos(a) * 18, 78 + Math.sin(a) * 18, i === 0 ? "#d42430" : "#3c3448");
    }
    rect(73, 86, 19, 2, "#8c7c5c"); rect(76, 89, 13, 1, "#8c7c5c");
  }
  function paint(t) {
    still("board", board);
    // 針は大きく揺れてから中央で静止する
    const swing = t < 28 ? Math.sin(t * 0.75) * 0.85 * Math.pow(1 - t / 28, 1.4) : 0;
    const a = -Math.PI / 2 + swing;
    line(83, 81, 83 + Math.cos(a) * 18, 81 + Math.sin(a) * 18, "#c8bc9c", 2);
    line(82, 79, 82 + Math.cos(a) * 19, 79 + Math.sin(a) * 19, "#dc141c", 2);
    part(() => bead(82, 80, 4, 4, STEEL), "#2c2838");
    line(70, 63, 74, 59, "#ffffff", 2); px(68, 67, "#ffffff"); px(68, 68, "#ffffff");
    // 電流の粒は左右対称に流れる
    for (let i = 0; i < 3; i++) {
      const s = ((t / 24 + i / 3) % 1) * 2;
      for (const side of [L, Rt]) {
        const p = s < 1 ? T0 : side, q = s < 1 ? side : B, f = s % 1;
        const x = Math.round(p[0] + (q[0] - p[0]) * f), y = Math.round(p[1] + (q[1] - p[1]) * f);
        part(() => bead(x, y, 4, 4, R("#ffac10 #ffd428 #fff47c #ffffff #ffffff")), "#8c4400");
        for (const d of [6, -6]) { px(x + d, y, "#fff47c"); px(x, y + d, "#fff47c"); }
      }
    }
    if (t >= 28 && t < 42) {
      const r = 30 + (t - 28) * 0.8;
      for (let i = 0; i < 8; i++) {
        const b = i / 8 * TAU + 0.39;
        spark(82 + Math.cos(b) * r, 73 + Math.sin(b) * r * 0.9, t < 37 ? 5 : 3, "#8cf4a8", "#1c6c3c");
      }
    }
    twinkle(t, 10, 141, 41, 8, "#ffe264", "#84540c");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wheatstone_bridge_lab_hi;
},
function(){
const ski_rack_wooden_slats_hi = (() => {
  // ゲレンデ前に並ぶ木製のスキー板立て柵　12fps・48コマ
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

  const LOG = R("#1c0a04 #3c1c0c #623014 #8c4a1e #b46c30 #d8964c #f4c884");
  const SNOW = R("#5c74a8 #8ca4d0 #b4c8ea #d8e8fa #f0f8ff #ffffff");
  const RED = R("#480818 #7c0c24 #b41830 #e42c3c #ff6460 #ff9c90 #ffd8cc");
  const BLUE = R("#08103c #102468 #1c409c #2c68d4 #4c9cf8 #8cccff #d8f0ff");
  const bark = (x, y) => (NZ(x * 0.14, y * 0.9) - 0.5) * 0.34 + (NZ(x * 0.5, y * 0.5) - 0.5) * 0.12;
  const barkV = (x, y) => bark(y, x);
  function beam(x0, x1, y, r) {
    part(() => rod(x0, y, x1, y, r, r, LOG, bark), "#100400", 3);
    for (const x of [x0, x1]) {
      part(() => ell(x, y, 3, r, "#e4b478"), "#100400");
      ell(x, y, 1.8, r * 0.6, "#b46c30"); ell(x, y, 0.8, r * 0.25, "#e4b478");
    }
  }
  function post(x) {
    part(() => rod(x, 36, x, 140, 7, 7.5, LOG, barkV), "#100400", 4);
    for (const y of [62, 104]) { ell(x + 1, y, 2.6, 3.6, "#3c1c0c"); ell(x + 1, y, 1, 1.8, "#8c4a1e"); }
    for (const y of [55, 112]) {
      part(() => box(x - 9, y, 19, 6, LOG, null, 0.3, 0.3), "#100400");
      line(x - 8, y + 2, x + 8, y + 2, "#d8964c");
    }
  }
  function ski(x, top, lean, ramp) {
    const bot = 140;
    part(() => {
      for (let y = top; y <= bot; y++) {
        const s = (y - top) / (bot - top), tip = y - top;
        let cx = x + lean * (1 - s);
        if (tip < 18) cx += lean * (18 - tip) * (18 - tip) * 0.006;
        const w = tip < 2 ? 3 : tip < 5 ? 7 : tip < 9 ? 10 : y > bot - 3 ? 10 : 12;
        const x0 = Math.round(cx - w / 2);
        for (let i = 0; i < w; i++) {
          let l = i === 0 ? 0.82 : i === 1 ? 0.68 : i >= w - 1 ? 0.14 : i >= w - 3 ? 0.3 : 0.5;
          l -= (y - top) / (bot - top) * 0.1;
          let col = T(ramp, l, x0 + i, y);
          const stripe = tip - 30 + (i >> 1);
          if (w > 8 && (stripe >= 0 && stripe < 4 || stripe >= 7 && stripe < 9)) col = i >= w - 3 ? "#d8a420" : "#ffe048";
          if (w > 8 && i === 4 && tip > 44 && y < 96) col = "#fff8f0";
          px(x0 + i, y, col);
        }
      }
    }, "#14102c", 4);
    // 金具
    const by = 86, bx = Math.round(x + lean * (1 - (by - top) / (bot - top)));
    part(() => {
      box(bx - 5, by, 11, 16, R("#14101c #2c2840 #484464 #74708c"), null, 0.5, 0.5);
      box(bx - 4, by + 4, 9, 5, R("#6c7088 #a8acc4 #e8ecf8"), null, 0.55, 0.5);
    }, "#14102c");
    line(bx - 2, by + 12, bx + 2, by + 12, ramp[12]);
    part(() => ell(x + lean * 0.95, top + 6, 1.4, 1.4, "#e8ecf8"), "#14102c");
  }
  function drift(x, y, rx, ry) {
    part(() => ell(x, y, rx, ry, ball(SNOW, x - rx * 0.2, y - ry * 0.4, rx * 1.3, ry * 1.7, (i, j) => (NZ(i * 0.2, j * 0.2) - 0.5) * 0.16)), "#34447c");
  }
  function rack() {
    drift(82, 141, 68, 10);
    post(24); post(140);
    beam(14, 150, 60, 5.5); beam(14, 150, 116, 5.5);
    ski(45, 24, 3, RED); ski(58, 27, 3, RED);
    ski(77, 18, 1, BLUE); ski(91, 21, -1, BLUE);
    ski(110, 28, -3, RED); ski(123, 31, -3, RED);
    beam(27, 137, 123, 4.5);
    // 雪帽子
    for (const x of [24, 140]) {
      part(() => {
        bead(x, 34, 12, 7, SNOW); bead(x - 4, 31, 7, 5, SNOW);
        rect(x - 9, 35, 19, 3, SNOW[9]);
        rect(x - 7, 38, 3, 4, SNOW[9]); rect(x + 4, 38, 4, 2, SNOW[9]); rect(x + 5, 40, 2, 3, SNOW[7]);
      }, "#34447c", 3);
    }
    for (const [x, w] of [[33, 6], [68, 4], [101, 5], [134, 4]]) {
      part(() => { ell(x, 55, w, 2.6, SNOW[13]); rect(x - w + 1, 55, w * 2 - 1, 2, SNOW[10]); }, "#5c74a8");
    }
    drift(35, 141, 22, 8); drift(127, 141, 25, 9); drift(80, 146, 34, 5.5);
  }
  function paint(t) {
    still("rack", rack);
    // スキー板を走るつや
    [45, 58, 77, 91, 110, 123].forEach((x, i) => {
      const y = ((t * 4 + i * 29) % 192) + 14;
      for (let j = 0; j < 9; j++) {
        const yy = y + j - (i % 2) * 4;
        if (yy > 36 && yy < 80) { px(x - 4 + (j >> 2), yy, "#ffffff"); px(x - 3 + (j >> 2), yy, i === 2 || i === 3 ? "#d8f0ff" : "#ffd8cc"); }
      }
    });
    // 舞う雪
    for (let i = 0; i < 14; i++) {
      const s = (t + i * 17) % 48;
      const x = Math.round(20 + (i * 47) % 125 + Math.sin(s / 48 * TAU * 2 + i) * 5);
      const y = Math.round(16 + s * 2.7);
      part(() => {
        rect(x - 1, y - 1, 2, 2, "#ffffff");
        if (i % 3 === 0) { rect(x - 3, y - 1, 6, 2, "#ffffff"); rect(x - 1, y - 3, 2, 6, "#ffffff"); px(x, y, "#b4c8ea"); }
      }, "#5c74a8");
    }
    twinkle(t, 5, 74, 37, 10, "#c0e4ff", "#14102c");
    twinkle(t, 21, 42, 70, 9, "#ffe0d0", "#14102c");
    twinkle(t, 36, 113, 46, 10, "#ffe0d0", "#14102c");
  }

  return function(frame = 0) {
    screen.fill(0);
    g = screen;
    paint(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ski_rack_wooden_slats_hi;
}
]);
