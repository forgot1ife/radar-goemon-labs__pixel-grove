window.pixelBatch("6371-mono",[
function(){
const solar_garden_bollard_mono = (() => {
  // 太陽光充電の低い庭灯柱　1-bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  function R(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return [x, y, x1, y1, (X, Y) => {
      if (X < x || X > x1 || Y < y || Y > y1) return false;
      const dx = Math.max(x + r - X, X - x1 + r, 0), dy = Math.max(y + r - Y, Y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.8;
    }];
  }
  // 先細りできる丸端の棒
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.28));
    F(P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), "W", 1.5);
    for (let i = -r; i <= r; i++) { px(x + i, y, "W"); px(x, y + i, "W"); }
  }
  // 左上光源の球面網点
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - 1.3 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  // 縦向き円柱の網点（左寄りに光）
  function cyl(x0, x1, lo = 0, hi = 0.8) {
    return (x) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08);
    };
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 動かない部分は一度だけ描いて使い回す
  const layers = {};
  function bake(key, fn) {
    if (!layers[key]) {
      const keep = g.slice();
      g.fill(0);
      fn();
      layers[key] = g.slice();
      g.set(keep);
    }
    const l = layers[key];
    for (let i = 0; i < N; i++) if (l[i]) g[i] = l[i];
  }

  function ground() {
    F(E(78, 133, 64, 11), (x, y) => (mod(x * 7 + y * 3, 19) < 2 ? "K" : 0.2), 2);
    for (const [x, y, rx] of [[30, 133, 12], [54, 140, 10], [108, 139, 12], [128, 131, 9]]) F(E(x, y, rx, 3.6), sph(x, y, rx, 4, 0, 0.55), 1.5);
    // 支柱
    F(E(78, 133, 23, 7), cyl(55, 101, 0.3, 0.95), 2.5);
    F(R(68, 84, 21, 47), cyl(68, 88, 0.2, 1), 2.5);
    ln(72, 87, 72, 128, "W", 2);
    for (const y of [96, 120]) { F(R(66, y, 25, 4, 1), cyl(66, 90, 0, 0.8), 1.5); }
  }
  function grass(x, y, s) {
    for (const [dx, h] of [[-9, 12], [-4, 19], [1, 15], [6, 21], [10, 11]]) {
      F(C(x + dx * 0.55, y, x + dx + s, y - h, 2.6, 0.5), 0.35, 1.5);
    }
  }
  function scene(f, p) {
    const glow = 0.5 + 0.5 * Math.sin(p);
    // 広がる灯り
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const r = 36 + t * 30;
      const n = Math.round(r * 0.55);
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        const x = 78 + Math.cos(a) * r, y = 68 + Math.sin(a) * r * 0.86;
        if (y > 88 || y < 6) continue;
        const d = t < 0.45 ? 2.2 : t < 0.75 ? 1.5 : 0.8;
        F(E(x, y, d, d), "K", 0);
      }
    }
    for (let k = 0; k < 4; k++) {
      for (const s of [-1, 1]) {
        const a = (k - 1.5) * 0.36;
        const r0 = 29 + glow * 3, r1 = r0 + 7 + glow * 9;
        const x0 = 78 + s * Math.cos(a) * r0, y0 = 68 + Math.sin(a) * r0;
        const x1 = 78 + s * Math.cos(a) * r1, y1 = 68 + Math.sin(a) * r1;
        F(C(x0, y0, x1, y1, 2, 1), "W", 2);
      }
    }
    bake("ground", ground);
    // 灯りの窓
    F(R(57, 52, 43, 33, 3), "W", 3);
    F(R(60, 55, 37, 27), (x, y) => clamp((Math.hypot((x - 78) * 0.9, y - 68) - 6 - glow * 8) / 20) * 0.7, 0);
    F(E(78, 68, 5 + glow * 2, 8 + glow * 2), "W", 1);
    ln(78, 66, 78, 73, "K", 1);
    path([[75, 66], [78, 63], [81, 66], [78, 69], [75, 66]], "K", 1);
    for (const x of [66, 90]) ln(x, 54, x, 83, "K", 3);
    F(R(55, 83, 47, 8, 2), cyl(55, 101, 0.2, 0.95), 2.5);
    // 傘と太陽電池
    F(P([[50, 42], [106, 42], [112, 52], [44, 52]]), cyl(44, 112, 0.35, 0.95), 2.5);
    ln(47, 50, 109, 50, "W", 2);
    F(P([[56, 24], [100, 24], [108, 42], [48, 42]]), "W", 2.5);
    const scan = mod(f * 3, 144);
    F(P([[59, 27], [97, 27], [103, 40], [53, 40]]), (x, y) => {
      if (mod(x + Math.round((y - 33) * (x - 78) * -0.018), 11) === 0 || y === 33) return "W";
      const d = x + y - 70 - scan;
      return d > 0 && d < 14 ? 0.3 : 0.86;
    }, 1.5);
    grass(34, 130, Math.sin(p) * 2);
    grass(122, 128, Math.sin(p + 1.5) * 2);
    spark(96, 28, 9 * Math.max(0, Math.sin(p * 2)));
    for (let k = 0; k < 4; k++) {
      const t = (f / 48 + k / 4) % 1;
      const x = [30, 122, 42, 112][k] + Math.sin(t * 6.28 + k) * 5;
      spark(x, [108, 100, 46, 34][k] - t * 12, 6 * Math.sin(t * Math.PI));
    }
  }

  const FRAMES = 48;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return solar_garden_bollard_mono;
},
function(){
const autumn_mountain_ropeway_mono = (() => {
  // 紅葉の谷を渡るゴンドラ　1-bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  function R(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return [x, y, x1, y1, (X, Y) => {
      if (X < x || X > x1 || Y < y || Y > y1) return false;
      const dx = Math.max(x + r - X, X - x1 + r, 0), dy = Math.max(y + r - Y, Y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.8;
    }];
  }
  function U(...l) {
    return [Math.min(...l.map(a => a[0])), Math.min(...l.map(a => a[1])), Math.max(...l.map(a => a[2])), Math.max(...l.map(a => a[3])),
      (x, y) => l.some(a => x >= a[0] - 1 && x <= a[2] + 1 && y >= a[1] - 1 && y <= a[3] + 1 && a[4](x, y))];
  }
  function I(a, b) {
    return [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function at(dx, dy, fn) {
    const a = OX, b = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = a; OY = b;
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 動かない部分は一度だけ描いて使い回す
  const layers = {};
  function bake(key, fn) {
    if (!layers[key]) {
      const keep = g.slice();
      g.fill(0);
      fn();
      layers[key] = g.slice();
      g.set(keep);
    }
    const l = layers[key];
    for (let i = 0; i < N; i++) if (l[i]) g[i] = l[i];
  }

  function crown(x, y, r, tone) {
    F(I(R(14, 14, 129, 129, 16), U(E(x, y, r, r * 0.85), E(x - r * 0.6, y + r * 0.4, r * 0.7, r * 0.6), E(x + r * 0.65, y + r * 0.35, r * 0.7, r * 0.6))), (X, Y) => {
      const l = ((X - x) * 0.6 + (Y - y)) / r;
      if (mod(X * 5 + Y * 7, 13) === 0) return l < 0 ? "K" : "W";
      return clamp(tone + l * 0.3);
    }, 1.5);
  }
  function landscape() {
    F(R(12, 12, 133, 133, 18), (x, y) => clamp((62 - y) / 60) * 0.3, 3);
    // 雲
    F(U(E(42, 34, 14, 7), E(54, 30, 11, 8), E(65, 35, 12, 6)), "W", 1);
    F(U(E(116, 27, 11, 5), E(126, 29, 10, 4)), "W", 1);
    const inner = R(14, 14, 129, 129, 16);
    const clip = a => I(a, inner);
    // 遠くの峰
    F(clip(P([[10, 84], [34, 58], [48, 68], [74, 40], [98, 70], [116, 56], [148, 86], [148, 110], [10, 110]])), (x, y) => 0.22 + clamp((y - 60) / 80) * 0.2, 2);
    F(P([[64, 51], [74, 40], [84, 53], [78, 50], [74, 56], [70, 50]]), "W", 1);
    ln(74, 41, 86, 70, "K", 1);
    // 両岸の斜面
    F(clip(P([[10, 74], [30, 84], [52, 108], [70, 148], [10, 148]])), hat(6, 1, -1, 2, 0.3), 2);
    F(clip(P([[148, 68], [122, 84], [100, 110], [86, 148], [148, 148]])), hat(6, 1, 1, 2, 0.5), 2);
    // 谷川
    F(clip(P([[70, 108], [84, 108], [80, 122], [96, 145], [58, 145], [76, 124]])), (x, y) => (mod(y * 3 + Math.round(Math.sin(x / 4) * 2), 14) < 3 ? 0.6 : 0.03), 2);
    for (const [x, y, r, t] of [[22, 88, 8, 0.12], [35, 95, 9, 0.6], [21, 105, 10, 0.4], [47, 112, 9, 0.18], [31, 118, 11, 0.75], [54, 128, 9, 0.45], [22, 132, 10, 0.2], [45, 136, 10, 0.62],
      [136, 82, 8, 0.5], [121, 95, 9, 0.15], [137, 104, 10, 0.72], [106, 112, 9, 0.55], [125, 116, 11, 0.3], [99, 128, 9, 0.2], [134, 129, 9, 0.5], [112, 136, 10, 0.68]]) crown(x, y, r, t);
    F(clip(R(10, 143, 140, 6)), 0.6, 0);
  }
  function scene(f, p) {
    bake("land", landscape);
    // 索道
    const cable = x => 42 + (x - 14) * -0.14 + 10;
    ln(15, cable(15), 141, cable(141), "K", 2);
    ln(16, cable(16) - 5, 140, cable(140) - 5, "K", 1);
    // ゴンドラ
    const gx = Math.round(77 + Math.sin(p) * 36), gy = Math.round(cable(gx));
    const sw = Math.round(Math.cos(p * 3) * 1);
    F(E(gx, gy, 5, 3.5), "K", 1);
    ln(gx, gy, gx + sw, gy + 14, "K", 3);
    at(gx + sw, gy + 14, () => {
      F(R(-19, 3, 39, 29, 7), "W", 2.5);
      F(P([[-14, 0], [14, 0], [19, 6], [-19, 6]]), 0.75, 2);
      F(R(-15, 8, 14, 11, 2), lin(-15, 8, -1, 19, 0.85, 0.4), 1.5);
      F(R(3, 8, 14, 11, 2), lin(3, 8, 17, 19, 0.85, 0.4), 1.5);
      ln(-12, 16, -6, 10, "W", 2);
      ln(6, 16, 12, 10, "W", 2);
      F(R(-18, 22, 37, 8, 3), 0.62, 0);
      ln(-18, 22, 18, 22, "K", 2);
      ln(-14, 25, 14, 25, "W", 1);
    });
    // 舞う紅葉
    const leaves = [[30, 20, 0], [62, 46, 0.4], [98, 16, 0.7], [128, 50, 0.2], [48, 76, 0.85], [112, 80, 0.55]];
    for (let k = 0; k < leaves.length; k++) {
      const [sx, sy, o] = leaves[k];
      const t = (f / 48 + o) % 1;
      const x = sx + Math.sin(t * Math.PI * 4 + k) * 8, y = sy + t * 46;
      const a = t * Math.PI * 4 + k, s = Math.sin(t * Math.PI) * 3 + 3.5;
      const c = Math.cos(a), n = Math.sin(a), w = 0.45 + Math.abs(Math.cos(a * 0.7)) * 0.45;
      const at2 = (u, v) => [x + c * u * s - n * v * s * w, y + n * u * s + c * v * s * w];
      F(P([at2(1.8, 0), at2(0.6, 0.8), at2(-0.4, 1), at2(-1.1, 0.4), at2(-1.1, -0.4), at2(-0.4, -1), at2(0.6, -0.8)]), k % 2 ? 0.3 : 0.8, 1.6);
      const stem = at2(-2, 0), tip = at2(1.2, 0);
      ln(stem[0], stem[1], tip[0], tip[1], "K", 1);
      const mid = at2(-0.1, 0);
      for (const v of [-0.7, 0.7]) { const e = at2(0.6, v); ln(mid[0], mid[1], e[0], e[1], "K", 1); }
    }
  }

  const FRAMES = 48;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return autumn_mountain_ropeway_mono;
},
function(){
const ice_crystal_bridge_mono = (() => {
  // 透き通る氷結晶の細橋　1-bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.28));
    F(P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), "W", 1.5);
    for (let i = -r; i <= r; i++) { px(x + i, y, "W"); px(x, y + i, "W"); }
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 動かない部分は一度だけ描いて使い回す
  const layers = {};
  function bake(key, fn) {
    if (!layers[key]) {
      const keep = g.slice();
      g.fill(0);
      fn();
      layers[key] = g.slice();
      g.set(keep);
    }
    const l = layers[key];
    for (let i = 0; i < N; i++) if (l[i]) g[i] = l[i];
  }

  const arch = x => 68 + Math.pow((x - 78) / 66, 2) * 44;
  const under = x => 85 + Math.pow((x - 78) / 66, 2) * 50;
  function gem(x, y, w, h) {
    F(P([[x, y - h], [x + w, y - h * 0.45], [x + w * 0.7, y + 3], [x - w * 0.7, y + 3], [x - w, y - h * 0.45]]), "W", 2);
    F(P([[x, y - h], [x + w, y - h * 0.45], [x + w * 0.7, y + 3], [x, y + 3]]), 0.45, 0);
    ln(x, y - h + 2, x, y + 1, "K", 1);
    ln(x - w * 0.55, y - h * 0.4, x - w * 0.45, y - 2, 0.3, 1);
  }
  function bridge() {
    // 奥の結晶
    for (const [x, h, w] of [[30, 24, 6], [55, 19, 5], [101, 19, 5], [126, 24, 6]]) gem(x, arch(x) - 3, w, h);
    // つらら
    for (const [x, len, w] of [[24, 17, 5], [36, 26, 6], [49, 15, 4], [61, 33, 6], [73, 20, 5], [86, 29, 6], [98, 17, 4], [110, 32, 7], [122, 19, 5], [134, 14, 4]]) {
      const y = under(x) - 4;
      F(P([[x - w, y], [x + w, y], [x + 1, y + len]]), "W", 2);
      F(P([[x, y], [x + w, y], [x + 1, y + len]]), 0.5, 0);
      ln(x - w * 0.4, y + 2, x, y + len * 0.6, 0.2, 1);
    }
    // 橋桁
    const top = [], bot = [];
    for (let x = 18; x <= 138; x += 8) { top.push([x, arch(x)]); bot.push([x, under(x)]); }
    const deck = P(top.concat(bot.reverse()));
    F(deck, (x, y) => {
      const d = (y - arch(x)) / (under(x) - arch(x));
      const facet = mod(Math.floor((x + (y - arch(x)) * 1.6) / 13), 3);
      if (d < 0.22) return 0.04;
      return clamp([0.3, 0.62, 0.86][facet] + (d > 0.75 ? 0.14 : -0.06));
    }, 2.5);
    for (let k = 1; k < 10; k++) {
      const x = 16 + k * 13;
      ln(x, arch(x) + 4, x - 8, under(x - 8) - 2, "W", 1);
    }
    const edge = [];
    for (let x = 20; x <= 134; x += 6) edge.push([x, arch(x) + 4]);
    path(edge, "K", 1);
    path(edge.map(q => [q[0], q[1] - 2]), "W", 2);
    // 両端の氷柱
    for (const s of [-1, 1]) {
      const x = 78 + s * 56;
      gem(x + s * 2, under(x) - 6, 8, 30);
      gem(x - s * 8, under(x) - 2, 5, 17);
    }
  }
  function scene(f, p) {
    bake("bridge", bridge);
    // 表面を流れる冷気
    for (let k = 0; k < 9; k++) {
      const x = 24 + ((f / 48 * 112 / 9) + k * 112 / 9) % 112;
      const lift = 7 + Math.sin(p * 2 + k * 2.1) * 3;
      const r = 1.6 + mod(k, 3) * 0.7;
      F(E(x, arch(x) - lift, r + 1, r * 0.8), "W", 1.4);
      ln(x - r - 8, arch(x - 8) - lift + 1, x - r - 3, arch(x - 4) - lift, "K", 1);
    }
    for (const [x, y, o] of [[78, 50, 0], [32, 66, 0.3], [124, 68, 0.6], [62, 98, 0.8], [112, 108, 0.45], [25, 82, 0.15]]) {
      const t = (f / 24 + o) % 1;
      spark(x, y, t < 0.6 ? 10 * Math.sin(t / 0.6 * Math.PI) : 0);
    }
    for (const [x, o] of [[44, 0], [94, 0.5], [132, 0.25]]) {
      const t = (f / 48 + o) % 1;
      const y = 32 + t * 22;
      ln(x - 4, y, x + 4, y, "K", 3);
      ln(x, y - 4, x, y + 4, "K", 3);
      px(x, y, "W");
      for (const d of [-3, 3]) { px(x + d, y, "W"); px(x, y + d, "W"); }
    }
  }

  const FRAMES = 48;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ice_crystal_bridge_mono;
},
function(){
const quilted_puffer_mittens_mono = (() => {
  // 中綿入りのぷっくり手袋　1-bit 12fps 24コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  function R(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return [x, y, x1, y1, (X, Y) => {
      if (X < x || X > x1 || Y < y || Y > y1) return false;
      const dx = Math.max(x + r - X, X - x1 + r, 0), dy = Math.max(y + r - Y, Y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.8;
    }];
  }
  // 先細りできる丸端の棒
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }];
  }
  function U(...l) {
    return [Math.min(...l.map(a => a[0])), Math.min(...l.map(a => a[1])), Math.max(...l.map(a => a[2])), Math.max(...l.map(a => a[3])),
      (x, y) => l.some(a => x >= a[0] - 1 && x <= a[2] + 1 && y >= a[1] - 1 && y <= a[3] + 1 && a[4](x, y))];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, t = "K", w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.28));
    F(P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), "W", 1.5);
    for (let i = -r; i <= r; i++) { px(x + i, y, "W"); px(x, y + i, "W"); }
  }
  function at(dx, dy, fn) {
    const a = OX, b = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = a; OY = b;
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }

  // キルトのひし形ごとにふくらみを付ける
  function quilt(x, y) {
    const u = mod(x + y + 4, 22) / 22, v = mod(x - y + 4, 22) / 22;
    if (u < 0.07 || v < 0.07) return "K";
    if (u < 0.13 || v < 0.13) return "W";
    const d = Math.hypot(u - 0.38, v - 0.45);
    return clamp(0.08 + d * 0.95 + clamp((x + y * 0.5) / 90) * 0.18);
  }
  function mitten(s) {
    const hand = U(E(0, -14, 27, 34), R(-24, -14, 49, 37, 5), C(s * -16, 2, s * -26, -12, 10, 8));
    F(hand, quilt, 3);
    arc(0, -14, 22, 29, s < 0 ? 3.5 : 3.7, s < 0 ? 4.5 : 4.7, "W", 3);
    path([[s * -18, -10], [s * -19, 2], [s * -13, 12]], "K", 2);
    // 手首のボア
    const fur = U(R(-27, 22, 55, 18, 8), E(-20, 24, 9, 8), E(-7, 22, 9, 7), E(7, 22, 9, 7), E(20, 24, 9, 8), E(-18, 37, 10, 7), E(-4, 39, 10, 7), E(10, 39, 10, 7), E(21, 36, 9, 7));
    F(fur, (x, y) => clamp((y - 28) / 22) * 0.4 + clamp((x - 8) / 40) * 0.25, 2.5);
    for (const [x, y] of [[-19, 27], [-7, 33], [5, 26], [17, 32], [-13, 40], [3, 39]]) path([[x - 3, y], [x, y + 2], [x + 3, y - 1]], "K", 1);
  }
  function scene(f, p) {
    const sw = Math.sin(p);
    const lx = 46 + Math.round(sw * 2), rx = 110 - Math.round(sw * 2);
    const ly = 92 + Math.round(Math.sin(p) * 3), ry = 92 - Math.round(Math.sin(p) * 3);
    // つなぎひも
    const cord = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      cord.push([lx + (rx - lx) * t, ly + 36 + (ry - ly) * t - Math.sin(t * Math.PI) * (108 + sw * 3)]);
    }
    path(cord, "K", 5);
    path(cord, "W", 2);
    at(lx, ly, () => mitten(-1));
    at(rx, ry, () => mitten(1));
    spark(78, 70, 9 * Math.max(0, Math.sin(p * 2)));
    spark(20, 36, 7 * Math.max(0, Math.sin(p + 1)));
    spark(136, 34, 7 * Math.max(0, Math.sin(p + 4)));
  }

  const FRAMES = 24;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quilted_puffer_mittens_mono;
},
function(){
const iced_yuzu_honey_tea_mono = (() => {
  // 輪切りゆずの蜂蜜アイス茶　1-bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  // 先細りできる丸端の棒
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }];
  }
  function I(a, b) {
    return [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, t = "K", w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.28));
    F(P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), "W", 1.5);
    for (let i = -r; i <= r; i++) { px(x + i, y, "W"); px(x, y + i, "W"); }
  }
  function at(dx, dy, fn) {
    const a = OX, b = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = a; OY = b;
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 動かない部分は一度だけ描いて使い回す
  const layers = {};
  function bake(key, fn) {
    if (!layers[key]) {
      const keep = g.slice();
      g.fill(0);
      fn();
      layers[key] = g.slice();
      g.set(keep);
    }
    const l = layers[key];
    for (let i = 0; i < N; i++) if (l[i]) g[i] = l[i];
  }

  function yuzu(x, y, r, a) {
    F(E(x, y, r, r), 0.55, 2);
    F(E(x, y, r - 2.5, r - 2.5), "W", 0);
    F(E(x, y, r - 5, r - 5), 0.2, 0);
    for (let k = 0; k < 8; k++) {
      const b = a + k * Math.PI / 4;
      ln(x, y, x + Math.cos(b) * (r - 4), y + Math.sin(b) * (r - 4), "W", 2);
    }
    for (let k = 0; k < 8; k++) {
      const b = a + (k + 0.5) * Math.PI / 4;
      px(x + Math.cos(b) * (r - 8), y + Math.sin(b) * (r - 8), "K");
    }
    F(E(x, y, 3, 3), "W", 1);
  }
  function ice(x, y, s, a) {
    const c = Math.cos(a) * s, n = Math.sin(a) * s;
    const q = [[x - c + n, y - n - c], [x + c + n, y + n - c], [x + c - n, y + n + c], [x - c - n, y - n + c]];
    F(P(q), lin(x - s, y - s, x + s, y + s, 0, 0.35), 2);
    path([[q[3][0] * 0.75 + x * 0.25, q[3][1] * 0.75 + y * 0.25], [q[0][0] * 0.75 + x * 0.25, q[0][1] * 0.75 + y * 0.25], [q[1][0] * 0.75 + x * 0.25, q[1][1] * 0.75 + y * 0.25]], "W", 2);
  }
  const GLASS = [[34, 36], [116, 36], [104, 139], [46, 139]];
  function back() {
    F(E(75, 141, 41, 4), 0.45, 0);
    // 奥のストロー
    F(C(122, 14, 92, 112, 4.5), hat(9, 1, 2, 4, "W"), 2);
    F(P(GLASS), "W", 3);
  }
  function scene(f, p) {
    bake("back", back);
    const wave = x => 52 + Math.sin(x / 11 + p) * 1.6;
    const tea = [[39, 52], [111, 52], [101, 130], [49, 130]];
    F(I(P(tea), [39, 49, 111, 130, (x, y) => y >= wave(x)]), (x, y) => {
      return clamp((y - 58) / 84) * 0.72 + clamp(Math.abs((x - 72) / 38) - 0.45) * 0.4 + 0.06;
    }, 0);
    ln(46, 130, 104, 130, "K", 2);
    const edge = [];
    for (let x = 39; x <= 111; x += 4) edge.push([x, wave(x)]);
    path(edge, "K", 2);
    // ゆずと氷
    const b = k => Math.round(Math.sin(p + k * 1.7) * 2.5);
    ice(94, 68 + b(1), 11, 0.35 + Math.sin(p) * 0.08);
    yuzu(62, 75 + b(0), 20, 0.3 + Math.sin(p) * 0.12);
    ice(61, 105 + b(2), 10, -0.45 + Math.sin(p + 2) * 0.1);
    yuzu(86, 105 + b(3), 16, 0.9 - Math.sin(p) * 0.12);
    // 気泡
    for (const [x, o, r] of [[50, 0, 2], [72, 0.3, 1.5], [98, 0.6, 2.4], [58, 0.75, 1.5], [78, 0.1, 2], [95, 0.45, 1.5]]) {
      const t = (f / 24 + o) % 1;
      const y = 124 - t * 66;
      F(E(x + Math.sin(t * 9) * 1.5, y, r, r), "W", 1);
    }
    // グラスの反射と水滴
    path([[42, 58], [49, 122]], "W", 3);
    path([[107, 62], [103, 96]], "W", 1);
    for (const [x, y] of [[47, 90], [104, 112], [98, 56]]) {
      F(E(x, y, 2.4, 3.2), "W", 1.2);
      px(x + 1, y + 1, "K");
    }
    F(E(75, 134, 26, 3), 0.2, 1);
    // 飲み口
    arc(75, 36, 41, 6, 0, Math.PI * 2, "K", 5);
    arc(75, 36, 41, 6, 0, Math.PI * 2, "W", 1);
    ln(111, 50, 103, 76, "K", 1);
    // 縁に差した輪切り
    at(36, 36, () => yuzu(0, 0, 16, 0.2));
    spark(130, 62, 9 * Math.max(0, Math.sin(p * 2)));
    spark(24, 96, 7 * Math.max(0, Math.sin(p * 2 + 2.6)));
  }

  const FRAMES = 48;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_yuzu_honey_tea_mono;
},
function(){
const balsa_glider_plane_mono = (() => {
  // 軽木のゴム飛ばし飛行機  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 24;
    const bob = Math.round(Math.sin(t * Math.PI / 12) * 7.5);
    const pitch = Math.sin(t * Math.PI / 12 - 0.5) * 0.05;
    const cx = 78, cy = 80 + bob;
    const K = 2.16;
    const P = (x, y) => rot(x * K, y * K + bob, cx, cy, pitch);

    // Back far wing (clean light woodgrain + engraved dark stripe)
    const bw = [P(28, 28), P(44, 17), P(51, 20), P(36, 33)];
    poly(bw, (x, y) => ink(0.88 - (y - 35) * 0.004, x, y, "grain"));
    poly([P(39, 20), P(45, 17), P(49, 19), P(43, 23)], (x, y) => ink(0.32, x, y, "hatch"));
    edgeLine(bw, 2, 0.8);

    // Tail vertical fin (woodcut crosshatched red racing stripe)
    const tf = [P(9, 29), P(17, 25), P(20, 38), P(12, 39)];
    poly(tf, (x, y) => ink(y < 68 + bob ? 0.42 : 0.25, x, y, "cross"));
    line(...P(11, 30), ...P(17, 27), 1, 0.8);
    edgeLine(tf, 2, 0.9);

    // Tail horizontal stabilizer
    const ts = [P(7, 40), P(19, 36), P(23, 39), P(11, 44)];
    poly(ts, (x, y) => ink(0.86, x, y, "grain"));
    edgeLine(ts, 2, 0.8);

    // Long slender cream balsa fuselage beam + twisted rubber band line
    const f0 = P(10, 41), f1 = P(57, 29);
    capsule(f0[0], f0[1], f1[0], f1[1], 4.8, (x, y, u, nd, dx, dy) =>
      nd > 0.72 ? 2 : dy < -0.25 ? 1 : ink(0.76 - dy * 0.35, x, y, "grain")
    );
    for (let i = 0; i < 8; i++) {
      const u = 0.14 + i * 0.1;
      const rx0 = f0[0] + (f1[0] - f0[0]) * u;
      const ry0 = f0[1] + (f1[1] - f0[1]) * u + 7;
      line(rx0, ry0, rx0 + 7.5, ry0 - 2 + ((i + t) % 2 === 0 ? 2.2 : -2.2), 2, 1.1);
    }

    // Front main swept balsa wing + engraved wing ribs & dark accent stripe
    const fw = [P(24, 36), P(36, 33), P(50, 46), P(38, 52)];
    poly(fw, (x, y) => ink(0.88 - ((x - 52) * 0.004), x, y, "grain"));
    poly([P(30, 41), P(42, 38), P(45, 42), P(34, 46)], (x, y) => ink(0.30, x, y, "hatch"));
    line(...P(28, 35), ...P(39, 46), 2, 0.7);
    line(...P(33, 34), ...P(44, 45), 2, 0.7);
    line(...P(26, 38), ...P(38, 50), 1, 1.1);
    edgeLine(fw, 2, 1.0);

    // Nose hub & spinning woodcut propeller blades
    const nPos = P(57, 29);
    ellipse(nPos[0], nPos[1], 6.4, 5.8, (x, y, u, v, d) => d > 0.75 ? 2 : ink(0.42 - u * 0.25 - v * 0.2, x, y, "hatch"));
    const pCen = P(60, 28);
    const spin = (t / 24) * Math.PI * 8;
    for (let k = 0; k < 2; k++) {
      const a = spin + k * Math.PI;
      capsule(pCen[0], pCen[1], pCen[0] + Math.sin(a) * 8, pCen[1] + Math.cos(a) * 23, 2.8,
        (x, y, u, nd) => nd > 0.65 ? 2 : ink(0.82 - u * 0.35, x, y, "grain")
      );
    }
    ring(pCen[0], pCen[1], 8, 22, 0.6, 2, spin + 0.3, spin + 1.0);
    ellipse(pCen[0], pCen[1], 3.4, 3.4, 1);
    outlineInk(2);
    if (t % 12 < 8) {
      const wx = 18 + (t % 6) * 2;
      line(wx - 4, 52 + bob, wx + 8, 49 + bob, 2, 0.8);
      line(wx + 2, 108 + bob, wx + 14, 103 + bob, 2, 0.8);
    }

    return flush();
  };
})();
return balsa_glider_plane_mono;
},
function(){
const fencing_scoring_box_mono = (() => {
  // フェンシングの得点ランプ器  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const hit = ((t + 10) % 36) >= 6 && ((t + 10) % 36) <= 26;
    const peak = ((t + 10) % 36) >= 8 && ((t + 10) % 36) <= 16;

    bez([24, 112], [14, 124], [28, 132], 3.5, 2, 16);
    bez([132, 112], [142, 124], [128, 132], 3.5, 2, 16);
    rrect(32, 114, 20, 12, 3, (x, y) => ink(y < 120 ? 0.55 : 0.25, x, y, "vert"));
    rrect(104, 114, 20, 12, 3, (x, y) => ink(y < 120 ? 0.55 : 0.25, x, y, "vert"));

    // Main sturdy dark scoring box housing (rich crosshatched metal!)
    rrect(22, 46, 112, 74, 10, (x, y, u, v) => {
      if (v < 0.12) return 1;
      if (v > 0.88) return ink(0.18, x, y, "cross");
      return ink(0.32 + (u < 0.08 ? 0.25 : 0) - (u > 0.92 ? 0.15 : 0), x, y, "cross");
    });
    rrect(30, 56, 96, 52, 6, (x, y, u, v) => (v < 0.08 || u < 0.03 || u > 0.97) ? 2 : ink(0.18, x, y, "hatch"));
    line(30, 50, 124, 50, 1, 1.0);

    // Left bezel & standby red lamp (darker hatch with louver lines)
    ellipse(56, 82, 23, 23, (x, y, u, v, d) => d > 0.90 ? 2 : ink(0.75 - (u + v) * 0.3, x, y, "vert"));
    ellipse(56, 82, 18.5, 18.5, (x, y, u, v, d) => {
      if (d > 0.90) return 2;
      if (Math.hypot(u + 0.34, v + 0.34) < 0.25) return 1;
      if (Math.abs(v - 0.32) < 0.08 || Math.abs(v + 0.30) < 0.08) return 2;
      return ink(0.34 - (u + v) * 0.18, x, y, "hatch");
    });

    // Right bezel & LIT green lamp (dazzling stark paper white with radial tick rays!)
    ellipse(100, 82, 23, 23, (x, y, u, v, d) => d > 0.90 ? 2 : ink(0.78 - (u + v) * 0.3, x, y, "vert"));
    ellipse(100, 82, 18.5, 18.5, (x, y, u, v, d) => {
      if (d > 0.90) return 2;
      if (hit) {
        if (d < (peak ? 0.65 : 0.48)) return 1;
        return ink(0.92 - d * 0.45, x, y, "stipple");
      }
      if (Math.hypot(u + 0.34, v + 0.34) < 0.20) return 1;
      return ink(0.28, x, y, "cross");
    });

    rrect(74, 98, 8, 7, 1, hit ? 1 : 2);
    rrect(68, 34, 20, 12, 3, (x, y, u) => ink(0.75 - u * 0.4, x, y, "vert"));
    outlineInk(3);

    if (hit) {
      const burst = t - 6;
      sparkle(100, 42 - Math.round((burst % 10)), peak ? 8 : 5);
      sparkle(126, 56, 6);
      line(100, 48, 100, 30, 2, 1.3);
      line(120, 58, 134, 44, 2, 1.3);
      line(124, 82, 138, 82, 2, 1.3);
    }

    return flush();
  };
})();
return fencing_scoring_box_mono;
},
function(){
const stained_glass_moon_charm_mono = (() => {
  // 三日月のステンド飾り  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const swing = Math.sin(t * Math.PI / 24) * 0.14;
    const pivX = 78, pivY = 19;
    const P = (x, y) => rot(x, y, pivX, pivY, swing);

    ring(pivX, pivY, 6.5, 6.5, 1.8, 2);
    ring(pivX, pivY, 6.5, 6.5, 0.7, 1, Math.PI * 1.1, Math.PI * 1.6);
    const chEnd = P(78, 39);
    line(pivX, pivY + 6, chEnd[0], chEnd[1], 2, 1.6);

    const moonC = P(76, 82), cutC = P(93, 76);
    for (let y = 30; y < 136; y++) {
      for (let x = 28; x < 132; x++) {
        const d1 = Math.hypot(x - moonC[0], y - moonC[1]);
        const d2 = Math.hypot(x - cutC[0], y - cutC[1]);
        if (d1 <= 44 && d2 >= 31) {
          const lp = rot(x, y, pivX, pivY, -swing);
          const ang = Math.atan2(lp[1] - 82, lp[0] - 76);
          const rad = Math.hypot(lp[0] - 76, lp[1] - 82);
          const seg = Math.floor((ang + Math.PI) / 0.68);
          const seamA = Math.abs(((ang + Math.PI) % 0.68) - 0.34) > 0.305;
          const seamR = Math.abs(rad - 33.8) < 1.6;
          if (seamA || seamR || d1 > 41 || d2 < 34) px(x, y, 2);
          else {
            const inner = rad < 33.8;
            const modes = ["hatch", "rhatch", "cross", "stipple"];
            const lit = inner ? (seg % 2 === 0 ? 0.86 : 0.64) : (seg % 3 === 0 ? 0.56 : 0.30);
            px(x, y, ink(lit, x, y, modes[seg & 3]));
          }
        }
      }
    }

    const stTop = P(93, 58), stPos = P(95, 82);
    line(stTop[0], stTop[1], stPos[0], stPos[1], 2, 1.2);
    const sPts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + swing;
      const rr = i % 2 === 0 ? 12.2 : 5.4;
      sPts.push([stPos[0] + Math.cos(a) * rr, stPos[1] + Math.sin(a) * rr]);
    }
    poly(sPts, (x, y) => ink(0.86 - (x - stPos[0]) * 0.02, x, y, "stipple"));
    edgeLine(sPts, 2, 1.2);

    const bdTop = P(72, 123), bdPos = P(72, 132);
    line(bdTop[0], bdTop[1], bdPos[0], bdPos[1] - 4, 2, 1.2);
    ellipse(bdPos[0], bdPos[1], 5.6, 7.2, (x, y, u, v, d) => d > 0.72 ? 2 : ink(0.75 - (u + v) * 0.3, x, y, "hatch"));
    outlineInk(2);

    if (Math.sin(t * Math.PI / 12) > 0.25) sparkle(...P(43, 67), 7);
    if (Math.sin((t + 16) * Math.PI / 12) > 0.25) sparkle(...P(102, 108), 6);

    return flush();
  };
})();
return stained_glass_moon_charm_mono;
},
function(){
const wooden_rain_wheel_mono = (() => {
  // 砂が鳴る回転木製ドラム  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const ang = (t / 48) * Math.PI * 2;
    const cx = 78, cy = 78;

    ellipse(cx + 4, cy + 6, 48, 48, (x, y) => ink(0.24, x, y, "cross"));
    ellipse(cx, cy, 48, 48, (x, y, u, v, d) => {
      if (d > 0.94) return 2;
      return ink(0.68 - u * 0.28 - v * 0.32, x, y, "grain");
    });
    for (let i = 0; i < 8; i++) {
      const a = ang + (i / 8) * Math.PI * 2;
      ellipse(cx + Math.cos(a) * 41, cy + Math.sin(a) * 41, 3.0, 3.0, 2);
      px(Math.round(cx + Math.cos(a) * 41 - 1), Math.round(cy + Math.sin(a) * 41 - 1), 1);
    }

    ellipse(cx, cy, 35.5, 35.5, (x, y, u, v, d) => {
      if (d > 0.92) return 2;
      if (u + v < -0.68) return 1;
      return ink(0.84 - d * 0.16, x, y, "stipple");
    });
    for (let i = 0; i < 4; i++) {
      const a = ang + i * (Math.PI / 2);
      capsule(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, cx + Math.cos(a) * 33, cy + Math.sin(a) * 33, 2.8,
        (x, y, u, nd) => nd > 0.65 ? 2 : ink(0.55, x, y, "grain")
      );
    }
    ellipse(cx, cy, 7.8, 7.8, (x, y, u, v, d) => d > 0.72 ? 2 : ink(0.75 - u * 0.3, x, y, "grain"));

    for (let i = 0; i < 24; i++) {
      const seed = (i * 19 + 7) % 29;
      const fall = ((t * 3.0 + seed * 3.7) % 56) - 28;
      const sx = cx + Math.sin(seed * 1.3 + ang * 0.4) * 25;
      const sy = cy + fall;
      if (Math.hypot(sx - cx, sy - cy) < 32) ellipse(sx, sy, 1.5, 1.5, 2);
    }
    ellipse(cx, cy + 27, 20, 7.5, (x, y, u, v) => {
      if (Math.hypot(x - cx, y - cy) > 34) return 0;
      return ink(0.68 - v * 0.4, x, y, "stipple");
    });
    line(54, 63, 67, 50, 1, 1.3);
    outlineInk(3);

    const p1 = (t % 24) / 24;
    if (p1 < 0.85) {
      const rr = 52 + p1 * 15;
      ring(cx, cy, rr, rr, 1.0, 2, -0.55, 0.55);
      ring(cx, cy, rr, rr, 1.0, 2, Math.PI - 0.55, Math.PI + 0.55);
    }

    return flush();
  };
})();
return wooden_rain_wheel_mono;
},
function(){
const braided_hemp_cord_mono = (() => {
  // 撚り合わせた太い麻紐巻き  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 40;
    const sway = Math.sin(t * Math.PI / 20) * 6.5;
    const cx = 74, cy = 76;

    for (let layer = 0; layer < 3; layer++) {
      const ly = cy + 22 - layer * 20;
      const rx = 43 - layer * 3, ry = 22.5 - layer * 1.0;
      if (layer === 2) ellipse(cx, ly, rx - 10, ry - 6, (x, y) => ink(0.14, x, y, "cross"));
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        if (Math.sin(a) < -0.15 && layer < 2) continue;
        const twist = Math.sin(a * 14 + layer * 1.8);
        ellipse(cx + Math.cos(a) * rx, ly + Math.sin(a) * ry, 10.0, 9.2, (x, y, u, v, d) => {
          if (d > 0.86) return 2;
          if (Math.abs(twist) > 0.82 && v > -0.15) return 2;
          return ink(0.76 - v * 0.34 - u * 0.16 + twist * 0.22, x, y, "hatch");
        });
      }
    }
    for (let i = 0; i <= 22; i++) {
      const a = 0.4 + (i / 22) * Math.PI * 1.65;
      const twist = Math.sin(a * 10);
      ellipse(cx + Math.cos(a) * 25, cy - 19 + Math.sin(a) * 13, 7.8, 7.0, (x, y, u, v, d) =>
        d > 0.84 ? 2 : ink(0.78 - v * 0.3 + twist * 0.24, x, y, "hatch")
      );
    }
    const tx = 125 + sway * 0.5, ty = 112 - Math.abs(sway) * 0.4;
    bez([106, 95], [119 + sway * 0.3, 95], [tx, ty], 7.2, (x, y, u, nd, dx, dy) =>
      nd > 0.8 ? 2 : ink(0.74 - dy * 0.32 + Math.sin(u * 18) * 0.22, x, y, "hatch")
    , 28);
    for (let k = -2; k <= 2; k++) {
      line(tx + 2, ty + k * 1.3, tx + 11 + sway * (0.25 + k * 0.08), ty + k * 4.2 + Math.sin(t * Math.PI / 10 + k) * 2.5, 2, 0.9);
    }
    capsule(32, 62, 37, 94, 4.4, (x, y, u, nd, dx) => nd > 0.72 ? 2 : ink(0.55 - dx * 0.35, x, y, "vert"));
    outlineInk(3);

    return flush();
  };
})();
return braided_hemp_cord_mono;
}
]);
