window.pixelBatch("8471-mono",[
function(){
const animal_superb_fairywren_mono = (() => {
  // 瑠璃色の頭羽が輝く極小の青い小鳥　1-bit 12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), list = new Int32Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const dith = (d, x, y) => (d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 塗り: D=網点（濃さ0〜1）, H=斜線ハッチ
  const D = d => (x, y) => dith(d, x, y);
  const H = (a, b, p, w = 1, bg = W) => (x, y) => (mod(a * x + b * y, p) < w ? K : typeof bg === "function" ? bg(x, y) : bg);
  // 球の陰影（左上から光）
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - r)));
    let d = lo + (hi - lo) * clamp(1 - l * 1.2);
    if (r > 0.68 && u + v > 0.55) d *= 0.45;
    return dith(Math.round(d * 8) / 8, x, y);
  };
  // 縦向き円柱の陰影
  const cyl = (cx, r, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / r;
    let d = lo + (hi - lo) * clamp((Math.abs(u + 0.42) - 0.12) / 1.1);
    if (u > 0.74) d *= 0.4;
    return dith(Math.round(d * 8) / 8, x, y);
  };
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(x, y, r, c) {
    const n = Math.ceil(r);
    x = Math.round(x); y = Math.round(y);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + r * 0.8) px(x + i, y + j, c);
  }
  // test が真の範囲を塗り、外側に太さ ol の輪郭を付ける
  function fill(x0, y0, x1, y1, test, tone, ol = 2, oc = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + ol * 0.8;
      for (let k = 0; k < n; k++) {
        const p = list[k];
        if (mk[p - 1] && mk[p + 1] && mk[p - S] && mk[p + S]) continue;
        const x = p % S, y = (p / S) | 0;
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
          if (i * i + j * j > lim) continue;
          const X = x + i, Y = y + j;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = oc;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k], c = f ? tone(p % S, (p / S) | 0) : tone;
      if (c) g[p] = c;
      mk[p] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function rr(x, y, w, h, r, tone, ol) {
    fill(x, y, x + w, y + h, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - (x + w - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, ol);
  }
  function poly(p, tone, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, ol);
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + w * 0.4;
    }, tone, ol);
  }
  function line(p, w = 1, c = K) {
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        if (w === 1) px(x, y, c);
        else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
        else disc(x, y, (w - 1) / 2, c);
      }
    }
  }
  // 黒ふち付きの白い線
  function tube(p, w = 2, edge = 2) { line(p, w + edge * 2, K); line(p, w, W); }
  function bez(a, b, c, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return r;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { px(x + i, y + j, K); px(x + j, y + i, K); }
    if (r > 2) disc(x, y, 2.4, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 2) disc(x, y, 1, W);
  }
  // 周期 P のうち at から10コマだけ光る星
  function twink(t, P, at, x, y, m = 1) {
    const k = mod(t - at, P);
    if (k < 10) spark(x, y, [1, 2, 3, 4, 5, 5, 4, 3, 2, 1][k] * m);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const i = [];
    for (let p = 0; p < N; p++) if (g[p]) i.push(p);
    const layer = { i: Int32Array.from(i), c: Uint8Array.from(i, p => g[p]) };
    g = prev;
    return layer;
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  function show() {
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const perch = bake(() => {
    cap(22, 137, 134, 127, 6, 4.5, (x, y) => (mod(y * 2 + Math.sin(x * 0.2) * 3 + x * 0.19, 7) < 1.4 ? W : dith(y < 130 ? 0.5 : 0.8, x, y)), 2);
    cap(110, 130, 128, 117, 3, 2, D(0.75), 2);
    for (const [x, y, a] of [[132, 113, -0.7], [124, 139, 0.5], [28, 127, -2.4]]) {
      ell(x, y, 9, 4.5, D(0.25), 2, a);
      line([[x - Math.cos(a) * 7, y - Math.sin(a) * 7], [x + Math.cos(a) * 6, y + Math.sin(a) * 6]], 1, K);
    }
  });
  function leg(x, hipY, footX, footY) {
    line([[x, hipY], [footX + 3, (hipY + footY) / 2 + 2], [footX, footY]], 3, K);
    for (const d of [-6, -1, 5]) line([[footX, footY], [footX + d, footY + 4]], 2, K);
  }
  function draw(t) {
    put(perch);
    const k = mod(t, 24);
    const hop = k < 10 ? Math.round(Math.sin(k / 10 * Math.PI) * 9) : 0;
    const flick = Math.sin(t * TAU / 12) * 0.14 + (k >= 10 && k < 14 ? 0.12 : 0);
    const oy = -hop;
    leg(66, 110 + oy, 60, 129 - hop);
    leg(82, 110 + oy, 80, 127 - hop);
    // ぴんと立てた長い尾
    const ang = -1.02 + flick, bx = 96, by = 88 + oy;
    const c = Math.cos(ang), s = Math.sin(ang);
    const q = (r, o) => [bx + c * r - s * o, by + s * r + c * o];
    poly([q(0, -6), q(30, -10), q(54, -12), q(65, -9), q(58, -3), q(68, 0), q(63, 7), q(52, 8), q(28, 6), q(0, 6)], (x, y) => {
      const o = -(x - bx) * s + (y - by) * c;
      return o < -4 ? dith(0.25, x, y) : o < -2 ? W : o < 3 ? dith(0.75, x, y) : K;
    }, 2.4);
    line([q(14, -1), q(62, -2)], 1, W);
    line([q(30, -5), q(58, -8)], 1, K);
    for (let r = 24; r < 56; r += 8) line([q(r, 1), q(r + 6, 5)], 1, W);
    // 胴体：白い腹と暗い背
    ell(78, 93 + oy, 30, 23, ball(78, 93 + oy, 30, 23, 0, 0.45), 2.4, -0.25);
    // 翼
    fill(66, 72 + oy, 112, 106 + oy, (x, y) => {
      const u = ((x - 89) * 0.93 + (y - oy - 89) * 0.37) / 21, v = ((y - oy - 89) * 0.93 - (x - 89) * 0.37) / 11;
      return u * u + v * v <= 1;
    }, D(0.75), 2);
    for (let i = 0; i < 3; i++) line(bez([76 + i * 4, 84 + i * 6 + oy], [92 + i * 3, 84 + i * 6 + oy], [103 + i, 97 + i * 2 + oy], 10), 1, W);
    // 頭
    const hx = 58, hy = 62 + oy + (k >= 12 && k < 18 ? 2 : 0);
    ell(hx, hy, 27, 25, ball(hx, hy, 27, 25, 0, 0.34), 2.4);
    // 黒い喉と胸
    fill(30, hy + 6, 80, hy + 40, (x, y) => {
      const u = (x - 55) / 21, v = (y - hy - 19) / 15;
      return u * u + v * v <= 1;
    }, K, 1.4);
    for (const [x, y] of [[48, 24], [57, 28], [66, 23], [53, 18]]) line([[x, hy + y], [x + 2, hy + y + 2]], 1, W);
    // 黒い過眼線
    poly([[hx - 26, hy - 2], [hx - 8, hy - 6], [hx + 8, hy - 3], [hx + 27, hy - 8], [hx + 26, hy + 1], [hx + 6, hy + 7], [hx - 25, hy + 5]], K, 0);
    // 光る瑠璃色の頬と頭の羽
    ell(hx + 9, hy + 11, 11, 6, W, 1, -0.3);
    for (let i = 0; i < 4; i++) line([[hx + 2 + i * 4, hy + 11 - i], [hx + 5 + i * 4, hy + 10 - i]], 1, K);
    for (let i = 0; i < 6; i++) line(bez([hx - 17 + i * 6, hy - 12 - (i % 2) * 2], [hx - 14 + i * 6, hy - 19], [hx - 9 + i * 6, hy - 17], 6), 1, K);
    line(bez([hx - 17, hy - 13], [hx - 8, hy - 23], [hx + 7, hy - 21]), 2, W);
    // 目とくちばし
    ell(hx - 10, hy, 4.5, 4.5, W, 0);
    disc(hx - 10, hy, 2.6, K);
    px(hx - 11, hy - 1, W);
    const open = k >= 13 && k < 19 && k % 4 < 2 ? 3 : 0;
    poly([[hx - 24, hy + 1], [hx - 41, hy + 6], [hx - 24, hy + 7]], D(0.82), 2);
    if (open) poly([[hx - 24, hy + 8], [hx - 37, hy + 10 + open], [hx - 23, hy + 12]], D(0.82), 2);
    line([[hx - 26, hy + 3], [hx - 36, hy + 5]], 1, W);
    if (k >= 13 && k < 20) {
      const n = k - 13;
      for (const [x, y] of [[22, 44], [18, 58]]) { line([[x + 8 - n, y + 4], [x - n + 2, y]], 2, K); }
    }
    twink(t, 48, 2, 46, 30);
    twink(t, 48, 18, 134, 64);
    twink(t, 48, 30, 26, 104, 0.9);
    twink(t, 48, 40, 92, 40, 0.8);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return animal_superb_fairywren_mono;
},
function(){
const food_greek_loukoumades_mono = (() => {
  // 蜂蜜と胡桃が輝く黄金の丸揚げ菓子　1-bit 12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), list = new Int32Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const dith = (d, x, y) => (d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 塗り: D=網点（濃さ0〜1）, H=斜線ハッチ
  const D = d => (x, y) => dith(d, x, y);
  const H = (a, b, p, w = 1, bg = W) => (x, y) => (mod(a * x + b * y, p) < w ? K : typeof bg === "function" ? bg(x, y) : bg);
  // 球の陰影（左上から光）
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - r)));
    let d = lo + (hi - lo) * clamp(1 - l * 1.2);
    if (r > 0.68 && u + v > 0.55) d *= 0.45;
    return dith(Math.round(d * 8) / 8, x, y);
  };
  // 縦向き円柱の陰影
  const cyl = (cx, r, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / r;
    let d = lo + (hi - lo) * clamp((Math.abs(u + 0.42) - 0.12) / 1.1);
    if (u > 0.74) d *= 0.4;
    return dith(Math.round(d * 8) / 8, x, y);
  };
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(x, y, r, c) {
    const n = Math.ceil(r);
    x = Math.round(x); y = Math.round(y);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + r * 0.8) px(x + i, y + j, c);
  }
  // test が真の範囲を塗り、外側に太さ ol の輪郭を付ける
  function fill(x0, y0, x1, y1, test, tone, ol = 2, oc = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + ol * 0.8;
      for (let k = 0; k < n; k++) {
        const p = list[k];
        if (mk[p - 1] && mk[p + 1] && mk[p - S] && mk[p + S]) continue;
        const x = p % S, y = (p / S) | 0;
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
          if (i * i + j * j > lim) continue;
          const X = x + i, Y = y + j;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = oc;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k], c = f ? tone(p % S, (p / S) | 0) : tone;
      if (c) g[p] = c;
      mk[p] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function rr(x, y, w, h, r, tone, ol) {
    fill(x, y, x + w, y + h, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - (x + w - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, ol);
  }
  function poly(p, tone, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, ol);
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + w * 0.4;
    }, tone, ol);
  }
  function line(p, w = 1, c = K) {
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        if (w === 1) px(x, y, c);
        else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
        else disc(x, y, (w - 1) / 2, c);
      }
    }
  }
  // 黒ふち付きの白い線
  function tube(p, w = 2, edge = 2) { line(p, w + edge * 2, K); line(p, w, W); }
  function bez(a, b, c, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return r;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { px(x + i, y + j, K); px(x + j, y + i, K); }
    if (r > 2) disc(x, y, 2.4, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 2) disc(x, y, 1, W);
  }
  // 周期 P のうち at から10コマだけ光る星
  function twink(t, P, at, x, y, m = 1) {
    const k = mod(t - at, P);
    if (k < 10) spark(x, y, [1, 2, 3, 4, 5, 5, 4, 3, 2, 1][k] * m);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const i = [];
    for (let p = 0; p < N; p++) if (g[p]) i.push(p);
    const layer = { i: Int32Array.from(i), c: Uint8Array.from(i, p => g[p]) };
    g = prev;
    return layer;
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  function show() {
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // きつね色の丸い揚げ菓子と、とろりと掛かる蜂蜜
  function dough(x, y, r) {
    ell(x, y, r, r * 0.94, ball(x, y, r, r * 0.94, 0, 0.5), 2.6);
    line(bez([x - r * 0.62, y + r * 0.18], [x - r * 0.45, y + r * 0.6], [x + r * 0.05, y + r * 0.66], 8), 1, K);
  }
  // とろりと垂れる蜂蜜：上にかぶる膜と丸い雫
  function honey(x, y, w, drips) {
    fill(x - w - 2, y - w * 0.7, x + w + 2, y + 34, (X, Y) => {
      const u = (X - x) / w, v = (Y - y) / (w * 0.5);
      if (u * u + v * v <= 1) return true;
      return drips.some(([dx, len, rr]) => {
        const lx = x + dx, end = y + len;
        if (Y < y) return false;
        if (Y <= end) return Math.abs(X - lx) <= rr * (0.8 + 0.9 * Math.pow(Math.max(0, 1 - (Y - y) / (len * 0.6)), 2));
        return (X - lx) * (X - lx) + (Y - end) * (Y - end) <= rr * rr + rr;
      });
    }, D(0.5), 1.6);
    line(bez([x - w * 0.7, y - 1], [x - w * 0.5, y - w * 0.42], [x + w * 0.1, y - w * 0.34], 10), 3, W);
    disc(x + w * 0.45, y - w * 0.2, 1, W);
    for (const [dx, len, rr] of drips) disc(x + dx - 1, y + len - 1, 0.6, W);
  }
  function walnut(x, y, a) {
    ell(x, y, 4.6, 3.4, D(0.75), 1.6, a);
    px(x - 1, y - 1, W); px(x, y - 1, W); px(x + 2, y + 1, W);
  }
  const dish = bake(() => {
    ell(78, 122, 66, 20, (x, y) => (y > 126 ? dith(0.5, x, y) : W), 2.4);
    ell(78, 119, 62, 16, K, 0);
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40;
      disc(78 + Math.cos(a) * 58, 119 + Math.sin(a) * 14, i % 2 ? 0.6 : 1.2, W);
    }
    ell(78, 118, 53, 12, W, 0);
    ell(78, 120, 46, 9, D(0.25), 0);
    dough(40, 107, 18);
    dough(116, 107, 18);
    honey(39, 95, 11, [[2, 12, 3]]);
    honey(117, 95, 11, [[-2, 12, 3]]);
    dough(58, 84, 19);
    dough(98, 84, 19);
    honey(55, 72, 12, [[-5, 13, 3]]);
    honey(101, 72, 12, [[5, 14, 3]]);
    dough(78, 110, 20);
    honey(78, 98, 12, [[-7, 9, 2.8], [6, 14, 3]]);
    dough(78, 60, 21);
    honey(78, 47, 17, [[-11, 16, 3.4], [2, 25, 3.8], [12, 12, 3]]);
    for (const [x, y, a] of [[71, 41, 0.4], [85, 43, -0.6], [80, 50, 1.2], [53, 70, -0.3], [103, 70, 0.2], [38, 93, 0.5], [117, 93, -0.6], [57, 121, 0.3], [99, 122, -0.3], [73, 95, 0.6], [83, 98, -0.4]]) walnut(x, y, a);
  });
  function steam(x, base, t, lag) {
    const k = mod(t + lag, 48) / 48;
    const top = base - 8 - k * 18, len = 6 + Math.sin(k * Math.PI) * 18;
    const p = [];
    for (let i = 0; i <= 12; i++) {
      const y = top + len - (i / 12) * len;
      p.push([x + Math.sin(y * 0.22 + t * TAU / 16 + lag) * 3.5, y]);
    }
    if (k > 0.06 && k < 0.92) tube(k > 0.7 ? p.slice(5) : p, 1, 1.2);
  }
  function draw(t) {
    put(dish);
    steam(50, 46, t, 0);
    steam(80, 36, t, 17);
    steam(108, 46, t, 33);
    // 垂れる蜂蜜の雫
    for (const [x, y, lag] of [[58, 90, 0], [98, 90, 24]]) {
      const k = mod(t + lag, 48);
      const len = k < 30 ? k * 0.4 : 12 * (1 - (k - 30) / 18);
      tube([[x, y], [x, y + len]], 1, 1.4);
      disc(x, y + len + 1, 3.6, K);
      disc(x, y + len + 1, 2.2, W);
      px(x + 1, y + len + 2, K); px(x, y + len + 2, K);
    }
    // 蜂蜜の艶が順に光る
    [[68, 45], [50, 70], [106, 70], [33, 93], [122, 93], [72, 101]].forEach(([x, y], i) => twink(t, 48, i * 8, x, y));
    twink(t, 48, 12, 134, 66);
    twink(t, 48, 36, 22, 68);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return food_greek_loukoumades_mono;
},
function(){
const saw_sharpening_taper_file_mono = (() => {
  // のこぎりの歯を目立てする三角ヤスリ　1-bit 12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), list = new Int32Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const dith = (d, x, y) => (d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 塗り: D=網点（濃さ0〜1）, H=斜線ハッチ
  const D = d => (x, y) => dith(d, x, y);
  const H = (a, b, p, w = 1, bg = W) => (x, y) => (mod(a * x + b * y, p) < w ? K : typeof bg === "function" ? bg(x, y) : bg);
  // 球の陰影（左上から光）
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - r)));
    let d = lo + (hi - lo) * clamp(1 - l * 1.2);
    if (r > 0.68 && u + v > 0.55) d *= 0.45;
    return dith(Math.round(d * 8) / 8, x, y);
  };
  // 縦向き円柱の陰影
  const cyl = (cx, r, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / r;
    let d = lo + (hi - lo) * clamp((Math.abs(u + 0.42) - 0.12) / 1.1);
    if (u > 0.74) d *= 0.4;
    return dith(Math.round(d * 8) / 8, x, y);
  };
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(x, y, r, c) {
    const n = Math.ceil(r);
    x = Math.round(x); y = Math.round(y);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + r * 0.8) px(x + i, y + j, c);
  }
  // test が真の範囲を塗り、外側に太さ ol の輪郭を付ける
  function fill(x0, y0, x1, y1, test, tone, ol = 2, oc = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + ol * 0.8;
      for (let k = 0; k < n; k++) {
        const p = list[k];
        if (mk[p - 1] && mk[p + 1] && mk[p - S] && mk[p + S]) continue;
        const x = p % S, y = (p / S) | 0;
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
          if (i * i + j * j > lim) continue;
          const X = x + i, Y = y + j;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = oc;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k], c = f ? tone(p % S, (p / S) | 0) : tone;
      if (c) g[p] = c;
      mk[p] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function rr(x, y, w, h, r, tone, ol) {
    fill(x, y, x + w, y + h, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - (x + w - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, ol);
  }
  function poly(p, tone, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, ol);
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + w * 0.4;
    }, tone, ol);
  }
  function line(p, w = 1, c = K) {
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        if (w === 1) px(x, y, c);
        else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
        else disc(x, y, (w - 1) / 2, c);
      }
    }
  }
  // 黒ふち付きの白い線
  function tube(p, w = 2, edge = 2) { line(p, w + edge * 2, K); line(p, w, W); }
  function bez(a, b, c, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return r;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { px(x + i, y + j, K); px(x + j, y + i, K); }
    if (r > 2) disc(x, y, 2.4, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 2) disc(x, y, 1, W);
  }
  // 周期 P のうち at から10コマだけ光る星
  function twink(t, P, at, x, y, m = 1) {
    const k = mod(t - at, P);
    if (k < 10) spark(x, y, [1, 2, 3, 4, 5, 5, 4, 3, 2, 1][k] * m);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const i = [];
    for (let p = 0; p < N; p++) if (g[p]) i.push(p);
    const layer = { i: Int32Array.from(i), c: Uint8Array.from(i, p => g[p]) };
    g = prev;
    return layer;
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  function show() {
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const saw = bake(() => {
    // 万力の当て木
    rr(20, 122, 116, 21, 5, (x, y) => (mod(y + Math.sin(x * 0.08) * 2.5, 6) < 1 ? K : dith(y > 136 ? 0.75 : 0.38, x, y)), 2.4);
    for (const x of [34, 122]) { ell(x, 133, 6, 6, ball(x, 133, 6, 6, 0, 0.7), 2); line([[x - 3, 136], [x + 3, 130]], 2, K); }
    // 鋸の板と歯
    const p = [[12, 126], [12, 112]];
    for (let x = 12; x < 144; x += 12) p.push([x + 9, 98], [x + 12, 112]);
    p.push([144, 126]);
    poly(p, (x, y) => (y > 120 ? dith(0.5, x, y) : mod(x * 0.5 + y, 17) < 3 ? W : dith(0.19, x, y)), 2.4);
    for (let x = 12; x < 144; x += 12) line([[x + 9, 100], [x + 11, 111]], 2, K);
    line([[14, 118], [142, 118]], 1, K);
    line([[14, 115], [142, 115]], 1, W);
  });
  // 斜めのヤスリ。右上が赤い木柄、左下が先端
  const UX = -0.89, UY = 0.456, NX = 0.456, NY = 0.89;
  function file(d) {
    const bx = 96 + UX * d, by = 62 + UY * d;
    const q = (r, o) => [bx + UX * r + NX * o, by + UY * r + NY * o];
    // 三角断面の鋼
    poly([q(0, -9), q(76, -6), q(86, -1), q(86, 1), q(0, 1)], (x, y) => {
      const r = (x - bx) * UX + (y - by) * UY, o = (x - bx) * NX + (y - by) * NY;
      return mod(r + o * 1.6, 5) < 1.2 ? K : mod(r - o * 1.6, 5) < 0.8 ? dith(0.5, x, y) : W;
    }, 2.4);
    poly([q(0, 1), q(86, 1), q(76, 6), q(0, 10)], (x, y) => {
      const r = (x - bx) * UX + (y - by) * UY, o = (x - bx) * NX + (y - by) * NY;
      return mod(r + o * 1.6, 5) < 1 ? W : dith(0.75, x, y);
    }, 1.4);
    line([q(1, 1), q(84, 1)], 1, W);
    // 口金と木柄
    poly([q(-8, -10), q(1, -10), q(1, 11), q(-8, 11)], (x, y) => (mod((x - bx) * NX + (y - by) * NY, 7) < 2 ? W : dith(0.3, x, y)), 2);
    const a = q(-14, 0), b = q(-32, 0);
    cap(a[0], a[1], b[0], b[1], 10, 12, (x, y) => {
      const o = (x - bx) * NX + (y - by) * NY;
      return o < -7 ? dith(0.25, x, y) : o < -4 ? W : o < 4 ? dith(0.75, x, y) : K;
    }, 2.4);
    line([q(-12, 2), q(-34, 3)], 1, W);
    const e = q(-31, 0);
    disc(e[0], e[1], 2.4, W); disc(e[0], e[1], 1, K);
  }
  function draw(t) {
    put(saw);
    const ph = t * TAU / 24;
    const d = Math.round(Math.sin(ph) * 9);
    file(d);
    const push = Math.cos(ph);
    if (push > 0.15) {
      for (let i = 0; i < 9; i++) {
        const k = mod(t * 2 + i * 5, 16);
        const x = 48 - k * 1.8 - (i % 3) * 4, y = 94 - (i % 4) * 4 + k * k * 0.07 - k * 0.9;
        if (k < 12) { disc(x, y, k < 7 ? 2 : 1.2, K); disc(x, y, k < 7 ? 0.8 : 0.2, W); }
      }
      spark(45 - d * 0.6, 98, 3 + push * 5);
    }
    twink(t, 48, 4, 40, 50);
    twink(t, 48, 16, 132, 92);
    twink(t, 48, 28, 70, 40, 0.9);
    twink(t, 48, 40, 24, 86, 0.8);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return saw_sharpening_taper_file_mono;
},
function(){
const char_soap_wire_cutter_mono = (() => {
  // 香り石鹸の塊を弦で切る手作り石鹸職人　1-bit 12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), list = new Int32Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const dith = (d, x, y) => (d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 塗り: D=網点（濃さ0〜1）, H=斜線ハッチ
  const D = d => (x, y) => dith(d, x, y);
  const H = (a, b, p, w = 1, bg = W) => (x, y) => (mod(a * x + b * y, p) < w ? K : typeof bg === "function" ? bg(x, y) : bg);
  // 球の陰影（左上から光）
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - r)));
    let d = lo + (hi - lo) * clamp(1 - l * 1.2);
    if (r > 0.68 && u + v > 0.55) d *= 0.45;
    return dith(Math.round(d * 8) / 8, x, y);
  };
  // 縦向き円柱の陰影
  const cyl = (cx, r, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / r;
    let d = lo + (hi - lo) * clamp((Math.abs(u + 0.42) - 0.12) / 1.1);
    if (u > 0.74) d *= 0.4;
    return dith(Math.round(d * 8) / 8, x, y);
  };
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(x, y, r, c) {
    const n = Math.ceil(r);
    x = Math.round(x); y = Math.round(y);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + r * 0.8) px(x + i, y + j, c);
  }
  // test が真の範囲を塗り、外側に太さ ol の輪郭を付ける
  function fill(x0, y0, x1, y1, test, tone, ol = 2, oc = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + ol * 0.8;
      for (let k = 0; k < n; k++) {
        const p = list[k];
        if (mk[p - 1] && mk[p + 1] && mk[p - S] && mk[p + S]) continue;
        const x = p % S, y = (p / S) | 0;
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
          if (i * i + j * j > lim) continue;
          const X = x + i, Y = y + j;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = oc;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k], c = f ? tone(p % S, (p / S) | 0) : tone;
      if (c) g[p] = c;
      mk[p] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function rr(x, y, w, h, r, tone, ol) {
    fill(x, y, x + w, y + h, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - (x + w - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, ol);
  }
  function poly(p, tone, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, ol);
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + w * 0.4;
    }, tone, ol);
  }
  function line(p, w = 1, c = K) {
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        if (w === 1) px(x, y, c);
        else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
        else disc(x, y, (w - 1) / 2, c);
      }
    }
  }
  // 黒ふち付きの白い線
  function tube(p, w = 2, edge = 2) { line(p, w + edge * 2, K); line(p, w, W); }
  function bez(a, b, c, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return r;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { px(x + i, y + j, K); px(x + j, y + i, K); }
    if (r > 2) disc(x, y, 2.4, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 2) disc(x, y, 1, W);
  }
  // 周期 P のうち at から10コマだけ光る星
  function twink(t, P, at, x, y, m = 1) {
    const k = mod(t - at, P);
    if (k < 10) spark(x, y, [1, 2, 3, 4, 5, 5, 4, 3, 2, 1][k] * m);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const i = [];
    for (let p = 0; p < N; p++) if (g[p]) i.push(p);
    const layer = { i: Int32Array.from(i), c: Uint8Array.from(i, p => g[p]) };
    g = prev;
    return layer;
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  function show() {
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const body = bake(() => {
    // おだんご髪
    ell(78, 18, 11, 9, ball(78, 18, 11, 9, 0.55, 1), 2.4);
    ell(78, 43, 29, 27, ball(78, 43, 29, 27, 0.55, 1), 2.4);
    // 服とエプロン
    poly([[54, 68], [64, 62], [92, 62], [102, 68], [108, 112], [48, 112]], D(0.75), 2.4);
    poly([[65, 68], [91, 68], [96, 112], [60, 112]], (x, y) => (x > 87 ? dith(0.25, x, y) : W), 2);
    line([[65, 68], [62, 62]], 3, W);
    line([[91, 68], [94, 62]], 3, W);
    rr(68, 84, 20, 10, 3, W, 1);
    // 顔
    ell(78, 46, 22, 20, (x, y) => ((x - 78) + (y - 46) > 20 ? dith(0.25, x, y) : W), 2);
    // 前髪
    poly([[54, 45], [54, 33], [62, 23], [78, 19], [94, 23], [102, 33], [102, 45], [96, 36], [88, 33], [80, 38], [76, 31], [66, 37], [60, 36]], ball(78, 34, 27, 20, 0.55, 1), 1.6);
    line(bez([62, 27], [72, 21], [86, 23]), 1, W);
    line(bez([72, 14], [78, 11], [84, 14]), 1, W);
    for (const x of [62, 90]) for (let i = 0; i < 3; i++) line([[x + i * 3, 56], [x + i * 3 - 2, 58]], 1, K);
    line(bez([72, 57], [78, 63], [84, 57]), 2, K);
  });
  function face(t) {
    if (t % 24 >= 20 && t % 24 < 23) {
      for (const x of [69, 87]) line(bez([x - 3, 49], [x, 46], [x + 3, 49], 8), 2, K);
    } else {
      for (const x of [69, 87]) { ell(x, 48, 3, 4, K, 0); px(x - 1, 46, W); px(x, 46, W); }
    }
  }
  const table = bake(() => {
    rr(12, 122, 132, 10, 3, (x, y) => (mod(y + Math.sin(x * 0.09) * 2, 5) < 1 ? K : W), 2.4);
    rr(16, 132, 124, 10, 2, (x, y) => (mod(x + Math.sin(y * 0.3), 21) < 2 ? K : dith(0.56, x, y)), 2);
  });
  // ラベンダー石鹸の大理石模様
  const marble = (x, y) => {
    const v = Math.sin(x * 0.16 + Math.sin(y * 0.23) * 2.2 + y * 0.09);
    if (Math.abs(v) < 0.16) return K;
    if (v > 0.55) return dith(0.38, x, y);
    return (x * 3 + y * 5) % 23 === 0 ? K : W;
  };
  function soap(split) {
    // 本体
    poly([[46, 102], [56, 94], [104, 94], [94, 102]], (x, y) => ((x + y) % 7 === 0 ? K : W), 2);
    poly([[46, 102], [94, 102], [94, 122], [46, 122]], marble, 2);
    poly([[94, 102], [104, 94], [104, 113], [94, 122]], D(0.56), 2);
    // 切り分けた一切れ
    const x = 108 + split;
    poly([[x, 102], [x + 10, 94], [x + 19, 94], [x + 9, 102]], W, 2);
    poly([[x, 102], [x + 9, 102], [x + 9, 122], [x, 122]], marble, 2);
    poly([[x + 9, 102], [x + 19, 94], [x + 19, 113], [x + 9, 122]], D(0.56), 2);
  }
  function arms(wy, down) {
    // 弦カッター（左右の柄と張った弦）
    for (const [sx, hx, s] of [[58, 34, -1], [98, 134, 1]]) {
      const ex = sx + s * 26, ey = 82 + down * 12;
      cap(sx, 70, ex, ey, 7, 6, D(0.75), 2);
      cap(ex, ey, hx, wy - 7, 5.5, 4.5, W, 2);
    }
    line([[34, wy + 2], [134, wy + 2]], 4, K);
    line([[34, wy + 2], [134, wy + 2]], 1, W);
    for (const x of [34, 134]) {
      rr(x - 4, wy - 14, 8, 21, 3, cyl(x, 4, 0.2, 0.9), 2);
      ell(x, wy - 6, 6, 5.5, W, 2);
      line([[x - 3, wy - 6], [x + 2, wy - 6]], 1, K);
      line([[x - 3, wy - 3], [x + 2, wy - 3]], 1, K);
    }
  }
  const ease = v => v * v * (3 - 2 * v);
  function draw(t) {
    put(body);
    face(t);
    put(table);
    const down = t < 8 ? 0 : t < 22 ? ease((t - 8) / 14) : t < 30 ? 1 : t < 42 ? 1 - ease((t - 30) / 12) : 0;
    const split = t >= 16 && t < 34 ? Math.round(ease(Math.min(1, (t - 16) / 7)) * 6) : t >= 34 && t < 46 ? Math.round(6 * (1 - ease((t - 34) / 12))) : 0;
    const wy = Math.round(90 + down * 30);
    soap(split);
    arms(wy, down);
    // 香りの粒と小花
    if (t >= 16) {
      const k = t - 16;
      [[28, 0, -0.35], [44, 6, -0.2], [124, 3, 0.25], [138, 9, 0.12], [112, 12, 0.35]].forEach(([x, lag, vx], i) => {
        const n = k - lag;
        if (n < 0 || n > 19) return;
        const X = x + vx * n + Math.sin(n * 0.5 + i) * 2.5, Y = 92 - n * 2.6 - (i % 2) * 6;
        if (i % 2) { disc(X, Y, 2.6, K); disc(X, Y, 1.2, W); }
        else {
          for (let p = 0; p < 4; p++) disc(X + Math.cos(p * TAU / 4 + n * 0.2) * 3.4, Y + Math.sin(p * TAU / 4 + n * 0.2) * 3.4, 2.4, K);
          for (let p = 0; p < 4; p++) disc(X + Math.cos(p * TAU / 4 + n * 0.2) * 3.4, Y + Math.sin(p * TAU / 4 + n * 0.2) * 3.4, 1.1, W);
          disc(X, Y, 1, K);
        }
      });
    }
    twink(t, 48, 20, 100, 106);
    twink(t, 48, 2, 22, 36);
    twink(t, 48, 30, 130, 30);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return char_soap_wire_cutter_mono;
},
function(){
const ui_photo_pose_frame_mono = (() => {
  // 撮影演出の枠と星が光るフォトUI　1-bit 12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), list = new Int32Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const dith = (d, x, y) => (d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 塗り: D=網点（濃さ0〜1）, H=斜線ハッチ
  const D = d => (x, y) => dith(d, x, y);
  const H = (a, b, p, w = 1, bg = W) => (x, y) => (mod(a * x + b * y, p) < w ? K : typeof bg === "function" ? bg(x, y) : bg);
  // 球の陰影（左上から光）
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - r)));
    let d = lo + (hi - lo) * clamp(1 - l * 1.2);
    if (r > 0.68 && u + v > 0.55) d *= 0.45;
    return dith(Math.round(d * 8) / 8, x, y);
  };
  // 縦向き円柱の陰影
  const cyl = (cx, r, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / r;
    let d = lo + (hi - lo) * clamp((Math.abs(u + 0.42) - 0.12) / 1.1);
    if (u > 0.74) d *= 0.4;
    return dith(Math.round(d * 8) / 8, x, y);
  };
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(x, y, r, c) {
    const n = Math.ceil(r);
    x = Math.round(x); y = Math.round(y);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + r * 0.8) px(x + i, y + j, c);
  }
  // test が真の範囲を塗り、外側に太さ ol の輪郭を付ける
  function fill(x0, y0, x1, y1, test, tone, ol = 2, oc = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + ol * 0.8;
      for (let k = 0; k < n; k++) {
        const p = list[k];
        if (mk[p - 1] && mk[p + 1] && mk[p - S] && mk[p + S]) continue;
        const x = p % S, y = (p / S) | 0;
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
          if (i * i + j * j > lim) continue;
          const X = x + i, Y = y + j;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = oc;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k], c = f ? tone(p % S, (p / S) | 0) : tone;
      if (c) g[p] = c;
      mk[p] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function rr(x, y, w, h, r, tone, ol) {
    fill(x, y, x + w, y + h, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - (x + w - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, ol);
  }
  function poly(p, tone, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, ol);
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + w * 0.4;
    }, tone, ol);
  }
  function line(p, w = 1, c = K) {
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        if (w === 1) px(x, y, c);
        else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
        else disc(x, y, (w - 1) / 2, c);
      }
    }
  }
  // 黒ふち付きの白い線
  function tube(p, w = 2, edge = 2) { line(p, w + edge * 2, K); line(p, w, W); }
  function bez(a, b, c, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return r;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { px(x + i, y + j, K); px(x + j, y + i, K); }
    if (r > 2) disc(x, y, 2.4, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 2) disc(x, y, 1, W);
  }
  // 周期 P のうち at から10コマだけ光る星
  function twink(t, P, at, x, y, m = 1) {
    const k = mod(t - at, P);
    if (k < 10) spark(x, y, [1, 2, 3, 4, 5, 5, 4, 3, 2, 1][k] * m);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const i = [];
    for (let p = 0; p < N; p++) if (g[p]) i.push(p);
    const layer = { i: Int32Array.from(i), c: Uint8Array.from(i, p => g[p]) };
    g = prev;
    return layer;
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  function show() {
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const corner = bake(() => {
    poly([[19, 19], [54, 19], [58, 23], [58, 29], [54, 33], [33, 33], [33, 54], [29, 58], [23, 58], [19, 54]], (x, y) => (x + y > 80 || (y > 28 && y <= 33 && x > 30) || (x > 28 && x <= 33 && y > 30) ? dith(0.5, x, y) : W), 2.6);
    line([[23, 50], [23, 23], [50, 23]], 1, K);
  });
  function corners(d) {
    for (let k = 0; k < corner.i.length; k++) {
      const x = corner.i[k] % S + d, y = ((corner.i[k] / S) | 0) + d, c = corner.c[k];
      px(x, y, c);
      px(155 - x, y, c);
      px(x, 155 - y, c);
      px(155 - x, 155 - y, c);
    }
  }
  function star(cx, cy, R, rot) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.56 : R;
      p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    poly(p, (x, y) => {
      const d = (x - cx) * 0.55 + (y - cy) * 0.83;
      return d > R * 0.42 ? dith(0.5, x, y) : d > R * 0.2 ? dith(0.19, x, y) : W;
    }, 2.6);
    for (let i = 0; i < 10; i += 2) line([[cx + (p[i][0] - cx) * 0.58, cy + (p[i][1] - cy) * 0.58], [cx + (p[i][0] - cx) * 0.78, cy + (p[i][1] - cy) * 0.78]], 1, K);
  }
  function draw(t) {
    const k = mod(t, 48);
    // 四隅がきゅっと寄る → 白く瞬く → 戻る
    const pull = k < 14 ? 0 : k < 20 ? Math.sin((k - 14) / 6 * Math.PI / 2) : k < 30 ? 1 : k < 40 ? Math.cos((k - 30) / 10 * Math.PI / 2) : 0;
    const d = Math.round(pull * 9);
    corners(d);
    if (k >= 20 && k < 30) {
      const n = k - 20;
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16, c = Math.cos(a), s = Math.sin(a);
        const r0 = 39 + n * 1.8, r1 = r0 + (i % 2 ? 6 : 13) * (1 - n / 11);
        tube([[78 + c * r0, 80 + s * r0], [78 + c * r1, 80 + s * r1]], 1, 1.5);
      }
    }
    const R = 34 + (k >= 20 && k < 26 ? 5 - (k - 20) : Math.sin(t * TAU / 24) * 1.2);
    const rot = Math.sin(t * TAU / 48) * 0.09;
    star(78, 82, R, rot);
    // 笑顔
    const wink = k >= 20 && k < 32;
    for (const x of [69, 87]) {
      if (wink) line(bez([x - 4, 82], [x, 76], [x + 4, 82], 8), 2, K);
      else { ell(x, 80, 3, 4.5, K, 0); px(x - 1, 78, W); px(x, 78, W); }
    }
    if (wink) { poly([[71, 87], [85, 87], [82, 93], [78, 95], [74, 93]], K, 0); line([[75, 92], [81, 92]], 1, W); }
    else line(bez([72, 87], [78, 94], [84, 87]), 2, K);
    for (const x of [62, 93]) for (let i = 0; i < 3; i++) line([[x + i * 3, 86], [x + i * 3 - 2, 89]], 1, K);
    // 右上の赤いシャッター丸
    const push = k >= 16 && k < 20 ? 2 : 0;
    ell(122, 36, 14, 14, W, 2.6);
    ell(122, 36 + push, 10 - push, 10 - push, ball(122, 36 + push, 10, 10, 0.45, 1), 1.6);
    disc(118, 32 + push, 2.4, W);
    if (k % 16 < 8) {
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 4;
        tube([[122 + Math.cos(a) * 19, 36 + Math.sin(a) * 19], [122 + Math.cos(a) * 23, 36 + Math.sin(a) * 23]], 1, 1.4);
      }
    }
    twink(t, 48, 4, 38, 116);
    twink(t, 48, 36, 116, 112);
    twink(t, 48, 42, 46, 46, 0.9);
    if (k >= 20 && k < 25) spark(78, 36, 9 - (k - 20) * 1.5);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return ui_photo_pose_frame_mono;
},
function(){
const orchard_slope_monorail_mono = (() => {
  // みかん山の急斜面を登る農園モノレール　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  const CA = 0.848, SA = 0.53;
  const L = (s, h) => [18 + s * CA - h * SA, 130 - s * SA - h * CA];
  const quad = (s0, h0, s1, h1) => [L(s0, h0), L(s1, h0), L(s1, h1), L(s0, h1)];
  function track() {
    for (const s of [14, 64, 114]) {
      const p = L(s, -4);
      line(p[0], p[1], p[0], p[1] + 17, 5, tone(0.4), 1.5);
      ell(p[0], p[1] + 18, 7, 2.5, tone(0.6), 1.5);
    }
    for (let s = 6; s < 144; s += 7) poly(quad(s, -10, s + 3.5, -4), W, 1.4);
    poly(quad(0, -5, 146, 4), tube(L(0, 0)[0], L(0, 0)[1], L(146, 0)[0], L(146, 0)[1], 5, 0.02, 0.7), 2);
    stroke([L(3, -1), L(143, -1)], K);
  }
  function wheel(s, spin) {
    const p = L(s, 6);
    ell(p[0], p[1], 6, 6, tone(0.75), 1.5);
    ell(p[0], p[1], 2.5, 2.5, W, 1);
    dot(p[0] + Math.cos(spin) * 4, p[1] + Math.sin(spin) * 4, W);
    dot(p[0] - Math.cos(spin) * 4, p[1] - Math.sin(spin) * 4, W);
  }
  function mikan(x, y, r) {
    ell(x, y, r, r, ball(x, y, r, r, 0.04, 0.8), 1.5);
    dot(x - 1, y - r + 3, K); dot(x, y - r + 2, K); dot(x + 1, y - r + 2, K);
    dot(x - 3, y - 2, W); dot(x - 2, y - 3, W);
  }
  function engine(o, b) {
    const s = 20 + o, H = 12 + b;
    poly(quad(s, 9, s + 46, H + 3), tone(0.85), 2);
    poly(quad(s + 2, H + 3, s + 27, H + 26), tone(0.5), 2);
    poly([L(s + 27, H + 3), L(s + 45, H + 3), L(s + 45, H + 14), L(s + 40, H + 19), L(s + 27, H + 19)], tone(0.38), 2);
    stroke([L(s + 3, H + 23), L(s + 26, H + 23)], W);
    stroke([L(s + 28, H + 17), L(s + 39, H + 17)], W);
    for (let i = 0; i < 4; i++) stroke([L(s + 31 + i * 3.4, H + 6), L(s + 31 + i * 3.4, H + 14)], K);
    poly(quad(s + 6, H + 10, s + 19, H + 20), W, 1.5);
    stroke([L(s + 8, H + 12), L(s + 14, H + 18)], K);
    poly(quad(s + 1, H + 26, s + 29, H + 30), W, 1.5);
    const e = L(s + 22, H + 30), t = L(s + 22, H + 39);
    line(e[0], e[1], t[0], t[1], 4, tone(0.7), 1.2);
    const lamp = L(s + 45, H + 8);
    ell(lamp[0], lamp[1], 3, 3, W, 1.5);
  }
  function cart(o, b) {
    const s = 72 + o, H = 12 + b;
    poly(quad(s, 9, s + 50, H + 4), tone(0.6), 2);
    stroke([L(s + 2, H + 2), L(s + 48, H + 2)], W);
    const rows = [[16, H + 34, 7], [30, H + 35, 7], [8, H + 23, 8], [23, H + 25, 9], [39, H + 23, 8], [23, H + 41, 6]];
    for (const m of rows) { const p = L(s + m[0], m[1]); mikan(p[0], p[1] - (b > 0 && m[1] > H + 30 ? 1 : 0), m[2]); }
    poly([L(s + 4, H + 4), L(s + 46, H + 4), L(s + 49, H + 18), L(s + 1, H + 18)], W, 2);
    poly(quad(s + 3, H + 9, s + 47, H + 13), tone(0.3), 1);
    for (const x of [4, 17, 33, 46]) line(...L(s + x, H + 4), ...L(s + x, H + 18), 2.5, K);
    const leaf = L(s + 31, H + 47);
    ell(leaf[0], leaf[1], 6, 2.5, tone(0.55), 1.2, -0.8);
  }
  function art(f, a) {
    bake("track", track);
    const o = Math.round(Math.sin(a) * 7), b = (f % 6) < 3 ? 0 : 1;
    cart(o, ((f + 3) % 6) < 3 ? 0 : 1);
    engine(o, b);
    const link0 = L(66 + o, 14), link1 = L(73 + o, 14);
    line(link0[0], link0[1], link1[0], link1[1], 3, K);
    wheel(30 + o, -a * 4); wheel(54 + o, -a * 4 + 1);
    wheel(84 + o, -a * 4 + 2); wheel(110 + o, -a * 4 + 3);
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 6) % 12) / 12;
      const p = L(42 + o, 54 + b);
      ell(p[0] - t * 7, p[1] - t * 10, 2.5 + t * 3, 2.5 + t * 3, t < 0.6 ? W : tone(0.3), 1);
    }
    twinkle(f, 14, 128, 112, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return orchard_slope_monorail_mono;
},
function(){
const moroccan_tannery_vats_mono = (() => {
  // 色とりどりの染色壺が並ぶ中庭革染め場　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  function hide(x, y, w, h) {
    poly([[x, y], [x + w, y], [x + w - 2, y + h * 0.4], [x + w + 1, y + h], [x + w / 2, y + h - 4], [x - 1, y + h], [x + 2, y + h * 0.4]], hatch(4, 1, 1, 2), 1.5);
  }
  function arch(x, y, w, h, fill) {
    shape(x, y, x + w, y + h, (X, Y) => Y >= y + w / 2 || (X - x - w / 2) ** 2 + (Y - y - w / 2) ** 2 <= (w / 2) ** 2, fill, 1.5);
  }
  function court() {
    for (let i = 0; i < 9; i++) box(22 + i * 13, 16, 8, 8, W, 2);
    box(20, 22, 117, 36, (x, y) => (hash(x, y) < 0.07 ? K : W), 2);
    stroke([[20, 28], [136, 28]], K); stroke([[20, 29], [136, 29]], K);
    arch(68, 33, 20, 25, tone(0.88));
    arch(71, 37, 14, 21, hatch(4, 1, 0, 1));
    for (const x of [28, 115]) { arch(x, 35, 12, 17, tone(0.8)); stroke([[x + 6, 36], [x + 6, 52]], W); stroke([[x + 1, 44], [x + 11, 44]], W); }
    hide(45, 30, 15, 20); hide(95, 30, 15, 20);
    box(20, 59, 117, 83, (x, y) => ((y % 9 === 0 || (x + ((y / 9) | 0) * 7) % 15 === 0) && bay(x, y) < 0.6 ? K : W), 2);
    poly([[10, 40], [21, 30], [21, 141], [10, 147]], grad(10, 0, 22, 0, 0.12, 0.45), 2);
    poly([[146, 40], [135, 30], [135, 141], [146, 147]], grad(135, 0, 147, 0, 0.6, 0.3), 2);
    for (const y of [58, 82, 108]) { stroke([[10, y + 5], [21, y]], K); stroke([[135, y], [146, y + 5]], K); }
  }
  function art(f, a) {
    bake("court", court);
    const fills = [tone(0.9), tone(0.25), tone(0.6), hatch(4, 1, 1, 2), tone(0.75), (x, y) => ((x + y) % 2 || y % 4 < 2 ? W : K), tone(0.45), hatch(3, 0, 1, 2), tone(0.82)];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const k = r * 3 + c, rx = 15 + r * 2, ry = 9 + r, x = 78 + (c - 1) * (34 + r * 4), y = [70, 94, 121][r];
        bake("vat" + k, () => {
          ell(x, y + 6, rx + 2, ry, (X, Y) => ((X + ((Y / 4) | 0) * 3) % 8 === 0 || Y % 4 === 0 ? K : bay(X, Y) < 0.22 ? K : W), 2);
          ell(x, y, rx + 2, ry + 1, W, 1.5);
          ell(x, y, rx - 2, ry - 2, fills[k], 2);
        });
        const p = ((f + k * 5) % 16) / 16;
        const rr = 2 + p * (rx - 6);
        for (const q of curve(x - 1, y, rr, rr * 0.5, 0, TAU, 40)) {
          const i = Math.round(q[1]) * N + Math.round(q[0]);
          if (hash(q[0] | 0, k) > p * 0.6) g[i] = g[i] === K ? W : K;
        }
        line(x - rx + 6, y - 3, x - rx + 10, y - 5, 1.5, W);
      }
    }
    twinkle(f, 4, 40, 67, 6); twinkle(f, 20, 118, 90, 6); twinkle(f, 34, 74, 117, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moroccan_tannery_vats_mono;
},
function(){
const dragonfly_glider_cape_mono = (() => {
  // 透き通る四枚翅が広がる昆虫騎士外套　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  function wing(bx, by, ang, len, wid, f) {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const top = [], bot = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18, w = wid * Math.pow(Math.sin(Math.PI * Math.min(0.985, t * 0.9 + 0.05)), 0.7) * (0.45 + 0.55 * t);
      const x = bx + dx * len * t, y = by + dy * len * t;
      top.push([x - dy * w, y + dx * w]); bot.push([x + dy * w, y - dx * w]);
    }
    const pts = top.concat(bot.reverse());
    const sweep = (f % 16) * 9 - 24;
    poly(pts, (x, y) => {
      const u = (x - bx) * dx + (y - by) * dy, v = -(x - bx) * dy + (y - by) * dx;
      const bend = v - Math.sin(u / len * 3) * 2;
      if (Math.abs(bend) < 0.8) return K;
      if (Math.abs(Math.abs(bend) - wid * 0.45 * (u / len + 0.35)) < 0.55) return K;
      const band = Math.abs(bend) > wid * 0.45 * (u / len + 0.35) ? 1 : 0;
      const cell = u + Math.abs(bend) * 0.8 + band * 5 + (v > 0 ? 3 : 0);
      if (cell % 10 < 1 && u > 8) return K;
      const d = u - sweep;
      if (d > 0 && d < 9) return bay(x, y) < 0.3 ? K : W;
      if (d > 14 && d < 19) return bay(x, y) < 0.18 ? K : W;
      return u < len * 0.22 && bay(x, y) < 0.35 ? K : W;
    }, 2);
    stroke([[bx + dx * len * 0.74 - dy * wid * 0.62, by + dy * len * 0.74 + dx * wid * 0.62], [bx + dx * len * 0.86 - dy * wid * 0.55, by + dy * len * 0.86 + dx * wid * 0.55]], K);
  }
  function art(f, a) {
    const v = Math.sin(a * 6) * 0.045, bob = Math.round(Math.sin(a) * 2);
    bake("wings" + (f % 16), () => {
      wing(70, 62, Math.PI + 0.62 + v, 66, 17, f);
      wing(86, 62, -0.62 - v, 66, 17, f);
      wing(70, 72, Math.PI - 0.82 - v, 68, 14, f);
      wing(86, 72, 0.82 + v, 68, 14, f);
    }, 0, bob);
    const sw = Math.sin(a * 2) * 2;
    poly([[68, 62 + bob], [88, 62 + bob], [96 + sw, 118], [87 + sw, 110], [78 + sw, 128], [69 + sw, 110], [60 + sw, 118]], grad(66, 60, 92, 120, 0.55, 0.92), 2);
    for (const k of [-6, 0, 6]) stroke([[78 + k * 0.5, 70 + bob], [78 + k * 1.7 + sw, 108]], W);
    stroke([[62 + sw, 114], [69 + sw, 107], [78 + sw, 124], [87 + sw, 107], [94 + sw, 114]], W);
    for (const sx of [-1, 1]) {
      ell(78 + sx * 13, 62 + bob, 10, 9, ball(78 + sx * 13, 62 + bob, 10, 9, 0.05, 0.85), 2);
      ring(78 + sx * 13, 62 + bob, 6, 5, 1.5, K, 0);
      dot(78 + sx * 13 - 3, 59 + bob, W);
    }
    path(curve(78, 57 + bob, 9, 6, 0.3, Math.PI - 0.3), 3, W, 1.2);
    ell(78, 68 + bob, 5, 6, tone(0.3), 1.5);
    dot(76, 66 + bob, W); dot(77, 66 + bob, W); dot(76, 67 + bob, W);
    twinkle(f, 2, 24, 82, 7); twinkle(f, 18, 134, 70, 6); twinkle(f, 34, 78, 30, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dragonfly_glider_cape_mono;
},
function(){
const moon_pillar_halo_mono = (() => {
  // 満月を垂直の光柱が貫く幻想の月柱　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  function cloud(x, y, s) {
    shape(x - 24, y - 8, x + 24, y + 6, (X, Y) => {
      return ((X - x) / 22) ** 2 + ((Y - y) / 3.5) ** 2 <= 1 || ((X - x + 5) / 9) ** 2 + ((Y - y + 2) / 5) ** 2 <= 1;
    }, (X, Y) => (Y > y + 1 ? (bay(X, Y) < 0.6 ? K : W) : bay(X, Y) < s ? K : W), 1.5);
  }
  function sky() {
    ell(78, 78, 54, 54, (x, y) => {
      const d = Math.hypot(x - 78, y - 78);
      if (hash(x, y) < 0.008 && d > 34) return W;
      return bay(x, y) < (d < 38 ? 0.7 : 0.9) ? K : W;
    }, 2);
    ring(78, 78, 49, 49, 1, (x, y) => ((x + y) % 4 === 0 ? W : 0), 0);
  }
  function moon() {
    ell(78, 78, 29, 29, (x, y) => {
      const u = (x - 78) / 29, v = (y - 78) / 29;
      const d = clamp((u * 0.6 + v * 0.8) * 0.75 + (u * u + v * v) * 0.3 - 0.12);
      return bay(x, y) < d ? K : W;
    }, 2);
    for (const c of [[66, 70, 6], [88, 66, 4], [90, 88, 7], [72, 92, 3], [63, 85, 2], [80, 57, 2]]) {
      ell(c[0], c[1], c[2], c[2], (x, y) => (bay(x, y) < ((x - c[0]) + (y - c[1]) < 0 ? 0.55 : 0.18) ? K : W), 0);
      stroke(curve(c[0], c[1], c[2], c[2], 2.4, 5.4, 10), K);
      stroke(curve(c[0], c[1], c[2], c[2], -0.5, 1.9, 10), W);
    }
  }
  function pillar(y0, y1, w) {
    shape(78 - w - 6, y0, 78 + w + 6, y1, (x, y) => {
      const t = Math.abs(y - 78) / 70, hw = w * (1 - t * t * 0.75);
      const d = Math.abs(x - 78);
      return d <= hw || (d <= hw + 4 && bay(x, y) < 0.3);
    }, (x, y) => {
      const t = Math.abs(y - 78) / 70, d = Math.abs(x - 78) / (w * (1 - t * t * 0.75));
      return bay(x, y) < clamp(d - 0.5) * 0.6 + clamp(t - 0.7) ? K : W;
    }, 1);
  }
  function art(f, a) {
    bake("sky", sky);
    const w = 9 + Math.sin(a * 2) * 2.5;
    pillar(9, 147, w);
    cloud(46 + Math.round(Math.sin(a) * 4), 104, 0.2);
    bake("moon", moon);
    line(76, 56, 76, 100, 2, (x, y) => (bay(x, y) < 0.45 + Math.sin(a * 2) * 0.25 ? W : 0));
    cloud(112 - Math.round(Math.sin(a) * 4), 94, 0.25);
    for (let i = 0; i < 8; i++) {
      const y = 140 - ((f * 1 + i * 18) % 48) - (i % 3) * 30, x = 78 + (i % 2 ? 1 : -1) * (15 + (i % 3) * 4);
      if (y > 14 && (y < 44 || y > 112)) { dot(x, y, W); dot(x - 1, y, W); dot(x, y - 1, W); }
    }
    twinkle(f, 0, 38, 42, 9); twinkle(f, 10, 120, 36, 7); twinkle(f, 20, 128, 116, 9);
    twinkle(f, 30, 30, 122, 7); twinkle(f, 40, 108, 60, 5);
    spark(24, 76, 4 + Math.sin(a * 3) * 2); spark(134, 66, 4 - Math.sin(a * 3) * 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moon_pillar_halo_mono;
},
function(){
const mon_abacus_centipede_mono = (() => {
  // 木のそろばん玉が連なる計算ムカデ魔物　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  function legs(x, y, i, a) {
    const s = Math.sin(a * 4 + i * 1.7), c = Math.cos(a * 4 + i * 1.7);
    for (const sg of [-1, 1]) {
      const fx = x + sg * 3 + Math.round(s * sg * 3), fy = y + 31 - Math.round(Math.max(0, c * sg) * 5);
      path([[x, y + 16], [x + sg * 6, y + 23], [fx, fy]], 2.5, K);
      ell(fx + sg * 2, fy + 1, 3, 2, tone(0.75), 1);
    }
  }
  function bead(x, y) {
    poly([[x - 7, y - 3], [x - 1, y - 21], [x + 2, y - 21], [x + 8, y - 3], [x + 8, y + 2], [x + 2, y + 20], [x - 1, y + 20], [x - 7, y + 2]], (X, Y) => {
      const v = (Y - y) / 21, u = (X - x) / 8;
      if (Y === Math.round(y)) return K;
      if (Y === Math.round(y) - 1) return W;
      const d = v < 0 ? 0.1 + Math.max(0, u) * 0.8 : 0.5 + u * 0.4 + v * 0.2;
      return bay(X, Y) < d ? K : W;
    }, 2);
    stroke([[x - 4, y - 4], [x - 1, y - 14]], W);
    stroke([[x - 4, y + 4], [x - 2, y + 10]], W);
  }
  function art(f, a) {
    const pos = [];
    for (let i = 0; i < 8; i++) pos.push([22 + i * 12, Math.round(92 + Math.sin(a * 2 - i * 0.9) * (9 - i * 0.6))]);
    for (let i = 0; i < 8; i++) legs(pos[i][0], pos[i][1], i, a);
    path([[13, pos[0][1] - 6], [22, pos[0][1]]].concat(pos.slice(1)), 5, W, 1.5);
    ell(13, pos[0][1] - 7, 4, 4, tone(0.6), 1.5);
    for (let i = 0; i < 8; i++) bead(pos[i][0], pos[i][1]);
    const hx = 119, hy = Math.round(74 + Math.sin(a * 2 - 7) * 4);
    for (const sg of [-1, 1]) {
      const tx = hx + sg * 14 + Math.sin(a * 2) * 3, ty = hy - 34;
      path(bez([hx + sg * 7, hy - 16], [hx + sg * 6, hy - 34], [tx, ty], 10), 3, K);
      ell(tx, ty, 5, 5, ball(tx, ty, 5, 5, 0.3, 0.95), 1.5);
      dot(tx - 2, ty - 2, W);
    }
    ell(hx, hy, 22, 21, ball(hx, hy, 22, 21, 0.0, 0.7), 2.5);
    const blink = f >= 30 && f < 33;
    for (const ex of [hx - 7, hx + 11]) {
      if (blink) { path(curve(ex, hy - 4, 6, 3, 0.2, Math.PI - 0.2), 2, K); continue; }
      ell(ex, hy - 4, 7, 8, W, 2);
      ell(ex + 1, hy - 3, 4, 5.5, K, 0);
      box(ex - 1, hy - 7, 3, 3, W, 0); dot(ex + 3, hy, W);
    }
    path(curve(hx + 2, hy + 7, 7, 6, 0.25, Math.PI - 0.25), 2, K);
    for (const ex of [hx - 14, hx + 15]) for (let k = 0; k < 3; k++) stroke([[ex + k * 3, hy + 7], [ex + k * 3 - 2, hy + 10]], K);
    twinkle(f, 8, 36, 46, 7); twinkle(f, 32, 76, 52, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_abacus_centipede_mono;
}
]);
