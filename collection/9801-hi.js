window.pixelBatch("9801-hi",[
function(){
const ui_bar_chart_hi = (() => {
  // 縦棒グラフ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const ex = Math.abs(ca) * hw + Math.abs(sa) * hh, ey = Math.abs(sa) * hw + Math.abs(ca) * hh;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    const at = L.at, buf = L.buf;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N + dx, y = ((i / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = buf[i];
    }
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const smooth = p => { const q = clamp(p); return q * q * (3 - 2 * q); };
  const back = p => { const q = clamp(p) - 1; return 1 + 2.4 * q * q * q + 1.4 * q * q; };

  const LINE = rgb("#141a3c");
  const BARS = [
    { x: 24, h: 44, front: R("#16307e #1d43a8 #2558d0 #2f72ee #4690ff #6fb0ff #a6d2ff"), glow: rgb("#d6ecff") },
    { x: 64, h: 74, front: R("#0a5580 #0c74a4 #1096c6 #17b8e2 #33d6f2 #74ebfb #bdf8ff"), glow: rgb("#e2fdff") },
    { x: 104, h: 106, front: R("#0b5a34 #10783f #17984c #22b95a #3dd86c #7cee92 #c4fbc9"), glow: rgb("#e8ffe6") }
  ];
  const W = 30, DX = 12, DY = 9, FLOOR = 133;

  function bar(b, h) {
    const x0 = b.x, x1 = b.x + W - 1, top = FLOOR - h, ramp = b.front;
    paint(poly([[x0, top], [x0 + DX, top - DY], [x1 + DX, top - DY], [x1 + DX, FLOOR - DY], [x1, FLOOR], [x0, FLOOR]]), LINE, LINE, 2.2);
    // 正面：左の反射帯と上ほど明るいガラス質
    for (let y = top; y <= FLOOR; y++) {
      const up = 1 - (y - top) / 110;
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / W;
        let v = 0.34 + up * 0.34 - u * 0.14;
        if (u > 0.1 && u < 0.28) v += 0.24;
        else if (u > 0.36 && u < 0.41) v += 0.13;
        if (u > 0.9) v -= 0.1;
        const seg = (FLOOR - y) % 15;
        if (seg === 14 && y - top > 5) v -= 0.17;
        else if (seg === 0 && y - top > 5 && FLOOR - y > 2) v += 0.12;
        if (y - top < 3) v += 0.3;
        if (x === x0) v += 0.22;
        v += (hash(x * 3, y) - 0.5) * 0.04;
        put(x, y, pick(ramp, v, x, y));
      }
    }
    // 側面
    for (let i = 1; i <= DX; i++) {
      const s = Math.round(i * DY / DX);
      for (let y = top - s; y <= FLOOR - s; y++) {
        let v = 0.2 - i * 0.006 + (1 - (y - top) / 110) * 0.16;
        if (i === 1) v += 0.3;
        if ((FLOOR - s - y) % 15 === 14) v -= 0.14;
        put(x1 + i, y, pick(ramp, v, x1 + i, y));
      }
    }
    // 天面
    for (let j = 1; j <= DY; j++) {
      const s = Math.round(j * DX / DY);
      for (let x = x0 + s; x <= x1 + s; x++) {
        let v = 0.72 + j * 0.018 - (x - x0) / 190;
        if (j === 1) v = 0.95;
        put(x, top - j, pick(ramp, v, x, top - j));
      }
    }
    for (let x = x0 + 1; x < x1; x++) put(x, top, b.glow);
    for (let y = top + 1; y < top + Math.min(20, h - 2); y++) { put(x0 + 4, y, b.glow); put(x0 + 5, y, b.glow); }
    if (h > 34) { put(x0 + 4, top + 23, b.glow); put(x0 + 5, top + 23, b.glow); }
  }

  function platform() {
    const steel = R("#232a55 #333d6e #4a578c #6675aa #8796c6 #aebbe0 #d5dff6 #f4f8ff");
    paint(poly([[10, 132], [24, 122], [152, 122], [152, 138], [139, 149], [10, 149]]), LINE, LINE, 2);
    paint(poly([[12, 132], [25, 123], [150, 123], [139, 132]]), (x, y) => pick(steel, 0.66 + (y - 123) * 0.02 - x / 900 + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12, x, y));
    paint(box(75, 140, 64, 8.4, 1), (x, y) => {
      let v = 0.46 - (y - 133) * 0.022 + (noise(x * 0.07, y * 1.3) - 0.5) * 0.14;
      if (y <= 133) v = 0.92;
      if (y >= 147) v = 0.14;
      return pick(steel, v, x, y);
    });
    paint(poly([[140, 133], [150, 124], [150, 138], [140, 147]]), (x, y) => pick(steel, 0.24 + (x - 140) * 0.006, x, y));
    for (const x of [16, 134]) { disc(x, 140, 2, LINE); disc(x, 140, 1, steel[6]); }
  }

  function scene(f) {
    stamp(layer("floor", platform));
    const lamps = [];
    for (let k = 0; k < 3; k++) {
      const b = BARS[k];
      let s = 1;
      if (f >= 27 && f < 33 + k * 3) s = 1 - 0.84 * smooth((f - 27) / 6);
      else if (f >= 33 + k * 3) s = 0.16 + 0.84 * back((f - 33 - k * 3) / 9);
      const h = Math.round(b.h * s);
      bar(b, h);
      lamps.push([b, h, s]);
    }
    // 棒の正面を走る光
    const pos = (f - 3) * 13;
    if (f >= 3 && f < 24) {
      for (let y = 14; y < FLOOR; y++) {
        for (let x = 22; x < 148; x++) {
          const q = x + (y - 20) * 0.6 - pos;
          const i = y * N + x;
          if (q >= 0 && q < 11 && g[i] && g[i] !== LINE) g[i] = mix(g[i], 0xffffffff, q < 7 ? 0.5 : 0.25);
        }
      }
    }
    // 台座の表示灯
    for (const [b, h, s] of lamps) {
      const on = s > 0.9;
      paint(box(b.x + 15, 141, 11, 2.6, 2), on ? b.front[5] : b.front[1], LINE, 1.4);
      if (on) for (let x = b.x + 7; x < b.x + 19; x++) put(x, 140, b.glow);
    }
    const T = BARS.map(b => FLOOR - b.h - DY);
    [[0, 0], [1, 3], [2, 6]].forEach(([k, d]) => {
      const age = (f - 42 - d + 48) % 48;
      if (age < 12) sparkle(BARS[k].x + 36, T[k] + 4, [4, 7, 9, 10, 9, 8, 7, 6, 5, 4, 3, 2][age], LINE);
    });
    const tw = (f + 30) % 48;
    if (tw < 10) sparkle(24, 60, [2, 4, 5, 6, 6, 5, 4, 3, 2, 2][tw], LINE, rgb("#9fe6ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_bar_chart_hi;
},
function(){
const ui_shield_check_hi = (() => {
  // 安全確認の盾　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  const circ = (cx, cy, r) => shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r);
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.max(r0, r1);
    return shape((x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - q, Math.min(y0, y1) - q, Math.max(x0, x1) + q, Math.max(y0, y1) + q);
  }
  function uni(...list) {
    return shape((x, y) => {
      let d = 1e9;
      for (let i = 0; i < list.length; i++) d = Math.min(d, list[i].f(x, y));
      return d;
    }, Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])), Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3])));
  }
  const both = (a, c) => shape((x, y) => Math.max(a.f(x, y), c.f(x, y)), a.b[0], a.b[1], a.b[2], a.b[3]);
  const grow = (a, k) => shape((x, y) => a.f(x, y) - k, a.b[0] - k, a.b[1] - k, a.b[2] + k, a.b[3] + k);
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  // (ax, ay) を固定して伸縮しながら貼る
  function stretch(L, ax, ay, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0.02 || sy <= 0.02) return;
    const b = L.b;
    const X0 = Math.max(1, Math.floor(ax + (b[0] - ax) * sx + dx)), X1 = Math.min(N - 2, Math.ceil(ax + (b[2] - ax) * sx + dx));
    const Y0 = Math.max(1, Math.floor(ay + (b[1] - ay) * sy + dy)), Y1 = Math.min(N - 2, Math.ceil(ay + (b[3] - ay) * sy + dy));
    for (let y = Y0; y <= Y1; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= N) continue;
      for (let x = X0; x <= X1; x++) {
        const u = Math.round(ax + (x - dx - ax) / sx);
        if (u < 0 || u >= N) continue;
        const c = L.buf[v * N + u];
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 斜めの光帯。輪郭の暗い画素は光らせない
  function sheen(L, pos, w, amt = 0.55, dx = 0, dy = 0) {
    const at = L.at;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N, y = (i / N) | 0, q = x + y * 0.65 - pos;
      if (q < 0 || q >= w + 7) continue;
      if (q >= w && q < w + 4) continue;
      const j = i + dy * N + dx, c = g[j];
      if (c && (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 190) g[j] = mix(c, 0xffffffff, q < w * 0.65 ? amt : amt * 0.55);
    }
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }
  function bez(a, c, b, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
    }
    return out;
  }

  const LINE = rgb("#0a2a22");
  const rim = R("#1d5a48 #2f7d60 #4aa37c #6fc79a #9ee4bb #c8f5d8 #e8fff0 #ffffff");
  const face = R("#06452c #085c36 #0b7540 #0f9149 #17ad52 #27c85e #46de70 #78ef8e");
  const white = R("#8fbfae #b4dccb #d2efe2 #e9fbf2 #f8fffb #ffffff");

  function outlinePoints() {
    return [].concat(
      bez([22, 30], [52, 30], [81.5, 13], 10),
      bez([81.5, 13], [111, 30], [141, 30], 10).slice(1),
      bez([141, 30], [146, 39], [141, 52], 4).slice(1),
      bez([141, 52], [139, 114], [81.5, 150], 14).slice(1),
      bez([81.5, 150], [24, 114], [22, 52], 14).slice(1),
      bez([22, 52], [17, 39], [22, 30], 4).slice(1, -1)
    );
  }

  function shield() {
    const outer = poly(outlinePoints());
    paint(outer, lit(rim, 7, (x, y) => 0.68 - (x + y) / 780, 0.34, (x, y) => (noise(x * 0.09 + y * 0.09, (x - y) * 0.6) - 0.5) * 0.12), LINE, 2.6);
    paint(grow(outer, -8), rgb("#0b4630"));
    const inner = grow(outer, -10.5);
    paint(inner, lit(face, 10, (x, y) => {
      let v = 0.76 - (y - 20) / 240 - Math.hypot(x - 54, y - 46) / 420;
      if (x > 81) v -= 0.17;
      return v;
    }, 0.24, (x, y) => {
      const a = (x + y) % 12, b = (x - y + 240) % 12;
      return (a === 0 || b === 0 ? 0.045 : 0) + (hash(x, y) - 0.5) * 0.035;
    }));
    // 中央の稜線
    for (let y = 25; y < 137; y++) {
      const i = y * N + 81;
      if (inner.f(81, y) < -2) { g[i] = face[7]; g[i + 1] = face[1]; }
    }
    // 鋲
    for (const [x, y] of [[29, 38], [81.5, 20], [134, 38], [33, 92], [130, 92], [81.5, 142]]) {
      paint(circ(x, y, 3.2), lit(rim, 3.2, 0.62, 0.5), LINE, 1.2);
      put(x - 1, y - 1, white[5]);
    }
    // チェックの落ち影と本体
    const mark = dy => uni(cap(50, 78 + dy, 72, 101 + dy, 9.5), cap(72, 101 + dy, 116, 55 + dy, 9.5));
    paint(both(mark(6), inner), rgb("#075233"));
    paint(mark(0), lit(white, 7, (x, y) => 0.86 - (y - 50) / 420, 0.34, (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.05), LINE, 2.4);
    stroke([[50, 74], [56, 78], [68, 91]], white[5], 1.2);
    stroke([[76, 90], [94, 71], [113, 51]], white[5], 1.4);
  }

  function scene(f) {
    const S = layer("shield", shield);
    const pop = f >= 20 && f < 28 ? Math.sin((f - 20) / 8 * Math.PI) : 0;
    stretch(S, 81.5, 82, 1 + pop * 0.035, 1 + pop * 0.035);
    if (f >= 4 && f < 30) sheen(S, (f - 4) * 11 - 20, 22, 0.62);
    const a = [4, 7, 10, 12, 13, 12, 11, 9, 8, 7, 6, 5, 5, 4, 4, 3];
    const t = (f + 44) % 48;
    if (t < a.length) sparkle(134, 27, a[t], LINE);
    const u = (f + 20) % 48;
    if (u < a.length) sparkle(30, 116, Math.round(a[u] * 0.65), LINE, rgb("#c9ffd8"));
    const w = (f + 8) % 48;
    if (w < 10) sparkle(136, 122, [2, 3, 5, 6, 6, 5, 4, 3, 2, 2][w], LINE, rgb("#c9ffd8"));
    // 守護の光点
    for (let k = 0; k < 4; k++) {
      const q = (f + k * 12) % 48, x = [14, 150, 150, 15][k], y = [86, 70, 104, 60][k] - q * 0.4;
      if (q < 30) { disc(x, y, q < 20 ? 2.4 : 1.4, LINE); disc(x, y, q < 20 ? 1.4 : 0, rim[3]); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_shield_check_hi;
},
function(){
const gui_heart_half_hi = (() => {
  // 半分ハート体力　12fps・24コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  const circ = (cx, cy, r) => shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r);
  function ell(cx, cy, rx, ry, a = 0) {
    const m = Math.min(rx, ry), ca = Math.cos(a), sa = Math.sin(a), q = Math.max(rx, ry);
    const ex = a ? q : rx, ey = a ? q : ry;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * m;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const ex = Math.abs(ca) * hw + Math.abs(sa) * hh, ey = Math.abs(sa) * hw + Math.abs(ca) * hh;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  const both = (a, c) => shape((x, y) => Math.max(a.f(x, y), c.f(x, y)), a.b[0], a.b[1], a.b[2], a.b[3]);
  const grow = (a, k) => shape((x, y) => a.f(x, y) - k, a.b[0] - k, a.b[1] - k, a.b[2] + k, a.b[3] + k);
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    const at = L.at, buf = L.buf;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N + dx, y = ((i / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = buf[i];
    }
  }
  // (ax, ay) を固定して伸縮しながら貼る
  function stretch(L, ax, ay, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0.02 || sy <= 0.02) return;
    const b = L.b;
    const X0 = Math.max(1, Math.floor(ax + (b[0] - ax) * sx + dx)), X1 = Math.min(N - 2, Math.ceil(ax + (b[2] - ax) * sx + dx));
    const Y0 = Math.max(1, Math.floor(ay + (b[1] - ay) * sy + dy)), Y1 = Math.min(N - 2, Math.ceil(ay + (b[3] - ay) * sy + dy));
    for (let y = Y0; y <= Y1; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= N) continue;
      for (let x = X0; x <= X1; x++) {
        const u = Math.round(ax + (x - dx - ax) / sx);
        if (u < 0 || u >= N) continue;
        const c = L.buf[v * N + u];
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 斜めの光帯。輪郭の暗い画素は光らせない
  function sheen(L, pos, w, amt = 0.55, dx = 0, dy = 0) {
    const at = L.at;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N, y = (i / N) | 0, q = x + y * 0.65 - pos;
      if (q < 0 || q >= w + 7) continue;
      if (q >= w && q < w + 4) continue;
      const j = i + dy * N + dx, c = g[j];
      if (c && (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 190) g[j] = mix(c, 0xffffffff, q < w * 0.65 ? amt : amt * 0.55);
    }
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }
  function bez(a, c, b, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
    }
    return out;
  }

  const LINE = rgb("#260a1c");
  const metal = R("#4a3550 #6b5470 #8f7890 #b39db0 #d6c3d0 #efe3ea #ffffff");
  const red = R("#4f0620 #730927 #9c0d2c #c31431 #e32236 #f73b45 #ff6360 #ff968a #ffc7bd");
  const gray = R("#17121f #201a2b #2a2338 #362e46 #453d56 #574f68 #6d657d");

  function heartShape() {
    const lobe = [].concat(
      bez([81.5, 47], [70, 23], [48, 24], 9),
      bez([48, 24], [20, 27], [20, 60], 10).slice(1),
      bez([20, 60], [20, 84], [46, 106], 9).slice(1),
      bez([46, 106], [70, 126], [81.5, 142], 8).slice(1)
    );
    return poly(lobe.concat(lobe.slice(1, -1).reverse().map(p => [163 - p[0], p[1]])));
  }

  function half(left) {
    const H = heartShape();
    const side = box(left ? 40.75 : 122.25, 82, 40.75, 82);
    paint(both(grow(H, 5.5), side), lit(metal, 5.5, (x, y) => 0.66 - (x + y) / 900, 0.36), LINE, 2.4);
    paint(both(grow(H, 0.6), side), LINE);
    const body = both(grow(H, -1.6), side);
    if (left) {
      paint(body, (x, y) => {
        const d = -H.f(x, y);
        const dome = Math.min(1, d / 22);
        let v = 0.2 + dome * 0.34 + (1 - (x * 0.5 + y) / 190) * 0.34;
        if (d < 8 && y > 80) v += 0.17 * (1 - Math.abs(d - 4.5) / 4);
        if (d < 3.5 && y > 60) v -= 0.12;
        v += (noise(x * 0.14, y * 0.14) - 0.5) * 0.09;
        return pick(red, v, x, y);
      });
      // 液体らしい光沢
      paint(ell(46, 48, 17, 10.5, -0.62), (x, y) => pick(red, 0.9 + (48 - y) / 70, x, y));
      paint(ell(42, 44, 8, 4.6, -0.62), rgb("#fff0ec"));
      paint(circ(32.5, 62, 3.2), rgb("#ffdcd6"));
      paint(circ(32, 72, 1.7), rgb("#ffc7bd"));
      for (const [x, y, r] of [[62, 103, 2.6], [68, 89, 1.6], [52, 88, 1.4], [71, 118, 1.8]]) {
        disc(x, y, r, red[6]); disc(x - 1, y - 1, r - 1.5, red[8]);
      }
    } else {
      paint(body, (x, y) => {
        const d = -H.f(x, y);
        let v = 0.36 + (y - 40) / 420;
        const top = -H.f(x - 4, y - 7);
        if (top < 3) v -= 0.27;
        if (d < 7 && y > 66) v += 0.3 * (1 - d / 7);
        v += (noise(x * 0.22, y * 0.22) - 0.5) * 0.12 + ((x + y) % 11 === 0 ? 0.06 : 0);
        return pick(gray, v, x, y);
      });
      stroke([[112, 39], [120, 40], [127, 45], [132, 52]], gray[6], 1.8);
      disc(134, 60, 1.8, gray[6]);
      // 空の部分のひび
      stroke([[100, 66], [108, 75], [104, 84], [113, 94]], gray[0], 0.8);
      stroke([[108, 75], [117, 73]], gray[0], 0.6);
      stroke([[101, 67], [109, 75]], gray[4], 0);
    }
    // 境目
    for (let y = 36; y < 137; y++) {
      if (H.f(81, y) > -1.6) continue;
      const w = Math.round(Math.sin(y * 0.19) * 1.4);
      if (left) for (let x = 78 + w; x <= 81; x++) g[y * N + x] = x === 78 + w ? red[6] : x === 81 ? LINE : red[3];
      else { g[y * N + 82] = LINE; g[y * N + 83] = gray[0]; }
    }
  }

  function scene(f) {
    const beat = [0, 0.6, 1, 0.75, 0.35, 0.1, 0, 0.35, 0.65, 0.45, 0.2, 0.05][f] || 0;
    stamp(layer("right", () => half(false)));
    const L = layer("left", () => half(true));
    const s = 1 + beat * 0.06;
    stretch(L, 82, 80, s, s);
    if (beat > 0.5) sheen(L, 30, 40, 0.16);
    // 鼓動の波紋
    if (f >= 1 && f < 11) {
      const r = 1 + f * 0.7;
      for (const [x, y, dx, dy] of [[28, 31, -1, -0.8], [33, 120, -1, 0.5], [46, 138, -0.7, 0.9]]) {
        const cx = x + dx * r, cy = y + dy * r * 0.8;
        const len = f < 6 ? 6 : 4;
        stroke([[cx, cy], [cx + dx * len, cy + dy * len]], LINE, 2.4);
        stroke([[cx, cy], [cx + dx * len, cy + dy * len]], red[6], 1.1);
      }
    }
    const t = (f + 14) % 24;
    if (t < 9) sparkle(43, 43, [3, 5, 8, 10, 9, 7, 5, 4, 2][t], 0, rgb("#ffd9d2"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_heart_half_hi;
},
function(){
const gui_star_three_hi = (() => {
  // 三つ星クリア評価　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    const at = L.at, buf = L.buf;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N + dx, y = ((i / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = buf[i];
    }
  }
  // (ax, ay) を固定して伸縮しながら貼る
  function stretch(L, ax, ay, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0.02 || sy <= 0.02) return;
    const b = L.b;
    const X0 = Math.max(1, Math.floor(ax + (b[0] - ax) * sx + dx)), X1 = Math.min(N - 2, Math.ceil(ax + (b[2] - ax) * sx + dx));
    const Y0 = Math.max(1, Math.floor(ay + (b[1] - ay) * sy + dy)), Y1 = Math.min(N - 2, Math.ceil(ay + (b[3] - ay) * sy + dy));
    for (let y = Y0; y <= Y1; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= N) continue;
      for (let x = X0; x <= X1; x++) {
        const u = Math.round(ax + (x - dx - ax) / sx);
        if (u < 0 || u >= N) continue;
        const c = L.buf[v * N + u];
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 斜めの光帯。輪郭の暗い画素は光らせない
  function sheen(L, pos, w, amt = 0.55, dx = 0, dy = 0) {
    const at = L.at;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N, y = (i / N) | 0, q = x + y * 0.65 - pos;
      if (q < 0 || q >= w + 7) continue;
      if (q >= w && q < w + 4) continue;
      const j = i + dy * N + dx, c = g[j];
      if (c && (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 190) g[j] = mix(c, 0xffffffff, q < w * 0.65 ? amt : amt * 0.55);
    }
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }
  function bez(a, c, b, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
    }
    return out;
  }

  const LINE = rgb("#4a1e0c");
  const gold = R("#7a3408 #9c4c08 #c06a0a #df8c10 #f5ae1c #ffcb2e #ffe254 #fff08e #fffbd6");
  const ribbon = R("#560a24 #7a0e2a #a31430 #c92236 #e83a40 #ff665a #ff9c84");
  const STARS = [
    { x: 40, y: 88, r: 25, a: -0.24 },
    { x: 81.5, y: 62, r: 42, a: 0 },
    { x: 123, y: 88, r: 25, a: 0.24 }
  ];

  // 稜線で面が切り替わる立体の星
  function star(s) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = s.a - Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s.r * 0.5 : s.r;
      pts.push([s.x + Math.cos(a) * r, s.y + Math.sin(a) * r]);
    }
    const body = poly(pts, 1.2);
    paint(body, (x, y, d) => {
      let ang = Math.atan2(y - s.y, x - s.x) - s.a + Math.PI / 2;
      ang = ((ang % TAU) + TAU) % TAU;
      const k = Math.floor(ang / (Math.PI / 5));
      const p = pts[k % 10], q = pts[(k + 1) % 10];
      let nx = q[1] - p[1], ny = p[0] - q[0];
      const l = Math.hypot(nx, ny) || 1;
      const light = (nx * -0.6 + ny * -0.8) / l;
      const rad = Math.hypot(x - s.x, y - s.y) / s.r;
      let v = 0.56 + light * 0.25 - (y - s.y) / s.r * 0.07;
      if (d < 3.2) v += light > -0.1 ? 0.2 : -0.08;
      else if (d < 4.4) v -= 0.14;
      v += (noise(x * 0.35, y * 0.35) - 0.5) * 0.07;
      if (rad < 0.2) v += 0.1;
      return pick(gold, v, x, y, 0.4);
    }, LINE, 2.6);
    for (let i = 0; i < 10; i += 2) {
      const p = pts[i], far = i === 0 || i === 8;
      stroke([[s.x, s.y], [s.x + (p[0] - s.x) * 0.78, s.y + (p[1] - s.y) * 0.78]], far ? gold[8] : gold[6], 0);
    }
    disc(s.x - s.r * 0.16, s.y - s.r * 0.2, s.r * 0.075, gold[8]);
    disc(s.x - s.r * 0.02, s.y - s.r * 0.34, 1, gold[8]);
  }

  function banner() {
    for (const m of [1, -1]) {
      const X = x => 81.5 - m * (81.5 - x);
      const tail = poly([[X(12), 128], [X(36), 118], [X(40), 142], [X(15), 151], [X(22), 139]]);
      paint(tail, lit(ribbon, 3, (x, y) => 0.36 - (y - 128) / 160, 0.2), LINE, 2);
      paint(poly([[X(32), 136], [X(42), 131], [X(41), 142]]), ribbon[0], LINE, 1.2);
    }
    const band = poly([].concat(
      bez([30, 114], [81.5, 138], [133, 114], 16),
      bez([133, 136], [81.5, 162], [30, 136], 16)
    ));
    paint(band, lit(ribbon, 4, (x, y) => {
      const u = (x - 81.5) / 52;
      const mid = 125 + 12 * (1 - u * u);
      return 0.56 - (y - mid) / 55 - Math.abs(u) * 0.14 + Math.sin(u * 5.2 + 1.2) * 0.08;
    }, 0.24, (x, y) => (x + y * 2) % 5 === 0 ? -0.05 : 0), LINE, 2.2);
    for (const dy of [4, 18]) {
      const p = bez([32, 114 + dy], [81.5, 138 + dy], [131, 114 + dy], 18);
      stroke(p, gold[dy === 4 ? 6 : 3], 0.6);
    }
    for (const [x, y] of [[58, 133], [81.5, 137], [105, 133]]) {
      paint(poly([[x, y - 5], [x + 4, y], [x, y + 5], [x - 4, y]]), lit(gold, 2.5, 0.65, 0.4), LINE, 1.2);
    }
  }

  function scene(f) {
    stamp(layer("banner", banner));
    const curve = [1, 0.9, 0.86, 1.01, 1.09, 1.1, 1.05, 0.97, 0.96, 1.01];
    const order = [1, 0, 2];
    for (const k of order) {
      const s = STARS[k], L = layer("star" + k, () => star(s));
      const t = f - (4 + k * 9);
      const z = t >= 0 && t < curve.length ? curve[t] : 1;
      const hop = t >= 3 && t <= 7 ? -[2, 3, 3, 2, 1][t - 3] : 0;
      stretch(L, s.x, s.y, z, z, 0, hop);
      if (t >= 3 && t <= 5) sheen(L, -40, 320, t === 4 ? 0.5 : 0.28, 0, 0);
      if (f >= 34 && f < 47) sheen(L, (f - 34) * 14 - 6, 13, 0.6);
      // ぽんと弾けた時の星屑
      if (t >= 4 && t < 12) {
        const d = s.r * 0.9 + (t - 4) * 2.4, n = t < 8 ? 6 : 4;
        for (const a of k === 1 ? [-2.5, -0.65, -1.57] : k === 0 ? [-2.75, -1.9] : [-1.24, -0.4]) {
          const x = s.x + Math.cos(a) * d, y = Math.max(16, s.y + Math.sin(a) * d);
          sparkle(Math.max(17, Math.min(146, x)), y, n - (t > 9 ? 2 : 0), LINE);
        }
      }
    }
    const t = (f + 2) % 24;
    if (t < 10) sparkle(f < 22 || f >= 46 ? 66 : 99, f < 22 || f >= 46 ? 46 : 74, [2, 4, 6, 8, 8, 7, 5, 4, 3, 2][t], 0);
    const u = (f + 14) % 24;
    if (u < 8) sparkle(f < 10 || f >= 34 ? 137 : 21, f < 10 || f >= 34 ? 52 : 56, [2, 4, 5, 6, 5, 4, 3, 2][u], LINE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_star_three_hi;
},
function(){
const gui_coin_gold_spin_hi = (() => {
  // 回転する金貨　12fps・24コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }

  const LINE = rgb("#42180a");
  const gold = R("#6e2e06 #8e4406 #ae5d07 #cc7a0a #e79a12 #fab824 #ffd23c #ffe56a #fff2a4 #fffbe0");
  const CX = 81.5, CY = 81.5, RAD = 63, THICK = 16;

  const starPts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 15.5 : 33;
    starPts.push([Math.cos(a) * r, Math.sin(a) * r + 2]);
  }
  const emblem = poly(starPts, 1);
  let field = null;

  // 正面の模様（明るさ地図）を先に作る
  function buildFace() {
    const S = RAD * 2 + 1, out = new Float32Array(S * S);
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        const u = i - RAD, v = j - RAD, r = Math.hypot(u, v), d = emblem.f(u, v);
        const light = r ? (u * -0.6 + v * -0.8) / r : 0;
        let val = 0.56 - (u + v) / 520 + (noise((u + v) * 0.55, (u - v) * 0.06) - 0.5) * 0.09;
        if (r > RAD - 2.5) val = 0.6 + light * 0.4;
        else if (r > RAD - 10) val = 0.66 + light * 0.17 + (noise(u * 0.2, v * 0.2) - 0.5) * 0.08;
        else if (r > RAD - 12) val = 0.4 - light * 0.28;
        else if (r > RAD - 13.5) val = 0.22 - light * 0.1;
        else {
          const a = Math.atan2(v, u), step = TAU / 28;
          const ba = Math.round(a / step) * step, br = RAD - 19;
          const bd = Math.hypot(u - Math.cos(ba) * br, v - Math.sin(ba) * br);
          if (bd < 2.7) val = 0.66 - ((u - Math.cos(ba) * br) * 0.6 + (v - Math.sin(ba) * br) * 0.8) * 0.17;
          else if (bd < 3.8 && (u - Math.cos(ba) * br) + (v - Math.sin(ba) * br) > 0) val -= 0.22;
          if (d <= 0) {
            let ang = Math.atan2(v - 2, u) + Math.PI / 2;
            ang = ((ang % TAU) + TAU) % TAU;
            const k = Math.floor(ang / (Math.PI / 5));
            const p = starPts[k % 10], q = starPts[(k + 1) % 10];
            const nx = q[1] - p[1], ny = p[0] - q[0], l = Math.hypot(nx, ny) || 1;
            val = 0.65 + (nx * -0.6 + ny * -0.8) / l * 0.25;
            if (d > -2) val += 0.14;
          } else if (d < 2.2) val = 0.24;
          else if (emblem.f(u - 3, v - 4) <= 0) val -= 0.17;
        }
        out[j * S + i] = val;
      }
    }
    return out;
  }

  const frames = [];
  function render(f) {
    if (!field) field = buildFace();
    const th = f / PERIOD * Math.PI;
    const c = Math.abs(Math.cos(th)), s = Math.sin(th), front = f <= PERIOD / 2;
    const half = THICK / 2 * s;
    const fx = CX + (front ? half : -half), bx = CX - (front ? half : -half);
    const S = RAD * 2 + 1;
    // 輪郭
    for (let y = 16; y <= 147; y++) {
      const v = y - CY, o = Math.abs(v) <= RAD + 2.4 ? Math.sqrt((RAD + 2.4) ** 2 - v * v) : -1;
      if (o < 0) continue;
      const w = o * c + (c < 0.25 ? 2.2 * (1 - c) : 0);
      for (let x = Math.round(Math.min(fx, bx) - w); x <= Math.round(Math.max(fx, bx) + w); x++) put(x, y, LINE);
    }
    for (let y = 19; y <= 144; y++) {
      const v = y - CY;
      if (Math.abs(v) > RAD) continue;
      const h = Math.sqrt(RAD * RAD - v * v) * c;
      const lo = Math.round(Math.min(fx, bx) - h), hi = Math.round(Math.max(fx, bx) + h);
      const tooth = Math.floor(Math.asin(v / RAD) * 34 + 60) % 2;
      for (let x = lo; x <= hi; x++) {
        const du = x - fx;
        if (Math.abs(du) <= h && c > 0.05) {
          const u = du / c;
          const i = Math.max(0, Math.min(S - 1, Math.round(u + RAD)));
          let val = field[Math.round(v + RAD) * S + i] - (1 - c) * (front ? 0.1 : -0.06);
          if (Math.abs(du) > h - 1.2 && s > 0.05) val = v < 0 ? 0.92 : 0.5;
          put(x, y, pick(gold, val, x, y, 0.42));
        } else {
          let val = 0.48 - v / RAD * 0.3 + (tooth ? 0.16 : -0.14);
          if (x === lo || x === hi) val -= 0.18;
          put(x, y, pick(gold, val, x, y, 0.3));
        }
      }
    }
  }

  function scene(f) {
    if (!frames[f]) {
      const buf = new Uint32Array(N * N), prev = g;
      g = buf; render(f); g = prev;
      frames[f] = buf;
    }
    screen.set(frames[f]);
    // 面を横切る反射
    const t = (f + 24 - 20) % 24;
    if (t < 10) {
      const pos = 22 + t * 22;
      for (let y = 20; y < 144; y++) {
        for (let x = 20; x < 144; x++) {
          const q = x + y * 0.75 - pos - 20, i = y * N + x;
          if (q >= 0 && q < 19 && (q < 11 || q > 14) && g[i] && g[i] !== LINE) g[i] = mix(g[i], 0xffffffff, q < 11 ? 0.55 : 0.4);
        }
      }
    }
    const a = (f + 22) % 24;
    if (a < 10) sparkle(124, 36, [4, 7, 10, 12, 12, 10, 8, 6, 4, 3][a], LINE);
    const b = (f + 12) % 24;
    if (b < 9) sparkle(34, 128, [2, 4, 6, 7, 7, 6, 4, 3, 2][b], LINE);
    const d = (f + 5) % 24;
    if (d < 7) sparkle(20, 44, [2, 4, 5, 6, 5, 3, 2][d], LINE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_coin_gold_spin_hi;
},
function(){
const gui_gem_diamond_ui_hi = (() => {
  // 課金ダイヤ宝石　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    const at = L.at, buf = L.buf;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N + dx, y = ((i / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = buf[i];
    }
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }

  const LINE = rgb("#0c1c52");
  const ice = R("#123a8c #1756ae #1c74cc #2a96e2 #43b6ee #6fd2f6 #a4e9fc #d2f7ff #f1fdff #ffffff");
  const T = [[46, 36], [70, 36], [93, 36], [117, 36]];
  const G = [[17, 67], [49, 67], [81.5, 67], [114, 67], [146, 67]];
  const C = [81.5, 148];
  const S = [[43, 84], [69, 95], [94, 95], [120, 84]];
  const FACETS = [];
  const add = (pts, v, dir, ph) => FACETS.push({ pts, v, dir, ph });

  add([T[0], G[1], G[0]], 0.56, [-1, 0.3], 0);
  add([T[0], T[1], G[1]], 0.78, [0, -1], 1);
  add([T[1], G[2], G[1]], 0.54, [1, 0.5], 2);
  add([T[1], T[2], G[2]], 0.84, [-0.4, -1], 3);
  add([T[2], G[3], G[2]], 0.66, [-1, 0.4], 4);
  add([T[2], T[3], G[3]], 0.76, [0, -1], 5);
  add([T[3], G[4], G[3]], 0.38, [1, 0.3], 6);
  [
    [0.52, 0.24, 0.72], [0.72, 0.4, 0.2], [0.34, 0.82, 0.46], [0.6, 0.18, 0.34]
  ].forEach((tone, k) => {
    const a = G[k], b = G[k + 1], m = S[k];
    add([a, b, m], tone[0] + 0.14, [0, 1], 7 + k * 2);
    add([a, m, C], tone[1], [-0.6, 0.8], 8 + k * 2);
    add([m, b, C], tone[2], [0.7, 0.7], 11 + k * 2);
  });

  let map = null;
  function build() {
    const owner = new Int8Array(N * N).fill(-1), grad = new Float32Array(N * N), edge = new Uint8Array(N * N);
    const shapes = FACETS.map(q => poly(q.pts));
    FACETS.forEach((q, k) => {
      const s = shapes[k], cx = (q.pts[0][0] + q.pts[1][0] + q.pts[2][0]) / 3, cy = (q.pts[0][1] + q.pts[1][1] + q.pts[2][1]) / 3;
      for (let y = Math.floor(s.b[1]); y <= Math.ceil(s.b[3]); y++) {
        for (let x = Math.floor(s.b[0]); x <= Math.ceil(s.b[2]); x++) {
          const d = s.f(x, y);
          if (d > 0.2) continue;
          const i = y * N + x;
          owner[i] = k;
          grad[i] = ((x - cx) * q.dir[0] + (y - cy) * q.dir[1]) / 90;
          edge[i] = d > -1.05 ? 1 : 0;
        }
      }
    });
    map = { owner, grad, edge };
  }

  const hull = poly([T[0], T[3], G[4], C, G[0]]);

  function outlineGem() {
    paint(hull, LINE, LINE, 3);
  }

  function scene(f) {
    if (!map) build();
    stamp(layer("back", outlineGem));
    const t = f / PERIOD;
    const lum = FACETS.map(q => {
      const w = Math.max(0, Math.cos((t - q.ph / 19) * TAU));
      return q.v * 0.86 + 0.02 + Math.pow(w, 9) * 0.34;
    });
    for (let y = 35; y <= 149; y++) {
      for (let x = 16; x <= 147; x++) {
        const i = y * N + x, k = map.owner[i];
        if (k < 0) continue;
        let v = lum[k] + map.grad[i];
        if (map.edge[i]) v += y < 67 || v < 0.55 ? 0.2 : -0.22;
        // 内部に映り込む帯
        const band = (x * 2 + y + k * 13) % 37;
        if (band < 5 && k > 6) v += 0.1;
        else if (band > 33 && k > 6) v -= 0.09;
        g[i] = pick(ice, v, x, y, 0.35);
      }
    }
    // 天面の縁と胴回り
    stroke([[T[0][0] + 1, 37], [T[3][0] - 1, 37]], ice[9], 0.6);
    stroke([[19, 67], [144, 67]], ice[8], 0.6);
    stroke([[20, 69], [143, 69]], ice[2], 0);
    stroke([[46, 39], [21, 65]], ice[8], 0.6);
    paint(poly([[54, 42], [68, 42], [53, 57], [45, 57]]), (x, y) => (x + y) % 2 ? ice[9] : ice[8]);
    paint(poly([[72, 42], [76, 42], [60, 58], [56, 58]]), ice[8]);
    // 全体を走る光
    const pos = (f - 26) * 14;
    if (f >= 26 && f < 42) {
      for (let y = 36; y <= 147; y++) {
        for (let x = 18; x <= 145; x++) {
          const q = x + y * 0.8 - pos - 30, i = y * N + x;
          if (q >= 0 && q < 17 && map.owner[i] >= 0) g[i] = mix(g[i], 0xffffffff, q < 11 ? 0.6 : 0.3);
        }
      }
    }
    const spots = [[31, 30, 11, 0, "#5fc8ff"], [138, 34, 8, 16, "#5fc8ff"], [21, 112, 8, 30, "#8fd8ff"], [135, 118, 10, 8, "#5fc8ff"], [106, 22, 6, 36, "#8fd8ff"], [70, 72, 9, 22, ""], [118, 60, 7, 40, ""]];
    for (const [x, y, r, d, c] of spots) {
      const a = (f - d + 48) % 48;
      if (a < 20) sparkle(x, y, r * Math.sin((a + 0.5) / 20 * Math.PI), c ? LINE : 0, c ? rgb(c) : rgb("#d2f7ff"));
      else if (c && a > 30 && a < 40) disc(x, y, 1.2, ice[3]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_gem_diamond_ui_hi;
},
function(){
const gui_flag_checkpoint_hi = (() => {
  // 中間地点の赤旗　12fps・24コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  const circ = (cx, cy, r) => shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r);
  function ell(cx, cy, rx, ry, a = 0) {
    const m = Math.min(rx, ry), ca = Math.cos(a), sa = Math.sin(a), q = Math.max(rx, ry);
    const ex = a ? q : rx, ey = a ? q : ry;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * m;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const ex = Math.abs(ca) * hw + Math.abs(sa) * hh, ey = Math.abs(sa) * hw + Math.abs(ca) * hh;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    const at = L.at, buf = L.buf;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N + dx, y = ((i / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = buf[i];
    }
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }

  const LINE = rgb("#2a0a1c");
  const silver = R("#2c3050 #464c70 #656d94 #8992b6 #b0bad8 #d5ddf0 #f1f5ff #ffffff");
  const red = R("#4a0618 #700a20 #9a0f28 #c4152c #e4232f #f83e36 #ff6a4c #ff9a72");
  const gold = R("#7a3a06 #a85c08 #d08810 #f0b01c #ffd23c #ffe976 #fff7bc");
  const stone = R("#262238 #3a354e #524c66 #6d6680 #8c859b #ada7b8 #cfcad6");
  const leaf = R("#123e22 #1c6028 #2c8a30 #4cb438 #86d848 #c2f070");

  function base() {
    const mound = poly([[17, 150], [22, 140], [31, 134], [44, 130], [59, 133], [69, 139], [76, 150]], 1);
    paint(mound, lit(stone, 9, (x, y) => 0.5 - (y - 138) / 60 - (x - 44) / 300, 0.3, (x, y) => (noise(x * 0.22, y * 0.28) - 0.5) * 0.3 + (hash(x, y) > 0.93 ? 0.14 : 0)), LINE, 2.2);
    stroke([[31, 142], [37, 145], [36, 149]], stone[0], 0.5);
    stroke([[57, 138], [61, 144], [68, 145]], stone[0], 0.5);
    paint(ell(44, 134, 12, 5), lit(stone, 3, 0.68, 0.3), LINE, 1.6);
    paint(ell(44, 133, 6, 2.2), stone[1]);
  }

  function pole() {
    const shaft = box(44, 78, 4.6, 55, 2);
    paint(shaft, (x, y) => {
      const u = (x - 39.4) / 9.2;
      let v = 0.86 - Math.abs(u - 0.32) * 1.35 + (u > 0.86 ? 0.16 : 0);
      if ((y - 26) % 28 < 2) v -= 0.18;
      return pick(silver, v + (noise(x * 0.9, y * 0.1) - 0.5) * 0.08, x, y, 0.3);
    }, LINE, 2);
    for (const y of [29, 87]) paint(box(44, y, 6.4, 3, 1.5), lit(gold, 2.5, (x) => 0.75 - (x - 39) / 22, 0.3), LINE, 1.4);
    paint(circ(44, 18, 8.6), (x, y) => {
      const d = Math.hypot(x - 41, y - 15);
      return pick(gold, 0.98 - d / 13 + (y > 22 && x > 45 ? 0.18 : 0), x, y);
    }, LINE, 2);
    disc(41, 15, 1.6, gold[6]);
  }

  // 根元を固定してはためく旗
  function flag(f) {
    const x0 = 49, x1 = 146, w = x1 - x0;
    const buf = [];
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / w;
      const ph = (u * 1.45 - f / 12) * TAU;
      const off = Math.sin(ph) * 7.5 * u + Math.sin(ph * 2 + 1.1) * 1.6 * u;
      const slope = Math.cos(ph) * Math.min(1, u * 3);
      const top = Math.round(29 + 30 * u + off), bot = Math.round(86 - 25 * u + off * 1.12);
      buf.push([x, u, top, Math.max(bot, top + 1), slope]);
    }
    for (const [x, , top, bot] of buf) for (let y = top - 2; y <= bot + 2; y++) put(x, y, LINE);
    disc(x1, (buf[w][2] + buf[w][3]) / 2, 2.4, LINE);
    for (const [x, u, top, bot, slope] of buf) {
      for (let y = top; y <= bot; y++) {
        const h = (y - top) / (bot - top || 1);
        let v = 0.57 - slope * 0.25 - h * 0.13 + (noise(x * 0.45, (y - top) * 0.45) - 0.5) * 0.05;
        if (x < x0 + 4) v -= 0.2;
        let ramp = red;
        if ((y - top < 3 || bot - y < 3) && u < 0.97) {
          ramp = gold;
          v += 0.12 - (bot - y < 3 ? 0.14 : 0);
        } else if (y - top === 3 || bot - y === 3) v -= 0.18;
        else if ((y - top === 6 || bot - y === 6) && x % 3 !== 0 && u < 0.86) v += 0.18;
        put(x, y, pick(ramp, v, x, y, 0.45));
      }
    }
    // 旗の星章
    const pts = [], cx = 74;
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5.8 : 13.5;
      const x = cx + Math.cos(a) * r, col = buf[Math.round(x) - x0];
      pts.push([x, (col[2] + col[3]) / 2 + Math.sin(a) * r + 0.5]);
    }
    const shade = buf[cx - x0][4];
    paint(poly(pts), (x, y) => pick(silver, 0.9 - shade * 0.2 - (y - 56) / 110, x, y, 0.3), red[1], 1.6);
  }

  function grass(f) {
    const sway = Math.round(Math.sin(f / 24 * TAU) * 2);
    for (const [x, y, s] of [[21, 148, 1], [67, 149, 1], [33, 150, 0.7], [76, 150, 0.7]]) {
      for (const [dx, h] of [[-7, 9], [-2, 15], [4, 12], [8, 7]]) {
        const tip = [x + dx * s + sway, y - h * s];
        stroke([[x, y], [x + dx * s * 0.4, y - h * s * 0.6], tip], LINE, 2.6, 1);
      }
      for (const [dx, h] of [[-7, 9], [-2, 15], [4, 12], [8, 7]]) {
        const tip = [x + dx * s + sway, y - h * s];
        stroke([[x, y], [x + dx * s * 0.4, y - h * s * 0.6], tip], dx < 0 ? leaf[4] : leaf[2], 1.2, 0);
      }
      disc(x, y, 2, leaf[3]);
    }
  }

  function scene(f) {
    stamp(layer("base", base));
    stamp(layer("pole", pole));
    flag(f);
    grass(f);
    // 風の筋
    for (const [x, y, d, len] of [[78, 98, 0, 26], [100, 113, 9, 20], [82, 128, 17, 17]]) {
      const a = (f - d + 24) % 24;
      if (a >= 15) continue;
      const sx = x + a * 3.2, l = len * Math.sin((a + 1) / 16 * Math.PI);
      const p = [[sx, y], [sx + l * 0.5, y - 2], [sx + l, y]];
      stroke(p, silver[1], 2);
      stroke(p, silver[5], 0.7);
    }
    const t = (f + 6) % 24;
    if (t < 12) sparkle(52, 18, [2, 4, 6, 7, 8, 8, 7, 6, 5, 4, 3, 2][t], LINE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_flag_checkpoint_hi;
},
function(){
const gui_key_gold_ui_hi = (() => {
  // 金の扉カギ印　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  const circ = (cx, cy, r) => shape((x, y) => Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r, cx - r, cy - r, cx + r, cy + r);
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.max(r0, r1);
    return shape((x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - q, Math.min(y0, y1) - q, Math.max(x0, x1) + q, Math.max(y0, y1) + q);
  }
  function uni(...list) {
    return shape((x, y) => {
      let d = 1e9;
      for (let i = 0; i < list.length; i++) {
        // 外接枠の外で、枠までの距離が今の最小以上なら計算を省ける
        const b = list[i].b;
        const ox = x < b[0] ? b[0] - x : x > b[2] ? x - b[2] : 0;
        const oy = y < b[1] ? b[1] - y : y > b[3] ? y - b[3] : 0;
        if ((ox || oy) && d >= 0 && ox * ox + oy * oy >= d * d) continue;
        const v = list[i].f(x, y);
        if (v < d) d = v;
      }
      return d;
    }, Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])), Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3])));
  }
  const cut = (a, c) => shape((x, y) => Math.max(a.f(x, y), -c.f(x, y)), a.b[0], a.b[1], a.b[2], a.b[3]);
  // 整数座標の距離を覚えて、影と本体で使い回す
  const field = new Float64Array(N * N);
  function cached(s) {
    field.fill(NaN);
    return shape((x, y) => {
      const i = y * N + x;
      if (!Number.isInteger(x) || !Number.isInteger(y)) return s.f(x, y);
      let v = field[i];
      if (v !== v) v = field[i] = s.f(x, y);
      return v;
    }, ...s.b);
  }
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  const cache = new Map(), scratch = new Int32Array(N * N);
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    let n = 0;
    for (let i = 0; i < N * N; i++) if (buf[i]) scratch[n++] = i;
    L = { buf, at: scratch.slice(0, n) };
    cache.set(key, L);
    return L;
  }
  function stamp(L) {
    const at = L.at, buf = L.buf;
    for (let k = 0; k < at.length; k++) g[at[k]] = buf[at[k]];
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }

  const LINE = rgb("#3a1606");
  const NAVY = rgb("#0a0e30");
  const gold = R("#6a2c06 #8c4406 #b06208 #d2860e #eca818 #ffc82c #ffdf50 #fff084 #fffbd0");
  const frameGold = R("#4e2608 #70380a #96520c #bc7412 #da981e #f0bc34 #ffd95c #fff0a0");
  const blue = R("#0c1238 #111a4a #18255e #213272 #2b4088 #374f9e #4763b4");

  function badge() {
    paint(circ(81.5, 81.5, 68), lit(frameGold, 8, (x, y) => 0.6 - (x + y - 163) / 420, 0.36, (x, y) => (noise(Math.atan2(y - 81.5, x - 81.5) * 30, Math.hypot(x - 81.5, y - 81.5) * 0.35) - 0.5) * 0.12), LINE, 2.6);
    paint(circ(81.5, 81.5, 58), rgb("#4a2206"));
    paint(circ(81.5, 81.5, 56), frameGold[6]);
    paint(circ(82.5, 83, 54), (x, y, d) => {
      const r = Math.hypot(x - 81.5, y - 81.5), a = Math.atan2(y - 81.5, x - 81.5);
      let v = 0.72 - r / 115 + (x + y - 163) / 900;
      if (Math.hypot(x - 85, y - 89) > 49) v += 0.12;
      if (d < 6 && y + x < 150) v -= 0.22;
      if (Math.abs(r - 43) < 0.7) v += 0.2;
      if (Math.floor((a + Math.PI) / TAU * 24) % 2 === 0 && r > 20 && r < 42) v += 0.055;
      return pick(blue, v, x, y);
    });
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 - Math.PI / 2, x = 81.5 + Math.cos(a) * 62.5, y = 81.5 + Math.sin(a) * 62.5;
      paint(circ(x, y, 3.6), lit(gold, 3.6, 0.6, 0.45), LINE, 1.2);
      put(x - 1, y - 1, gold[8]);
    }
  }

  // deg は鍵の軸の角度。持ち手は左下、歯は右上
  function key(deg) {
    const a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    const P = (s, t = 0) => [81.5 + ux * s + vx * t, 81.5 + uy * s + vy * t];
    const C = (s0, t0, s1, t1, r0, r1 = r0) => cap(...P(s0, t0), ...P(s1, t1), r0, r1);
    const ring = cut(uni(circ(...P(-25), 18), circ(...P(-40), 8), circ(...P(-26, 16), 7.5), circ(...P(-26, -16), 7.5)), circ(...P(-25), 8.6));
    const shaft = C(-10, 0, 45, 0, 5.6, 5);
    const teeth = uni(poly([P(23, 3), P(32, 3), P(32, 21), P(27.5, 21), P(27.5, 15), P(23, 15)]), poly([P(36, 3), P(46, 3), P(46, 17), P(41, 17), P(41, 11), P(36, 11)]));
    const all = cached(uni(ring, shaft, teeth, circ(...P(47), 5.6)));
    // 影
    paint(shape((x, y) => all.f(x - 4, y - 6), all.b[0] + 4, all.b[1] + 6, all.b[2] + 4, all.b[3] + 6), NAVY);
    paint(all, lit(gold, 6, (x, y) => 0.63 - (y - 81) / 420 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08, 0.34), LINE, 2.4);
    stroke([P(-5, -2.2), P(42, -2.2)], gold[8], 0.6);
    stroke([P(-5, 2.6), P(22, 2.6)], gold[2], 0.6);
    paint(circ(...P(-25), 12.6), (x, y) => {
      const q = Math.hypot(x - P(-25)[0], y - P(-25)[1]);
      return q > 10.6 && q < 12 ? (x + y < P(-25)[0] + P(-25)[1] ? gold[2] : gold[7]) : 0;
    });
    for (const s of [-4, 2]) paint(C(s, -7.4, s, 7.4, 2.6), lit(gold, 2.6, 0.62, 0.42), LINE, 1.4);
    paint(C(16, -6, 16, 6, 2), lit(gold, 2, 0.58, 0.42), LINE, 1.2);
    for (const [s, t] of [[-40, 0], [-26, 16], [-26, -16]]) {
      paint(circ(...P(s, t), 3), lit(R("#5a0620 #a0102c #e0283c #ff6a64 #ffd0c8"), 3, 0.5, 0.45), LINE, 1);
    }
  }

  // 枠の光が通るドットと、その角度（最初に一度だけ調べる）
  let rim;
  function rimDots() {
    const at = [], ang = [];
    for (const i of layer("badge").at) {
      const x = i % N - 81.5, y = ((i / N) | 0) - 81.5, r = x * x + y * y;
      if (r >= 3364 && r <= 4500) { at.push(i); ang.push(Math.atan2(y, x)); }
    }
    return { at, ang };
  }

  function scene(f) {
    g.set(layer("badge", badge).buf);
    const deg = -45 + Math.round(Math.sin(f / 48 * TAU * 2) * 7);
    stamp(layer("key" + deg, () => key(deg)));
    // 枠を巡る光
    const head = f / 48 * TAU - 2.4;
    rim ||= rimDots();
    for (let k = 0; k < rim.at.length; k++) {
      const i = rim.at[k];
      let d = rim.ang[k] - head;
      d = Math.abs(d - Math.round(d / TAU) * TAU);
      if (d < 0.38 && g[i] !== LINE) g[i] = mix(g[i], 0xffffffff, d < 0.16 ? 0.65 : 0.35);
    }
    const a = deg * Math.PI / 180;
    const tip = [81.5 + Math.cos(a) * 49, 81.5 + Math.sin(a) * 49];
    const t = f % 24;
    if (t < 14) sparkle(tip[0] + 2, tip[1] - 2, [3, 6, 9, 12, 14, 13, 11, 10, 8, 7, 6, 4, 3, 2][t], LINE);
    const u = (f + 10) % 24;
    if (u < 9) sparkle(54, 45, [2, 3, 5, 6, 6, 5, 4, 3, 2][u], 0, rgb("#a8c4ff"));
    const v = (f + 18) % 24;
    if (v < 9) sparkle(116, 108, [2, 3, 4, 5, 5, 4, 3, 2, 2][v], 0, rgb("#a8c4ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_key_gold_ui_hi;
},
function(){
const gui_potion_slot_hi = (() => {
  // 薬瓶スロット印　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  const circ = (cx, cy, r) => shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r);
  function ell(cx, cy, rx, ry, a = 0) {
    const m = Math.min(rx, ry), ca = Math.cos(a), sa = Math.sin(a), q = Math.max(rx, ry);
    const ex = a ? q : rx, ey = a ? q : ry;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * m;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const ex = Math.abs(ca) * hw + Math.abs(sa) * hh, ey = Math.abs(sa) * hw + Math.abs(ca) * hh;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  function uni(...list) {
    return shape((x, y) => {
      let d = 1e9;
      for (let i = 0; i < list.length; i++) d = Math.min(d, list[i].f(x, y));
      return d;
    }, Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])), Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3])));
  }
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    const at = L.at, buf = L.buf;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N + dx, y = ((i / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = buf[i];
    }
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }

  const LINE = rgb("#0b0d2a");
  const DARK = rgb("#2a0c22");
  const navy = R("#141a46 #1e2862 #2b3a82 #3b50a2 #5270c2 #7496da #a2c0f0 #d8e8ff");
  const deep = R("#0d0f2c #121538 #181c46 #202556 #2a3068 #363e7c");
  const glass = R("#31487c #4a68a0 #6c8ec4 #93b4e0 #bcd6f2 #e0f0ff #ffffff");
  const liquid = R("#560420 #800826 #ac0e2c #d81a32 #f43040 #ff5c58 #ff9080 #ffc4b4");
  const cork = R("#4a2410 #6c3818 #905224 #b47034 #d49050 #ecb474 #ffd8a0");
  const gold = R("#7a3e08 #b0660c #e09a18 #ffc834 #ffe674 #fffac8");

  function slot() {
    const outer = box(81.5, 81.5, 68, 68, 19);
    paint(outer, lit(navy, 10, (x, y) => 0.56 - (x + y - 163) / 520, 0.36, (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.05), LINE, 2.6);
    paint(box(81.5, 81.5, 57, 57, 11), LINE);
    paint(box(81.5, 81.5, 56, 56, 10), navy[6]);
    paint(box(82.5, 83, 55, 54.5, 9.5), (x, y, d) => {
      const r = Math.hypot(x - 81.5, y - 96);
      let v = 0.72 - r / 130;
      if (d < 7 && x + y < 160) v -= 0.3;
      if (((x >> 2) + (y >> 2)) % 2) v += 0.05;
      if (y > 128) v += (y - 128) / 60;
      return pick(deep, v, x, y);
    });
    for (const [x, y] of [[23, 23], [140, 23], [23, 140], [140, 140]]) {
      paint(poly([[x, y - 7], [x + 7, y], [x, y + 7], [x - 7, y]]), lit(gold, 4, 0.6, 0.42), LINE, 1.6);
      disc(x, y, 1.5, gold[1]);
      put(x - 1, y - 2, gold[5]);
    }
  }

  const body = circ(81.5, 99, 33);
  const neck = box(81.5, 63, 12, 15, 1);

  function bottle() {
    paint(ell(81.5, 134, 30, 4.6), deep[0]);
    paint(uni(body, neck), lit(glass, 6, (x, y) => 0.44 - (x - 81) / 260, 0.34), DARK, 2.6);
    paint(box(81.5, 51, 16, 4.6, 3), lit(glass, 4, (x) => 0.64 - (x - 81) / 60, 0.3), DARK, 2.2);
    paint(poly([[71, 46], [68.5, 31], [72, 28], [91, 28], [94.5, 31], [92, 46]], 0.6), lit(cork, 4, (x, y) => 0.56 - (x - 81) / 55, 0.28, (x, y) => (noise(x * 0.5, y * 0.7) - 0.5) * 0.3 + (hash(x, y) > 0.9 ? -0.18 : 0)), DARK, 2.2);
    paint(ell(81.5, 31, 10, 2.6), cork[5]);
    stroke([[71, 55.5], [92, 55.5]], glass[2], 0.6);
  }

  function shine() {
    const arc = [];
    for (let a = 3.25; a <= 4.4; a += 0.12) arc.push([81.5 + Math.cos(a) * 27, 99 + Math.sin(a) * 27]);
    stroke(arc, glass[6], 1.2, 2.4);
    disc(55.5, 108, 2, glass[6]);
    disc(57, 115, 1.2, glass[5]);
    stroke([[73, 59], [73, 73]], glass[6], 1.2);
    stroke([[89, 60], [89, 68]], glass[4], 0.6);
    stroke([[69, 49], [79, 49]], glass[6], 0.8);
    const low = [];
    for (let a = 0.35; a <= 1.15; a += 0.16) low.push([81.5 + Math.cos(a) * 28.5, 99 + Math.sin(a) * 28.5]);
    stroke(low, liquid[6], 1);
  }

  function scene(f) {
    stamp(layer("slot", slot));
    const pulse = 0.5 - 0.5 * Math.cos(f / 24 * TAU);
    // 瓶の背後の赤い光
    for (let y = 55; y <= 137; y++) {
      for (let x = 36; x <= 127; x++) {
        const r = Math.hypot(x - 81.5, y - 98);
        if (r > 35 && r < 39 + pulse * 7 && (x + y) % 2 === 0) g[y * N + x] = mix(g[y * N + x], rgb("#e8486a"), 0.38);
      }
    }
    stamp(layer("bottle", bottle));
    // 薬液
    const t = f / 48 * TAU;
    for (let y = 70; y <= 128; y++) {
      for (let x = 53; x <= 110; x++) {
        const dx = x - 81.5, dy = y - 99, r = Math.hypot(dx, dy);
        if (r > 28.6) continue;
        const s = 88 + Math.sin(dx * 0.13 + t * 2) * 3 + Math.sin(dx * 0.27 - t * 3) * 1.4;
        if (y < s - 3) continue;
        let v = 0.64 - (y - 88) / 90 - dx / 130 + (noise(x * 0.09 + Math.sin(t) * 2, y * 0.09 - Math.cos(t) * 2) - 0.5) * 0.22;
        if (r > 25.5) v -= 0.14;
        if (y < s) v = 0.88 - dx / 150;
        else if (y < s + 1.5) v = 1;
        g[y * N + x] = pick(liquid, v, x, y);
      }
    }
    for (const [x, d, r] of [[69, 0, 2.6], [90, 16, 3.2], [80, 30, 1.8], [96, 40, 1.6], [74, 22, 1.4]]) {
      const q = (f * 1 + d) % 48, y = 123 - q * 0.75, xx = x + Math.sin(q * 0.35 + d) * 2;
      if (y < 94 || Math.hypot(xx - 81.5, y - 99) > 26) continue;
      disc(xx, y, r, liquid[6]);
      if (r > 2) disc(xx, y, r - 1.4, liquid[3]);
      put(xx - 1, y - 1, liquid[7]);
    }
    stamp(layer("shine", shine));
    // 枠を巡る光
    const L = layer("slot"), head = f / 48 * TAU - 2.35;
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = i % N, y = (i / N) | 0, m = Math.max(Math.abs(x - 81.5), Math.abs(y - 81.5));
      if (m < 55 || g[i] === LINE) continue;
      let d = Math.atan2(y - 81.5, x - 81.5) - head;
      d = Math.abs(d - Math.round(d / TAU) * TAU);
      if (d < 0.55) g[i] = mix(g[i], rgb("#eaf6ff"), d < 0.22 ? 0.7 : 0.38);
      else if (m < 57.5 && pulse > 0.6) g[i] = mix(g[i], 0xffffffff, 0.35);
    }
    const a = (f + 40) % 48;
    if (a < 12) sparkle(106, 70, [2, 4, 7, 9, 10, 9, 7, 6, 5, 4, 3, 2][a], DARK);
    const b = (f + 18) % 48;
    if (b < 10) sparkle(49, 60, [2, 3, 5, 6, 6, 5, 4, 3, 2, 2][b], 0, rgb("#ffb0b8"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_potion_slot_hi;
},
function(){
const gui_map_pin_quest_hi = (() => {
  // クエスト目的旗　12fps・24コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  const circ = (cx, cy, r) => shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r);
  function ell(cx, cy, rx, ry, a = 0) {
    const m = Math.min(rx, ry), ca = Math.cos(a), sa = Math.sin(a), q = Math.max(rx, ry);
    const ex = a ? q : rx, ey = a ? q : ry;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * m;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const ex = Math.abs(ca) * hw + Math.abs(sa) * hh, ey = Math.abs(sa) * hw + Math.abs(ca) * hh;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  function uni(...list) {
    return shape((x, y) => {
      let d = 1e9;
      for (let i = 0; i < list.length; i++) d = Math.min(d, list[i].f(x, y));
      return d;
    }, Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])), Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3])));
  }
  const both = (a, c) => shape((x, y) => Math.max(a.f(x, y), c.f(x, y)), a.b[0], a.b[1], a.b[2], a.b[3]);
  const grow = (a, k) => shape((x, y) => a.f(x, y) - k, a.b[0] - k, a.b[1] - k, a.b[2] + k, a.b[3] + k);
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    const at = L.at, buf = L.buf;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N + dx, y = ((i / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = buf[i];
    }
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }
  function bez(a, c, b, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
    }
    return out;
  }

  const LINE = rgb("#3c1a08");
  const DARK = rgb("#30060e");
  const gold = R("#5c2c08 #80420a #a65e0c #c98012 #e6a420 #f8c636 #ffe060 #fff294 #fffbd4");
  const paper = R("#8a6234 #a87e46 #c59c5c #dcb876 #edd092 #f8e3ae #fff2cc");
  const land = R("#2e5a26 #417a2a #5a9a30 #7cb83c #a2d055 #c8e47a");
  const water = R("#1c5878 #26789c #349cbc #55bfd4 #8adfe6 #c4f4f0");
  const red = R("#560618 #800a22 #aa1028 #d41c2c #f23436 #ff5a48 #ff8c6c #ffbc98");
  const silver = R("#3a3c58 #5e6284 #8a90b0 #b8c0da #e0e6f6 #ffffff");
  const CX = 81.5, CY = 91;

  function chart() {
    paint(circ(CX, CY, 59), lit(gold, 8, (x, y) => 0.6 - (x + y - CX - CY) / 380, 0.38, (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.08), LINE, 2.8);
    paint(circ(CX, CY, 50), LINE);
    const disc0 = circ(CX, CY, 48);
    paint(disc0, (x, y, d) => {
      const r = Math.hypot(x - CX, y - CY);
      let v = 0.76 - r * r / 9000 - (x - CX + y - CY) / 700 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.28 + (hash(x, y) - 0.5) * 0.07;
      if (d < 5 && x + y < CX + CY) v -= 0.2;
      return pick(paper, v, x, y);
    });
    const clip = circ(CX, CY, 45);
    const blob = (x0, y0, x1, y1, x2, y2, r0, r1, r2) => uni(circ(x0, y0, r0), circ(x1, y1, r1), circ(x2, y2, r2));
    for (const L of [blob(52, 74, 63, 68, 47, 87, 14, 10, 8), blob(111, 103, 104, 117, 121, 90, 14, 12, 8), blob(55, 119, 66, 126, 45, 112, 9, 8, 6)]) {
      const wobble = shape((x, y) => L.f(x, y) + (noise(x * 0.18, y * 0.18) - 0.5) * 6, L.b[0] - 3, L.b[1] - 3, L.b[2] + 3, L.b[3] + 3);
      const s = both(wobble, clip);
      paint(grow(s, 2), paper[6]);
      paint(s, lit(land, 4, (x, y) => 0.6 - (y - CY) / 260 + (noise(x * 0.25, y * 0.25) - 0.5) * 0.35, 0.22), land[0], 1.2);
    }
    // 川
    const river = [].concat(bez([96, 47], [86, 66], [102, 74], 8), bez([102, 74], [124, 84], [136, 78], 8));
    stroke(river, water[1], 3.6);
    stroke(river, water[3], 2.2);
    stroke(river, water[4], 0.6);
    // 山
    for (const [x, y, s] of [[104, 66, 1], [116, 71, 0.75], [93, 72, 0.6]]) {
      paint(poly([[x - 11 * s, y + 8 * s], [x, y - 9 * s], [x + 11 * s, y + 8 * s]]), (px, py) => {
        let v = px < x ? 0.62 : 0.24;
        if (py < y - 2 * s) v = px < x ? 0.98 : 0.8;
        return pick(paper, v, px, py);
      }, DARK, 1.4);
    }
    // 木立
    for (const [x, y] of [[49, 71], [58, 66], [56, 77], [112, 111], [104, 106]]) {
      paint(poly([[x - 4, y + 3], [x, y - 7], [x + 4, y + 3]]), land[1], land[0], 1.2);
      put(x - 1, y - 2, land[4]); put(x - 1, y - 1, land[3]);
    }
    // 道筋
    const road = [].concat(bez([46, 112], [50, 88], [70, 104], 10), bez([70, 104], [92, 122], [81.5, 94], 10));
    for (let i = 0; i < road.length - 1; i += 2) stroke([road[i], road[i + 1]], red[1], 1.3);
    // 出発点の印
    stroke([[42, 108], [50, 116]], red[2], 1.6);
    stroke([[50, 108], [42, 116]], red[2], 1.6);
    // 枠の目盛り
    for (let k = 0; k < 24; k++) {
      const a = k / 24 * TAU, big = k % 6 === 0;
      if (!big) stroke([[CX + Math.cos(a) * 53, CY + Math.sin(a) * 53], [CX + Math.cos(a) * 56, CY + Math.sin(a) * 56]], gold[2], 0.6);
    }
    for (const a of [0, Math.PI / 2, Math.PI]) {
      const x = CX + Math.cos(a) * 54.5, y = CY + Math.sin(a) * 54.5;
      paint(poly([[x, y - 6], [x + 6, y], [x, y + 6], [x - 6, y]]), lit(gold, 4, 0.66, 0.4), LINE, 1.6);
      paint(circ(x, y, 2.4), lit(water, 2.4, 0.55, 0.45), LINE, 1);
    }
  }

  function pennant(f) {
    const x0 = 85, x1 = 134, w = x1 - x0, cols = [];
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / w, ph = (u * 1.25 - f / 24 * 2) * TAU;
      const off = Math.sin(ph) * 5.6 * u;
      const top = Math.round(16 + 19 * u + off), bot = Math.max(top + 1, Math.round(57 - 18 * u + off * 1.15));
      cols.push([x, u, top, bot, Math.cos(ph) * Math.min(1, u * 3)]);
    }
    for (const [x, , top, bot] of cols) for (let y = top - 2; y <= bot + 2; y++) put(x, y, DARK);
    disc(x1, (cols[w][2] + cols[w][3]) / 2, 2.4, DARK);
    for (const [x, u, top, bot, slope] of cols) {
      for (let y = top; y <= bot; y++) {
        const h = (y - top) / (bot - top || 1);
        let v = 0.62 - slope * 0.24 - h * 0.18;
        if (y - top < 2) v += 0.3;
        if (bot - y < 3) v -= 0.18;
        if (x < x0 + 4) v -= 0.18;
        put(x, y, pick(red, v, x, y, 0.4));
      }
      if (u > 0.14 && u < 0.62) {
        const m = (top + bot) / 2, r = 8 - Math.abs(u - 0.38) * 34;
        for (let y = Math.round(m - r); y <= m + r; y++) put(x, y, pick(gold, 0.82 - slope * 0.2 - (y - m) / 40, x, y));
      }
    }
  }

  function pole() {
    paint(ell(82, 95, 12, 4.4), rgb("#6a4020"));
    paint(box(81.5, 55, 3.4, 42, 2), (x, y) => pick(silver, 0.92 - Math.abs(x - 80.6) * 0.2 - ((y % 21) < 2 ? 0.2 : 0), x, y, 0.3), LINE, 2);
    paint(circ(81.5, 15, 5.6), (x, y) => pick(gold, 1 - Math.hypot(x - 79.5, y - 13) / 9, x, y), LINE, 2);
    put(79, 12, silver[5]); put(80, 12, silver[5]);
  }

  function scene(f) {
    const t = f / 24;
    stamp(layer("chart", chart));
    const pulse = 0.5 - 0.5 * Math.cos(t * TAU);
    const L = layer("chart");
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = i % N - CX, y = ((i / N) | 0) - CY, r = x * x + y * y;
      if (r > 2600 && g[i] !== LINE) g[i] = mix(g[i], rgb("#fffbe0"), pulse * 0.42);
    }
    // 目的地を示す波紋
    for (let n = 0; n < 2; n++) {
      const q = (t + n / 2) % 1, rx = 13 + q * 20, ry = rx * 0.38;
      for (let a = 0; a < TAU; a += 0.035) {
        const x = 82 + Math.cos(a) * rx, y = 95 + Math.sin(a) * ry;
        if (q < 0.65 || Math.floor(a * 7) % 2 === 0) { put(x, y, red[4]); if (q < 0.4) put(x, y + 1, red[2]); }
      }
    }
    stamp(layer("pole", pole));
    pennant(f);
    // 枠の光と目印の矢じり
    const a = (f + 10) % 24;
    if (a < 11) sparkle(40, 50, [2, 4, 7, 9, 10, 9, 7, 5, 4, 3, 2][a], LINE);
    const b = (f + 22) % 24;
    if (b < 9) sparkle(131, 129, [2, 3, 5, 7, 7, 5, 4, 3, 2][b], LINE);
    const c = (f + 16) % 24;
    if (c < 7) sparkle(70, 17, [2, 3, 5, 5, 4, 3, 2][c], LINE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_map_pin_quest_hi;
}
]);
