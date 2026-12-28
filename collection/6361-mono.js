window.pixelBatch("6361-mono",[
function(){
const diving_puffin_chick_mono = (() => {
  // よちよち歩くツノメドリ雛　1-bit 12fps 24コマ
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
  function arc(cx, cy, rx, ry, a0, a1, t = "K", w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  function at(dx, dy, fn) {
    const a = OX, b = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = a; OY = b;
  }
  // 左上光源の球面網点
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - 1.3 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }

  // ふわふわの縁
  function fluff(cx, cy, rx, ry, amp, n) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? amp : 0;
      pts.push([cx + Math.cos(a) * (rx + r), cy + Math.sin(a) * (ry + r)]);
    }
    return P(pts);
  }
  const down = (x, y) => (mod(x + y * 2, 9) === 0 && mod(x - y, 4) < 2 ? "W" : sph(66, 72, 62, 70, 0.45, 0.95)(x, y));
  function foot(x, y) {
    F(P([[x - 4, y - 9], [x + 5, y - 9], [x + 5, y - 3], [x + 18, y + 3], [x + 10, y + 5], [x + 5, y + 2], [x, y + 6], [x - 6, y + 3], [x - 12, y + 5], [x - 6, y - 4]]), 0.22, 2.5);
    ln(x, y - 4, x + 9, y + 2, "K", 1);
    ln(x - 1, y - 3, x - 6, y + 2, "K", 1);
  }
  function scene(f, p) {
    const s = Math.sin(p), sway = Math.round(s * 5), up = Math.round(Math.abs(Math.cos(p)) * 2);
    const flap = Math.sin(p * 2) * 0.45;
    F(E(78 + sway / 2, 143, 40, 3), 0.45, 0);
    foot(60, 136 - Math.round(Math.max(0, s) * 7));
    foot(92, 136 - Math.round(Math.max(0, -s) * 7));
    at(sway, -up, () => {
      // 後ろ側の翼
      F(E(118, 92 - flap * 12, 9, 23, -0.75 - flap), 0.82, 2.5);
      F(fluff(78, 100, 40, 31, 3, 24), down, 2.5);
      F(fluff(75, 56, 33, 30, 2.5, 22), down, 2.5);
      // 胸と頬の白
      F(fluff(78, 107, 26, 22, 2.5, 18), sph(72, 100, 36, 32, 0, 0.42), 1.5);
      for (const [x, y] of [[68, 100], [84, 104], [74, 114], [90, 116], [64, 112]]) path([[x - 3, y - 2], [x, y], [x + 3, y - 2]], "K", 1);
      F(fluff(84, 63, 22, 18, 1.5, 18), sph(76, 56, 36, 30, 0, 0.3), 1.5);
      // 冠の毛
      path([[72, 27], [70, 17], [76, 14]], "K", 3);
      path([[77, 27], [81, 19], [88, 19]], "K", 3);
      // 目
      const blink = f === 19 || f === 20;
      if (blink) path([[75, 56], [80, 59], [86, 56]], "K", 3);
      else {
        F(E(81, 56, 7, 8), "K", 1);
        F(R(77, 51, 4, 4), "W", 0);
        F(R(83, 59, 2, 2), "W", 0);
      }
      // くちばし
      F(P([[99, 54], [113, 56], [130, 68], [114, 70], [109, 77], [99, 72]]), "W", 2.5);
      F(P([[99, 54], [113, 56], [120, 61], [99, 63]]), 0.62, 0);
      ln(99, 67, 127, 68, "K", 2);
      path([[107, 56], [105, 64], [107, 73]], "K", 2);
      path([[115, 58], [113, 63], [115, 67]], "K", 1);
      px(103, 58, "W");
      for (let k = 0; k < 3; k++) ln(92 + k * 3, 73 + k, 91 + k * 3, 76 + k, "K", 1);
      // 手前の翼
      const a = 0.55 + flap;
      const wx = 46, wy = 92, ex = wx - Math.sin(a) * 30, ey = wy + Math.cos(a) * 30;
      F(C(wx, wy, ex, ey, 12, 4), (x, y) => (mod(x * 2 + y, 8) < 1 ? "W" : 0.86), 2.5);
      arc(wx + 2, wy + 2, 9, 9, 3.3, 4.8, "W", 2);
    });
    if (Math.abs(s) > 0.85) {
      const x = s > 0 ? 34 : 122;
      F(E(x, 139, 4, 2.5), "W", 1.5);
      F(E(x - Math.sign(s) * 9, 135, 2.2, 2), "W", 1.2);
    }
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
return diving_puffin_chick_mono;
},
function(){
const crispy_garlic_toast_mono = (() => {
  // 香ばしいガーリックトースト　1-bit 12fps 36コマ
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
  // 左上光源の球面網点
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - 1.3 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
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

  const TILT = -0.2, TC = Math.cos(TILT), TS = Math.sin(TILT);
  function crumb(x, y) {
    const u = (x - 78) * TC + (y - 92) * TS, v = (y - 92) * TC - (x - 78) * TS;
    const d = Math.hypot(u / 56, v / 25);
    if (d > 0.86) return 0.5 + (d - 0.86) * 1.6;
    if (d > 0.74) return 0.22;
    return 0.04;
  }
  function toast() {
    // 側面の皮
    const side = (x, y) => (mod(x + Math.round(Math.sin(y / 4) * 3), 14) < 2 ? 0.95 : 0.45 + clamp((x - 40) / 110) * 0.4);
    F(U(E(78, 106, 65, 33, TILT), E(78, 99, 65, 33, TILT)), side, 3);
    F(E(78, 92, 65, 33, TILT), (x, y) => (mod(x * 3 + y * 5, 11) < 2 ? "K" : 0.62), 2);
    F(E(78, 92, 56, 25, TILT), crumb, 2);
    // 気泡の穴
    for (const [x, y, rx, ry] of [[32, 101, 5, 3], [120, 80, 7, 3.5], [108, 101, 4, 2.5], [55, 111, 5, 2.5], [45, 85, 3.5, 2.2], [99, 75, 3, 2]]) {
      F(E(x, y, rx, ry, TILT), 0.45, 1);
      arc(x, y + 1, rx, ry, 0.3, 2.8, "W", 1);
    }
    for (const x of [24, 46, 72, 100, 124]) ln(x, 132 - (x - 20) * 0.22, x + 8, 133 - (x - 20) * 0.22, "W", 2);
  }
  function parsley(x, y, s) {
    F(U(E(x - 3 * s, y + 1, 4, 2.4, 0.4 * s), E(x + 2 * s, y - 2, 4, 2.6, -0.6 * s), E(x + 2 * s, y + 2, 3.4, 2.2, 0.5 * s)), 0.5, 1);
    ln(x - 4 * s, y + 1, x + 3 * s, y - 2, "K", 1);
    px(x + 2 * s, y - 3, "W"); px(x - 3 * s, y, "W");
  }
  function scene(f, p) {
    bake("toast", toast);
    // 溶けたバター
    const butter = U(E(76, 92, 31, 14, TILT), E(98, 93, 17, 9), E(57, 100, 15, 8), C(100, 96, 113, 98, 4, 3));
    F(butter, lin(60, 80, 100, 108, 0, 0.3), 2);
    F(P([[60, 80], [82, 77], [90, 85], [68, 89]]), "W", 1.8);
    F(P([[68, 89], [90, 85], [90, 90], [68, 94]]), 0.42, 1.2);
    F(P([[60, 80], [68, 89], [68, 94], [60, 85]]), 0.25, 1.2);
    // 艶が横切る
    const s = 34 + (f % 36) * 3.4;
    F(I(butter, P([[s + 6, 72], [s + 12, 72], [s - 6, 116], [s - 12, 116]])), "W", 0);
    arc(78, 93, 26, 11, 0.5, 1.6, "W", 2);
    for (const [x, y] of [[47, 92], [94, 78], [105, 90], [70, 105]]) F(E(x, y, 5, 3.4, x), sph(x, y, 6, 5, 0, 0.55), 1.6);
    for (const [x, y, k] of [[55, 93, 1], [82, 99, -1], [102, 82, 1], [76, 75, -1], [42, 103, -1], [116, 89, -1]]) parsley(x, y, k);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const bx = 50 + k * 28;
      const t = ((f + k * 12) % 36) / 36;
      const top = 56 - t * 30, pts = [];
      for (let j = 0; j <= 5; j++) pts.push([bx + Math.sin(j * 1.15 + p * 2 + k * 2) * 4.5, top + j * 4]);
      const w = t < 0.72 ? 3 : 1;
      path(pts, "K", w + 4);
      path(pts, "W", w);
    }
    spark(64, 83, f % 18 < 10 ? 8 * Math.sin((f % 18) / 10 * Math.PI) : 0);
    spark(108, 99, 6 * Math.max(0, Math.sin(p * 2 + 3)));
  }

  const FRAMES = 36;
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
return crispy_garlic_toast_mono;
},
function(){
const blinking_eyelid_lash_mono = (() => {
  // ぱちりと瞬くまつげの瞳　1-bit 12fps 48コマ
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

  function lids(open, cx, cy, W, botY) {
    // まぶたの肌
    const skin = [];
    for (let i = 0; i <= 24; i++) { const u = i / 12 - 1; skin.push([cx + u * (W + 4), cy - (1 - u * u) * 50 - u * 4]); }
    for (let i = 24; i >= 0; i--) { const u = i / 12 - 1; skin.push([cx + u * (W + 4), botY(u) + (1 - u * u) * 5 + 1]); }
    F(P(skin), (x, y) => clamp((cy - 18 - y) / 50 + 0.08) * 0.55 + clamp((Math.abs(x - cx) - 34) / 50) * 0.35, 2);
    // 二重の線と眉
    const crease = [];
    for (let i = 2; i <= 22; i++) { const u = i / 12 - 1; crease.push([cx + u * W, cy - (1 - u * u) * 49 - u * 4 + (1 - open) * 9]); }
    path(crease, "K", 2);
    F(U(C(30, 30, 62, 21, 3, 5), C(62, 21, 100, 22, 5, 4), C(100, 22, 130, 34, 4, 1.5)), hat(4, 1, 1, 2, 0.75), 1.5);
  }
  function scene(f, p) {
    const k = f - 30;
    const open = k >= 0 && k < 10 ? [0.7, 0.35, 0.08, 0, 0, 0.12, 0.35, 0.62, 0.84, 0.95][k] : 1;
    const cx = 75, cy = 88, W = 51;
    const topY = u => cy - (1 - u * u) * (open * 42 - (1 - open) * 16) - u * 3;
    const botY = u => cy + (1 - u * u) * 29 - u * 3;
    const eye = [], upper = [];
    for (let i = 0; i <= 24; i++) { const u = i / 12 - 1; upper.push([cx + u * W, topY(u)]); }
    for (let i = 0; i <= 24; i++) eye.push(upper[i]);
    for (let i = 24; i >= 0; i--) { const u = i / 12 - 1; eye.push([cx + u * W, botY(u)]); }
    // 開いている間の肌と眉は動かないので使い回す
    const face = () => lids(open, cx, cy, W, botY);
    if (open === 1) bake("face", face);
    else face();
    if (open > 0.05) {
      const ball = P(eye);
      F(ball, (x, y) => clamp((y - cy + 18) / -26) * 0.5 + clamp((Math.abs(x - cx) - 36) / 30) * 0.4, 2);
      const ix = cx + Math.round(Math.sin(p) * 3), iy = 88;
      F(I(E(ix, iy, 27, 27), ball), "K", 0);
      F(I(E(ix, iy, 24, 24), ball), (x, y) => {
        const dx = x - ix, dy = y - iy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        let v = clamp(0.62 - dy / 40);
        if (mod(Math.round(a * 16 + Math.sin(d / 2)), 4) === 0 && d > 12) v += 0.32;
        if (d > 21) v = 0.85;
        return v;
      }, 0);
      F(I(E(ix, iy, 12, 13), ball), "K", 0);
      F(I(E(ix - 9, iy - 8, 7.5, 7), ball), "W", 1.5);
      F(I(E(ix + 11, iy + 11, 3.5, 3.5), ball), "W", 0);
      const tw = Math.max(0, Math.sin(p * 3));
      if (open > 0.9) spark(ix - 9, iy - 8, 6 + 9 * tw);
      F(E(cx - W + 7, cy + 4, 4, 3), 0.35, 1);
    }
    // 上まぶたの縁とまつげ
    for (let i = 0; i < 24; i++) {
      const u = i / 12 - 1;
      F(C(upper[i][0], upper[i][1], upper[i + 1][0], upper[i + 1][1], 2.4 + (1 - u * u) * 2.2), "K", 0);
    }
    for (let k = 0; k < 11; k++) {
      const u = -0.92 + k * 0.184, x = cx + u * W, y = topY(u);
      const len = 12 + (1 - u * u) * 7 + (u > 0 ? u * 2 : 0);
      const dir = open > 0.3 ? -1 : 1;
      const mx = x + u * len * 0.55, my = y + dir * len * 0.62;
      F(U(C(x, y, mx, my, 3, 1.8), C(mx, my, mx + u * len * 0.5 + 3, my + dir * len * 0.34, 1.8, 0.4)), "K", 0);
    }
    const low = [];
    for (let i = 1; i < 24; i++) { const u = i / 12 - 1; low.push([cx + u * W, botY(u)]); }
    path(low, "K", 3);
    for (let k = 0; k < 7; k++) {
      const u = -0.6 + k * 0.22, x = cx + u * W, y = botY(u) + 2;
      path([[x, y], [x + u * 5 + 1, y + 5], [x + u * 9 + 3, y + 8]], "K", 2);
    }
    spark(135, 56, 7 * Math.max(0, Math.sin(p * 2 + 1)));
    spark(18, 112, 7 * Math.max(0, Math.sin(p * 2 + 4)));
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
return blinking_eyelid_lash_mono;
},
function(){
const glass_mortar_pestle_mono = (() => {
  // 調剤用のガラス乳鉢と棒　1-bit 12fps 36コマ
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

  const CUP = [[18, 68], [22, 86], [30, 103], [43, 116], [58, 123], [98, 123], [113, 116], [126, 103], [134, 86], [138, 68]];
  function bowl() {
    // 台座
    F(E(78, 135, 36, 8), sph(78, 133, 38, 9, 0, 0.6), 2.5);
    F(P([[60, 120], [96, 120], [102, 134], [54, 134]]), cyl(54, 102, 0, 0.65), 2.5);
    arc(78, 133, 25, 4, 0.2, 2.9, "K", 1);
    // 器の胴（ガラス）
    F(U(P(CUP), E(78, 68, 60, 16)), (x, y) => {
      const u = Math.abs(x - 78) / 60;
      return clamp((u - 0.62) * 1.5) * (x > 78 ? 0.85 : 0.5) + clamp((y - 100) / 46) * 0.4;
    }, 2.5);
    arc(78, 68, 51, 46, 0.25, 1.15, "K", 1);
    path([[30, 80], [34, 93], [42, 104]], "K", 6);
    path([[30, 80], [34, 93], [42, 104]], "W", 3);
    ln(48, 109, 52, 112, "W", 3);
    path([[125, 82], [120, 95], [112, 105]], "W", 3);
    // 口の内側
    F(E(78, 68, 56, 13), lin(78, 54, 78, 82, 0.5, 0.05), 2);
    // 底の白い粉
    F(P([[36, 103], [44, 98], [52, 100], [62, 91], [74, 95], [84, 90], [98, 97], [108, 96], [119, 104], [108, 115], [92, 120], [64, 120], [48, 115]]), (x, y) => clamp((y - 96) / 30) * 0.4 + (mod(x * 7 + y * 11, 17) === 0 ? 0.8 : 0), 2);
  }
  function scene(f, p) {
    bake("bowl", bowl);
    const bx = 78 + Math.round(Math.cos(p) * 22), by = 100 + Math.round(Math.sin(p) * 7);
    const tx = 114 + Math.round(Math.cos(p) * 9), ty = 26 + Math.round(Math.sin(p) * 5);
    // すり棒
    F(U(C(tx, ty, bx + 9, by - 17, 7.5, 7), C(bx + 9, by - 17, bx, by - 3, 8, 13)), (x, y) => {
      const d = ((x - bx) * (by - ty) + (y - by) * (tx - bx)) / Math.hypot(tx - bx, ty - by);
      return clamp((d + 3) / 14) * 0.75;
    }, 2.5);
    ln(tx - 3, ty + 1, bx + 5, by - 17, "W", 2);
    F(E(tx + 1, ty - 1, 5, 5), "W", 1.5);
    // 棒の先に寄る粉
    F(U(E(bx - 8, by + 4, 11, 6), E(bx + 7, by + 5, 12, 5.5)), 0.08, 1.5);
    // 手前の縁
    arc(78, 68, 60, 16, 0, Math.PI, "K", 6);
    arc(78, 68, 60, 16, 0.05, Math.PI - 0.05, "W", 2);
    arc(78, 71, 56, 16, 0.5, 2.0, "W", 2);
    // 舞い上がる粉
    for (let k = 0; k < 11; k++) {
      const t = ((f + k * 36 / 11) % 36) / 36;
      const a = p + k * 2.4;
      const x = 78 + Math.cos(a) * (18 + t * 27), y = 92 - Math.sin(t * Math.PI) * (38 + (k % 3) * 9);
      const r = 0.8 + Math.sin(t * Math.PI) * 1.2;
      F(E(x, y, r, r), "W", 1);
    }
    spark(36, 52, 9 * Math.max(0, Math.sin(p * 2)));
  }

  const FRAMES = 36;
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
return glass_mortar_pestle_mono;
},
function(){
const cordless_garment_brush_mono = (() => {
  // 充電式の電動ほこり取り機　1-bit 12fps 24コマ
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
  // 左上光源の球面網点
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - 1.3 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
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

  function handle() {
    // 握り
    F(U(C(36, 30, 66, 56, 17, 16), C(66, 56, 88, 78, 16, 22)), (x, y) => clamp(((x - 62) * -0.66 + (y - 52) * 0.75) / 34 + 0.35) * 0.65, 3);
    ln(30, 24, 66, 54, "W", 3);
    F(C(44, 40, 60, 54, 6.5), "K", 1);
    F(C(45, 41, 59, 53, 4), 0.8, 0);
    F(E(48, 43, 4, 4), "W", 1);
    for (let k = 0; k < 3; k++) ln(27 + k * 3, 37 + k * 7, 37 + k * 3, 29 + k * 7, "K", 2);
    F(E(29, 24, 4, 4), "K", 1);
  }
  function scene(f, p) {
    const jit = f % 2;
    bake("handle", handle);
    // 回転ブラシ
    const cx = 100, cy = 101;
    // ふわふわの毛足
    const spin = f / 24 * Math.PI * 2 / 18 * 3, edge = [];
    for (let k = 0; k < 72; k++) {
      const a = k / 72 * Math.PI * 2 + spin, r = [32, 35, 36, 35][k % 4];
      edge.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    F(P(edge), (x, y) => {
      const a = Math.atan2(y - cy, x - cx) - spin, d = Math.hypot(x - cx, y - cy);
      return mod(Math.floor((a + d / 40) * 72 / (Math.PI * 2)), 4) === 0 ? 0.8 : 0.22;
    }, 2);
    F(E(cx, cy, 28, 28), (x, y) => {
      const a = Math.atan2(y - cy, x - cx), d = Math.hypot(x - cx, y - cy);
      const band = mod((a + d / 17 - f / 24 * Math.PI * 2 / 3 * 2) * 6 / (Math.PI * 2), 2) < 1;
      return band ? 0.72 : 0.06;
    }, 2);
    F(E(cx, cy, 10, 10), "W", 2);
    F(E(cx, cy, 6, 6), sph(cx, cy, 7, 7, 0, 0.8), 0);
    // カバー
    const hood = P([[62, 70], [86, 56], [112, 58], [132, 74], [140, 98], [130, 100], [122, 82], [106, 71], [88, 71], [72, 82]]);
    F(hood, lin(90, 56, 118, 86, 0, 0.5), 3);
    path([[70, 72], [88, 62], [110, 63], [127, 76]], "W", 3);
    path([[75, 76], [90, 68], [106, 68], [121, 78]], "K", 1);
    // 充電ランプ
    F(E(79, 68, 4, 4), f % 12 < 6 ? "K" : "W", 2);
    // 吸い込まれる糸くず
    const lint = [[24, 128, 0], [46, 140, 6], [20, 98, 12], [62, 142, 18], [34, 112, 9], [50, 122, 21]];
    for (const [sx, sy, o] of lint) {
      const t = ((f + o) % 24) / 24, e = t * t;
      const x = sx + (76 - sx) * e, y = sy + (108 - sy) * e - Math.sin(t * Math.PI) * 9;
      const a = o + t * 6, r = 6 - e * 3;
      const q = [[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.sin(a) * r * 0.5, y - Math.cos(a) * r * 0.5], [x + Math.cos(a) * r, y + Math.sin(a) * r]];
      path(q, "K", 5);
      path(q, "W", 2);
    }
    for (let k = 0; k < 3; k++) {
      const x = 44 + ((f * 2 + k * 8) % 24);
      ln(x, 94 + k * 12, x + 9, 96 + k * 10, "K", 1);
    }
    arc(cx, cy + jit, 41, 41, 0.35, 1.2, "K", 2);
    spark(132, 40, 8 * Math.max(0, Math.sin(p)));
    spark(116, 26, 5 * Math.max(0, Math.sin(p + 2)));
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
return cordless_garment_brush_mono;
},
function(){
const tin_spinning_top_whistle_mono = (() => {
  // 鳴るブリキの色独楽　1-bit 12fps 24コマ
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

  function note(x, y, double) {
    const heads = double ? [[x, y], [x + 13, y - 3]] : [[x, y]];
    const parts = heads.map(([a, b]) => U(E(a, b, 5, 3.8, -0.4), C(a + 4, b, a + 4, b - 17, 1.2)));
    if (double) parts.push(C(x + 4, y - 17, x + 17, y - 20, 2.2));
    else parts.push(U(C(x + 4, y - 17, x + 11, y - 12, 2, 1.4), C(x + 11, y - 12, x + 9, y - 7, 1.4, 1)));
    F(U(...parts), "K", 0);
    const all = U(...parts);
    F([all[0] - 2, all[1] - 2, all[2] + 2, all[3] + 2, (X, Y) => !all[4](X, Y) && (all[4](X - 2, Y) || all[4](X + 2, Y) || all[4](X, Y - 2) || all[4](X, Y + 2))], "W", 0);
  }
  function scene(f, p) {
    const wob = Math.round(Math.sin(p) * 3), cx = 78, cy = 79;
    F(E(78, 141, 26 - Math.abs(wob), 3), 0.55, 0);
    // 下の円錐と軸先
    F(P([[24, 93], [132, 93], [83 - wob, 127], [73 - wob, 127]]), cyl(24, 132, 0.05, 0.8), 2.5);
    F(P([[73 - wob, 126], [83 - wob, 126], [78 - wob, 142]]), cyl(72, 84, 0, 0.8), 2);
    // 側面の三色縞
    const spin = f / 24 * 96;
    const stripes = (x) => {
      const a = Math.asin(clamp((x - cx) / 61, -1, 1));
      const k = mod(Math.floor((a * 61 + spin) / 16), 3);
      const shade = clamp(Math.abs((x - cx) / 61 + 0.35) - 0.25) * 0.5;
      return k === 0 ? 0.9 : k === 1 ? 0.04 + shade : 0.45 + shade * 0.6;
    };
    F(U(E(cx, cy + 14, 61, 20), R(17, cy, 123, 15)), stripes, 3);
    arc(cx, cy + 9, 61, 20, 0.05, 3.09, "W", 2);
    // 側面の笛穴
    for (let k = 0; k < 4; k++) {
      const a = mod(k * Math.PI / 2 + f / 24 * Math.PI / 2, Math.PI * 2);
      if (a > Math.PI) continue;
      const x = cx - Math.cos(a) * 54, y = cy + 12 + Math.sin(a) * 17;
      F(E(x, y, 4.5 * Math.max(0.45, Math.sin(a)), 4), "K", 1.5);
      px(x, y + 2, "W");
    }
    // 上面の輪模様
    F(E(cx, cy, 61, 22), "W", 2);
    F(E(cx, cy, 51, 18), (x, y) => {
      const a = Math.atan2((y - cy) / 18, (x - cx) / 51);
      const k = mod(Math.floor((a / (Math.PI * 2) * 12 + f / 24 * 3)), 3);
      return k === 0 ? 0.85 : k === 1 ? 0.05 : 0.45;
    }, 1.5);
    F(E(cx, cy, 30, 10), "W", 1.5);
    F(E(cx, cy, 24, 8), sph(cx, cy, 26, 9, 0, 0.55), 1);
    // つまみ
    F(C(78, 77, 78 + wob, 55, 7, 5), cyl(70 + wob / 2, 86 + wob / 2, 0, 0.8), 2.5);
    F(E(78 + wob, 51, 11, 7), sph(78 + wob, 51, 12, 8, 0, 0.75), 2.5);
    // 回転の風
    arc(cx, cy + 14, 68, 28, 0.55, 1.25, "K", 2);
    arc(cx, cy + 14, 68, 28, 1.9, 2.6, "K", 2);
    // 飛び出す音符
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 8) % 24) / 24;
      const left = k === 1;
      const x = left ? 36 - t * 18 : 108 + t * 14 + (k === 2 ? -16 : 0);
      const y = 57 - t * 30 + Math.sin(t * 9) * 3;
      if (t < 0.9) note(Math.round(x), Math.round(y), k === 2);
    }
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
return tin_spinning_top_whistle_mono;
},
function(){
const ceramic_ink_dish_mono = (() => {
  // 青い花柄の陶器インク皿　1-bit 12fps 24コマ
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

  function dishFlower(x, y, s) {
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 0.4 - Math.PI / 2;
      F(E(x + Math.cos(a) * 5 * s, y + Math.sin(a) * 3.7 * s, 3.5 * s, 2.7 * s), 0.82, 1);
    }
    F(E(x, y, 2.4, 2), "W", 1);
  }
  function dish() {
    // 側面と高台
    F(E(78, 115, 42, 24), 0.55, 2.5);
    F(U(E(78, 97, 66, 41), P([[12, 90], [144, 90], [132, 111], [112, 126], [78, 133], [44, 126], [24, 111]])), (x, y) => {
      return clamp(Math.abs((x - 78) / 66 + 0.4) - 0.3) * 0.65 + clamp((y - 118) / 20) * 0.4;
    }, 3);
    // 縁の上面
    F(E(78, 88, 66, 44), "W", 2.5);
    F(E(78, 88, 62, 41), (x, y) => clamp(((x - 78) + (y - 88)) / 100) * 0.35, 0);
    arc(78, 88, 61, 40, 0.1, 3.0, "K", 1);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.05;
      const x = Math.round(78 + Math.cos(a) * 52), y = Math.round(88 + Math.sin(a) * 33);
      dishFlower(x, y, 1.05);
      const b = a + Math.PI / 8;
      const lx = 78 + Math.cos(b) * 52, ly = 88 + Math.sin(b) * 33;
      F(E(lx, ly, 5, 2, b + Math.PI / 2), 0.5, 1);
    }
    for (const x of [32, 55, 101, 124]) {
      const y = 121 + (x > 40 && x < 116 ? 5 : -4);
      dishFlower(x, y, 0.75);
    }
  }
  function scene(f, p) {
    bake("dish", dish);
    // 墨だまり
    F(E(78, 87, 42, 26), "W", 2);
    F(E(78, 88, 39, 23), "K", 1);
    F(E(78, 91, 34, 18), (x, y) => clamp((y - 98) / 16) * -0.3 + 0.94, 0);
    // 波紋
    const clip = E(78, 88, 37, 21);
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 12) % 24) / 24;
      const rx = 4 + t * 38, ry = 2.5 + t * 23;
      const ring = E(78, 90, rx, ry), hole = E(78, 90, rx - 2.2, ry - 1.7);
      F(I(clip, [ring[0], ring[1], ring[2], ring[3], (x, y) => ring[4](x, y) && !hole[4](x, y) && (t < 0.55 || (x + y) % 2 === 0)]), "W", 0);
    }
    arc(78, 87, 32, 17, 3.5, 4.4, "W", 3);
    F(E(100, 80, 3, 2), "W", 0);
    // 落ちる一滴
    if (f < 9) {
      const y = 22 + f * f * 0.82;
      F(U(E(78, y + 5, 5, 5.5), P([[73, y + 4], [78, y - 8], [83, y + 4]])), "K", 0);
      arc(78, y + 4, 8, 9, 2.4, 3.9, "K", 1);
      F(R(75, Math.round(y + 2), 2, 3), "W", 0);
    } else if (f < 15) {
      const t = (f - 9) / 6;
      for (const [vx, h] of [[-15, 14], [-6, 20], [8, 18], [16, 12]]) {
        F(E(78 + vx * t, 88 - Math.sin(t * Math.PI) * h, 2.2, 2.6), "K", 1);
        px(78 + vx * t - 1, 87 - Math.sin(t * Math.PI) * h, "W");
      }
    }
    spark(28, 58, 10 * Math.max(0, Math.sin(p)));
    spark(130, 52, 8 * Math.max(0, Math.sin(p + 3)));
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
return ceramic_ink_dish_mono;
},
function(){
const foldable_camp_table_mono = (() => {
  // 折りたたみ木製キャンプ机　1-bit 12fps 48コマ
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

  function leg(x0, y0, x1, y1, dark) {
    F(C(x0, y0, x1, y1, 5), (x, y) => ((x * 2 + y * 3) % 23 < 3 ? "K" : dark), 2.5);
    ln(x0 - 2, y0, x1 - 2, y1, "W", 1);
    F(C(x1 - 3, y1, x1 + 3, y1, 3.5), 0.85, 2);
  }
  function scene(f, p) {
    const b = Math.round(Math.abs(Math.sin(p)) * -4);
    F(P([[20, 136], [112, 136], [146, 124], [60, 122]]), 0.28, 0);
    // 奥の脚
    leg(62, 74 + b, 124, 121, 0.7);
    leg(122, 74 + b, 62, 121, 0.7);
    ln(64, 116, 122, 116, "K", 3);
    // 手前の脚
    leg(36, 92 + b, 100, 138, 0.38);
    leg(98, 92 + b, 34, 138, 0.38);
    F(E(67, 115 + b / 2, 6, 6), "W", 2);
    F(E(67, 115 + b / 2, 2, 2), "K", 0);
    at(0, b, () => {
      // すのこ天板
      F(P([[12, 84], [106, 84], [106, 94], [12, 94]]), (x, y) => (mod(y * 3 + Math.round(Math.sin(x / 11) * 3), 13) < 3 ? 0.85 : 0.48), 2.5);
      F(P([[106, 84], [144, 52], [144, 61], [106, 94]]), 0.75, 2.5);
      for (let k = 0; k < 4; k++) {
        const t0 = k / 4, t1 = (k + 0.82) / 4;
        const y0 = 84 - t0 * 32, y1 = 84 - t1 * 32;
        const slat = P([[12 + t0 * 38, y0], [106 + t0 * 38, y0], [106 + t1 * 38, y1], [12 + t1 * 38, y1]]);
        const light = 44 + ((f * 3) % 144);
        F(slat, (x, y) => {
          const grain = mod(y * 4 + Math.round(Math.sin(x / 9 + k * 2) * 4), 19) < 3;
          const sun = mod(x + y - light, 144);
          if (sun < 20) return grain ? 0.35 : 0;
          return grain ? 0.6 : 0.14 + k * 0.03;
        }, 2);
        ln(14 + t0 * 38, y0 - 1, 104 + t0 * 38, y0 - 1, "W", 1);
        for (const x of [18, 100]) F(E(x + (t0 + t1) * 19, (y0 + y1) / 2, 1.6, 1.4), "K", 0);
      }
    });
    // 陽射し
    F(E(28, 30, 10, 10), "W", 2);
    F(E(28, 30, 6, 6), 0.18, 0);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + p / 8, r = 19 + Math.sin(p * 2 + k * Math.PI) * 1.5;
      const x0 = 28 + Math.cos(a) * 14, y0 = 30 + Math.sin(a) * 14;
      F(C(x0, y0, 28 + Math.cos(a) * r, 30 + Math.sin(a) * r, 1.3), "W", 1.6);
    }
    spark(122, 40 + b, 8 * Math.max(0, Math.sin(p * 2)));
    spark(84, 30, 5 * Math.max(0, Math.sin(p * 2 + 2.4)));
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
return foldable_camp_table_mono;
},
function(){
const magnetic_levitation_top_mono = (() => {
  // 磁力で宙に浮かぶコマ実験　1-bit 12fps 36コマ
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

  function magnet() {
    F(E(78, 128, 62, 15), cyl(16, 140, 0.45, 0.95), 3);
    F(R(16, 112, 125, 17), cyl(16, 140, 0.4, 0.95), 0);
    ln(15, 112, 15, 128, "K", 3);
    ln(141, 112, 141, 128, "K", 3);
    ln(28, 121, 28, 136, "W", 4);
    ln(36, 125, 36, 140, "W", 2);
    F(E(78, 112, 62, 16), "W", 2.5);
    F(E(78, 112, 57, 13.5), sph(70, 108, 70, 20, 0.25, 0.75), 1);
    F(E(78, 112, 38, 9), "W", 1.5);
    F(E(78, 112, 32, 7), lin(46, 105, 110, 119, 0.7, 0.3), 1);
  }
  function scene(f, p) {
    const lift = Math.round(Math.sin(p) * 6), cy = 56 - lift;
    bake("magnet", magnet);
    F(E(78, 112, 19 + lift * 0.7, 4.5 + lift * 0.15), 0.92, 0);
    // 磁力線
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 12) % 36) / 36;
      const rx = 14 + Math.sin(t * Math.PI) * 14, y = 106 - t * (106 - cy - 36);
      for (let j = 0; j < 4; j++) {
        const a = 0.25 + j * 0.72;
        arc(78, y, rx + 6, 5, a, a + 0.42, "K", 2);
      }
    }
    for (const s of [-1, 1]) {
      for (let k = 0; k < 7; k++) {
        const u = ((k + (f % 12) / 12) / 7);
        const a = -1.35 + u * 2.7;
        const x = 78 + s * (24 + Math.cos(a) * 36), y = 80 + Math.sin(a) * 32;
        F(E(x, y, 1.6, 1.6), "K", 0);
      }
    }
    // 浮かぶ銀のコマ
    F(C(78, cy - 30, 78, cy - 14, 4.5), cyl(73, 83, 0, 0.8), 2.5);
    F(E(78, cy - 32, 7, 4.5), "W", 2);
    F(P([[42, cy], [114, cy], [83, cy + 27], [78, cy + 36], [73, cy + 27]]), (x, y) => {
      const a = Math.asin(clamp((x - 78) / 37, -1, 1));
      const facet = mod(Math.floor((a * 37 + f * 4) / 12), 3);
      const base = facet === 0 ? 0.78 : facet === 1 ? 0.04 : 0.36;
      return y > cy + 24 ? base * 0.5 + 0.35 : base;
    }, 2.5);
    F(E(78, cy, 37, 13), "W", 2.5);
    F(E(78, cy - 1, 31, 10), (x, y) => {
      const a = Math.atan2((y - cy) / 10, (x - 78) / 31);
      return clamp(0.3 + 0.45 * Math.cos(a * 2 - f / 36 * Math.PI * 4));
    }, 1);
    F(E(78, cy - 2, 11, 4.5), "W", 1.5);
    F(C(78, cy - 13, 78, cy - 3, 4.5), cyl(73, 83, 0, 0.8), 2);
    arc(78, cy + 2, 48, 17, -0.45, 0.6, "K", 2);
    arc(78, cy + 2, 48, 17, 2.55, 3.6, "K", 2);
    spark(52, cy - 6, 9 * Math.max(0, Math.sin(p * 2)));
    spark(122, 30, 7 * Math.max(0, Math.sin(p * 2 + 2.5)));
    spark(30, 42, 6 * Math.max(0, Math.sin(p * 2 + 4)));
  }

  const FRAMES = 36;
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
return magnetic_levitation_top_mono;
},
function(){
const portable_vinyl_spinner_mono = (() => {
  // スーツケース型レコード機　1-bit 12fps 36コマ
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

  function note(x, y) {
    const all = U(E(x, y, 5, 3.8, -0.4), C(x + 4, y, x + 4, y - 16, 1.3), C(x + 4, y - 16, x + 11, y - 10, 2, 1.2));
    F(all, "K", 0);
    F([all[0] - 2, all[1] - 2, all[2] + 2, all[3] + 2, (X, Y) => !all[4](X, Y) && (all[4](X - 2, Y) || all[4](X + 2, Y) || all[4](X, Y - 2) || all[4](X, Y + 2))], "W", 0);
  }
  const leather = (x, y) => (mod(x * 5 + y * 3, 11) === 0 ? "W" : 0.66);
  function case_() {
    // ふた
    F(P([[32, 18], [124, 18], [130, 24], [132, 82], [24, 82], [26, 24]]), leather, 3);
    F(R(31, 26, 95, 50, 4), (x, y) => (mod(x + y, 12) === 0 || mod(x - y, 12) === 0 ? 0.6 : 0.06), 2);
    path([[30, 22], [126, 22]], "W", 2);
    for (const x of [46, 104]) {
      F(R(x, 18, 9, 64), hat(4, 1, 1, 1, 0.12), 1.5);
      F(R(x - 1, 46, 11, 8, 2), "W", 1.5);
      F(R(x + 3, 49, 3, 2), "K", 0);
    }
    // 本体の上面と前面
    F(P([[24, 82], [132, 82], [141, 118], [15, 118]]), leather, 3);
    F(P([[29, 85], [127, 85], [134, 115], [22, 115]]), lin(20, 85, 140, 118, 0.05, 0.4), 1.5);
    F(R(15, 118, 127, 20, 3), (x, y) => (mod(x * 5 + y * 3, 11) === 0 ? "W" : clamp((y - 118) / 22) * 0.3 + 0.68), 3);
    ln(17, 120, 139, 120, "W", 2);
    for (const x of [22, 126]) { F(R(x, 124, 8, 10, 1), "W", 1.5); ln(x + 2, 129, x + 5, 129, "K", 2); }
    F(R(60, 125, 36, 8, 3), "W", 2);
    for (let x = 65; x < 93; x += 4) ln(x, 127, x, 130, "K", 2);
    for (const [x, y] of [[16, 118], [134, 118]]) F(P([[x, y], [x + 7, y], [x, y + 7]]), "W", 1.5);
  }
  function scene(f, p) {
    bake("case", case_);
    // レコード盤
    const cx = 71, cy = 99;
    F(E(cx, cy, 47, 16), "W", 1);
    F(E(cx, cy, 45, 14.5), "K", 1);
    for (const r of [37, 28]) arc(cx, cy, r, r * 0.33, 0, Math.PI * 2, "W", 1);
    const a = f / 36 * Math.PI * 2;
    for (const o of [0, Math.PI]) {
      for (const r of [41, 33, 23]) arc(cx, cy, r, r * 0.33, a + o - 0.3, a + o + 0.3, "W", 2);
    }
    F(E(cx, cy, 17, 6), "W", 1);
    F(E(cx + Math.cos(a) * 9, cy + Math.sin(a) * 3, 4, 2), 0.55, 1);
    F(E(cx, cy, 2, 1.5), "K", 0);
    // アーム
    const sway = Math.round(Math.sin(p * 2));
    F(E(126, 93, 9, 6), "W", 2);
    F(E(126, 92, 4, 3), 0.6, 1);
    F(U(C(126, 90, 122, 101, 2.6), C(122, 101, 103, 106 + sway, 2.6)), "W", 2);
    F(P([[97, 102 + sway], [108, 103 + sway], [106, 111 + sway], [96, 110 + sway]]), 0.3, 2);
    F(E(128, 108, 3.5, 2.5), "W", 1.5);
    // 音符
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 12) % 36) / 36;
      if (t > 0.88) continue;
      note(Math.round([58, 88, 72][k] + Math.sin(t * 8 + k) * 6 + t * 8), Math.round(84 - t * 46));
    }
    spark(19, 56, 7 * Math.max(0, Math.sin(p)));
    spark(137, 44, 7 * Math.max(0, Math.sin(p + 3)));
  }

  const FRAMES = 36;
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
return portable_vinyl_spinner_mono;
}
]);
