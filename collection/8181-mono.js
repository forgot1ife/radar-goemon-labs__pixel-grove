window.pixelBatch("8181-mono",[
function(){
const vorticella_spring_stalk_mono = (() => {
  // 柄がバネのように縮むツリガネムシ　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function art(t, a) {
    // 縮み：素早く縮んで、ゆっくり伸びる
    let k = 0;
    if (t >= 24 && t < 29) k = (t - 23) / 5;
    else if (t >= 29 && t < 35) k = 1;
    else if (t >= 35) k = 1 - Math.sin((t - 35) / 13 * Math.PI / 2);
    const sway = Math.sin(a) * 3 * (1 - k);
    const by = Math.round(58 + k * 17), bx = 78 + Math.round(sway);
    bake("ground", () => {
      part(() => poly([[34, 137], [50, 130], [70, 133], [92, 129], [112, 134], [124, 138], [104, 143], [56, 143]], lin(50, 128, 100, 148, 0.3, 0.9)), 1, 2);
      path(bez([44, 138], [62, 133], [92, 140], [116, 137]), 2, 2);
      for (let i = 0; i < 26; i++) px(46 + (i * 29) % 66, 138 + (i * 5) % 6, 2);
    });
    // らせん柄
    const y0 = by + 30, y1 = 134, turns = 5;
    const amp = 9 + k * 8;
    const front = [], back = [];
    let prev = null;
    for (let i = 0; i <= 200; i++) {
      const u = i / 200, ang = u * turns * TAU;
      const env = Math.min(1, Math.sin(Math.PI * u) * 3);
      const p = [78 + (bx - 78) * (1 - u) + Math.sin(ang) * amp * env, y0 + (y1 - y0) * u + Math.cos(ang) * 2.4 * env];
      if (prev) (Math.cos(ang) >= 0 ? front : back).push([prev, p, Math.floor((i - 1) / 200 * turns + 0.25)]);
      prev = p;
    }
    part(() => { for (const s of back) line(s[0][0], s[0][1], s[1][0], s[1][1], tone(0.6), 3); }, 1, 1);
    for (let j = turns; j >= 0; j--) {
      part(() => { for (const s of front) if (s[2] === j) line(s[0][0], s[0][1], s[1][0], s[1][1], 2, k > 0.5 ? 3 : 4); }, 1, k > 0.5 ? 1 : 2);
    }
    // 釣鐘型の体
    const sq = k * 5;
    const bell = bez([bx - 40 - sq, by - 26 + sq], [bx - 36 - sq, by + 6], [bx - 16, by + 14], [bx - 6, by + 31])
      .concat(bez([bx + 6, by + 31], [bx + 16, by + 14], [bx + 36 + sq, by + 6], [bx + 40 + sq, by - 26 + sq]));
    part(() => poly(bell, (X, Y) => {
      const u = (X - bx) / (40 + sq), v = (Y - by) / 30;
      let n = Math.abs(u + 0.35) * 0.55 - 0.12 + Math.max(0, v) * 0.25;
      if (Math.abs(u) > 0.78) n += 0.2;
      return dz(X, Y, clamp(n));
    }), 1, 3);
    path(bez([bx - 30 - sq, by - 18 + sq], [bx - 28, by], [bx - 18, by + 6], [bx - 11, by + 14]), 2, 3);
    path(bez([bx + 34 + sq, by - 18 + sq], [bx + 30, by], [bx + 16, by + 8], [bx + 9, by + 20]), 1, 1);
    // 大核（C字形）
    const nucleus = bez([bx + 14, by - 12], [bx - 16, by - 18], [bx - 24, by + 10], [bx + 8, by + 8], 30);
    part(() => path(nucleus, tone(0.82), 7), 1, 1);
    path(nucleus.slice(3, 16).map(q => [q[0], q[1] - 2]), 2, 1);
    // 食胞
    const orbit = [[18, -3, 6], [-24, -10, 4.5], [13, 11, 4], [-2, -6, 3]];
    orbit.forEach((o, i) => {
      const x = bx + o[0] + Math.cos(a + i * 2) * 2, y = by + o[1] + Math.sin(a + i * 2) * 2;
      part(() => oval(x, y, o[2], o[2], ball(x - 1, y - 1, o[2] + 1, o[2] + 1, 0.1, 0.85)), 1, 1);
      px(x - 1, y - 2, 2);
    });
    // 口のふちと繊毛
    const ry = by - 27 + sq, rx = 41 + sq;
    const cilia = back1 => {
      for (let i = 0; i < 30; i++) {
        const ang = i / 30 * TAU + t / 48 * TAU * 4 / 30 * 3;
        if ((Math.sin(ang) < 0) !== back1) continue;
        const x = bx + Math.cos(ang) * rx, y = ry + Math.sin(ang) * 9;
        const beat = Math.sin(a * 4 + i * 1.3);
        const len = 10 * (1 - k * 0.45);
        const tip = [x + Math.cos(ang) * len * 0.75 + beat * 4, y - len * 0.7 + Math.sin(ang) * 4];
        part(() => path(bez([x, y], [x + Math.cos(ang) * 5, y - 6], [tip[0] - beat * 3, tip[1] + 2], tip, 10), 2, 2), 1, 1);
      }
    };
    cilia(true);
    part(() => oval(bx, ry, rx, 10, lin(bx - rx, ry - 8, bx + rx, ry + 8, 0.05, 0.4)), 1, 2);
    part(() => oval(bx, ry + 1, rx - 10, 5, tone(0.75)), 1, 1);
    path(bez([bx - rx + 14, ry + 3], [bx - 10, ry + 8], [bx + 12, ry + 6], [bx + rx - 14, ry]), 2, 2);
    cilia(false);
    if (k > 0.5 && t < 34) {
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) {
        part(() => line(bx + s * (50 - j * 4), 100 + j * 10, bx + s * (59 - j * 4), 97 + j * 10, 2, 2), 1, 1);
      }
    }
    glint(t, 6, bx - 26, by - 4, 7);
    glint(t, 40, 30, 100, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vorticella_spring_stalk_mono;
},
function(){
const peat_bog_sphagnum_pool_mono = (() => {
  // 紅茶色の水溜まりと赤苔の湿原床　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function moss(x, y, r, red, seed) {
    part(() => {
      oval(x, y, r, r * 0.7, ball(x - 2, y - 3, r * 1.15, r * 0.9, red ? 0.35 : 0.02, red ? 0.98 : 0.6));
      for (let i = 0; i < 12; i++) {
        const q = i / 12 * TAU;
        oval(x + Math.cos(q) * r * 0.9, y + Math.sin(q) * r * 0.62, r * 0.24, r * 0.2, ball(x - 2, y - 3, r * 1.15, r * 0.9, red ? 0.35 : 0.02, red ? 0.98 : 0.6));
      }
    }, 1, 2);
    for (let i = 0; i < 7; i++) {
      const dx = (hash(i, seed) - 0.5) * r * 1.4, dy = (hash(seed, i) - 0.5) * r * 0.85;
      const c = red ? 2 : 1;
      line(x + dx - 2, y + dy, x + dx + 2, y + dy, c);
      line(x + dx, y + dy - 2, x + dx, y + dy + 1, c);
    }
  }
  function sedge(x, y, len, sway) {
    for (let i = -1; i <= 1; i++) {
      const p = bez([x + i * 3, y], [x + i * 4, y - len * 0.5], [x + i * 6 + sway * 0.3, y - len * 0.8], [x + i * 10 + sway, y - len + Math.abs(i) * 6], 14);
      part(() => path(p, i ? tone(0.3) : 2, 3), 1, 1);
    }
  }
  function art(t, a) {
    const sw = Math.sin(a) * 4;
    bake("block", () => {
      part(() => {
        poly([[12, 84], [78, 120], [78, 144], [12, 108]], (X, Y) => dz(X, Y, 0.55 + 0.3 * ((Y - X / 1.83) % 9 < 2 ? 1 : 0)));
        poly([[144, 84], [78, 120], [78, 144], [144, 108]], (X, Y) => dz(X, Y, 0.78 + 0.22 * ((Y + X / 1.83) % 9 < 2 ? 1 : 0)));
      }, 1, 2);
      for (let i = 0; i < 46; i++) {
        const x = 16 + (i * 37) % 124, top = 84 + (x < 78 ? (x - 12) : (144 - x)) * 0.545;
        const y = top + 7 + (i * 11) % 15;
        line(x, y, x + 3, y + (x < 78 ? 1 : -1), 2, 1);
      }
      part(() => poly([[12, 84], [78, 48], [144, 84], [78, 120]], tone(0.42)), 1, 2);
    });
    sedge(52, 66, 40, sw);
    sedge(110, 70, 36, sw * 0.8 + 1);
    moss(78, 55, 15, true, 1);
    moss(56, 66, 14, false, 2);
    moss(101, 66, 15, false, 3);
    // 琥珀色の水面
    part(() => oval(78, 87, 38, 19, lin(60, 68, 96, 106, 0.88, 0.4)), 2, 2);
    for (let j = 0; j < 4; j++) {
      const y = 77 + j * 7, off = Math.sin(a + j * 1.7) * 6, w = [15, 27, 25, 13][j];
      for (let x = -w; x <= w; x++) {
        if (((x + j * 9 + 40) % 18) < 11) px(78 + x + off, y + Math.sin((x + j * 5) * 0.22 + a) * 1.2, 2);
      }
    }
    moss(33, 77, 15, true, 4);
    moss(124, 78, 15, true, 5);
    moss(30, 93, 11, false, 6);
    moss(127, 93, 12, false, 7);
    moss(48, 105, 15, false, 8);
    moss(109, 105, 15, false, 9);
    moss(72, 113, 13, true, 10);
    moss(91, 113, 10, false, 11);
    sedge(28, 80, 28, sw * 0.7);
    [[33, 71], [106, 99], [52, 100], [124, 74], [72, 108], [80, 51]].forEach((p, i) => {
      part(() => oval(p[0], p[1], 2.4, 2.4, 2), 1, 1);
      glint(t, i * 8, p[0], p[1], 7, 12);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return peat_bog_sphagnum_pool_mono;
},
function(){
const bg_scottish_heather_loch_mono = (() => {
  // 紫のヒース咲く丘と霧の古城湖景　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function art(t, a) {
    bake("far", () => {
      part(() => rect(12, 12, 132, 132, lin(78, 12, 78, 66, 0.42, 0.02)), 1, 3);
      const cloud = (x, y, s) => {
        oval(x, y, 14 * s, 5 * s, 2); oval(x - 10 * s, y + 2, 9 * s, 4 * s, 2);
        oval(x + 11 * s, y + 2, 11 * s, 3.5 * s, 2); oval(x + 2, y - 4 * s, 8 * s, 5 * s, 2);
        line(x - 14 * s, y + 4, x + 16 * s, y + 4, tone(0.25), 2);
      };
      cloud(40, 28, 1.1); cloud(112, 40, 0.9);
      poly([[12, 70], [12, 56], [30, 44], [42, 52], [54, 38], [72, 58], [84, 66], [96, 56], [114, 46], [128, 54], [143, 48], [143, 70]], (X, Y) => dz(X, Y, 0.62));
      path([[12, 56], [30, 44], [42, 52], [54, 38], [72, 58], [84, 66], [96, 56], [114, 46], [128, 54], [143, 48]], 1, 2);
      for (const p of [[54, 38], [30, 44], [114, 46]]) {
        poly([[p[0], p[1] + 2], [p[0] + 6, p[1] + 10], [p[0] + 2, p[1] + 8], [p[0] - 1, p[1] + 13], [p[0] - 5, p[1] + 7]], 2);
      }
      // 湖
      rect(12, 70, 132, 38, lin(78, 70, 78, 108, 0.12, 0.34));
      line(12, 70, 143, 70, 1, 2);
    });
    // 湖面の反射
    for (let j = 0; j < 9; j++) {
      const y = 75 + j * 4;
      for (let i = 0; i < 6; i++) {
        const x = 14 + ((i * 29 + j * 13 + t / 48 * 29) % 128);
        line(x, y, Math.min(142, x + 5 + (j % 3) * 2), y, 1, 1);
      }
    }
    for (let y = 80; y < 97; y += 2) {
      const off = Math.sin(a * 2 + y * 0.5) * 2;
      line(84 + off, y, 116 + off - (y - 80), y, tone(0.8), 1);
    }
    bake("castle", () => {
      part(() => poly([[70, 80], [80, 74], [116, 72], [128, 80]], tone(0.85)), 1, 1);
      const stone = (x, y, w, h) => {
        part(() => rect(x, y, w, h, cyl(x - 2, x + w + 3, 0.05, 0.75)), 1, 2);
        for (let yy = y + 5; yy < y + h - 1; yy += 6) line(x + 2, yy, x + w - 3, yy, tone(0.6), 1);
        for (let xx = x; xx < x + w; xx += 6) rect(xx, y - 3, 3, 4, 1);
      };
      stone(88, 56, 22, 20);
      stone(79, 46, 13, 30);
      stone(106, 41, 14, 35);
      part(() => poly([[77, 45], [85, 30], [94, 45]], tone(0.88)), 1, 1);
      line(84, 33, 80, 43, 2, 1);
      for (const w of [[83, 52], [83, 62], [111, 48], [111, 60], [94, 62], [102, 62]]) { rect(w[0], w[1], 3, 5, 1); px(w[0] + 1, w[1] - 1, 1); }
      rect(97, 68, 5, 8, 1); px(99, 67, 1);
      line(113, 39, 113, 24, 1, 2);
    });
    // 旗
    const f = Math.sin(a * 3) * 2;
    part(() => poly([[114, 24], [122, 25 + f], [130, 24 - f], [129, 32 - f], [122, 33 + f], [114, 32]], tone(0.8)), 1, 1);
    line(116, 28, 127, 28 + f * 0.3, 2, 1);
    // 霧
    for (const m of [[84, 1, 0], [96, -1, 40], [74, 1, 80]]) {
      const x = 14 + ((m[2] + m[1] * t / 48 * 128 + 256) % 128);
      for (let dx = -26; dx <= 26; dx++) {
        const X = 14 + ((x - 14 + dx + 128) % 128);
        const h = Math.round(3.6 * Math.cos(dx / 26 * Math.PI / 2) + Math.sin(dx * 0.4));
        for (let dy = -h; dy <= h; dy++) {
          if (Math.abs(dy) >= h - 1 ? th(X, m[0] + dy) < 0.5 : true) px(X, m[0] + dy, 2);
        }
      }
    }
    // ヒースの丘
    const hill = [[12, 104]].concat(bez([12, 104], [42, 90], [68, 116], [96, 108]), bez([96, 108], [112, 102], [128, 98], [143, 104]), [[143, 143], [12, 143]]);
    poly(hill, (X, Y) => dz(X, Y, 0.5 + (Y - 100) * 0.008));
    path(hill.slice(1, -2), 1, 3);
    for (let i = 0; i < 70; i++) {
      const col = i % 14, row = (i / 14) | 0;
      const x = 17 + col * 9.4 + (row % 2) * 4.5 + (hash(col, row) - 0.5) * 3;
      const y = 108 + row * 9 + (hash(row, col) - 0.5) * 4 - (col < 6 ? 6 - Math.abs(col - 2) * 2 : 0);
      if (y > 141 || x > 139) continue;
      const s = Math.sin(a + col * 0.6 + row) * 2;
      line(x, y + 7, x + s * 0.4, y + 2, 1, 1);
      for (let k = 0; k < 4; k++) {
        const bx = x + s * (0.4 + k * 0.2), by = y + 2 - k * 3;
        oval(bx, by, 2.6 - k * 0.45, 1.8, 1);
        px(bx - 1, by - 1, 2);
        if (k < 2) px(bx, by - 1, 2);
      }
    }
    line(12, 143, 143, 143, 1, 2);
    glint(t, 6, 36, 92, 5);
    glint(t, 30, 66, 82, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_scottish_heather_loch_mono;
},
function(){
const table_crumb_sweeper_mono = (() => {
  // パン屑をくるくる集める銀の卓上くず取り　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function crumb(x, y, s, k) {
    part(() => poly([[x - s, y], [x - s * 0.3, y - s], [x + s * 0.8, y - s * 0.6], [x + s, y + s * 0.4], [x, y + s * 0.8]], k % 2 ? tone(0.18) : tone(0.4)), 1, 1);
    px(x - 1, y - 1, 2);
  }
  function art(t, a) {
    const dx = Math.round(-Math.cos(a) * 13);
    bake("cloth", () => {
      part(() => poly([[24, 112], [132, 112], [141, 134], [15, 134]], 2), 1, 2);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) {
        const y = 115 + j * 5;
        if ((i + j) % 2) rect(24 + i * 9 - j * 2, y, 7, 4, tone(0.2));
      }
      part(() => rect(15, 134, 127, 7, tone(0.5)), 1, 1);
      for (let x = 18; x < 140; x += 6) line(x, 141, x, 144, 1, 2);
    });
    // 進行方向の前にあるパン屑は吸い込まれる
    const list = [[28, 124], [38, 130], [48, 122], [110, 126], [120, 120], [128, 130]];
    list.forEach((c, i) => {
      const leftSide = c[0] < 78;
      const eat = leftSide ? 1 + i * 2 : 25 + (i - 3) * 2;
      const d = (t - eat + 48) % 48;
      if (d < 6) {
        const u = d / 6, tx = 78 + (leftSide ? -17 : 17) + (leftSide ? -16 : 16);
        crumb(c[0] + (tx - c[0]) * u, c[1] + (104 - c[1]) * u - Math.sin(u * Math.PI) * 9, 4 - u * 2.5, i);
      } else if (d >= 34) {
        crumb(c[0], c[1], Math.min(4, (d - 33) * 0.7), i);
      }
    });
    part(() => oval(78 + dx, 118, 46, 5, tone(0.75)), 0);
    // 回転ブラシ
    const bx = 78 + dx, by = 101;
    part(() => rect(bx - 32, by - 1, 65, 17, cyl(bx - 60, bx + 80, 0.55, 0.95)), 1, 2);
    const ph = -dx * 0.55;
    for (let i = 0; i < 17; i++) {
      const x = bx - 31 + i * 4;
      for (let y = by; y < by + 16; y++) {
        if (((y * 1 + i * 3 + Math.round(ph * 2)) % 8 + 8) % 8 < 4) { px(x, y, 2); px(x + 1, y, 2); }
      }
      line(x, by + 16, x + Math.round(Math.sin(ph + i) * 2), by + 20, 1, 2);
    }
    // 車輪
    for (const s of [-1, 1]) {
      const cx = bx + s * 39, cy = 105;
      part(() => oval(cx, cy, 11, 11, ball(cx - 3, cy - 3, 13, 13, 0.3, 0.95)), 1, 2);
      part(() => oval(cx, cy, 4.5, 4.5, 2), 1, 1);
      for (let k = 0; k < 4; k++) {
        const q = dx / 11 + k * TAU / 4;
        line(cx + Math.cos(q) * 6, cy + Math.sin(q) * 6, cx + Math.cos(q) * 9, cy + Math.sin(q) * 9, 2, 2);
      }
      px(cx, cy, 1); px(cx + 1, cy, 1);
    }
    // 銀色の本体
    part(() => path(bez([bx - 23, 50], [bx - 25, 22], [bx + 25, 22], [bx + 23, 50], 30), cyl(bx - 30, bx + 30, 0.05, 0.75), 8), 1, 2);
    path(bez([bx - 20, 46], [bx - 20, 30], [bx - 2, 26], [bx + 8, 28], 20), 2, 2);
    const shell = bez([bx - 50, 99], [bx - 52, 56], [bx - 40, 48], [bx - 20, 48]).concat(bez([bx + 20, 48], [bx + 40, 48], [bx + 52, 56], [bx + 50, 99]));
    part(() => poly(shell, (X, Y) => {
      const v = (Y - 48) / 51;
      let n = v < 0.16 ? 0.05 : v < 0.32 ? 0.3 : v < 0.48 ? 0.08 : v < 0.55 ? 0 : v < 0.7 ? 0.55 : v < 0.85 ? 0.38 : 0.18;
      if (Math.abs(X - bx) > 42) n += 0.25;
      return dz(X, Y, clamp(n));
    }), 1, 3);
    line(bx - 46, 76, bx + 46, 76, 1, 1);
    line(bx - 45, 78, bx + 45, 78, 2, 1);
    part(() => rect(bx - 52, 94, 105, 6, cyl(bx - 60, bx + 60, 0, 0.6)), 1, 2);
    part(() => poly([[bx, 54], [bx + 9, 63], [bx, 72], [bx - 9, 63]], 2), 1, 2);
    part(() => oval(bx, 63, 3.5, 3.5, tone(0.6)), 1, 1);
    path(bez([bx - 44, 72], [bx - 44, 58], [bx - 36, 53], [bx - 24, 53]), 2, 3);
    for (const s of [-1, 1]) part(() => oval(bx + s * 25, 49, 5, 3, tone(0.6)), 1, 1);
    glint(t, 8, bx - 32, 57, 8);
    glint(t, 30, bx + 36, 68, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return table_crumb_sweeper_mono;
},
function(){
const fx_crimson_lantern_embers_mono = (() => {
  // 赤い提灯火が連なり昇る幻想火効果　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function at(u, k) {
    const q = u * TAU * 1.35 + 0.6;
    return [78 + Math.sin(q) * (40 - u * 10), 122 - u * 92 + Math.cos(q) * 4];
  }
  function flame(x, y, r, a, k) {
    const flick = Math.sin(a * 4 + k * 2) * r * 0.28;
    const shape = bez([x - r, y], [x - r, y + r * 1.3], [x + r, y + r * 1.3], [x + r, y])
      .concat(bez([x + r, y], [x + r * 1.05, y - r * 0.5], [x + r * 0.9, y - r * 0.8], [x + r * 0.86 + flick * 0.5, y - r * 1.35]),
        bez([x + r * 0.86 + flick * 0.5, y - r * 1.35], [x + r * 0.62, y - r * 0.9], [x + r * 0.45, y - r * 0.8], [x + r * 0.34, y - r * 0.75]),
        bez([x + r * 0.34, y - r * 0.75], [x + r * 0.4, y - r * 1.2], [x - r * 0.2 + flick, y - r * 1.4], [x + flick, y - r * 2]),
        bez([x + flick, y - r * 2], [x - r * 0.15 + flick, y - r * 1.3], [x - r * 0.5, y - r * 1.1], [x - r * 0.42, y - r * 0.72]),
        bez([x - r * 0.42, y - r * 0.72], [x - r * 0.6, y - r * 0.9], [x - r * 0.8, y - r], [x - r * 0.98 - flick * 0.4, y - r * 1.25]),
        bez([x - r * 0.98 - flick * 0.4, y - r * 1.25], [x - r * 0.9, y - r * 0.75], [x - r * 1.05, y - r * 0.45], [x - r, y]));
    part(() => poly(shape, (X, Y) => {
      const d = Math.hypot((X - x) / r, (Y - y - r * 0.1) / (r * 0.95));
      if (d < 0.62) return 2;
      if (d < 0.82) return dz(X, Y, 0.18);
      return dz(X, Y, d < 1.12 ? 0.42 : 0.72);
    }), 1, 2);
    // 内炎
    path(bez([x - r * 0.3, y + r * 0.05], [x - r * 0.34, y - r * 0.4], [x + r * 0.02 + flick * 0.5, y - r * 0.55], [x + flick * 0.7, y - r * 1.05]), 1, 1);
    path(bez([x + flick * 0.7, y - r * 1.05], [x + r * 0.1, y - r * 0.55], [x + r * 0.36, y - r * 0.3], [x + r * 0.28, y + r * 0.05]), 1, 1);
    // 提灯の骨
    for (const off of [0.2, 0.55, 0.88]) {
      for (let i = -r; i <= r; i++) {
        const u = i / r;
        if (Math.abs(u) < (off > 0.7 ? 0.5 : off > 0.4 ? 0.8 : 0.95)) px(x + i, y + off * r + (1 - u * u) * r * 0.16, 1);
      }
    }
  }
  function art(t, a) {
    // 下の残り火
    part(() => oval(72, 140, 34, 6, tone(0.7)), 1, 2);
    for (let i = 0; i < 9; i++) {
      const x = 48 + i * 6, h = 5 + Math.sin(a * 3 + i * 2) * 3 + (i > 2 && i < 6 ? 6 : 0);
      part(() => poly([[x - 4, 140], [x, 140 - h], [x + 4, 140]], i % 2 ? 2 : tone(0.3)), 1, 1);
    }
    const list = [];
    for (let k = 0; k < 5; k++) list.push([(t / 48 + k / 5) % 1, k]);
    list.sort((p, q) => q[0] - p[0]);
    for (const [u, k] of list) {
      const grow = Math.min(1, u * 5 + 0.25) * (u > 0.82 ? Math.max(0.1, (1 - u) / 0.18) : 1);
      const r = (16 - u * 4) * grow;
      // 煙の尾
      for (let j = 7; j >= 1; j--) {
        const v = u - j * 0.028;
        if (v < 0) continue;
        const p = at(v, k), s = r * (0.46 - j * 0.047);
        part(() => oval(p[0] + Math.sin(j + a * 2) * 2, p[1] + 4, s, s, j < 3 ? 2 : tone(0.3 + j * 0.06)), 1, 1);
      }
      const p = at(u, k);
      if (r > 2.5) flame(Math.round(p[0]), Math.round(p[1]), r, a, k);
      for (let j = 0; j < 3; j++) {
        const s = (t / 16 + j / 3 + k * 0.21) % 1;
        const x = p[0] + (j - 1) * (r + 4) + Math.sin(s * 5 + j) * 3, y = p[1] + r * 0.6 + s * 13;
        if (r > 6 && s < 0.75) part(() => rect(x, y, s < 0.4 ? 2 : 1, s < 0.4 ? 2 : 1, 2), 1, 1);
      }
    }
    glint(t, 3, 122, 46, 6);
    glint(t, 19, 30, 62, 7);
    glint(t, 35, 116, 112, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_crimson_lantern_embers_mono;
},
function(){
const food_agedashi_tofu_mono = (() => {
  // 大根おろしと出汁が香る揚げ出し豆腐　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function tofu(x, y) {
    // 上面・前面・側面の立方体
    part(() => {
      poly([[x - 23, y - 8], [x - 2, y - 18], [x + 23, y - 10], [x + 3, y + 1]], (X, Y) => dz(X, Y, 0.12));
      poly([[x - 23, y - 8], [x + 3, y + 1], [x + 3, y + 26], [x - 21, y + 17]], (X, Y) => dz(X, Y, 0.42));
      poly([[x + 3, y + 1], [x + 23, y - 10], [x + 22, y + 15], [x + 3, y + 26]], (X, Y) => dz(X, Y, 0.68));
    }, 1, 2);
    path([[x - 22, y - 7], [x + 3, y + 2], [x + 22, y - 9]], 1, 2);
    path([[x - 20, y - 5], [x + 2, y + 4]], 2, 1);
    line(x + 3, y + 2, x + 3, y + 24, 1, 2);
    for (let i = 0; i < 16; i++) {
      const u = hash(i, x), v = hash(x, i);
      const fx = x - 19 + u * 19, fy = y - 1 + v * 16 + u * 6;
      line(fx, fy, fx + 2, fy, i % 2 ? 1 : 2);
      if (i < 9) px(x + 6 + u * 14, y + 2 + v * 14 - u * 4, 2);
    }
  }
  function onion(x, y) {
    part(() => oval(x, y, 4.5, 3, tone(0.55)), 1, 1);
    oval(x, y, 1.8, 1, 2);
    px(x - 3, y - 1, 2);
  }
  function daikon(x, y) {
    part(() => {
      oval(x, y, 12, 6, 2); oval(x - 4, y - 4, 7, 6, 2); oval(x + 4, y - 3, 7, 5, 2); oval(x, y - 7, 5, 4, 2);
    }, 1, 2);
    for (let i = 0; i < 14; i++) {
      const dx = (hash(i, x) - 0.5) * 18, dy = hash(x, i) * 9 - 6;
      px(x + dx, y + dy, 1);
      if (dx > 2) px(x + dx + 1, y + dy + 1, 1);
    }
  }
  function art(t, a) {
    bake("bowlBack", () => {
      part(() => poly(bez([14, 90], [16, 130], [42, 138], [78, 138]).concat(bez([78, 138], [114, 138], [140, 130], [142, 90])), (X, Y) => {
        const u = (X - 78) / 64;
        return dz(X, Y, clamp(0.72 + Math.abs(u + 0.35) * 0.4));
      }), 1, 3);
      part(() => rect(52, 137, 53, 8, cyl(52, 105, 0.5, 1)), 1, 2);
      part(() => oval(78, 90, 64, 25, tone(0.9)), 1, 2);
    });
    path(bez([14, 90], [16, 122], [140, 122], [142, 90], 60).map(q => [q[0], q[1] + 0]), 2, 2);
    // 波文様
    for (let i = 0; i < 6; i++) {
      const x = 33 + i * 18, y = 124 + Math.round(4 - Math.abs(i - 2.5) * 3);
      path(bez([x - 7, y], [x - 5, y - 8], [x + 5, y - 8], [x + 7, y]), 2, 2);
      path(bez([x - 3, y], [x - 2, y - 4], [x + 2, y - 4], [x + 3, y]), 2, 1);
    }
    path(bez([22, 100], [26, 120], [34, 126], [44, 130]), 2, 3);
    // 出汁
    part(() => oval(78, 93, 56, 19, lin(50, 76, 110, 114, 0.3, 0.6)), 1, 2);
    for (let j = 0; j < 3; j++) {
      const rx = 30 + j * 9 + ((t / 48 * 3 + j / 3) % 1) * 7;
      for (let i = 0; i < 60; i++) {
        const q = i / 60 * TAU;
        if ((i + j * 5 + (t >> 2)) % 15 > 8) continue;
        const x = 78 + Math.cos(q) * rx, y = 95 + Math.sin(q) * rx * 0.32;
        if (((x - 78) / 54) ** 2 + ((y - 93) / 18) ** 2 < 1) px(x, y, 2);
      }
    }
    tofu(58, 78);
    tofu(102, 80);
    daikon(56, 65);
    daikon(100, 68);
    onion(52, 57); onion(61, 62); onion(97, 59); onion(107, 65); onion(91, 66); onion(75, 108); onion(122, 98);
    // 手前のふち
    part(() => path(bez([14, 90], [16, 124], [140, 124], [142, 90], 70), tone(0.92), 5), 1, 1);
    path(bez([18, 96], [30, 121], [126, 121], [138, 96], 70), 2, 1);
    steam(46, 50, 34, t, 0);
    steam(78, 62, 44, t, 1);
    steam(116, 52, 34, t, 2);
    glint(t, 10, 45, 80, 6);
    glint(t, 34, 124, 92, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_agedashi_tofu_mono;
},
function(){
const web_anchor_heading_link_mono = (() => {
  // 見出し横に鎖マークが灯る見出しリンク　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function stadium(cx, cy, ang, len, r) {
    const p = [];
    for (let i = 0; i <= 12; i++) { const q = -Math.PI / 2 + i / 12 * Math.PI; p.push([cx + len + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    for (let i = 0; i <= 12; i++) { const q = Math.PI / 2 + i / 12 * Math.PI; p.push([cx - len + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    p.push(p[0]);
    return rot(p, ang, cx, cy);
  }
  function ringLink(cx, cy, ang) {
    const p = stadium(cx, cy, ang, 9, 10);
    part(() => path(p, 2, 8), 1, 2);
    path(stadium(cx, cy, ang, 9, 8), tone(0.45), 2);
    path(rot([[cx - 9, cy - 11], [cx + 7, cy - 11]], ang, cx, cy), 2, 2);
  }
  function art(t, a) {
    bake("frame", () => {
      part(() => rect(14, 24, 129, 109, 2), 1, 3);
      rect(14, 24, 129, 17, tone(0.55));
      rect(14, 41, 129, 3, 1);
      for (const x of [22, 34, 46]) part(() => oval(x, 32, 3.5, 3.5, 2), 1, 2);
      part(() => rect(60, 28, 76, 8, 2), 1, 1);
      line(65, 32, 100, 32, 1, 1);
      rect(16, 126, 125, 5, tone(0.2));
      rect(136, 45, 6, 80, tone(0.25));
      part(() => rect(136, 50, 5, 30, tone(0.7)), 1, 1);
    });
    const hop = (t % 24) < 10 ? Math.round(Math.sin((t % 24) / 10 * Math.PI) * 7) : 0;
    const lit = (t % 24) >= 8 && (t % 24) < 20;
    // 見出し帯
    part(() => rect(66, 56, 66, 22, lit ? tone(0.22) : 2), 1, lit ? 2 : 1);
    part(() => rect(71, 62, 54, 10, 1), lit ? 2 : 1, 1);
    for (const [y, w, n] of [[87, 58, 0.55], [98, 66, 0.55], [109, 42, 0.55]]) {
      part(() => rect(68, y, w, 5, tone(n)), 1, 1);
      line(69, y + 1, 66 + w, y + 1, 1, 1);
    }
    rect(22, 100, 34, 4, tone(0.35));
    rect(22, 111, 26, 4, tone(0.35));
    // 鎖リンク
    const cy = 68 - hop;
    part(() => oval(38, 88, 19 - hop, 3, tone(0.6)), 0);
    ringLink(31, cy + 10, -0.72);
    ringLink(48, cy - 5, -0.72);
    part(() => path(rot([[30, cy + 2.5], [48, cy + 2.5]], -0.72, 39.5, cy + 2.5), 2, 5), 1, 2);
    if (lit) {
      for (let i = 0; i < 6; i++) {
        const q = 2.3 + i * 0.5, r0 = 24, r1 = 28 + ((t % 24) - 8) * 0.2;
        part(() => line(40 + Math.cos(q) * r0, cy + 2 + Math.sin(q) * r0, 40 + Math.cos(q) * r1, cy + 2 + Math.sin(q) * r1, 2, 2), 1, 1);
      }
    }
    // ポインタ
    const mx = 62 + Math.round(Math.sin(a) * 6), my = 84 + Math.round(Math.cos(a) * 4) + ((t % 24) < 4 ? 2 : 0);
    part(() => poly([[mx, my], [mx, my + 29], [mx + 7, my + 23], [mx + 12, my + 34], [mx + 19, my + 31], [mx + 14, my + 21], [mx + 23, my + 20]], 2), 1, 3);
    line(mx + 2, my + 6, mx + 2, my + 23, tone(0.4), 1);
    glint(t, 10, 52, 52, 8, 14);
    glint(t, 34, 128, 56, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_anchor_heading_link_mono;
},
function(){
const animal_klipspringer_mono = (() => {
  // つま先立ちで岩頭に立つ小さな羚羊　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function art(t, a) {
    bake("rock", () => {
      part(() => poly([[22, 142], [30, 122], [46, 116], [62, 118], [96, 116], [116, 122], [128, 128], [138, 143]], tone(0.42)), 1, 3);
      poly([[30, 122], [46, 116], [62, 118], [96, 116], [116, 122], [92, 125], [66, 123], [44, 127]], tone(0.12));
      poly([[92, 125], [116, 122], [128, 128], [138, 143], [104, 143], [98, 134]], tone(0.75));
      poly([[44, 127], [66, 123], [58, 143], [36, 143]], tone(0.55));
      path([[30, 123], [44, 127], [66, 123], [92, 125], [115, 122]], 1, 1);
      path([[66, 123], [60, 134], [62, 142]], 1, 2);
      path([[92, 125], [98, 134], [104, 142]], 1, 2);
      path([[36, 132], [44, 134], [48, 140]], 1, 1);
      for (let i = 0; i < 40; i++) px(30 + (i * 43) % 100, 126 + (i * 7) % 16, i % 2 ? 1 : 2);
      // 苔
      for (const m of [[34, 124], [39, 121], [112, 125], [118, 127], [33, 128]]) part(() => oval(m[0], m[1], 5, 3, tone(0.68)), 1, 1);
    });
    const fur = (X, Y, n) => {
      const h = hash((X + Y) >> 1, (X - Y * 2) >> 2);
      if (h > 0.83) return 1;
      if (h < 0.13) return 2;
      return dz(X, Y, n);
    };
    // 奥の脚
    const leg = (p, dark) => {
      part(() => {
        cap(p[0][0], p[0][1], p[1][0], p[1][1], 5.5, 3.2, dark ? tone(0.72) : tone(0.4));
        cap(p[1][0], p[1][1], p[2][0], p[2][1], 3.2, 2.4, dark ? tone(0.72) : tone(0.3));
      }, 1, 2);
      part(() => poly([[p[2][0] - 2.5, p[2][1]], [p[2][0] + 2.5, p[2][1]], [p[2][0] + 2, p[2][1] + 7], [p[2][0] - 2, p[2][1] + 7]], 1), 1, 1);
      px(p[2][0] - 1, p[2][1] + 2, 2);
    };
    leg([[70, 90], [70, 101], [72, 111]], true);
    leg([[102, 86], [108, 100], [100, 111]], true);
    // 尻尾
    const wag = Math.round(Math.sin(a * 4) * 3 * (t > 20 && t < 40 ? 1 : 0.3));
    part(() => cap(112, 70, 124 + wag, 63 - wag, 6, 3, tone(0.55)), 1, 2);
    line(115, 71, 123 + wag, 66 - wag, 2, 2);
    // 胴
    const body = bez([54, 72], [66, 56], [100, 52], [116, 68]).concat(bez([116, 68], [122, 84], [112, 96], [100, 94]), bez([100, 94], [86, 100], [66, 100], [54, 90]));
    part(() => poly(body, (X, Y) => {
      const belly = (Y - 68) / 28;
      if (Y > 91 - (X - 78) * (X - 78) * 0.004 && X < 102) return dz(X, Y, 0.08);
      return fur(X, Y, clamp(0.28 + belly * 0.3));
    }), 1, 2);
    path(bez([94, 93], [91, 82], [96, 72], [108, 68]), 1, 1);
    path(bez([66, 74], [72, 82], [72, 92], [66, 97]), 1, 1);
    leg([[62, 88], [59, 101], [59, 112]], false);
    leg([[108, 85], [117, 99], [110, 112]], false);
    // 首と頭
    part(() => poly([[42, 56], [60, 48], [66, 62], [74, 66], [64, 88], [52, 84], [46, 70]], (X, Y) => fur(X, Y, clamp(0.2 + (X - 44) * 0.01))), 1, 2);
    path(bez([47, 66], [50, 76], [52, 80], [58, 86]), 2, 3);
    const flick = (t % 24 >= 6 && t % 24 < 14) ? Math.sin((t % 24 - 6) / 8 * Math.PI * 2) * 0.3 : 0;
    const ear = (base, tip, w, ang, far) => {
      const q = rot([tip], ang, base[0], base[1])[0];
      const mx = (base[0] + q[0]) / 2, my = (base[1] + q[1]) / 2;
      const dx = q[0] - base[0], dy = q[1] - base[1], l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w;
      part(() => poly(bez(base, [mx + nx * 1.5, my + ny * 1.5], [q[0] + nx * 0.5, q[1] + ny * 0.5], q).concat(bez(q, [q[0] - nx * 0.5, q[1] - ny * 0.5], [mx - nx * 1.5, my - ny * 1.5], base)), far ? tone(0.6) : tone(0.3)), 1, 2);
      const inner = [[base[0] + dx * 0.25, base[1] + dy * 0.25], [base[0] + dx * 0.8, base[1] + dy * 0.8]];
      line(inner[0][0], inner[0][1], inner[1][0], inner[1][1], far ? 1 : tone(0.85), far ? 3 : 7);
      for (let i = 0; i < 4; i++) {
        const u = 0.3 + i * 0.13;
        line(base[0] + dx * u, base[1] + dy * u, base[0] + dx * u + nx * 0.4, base[1] + dy * u + ny * 0.4, 2);
      }
    };
    ear([56, 42], [80, 24], 9, -flick, true);
    // 短い角
    part(() => cap(42, 36, 39, 17, 2.6, 0.8, tone(0.9)), 1, 1);
    part(() => cap(52, 36, 55, 18, 2.6, 0.8, tone(0.9)), 1, 1);
    line(40, 33, 42, 32, 2); line(39, 28, 41, 27, 2);
    line(52, 33, 54, 34, 2); line(53, 28, 55, 29, 2);
    const head = bez([20, 62], [22, 52], [32, 46], [38, 36]).concat(bez([38, 36], [48, 30], [66, 36], [66, 52]), bez([66, 52], [62, 66], [46, 68], [34, 70]), bez([34, 70], [24, 72], [18, 70], [20, 62]));
    part(() => poly(head, (X, Y) => {
      if (Y > 62 && X < 50) return dz(X, Y, 0.06);
      return fur(X, Y, clamp(0.34 - (52 - Y) * 0.006));
    }), 1, 2);
    ear([62, 46], [92, 40], 11, flick, false);
    // 目
    part(() => oval(44, 49, 6.5, 6.5, 2), 1, 1);
    if (t % 48 >= 42 && t % 48 < 45) {
      oval(44, 49, 6.5, 6.5, tone(0.4)); path(bez([38, 49], [41, 53], [47, 53], [50, 49]), 1, 2);
    } else {
      oval(44, 49, 4.6, 5, 1); rect(41, 46, 3, 3, 2); px(46, 52, 2);
    }
    path(bez([36, 43], [40, 39], [48, 39], [53, 43]), 2, 2);
    line(37, 54, 31, 60, 1, 2);
    part(() => oval(22, 63, 5, 4.5, 1), 1, 1);
    px(20, 61, 2); px(21, 61, 2);
    path(bez([22, 68], [26, 71], [31, 69], [34, 68]), 1, 1);
    glint(t, 2, 114, 134, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_klipspringer_mono;
},
function(){
const gymnastics_vault_table_mono = (() => {
  // 青い曲線台の体操競技用跳馬台　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function art(t, a) {
    let press = 0;
    if (t >= 12 && t < 16) press = (t - 11) * 1.8;
    else if (t >= 16 && t < 36) press = 7.2 * Math.cos((t - 16) * 0.62) * Math.exp(-(t - 16) * 0.14);
    press = Math.round(press);
    bake("stand", () => {
      part(() => poly([[30, 130], [126, 130], [140, 142], [16, 142]], tone(0.55)), 1, 2);
      part(() => rect(16, 142, 125, 6, tone(0.85)), 1, 1);
      line(32, 133, 122, 133, 2, 2);
      for (const x of [34, 122]) part(() => oval(x, 137, 5, 2.5, 2), 1, 1);
      part(() => poly([[56, 136], [64, 122], [65, 84], [91, 84], [92, 122], [100, 136]], cyl(54, 102, 0, 0.65)), 1, 3);
      line(65, 108, 91, 108, 1, 2);
      line(65, 111, 91, 111, tone(0.4), 2);
      part(() => rect(72, 114, 12, 12, tone(0.3)), 1, 1);
      part(() => oval(78, 120, 3, 3, 2), 1, 1);
      part(() => poly([[52, 74], [104, 74], [96, 90], [60, 90]], cyl(50, 106, 0.05, 0.8)), 1, 3);
    });
    const y = press;
    // 台の側面（青い帯は濃い網点）
    const side = bez([10, 52 + y * 0.3], [8, 74], [28, 80], [50, 79]).concat(bez([50, 79], [80, 78], [116, 76], [136, 66 + y * 0.3]), bez([136, 66 + y * 0.3], [150, 56], [146, 40 + y * 0.4], [132, 38 + y * 0.4]), bez([132, 38 + y * 0.4], [96, 42 + y * 1.6], [50, 36 + y * 1.6], [24, 36 + y * 0.4]), bez([24, 36 + y * 0.4], [14, 38], [10, 44], [10, 52 + y * 0.3]));
    part(() => poly(side.map(q => [q[0] * 0.95 + 4, q[1]]), (X, Y) => dz(X, Y, clamp(0.6 + (Y - 58) * 0.014))), 1, 3);
    const top = bez([15, 48 + y * 0.3], [18, 28], [56, 34 + y * 1.5], [80, 34 + y * 1.7]).concat(bez([80, 34 + y * 1.7], [108, 34 + y * 1.4], [138, 24], [141, 44 + y * 0.4]), bez([141, 44 + y * 0.4], [134, 62 + y], [80, 66 + y * 1.3], [50, 64 + y]), bez([50, 64 + y], [30, 62], [16, 60], [15, 48 + y * 0.3]));
    part(() => poly(top, lin(40, 30, 100, 72, 0.14, 0.62)), 1, 2);
    path(bez([24, 46 + y * 0.4], [32, 37 + y * 0.8], [56, 42 + y * 1.6], [82, 42 + y * 1.7]), 2, 4);
    path(bez([96, 41 + y * 1.5], [112, 40 + y], [126, 36], [132, 41]), 2, 3);
    path(bez([22, 56], [50, 64 + y], [112, 66 + y], [134, 50 + y * 0.4], 40).filter((_, i) => i % 4 < 2), 2, 1);
    path(bez([14, 62], [30, 74], [96, 73], [138, 57]), 2, 2);
    // 衝撃の粉
    if (t >= 15 && t < 31) {
      const u = (t - 15) / 16;
      for (let i = 0; i < 8; i++) {
        const s = i < 4 ? -1 : 1, k = i % 4;
        const x = 78 + s * (22 + k * 7 + u * (12 + k * 4));
        const yy = 36 - Math.sin(u * Math.PI * 0.8) * (9 + (3 - k) * 4) + u * 4;
        const r = (3.6 - k * 0.4) * (1 - u);
        if (r > 0.7) part(() => oval(x, yy, r, r, 2), 1, 1);
      }
      for (let i = -2; i <= 2; i++) {
        if (t < 22) part(() => line(78 + i * 10, 28 - Math.abs(i), 78 + i * 14, 16 + Math.abs(i) * 2, 2, 2), 1, 1);
      }
    }
    glint(t, 0, 36, 48, 8);
    glint(t, 30, 122, 46, 7);
    glint(t, 40, 68, 96, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gymnastics_vault_table_mono;
},
function(){
const indian_kurta_embroidered_mono = (() => {
  // 首元に金糸刺繍が光る生成りクルタ　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function art(t, a) {
    const sw = Math.sin(a) * 4;
    // 袖
    for (const s of [-1, 1]) {
      const f = Math.sin(a + s) * 2;
      const p = [[78 + s * 26, 30], [78 + s * 46, 38], [78 + s * 60 + f, 96], [78 + s * 45 + f, 101], [78 + s * 27, 58]];
      part(() => poly(p, (X, Y) => dz(X, Y, s < 0 ? 0.05 : 0.22)), 1, 3);
      path([[78 + s * 32, 42], [78 + s * 39, 66], [78 + s * 48 + f, 92]], tone(0.5), 2);
      line(78 + s * 58 + f, 88, 78 + s * 43 + f, 93, 1, 2);
      for (let i = 0; i < 5; i++) {
        const u = (i + 0.5) / 5;
        const x = 78 + s * (58.5 - u * 15) + f, y = 92 + u * 5;
        oval(x, y, 1.5, 1.5, 1);
      }
    }
    // 身頃
    const body = [[64, 20], [92, 20], [112, 34], [106, 62], [110 + sw * 0.4, 100], [116 + sw, 139], [78 + sw * 0.5, 143], [40 + sw, 139], [46 + sw * 0.4, 100], [50, 62], [44, 34]];
    part(() => poly(body, (X, Y) => {
      const u = X - 78 - sw * (Y - 62) / 80 * (Y > 62 ? 1 : 0);
      let n = 0.03;
      if (u > 18) n = 0.18;
      const fold = Math.sin(u * 0.17 + 1) * clamp((Y - 76) / 40);
      if (fold > 0.55) n += 0.28;
      if (Math.abs(u) > 27) n += 0.1;
      return dz(X, Y, n);
    }), 1, 3);
    // スリット
    for (const s of [-1, 1]) {
      poly([[78 + s * 31 + sw * 0.4, 108], [78 + s * 33 + sw, 139], [78 + s * 27 + sw, 140]], 1);
      path([[78 + s * 30 + sw * 0.4, 104], [78 + s * 33 + sw, 138]], 1, 1);
    }
    // 裾の金糸
    for (let x = 44; x <= 112; x += 5) {
      const y = 133 + Math.round((1 - Math.abs(x - 78) / 34) * 3);
      poly([[x + sw - 2, y], [x + sw, y - 3], [x + sw + 2, y], [x + sw, y + 2]], 1);
    }
    path([[42 + sw, 127], [78 + sw * 0.6, 130], [114 + sw, 127]], 1, 1);
    // 立ち襟
    part(() => poly([[62, 20], [66, 11], [90, 11], [94, 20], [86, 24], [78, 27], [70, 24]], tone(0.14)), 1, 2);
    part(() => poly([[68, 14], [88, 14], [85, 21], [78, 25], [71, 21]], tone(0.75)), 1, 1);
    for (let x = 66; x <= 90; x += 4) px(x, 12, 1);
    // 胸元の刺繍（黒地に白糸で浮かせる）
    const yoke = bez([60, 23], [58, 44], [68, 52], [72, 58]).concat([[73, 86], [78, 93], [83, 86], [84, 58]], bez([84, 58], [88, 52], [98, 44], [96, 23]), [[88, 23], [78, 32], [68, 23]]);
    part(() => poly(yoke, 1), 1, 1);
    path([[62, 27], [63, 42], [71, 50], [75, 58], [75, 85], [78, 89], [81, 85], [81, 58], [85, 50], [93, 42], [94, 27]], 2, 1);
    for (const s of [-1, 1]) {
      for (const [dx, dy] of [[13, 29], [12, 37], [8, 43]]) {
        const x = 78 + s * dx, y = dy;
        px(x, y - 2, 2); px(x, y + 2, 2); px(x - 2, y, 2); px(x + 2, y, 2); px(x, y, 2);
      }
      path(bez([78 + s * 10, 27], [78 + s * 6, 34], [78 + s * 12, 44], [78 + s * 4, 46]), 2, 2);
    }
    for (let y = 40; y <= 82; y += 8) { part(() => oval(78, y, 2, 2, 2), 1, 1); px(75, y + 4, 2); px(81, y + 4, 2); }
    for (let i = 0; i < 13; i++) {
      const u = i / 12, q = Math.PI * u;
      part(() => oval(78 - Math.cos(q) * 23, 34 + Math.sin(q) * 25 + (i === 6 ? 40 : 0), 1.6, 1.6, 1), 0);
    }
    path([[55, 30], [56, 42], [66, 56]], 1, 1);
    path([[101, 30], [100, 42], [90, 56]], 1, 1);
    glint(t, 0, 66, 34, 8);
    glint(t, 12, 92, 40, 7);
    glint(t, 24, 78, 72, 8);
    glint(t, 36, 70, 52, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return indian_kurta_embroidered_mono;
}
]);
