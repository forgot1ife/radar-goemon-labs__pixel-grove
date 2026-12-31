window.pixelBatch("8461-mono",[
function(){
const index_tab_corner_punch_mono = (() => {
  // 紙端を見出しタブ型に抜くパンチ　1-bit 12fps・48コマ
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

  // ミント色の丸い本体は細かい網点で表現
  const mint = (x, y) => dith(x < 40 && y < 106 ? 0.06 : x > 78 ? 0.5 : 0.25, x, y);
  function sheet(dx) {
    // 右側に紙、左端に山型の見出し
    const x = 70 + dx;
    poly([[x, 56], [x + 40, 56], [x + 40, 132], [x, 132], [x, 118], [x - 12, 110], [x - 12, 90], [x, 82]], (X, Y) => (X > x + 34 && Y > 120 ? dith(0.25, X, Y) : W), 2.4);
    for (let y = 66; y < 128; y += 8) line([[x + 10, y], [x + 33 - (y % 3) * 4, y]], 1, K);
    line([[x + 5, 61], [x + 5, 127]], 1, K);
    poly([[x - 9, 92], [x - 2, 88], [x - 2, 112], [x - 9, 108]], D(0.5), 0);
  }
  const base = bake(() => {
    rr(14, 112, 76, 24, 10, (x, y) => (y < 118 ? W : dith(x > 70 ? 0.82 : 0.5, x, y)), 2.4);
    for (const x of [22, 70]) rr(x, 135, 12, 7, 3, K, 1);
    fill(16, 58, 88, 118, (x, y) => {
      const u = (x - 52) / 36;
      return Math.abs(u) <= 1 && y <= 116 && y >= 100 - 38 * Math.sqrt(Math.max(0, 1 - u * u * u * u));
    }, mint, 2.4);
    // 紙の差込口
    rr(70, 84, 18, 32, 3, D(0.82), 2);
    line([[86, 88], [86, 112]], 2, K);
    line([[24, 102], [28, 84], [36, 74]], 3, W);
    line([[18, 108], [68, 108]], 2, K);
    line([[20, 111], [68, 111]], 1, W);
  });
  function lid(d) {
    rr(42, 44 + d, 18, 28, 4, cyl(51, 10, 0, 0.8), 2);
    ell(51, 42 + d, 26, 12, D(0.5), 2.4);
    ell(51, 38 + d, 26, 11, ball(51, 38 + d, 30, 14, 0, 0.6), 2);
    line(bez([34, 36 + d], [40, 30 + d], [52, 30 + d]), 2, W);
    line([[44, 40 + d], [51, 36 + d], [58, 40 + d]], 2, K);
  }
  const ease = v => v * v * (3 - 2 * v);
  function draw(t) {
    const press = t < 8 ? 0 : t < 13 ? ease((t - 8) / 5) : t < 19 ? 1 : t < 25 ? 1 - ease((t - 19) / 6) : 0;
    const slide = t < 24 ? 0 : t < 32 ? ease((t - 24) / 8) : t < 40 ? 1 : ease((48 - t) / 8);
    sheet(Math.round(slide * 34));
    // 切り抜いた山型の紙片
    put(base);
    const d = Math.round(press * 13);
    ell(51, 62, 13, 5, K, 1);
    lid(d);
    if (t >= 12 && t < 19) {
      const k = t - 12;
      for (const [a, b] of [[-32, -6], [32, -6], [-28, -20], [28, -20]]) {
        line([[51 + a, 52 + b], [51 + a * (1.2 + k * 0.02), 52 + b * 1.35]], 2, K);
      }
    }
    if (t >= 19 && t < 40) {
      const k = t - 19;
      const x = 96 + k * 1.1, y = 100 - k * 6 + k * k * 0.34;
      if (y < 142 && k < 17) poly([[x, y], [x + 8, y - 4 + Math.sin(k) * 3], [x + 14, y + 6], [x + 3, y + 8]], D(0.25), 1.6);
    }
    twink(t, 48, 30, 100, 76);
    twink(t, 48, 34, 112, 40);
    twink(t, 48, 2, 20, 48, 0.9);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return index_tab_corner_punch_mono;
},
function(){
const wooden_child_learning_tower_mono = (() => {
  // 柵付きで安全な子ども用木製踏み台　1-bit 12fps・48コマ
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

  // 白木：明るい面に細い木目
  const wood = (x, y) => (mod(y + Math.sin(x * 0.11) * 2.5, 7) < 1 && mod(x * 3 + y, 23) > 11 ? K : W);
  const side = (x, y) => (mod(x + Math.sin(y * 0.09) * 1.5, 5) < 1 ? K : dith(0.25, x, y));
  const post = (x, y0, y1, w) => {
    rr(x - w / 2, y0, w, y1 - y0, 3, (X, Y) => (X > x + 1 ? dith(0.5, X, Y) : mod(Y + X * 3, 19) < 4 && X === Math.round(x - 1) ? K : W), 2);
    ell(x, y0, w / 2 + 1, 3, W, 1.6);
  };
  const back = bake(() => {
    post(48, 16, 118, 8);
    post(108, 16, 118, 8);
    // 背面の柵とハート板
    rr(50, 22, 56, 9, 3, wood, 2);
    rr(56, 40, 44, 26, 4, wood, 2);
    ell(73, 49, 5.5, 5.5, K, 0);
    ell(83, 49, 5.5, 5.5, K, 0);
    poly([[68, 50], [88, 50], [78, 62]], K, 0);
    px(71, 47, W); px(72, 46, W);
    for (const x of [61, 95]) disc(x, 53, 1.6, K);
  });
  const front = bake(() => {
    // 上の台
    poly([[40, 88], [54, 74], [116, 74], [116, 88]], wood, 2);
    rr(38, 88, 80, 8, 2, side, 2);
    // 左右の奥行きの柵
    cap(34, 42, 48, 24, 4, 4, side, 2);
    cap(122, 42, 108, 24, 4, 4, side, 2);
    cap(34, 68, 48, 52, 2.6, 2.6, W, 2);
    cap(122, 68, 108, 52, 2.6, 2.6, W, 2);
    // 手前の支柱
    post(32, 40, 140, 11);
    post(124, 40, 140, 11);
    rr(36, 42, 84, 10, 4, wood, 2);
    // 下の踏み段（手前に張り出す）
    poly([[36, 120], [44, 108], [112, 108], [120, 120]], wood, 2);
    rr(20, 119, 116, 10, 3, side, 2);
    for (const x of [32, 124]) for (const y of [47, 92, 124]) { disc(x, y, 2.4, K); px(x - 1, y - 1, W); }
  });
  function shear(L, k) {
    for (let i = 0; i < L.i.length; i++) {
      const y = (L.i[i] / S) | 0;
      px(L.i[i] % S + Math.round(k * clamp((134 - y) / 110)), y, L.c[i]);
    }
  }
  function draw(t) {
    const k = Math.sin(t * TAU / 24) * 3.4;
    shear(back, k);
    shear(front, k);
    // 温かな艶が斜めに通る
    const s = t * 8 - 20;
    for (let y = 14; y < 144; y++) {
      for (let x = Math.max(1, Math.round(s - y)); x < Math.min(S - 1, s - y + 7); x++) {
        const p = y * S + x;
        if (g[p] === K && g[p - 1] === W && g[p + 1] === W) g[p] = W;
      }
    }
    twink(t, 48, 2, 20, 26);
    twink(t, 48, 16, 138, 46);
    twink(t, 48, 30, 142, 108, 0.8);
    twink(t, 48, 38, 78, 14, 0.8);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return wooden_child_learning_tower_mono;
},
function(){
const wireless_mic_charge_case_mono = (() => {
  // 二つの小型マイクが収まる充電箱　1-bit 12fps・48コマ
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

  function mic(x, y) {
    rr(x - 13, y - 17, 26, 34, 8, (X, Y) => (X > x + 7 || Y > y + 11 ? dith(0.5, X, Y) : W), 2);
    // ふわふわの集音メッシュ
    ell(x, y - 6, 9, 8, (X, Y) => (mod(X, 3) === 0 || mod(Y, 3) === 0 ? K : W), 1.6);
    line([[x - 6, y - 9], [x - 3, y - 12]], 2, W);
    disc(x, y + 9, 3, K);
    px(x - 1, y + 8, W);
  }
  const box = bake(() => {
    // 開いた蓋
    poly([[30, 22], [126, 22], [134, 30], [136, 68], [20, 68], [22, 30]], D(0.82), 2.4);
    rr(29, 30, 98, 32, 7, K, 0);
    line([[31, 26], [124, 26]], 2, W);
    line([[26, 34], [24, 62]], 1, W);
    rr(62, 38, 32, 14, 4, D(0.82), 1);
    for (let x = 68; x <= 88; x += 5) disc(x, 45, 1, W);
    // ヒンジ
    for (const x of [34, 104]) rr(x, 66, 18, 7, 2, cyl(x + 9, 10, 0, 0.8), 2);
    // 本体
    rr(12, 74, 132, 64, 18, (x, y) => (y > 126 ? dith(0.75, x, y) : K), 2.4);
    rr(18, 77, 120, 34, 12, (x, y) => dith(0.82, x, y), 1);
    line([[26, 75], [130, 75]], 1, W);
    line([[18, 90], [15, 112], [19, 126]], 2, W);
    line([[30, 115], [126, 115]], 1, W);
    // 収納くぼみ
    rr(23, 73, 34, 34, 9, K, 1.6, W);
    rr(99, 73, 34, 34, 9, K, 1.6, W);
    rr(61, 80, 34, 27, 5, K, 1.6, W);
  });
  function draw(t) {
    put(box);
    mic(40, 84);
    mic(116, 84);
    // 受信機と波形
    rr(64, 78, 28, 27, 5, (x, y) => (y > 98 ? dith(0.5, x, y) : W), 2);
    rr(68, 82, 20, 13, 2, K, 0);
    for (let i = 0; i < 5; i++) {
      const h = 1 + Math.round(Math.abs(Math.sin(t * TAU / 12 + i * 1.3)) * 4);
      line([[70 + i * 4, 88 - h], [70 + i * 4, 88 + h]], 2, W);
    }
    line([[72, 100], [84, 100]], 2, K);
    // 充電ランプが順に点灯
    const lit = t < 40 ? Math.floor(t / 10) + 1 : 0;
    [62, 78, 94].forEach((x, i) => {
      const on = i < Math.min(3, lit) && !(t >= 30 && t < 40 && t % 4 < 2);
      ell(x, 125, 4.5, 4.5, on ? W : K, 1.6, 0);
      ell(x, 125, 6, 6, 0, 0);
      if (!on) { for (let a = 0; a < 12; a++) px(x + Math.cos(a * TAU / 12) * 4, 125 + Math.sin(a * TAU / 12) * 4, W); }
      if (on) for (let a = 0; a < 6; a++) {
        const c = Math.cos(a * TAU / 6), s = Math.sin(a * TAU / 6);
        line([[x + c * 6.5, 125 + s * 6.5], [x + c * 8, 125 + s * 8]], 1, W);
      }
      if (i === lit - 1 && t % 10 < 6) spark(x, 125, 7 - (t % 10));
    });
    twink(t, 48, 30, 40, 74);
    twink(t, 48, 34, 116, 74);
    twink(t, 48, 12, 138, 20);
    twink(t, 48, 42, 18, 24, 0.9);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return wireless_mic_charge_case_mono;
},
function(){
const park_insect_hotel_post_mono = (() => {
  // 竹筒と松ぼっくりが詰まる昆虫ホテル柱　1-bit 12fps・48コマ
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

  function bamboo(x, y, r) {
    ell(x, y, r, r, ball(x, y, r, r, 0, 0.55), 1.6);
    ell(x, y, r - 2.6, r - 2.6, K, 0);
    if (r > 5) { px(x - 2, y - 1, W); px(x - 1, y - 2, W); }
  }
  function cone(x, y, s) {
    ell(x, y, 11 * s + 1.6, 14 * s + 1.6, W, 1);
    ell(x, y, 11 * s, 14 * s, D(0.75), 1.4);
    for (let row = 0; row < 6; row++) {
      const yy = y - 11 * s + row * 4.4 * s, w = 10 * s * Math.sqrt(Math.max(0.1, 1 - Math.pow((yy - y) / (14 * s), 2)));
      for (let xx = x - w + (row % 2) * 3; xx <= x + w - 2; xx += 6) {
        line(bez([xx - 2, yy], [xx + 1, yy + 5], [xx + 4, yy], 6), 2, K);
        line(bez([xx - 1, yy], [xx + 1, yy + 3], [xx + 3, yy], 5), 1, W);
      }
    }
  }
  const hotel = bake(() => {
    rr(66, 120, 24, 22, 2, (x, y) => (mod(x + Math.sin(y * 0.2) * 1.5, 6) < 1 ? K : cyl(78, 12, 0.2, 0.8)(x, y)), 2);
    // 木枠
    poly([[26, 52], [78, 22], [130, 52], [130, 122], [26, 122]], (x, y) => (mod(y, 8) < 1 && x % 13 > 4 ? K : W), 2.4);
    poly([[33, 56], [78, 30], [123, 56], [123, 116], [33, 116]], D(0.82), 2);
    line([[33, 82], [123, 82]], 6, K);
    line([[34, 82], [122, 82]], 3, W);
    line([[78, 84], [78, 116]], 6, K);
    line([[78, 84], [78, 116]], 3, W);
    // 屋根裏の小さな竹
    for (const [x, y, r] of [[78, 43, 8], [62, 68, 7], [94, 68, 7], [78, 65, 8], [46, 72, 6], [110, 72, 6], [63, 52, 6], [93, 52, 6], [50, 60, 4], [106, 60, 4], [54, 75, 4], [102, 75, 4], [70, 75, 4], [86, 75, 4]]) bamboo(x, y, r);
    // 穴あき丸太
    ell(56, 100, 19, 14, (x, y) => (mod(Math.hypot((x - 56) * 0.75, y - 100), 5) < 1 ? K : dith(0.12, x, y)), 2);
    for (const [x, y, r] of [[47, 96, 3.2], [58, 93, 2.4], [66, 101, 3.2], [55, 105, 3.6], [44, 105, 2], [56, 99, 1.6]]) { disc(x, y, r, K); px(x + 1, y + r - 1, W); }
    cone(93, 100, 0.92);
    cone(111, 101, 0.88);
    // 屋根板
    poly([[14, 56], [78, 16], [142, 56], [136, 65], [78, 29], [20, 65]], (x, y) => (mod(x + (mod(y, 14) < 7 ? 0 : 5), 10) < 1 || mod(y, 7) < 1 ? K : dith(x > 78 ? 0.5 : 0.25, x, y)), 2.4);
    for (const x of [32, 124]) disc(x, 116, 1.5, K);
  });
  function grass(t) {
    for (let i = 0; i < 13; i++) {
      const x = 36 + i * 7 + (i > 5 ? 2 : 0), h = 9 + (i * 5) % 7, sw = Math.sin(t * TAU / 24 + i) * 2;
      if (x > 62 && x < 94) continue;
      poly([[x - 3, 142], [x + sw, 142 - h], [x + 3, 142]], i % 2 ? D(0.5) : W, 1.6);
    }
  }
  function bee(x, y, flap) {
    ell(x + 4, y, 17, 12, W, 1.6);
    ell(x - 2, y - 10 - flap, 5, 7, W, 1.6, -0.6);
    ell(x + 6, y - 9 + flap * 0.5, 4, 6, W, 1.6, 0.4);
    ell(x + 8, y + 2, 9, 7, (X, Y) => (mod(X - x, 6) < 3 ? K : W), 2);
    poly([[x + 16, y + 1], [x + 21, y + 3], [x + 16, y + 5]], K, 1);
    ell(x - 2, y, 8, 8, W, 2);
    disc(x - 5, y - 1, 1.8, K); disc(x + 1, y - 1, 1.8, K);
    px(x - 6, y - 2, W); px(x, y - 2, W);
    line([[x - 4, y + 4], [x - 2, y + 5], [x, y + 4]], 1, K);
    for (const s of [-1, 1]) {
      line([[x - 2 + s * 3, y - 8], [x - 2 + s * 7, y - 14 - (flap > 0 ? 1 : 0)]], 1, K);
      disc(x - 2 + s * 7, y - 14 - (flap > 0 ? 1 : 0), 1.2, K);
    }
  }
  function draw(t) {
    put(hotel);
    grass(t);
    // 竹筒の穴からひょっこり
    const out = t < 6 ? 0 : t < 14 ? (t - 6) / 8 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const e = out * out * (3 - 2 * out);
    if (e < 0.06) {
      disc(75, 65, 1, W); disc(81, 65, 1, W);
      if (t % 4 < 2) { line([[73, 59], [70, 55]], 1, K); line([[83, 59], [86, 55]], 1, K); }
    } else if (e < 0.3) {
      ell(78, 65, 5.5, 5.5, W, 1.6);
      disc(76, 64, 1.3, K); disc(80, 64, 1.3, K);
    } else {
      const bx = 78 - e * 6, by = 66 + e * 4 + Math.round(Math.sin(t * TAU / 8));
      bee(Math.round(bx), Math.round(by), t % 4 < 2 ? 2 : -1);
    }
    twink(t, 48, 4, 24, 30);
    twink(t, 48, 22, 136, 34);
    twink(t, 48, 34, 142, 100, 0.8);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return park_insect_hotel_post_mono;
},
function(){
const reuleaux_triangle_drill_mono = (() => {
  // おむすび型が四角を掘るルーロー三角　1-bit 12fps・48コマ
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

  const X0 = 30, Y0 = 30, L = 96, R3 = L / Math.sqrt(3);
  const frame = bake(() => {
    rr(14, 14, 128, 128, 10, (x, y) => (x + y < 156 ? H(1, 1, 4, 1)(x, y) : H(1, 1, 4, 2)(x, y)), 2.4);
    rr(20, 20, 116, 116, 6, W, 1.6);
    rr(X0 - 4, Y0 - 4, L + 8, L + 8, 3, D(0.5), 1.6);
    rr(X0, Y0, L, L, 0, K, 1);
    for (let y = Y0 + 8; y < Y0 + L; y += 10) for (let x = X0 + 8; x < X0 + L; x += 10) px(x, y, W);
    for (const [x, y] of [[20, 20], [135, 20], [20, 135], [135, 135]]) { ell(x, y, 5, 5, W, 1.6); line([[x - 2, y - 2], [x + 2, y + 2]], 2, K); }
  });
  // 頂点3つと、向かいの頂点を中心にした3本の弧
  function outline(a) {
    const v = [0, 1, 2].map(i => [R3 * Math.cos(a + i * TAU / 3), R3 * Math.sin(a + i * TAU / 3)]);
    const p = [];
    for (let i = 0; i < 3; i++) {
      const c = v[i], s = v[(i + 1) % 3], a0 = Math.atan2(s[1] - c[1], s[0] - c[0]);
      for (let k = 0; k <= 24; k++) p.push([c[0] + Math.cos(a0 + k * Math.PI / 72) * L, c[1] + Math.sin(a0 + k * Math.PI / 72) * L]);
    }
    return { v, p };
  }
  // 常に四辺に接するように中心を決める
  function pose(t) {
    const o = outline(t * TAU / 48 - Math.PI / 2);
    const cx = X0 - Math.min(...o.p.map(q => q[0])), cy = Y0 - Math.min(...o.p.map(q => q[1]));
    return { cx, cy, v: o.v.map(q => [cx + q[0], cy + q[1]]), p: o.p.map(q => [cx + q[0], cy + q[1]]) };
  }
  const poses = Array.from({ length: 48 }, (_, t) => pose(t));
  function draw(t) {
    put(frame);
    const s = poses[t];
    // 中心の通り道
    for (let i = 0; i < 48; i += 2) px(poses[i].cx, poses[i].cy, W);
    const [a, b, c] = s.v, LL = L * L;
    const near = (x, y, q) => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) <= LL;
    fill(X0, Y0, X0 + L, Y0 + L, (x, y) => near(x, y, a) && near(x, y, b) && near(x, y, c), ball(s.cx, s.cy, 58, 58, 0.08, 0.72), 2, W);
    line(s.p.concat([s.p[0]]), 1, K);
    // 角をなぞった軌跡
    for (let k = 1; k <= 14; k++) {
      const q = poses[mod(t - k, 48)].v[0];
      disc(q[0], q[1], k < 6 ? 1.6 : k < 10 ? 1 : 0.4, W);
      if (k < 6) px(q[0], q[1], K);
    }
    s.v.forEach((q, i) => {
      const x = clamp(q[0], X0 + 2, X0 + L - 2), y = clamp(q[1], Y0 + 2, Y0 + L - 2);
      disc(x, y, 4, K);
      disc(x, y, i ? 2 : 3, W);
    });
    ell(s.cx, s.cy, 7, 7, W, 2);
    line([[s.cx - 4, s.cy], [s.cx + 4, s.cy]], 2, K);
    line([[s.cx, s.cy - 4], [s.cx, s.cy + 4]], 2, K);
    const q = s.v[0];
    if (t % 12 < 8) spark(clamp(q[0], X0 + 3, X0 + L - 3), clamp(q[1], Y0 + 3, Y0 + L - 3), [3, 5, 7, 8, 6, 5, 3, 2][t % 12]);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return reuleaux_triangle_drill_mono;
},
function(){
const biolum_dino_tide_shore_mono = (() => {
  // 波打ち際が蒼白く光る夜光虫の砂浜　1-bit 12fps・48コマ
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

  const CX = 78, CY = 80, RX = 66, RY = 38;
  const A = new Float32Array(N), B = new Float32Array(N), top = [];
  for (let y = CY - RY; y <= CY + RY; y++) for (let x = CX - RX; x <= CX + RX; x++) {
    const u = (x - CX) / RX, v = (y - CY) / RY, p = y * S + x;
    if (Math.abs(u) + Math.abs(v) > 1) continue;
    A[p] = (u + v + 1) / 2; B[p] = (v - u + 1) / 2;
    top.push(p);
  }
  const at = (a, b) => [CX + (a - b) * RX, CY + (a + b - 1) * RY];
  const block = bake(() => {
    const side = (x, y) => {
      const d = y - (CY + RY * (1 - Math.abs(x - CX) / RX));
      if (d < 2) return x < CX ? W : dith(0.5, x, y);
      if (mod(y * 1 + Math.sin(x * 0.12) * 2 - Math.abs(x - CX) * RY / RX, 8) < 1) return x < CX ? W : dith(0.25, x, y);
      return x < CX ? dith(0.75, x, y) : dith(0.88, x, y);
    };
    poly([[CX - RX, CY], [CX, CY + RY], [CX, CY + RY + 22], [CX - RX, CY + 22]], side, 2.4);
    poly([[CX + RX, CY], [CX, CY + RY], [CX, CY + RY + 22], [CX + RX, CY + 22]], side, 2.4);
    poly([[CX, CY - RY], [CX + RX, CY], [CX, CY + RY], [CX - RX, CY]], K, 2.4);
    // 三日月
    fill(112, 10, 144, 44, (x, y) => (x - 127) ** 2 + (y - 27) ** 2 <= 169 && (x - 120) ** 2 + (y - 22) ** 2 > 140, W, 2);
  });
  const grains = [];
  for (let i = 0; i < 26; i++) grains.push([0.4 + ((i * 37) % 29) / 100, 0.06 + ((i * 53) % 89) / 100, (i * 7) % 48]);
  const shore = (b, t) => 0.5 + 0.17 * Math.sin(t * TAU / 48 - b * 1.6) + 0.04 * Math.sin(b * 15 + t * TAU / 24) + 0.018 * Math.sin(b * 37 - t * TAU / 16);
  function draw(t) {
    put(block);
    const ph = t * TAU / 48;
    for (const p of top) {
      const x = p % S, y = (p / S) | 0, a = A[p], b = B[p], w = shore(b, t), d = a - w;
      let c;
      if (d < -0.055) {
        // 海面のうねり
        const q = mod(a * 9 - t / 12 + Math.sin(b * 11) * 0.35, 1);
        c = q < 0.1 && mod(b * 13 + mod(Math.floor(a * 9 - t / 12), 4) * 0.37, 1) < 0.5 ? W : K;
        if (d > -0.15 && dith((d + 0.15) * 3.2, x, y) === K) c = W;
      } else if (d < 0.022) c = W;
      else if (d < 0.042) c = K;
      else {
        // 濡れた砂と乾いた砂
        const wet = a < 0.73;
        const n = mod(x * 7 + y * 13 + ((x * y) % 11), 17);
        if (d < 0.1) c = dith(0.3 + d * 4, x, y);
        else c = wet ? dith(0.75, x, y) : n < 2 ? K : dith(0.38, x, y);
      }
      g[p] = c;
    }
    // 引き波に残る青い光の粒
    for (const [a, b, lag] of grains) {
      const w = shore(b, t);
      if (a < w + 0.05) continue;
      const q = at(a, b), k = mod(t + lag, 16);
      const near = a - w < 0.22;
      disc(q[0], q[1], near ? 3 : 1.6, K);
      disc(q[0], q[1], near ? 1.4 : 0.5, W);
      if (near && k < 7) spark(q[0], q[1], [2, 3, 4, 5, 4, 3, 2][k]);
    }
    // 波頭の飛沫
    for (let i = 0; i < 7; i++) {
      const b = 0.1 + i * 0.13, q = at(shore(b, t), b), k = mod(t + i * 5, 12);
      const y = q[1] - 2 - Math.sin((k / 12) * Math.PI) * 9;
      disc(q[0], y, k < 6 ? 2.4 : 2, K);
      disc(q[0], y, k < 6 ? 1.2 : 0.5, W);
    }
    // 岩と貝
    for (const [a, b, r] of [[0.86, 0.62, 5], [0.8, 0.26, 3.4]]) {
      const q = at(a, b);
      ell(q[0], q[1], r * 1.4, r, ball(q[0], q[1], r * 1.4, r, 0, 0.75), 1.6);
    }
    twink(t, 48, 8, 34, 28);
    twink(t, 48, 24, 80, 16, 0.8);
    twink(t, 48, 40, 142, 58, 0.8);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return biolum_dino_tide_shore_mono;
},
function(){
const bg_sky_windmill_island_mono = (() => {
  // 雲海に浮かぶ岩島で白い風車が回る景　1-bit 12fps・48コマ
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

  const IN = (x, y) => {
    const dx = Math.max(28 - x, 0, x - 127), dy = Math.max(28 - y, 0, y - 127);
    return dx * dx + dy * dy <= 144;
  };
  const sky = bake(() => {
    rr(16, 16, 123, 123, 12, (x, y) => dith(Math.round(clamp(0.56 - (y - 16) / 150, 0.03, 0.5) * 16) / 16, x, y), 2.4);
  });
  const island = bake(() => {
    // 岩の下側
    poly([[38, 94], [118, 94], [106, 108], [96, 106], [88, 122], [78, 130], [70, 114], [60, 116], [50, 104]], (x, y) => (mod(x * 1.7 + y * 0.6, 9) < 1.4 ? K : dith(clamp(0.12 + (x - 50) / 100 + (y - 96) / 90, 0, 0.85), x, y)), 2);
    for (const [a, b] of [[[58, 98], [66, 112]], [[82, 100], [80, 124]], [[100, 96], [94, 106]]]) line([a, b], 1, K);
    ell(78, 92, 45, 10, (x, y) => (y < 92 && mod(x * 3 + y * 7, 11) < 2 ? K : y > 96 ? dith(0.75, x, y) : dith(0.25, x, y)), 2);
    for (let x = 40; x < 118; x += 7) line([[x - 2, 92 + (x % 3)], [x, 88 + (x % 3)], [x + 2, 92 + (x % 3)]], 1, K);
    // 木
    line([[48, 92], [48, 80]], 4, K);
    ell(48, 74, 10, 10, ball(48, 74, 10, 10, 0.25, 0.9), 2);
    // 風車小屋
    poly([[72, 92], [77, 58], [99, 58], [106, 92]], (x, y) => (x > 94 ? dith(0.5, x, y) : mod(y, 7) < 1 && mod(x + (mod(y, 14) < 7 ? 0 : 5), 10) > 3 ? K : W), 2);
    poly([[73, 60], [88, 41], [103, 60]], (x, y) => (mod(y, 5) < 1 ? W : x > 88 ? K : dith(0.75, x, y)), 2);
    rr(83, 78, 10, 14, 5, K, 1);
    px(90, 85, W);
    ell(96, 72, 3, 3, K, 1);
  });
  function blades(a, bob) {
    for (let i = 0; i < 4; i++) {
      const q = a + i * TAU / 4, c = Math.cos(q), s = Math.sin(q);
      const p = (r, o) => [88 + c * r - s * o, 58 + bob + s * r + c * o];
      line([p(2, 0), p(34, 0)], 3, K);
      poly([p(10, 1), p(34, 1), p(34, 10), p(10, 8)], W, 1.6);
      line([p(10, 4.5), p(33, 5.5)], 1, K);
      for (let r = 16; r < 34; r += 6) line([p(r, 1), p(r, 9)], 1, K);
    }
    ell(88, 58 + bob, 4, 4, K, 1.6, 0);
    px(87, 57 + bob, W);
  }
  // 雲は一度だけ描き、毎コマは位置だけ動かす（枠の内側に切り抜き）
  const inner = new Uint8Array(N);
  for (let p = 0; p < N; p++) inner[p] = IN(p % S, (p / S) | 0) && p % S > 17 && p % S < 138 && ((p / S) | 0) < 138 ? 1 : 0;
  function loose(blobs) {
    const inside = (x, y) => blobs.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r);
    return bake(() => {
      fill(1, 1, 154, 154, inside, W, 0);
      fill(1, 1, 154, 154, (x, y) => inside(x, y) && (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)), K, 0);
    });
  }
  function slide(L, dx, dy) {
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x >= 0 && x < S && y >= 0 && y < S && inner[y * S + x]) g[y * S + x] = L.c[k];
    }
  }
  const puffA = loose([[40, 46, 6], [48, 43, 8], [57, 47, 5]]);
  const puffB = loose([[36, 112, 6], [45, 108, 8], [54, 113, 5]]);
  const seaA = loose([[20, 132, 11], [56, 138, 11], [97, 139, 11], [134, 130, 12], [46, 146, 14], [90, 147, 16], [124, 144, 16], [22, 144, 14], [68, 148, 14]]);
  const seaB = loose([[36, 135, 13], [76, 136, 13], [114, 133, 13]]);
  function bird(x, y, up) {
    line([[x - 5, y - up], [x - 2, y - 1], [x, y + 1], [x + 2, y - 1], [x + 5, y - up]], 2, K);
  }
  function draw(t) {
    put(sky);
    const d = (t / 48) * 120;
    for (const [base, y] of [[20, 44], [80, 27]]) {
      const x = Math.round(mod(base + d, 120) + 18);
      for (const o of [-120, 0]) slide(puffA, x + o - 40, y - 44);
    }
    const bob = Math.round(Math.sin(t * TAU / 48) * 2);
    put(island, 0, bob);
    // 回る羽根（90度で同じ形）
    blades(t * TAU / 192 + 0.35, bob);
    // 島の裾を流れる小雲
    const x = Math.round(mod(d, 120) + 18);
    for (const o of [-120, 0, 120]) slide(puffB, x + o - 40, 0);
    // 手前の雲海
    const sway = Math.round(Math.sin(t * TAU / 48) * 4);
    slide(seaA, 0, 0);
    slide(seaB, sway, 0);
    line([[30 + sway, 130], [42 + sway, 128]], 1, K);
    line([[72 - sway, 132], [84 - sway, 131]], 1, K);
    line([[108 + sway, 129], [118 + sway, 127]], 1, K);
    bird(34, 56 + Math.round(Math.sin(t * TAU / 24) * 2), t % 12 < 6 ? 3 : -1);
    bird(124, 76 + Math.round(Math.sin(t * TAU / 24 + 2) * 2), (t + 4) % 12 < 6 ? 3 : -1);
    twink(t, 48, 8, 34, 34);
    twink(t, 48, 30, 126, 48);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return bg_sky_windmill_island_mono;
},
function(){
const medical_ekg_suction_bulbs_mono = (() => {
  // 胸に吸着する青い心電図吸着球　1-bit 12fps・48コマ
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

  // 銀色の金属カップ：縦の明暗帯
  const metal = (cx, r) => (x, y) => {
    const u = (x - cx) / r;
    if (u > -0.62 && u < -0.34) return W;
    if (u > 0.3 && u < 0.52) return K;
    if (u > 0.8) return dith(0.12, x, y);
    return dith(u < -0.62 ? 0.5 : u < 0.3 ? 0.19 : 0.44, x, y);
  };
  function electrode(cx, by, s, sq) {
    const r = 33 * s;
    // カップ
    ell(cx, by, r, 11 * s, metal(cx, r), 2.4);
    poly([[cx - 20 * s, by - 24 * s], [cx + 20 * s, by - 24 * s], [cx + r, by - 2 * s], [cx - r, by - 2 * s]], metal(cx, r), 2);
    line(bez([cx - r, by - 2 * s], [cx, by + 9 * s], [cx + r, by - 2 * s]), 2, K);
    line(bez([cx - r + 4, by + 3 * s], [cx, by + 13 * s], [cx + r - 4, by + 3 * s]), 1, W);
    ell(cx, by - 25 * s, 21 * s, 6 * s, W, 2);
    // ゴム球
    const rx = 27 * s * (1 + sq * 0.17), ry = 25 * s * (1 - sq * 0.24);
    const y = by - 27 * s - ry * 0.86;
    ell(cx, y, rx, ry, ball(cx, y, rx, ry, 0, 0.62), 2.4);
    ell(cx - rx * 0.38, y - ry * 0.42, rx * 0.2, ry * 0.13, W, 0, -0.6);
    disc(cx - rx * 0.58, y - ry * 0.12, 1.6 * s, W);
    if (sq > 0.45) {
      ell(cx + rx * 0.05, y - ry * 0.5, rx * 0.38, ry * 0.22, D(0.5), 1);
      line(bez([cx - rx * 0.33, y - ry * 0.5], [cx, y - ry * 0.18], [cx + rx * 0.44, y - ry * 0.5]), 1, K);
    }
    rr(cx - 6 * s, by - 29 * s, 12 * s, 6 * s, 2, K, 1);
  }
  const cables = bake(() => {
    tube(bez([98, 92], [84, 116], [100, 128]).concat(bez([100, 128], [112, 138], [140, 132])), 3, 1.6);
    tube(bez([42, 112], [20, 122], [15, 138]), 3, 1.6);
    rr(136, 127, 11, 10, 3, D(0.5), 1.6);
  });
  function trace(t) {
    // 下を流れる心電図の波
    const wave = x => {
      const k = mod(x - t, 48);
      return k < 6 ? -Math.sin(k / 6 * Math.PI) * 3 : k < 12 ? 0 : k < 14 ? (k - 12) * 2 : k < 17 ? 4 - (k - 14) * 6 : k < 20 ? -14 + (k - 17) * 6.5 : k < 22 ? 5.5 - (k - 20) * 2.75 : k < 28 ? 0 : k < 38 ? -Math.sin((k - 28) / 10 * Math.PI) * 4.5 : 0;
    };
    const p = [];
    for (let x = 26; x <= 128; x++) p.push([x, 138 + wave(x)]);
    tube(p, 2, 1.6);
  }
  function draw(t) {
    put(cables);
    const press = lag => {
      const k = mod(t - lag, 24);
      return k < 7 ? Math.sin(k / 14 * Math.PI) : k < 11 ? 1 : k < 17 ? Math.cos((k - 11) / 12 * Math.PI) : 0;
    };
    electrode(108, 92, 0.78, press(12));
    electrode(52, 112, 1, press(0));
    trace(t);
    twink(t, 48, 0, 24, 100);
    twink(t, 48, 12, 132, 84);
    twink(t, 48, 24, 74, 114, 0.9);
    twink(t, 48, 36, 130, 30);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return medical_ekg_suction_bulbs_mono;
},
function(){
const human_lacrimal_gland_mono = (() => {
  // 涙を育む目尻の淡紅涙腺　1-bit 12fps・48コマ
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

  const EX = 64, EY = 86;
  const eye = bake(() => {
    ell(EX, EY, 48, 46, ball(EX, EY, 48, 46, 0, 0.55), 2.4);
    // まぶたの縁
    line(bez([18, 80], [62, 34], [111, 80]), 3, K);
    line(bez([23, 70], [60, 36], [100, 62]), 1, K);
    line(bez([19, 92], [62, 134], [110, 92]), 2, K);
    // 白目の細い血管
    for (const p of [[[20, 86], [28, 88], [33, 94], [38, 95]], [[28, 88], [31, 84]], [[107, 92], [100, 94], [96, 101]], [[100, 94], [96, 90]]]) line(p, 1, K);
    // まつげ
    for (let i = 0; i < 6; i++) {
      const u = 0.1 + i * 0.13, s = 1 - u;
      const x = s * s * 18 + 2 * s * u * 62 + u * u * 111, y = s * s * 80 + 2 * s * u * 34 + u * u * 80;
      line(bez([x, y], [x - 3, y - 6], [x - 9 + i, y - 9], 6), 2, K);
    }
  });
  function iris(dx) {
    const x = EX + dx, y = EY + 2;
    ell(x, y, 22, 22, (X, Y) => {
      const a = Math.atan2(Y - y, X - x), r = Math.hypot(X - x, Y - y);
      if (r > 19) return K;
      if (mod(a * 36 / TAU + Math.sin(r), 2) < 0.55) return K;
      return dith(Y > y + 4 ? 0.19 : 0.56, X, Y);
    }, 1.6);
    ell(x, y, 10, 10, K, 0);
    ell(x - 7, y - 7, 5, 5, W, 0);
    disc(x + 8, y + 8, 2, W);
  }
  const gland = bake(() => {
    // 導管
    for (const p of [[[104, 46], [96, 52], [92, 57]], [[108, 54], [103, 61], [99, 63]]]) tube(p, 2, 1.6);
    const lobes = [[104, 40, 11], [115, 30, 12], [128, 27, 12], [137, 36, 9], [130, 43, 12], [117, 46, 12], [107, 50, 9], [120, 37, 12]];
    for (const [x, y, r] of lobes) ell(x, y, r, r * 0.9, W, 2.6);
    for (const [x, y, r] of lobes) {
      ell(x, y, r - 1, r * 0.9 - 1, ball(x, y, r, r * 0.9, 0.02, 0.62), 1);
      px(x - r * 0.4, y - r * 0.4, W); px(x - r * 0.4 + 1, y - r * 0.4, W);
      for (let k = 0; k < 4; k++) px(x - 3 + (k * 7) % 8, y - 1 + (k * 5) % 7, K);
    }
  });
  function drop(x, y, r) {
    if (r < 1.5) return;
    const tail = r * 1.9;
    fill(x - r - 1, y - tail - 1, x + r + 1, y + r + 1, (X, Y) => {
      const dy = Y - y;
      if (dy >= 0) return (X - x) * (X - x) + dy * dy <= r * r + r * 0.5;
      const w = r * Math.sqrt(Math.max(0, 1 - Math.pow(-dy / tail, 1.6)));
      return Math.abs(X - x) <= w && -dy <= tail;
    }, (X, Y) => ((X - x) + (Y - y) > r * 0.5 ? dith(0.5, X, Y) : W), 2);
    if (r > 4) {
      line(bez([x - r + 3, y - 1], [x - r + 3, y + r - 3], [x, y + r - 3], 6), 1, K);
      line([[x - 2, y - r * 0.8], [x - 3, y - r * 0.3]], 2, K);
    }
  }
  function draw(t) {
    put(eye);
    iris(Math.round(Math.sin(t * TAU / 48) * 3));
    put(gland);
    // 涙の粒：ふくらんで、ぽとりと落ちる
    if (t < 16) drop(124, 68 + Math.round(t * 0.25), 3 + t * 0.34);
    else if (t < 34) {
      const k = t - 16;
      drop(124 + Math.round(k * 0.15), Math.round(72 + k * k * 0.19), 8.4);
    } else {
      const k = t - 34;
      if (k < 9) {
        for (const s of [-1, 1]) for (const [v, h] of [[1.6, 3.6], [2.8, 2]]) {
          const x = 127 + s * (4 + k * v), y = 136 - k * h + k * k * 0.42;
          if (y < 143) { disc(x, y, 3 - k * 0.2, K); disc(x, y, 1.6 - k * 0.17, W); }
        }
        ell(127, 138, 6 + k * 1.4, 3, W, 2);
      }
      drop(124, 68, 1.5 + k * 0.11);
    }
    for (const lag of [0, 24]) {
      const k = mod(t - lag, 48);
      if (k < 20) disc(108 - k * 0.55, 46 + k * 0.65, 1.2, K);
    }
    twink(t, 48, 4, 142, 70);
    twink(t, 48, 20, 90, 22);
    twink(t, 48, 34, 22, 40, 0.9);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return human_lacrimal_gland_mono;
},
function(){
const web_sticky_header_pin_mono = (() => {
  // 上部に留まり続ける固定ヘッダーUI　1-bit 12fps・48コマ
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

  const shell = bake(() => {
    rr(16, 24, 122, 116, 12, D(0.5), 2);
    rr(14, 20, 122, 116, 12, W, 2.4);
  });
  function card(y, kind) {
    rr(22, y, 98, 26, 6, W, 1.6);
    line([[28, y + 28], [116, y + 28]], 1, K);
    if (kind) {
      rr(27, y + 4, 19, 18, 3, D(0.25), 1);
      poly([[29, y + 20], [35, y + 11], [40, y + 17], [42, y + 14], [45, y + 20]], K, 0);
      disc(40, y + 9, 2, K);
    } else {
      ell(36, y + 13, 9, 9, D(0.5), 1);
      ell(36, y + 10, 3, 3, W, 0);
      ell(36, y + 19, 6, 4, W, 0);
    }
    line([[53, y + 7], [kind ? 98 : 88, y + 7]], 3, K);
    line([[53, y + 14], [kind ? 110 : 114, y + 14]], 2, K);
    for (let x = 53; x < (kind ? 90 : 104); x++) if (x % 3) px(x, y + 20, K);
  }
  // 縦長の行の帯は一度だけ描く（2行で1周期）
  const rows = bake(() => {
    for (let i = 0; i < 5; i++) card(4 + i * 34, i % 2);
  });
  function header() {
    rr(14, 20, 122, 30, 10, (x, y) => (y < 25 ? dith(0.5, x, y) : y > 44 ? dith(0.75, x, y) : K), 2.4);
    for (const x of [24, 32, 40]) { ell(x, 29, 2.6, 2.6, W, 0); }
    rr(24, 36, 46, 7, 3, W, 0);
    rr(76, 37, 16, 5, 2, D(0.25), 0);
    rr(97, 37, 12, 5, 2, D(0.25), 0);
    line([[14, 53], [136, 53]], 3, K);
    for (let x = 18; x < 134; x += 2) px(x, 56, K);
  }
  function pin(y) {
    // 赤い留めピン
    line([[118, 36 + y], [108, 50 + y]], 4, K);
    line([[117, 37 + y], [109, 48 + y]], 1, W);
    ell(122, 30 + y, 13, 9, D(0.75), 2.4, 0.75);
    cap(124, 27 + y, 131, 19 + y, 6, 6, D(0.5), 2);
    ell(133, 17 + y, 10, 10, ball(133, 17 + y, 10, 10, 0.2, 0.95), 2.4);
    disc(129, 13 + y, 2.4, W);
  }
  function draw(t) {
    put(shell);
    const scroll = Math.round((t / 48) * 68);
    for (let k = 0; k < rows.i.length; k++) {
      const p = rows.i[k], x = p % S, y = ((p / S) | 0) + 54 - scroll;
      if (y >= 58 && y <= 131 && x > 16 && x < 134) g[y * S + x] = rows.c[k];
    }
    // スクロールの向きを示すつまみ
    rr(125, 60, 5, 68, 2, D(0.25), 1);
    rr(125, 78, 5, 22, 2, K, 1);
    header();
    // ヘッダーを走る光
    const s = t * 7 - 40;
    for (let y = 22; y < 48; y++) for (let k = 0; k < 9; k++) {
      const x = Math.round(s + 40 - y + k);
      if (x > 17 && x < 133 && (k < 5 || k === 7)) { const p = y * S + x; g[p] = g[p] === K ? (dith(0.5, x, y) === K ? K : W) : g[p]; }
    }
    pin(5 + (t % 24 < 6 ? Math.round(-Math.sin(t % 24 / 6 * Math.PI) * 3) : 0));
    twink(t, 48, 10, 104, 16);
    twink(t, 48, 34, 146, 40, 0.8);
    for (let i = 0; i < 3; i++) {
      const y = 118 - mod(t * 2 + i * 16, 48);
      line([[141, y + 4], [145, y], [148, y + 4]], 2, K);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return web_sticky_header_pin_mono;
}
]);
