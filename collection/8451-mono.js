window.pixelBatch("8451-mono",[
function(){
const fx_magnetic_field_arcs_mono = (() => {
  // 青と赤の磁力線に火花が走る磁気波　1-bit 12fps・48コマ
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

  const heights = [52, 31, 14, -14, -31, -52];
  function at(u, h) {
    const notch = 1 - 0.26 * Math.exp(-Math.pow((u - 0.5) / 0.09, 2));
    return [32 + 92 * u - 11 * Math.sin(u * TAU) * Math.abs(h) / 52, 78 - h * Math.pow(Math.sin(u * Math.PI), 0.7) * notch];
  }
  const curves = heights.map(h => Array.from({ length: 81 }, (_, i) => at(i / 80, h)));
  const field = bake(() => {
    curves.forEach((c, k) => {
      const outer = Math.abs(heights[k]) > 40;
      tube(c, outer ? 3 : 2, 1.6);
      if (outer) for (let i = 4; i < 80; i += 4) disc(c[i][0], c[i][1], 0.6, K);
    });
  });
  const poles = bake(() => {
    ell(30, 78, 17, 17, ball(30, 78, 17, 17, 0.55, 1), 3);
    ell(126, 78, 17, 17, ball(126, 78, 17, 17, 0, 0.6), 3);
    for (const [x, y] of [[23, 70], [119, 70]]) { line([[x - 1, y + 2], [x, y], [x + 3, y - 2]], 2, W); }
    line([[22, 80], [38, 80]], 4, W);
    line([[118, 80], [134, 80]], 4, K);
    line([[126, 72], [126, 88]], 4, K);
  });
  function draw(t) {
    put(field);
    curves.forEach((c, k) => {
      for (let j = 0; j < 2; j++) {
        const u = mod(t / 48 + j / 2 + (Math.abs(heights[k]) * 0.017) % 0.5, 1);
        for (let s = 4; s >= 1; s--) {
          const q = at(mod(u - s * 0.022, 1), heights[k]);
          disc(q[0], q[1], 1, W);
        }
        const p = at(u, heights[k]);
        disc(p[0], p[1], 4.2, K);
        disc(p[0], p[1], 2.4, W);
        if ((t + k * 3 + j * 5) % 8 < 4) spark(p[0], p[1], 5);
      }
    });
    put(poles);
    const r = 21 + (t % 16) * 0.3;
    for (let i = 0; i < 26; i++) {
      const a = i * TAU / 26 + t * TAU / 208;
      if (t % 16 < 11) {
        for (const cx of [30, 126]) {
          const x = cx + Math.cos(a) * r, y = 78 + Math.sin(a) * r;
          if ((x - 78) * (x - 78) > 55 * 55 && x > 9 && x < 147) disc(x, y, 0.7, K);
        }
      }
    }
    const k = Math.abs(mod(t, 24) - 12);
    spark(78, 78, 3 + (12 - k) / 2);
    twink(t, 48, 6, 62, 16, 0.8);
    twink(t, 48, 30, 96, 140, 0.8);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return fx_magnetic_field_arcs_mono;
},
function(){
const brazilian_pandeiro_drum_mono = (() => {
  // 金属円盤が輝くブラジルの太鼓パンデイロ　1-bit 12fps・48コマ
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

  const CX = 78, CY = 76;
  const angles = [-90, -18, 54, 126, 198].map(d => d * Math.PI / 180);
  // 飴色の木枠（濃い網点と年輪の筋）
  const wood = (x, y) => {
    const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    if (r > 54.5 && dx + dy < -30) return dith(0.1, x, y);
    if (mod(r + Math.sin(a * 7) * 1.8, 5) < 1) return K;
    return dith(clamp(0.3 + (dx + dy) / 150, 0.1, 0.72), x, y);
  };
  const body = bake(() => {
    ell(CX, CY + 7, 58, 56, H(1, 0, 4, 2), 2);
    ell(CX, CY + 6, 56, 54, D(0.82), 0);
    ell(CX, CY, 58, 56, wood, 2);
    ell(CX, CY, 45, 43, K, 0);
    ell(CX, CY, 42, 40, (x, y) => {
      const r = Math.hypot(x - CX, y - CY);
      return r > 33 && x - CX + y - CY > 18 ? dith(0.25, x, y) : W;
    }, 0);
    for (let a = 0; a < 360; a += 3) {
      const q = a * Math.PI / 180;
      px(CX + Math.cos(q) * 35, CY + Math.sin(q) * 33.5, K);
      px(CX + Math.cos(q) * 26, CY + Math.sin(q) * 25, K);
    }
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16, c = Math.cos(a), s = Math.sin(a);
      const p = (r, o) => [CX + c * r - s * o, CY + s * r + c * o];
      poly([p(33, -5), p(27, 0), p(33, 5)], i % 2 ? K : D(0.5), 0);
    }
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), L = i % 2 ? 13 : 22;
      poly([[CX, CY], [CX + c * 7 - s * 5, CY + s * 7 + c * 5], [CX + c * L, CY + s * L]], K, 0);
      poly([[CX, CY], [CX + c * 7 + s * 5, CY + s * 7 - c * 5], [CX + c * L, CY + s * L]], D(0.25), 0);
      line([[CX + c * 7 + s * 5, CY + s * 7 - c * 5], [CX + c * L, CY + s * L], [CX + c * 7 - s * 5, CY + s * 7 + c * 5]], 1, K);
    }
    ell(CX, CY, 4, 4, W, 1.5);
  });
  const slots = bake(() => {
    for (const a of angles) {
      const x = CX + Math.cos(a) * 50, y = CY + Math.sin(a) * 48;
      ell(x, y, 14, 8, K, 2, a + Math.PI / 2);
    }
  });
  function jingle(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    for (const off of [3.5, -3.5]) {
      const X = x + c * off, Y = y + s * off;
      ell(X, Y, 11, 7.5, ball(X, Y, 11, 7.5, 0, 0.7), 2, a + Math.PI / 2);
    }
    const X = x - c * 3.5, Y = y - s * 3.5;
    ell(X, Y, 6, 3.5, W, 1, a + Math.PI / 2);
    disc(X, Y, 1.6, K);
    px(X - 1, Y - 1, W);
  }
  function draw(t) {
    const env = t < 30 ? 1 : 0.35;
    const sx = Math.round(Math.sin(t * TAU / 8) * 2.4 * env), sy = Math.round(Math.cos(t * TAU / 12) * env);
    put(body, sx, sy);
    put(slots, sx, sy);
    angles.forEach((a, i) => {
      const v = Math.sin(t * TAU / 6 + i * 2.1) * 2 * env;
      jingle(CX + Math.cos(a) * 50 + sx - Math.sin(a) * v, CY + Math.sin(a) * 48 + sy + Math.cos(a) * v, a);
    });
    const marks = [[24, 22], [132, 24], [138, 112], [20, 112], [106, 16]];
    marks.forEach((m, i) => twink(t, 48, i * 9 + 2, m[0], Math.max(12, m[1]), 0.9));
    if (t < 30 && t % 8 < 4) {
      for (const d of [-1, 1]) line(bez([CX + d * 62, 56], [CX + d * 68, 70], [CX + d * 66, 84]), 2, K);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return brazilian_pandeiro_drum_mono;
},
function(){
const climbing_wood_hangboard_mono = (() => {
  // 指の力を鍛える木製クライミング板　1-bit 12fps・48コマ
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

  // 明るい白木：長い木目の筋だけを入れる
  const grain = (x, y) => {
    const w = y + Math.sin(x * 0.055) * 3 + Math.sin(x * 0.021 + y * 0.14) * 4;
    if (mod(w, 9) < 1 && mod(x + y * 7, 41) > 9) return K;
    return x + y * 1.4 > 290 ? dith(0.25, x, y) : W;
  };
  const holds = [
    [20, 46, 30, 17], [63, 46, 30, 17], [106, 46, 30, 17],
    [18, 76, 25, 12], [50, 76, 25, 12], [81, 76, 25, 12], [112, 76, 26, 12],
    [20, 101, 33, 7], [62, 101, 32, 7], [103, 101, 33, 7]
  ];
  const board = bake(() => {
    const top = [[10, 52], [13, 40], [22, 33], [46, 31], [55, 37], [101, 37], [110, 31], [134, 33], [143, 40], [146, 52], [146, 108], [138, 117], [18, 117], [10, 108]];
    poly(top.map(p => [p[0], p[1] + 9]), H(1, 1, 4, 2), 2);
    poly(top, grain, 2);
    line([[14, 43], [23, 36], [45, 34], [54, 40], [102, 40], [111, 34], [133, 36], [142, 43]], 1, K);
    for (const [x, y, w, h] of holds) {
      const r = Math.min(6, h / 2);
      rr(x, y, w, h, r, K, 1.5);
      // 溝の下側に光が当たる丸み
      line([[x + 4, y + h - 2], [x + w - 4, y + h - 2]], 1, W);
      if (h > 10) for (let i = x + 5; i < x + w - 4; i++) if (i % 2) px(i, y + h - 4, W);
      line([[x + 3, y + h + 3], [x + w - 3, y + h + 3]], 1, K);
      for (let i = x + 4; i < x + w - 3; i += 2) if ((i * 7) % 11 < 6) px(i, y + h + 5, K);
    }
    for (const [x, y] of [[18, 60], [138, 60], [70, 111], [87, 111]]) {
      ell(x, y, 3.5, 3.5, D(0.5), 1.5);
      line([[x - 2, y - 2], [x + 2, y + 2]], 1, K);
    }
  });
  const dust = [[24, 46], [68, 76], [110, 46], [44, 101], [126, 76], [84, 46], [27, 76], [96, 101]];
  function puff(x, y, r) {
    if (r < 1.2) return;
    ell(x, y, r, r * 0.85, W, 1.4);
    if (r > 3) { disc(x + r * 0.35, y + r * 0.3, 0.6, K); disc(x - r * 0.1, y + r * 0.45, 0.6, K); }
  }
  function draw(t) {
    put(board);
    dust.forEach(([x, y], i) => {
      const k = mod(t - i * 6, 48);
      if (k >= 22) return;
      const r = Math.sin((k / 22) * Math.PI);
      puff(x - k * 0.25, y - 3 - k * 0.6, 6.5 * r);
      puff(x + 9 + k * 0.2, y - 1 - k * 0.42, 5 * r);
      puff(x + 3, y - 7 - k * 0.8, 3.6 * r);
      for (let j = 0; j < 4; j++) disc(x - 8 + j * 7 + Math.sin(j + k * 0.3) * 2, y - 8 - k * 0.75 - j % 2 * 5, 0.8, K);
    });
    twink(t, 48, 4, 56, 24);
    twink(t, 48, 28, 122, 138, 0.9);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return climbing_wood_hangboard_mono;
},
function(){
const bolivian_pollera_skirt_mono = (() => {
  // 幾重にも波打つ鮮やかな桃色民族衣　1-bit 12fps・48コマ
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

  const CX = 78, TOP = 36, FOLDS = 14;
  const half = y => 26 + 39 * Math.pow(clamp((y - TOP) / 86), 0.62);
  const hemAt = (u, ph) => 120 + 9 * Math.sqrt(Math.max(0, 1 - u * u)) + 4.5 * Math.cos(Math.asin(u) * FOLDS + ph);
  const HW = Float64Array.from({ length: S }, (_, y) => half(y));
  const U = new Float32Array(N), TH = new Float32Array(N), C = new Float32Array(N), Sn = new Float32Array(N);
  for (let y = TOP; y < S; y++) for (let x = 0; x < S; x++) {
    const p = y * S + x;
    U[p] = clamp((x - CX) / HW[y], -1, 1);
    TH[p] = Math.asin(U[p]);
    C[p] = Math.cos(TH[p] * FOLDS);
    Sn[p] = Math.sin(TH[p] * FOLDS);
  }
  const band = bake(() => {
    poly([[50, 24], [62, 27], [78, 28], [94, 27], [106, 24], [105, 37], [92, 40], [78, 41], [64, 40], [51, 37]], H(1, 0, 4, 1), 2);
    line(bez([51, 28], [78, 36], [105, 28]), 2, K);
    line(bez([51, 33], [78, 43], [105, 33]), 1, K);
  });
  function ribbon(t) {
    const s = Math.sin(t * TAU / 24) * 3;
    poly([[98, 34], [104, 35], [114 + s, 68], [108 + s, 64], [103 + s, 71]], D(0.82), 2);
    poly([[95, 35], [100, 36], [101 + s, 61], [96 + s, 57], [92 + s, 62]], D(0.5), 2);
    ell(99, 33, 8, 5, K, 2, -0.3);
    line([[94, 33], [99, 31]], 1, W);
  }
  function draw(t) {
    const ph = -t * TAU / 24;
    const cp = Math.cos(ph), sp = Math.sin(ph);
    const hemP = p => 120 + 9 * Math.sqrt(1 - U[p] * U[p]) + 4.5 * (C[p] * cp - Sn[p] * sp);
    fill(10, TOP, 146, 137, (x, y) => Math.abs(x - CX) <= HW[y] && y >= TOP && y <= hemP(y * S + x), (x, y) => {
      const p = y * S + x, a = U[p], th = TH[p], hy = hemP(p), fromHem = hy - y, f = (y - TOP) / (hy - TOP);
      // 裾の金縁レース
      if (fromHem < 11) {
        if (fromHem > 9 || (fromHem < 6.5 && fromHem > 5)) return K;
        const q = mod((th * FOLDS + ph) * 8 / TAU, 4);
        if (fromHem >= 6.5) return q < 2 ? K : W;
        return fromHem > 1.5 && q > 1 && q < 3 ? K : W;
      }
      if (fromHem < 13) return K;
      const wave = Sn[p] * cp + C[p] * sp;
      // 横ひだ（タック）
      for (const at of [0.36, 0.62]) {
        const d = (y - TOP) - at * (hy - TOP) - (C[p] * cp - Sn[p] * sp) * 1.2;
        if (d > -1 && d < 1) return K;
        if (d >= 1 && d < 5) return dith(0.55, x, y);
        if (d <= -1 && d > -4) return W;
      }
      let shade = 0.2 + a * 0.34 - wave * 0.36 * clamp(f * 2);
      if (wave < -0.93 && f > 0.14) return K;
      if (f < 0.13) return mod(th * 40, 5) < 1.5 ? K : W;
      return dith(Math.round(clamp(shade, 0, 0.8) * 8) / 8, x, y);
    }, 2.4);
    // レースの下端の丸い飾り
    for (let i = 0; i < FOLDS * 2; i++) {
      const th = mod((i * Math.PI / FOLDS) - ph / FOLDS + Math.PI / 2, TAU) - Math.PI / 2;
      if (th > Math.PI / 2 - 0.08 || th < -Math.PI / 2 + 0.08) continue;
      const a = Math.sin(th), y = hemAt(a, ph), x = CX + a * half(y);
      disc(x, y + 1.5, 3, K);
      disc(x, y + 1, 1.6, W);
    }
    put(band);
    ribbon(t);
    twink(t, 48, 3, 24, 50);
    twink(t, 48, 19, 134, 46);
    twink(t, 48, 34, 34, 24, 0.8);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return bolivian_pollera_skirt_mono;
},
function(){
const greek_frappe_tall_foam_mono = (() => {
  // 背高グラスに分厚い茶泡のギリシャ珈琲　1-bit 12fps・48コマ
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

  const CX = 74;
  const half = y => 30 - (y - 36) * 0.07;
  const bubbles = [];
  for (let i = 0; i < 70; i++) {
    const y = 40 + (i * 17) % 38, x = CX - 25 + (i * 29 + (i >> 3) * 7) % 50;
    bubbles.push([x, y, 1 + (i * 5) % 7 / 3.2]);
  }
  const glass = bake(() => {
    // ストロー
    cap(94, 80, 122, 16, 4.5, 4.5, (x, y) => (mod(x * 0.4 - y, 11) < 5 ? K : W), 2);
    poly([[CX - 31, 36], [CX + 31, 36], [CX + 23, 138], [CX + 17, 142], [CX - 17, 142], [CX - 23, 138]], W, 2.5);
    // 泡の層
    fill(CX - 30, 36, CX + 30, 82, (x, y) => Math.abs(x - CX) < half(y) - 1 && y < 80 + Math.sin(x * 0.23) * 2.2, (x, y) => {
      const u = (x - CX) / half(y);
      return dith(clamp(0.06 + u * 0.24 + (y - 40) / 190, 0, 0.5), x, y);
    }, 1);
    for (const [x, y, r] of bubbles) {
      if (Math.abs(x - CX) > half(y) - 4) continue;
      ell(x, y, r, r, W, 1);
    }
    // 珈琲の層
    fill(CX - 30, 80, CX + 30, 136, (x, y) => Math.abs(x - CX) < half(y) - 2 && y > 82 + Math.sin(x * 0.23) * 2.2 && y < 134 - Math.pow((x - CX) / 26, 4) * 5, (x, y) => {
      const u = (x - CX) / half(y);
      if (y < 93) return dith(0.35 + (y - 82) * 0.04, x, y);
      return u < -0.72 ? dith(0.75, x, y) : u > 0.7 ? dith(0.82, x, y) : K;
    }, 0);
    // 厚い底
    line([[CX - 20, 137], [CX + 20, 137]], 1, K);
    for (let x = CX - 18; x < CX + 18; x += 3) px(x, 139, K);
  });
  function cube(x, y, a, s) {
    const c = Math.cos(a), q = Math.sin(a);
    const p = (u, v) => [x + u * c - v * q, y + u * q + v * c];
    poly([p(-s, -s), p(s, -s), p(s, s), p(-s, s)], D(0.25), 1.5, W);
    line([p(-s, -s), p(s, -s), p(s, s), p(-s, s), p(-s, -s)], 2, W);
    poly([p(-s + 3, -s + 3), p(s - 4, -s + 3), p(-s + 3, s - 4)], W, 0);
    line([p(s - 3, -s + 5), p(-s + 6, s - 3)], 1, K);
  }
  function draw(t) {
    const ph = t * TAU / 48;
    put(glass);
    cube(CX - 9, 104 + Math.sin(ph * 2) * 2, 0.35 + Math.sin(ph) * 0.12, 10);
    cube(CX + 10, 118 + Math.sin(ph * 2 + 2) * 2, -0.5 + Math.sin(ph + 1) * 0.12, 9);
    // ぷるんと揺れる泡の盛り上がり
    const jig = Math.sin(t * TAU / 12) * (t < 24 ? 3 : 1);
    const lean = Math.sin(t * TAU / 16) * (t % 48 < 32 ? 2 : 1);
    const top = 20 - jig;
    fill(CX - 34, 8, CX + 34, 46, (x, y) => {
      const u = (x - CX) / 31.5;
      if (Math.abs(u) > 1 || y > 40 + Math.sqrt(Math.max(0, 1 - u * u)) * 4) return false;
      const k = (x - CX - lean) / 31.5;
      return y >= top + 22 * Math.pow(Math.abs(k), 2.4) - Math.abs(Math.sin((x - lean) * 0.19)) * 3.2;
    }, (x, y) => {
      const u = (x - CX) / 31;
      return dith(clamp((u + (y - 30) / 30) * 0.3, 0, 0.5), x, y);
    }, 2.4);
    for (const [dx, dy, r] of [[-16, 12, 2.4], [-5, 7, 1.6], [8, 14, 2.8], [18, 17, 1.4], [-10, 17, 1.2], [3, 4, 1]]) {
      ell(CX + dx + lean * 0.6, top + dy, r, r, W, 1);
    }
    line(bez([CX - 31, 39], [CX, 49], [CX + 31, 39]), 2, K);
    // ガラスの光と水滴
    line([[CX - 25, 46], [CX - 21, 124]], 3, W);
    line([[CX - 19, 52], [CX - 18, 68]], 1, W);
    for (const [x, y0, lag] of [[CX + 20, 58, 0], [CX - 13, 84, 22]]) {
      const k = mod(t - lag, 48);
      if (k < 30) {
        const y = y0 + k * k * 0.03;
        disc(x, y, 2.6, K); disc(x, y, 1.3, W); px(x, y - 3, K); px(x, y - 4, W);
      }
    }
    twink(t, 48, 5, CX - 8, 101);
    twink(t, 48, 27, CX + 14, 114);
    twink(t, 48, 16, 34, 26);
    twink(t, 48, 38, 126, 108, 0.9);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return greek_frappe_tall_foam_mono;
},
function(){
const tin_windup_ferris_wheel_mono = (() => {
  // ぜんまいで色ゴンドラが回る観覧車玩具　1-bit 12fps・48コマ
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

  const CX = 76, CY = 68, R = 46;
  const stand = bake(() => {
    cap(CX, CY, 46, 134, 4, 5, H(1, 0, 4, 1), 2);
    cap(CX, CY, 106, 134, 4, 5, H(1, 0, 4, 2), 2);
    line([[57, 110], [95, 110]], 5, K);
    line([[58, 110], [94, 110]], 1, W);
    rr(28, 132, 96, 11, 4, (x, y) => (y < 136 ? W : y < 137 ? K : dith(0.55, x, y)), 2);
    for (let x = 36; x < 120; x += 12) disc(x, 140, 1.2, W);
  });
  const paints = [K, H(1, 1, 4, 2), D(0.25), H(0, 1, 4, 2), D(0.5), (x, y) => (mod(x, 5) < 2 && mod(y, 5) < 2 ? K : W)];
  function gondola(x, y, i) {
    line([[x, y], [x, y + 6]], 3, K);
    // 屋根
    poly([[x - 11, y + 10], [x - 6, y + 4], [x + 6, y + 4], [x + 11, y + 10]], W, 2);
    line([[x - 6, y + 7], [x + 6, y + 7]], 1, K);
    poly([[x - 10, y + 12], [x + 10, y + 12], [x + 8, y + 23], [x - 8, y + 23]], paints[i], 2);
    rr(x - 5, y + 12, 10, 3, 1, W, 1);
    disc(x - 2, y + 13, 0.6, K);
    disc(x + 2, y + 13, 0.6, K);
  }
  function draw(t) {
    const a0 = t * TAU / 48;
    put(stand);
    const v = Array.from({ length: 6 }, (_, i) => [CX + Math.cos(a0 + i * TAU / 6) * R, CY + Math.sin(a0 + i * TAU / 6) * R]);
    const inner = v.map(p => [CX + (p[0] - CX) * 0.6, CY + (p[1] - CY) * 0.6]);
    for (let i = 0; i < 6; i++) tube([[CX, CY], v[i]], 1, 1.5);
    for (let i = 0; i < 6; i++) {
      line([inner[i], inner[(i + 1) % 6]], 2, K);
      const m = [(v[i][0] + v[(i + 1) % 6][0]) / 2, (v[i][1] + v[(i + 1) % 6][1]) / 2];
      line([[CX, CY], m], 1, K);
    }
    for (let i = 0; i < 6; i++) tube([v[i], v[(i + 1) % 6]], 3, 1.6);
    ell(CX, CY, 11, 11, ball(CX, CY, 11, 11, 0, 0.6), 2);
    for (let i = 0; i < 6; i++) disc(CX + Math.cos(-a0 + i * TAU / 6) * 7, CY + Math.sin(-a0 + i * TAU / 6) * 7, 1, K);
    disc(CX, CY, 3, K);
    px(CX - 1, CY - 1, W);
    v.forEach((p, i) => { gondola(Math.round(p[0]), Math.round(p[1]), i); disc(p[0], p[1], 3, K); disc(p[0], p[1], 1, W); });
    // ぜんまいの鍵
    const w = Math.abs(Math.cos(a0 * 3)) * 8 + 2;
    line([[122, 126], [134, 126]], 4, K);
    line([[122, 126], [134, 126]], 1, W);
    for (const s of [-1, 1]) ell(138, 126 + s * w * 0.75, 5, Math.max(2, w * 0.7), D(0.25), 2);
    disc(137, 126, 3, K);
    twink(t, 48, 2, 22, 30);
    twink(t, 48, 18, 132, 22);
    twink(t, 48, 33, 20, 104, 0.9);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return tin_windup_ferris_wheel_mono;
},
function(){
const felt_mushroom_garland_mono = (() => {
  // 赤白水玉のフェルト茸が連なる飾り　1-bit 12fps・48コマ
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

  function leaf(x, y, a, L) {
    const c = Math.cos(a), s = Math.sin(a);
    const p = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const top = bez(p(0, 0), p(L * 0.45, -L * 0.55), p(L, 0), 8), low = bez(p(L, 0), p(L * 0.45, L * 0.55), p(0, 0), 8);
    poly(top.concat(low), D(0.5), 2);
    line([p(2, 0), p(L - 4, 0)], 1, W);
    line([p(L * 0.35, 0), p(L * 0.55, -L * 0.18)], 1, W);
    line([p(L * 0.55, 0), p(L * 0.72, L * 0.15)], 1, W);
  }
  function mushroom(x, y, s, sw) {
    const hx = x + sw, sx = x + sw * 1.5;
    // 吊り紐
    line([[x, y - 14], [hx, y + 1]], 3, K);
    line([[x, y - 14], [hx, y + 1]], 1, W);
    // 軸
    ell(sx, y + 30 * s, 11 * s, 15 * s, cyl(sx, 11 * s, 0, 0.6), 2);
    // ひだ
    ell(hx + sw * 0.3, y + 19 * s, 17 * s, 5 * s, H(1, 0, 3, 1), 2);
    // かさ
    fill(hx - 23 * s, y, hx + 23 * s, y + 22 * s, (X, Y) => {
      const u = (X - hx) / (22 * s), v = (Y - (y + 17 * s)) / (17 * s);
      return v <= 0 ? u * u + v * v <= 1.02 : Y <= y + 17 * s + 4 * s * Math.sqrt(Math.max(0, 1 - u * u));
    }, (X, Y) => {
      const u = (X - hx) / (22 * s), v = (Y - (y + 12 * s)) / (16 * s);
      return dith(Math.round(clamp(0.82 + (u + v) * 0.3, 0.55, 1) * 8) / 8, X, Y);
    }, 2);
    for (const [u, v, r] of [[-12, 8, 4.2], [2, 4, 3.4], [12, 11, 4], [-2, 15, 3], [-17, 16, 2], [18, 18, 1.8]]) {
      ell(hx + u * s, y + v * s, r * s, r * s * 0.85, W, 1);
    }
    // 羊毛の毛羽と縫い目
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI + i * Math.PI / 18, X = hx + Math.cos(a) * 24 * s, Y = y + 17 * s + Math.sin(a) * 19 * s;
      if (i % 2) px(X, Y, K);
    }
    for (let u = -17; u <= 17; u += 5) line([[hx + u * s, y + 20 * s - u * u * 0.006], [hx + (u + 2) * s, y + 20 * s - u * u * 0.006]], 1, W);
    // 顔
    const fy = y + 30 * s;
    disc(sx - 4.5 * s, fy, 1.5, K); disc(sx + 4.5 * s, fy, 1.5, K);
    line([[sx - 2, fy + 3], [sx, fy + 5], [sx + 2, fy + 3]], 1, K);
    px(sx - 7 * s, fy + 3, K); px(sx + 7 * s, fy + 3, K);
  }
  const knots = bake(() => {
    for (const [x, s] of [[20, -1], [136, 1]]) {
      // 壁に掛ける麻紐の輪と房
      const loop = Array.from({ length: 25 }, (_, i) => [x + s * 2 + Math.sin(i * TAU / 24) * 5, 26 - Math.cos(i * TAU / 24) * 8]);
      tube(loop, 2, 1.6);
      for (const d of [-4, 0, 4]) tube([[x, 36], [x + d + s, 52 - Math.abs(d) / 2]], 1, 1.4);
      ell(x, 35, 4.5, 4, D(0.5), 1.6);
    }
  });
  function draw(t) {
    const ph = t * TAU / 48;
    const ry = x => 34 + 26 * Math.sin(clamp((x - 20) / 116) * Math.PI) + 3.5 * Math.sin(x / 19 - ph * 2) * Math.sin(clamp((x - 20) / 116) * Math.PI);
    const rope = [];
    for (let x = 20; x <= 137; x += 3) rope.push([x, ry(x)]);
    tube(rope, 3, 1.6);
    for (let x = 22; x < 135; x += 5) line([[x, ry(x) + 1], [x + 2, ry(x + 2) - 1]], 1, K);
    for (const [x, a, L] of [[28, 1.9, 17], [55, 2.1, 19], [59, 0.8, 16], [96, 2.3, 16], [100, 1.0, 19], [127, 1.2, 16], [48, -1.9, 14], [110, -1.2, 14]]) {
      leaf(x, ry(x), a + Math.sin(ph * 2 + x) * 0.12, L);
    }
    put(knots);
    [[40, 0.96, 0], [78, 1.1, 2.2], [116, 0.96, 4.1]].forEach(([x, s, o]) => {
      mushroom(x, Math.round(ry(x) + 13), s, Math.sin(ph * 2 + o) * 3);
      ell(x, ry(x), 3, 3, K, 1);
      px(x - 1, ry(x) - 1, W);
    });
    twink(t, 48, 4, 78, 26);
    twink(t, 48, 22, 16, 100);
    twink(t, 48, 36, 140, 92);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return felt_mushroom_garland_mono;
},
function(){
const raw_sea_salt_pyramid_mono = (() => {
  // 中空のピラミッド形に育った海塩結晶　1-bit 12fps・48コマ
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

  // 階段状の中空結晶。下の段から順に菱形の板を重ねる
  function crystal(cx, by, hw, steps, th) {
    for (let i = 0; i < steps; i++) {
      const w = hw * (1 - i / (steps + 0.6)), h = w * 0.5, y = by - i * th;
      poly([[cx - w, y - th], [cx, y - th + h], [cx, y + h], [cx - w, y]], (x, Y) => (x < cx - w + 3 ? W : dith(0.19, x, Y)), 1.6);
      poly([[cx + w, y - th], [cx, y - th + h], [cx, y + h], [cx + w, y]], (x, Y) => (x > cx + w - 3 ? dith(0.25, x, Y) : mod(x - Y * 2, 13) < 2 ? dith(0.25, x, Y) : dith(0.56, x, Y)), 1.6);
      poly([[cx, y - th - h], [cx + w, y - th], [cx, y - th + h], [cx - w, y - th]], W, 1.6);
      line([[cx - w + 3, y - th], [cx, y - th + h - 2], [cx + w - 3, y - th]], 1, K);
    }
    const w = hw * (1 - (steps - 1) / (steps + 0.6)) * 0.62, y = by - steps * th;
    poly([[cx, y - w * 0.5], [cx + w, y], [cx, y + w * 0.5], [cx - w, y]], D(0.82), 1);
    poly([[cx - w, y], [cx, y + w * 0.5], [cx + w, y], [cx, y + 1]], D(0.25), 0);
  }
  const salt = bake(() => {
    crystal(78, 79, 46, 5, 9);
    crystal(43, 119, 31, 4, 7);
    crystal(114, 121, 30, 4, 7);
    for (const [x, y, r] of [[77, 134, 6], [69, 142, 3], [88, 141, 3.5], [12, 100, 3], [144, 104, 3.5], [23, 76, 2.5], [135, 74, 3]]) {
      poly([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], W, 1.6);
      poly([[x, y], [x + r, y], [x, y + r]], D(0.5), 0);
    }
  });
  function draw(t) {
    put(salt);
    // 斜めに走る透明な照り返し
    const s = t * 9 - 60;
    for (let y = 8; y < 150; y++) {
      for (let x = Math.max(1, Math.round(s - y)); x < Math.min(S - 1, s - y + 9); x++) {
        const p = y * S + x;
        if (g[p] === K && g[p - 1] === W && g[p + 1] === W) g[p] = W;
      }
    }
    const marks = [[78, 28, 1.2], [32, 79, 1], [124, 80, 1], [43, 90, 1.1], [114, 93, 1], [57, 62, 0.9], [100, 57, 0.9], [19, 121, 0.8], [139, 128, 0.8]];
    marks.forEach(([x, y, m], i) => twink(t, 48, (i * 17) % 48, x, y, m));
    for (let i = 0; i < 6; i++) {
      const k = mod(t + i * 8, 48);
      const x = 14 + (i * 47) % 130, y = 60 - k * 0.7 - (i % 3) * 6;
      if (k < 24 && (x < 34 || x > 122)) { disc(x, y, 2, K); disc(x, y, 0.6, W); }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return raw_sea_salt_pyramid_mono;
},
function(){
const bungee_trampoline_rig_mono = (() => {
  // ゴム紐で高く跳ぶバンジー跳躍台　1-bit 12fps・48コマ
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

  const poles = bake(() => {
    for (const x of [18, 138]) {
      rr(x - 4, 26, 8, 110, 3, cyl(x, 4.5, 0, 0.8), 2);
      for (let y = 48; y < 124; y += 22) rr(x - 6, y, 12, 6, 2, D(0.75), 1.5);
      ell(x, 22, 7, 7, ball(x, 22, 7, 7, 0, 0.8), 2);
      rr(x - 9, 134, 18, 8, 3, K, 1);
      line([[x - 6, 136], [x + 5, 136]], 1, W);
    }
  });
  function mat(dip) {
    for (const x of [40, 64, 92, 116]) { line([[x, 126], [x + (x < 78 ? -4 : 4), 141]], 5, K); line([[x, 127], [x + (x < 78 ? -4 : 4), 139]], 1, W); }
    ell(78, 126, 51, 13, D(0.82), 2);
    ell(78, 122, 51, 13, cyl(78, 51, 0, 0.6), 2);
    ell(78, 122, 40, 9, K, 1);
    for (let i = 0; i < 28; i++) {
      const a = i * TAU / 28;
      line([[78 + Math.cos(a) * 40, 122 + Math.sin(a) * 9], [78 + Math.cos(a) * 46, 122 + Math.sin(a) * 11.4]], 1, K);
    }
    for (let i = -34; i <= 34; i++) {
      const y = 119 + dip * Math.max(0, 1 - (i / 36) * (i / 36));
      if (i % 3) px(78 + i, y + 2, W);
    }
  }
  function cord(x0, y0, x1, y1) {
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    const w = L > 62 ? 2 : 4;
    tube([[x0, y0], [x1, y1]], w, 1.6);
    for (let s = 6; s < L - 3; s += L / 9) line([[x0 + ux * s - uy * 2, y0 + uy * s + ux * 2], [x0 + ux * (s + 2) + uy * 2, y0 + uy * (s + 2) - ux * 2]], 1, K);
  }
  function kid(y, low) {
    const x = 78, up = 1 - low;
    // 脚
    const ky = y + 17 - up * 3, fx = 9 + up * 5;
    for (const s of [-1, 1]) {
      cap(x + s * 5, y + 10, x + s * 10, ky, 5, 4.5, D(0.5), 2);
      cap(x + s * 10, ky, x + s * fx, ky + 11 - up * 4, 4, 3.5, W, 2);
      ell(x + s * (fx + 1), ky + 13 - up * 4, 5.5, 4, K, 1.5);
      px(x + s * fx - 1, ky + 11 - up * 4, W);
    }
    // 胴体とハーネス
    poly([[x - 10, y - 6], [x + 10, y - 6], [x + 9, y + 13], [x - 9, y + 13]], D(0.25), 2);
    rr(x - 11, y + 7, 22, 7, 3, K, 1);
    line([[x - 7, y - 4], [x - 3, y + 8]], 3, K);
    line([[x + 7, y - 4], [x + 3, y + 8]], 3, K);
    rr(x - 3, y + 8, 6, 5, 1, W, 1);
    // 腕
    for (const s of [-1, 1]) {
      cap(x + s * 9, y - 2, x + s * 17, y + 2 - up * 10, 3.5, 3, W, 2);
      ell(x + s * 18, y + 2 - up * 10, 3.5, 3.5, W, 1.5);
    }
    // 頭とヘルメット
    const hy = y - 17;
    ell(x, hy, 12, 11, W, 2);
    fill(x - 14, hy - 14, x + 14, hy - 2, (X, Y) => Math.pow((X - x) / 13.4, 2) + Math.pow((Y - hy + 1) / 12.4, 2) <= 1 && Y < hy - 3, ball(x, hy - 2, 14, 13, 0.3, 1), 2);
    line([[x - 13, hy - 3], [x + 13, hy - 3]], 3, K);
    line([[x - 1, hy - 12], [x + 1, hy - 5]], 3, W);
    disc(x - 4.5, hy + 1, 1.6, K); disc(x + 4.5, hy + 1, 1.6, K);
    if (low > 0.6) line([[x - 3, hy + 5], [x + 3, hy + 5]], 1, K);
    else ell(x, hy + 6, 2.5, 2, K, 0);
    px(x - 9, hy + 4, K); px(x - 8, hy + 3, K); px(x + 9, hy + 4, K); px(x + 8, hy + 3, K);
  }
  function draw(t) {
    const c = Math.cos(t * TAU / 24);
    const y = Math.round(69 - c * 23), low = clamp((y - 46) / 46);
    put(poles);
    mat(Math.max(0, -c - 0.4) * 14);
    cord(19, 23, 67, y + 8);
    cord(137, 23, 89, y + 8);
    kid(y, low);
    if (c > 0.3) for (const x of [62, 78, 94]) line([[x, y + 42], [x, y + 42 + (c - 0.3) * 16]], 2, K);
    twink(t, 48, 4, 46, 20);
    twink(t, 48, 26, 112, 24);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return bungee_trampoline_rig_mono;
},
function(){
const electric_smart_bird_feeder_mono = (() => {
  // 小鳥を自動で撮るカメラ付き給餌機　1-bit 12fps・48コマ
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

  const house = bake(() => {
    rr(60, 120, 18, 23, 2, cyl(69, 9, 0.25, 0.9), 2);
    rr(32, 48, 74, 66, 4, (x, y) => (y < 58 ? dith(0.5, x, y) : x > 94 ? dith(0.5, x, y) : mod(x - 32, 11) < 1 ? K : W), 2.4);
    // 屋根
    poly([[18, 52], [69, 14], [120, 52], [113, 60], [69, 28], [25, 60]], (x, y) => (mod(y + (mod(x, 12) < 6 ? 0 : 3), 6) < 1 || mod(x, 6) < 1 ? W : x > 69 ? K : dith(0.82, x, y)), 2.4);
    poly([[25, 59], [69, 27], [113, 59], [110, 62], [69, 33], [28, 62]], W, 1);
    // 種の窓
    rr(42, 90, 54, 22, 4, K, 2);
    for (let i = 0; i < 46; i++) {
      const x = 47 + (i * 13) % 45, y = 100 + (i * 7) % 11 - (i % 4 === 0 ? 3 : 0);
      ell(x, y, 3, 2, i % 3 ? W : D(0.25), 1, (i % 5) * 0.6);
    }
    line([[44, 93], [52, 93]], 1, W);
    // 止まり木つきの皿
    rr(16, 113, 126, 9, 4, (x, y) => (y < 116 ? W : dith(0.5, x, y)), 2);
    for (let x = 24; x < 136; x += 14) disc(x, 119, 1, K);
  });
  function bird(x, y, peck, tail) {
    for (const s of [-4, 5]) { line([[x + s, y + 9], [x + s, y + 17]], 2, K); line([[x + s - 3, y + 17], [x + s + 3, y + 17]], 2, K); }
    cap(x + 8, y + 3, x + 24, y - 6 - tail, 6, 3, D(0.75), 2);
    ell(x + 2, y, 15, 13, ball(x + 2, y, 15, 13, 0, 0.55), 2.4, -0.3);
    ell(x + 7, y - 1, 10, 7, D(0.75), 1.5, 0.35);
    line([[x + 3, y], [x + 14, y + 4]], 1, W);
    line([[x + 6, y - 3], [x + 16, y + 1]], 1, W);
    const hx = x - 8 - peck * 0.7, hy = y - 12 + peck;
    ell(hx, hy, 10, 9.5, ball(hx, hy, 10, 9.5, 0, 0.4), 2);
    fill(hx - 10, hy - 11, hx + 10, hy - 3, (X, Y) => Math.pow((X - hx) / 10, 2) + Math.pow((Y - hy) / 9.5, 2) <= 1 && Y < hy - 3, K, 0);
    poly([[hx - 9, hy - 2], [hx - 18, hy + 2 + peck * 0.3], [hx - 8, hy + 4]], D(0.5), 1.6);
    disc(hx - 3, hy, 2.4, K);
    px(hx - 4, hy - 1, W);
  }
  function draw(t) {
    put(house);
    // カメラ
    ell(69, 70, 18, 18, D(0.75), 2.4);
    ell(69, 70, 14, 14, W, 1);
    ell(69, 70, 11, 11, K, 0);
    const zoom = Math.sin(t * TAU / 24);
    ell(69, 70, 6.5 + zoom, 6.5 + zoom, H(1, 1, 3, 1, K), 1, 0);
    disc(69, 70, 2.5, K);
    disc(65 + zoom, 65, 2.6, W);
    px(74, 75, W); px(73, 76, W);
    for (let i = 0; i < 12; i++) px(69 + Math.cos(i * TAU / 12) * 16, 70 + Math.sin(i * TAU / 12) * 16, K);
    // 緑の録画ランプ
    ell(94, 66, 3.5, 3.5, t % 16 < 9 ? W : K, 2);
    if (t % 16 < 9) for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      line([[94 + Math.cos(a) * 7, 66 + Math.sin(a) * 7], [94 + Math.cos(a) * 9, 66 + Math.sin(a) * 9]], 1, K);
    }
    const k = mod(t, 24);
    const peck = k < 12 ? Math.sin((k / 12) * Math.PI) * 6 : 0;
    const hop = k >= 16 && k < 22 ? Math.sin(((k - 16) / 6) * Math.PI) * 5 : 0;
    bird(122, Math.round(94 - hop), Math.round(peck), Math.round(Math.sin(t * TAU / 12) * 2));
    twink(t, 48, 3, 52, 101);
    twink(t, 48, 19, 86, 97);
    twink(t, 48, 34, 69, 104, 0.9);
    twink(t, 48, 40, 130, 34);
  }

  return function(frame = 0) {
    g.fill(0);
    draw(mod(Math.floor(frame), 48));
    return show();
  };
})();
return electric_smart_bird_feeder_mono;
}
]);
