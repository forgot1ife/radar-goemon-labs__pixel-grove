window.pixelBatch("8491-hi",[
function(){
const electric_cordless_scrub_brush_hi = (() => {
  // 浴室の角を磨く長柄の電動回転ブラシ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const WHITE = R("6a7098 98a0c0 c4cce0 e4eaf6 f8faff ffffff");
  const CYAN = R("04405c 086c90 109cc4 28c8e8 6ce8f8 c4fcff");
  const GRAY = R("22243c 3c405c 5c627e 868da8 b4bcd0");
  const FOAM = R("8ab0d8 b4d4f0 d8ecfc f4fbff ffffff");
  const HX = 60, HY = 104;

  function handle() {
    part(() => cap(68, 92, 96, 66, 5, 5.4, WHITE), C("#34385c"), true);
    part(() => cap(94, 68, 124, 40, 6.8, 6.8, WHITE), C("#34385c"), true);
    line(68, 88, 90, 68, 0xffffffff, 2); line(96, 60, 118, 40, 0xffffffff, 2);
    part(() => cap(91, 71, 97, 65, 8, 8, CYAN), C("#062c48"), true);
    part(() => cap(118, 46, 140, 25, 9.4, 9.4, GRAY), C("#16182e"), true);
    for (let k = 0; k < 4; k++) line(131 + k * 3 - 6, 26 - k * 3 + 6, 131 + k * 3 + 3, 26 - k * 3 + 15, GRAY[2]);
    line(117, 41, 135, 23, GRAY[8], 2);
    part(() => ell(122, 43, 5, 3.4, CYAN, -0.78), C("#062c48"));
    part(() => ell(143, 21, 3.4, 3.4, CYAN), C("#062c48"));
    part(() => cap(62, 96, 72, 88, 7, 6, GRAY), C("#16182e"), true);
  }
  function bristles(f, front) {
    const turn = f / 48 * TAU / 4;
    const n = 48;
    for (let k = 0; k < n; k++) {
      const t = k * TAU / n + turn * 2, s = Math.sin(t), c = Math.cos(t);
      if ((s > 0) !== front) continue;
      const x0 = HX + c * 36, y0 = HY + 8 + s * 17;
      const lean = 5;
      const x1 = HX + c * 46 - s * lean, y1 = HY + 17 + s * 23 + c * lean * 0.4;
      const col = k % 4 === 0 ? WHITE[8] : front ? CYAN[k % 2 ? 6 : 4] : CYAN[2];
      part(() => line(x0, y0, x1, y1, col, 2), front ? C("#062c48") : C("#04223a"));
    }
  }
  function head(f) {
    bristles(f, false);
    part(() => {
      ell(HX, HY + 9, 40, 19, CYAN, 0);
      box(HX - 40, HY, 81, 9, (x, y) => tone(CYAN, 0.7 - (x - HX + 40) / 160, x, y));
    }, C("#062c48"));
    const turn = f / 48 * TAU / 4;
    for (let k = 0; k < 24; k++) {
      const t = k * TAU / 24 + turn * 2;
      if (Math.sin(t) < 0.05) continue;
      const x = Math.round(HX + Math.cos(t) * 39), y = Math.round(HY + 3 + Math.sin(t) * 18);
      box(x, y, 3, 7, CYAN[2]); box(x + 1, y, 1, 7, CYAN[8]);
    }
    bristles(f, true);
    part(() => ell(HX, HY, 40, 19, CYAN), C("#062c48"), true);
    ell(HX, HY, 33, 15, (x, y, u, v) => tone(WHITE, 0.82 - u * 0.2 - v * 0.2, x, y));
    ell(HX, HY, 29, 13, (x, y, u, v) => tone(CYAN, 0.62 - u * 0.16 - v * 0.12, x, y));
    for (let k = 0; k < 4; k++) {
      const t = k * TAU / 4 + turn * 2;
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const r = 8 + i * 2.5, a = t + i * 0.11;
        pts.push([HX + Math.cos(a) * r, HY + Math.sin(a) * r * 0.44]);
      }
      path(pts, CYAN[10], 2);
      path(pts.map(p => [p[0], p[1] + 2]), CYAN[2]);
    }
    part(() => ell(HX + 1, HY - 3, 12, 7, WHITE), C("#34385c"), true);
    curve([[HX - 30, HY - 5], [HX - 16, HY - 13], [HX, HY - 15]], 0xffffffff, 2);
  }
  function bubble(x, y, r) {
    if (r < 1.5) return;
    part(() => ell(x, y, r, r, FOAM), C("#4a78b0"));
    if (r > 4) ell(x + r * 0.2, y + r * 0.22, r * 0.48, r * 0.48, (px, py, u, v) => u + v > 0.3 ? FOAM[1] : 0);
    dot(x - r * 0.4, y - r * 0.45, 0xffffffff);
    dot(x - r * 0.4 + 1, y - r * 0.45, 0xffffffff);
  }
  function scene(f, a) {
    still("handle", handle);
    head(f);
    // 弾ける泡
    for (let k = 0; k < 14; k++) {
      const t = ((f + k * 41) % 24) / 24;
      const side = k % 2 ? 1 : -1;
      const x = HX + side * (30 + hash(k, 1) * 12 + t * 8) * (0.55 + hash(2, k) * 0.45);
      const y = HY + 16 + hash(k, 3) * 14 - t * (12 + hash(3, k) * 24);
      const r = (3 + hash(k, 7) * 5) * Math.sin(Math.PI * (0.12 + t * 0.7));
      bubble(Math.max(12, x), y, r);
      if (t > 0.86) spark(Math.max(12, x), y, 4, FOAM[2], FOAM[0]);
    }
    for (const [x, y, r] of [[24, 132, 8], [36, 142, 6], [98, 130, 7], [86, 141, 8], [72, 144, 5], [108, 120, 4.6]]) bubble(x, y + Math.sin(a * 2 + x) * 1.6, r);
    // 回転の線
    for (let k = 0; k < 2; k++) {
      const t0 = a * 2 + k * Math.PI;
      const pts = [];
      for (let i = 0; i < 9; i++) pts.push([HX + Math.cos(t0 + i * 0.09) * 50, HY - 2 + Math.sin(t0 + i * 0.09) * 28]);
      if (Math.sin(t0) < 0.2) path(pts, CYAN[7], 2);
    }
    twinkle(f, 8, 30, 76, 6, C("#c4fcff"), C("#086c90"));
    twinkle(f, 30, 106, 92, 5, C("#c4fcff"), C("#086c90"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_cordless_scrub_brush_hi;
},
function(){
const japanese_fude_hanger_stand_hi = (() => {
  // 毛筆を逆さに吊るす木製筆掛け台　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const WOOD = R("1e0a0a 3a140e 5a2414 7c381a a05424 c87a38 e8a456");
  const GOLD = R("5a3404 94640c d09c1c ffd040 fff4a8");
  const BAMBOO = R("5a5c14 868820 b4b434 dcd458 f8f090 fffcd0");
  const LACQ = R("40040c 740a14 ac161c dc3028 ff6c50");
  const EBON = R("0c0a14 1c1828 302a42 4c4466 787096");
  const HAIR = R("8a7460 b8a48c dcccb0 f4ead4 fffdf4");
  const BROWN = R("3c1c10 643018 904a24 bc7038 e09c5c");
  const INK = R("060410 141020 26203a 40385c");
  const grain = (x, y) => (Math.abs(((y * 0.8 + noise(x * 0.08, y * 0.1) * 6) % 4 + 4) % 4 - 1) < 0.55 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.3) - 0.5) * 0.1;
  const vgrain = (x, y) => grain(y, x);

  function frame() {
    for (const x of [30, 134]) {
      part(() => box(x - 6, 34, 13, 102, (px, py) => tone(WOOD, 0.62 - (px - x) / 13 + vgrain(px, py), px, py)), C("#140606"), true);
      line(x - 4, 36, x - 4, 134, WOOD[10]);
      for (const y of [44, 122]) {
        part(() => box(x - 7, y, 15, 5, (px, py) => tone(GOLD, 0.84 - (px - x) / 15 - (py - y) * 0.06, px, py)), C("#3a1a04"));
        dot(x, y + 2, GOLD[0]);
      }
    }
    // 底の横木と足
    part(() => box(30, 124, 105, 9, (x, y) => tone(WOOD, 0.72 - (y - 124) / 16 + grain(x, y), x, y)), C("#140606"), true);
    for (const x of [30, 134]) {
      part(() => { poly([[x - 8, 133], [x + 8, 133], [x + 16, 147], [x + 8, 147], [x + 4, 142], [x - 4, 142], [x - 8, 147], [x - 16, 147]], WOOD, grain); }, C("#140606"), true);
    }
    // 弓なりの笠木
    part(() => {
      const top = spline([[14, 30], [26, 27], [54, 19], [82, 17], [110, 19], [138, 27], [150, 30]], 6);
      const bot = spline([[148, 39], [128, 37], [106, 31], [82, 30], [58, 31], [36, 37], [16, 39]], 6);
      poly(top.concat(bot), (x, y) => tone(WOOD, 0.82 - (y - 17 - Math.pow((x - 82) / 68, 2) * 13) / 17 + grain(x, y), x, y));
    }, C("#140606"), true);
    curve([[20, 30], [54, 21], [82, 19], [110, 21], [144, 30]], WOOD[11]);
    for (const x of [15, 149]) {
      part(() => ell(x, 34, 6, 7, GOLD), C("#3a1a04"), true);
      dot(x - 2, 31, 0xffffffff);
    }
    part(() => poly([[82, 18], [89, 24], [82, 30], [75, 24]], GOLD), C("#3a1a04"));
    ell(82, 24, 2, 2, LACQ[5]);
    for (const x of [55, 82, 109]) {
      curve([[x, 31], [x, 37], [x - 3, 40], [x - 5, 37]], GOLD[5], 2);
      dot(x, 32, GOLD[8]);
    }
  }
  function brush(hx, ang, len, r, body, hair, tip, f) {
    const s = Math.sin(ang), c = Math.cos(ang);
    const at = (d, o) => [hx + s * d + c * (o || 0), 39 + c * d - s * (o || 0)];
    part(() => { path([at(0, 0), at(7, -2.4), at(11, 0), at(7, 2.4), at(0, 0)], LACQ[6], 1); }, C("#2c040a"));
    part(() => { const p = at(11), q = at(15); cap(p[0], p[1], q[0], q[1], r * 0.7, r * 0.7, EBON); });
    part(() => { const p = at(15), q = at(len); cap(p[0], p[1], q[0], q[1], r, r, body); }, undefined, true);
    for (const d of [28, len * 0.66]) {
      const p = at(d, -r), q = at(d, r); line(p[0], p[1], q[0], q[1], body === BAMBOO ? BAMBOO[1] : GOLD[6], 2);
    }
    { const p = at(19, -r + 2), q = at(len - 5, -r + 2); line(p[0], p[1], q[0], q[1], body[body.length - 1]); }
    part(() => { const p = at(len + 1), q = at(len + 7); cap(p[0], p[1], q[0], q[1], r + 0.8, r + 0.8, GOLD); }, C("#3a1a04"), true);
    // 穂
    const L = 27 + r;
    const bend = Math.sin(f / 48 * TAU - 0.8 + hx) * 2;
    const hp = [at(len + 8, -r - 0.6), at(len + 14, -r - 2.4), at(len + 8 + L * 0.66, -r * 0.6 + bend * 0.5), at(len + 8 + L, bend), at(len + 8 + L * 0.66, r * 0.7 + bend * 0.5), at(len + 14, r + 2.4), at(len + 8, r + 0.6)];
    const tipFrom = len + 8 + L * 0.52;
    part(() => poly(spline(hp, 5), (x, y) => {
      const d = (x - hx) * s + (y - 39) * c, o = (x - hx) * c - (y - 39) * s;
      const strand = (noise(o * 1.6, d * 0.12) - 0.5) * 0.5;
      const t = 0.66 - o / (r * 4) + strand;
      return d + noise(o * 2, hx) * 6 > tipFrom ? tone(tip, t, x, y) : tone(hair, t, x, y);
    }), C("#1c0c10"), true);
  }
  function breeze(f, y, off) {
    const t = ((f + off) % 48) / 48;
    const x = 2 + t * 112;
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const px = x + i * 1.3;
      if (px > 14 && px < 150) pts.push([px, y + Math.sin(i * 0.3 + t * TAU) * 3]);
    }
    if (pts.length > 2) path(pts, C("#7cc0e0"));
  }
  function scene(f, a) {
    still("frame", frame);
    brush(55, Math.sin(a) * 0.11, 62, 4.6, BAMBOO, HAIR, INK, f);
    brush(82, Math.sin(a - 1.3) * 0.11, 68, 5.4, LACQ, HAIR, BROWN, f);
    brush(109, Math.sin(a - 2.6) * 0.11, 58, 4.2, EBON, BROWN, INK, f);
    breeze(f, 62, 0);
    breeze(f, 98, 24);
    twinkle(f, 6, 30, 46, 5, C("#ffd040"), C("#7a4c08"));
    twinkle(f, 28, 134, 124, 5, C("#ffd040"), C("#7a4c08"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_fude_hanger_stand_hi;
},
function(){
const iron_firewood_ring_rack_hi = (() => {
  // 薪を丸く積む黒い鉄輪の薪置き棚　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const IRON = R("08060e 16131e 28242f 3e3a4a 5c586c 86829a c0bcd4");
  const WOOD = R("5c2a0e 8a4616 b46a24 d49038 ecb458 fad484 ffecb4");
  const BARK = R("1c0c0a 341a10 502a18 6e3c20 8e542c");
  const CX = 82, CY = 77;
  // x, y, 半径, 割れ方(0=丸太, 1〜=割り薪の向き)
  const LOGS = [
    [60, 36, 11, 0], [84, 32, 12, 2], [107, 38, 11, 0], [44, 54, 12, 3], [68, 54, 13, 0], [94, 52, 13, 0], [119, 57, 11, 1],
    [33, 76, 10, 0], [54, 74, 12, 0], [81, 73, 14, 4], [108, 76, 13, 0], [130, 79, 10, 2], [42, 96, 12, 1], [66, 95, 13, 0],
    [95, 96, 13, 0], [119, 98, 12, 3], [58, 116, 12, 0], [82, 117, 13, 2], [106, 117, 12, 0], [80, 52, 5, 0], [56, 56, 4, 0]
  ];

  function log(l, i) {
    const [x, y, r, cut] = l;
    const pts = [];
    if (cut) {
      const base = cut * 1.57 + i * 0.3;
      pts.push([x + Math.cos(base) * r * 0.5, y + Math.sin(base) * r * 0.5]);
      for (let k = 0; k <= 8; k++) {
        const t = base + 0.75 + k * (TAU - 1.5) / 8;
        pts.push([x + Math.cos(t) * r * 1.06, y + Math.sin(t) * r * 1.06]);
      }
    } else {
      for (let k = 0; k < 14; k++) {
        const t = k * TAU / 14, q = r * (0.95 + hash(i, k) * 0.12);
        pts.push([x + Math.cos(t) * q, y + Math.sin(t) * q]);
      }
    }
    part(() => poly(pts, BARK, (px, py) => (noise(px * 0.8, py * 0.8) - 0.5) * 0.4), C("#120604"), true);
    const inner = pts.map(p => [x + (p[0] - x) * 0.8, y + (p[1] - y) * 0.8]);
    const ox = (hash(i, 3) - 0.5) * r * 0.35, oy = (hash(3, i) - 0.5) * r * 0.35;
    poly(inner, (px, py) => {
      const dx = px - x - ox, dy = py - y - oy;
      const d = Math.hypot(dx, dy) + noise(px * 0.25, py * 0.25) * 2.2;
      let t = 0.76 - (px - x + py - y) / (r * 5) + (hash(px, py) - 0.5) * 0.1;
      if (d % 3.6 < 1.05 && d > 2) t -= 0.28;
      if (d > r * 0.76) t += 0.08;
      return tone(WOOD, t, px, py);
    });
    ell(x + ox + 0.5, y + oy + 0.5, 1.6, 1.6, WOOD[1]);
    const t = hash(i, 9) * TAU;
    line(x + ox, y + oy, x + ox + Math.cos(t) * r * 0.62, y + oy + Math.sin(t) * r * 0.62, WOOD[2]);
    if (cut) line(pts[1][0], pts[1][1], pts[0][0], pts[0][1], WOOD[11]);
  }
  function rack() {
    // 奥の暗がりと薪
    ell(CX, CY, 63, 63, (x, y) => tone(BARK, 0.2 + noise(x * 0.2, y * 0.2) * 0.25, x, y));
    LOGS.forEach(log);
    part(() => {
      for (let y = 4; y < 150; y++) {
        for (let x = 10; x < 155; x++) {
          const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy);
          if (d < 60 || d > 70.3) continue;
          const u = (d - 65.2) / 5.2;
          const nx = dx / d * u, ny = dy / d * u;
          let t = 0.32 + (-0.6 * nx - 0.7 * ny) * 0.46 + (1 - u * u) * 0.18 + (hash(x >> 1, y >> 1) - 0.5) * 0.12;
          put(x, y, tone(IRON, t, x, y));
        }
      }
    }, C("#04020a"), true);
    for (let k = 0; k < 12; k++) {
      const t = k * TAU / 12 + 0.26, x = CX + Math.cos(t) * 65, y = CY + Math.sin(t) * 65;
      ell(x, y, 2.4, 2.4, IRON);
      dot(x - 1, y - 1, IRON[12]);
    }
    for (const s of [-1, 1]) {
      part(() => {
        const p = spline([[82 + s * 34, 134], [82 + s * 44, 142], [82 + s * 56, 147], [82 + s * 64, 144]], 6);
        for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 4.4, 4.4, IRON);
        cap(82 + s * 30, 148, 82 + s * 62, 148, 3, 3, IRON);
      }, C("#04020a"), true);
      curve([[82 + s * 36, 134], [82 + s * 45, 140], [82 + s * 56, 144]], IRON[9]);
    }
  }
  function scene(f, a) {
    still("rack", rack);
    // 暖炉の火の照り返し
    const flick = Math.sin(a * 3) * 0.06 + Math.sin(a * 7) * 0.035;
    const lx = 82 + Math.sin(a) * 40;
    for (let y = 40; y < 140; y++) {
      for (let x = 22; x < 143; x++) {
        const i = y * N + x, c = cur[i];
        const r = c & 255, b = c >> 16 & 255;
        if (r - b < 46) continue;
        const k = 1 - Math.hypot((x - lx) / 62, (y - 138) / 92);
        if (k <= 0) continue;
        const v = k * (0.62 + flick * 3);
        if (BY[((y & 3) << 2) | (x & 3)] < v * 1.5) cur[i] = mix(c, 0xff2c9cff, Math.min(0.5, v * 0.62));
      }
    }
    // 鉄輪を巡る光
    for (let k = -14; k <= 14; k++) {
      const t = a + k * 0.022, w = Math.abs(k) < 6 ? 2 : 1;
      box(CX + Math.cos(t) * 67 - 1, CY + Math.sin(t) * 67 - 1, w, w, Math.abs(k) < 7 ? C("#f4f0ff") : IRON[11]);
    }
    for (let k = 0; k < 7; k++) {
      const t = ((f + k * 13) % 48) / 48;
      const x = 36 + k * 15 + Math.sin(t * TAU + k) * 5, y = 142 - t * 62;
      if (t > 0.08 && t < 0.86) {
        part(() => { dot(x, y, C("#ffe878")); dot(x, y + 1, C("#ff9028")); if (t < 0.5) { dot(x + 1, y, C("#ffb438")); dot(x + 1, y + 1, C("#ff7018")); } }, C("#7a2004"));
      }
    }
    twinkle(f, 10, 37, 30, 7, C("#d8d4ff"), C("#3a3660"));
    twinkle(f, 34, 134, 115, 6, C("#d8d4ff"), C("#3a3660"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return iron_firewood_ring_rack_hi;
},
function(){
const digital_decibel_meter_hi = (() => {
  // 黒い風防球が付いた携帯騒音測定器　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const BODY = R("34384e 525872 767e9a 9ca6c0 c4ccde e4e9f4 ffffff");
  const DARK = R("06060e 12121e 222234 36364e 54546e");
  const FOAM = R("040408 0e0c16 1a1824 2c2a3a 444256 66647a");
  const LIME = [C("#1c4a20"), C("#3c9a28"), C("#80e030"), C("#c8ff58"), C("#f4ffc0")];
  const RED = R("6a0a14 b01c24 ee3c34 ff8c70");
  const BLUE = R("083c78 1464b4 2890e4 58c0ff b8ecff");
  const pore = (x, y) => {
    const h = hash(x >> 1, y >> 1);
    return h > 0.78 ? 0.3 : h < 0.24 ? -0.26 : (hash(x, y) - 0.5) * 0.12;
  };
  const brushed = (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.04;

  function device() {
    const out = spline([[58, 68], [68, 62], [96, 62], [106, 68], [109, 90], [104, 118], [103, 142], [96, 149], [68, 149], [61, 142], [60, 118], [55, 90], [58, 68]], 5);
    part(() => poly(out, (x, y) => {
      const u = (x - 82) / 28;
      return tone(BODY, 0.7 - u * 0.28 - u * u * 0.24 - (y - 62) / 420 + brushed(x, y), x, y);
    }), C("#1c1e34"), true);
    curve([[60, 72], [58, 90], [63, 118], [64, 142]], BODY[12], 2);
    curve([[104, 72], [105, 92], [100, 118], [99, 142]], BODY[2], 1);
    line(63, 127, 101, 127, BODY[2]); line(63, 128, 101, 128, BODY[11]);
    // 画面の枠
    part(() => poly([[62, 70], [102, 70], [102, 106], [62, 106]], DARK), C("#0a0a16"));
    box(64, 72, 37, 33, C("#0c2418"));
    for (let x = 66; x < 100; x += 4) for (let y = 74; y < 104; y += 4) dot(x, y, C("#163c24"));
    // ボタン
    for (const [x, ramp] of [[72, RED], [92, BLUE]]) {
      part(() => ell(x, 117, 7, 5.6, ramp), C("#14162a"), true);
      line(x - 4, 115, x - 1, 113, 0xffffffff);
    }
    for (let k = 0; k < 3; k++) part(() => ell(72 + k * 10, 136, 3.4, 2.6, DARK), C("#1c1e34"));
    for (let y = 141; y < 147; y += 2) line(74, y, 90, y, BODY[3]);
    // 首
    part(() => { box(76, 54, 13, 10, (x, y) => tone(BODY, 0.9 - Math.abs(x - 80) / 11, x, y)); box(73, 59, 19, 4, (x, y) => tone(BODY, 0.82 - (x - 73) / 30, x, y)); }, C("#1c1e34"), true);
    line(76, 56, 88, 56, BODY[3]);
  }
  function ball() {
    part(() => ell(82, 33, 25, 25, FOAM, 0, pore), C("#000004"));
    for (let i = 0; i < 90; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 90) * 25.6;
      const x = 82 + Math.cos(a) * r, y = 33 + Math.sin(a) * r;
      if (r > 22) dot(x, y, FOAM[(Math.cos(a) + Math.sin(a) < 0) ? 7 : 1]);
    }
    curve([[64, 30], [68, 19], [78, 13]], FOAM[9], 2);
    dot(70, 20, FOAM[10]); dot(71, 19, FOAM[10]);
  }
  function screenBars(f, a) {
    for (let k = 0; k < 7; k++) {
      const v = 0.52 + 0.3 * Math.sin(a * 2 + k * 1.1) + 0.18 * Math.sin(a * 5 - k * 2.3);
      const n = Math.max(1, Math.min(9, Math.round(v * 9)));
      for (let j = 0; j < n; j++) {
        const y = 101 - j * 3, x = 66 + k * 5;
        const hot = j >= 7;
        box(x, y, 4, 2, hot ? C("#ffb028") : LIME[j > 4 ? 3 : 2]);
        dot(x, y, hot ? C("#fff0a0") : LIME[4]);
      }
    }
    const peak = 76 + Math.round((Math.sin(a * 2) + 1) * 2);
    box(66, peak - 2, 34, 1, LIME[1]);
    line(65, 82, 72, 73, C("#2c6a48"));
  }
  function ripple(f, side, k) {
    const t = ((f + k * 16) % 48) / 48;
    const r = 32 + t * 30;
    const span = 0.62 * (1 - t * 0.35);
    const pts = [];
    for (let i = -10; i <= 10; i++) {
      const g = i / 10 * span;
      pts.push([82 + side * Math.cos(g) * r, 34 + Math.sin(g) * r]);
    }
    const w = t < 0.35 ? 4 : t < 0.7 ? 3 : 2;
    part(() => path(pts, BLUE[t < 0.35 ? 4 : t < 0.7 ? 6 : 8], w), C(t < 0.7 ? "#083c78" : "#4890c8"));
    path(pts.slice(5, 16), BLUE[t < 0.6 ? 8 : 7]);
  }
  function scene(f, a) {
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) ripple(f, s, k);
    still("device", device);
    still("ball", ball);
    screenBars(f, a);
    const on = f % 24 < 14;
    ell(99, 134, 2.2, 2.2, on ? C("#80ff70") : C("#2c6a30"));
    if (on) dot(98, 133, 0xffffffff);
    twinkle(f, 14, 63, 68, 5, C("#b8ecff"), C("#1464b4"));
    twinkle(f, 38, 104, 122, 4, C("#b8ecff"), C("#1464b4"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return digital_decibel_meter_hi;
},
function(){
const plaza_kinetic_wind_pillar_hi = (() => {
  // 風で二重の銀輪が回る広場の風彫刻柱　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const STEEL = R("262c4a 464e70 6e789a 9aa6c4 c8d4ea ecf4ff ffffff");
  const STONE = R("5c4c54 80706e a49488 c6b8a6 e2d8c4 faf4e4");
  const GOLD = R("6a3c04 a86c08 e4a418 ffd444 fff6b0");
  const CY = 62;
  const stone = (x, y) => (noise(x * 0.2, y * 0.25) - 0.5) * 0.22 + (hash(x, y) > 0.9 ? -0.18 : hash(x, y) < 0.06 ? 0.18 : 0);

  function drumStone(x, y, rx, ry, h) {
    part(() => {
      ell(x, y + h, rx, ry, STONE, 0, stone);
      box(x - rx, y, rx * 2 + 1, h, (px, py) => tone(STONE, 0.72 - (px - x) / (rx * 2.6) - Math.pow((px - x) / rx, 2) * 0.22 + stone(px, py), px, py));
    }, C("#2c1c28"), true);
    part(() => ell(x, y, rx, ry, (px, py, u, v) => tone(STONE, 0.88 - u * 0.12 - v * 0.14 + stone(px, py) * 0.7, px, py)), C("#6a5860"));
  }
  function base() {
    drumStone(82, 138, 36, 7, 7);
    drumStone(82, 128, 27, 6, 8);
    drumStone(82, 120, 18, 4, 6);
    for (let x = 60; x < 108; x += 12) line(x, 137 + (x === 84 ? 1 : 0), x, 141, STONE[2]);
    part(() => box(77, 62, 11, 58, (x, y) => tone(STEEL, 0.94 - Math.abs(x - 80) / 8.6 + (noise(x, y * 0.08) - 0.5) * 0.12, x, y)), C("#161a34"), true);
    for (const y of [112, 118]) part(() => box(75, y, 15, 3, (x, py) => tone(GOLD, 0.9 - (x - 75) / 18, x, py)), C("#3a1a04"));
  }
  function ring(r0, r1) {
    part(() => {
      for (let y = Math.floor(CY - r1); y <= CY + r1; y++) {
        for (let x = Math.floor(82 - r1); x <= 82 + r1; x++) {
          const dx = x - 82, dy = y - CY, d = Math.hypot(dx, dy);
          if (d < r0 || d > r1 + 0.3) continue;
          const u = (d - (r0 + r1) / 2) / ((r1 - r0) / 2 + 0.3);
          const nx = dx / d * u, ny = dy / d * u;
          put(x, y, tone(STEEL, 0.6 + (-0.55 * nx - 0.65 * ny) * 0.5 + (1 - u * u) * 0.14 - (dx + dy) / (r1 * 8), x, y));
        }
      }
    }, C("#161a34"), true);
  }
  function outer(turn) {
    for (let k = 0; k < 6; k++) {
      const t = k * TAU / 6 + turn;
      const P = (r, g) => [82 + Math.cos(t + g) * r, CY + Math.sin(t + g) * r];
      // 風受けの羽根
      part(() => poly(spline([P(48, -0.06), P(53, 0.04), P(53, 0.22), P(51, 0.4), P(50, 0.24), P(48, 0.14), P(48, -0.06)], 4), STEEL), C("#161a34"), true);
      const a = P(50, 0.02), b = P(52, 0.24);
      line(a[0], a[1], b[0], b[1], 0xffffffff);
      part(() => { const p = P(34, 0), q = P(45, 0.16); line(p[0], p[1], q[0], q[1], STEEL[7], 2); }, C("#161a34"));
    }
    ring(43, 49);
    for (let k = 0; k < 6; k++) {
      const t = k * TAU / 6 + turn + 0.16, x = 82 + Math.cos(t) * 46, y = CY + Math.sin(t) * 46;
      part(() => ell(x, y, 3.8, 3.8, GOLD), C("#3a1a04"));
      dot(x - 1, y - 1, 0xffffffff);
      for (let j = 1; j < 4; j++) {
        const g = t + j * TAU / 24;
        dot(82 + Math.cos(g) * 46, CY + Math.sin(g) * 46, STEEL[2]);
      }
    }
  }
  function inner(turn) {
    for (let k = 0; k < 4; k++) {
      const t = k * TAU / 4 + turn;
      part(() => {
        const pts = [];
        for (let i = 0; i <= 8; i++) {
          const r = 6 + i * 3, g = t - Math.sin(i / 8 * Math.PI) * 0.34;
          pts.push([82 + Math.cos(g) * r, CY + Math.sin(g) * r]);
        }
        path(pts, STEEL[9], 3);
      }, C("#161a34"), true);
    }
    ring(27, 33);
    for (let k = 0; k < 4; k++) {
      const t = k * TAU / 4 + turn + TAU / 8, x = 82 + Math.cos(t) * 30, y = CY + Math.sin(t) * 30;
      part(() => ell(x, y, 3.2, 3.2, GOLD), C("#3a1a04"));
      dot(x - 1, y - 1, 0xffffffff);
    }
  }
  function gust(f, y, side, off) {
    const t = ((f + off) % 24) / 24;
    const x0 = side < 0 ? 14 + t * 8 : 128 + t * 8;
    const pts = [];
    for (let i = 0; i <= 14; i++) pts.push([x0 + i * (0.5 + 0.7 * Math.sin(t * Math.PI)), y + Math.sin(i * 0.4) * 2]);
    const e = pts[pts.length - 1];
    pts.push([e[0] + 2, e[1] - 2], [e[0] + 1, e[1] - 5], [e[0] - 2, e[1] - 4]);
    path(pts, C("#58b4e8"), 2);
    path(pts.slice(3, 10), C("#c4ecff"));
  }
  function scene(f, a) {
    still("base", base);
    outer(f / 48 * TAU / 3);
    inner(-f / 48 * TAU / 4);
    part(() => ell(82, CY, 9, 9, STEEL), C("#161a34"), true);
    part(() => ell(82, CY, 4.6, 4.6, GOLD), C("#3a1a04"));
    dot(80, CY - 2, 0xffffffff); dot(81, CY - 2, 0xffffffff);
    part(() => ell(82, 11, 3.4, 3.4, GOLD), C("#3a1a04"));
    gust(f, 96, -1, 0);
    gust(f, 114, 1, 12);
    gust(f, 26, -1, 12);
    gust(f, 100, 1, 0);
    // 太陽光の反射
    const g = a - 2.4;
    spark(82 + Math.cos(g) * 46, CY + Math.sin(g) * 46, 4 + 6 * Math.max(0, Math.sin(a * 2)), C("#ffe680"), C("#8a5a08"));
    twinkle(f, 30, 138, 34, 6, C("#ffe680"), C("#8a5a08"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return plaza_kinetic_wind_pillar_hi;
},
function(){
const snell_laser_water_tank_hi = (() => {
  // 水面で赤光線が折れ曲がる屈折水槽　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const WATER = R("06386c 0c5ea0 1488cc 30b0e8 64d4f8 a4ecff e0fcff");
  const GLASS = R("4a6c98 7498c0 a4c4e0 d0e8f8 f4fcff ffffff");
  const METAL = R("14141e 2a2a3c 464660 6c6c8a a0a0bc dcdcec");
  const HIT = [76, 92], START = [34, 45], END = [108, 141];
  const FRAME = C("#1c3460");

  function back() {
    // 奥の面と側面
    part(() => poly([[30, 52], [46, 40], [142, 40], [142, 134], [126, 146], [30, 146]], GLASS), FRAME, true);
    poly([[46, 42], [140, 42], [140, 84], [46, 84]], R("b8d4ec cce4f4 e0f2fc f0faff"));
    poly([[127, 57], [140, 46], [140, 84], [127, 93]], R("88b0d4 a4c8e4 c0ddf0"));
    // 水の体積
    poly([[32, 94], [126, 94], [126, 144], [32, 144]], (x, y) => tone(WATER, 0.76 - (y - 94) / 80 - Math.pow((x - 72) / 100, 2) + (noise(x * 0.07, y * 0.16) - 0.5) * 0.16, x, y));
    poly([[127, 94], [140, 84], [140, 133], [127, 144]], (x, y) => tone(WATER, 0.42 - (y - 84) / 160, x, y));
    poly([[32, 93], [48, 83], [140, 83], [126, 93]], (x, y) => tone(WATER, 0.86 - (y - 83) / 36 + (noise(x * 0.12, y * 0.5) - 0.5) * 0.2, x, y));
    line(47, 46, 47, 82, GLASS[4]); line(47, 82, 139, 82, GLASS[4]);
    for (let y = 56; y < 90; y += 8) { line(132, y - 2, 139, y - 8, GLASS[2]); }
  }
  function waves(f) {
    for (const [y, x0, x1, ph] of [[94, 33, 125, 0], [88, 42, 131, 2], [84, 50, 138, 4]]) {
      for (let x = x0; x <= x1; x++) {
        const s = Math.sin(x * 0.19 - f / 48 * TAU * 2 + ph);
        const yy = y + Math.round(s * 0.8);
        if (y === 94) { put(x, yy, WATER[11]); put(x, yy - 1, s > 0.55 ? 0xffffffff : WATER[10]); put(x, yy + 1, WATER[7]); }
        else if (s > 0.62) put(x, yy, WATER[12]);
      }
    }
    for (let k = 0; k < 14; k++) {
      const x = 36 + hash(k, 2) * 84 + Math.sin(f / 48 * TAU + k) * 3, y = 102 + hash(3, k) * 36;
      line(x, y, x + 4, y, WATER[8]);
    }
    for (let k = 0; k < 5; k++) {
      const t = ((f + k * 19) % 48) / 48;
      const x = 40 + k * 7 + Math.sin(t * TAU * 2) * 1.6, y = 141 - t * 42;
      ell(x, y, 1.8, 1.8, WATER[11]); dot(x, y, WATER[5]);
    }
  }
  function front() {
    line(30, 53, 30, 145, FRAME); line(31, 53, 31, 145, GLASS[9]);
    line(127, 53, 127, 145, GLASS[8]); line(128, 53, 128, 144, FRAME);
    part(() => { line(30, 52, 126, 52, GLASS[9], 2); line(126, 52, 142, 40, GLASS[7], 2); line(30, 52, 46, 40, GLASS[9], 2); line(46, 40, 141, 40, GLASS[5], 2); }, FRAME);
    part(() => { box(29, 144, 100, 4, (x, y) => tone(GLASS, 0.7 - (y - 144) * 0.14, x, y)); line(128, 145, 141, 134, GLASS[4], 3); }, FRAME);
    for (let y = 58; y < 84; y++) { put(36, y, 0xffffffff); put(37, y, 0xffffffff); if (y < 72) put(41, y, 0xffffffff); }
    for (let y = 100; y < 128; y++) put(36, y, WATER[11]);
  }
  function emitter() {
    part(() => cap(17, 24, 33, 43, 9, 9, METAL), C("#08081a"), true);
    for (let k = 0; k < 3; k++) line(18 + k * 4, 36 + k * 4.6 - 6, 27 + k * 4, 36 + k * 4.6 - 13, METAL[1], 2);
    line(14, 20, 28, 37, METAL[10], 2);
    part(() => cap(31, 41, 35, 46, 6.4, 6, R("6a3c04 a86c08 e4a418 ffd444 fff6b0")), C("#3a1a04"), true);
    part(() => cap(14, 20, 16, 22, 9.4, 9.4, METAL), C("#08081a"));
    ell(22, 25, 2.6, 2.6, C("#ff3040")); dot(21, 24, 0xffffffff);
  }
  function beam(a, b, f) {
    const pulse = f % 6 < 3 ? 1 : 0;
    line(a[0], a[1], b[0], b[1], C("#b00828"), 5 + pulse);
    line(a[0], a[1], b[0], b[1], C("#ff2840"), 3);
    line(a[0], a[1], b[0], b[1], C("#ffc0b8"), 1);
  }
  function arc(cx, cy, r, a0, a1, c) {
    const pts = [];
    for (let i = 0; i <= 12; i++) { const t = a0 + (a1 - a0) * i / 12; pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); }
    path(pts, c);
  }
  function scene(f, a) {
    still("back", back);
    waves(f);
    // 法線と角度
    for (let y = 58; y < 134; y += 7) box(76, y, 1, 4, y < 92 ? C("#3c5888") : 0xffffffff);
    beam(START, HIT, f);
    beam(HIT, END, f);
    beam(HIT, [106, 63], 3);
    line(HIT[0] + 2, HIT[1] - 2, 106, 63, C("#ff8c98"), 3);
    arc(76, 92, 20, -Math.PI / 2 - 0.73, -Math.PI / 2, C("#e07010"));
    arc(76, 92, 19, -Math.PI / 2 - 0.73, -Math.PI / 2, C("#ffb428"));
    arc(76, 92, 24, Math.PI / 2 - 0.58, Math.PI / 2, C("#ffe458"));
    arc(76, 92, 25, Math.PI / 2 - 0.58, Math.PI / 2, C("#ffb428"));
    still("front", front);
    still("emitter", emitter);
    // 光の粒が光線を進む
    const L1 = Math.hypot(HIT[0] - START[0], HIT[1] - START[1]), L2 = Math.hypot(END[0] - HIT[0], END[1] - HIT[1]);
    for (let d = (f % 24) * 1.4; d < L1 + L2; d += 33.6) {
      const p = d < L1 ? [START[0] + (HIT[0] - START[0]) * d / L1, START[1] + (HIT[1] - START[1]) * d / L1]
        : [HIT[0] + (END[0] - HIT[0]) * (d - L1) / L2, HIT[1] + (END[1] - HIT[1]) * (d - L1) / L2];
      part(() => ell(p[0], p[1], 3, 3, C("#fff6d0")), C("#d0102c"));
      dot(p[0], p[1], 0xffffffff);
    }
    spark(HIT[0], HIT[1], 7 + 2.6 * Math.sin(a * 4), C("#ffb0b8"), C("#b00828"));
    for (let k = 0; k < 5; k++) {
      const t = ((f + k * 5) % 24) / 24, g = -0.4 - k * 0.58;
      dot(HIT[0] + Math.cos(g) * (6 + t * 12), HIT[1] + Math.sin(g) * (5 + t * 10), C("#ff5868"));
    }
    part(() => ell(END[0], END[1] + 1, 7 + Math.sin(a * 4), 2.6, C("#ff5060")), C("#b00828"));
    ell(END[0], END[1], 3, 1.2, C("#ffd8d0"));
    twinkle(f, 12, 134, 46, 6, C("#c4ecff"), C("#1c4a80"));
    twinkle(f, 34, 52, 128, 4, C("#c4ecff"), 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return snell_laser_water_tank_hi;
},
function(){
const glacier_moulin_shaft_hi = (() => {
  // 雪解け水が渦巻き落ちる氷河の竪穴　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const ICE = R("123c7c 2064a8 3c92cc 68bce4 a0dcf4 d0f0fc f4fdff");
  const SNOW = R("8cacd8 b8d0ee dcecfc f4faff ffffff");
  const HOLE = R("020616 061438 0c2864 164490 2268b8");
  const FLOW = R("0c4c94 1474c4 24a0e4 58ccf8 a8ecff f0feff");
  const HX = 82, HY = 74;
  const LINE = C("#0c2450");

  function block() {
    // 側面の氷壁
    const low = [[14, 72], [18, 108], [30, 128], [40, 122], [52, 142], [66, 133], [82, 148], [98, 135], [112, 143], [124, 122], [138, 126], [146, 104], [150, 72]];
    part(() => poly(low, (x, y) => {
      const col = Math.floor((x + noise(y * 0.08, 3) * 7) / 11);
      const fx = ((x + noise(y * 0.08, 3) * 7) / 11) - col;
      let t = 0.6 - (x - 82) / 230 - (y - 72) / 170 + (hash(col, 5) - 0.5) * 0.3 - fx * 0.18;
      if (fx < 0.14) t += 0.3;
      const band = y + Math.sin(x * 0.11) * 4;
      if (band % 17 < 2) t -= 0.16;
      if (band % 17 >= 2 && band % 17 < 3.2) t += 0.2;
      return tone(ICE, t, x, y);
    }), LINE);
    // 亀裂
    curve([[34, 98], [38, 108], [34, 116], [40, 122]], ICE[1]);
    curve([[118, 104], [114, 114], [119, 124], [116, 134]], ICE[1]);
    curve([[70, 108], [74, 118], [69, 128]], ICE[2]);
    // 奥の氷の峰
    for (const [x, y, w, h] of [[38, 54, 13, 34], [58, 43, 12, 26], [106, 45, 14, 38], [127, 57, 12, 27]]) {
      part(() => {
        poly([[x - w, y], [x - w * 0.3, y - h * 0.6], [x + w * 0.1, y - h], [x + w * 0.5, y - h * 0.45], [x + w, y]], ICE);
        poly([[x - w, y], [x - w * 0.3, y - h * 0.6], [x + w * 0.1, y - h], [x - w * 0.05, y - h * 0.4], [x - w * 0.15, y]], (px, py) => tone(SNOW, 0.95 - (py - y + h) / (h * 1.6), px, py));
      }, LINE, true);
      line(x + w * 0.1, y - h + 2, x - w * 0.05, y - h * 0.4, 0xffffffff);
    }
    // 上面の雪原
    part(() => ell(82, 72, 68, 33, (x, y, u, v) => {
      const d = u * u + v * v;
      return tone(SNOW, 0.82 - u * 0.2 - v * 0.14 + (noise(x * 0.09, y * 0.18) - 0.5) * 0.5 + (d > 0.86 ? 0.22 : 0), x, y);
    }), C("#3a64a0"));
    for (let i = 0; i < 44; i++) {
      const t = hash(i, 2) * TAU, r = 0.72 + hash(3, i) * 0.24;
      const x = 82 + Math.cos(t) * 66 * r, y = 72 + Math.sin(t) * 31 * r;
      line(x, y, x + 3, y, SNOW[1]); dot(x + 1, y - 1, 0xffffffff);
    }
    // つらら
    for (const [x, y, l] of [[24, 90, 12], [46, 100, 15], [61, 103, 9], [99, 104, 13], [115, 100, 9], [136, 91, 14], [83, 105, 7]]) {
      part(() => poly([[x - 3, y], [x + 4, y], [x, y + l]], ICE), LINE);
      line(x - 1, y + 1, x - 1, y + l - 4, ICE[12]);
    }
  }
  function river(f) {
    const path0 = spline([[52, 44], [58, 52], [45, 61], [46, 73], [55, 81]], 10);
    part(() => {
      for (let i = 0; i < path0.length; i++) {
        const u = i / (path0.length - 1);
        ell(path0[i][0], path0[i][1], 3 + u * 6.6, 2.4 + u * 4, FLOW[5]);
      }
    }, C("#2c6cac"));
    for (let i = 0; i < path0.length - 1; i++) {
      const s = ((i * 2 - f) % 12 + 12) % 12;
      const p = path0[i], u = i / path0.length;
      if (s < 4) line(p[0] - 1 - u * 3, p[1], p[0] + 1 + u * 2, p[1] + 1, FLOW[9]);
      else if (s < 6) dot(p[0] + u * 4, p[1] - 1, 0xffffffff);
    }
  }
  function hole(f) {
    const turn = f / 48 * TAU;
    part(() => ell(HX, HY, 42, 21, (x, y, u, v) => {
      const d = Math.hypot(u, v), t = Math.atan2(v, u);
      const s = Math.sin(t * 3 + d * 15 - turn * 3 + noise(x * 0.1, y * 0.1));
      let l = 0.42 + (1 - d) * -0.1 + s * 0.26 + (d - 0.75) * 0.5;
      if (s > 0.86) l += 0.3;
      return tone(FLOW, l, x, y);
    }), C("#0c3c74"));
    // 縦穴
    ell(HX, HY + 2, 27, 13.6, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      let l = d * d * 0.9 - 0.1 - v * 0.2;
      const fall = Math.floor((x - HX + 40) / 3);
      const s = ((y * 1.0 - f * 2 + hash(fall, 7) * 24) % 16 + 16) % 16;
      if (v < 0.12 && d > 0.34 && hash(fall, 1) > 0.35 && s < 7) return tone(FLOW, 0.4 + (d - 0.3) * 0.6 - s * 0.04, x, y);
      return tone(HOLE, l, x, y);
    });
    for (let x = HX - 26; x <= HX + 26; x++) {
      const u = (x - HX) / 27, y = Math.round(HY + 2 - Math.sqrt(1 - u * u) * 13.6);
      const s = ((x * 3 - f * 3) % 24 + 24) % 24;
      put(x, y, s < 14 ? 0xffffffff : FLOW[8]); put(x, y + 1, s < 8 ? FLOW[10] : FLOW[6]);
      const y2 = Math.round(HY + 2 + Math.sqrt(1 - u * u) * 13.6);
      put(x, y2, FLOW[9]); put(x, y2 + 1, FLOW[4]);
    }
    // 渦の筋
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = turn + k * TAU / 3 + i * 0.11, r = 1.5 - i * 0.031;
        pts.push([HX + Math.cos(t) * 27 * r, HY + 1 + Math.sin(t) * 13.6 * r]);
      }
      path(pts, FLOW[10], 1);
      const e = pts[0]; box(e[0] - 1, e[1] - 1, 2, 2, 0xffffffff);
    }
  }
  function mist(f) {
    for (let k = 0; k < 7; k++) {
      const t = ((f + k * 48 / 7) % 48) / 48;
      const x = HX - 18 + (k * 17) % 38 + Math.sin(t * TAU + k * 2) * 6;
      const y = HY + 4 - t * 44;
      const r = 7 * Math.sin(Math.PI * (0.06 + t * 0.88));
      if (r < 1.6) continue;
      part(() => {
        ell(x, y, r, r * 0.7, SNOW[7]);
        ell(x - r * 0.75, y + r * 0.25, r * 0.6, r * 0.45, SNOW[5]);
        ell(x + r * 0.7, y - r * 0.3, r * 0.55, r * 0.45, SNOW[8]);
      }, C("#6c94cc"));
    }
  }
  function scene(f) {
    still("block", block);
    river(f);
    hole(f);
    mist(f);
    twinkle(f, 0, 40, 23, 6, C("#a0dcf4"), C("#2064a8"));
    twinkle(f, 16, 130, 68, 5, C("#a0dcf4"), C("#2064a8"));
    twinkle(f, 32, 30, 116, 6, C("#e8fbff"), C("#123c7c"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glacier_moulin_shaft_hi;
},
function(){
const bg_wind_chime_corridor_hi = (() => {
  // 軒先に無数の硝子風鈴が揺れる夏回廊　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const RED = R("4a0810 7a1018 ac1c1c d83424 f45c38 ff9466");
  const WOOD = R("2c140c 4e2814 74421e 9c602c c4863e e6b066");
  const TILE = R("10202c 1c3440 2e4c56 47686e 6c8c8c 9cb8b0");
  const GOLD = R("6a4008 a87010 e0a820 ffd850 fff6b0");
  const GLASS = {
    r: R("8a0c24 d02838 ff6458 ffb4a0 fff0e8"), b: R("0c3c90 1c70d0 48acf8 a4dcff eefaff"),
    w: R("7ca0c4 a8c8e0 d4eaf6 f0faff ffffff"), g: R("0c6450 18a078 48d0a0 a4f0cc ecfff6")
  };
  const PAPER = { r: R("a0182c e04040 ff7a68 ffc0ac"), b: R("1c58a8 3490e0 70c4ff c4e8ff"), y: R("b87808 ecb018 ffd848 fff4b0"), w: R("9ca4c8 ccd4ec eef2fc ffffff"), g: R("147448 28ac68 64d890 c4f8d0") };
  const INK = C("#20101c");

  function hall() {
    // 回廊の床(奥行き)
    part(() => poly([[30, 108], [134, 108], [152, 148], [12, 148]], (x, y) => {
      const u = (x - 82) / (52 + (y - 108) * 0.45);
      const plank = ((u * 6.5 + 20) % 1);
      return tone(WOOD, 0.7 - (148 - y) / 110 - (plank < 0.11 ? 0.28 : 0) + (noise(x * 0.5, y * 0.08) - 0.5) * 0.2, x, y);
    }), INK);
    box(12, 148, 141, 4, (x, y) => tone(WOOD, 0.36 - (y - 148) * 0.1, x, y));
    // 欄干
    for (let x = 36; x < 132; x += 12) part(() => box(x, 90, 4, 20, (px, py) => tone(RED, 0.64 - (px - x) * 0.14, px, py)), INK);
    part(() => box(30, 88, 105, 5, (x, y) => tone(RED, 0.84 - (y - 88) * 0.14, x, y)), INK, true);
    part(() => box(30, 100, 105, 3, (x, y) => tone(RED, 0.68 - (y - 100) * 0.14, x, y)), INK);
    // 柱
    for (const [x, w, y1] of [[22, 11, 144], [132, 11, 144], [52, 5, 108], [107, 5, 108]]) {
      part(() => box(x, 36, w, y1 - 36, (px, py) => tone(RED, 0.82 - Math.abs((px - x) / w - 0.3) * 0.82 + (noise(px * 0.8, py * 0.06) - 0.5) * 0.12, px, py)), INK, true);
      if (w > 8) {
        part(() => box(x - 2, y1 - 3, w + 4, 7, (px, py) => tone(GOLD, 0.8 - (px - x) / 18, px, py)), INK);
        part(() => box(x - 1, 46, w + 2, 4, (px, py) => tone(GOLD, 0.82 - (px - x) / 16, px, py)), INK);
      }
    }
    // 瓦屋根
    part(() => {
      const top = spline([[13, 26], [26, 20], [43, 11], [82, 9], [121, 11], [138, 20], [151, 26]], 5);
      const bot = spline([[153, 33], [129, 31], [82, 29], [35, 31], [11, 33]], 5);
      poly(top.concat(bot), (x, y) => {
        const col = ((x - 82) * (1 - (31 - y) * 0.008) + 800) % 8;
        const row = (y + (col > 4 ? 1 : 0)) % 6;
        return tone(TILE, 0.68 - Math.abs(col - 2.5) * 0.13 - (row < 1 ? 0.24 : 0) + (31 - y) / 110, x, y);
      });
    }, INK);
    for (let x = 14; x < 152; x += 8) { ell(x, 31, 2.6, 2.6, TILE); dot(x, 31, TILE[1]); }
    part(() => { box(44, 7, 77, 5, (x, y) => tone(TILE, 0.82 - (y - 7) * 0.14, x, y)); ell(43, 10, 4, 5, GOLD); ell(121, 10, 4, 5, GOLD); }, INK);
    part(() => box(17, 35, 131, 7, (x, y) => tone(WOOD, 0.74 - (y - 35) * 0.09 + (noise(x * 0.1, y * 0.9) - 0.5) * 0.24, x, y)), INK, true);
    for (let x = 22; x < 146; x += 10) box(x, 37, 3, 3, GOLD[5]);
  }
  function chime(x, y, s, glass, paper, ph, a, motif) {
    const th = Math.sin(a * 2 - ph) * 0.16;
    const bx = x + Math.sin(th) * 10, by = y + Math.cos(th) * 10;
    line(x, 42, bx, by - 6 * s, C("#e8d8c0"));
    const sw = Math.sin(a * 2 - ph - 0.9) * 0.34 + Math.sin(a * 4 - ph) * 0.06;
    const sx = bx + Math.sin(sw) * 12 * s, sy = by + Math.cos(sw) * 12 * s;
    line(bx, by, sx, sy, C("#c8b8a8"));
    // 短冊
    const flip = Math.cos(a * 2 - ph * 1.7), w = (2.6 + Math.abs(flip) * 2.4) * s, L = 29 * s;
    const dx = Math.sin(sw * 1.1), dy = Math.cos(sw * 1.1);
    part(() => poly([[sx - w, sy], [sx + w, sy], [sx + dx * L + w, sy + dy * L + flip * 2], [sx + dx * L - w, sy + dy * L - flip * 2]], (px, py) => {
      const u = (px - sx - dx * (py - sy)) / w;
      return tone(PAPER[paper], 0.66 - u * 0.24 + flip * 0.1 + Math.sin((py - sy) * 0.22 - a * 4 + ph) * 0.2, px, py);
    }), INK, true);
    for (let k = 1; k < 4; k++) {
      const t = k * 0.2 + 0.08;
      box(sx + dx * L * t - 1, sy + dy * L * t, s > 0.9 ? 3 : 2, s > 0.9 ? 3 : 2, PAPER[paper][0]);
    }
    // 硝子の鐘
    part(() => {
      ell(bx, by - 1, 8.6 * s, 8 * s, GLASS[glass]);
      box(bx - 8 * s, by, 16 * s + 1, 3 * s, (px, py) => tone(GLASS[glass], 0.62 - (px - bx) / (22 * s), px, py));
    }, INK, true);
    line(bx - 8 * s, by + 3 * s, bx + 8 * s, by + 3 * s, GLASS[glass][7]);
    if (motif === 1) {
      for (let k = 0; k < 5; k++) dot(bx + 2 * s + Math.cos(k * TAU / 5) * 3 * s, by + Math.sin(k * TAU / 5) * 2.4 * s, 0xffffffff);
      dot(bx + 2 * s, by, C("#ffd850"));
    } else {
      curve([[bx - 5 * s, by + 1], [bx - 1, by - 1], [bx + 3 * s, by + 1], [bx + 7 * s, by - 1]], GLASS[glass][0]);
      ell(bx + 2 * s, by - 3 * s, 2, 1.4, C("#ff5040"));
    }
    box(bx - 5 * s, by - 5 * s, 2, 3, 0xffffffff);
    part(() => ell(bx, by - 8 * s, 2.4 * s, 1.8 * s, GOLD), INK);
  }
  function scene(f, a) {
    still("hall", hall);
    for (const [x, g, p, ph] of [[46, "w", "y", 3.6], [70, "r", "w", 4.7], [95, "g", "r", 5.6], [119, "b", "g", 0.4]]) chime(x, 45, 0.66, g, p, ph, a, 0);
    for (const [x, y, g, p, ph, m] of [[37, 63, "b", "w", 0, 0], [60, 69, "r", "b", 0.9, 1], [82, 62, "w", "r", 1.8, 0], [104, 70, "g", "y", 2.7, 1], [127, 63, "r", "w", 3.4, 0]]) chime(x, y, 1, g, p, ph, a, m);
    // 風と舞う葉
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 48) / 48;
      const x = 18 + t * 126, y = 56 + k * 22 + Math.sin(t * TAU + k) * 8;
      part(() => ell(x, y, 4, 2.2, R("1c5c24 34943c 68c850 b8f080"), t * TAU * 2 + k), C("#0c2c14"));
    }
    for (const [y, off] of [[84, 0], [122, 24]]) {
      const x = 14 + ((f + off) % 48) * 2.3;
      const pts = [];
      for (let i = 0; i < 14; i++) if (x + i * 2 < 150) pts.push([x + i * 2, y + Math.sin(i * 0.4) * 3]);
      if (pts.length > 2) path(pts, C("#d8f4ff"));
    }
    twinkle(f, 5, 56, 66, 5, C("#fff4a0"), 0);
    twinkle(f, 21, 128, 60, 5, C("#c4ecff"), 0);
    twinkle(f, 37, 80, 59, 5, C("#c4ecff"), 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_wind_chime_corridor_hi;
},
function(){
const medical_eye_shield_perforated_hi = (() => {
  // 術後の目を守る穴あき透明眼帯　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function rot(cx, cy, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const s = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, s); x < Math.min(N - 2, s + w + 4); x++) {
        if (x >= s + w && x < s + w + 2) continue;
        const i = y * N + x, c = cur[i];
        if (!c || (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 190) continue;
        if (test && !test(x, y)) continue;
        cur[i] = mix(c, 0xffffffff, k);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const PLA = R("5878a8 80a4cc a4c6e4 c4def2 deeefc f2f9ff ffffff");
  const EDGE = R("3c588c 6484b8 90b0d8 bcd6ee e8f4ff ffffff");
  const STRAP = R("7c84a8 a8b0cc d0d6e8 ecf0f8 ffffff");
  const LINE = C("#22305c");

  function shield(u, v) { return Math.pow(Math.abs(u), 2.15) + Math.pow(Math.abs(v), 2.15); }
  function shell() {
    const outline = (rx, ry, dy) => {
      const pts = [];
      for (let k = 0; k < 40; k++) {
        const t = k * TAU / 40;
        const c = Math.cos(t), s = Math.sin(t);
        const u = Math.sign(c) * Math.pow(Math.abs(c), 0.92) * rx, v = Math.sign(s) * Math.pow(Math.abs(s), 0.92) * ry * (1 + c * 0.06);
        const p = rot(82, 82 + dy, 82 + u, 82 + dy + v, -0.2);
        pts.push(p);
      }
      return pts;
    };
    part(() => poly(outline(56, 43, 4), EDGE), LINE);
    part(() => poly(outline(54, 41, 0), EDGE), C("#4c6a9c"), true);
    ell(82, 82, 48, 35, (x, y, u, v) => {
      const d = u * u + v * v;
      let t = 0.66 - u * 0.2 - v * 0.28 + Math.sqrt(Math.max(0, 1 - d)) * 0.16 - 0.04;
      if (d > 0.8 && u + v > 0.3) t += 0.24;
      if (d > 0.85 && u + v < -0.3) t -= 0.14;
      return tone(PLA, t, x, y);
    }, -0.2);
    // 通気穴(曲面に沿って端ほど細くなる)
    for (let row = -3; row <= 3; row++) {
      const n = row === 0 ? 4 : Math.abs(row) === 1 ? 4.5 : Math.abs(row) === 2 ? 3.5 : 2;
      for (let col = -n; col <= n; col++) {
        const su = col * 8.6, sv = row * 8.8;
        const u = su / 46, v = sv / 33;
        if (shield(u, v) > 0.82) continue;
        const p = rot(82, 82, 82 + su * (1 + (1 - u * u) * 0.04), 82 + sv, -0.2);
        const rx = 3.1 * Math.sqrt(1 - u * u * 0.6), ry = 3.1 * Math.sqrt(1 - v * v * 0.6);
        ell(p[0] + 0.6, p[1] + 0.8, rx + 0.6, ry + 0.6, PLA[11], -0.2);
        ell(p[0] - 0.3, p[1] - 0.3, rx, ry, PLA[1], -0.2);
        ell(p[0], p[1], rx - 0.9, ry - 0.9, C("#2c4478"), -0.2);
        dot(p[0] + 1, p[1] + 1, PLA[4]);
      }
    }
    curve([[38, 90], [42, 70], [58, 55], [80, 47]], 0xffffffff, 2);
    curve([[94, 116], [116, 103], [128, 86]], PLA[10], 2);
    for (const [x, y] of [[32, 92], [132, 72]]) {
      part(() => ell(x, y, 7, 8, EDGE, -0.2), LINE, true);
      ell(x, y, 3, 4, C("#2c4478"), -0.2);
      line(x - 4, y - 3, x - 2, y - 5, 0xffffffff);
    }
  }
  function strap(pts, r) {
    part(() => {
      const s = spline(pts, 10);
      for (let i = 1; i < s.length; i++) cap(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], r, r, STRAP);
    }, C("#4a5078"), true);
    const s = spline(pts, 10);
    for (let i = 2; i < s.length; i += 4) dot(s[i][0], s[i][1], STRAP[2]);
  }
  function scene(f, a) {
    const w = Math.sin(a) * 4, w2 = Math.sin(a - 1.4) * 5;
    // 左右の固定紐
    strap([[32, 92], [20, 82 + w * 0.3], [15 + w * 0.3, 64 + w], [20 + w, 44 + w * 0.5], [34 + w2, 33]], 2.4);
    strap([[32, 92], [22, 102 - w * 0.3], [15 + w2 * 0.3, 119], [23 + w2, 135], [38 + w, 142 + w * 0.3]], 2.4);
    strap([[132, 72], [144, 80 - w * 0.3], [149 - w2 * 0.3, 98 - w], [144 - w, 116], [132 - w2, 130]], 2.4);
    strap([[132, 72], [142, 62 + w * 0.3], [148 - w * 0.3, 45], [140 - w2, 29], [124 - w, 21 - w * 0.3]], 2.4);
    for (const [x, y] of [[34 + w2, 33], [38 + w, 142 + w * 0.3], [132 - w2, 130], [124 - w, 21 - w * 0.3]]) part(() => ell(x, y, 3.6, 3.6, STRAP), C("#4a5078"), true);
    still("shell", shell);
    // 曲面を通る白い光沢
    const t = f % 48;
    if (t < 30) gleam(46 + t * 6, 8, 0.72, (x, y) => {
      const p = rot(82, 82, x, y, 0.2);
      return shield((p[0] - 82) / 54, (p[1] - 82) / 41) < 0.96;
    });
    twinkle(f, 2, 54, 58, 8, C("#bce4ff"), C("#3c70b0"));
    twinkle(f, 26, 119, 98, 6, C("#bce4ff"), C("#3c70b0"));
    twinkle(f, 36, 82, 30, 6, C("#bce4ff"), C("#3c70b0"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_eye_shield_perforated_hi;
},
function(){
const human_intestinal_villi_hi = (() => {
  // 栄養を吸う小腸の柔らかな絨毛　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const FRONT = R("8c1c48 bc3460 e0567a f8808e ffa8a4 ffd0c4 fff0e4");
  const BACK = R("561034 7c1c46 a42e58 c4466c e06c84 f4949c");
  const SUB = R("7a2c50 a8486a d06c82 ec98a0 fcc4bc ffe4d4");
  const LINE = C("#3c0828");
  const cells = (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.14;

  function villus(x, y, h, r, ramp, sway, detail) {
    const spine = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      spine.push([x + sway * u * u, y - h * u]);
    }
    const rad = u => r * (1.08 - u * 0.2 + Math.sin(u * 9 + x) * 0.05);
    part(() => {
      const top = y - h;
      for (let py = Math.ceil(top - rad(1)); py <= y + 3; py++) {
        const u = Math.max(0, Math.min(1, (y - py) / h));
        const cx = x + sway * u * u;
        let w = rad(u), ny = 0;
        if (py < top) { ny = (py - top) / (w + 0.4); w *= Math.sqrt(Math.max(0, 1 - ny * ny)); }
        for (let px = Math.ceil(cx - w); px <= cx + w; px++) {
          const nx = (px - cx) / (w + 0.4) * Math.sqrt(1 - ny * ny);
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
          if (nx > 0.82) t += 0.12;
          t += (hash(px - Math.round(sway * u * u), py) - 0.5) * 0.09;
          put(px, py, tone(ramp, t, px, py));
        }
      }
    }, LINE, true);
    if (!detail) return;
    // 中心の乳び管と毛細血管
    const mid = o => spine.slice(0, 10).map((p, i) => [p[0] + o + Math.sin(i * 1.9 + x) * (o ? 1.2 : 0), p[1]]);
    path(mid(0), C("#d8f4b0"), 3);
    path(mid(0).slice(1), C("#f8ffe0"), 1);
    path(mid(-r * 0.48), C("#c81c40"), 1);
    path(mid(r * 0.48), C("#6454c0"), 1);
    const tip = spine[9];
    curve([[tip[0] - r * 0.48, tip[1]], [spine[10][0], spine[10][1] - 1], [tip[0] + r * 0.48, tip[1]]], C("#c81c40"));
    // 表面の上皮細胞
    for (let i = 1; i < 10; i++) {
      const p = spine[i], w = rad(i / 10);
      dot(p[0] - w + 1.4, p[1], ramp[ramp.length - 1]); dot(p[0] - w + 2.4, p[1] + 1, ramp[2]);
      dot(p[0] + w - 1.6, p[1] + 2, ramp[1]); dot(p[0] + w - 2.6, p[1] + 2, ramp[3]);
    }
    const e = spine[10];
    curve([[e[0] - r * 0.6, e[1] - r * 0.15], [e[0] - r * 0.3, e[1] - r * 0.66], [e[0] + r * 0.1, e[1] - r * 0.74]], 0xffffffff, 2);
  }
  function floor() {
    part(() => poly([[14, 126], [150, 126], [150, 146], [144, 151], [20, 151], [14, 146]], SUB, cells), LINE, true);
    for (let x = 16; x < 150; x += 7) {
      ell(x + 1, 129, 3, 3.4, FRONT);
      dot(x + 1, 130, C("#7c2c80"));
    }
    line(15, 134, 149, 134, SUB[2], 2);
    curve([[15, 142], [36, 137], [58, 143], [82, 138], [108, 144], [130, 137], [149, 141]], C("#8c0c2c"), 4);
    curve([[15, 141], [36, 136], [58, 142], [82, 137], [108, 143], [130, 136], [149, 140]], C("#ee4458"), 2);
    curve([[15, 146], [40, 148], [66, 140], [96, 148], [124, 143], [149, 147]], C("#2c2478"), 4);
    curve([[15, 145], [40, 147], [66, 139], [96, 147], [124, 142], [149, 146]], C("#7468d8"), 2);
  }
  function scene(f, a) {
    const sway = (x, k) => Math.sin(a - x * 0.055 + k) * 6;
    [[25, 70], [47, 90], [70, 76], [93, 96], [117, 82], [139, 68]].forEach(([x, h]) => villus(x, 122, h, 8.6, BACK, sway(x, -0.5), false));
    still("floor", floor);
    [[33, 74], [58, 98], [82, 80], [106, 104], [131, 76]].forEach(([x, h]) => villus(x, 127, h, 10.4, FRONT, sway(x, 0.2), true));
    for (const x of [20, 46, 70, 94, 119, 144]) villus(x, 129, 20 + (x % 3) * 4, 6.4, FRONT, sway(x, 1) * 0.5, false);
    // 吸収される栄養の粒
    const KIND = [R("8a5a04 d89408 ffc820 fff080"), R("0c6428 20a044 58d868 c0ffb0"), R("08487c 1484c8 40c0f8 c4f0ff")];
    for (let k = 0; k < 9; k++) {
      const t = ((f + k * 11) % 48) / 48;
      const x = 20 + k * 15.4 + Math.sin(t * TAU + k) * 5, y = 16 + t * 56 + (k % 3) * 7;
      const r = t < 0.8 ? 3.4 : 3.4 * (1 - t) * 5;
      if (r < 1) continue;
      part(() => ell(x, y, r, r, KIND[k % 3]), C("#2a1030"));
      dot(x - 1, y - 1, 0xffffffff);
    }
    twinkle(f, 7, 57, 34, 6, C("#ffe080"), C("#a04c10"));
    twinkle(f, 29, 119, 27, 6, C("#ffe080"), C("#a04c10"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return human_intestinal_villi_hi;
}
]);
