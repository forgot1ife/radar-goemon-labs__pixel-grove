window.pixelBatch("9821-hi",[
function(){
const fx_coin_shower_hi = (() => {
  // 降り注ぐ金貨　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // エフェクトは部品ごとの色付き輪郭だけにする
  outer = false;
  // 四方に伸びるきらめき
  function sparkle(x, y, r, c, edge) {
    if (r < 1) return;
    const cx = Math.round(x) + 0.5, cy = Math.round(y) + 0.5, w = Math.max(0.9, r * 0.24);
    part(() => {
      poly([[cx - r - 0.5, cy], [cx - w, cy - w], [cx, cy - r - 0.5], [cx + w, cy - w], [cx + r + 0.5, cy], [cx + w, cy + w], [cx, cy + r + 0.5], [cx - w, cy + w]], c);
      rect(cx - r * 0.5, cy, Math.round(r), 1, c);
      rect(cx, cy - r * 0.5, 1, Math.round(r), c);
      ell(cx, cy, w, w, C("#ffffff"));
    }, edge);
  }
  const TWINKLE = [1, 2, 3, 5, 5, 4, 2, 1];
  function twinkle(t, at, x, y, size, c, edge) {
    const v = (t - at + 48) % 48;
    if (v < 8) sparkle(x, y, TWINKLE[v] * size, c, edge);
  }
  const GOLD = ramp("8a4306 bc700a de940f f7b71c ffd535 ffe96a fffbd0");
  const RIM = ramp("5e2c05 8f4e08 bd760c e09c16 ffc83a");
  const EDGE = C("#5a2806");
  const EMB = [[0, -1], [0.28, -0.32], [0.95, -0.31], [0.43, 0.14], [0.62, 0.84], [0, 0.42], [-0.62, 0.84], [-0.43, 0.14], [-0.95, -0.31], [-0.28, -0.32]];
  function coin(cx, cy, r, th) {
    const c = Math.cos(th), s = Math.sin(th);
    const w = Math.max(2.4, r * Math.abs(c)), depth = Math.round(Math.abs(s) * r * 0.3);
    const dir = s * c >= 0 ? 1 : -1;
    part(() => {
      // 側面のギザ
      for (let k = depth; k >= 1; k--) {
        ell(cx + k * dir, cy, w, r, (x, y) => tone(RIM, (y % 3 === 0 ? 0.22 : 0.68) - (y + 0.5 - cy) / r * 0.3, x, y));
      }
      ell(cx, cy, w, r, face(cx - w, cy - r, cx + w * 0.7, cy + r * 0.7, GOLD, 1, 0.28));
      if (w < r * 0.34) {
        rect(cx - 1, cy - r * 0.62, 2, Math.round(r * 1.24), GOLD[GOLD.length - 2]);
        return;
      }
      const iw = w * 0.72, ih = r * 0.72, sx = w / r, k = r * 0.52;
      ell(cx, cy, iw + 1.2, ih + 1.2, face(cx - iw, cy - ih, cx + iw, cy + ih, GOLD, 0.14, 0.98));
      ell(cx, cy, iw, ih, face(cx - iw, cy - ih, cx + iw, cy + ih, GOLD, 0.4, 0.74, 0.07));
      const star = (ox, oy) => EMB.map(p => [cx + ox + p[0] * k * sx, cy + oy + p[1] * k]);
      poly(star(1.3, 1.5), GOLD[3]);
      poly(star(0, 0), face(cx - k, cy - k, cx + k * 0.6, cy + k * 0.6, GOLD, 1, 0.6));
      // 回転にあわせて面を走る光沢
      const run = ((th / Math.PI) % 1 + 1) % 1, gx = (run * 2.8 - 1.4) * w;
      for (let y = Math.floor(cy - r); y <= cy + r; y++) {
        const v = (y + 0.5 - cy) / r;
        if (Math.abs(v) >= 0.92) continue;
        const half = w * Math.sqrt(1 - v * v) - 1.2, x = Math.round(cx + gx - v * w * 0.4);
        for (let i = 0; i < 4; i++) {
          if (i !== 2 && Math.abs(x + i + 0.5 - cx) < half) put(x + i, y, GOLD[GOLD.length - (i === 1 ? 1 : 3)]);
        }
      }
      for (let a = 0; a < 16; a++) {
        const q = a * TAU / 16;
        dot(cx + Math.cos(q) * w * 0.87 - 0.5, cy + Math.sin(q) * r * 0.87 - 0.5, q > 0.4 && q < 3.2 ? GOLD[5] : GOLD[GOLD.length - 1]);
      }
    }, EDGE);
  }
  // [x, 落下位相, 半径, 回転位相]（小さい順＝奥から）
  const COINS = [[124, 7, 11, 0.4], [74, 15, 11, 0.9], [62, 40, 12, 0.3], [133, 32, 14, 0.8], [46, 28, 14, 0.15], [90, 39, 15, 0.65], [34, 2, 17, 0], [104, 12, 18, 0.55]];
  function draw(t) {
    for (const [x, ph, r, spin] of COINS) {
      const u = ((t + ph) % 48) / 48, y = 31 + u * 104;
      if (u > 0.93) {
        sparkle(x, y, 13 - (u - 0.93) * 120, C("#ffe45c"), C("#9a560a"));
        continue;
      }
      const rr = u < 0.09 ? r * (0.45 + u * 6) : r;
      if (u > 0.16) {
        const k = (t + ph) % 8 < 4;
        sparkle(x - r * 0.4, y - rr - (k ? 9 : 11), k ? 4 : 3, C("#ffe45c"), C("#a8640a"));
        part(() => ell(x + r * 0.35, y - rr - (k ? 7 : 6), 1.8, 1.8, C("#fff1a0")), C("#a8640a"));
      }
      coin(x, y, rr, ((t % 24) / 24 + spin) * TAU);
    }
    const E = C("#9a5a0c"), c = C("#fff3a0");
    twinkle(t, 0, 24, 66, 2, c, E);
    twinkle(t, 11, 140, 70, 2, c, E);
    twinkle(t, 20, 68, 24, 1.6, c, E);
    twinkle(t, 28, 66, 118, 2, c, E);
    twinkle(t, 37, 142, 124, 1.6, c, E);
    twinkle(t, 42, 24, 126, 1.8, c, E);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return fx_coin_shower_hi;
},
function(){
const fx_star_burst_yellow_hi = (() => {
  // 黄色い星弾け　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // エフェクトは部品ごとの色付き輪郭だけにする
  outer = false;
  // 四方に伸びるきらめき
  function sparkle(x, y, r, c, edge) {
    if (r < 1) return;
    const cx = Math.round(x) + 0.5, cy = Math.round(y) + 0.5, w = Math.max(0.9, r * 0.24);
    part(() => {
      poly([[cx - r - 0.5, cy], [cx - w, cy - w], [cx, cy - r - 0.5], [cx + w, cy - w], [cx + r + 0.5, cy], [cx + w, cy + w], [cx, cy + r + 0.5], [cx - w, cy + w]], c);
      rect(cx - r * 0.5, cy, Math.round(r), 1, c);
      rect(cx, cy - r * 0.5, 1, Math.round(r), c);
      ell(cx, cy, w, w, C("#ffffff"));
    }, edge);
  }
  const TWINKLE = [1, 2, 3, 5, 5, 4, 2, 1];
  function twinkle(t, at, x, y, size, c, edge) {
    const v = (t - at + 48) % 48;
    if (v < 8) sparkle(x, y, TWINKLE[v] * size, c, edge);
  }
  // 稜線で明暗が分かれる立体的な五芒星
  function star5(cx, cy, R, a, r, edge) {
    if (R < 2.5) return;
    const at = (ang, d) => [cx + Math.cos(ang) * d, cy + Math.sin(ang) * d];
    const p = [];
    for (let i = 0; i < 10; i++) p.push(at(a - Math.PI / 2 + i * Math.PI / 5, i % 2 ? R * 0.52 : R));
    part(() => {
      poly(p, r[r.length >> 1]);
      for (let i = 0; i < 10; i++) {
        const axis = a - Math.PI / 2 + Math.floor((i + 1) / 2) * TAU / 5;
        const normal = axis + (i % 2 ? -1.35 : 1.35);
        const base = 0.56 + 0.34 * Math.cos(normal + 2.2);
        poly([[cx, cy], p[i], p[(i + 1) % 10]], (x, y) => {
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / R;
          return tone(r, base + (0.45 - d) * 0.3, x, y);
        });
      }
      if (R >= 8) {
        for (let k = 0; k < 5; k++) {
          const tip = at(a - Math.PI / 2 + k * TAU / 5, R * 0.62);
          if (tip[1] < cy + R * 0.2) line(cx - 0.5, cy - 0.5, tip[0] - 0.5, tip[1] - 0.5, r[r.length - 3]);
        }
        ell(cx - R * 0.2, cy - R * 0.22, R * 0.17, R * 0.12, r[r.length - 1]);
        ell(cx - R * 0.2, cy - R * 0.22, R * 0.08, R * 0.06, C("#ffffff"));
      }
    }, edge);
  }
  const GOLDSTAR = ramp("b85a08 e8870c ffb417 ffd42c ffe85a fff6a8 fffde0");
  const EDGE = C("#7a3804");
  const CX = 82, CY = 83;
  function ring(u0, off, n, base, R) {
    const u = ((u0 + off) % 24) / 24;
    const ease = 1 - (1 - u) * (1 - u);
    const grow = u < 0.3 ? 0.4 + u * 2 : 1 - Math.max(0, u - 0.66) * 2.5;

    for (let k = 0; k < n; k++) {
      const q = base + k * TAU / n + u * 0.24 + [0.16, -0.12, 0.05, -0.19, 0.12, -0.04][k];
      const d = 17 + ease * 44 * [1, 0.86, 0.96, 0.82, 1, 0.9][(k + n + off) % 6];
      const x = CX + Math.cos(q) * d, y = CY + Math.sin(q) * d;
      // 尾を引く光の粒
      for (let j = 1; j <= 3; j++) {
        const back = d - R * grow - j * 5;
        if (back < 20 || u > 0.8) continue;
        const a = q - j * 0.018, s = j === 1 ? 3 : 2;
        part(() => rect(CX + Math.cos(a) * back - 1, CY + Math.sin(a) * back - 1, s, s, C(j === 1 ? "#fff6b0" : "#ffd23a")), C("#c47a0a"));
      }
      star5(x, y, R * grow, u * TAU * 0.4 + k * 0.7, GOLDSTAR, EDGE);
    }
  }
  function draw(t) {
    const u0 = (t + 10) % 24;
    if (u0 < 9) {
      const r0 = 18 + u0 * 5.4, len = 25 - u0 * 2.3;
      for (let k = 0; k < 12; k++) {
        const q = k * TAU / 12 + TAU / 24, w = 2.6 / r0;
        const at = (d, o) => [CX + Math.cos(q + o) * d, CY + Math.sin(q + o) * d];
        part(() => poly([at(r0, -w), at(r0 + len * (k % 2 ? 1 : 0.7), 0), at(r0, w)], (x, y) => (Math.hypot(x - CX, y - CY) < r0 + len * 0.4 ? C("#ffffff") : C("#ffec7a"))), C("#d08c10"));
      }
    }
    if (u0 < 7) {
      const rr = 26 + u0 * 6;
      for (let k = 0; k < 40; k++) {
        const q = k * TAU / 40 + u0 * 0.05;
        if (k % 5 > 1) continue;
        part(() => ell(CX + Math.cos(q) * rr, CY + Math.sin(q) * rr, 2.6 - u0 * 0.22, 2.6 - u0 * 0.22, C("#fff3a0")), C("#d89a14"));
      }
    }
    ring(u0, 12, 6, -TAU / 12, 10.5);
    ring(u0, 0, 6, -TAU / 4 + TAU / 7, 15.5);
    const pop = u0 < 5 ? 19 + u0 * 3 : u0 < 9 ? 31 - (u0 - 4) * 1.7 : 22.5 + Math.sin((u0 - 9) / 15 * TAU) * 2.5;
    star5(CX, CY + 1, pop, Math.sin(t / 48 * TAU) * 0.22, GOLDSTAR, EDGE);
    const E = C("#a8640a"), c = C("#fff3a0");
    twinkle(t, 2, 22, 24, 2, c, E);
    twinkle(t, 14, 141, 35, 2.2, c, E);
    twinkle(t, 26, 27, 136, 2.2, c, E);
    twinkle(t, 38, 138, 133, 2, c, E);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return fx_star_burst_yellow_hi;
},
function(){
const fx_sleep_bubble_hi = (() => {
  // ふくらむ鼻ちょうちん　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // エフェクトは部品ごとの色付き輪郭だけにする
  outer = false;
  // 四方に伸びるきらめき
  function sparkle(x, y, r, c, edge) {
    if (r < 1) return;
    const cx = Math.round(x) + 0.5, cy = Math.round(y) + 0.5, w = Math.max(0.9, r * 0.24);
    part(() => {
      poly([[cx - r - 0.5, cy], [cx - w, cy - w], [cx, cy - r - 0.5], [cx + w, cy - w], [cx + r + 0.5, cy], [cx + w, cy + w], [cx, cy + r + 0.5], [cx - w, cy + w]], c);
      rect(cx - r * 0.5, cy, Math.round(r), 1, c);
      rect(cx, cy - r * 0.5, 1, Math.round(r), c);
      ell(cx, cy, w, w, C("#ffffff"));
    }, edge);
  }
  const TWINKLE = [1, 2, 3, 5, 5, 4, 2, 1];
  function twinkle(t, at, x, y, size, c, edge) {
    const v = (t - at + 48) % 48;
    if (v < 8) sparkle(x, y, TWINKLE[v] * size, c, edge);
  }
  const SKIN = ramp("5aa9e4 7cc6f2 9ddaf9 b9e9fd d3f3ff e9faff fbffff");
  const RIMC = ramp("24619f 2f7cbf 439ad8 62b5ea 86cff6");
  const WHITE = C("#ffffff"), DEEP = C("#1f4f8a");
  function bubble(cx, cy, rx, ry, sway) {
    part(() => {
      // 鼻先につながる首
      rod(23, 144, cx - rx * 0.6, cy + ry * 0.6, 2.5, SKIN, 10);
      ell(cx, cy, rx, ry, (x, y) => {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, d = Math.sqrt(u * u + v * v);
        const side = (u * 0.6 + v * 0.8) / (d || 1), a = Math.atan2(v, u);
        if (d > 0.935) return tone(RIMC, 0.55 - side * 0.45, x, y);
        if (d > 0.86) return tone(SKIN, 0.22 - side * 0.14, x, y);
        // 虹色の薄膜
        const film = noise(x * 0.07 + sway, y * 0.07);
        if (d > 0.68 && d < 0.86 && a > -1.35 && a < -0.2 && film + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.35 > 0.5) return film > 0.66 ? C("#f6daf8") : C("#d2f8ea");
        if (d > 0.7 && d < 0.83 && a > 0.2 && a < 1.5) return (a > 0.38 && a < 1.3 && d > 0.73 && d < 0.8) ? WHITE : C("#effcff");
        const l = 0.5 + d * -0.04 + (d < 0.5 ? 0.36 - d * 0.4 : 0) - v * 0.18 - (d > 0.5 ? (d - 0.5) * (0.35 + side * 0.5) : 0);
        return tone(SKIN, l + (noise(x * 0.09, y * 0.09 + sway) - 0.5) * 0.14, x, y);
      });
      const hl = (ox, oy, a, b, ang, col) => {
        const p = [], ca = Math.cos(ang), sa = Math.sin(ang);
        for (let i = 0; i < 20; i++) {
          const q = i * TAU / 20, px = Math.cos(q) * a, py = Math.sin(q) * b;
          p.push([cx + ox + px * ca - py * sa, cy + oy + px * sa + py * ca]);
        }
        poly(p, col);
      };
      hl(-rx * 0.42, -ry * 0.47, rx * 0.25, ry * 0.14, -0.62, C("#dff7ff"));
      hl(-rx * 0.43, -ry * 0.48, rx * 0.21, ry * 0.11, -0.62, WHITE);
      hl(-rx * 0.66, -ry * 0.14, rx * 0.055, ry * 0.11, 0.25, WHITE);
      hl(-rx * 0.08, -ry * 0.69, rx * 0.055, ry * 0.045, 0, WHITE);
      ell(cx + rx * 0.38, cy + ry * 0.5, 2.4, 2.4, WHITE);
      line(24, 142, 31, 135, WHITE, 2);
    }, DEEP);
  }
  function zed(x, y, s) {
    const th = Math.max(3, Math.round(s * 0.3));
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    part(() => {
      const c = (i, j) => (j - y < th * 0.5 ? WHITE : j - y < s * 0.55 ? C("#e6e9ff") : j - y < s - th * 0.5 ? C("#c9cffb") : C("#a9b0ee"));
      rect(x, y, s, th, c);
      rect(x, y + s - th, s, th, c);
      poly([[x + s - th * 1.5, y + th], [x + s, y + th], [x + th * 1.5, y + s - th], [x, y + s - th]], c);
    }, C("#3a4490"));
  }
  function draw(t) {
    const b = (1 - Math.cos(t / 48 * TAU)) / 2;
    const r = 39 + 14 * b, wob = Math.sin(t / 16 * TAU) * 1.1;
    const cx = 27 + 0.74 * (r + 8), cy = 141 - 0.68 * (r + 8);
    bubble(cx, cy, r + wob, r - wob, t / 48 < 0.5 ? t / 48 : 1 - t / 48);
    // 小さな連れ泡
    for (const [x, y, sr, ph] of [[24, 95, 6, 0], [125, 131, 7, 20], [44, 58, 4, 33]]) {
      const yy = y + Math.sin((t + ph) / 48 * TAU) * 4;
      part(() => {
        ell(x, yy, sr, sr, ball(x, yy, sr + 1, sr + 1, SKIN));
        rect(x - sr * 0.5, yy - sr * 0.55, 2, 2, WHITE);
      }, C("#2f6fae"));
    }
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16 + 8) % 48) / 48;
      const x = 102 + u * 30 + Math.sin(u * TAU) * 4, y = 62 - u * 47, s = 8 + u * 11;
      if (u > 0.9) sparkle(x + 8, y + 8, 7 - (u - 0.9) * 50, C("#e6e9ff"), C("#3a4490"));
      else zed(x, y, u < 0.08 ? 5 + u * 40 : s);
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return fx_sleep_bubble_hi;
},
function(){
const fx_dizzy_stars_hi = (() => {
  // 気絶の回転星　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // エフェクトは部品ごとの色付き輪郭だけにする
  outer = false;
  // 四方に伸びるきらめき
  function sparkle(x, y, r, c, edge) {
    if (r < 1) return;
    const cx = Math.round(x) + 0.5, cy = Math.round(y) + 0.5, w = Math.max(0.9, r * 0.24);
    part(() => {
      poly([[cx - r - 0.5, cy], [cx - w, cy - w], [cx, cy - r - 0.5], [cx + w, cy - w], [cx + r + 0.5, cy], [cx + w, cy + w], [cx, cy + r + 0.5], [cx - w, cy + w]], c);
      rect(cx - r * 0.5, cy, Math.round(r), 1, c);
      rect(cx, cy - r * 0.5, 1, Math.round(r), c);
      ell(cx, cy, w, w, C("#ffffff"));
    }, edge);
  }
  const TWINKLE = [1, 2, 3, 5, 5, 4, 2, 1];
  function twinkle(t, at, x, y, size, c, edge) {
    const v = (t - at + 48) % 48;
    if (v < 8) sparkle(x, y, TWINKLE[v] * size, c, edge);
  }
  // 稜線で明暗が分かれる立体的な五芒星
  function star5(cx, cy, R, a, r, edge) {
    if (R < 2.5) return;
    const at = (ang, d) => [cx + Math.cos(ang) * d, cy + Math.sin(ang) * d];
    const p = [];
    for (let i = 0; i < 10; i++) p.push(at(a - Math.PI / 2 + i * Math.PI / 5, i % 2 ? R * 0.52 : R));
    part(() => {
      poly(p, r[r.length >> 1]);
      for (let i = 0; i < 10; i++) {
        const axis = a - Math.PI / 2 + Math.floor((i + 1) / 2) * TAU / 5;
        const normal = axis + (i % 2 ? -1.35 : 1.35);
        const base = 0.56 + 0.34 * Math.cos(normal + 2.2);
        poly([[cx, cy], p[i], p[(i + 1) % 10]], (x, y) => {
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / R;
          return tone(r, base + (0.45 - d) * 0.3, x, y);
        });
      }
      if (R >= 8) {
        for (let k = 0; k < 5; k++) {
          const tip = at(a - Math.PI / 2 + k * TAU / 5, R * 0.62);
          if (tip[1] < cy + R * 0.2) line(cx - 0.5, cy - 0.5, tip[0] - 0.5, tip[1] - 0.5, r[r.length - 3]);
        }
        ell(cx - R * 0.2, cy - R * 0.22, R * 0.17, R * 0.12, r[r.length - 1]);
        ell(cx - R * 0.2, cy - R * 0.22, R * 0.08, R * 0.06, C("#ffffff"));
      }
    }, edge);
  }
  const GOLDSTAR = ramp("b85a08 e8870c ffb417 ffd42c ffe85a fff6a8 fffde0");
  const BACK = ramp("904c08 b8700a d8900e f2ac18 ffc832 ffde5c fff0a0");
  const RCX = 82, RCY = 73, RX = 50, RY = 22;
  function orbit(from, to, thick, top, mid, low) {
    part(() => {
      for (const [dy, col, shrink] of [[1.5, low, 0], [0, mid, 0.2], [-1, top, 1.6]]) {
        for (let a = from; a <= to + 0.001; a += 0.03) {
          const r = Math.max(0.8, thick - shrink);
          ell(RCX + Math.cos(a) * RX, RCY + Math.sin(a) * RY + dy, r, r, col);
        }
      }
    }, C("#55589a"));
  }
  function hero(a, t) {
    const s = Math.sin(a), x = RCX + Math.cos(a) * RX, y = RCY + s * RY;
    // 軌道に残る光の尾
    for (let j = 5; j >= 1; j--) {
      const q = a - 0.34 - j * 0.14, r = 3.4 - j * 0.45;
      part(() => ell(RCX + Math.cos(q) * RX, RCY + Math.sin(q) * RY, r, r, C(j < 3 ? "#fff3a0" : "#ffd23a")), C("#b8780c"));
    }
    star5(x, y, 17 + s * 4, t * TAU / 120 + Math.cos(a) * 0.3, s < -0.2 ? BACK : GOLDSTAR, C("#6e3606"));
  }
  function swirl(t) {
    part(() => {
      const spin = -t / 24 * TAU;
      for (let i = 0; i <= 130; i++) {
        const u = i / 130, a = u * TAU * 2.2 + spin, r = 1.5 + u * 1.4;
        const x = RCX + Math.cos(a) * u * 22, y = 125 + Math.sin(a) * u * 15;
        ell(x, y, r, r, C(u < 0.3 ? "#ffffff" : u < 0.55 ? "#e4dcff" : u < 0.8 ? "#c3b0fa" : "#a08ae8"));
      }
    }, C("#43307e"));
  }
  function draw(t) {
    const angles = [0, 1, 2].map(k => t / 24 * TAU + k * TAU / 3 + 0.5);
    orbit(Math.PI, TAU, 3, C("#e6e8fc"), C("#c6c9f0"), C("#9a9ed6"));
    angles.filter(a => Math.sin(a) < 0).forEach(a => hero(a, t));
    swirl(t);
    orbit(0, Math.PI, 4.2, C("#ffffff"), C("#eef0ff"), C("#b4b8e8"));
    // 輪の上を流れるきらめき
    for (let k = 0; k < 2; k++) {
      const a = t / 48 * TAU * 2 + k * Math.PI + 1.9;
      if (Math.sin(a) > 0) rect(RCX + Math.cos(a) * RX - 3, RCY + Math.sin(a) * RY - 2, 6, 2, C("#fff7c0"));
    }
    angles.filter(a => Math.sin(a) >= 0).sort((a, b) => Math.sin(a) - Math.sin(b)).forEach(a => hero(a, t));
    const E = C("#5b4a9a"), c = C("#fff3a0");
    twinkle(t, 0, 27, 31, 2, c, E);
    twinkle(t, 9, 82, 24, 1.8, c, E);
    twinkle(t, 18, 138, 32, 2, c, E);
    twinkle(t, 28, 30, 119, 2, c, E);
    twinkle(t, 38, 135, 122, 2, c, E);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return fx_dizzy_stars_hi;
},
function(){
const fx_water_rings_hi = (() => {
  // 広がる水面波紋　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // エフェクトは部品ごとの色付き輪郭だけにする
  outer = false;
  // 四方に伸びるきらめき
  function sparkle(x, y, r, c, edge) {
    if (r < 1) return;
    const cx = Math.round(x) + 0.5, cy = Math.round(y) + 0.5, w = Math.max(0.9, r * 0.24);
    part(() => {
      poly([[cx - r - 0.5, cy], [cx - w, cy - w], [cx, cy - r - 0.5], [cx + w, cy - w], [cx + r + 0.5, cy], [cx + w, cy + w], [cx, cy + r + 0.5], [cx - w, cy + w]], c);
      rect(cx - r * 0.5, cy, Math.round(r), 1, c);
      rect(cx, cy - r * 0.5, 1, Math.round(r), c);
      ell(cx, cy, w, w, C("#ffffff"));
    }, edge);
  }
  const TWINKLE = [1, 2, 3, 5, 5, 4, 2, 1];
  function twinkle(t, at, x, y, size, c, edge) {
    const v = (t - at + 48) % 48;
    if (v < 8) sparkle(x, y, TWINKLE[v] * size, c, edge);
  }
  const WATER = ramp("1d5c9e 2679bd 369bd6 55bdea 82d8f6 b8ecfd e4f9ff ffffff");
  const DEEP = C("#174a82");
  const WX = 82, WY = 106;
  // 広がる波の盛り上がり（奥は細く、手前は下に影の厚み）
  function waves(list) {
    part(() => {
      for (let y = WY - 36; y <= WY + 38; y++) {
        for (let x = 9; x <= 155; x++) {
          const dx = x + 0.5 - WX, dy = y + 0.5 - WY;
          for (const w of list) {
            const u = dx / w.rx, v = dy / w.ry, rho = Math.sqrt(u * u + v * v);
            if (rho < 0.4) continue;
            const g = Math.sqrt(u * u / (w.rx * w.rx) + v * v / (w.ry * w.ry));
            const d = (rho - 1) * rho / g, th = w.th * (0.62 + 0.38 * Math.abs(u) / rho);
            if (d < -th || d > th) continue;
            if (w.cut && Math.sin(Math.atan2(v, u) * 9 + w.seed) < w.cut) continue;
            const q = d / th, lit = v < 0 ? 0.08 : -0.02;
            const l = q < -0.45 ? 0.42 : q < 0.05 ? 0.98 - lit : q < 0.5 ? 0.66 : 0.34 + lit;
            put(x, y, tone(WATER, l, x, y));
          }
        }
      }
    }, DEEP);
  }
  function drop(x, y, r, stretch) {
    part(() => {
      poly([[x, y - r * stretch], [x + r * 0.93, y - r * 0.35], [x - r * 0.93, y - r * 0.35]], face(x - r, y - r * stretch, x + r, y, WATER, 0.85, 0.5));
      ell(x, y, r, r, ball(x, y, r + 0.5, r + 0.5, WATER));
      if (r > 3) {
        ell(x - r * 0.36, y - r * 0.28, r * 0.24, r * 0.34, C("#ffffff"));
        rect(x + r * 0.2, y + r * 0.45, Math.round(r * 0.4), 1, C("#e4f9ff"));
      }
    }, DEEP);
  }
  function draw(t) {
    // 二重の波を24コマごとに送り出す
    const list = [];
    for (const born of [8, 14, 32, 38]) {
      const age = (t - born + 48) % 48;
      if (age >= 40) continue;
      const u = age / 40, e = 1 - (1 - u) * (1 - u), rx = 17 + e * 53;
      const second = born % 24 !== 8;
      list.push({ rx, ry: rx * 0.43, th: (second ? 3.6 : 5) * (1 - u * 0.68), cut: u > 0.72 ? (u - 0.72) * 5 - 0.8 : 0, seed: born });
    }
    const p = t % 24, hit = p - 8;
    // 中心の水面
    part(() => ell(WX, WY, 22, 9, (x, y) => {
      const u = (x - WX) / 22, v = (y - WY) / 9, d = Math.sqrt(u * u + v * v);
      const k = Math.sin(d * 13 - t / 24 * TAU * 2);
      return tone(WATER, 0.6 - u * 0.14 - v * 0.2 + k * 0.14, x, y);
    }), DEEP);
    waves(list);
    rect(WX - 15, WY - 3, 7, 1, C("#ffffff"));
    rect(WX + 8, WY + 4, 9, 1, C("#e4f9ff"));
    if (hit >= 0 && hit < 12) {
      const h = Math.sin(Math.min(1, (hit + 1) / 11) * Math.PI) * 34;
      const s = 1 - hit / 14;
      // 王冠状のしぶきと水柱
      part(() => {
        for (let k = -3; k <= 3; k++) {
          const bx = WX + k * (6 + hit * 0.7), tall = (12 - Math.abs(k) * 1.4) * s * Math.min(1, (hit + 1) / 3);
          const by = WY + 2 - (Math.abs(k) === 3 ? 2 : 0);
          poly([[bx - 4, by + 2], [bx + k * 1.6 - 1, by - tall], [bx + k * 1.6 + 1, by - tall], [bx + 4, by + 2]], face(bx - 4, by - tall, bx + 4, by, WATER, 1, 0.45));
        }
      }, DEEP);
      part(() => {
        poly([[WX - 9 * s, WY + 2], [WX - 3 * s, WY - h * 0.55], [WX - 2, WY - h], [WX + 2, WY - h], [WX + 3 * s, WY - h * 0.55], [WX + 9 * s, WY + 2]], tube(WX - 7, WX + 7, WATER));
        ell(WX, WY - h, 4.5 * s + 1, 4.5 * s + 1, ball(WX, WY - h, 6, 6, WATER));
        line(WX - 3, WY - h * 0.7, WX - 4, WY - 4, C("#ffffff"));
      }, DEEP);
      if (hit >= 5) drop(WX, WY - h - 9 - (hit - 5) * 1.5 + (hit - 5) * (hit - 5) * 0.6, 4, 1.5);
    }
    if (hit >= 0 && hit < 14) {
      for (const [vx, vy, r] of [[-3.4, -5.6, 3.6], [3.1, -6.2, 3.2], [-1.8, -7.4, 2.6], [2.2, -4.4, 2.8], [-4.4, -3.6, 2.2], [4.5, -3.9, 2.4]]) {
        const x = WX + vx * hit * 1.05, y = WY - 4 + vy * hit + 0.55 * hit * hit;
        if (y < WY + 6) drop(x, y, r * (1 - hit / 22), 1.3);
      }
    }
    if (p < 8) drop(WX, 24 + p * p * 1.55, 7, 1.9 + p * 0.06);
    else if (p >= 17) {
      const g = (p - 16) / 8;
      drop(WX, 24, 2 + g * 5, 1.1 + g * 0.8);
    }
    const E = C("#2679bd"), c = C("#e4f9ff");
    twinkle(t, 3, 34, 62, 1.8, c, E);
    twinkle(t, 19, 132, 56, 2, c, E);
    twinkle(t, 31, 44, 40, 1.4, c, E);
    twinkle(t, 41, 122, 34, 1.6, c, E);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return fx_water_rings_hi;
},
function(){
const fx_cherry_petals_hi = (() => {
  // 舞い散る桜吹雪　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // エフェクトは部品ごとの色付き輪郭だけにする
  outer = false;
  // 四方に伸びるきらめき
  function sparkle(x, y, r, c, edge) {
    if (r < 1) return;
    const cx = Math.round(x) + 0.5, cy = Math.round(y) + 0.5, w = Math.max(0.9, r * 0.24);
    part(() => {
      poly([[cx - r - 0.5, cy], [cx - w, cy - w], [cx, cy - r - 0.5], [cx + w, cy - w], [cx + r + 0.5, cy], [cx + w, cy + w], [cx, cy + r + 0.5], [cx - w, cy + w]], c);
      rect(cx - r * 0.5, cy, Math.round(r), 1, c);
      rect(cx, cy - r * 0.5, 1, Math.round(r), c);
      ell(cx, cy, w, w, C("#ffffff"));
    }, edge);
  }
  const TWINKLE = [1, 2, 3, 5, 5, 4, 2, 1];
  function twinkle(t, at, x, y, size, c, edge) {
    const v = (t - at + 48) % 48;
    if (v < 8) sparkle(x, y, TWINKLE[v] * size, c, edge);
  }
  const FRONT = ramp("d2578c e9749f f695b6 ffb3cc ffcddd ffe3ec fff5f8");
  const REVERSE = ramp("ab3a6c c24c7e d96592 ec80a8 f89cbd ffbcd3");
  const EDGE = C("#8c2656");
  const SHAPE = [[0, 1], [-0.28, 0.8], [-0.56, 0.44], [-0.74, 0.02], [-0.72, -0.4], [-0.54, -0.76], [-0.3, -0.96], [-0.14, -0.97], [0, -0.68], [0.14, -0.97], [0.3, -0.96], [0.54, -0.76], [0.72, -0.4], [0.74, 0.02], [0.56, 0.44], [0.28, 0.8]];
  function petal(cx, cy, size, ang, flip) {
    if (size < 2.5) return;
    const back = Math.cos(flip) < 0;
    const sx = size * Math.max(0.4, Math.abs(Math.cos(flip)));
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const at = (u, v) => [cx + u * sx * ca - v * size * sa, cy + u * sx * sa + v * size * ca];
    part(() => {
      poly(SHAPE.map(p => at(p[0], p[1])), (x, y) => {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const u = (dx * ca + dy * sa) / sx, v = (dy * ca - dx * sa) / size;
        // 付け根は濃く、先はほのかに白い
        let l = back ? 0.5 - v * 0.16 - u * 0.34 : 0.6 - v * 0.34 - u * 0.2;
        if (u * u * 1.8 + (v - 0.75) * (v - 0.75) < 0.16) l -= 0.34;
        if (Math.abs(Math.abs(u) - 0.52 - v * 0.08) < 0.09 && v < 0.2) l += u < 0 ? 0.16 : 0.07;
        return tone(back ? REVERSE : FRONT, l + (noise(x * 0.4, y * 0.4) - 0.5) * 0.07, x, y);
      });
      if (size > 11) {
        const vein = back ? REVERSE[REVERSE.length - 2] : FRONT[4];
        const a = at(0, 0.72), m = at(0.02, 0.1), b = at(0, -0.46);
        line(a[0], a[1], m[0], m[1], back ? REVERSE[3] : FRONT[1]);
        line(m[0], m[1], b[0], b[1], vein);
        for (const side of [-1, 1]) {
          const e = at(side * 0.34, -0.38), s = at(side * 0.06, 0.46);
          line(s[0], s[1], e[0], e[1], vein);
        }
        const h = at(-0.4, -0.52);
        ell(h[0], h[1], 1.6, 1.6, C(back ? "#ffd8e6" : "#ffffff"));
      }
    }, EDGE);
  }
  // [始点x, 始点y, 大きさ, 位相]
  const FAR = [[138, 22, 8, 5], [110, 58, 8, 25], [143, 70, 9, 41], [72, 22, 8, 15]];
  const NEAR = [[104, 30, 20, 0], [134, 40, 19, 10], [138, 56, 20, 29], [93, 29, 18, 20], [120, 34, 21, 38]];
  function flight(t, list) {
    for (const [x0, y0, size, ph] of list) {
      const u = ((t + ph) % 48) / 48, env = Math.min(1, u * 7, (1 - u) * 7);
      const x = x0 - u * 74 + Math.sin(u * TAU + ph) * 6, y = y0 + u * 74 + Math.sin(u * TAU * 2 + ph) * 4;
      petal(x, y, size * env, ph * 0.5 + u * TAU + Math.sin(u * TAU * 2) * 0.4, u * TAU * 2 + ph * 0.3);
    }
  }
  // 風に運ばれる花粉と小さな花片
  function breeze(t) {
    for (const [x0, y0, ph] of [[96, 30, 0], [134, 62, 13], [78, 54, 24], [128, 96, 35], [74, 88, 41]]) {
      const u = ((t + ph) % 48) / 48, r = 2.6 * Math.sin(u * Math.PI);
      if (r < 1) continue;
      const x = x0 - u * 56 + Math.sin(u * TAU * 2) * 3, y = y0 + u * 56;
      part(() => {
        ell(x, y, r, r * 0.8, C("#ffd0de"));
        dot(x - 1, y - 1, C("#ffffff"));
      }, C("#b8507c"));
    }
  }
  function draw(t) {
    breeze(t);
    flight(t, FAR);
    flight(t, NEAR);
    const E = C("#c24c7e"), c = C("#fff0f6");
    twinkle(t, 6, 30, 44, 1.6, c, E);
    twinkle(t, 22, 136, 120, 1.8, c, E);
    twinkle(t, 34, 60, 132, 1.4, c, E);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return fx_cherry_petals_hi;
},
function(){
const bld_red_roof_house_hi = (() => {
  // 赤い屋根の小さな家　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2e1a30");
  const GLASS = ramp("23508c 2f6fb0 449ad2 6ec2ea a8e2fa e2f8ff");
  const LAMP = ramp("b8601c e8922a ffb83c ffd45c ffe990 fff8d0");
  const LEAF = ramp("1d4a2c 2a6b33 3d8c36 5cad3c 85cb48 b6e466");
  const GRASS = ramp("2c5e2e 3f7f34 5a9f3a 7dbd42 a6d652 cdec72");
  const STONE = ramp("5c5870 77748a 9593a4 b4b3be d0d0d6 ececec");
  const WOOD = ramp("4a2018 6b3220 8c4a26 ac652e c9843c e4a655 f6c878");
  // 屋根瓦：下端の丸い瓦を段ごとに半枚ずらす
  function shingle(r, x0, y0, rh, tw, skew, v0, v1, H) {
    return (x, y) => {
      const yy = y - y0, row = Math.floor(yy / rh), fy = (yy - row * rh + 0.5) / rh;
      const ux = x - x0 - skew * yy + (row & 1) * tw / 2, col = Math.floor(ux / tw), fx = (ux - col * tw + 0.5) / tw;
      const s = fx * 2 - 1, low = 1 - s * s * 0.3;
      let l = v0 + (v1 - v0) * clamp(yy / H, 0, 1) + (hash(col, row) - 0.5) * 0.14;
      if (fy > low) l -= 0.36;
      else if (fy > low - 2.2 / rh) l += 0.17;
      else if (fy < 2 / rh) l -= 0.18;
      if (fx < 1.4 / tw) l -= 0.2;
      else if (fx < 3 / tw) l += 0.1;
      return tone(r, l, x, y);
    };
  }
  // 石積み・レンガ
  function blocks(r, mortar, x0, y0, bw, bh, v0, v1, span) {
    return (x, y) => {
      const row = Math.floor((y - y0) / bh), ox = x - x0 + (row & 1) * (bw >> 1), col = Math.floor(ox / bw);
      const fx = ox - col * bw, fy = y - y0 - row * bh;
      if (fx < 1 || fy < 1) return mortar;
      let l = v0 + (v1 - v0) * clamp((x - x0) / span, 0, 1) + (hash(col, row) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12;
      if (fy < 2 || fx < 2) l += 0.15;
      else if (fy > bh - 2 || fx > bw - 2) l -= 0.13;
      return tone(r, l, x, y);
    };
  }
  // 板張り（vert=縦板）
  function boards(r, vert, o, pw, v0, v1, o2, span) {
    return (x, y) => {
      const a = (vert ? x : y) - o, b = vert ? y : x, k = Math.floor(a / pw), f = a - k * pw;
      let l = v0 + (v1 - v0) * clamp((b - o2) / span, 0, 1) + (hash(k, 7) - 0.5) * 0.14 + (noise(b * 0.11 + k * 9.3, f * 0.75) - 0.5) * 0.3;
      if (f < 1) l -= 0.42;
      else if (f < 2) l += 0.14;
      else if (f > pw - 2) l -= 0.08;
      const knot = hash(k, 31) * 40;
      if (Math.abs(f - pw * 0.55) < 1.6 && Math.abs(((b + knot) % 41) - 20) < 2) l -= 0.24;
      return tone(r, l, x, y);
    };
  }
  // 窓。glow は灯りの明るさの増減（null なら昼の空色）
  function pane(x, y, w, h, trim, glow) {
    const g = glow === null ? GLASS : LAMP;
    part(() => {
      rect(x, y, w, h, (i, j) => tone(trim, i - x < 2 || j - y < 2 ? 0.95 : i - x >= w - 2 || j - y >= h - 2 ? 0.42 : 0.72, i, j));
      const ix = x + 3, iy = y + 3, iw = w - 6, ih = h - 6;
      rect(ix, iy, iw, ih, (i, j) => {
        const u = (i - ix) / iw, v = (j - iy) / ih;
        let l = glow === null ? 0.72 - v * 0.5 - u * 0.12 : 0.74 - Math.hypot(u - 0.5, v - 0.62) * 0.62 + glow;
        const d = (i - ix) + (j - iy);
        if (glow === null && (Math.abs(d - iw * 0.55) < 1.6 || Math.abs(d - iw * 0.55 - 5) < 0.8)) l = 0.96;
        if (i === ix || j === iy) l -= 0.24;
        return tone(g, l, i, j);
      });
      const mx = x + (w >> 1) - 1, my = y + (h >> 1) - 1;
      rect(mx, iy, 2, ih, (i, j) => tone(trim, i === mx ? 0.85 : 0.5, i, j));
      rect(ix, my, iw, 2, (i, j) => tone(trim, j === my ? 0.85 : 0.5, i, j));
    }, INK);
  }
  // 葉の茂み
  function bush(cx, cy, rx, ry, r, seed) {
    part(() => {
      ell(cx, cy, rx * 0.82, ry * 0.8, r[3]);
      const n = Math.round(rx * ry / 9);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + seed, q = Math.sqrt((i + 0.5) / n) * 0.86;
        const x = cx + Math.cos(a) * q * rx, y = cy + Math.sin(a) * q * ry, s = 2.6 + hash(i, seed) * 1.8;
        const light = 0.62 - (Math.cos(a) * q * 0.22 + Math.sin(a) * q * 0.4);
        ell(x, y, s, s * 0.85, (px, py) => tone(r, light + (px + py < x + y - 1 ? 0.2 : px + py > x + y + 2 ? -0.17 : 0), px, py));
      }
    }, C("#17331f"));
  }
  function flower(x, y, petal, heart) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      rect(x - 1, y - 3, 3, 7, petal);
      rect(x - 3, y - 1, 7, 3, petal);
      rect(x - 2, y - 2, 5, 5, petal);
      rect(x - 1, y - 1, 2, 2, heart);
      dot(x - 2, y - 2, C("#ffffff"));
    }, C("#6a1c3c"));
  }
  // 地面の台座（草の面と土の断面）
  function ground(cx, cy, rx, ry, top, soil) {
    part(() => {
      ell(cx, cy + 4, rx, ry, (x, y) => tone(soil, 0.55 - (x - cx) / rx * 0.22 + (hash(x >> 1, y >> 1) - 0.5) * 0.3, x, y));
      ell(cx, cy, rx, ry, (x, y) => tone(top, 0.66 - (x - cx) / rx * 0.18 - (y - cy) / ry * 0.12 + (noise(x * 0.35, y * 0.7) - 0.5) * 0.36, x, y));
    }, C("#24301f"));
  }
  // 草の束
  function tuft(x, y, sway, r) {
    part(() => {
      for (const [dx, h, lean] of [[-4, 6, -2], [-1, 10, 0], [2, 8, 2], [5, 5, 3]]) {
        poly([[x + dx - 1.5, y], [x + dx + lean + sway, y - h], [x + dx + 1.8, y]], (i, j) => tone(r, 0.88 - (j - y + h) / h * 0.45, i, j));
      }
    }, C("#1e3a22"));
  }
  // 立ちのぼる煙
  function smoke(t, x, y, rise, drift) {
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16) % 48) / 48, r = (3.4 + u * 5) * (u > 0.8 ? (1 - u) * 5 : 1) * Math.min(1, 0.5 + u * 3);
      if (r < 1.2) continue;
      const px = x + Math.sin(u * 5.2) * 4 + u * drift, py = y - u * rise;
      const S = ramp("a7a6c4 c3c3dc dedef0 f4f4fc ffffff");
      part(() => {
        ell(px, py, r, r * 0.9, ball(px, py, r + 0.6, r + 0.6, S));
        ell(px - r * 0.8, py + r * 0.35, r * 0.6, r * 0.55, ball(px - r * 0.8, py + r * 0.35, r * 0.7, r * 0.7, S));
      }, C("#56547a"));
    }
  }
  // 風になびく旗
  function flag(x, y, len, h, t, r, ph, dir = 1) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const q = i / len, a = q * 6 - t / 48 * TAU * 3 + ph;
        const dy = Math.sin(a) * 3.4 * q, hh = Math.round(h * (1 - q * 0.42));
        const l = 0.6 + Math.cos(a) * 0.3 * Math.min(1, q * 2.5);
        const top = Math.round(y + dy + (h - hh) / 2);
        for (let j = 0; j < hh; j++) put(x + i * dir, top + j, tone(r, l + (j < 2 ? 0.16 : j > hh - 3 ? -0.18 : 0), x + i, top + j));
      }
    }, C("#54102a"));
  }
  const ROOF = ramp("5e0f24 8a1830 b4222f d83a34 ee5a40 fa8455 ffb478");
  const WALL = ramp("a89ab0 c9bcc4 e4d8d2 f4ece0 fffaf0 ffffff");
  const BLUE = ramp("16306a 1f478f 2b66b6 3c8bd6 62b0ea 9ad6f8");
  const BRICK = ramp("5a2420 7e3428 a24a30 c2653c dc8650 eeaa70");
  const TRIM = ramp("6b4a48 9c7460 c8a884 ecd6ae fff2d4");
  let back = null, front = null;
  function house() {
    ground(82, 138, 70, 10, GRASS, ramp("3c2418 5c3a24 7c5232 9a6c42"));
    // 煙突
    part(() => {
      rect(112, 34, 17, 38, blocks(BRICK, C("#4c2028"), 112, 34, 8, 5, 0.75, 0.3, 17));
      rect(109, 29, 23, 7, (x, y) => tone(STONE, (y < 32 ? 0.82 : 0.48) - (x - 109) / 60, x, y));
      rect(115, 25, 11, 4, (x, y) => tone(BRICK, 0.45 - (x - 115) / 30, x, y));
    }, INK);
    // 右の壁
    part(() => {
      poly([[94, 82], [140, 78], [140, 134], [94, 140]], face(100, 78, 136, 134, WALL, 0.66, 0.4, 0.1));
      for (let x = 98; x < 140; x += 2) rect(x, 84, 2, 5, (i, j) => tone(WALL, 0.28 + (j - 84) * 0.03, i, j));
      poly([[94, 130], [140, 125], [140, 134], [94, 140]], blocks(STONE, C("#514a66"), 94, 124, 11, 6, 0.55, 0.3, 46));
    }, INK);
    // 正面の壁
    part(() => {
      poly([[28, 84], [61, 50], [94, 84], [94, 140], [28, 140]], face(30, 56, 94, 140, WALL, 1, 0.66, 0.09));
      for (let i = 0; i < 16; i++) {
        const x = 31 + Math.floor(hash(i, 4) * 56), y = 82 + Math.floor(hash(4, i) * 46);
        rect(x, y, 4, 1, WALL[9]);
      }
      rect(28, 130, 66, 10, blocks(STONE, C("#514a66"), 28, 130, 12, 5, 0.85, 0.48, 66));
    }, INK);
    // 正面の木組み
    part(() => {
      rect(28, 84, 5, 46, boards(WOOD, true, 28, 5, 0.75, 0.6, 84, 46));
      rect(89, 82, 5, 48, boards(WOOD, true, 89, 5, 0.55, 0.4, 82, 48));
      rect(33, 84, 56, 4, boards(WOOD, false, 84, 4, 0.72, 0.5, 33, 56));
    }, INK);
    // 右の屋根面
    part(() => poly([[61, 38], [118, 35], [155, 84], [99, 90]], shingle(ROOF, 61, 36, 9, 11, 0.76, 0.76, 0.48, 54)), INK);
    part(() => {
      rod(60, 38, 119, 35, 3.4, ROOF);
      poly([[98, 87], [155, 81], [155, 85], [99, 92]], face(98, 81, 155, 92, TRIM, 0.75, 0.35));
    }, INK);
    // 正面の破風
    part(() => {
      poly([[18, 84], [61, 36], [61, 47], [25, 88]], face(18, 84, 61, 40, ROOF, 0.74, 0.92, 0.08));
      poly([[61, 36], [104, 86], [97, 91], [61, 47]], face(61, 36, 104, 88, ROOF, 0.68, 0.4, 0.08));
      for (let i = 1; i < 7; i++) {
        line(18 + i * 6.1, 84 - i * 6.9, 25 + i * 5.2, 88 - i * 5.9, ROOF[3]);
        line(61 + i * 6.1, 36 + i * 7.1, 61 + i * 5.2, 47 + i * 6.3, ROOF[2]);
      }
    }, INK);
    part(() => {
      rod(25, 88, 61, 48, 1.8, TRIM);
      rod(61, 48, 97, 90, 1.8, TRIM);
      ell(61, 37, 4, 4, ball(61, 37, 4.5, 4.5, LAMP));
    }, INK);
    // 丸窓
    part(() => {
      ell(61, 71, 11, 11, ball(61, 71, 13, 13, TRIM));
      ell(61, 71, 8, 8, (x, y) => tone(GLASS, 0.64 - (y - 71) / 22 - (x - 61) / 50 + (Math.abs(x + y - 128) < 1.6 ? 0.4 : 0), x, y));
      rect(60, 63, 2, 16, TRIM[9]);
      rect(53, 70, 16, 2, TRIM[9]);
    }, INK);
    // 青いドア
    part(() => {
      ell(61, 108, 13, 13, TRIM[8]);
      rect(48, 108, 26, 31, (x, y) => tone(TRIM, x < 50 ? 0.9 : 0.55, x, y));
    }, INK);
    part(() => {
      const paint = boards(BLUE, true, 51, 7, 0.74, 0.46, 98, 40);
      ell(61, 108, 10, 10, paint);
      rect(51, 108, 20, 31, paint);
      for (const y of [114, 129]) {
        rect(51, y, 20, 3, BLUE[3]);
        rect(51, y, 20, 1, BLUE[11]);
        for (let x = 53; x < 71; x += 5) dot(x, y + 1, C("#101c40"));
      }
      ell(61, 106, 4.5, 4.5, ball(61, 106, 5, 5, GLASS));
      ell(67, 123, 2.2, 2.2, ball(67, 123, 2.5, 2.5, LAMP));
    }, INK);
    part(() => {
      rect(45, 138, 32, 4, (x, y) => tone(STONE, y < 140 ? 0.9 : 0.6, x, y));
      rect(41, 142, 40, 4, (x, y) => tone(STONE, y < 144 ? 0.74 : 0.42, x, y));
    }, INK);
    // 横の窓と雨戸
    for (const [x, w] of [[102, 6], [128, 6]]) {
      part(() => rect(x, 98, w, 22, (i, j) => tone(BLUE, (j % 4 === 0 ? 0.28 : 0.66) - (i - x) * 0.04, i, j)), INK);
    }
  }
  function fittings() {
    bush(30, 134, 12, 10, LEAF, 1);
    bush(140, 132, 13, 11, LEAF, 4);
    bush(122, 138, 9, 6, LEAF, 9);
    part(() => {
      rect(106, 122, 24, 7, boards(WOOD, false, 122, 7, 0.75, 0.5, 106, 24));
    }, INK);
  }
  function draw(t) {
    if (!back) { back = bake(house); front = bake(fittings); }
    blit(back);
    const gl = (t % 48) / 48;
    pane(108, 98, 20, 23, TRIM, null);
    const gx = Math.round(108 + gl * 52);
    for (let j = 0; j < 15; j++) for (let i = 0; i < 3; i++) {
      const x = gx - j + i;
      if (x >= 111 && x < 125 && x !== 117 && x !== 118 && j !== 7) put(x, 102 + j, i === 1 ? C("#ffffff") : GLASS[13]);
    }
    smoke(t, 121, 21, 9, 14);
    blit(front);
    const s = Math.round(Math.sin(t / 24 * TAU));
    part(() => { for (let x = 108; x < 130; x += 3) rect(x, 119 + (x % 2), 3, 3, LEAF[x % 4 === 0 ? 12 : 9]); }, C("#17331f"));
    flower(111 + s, 119, C("#ff6f8b"), C("#ffe45c"));
    flower(118 + s, 117, C("#ffd23a"), C("#b85a08"));
    flower(125 + s, 119, C("#ff6f8b"), C("#ffe45c"));
    for (const [x, y, c, p] of [[24, 131, "#ffffff", 0], [35, 137, "#ff8fb0", 2], [136, 129, "#ff8fb0", 4], [148, 135, "#ffffff", 1]]) {
      flower(x + Math.round(Math.sin(t / 24 * TAU + p)), y, C(c), C("#ffc424"));
    }
    tuft(86, 145, Math.round(Math.sin(t / 24 * TAU) * 1.4), GRASS);
    tuft(20, 142, Math.round(Math.sin(t / 24 * TAU + 2) * 1.4), GRASS);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return bld_red_roof_house_hi;
},
function(){
const bld_blue_roof_house_hi = (() => {
  // 青い屋根の小さな家　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2e1a30");
  const GLASS = ramp("23508c 2f6fb0 449ad2 6ec2ea a8e2fa e2f8ff");
  const LAMP = ramp("b8601c e8922a ffb83c ffd45c ffe990 fff8d0");
  const LEAF = ramp("1d4a2c 2a6b33 3d8c36 5cad3c 85cb48 b6e466");
  const GRASS = ramp("2c5e2e 3f7f34 5a9f3a 7dbd42 a6d652 cdec72");
  const STONE = ramp("5c5870 77748a 9593a4 b4b3be d0d0d6 ececec");
  const WOOD = ramp("4a2018 6b3220 8c4a26 ac652e c9843c e4a655 f6c878");
  // 屋根瓦：下端の丸い瓦を段ごとに半枚ずらす
  function shingle(r, x0, y0, rh, tw, skew, v0, v1, H) {
    return (x, y) => {
      const yy = y - y0, row = Math.floor(yy / rh), fy = (yy - row * rh + 0.5) / rh;
      const ux = x - x0 - skew * yy + (row & 1) * tw / 2, col = Math.floor(ux / tw), fx = (ux - col * tw + 0.5) / tw;
      const s = fx * 2 - 1, low = 1 - s * s * 0.3;
      let l = v0 + (v1 - v0) * clamp(yy / H, 0, 1) + (hash(col, row) - 0.5) * 0.14;
      if (fy > low) l -= 0.36;
      else if (fy > low - 2.2 / rh) l += 0.17;
      else if (fy < 2 / rh) l -= 0.18;
      if (fx < 1.4 / tw) l -= 0.2;
      else if (fx < 3 / tw) l += 0.1;
      return tone(r, l, x, y);
    };
  }
  // 石積み・レンガ
  function blocks(r, mortar, x0, y0, bw, bh, v0, v1, span) {
    return (x, y) => {
      const row = Math.floor((y - y0) / bh), ox = x - x0 + (row & 1) * (bw >> 1), col = Math.floor(ox / bw);
      const fx = ox - col * bw, fy = y - y0 - row * bh;
      if (fx < 1 || fy < 1) return mortar;
      let l = v0 + (v1 - v0) * clamp((x - x0) / span, 0, 1) + (hash(col, row) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12;
      if (fy < 2 || fx < 2) l += 0.15;
      else if (fy > bh - 2 || fx > bw - 2) l -= 0.13;
      return tone(r, l, x, y);
    };
  }
  // 板張り（vert=縦板）
  function boards(r, vert, o, pw, v0, v1, o2, span) {
    return (x, y) => {
      const a = (vert ? x : y) - o, b = vert ? y : x, k = Math.floor(a / pw), f = a - k * pw;
      let l = v0 + (v1 - v0) * clamp((b - o2) / span, 0, 1) + (hash(k, 7) - 0.5) * 0.14 + (noise(b * 0.11 + k * 9.3, f * 0.75) - 0.5) * 0.3;
      if (f < 1) l -= 0.42;
      else if (f < 2) l += 0.14;
      else if (f > pw - 2) l -= 0.08;
      const knot = hash(k, 31) * 40;
      if (Math.abs(f - pw * 0.55) < 1.6 && Math.abs(((b + knot) % 41) - 20) < 2) l -= 0.24;
      return tone(r, l, x, y);
    };
  }
  // 窓。glow は灯りの明るさの増減（null なら昼の空色）
  function pane(x, y, w, h, trim, glow) {
    const g = glow === null ? GLASS : LAMP;
    part(() => {
      rect(x, y, w, h, (i, j) => tone(trim, i - x < 2 || j - y < 2 ? 0.95 : i - x >= w - 2 || j - y >= h - 2 ? 0.42 : 0.72, i, j));
      const ix = x + 3, iy = y + 3, iw = w - 6, ih = h - 6;
      rect(ix, iy, iw, ih, (i, j) => {
        const u = (i - ix) / iw, v = (j - iy) / ih;
        let l = glow === null ? 0.72 - v * 0.5 - u * 0.12 : 0.74 - Math.hypot(u - 0.5, v - 0.62) * 0.62 + glow;
        const d = (i - ix) + (j - iy);
        if (glow === null && (Math.abs(d - iw * 0.55) < 1.6 || Math.abs(d - iw * 0.55 - 5) < 0.8)) l = 0.96;
        if (i === ix || j === iy) l -= 0.24;
        return tone(g, l, i, j);
      });
      const mx = x + (w >> 1) - 1, my = y + (h >> 1) - 1;
      rect(mx, iy, 2, ih, (i, j) => tone(trim, i === mx ? 0.85 : 0.5, i, j));
      rect(ix, my, iw, 2, (i, j) => tone(trim, j === my ? 0.85 : 0.5, i, j));
    }, INK);
  }
  // 葉の茂み
  function bush(cx, cy, rx, ry, r, seed) {
    part(() => {
      ell(cx, cy, rx * 0.82, ry * 0.8, r[3]);
      const n = Math.round(rx * ry / 9);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + seed, q = Math.sqrt((i + 0.5) / n) * 0.86;
        const x = cx + Math.cos(a) * q * rx, y = cy + Math.sin(a) * q * ry, s = 2.6 + hash(i, seed) * 1.8;
        const light = 0.62 - (Math.cos(a) * q * 0.22 + Math.sin(a) * q * 0.4);
        ell(x, y, s, s * 0.85, (px, py) => tone(r, light + (px + py < x + y - 1 ? 0.2 : px + py > x + y + 2 ? -0.17 : 0), px, py));
      }
    }, C("#17331f"));
  }
  function flower(x, y, petal, heart) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      rect(x - 1, y - 3, 3, 7, petal);
      rect(x - 3, y - 1, 7, 3, petal);
      rect(x - 2, y - 2, 5, 5, petal);
      rect(x - 1, y - 1, 2, 2, heart);
      dot(x - 2, y - 2, C("#ffffff"));
    }, C("#6a1c3c"));
  }
  // 地面の台座（草の面と土の断面）
  function ground(cx, cy, rx, ry, top, soil) {
    part(() => {
      ell(cx, cy + 4, rx, ry, (x, y) => tone(soil, 0.55 - (x - cx) / rx * 0.22 + (hash(x >> 1, y >> 1) - 0.5) * 0.3, x, y));
      ell(cx, cy, rx, ry, (x, y) => tone(top, 0.66 - (x - cx) / rx * 0.18 - (y - cy) / ry * 0.12 + (noise(x * 0.35, y * 0.7) - 0.5) * 0.36, x, y));
    }, C("#24301f"));
  }
  // 草の束
  function tuft(x, y, sway, r) {
    part(() => {
      for (const [dx, h, lean] of [[-4, 6, -2], [-1, 10, 0], [2, 8, 2], [5, 5, 3]]) {
        poly([[x + dx - 1.5, y], [x + dx + lean + sway, y - h], [x + dx + 1.8, y]], (i, j) => tone(r, 0.88 - (j - y + h) / h * 0.45, i, j));
      }
    }, C("#1e3a22"));
  }
  // 立ちのぼる煙
  function smoke(t, x, y, rise, drift) {
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16) % 48) / 48, r = (3.4 + u * 5) * (u > 0.8 ? (1 - u) * 5 : 1) * Math.min(1, 0.5 + u * 3);
      if (r < 1.2) continue;
      const px = x + Math.sin(u * 5.2) * 4 + u * drift, py = y - u * rise;
      const S = ramp("a7a6c4 c3c3dc dedef0 f4f4fc ffffff");
      part(() => {
        ell(px, py, r, r * 0.9, ball(px, py, r + 0.6, r + 0.6, S));
        ell(px - r * 0.8, py + r * 0.35, r * 0.6, r * 0.55, ball(px - r * 0.8, py + r * 0.35, r * 0.7, r * 0.7, S));
      }, C("#56547a"));
    }
  }
  // 風になびく旗
  function flag(x, y, len, h, t, r, ph, dir = 1) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const q = i / len, a = q * 6 - t / 48 * TAU * 3 + ph;
        const dy = Math.sin(a) * 3.4 * q, hh = Math.round(h * (1 - q * 0.42));
        const l = 0.6 + Math.cos(a) * 0.3 * Math.min(1, q * 2.5);
        const top = Math.round(y + dy + (h - hh) / 2);
        for (let j = 0; j < hh; j++) put(x + i * dir, top + j, tone(r, l + (j < 2 ? 0.16 : j > hh - 3 ? -0.18 : 0), x + i, top + j));
      }
    }, C("#54102a"));
  }
  const ROOF = ramp("162a6a 1f4492 2a66b8 3c8ed6 5cb4ec 8ed8fa c4f0ff");
  const CREAM = ramp("b89a90 d6bc9c ecd8ac f8e9be fff4d4 fffbea");
  const WHITE = ramp("8e94b8 b4bcd8 d6def0 eef2fa ffffff");
  const TEAL = ramp("12505e 1b7078 289490 41b8a8 6ed6c0");
  const RED = ramp("7a1830 a82438 d23a40 ee5c50 ff8a70");
  const SHINGLE = ramp("3c1c20 5e2e28 844434 a86046 c88060");
  let back = null, front = null;
  function house() {
    ground(82, 138, 68, 10, ramp("8a6a58 ac8a6a c8a87e dfc294 f0d9ac fbeac4"), ramp("5a4038 74543e 8e6a48 a88458"));
    // 煙突
    part(() => {
      rect(112, 24, 13, 22, blocks(SHINGLE, C("#3c1c28"), 112, 24, 7, 5, 0.9, 0.4, 13));
      rect(109, 20, 19, 5, (x, y) => tone(WHITE, (y < 22 ? 0.95 : 0.55) - (x - 109) / 70, x, y));
    }, INK);
    // 壁
    part(() => {
      rect(30, 78, 104, 60, face(40, 78, 130, 138, CREAM, 0.86, 0.52, 0.08));
      for (let y = 88; y < 130; y += 7) {
        rect(30, y, 104, 1, (x, j) => tone(CREAM, 0.46 - (x - 30) / 500, x, j));
        rect(30, y + 1, 104, 1, (x, j) => tone(CREAM, 0.92 - (x - 30) / 300, x, j));
      }
      rect(30, 78, 104, 5, (x, y) => tone(CREAM, 0.22 + (y - 78) * 0.07, x, y));
      rect(28, 130, 108, 10, blocks(STONE, C("#514a66"), 28, 130, 13, 5, 0.85, 0.45, 108));
      rect(29, 80, 5, 50, tube(29, 34, WHITE));
      rect(130, 80, 5, 50, tube(130, 135, WHITE));
    }, INK);
    // 大屋根
    part(() => poly([[38, 40], [126, 40], [150, 81], [14, 81]], shingle(ROOF, 14, 40, 8, 11, 0, 0.74, 0.46, 42)), INK);
    part(() => {
      rod(39, 39, 125, 39, 3.6, ROOF);
      poly([[38, 40], [42, 40], [20, 81], [14, 81]], face(14, 40, 40, 81, WHITE, 1, 0.75));
      poly([[122, 40], [126, 40], [150, 81], [144, 81]], face(122, 40, 150, 81, WHITE, 0.72, 0.42));
      rect(14, 80, 136, 5, (x, y) => tone(WHITE, (y < 82 ? 0.9 : 0.5) - (x - 14) / 420, x, y));
      ell(39, 39, 4, 4, ball(39, 39, 4.5, 4.5, WHITE));
      ell(125, 39, 4, 4, ball(125, 39, 4.5, 4.5, WHITE));
    }, INK);
    // 中央の屋根窓
    part(() => poly([[60, 80], [82, 51], [104, 80], [104, 86], [60, 86]], face(60, 55, 104, 86, CREAM, 0.95, 0.6, 0.08)), INK);
    part(() => {
      poly([[54, 78], [82, 41], [82, 52], [60, 83]], face(54, 78, 82, 46, ROOF, 0.66, 0.92));
      poly([[82, 41], [110, 78], [104, 83], [82, 52]], face(82, 41, 110, 82, ROOF, 0.6, 0.28));
      rod(60, 82, 82, 53, 1.8, WHITE);
      rod(82, 53, 104, 82, 1.8, WHITE);
      ell(82, 42, 3.4, 3.4, ball(82, 42, 4, 4, LAMP));
    }, INK);
    // ドアとひさし
    part(() => {
      rect(70, 103, 24, 35, (x, y) => tone(WHITE, x < 72 || y < 105 ? 0.95 : 0.6, x, y));
    }, INK);
    part(() => {
      rect(73, 106, 18, 32, boards(TEAL, true, 73, 6, 0.8, 0.46, 106, 32));
      ell(82, 115, 5.5, 5.5, ball(82, 115, 7, 7, WHITE));
      ell(82, 115, 3.6, 3.6, ball(82, 115, 4, 4, GLASS));
      rect(74, 126, 16, 2, TEAL[2]);
      ell(87, 123, 2, 2, ball(87, 123, 2.4, 2.4, LAMP));
      rect(66, 138, 32, 4, (x, y) => tone(STONE, y < 140 ? 0.92 : 0.6, x, y));
    }, INK);
    part(() => {
      poly([[70, 92], [94, 92], [99, 101], [65, 101]], (x, y) => tone((Math.floor((x - 65) / 6) & 1) ? WHITE : RED, 0.86 - (y - 92) / 22 - (x - 65) / 150, x, y));
      for (let i = 0; i < 6; i++) ell(68 + i * 5.7, 101, 2.9, 3, (x, y) => (y < 101 ? 0 : tone((i & 1) ? WHITE : RED, 0.6 - (x - 65) / 150, x, y)));
    }, INK);
  }
  function fittings() {
    // 花箱
    for (const x of [36, 102]) {
      part(() => {
        rect(x, 122, 28, 8, boards(WOOD, false, 122, 8, 0.82, 0.48, x, 28));
        rect(x - 1, 121, 30, 2, WOOD[14]);
        rect(x + 3, 125, 2, 4, WOOD[3]);
        rect(x + 23, 125, 2, 4, WOOD[3]);
      }, INK);
    }
    // 浮き輪と植え込み
    part(() => {
      ell(138, 130, 5.4, 5.4, STONE[5]);
      ell(138, 130, 11, 11, (x, y) => {
        const u = x + 0.5 - 138, v = y + 0.5 - 130, d = Math.hypot(u, v);
        if (d < 4.6) return 0;
        const white = Math.abs(u) < 3 || Math.abs(v) < 3;
        return tone(white ? WHITE : RED, 0.75 - (u + v) / 34 - Math.abs(d - 8) / 14, x, y);
      });
    }, INK);
    bush(24, 132, 11, 11, LEAF, 2);
    bush(33, 140, 8, 6, LEAF, 7);
  }
  function draw(t) {
    if (!back) { back = bake(house); front = bake(fittings); }
    blit(back);
    const glow = Math.sin(t / 48 * TAU * 2) * 0.09;
    pane(38, 98, 24, 24, WHITE, glow);
    pane(104, 98, 24, 24, WHITE, Math.sin(t / 48 * TAU * 2 + 2) * 0.09);
    pane(74, 61, 17, 17, WHITE, glow * 0.6);
    blit(front);
    const cols = ["#ff5c74", "#ffd23a", "#ff9ccc", "#ffffff"];
    for (const [bx, o] of [[36, 0], [102, 2]]) {
      part(() => { for (let i = 0; i < 26; i += 3) rect(bx + i, 119 + ((i >> 1) % 2), 4, 3, LEAF[i % 2 ? 12 : 8]); }, C("#17331f"));
      for (let i = 0; i < 4; i++) {
        const s = Math.sin(t / 24 * TAU + i * 1.3 + o);
        flower(bx + 3.5 + i * 7 + s * 1.4, 117 + (i % 2) * 2, C(cols[(i + o) % 4]), C(i % 2 ? "#b85a08" : "#ffe45c"));
      }
    }
    // 屋根のカモメ
    const nod = t % 48 > 30 && t % 48 < 40 ? 2 : 0, flap = t % 48 > 8 && t % 48 < 20 ? Math.round(Math.sin((t - 8) / 4 * Math.PI) * 5) : 0;
    part(() => {
      rect(57, 32, 2, 6, C("#e8951c"));
      rect(63, 32, 2, 6, C("#e8951c"));
      poly([[48, 24], [57, 24], [68, 27], [66, 33], [55, 34], [46, 29]], face(50, 22, 66, 34, WHITE, 1, 0.55));
      ell(65, 22 + nod, 5.5, 5.5, ball(65, 22 + nod, 6.5, 6.5, WHITE));
      poly([[69, 21 + nod], [76, 23 + nod], [69, 25 + nod]], C("#ffb426"));
      dot(66, 20 + nod, INK);
      dot(66, 21 + nod, INK);
    }, C("#3c3c68"));
    part(() => {
      poly([[51, 25 - flap], [62, 27], [55, 31], [42, 30 - flap]], face(42, 22, 62, 32, ramp("5c6488 8890b0 b4bcd4 d8deec"), 1, 0.4));
      rect(42, 29 - flap, 5, 2, C("#343a58"));
    }, C("#3c3c68"));
    tuft(100, 145, Math.round(Math.sin(t / 24 * TAU) * 1.4), GRASS);
    tuft(52, 145, Math.round(Math.sin(t / 24 * TAU + 2) * 1.4), GRASS);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return bld_blue_roof_house_hi;
},
function(){
const bld_wooden_windmill_hi = (() => {
  // 木造の水車小屋　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2e1a30");
  const GLASS = ramp("23508c 2f6fb0 449ad2 6ec2ea a8e2fa e2f8ff");
  const LAMP = ramp("b8601c e8922a ffb83c ffd45c ffe990 fff8d0");
  const LEAF = ramp("1d4a2c 2a6b33 3d8c36 5cad3c 85cb48 b6e466");
  const GRASS = ramp("2c5e2e 3f7f34 5a9f3a 7dbd42 a6d652 cdec72");
  const STONE = ramp("5c5870 77748a 9593a4 b4b3be d0d0d6 ececec");
  const WOOD = ramp("4a2018 6b3220 8c4a26 ac652e c9843c e4a655 f6c878");
  // 屋根瓦：下端の丸い瓦を段ごとに半枚ずらす
  function shingle(r, x0, y0, rh, tw, skew, v0, v1, H) {
    return (x, y) => {
      const yy = y - y0, row = Math.floor(yy / rh), fy = (yy - row * rh + 0.5) / rh;
      const ux = x - x0 - skew * yy + (row & 1) * tw / 2, col = Math.floor(ux / tw), fx = (ux - col * tw + 0.5) / tw;
      const s = fx * 2 - 1, low = 1 - s * s * 0.3;
      let l = v0 + (v1 - v0) * clamp(yy / H, 0, 1) + (hash(col, row) - 0.5) * 0.14;
      if (fy > low) l -= 0.36;
      else if (fy > low - 2.2 / rh) l += 0.17;
      else if (fy < 2 / rh) l -= 0.18;
      if (fx < 1.4 / tw) l -= 0.2;
      else if (fx < 3 / tw) l += 0.1;
      return tone(r, l, x, y);
    };
  }
  // 石積み・レンガ
  function blocks(r, mortar, x0, y0, bw, bh, v0, v1, span) {
    return (x, y) => {
      const row = Math.floor((y - y0) / bh), ox = x - x0 + (row & 1) * (bw >> 1), col = Math.floor(ox / bw);
      const fx = ox - col * bw, fy = y - y0 - row * bh;
      if (fx < 1 || fy < 1) return mortar;
      let l = v0 + (v1 - v0) * clamp((x - x0) / span, 0, 1) + (hash(col, row) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12;
      if (fy < 2 || fx < 2) l += 0.15;
      else if (fy > bh - 2 || fx > bw - 2) l -= 0.13;
      return tone(r, l, x, y);
    };
  }
  // 板張り（vert=縦板）
  function boards(r, vert, o, pw, v0, v1, o2, span) {
    return (x, y) => {
      const a = (vert ? x : y) - o, b = vert ? y : x, k = Math.floor(a / pw), f = a - k * pw;
      let l = v0 + (v1 - v0) * clamp((b - o2) / span, 0, 1) + (hash(k, 7) - 0.5) * 0.14 + (noise(b * 0.11 + k * 9.3, f * 0.75) - 0.5) * 0.3;
      if (f < 1) l -= 0.42;
      else if (f < 2) l += 0.14;
      else if (f > pw - 2) l -= 0.08;
      const knot = hash(k, 31) * 40;
      if (Math.abs(f - pw * 0.55) < 1.6 && Math.abs(((b + knot) % 41) - 20) < 2) l -= 0.24;
      return tone(r, l, x, y);
    };
  }
  // 窓。glow は灯りの明るさの増減（null なら昼の空色）
  function pane(x, y, w, h, trim, glow) {
    const g = glow === null ? GLASS : LAMP;
    part(() => {
      rect(x, y, w, h, (i, j) => tone(trim, i - x < 2 || j - y < 2 ? 0.95 : i - x >= w - 2 || j - y >= h - 2 ? 0.42 : 0.72, i, j));
      const ix = x + 3, iy = y + 3, iw = w - 6, ih = h - 6;
      rect(ix, iy, iw, ih, (i, j) => {
        const u = (i - ix) / iw, v = (j - iy) / ih;
        let l = glow === null ? 0.72 - v * 0.5 - u * 0.12 : 0.74 - Math.hypot(u - 0.5, v - 0.62) * 0.62 + glow;
        const d = (i - ix) + (j - iy);
        if (glow === null && (Math.abs(d - iw * 0.55) < 1.6 || Math.abs(d - iw * 0.55 - 5) < 0.8)) l = 0.96;
        if (i === ix || j === iy) l -= 0.24;
        return tone(g, l, i, j);
      });
      const mx = x + (w >> 1) - 1, my = y + (h >> 1) - 1;
      rect(mx, iy, 2, ih, (i, j) => tone(trim, i === mx ? 0.85 : 0.5, i, j));
      rect(ix, my, iw, 2, (i, j) => tone(trim, j === my ? 0.85 : 0.5, i, j));
    }, INK);
  }
  // 葉の茂み
  function bush(cx, cy, rx, ry, r, seed) {
    part(() => {
      ell(cx, cy, rx * 0.82, ry * 0.8, r[3]);
      const n = Math.round(rx * ry / 9);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + seed, q = Math.sqrt((i + 0.5) / n) * 0.86;
        const x = cx + Math.cos(a) * q * rx, y = cy + Math.sin(a) * q * ry, s = 2.6 + hash(i, seed) * 1.8;
        const light = 0.62 - (Math.cos(a) * q * 0.22 + Math.sin(a) * q * 0.4);
        ell(x, y, s, s * 0.85, (px, py) => tone(r, light + (px + py < x + y - 1 ? 0.2 : px + py > x + y + 2 ? -0.17 : 0), px, py));
      }
    }, C("#17331f"));
  }
  function flower(x, y, petal, heart) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      rect(x - 1, y - 3, 3, 7, petal);
      rect(x - 3, y - 1, 7, 3, petal);
      rect(x - 2, y - 2, 5, 5, petal);
      rect(x - 1, y - 1, 2, 2, heart);
      dot(x - 2, y - 2, C("#ffffff"));
    }, C("#6a1c3c"));
  }
  // 地面の台座（草の面と土の断面）
  function ground(cx, cy, rx, ry, top, soil) {
    part(() => {
      ell(cx, cy + 4, rx, ry, (x, y) => tone(soil, 0.55 - (x - cx) / rx * 0.22 + (hash(x >> 1, y >> 1) - 0.5) * 0.3, x, y));
      ell(cx, cy, rx, ry, (x, y) => tone(top, 0.66 - (x - cx) / rx * 0.18 - (y - cy) / ry * 0.12 + (noise(x * 0.35, y * 0.7) - 0.5) * 0.36, x, y));
    }, C("#24301f"));
  }
  // 草の束
  function tuft(x, y, sway, r) {
    part(() => {
      for (const [dx, h, lean] of [[-4, 6, -2], [-1, 10, 0], [2, 8, 2], [5, 5, 3]]) {
        poly([[x + dx - 1.5, y], [x + dx + lean + sway, y - h], [x + dx + 1.8, y]], (i, j) => tone(r, 0.88 - (j - y + h) / h * 0.45, i, j));
      }
    }, C("#1e3a22"));
  }
  // 立ちのぼる煙
  function smoke(t, x, y, rise, drift) {
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16) % 48) / 48, r = (3.4 + u * 5) * (u > 0.8 ? (1 - u) * 5 : 1) * Math.min(1, 0.5 + u * 3);
      if (r < 1.2) continue;
      const px = x + Math.sin(u * 5.2) * 4 + u * drift, py = y - u * rise;
      const S = ramp("a7a6c4 c3c3dc dedef0 f4f4fc ffffff");
      part(() => {
        ell(px, py, r, r * 0.9, ball(px, py, r + 0.6, r + 0.6, S));
        ell(px - r * 0.8, py + r * 0.35, r * 0.6, r * 0.55, ball(px - r * 0.8, py + r * 0.35, r * 0.7, r * 0.7, S));
      }, C("#56547a"));
    }
  }
  // 風になびく旗
  function flag(x, y, len, h, t, r, ph, dir = 1) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const q = i / len, a = q * 6 - t / 48 * TAU * 3 + ph;
        const dy = Math.sin(a) * 3.4 * q, hh = Math.round(h * (1 - q * 0.42));
        const l = 0.6 + Math.cos(a) * 0.3 * Math.min(1, q * 2.5);
        const top = Math.round(y + dy + (h - hh) / 2);
        for (let j = 0; j < hh; j++) put(x + i * dir, top + j, tone(r, l + (j < 2 ? 0.16 : j > hh - 3 ? -0.18 : 0), x + i, top + j));
      }
    }, C("#54102a"));
  }
  const MOSS = ramp("1c3a24 2c5830 447c36 66a040 8ec04c bcdc6c");
  const WATER = ramp("1a4c8c 2470b4 329cd4 58c2e8 92e0f6 d4f6ff ffffff");
  const IRON = ramp("24243a 3c3e58 5c6078 868ca4 b8bed0 e4e8f2");
  const HUT = ramp("3a1a16 552818 743a1e 945026 b26a32 ce8a48 e6b06a");
  const WX = 110, WY = 96, WR = 41;
  let back = null, wheelBase = null;
  function hut() {
    // 岸の地面
    ground(58, 134, 48, 10, GRASS, ramp("3c2418 5c3a24 7c5232 9a6c42"));
    part(() => {
      poly([[16, 82], [50, 47], [84, 82], [84, 136], [16, 136]], boards(HUT, true, 16, 9, 0.8, 0.42, 52, 100));
      rect(16, 82, 68, 4, boards(WOOD, false, 82, 4, 0.7, 0.4, 16, 68));
      rect(16, 128, 68, 10, blocks(STONE, C("#46405c"), 16, 128, 12, 5, 0.85, 0.4, 68));
    }, INK);
    part(() => {
      rect(14, 84, 6, 46, tube(14, 20, WOOD, 0.3));
      rect(79, 84, 6, 46, tube(79, 85, WOOD, 0.3));
    }, INK);
    // 苔むした板葺き屋根
    part(() => {
      poly([[10, 84], [50, 35], [92, 84], [84, 91], [50, 51], [18, 91]], shingle(MOSS, 10, 36, 7, 8, 0, 0.86, 0.5, 52));
    }, INK);
    part(() => {
      rod(18, 90, 50, 50, 2.6, WOOD);
      rod(50, 50, 84, 90, 2.6, WOOD);
      rod(12, 83, 50, 36, 2.6, MOSS);
      rod(50, 36, 90, 83, 2.6, MOSS);
      rect(47, 29, 7, 9, tube(47, 54, WOOD));
    }, INK);
    // 扉
    part(() => {
      rect(28, 100, 24, 37, (x, y) => tone(WOOD, x < 30 || y < 102 ? 0.85 : 0.4, x, y));
      rect(31, 103, 18, 34, boards(HUT, true, 31, 6, 0.6, 0.3, 103, 34));
      rect(31, 109, 18, 3, IRON[5]);
      rect(31, 126, 18, 3, IRON[5]);
      ell(45, 119, 2.2, 2.2, ball(45, 119, 2.6, 2.6, LAMP));
      rect(25, 137, 30, 5, (x, y) => tone(STONE, y < 139 ? 0.85 : 0.5, x, y));
    }, INK);
  }
  // 回転しない水車の受け台と樋
  function flume() {
    part(() => {
      rect(146, 44, 7, 96, tube(146, 153, WOOD, 0.35));
      rod(149, 74, 128, 50, 2.6, WOOD);
    }, INK);
    part(() => {
      poly([[104, 42], [153, 36], [153, 46], [104, 52]], boards(WOOD, false, 36, 5, 0.75, 0.46, 104, 50));
      line(104, 42, 153, 36, WOOD[17], 2);
      for (const x of [112, 132, 149]) rect(x, 35 + Math.round((154 - x) * 0.12), 3, 11, IRON[6]);
    }, INK);
  }
  function wheel(t) {
    const a0 = t / 48 * TAU / 2;
    // 外周の羽根板（水受け）
    for (let k = 0; k < 12; k++) {
      const a = a0 + k * TAU / 12, ca = Math.cos(a), sa = Math.sin(a);
      const at = (r, w) => [WX + ca * r - sa * w, WY + sa * r + ca * w];
      part(() => poly([at(WR - 5, -4.5), at(WR + 5, -6), at(WR + 5, -0.5), at(WR - 5, 1.5)], face(WX - WR, WY - WR, WX + WR, WY + WR, WOOD, 0.96, 0.35)), INK);
    }
    part(() => {
      for (let k = 0; k < 6; k++) {
        const a = a0 * 1 + k * TAU / 6;
        rod(WX, WY, WX + Math.cos(a) * (WR - 5), WY + Math.sin(a) * (WR - 5), 3.4, WOOD, 2.8, 0.25);
      }
    }, INK);
    part(() => {
      for (const [r0, r1] of [[WR - 7, WR], [17, 21]]) {
        ell(WX, WY, r1, r1, (x, y) => {
          const u = x + 0.5 - WX, v = y + 0.5 - WY, d = Math.hypot(u, v);
          if (d < r0) return 0;
          const q = (d - r0) / (r1 - r0), seg = ((Math.atan2(v, u) - a0) / TAU * 12 + 24) % 1;
          let l = 0.56 - (u + v) / (r1 * 3.6) + (q > 0.7 ? 0.2 : q < 0.3 ? -0.16 : 0) + (noise(seg * 14, d * 0.9) - 0.5) * 0.25;
          if (seg < 0.05) l -= 0.3;
          return tone(WOOD, l, x, y);
        });
      }
      for (let k = 0; k < 6; k++) {
        const a = a0 + k * TAU / 6 + TAU / 12;
        ell(WX + Math.cos(a) * (WR - 3.5), WY + Math.sin(a) * (WR - 3.5), 1.8, 1.8, IRON[12]);
      }
    }, INK);
    part(() => {
      ell(WX, WY, 9, 9, ball(WX, WY, 10, 10, IRON));
      ell(WX, WY, 4, 4, ball(WX, WY, 4.5, 4.5, LAMP));
      for (let k = 0; k < 3; k++) {
        const a = a0 * 2 + k * TAU / 3;
        dot(WX + Math.cos(a) * 6.5 - 0.5, WY + Math.sin(a) * 6.5 - 0.5, INK);
      }
    }, INK);
  }
  function stream(t) {
    part(() => {
      poly([[12, 141], [46, 137], [78, 132], [151, 130], [154, 142], [145, 151], [70, 153], [22, 150]], (x, y) => {
        const flow = (x + t * 2 + Math.sin(y * 0.7) * 6) % 24;
        let l = 0.52 - (y - 132) / 60 + Math.sin(x * 0.18 + y * 0.6 + t / 24 * TAU) * 0.08;
        if ((y % 5 === 1) && flow < 9) l = flow < 5 ? 0.98 : 0.74;
        return tone(WATER, l, x, y);
      });
    }, C("#163a6e"));
  }
  function rocks() {
    for (const [x, y, rx, ry] of [[19, 147, 9, 7], [31, 151, 7, 5], [146, 148, 8, 7], [72, 151, 6, 4]]) {
      part(() => ell(x, y, rx, ry, ball(x, y, rx + 1, ry + 1, STONE, 0.22)), INK);
    }
    bush(22, 132, 10, 10, LEAF, 3);
  }
  function draw(t) {
    if (!back) { back = bake(hut); wheelBase = bake(rocks); }
    blit(back);
    pane(57, 96, 18, 19, WOOD, Math.sin(t / 48 * TAU * 2) * 0.08);
    pane(42, 64, 17, 17, WOOD, Math.sin(t / 48 * TAU * 2 + 1.6) * 0.08);
    flume();
    wheel(t);
    // 樋から落ちる水
    part(() => {
      for (let y = 47; y < 64; y++) {
        const q = (y - 47) / 17, x = Math.round(106 - q * q * 9);
        for (let i = 0; i < 7; i++) {
          const k = (y - t * 2 + i * 5 + 96) % 12;
          put(x + i - 3, y, tone(WATER, k < 3 ? 1 : i < 3 ? 0.76 : 0.5, x + i, y));
        }
      }
    }, C("#1f5c9c"));
    stream(t);
    // 水車の根元の白いしぶき
    part(() => {
      for (let k = 0; k < 11; k++) {
        const u = ((t + k * 7) % 12) / 12;
        const x = 88 + k * 4.6 + Math.sin(k * 3) * 3, y = 137 - Math.sin(u * Math.PI) * (5 + (k % 3) * 3);
        ell(x, y, 3.4 * (1 - u * 0.6), 3 * (1 - u * 0.6), C(u < 0.5 ? "#ffffff" : "#d4f6ff"));
      }
      for (let k = 0; k < 4; k++) {
        const u = ((t + k * 12) % 24) / 24;
        ell(96 - u * 11 + k, 58 + u * u * 26 - u * 6, 2, 2, C("#d4f6ff"));
      }
    }, C("#2a78b8"));
    blit(wheelBase);
    const s = Math.round(Math.sin(t / 24 * TAU) * 1.4);
    tuft(62, 141, s, GRASS);
    tuft(72, 139, -s, GRASS);
    for (const [x, y, p] of [[46, 142, 0], [126, 146, 11], [100, 148, 23]]) {
      const v = (t + p) % 24;
      if (v < 8) {
        const w = [2, 4, 6, 8, 8, 6, 4, 2][v];
        rect(x + v - (w >> 1), y, w, 1, C("#ffffff"));
      }
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return bld_wooden_windmill_hi;
},
function(){
const bld_stone_castle_mini_hi = (() => {
  // 白いお城　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2e1a30");
  const GLASS = ramp("23508c 2f6fb0 449ad2 6ec2ea a8e2fa e2f8ff");
  const LAMP = ramp("b8601c e8922a ffb83c ffd45c ffe990 fff8d0");
  const LEAF = ramp("1d4a2c 2a6b33 3d8c36 5cad3c 85cb48 b6e466");
  const GRASS = ramp("2c5e2e 3f7f34 5a9f3a 7dbd42 a6d652 cdec72");
  const STONE = ramp("5c5870 77748a 9593a4 b4b3be d0d0d6 ececec");
  const WOOD = ramp("4a2018 6b3220 8c4a26 ac652e c9843c e4a655 f6c878");
  // 屋根瓦：下端の丸い瓦を段ごとに半枚ずらす
  function shingle(r, x0, y0, rh, tw, skew, v0, v1, H) {
    return (x, y) => {
      const yy = y - y0, row = Math.floor(yy / rh), fy = (yy - row * rh + 0.5) / rh;
      const ux = x - x0 - skew * yy + (row & 1) * tw / 2, col = Math.floor(ux / tw), fx = (ux - col * tw + 0.5) / tw;
      const s = fx * 2 - 1, low = 1 - s * s * 0.3;
      let l = v0 + (v1 - v0) * clamp(yy / H, 0, 1) + (hash(col, row) - 0.5) * 0.14;
      if (fy > low) l -= 0.36;
      else if (fy > low - 2.2 / rh) l += 0.17;
      else if (fy < 2 / rh) l -= 0.18;
      if (fx < 1.4 / tw) l -= 0.2;
      else if (fx < 3 / tw) l += 0.1;
      return tone(r, l, x, y);
    };
  }
  // 石積み・レンガ
  function blocks(r, mortar, x0, y0, bw, bh, v0, v1, span) {
    return (x, y) => {
      const row = Math.floor((y - y0) / bh), ox = x - x0 + (row & 1) * (bw >> 1), col = Math.floor(ox / bw);
      const fx = ox - col * bw, fy = y - y0 - row * bh;
      if (fx < 1 || fy < 1) return mortar;
      let l = v0 + (v1 - v0) * clamp((x - x0) / span, 0, 1) + (hash(col, row) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12;
      if (fy < 2 || fx < 2) l += 0.15;
      else if (fy > bh - 2 || fx > bw - 2) l -= 0.13;
      return tone(r, l, x, y);
    };
  }
  // 板張り（vert=縦板）
  function boards(r, vert, o, pw, v0, v1, o2, span) {
    return (x, y) => {
      const a = (vert ? x : y) - o, b = vert ? y : x, k = Math.floor(a / pw), f = a - k * pw;
      let l = v0 + (v1 - v0) * clamp((b - o2) / span, 0, 1) + (hash(k, 7) - 0.5) * 0.14 + (noise(b * 0.11 + k * 9.3, f * 0.75) - 0.5) * 0.3;
      if (f < 1) l -= 0.42;
      else if (f < 2) l += 0.14;
      else if (f > pw - 2) l -= 0.08;
      const knot = hash(k, 31) * 40;
      if (Math.abs(f - pw * 0.55) < 1.6 && Math.abs(((b + knot) % 41) - 20) < 2) l -= 0.24;
      return tone(r, l, x, y);
    };
  }
  // 窓。glow は灯りの明るさの増減（null なら昼の空色）
  function pane(x, y, w, h, trim, glow) {
    const g = glow === null ? GLASS : LAMP;
    part(() => {
      rect(x, y, w, h, (i, j) => tone(trim, i - x < 2 || j - y < 2 ? 0.95 : i - x >= w - 2 || j - y >= h - 2 ? 0.42 : 0.72, i, j));
      const ix = x + 3, iy = y + 3, iw = w - 6, ih = h - 6;
      rect(ix, iy, iw, ih, (i, j) => {
        const u = (i - ix) / iw, v = (j - iy) / ih;
        let l = glow === null ? 0.72 - v * 0.5 - u * 0.12 : 0.74 - Math.hypot(u - 0.5, v - 0.62) * 0.62 + glow;
        const d = (i - ix) + (j - iy);
        if (glow === null && (Math.abs(d - iw * 0.55) < 1.6 || Math.abs(d - iw * 0.55 - 5) < 0.8)) l = 0.96;
        if (i === ix || j === iy) l -= 0.24;
        return tone(g, l, i, j);
      });
      const mx = x + (w >> 1) - 1, my = y + (h >> 1) - 1;
      rect(mx, iy, 2, ih, (i, j) => tone(trim, i === mx ? 0.85 : 0.5, i, j));
      rect(ix, my, iw, 2, (i, j) => tone(trim, j === my ? 0.85 : 0.5, i, j));
    }, INK);
  }
  // 葉の茂み
  function bush(cx, cy, rx, ry, r, seed) {
    part(() => {
      ell(cx, cy, rx * 0.82, ry * 0.8, r[3]);
      const n = Math.round(rx * ry / 9);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + seed, q = Math.sqrt((i + 0.5) / n) * 0.86;
        const x = cx + Math.cos(a) * q * rx, y = cy + Math.sin(a) * q * ry, s = 2.6 + hash(i, seed) * 1.8;
        const light = 0.62 - (Math.cos(a) * q * 0.22 + Math.sin(a) * q * 0.4);
        ell(x, y, s, s * 0.85, (px, py) => tone(r, light + (px + py < x + y - 1 ? 0.2 : px + py > x + y + 2 ? -0.17 : 0), px, py));
      }
    }, C("#17331f"));
  }
  function flower(x, y, petal, heart) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      rect(x - 1, y - 3, 3, 7, petal);
      rect(x - 3, y - 1, 7, 3, petal);
      rect(x - 2, y - 2, 5, 5, petal);
      rect(x - 1, y - 1, 2, 2, heart);
      dot(x - 2, y - 2, C("#ffffff"));
    }, C("#6a1c3c"));
  }
  // 地面の台座（草の面と土の断面）
  function ground(cx, cy, rx, ry, top, soil) {
    part(() => {
      ell(cx, cy + 4, rx, ry, (x, y) => tone(soil, 0.55 - (x - cx) / rx * 0.22 + (hash(x >> 1, y >> 1) - 0.5) * 0.3, x, y));
      ell(cx, cy, rx, ry, (x, y) => tone(top, 0.66 - (x - cx) / rx * 0.18 - (y - cy) / ry * 0.12 + (noise(x * 0.35, y * 0.7) - 0.5) * 0.36, x, y));
    }, C("#24301f"));
  }
  // 草の束
  function tuft(x, y, sway, r) {
    part(() => {
      for (const [dx, h, lean] of [[-4, 6, -2], [-1, 10, 0], [2, 8, 2], [5, 5, 3]]) {
        poly([[x + dx - 1.5, y], [x + dx + lean + sway, y - h], [x + dx + 1.8, y]], (i, j) => tone(r, 0.88 - (j - y + h) / h * 0.45, i, j));
      }
    }, C("#1e3a22"));
  }
  // 立ちのぼる煙
  function smoke(t, x, y, rise, drift) {
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16) % 48) / 48, r = (3.4 + u * 5) * (u > 0.8 ? (1 - u) * 5 : 1) * Math.min(1, 0.5 + u * 3);
      if (r < 1.2) continue;
      const px = x + Math.sin(u * 5.2) * 4 + u * drift, py = y - u * rise;
      const S = ramp("a7a6c4 c3c3dc dedef0 f4f4fc ffffff");
      part(() => {
        ell(px, py, r, r * 0.9, ball(px, py, r + 0.6, r + 0.6, S));
        ell(px - r * 0.8, py + r * 0.35, r * 0.6, r * 0.55, ball(px - r * 0.8, py + r * 0.35, r * 0.7, r * 0.7, S));
      }, C("#56547a"));
    }
  }
  // 風になびく旗
  function flag(x, y, len, h, t, r, ph, dir = 1) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const q = i / len, a = q * 6 - t / 48 * TAU * 3 + ph;
        const dy = Math.sin(a) * 3.4 * q, hh = Math.round(h * (1 - q * 0.42));
        const l = 0.6 + Math.cos(a) * 0.3 * Math.min(1, q * 2.5);
        const top = Math.round(y + dy + (h - hh) / 2);
        for (let j = 0; j < hh; j++) put(x + i * dir, top + j, tone(r, l + (j < 2 ? 0.16 : j > hh - 3 ? -0.18 : 0), x + i, top + j));
      }
    }, C("#54102a"));
  }
  const WHITE = ramp("6a6890 8c8cb0 b0b0cc d0d0e2 e8e8f0 f8f8fa ffffff");
  const ROOF = ramp("162566 20408c 2c5eb4 3c84d4 5aaaea 8ccef8 c8ecff");
  const RED = ramp("6e1028 9c1a30 cc2a36 ea4a42 ff7a60");
  const GOLD = ramp("7a4206 ac6a0c dc981a f8c22c ffe258 fff6b0");
  const DOOR = ramp("351614 50241a 703620 924c28 b26834");
  const SEAM = C("#7a789e");
  let back = null;
  function stoneTube(x, y, w, h) {
    part(() => {
      const shade = tube(x, x + w, WHITE);
      rect(x, y, w, h, (i, j) => {
        const row = Math.floor((j - y) / 7), u = (i + 0.5 - x) / w * 2 - 1;
        const a = Math.asin(clamp(u, -1, 1)) * w / 2 + (row & 1) * 5;
        if ((j - y) % 7 === 0 || ((a % 11) + 11) % 11 < 1.1) return tone(WHITE, 0.52 - u * 0.3, i, j);
        if (noise(i * 0.32, j * 0.32) > 0.72) return tone(WHITE, 0.6 - u * 0.28, i, j);
        return shade(i, j);
      });
    }, INK);
  }
  function cone(cx, apex, base, half) {
    part(() => {
      const H = base - apex;
      poly([[cx, apex], [cx + half * 0.62, apex + H * 0.62], [cx + half, base], [cx + half * 0.5, base + 3], [cx, base + 4], [cx - half * 0.5, base + 3], [cx - half, base], [cx - half * 0.62, apex + H * 0.62]], (x, y) => {
        const ry = y - apex, w = Math.max(2, half * ry / H), u = clamp((x + 0.5 - cx) / w, -1, 1);
        const row = Math.floor((ry + u * u * 3) / 6), fy = (ry + u * u * 3) - row * 6;
        const a = Math.asin(u) * 5 + (row & 1) * 0.5;
        let l = 0.2 + 0.68 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
        if (fy < 1.3) l -= 0.24;
        else if (fy > 4.4) l += 0.14;
        if (a - Math.floor(a) < 0.16) l -= 0.18;
        return tone(ROOF, l, x, y);
      });
    }, INK);
    part(() => {
      rect(cx - half + 2, base + 1, half * 2 - 4, 4, tube(cx - half, cx + half, GOLD));
    }, INK);
  }
  function slit(x, y, w, h) {
    part(() => {
      ell(x + w / 2, y + w / 2, w / 2 + 2, w / 2 + 2, WHITE[15]);
      rect(x - 2, y + w / 2, w + 4, h - w / 2, WHITE[14]);
      rect(x - 2, y + h, w + 4, 2, WHITE[9]);
    }, INK);
    part(() => {
      const g = (i, j) => tone(GLASS, 0.66 - (j - y) / h * 0.55 - (i - x) / w * 0.16, i, j);
      ell(x + w / 2, y + w / 2, w / 2, w / 2, g);
      rect(x, y + w / 2, w, h - w / 2, g);
      rect(x + (w >> 1), y, 1, h, WHITE[11]);
    }, INK);
  }
  function castle() {
    ground(82, 139, 70, 9, GRASS, ramp("3c2418 5c3a24 7c5232 9a6c42"));
    // 中央の主塔
    stoneTube(63, 50, 38, 66);
    cone(82, 22, 52, 25);
    slit(78, 66, 8, 16);
    // 城壁と胸壁
    part(() => {
      rect(42, 96, 80, 42, blocks(WHITE, SEAM, 42, 96, 14, 7, 0.88, 0.48, 80));
      for (let x = 44; x < 118; x += 14) rect(x, 87, 9, 10, blocks(WHITE, SEAM, x, 87, 9, 10, 0.95, 0.6, 9));
      rect(42, 96, 80, 3, WHITE[17]);
      rect(42, 99, 80, 2, WHITE[6]);
    }, INK);
    // 左右の塔
    for (const x of [20, 112]) {
      stoneTube(x, 70, 32, 70);
      part(() => rect(x - 2, 68, 36, 7, tube(x - 2, x + 34, WHITE)), INK);
    }
    cone(36, 36, 66, 22);
    cone(128, 36, 66, 22);
    slit(32, 84, 8, 15);
    slit(124, 84, 8, 15);
    slit(32, 112, 8, 13);
    slit(124, 112, 8, 13);
    // 城門
    part(() => {
      ell(82, 117, 18, 18, blocks(STONE, C("#46405c"), 64, 99, 8, 6, 0.95, 0.5, 36));
      rect(64, 117, 36, 22, blocks(STONE, C("#46405c"), 64, 117, 9, 6, 0.9, 0.45, 36));
    }, INK);
    part(() => {
      const wood = boards(DOOR, true, 69, 7, 0.85, 0.45, 106, 33);
      ell(82, 118, 13, 13, wood);
      rect(69, 118, 26, 21, wood);
      rect(81, 105, 2, 34, INK);
      for (const y of [118, 130]) {
        rect(69, y, 26, 3, STONE[4]);
        for (let x = 71; x < 95; x += 5) dot(x, y + 1, STONE[14]);
      }
      for (const x of [77, 86]) ell(x, 126, 2.2, 2.2, ball(x, 126, 2.6, 2.6, GOLD));
    }, INK);
    part(() => {
      poly([[64, 139], [100, 139], [108, 149], [56, 149]], blocks(STONE, C("#5c5474"), 56, 139, 10, 4, 0.9, 0.55, 52));
    }, INK);
    // 紋章
    part(() => {
      poly([[74, 87], [90, 87], [90, 95], [82, 103], [74, 95]], face(74, 87, 90, 103, RED, 0.9, 0.35));
    }, GOLD[12]);
    part(() => {
      rect(81, 89, 2, 11, GOLD[14]);
      rect(77, 92, 10, 2, GOLD[14]);
    }, C("#6e1028"));
    bush(19, 137, 9, 8, LEAF, 1);
    bush(145, 137, 9, 8, LEAF, 5);
    bush(50, 140, 8, 6, LEAF, 8);
    bush(114, 140, 8, 6, LEAF, 12);
  }
  function pole(x, top, bottom) {
    part(() => {
      rect(x, top, 2, bottom - top, (i, j) => tone(GOLD, i === x ? 0.8 : 0.35, i, j));
      ell(x + 1, top, 2.6, 2.6, ball(x + 1, top, 3, 3, GOLD));
    }, INK);
  }
  function draw(t) {
    if (!back) back = bake(castle);
    pole(81, 10, 25);
    pole(35, 23, 39);
    pole(127, 23, 39);
    flag(83, 11, 21, 12, t, RED, 0);
    flag(37, 24, 17, 11, t, RED, 1.9);
    flag(129, 24, 17, 11, t, RED, 3.8);
    blit(back);
    // 屋根を走る光
    for (const [cx, apex, half, base, ph] of [[82, 22, 25, 52, 0], [36, 36, 22, 66, 16], [128, 36, 22, 66, 32]]) {
      const v = (t + ph) % 48;
      if (v >= 14) continue;
      const y = apex + 6 + v * 2, w = half * (y - apex) / (base - apex);
      for (let i = 0; i < 6; i++) rect(cx - w * 0.5 + i * 0.5, y - i, 2, 1, ROOF[i > 1 && i < 4 ? 18 : 16]);
    }
    const E = C("#b8780c"), c = C("#fff3a0");
    for (const [at, x, y] of [[4, 82, 85], [20, 36, 92], [36, 128, 120]]) {
      const v = (t - at + 48) % 48;
      if (v < 8) {
        const r = [2, 3, 5, 6, 6, 5, 3, 2][v];
        part(() => {
          rect(x - r, y, r * 2 + 1, 1, c);
          rect(x, y - r, 1, r * 2 + 1, c);
          rect(x - 1, y - 1, 3, 3, C("#ffffff"));
        }, E);
      }
    }
    const s = Math.round(Math.sin(t / 24 * TAU) * 1.4);
    tuft(34, 147, s, GRASS);
    tuft(130, 147, -s, GRASS);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return bld_stone_castle_mini_hi;
}
]);
