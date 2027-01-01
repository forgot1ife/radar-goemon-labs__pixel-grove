window.pixelBatch("9891-mono",[
function(){
const daily_toothpaste_brush_mono = (() => {
  // 歯磨きセット　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  const mint = cyl(22, 84, [[0, 0.55], [0.15, 1], [0.28, 0.72], [0.68, 0.6], [1, 0.2]]);
  let face;
  const tube_ = bake(() => {
    rrect(39, 118, 30, 23, 4, (x, y) => (mod(x, 4) < 1 ? 0 : cyl(39, 68, [[0, 0.65], [0.3, 1], [1, 0.25]])(x, y)), 2.5);
    rrect(43, 110, 22, 8, 1, cyl(43, 64, [[0, 0.7], [0.3, 1], [1, 0.3]]), 2);
    face = poly([[25, 28], [83, 28], [81, 60], [72, 110], [36, 110], [27, 60]], mint, 2.5);
    rrect(24, 17, 61, 12, 1, (x, y) => (mod(x, 5) < 2 ? 0.25 : y < 21 ? 1 : 0.7), 2.5);
    seg(25, 25, 83, 25, 0, 1);
    // 流れる帯の模様
    for (let x = 30; x <= 78; x++) {
      const y = 86 + Math.sin((x - 30) * 0.12) * 6 - (x - 30) * 0.12;
      const e = (y - 60) * 0.18;
      if (x < 29 + e || x > 79 - e) continue;
      seg(x, y, x, y + 5, 1, 1); dot(x, y - 1, 0); dot(x, y + 6, 0);
      if (x > 32 + e && x < 76 - e) { dot(x, y + 10, 1); dot(x, y + 11, 1); }
    }
    // 歯のマーク
    ell(54, 55, 17, 17, 1, 2);
    poly([[44, 48], [48, 44], [54, 47], [60, 44], [64, 48], [63, 57], [60, 68], [57, 68], [54, 60], [51, 68], [48, 68], [45, 57]], (x) => (x > 58 ? 0.72 : 1), 2);
    dot(50, 53, 0); dot(50, 54, 0); dot(58, 53, 0); dot(58, 54, 0);
    path([[51, 56], [54, 58], [57, 56]], 0, 1);
  });
  const brushLayer = bake(() => {
    tube([[112, 132], [117, 92]], 8.5, cyl(104, 127, [[0, 0.25], [0.3, 0.85], [0.5, 0.35], [1, 0.08]]), 2.5);
    tube([[117, 94], [122, 58]], 4.2, cyl(112, 127, [[0, 0.5], [0.35, 0.9], [1, 0.2]]), 2.5);
    ell(111.5, 133, 2.8, 2.8, 0, 0); ell(111.5, 133, 1.4, 1.4, 1, 0);
    for (let i = 0; i < 4; i++) seg(111 + i * 0.6, 118 - i * 5, 119 + i * 0.6, 119 - i * 5, 0, 2);
    rrect(117, 20, 15, 44, 7, cyl(117, 131, [[0, 0.5], [0.3, 0.95], [0.55, 0.4], [1, 0.1]]), 2.5);
    rrect(101, 25, 16, 33, 2, (x, y) => (mod(y, 5) === 0 ? 0 : y > 44 && mod(y, 10) < 5 ? 0.55 : x > 113 ? 0.6 : 1), 2);
    seg(121, 28, 121, 52, 1, 1);
  });
  function scene(f, t) {
    paste(tube_);
    shine(face, 55 + f * 4.2, false, 6);
    // 歯ブラシは根元を支点に少し揺らす
    const amp = Math.sin(t * 2) * 3.2;
    for (let k = 0; k < brushLayer.i.length; k++) {
      const i = brushLayer.i[k], y = (i / S) | 0, x = (i % S) + Math.round(amp * clamp((136 - y) / 110));
      if (x > 0 && x < S - 1) g[y * S + x] = brushLayer.c[k];
    }
    const sx = y => amp * clamp((136 - y) / 110);
    for (const [x, y, r, p] of [[102, 30, 7, 0], [98, 40, 5.5, 2], [104, 47, 6, 4], [108, 22, 5, 1], [97, 52, 3.5, 3]]) {
      bubble(x + sx(y), y + Math.sin(t * 2 + p) * 1.2, r + Math.sin(t * 4 + p) * 0.6);
    }
    twinkle(f, 4, 98 + sx(24), 22, 10);
    twinkle(f, 22, 138, 78, 8);
    twinkle(f, 34, 90, 104, 7);
    twinkle(f, 16, 16, 44, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_toothpaste_brush_mono;
},
function(){
const daily_shampoo_pump_mono = (() => {
  // 青いシャンプー瓶　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  const aqua = cyl(40, 114, [[0, 0.45], [0.1, 0.95], [0.18, 1], [0.24, 0.65], [0.7, 0.55], [0.88, 0.3], [1, 0.5]]);
  let bottle;
  const body = bake(() => {
    bottle = rrect(41, 60, 73, 82, 20, (x, y) => aqua(x, y) - (y > 132 ? 0.2 : 0), 2.5);
    rrect(63, 50, 29, 11, 3, (x, y) => (mod(x, 4) < 1 ? 0.15 : cyl(63, 91, [[0, 0.7], [0.25, 1], [1, 0.25]])(x, y)), 2.5);
  });
  const label = bake(() => {
    ell(77.5, 101, 23, 27, grad(60, 80, 100, 128, [[0, 1], [0.7, 1], [1, 0.75]]), 2);
    arc(77.5, 101, 19.5, 23.5, 0, TAU, 0, 1);
    shape(66, 85, 90, 111, (x, y) => {
      const v = y - 101;
      return v >= 0 ? Math.hypot(x - 77.5, v) <= 9.5 : v > -17 && Math.abs(x - 77.5) <= 9.5 * Math.pow(1 + v / 17, 0.9);
    }, ball(77.5, 101, 10, 12, 0.1, 0.85), 1.5);
    arc(77.5, 101, 5.5, 5.5, 1.9, 3.1, 1, 2);
    for (let i = 0; i < 4; i++) dot(68 + i * 6, 118 - (i % 2) * 2, 0);
    seg(70, 121, 86, 121, 0, 1);
  });
  function pump(push) {
    rrect(72, 34 + push, 11, 17 - push, 0, cyl(72, 82, [[0, 0.6], [0.3, 1], [1, 0.2]]), 2.5);
    const y = 22 + push;
    poly([[38, y + 5], [42, y + 2], [62, y + 2], [62, y + 9], [45, y + 10], [44, y + 14], [38, y + 14]], (a, b) => (b < y + 6 ? 1 : 0.6), 2.5);
    rrect(59, y - 2, 34, 15, 6, (a, b) => (b < y + 2 ? 1 : cyl(59, 92, [[0, 0.75], [0.3, 0.95], [1, 0.25]])(a, b)), 2.5);
    seg(63, y + 9, 88, y + 9, 0, 1);
  }
  function scene(f, t) {
    paste(body);
    shine(bottle, 70 + f * 4.6, true, 4);
    paste(label);
    const p = mod(f, 24), push = p < 12 ? Math.round(Math.sin(Math.PI * p / 12) * 6) : 0;
    pump(push);
    if (p >= 6 && p < 20) {
      const y = 40 + Math.pow(p - 6, 2) * 0.55;
      ell(40.5, y, 2.8, 3.6, 1, 1.5); seg(40.5, y - 6, 40.5, y - 4, 0, 1);
    }
    const list = [[25, 120, 10, 0], [130, 96, 11, 0.3], [22, 72, 7.5, 0.55], [128, 46, 8, 0.72], [136, 126, 5.5, 0.6], [31, 99, 4.5, 0.85], [112, 28, 5, 0.15]];
    list.forEach(([x, y, r, o], i) => {
      const u = mod(f / 48 + o, 1), s = clamp(Math.sin(Math.PI * u) * 1.8);
      bubble(x + Math.sin(u * TAU * 2 + i) * 2.5, y + 14 - u * 28, r * s);
    });
    twinkle(f, 14, 104, 44, 7);
    twinkle(f, 36, 20, 40, 8);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_shampoo_pump_mono;
},
function(){
const daily_paper_rolls_pair_mono = (() => {
  // 予備の紙ロール二巻　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  const roll = (cx, rx) => cyl(cx - rx, cx + rx, [[0, 0.72], [0.14, 1], [0.52, 0.98], [0.76, 0.7], [0.92, 0.42], [1, 0.6]]);
  // 円柱を描き、上面に巻き目と芯を付ける
  function paper(cx, ty, rx, ry, h) {
    const tone = roll(cx, rx);
    shape(cx - rx - 1, ty - 1, cx + rx + 1, ty + h + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35);
      if (Math.abs(u) > 1) return false;
      const k = ry * Math.sqrt(1 - u * u);
      return y >= ty - k && y <= ty + h + k;
    }, (x, y) => {
      const u = (x - cx) / (rx + 0.35), k = ry * Math.sqrt(Math.max(0, 1 - u * u));
      let l = tone(x, y);
      if (y > ty + h + k - 4) l -= 0.25;
      if (mod(x, 8) === 2 && mod(Math.round(y - k), 8) === 3) l = 0;
      return l;
    }, 2.5);
    ell(cx, ty, rx, ry, (x, y) => (x - cx > rx * 0.55 ? 0.8 : 1), 2);
    for (const q of [0.84, 0.66, 0.5]) arc(cx, ty, rx * q, ry * q, 0.15, 2.6, 0, 1);
    arc(cx, ty, rx * 0.74, ry * 0.74, 3.4, 5.2, 0, 1);
    ell(cx, ty, rx * 0.34, ry * 0.4, (x, y) => (y < ty ? 0.35 : 0.6), 2);
    ell(cx, ty + 1, rx * 0.22, ry * 0.24, 0.05, 1);
  }
  const rolls = bake(() => {
    paper(71, 94, 47, 14, 33);
    for (let x = 30; x <= 112; x++) if (mod(x, 6) < 3) dot(x, 118 + 14 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 71) / 47, 2))) - 4, 0);
    paper(83, 40, 45, 15, 43);
    for (let x = 42; x <= 126; x += 6) {
      const y = 70 + 15 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 83) / 45, 2)));
      seg(x, y, x + 2, y, 0, 1);
    }
  });
  function sheet(t) {
    const sway = y => Math.sin(t * 2 - y * 0.085) * 7 * Math.pow(clamp((y - 52) / 64), 1.5) - clamp((y - 52) / 64) * 9;
    const left = [], right = [];
    for (let y = 46; y <= 112; y += 6) {
      left.push([46 + sway(y), y]);
      right.push([72 + sway(y) * 0.9, y + 2]);
    }
    const end = y => 112 + Math.sin(t * 4) * y;
    const pts = [[47, 40], [72, 45]].concat(right.slice(1), [[71 + sway(118), end(3) + 7], [58 + sway(116), end(2) + 2], [46 + sway(114), end(3) + 3]], left.slice(1).reverse());
    poly(pts, (x, y) => {
      const u = (x - sway(y) - 46) / 26, fold = Math.sin(y * 0.11 - t * 2);
      if (u > 0.82) return 0.7;
      return clamp(0.98 + 0.25 * fold - (u < 0.1 ? 0.25 : 0));
    }, 2);
    for (let x = 0; x < 24; x += 5) {
      const px = 48 + x + sway(94);
      seg(px, 94 + x * 0.08, px + 2, 94 + x * 0.08, 0, 1);
    }
    for (let y = 56; y < 106; y += 9) { dot(54 + sway(y), y, 0); dot(63 + sway(y + 4), y + 4, 0); }
  }
  function breeze(f) {
    for (const [x, y, d] of [[10, 66, 0], [12, 90, 12]]) {
      const u = mod(f + d, 24) / 24, len = Math.round(16 * Math.sin(Math.PI * u));
      if (len > 2) tube([[x + u * 10, y], [x + u * 10 + len * 0.6, y - 2], [x + u * 10 + len, y]], 1.4, 1, 1.4);
    }
  }
  function scene(f, t) {
    paste(rolls);
    sheet(t);
    breeze(f);
    twinkle(f, 6, 136, 24, 9);
    twinkle(f, 24, 24, 38, 7);
    twinkle(f, 38, 137, 112, 8);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_paper_rolls_pair_mono;
},
function(){
const daily_tissue_box_blue_mono = (() => {
  // 青いティッシュ箱　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  function flower(x, y, r, sx = 1) {
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - Math.PI / 2;
      ell(x + Math.cos(a) * r * sx, y + Math.sin(a) * r, r * 0.68 * sx, r * 0.68, 1, 0.9);
    }
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - Math.PI / 2;
      ell(x + Math.cos(a) * r * 0.8 * sx, y + Math.sin(a) * r * 0.8, r * 0.5 * sx, r * 0.5, 1, 0);
    }
    ell(x, y, r * 0.5 * sx, r * 0.5, 0.15, 0);
    dot(x, y, 1);
  }
  const box = bake(() => {
    poly([[116, 88], [141, 70], [141, 120], [116, 140]], (x, y) => (y < 92 - (x - 116) * 0.72 ? 0.5 : 0.3), 2.5);
    poly([[17, 88], [43, 70], [141, 70], [116, 88]], grad(30, 88, 120, 70, [[0, 1], [0.5, 0.85], [1, 0.62]]), 2.5);
    rrect(17, 88, 100, 52, 3, (x, y) => (y < 92 ? 0.95 : y > 134 ? 0.28 : cyl(17, 117, [[0, 0.62], [0.2, 0.68], [1, 0.48]])(x, y)), 2.5);
    // 花柄と下の波帯
    flower(33, 104, 5); flower(62, 112, 6.5); flower(96, 102, 5.5); flower(47, 95, 2.5); flower(82, 124, 3.5); flower(103, 121, 4); flower(29, 123, 3.5);
    for (let x = 19; x <= 115; x++) {
      const y = 131 + Math.sin(x * 0.2) * 2.5;
      seg(x, y, x, y + 2, 1, 1); dot(x, y - 1, 0);
    }
    flower(127, 101, 4.5, 0.65); flower(134, 114, 3.5, 0.65); flower(123, 124, 3, 0.65);
    ell(79, 79, 33, 6.5, 1, 1.8);
    ell(79, 79, 27, 3.8, 0, 0);
  });
  function tissue(t) {
    const w = (x, y) => [x + Math.sin(t * 2 - y * 0.05) * 6 * clamp((78 - y) / 56), y + Math.sin(t * 2 + x * 0.08) * 2.2 * clamp((78 - y) / 56)];
    const M = pts => pts.map(p => w(p[0], p[1]));
    const outline = M([[62, 80], [58, 66], [48, 50], [55, 44], [60, 30], [68, 25], [76, 34], [84, 17], [94, 24], [98, 37], [109, 33], [106, 50], [98, 62], [97, 80]]);
    poly(outline, 1, 2.2);
    poly(M([[76, 34], [84, 17], [90, 38], [86, 58], [88, 79], [80, 79], [78, 56]]), (x, y) => clamp(0.55 + (y - 20) * 0.006), 0);
    poly(M([[98, 38], [109, 33], [106, 50], [98, 62], [97, 79], [93, 79], [93, 60]]), 0.65, 0);
    poly(M([[49, 51], [60, 52], [66, 66], [69, 79], [63, 79], [58, 66]]), 0.75, 0);
    path(M([[76, 34], [78, 55], [81, 77]]), 0, 1);
    path(M([[60, 30], [64, 46], [62, 56]]), 0, 1);
    path(M([[98, 37], [93, 52], [93, 72]]), 0, 1);
    path(M([[55, 44], [66, 58], [70, 74]]), 0, 1);
    path(M([[84, 18], [84, 30]]), 0, 1);
    for (let x = 50; x <= 108; x++) dot(x, 80 + (Math.abs(x - 79) > 24 ? -1 : 0), 0);
    arc(79, 79, 27, 5, 0.2, 2.94, 1, 2);
  }
  function scene(f, t) {
    paste(box);
    tissue(t);
    twinkle(f, 4, 30, 44, 11);
    twinkle(f, 20, 126, 30, 9);
    twinkle(f, 32, 134, 58, 6);
    twinkle(f, 40, 24, 70, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_tissue_box_blue_mono;
},
function(){
const daily_pillow_white_mono = (() => {
  // ふわふわ白枕　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  function pillow(t) {
    const q = Math.sin(t * 2), sy = 1 + q * 0.07, sx = 1 - q * 0.025, base = 136;
    const M = p => p.map(a => [78 + (a[0] - 78) * sx, base + (a[1] - base) * sy]);
    const edge = M(curve([27, 70], [50, 84], [52, 68], [80, 68], 14)
      .concat(curve([80, 68], [108, 68], [110, 82], [133, 68], 14),
        curve([133, 68], [126, 90], [130, 106], [142, 128], 14),
        curve([142, 128], [118, 122], [110, 137], [78, 137], 14),
        curve([78, 137], [46, 137], [38, 122], [14, 130], 14),
        curve([14, 130], [27, 108], [31, 90], [27, 70], 14)));
    const cy = base + (101 - base) * sy;
    poly(edge, (x, y) => {
      const a = (x - 78) / (62 * sx), b = (y - cy) / (33 * sy), c = clamp(b + 0.1), a2 = a * a;
      let l = 1.12 - 0.62 * c * c - 0.3 * clamp(a * 0.75 + b * 0.25) - 0.28 * a2 * a2;
      const dx = a + 0.04, dy = b + 0.04;
      l -= 0.2 * clamp(1 - dx * dx * 7 - dy * dy * 9) * (dy < 0.06 ? 1.4 : 0.5);
      return clamp(l);
    }, 2.8);
    // 下側のぬい目（厚み）
    path(M(curve([16, 129], [40, 114], [54, 125], [78, 125]).concat(curve([78, 125], [102, 125], [116, 114], [140, 127]))), 0, 1);
    for (const p of [
      [[28, 72], [37, 83], [47, 86]], [[29, 78], [33, 90], [33, 98]],
      [[132, 70], [123, 82], [112, 84]], [[131, 76], [125, 88], [126, 98]],
      [[20, 126], [31, 117], [42, 115]], [[136, 124], [127, 114], [116, 113]]
    ]) path(M(p), 0, 1);
    path(M(curve([56, 97], [66, 107], [90, 109], [102, 98])), 0, 1);
    path(M(curve([64, 95], [73, 100], [83, 101], [91, 96])), 0, 1);
    path(M(curve([46, 77], [58, 73], [68, 73], [76, 73])), 1, 2);
  }
  const moon = bake(() => {
    shape(92, 12, 132, 52, (x, y) => Math.hypot(x - 112, y - 32) <= 18 && Math.hypot(x - 103, y - 26) > 15.5,
      (x, y) => (hash(x >> 1, y >> 1) > 0.86 ? 0.4 : x + y > 156 ? 0.6 : 0.95), 2.2);
  });
  function scene(f, t) {
    paste(moon, 0, Math.sin(t) * 2);
    pillow(t);
    twinkle(f, 0, 38, 36, 10, 18);
    twinkle(f, 12, 70, 24, 7, 18);
    twinkle(f, 24, 136, 56, 7, 18);
    twinkle(f, 34, 20, 58, 8, 18);
    twinkle(f, 42, 84, 48, 5, 18);
    for (const [x, y] of [[58, 46], [134, 20], [20, 30]]) spark(x, y, mod(f + x, 16) < 8 ? 2 : 1);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_pillow_white_mono;
},
function(){
const daily_blanket_folded_mono = (() => {
  // たたんだ毛布　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  // 起毛した布の粒
  const fleece = base => (x, y) => {
    const h = hash(x >> 1, y >> 1);
    return clamp(base(x, y) + (h > 0.82 ? 0.22 : h < 0.16 ? -0.24 : 0));
  };
  function stack(f, t) {
    const puffY = Math.sin(t * 2) * 2.2, lift = k => Math.round(puffY * (3 - k) / 3);
    const a = lift(0), top = 78 + a;
    // 右側面
    poly([[116, top + 4], [141, 56 + a], [143, 70 + a], [139, 78 + a], [143, 88 + a], [139, 97], [142, 108], [116, 134]], fleece((x, y) => 0.24 + (x - 116) * 0.004), 2.5);
    for (const [y0, k] of [[100, 1], [119, 2]]) path([[119, y0 + lift(k)], [140, y0 - 22 + lift(k)]], 0, 2);
    // 三段の折り重ね
    for (const k of [2, 1, 0]) {
      const y = 78 + k * 19 + lift(k);
      rrect(15 - (k & 1) * 2, y, 106, 20, 10, fleece((x, yy) => {
        const v = (yy - y) / 19;
        return stops([[0, 0.82], [0.3, 0.66], [0.65, 0.46], [1, 0.2]], v) - (x > 108 ? (x - 108) * 0.015 : 0);
      }), 2.5);
      arc(25 - (k & 1) * 2, y + 10, 6, 6, 1.9, 4.5, 0, 1);
      arc(27 - (k & 1) * 2, y + 10, 3, 4, 1.9, 4.5, 0, 1);
      seg(32, y + 11, 78, y + 12, 0, 1);
    }
    poly([[18, top + 3], [44, 55 + a], [52, 52 + a], [138, 52 + a], [142, 57 + a], [117, top + 2], [110, top + 5], [24, top + 5]], fleece(grad(40, top, 120, 52, [[0, 0.95], [0.5, 0.8], [1, 0.62]])), 2.5);
    // 上面の二本線
    for (const o of [0, 12]) {
      poly([[88 + o, top + 3], [113 + o, 53 + a], [119 + o, 53 + a], [94 + o, top + 3]], 1, 0.9);
      for (const k of [0]) rrect(88 + o, top + 4, 6, 16, 0, (x, y) => (y > top + 15 ? 0.6 : 1), 0.9);
    }
    // タグ
    const ty = 101 + lift(1);
    poly([[56, ty - 5], [74, ty - 5], [74, ty + 14], [56, ty + 14]], 1, 1.8);
    shape(58, ty - 1, 72, ty + 10, (x, y) => {
      const u = (x - 65) / 5.5, v = (ty + 4 - y) / 5.5 + 0.12, q = u * u + v * v - 0.72;
      return q * q * q - u * u * v * v * v <= 0;
    }, 0.2, 0.5);
    dot(63, ty + 2, 1); dot(62, ty + 3, 1);
    for (let x = 58; x < 73; x += 3) dot(x, ty - 3, 0);
  }
  function warmth(f) {
    for (const [x, d, h] of [[48, 0, 24], [78, 10, 28], [108, 5, 24]]) {
      const pts = [], base = 43 - Math.sin((f + d) * TAU / 24) * 3;
      for (let i = 0; i <= 10; i++) pts.push([x + Math.sin(i * 0.72 - (f + d) * TAU / 16) * 4, base - i * h / 10]);
      tube(pts, 1.8, 1, 1.6);
    }
  }
  function scene(f, t) {
    stack(f, t);
    warmth(f);
    twinkle(f, 8, 26, 47, 8);
    twinkle(f, 28, 132, 34, 8);
    twinkle(f, 40, 28, 24, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_blanket_folded_mono;
},
function(){
const daily_mirror_hand_mono = (() => {
  // ピンクの手鏡　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  const CX = 78, CY = 57;
  const pink = (x, y) => 0.62 + ((mod(x, 7) === 2 && mod(y, 7) === 2) || (mod(x, 7) === 5 && mod(y, 7) === 5) ? 0.4 : 0);
  let glass;
  const body = bake(() => {
    tube([[CX, 104], [CX, 132]], 8, cyl(70, 86, [[0, 0.55], [0.3, 1], [0.6, 0.65], [1, 0.25]]), 2.5);
    ell(CX, 133, 10.5, 11, ball(CX, 133, 10.5, 11, 0.3, 1.1), 2.5);
    ell(CX, 134, 4, 4.5, 0, 0); ell(CX, 134, 2.4, 2.8, ball(CX, 134, 3, 3, 0.5, 1.4), 0);
    for (const y of [110, 123]) rrect(69, y, 19, 4, 1, (x) => (x < 78 ? 1 : 0.5), 1.5);
    // 波打つ縁取り
    shape(28, 7, 128, 107, (x, y) => {
      const dx = (x - CX) / 0.96, dy = y - CY, a = Math.atan2(dy, dx);
      return Math.hypot(dx, dy) <= 43.5 + 3.6 * Math.abs(Math.sin(a * 8));
    }, (x, y) => {
      const d = Math.hypot(x - CX, y - CY), a = Math.atan2(y - CY, x - CX);
      return clamp(pink(x, y) + 0.24 * Math.cos(a + 2.3) + (d > 44 ? 0.1 : 0));
    }, 2.5);
    ell(CX, CY, 37, 39.5, 1, 1.5);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, x = CX + Math.cos(a) * 34.5, y = CY + Math.sin(a) * 37;
      ell(x, y, 1.9, 1.9, ball(x, y, 2, 2, 0.4, 1.3), 1);
    }
    ell(CX, CY, 31, 33.5, 0, 0);
    glass = ell(CX, CY, 29, 31.5, (x, y) => {
      const u = (x - CX) / 29, v = (y - CY) / 31.5;
      let l = 0.88 - 0.36 * clamp((u + v) * 0.7 + 0.15);
      if (Math.hypot(u, v) > 0.86) l -= 0.2 * clamp(u + v + 0.5);
      return clamp(l);
    }, 0);
  });
  const ribbon = bake(() => {
    for (const s of [-1, 1]) {
      poly([[CX + s * 3, 106], [CX + s * 10, 109], [CX + s * 20, 126], [CX + s * 13, 124], [CX + s * 10, 130], [CX + s * 3, 111]], s < 0 ? 0.72 : 0.45, 2);
      poly([[CX + s * 3, 99], [CX + s * 17, 92], [CX + s * 26, 95], [CX + s * 27, 108], [CX + s * 18, 112], [CX + s * 3, 105]], (x, y) => (y < 99 ? 0.9 : s < 0 ? 0.65 : 0.45), 2.2);
      path([[CX + s * 6, 101], [CX + s * 17, 99], [CX + s * 22, 97]], 0, 1);
      path([[CX + s * 6, 103], [CX + s * 16, 106]], 0, 1);
    }
    ell(CX, 102, 6.5, 7.5, ball(CX, 102, 6.5, 7.5, 0.35, 1.2), 2);
  });
  function scene(f) {
    paste(body);
    shine(glass, 78 + f * 2.7, false, 8);
    arc(CX, CY, 24, 26.5, 3.4, 4.35, 1, 3);
    arc(CX, CY, 24, 26.5, 4.5, 4.7, 1, 2);
    paste(ribbon);
    twinkle(f, 2, 103, 27, 10);
    twinkle(f, 18, 28, 84, 9);
    twinkle(f, 30, 130, 66, 8);
    twinkle(f, 40, 34, 24, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_mirror_hand_mono;
},
function(){
const daily_comb_hair_mono = (() => {
  // 青いヘアくし　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  // 柄の端を始点にした斜めの座標（s: 軸方向, n: 右下の歯の向き）
  const AX = 27, AY = 123, R = Math.SQRT1_2;
  const P = (s, n) => [AX + (s + n) * R, AY + (-s + n) * R];
  const S_ = (x, y) => ((x - AX) - (y - AY)) * R;
  const N_ = (x, y) => ((x - AX) + (y - AY)) * R;
  const Q = list => list.map(p => P(p[0], p[1]));
  let comb;
  const body = bake(() => {
    // 歯
    for (let s = 66; s <= 128; s += 6.9) {
      poly(Q([[s, -2], [s + 4.2, -2], [s + 4.2, 19], [s + 3, 22.5], [s + 1.2, 22.5], [s, 19]]), (x, y) => (S_(x, y) - s < 1.6 ? 1 : N_(x, y) > 16 ? 0.25 : 0.55), 1.8);
    }
    poly(Q([[133, -4], [142, -4], [141, 19], [138, 22], [134, 20]]), (x, y) => (S_(x, y) < 136 ? 1 : 0.4), 2);
    comb = poly(Q([[0, -5], [4, -11], [12, -12], [50, -8], [62, -14], [136, -14], [142, -10], [142, -1], [136, 1], [64, 1], [52, 7], [12, 12], [4, 10], [0, 5]]), (x, y) => {
      const n = N_(x, y), s = S_(x, y);
      if (s > 60 && n > -2.5 && n < -1) return 0;
      return stops([[0, 0.72], [0.14, 1], [0.3, 0.6], [0.65, 0.42], [1, 0.12]], (n + 14) / 22);
    }, 2.5);
    const hole = P(13, 0);
    ell(hole[0], hole[1], 5.5, 5.5, 0, 1.5);
    ell(hole[0], hole[1], 7.5, 7.5, 0, 0);
    ell(hole[0], hole[1], 6, 6, 1, 0);
    ell(hole[0] + 0.6, hole[1] + 0.6, 4.4, 4.4, 0, 0);
    for (let s = 25; s <= 47; s += 5) seg(...P(s, -4), ...P(s + 3, 4), 0, 2);
    seg(...P(68, -9), ...P(132, -9), 1, 1);
    seg(...P(68, -6), ...P(132, -6), 0, 1);
    seg(...P(22, -8), ...P(48, -5.5), 1, 2);
  });
  function scene(f) {
    paste(body);
    const pos = -14 + f / 48 * 176;
    for (const i of comb) {
      const x = i % S, y = (i / S) | 0, d = S_(x, y) - pos + N_(x, y) * 0.5;
      if (Math.abs(d) < 4 || (d > 7 && d < 9)) g[i] = 2;
    }
    // 歯に沿って走る光
    for (let s = 66; s <= 135; s += 6.9) {
      const d = pos - s;
      if (d > -4 && d < 10) seg(...P(s + 1.6, 2), ...P(s + 1.6, 18), 1, 3);
      if (d >= 0 && d < 7) spark(...P(s + 3, 27), Math.round(5 * Math.sin(Math.PI * (d + 0.5) / 8)));
    }
    twinkle(f, 2, 40, 52, 10);
    twinkle(f, 18, 118, 110, 11);
    twinkle(f, 34, 74, 30, 8);
    twinkle(f, 26, 74, 134, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_comb_hair_mono;
},
function(){
const daily_bucket_blue_mono = (() => {
  // 青い掃除バケツ　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  const CX = 78, TY = 66;
  const blue = cyl(26, 130, [[0, 0.5], [0.13, 0.95], [0.24, 0.5], [0.62, 0.38], [0.86, 0.14], [1, 0.34]]);
  const half = y => 50 - 11 * (y - TY) / 66;
  const body = bake(() => {
    shape(26, TY - 2, 130, 142, (x, y) => {
      const u = (x - CX) / 39;
      return y >= TY && Math.abs(x - CX) <= half(y) + 0.35 && (y <= 132 || u * u + Math.pow((y - 132) / 9, 2) <= 1);
    }, (x, y) => {
      const u = (x - CX) / half(y);
      const b = y - 12 * Math.sqrt(Math.max(0, 1 - u * u));
      if ((b > 73 && b < 75) || (b > 80 && b < 81.5) || (b > 113 && b < 115)) return 0;
      if (b > 75 && b < 78) return clamp(blue(x, y) + 0.45);
      return blue(x, y);
    }, 2.5);
    ell(CX, TY, 52, 16, (x, y) => (y > TY + 5 ? cyl(26, 130, [[0, 0.8], [0.2, 1], [1, 0.4]])(x, y) : 0.5), 2.5);
    ell(CX, TY, 46, 12.5, 0, 0);
    for (const x of [27, 129]) { ell(x, TY + 4, 6, 7, ball(x, TY + 4, 6, 7, 0.15, 0.85), 2); ell(x, TY + 4, 2, 2, 0, 0); }
  });
  const handle = bake(() => {
    const p = curve([28, TY + 3], [24, 2], [132, 2], [128, TY + 3], 30);
    tube(p, 3, (x, y) => (x < 70 ? 1 : x > 110 ? 0.45 : 0.75), 2.2);
    rrect(62, 14, 33, 11, 5, (x, y) => (mod(x, 5) < 1 ? 0 : y < 17 ? 1 : y > 21 ? 0.2 : 0.55), 2.2);
  });
  function water(f, t) {
    ell(CX, TY + 2, 44.5, 10.5, (x, y) => {
      const w = Math.sin(x * 0.22 + t * 4 + y * 0.35) + Math.sin(x * 0.09 - t * 2);
      return w > 1.1 ? 1 : w < -1 ? 0.45 : 0.78;
    }, 0);
    const foam = [[44, 62, 7], [55, 58, 9], [68, 61, 8], [80, 57, 10], [93, 62, 8], [105, 59, 7], [115, 65, 5.5], [62, 69, 6], [75, 71, 5], [88, 70, 6.5], [101, 70, 4.5], [36, 67, 4.5]];
    foam.forEach(([x, y, r], i) => {
      bubble(x + Math.sin(t * 2 + i * 1.3) * 1.6, y + Math.sin(t * 4 + i * 2.1) * 1.4, r * (0.92 + 0.1 * Math.sin(t * 2 + i * 2)));
    });
    for (const [x, d] of [[48, 0], [96, 0.4], [113, 0.7]]) {
      const u = mod(f / 48 * 2 + d, 1);
      bubble(x + Math.sin(u * 9) * 3, 52 - u * 26, 4.5 * Math.sin(Math.PI * u));
    }
  }
  function cloth(t) {
    const s = Math.sin(t * 2), w = (x, y) => [x + s * 4 * clamp((y - 78) / 40), y + Math.sin(t * 2 + x * 0.1) * 2 * clamp((y - 78) / 40)];
    const M = p => p.map(a => w(a[0], a[1]));
    poly(M([[29, 66], [35, 60], [56, 70], [64, 76], [62, 112], [54, 104], [48, 116], [38, 104], [28, 110], [27, 84]]), (x, y) => {
      const lip = y - (70 + (x - 29) * 0.33);
      let l = 0.88;
      if (lip < 0) l = 1;
      else if (lip < 3) l = 0.35;
      else if (x > 54) l = 0.62;
      else if (x < 33) l = 0.7;
      if (lip >= 3 && ((x + y) % 7 === 0 || mod(x - y, 7) === 0)) l = l > 0.7 ? 0.25 : 0;
      return l;
    }, 2.5);
    path(M([[42, 78], [40, 92], [39, 103]]), 0, 1);
    path(M([[54, 80], [52, 94], [55, 103]]), 0, 1);
    path(M([[30, 104], [37, 99], [48, 109], [54, 98], [60, 104]]), 1, 1);
  }
  function scene(f, t) {
    paste(body);
    water(f, t);
    paste(handle);
    cloth(t);
    twinkle(f, 10, 108, 96, 8);
    twinkle(f, 28, 134, 30, 8);
    twinkle(f, 40, 22, 40, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_bucket_blue_mono;
},
function(){
const daily_spray_bottle_mono = (() => {
  // 霧吹きスプレー瓶　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  const clear = cyl(70, 134, [[0, 0.6], [0.12, 1], [0.22, 0.95], [0.3, 0.72], [0.7, 0.8], [0.9, 0.45], [1, 0.65]]);
  const body = bake(() => {
    const shell = [[91, 56], [111, 56], [113, 66], [128, 80], [133, 90], [133, 134], [127, 142], [77, 142], [71, 134], [71, 90], [76, 80], [89, 66]];
    poly(shell, clear, 2.8);
    rrect(87, 47, 29, 12, 3, (x, y) => (mod(x, 4) < 1 ? 0.1 : cyl(87, 115, [[0, 0.6], [0.25, 1], [1, 0.25]])(x, y)), 2.5);
  });
  const label = bake(() => {
    ell(103, 114, 18, 18, grad(90, 100, 118, 130, [[0, 1], [0.7, 1], [1, 0.7]]), 2);
    arc(103, 114, 14.5, 14.5, 0, TAU, 0, 1);
    poly([[95, 121], [96, 110], [103, 105], [113, 104], [111, 115], [105, 121], [98, 122]], ball(103, 113, 11, 11, 0.2, 0.8), 1.5);
    path([[95, 123], [103, 113], [110, 107]], 1, 1);
    path([[101, 116], [106, 117]], 1, 1); path([[104, 112], [103, 108]], 1, 1);
    seg(76, 92, 76, 130, 1, 2); seg(80, 86, 83, 83, 1, 2);
  });
  function liquid(t) {
    for (let y = 86; y <= 139; y++) for (let x = 73; x <= 131; x++) {
      const wave = 93 + Math.sin(x * 0.14 + t * 2) * 2.2 + Math.sin(x * 0.3 - t * 4);
      if (y < wave || g[y * S + x] === 0 || (x - 73) + (139 - y) < 5 || (131 - x) + (139 - y) < 5) continue;
      if (y < wave + 1.5) dot(x, y, 0);
      else if (y < wave + 3) dot(x, y, 1);
      else if (x > 80 && x < 85) dot(x, y, lv(0.85, x, y) === 2);
      else dot(x, y, lv(x > 122 ? 0.2 : y > 134 ? 0.28 : 0.52, x, y) === 2);
    }
    for (const [x, d] of [[85, 0], [124, 0.5]]) {
      const u = mod(t / TAU * 2 + d, 1);
      puff(x + Math.sin(u * 8) * 1.5, 134 - u * 34, 1.8, 1);
    }
  }
  function head(pull) {
    // 引き金
    const k = pull * 7;
    tube(curve([88, 44], [82 + k * 0.4, 54], [76 + k, 64], [85 + k, 76]), 3.6, (x, y) => (y < 60 ? 0.85 : 0.5), 2.2);
    rrect(94, 38, 16, 12, 2, cyl(94, 110, [[0, 0.5], [0.3, 0.9], [1, 0.2]]), 2.2);
    poly([[68, 24], [80, 20], [98, 16], [114, 19], [124, 30], [122, 40], [112, 42], [100, 40], [68, 39]], (x, y) => {
      if (y < 24) return 1;
      if (y > 34) return 0.18;
      return cyl(68, 124, [[0, 0.7], [0.2, 0.9], [0.55, 0.52], [1, 0.25]])(x, y);
    }, 2.5);
    arc(104, 31, 11, 7, 3.6, 5.6, 1, 2);
    rrect(59, 23, 11, 18, 3, (x, y) => (y < 27 ? 1 : mod(y, 4) < 1 ? 0 : 0.6), 2.2);
    seg(59, 27, 59, 37, 0, 2);
    dot(72, 31, 0); dot(73, 31, 0); dot(72, 32, 0);
  }
  function mist(f) {
    const c = mod(f - 2, 24);
    // 扇状に飛ぶ噴き筋
    if (c < 17) {
      for (let k = 0; k < 5; k++) {
        const a = (k - 2) * 0.27, d = 9 + c * 2.1 + (k & 1) * 4, len = 7 - c * 0.25;
        const p = r => [56 - Math.cos(a) * r, 32 + Math.sin(a) * r];
        tube([p(d), p(d + len)], 1.2, 1, 1.3);
      }
    }
    for (let i = 0; i < 40; i++) {
      const born = 2 + Math.floor(hash(i, 1) * 10);
      for (const start of [born, born + 24]) {
        const age = mod(f - start, 48);
        if (age > 19) continue;
        const a = (hash(i, 2) - 0.5) * 1.7, d = 7 + age * (1.3 + hash(i, 3) * 1.4);
        const x = Math.round(56 - Math.cos(a) * d), y = Math.round(32 + Math.sin(a) * d + age * age * 0.07);
        if (x < 11 || y < 13) continue;
        if (hash(i, 4) > 0.8 && age > 3 && age < 15) puff(x, y, 2.4, 1.3);
        else if (age < 16) shape(x, y, x + 1, y + 1, () => true, 1, 1.5);
        else shape(x, y, x, y, () => true, 1, 1);
      }
    }
    if (mod(f - 2, 24) < 8) {
      for (const a of [-0.55, 0, 0.55]) tube([[55 - Math.cos(a) * 4, 32 + Math.sin(a) * 6], [55 - Math.cos(a) * 11, 32 + Math.sin(a) * 14]], 1.4, 1, 1.3);
    }
  }
  function scene(f, t) {
    paste(body);
    liquid(t);
    paste(label);
    const p = mod(f, 24);
    const pull = p < 4 ? p / 4 : p < 10 ? 1 : p < 16 ? (16 - p) / 6 : 0;
    head(pull);
    mist(f);
    twinkle(f, 14, 132, 58, 9);
    twinkle(f, 30, 40, 92, 10);
    twinkle(f, 42, 58, 126, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_spray_bottle_mono;
}
]);
