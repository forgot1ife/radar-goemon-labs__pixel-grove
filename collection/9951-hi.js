window.pixelBatch("9951-hi",[
function(){
const mat_ice_cube_block_hi = (() => {
  // 透き通る氷ブロック　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }

  const ICE = ramp("16427c 1f5a9a 2c74b6 4292ce 60b0e0 84caee aae0f8 ccf0fd e8fbff ffffff");
  const WATER = ramp("2a6a9c 4a92bc 72b6d6 9cd4ea c4ebf6 eafcff");
  // 面ごとの原点と2辺（上面・左面・右面）
  const FACES = [
    { o: [22, 46], a: [60, -29], b: [60, 29], base: 0.8 },
    { o: [22, 46], a: [60, 29], b: [0, 69], base: 0.57 },
    { o: [82, 75], a: [60, -29], b: [0, 69], base: 0.41 }
  ];
  const cell = [], lv = [];
  const cube = bake(() => {
    for (let y = 15; y <= 146; y++) {
      for (let x = 20; x <= 144; x++) {
        const dx = x - 82;
        let f = -1, u = 0, v = 0, i = 0;
        for (; i < 3; i++) {
          const F = FACES[i], det = F.a[0] * F.b[1] - F.a[1] * F.b[0], px = x - F.o[0], py = y - F.o[1];
          u = (px * F.b[1] - py * F.b[0]) / det;
          v = (F.a[0] * py - F.a[1] * px) / det;
          if (u >= -0.004 && u <= 1.004 && v >= -0.004 && v <= 1.004) { f = i; break; }
        }
        if (f < 0) continue;
        // 角を少し丸める
        if (Math.abs(dx) > 55 && (y < 46 + (Math.abs(dx) - 55) * 0.5 || y > 115 - (Math.abs(dx) - 55) * 0.5)) continue;
        if (Math.abs(dx) < 6 && (y < 17 + Math.abs(dx) * 0.16 || y > 144 - Math.abs(dx) * 0.16)) continue;
        const F = FACES[f];
        const border = Math.min(u, 1 - u, v, 1 - v);
        let t = F.base + (noise(x * 0.055, y * 0.055) - 0.5) * 0.24 + (noise(x * 0.22, y * 0.13) - 0.5) * 0.08;
        if (f === 0) t += (0.5 - v) * 0.1 - (1 - Math.min(1, Math.hypot(u - 0.5, v - 0.5) * 2.4)) * 0.1;
        else t -= (1 - Math.min(1, Math.hypot(u - 0.52, v - 0.5) * 2)) * 0.15 + (v - 0.5) * 0.08;
        if (v > 0.86 && f > 0) t += (v - 0.86) * 1.5;
        // 霜のついた縁
        if (border < 0.075) t += 0.15 + (hash(x, y) > 0.82 ? 0.14 : 0);
        else if (border < 0.14 && hash(x, y) > 0.9) t += 0.16;
        set(x, y, 1);
        cell.push(y * S + x); lv.push(t);
      }
    }
  }, hx("#12305e"));

  const inner = [];
  {
    const mark = new Float32Array(N);
    const stroke = (pts, add, w = 1) => {
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
        for (let k = 0; k <= n; k++) {
          const p = Math.round(y0 + (y1 - y0) * k / n) * S + Math.round(x0 + (x1 - x0) * k / n);
          for (let j = 0; j < w; j++) mark[p + j] = add;
        }
      }
    };
    // 奥に透ける稜線
    stroke([[82, 24], [82, 85]], 0.2, 2); stroke([[82, 85], [31, 111]], 0.17, 2); stroke([[82, 85], [133, 111]], 0.15, 2);
    stroke([[84, 24], [84, 84]], -0.12); stroke([[82, 87], [33, 113]], -0.1); stroke([[82, 87], [131, 113]], -0.1);
    // 内部のひび
    stroke([[44, 82], [52, 90], [50, 98], [60, 108]], 0.36); stroke([[52, 90], [62, 88], [67, 92]], 0.3); stroke([[50, 98], [42, 106]], 0.3);
    stroke([[118, 64], [112, 76], [117, 84], [109, 98]], 0.32); stroke([[112, 76], [102, 80]], 0.28);
    stroke([[96, 40], [104, 46], [101, 52]], -0.16);
    for (let p = 0; p < N; p++) if (mark[p]) inner[p] = mark[p];
  }
  for (let i = 0; i < cell.length; i++) if (inner[cell[i]]) lv[i] += inner[cell[i]];

  const edges = bake(() => {
    path([[23, 47], [82, 75], [141, 47]], ICE[9], 2);
    path([[82, 76], [82, 142]], ICE[8], 2);
    path([[28, 44], [79, 19], [85, 19], [136, 44]], ICE[9], 1);
    path([[24, 52], [24, 108]], ICE[7], 1);
    path([[139, 54], [139, 104]], ICE[4], 1);
    // 面の反射
    path([[31, 58], [31, 93]], ICE[9], 3); path([[31, 98], [31, 103]], ICE[9], 3); path([[38, 64], [38, 80]], ICE[8], 2);
    path([[44, 44], [66, 33]], ICE[9], 3); path([[71, 31], [75, 29]], ICE[9], 3);
    path([[92, 88], [106, 81]], ICE[7], 2);
  }, 0);

  const bubbles = [[58, 72, 4], [66, 120, 3], [47, 66, 2], [112, 112, 4.5], [124, 94, 2.4], [96, 124, 2], [92, 46, 3], [70, 52, 2]];
  const puddle = bake(() => {
    disc(82, 138, 68, 15, (x, y, u, v) => {
      const q = u * u + v * v;
      let t = 0.64 - u * 0.12 + v * 0.06 + (q > 0.82 ? 0.22 * (v < 0 ? -1 : 1) : 0);
      if (q < 0.5 && Math.abs(u) < 0.75) t -= 0.18;
      return tone(WATER, t, x, y);
    });
    disc(150, 146, 4, 2.4, WATER[3]);
  });

  function flake(x, y, r) {
    part(() => {
      for (let k = -r; k <= r; k++) { dot(x + k, y, ICE[9]); dot(x, y + k, ICE[9]); }
      if (r > 2) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) dot(x + a * r / 3, y + b * r / 3, ICE[8]);
      box(x, y, 1, 1, ICE[6]);
    }, hx("#3a84bc"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    put(puddle);
    // 水面の波紋
    for (let k = 0; k < 2; k++) {
      const q = ((t + k * 24) % 48) / 48, rx = 44 + q * 22, ry = 7 + q * 7;
      for (let g = 0.25; g < 2.9; g += 0.018) {
        if (Math.sin(g * 11 + k) > -0.2) dot(82 + Math.cos(g) * rx, 138 + Math.sin(g) * ry, WATER[q < 0.6 ? 5 : 4]);
      }
    }
    put(cube);
    const sweep = t * 6.2 - 44;
    for (let i = 0; i < cell.length; i++) {
      const p = cell[i], x = p % S, y = (p / S) | 0, s = x + y * 0.62 - sweep;
      let v = lv[i];
      if (s > 0 && s < 11) v += 0.22; else if (s > 16 && s < 20) v += 0.16;
      view[p] = tone(ICE, v, x, y, 0.45);
    }
    put(edges);
    for (const [bx, by, r] of bubbles) {
      const y = by + Math.round(Math.sin(a + bx) * 1.6);
      disc(bx, y, r, r, (px, py, u, v) => {
        const q = u * u + v * v;
        return q > 0.45 ? ICE[u + v > 0.2 ? 8 : 3] : 0;
      });
      dot(bx - r * 0.4, y - r * 0.4, ICE[9]);
    }
    // 側面を伝うしずく
    const d = t % 48;
    if (d < 36) {
      const y = 82 + d * d * 0.044, x = 124;
      part(() => { disc(x, y, 2.6, 3.4, (px, py, u, v) => ICE[u + v < -0.3 ? 9 : u + v > 0.6 ? 5 : 7]); dot(x, y - 4, ICE[8]); }, hx("#1f5a9a"));
      line(x, 80, x, y - 6, ICE[6], 1);
    }
    // 立ちのぼる冷気の粒
    for (let i = 0; i < 7; i++) {
      const q = (t + i * 48 / 7 * 3) % 48, x = [19, 145, 24, 141, 34, 130, 54][i] + Math.sin(q * Math.PI / 12 + i) * 3, y = [128, 120, 84, 74, 46, 40, 34][i] - q * 0.45;
      flake(Math.round(x), Math.round(y), Math.round(1 + 3 * Math.sin(Math.PI * (q + 2) / 52)));
    }
    const white = hx("#ffffff"), blue = hx("#aee0ff"), rim = hx("#1f5a9a");
    twinkle(t, 8, 44, 50, 9, white, blue, rim);
    twinkle(t, 24, 128, 40, 8, white, blue, rim);
    twinkle(t, 38, 84, 80, 7, white, blue, rim);
    return show();
  };
})();
return mat_ice_cube_block_hi;
},
function(){
const mat_star_dust_jar_hi = (() => {
  // 星砂の小瓶　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) set(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 丸い棒。左上からの光で丸みと照り返しを付ける
  function rod(x0, y0, x1, y1, r0, r1, r, gloss = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q > 1) continue;
        const ux = ex / w, uy = ey / w, uz = Math.sqrt(1 - q);
        let v = 0.18 + 0.66 * Math.max(0, -0.46 * ux - 0.62 * uy + 0.63 * uz);
        if (gloss) {
          const h = -0.3 * ux - 0.42 * uy + 0.86 * uz;
          if (h > 0.9) v += (h - 0.9) * 4 * gloss;
          if (q > 0.45 && 0.5 * ux + 0.8 * uy > 0.4) v += 0.2 * gloss;
        }
        set(x, y, tone(r, v, x, y, 0.35));
      }
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }

  const GLASS = ramp("3c5c94 5a80b4 7ea4cc a2c6e2 c4e0f2 dff1fb f1fbff ffffff");
  const GOLD = ramp("5e3006 884a06 b26a08 da900c f4b418 ffd236 ffe86c fff6ac fffde4");
  const CORK = ramp("4a2610 703e18 965e2c b87e42 d49c5c eabb7c f8d6a0");
  const TWINE = ramp("4a2a14 74481e 9c6e34 c29a52 e0c078 f6dea4");
  const CX = 76, CY = 98, R = 52;
  const surf = x => 80 + 4 * Math.sin((x - CX) * 0.075 + 1) + 2 * Math.sin((x - CX) * 0.19);

  const grains = [];
  const jar = bake(() => {
    for (let y = CY - R; y <= CY + R; y++) {
      for (let x = CX - R; x <= CX + R; x++) {
        const u = (x - CX) / R, v = (y - CY) / R, q = u * u + v * v;
        if (q > 1) continue;
        const w = Math.sqrt(1 - q), r = Math.sqrt(q);
        const l = Math.max(0, -0.46 * u - 0.6 * v + 0.65 * w);
        if (r > 0.935 || y < surf(x)) {
          let t = 0.6 + l * 0.22 + (r > 0.935 ? -0.14 + u * -0.16 : 0) - (r > 0.8 && r <= 0.935 ? 0.1 : 0);
          if (r > 0.935 && u + v > 0.5 && r < 0.97) t = 0.86;
          set(x, y, tone(GLASS, t, x, y, 0.35));
          continue;
        }
        const clump = noise(x * 0.16, y * 0.16), g = hash((x + ((y >> 1) & 1)) >> 1, y >> 1), f = hash(x, y);
        let t = 0.2 + l * 0.56 + (clump - 0.5) * 0.22 + (g - 0.5) * 0.24;
        if (g > 0.93) t += 0.24; else if (g < 0.07) t -= 0.18;
        if (y < surf(x) + 2) t += 0.24;
        if (r > 0.86) t -= 0.1;
        set(x, y, tone(GOLD, t, x, y, 0.4));
        if (f > 0.968) grains.push([y * S + x, (hash(y, x) * 48) | 0]);
      }
    }
  });

  // 砂に埋まった星
  function starShape(cx, cy, r, rot, c1, c2) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.46 : r;
      pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]);
    }
    poly(pts, (x, y) => (x - cx) + (y - cy) < 0 ? c1 : c2);
  }
  const stars = bake(() => {
    for (const [x, y, r, a] of [[52, 104, 9, 0.2], [96, 96, 8, -0.4], [78, 126, 10, 0.1], [108, 118, 6, 0.5], [46, 127, 6, -0.3], [72, 97, 5, 0.6], [93, 138, 5, 0]]) {
      starShape(x, y, r, a, GOLD[8], GOLD[6]);
      box(x - 1, y - 1, 2, 2, hx("#ffffff"));
    }
  }, hx("#9a5a08"));

  const neck = bake(() => {
    for (let y = 33; y <= 50; y++) {
      const h = y > 46 ? 15 + (y - 46) * 2 : 15;
      for (let x = CX - h; x <= CX + h; x++) {
        const u = (x - CX) / h;
        let t = 0.72 - u * 0.2 - (Math.abs(u) > 0.8 ? 0.2 : 0);
        if (Math.abs(u + 0.55) < 0.12) t = 1;
        set(x, y, tone(GLASS, t, x, y, 0.35));
      }
    }
    for (let y = 27; y <= 35; y++) {
      const h = y === 27 || y === 35 ? 19 : 21;
      for (let x = CX - h; x <= CX + h; x++) {
        const u = (x - CX) / h;
        let t = 0.72 - u * 0.24 + (y === 29 ? 0.24 : y >= 33 ? -0.22 : 0);
        set(x, y, tone(GLASS, t, x, y, 0.35));
      }
    }
  });

  const cork = bake(() => {
    for (let y = 10; y <= 27; y++) {
      const h = 16 - (27 - y) * 0.08 - (y < 12 ? 12 - y : 0);
      for (let x = Math.ceil(CX - h); x <= CX + h; x++) {
        const u = (x - CX) / h, pit = hash(x >> 1, y >> 1);
        let t = 0.62 - u * 0.32 - u * u * 0.18 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.3;
        if (pit > 0.87) t -= 0.26; else if (pit < 0.09) t += 0.2;
        if (y <= 14) t += 0.24;
        if (y === 15) t -= 0.14;
        set(x, y, tone(CORK, t, x, y));
      }
    }
  });

  const twine = bake(() => {
    for (let y = 39; y <= 45; y++) {
      for (let x = CX - 17; x <= CX + 17; x++) {
        const u = (x - CX) / 17, row = (y - 39) % 3, tw = ((x + y * 2) % 6 + 6) % 6;
        set(x, y, tone(TWINE, 0.62 - u * 0.24 - u * u * 0.18 + (row === 0 ? 0.16 : row === 2 ? -0.22 : 0) + (tw < 2 ? 0.16 : tw > 4 ? -0.12 : 0), x, y, 0.3));
      }
    }
    disc(CX + 15, 42, 4.6, 4, (x, y, u, v) => tone(TWINE, 0.6 - 0.3 * u - 0.34 * v, x, y));
    rod(CX + 16, 44, CX + 20, 54, 1.6, 1.2, TWINE);
  });

  const shine = bake(() => {
    for (let q = 2.9; q < 4.35; q += 0.012) {
      const w = q > 3.2 && q < 4.1 ? 3 : 2;
      box(CX + Math.cos(q) * 43, CY + Math.sin(q) * 43, w, w, GLASS[7]);
    }
    box(CX + Math.cos(4.55) * 43, CY + Math.sin(4.55) * 43, 3, 3, GLASS[7]);
    for (let q = 2.45; q < 2.68; q += 0.02) box(CX + Math.cos(q) * 43, CY + Math.sin(q) * 43, 2, 2, GLASS[7]);
    box(CX + 17, CY - 34, 6, 3, GLASS[7]); box(CX + 24, CY - 30, 3, 6, GLASS[6]);
    for (let q = 0.35; q < 1.1; q += 0.015) dot(CX + Math.cos(q) * 45, CY + Math.sin(q) * 45, GOLD[7]);
  }, 0);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    put(jar);
    put(stars);
    // またたく砂粒
    for (const [p, ph] of grains) {
      const d = (t + ph) % 24;
      if (d < 5) {
        view[p] = GOLD[8];
        if (d > 0 && d < 4) { view[p - 1] = view[p + 1] = view[p - S] = view[p + S] = GOLD[7]; }
      }
    }
    // 瓶の中を漂う星くず
    for (let i = 0; i < 9; i++) {
      const q = (t + i * 16) % 48, x = CX - 30 + (i * 23) % 61 + Math.round(2 * Math.sin(q * Math.PI / 12 + i)), y = 78 - q * 0.58;
      if (q < 40) {
        dot(x, y, GOLD[4]); dot(x + 1, y, GOLD[4]); dot(x, y + 1, GOLD[3]);
        if ((q + i) % 8 < 4) { dot(x - 1, y, GOLD[5]); dot(x + 2, y, GOLD[5]); dot(x, y - 1, GOLD[5]); dot(x, y + 2, GOLD[5]); dot(x + 1, y + 1, GOLD[7]); }
      }
    }
    put(shine);
    put(neck);
    put(cork);
    put(twine);
    // ひもに下がる星の飾り
    const sw = Math.sin(a * 2), hxp = Math.round(132 + sw * 4), hy = 74;
    part(() => {
      const c = bez([CX + 18, 42], [CX + 42, 38], [hxp, 48], [hxp, hy - 11], 28);
      path(c, TWINE[3], 2);
      path(c.map(p => [p[0], p[1] - 1]), TWINE[5], 1);
    });
    part(() => {
      starShape(hxp, hy, 14, sw * 0.28, GOLD[6], GOLD[4]);
      starShape(hxp, hy, 8, sw * 0.28, GOLD[7], GOLD[5]);
      box(hxp - 3, hy - 3, 3, 3, GOLD[8]);
    }, hx("#7a4406"));
    const white = hx("#ffffff"), gold = hx("#ffe478"), rim = hx("#a86a08");
    twinkle(t, 2, 24, 44, 9, white, gold, rim);
    twinkle(t, 14, 140, 112, 8, white, gold, rim);
    twinkle(t, 26, 118, 28, 6, white, gold, rim);
    twinkle(t, 38, 20, 136, 6, white, gold, rim);
    twinkle(t, 8, 66, 116, 6, white, white, 0);
    twinkle(t, 30, 100, 104, 5, white, white, 0);
    return show();
  };
})();
return mat_star_dust_jar_hi;
},
function(){
const inst_grand_mini_piano_hi = (() => {
  // 黒いミニピアノ　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) set(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 丸い棒。左上からの光で丸みと照り返しを付ける
  function rod(x0, y0, x1, y1, r0, r1, r, gloss = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q > 1) continue;
        const ux = ex / w, uy = ey / w, uz = Math.sqrt(1 - q);
        let v = 0.18 + 0.66 * Math.max(0, -0.46 * ux - 0.62 * uy + 0.63 * uz);
        if (gloss) {
          const h = -0.3 * ux - 0.42 * uy + 0.86 * uz;
          if (h > 0.9) v += (h - 0.9) * 4 * gloss;
          if (q > 0.45 && 0.5 * ux + 0.8 * uy > 0.4) v += 0.2 * gloss;
        }
        set(x, y, tone(r, v, x, y, 0.35));
      }
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }
  // 音符。kind が真なら連桁の八分音符
  function note(x, y, c, hi, kind) {
    x = Math.round(x); y = Math.round(y);
    const head = (cx, cy) => disc(cx, cy, 4.6, 3.4, (px, py, u, v) => u + v < -0.55 ? hi : c);
    part(() => {
      head(x, y);
      box(x + 3, y - 14, 2, 14, c);
      if (kind) {
        head(x + 12, y - 3);
        box(x + 15, y - 17, 2, 14, c);
        for (let i = 0; i < 13; i++) { box(x + 3 + i, y - 14 - Math.round(i / 4), 1, 3, c); set(x + 3 + i, y - 14 - Math.round(i / 4), hi); }
      } else {
        box(x + 5, y - 13, 2, 3, c); box(x + 6, y - 11, 2, 3, c); box(x + 7, y - 9, 2, 5, c); set(x + 5, y - 13, hi);
      }
    });
  }

  const LAC = ramp("08060e 120f1a 1e1a2a 2c263a 40384f 5a5070 7c749a aaa4c8 e8e6ff");
  const IVORY = ramp("847c9c aca4be d2cbdc ece8f0 fbf9fa ffffff");
  const BRASS = ramp("4a2c06 74480a a06c10 c8941e e8bc34 fcdc5c fff09c fffbe0");

  // 開いた屋根
  const LID = [].concat(
    bez([22, 82], [30, 48], [62, 20], [104, 14]),
    bez([104, 14], [134, 9], [150, 24], [145, 40]),
    bez([145, 40], [141, 54], [120, 48], [112, 60]),
    bez([112, 60], [104, 72], [98, 76], [82, 80])
  );
  const lidCells = [];
  const lid = bake(() => {
    poly(LID, (x, y) => {
      let v = 0.3 - (x - 22) * 0.0006 + (y - 14) * 0.0008;
      const band = (x * 0.62 + y) % 200;
      if (band > 92 && band < 106) v += 0.2; else if (band > 110 && band < 114) v += 0.16;
      // 内側に映る弦の金色
      if (y > 44 && y < 80 && (x + Math.round(y * 0.8)) % 6 === 0 && noise(x * 0.07, y * 0.07) > 0.52 && x < 108) return BRASS[y > 62 ? 2 : 1];
      lidCells.push([y * S + x, x, y, v]);
      return tone(LAC, v, x, y, 0.4);
    });
    path(bez([22, 82], [30, 48], [62, 20], [104, 14]), LAC[6], 2);
    path(bez([104, 14], [134, 9], [150, 24], [145, 40]), LAC[5], 2);
    path(bez([31, 78], [40, 50], [68, 27], [106, 21]), LAC[5], 1);
    path(bez([106, 21], [128, 18], [139, 27], [138, 40]), LAC[5], 1);
  });

  // 本体の内側（金色の鉄骨と弦）
  const inside = bake(() => {
    poly([[24, 82], [38, 70], [84, 66], [112, 60], [138, 64], [144, 74], [144, 90], [20, 90]], (x, y) => tone(LAC, 0.34 - (y - 62) * 0.004, x, y));
    poly([[28, 84], [41, 74], [90, 70], [114, 65], [135, 68], [139, 76], [139, 88], [28, 88]], (x, y) => tone(BRASS, 0.4 - (x - 82) * 0.0022 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.2, x, y));
    for (let i = 0; i < 24; i++) {
      const x = 33 + i * 4.4;
      line(x, 87, x + 14, 70 - (i > 14 ? (i - 14) * 0.5 : 0), i % 2 ? BRASS[7] : BRASS[5], 1);
    }
    for (const [x, y] of [[50, 79], [80, 76], [110, 74], [128, 77]]) disc(x, y, 4, 2.6, (px, py, u, v) => u * u + v * v > 0.5 ? BRASS[v < 0 ? 2 : 6] : LAC[1]);
    for (let i = 0; i < 20; i++) { box(34 + i * 5, 85, 3, 2, IVORY[3]); box(34 + i * 5, 87, 3, 1, hx("#c83848")); }
    path([[41, 72], [90, 68], [113, 63], [136, 66], [141, 75]], BRASS[3], 2);
  });

  const prop = bake(() => {
    rod(122, 76, 134, 40, 2.2, 2.2, BRASS, 0.8);
    disc(134, 40, 3, 3, (x, y, u, v) => tone(BRASS, 0.6 - 0.3 * u - 0.34 * v, x, y));
  });

  function glossBlack(x0, y0, x1, y1, base) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let v = base - (x - x0) / (x1 - x0) * 0.1 - (y - y0) / (y1 - y0 + 1) * 0.08;
      if (y === y0) v = 0.72; else if (y === y0 + 1) v += 0.18; else if (y === y1) v -= 0.16;
      set(x, y, tone(LAC, v, x, y, 0.4));
    }
  }

  const body = bake(() => {
    glossBlack(19, 89, 145, 101, 0.34);
    // 金の飾り線と蔵元の紋
    box(30, 93, 104, 1, BRASS[4]); box(30, 94, 104, 1, BRASS[2]);
    poly([[82, 91], [86, 94], [82, 98], [78, 94]], (x, y) => y < 94 ? BRASS[6] : BRASS[4]);
    for (const [x, w] of [[34, 26], [98, 14]]) { box(x, 97, w, 1, LAC[6]); box(x + 3, 98, w - 8, 1, LAC[5]); }
  });

  const legs = bake(() => {
    const leg = (x) => {
      for (let y = 124; y <= 144; y++) {
        const h = 5.6 - (y - 124) * 0.15 + (y > 140 ? 1 : 0) + (y < 128 ? 1.4 : 0);
        for (let i = Math.ceil(x - h); i <= x + h; i++) {
          const u = (i - x) / h;
          set(i, y, tone(LAC, 0.38 - u * 0.24 + (Math.abs(u + 0.45) < 0.2 ? 0.34 : 0) + (y === 128 || y === 141 ? 0.22 : 0), i, y, 0.3));
        }
      }
      box(x - 4, 145, 9, 2, BRASS[5]); box(x - 4, 147, 9, 1, BRASS[2]);
      disc(x, 150, 3.4, 3.2, (px, py, u, v) => tone(BRASS, 0.5 - 0.34 * u - 0.34 * v, px, py));
    };
    // 奥の脚
    rod(118, 122, 118, 140, 3.4, 2.4, LAC, 0.4);
    box(115, 140, 7, 2, BRASS[4]); disc(118, 144, 2.4, 2.2, BRASS[3]);
    leg(30); leg(134);
    rod(73, 122, 75, 142, 2, 2, LAC, 0.5);
    rod(91, 122, 89, 142, 2, 2, LAC, 0.5);
    glossBlack(70, 138, 94, 145, 0.42);
    for (const x of [74, 82, 90]) {
      box(x - 2, 146, 5, 3, BRASS[5]); box(x - 2, 146, 5, 1, BRASS[7]); box(x - 3, 149, 7, 2, BRASS[3]);
    }
  });

  const cheeks = bake(() => {
    glossBlack(16, 98, 25, 123, 0.42);
    glossBlack(138, 98, 147, 123, 0.3);
    glossBlack(16, 119, 147, 124, 0.36);
  });

  const BLACK_AFTER = [1, 1, 0, 1, 1, 1, 0];
  function keys(t) {
    const press = [];
    for (let i = 0; i < 16; i++) press.push((t - i * 2 + 48) % 48 < 5 ? 2 : 0);
    part(() => {
      box(26, 101, 112, 18, LAC[1]);
      for (let i = 0; i < 16; i++) {
        const x = 26 + i * 7, d = press[i];
        box(x, 102 + d, 6, 15, IVORY[d ? 2 : 4]);
        box(x, 102 + d, 1, 15, IVORY[d ? 4 : 5]);
        box(x + 5, 102 + d, 1, 15, IVORY[d ? 1 : 2]);
        box(x, 102 + d, 6, 2, IVORY[1]);
        box(x, 115 + d, 6, 1, IVORY[5]);
        box(x, 116 + d, 6, 2 - (d ? 1 : 0), IVORY[1]);
        if (d) box(x + 1, 112, 4, 4, hx("#8ed8ff"));
      }
    }, 0);
    part(() => {
      for (let i = 0; i < 15; i++) {
        if (!BLACK_AFTER[i % 7]) continue;
        const x = 30 + i * 7, d = press[i] ? 1 : 0;
        box(x, 101, 5, 11 + d, LAC[2]);
        box(x, 101, 1, 11 + d, LAC[5]);
        box(x + 1, 101, 2, 9 + d, LAC[3]);
        box(x + 1, 109 + d, 3, 1, LAC[7]);
      }
    }, 0);
    box(26, 100, 112, 1, hx("#c02c40")); box(26, 101, 112, 1, hx("#7a1428"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    view.fill(0);
    put(lid);
    // 屋根を流れる艶
    const sweep = t * 6 - 20;
    for (const [p, x, y, v] of lidCells) {
      const s = x - y * 0.5 - sweep;
      if (s > 0 && s < 9 && view[p] !== BRASS[1] && view[p] !== BRASS[2]) view[p] = tone(LAC, v + (s > 2 && s < 7 ? 0.24 : 0.12), x, y, 0.4);
    }
    put(inside);
    put(prop);
    put(legs);
    put(body);
    put(cheeks);
    keys(t);
    // 屋根の下から昇る音符
    const NOTES = [[48, 72, "#ff78a8", "#ffd0e0", 0], [84, 66, "#58c8f8", "#d0f0ff", 1], [112, 56, "#ffc830", "#fff0a8", 0]];
    for (let i = 0; i < 3; i++) {
      const q = (t + i * 16) % 48, n = NOTES[i];
      if (q < 40) note(n[0] + Math.sin(q * 0.17 + i) * 6, n[1] - q * 0.68, hx(n[2]), hx(n[3]), n[4]);
    }
    const white = hx("#ffffff"), gold = hx("#ffe478"), rim = hx("#8a5a10");
    twinkle(t, 6, 24, 40, 7, white, gold, rim);
    twinkle(t, 28, 138, 70, 6, white, gold, rim);
    twinkle(t, 18, 40, 94, 4, white, white, 0);
    return show();
  };
})();
return inst_grand_mini_piano_hi;
},
function(){
const inst_electric_bass_red_hi = (() => {
  // 赤いエレキベース　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 丸い棒。左上からの光で丸みと照り返しを付ける
  function rod(x0, y0, x1, y1, r0, r1, r, gloss = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q > 1) continue;
        const ux = ex / w, uy = ey / w, uz = Math.sqrt(1 - q);
        let v = 0.18 + 0.66 * Math.max(0, -0.46 * ux - 0.62 * uy + 0.63 * uz);
        if (gloss) {
          const h = -0.3 * ux - 0.42 * uy + 0.86 * uz;
          if (h > 0.9) v += (h - 0.9) * 4 * gloss;
          if (q > 0.45 && 0.5 * ux + 0.8 * uy > 0.4) v += 0.2 * gloss;
        }
        set(x, y, tone(r, v, x, y, 0.35));
      }
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }
  // 音符。kind が真なら連桁の八分音符
  function note(x, y, c, hi, kind) {
    x = Math.round(x); y = Math.round(y);
    const head = (cx, cy) => disc(cx, cy, 4.6, 3.4, (px, py, u, v) => u + v < -0.55 ? hi : c);
    part(() => {
      head(x, y);
      box(x + 3, y - 14, 2, 14, c);
      if (kind) {
        head(x + 12, y - 3);
        box(x + 15, y - 17, 2, 14, c);
        for (let i = 0; i < 13; i++) { box(x + 3 + i, y - 14 - Math.round(i / 4), 1, 3, c); set(x + 3 + i, y - 14 - Math.round(i / 4), hi); }
      } else {
        box(x + 5, y - 13, 2, 3, c); box(x + 6, y - 11, 2, 3, c); box(x + 7, y - 9, 2, 5, c); set(x + 5, y - 13, hi);
      }
    });
  }

  const RED = ramp("380410 580614 7e081a a80e1e d01a24 ea3430 fc5c46 ff8e74 ffc4b4 ffffff");
  const GUARD = ramp("8a86a0 b0adc2 d2d0de ebeaf2 fafafd ffffff");
  const MAPLE = ramp("74461a 9c662a bc843a d6a250 eabe6e f8d894");
  const CHROME = ramp("30344c 545a74 80889e aab2c4 d2d8e4 eef2f8 ffffff");
  const BLACK = ramp("0a0810 15121c 24202e 38324a 58506c 8a82a0");
  const OX = 57, OY = 105;
  const at = (u, v) => [OX + u * 0.72 + v * 0.69, OY - u * 0.69 + v * 0.72];

  const smooth = pts => {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[(i + pts.length - 1) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length], d = pts[(i + 2) % pts.length];
      for (let s = 0; s < 4; s++) {
        const t = s / 4, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    return out;
  };
  function inside(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > v) !== (p[j][1] > v) && u < (p[j][0] - p[i][0]) * (v - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
    }
    return r;
  }
  function edgeDist(p, u, v) {
    let best = 1e9;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1];
      const s = clamp(((u - p[j][0]) * dx + (v - p[j][1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const q = (u - p[j][0] - dx * s) ** 2 + (v - p[j][1] - dy * s) ** 2;
      if (q < best) best = q;
    }
    return Math.sqrt(best);
  }
  // 楽器の向きに沿った座標で塗る
  function local(fn) {
    for (let y = 4; y < 160; y++) {
      for (let x = 4; x < 160; x++) {
        const dx = x - OX, dy = y - OY, c = fn(dx * 0.72 - dy * 0.69, dx * 0.69 + dy * 0.72, x, y);
        if (c) set(x, y, c);
      }
    }
  }

  const BODY = smooth([[-31, 0], [-30, -14], [-24, -24], [-14, -27], [-4, -24], [5, -19], [13, -19], [22, -24], [31, -29], [38, -28], [36, -22], [28, -17], [23, -11], [22, -7], [22, 7], [25, 11], [30, 16], [31, 21], [26, 22], [18, 18], [10, 16], [3, 19], [-5, 26], [-16, 29], [-26, 24], [-30, 13]]);
  const PICK = smooth([[-11, -15], [2, -13], [12, -16], [22, -19], [23, -13], [18, -8], [18, 8], [22, 15], [16, 15], [8, 11], [-1, 13], [-8, 19], [-13, 16], [-9, 8], [-12, -2]]);
  const HEAD = smooth([[93, -5], [98, -7], [104, -10], [113, -12], [120, -11], [123, -6], [119, -1], [111, 1], [103, 3], [97, 6], [93, 5]]);

  const body = bake(() => local((u, v, x, y) => {
    if (u < -33 || u > 40 || v < -31 || v > 33 || !inside(BODY, u, v)) return 0;
    const e = edgeDist(BODY, u, v);
    let t = 0.56 - (x - OX) * 0.0036 - (y - OY) * 0.0046;
    if (e < 7) t -= (7 - e) * 0.037;
    if (e < 2.2 && e > 0.9 && (x - OX) + (y - OY) * 1.4 < -8) t += 0.34;
    if (e < 2.4 && (x - OX) + (y - OY) > 22) t += 0.14;
    // 塗装の映り込み
    if (Math.abs(v + 20 - u * 0.06) < 1.4 && u > -22 && u < -3) t += 0.36;
    if (Math.abs(v + 16.4 - u * 0.06) < 0.8 && u > -17 && u < -8) t += 0.24;
    if (Math.abs(v - 21 - u * 0.1) < 1 && u > -20 && u < -8) t += 0.2;
    return tone(RED, t, x, y, 0.45);
  }));

  const guard = bake(() => {
    local((u, v, x, y) => {
      if (u < -15 || u > 26 || v < -19 || v > 22 || !inside(PICK, u, v)) return 0;
      const e = edgeDist(PICK, u, v);
      if (e < 1) return (x - OX) + (y - OY) < 0 ? GUARD[5] : GUARD[1];
      let t = 0.78 - (x - OX) * 0.004 - (y - OY) * 0.005;
      if (Math.abs(u + v * 0.5 - 6) < 1.6) t += 0.18;
      return tone(GUARD, t, x, y, 0.35);
    });
    for (const [u, v] of [[-9, -12], [10, -13], [20, -16], [15, 9], [19, 13], [-7, 16], [-10, 3]]) {
      const p = at(u, v);
      box(p[0] - 1, p[1] - 1, 2, 2, CHROME[1]); dot(p[0] - 1, p[1] - 1, CHROME[5]);
    }
  }, hx("#4a1424"));

  const plate = (u0, v0, du, dv, R, base) => local((u, v, x, y) => {
    const a = u - u0, b = v - v0;
    if (Math.abs(a) > du || Math.abs(b) > dv) return 0;
    if (Math.abs(a) > du - 1.4 && Math.abs(b) > dv - 1.4) return 0;
    return tone(R, base - a / du * 0.16 - b / dv * 0.2, x, y, 0.35);
  });
  const knob = (u, v, r) => {
    const p = at(u, v);
    disc(p[0], p[1] + 1, r + 0.6, r + 0.6, CHROME[1]);
    disc(p[0], p[1], r, r, (x, y, a, b) => tone(CHROME, 0.55 - 0.3 * a - 0.4 * b + (a * a + b * b < 0.3 ? 0.14 : 0), x, y));
    line(p[0], p[1], p[0] - r * 0.6, p[1] - r * 0.6, CHROME[1], 1);
  };

  const hardware = bake(() => {
    plate(4, -4.6, 3.6, 4.6, BLACK, 0.42);
    plate(-3.4, 4.6, 3.6, 4.6, BLACK, 0.42);
    for (const [u, v] of [[4, -6.4], [4, -2.8], [-3.4, 2.8], [-3.4, 6.4]]) { const p = at(u, v); disc(p[0], p[1], 1.4, 1.4, CHROME[4]); dot(p[0] - 1, p[1] - 1, CHROME[6]); }
    plate(-19, 0, 5.2, 10.4, CHROME, 0.62);
    for (let i = 0; i < 4; i++) {
      const v = -6 + i * 4, a = at(-23, v), b = at(-17, v);
      line(a[0], a[1], b[0], b[1], CHROME[2], 2);
      box(b[0] - 1, b[1] - 1, 2, 2, CHROME[6]);
    }
  }, hx("#1c0c20"));

  const knobs = bake(() => {
    knob(-16, 18, 3.2);
    knob(-8, 20.5, 2.9);
    knob(-22, 13.5, 2.4);
    const j = at(-24, 21);
    disc(j[0], j[1], 2.4, 2.4, CHROME[4]); disc(j[0], j[1], 1, 1, BLACK[0]);
    for (const p of [at(-32, 0), at(37, -26)]) disc(p[0], p[1], 2, 2, (x, y, a, b) => tone(CHROME, 0.6 - 0.3 * a - 0.34 * b, x, y));
  }, hx("#2a0818"));

  const NUT = 94;
  const neck = bake(() => local((u, v, x, y) => {
    if (u < 21 || u > NUT + 0.5) return 0;
    const w = 8.6 - (u - 21) / 73 * 1.8;
    if (Math.abs(v) > w) return 0;
    if (u > NUT - 2) return tone(GUARD, 0.8 - v * 0.05, x, y);
    if (Math.abs(v) > w - 1.2) return v < 0 ? hx("#f6dca8") : hx("#b88850");
    // フレット
    for (let k = 1; k <= 16; k++) {
      const f = NUT - 111 * (1 - Math.pow(2, -k / 12));
      if (Math.abs(u - f) < 0.6) return hx(v < -2 ? "#f6ecd8" : "#bca88c");
      const mid = NUT - 111 * (1 - Math.pow(2, -(k - 0.5) / 12));
      if ([3, 5, 7, 9, 15].includes(k) && (u - mid) ** 2 + v * v < 3.4) return hx("#2a1420");
      if (k === 12 && (u - mid) ** 2 + (Math.abs(v) - 4) ** 2 < 2.6) return hx("#2a1420");
    }
    return tone(MAPLE, 0.62 + (noise(u * 0.09, v * 0.7) - 0.5) * 0.3 - v * 0.03, x, y, 0.3);
  }));

  const head = bake(() => {
    for (let i = 0; i < 4; i++) {
      const u = 99 + i * 6.2, p = at(u, -4 - i * 1.1), q = at(u, -15 - i * 0.7);
      rod(p[0], p[1], q[0], q[1], 1.5, 1.5, CHROME, 0.6);
      disc(q[0], q[1], 3.4, 3.4, (x, y, a, b) => tone(CHROME, 0.58 - 0.3 * a - 0.38 * b, x, y));
      box(q[0] - 1, q[1] - 1, 2, 2, CHROME[6]);
    }
    local((u, v, x, y) => {
      if (u < 91 || u > 125 || Math.abs(v) > 15 || !inside(HEAD, u, v)) return 0;
      const e = edgeDist(HEAD, u, v);
      let t = 0.56 - v * 0.03 + (e < 1.6 ? (v < -3 ? 0.24 : -0.2) : 0);
      if (Math.abs(v + 5.6 - (u - 100) * -0.18) < 0.8 && u > 99 && u < 114) t += 0.28;
      return tone(RED, t, x, y, 0.4);
    });
    for (let i = 0; i < 4; i++) {
      const p = at(99 + i * 6.2, -4 - i * 1.1);
      disc(p[0], p[1], 2.2, 2.2, (x, y, a, b) => tone(CHROME, 0.55 - 0.35 * a - 0.4 * b, x, y));
    }
  });

  const PLUCK = [0, 12, 24, 36];
  function strings(t) {
    for (let i = 0; i < 4; i++) {
      const d = (t - PLUCK[i] + 48) % 48, env = d < 18 ? 1 - d / 18 : 0;
      const v0 = -6 + i * 4, v1 = -5.1 + i * 3.4;
      const wave = (amp) => {
        const pts = [];
        for (let k = 0; k <= 44; k++) {
          const s = k / 44;
          pts.push(at(-18 + (NUT + 18) * s, v0 + (v1 - v0) * s + amp * Math.sin(Math.PI * Math.min(1, s * 1.3))));
        }
        return pts;
      };
      if (env > 0.6) {
        const amp = 3 * env;
        path(wave(amp).slice(2, 20), hx("#ffb45a"), 1); path(wave(-amp).slice(2, 20), hx("#ffb45a"), 1);
      }
      const main = wave(2.4 * env * Math.sin(d * 2.5));
      path(main.slice(0, 14).map(p => [p[0] + 1, p[1] + 1]), hx("#4a2a34"), 1);
      path(main, env > 0.5 ? hx("#fff6a8") : hx(i < 2 ? "#6c6884" : "#807c98"), 1);
      const e = at(NUT, v1), peg = at(99 + i * 6.2, -4 - i * 1.1);
      line(e[0], e[1], peg[0], peg[1], CHROME[2], 1);
      // 弦を走る光
      if (env > 0) {
        const s = d / 18, p = at(-18 + (NUT + 18) * s, v0 + (v1 - v0) * s);
        box(p[0] - 1, p[1] - 1, 3, 3, hx("#ffffff"));
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    view.fill(0);
    put(body);
    put(guard);
    put(neck);
    put(head);
    put(hardware);
    put(knobs);
    strings(t);
    const NOTES = [[32, 66, "#ff70a0", "#ffd0e0", 1], [118, 124, "#ffc830", "#fff0a8", 0], [58, 40, "#58c0f8", "#d0f0ff", 0]];
    for (let i = 0; i < 3; i++) {
      const q = (t + i * 16) % 48, n = NOTES[i];
      if (q < 34) note(n[0] + Math.sin(q * 0.2 + i) * 4, n[1] - q * 0.75, hx(n[2]), hx(n[3]), n[4]);
    }
    const white = hx("#ffffff"), pink = hx("#ffb4a0"), rim = hx("#90101c");
    twinkle(t, 4, 40, 100, 8, white, pink, rim);
    twinkle(t, 22, 112, 88, 6, white, hx("#ffe478"), hx("#8a5a10"));
    twinkle(t, 34, 78, 134, 6, white, pink, rim);
    return show();
  };
})();
return inst_electric_bass_red_hi;
},
function(){
const inst_acoustic_cello_hi = (() => {
  // 小さなチェロ　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) set(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 丸い棒。左上からの光で丸みと照り返しを付ける
  function rod(x0, y0, x1, y1, r0, r1, r, gloss = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q > 1) continue;
        const ux = ex / w, uy = ey / w, uz = Math.sqrt(1 - q);
        let v = 0.18 + 0.66 * Math.max(0, -0.46 * ux - 0.62 * uy + 0.63 * uz);
        if (gloss) {
          const h = -0.3 * ux - 0.42 * uy + 0.86 * uz;
          if (h > 0.9) v += (h - 0.9) * 4 * gloss;
          if (q > 0.45 && 0.5 * ux + 0.8 * uy > 0.4) v += 0.2 * gloss;
        }
        set(x, y, tone(r, v, x, y, 0.35));
      }
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }
  // 音符。kind が真なら連桁の八分音符
  function note(x, y, c, hi, kind) {
    x = Math.round(x); y = Math.round(y);
    const head = (cx, cy) => disc(cx, cy, 4.6, 3.4, (px, py, u, v) => u + v < -0.55 ? hi : c);
    part(() => {
      head(x, y);
      box(x + 3, y - 14, 2, 14, c);
      if (kind) {
        head(x + 12, y - 3);
        box(x + 15, y - 17, 2, 14, c);
        for (let i = 0; i < 13; i++) { box(x + 3 + i, y - 14 - Math.round(i / 4), 1, 3, c); set(x + 3 + i, y - 14 - Math.round(i / 4), hi); }
      } else {
        box(x + 5, y - 13, 2, 3, c); box(x + 6, y - 11, 2, 3, c); box(x + 7, y - 9, 2, 5, c); set(x + 5, y - 13, hi);
      }
    });
  }

  const VARNISH = ramp("280a06 44140a 66220a 8a340c b04c10 d06a18 ea8a28 f8ac44 ffcc70 ffe8ac");
  const EBONY = ramp("0a0608 171014 281c22 3e2e36 5c4852");
  const MAPLE = ramp("6a3e18 966028 bc8440 dcaa62 f2cc8a fde6b4");
  const SILVER = ramp("3c3e58 666a86 9498b0 c2c6d6 eceef6 ffffff");
  const HAIR = ramp("b0a490 d8cebc f4eee0 ffffff");
  const CX = 80;
  const SHAPE = [[50, 7], [52, 15], [56, 23], [62, 28], [70, 29], [76, 27], [80, 27], [82, 20], [88, 17.5], [95, 17.5], [101, 20], [102, 29], [107, 33], [115, 37], [124, 38], [131, 35], [136, 29], [140, 20], [142, 9]];
  function half(y) {
    if (y < 50 || y > 142) return -1;
    for (let i = 1; i < SHAPE.length; i++) {
      const a = SHAPE[i - 1], b = SHAPE[i];
      if (y <= b[0]) return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]);
    }
    return -1;
  }
  const edgeAt = (x, y) => {
    let e = half(y) - Math.abs(x - CX);
    for (let k = 1; k <= 6 && k < e; k++) {
      if (half(y - k) < Math.abs(x - CX) || half(y + k) < Math.abs(x - CX)) return k;
    }
    return e;
  };

  const body = bake(() => {
    for (let y = 50; y <= 142; y++) {
      const h = half(y);
      for (let x = Math.ceil(CX - h); x <= CX + h; x++) {
        const dx = x - CX, e = edgeAt(x, y);
        const burst = Math.hypot(dx / 36, (y - 100) / 48);
        let t = 0.82 - burst * burst * 0.34 - dx * 0.0035 - (y - 96) * 0.0012;
        // 表板の木目
        const g = dx + noise(x * 0.18, y * 0.025) * 3.4;
        if (((g % 3.6) + 3.6) % 3.6 < 1) t -= 0.09;
        t += (noise(x * 0.06, y * 0.3) - 0.5) * 0.07;
        if (e < 7) t -= (7 - e) * 0.035;
        if (e > 2.6 && e <= 3.7) t = 0.08;
        else if (e > 3.7 && e <= 4.7) t += 0.16;
        if (e <= 1.4) t = dx + (y - 96) * 0.6 < 0 ? 0.74 : 0.2;
        // ニスの照り
        const gx = dx + 23 - (y - 120) * 0.1;
        if (Math.abs(gx) < 2 && y > 108 && y < 134) t += 0.24;
        if (Math.abs(dx + 20) < 1.4 && y > 58 && y < 72) t += 0.24;
        set(x, y, tone(VARNISH, t, x, y, 0.45));
      }
    }
    // f字孔
    for (const m of [-1, 1]) {
      const c = bez([CX + m * 12, 91], [CX + m * 22, 96], [CX + m * 10, 110], [CX + m * 21, 116], 30);
      path(c.map(p => [p[0] - m, p[1] + 1]), VARNISH[8], 2);
      path(c, EBONY[0], 2);
      disc(CX + m * 12, 91, 2.2, 2.2, EBONY[0]);
      disc(CX + m * 21, 116, 2.6, 2.6, EBONY[0]);
      line(CX + m * 13, 103, CX + m * 19, 103, EBONY[0], 1);
    }
  });

  const pin = bake(() => {
    rod(CX, 143, CX, 149, 1.7, 1.2, SILVER, 0.8);
    disc(CX, 151, 2.4, 2, EBONY[1]);
    disc(CX, 143, 3.6, 2.6, (x, y, u, v) => tone(EBONY, 0.6 - 0.3 * u - 0.3 * v, x, y));
  });

  const neckParts = bake(() => {
    for (let y = 31; y <= 53; y++) for (let x = CX - 7; x <= CX + 7; x++) set(x, y, tone(VARNISH, 0.55 - (x - CX) * 0.04, x, y));
    // 糸巻き箱
    for (let y = 17; y <= 32; y++) {
      const h = 5.4 + (y - 17) * 0.06;
      for (let x = Math.ceil(CX - h); x <= CX + h; x++) set(x, y, tone(VARNISH, 0.62 - (x - CX) / h * 0.24, x, y));
    }
    for (let y = 19; y <= 30; y++) for (let x = CX - 2; x <= CX + 2; x++) set(x, y, EBONY[1]);
    // 渦巻き
    disc(CX, 17, 8.4, 8.4, (x, y, u, v) => {
      const r = Math.hypot(u, v), a = Math.atan2(v, u);
      const s = ((r * 2.4 - a / (Math.PI * 2)) % 1 + 1) % 1;
      let t = 0.62 - u * 0.2 - v * 0.26;
      if (s < 0.24) t -= 0.34; else if (s < 0.46) t += 0.16;
      if (r < 0.2) t = 0.9;
      return tone(VARNISH, t, x, y, 0.35);
    });
  });

  const pegs = bake(() => {
    for (const [y, m] of [[21, -1], [24, 1], [28, -1], [31, 1]]) {
      rod(CX + m * 4, y, CX + m * 12, y, 1.6, 1.6, EBONY, 0.6);
      disc(CX + m * 14, y, 3, 3.8, (px, py, u, v) => tone(EBONY, 0.64 - 0.34 * u - 0.4 * v, px, py));
      dot(CX + m * 14 - 1, y - 2, EBONY[4]); dot(CX + m * 8, y - 1, SILVER[3]);
    }
  });

  const fittings = bake(() => {
    // 指板
    for (let y = 32; y <= 95; y++) {
      const h = 4.2 + (y - 32) * 0.042;
      for (let x = Math.ceil(CX - h); x <= CX + h; x++) {
        const u = (x - CX) / h;
        set(x, y, tone(EBONY, 0.34 - u * 0.26 + (Math.abs(u + 0.6) < 0.18 ? 0.3 : 0) + (y > 93 ? 0.3 : 0), x, y, 0.35));
      }
    }
    box(CX - 5, 32, 11, 2, hx("#f6ecd4"));
    // テールピースとあご
    poly([[CX - 9, 113], [CX + 9, 113], [CX + 4, 134], [CX - 4, 134]], (x, y) => tone(EBONY, 0.5 - (x - CX) * 0.05 - (y - 113) * 0.008 + (y < 115 ? 0.4 : 0), x, y));
    for (const x of [-5, -2, 2, 5]) { box(CX + x - 1, 116, 2, 2, SILVER[4]); box(CX + x - 1, 118, 2, 1, SILVER[1]); }
    line(CX, 135, CX, 140, EBONY[3], 2);
  }, hx("#1c0a10"));

  const bridge = bake(() => {
    poly([[CX - 10, 103], [CX - 6, 100], [CX + 6, 100], [CX + 10, 103], [CX + 9, 107], [CX + 12, 110], [CX + 6, 110], [CX + 4, 107], [CX - 4, 107], [CX - 6, 110], [CX - 12, 110], [CX - 9, 107]],
      (x, y) => tone(MAPLE, 0.74 - (x - CX) * 0.024 - (y - 100) * 0.04, x, y));
    disc(CX - 5, 104, 1.6, 1.4, MAPLE[0]); disc(CX + 5, 104, 1.6, 1.4, MAPLE[0]); box(CX - 1, 103, 3, 3, MAPLE[1]);
  });

  const STR = [-4.4, -1.5, 1.5, 4.4];
  function strings(t) {
    const a = t * Math.PI / 24;
    for (let i = 0; i < 4; i++) {
      const top = CX + STR[i] * 0.72, br = CX + STR[i], tail = CX + [-5, -2, 2, 5][i];
      const amp = (i === 1 || i === 2 ? 1.8 : 0.9) * Math.abs(Math.cos(a));
      const sh = s => amp * Math.sin(Math.PI * s) * Math.sin(t * 2.4 + i);
      for (let y = 34; y <= 101; y++) {
        const s = (y - 34) / 67, x = Math.round(top + (br - top) * s + (y > 60 ? sh((y - 60) / 41) : 0));
        set(x, y, SILVER[i < 2 ? 4 : 3]);
        if (i % 2 === 0) set(x + 1, y, SILVER[1]);
      }
      line(br, 101, tail, 115, SILVER[2], 1);
      line(top, 33, CX + (i < 2 ? -3 : 3), 20 + i * 3, SILVER[2], 1);
    }
  }

  function bow(o) {
    // 弦に沿って往復する弓
    const dx = 0.987, dy = -0.16, ax = CX - 53 + dx * o, ay = 106 + dy * o, L = 110;
    const P = (s, d) => [ax + dx * s - dy * d, ay + dy * s + dx * d];
    part(() => {
      for (let s = 5; s <= L - 8; s += 0.5) {
        const p = P(s, 5);
        box(p[0], p[1], 1, 2, HAIR[2]); dot(p[0], p[1] - 0, HAIR[3]); dot(p[0], p[1] + 2, HAIR[0]);
      }
    }, hx("#6a5a54"));
    part(() => {
      const stick = [];
      for (let i = 0; i <= 20; i++) { const s = i / 20; stick.push(P(s * L, -1.5 + 2.6 * Math.sin(Math.PI * s))); }
      for (let i = 1; i < stick.length; i++) rod(stick[i - 1][0], stick[i - 1][1], stick[i][0], stick[i][1], 1.9, 1.9, VARNISH, 0.7);
      const tipA = P(0, -1.5), tipB = P(4, 6);
      poly([P(-2, -3), P(3, -3), P(6, 6), P(2, 7)], VARNISH[3]);
      line(tipA[0], tipA[1], tipB[0], tipB[1], HAIR[1], 1);
      poly([P(L - 16, 0), P(L - 6, 0), P(L - 6, 8), P(L - 14, 8), P(L - 16, 5)], (x, y) => EBONY[y < P(L - 11, 2)[1] ? 3 : 1]);
      const pearl = P(L - 11, 4);
      disc(pearl[0], pearl[1], 2.2, 2.2, (x, y, u, v) => SILVER[u + v < -0.4 ? 5 : u + v > 0.6 ? 2 : 4]);
      for (let s = L - 5; s <= L + 1; s++) { const p = P(s, -1.5); box(p[0] - 1, p[1] - 2, 2, 5, SILVER[s % 2 ? 4 : 2]); }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    put(pin);
    put(neckParts);
    put(pegs);
    put(body);
    put(fittings);
    put(bridge);
    strings(t);
    bow(12 * Math.sin(a));
    const NOTES = [[28, 74, "#58c0f8", "#d0f0ff", 0], [128, 66, "#ffc830", "#fff0a8", 1], [30, 134, "#ff70a0", "#ffd0e0", 1]];
    for (let i = 0; i < 3; i++) {
      const q = (t + i * 16) % 48, n = NOTES[i];
      if (q < 34) note(n[0] + Math.sin(q * 0.2 + i) * 5, n[1] - q * 0.7, hx(n[2]), hx(n[3]), n[4]);
    }
    const white = hx("#ffffff"), gold = hx("#ffe478"), rim = hx("#8a4a08");
    twinkle(t, 6, 54, 62, 7, white, gold, rim);
    twinkle(t, 24, 108, 130, 7, white, gold, rim);
    twinkle(t, 37, 96, 12, 5, white, gold, rim);
    return show();
  };
})();
return inst_acoustic_cello_hi;
},
function(){
const inst_clarinet_black_hi = (() => {
  // 黒いクラリネット　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) set(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  // 丸い棒。左上からの光で丸みと照り返しを付ける
  function rod(x0, y0, x1, y1, r0, r1, r, gloss = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q > 1) continue;
        const ux = ex / w, uy = ey / w, uz = Math.sqrt(1 - q);
        let v = 0.18 + 0.66 * Math.max(0, -0.46 * ux - 0.62 * uy + 0.63 * uz);
        if (gloss) {
          const h = -0.3 * ux - 0.42 * uy + 0.86 * uz;
          if (h > 0.9) v += (h - 0.9) * 4 * gloss;
          if (q > 0.45 && 0.5 * ux + 0.8 * uy > 0.4) v += 0.2 * gloss;
        }
        set(x, y, tone(r, v, x, y, 0.35));
      }
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }
  // 音符。kind が真なら連桁の八分音符
  function note(x, y, c, hi, kind) {
    x = Math.round(x); y = Math.round(y);
    const head = (cx, cy) => disc(cx, cy, 4.6, 3.4, (px, py, u, v) => u + v < -0.55 ? hi : c);
    part(() => {
      head(x, y);
      box(x + 3, y - 14, 2, 14, c);
      if (kind) {
        head(x + 12, y - 3);
        box(x + 15, y - 17, 2, 14, c);
        for (let i = 0; i < 13; i++) { box(x + 3 + i, y - 14 - Math.round(i / 4), 1, 3, c); set(x + 3 + i, y - 14 - Math.round(i / 4), hi); }
      } else {
        box(x + 5, y - 13, 2, 3, c); box(x + 6, y - 11, 2, 3, c); box(x + 7, y - 9, 2, 5, c); set(x + 5, y - 13, hi);
      }
    });
  }

  const EBONY = ramp("06050c 0e0c17 18151f 252032 363048 4e4766 746c90 a8a2c4 e8e6fa");
  const SILVER = ramp("34364e 565a74 7e849c a8aec2 d0d5e2 eef1f7 ffffff");
  const REED = ramp("8a5a24 b4833c d4a85a ecc87c fbe4a8");
  const OX = 27, OY = 137, C = Math.SQRT1_2, LEN = 165;
  const at = (u, v) => [OX + (u + v) * C, OY + (v - u) * C];

  // 管の太さ
  function radius(u) {
    if (u < 30) return 8.6 + 9.4 * Math.pow((30 - u) / 30, 2.2);
    if (u < 78) return 8.6;
    if (u < 84) return 9.8;
    if (u < 122) return 8.4;
    if (u < 142) return 9.2 + Math.sin((u - 122) / 20 * Math.PI) * 1.4;
    return 8 - Math.pow((u - 142) / 23, 1.6) * 5.6;
  }
  const RINGS = [[0, 4, 1.2], [28, 33, 1.1], [78, 84, 0.6], [120, 125, 1], [138, 143, 1], [145, 154, 0.7]];

  const cells = [];
  const tube = bake(() => {
    for (let y = 5; y < 160; y++) {
      for (let x = 5; x < 160; x++) {
        const dx = x - OX, dy = y - OY, u = (dx - dy) * C, v = (dx + dy) * C;
        if (u < 0 || u > LEN) continue;
        let r = radius(u), ring = false;
        for (const [a, b, grow] of RINGS) if (u >= a && u < b) { ring = true; r += grow; }
        // 吹き口の斜め切り
        if (u > 152 && v < -(LEN - u) * 0.5 - 1) continue;
        if (Math.abs(v) > r) continue;
        const q = v / r, nz = Math.sqrt(1 - q * q), l = Math.max(0, -0.765 * q + 0.63 * nz);
        let t, R;
        if (ring) {
          R = SILVER;
          t = 0.2 + l * 0.6 + (Math.abs(q + 0.48) < 0.14 ? 0.3 : 0) + (q > 0.74 ? 0.22 : 0);
          for (const [a, b] of RINGS) { if (u >= a && u < a + 1) t += 0.14; if (u >= b - 1 && u < b) t -= 0.24; }
          if (u >= 145 && u < 154 && (Math.floor(u) === 148 || Math.floor(u) === 150)) t -= 0.3;
        } else {
          R = EBONY;
          t = 0.1 + l * 0.42 + (noise(u * 0.1, v * 1.5) - 0.5) * 0.09;
          if (Math.abs(q + 0.52) < 0.09) t += 0.42; else if (Math.abs(q + 0.5) < 0.2) t += 0.16;
          if (q > 0.76 && q < 0.93) t += 0.2;
        }
        const c = tone(R, t, x, y, 0.35);
        set(x, y, c);
        cells.push([y * S + x, u, tone(R, t + 0.22, x, y, 0.35)]);
      }
    }
  });

  const reed = bake(() => {
    const pts = [at(147, 7.4), at(LEN + 0.5, 1.2), at(LEN + 0.5, 4.2), at(158, 7.6), at(147, 10.4)];
    poly(pts, (x, y) => {
      const dx = x - OX, dy = y - OY, u = (dx - dy) * C, v = (dx + dy) * C;
      return tone(REED, 0.72 + (u - 154) * 0.016 - (v - 6) * 0.05 + ((Math.floor(v * 1.6) & 1) ? 0.08 : -0.06), x, y);
    });
  });

  // 開口部（ベル）
  const bell = bake(() => {
    for (let y = 110; y < 160; y++) {
      for (let x = 5; x < 56; x++) {
        const dx = x - OX, dy = y - OY, u = (dx - dy) * C, v = (dx + dy) * C;
        const q = (u / 7) ** 2 + (v / 18.8) ** 2;
        if (q > 1) continue;
        let c;
        if (q > 0.68) c = tone(SILVER, 0.6 - v / 19 * 0.36 + (u > 2 ? -0.14 : 0.1), x, y);
        else if (q > 0.52) c = tone(EBONY, 0.5 + v / 19 * 0.3, x, y);
        else c = tone(EBONY, 0.06 + Math.max(0, v / 18.8 - u / 7) * 0.24, x, y);
        set(x, y, c);
      }
    }
  });

  const disk = (u, v, r, fn) => { const p = at(u, v); disc(p[0], p[1], r, r, fn); return p; };
  const metal = (x, y, a, b) => tone(SILVER, 0.56 - 0.3 * a - 0.36 * b + (a * a + b * b > 0.6 && a + b > 0.4 ? 0.2 : 0), x, y);
  const wire = (u0, v0, u1, v1, r = 1.35) => { const a = at(u0, v0), b = at(u1, v1); rod(a[0], a[1], b[0], b[1], r, r, SILVER, 0.7); };
  const keys = bake(() => {
    // 長いレバーと支柱
    wire(34, 6.6, 74, 6.6); wire(46, 3.6, 70, 3.6, 1); wire(86, 6.6, 119, 6.6); wire(92, 4, 112, 4, 1);
    wire(68, -5.4, 92, -5.4); wire(106, -6, 134, -5, 1.1); wire(38, -6.4, 52, -6.4, 1.1);
    for (const u of [36, 47, 62, 73, 88, 99, 118]) disk(u, 7.2, 1.9, metal);
    // 指穴の輪
    for (const u of [43, 55, 67, 93, 104, 114]) {
      disk(u, -1.4, 4.4, metal);
      disk(u, -1.4, 2.2, EBONY[0]);
      const p = at(u, -1.4);
      dot(p[0] + 1, p[1] + 1, EBONY[4]);
    }
    // ふた付きのキー
    for (const [u, v, r] of [[37, 3.6, 3.8], [50, 7.4, 3], [76, 2.4, 3.4], [87, 4.4, 2.8], [109, 6.8, 2.6], [120, 1, 2.6]]) {
      const p = disk(u, v, r, metal);
      box(p[0] - 2, p[1] - 2, 2, 2, SILVER[6]);
    }
    for (const [u0, v0, u1, v1] of [[70, -5.4, 76, -8.4], [80, -5.4, 86, -8.8], [108, -6, 115, -9], [40, -6.4, 35, -9]]) {
      wire(u0, v0, u1, v1, 1.6);
      disk(u1, v1, 2.6, metal);
    }
  });

  const strap = bake(() => {
    for (const [u, v] of [[149, -6.4], [149, 8.6]]) disk(u, v, 2, metal);
  }, hx("#1a1830"));

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    put(tube);
    // 管を走る光
    const head = t * 4.8 - 22;
    for (const [p, u, hi] of cells) {
      const d = u - head - (p % S) * 0.02;
      if ((d > 0 && d < 8) || (d > 12 && d < 15)) view[p] = hi;
    }
    put(bell);
    put(reed);
    put(keys);
    put(strap);
    // キーに沿ってきらめき
    const white = hx("#ffffff"), blue = hx("#c0d8ff"), rim = hx("#3c4880");
    const order = [43, 55, 67, 76, 93, 104, 114, 132];
    for (let i = 0; i < 8; i++) {
      const p = at(order[i], -2);
      twinkle(t, i * 6, p[0] - 1, p[1] - 1, 6, white, blue, rim);
    }
    const NOTES = [[30, 72, "#ff70a0", "#ffd0e0", 0], [60, 46, "#58c0f8", "#d0f0ff", 1], [110, 122, "#ffc830", "#fff0a8", 0], [132, 96, "#a878f8", "#e4d4ff", 1]];
    for (let i = 0; i < 4; i++) {
      const q = (t + i * 12) % 48, n = NOTES[i];
      if (q < 30) note(n[0] + Math.sin(q * 0.2 + i) * 4, n[1] - q * 0.7, hx(n[2]), hx(n[3]), n[4]);
    }
    twinkle(t, 20, 22, 106, 5, white, blue, rim);
    twinkle(t, 40, 128, 50, 5, white, blue, rim);
    return show();
  };
})();
return inst_clarinet_black_hi;
},
function(){
const inst_brass_trombone_hi = (() => {
  // 金のトロンボーン　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }
  // 音符。kind が真なら連桁の八分音符
  function note(x, y, c, hi, kind) {
    x = Math.round(x); y = Math.round(y);
    const head = (cx, cy) => disc(cx, cy, 4.6, 3.4, (px, py, u, v) => u + v < -0.55 ? hi : c);
    part(() => {
      head(x, y);
      box(x + 3, y - 14, 2, 14, c);
      if (kind) {
        head(x + 12, y - 3);
        box(x + 15, y - 17, 2, 14, c);
        for (let i = 0; i < 13; i++) { box(x + 3 + i, y - 14 - Math.round(i / 4), 1, 3, c); set(x + 3 + i, y - 14 - Math.round(i / 4), hi); }
      } else {
        box(x + 5, y - 13, 2, 3, c); box(x + 6, y - 11, 2, 3, c); box(x + 7, y - 9, 2, 5, c); set(x + 5, y - 13, hi);
      }
    });
  }

  const GOLD = ramp("3c2004 603808 88560a b27a0e d89e16 f2c02a ffda52 ffee90 ffface ffffff");
  const NICKEL = ramp("34344e 585a76 82869e acb2c4 d4d8e4 f0f2f8 ffffff");
  const METAL = [[-1, 0.42], [-0.75, 0.62], [-0.46, 1], [-0.2, 0.72], [0.1, 0.5], [0.38, 0.32], [0.62, 0.68], [0.82, 0.54], [1, 0.24]];
  function shine(q) {
    for (let i = 1; i < METAL.length; i++) {
      const a = METAL[i - 1], b = METAL[i];
      if (q <= b[0]) return a[1] + (b[1] - a[1]) * (q - a[0]) / (b[0] - a[0]);
    }
    return 0.24;
  }
  // 曲がった金属の管
  function pipe(pts, r, R) {
    const best = new Map();
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
        for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
          const s = clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1), ex = x - ax - dx * s, ey = y - ay - dy * s, d = Math.hypot(ex, ey);
          if (d > r + 0.2) continue;
          const p = y * S + x, old = best.get(p);
          if (!old || d < old[0]) best.set(p, [d, ex * -0.4 + ey * -0.92 > 0 ? -d / r : d / r, x, y]);
        }
      }
    }
    for (const [, q, x, y] of best.values()) set(x, y, tone(R, shine(clamp(q, -1, 1)), x, y, 0.3));
  }
  const arcPts = (cx, cy, r, a0, a1, n = 16) => {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  };
  const HALF = Math.PI / 2;

  // 後ろの巻き管
  const rear = bake(() => {
    pipe([[70, 56], [28, 56]].concat(arcPts(28, 72, 16, -HALF, -HALF * 3)).concat([[50, 88]], arcPts(50, 100, 12, -HALF, 0), [[62, 122]], arcPts(72, 122, 10, HALF * 2, HALF)), 4.6, GOLD);
  });
  const bracesBack = bake(() => {
    pipe([[42, 57], [42, 88]], 2.2, GOLD);
    for (const y of [61, 84]) disc(42, y, 3.6, 2.6, (x, yy, u, v) => tone(GOLD, 0.66 - 0.3 * u - 0.34 * v, x, yy));
  });

  // ベル
  const flare = x => 4.6 + 27.4 * Math.pow(clamp((x - 62) / 82, 0, 1), 3.4);
  const cells = [];
  const bell = bake(() => {
    for (let x = 62; x <= 144; x++) {
      const r = flare(x), slope = flare(x + 1) - flare(x);
      for (let y = Math.ceil(56 - r); y <= 56 + r; y++) {
        const q = (y - 56) / r;
        let v = shine(clamp(q, -1, 1)) - (slope > 0.5 ? (q < 0 ? -0.06 : 0.04) : 0);
        if (x > 128 && Math.abs(q + 0.1) < 0.12) v += 0.24;
        if (x === 74 || x === 75) v = shine(q) + 0.24;
        set(x, y, tone(GOLD, v, x, y, 0.35));
        cells.push([y * S + x, x, tone(GOLD, v + 0.26, x, y, 0.35)]);
      }
    }
  });
  const mouth = bake(() => {
    disc(144, 56, 9, 32, (x, y, u, v) => {
      const q = Math.hypot(u, v);
      if (q > 0.84) return tone(GOLD, 0.82 - u * 0.24 - v * 0.24, x, y);
      if (q > 0.74) return tone(GOLD, 0.4 + v * 0.2, x, y);
      const deep = Math.hypot((u + 0.3) * 1.2, v * 1.1);
      let t = 0.1 + deep * 0.46 + v * 0.14;
      if (deep < 0.24) t = 0.02;
      return tone(GOLD, t, x, y);
    });
    box(140, 28, 2, 5, GOLD[9]); box(137, 35, 2, 3, GOLD[8]);
  });

  // 手前のスライド
  const inner = bake(() => {
    pipe([[24, 108], [106, 108]], 2.8, NICKEL);
    pipe([[72, 132], [106, 132]], 2.8, NICKEL);
    pipe([[62, 108], [62, 132]], 2.4, GOLD);
  });
  const piece = bake(() => {
    // 歌口
    for (let x = 10; x <= 26; x++) {
      const r = x < 14 ? 8 : x < 16 ? 5.4 : 2.6 + (26 - x) * 0.14;
      for (let y = Math.ceil(108 - r); y <= 108 + r; y++) set(x, y, tone(NICKEL, shine(clamp((y - 108) / r, -1, 1)) + (x === 10 ? 0.14 : x === 13 ? -0.24 : 0), x, y, 0.3));
    }
    box(25, 104, 4, 9, GOLD[5]); box(25, 104, 4, 2, GOLD[8]); box(25, 111, 4, 2, GOLD[2]);
  });

  function slide(e) {
    part(() => {
      pipe([[64 + e, 108], [128 + e, 108]].concat(arcPts(128 + e, 120, 12, -HALF, HALF), [[70 + e, 132]]), 4.4, GOLD);
      for (const y of [108, 132]) {
        const x = y === 108 ? 64 + e : 70 + e;
        box(x, y - 5, 4, 11, GOLD[4]); box(x, y - 4, 4, 2, GOLD[8]); box(x, y + 3, 4, 2, GOLD[2]);
      }
    });
    part(() => {
      pipe([[74 + e, 109], [74 + e, 131]], 2.6, GOLD);
      disc(74 + e, 114, 3.4, 2.4, GOLD[7]); disc(74 + e, 126, 3.4, 2.4, GOLD[3]);
    });
    part(() => {
      disc(139 + e, 124, 2.6, 2.6, (x, y, u, v) => tone(NICKEL, 0.6 - 0.3 * u - 0.34 * v, x, y));
      line(132 + e, 125, 138 + e, 128, NICKEL[3], 2);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    const e = Math.round(2.5 - 6.5 * Math.cos(a));
    put(rear);
    put(bracesBack);
    put(inner);
    put(bell);
    const sweep = t * 4.2 - 6;
    for (const [p, x, hi] of cells) {
      const d = x + ((p / S) | 0) * 0.3 - sweep - 26;
      if ((d > 0 && d < 7) || (d > 11 && d < 14)) view[p] = hi;
    }
    put(mouth);
    put(piece);
    slide(e);
    const NOTES = [[104, 38, "#58c0f8", "#d0f0ff", 0], [48, 42, "#ff70a0", "#ffd0e0", 1], [82, 36, "#a878f8", "#e4d4ff", 1]];
    for (let i = 0; i < 3; i++) {
      const q = (t + i * 16) % 48, n = NOTES[i];
      if (q < 28) note(n[0] + Math.sin(q * 0.22 + i) * 5, n[1] - q * 0.65, hx(n[2]), hx(n[3]), n[4]);
    }
    const white = hx("#ffffff"), gold = hx("#fff09a"), rim = hx("#8a560a");
    twinkle(t, 3, 143, 27, 9, white, gold, rim);
    twinkle(t, 18, 30, 55, 7, white, gold, rim);
    twinkle(t, 29, 138 + e, 110, 7, white, gold, rim);
    twinkle(t, 40, 98, 51, 6, white, white, 0);
    return show();
  };
})();
return inst_brass_trombone_hi;
},
function(){
const inst_wood_bongo_hi = (() => {
  // 木製ボンゴ太鼓　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  // 丸い棒。左上からの光で丸みと照り返しを付ける
  function rod(x0, y0, x1, y1, r0, r1, r, gloss = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q > 1) continue;
        const ux = ex / w, uy = ey / w, uz = Math.sqrt(1 - q);
        let v = 0.18 + 0.66 * Math.max(0, -0.46 * ux - 0.62 * uy + 0.63 * uz);
        if (gloss) {
          const h = -0.3 * ux - 0.42 * uy + 0.86 * uz;
          if (h > 0.9) v += (h - 0.9) * 4 * gloss;
          if (q > 0.45 && 0.5 * ux + 0.8 * uy > 0.4) v += 0.2 * gloss;
        }
        set(x, y, tone(r, v, x, y, 0.35));
      }
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }
  // 音符。kind が真なら連桁の八分音符
  function note(x, y, c, hi, kind) {
    x = Math.round(x); y = Math.round(y);
    const head = (cx, cy) => disc(cx, cy, 4.6, 3.4, (px, py, u, v) => u + v < -0.55 ? hi : c);
    part(() => {
      head(x, y);
      box(x + 3, y - 14, 2, 14, c);
      if (kind) {
        head(x + 12, y - 3);
        box(x + 15, y - 17, 2, 14, c);
        for (let i = 0; i < 13; i++) { box(x + 3 + i, y - 14 - Math.round(i / 4), 1, 3, c); set(x + 3 + i, y - 14 - Math.round(i / 4), hi); }
      } else {
        box(x + 5, y - 13, 2, 3, c); box(x + 6, y - 11, 2, 3, c); box(x + 7, y - 9, 2, 5, c); set(x + 5, y - 13, hi);
      }
    });
  }

  const WOOD = ramp("260e04 421806 642809 8a3c0e ac5614 ca721e e28e32 f4ae54 ffd084");
  const CHROME = ramp("30344c 545a74 80889e aab2c4 d2d8e4 eef2f8 ffffff");
  const SKIN = ramp("8a6440 a8845a c4a276 dabc90 ebd4aa f8e8c6 fffae4");

  // 胴（樽形）と金具
  function shell(cx, top, rx, ry, h, bx) {
    const halfAt = k => rx + (bx - rx) * k * k + Math.sin(Math.PI * k) * 2.6;
    for (let x = Math.floor(cx - rx - 4); x <= cx + rx + 4; x++) {
      for (let y = top; y <= top + h + ry + 2; y++) {
        const c0 = Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
        const k = clamp((y - top - ry * c0) / h, 0, 1), w = halfAt(k), u = (x - cx) / w;
        if (Math.abs(u) > 1) continue;
        const curve = Math.sqrt(1 - u * u);
        if (y > top + h + ry * 0.86 * curve) continue;
        const th = Math.asin(u), stave = th / 0.27, f = stave - Math.floor(stave), id = Math.floor(stave);
        const grain = noise((th + id * 3) * 22, (y - ry * curve) * 0.06), fine = noise(th * 60, y * 0.16);
        let v = 0.57 - u * 0.24 - u * u * 0.2 + (hash(id + 20, cx) - 0.5) * 0.14 + (grain - 0.5) * 0.36 + (fine - 0.5) * 0.14;
        if (f < 0.08) v -= 0.22; else if (f < 0.17) v += 0.09;
        if (Math.abs(u + 0.52) < 0.07) v += 0.28; else if (Math.abs(u + 0.5) < 0.16) v += 0.1;
        if (k < 0.16) v -= (0.16 - k) * 1.2;
        set(x, y, tone(WOOD, v, x, y, 0.4));
      }
    }
  }
  function hoop(cx, y0, rx, ry, thick) {
    for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / rx, c = Math.sqrt(Math.max(0, 1 - u * u));
      for (let j = 0; j < thick; j++) {
        let v = 0.62 - u * 0.24 - u * u * 0.2 + (j === 0 ? 0.28 : j === thick - 1 ? -0.3 : 0);
        if (Math.abs(u + 0.5) < 0.1) v += 0.3;
        if (u > 0.8) v += 0.12;
        set(x, Math.round(y0 + ry * c) + j, tone(CHROME, v, x, y0 + j, 0.3));
      }
    }
  }
  function drum(cx, top, rx, ry, h, bx) {
    const body = bake(() => {
      shell(cx, top, rx, ry, h, bx);
      const low = top + Math.round(h * 0.68), lx = rx + (bx - rx) * 0.46 + 3.4;
      hoop(cx, low, lx, ry * 0.94, 5);
      for (const a of [-1.08, -0.4, 0.4, 1.08]) {
        const x = cx + Math.sin(a) * (rx + 1), c = Math.cos(a);
        const y0 = top + 8 + ry * c, y1 = low + ry * c * 0.94;
        rod(x, y0, x, y1 + 4, 1.5, 1.5, CHROME, 0.8);
        box(x - 3, y1 + 4, 6, 4, CHROME[3]); box(x - 3, y1 + 4, 6, 1, CHROME[5]); box(x - 3, y1 + 7, 6, 1, CHROME[1]);
        box(x - 2, y1 - 5, 5, 6, CHROME[2]); box(x - 2, y1 - 5, 2, 6, CHROME[5]);
      }
      hoop(cx, top + h - 3, bx + 0.6, ry * 0.85, 3);
    });
    const head = bake(() => {
      hoop(cx, top + 1, rx + 2, ry + 1, 7);
      disc(cx, top, rx + 2, ry + 2, (x, y, u, v) => tone(CHROME, 0.66 - u * 0.24 - v * 0.24 + (u * u + v * v > 0.9 && v < 0 ? 0.2 : 0), x, y, 0.3));
      disc(cx, top, rx - 1.4, ry - 0.6, (x, y, u, v) => {
        const q = Math.hypot(u, v);
        let t = 0.76 - u * 0.14 - v * 0.08 + (noise(x * 0.16, y * 0.3) - 0.5) * 0.26 + (hash(x, y) > 0.94 ? -0.12 : 0);
        const worn = Math.hypot((u + 0.06) * 1.5, (v - 0.05) * 1.5);
        if (worn < 0.75) t -= (0.75 - worn) * 0.3;
        if (q > 0.86) t -= 0.18; else if (q > 0.76) t += 0.1;
        return tone(SKIN, t, x, y, 0.4);
      });
      // 皮を留める鋲
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 + 0.26, x = cx + Math.cos(a) * (rx + 0.5), y = top + Math.sin(a) * (ry + 0.7);
        box(x - 1, y - 1, 2, 2, CHROME[1]); dot(x - 1, y - 1, CHROME[6]);
      }
    });
    return { body, head, cx, top, rx, ry };
  }

  const SMALL = drum(49, 76, 28, 11, 50, 23);
  const BIG = drum(112, 68, 35, 14, 62, 28);

  const joint = bake(() => {
    for (let y = 95; y <= 117; y++) for (let x = 71; x <= 85; x++) {
      let v = 0.54 - (x - 71) * 0.012 + (noise(x * 0.12, y * 0.8) - 0.5) * 0.35;
      if (y < 98) v += 0.28; else if (y > 114) v -= 0.22;
      set(x, y, tone(WOOD, v, x, y));
    }
    for (const [x, y] of [[75, 100], [81, 100], [75, 112], [81, 112]]) { disc(x, y, 2, 2, CHROME[3]); dot(x - 1, y - 1, CHROME[6]); }
  });

  // 打った瞬間からの経過で沈み込みと波紋を返す
  function hit(t, at) {
    const a = (t - at + 48) % 48, b = (t - at - 24 + 48) % 48;
    return Math.min(a, b);
  }

  function drawDrum(D, d) {
    const dy = d < 2 ? 3 : d < 4 ? 1 : d < 10 ? -Math.round(3 * Math.sin((d - 3) / 7 * Math.PI)) : 0;
    put(D.body, 0, dy);
    put(D.head, 0, dy);
    if (d < 11) {
      const r = 0.16 + d * 0.065;
      for (let a = 0; a < Math.PI * 2; a += 0.03) {
        const x = D.cx + Math.cos(a) * D.rx * r, y = D.top + dy + Math.sin(a) * D.ry * r;
        dot(x, y, SKIN[d < 6 ? 1 : 2]); dot(x, y + 1, SKIN[6]);
      }
      if (d < 4) disc(D.cx, D.top + dy, D.rx * 0.18, D.ry * 0.2, SKIN[2]);
    }
  }

  function waves(cx, cy, rx, d, core, edge) {
    if (d > 13) return;
    part(() => {
      for (let k = 0; k < 2; k++) {
        const q = d - k * 4;
        if (q < 0) continue;
        const r = rx * 0.5 + q * 2.4;
        for (let a = -2.3; a <= -0.84; a += 0.015) {
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.85;
          box(x, y, 2, q > 8 ? 1 : 2, core);
        }
      }
    }, edge);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    view.fill(0);
    const ds = hit(t, 0), db = hit(t, 12);
    put(joint);
    drawDrum(SMALL, ds);
    drawDrum(BIG, db);
    waves(49, 72, 30, ds, hx("#ffb040"), hx("#9a4a10"));
    waves(112, 62, 36, db, hx("#ff7868"), hx("#8a1c30"));
    const NOTES = [[34, 52, "#58c0f8", "#d0f0ff", 0, 2], [76, 44, "#ff70a0", "#ffd0e0", 1, 14], [140, 44, "#ffc830", "#fff0a8", 0, 30]];
    for (const n of NOTES) {
      const q = (t - n[5] + 48) % 48;
      if (q < 24) note(n[0] + Math.sin(q * 0.24) * 4, n[1] - q * 0.8, hx(n[2]), hx(n[3]), n[4]);
    }
    const white = hx("#ffffff"), gold = hx("#ffe478"), rim = hx("#8a4a08");
    twinkle(t, 6, 28, 98, 6, white, gold, rim);
    twinkle(t, 26, 133, 92, 7, white, gold, rim);
    twinkle(t, 40, 92, 122, 5, white, gold, rim);
    return show();
  };
})();
return inst_wood_bongo_hi;
},
function(){
const inst_bell_glockenspiel_hi = (() => {
  // 銀の鉄琴　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) set(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  // 丸い棒。左上からの光で丸みと照り返しを付ける
  function rod(x0, y0, x1, y1, r0, r1, r, gloss = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q > 1) continue;
        const ux = ex / w, uy = ey / w, uz = Math.sqrt(1 - q);
        let v = 0.18 + 0.66 * Math.max(0, -0.46 * ux - 0.62 * uy + 0.63 * uz);
        if (gloss) {
          const h = -0.3 * ux - 0.42 * uy + 0.86 * uz;
          if (h > 0.9) v += (h - 0.9) * 4 * gloss;
          if (q > 0.45 && 0.5 * ux + 0.8 * uy > 0.4) v += 0.2 * gloss;
        }
        set(x, y, tone(r, v, x, y, 0.35));
      }
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }
  // 音符。kind が真なら連桁の八分音符
  function note(x, y, c, hi, kind) {
    x = Math.round(x); y = Math.round(y);
    const head = (cx, cy) => disc(cx, cy, 4.6, 3.4, (px, py, u, v) => u + v < -0.55 ? hi : c);
    part(() => {
      head(x, y);
      box(x + 3, y - 14, 2, 14, c);
      if (kind) {
        head(x + 12, y - 3);
        box(x + 15, y - 17, 2, 14, c);
        for (let i = 0; i < 13; i++) { box(x + 3 + i, y - 14 - Math.round(i / 4), 1, 3, c); set(x + 3 + i, y - 14 - Math.round(i / 4), hi); }
      } else {
        box(x + 5, y - 13, 2, 3, c); box(x + 6, y - 11, 2, 3, c); box(x + 7, y - 9, 2, 5, c); set(x + 5, y - 13, hi);
      }
    });
  }

  const CASE = ramp("0a1240 121e5c 1a2e80 2442a4 305ec4 447ede 669ef0 96c2fc cce2ff");
  const SILVER = ramp("42445e 686c88 9094ac b6bace d6dae8 eef0f8 ffffff");
  const GOLD = ramp("6a4206 9a6a0c c89418 eabc34 ffdc62 fff2a4 ffffff");
  const WOOD = ramp("4a2408 744010 a0601e c88432 e8aa54 ffd088");
  const MALLET = ramp("48040e 780a18 aa1424 d82c34 f65450 ff8a7c ffd0c4");

  const grad = (R, base, kx, ky) => (x, y) => tone(R, base - (x - 82) * kx - (y - 90) * ky + (noise(x * 0.5, y * 0.5) - 0.5) * 0.08, x, y, 0.4);

  const box3d = bake(() => {
    // 開いたふた
    poly([[24, 30], [140, 30], [147, 61], [17, 61]], grad(CASE, 0.52, 0.0016, 0.002));
    poly([[29, 35], [135, 35], [140, 58], [24, 58]], (x, y) => {
      let v = 0.2 + (y - 35) * 0.004 + (noise(x * 0.9, y * 0.9) - 0.5) * 0.12;
      if (y < 37) v = 0.06;
      if (Math.abs((x + y * 2) % 34) < 1.4) v += 0.06;
      return tone(CASE, v, x, y);
    });
    box(25, 30, 115, 2, CASE[7]);
    line(30, 58, 134, 58, CASE[5], 1);
    for (const x of [44, 116]) { box(x, 58, 9, 7, GOLD[2]); box(x, 58, 9, 2, GOLD[4]); box(x + 4, 58, 1, 7, GOLD[0]); }
  }, hx("#0c0c2c"));

  const tray = bake(() => {
    poly([[17, 62], [147, 62], [154, 132], [10, 132]], grad(CASE, 0.62, 0.0016, 0.0024));
    poly([[23, 67], [141, 67], [147, 127], [17, 127]], (x, y) => {
      let v = 0.17 + (y - 67) * 0.0022 + (noise(x * 0.9, y * 0.9) - 0.5) * 0.12;
      if (y < 70) v = 0.05;
      return tone(CASE, v, x, y);
    });
    line(18, 63, 146, 63, CASE[8], 1);
    line(17, 127, 147, 127, CASE[6], 1);
    // 手前の側面
    poly([[10, 132], [154, 132], [152, 145], [12, 145]], (x, y) => tone(CASE, 0.38 - (x - 82) * 0.0016 - (y - 132) * 0.012 + (y < 134 ? 0.4 : 0), x, y));
    for (const x of [48, 108]) { box(x, 131, 9, 10, GOLD[2]); box(x, 131, 9, 3, GOLD[4]); box(x + 3, 136, 3, 3, GOLD[0]); box(x, 131, 2, 10, GOLD[5]); }
    for (const [x, y, dx, dy] of [[17, 62, 1, 1], [147, 62, -1, 1], [10, 132, 1, -1], [154, 132, -1, -1]]) {
      box(Math.min(x, x + dx * 9), Math.min(y, y + dy * 3), 10, 4, SILVER[3]);
      box(Math.min(x, x + dx * 3), Math.min(y, y + dy * 9), 4, 10, SILVER[3]);
      box(x + dx, y + dy, 2, 2, SILVER[6]);
    }
  });

  const rails = bake(() => {
    for (const [y0, y1] of [[77, 83], [117, 107]]) {
      for (let x = 22; x <= 142; x++) {
        const y = Math.round(y0 + (y1 - y0) * (x - 22) / 120);
        box(x, y, 1, 2, WOOD[4]); box(x, y + 2, 1, 2, WOOD[2]); box(x, y + 4, 1, 2, hx("#0a0a26"));
      }
    }
  });

  // 音板（長い順に左から右へ）
  const BARS = [];
  for (let i = 0; i < 8; i++) BARS.push({ x: 24 + i * 14.6, top: 69 + Math.round(i * 2.6), bot: 125 - Math.round(i * 2.6) });
  const barArt = (b, R, boost) => {
    const x0 = Math.round(b.x), w = 12;
    for (let y = b.top; y <= b.bot; y++) {
      for (let i = 0; i < w; i++) {
        if ((y === b.top || y === b.bot) && (i === 0 || i === w - 1)) continue;
        const u = i / (w - 1), s = (y - b.top) / (b.bot - b.top);
        let v = [1, 0.92, 0.78, 0.7, 0.68, 0.66, 0.6, 0.54, 0.48, 0.42, 0.34, 0.24][i] + boost;
        if (s + u * 0.22 > 0.3 && s + u * 0.22 < 0.42) v += 0.22;
        else if (s + u * 0.22 > 0.47 && s + u * 0.22 < 0.5) v += 0.18;
        else if (s > 0.86) v -= 0.08;
        if (y === b.top + 1) v += 0.24;
        if (y >= b.bot - 1) v -= 0.26;
        set(x0 + i, y, tone(R, v, x0 + i, y, 0.3));
      }
    }
    const rail = (y0, y1) => Math.round(y0 + (y1 - y0) * (x0 + 6 - 22) / 120) + 2;
    for (const y of [rail(77, 83), rail(117, 107)]) {
      disc(x0 + 5.5, y, 2.4, 2.4, (px, py, u, v) => R[u + v < -0.5 ? 6 : u + v > 0.5 ? 1 : 3]);
      dot(x0 + 6, y, R[0]);
    }
  };
  const cold = BARS.map(b => bake(() => barArt(b, SILVER, 0), hx("#0c0c2e")));
  const hot = BARS.map(b => bake(() => barArt(b, GOLD, 0.1), hx("#5a2c04")));

  // バチ
  function mallet(x0, y0, x1, y1) {
    part(() => {
      rod(x0, y0, x1, y1, 2.2, 2.2, WOOD, 0.4);
      disc(x0, y0, 3, 3, WOOD[1]);
    });
    part(() => {
      disc(x1, y1, 8, 8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v)), l = Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
        return tone(MALLET, 0.12 + l * 0.68 + (u * 0.5 + v * 0.8 > 0.66 ? 0.16 : 0), x, y, 0.4);
      });
      box(x1 - 4, y1 - 5, 3, 3, MALLET[6]); dot(x1 - 3, y1 - 4, hx("#ffffff"));
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    put(box3d);
    put(tray);
    put(rails);
    let active = -1, age = 0;
    for (let i = 0; i < 8; i++) {
      const d = (t - i * 5 + 48) % 48;
      const up = d < 8 ? Math.round(5 * Math.sin(Math.PI * (d + 1) / 9)) : 0;
      // 弾んで浮いた音板の下の影
      if (up) box(BARS[i].x + 2, BARS[i].top + 3, 12, BARS[i].bot - BARS[i].top, hx("#070c30"));
      put(d < 8 ? hot[i] : cold[i], 0, -up);
      if (d < 8) { active = i; age = d; }
    }
    const k = Math.round(Math.sin(a * 4));
    mallet(20, 153, 66, 133 - Math.max(0, k * 2));
    mallet(146, 152, 98, 137 + Math.min(0, k * 2));
    if (active >= 0) {
      const b = BARS[active], x = Math.round(b.x) + 6;
      spark(x, b.top - 5 - age, 9 - age, hx("#ffffff"), hx("#ffe478"), hx("#8a5a08"));
    }
    const NOTES = [[38, 30, "#ff70a0", "#ffd0e0", 1, 0], [82, 27, "#ffc830", "#fff0a8", 0, 16], [120, 30, "#58c0f8", "#d0f0ff", 0, 32]];
    for (const n of NOTES) {
      const q = (t - n[5] + 48) % 48;
      if (q < 26) note(n[0] + Math.sin(q * 0.24) * 5, n[1] + 14 - q * 0.55, hx(n[2]), hx(n[3]), n[4]);
    }
    const white = hx("#ffffff"), blue = hx("#cce2ff"), rim = hx("#1a2e80");
    twinkle(t, 9, 144, 36, 6, white, blue, rim);
    twinkle(t, 33, 20, 58, 6, white, blue, rim);
    return show();
  };
})();
return inst_bell_glockenspiel_hi;
},
function(){
const inst_music_stand_sheet_hi = (() => {
  // 譜面台と楽譜　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) set(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 丸い棒。左上からの光で丸みと照り返しを付ける
  function rod(x0, y0, x1, y1, r0, r1, r, gloss = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q > 1) continue;
        const ux = ex / w, uy = ey / w, uz = Math.sqrt(1 - q);
        let v = 0.18 + 0.66 * Math.max(0, -0.46 * ux - 0.62 * uy + 0.63 * uz);
        if (gloss) {
          const h = -0.3 * ux - 0.42 * uy + 0.86 * uz;
          if (h > 0.9) v += (h - 0.9) * 4 * gloss;
          if (q > 0.45 && 0.5 * ux + 0.8 * uy > 0.4) v += 0.2 * gloss;
        }
        set(x, y, tone(r, v, x, y, 0.35));
      }
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }
  // 音符。kind が真なら連桁の八分音符
  function note(x, y, c, hi, kind) {
    x = Math.round(x); y = Math.round(y);
    const head = (cx, cy) => disc(cx, cy, 4.6, 3.4, (px, py, u, v) => u + v < -0.55 ? hi : c);
    part(() => {
      head(x, y);
      box(x + 3, y - 14, 2, 14, c);
      if (kind) {
        head(x + 12, y - 3);
        box(x + 15, y - 17, 2, 14, c);
        for (let i = 0; i < 13; i++) { box(x + 3 + i, y - 14 - Math.round(i / 4), 1, 3, c); set(x + 3 + i, y - 14 - Math.round(i / 4), hi); }
      } else {
        box(x + 5, y - 13, 2, 3, c); box(x + 6, y - 11, 2, 3, c); box(x + 7, y - 9, 2, 5, c); set(x + 5, y - 13, hi);
      }
    });
  }

  const STEEL = ramp("0a0812 15121f 221e30 332e44 49425e 665e7e 8c84a4 bcb6d0");
  const PAPER = ramp("8c8098 aca2b4 cac2ce e2dce0 f2eee8 fcf9f2 ffffff");
  const BRASS = ramp("6a4406 9c6c0e cc9a1c eec23c ffe478 fff6c0");
  const INK = hx("#251a38"), STAFF = hx("#8a829e");

  // ページの上端と下端のたわみ（のど側 u=0 から外側 u=1）
  const topY = u => 42 - 13 * Math.sin(Math.PI * Math.min(1, u * 0.82)) + u * 2;
  const botY = u => 101 - 10 * Math.sin(Math.PI * Math.min(1, u * 0.86)) - u * 2;
  const pageX = (side, u) => 82 + side * u * 60;

  const desk = bake(() => {
    poly([[26, 38], [138, 38], [142, 104], [22, 104]], (x, y) => tone(STEEL, 0.4 - (x - 22) * 0.0016 - (y - 38) * 0.002 + ((x + y) % 9 === 0 ? 0.06 : 0), x, y));
    line(27, 39, 137, 39, STEEL[6], 1);
  });

  const pages = bake(() => {
    for (const side of [-1, 1]) {
      // 重なったページの厚み
      for (const [off, v] of [[5, 0.3], [3, 0.62]]) {
        for (let i = 0; i <= 60; i++) {
          const u = i / 60, x = pageX(side, u) + (u > 0.9 ? side * off * 0.5 : 0);
          box(x, Math.round(botY(u)) - 2, 1, off + 2, tone(PAPER, v, i, off, 0));
        }
      }
      for (let i = 0; i <= 60; i++) {
        const u = i / 60, x = pageX(side, u), a = Math.round(topY(u)), b = Math.round(botY(u));
        for (let y = a; y <= b; y++) {
          let v = (side < 0 ? 0.86 : 0.8) - (u < 0.16 ? (0.16 - u) * 2.6 : 0) + Math.cos(u * 2.6) * 0.04 - (y - a) / (b - a) * 0.06;
          if (u > 0.975) v -= 0.2;
          if (y === a) v += 0.14;
          set(x, y, tone(PAPER, v, x, y, 0.35));
        }
      }
    }
    box(82, 42, 1, 60, PAPER[1]);
  }, hx("#3c3050"));

  // 五線と音符
  const NOTE_AT = [];
  const STAVES = [0.2, 0.47, 0.74];
  const staffY = (u, s, k) => Math.round(topY(u) + (botY(u) - topY(u)) * STAVES[s] - 5 + k * 3);
  const score = bake(() => {
    for (const side of [-1, 1]) {
      for (let s = 0; s < 3; s++) {
        for (let i = 5; i <= 55; i++) {
          const u = side < 0 ? 1 - i / 60 : i / 60;
          for (let k = 0; k < 5; k++) dot(pageX(side, u), staffY(u, s, k), STAFF);
        }
      }
    }
  }, 0);
  const clefs = bake(() => {
    for (let s = 0; s < 3; s++) {
      // ト音記号
      const u = 0.86, x = Math.round(pageX(-1, u)), y = staffY(u, s, 2);
      path([[x + 1, y + 1], [x - 1, y], [x, y - 2], [x + 3, y - 1], [x + 3, y + 2], [x, y + 4], [x - 3, y + 2], [x - 3, y - 1], [x + 2, y - 6], [x + 2, y - 9], [x, y - 8], [x, y - 4], [x + 2, y + 6], [x + 1, y + 8], [x - 1, y + 7]], INK, 1);
      box(x - 1, y + 7, 2, 2, INK);
    }
  }, 0);
  {
    const LEFT = [0.72, 0.58, 0.44, 0.3, 0.18], RIGHT = [0.16, 0.3, 0.46, 0.62, 0.78];
    for (const side of [-1, 1]) {
      for (let s = 0; s < 3; s++) {
        const list = side < 0 ? LEFT : RIGHT;
        for (let j = 0; j < 5; j++) {
          const u = list[j], step = (j * 3 + s * 5 + (side > 0 ? 2 : 0)) % 7;
          NOTE_AT.push({ x: Math.round(pageX(side, u)), y: staffY(u, s, 0) + 2 + Math.round(step * 1.5), top: staffY(u, s, 0), beam: j === 1 || j === 2, j });
        }
      }
    }
  }
  function drawNote(n, c) {
    const { x, y } = n, up = y > n.top + 5;
    box(x - 2, y - 1, 4, 3, c); box(x - 1, y - 2, 3, 1, c); box(x - 1, y + 2, 2, 1, c);
    if (up) box(x + 2, y - 10, 1, 10, c); else box(x - 2, y + 1, 1, 10, c);
    if (!n.beam && n.j === 4) { const e = up ? y - 10 : y + 10, sx = up ? x + 2 : x - 2; line(sx, e, sx + 3, e + (up ? 4 : -4), c, 1); }
  }
  const notes = bake(() => {
    for (const n of NOTE_AT) drawNote(n, INK);
    for (const side of [-1, 1]) {
      for (let s = 0; s < 3; s++) {
        const u = side < 0 ? 0.08 : 0.9;
        box(pageX(side, u), staffY(u, s, 0), 1, 13, INK);
      }
    }
  }, 0);

  const stand = bake(() => {
    // 支柱
    rod(82, 106, 82, 128, 3.2, 3.2, STEEL, 1);
    rod(82, 126, 82, 142, 4.4, 4.4, STEEL, 1);
    box(76, 124, 13, 5, STEEL[4]); box(76, 124, 13, 1, STEEL[7]);
    rod(88, 127, 95, 127, 1.6, 1.6, STEEL, 0.8);
    disc(97, 127, 4, 4, (x, y, u, v) => tone(BRASS, 0.55 - 0.34 * u - 0.36 * v, x, y));
    // 三脚
    for (const [x, y] of [[48, 152], [116, 152], [82, 154]]) {
      rod(82, 140, x, y - 1, 2.8, 2.2, STEEL, 1);
      disc(x, y, 4, 2.6, (px, py, u, v) => tone(STEEL, 0.45 - 0.3 * u - 0.4 * v, px, py));
    }
    rod(82, 148, 66, 146, 1.2, 1.2, STEEL, 0.6); rod(82, 148, 98, 146, 1.2, 1.2, STEEL, 0.6);
    disc(82, 140, 6, 5, (x, y, u, v) => tone(STEEL, 0.5 - 0.3 * u - 0.38 * v, x, y));
    box(78, 104, 9, 5, STEEL[3]);
  });

  const ledge = bake(() => {
    for (let y = 99; y <= 108; y++) {
      for (let x = 18; x <= 146; x++) {
        if ((x === 18 || x === 146) && (y === 99 || y === 108)) continue;
        const v = y === 99 ? 0.9 : y === 100 ? 0.66 : y < 103 ? 0.48 : y === 103 ? 0.18 : 0.34 - (x - 18) * 0.0012;
        set(x, y, tone(STEEL, v, x, y, 0.35));
      }
    }
    box(22, 105, 30, 1, STEEL[6]);
    for (const x of [20, 142]) { box(x, 95, 3, 5, STEEL[4]); box(x, 95, 3, 1, STEEL[7]); }
  });

  // 風でめくれる右上の角
  function corner(k) {
    const size = 9 + k * 9, x1 = pageX(1, 1), y1 = Math.round(topY(1));
    const a = [x1 - size, Math.round(topY(1 - size / 60))], b = [x1, y1 + size], f = [x1 - size * 0.72, y1 + size * 0.78 - k * 2];
    poly([a, [x1 + 1, y1 - 1], b], (x, y) => tone(STEEL, 0.4 - (x - 22) * 0.0016, x, y));
    part(() => {
      poly([a, b, f], (x, y) => tone(PAPER, 0.5 + ((x - f[0]) + (y - f[1])) / (size * 2.4) + 0.1, x, y, 0.35));
      line(a[0], a[1], f[0], f[1], PAPER[6], 1);
      line(a[0], a[1], b[0], b[1], PAPER[1], 1);
    }, hx("#3c3050"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    put(desk);
    put(stand);
    put(pages);
    put(score);
    put(clefs);
    put(notes);
    // 左から右へ音符が順に光る
    const order = (t / 1.6) | 0;
    for (let i = 0; i < NOTE_AT.length; i++) {
      if (i !== order % 30 && i !== (order + 15) % 30) continue;
      const n = NOTE_AT[i];
      part(() => drawNote(n, hx("#f08a10")), hx("#ffe478"));
    }
    // そよ風に揺れる紙の端
    const flutter = 0.5 - 0.5 * Math.cos(a * 2) + 0.12 * Math.sin(a * 6);
    corner(clamp(flutter, 0, 1));
    put(ledge);
    part(() => {
      // 左ページの端の揺れ
      for (let y = Math.round(topY(1)) + 2; y <= botY(1) - 1; y++) {
        const w = Math.round(2.2 + 2 * Math.sin((y - topY(1)) * 0.12 - a * 3) * Math.sin(Math.PI * (y - topY(1)) / (botY(1) - topY(1))));
        box(23 - w, y, w, 1, PAPER[w > 2 ? 5 : 3]);
      }
    }, hx("#3c3050"));
    const NOTES = [[34, 34, "#ff70a0", "#ffd0e0", 1, 0], [96, 32, "#58c0f8", "#d0f0ff", 0, 16], [128, 34, "#ffc830", "#fff0a8", 0, 32]];
    for (const n of NOTES) {
      const q = (t - n[5] + 48) % 48;
      if (q < 30) note(n[0] + Math.sin(q * 0.22) * 5, n[1] + 10 - q * 0.45, hx(n[2]), hx(n[3]), n[4]);
    }
    const white = hx("#ffffff"), gold = hx("#ffe478"), rim = hx("#8a5a08");
    twinkle(t, 7, 150 - 4, 66, 6, white, gold, rim);
    twinkle(t, 23, 20, 120, 5, white, gold, rim);
    twinkle(t, 39, 64, 24, 6, white, gold, rim);
    return show();
  };
})();
return inst_music_stand_sheet_hi;
}
]);
