window.pixelBatch("8191-mono",[
function(){
const japanese_yomogi_herb_tea_mono = (() => {
  // 若草色が澄み渡る香り豊かな蓬茶杯　12fps・48コマ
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

  function herbLeaf(x, y, ang, len, fill) {
    const P = p => rot(p, ang, x, y);
    const upper = [], lower = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const w = Math.sin(Math.PI * u) * len * 0.3 * (1 + (i % 4 === 2 ? 0.45 : i % 4 === 0 ? -0.25 : 0)) * (1 - u * 0.25);
      upper.push([x + u * len, y - w]);
      lower.push([x + u * len, y + w]);
    }
    part(() => poly(P(upper.concat(lower.reverse())), fill), 1, 2);
    path(P([[x, y], [x + len * 0.86, y]]), 2, 2);
    for (let k = 1; k < 4; k++) {
      const bx = x + len * k * 0.2;
      path(P([[bx, y], [bx + len * 0.14, y - len * 0.15]]), 2, 1);
      path(P([[bx, y], [bx + len * 0.14, y + len * 0.15]]), 2, 1);
    }
  }
  function art(t, a) {
    bake("cup", () => {
      // 木の茶たく
      part(() => oval(76, 133, 58, 11, lin(20, 122, 132, 146, 0.45, 0.85)), 1, 3);
      part(() => oval(76, 130, 50, 9, tone(0.55)), 1, 1);
      for (let j = 0; j < 3; j++) path(bez([30, 128 + j * 3], [54, 124 + j * 5], [98, 138 + j * 2], [122, 129 + j * 3]), 1, 1);
      path(bez([24, 133], [40, 143], [112, 143], [128, 133]), 2, 2);
      // 湯呑み
      part(() => oval(76, 128, 27, 6, tone(0.7)), 1, 2);
      const body = [[32, 68]].concat(bez([32, 68], [32, 110], [40, 128], [56, 130]), bez([96, 130], [112, 128], [120, 110], [120, 68]));
      part(() => poly(body, cyl(32, 120, 0.02, 0.6)), 1, 3);
      for (let i = 0; i < 70; i++) {
        const x = 37 + hash(i, 3) * 77, y = 78 + hash(3, i) * 44;
        px(x, y, 1);
        if (i % 5 === 0) { px(x + 1, y, 1); px(x, y + 1, 1); }
      }
      // 刷毛目の帯
      for (const [y, n] of [[102, 0.72], [110, 0.5]]) {
        const band = bez([33, y - 3], [54, y + 7], [98, y + 7], [119, y - 3], 30);
        path(band, tone(n), 4);
      }
      path(bez([38, 76], [38, 100], [42, 114], [50, 122]), 2, 4);
    });
    // 口と茶
    part(() => oval(76, 68, 45, 15, 2), 1, 2);
    part(() => oval(76, 69, 38, 11, lin(40, 60, 110, 80, 0.55, 0.22)), 1, 1);
    for (let j = 0; j < 2; j++) {
      const u = (t / 48 * 2 + j / 2) % 1;
      const rx = 7 + u * 27;
      for (let i = 0; i < 70; i++) {
        const q = i / 70 * TAU;
        if (i % 12 < (u > 0.6 ? 6 : 9)) px(70 + Math.cos(q) * rx, 70 + Math.sin(q) * rx * 0.27, 2);
      }
    }
    path(bez([46, 66], [54, 61], [68, 60], [76, 60]), 2, 2);
    const nod = Math.sin(a) * 0.05;
    herbLeaf(106, 70, -0.72 + nod, 40, tone(0.55));
    herbLeaf(108, 70, -0.05 - nod, 30, tone(0.75));
    steam(52, 56, 34, t, 0);
    steam(74, 58, 38, t, 1);
    steam(94, 54, 32, t, 2);
    glint(t, 8, 42, 90, 8);
    glint(t, 30, 110, 92, 6);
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
return japanese_yomogi_herb_tea_mono;
},
function(){
const balloon_wooden_car_mono = (() => {
  // 風船の空気を噴いて走る木製車玩具　12fps・48コマ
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

  function wheel(x, y, r, q, far) {
    part(() => oval(x, y, r, r, far ? tone(0.82) : ball(x - 4, y - 4, r * 1.3, r * 1.3, 0.25, 0.8)), 1, 2);
    if (far) return;
    part(() => oval(x, y, r - 4, r - 4, tone(0.06)), 1, 1);
    for (let k = 0; k < 4; k++) {
      const s = q + k * TAU / 4;
      line(x, y, x + Math.cos(s) * (r - 5), y + Math.sin(s) * (r - 5), 1, 3);
    }
    part(() => oval(x, y, 4, 4, 2), 1, 2);
    px(x, y, 1);
    px(x + Math.cos(q + 0.78) * (r - 2), y + Math.sin(q + 0.78) * (r - 2), 2);
  }
  function art(t, a) {
    // 縮んで（噴射）、ふくらみ直す
    const s = t < 36 ? 1 - t / 36 * 0.3 : 0.7 + (1 - Math.cos((t - 36) / 12 * Math.PI)) * 0.15;
    const jet = t < 36;
    const jolt = jet ? Math.round(Math.sin(t * 2.1)) : 0;
    // 地面
    for (let i = 0; i < 6; i++) {
      const x = 14 + ((i * 24 - t * 3 + 144) % 126);
      line(x, 144 - (i % 2) * 2, Math.min(142, x + 9), 144 - (i % 2) * 2, 1, 2);
    }
    const q = t / 48 * TAU * 2;
    wheel(77, 119, 13, q, true);
    wheel(134, 119, 11, q, true);
    // 風船
    const nx = 40, ny = 84 + jolt;
    const cx = nx + 50 * s, cy = ny - 30 * s;
    const rx = 44 * s, ry = 36 * s;
    part(() => rect(80, 92 + jolt, 9, 20, cyl(80, 89, 0.1, 0.8)), 1, 2);
    const skin = [];
    for (let i = 0; i < 40; i++) {
      const u = i / 40 * TAU;
      const p = [cx + Math.cos(u) * rx, cy + Math.sin(u) * ry];
      skin.push(p);
    }
    part(() => {
      poly([[nx, ny], [cx - rx * 0.86, cy - ry * 0.1], [cx - rx * 0.3, cy + ry * 0.92]], tone(0.7));
      poly(skin, ball(cx - rx * 0.1, cy - ry * 0.1, rx * 1.1, ry * 1.1, 0.3, 0.96));
    }, 1, 3);
    path(bez([cx - rx * 0.66, cy - ry * 0.2], [cx - rx * 0.6, cy - ry * 0.64], [cx - rx * 0.24, cy - ry * 0.76], [cx + rx * 0.02, cy - ry * 0.74]), 2, 5);
    oval(cx - rx * 0.66, cy + ry * 0.08, 2.5, 3, 2);
    path(bez([cx + rx * 0.3, cy + ry * 0.76], [cx + rx * 0.62, cy + ry * 0.62], [cx + rx * 0.8, cy + ry * 0.3], [cx + rx * 0.82, cy + ry * 0.1]), 2, 2);
    // 口（ストロー）
    part(() => poly([[nx - 13, ny + 4], [nx - 9, ny - 6], [nx + 5, ny - 4], [nx + 3, ny + 6]], cyl(nx - 14, nx + 6, 0, 0.5)), 1, 2);
    line(nx + 3, ny - 5, nx + 1, ny + 6, 1, 3);
    // 空気の筋
    if (jet) {
      for (let i = 0; i < 4; i++) {
        const u = ((t + i * 3) % 12) / 12;
        const x = nx - 15 - u * 9, y = ny + (i - 1.5) * (3 + u * 9) + 1;
        part(() => line(x, y, x - 6 + u * 3, y + (i - 1.5) * 1.5, 2, 2), 1, 1);
        if (u > 0.4) part(() => oval(x - 4, y + (i - 1.5) * 3, 2.5 * u, 2.5 * u, 2), 1, 1);
      }
    }
    // 車体
    part(() => {
      poly([[42, 104 + jolt], [136, 104 + jolt], [144, 112 + jolt], [138, 121 + jolt], [42, 121 + jolt]], lin(90, 104, 90, 122, 0.02, 0.4));
    }, 1, 3);
    line(44, 106 + jolt, 134, 106 + jolt, 2, 2);
    path(bez([46, 112 + jolt], [70, 108 + jolt], [104, 117 + jolt], [136, 112 + jolt]), 1, 1);
    path(bez([50, 117 + jolt], [76, 115 + jolt], [96, 120 + jolt], [120, 117 + jolt]), 1, 1);
    part(() => oval(132, 98 + jolt, 9, 8, ball(129, 95 + jolt, 11, 10, 0, 0.6)), 1, 2);
    px(134, 97 + jolt, 1); px(135, 97 + jolt, 1); px(134, 98 + jolt, 1); px(135, 98 + jolt, 1);
    wheel(62, 127, 16, q, false);
    wheel(120, 128, 14, q, false);
    glint(t, 2, cx - rx * 0.4, cy - ry * 0.4, 8);
    glint(t, 24, 96, 108, 6);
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
return balloon_wooden_car_mono;
},
function(){
const pressed_fern_brass_frame_mono = (() => {
  // シダの押し葉を挟む透明真鍮ガラス枠　12fps・48コマ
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
    const ang = Math.sin(a) * 0.11, ox = 78, oy = 12;
    const R = p => rot(p, ang, ox, oy);
    const P = (x, y) => R([[x, y]])[0];
    // 吊り輪と鎖
    part(() => path(bez([71, 16], [71, 7], [85, 7], [85, 16]).concat(bez([85, 16], [85, 23], [71, 23], [71, 16])), 2, 3), 1, 2);
    for (let i = 0; i < 3; i++) {
      const y = 20 + i * 8;
      if (i % 2) part(() => path(R([[78, y - 2], [78, y + 6]]), 2, 3), 1, 2);
      else part(() => path(R([[78, y - 3], [82, y], [82, y + 4], [78, y + 7], [74, y + 4], [74, y], [78, y - 3]]), 2, 2), 1, 1);
    }
    const hexPts = [[78, 42], [125, 65], [125, 118], [78, 141], [31, 118], [31, 65]];
    const inner = [[78, 50], [118, 70], [118, 113], [78, 133], [38, 113], [38, 70]];
    part(() => poly(R(hexPts), lin(40, 50, 120, 140, 0.1, 0.72)), 1, 3);
    part(() => poly(R(inner), (X, Y) => {
      const u = X + Y - 190 - ((t / 48 * 180) % 180 - 90);
      if (Math.abs(u) < 9) return 2;
      return dz(X, Y, clamp((Y - 60) / 260));
    }), 1, 2);
    path(R(hexPts.concat([hexPts[0]]).map(q => [78 + (q[0] - 78) * 0.91, 93 + (q[1] - 93) * 0.91])), 2, 1);
    // シダの葉
    const stem = bez([72, 129], [76, 108], [84, 86], [76, 55], 24);
    part(() => path(R(stem), 1, 3), 2, 1);
    for (let i = 3; i < 23; i += 4) {
      const p = stem[i], len = 35 * (1 - (i - 3) / 28);
      for (const s of [-1, 1]) {
        const dx = s * len * 0.9, dy = -len * 0.34;
        const l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
        const top = [], bot = [];
        for (let k = 0; k <= 12; k++) {
          const u = k / 12, w = Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.08)) * len * 0.13 * (k % 2 ? 1.4 : 0.75);
          const x = p[0] + dx * u, y = p[1] + dy * u + u * u * 3;
          top.push([x + nx * w, y + ny * w]);
          bot.push([x - nx * w, y - ny * w]);
        }
        const leaf = R(top.concat(bot.reverse()));
        part(() => poly(leaf, s < 0 ? tone(0.88) : tone(0.68)), 2, 1);
        path(R([[p[0], p[1]], [p[0] + dx * 0.8, p[1] + dy * 0.8 + 2]]), 2, 1);
      }
    }
    const tip = P(76, 55);
    part(() => oval(tip[0], tip[1] - 1, 3, 5, 1), 2, 1);
    // 反射
    path(R([[43, 74], [68, 61]]), 2, 3);
    path(R([[43, 84], [55, 78]]), 2, 2);
    path(R([[112, 110], [92, 121]]), 1, 1);
    // 角の鋲
    for (const q of hexPts) {
      const p = P(q[0] * 0.955 + 78 * 0.045, q[1] * 0.955 + 93 * 0.045);
      part(() => oval(p[0], p[1], 4.5, 4.5, ball(p[0] - 1, p[1] - 1, 6, 6, 0, 0.8)), 1, 2);
      line(p[0] - 2, p[1] + 1, p[0] + 2, p[1] - 1, 1, 1);
    }
    const g1 = P(125, 65), g2 = P(34, 118), g3 = P(100, 58);
    glint(t, 4, g1[0], g1[1], 8);
    glint(t, 20, g2[0] + 1, g2[1], 7);
    glint(t, 34, g3[0], g3[1], 7);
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
return pressed_fern_brass_frame_mono;
},
function(){
const raw_kapok_silk_pod_mono = (() => {
  // 弾けた実から絹綿が溢れるカポック　12fps・48コマ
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

  function fluff(x, y, r, seed) {
    part(() => {
      oval(x, y, r, r * 0.92, 2);
      for (let i = 0; i < 9; i++) {
        const q = i / 9 * TAU + seed;
        oval(x + Math.cos(q) * r * 0.8, y + Math.sin(q) * r * 0.74, r * 0.36, r * 0.34, 2);
      }
    }, 1, 2);
    // 下側の柔らかな影
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i - r * -0.28, j - r * -0.34);
      if (Math.hypot(i, j) < r * 0.93 && d > r * 0.86 && th(x + i, y + j) < (d - r * 0.86) / r * 0.75) px(x + i, y + j, 1);
    }
    for (let i = 0; i < 4; i++) {
      const q = seed * 2 + i * 1.5;
      const sx = x + Math.cos(q) * r * 0.45, sy = y + Math.sin(q) * r * 0.4;
      path(bez([sx - 5, sy + 2], [sx - 2, sy - 3], [sx + 2, sy - 3], [sx + 5, sy + 1], 8), tone(0.55), 1);
    }
  }
  function seedDot(x, y) {
    part(() => oval(x, y, 3.6, 4, 1), 2, 1);
    px(x - 1, y - 2, 2);
  }
  function husk(shape, ridge, n) {
    part(() => poly(shape, lin(shape[0][0] - 20, 80, shape[0][0] + 40, 130, n, n + 0.2)), 1, 3);
    for (const r of ridge) { path(r, 1, 2); path(r.map(q => [q[0] + 1, q[1] - 3]), 2, 1); }
  }
  function art(t, a) {
    const s = k => Math.sin(a + k) * 2.6;
    // 奥の殻
    husk(bez([62, 108], [52, 74], [66, 34], [84, 14]).concat(bez([84, 14], [96, 42], [102, 74], [92, 108])), [bez([72, 96], [66, 70], [74, 44], [84, 24])], 0.72);
    fluff(62 + s(0), 52, 19, 1);
    fluff(96 + s(1), 48, 21, 2);
    fluff(78 + s(2) * 0.7, 36, 15, 3);
    fluff(43 + s(3), 76, 21, 4);
    fluff(112 + s(4), 76, 22, 5);
    fluff(78 + s(5) * 0.5, 72, 27, 6);
    fluff(58 + s(1) * 0.6, 94, 20, 7);
    fluff(100 + s(2) * 0.6, 94, 20, 8);
    seedDot(64 + s(2) * 0.5, 80);
    seedDot(92 + s(3) * 0.5, 66);
    seedDot(83 + s(1) * 0.5, 92);
    seedDot(108 + s(4), 86);
    // 手前の殻（三つに割れる）
    husk(bez([76, 134], [46, 130], [20, 108], [14, 72]).concat(bez([14, 72], [32, 90], [56, 102], [80, 108])), [bez([18, 84], [32, 108], [50, 118], [70, 122])], 0.55);
    husk(bez([80, 134], [110, 130], [134, 110], [142, 74]).concat(bez([142, 74], [124, 92], [102, 102], [76, 108])), [bez([138, 86], [124, 110], [106, 120], [86, 124])], 0.68);
    path(bez([17, 76], [32, 93], [56, 104], [78, 110]), 2, 2);
    path(bez([139, 78], [124, 94], [102, 104], [80, 110]), 2, 2);
    husk([[76, 106], [96, 112], [90, 128], [80, 138], [68, 126], [60, 112]], [[[78, 110], [78, 130]]], 0.62);
    // 果柄
    part(() => path(bez([80, 134], [80, 140], [86, 143], [96, 141]), tone(0.7), 5), 1, 2);
    // そよぐ繊維
    for (let i = 0; i < 7; i++) {
      const bx = [28, 40, 56, 100, 118, 130, 122][i], by = [68, 54, 36, 30, 52, 70, 98][i];
      const dir = i < 3 ? -1 : 1, w = Math.sin(a + i) * 4;
      part(() => path(bez([bx, by], [bx + dir * 4, by - 6], [bx + dir * 8 + w * 0.4, by - 4 + w * 0.3], [bx + dir * 12 + w, by - 9 + w * 0.5], 10), 2, 1), 1, 1);
    }
    // 舞い上がる綿毛
    for (let i = 0; i < 2; i++) {
      const u = (t / 48 + i / 2) % 1;
      const x = 120 + Math.sin(u * TAU + i) * 7 + i * 4, y = 52 - u * 38;
      if (u < 0.85) {
        part(() => {
          oval(x, y, 3.2, 3, 2);
          for (let k = 0; k < 6; k++) line(x, y, x + Math.cos(k * 1.05 + u * 3) * 7, y + Math.sin(k * 1.05 + u * 3) * 6, 2, 1);
        }, 1, 1);
      }
    }
    glint(t, 10, 70, 62, 7);
    glint(t, 30, 120, 70, 6);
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
return raw_kapok_silk_pod_mono;
},
function(){
const marching_bell_lyre_mono = (() => {
  // 竪琴形の銀枠に音板が並ぶ行進鉄琴　12fps・48コマ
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
    const sw = Math.sin(a) * 5;
    bake("frame", () => {
      // 持ち手
      part(() => rect(72, 122, 13, 19, cyl(72, 85, 0.1, 0.9)), 1, 2);
      for (let y = 126; y < 138; y += 4) line(73, y, 83, y - 2, 1, 1);
      part(() => oval(78, 140, 9, 4, tone(0.45)), 1, 2);
      // 竪琴の枠
      const left = bez([78, 122], [36, 122], [20, 92], [28, 52], 40).concat(bez([28, 52], [34, 28], [26, 19], [21, 22], 20));
      const right = left.map(q => [156 - q[0], q[1]]);
      for (const side of [left, right]) {
        part(() => path(side, tone(0.3), 9), 1, 2);
        path(side.map(q => [q[0] - 2, q[1] - 1]), 2, 2);
        path(side.map(q => [q[0] + 2, q[1] + 1]), tone(0.75), 2);
      }
      for (const x of [22, 134]) part(() => oval(x, 22, 7, 7, ball(x - 2, 20, 9, 9, 0, 0.85)), 1, 2);
      part(() => rect(74, 21, 9, 101, cyl(74, 83, 0.1, 0.8)), 1, 2);
      part(() => oval(78, 19, 8, 8, ball(75, 16, 10, 10, 0, 0.85)), 1, 2);
    });
    // 音板（下から順に光る）
    const widths = [34, 40, 46, 52, 58, 64, 70, 76];
    const lit = Math.floor(t / 4) % 12;
    for (let i = 0; i < 8; i++) {
      const w = widths[i], y = 28 + i * 11 + 1, x = 78 - (w >> 1);
      const k = 7 - i;
      const on = lit === k, after = lit === k + 1;
      part(() => rect(x, y, w, 8, (X, Y) => {
        if (on) return 2;
        const row = Y - y;
        const n = row < 2 ? 0 : row < 4 ? 0.12 : row < 6 ? 0.42 : 0.65;
        return dz(X, Y, after ? n * 0.4 : n);
      }), 1, 2);
      for (const hx of [x + 5, x + w - 6]) { rect(hx, y + 3, 2, 2, 1); px(hx, y + 2, 2); }
      if (on) {
        for (const d of [-1, 1]) {
          const ex = 78 + d * (w / 2 + 4);
          part(() => { line(ex, y + 4, ex + d * 4, y + 4, 2, 2); line(ex, y, ex + d * 3, y - 3, 2, 2); line(ex, y + 8, ex + d * 3, y + 11, 2, 2); }, 1, 1);
        }
        star(x + 12, y + 3, 6);
      }
    }
    // 白い房
    for (const s of [-1, 1]) {
      const x = 78 + s * 56, y = 28;
      const w = sw * 0.7 + Math.sin(a * 2 + s);
      for (let i = -3; i <= 3; i++) {
        const p = bez([x + i, y + 8], [x + i * 1.8, y + 22], [x + i * 2.1 + w * 0.5, y + 40], [x + i * 2.2 + w, y + 56 - Math.abs(i) * 3], 16);
        part(() => path(p, 2, 3), 1, 1);
      }
      part(() => oval(x, y + 8, 5, 5, 2), 1, 2);
      line(x - 4, y + 11, x + 4, y + 11, 1, 2);
      line(x, y, x, y + 4, 1, 2);
    }
    glint(t, 6, 21, 20, 7);
    glint(t, 30, 134, 20, 7);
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
return marching_bell_lyre_mono;
},
function(){
const pelican_webbed_paddle_mono = (() => {
  // 水を掻くペリカンの橙の水かき足　12fps・48コマ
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
    const stroke = Math.sin(a);
    const spread = 1.12 + 0.16 * Math.cos(a);
    const swing = stroke * 0.16;
    const hip = [96, 26];
    const P = p => rot(p, swing, hip[0], hip[1]);
    const ankle = P([[82, 72]])[0];
    // 足指（扇形）
    const base = 1.93 + swing * 1.2;
    const angs = [-0.82, -0.27, 0.28, 0.83].map(v => base + v * spread);
    const lens = [50, 63, 63, 46];
    const tips = angs.map((q, i) => [ankle[0] + Math.cos(q) * lens[i], ankle[1] + Math.sin(q) * lens[i]]);
    const bend = -stroke * 7;
    const web = [[ankle[0] + 4, ankle[1] - 6]];
    web.push(tips[0]);
    for (let i = 0; i < 3; i++) {
      const p = tips[i], q = tips[i + 1];
      const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      const c = [mx + (ankle[0] - mx) * 0.16, my + (ankle[1] - my) * 0.16];
      web.push(...bez(p, c, c, q, 10).slice(1));
    }
    web.push([ankle[0] - 6, ankle[1] - 4]);
    part(() => poly(web, (X, Y) => {
      const d = Math.hypot(X - ankle[0], Y - ankle[1]);
      let n = 0.44 + d / 300;
      if (((d + bend) % 14 + 14) % 14 < 2) n = 0.12;
      return dz(X, Y, clamp(n));
    }), 1, 3);
    for (let i = 0; i < 4; i++) {
      const tip = tips[i];
      const nx = -Math.sin(angs[i]), ny = Math.cos(angs[i]);
      const mid = [(ankle[0] + tip[0]) / 2 + nx * bend, (ankle[1] + tip[1]) / 2 + ny * bend];
      part(() => {
        cap(ankle[0], ankle[1], mid[0], mid[1], 4.8, 3.4, tone(0.08));
        cap(mid[0], mid[1], tip[0], tip[1], 3.4, 2.2, tone(0.08));
      }, 1, 2);
      for (let k = 1; k < 7; k++) {
        const u = k / 7;
        const p = u < 0.5 ? [ankle[0] + (mid[0] - ankle[0]) * u * 2, ankle[1] + (mid[1] - ankle[1]) * u * 2]
          : [mid[0] + (tip[0] - mid[0]) * (u - 0.5) * 2, mid[1] + (tip[1] - mid[1]) * (u - 0.5) * 2];
        const w = 4 - u * 2;
        line(p[0] - nx * w, p[1] - ny * w, p[0] + nx * w * 0.4, p[1] + ny * w * 0.4, 1, 1);
      }
      const c = Math.cos(angs[i]), s = Math.sin(angs[i]);
      part(() => poly([[tip[0] - nx * 3.5, tip[1] - ny * 3.5], [tip[0] + c * 10 + nx * 2, tip[1] + s * 10 + ny * 2], [tip[0] + nx * 3.5, tip[1] + ny * 3.5]], 1), 2, 1);
    }
    // すね
    part(() => {
      const s = P([[96, 34], [84, 55], [82, 72]]);
      cap(s[0][0], s[0][1], s[1][0], s[1][1], 10, 7, tone(0.2));
      cap(s[1][0], s[1][1], s[2][0], s[2][1], 7, 8.5, tone(0.2));
    }, 1, 2);
    for (let k = 0; k < 7; k++) {
      const y = 40 + k * 5, x = y < 55 ? 96 - (y - 30) * 0.55 : 84 - (y - 52) * 0.11;
      path(P([[x - 7, y - 2], [x - 1, y + 2], [x + 6, y]]), 1, 1);
    }
    path(P([[89, 37], [79, 55], [77, 68]]), 2, 2);
    // 羽毛
    const feathers = [[102, 28, 17, 14], [90, 22, 13, 10], [114, 32, 13, 11], [100, 38, 12, 9]];
    for (const f of feathers) {
      const p = P([[f[0], f[1]]])[0];
      part(() => {
        oval(p[0], p[1], f[2], f[3], ball(p[0] - 3, p[1] - 4, f[2] * 1.3, f[3] * 1.3, 0, 0.45));
        for (let i = -2; i <= 2; i++) poly([[p[0] + i * 5 - 3, p[1] + f[3] - 3], [p[0] + i * 6 - 4, p[1] + f[3] + 6], [p[0] + i * 5 + 3, p[1] + f[3] - 3]], 2);
      }, 1, 2);
      path(bez([p[0] - 7, p[1] + 1], [p[0] - 3, p[1] + 5], [p[0] + 3, p[1] + 5], [p[0] + 7, p[1]]), 1, 1);
    }
    // 水の流れと泡
    for (let j = 0; j < 3; j++) {
      const x = 118 + j * 3 + stroke * 8, y = 82 + j * 18;
      const p = bez([x, y - 7], [x + 9, y - 3], [x + 9, y + 5], [x + 1, y + 10], 12);
      part(() => path(p, 2, 3), 1, 1);
    }
    for (let i = 0; i < 4; i++) {
      const u = (t / 48 * 2 + i / 4) % 1;
      const x = 112 + i * 7 + Math.sin(u * 9 + i) * 3, y = 140 - u * 36, r = 2 + (i % 3);
      if (u < 0.86) {
        part(() => oval(x, y, r, r, 2), 1, 1);
        if (r > 2) oval(x + 1, y + 1, r - 2, r - 2, tone(0.35));
      }
    }
    glint(t, 8, ankle[0] - 30, ankle[1] + 28, 7);
    glint(t, 32, ankle[0] - 2, ankle[1] - 2, 6);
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
return pelican_webbed_paddle_mono;
},
function(){
const ui_guild_bounty_board_mono = (() => {
  // 依頼札が三枚貼られた冒険掲示板UI　12fps・48コマ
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

  function sheet(x, y, w, h, ang, kind) {
    const cx = x + w / 2, cy = y + 2;
    const R = p => rot(p, ang, cx, cy);
    const shape = [[x, y], [x + w * 0.3, y + 2], [x + w * 0.62, y], [x + w, y + 1], [x + w - 1, y + h * 0.5], [x + w, y + h - 3], [x + w * 0.72, y + h], [x + w * 0.5, y + h - 3], [x + w * 0.24, y + h], [x, y + h - 2], [x + 1, y + h * 0.5]];
    part(() => poly(R(shape), lin(x, y, x + w, y + h, -0.1, 0.22)), 1, 2);
    const ic = R([[cx, y + 21]])[0], ix = Math.round(ic[0]), iy = Math.round(ic[1]);
    if (kind === 0) {
      part(() => { oval(ix, iy + 3, 10, 7, tone(0.5)); poly([[ix - 7, iy], [ix, iy - 9], [ix + 7, iy]], tone(0.5)); }, 1, 2);
      rect(ix - 5, iy + 1, 3, 4, 1); rect(ix + 3, iy + 1, 3, 4, 1);
      px(ix - 3, iy - 3, 2); px(ix - 4, iy - 2, 2);
    } else if (kind === 1) {
      part(() => poly([[ix, iy - 11], [ix + 10, iy - 1], [ix, iy + 11], [ix - 10, iy - 1]], tone(0.72)), 1, 2);
      poly([[ix, iy - 8], [ix, iy - 1], [ix - 7, iy - 1]], 2);
      path([[ix - 9, iy - 1], [ix + 9, iy - 1]], 1, 1);
      path([[ix, iy - 9], [ix, iy + 9]], 1, 1);
    } else {
      part(() => {
        oval(ix, iy + 4, 7, 6, 1);
        for (const [dx, dy] of [[-9, -2], [-4, -8], [4, -8], [9, -2]]) oval(ix + dx, iy + dy, 2.8, 3.2, 1);
      }, 2, 1);
    }
    for (let i = 0; i < 4; i++) {
      const yy = y + 39 + i * 6;
      if (yy > y + h - 8) break;
      path(R([[x + 5, yy], [x + w - 6 - (i % 2) * 7, yy]]), 1, 2);
    }
    const seal = R([[x + w - 7, y + h - 9]])[0];
    part(() => oval(seal[0], seal[1], 4, 4, tone(0.75)), 1, 1);
    const pin = R([[cx, y + 5]])[0];
    part(() => oval(pin[0], pin[1], 4.5, 4.5, 1), 2, 1);
    rect(Math.round(pin[0]) - 2, Math.round(pin[1]) - 2, 2, 2, 2);
  }
  function art(t, a) {
    bake("board", () => {
      for (const x of [20, 124]) {
        part(() => rect(x, 24, 13, 119, cyl(x, x + 13, 0.45, 0.95)), 1, 2);
        line(x + 3, 30, x + 3, 138, 2, 1);
        part(() => rect(x - 4, 141, 21, 5, tone(0.8)), 1, 1);
      }
      part(() => rect(14, 30, 129, 94, tone(0.82)), 1, 3);
      part(() => rect(18, 36, 121, 82, (X, Y) => {
        if ((X - 18) % 20 < 2) return 1;
        const g = (Y + Math.sin(X * 0.11 + ((X - 18) / 20 | 0) * 2) * 5 + 200) % 9 < 1.4;
        return dz(X, Y, g ? 0.85 : 0.52);
      }), 1, 2);
      line(14, 32, 142, 32, 2, 2);
      for (const p of [[16, 34], [140, 34], [16, 120], [140, 120]]) { part(() => oval(p[0], p[1], 2.5, 2.5, 2), 1, 1); }
      // 紋章
      part(() => poly([[58, 26], [64, 16], [92, 16], [98, 26], [98, 30], [58, 30]], tone(0.7)), 1, 2);
      part(() => poly([[66, 9], [90, 9], [90, 23], [78, 33], [66, 23]], tone(0.2)), 1, 2);
      path([[78, 13], [78, 28]], 1, 3);
      path([[71, 18], [85, 18]], 1, 3);
    });
    sheet(22, 47, 34, 64, Math.sin(a) * 0.012, 0);
    sheet(60, 43, 34, 66, 0, 1);
    sheet(100, 48, 34, 62, Math.sin(a * 2) * 0.11, 2);
    // 金の星
    const r = 13 + Math.sin(a * 2) * 1.5;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const q = -Math.PI / 2 + i * Math.PI / 5 + Math.sin(a) * 0.14, rr = i % 2 ? r * 0.48 : r;
      pts.push([128 + Math.cos(q) * rr, 37 + Math.sin(q) * rr]);
    }
    part(() => poly(pts, lin(120, 28, 138, 48, 0, 0.45)), 1, 3);
    path([[128, 37], pts[0]], 1, 1);
    path([[128, 37], pts[4]], 1, 1);
    path([[128, 37], pts[6]], 1, 1);
    glint(t, 0, 137, 24, 7, 14);
    glint(t, 18, 116, 30, 6);
    glint(t, 32, 69, 14, 6);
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
return ui_guild_bounty_board_mono;
},
function(){
const venetian_sandolo_boat_mono = (() => {
  // 軽快に滑る運河の木造手漕ぎ舟　12fps・48コマ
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
    const bob = Math.round(Math.sin(a) * 2.4);
    const Y = y => y + bob;
    const row = Math.sin(a);
    const lift = Math.cos(a);
    // 舟体
    const hull = bez([12, Y(66)], [24, Y(96)], [34, Y(100)], [56, Y(100)]).concat(bez([96, Y(100)], [118, Y(100)], [132, Y(90)], [143, Y(58)]), bez([143, Y(58)], [130, Y(78)], [118, Y(84)], [100, Y(84)]), bez([52, Y(84)], [34, Y(84)], [24, Y(80)], [12, Y(66)]));
    part(() => poly(hull, 1), 1, 2);
    path(bez([15, Y(71)], [26, Y(86)], [38, Y(88)], [56, Y(88)]).concat(bez([96, Y(88)], [116, Y(88)], [130, Y(82)], [140, Y(64)])), 2, 3);
    path(bez([19, Y(85)], [28, Y(93)], [38, Y(94)], [56, Y(94)]).concat(bez([96, Y(94)], [114, Y(94)], [126, Y(90)], [135, Y(81)])), tone(0.45), 4);
    // 舳先の飾り
    part(() => path(bez([137, Y(64)], [142, Y(52)], [143, Y(44)], [134, Y(42)]), 2, 3), 1, 2);
    for (let i = 0; i < 3; i++) part(() => line(140, Y(48 + i * 6), 145, Y(47 + i * 6), 2, 2), 1, 1);
    // 座席
    part(() => poly([[52, Y(84)], [56, Y(72)], [84, Y(72)], [90, Y(84)]], tone(0.55)), 2, 1);
    part(() => rect(57, Y(70), 26, 6, tone(0.2)), 1, 2);
    line(62, Y(78), 80, Y(78), 2, 1);
    part(() => poly([[20, Y(78)], [44, Y(82)], [44, Y(86)], [22, Y(82)]], 2), 1, 1);
    // かい受け
    part(() => poly([[99, Y(85)], [100, Y(68)], [95, Y(60)], [102, Y(62)], [108, Y(56)], [110, Y(66)], [106, Y(72)], [108, Y(85)]], tone(0.3)), 1, 2);
    // オール
    const pivot = [103, Y(65)];
    const top = [pivot[0] - 38 + row * 10, Y(17) + Math.abs(row) * 3];
    const bot = [pivot[0] + 23 - row * 9, 122 - Math.max(0, lift) * 16];
    part(() => cap(top[0], top[1], bot[0], bot[1], 3, 3.4, tone(0.25)), 1, 2);
    path([[top[0] - 1, top[1]], [bot[0] - 1, bot[1] - 1]], 2, 1);
    const dx = bot[0] - pivot[0], dy = bot[1] - pivot[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    part(() => poly([[bot[0] - ux * 14 - uy * 3, bot[1] - uy * 14 + ux * 3], [bot[0] - uy * 6, bot[1] + ux * 6], [bot[0] + ux * 9, bot[1] + uy * 9], [bot[0] + uy * 6, bot[1] - ux * 6], [bot[0] - ux * 14 + uy * 3, bot[1] - uy * 14 - ux * 3]], lin(bot[0] - 8, bot[1], bot[0] + 8, bot[1], 0.05, 0.6)), 1, 2);
    path([[bot[0] - ux * 10, bot[1] - uy * 10], [bot[0] + ux * 6, bot[1] + uy * 6]], 1, 1);
    part(() => oval(top[0], top[1], 4.5, 4.5, tone(0.7)), 1, 2);
    // 水面
    const waveY = (x, base, k) => base + Math.sin(x * 0.17 - t / 48 * TAU * (k ? 1 : 2) + k) * 3;
    for (let j = 0; j < 3; j++) {
      const base = 107 + j * 12;
      part(() => {
        const half = 66 - j * 9;
        for (let x = 78 - half; x <= 78 + half; x++) {
          const edge = Math.min(1, (half - Math.abs(x - 78)) / 14);
          const y0 = waveY(x, base, j), h = 10 * edge;
          for (let y = 0; y <= h; y++) px(x, y0 + y, dz(x, Math.round(y0 + y), y < 2 ? 0 : 0.34 + j * 0.17 + y * 0.03));
        }
      }, 1, 2);
      for (let i = 0; i < 4; i++) {
        const x = 28 + j * 7 + i * 29 + Math.sin(a + i + j) * 5;
        path([[x, waveY(x, base + 5, j)], [x + 5, waveY(x + 5, base + 5, j)], [x + 11, waveY(x + 11, base + 5, j)]], 2, 1);
      }
    }
    // オールのしぶき
    if (lift < 0.2) {
      for (let i = 0; i < 5; i++) {
        const u = ((t + i * 3) % 12) / 12;
        const x = bot[0] + (i - 2) * 2.5 + (i - 2) * u * 2.5, y = 107 - Math.sin(u * Math.PI) * (9 + (i % 2) * 5);
        part(() => oval(x, y, 1.6, 1.8, 2), 1, 1);
      }
    }
    glint(t, 4, 36, Y(90), 7);
    glint(t, 22, 108, Y(58), 6);
    glint(t, 36, 126, Y(86), 7);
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
return venetian_sandolo_boat_mono;
},
function(){
const persian_yakhchal_dome_mono = (() => {
  // 渦巻き泥壁の砂漠の氷貯蔵ドーム　12fps・48コマ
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
    bake("dome", () => {
      // 砂地
      part(() => oval(78, 132, 66, 13, (X, Y) => dz(X, Y, 0.16 + (hash(X >> 1, Y) > 0.86 ? 0.45 : 0))), 1, 2);
      path(bez([20, 135], [46, 128], [58, 144], [92, 140]), tone(0.55), 2);
      // 段状の円錐
      const n = 9;
      for (let i = 0; i < n; i++) {
        const y0 = 128 - i * 12, y1 = y0 - 13;
        const w0 = 54 - i * 5.1, w1 = w0 - 4.4;
        const ring = [[78 - w0, y0 - 2]].concat(bez([78 - w0, y0 - 2], [78 - w0 * 0.5, y0 + 6], [78 + w0 * 0.5, y0 + 6], [78 + w0, y0 - 2]), bez([78 + w1, y1], [78 + w1 * 0.5, y1 + 7], [78 - w1 * 0.5, y1 + 7], [78 - w1, y1]));
        part(() => poly(ring, (X, Y) => {
          const u = (X - 78) / w0;
          return dz(X, Y, clamp(Math.abs(u + 0.4) * 0.66 - 0.08));
        }), 1, 1);
        path(bez([78 - w1, y1 + 1], [78 - w1 * 0.5, y1 + 8], [78 + w1 * 0.5, y1 + 8], [78 + w1, y1 + 1]), 2, 2);
        for (let k = -4; k <= 4; k++) {
          const u = k / 4.6 + (i % 2 ? 0.1 : -0.02);
          if (Math.abs(u) > 0.93) continue;
          const x = 78 + Math.sin(u * 1.5) * w0 * 0.99, dip = (1 - u * u) * 5;
          line(x, y0 - 6 + dip, x, y0 - 2 + dip, 1, 1);
        }
      }
      part(() => oval(78, 19, 9, 6, cyl(69, 87, 0.05, 0.8)), 1, 2);
      oval(78, 17, 4, 2, 1);
      // 入口
      const door = [[62, 136], [62, 112]].concat(bez([62, 112], [62, 92], [94, 92], [94, 112]), [[94, 136]]);
      part(() => poly(door, tone(0.12)), 1, 2);
      const hole = [[67, 136], [67, 113]].concat(bez([67, 113], [67, 98], [89, 98], [89, 113]), [[89, 136]]);
      part(() => poly(hole, 1), 1, 1);
      for (const x of [62, 90]) for (let y = 114; y < 134; y += 6) line(x, y, x + 4, y, 1, 1);
      part(() => poly([[58, 135], [98, 135], [102, 141], [54, 141]], tone(0.35)), 1, 1);
      // 小さな壁
      part(() => rect(122, 114, 22, 18, lin(122, 114, 144, 132, 0.2, 0.55)), 1, 2);
      for (let y = 119; y < 132; y += 6) line(122, y, 143, y, 1, 1);
      for (let x = 127; x < 142; x += 8) { line(x, 114, x, 118, 1, 1); line(x + 4, 120, x + 4, 124, 1, 1); }
    });
    // 冷気の粒
    for (let i = 0; i < 9; i++) {
      const u = (t / 48 + i / 9) % 1;
      const side = (i % 2 ? 1 : -1) * (5 + (i * 7) % 19);
      const x = 78 + side * u * 1.6 + Math.sin(u * 7 + i) * 4, y = 124 + Math.sin(u * 3 + i) * 3 - u * 22 + u * u * 34;
      const r = Math.sin(Math.PI * u) * (2.6 + (i % 3));
      if (r < 1) continue;
      part(() => oval(x, Math.min(143, y), r, r * 0.8, 2), 1, 1);
      if (r > 3) oval(x + 1, Math.min(143, y) + 1, r - 2.6, r - 2.8, tone(0.3));
    }
    // 雪の結晶
    for (let i = 0; i < 2; i++) {
      const u = (t / 48 + i / 2) % 1;
      const x = 78 + (i ? 9 : -10) + Math.sin(u * TAU) * 4, y = 118 - u * 16;
      if (u < 0.75) {
        line(x - 3, y, x + 3, y, 2);
        line(x, y - 3, x, y + 3, 2);
        px(x - 2, y - 2, 2); px(x + 2, y + 2, 2); px(x + 2, y - 2, 2); px(x - 2, y + 2, 2);
      }
    }
    // 砂まじりの風
    for (const [y, off, len] of [[46, 0, 28], [70, 0.45, 22], [28, 0.7, 18]]) {
      const u = (t / 48 + off) % 1;
      const x = 24 + u * (114 - len);
      const p = bez([x, y], [x + len * 0.35, y - 4], [x + len * 0.65, y + 4], [x + len, y - 1], 24);
      part(() => path(p, 2, 2), 1, 1);
      for (let k = 0; k < 3; k++) px(x - 3 - k * 4, y + 2 + (k % 2) * 3, 1);
    }
    glint(t, 12, 56, 58, 6);
    glint(t, 34, 86, 108, 6);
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
return persian_yakhchal_dome_mono;
},
function(){
const lighthouse_prism_blade_mono = (() => {
  // フレネル鏡の刃が七色に光る灯台大剣　12fps・48コマ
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
    const o = [45, 110], d = [0.7071, -0.7071], n = [0.7071, 0.7071];
    const at = (u, v) => [o[0] + d[0] * u + n[0] * v, o[1] + d[1] * u + n[1] * v];
    const Q = list => list.map(q => at(q[0], q[1]));
    bake("sword", () => {
      // 刀身
      part(() => poly(Q([[4, -19], [108, -17], [134, 0], [108, 17], [4, 19]]), (X, Y) => {
        const v = (X - o[0]) * n[0] + (Y - o[1]) * n[1];
        return dz(X, Y, v < -12 ? 0 : v < 0 ? 0.1 : v < 12 ? 0.38 : 0.12);
      }), 1, 3);
      path(Q([[6, -13], [106, -12], [127, 0], [106, 12], [6, 13]]), 1, 1);
      // 同心円プリズム
      for (const [u, r] of [[29, 13], [62, 13], [94, 12]]) {
        const c = at(u, 0);
        part(() => oval(c[0], c[1], r, r, 2), 1, 2);
        oval(c[0], c[1], r - 3, r - 3, 1);
        oval(c[0], c[1], r - 4, r - 4, ball(c[0] - 3, c[1] - 3, r, r, 0.05, 0.6));
        oval(c[0], c[1], r - 7, r - 7, 1);
        oval(c[0], c[1], r - 8, r - 8, 2);
        oval(c[0] + 1, c[1] + 1, 2, 2, tone(0.4));
      }
      for (const u of [45.5, 78]) { path(Q([[u, -15], [u + 4, 0], [u, 15]]), 1, 2); path(Q([[u + 3, -15], [u + 7, 0], [u + 3, 15]]), 2, 1); }
      // 柄
      part(() => path(Q([[-27, 0], [-4, 0]]), tone(0.75), 10), 1, 2);
      for (let u = -24; u < -6; u += 5) path(Q([[u, -5], [u + 4, 5]]), 2, 2);
      const pm = at(-30, 0);
      part(() => oval(pm[0], pm[1], 8, 8, ball(pm[0] - 3, pm[1] - 3, 10, 10, 0, 0.85)), 1, 2);
      part(() => oval(pm[0], pm[1], 3, 3, 2), 1, 1);
      // 鍔
      part(() => poly(Q([[-6, -27], [3, -25], [7, 0], [3, 25], [-6, 27], [-8, 0]]), lin(20, 96, 66, 140, 0.05, 0.65)), 1, 3);
      path(Q([[-3, -24], [0, 0], [-3, 24]]), 1, 1);
      const gem = at(0, 0);
      part(() => oval(gem[0], gem[1], 6, 6, ball(gem[0] - 2, gem[1] - 2, 8, 8, 0.2, 0.95)), 2, 1);
      px(gem[0] - 2, gem[1] - 2, 2); px(gem[0] - 3, gem[1] - 2, 2);
      // 灯台型の鍔先
      for (const s of [-1, 1]) {
        const c = at(-1, s * 30), x = Math.round(c[0]), y = Math.round(c[1]);
        part(() => {
          poly([[x - 8, y + 13], [x - 5, y - 5], [x + 5, y - 5], [x + 8, y + 13]], cyl(x - 9, x + 9, 0, 0.6));
          rect(x - 7, y - 8, 15, 3, 1);
          rect(x - 4, y - 16, 9, 8, 2);
          poly([[x - 7, y - 16], [x, y - 24], [x + 7, y - 16]], tone(0.85));
        }, 1, 2);
        poly([[x - 6, y + 4], [x + 6, y], [x + 7, y + 5], [x - 7, y + 9]], 1);
        line(x, y - 15, x, y - 9, 1, 1);
        px(x, y - 25, 1); px(x, y - 26, 1);
      }
    });
    // 駆け昇る光筋（七色を模した複数の斜線）
    const head = (t % 24) / 24 * 190 - 24;
    for (let k = 0; k < 7; k++) {
      const u = head - k * 4;
      if (u < 7 || u > 130) continue;
      const half = u < 110 ? 16 : 16 * (135 - u) / 25;
      const p = Q([[u - 4, -half], [u + 3, 0], [u - 4, half]]);
      if (k === 0) { path(p, 1, 5); path(p, 2, 3); }
      else if (k % 2) path(p, 1, 1);
      else path(p, 2, 2);
    }
    // 灯台の明かり
    for (const s of [-1, 1]) {
      const c = at(-1, s * 30), x = Math.round(c[0]), y = Math.round(c[1]) - 12;
      const q = Math.sin(a * 2 + (s > 0 ? Math.PI : 0));
      if (q > 0) {
        const len = 3 + q * 4;
        for (const dir of [-1, 1]) for (const dy of [-4, 0, 4]) {
          part(() => line(x + dir * 7, y + dy * 0.6, x + dir * (7 + len), y + dy * 1.6, 2, 1), 1, 1);
        }
      }
    }
    const tip = at(130, 0);
    glint(t, 20, tip[0] - 1, tip[1] + 1, 9);
    glint(t, 6, at(62, -6)[0], at(62, -6)[1], 7);
    glint(t, 34, at(29, -6)[0], at(29, -6)[1], 7);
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
return lighthouse_prism_blade_mono;
}
]);
