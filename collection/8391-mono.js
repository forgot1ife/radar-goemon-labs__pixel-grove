window.pixelBatch("8391-mono",[
function(){
const food_turkish_simit_ring_mono = (() => {
  // ごまのねじり輪パン　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  function bread() {
    const cx = 78, cy = 91, RX = 47, RY = 35;
    // 輪の下地
    area(8, 36, 148, 146, (x, y) => {
      const u = (x - cx) / (RX + 18), v = (y - cy) / (RY + 17);
      const i = (x - cx) / (RX - 19), j = (y - cy + 1) / (RY - 18);
      if (u * u + v * v > 1 || i * i + j * j < 1) return 0;
      return val(0.3, x, y, 0);
    }, 2);
    // ねじれた2本の生地を斜めの節で表す
    const n = 16;
    for (let k = 0; k < n; k++) {
      const a = -PI / 2 + k * PI * 2 / n;
      const x = cx + cos(a) * RX, y = cy + sin(a) * RY;
      const dir = Math.atan2(cos(a) * RY, -sin(a) * RX) + 0.72;
      const base = 0.62 - sin(a) * 0.12 - cos(a) * 0.1 + (k % 2 ? 0.1 : -0.08);
      ell(x, y, 18.5, 9, (p, q, l) => clamp(base + (l - 0.55) * 1.3), 2, dir);
      arc(x, y, 1, 1, 0, 1, "K", 1);
    }
    // ごま
    for (let i = 0; i < 92; i++) {
      const a = i * 2.39996, d = ((i * 37) % 23) / 23 - 0.5;
      const x = rnd(cx + cos(a) * (RX + d * 22)), y = rnd(cy + sin(a) * (RY + d * 19));
      const t = hash(i, 7) * PI, dx = cos(t), dy = sin(t);
      seg(x - dx * 1.5, y - dy * 1.5, x + dx * 1.5, y + dy * 1.5, "W", 2.6, 1);
    }
    // 中の穴の縁
    arc(cx, cy - 1, RX - 19, RY - 18, 0, PI * 2, "K", 3);
    arc(cx, cy - 1, RX - 21, RY - 20, PI * 0.1, PI * 0.9, "W", 1);
  }
  function scene(f, T) {
    layer("bread", bread);
    steam(46, 42, 30, f, 0);
    steam(78, 36, 26, f, 1);
    steam(112, 43, 31, f, 2);
    twinkle(f, 0, 40, 72, 7); twinkle(f, 12, 103, 61, 6); twinkle(f, 24, 118, 108, 7); twinkle(f, 36, 60, 121, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_turkish_simit_ring_mono;
},
function(){
const hockey_goal_horn_light_mono = (() => {
  // ホッケーのゴール灯　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  function body() {
    // 台座と本体
    rect(34, 90, 89, 19, (x, y) => (y < 93 ? "W" : y > 105 ? "K" : x < 46 ? 0.85 : x > 104 ? 0.3 : 0.6), 2);
    for (const x of [41, 115]) { ell(x, 99, 3.5, 3.5, "W", 1); seg(x - 2, 101, x + 2, 97, "K", 1); }
    rect(64, 108, 29, 9, (x, y) => (x < 70 ? "W" : hatch(x, y, 3, 2, 1, 0)), 2);
    poly([[63, 116], [94, 116], [116, 141], [41, 141]], (x, y, l) => (mod(x, 13) === 0 ? "K" : clamp(0.1 + l)), 2);
    ell(78, 138, 32, 7, [0.55, 1.1], 2);
    ell(78, 138, 24, 4.5, "K", 1);
    ell(78, 139, 13, 2.2, (x, y) => ((x + y) & 1 ? "K" : "W"), 0);
  }
  function guard() {
    // 保護格子
    const bar = (p) => { path(p, "K", 6); path(p, "W", 2); };
    bar(bez([37, 89], [34, 4], [122, 4], [119, 89], 30));
    bar(bez([78, 24], [78, 40], [78, 70], [78, 89]));
    bar(bez([78, 24], [50, 28], [54, 66], [55, 89]));
    bar(bez([78, 24], [106, 28], [102, 66], [101, 89]));
    bar([[40, 61], [56, 66], [78, 68], [100, 66], [116, 61]]);
    ell(78, 23, 9, 6, [0.35, 1], 2);
    rect(31, 84, 95, 8, (x, y) => (y < 87 ? "W" : hatch(x, y, 4, 2, 1, 1)), 2);
  }
  function scene(f, T) {
    const a = (f % 16) * PI / 8;
    // 回る光線
    for (let k = 0; k < 2; k++) {
      const t = a + k * PI, dx = cos(t), dy = sin(t) * 0.5 - 0.22;
      const x0 = 78 + dx * 48, y0 = 56 + dy * 48, x1 = 78 + dx * 61, y1 = 56 + dy * 61;
      const nx = -dy * 0.14, ny = dx * 0.14;
      for (const m of [-1, 0, 1]) seg(x0 + nx * m * 30, y0 + ny * m * 30, x1 + nx * m * 62, y1 + ny * m * 62, m ? "W" : "K", m ? 3 : 2, m ? 1.5 : 0);
    }
    layer("body", body);
    // 赤い丸ドーム
    area(38, 27, 118, 89, (x, y) => {
      const u = (x - 78) / 39, v = (y - 68) / 41;
      if (y > 68) { if (Math.abs(u) > 1) return 0; } else if (u * u + v * v > 1) return 0;
      let t = 0.24 - u * 0.12 - v * 0.08;
      const beam = Math.abs(x - (78 + cos(a) * 25));
      if (sin(a) > -0.25) {
        if (beam < 7) t = 1;
        else if (beam < 12) t = 0.75;
        else if (beam < 19) t = 0.5;
      } else if (Math.abs(x - (78 - cos(a) * 21)) < 5) t = 0.55;
      return val(t, x, y, 0);
    }, 2);
    if (sin(a) > -0.25) { const bx = 78 + cos(a) * 25; ell(bx, 62, 5, 11, "W", 1); seg(bx, 40, bx, 84, "W", 1); }
    arc(78, 68, 32, 34, PI * 1.06, PI * 1.36, "W", 3);
    layer("guard", guard);
    // 点滅ランプ
    for (let k = 0; k < 5; k++) ell(56 + k * 11, 99, 2.6, 2.6, mod(k + (f >> 2), 2) ? "W" : "K", 1);
    // ホーンの音線
    for (let k = 0; k < 2; k++) {
      const d = mod(f / 12 + k * 0.5, 1) * 14;
      for (const [c, s] of [[37, PI], [119, 0]]) arc(c, 132, 5 + d, 9 + d * 0.3, s - 0.75, s + 0.75, "K", 2.5);
    }
    twinkle(f, 6, 55, 43, 8); twinkle(f, 30, 106, 116, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hockey_goal_horn_light_mono;
},
function(){
const medieval_chaperon_hood_mono = (() => {
  // 中世の深紅頭巾　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  function roll() {
    // 肩のケープと刻み縁
    const cape = [[33, 58], [87, 58], [104, 96], [115, 108], [101, 105], [98, 125], [86, 112], [76, 135], [64, 114], [50, 132], [43, 111], [27, 124], [27, 105], [13, 108], [27, 90]];
    poly(cape, (x, y, l) => (hash(x, y) < 0.04 ? "W" : clamp((l - 0.25) * 0.9)), 2);
    for (const [a, b, c, d] of [[47, 76, 34, 108], [65, 82, 62, 112], [82, 78, 92, 108], [56, 80, 49, 122], [74, 82, 77, 124]]) { seg(a, b, c, d, "K", 3); seg(a + 3, b, c + 3, d, "W", 1); }
    // 縁の金糸
    path([[17, 105], [27, 101], [29, 116], [42, 104], [51, 122], [63, 106], [76, 126], [86, 105], [96, 117], [99, 98], [109, 103]], "K", 4);
    path([[17, 105], [27, 101], [29, 116], [42, 104], [51, 122], [63, 106], [76, 126], [86, 105], [96, 117], [99, 98], [109, 103]], (x, y) => ((x % 4) < 3 ? "W" : null), 2);
    // 顔の開口
    ell(59, 65, 27, 25, (x, y, l) => l * 0.45, 2);
    ell(59, 67, 19, 19, "K", 1);
    arc(59, 66, 23, 23, PI * 0.03, PI * 0.97, "W", 3);
  }
  function crown() {
    // 後ろの鶏冠布
    poly([[84, 14], [110, 17], [121, 35], [106, 29], [108, 49], [89, 37]], (x, y) => hatch(x, y, 4, 2, 1, -1), 2);
    ell(78, 24, 21, 13, (x, y, l) => clamp(l * 1.1), 2, 0.4);
    // 巻き輪（ねじり模様）
    for (let pass = 0; pass < 2; pass++) {
      for (let k = 0; k < 11; k++) {
        const a = (pass ? 0 : PI) + (pass ? k : k) * PI / 11 + PI / 22;
        const x = 61 + cos(a) * 38, y = 38 + sin(a) * 13;
        ell(x, y, 13, 9.5, (p, q, l) => clamp(l * 1.2 - 0.12 + (k % 2 ? 0.14 : -0.06)), 2, Math.atan2(cos(a) * 13, -sin(a) * 38) + 0.8);
      }
    }
    arc(61, 37, 20, 3.5, 0, PI * 2, "K", 3);
    // 飾り留め
    star(42, 48, 10, 7, 8, 0, "W", 2);
    ell(42, 48, 4.5, 4.5, "K", 1); dot(40, 46, 2); dot(41, 46, 2);
  }
  function scene(f, T) {
    layer("roll", roll);
    // 風になびく長い垂れ尾
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      pts.push([95 + t * 25 + sin(t * 4.5 - T * 2) * 10 * t, 40 + t * 82 - sin(t * PI) * 5 + cos(t * 4 - T * 2) * 4 * t]);
    }
    const L = [], R = [], mid = [];
    for (let i = 0; i <= 14; i++) {
      const p = pts[Math.max(0, i - 1)], q = pts[Math.min(14, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy) || 1;
      const w = 13 - i * 0.3 + sin(i * 0.8 - T * 2) * 2;
      L.push([pts[i][0] - dy / n * w, pts[i][1] + dx / n * w]);
      R.unshift([pts[i][0] + dy / n * w, pts[i][1] - dx / n * w]);
      mid.push([pts[i][0] - dy / n * w * 0.35, pts[i][1] + dx / n * w * 0.35]);
    }
    const e = pts[14], d = [e[0] - pts[13][0], e[1] - pts[13][1]], m = Math.hypot(d[0], d[1]), ux = d[0] / m, uy = d[1] / m;
    const P = (a, b) => [e[0] + ux * a - uy * b, e[1] + uy * a + ux * b];
    poly(L.concat([P(14, 9), P(5, 3), P(13, 0), P(5, -3), P(14, -9)], R), (x, y) => (mod(y + rnd(sin(x * 0.2 - T) * 3), 13) < 3 ? 0.65 : hash(x, y) < 0.03 ? "W" : 0.2), 2);
    path(mid, "W", 2);
    path(mid.map(q => [q[0] + 3, q[1]]), "K", 2);
    seg(P(-3, 10)[0], P(-3, 10)[1], P(-3, -10)[0], P(-3, -10)[1], "W", 3, 1);
    layer("crown", crown);
    twinkle(f, 8, 42, 48, 8); twinkle(f, 28, 67, 27, 6); twinkle(f, 40, 30, 134, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return medieval_chaperon_hood_mono;
},
function(){
const russian_mors_berry_cup_mono = (() => {
  // ベリーのモルス杯　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  function coaster() {
    ell(70, 130, 56, 11, (x, y) => (mod(x + rnd(sin(y * 0.7) * 3), 11) < 1 ? "K" : mod(y, 4) === 0 ? 0.45 : 0.8), 2);
    // 取っ手
    arc(108, 78, 25, 27, -PI * 0.55, PI * 0.55, "K", 14);
    arc(108, 78, 25, 27, -PI * 0.55, PI * 0.55, 0.75, 10);
    arc(108, 78, 27, 29, -PI * 0.45, PI * 0.25, "W", 3);
  }
  function berry(x, y, r) {
    ell(x, y, r, r, (p, q, l) => clamp((l - 0.35) * 1.5), 2);
    dot(x - r * 0.4, y - r * 0.4, 2); dot(x - r * 0.4 + 1, y - r * 0.4, 2); dot(x - r * 0.4, y - r * 0.4 + 1, 2);
    arc(x, y, r - 2, r - 2, PI * 0.15, PI * 0.6, "W", 1);
  }
  function ice(x, y, a, s) {
    const c = cos(a) * s, d = sin(a) * s;
    const P = [[x - c + d, y - d - c], [x + c + d, y + d - c], [x + c - d, y + d + c], [x - c - d, y - d + c]];
    poly(P, (p, q) => ((p + q) % 3 === 0 ? 0.5 : "W"), 2);
    path([P[0], [x - 1, y - 1], P[1]], "K", 1); seg(x - 1, y - 1, x - 1, y + s * 0.8, "K", 1);
  }
  let cupMask = null;
  function scene(f, T) {
    layer("coaster", coaster);
    const slosh = sin(T) * 4;
    const cup = [[25, 40], [113, 40], [113, 92], [106, 113], [95, 126], [82, 130], [56, 130], [43, 126], [32, 113], [25, 92]];
    poly(cup, (x, y) => (x < 34 ? 0.9 : x > 104 ? 0.65 : "W"), 2);
    if (!cupMask) {
      cupMask = new Uint8Array(N);
      for (let y = 46; y <= 126; y++) for (let x = 30; x <= 108; x++) cupMask[y * S + x] = inside(cup, x, y) && inside(cup, x - 5, y) && inside(cup, x + 5, y) && inside(cup, x, y + 4) ? 1 : 0;
    }
    const top = x => 56 + slosh * (x - 69) / 40 + sin(x * 0.13 + T * 2);
    area(30, 46, 108, 126, (x, y) => {
      if (!cupMask[y * S + x] || y < top(x)) return 0;
      if (y < top(x) + 4) return val(x < 69 ? 0.8 : 0.6, x, y, 0);
      const t = (x - 69) / 39;
      return val(t < -0.75 ? 0.6 : t > 0.6 ? 0.06 : clamp(0.32 - t * 0.2 - (y - 80) / 220), x, y, 0);
    }, 1);
    for (const [x, y, r] of [[48, 112, 9], [68, 117, 10], [89, 112, 9], [58, 99, 8], [78, 101, 8.5], [96, 96, 7], [44, 95, 6]]) berry(x, y, r);
    berry(82, 79 + rnd(sin(T + 2) * 5), 6.5);
    const ib = rnd(sin(T * 2) * 2);
    ice(50, 62 + ib, -0.3, 10); ice(77, 60 - ib, 0.35, 10);
    // 縁とガラスの反射
    arc(69, 40, 44, 6, 0, PI * 2, "K", 5);
    arc(69, 40, 44, 6, 0, PI * 2, "W", 2);
    seg(31, 50, 31, 92, "W", 3); seg(36, 52, 36, 72, "W", 1); seg(34, 102, 42, 116, "W", 2);
    // ストロー
    path([[88, 58], [112, 18]], "K", 10); path([[88, 58], [112, 18]], (x, y) => (mod(y, 9) < 4 ? "K" : "W"), 6);
    // ミントの葉
    for (const [x, y, a, r] of [[31, 32, -0.6, 14], [47, 25, 0.4, 12]]) {
      ell(x, y, r, r * 0.52, (p, q, l) => clamp(l * 0.9), 2, a);
      seg(x - cos(a) * r * 0.8, y - sin(a) * r * 0.8, x + cos(a) * r * 0.8, y + sin(a) * r * 0.8, "W", 1);
      for (const k of [-0.4, 0.2]) seg(x + cos(a) * r * k, y + sin(a) * r * k, x + cos(a - 0.7) * r * (k + 0.45), y + sin(a - 0.7) * r * (k + 0.45), "W", 1);
    }
    // 水滴
    for (const [x, y, p] of [[41, 74, 0], [99, 64, 16], [90, 90, 32], [37, 100, 40]]) {
      const t = mod(f + p, 48), yy = y + (t > 28 ? (t - 28) * 0.9 : 0);
      if (t < 42) { bead(x, yy, 1.8); dot(x, yy - 3, 2); }
    }
    twinkle(f, 6, 44, 52, 7); twinkle(f, 22, 104, 44, 6); twinkle(f, 36, 128, 112, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return russian_mors_berry_cup_mono;
},
function(){
const toy_pretend_postbox_mono = (() => {
  // おままごと郵便箱　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  const RED = (x, y) => (x < 45 ? 0.85 : x < 52 ? 0.95 : x < 62 ? 0.55 : x > 100 ? 0.12 : x > 90 ? 0.25 : 0.42);
  function heart(x, y, r, c) {
    ell(x - r * 0.5, y, r * 0.62, r * 0.62, c, 0); ell(x + r * 0.5, y, r * 0.62, r * 0.62, c, 0);
    poly([[x - r * 1.08, y + r * 0.2], [x + r * 1.08 + 1, y + r * 0.2], [x + 0.5, y + r * 1.4]], c, 0);
  }
  function letter(x, y, a) {
    const c = cos(a), s = sin(a), P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    poly([P(-14, -9), P(14, -9), P(14, 9), P(-14, 9)], "W", 2);
    path([P(-13, -8), P(0, 2), P(13, -8)], "K", 1.5);
    path([P(-13, 8), P(-4, 0)], (p, q) => ((p + q) & 1 ? "K" : null), 1); path([P(13, 8), P(4, 0)], (p, q) => ((p + q) & 1 ? "K" : null), 1);
    const h = P(0, 2); heart(h[0], h[1], 3.6, "K");
  }
  function box() {
    rect(46, 111, 64, 12, (x, y) => (y < 114 ? "W" : mod(x + rnd(sin(y) * 4), 12) < 2 ? "K" : 0.55), 2);
    rect(41, 53, 74, 59, RED, 2);
    area(38, 14, 118, 53, (x, y) => (Math.hypot((x - 78) / 40, (y - 53) / 35) <= 1 && y <= 53 ? val(RED, x, y, 0) : 0), 2);
    arc(78, 53, 33, 28, PI * 1.1, PI * 1.42, "W", 3);
    rect(33, 49, 90, 9, (x, y) => (y < 52 ? "W" : y > 55 ? "K" : hatch(x, y, 3, 1)), 2);
    ell(78, 17, 6, 5.5, [0.35, 1.1], 2);
    heart(78, 33, 6.5, "W");
    // 投函口
    rect(52, 63, 52, 14, (x, y) => (y < 65 ? "W" : hatch(x, y, 4, 2, 1, -1)), 2);
    rect(57, 68, 42, 5, "K", 1);
    // 名札
    rect(64, 85, 29, 20, "W", 2); rect(67, 88, 23, 14, (x, y) => ((x + y) % 5 === 0 ? "K" : "W"), 1);
    heart(78, 93, 5, "K");
    for (const [x, y] of [[47, 62], [108, 62], [47, 105], [108, 105]]) bead(x, y, 1.2);
  }
  function scene(f, T) {
    layer("box", box);
    const t = f % 48;
    // 投函口へ吸い込まれる封筒
    if (t < 30) {
      let x = 78, y = 56, lim = 200;
      if (t < 18) { const u = t / 18; x = 78 + (1 - u) * (1 - u) * 44; y = 56 - sin(u * PI) * 17 + (1 - u) * 16; }
      else { y = 56 + (t - 18) * 2.2; lim = 69; }
      area(x - 16, y - 12, x + 16, Math.min(y + 12, lim), (p, q) => {
        const u = p - rnd(x), v = q - rnd(y);
        if (Math.abs(u) > 14 || Math.abs(v) > 10) return 0;
        if (Math.abs(v - (2 - Math.abs(u) * 0.75)) < 0.8) return 1;
        return Math.hypot(u, v - 3) < 3.4 ? 1 : 2;
      }, 2);
    }
    const wave = t >= 28 ? sin((t - 28) * PI / 5) * (1 - (t - 28) / 20) : 0;
    // 旗
    const fx = 120 + wave * 4;
    cap(118, 90, fx, 46, 2.5, 2.5, "W", 2);
    poly([[fx, 30], [fx + 17, 33 + wave * 4], [fx + 17, 48 + wave * 4], [fx, 50]], (x, y) => hatch(x, y, 4, 2, 1, 1), 2);
    ell(117, 90, 5, 5, [0.3, 1], 2);
    letter(31, 126, -0.18); letter(123, 127, 0.15); letter(77, 132, 0);
    twinkle(f, 30, 57, 44, 7); twinkle(f, 40, 103, 82, 6); twinkle(f, 12, 26, 96, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_pretend_postbox_mono;
},
function(){
const porcelain_bird_trinket_box_mono = (() => {
  // 小鳥が蓋に乗る白磁の小物入れ　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  const PORC = (x, y) => (x < 40 ? 0.85 : x < 48 ? 1 : x < 90 ? 0.95 : x < 108 ? 0.75 : 0.5);
  function gold(x, y) { return mod(x, 14) < 3 ? "W" : mod(x, 14) < 6 ? 0.35 : 0.65; }
  function base() {
    for (const x of [44, 78, 112]) ell(x, 134, 8, 7, [0.2, 1], 2);
    // 丸い胴
    area(22, 100, 134, 137, (x, y) => (y >= 100 && Math.hypot((x - 78) / 55, (y - 100) / 34) <= 1 ? val((p, q) => clamp(PORC(p, q) - Math.max(0, q - 116) / 40), x, y, 0) : 0), 2);
    ell(78, 100, 55, 11, gold, 2);
    path(bez([34, 116], [44, 130], [54, 130], [60, 120]), "K", 3); path(bez([96, 120], [102, 130], [112, 130], [122, 116]), "K", 3);
    path(bez([34, 116], [44, 130], [54, 130], [60, 120]), "W", 1); path(bez([96, 120], [102, 130], [112, 130], [122, 116]), "W", 1);
    // 中央の花飾り
    for (let k = 0; k < 6; k++) { const a = k * PI / 3; ell(78 + cos(a) * 7, 120 + sin(a) * 6, 4.5, 4, 0.45, 1); }
    ell(78, 120, 4, 4, "W", 1); dot(78, 120, 1);
    for (const [x, a] of [[64, -0.5], [92, 0.5]]) ell(x, 123, 7, 3, (p, q) => hatch(p, q, 3, 2), 1, a);
  }
  function lid() {
    area(22, 68, 134, 100, (x, y) => {
      const u = (x - 78) / 55, v = (y - 92) / 23;
      if (y > 92 || u * u + v * v > 1) return 0;
      return val(PORC, x, y, 0);
    }, 2);
    arc(78, 92, 43, 16, PI * 1.08, PI * 1.92, "K", 3);
    arc(78, 92, 43, 16, PI * 1.08, PI * 1.92, (x, y) => (mod(x, 7) < 4 ? "W" : "K"), 1);
    rect(23, 91, 111, 6, gold, 2);
    seg(24, 92, 132, 92, "W", 1);
    ell(78, 69, 20, 5.5, [0.25, 1], 2);
  }
  function bird(f, T, y) {
    const hop = f % 24 < 4 ? -2 : 0, Y = y + hop;
    seg(73, 62 + y, 72, 68 + y, "K", 3); seg(85, 62 + y, 86, 68 + y, "K", 3);
    // 尾
    poly([[90, 46 + Y], [118, 31 + Y], [114, 42 + Y], [122, 47 + Y], [95, 58 + Y]], (p, q) => hatch(p, q, 3, 2, 1, 1), 2);
    seg(94, 49 + Y, 115, 36 + Y, "W", 1); seg(95, 53 + Y, 117, 46 + Y, "W", 1);
    ell(81, 50 + Y, 20, 16, (p, q, l) => clamp(l * 0.9), 2);
    ell(72, 55 + Y, 12, 9, (p, q, l) => 0.8 + l * 0.4, 1);
    ell(70, 32 + Y, 14.5, 14, (p, q, l) => clamp(l * 0.95 + 0.05), 2);
    poly([[58, 29 + Y], [43, 35 + Y], [58, 38 + Y]], "W", 2); seg(46, 35 + Y, 58, 34 + Y, "K", 1);
    const shut = f >= 36 && f < 40;
    if (shut) path([[61, 30 + Y], [65, 32 + Y], [69, 30 + Y]], "W", 2);
    else { ell(65, 30 + Y, 4.5, 4.5, "W", 0); ell(64.5, 30 + Y, 2.8, 3, "K", 0); dot(63, 29 + Y, 2); }
    ell(70, 39 + Y, 3, 2, (p, q) => ((p + q) & 1 ? "K" : "W"), 0);
    path([[68, 19 + Y], [72, 15 + Y], [75, 19 + Y], [80, 16 + Y]], "K", 3);
    // 翼
    const w = f % 24 < 8 ? -4 : 0;
    ell(88, 49 + Y + w, 14, 8.5, (p, q, l) => (mod(p + q * 2, 7) < 2 ? "W" : 0.15), 2, 0.4);
    path([[78, 45 + Y + w], [90, 47 + Y + w], [100, 55 + Y + w]], "W", 2);
  }
  function scene(f, T) {
    layer("base", base);
    const open = rnd(Math.max(0, sin(T)) * 7);
    if (open > 0) {
      // 中の黄金の光
      ell(78, 100 - open / 3, 49, 3 + open * 0.55, (x, y) => (Math.abs(x - 78) < 24 ? "W" : hash(x, y + f) < 0.65 ? "W" : "K"), 1);
      for (let k = 0; k < 9; k++) {
        const x = 38 + k * 10;
        if (open > 2) seg(x, 95, x + (k - 4) * 1.5, 93 - open, (p, q) => (mod(q + f, 4) < 3 ? "W" : "K"), 2, 1);
      }
    }
    layer("lid", lid, 0, -open);
    bird(f, T, -open + 1);
    if (open > 3) for (let k = 0; k < 5; k++) { const p = mod(f + k * 9, 24); bead(30 + k * 23 + (k === 2 ? 14 : 0), 98 - p * 0.9, p < 12 ? 1.3 : 0.6); }
    twinkle(f, 2, 37, 82, 7); twinkle(f, 18, 118, 112, 6); twinkle(f, 34, 34, 54, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcelain_bird_trinket_box_mono;
},
function(){
const raw_flax_linen_sheaf_mono = (() => {
  // 亜麻の繊維束　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  function scene(f, T) {
    const KY = 76;
    function fiber(k, top) {
      const u = (k - 7) / 7, pts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const wave = sin(T * 2 - t * 3.2 + k * 0.45) * 5 * t * t;
        const spread = u * (10 + t * t * (top ? 36 : 40) + sin(t * 2.4) * 7);
        const len = (top ? 62 : 66) - Math.abs(u) * 14 - ((k * 5) % 3) * 3;
        pts.push([78 + spread + wave + (top ? t * t * 7 : -t * t * 5), KY + (top ? -1 : 1) * t * len]);
      }
      return pts;
    }
    for (const top of [true, false]) {
      for (const k of [0, 14, 1, 13, 2, 12, 3, 11, 4, 10, 5, 9, 6, 8, 7]) {
        const p = fiber(k, top);
        const tone = k < 4 ? 0.95 : k < 8 ? 1 : k < 11 ? 0.75 : 0.5;
        path(p, "K", 7);
        path(p, tone, 4);
        if (k % 2) path(p.slice(1, 9).map(q => [q[0] + 1, q[1]]), (x, y) => (mod(y, 9) < 6 ? "K" : null), 1);
        if (top && k % 2 === 0) {
          const e = p[10];
          ell(e[0], e[1] - 1, 3.6, 4.6, (x, y, l) => clamp(l * 0.9), 2);
          seg(e[0], e[1] - 5, e[0], e[1] - 8, "K", 1);
        }
      }
    }
    // ねじった結び目と赤茶の紐
    layer("knot", () => {
      ell(78, KY, 20, 17, (x, y) => {
        const s = mod(x * 0.7 + y * 1.25, 9);
        if (s < 2) return "K";
        if (s < 4) return "W";
        return x > 86 ? 0.45 : 0.75;
      }, 2);
      poly([[56, 74], [100, 69], [101, 80], [57, 86]], (x, y) => (mod(x - y * 2, 9) < 3 ? "W" : "K"), 2);
    });
    const s = sin(T * 2) * 4;
    for (const [c, d, x, y] of [[[108, 85], [104 + s, 96], 107 + s, 106], [[118, 76], [117 + s, 84], 126 + s, 88]]) {
      const p = bez([96, 76], c, d, [x, y]);
      path(p, "K", 7); path(p, (q, r) => (mod(q + r, 5) < 2 ? "K" : "W"), 3);
      for (const m of [-3, 0, 3]) seg(x, y, x + m, y + 8, "K", 2);
    }
    ell(97, 76, 5, 6, [0.2, 1], 2);
    // そよ風
    for (let k = 0; k < 4; k++) {
      const p = mod(f + k * 12, 48);
      if (p < 26) {
        const x = 104 + p * 1.1, y = 24 + k * 31 + sin(p * 0.3) * 3;
        if (x < 132) path([[x, y], [x + 6, y - 2], [x + 12, y]], "K", 2);
      }
    }
    twinkle(f, 4, 60, 40, 7); twinkle(f, 20, 92, 114, 6); twinkle(f, 34, 71, 70, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_flax_linen_sheaf_mono;
},
function(){
const chinese_bianzhong_bells_mono = (() => {
  // 朱塗り枠の編鐘　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  function beam(y) {
    rect(22, y, 112, 11, (x, q) => (q < y + 3 ? "W" : q > y + 8 ? "K" : 0.3), 2);
    for (let x = 34; x < 126; x += 14) { path([[x - 4, y + 6], [x, y + 3], [x + 4, y + 6], [x, y + 9], [x - 4, y + 6]], "W", 1.5); }
  }
  function dragon(x, s, y) {
    const p = bez([x, y + 5], [x - s * 14, y + 4], [x - s * 10, y - 16], [x + s * 2, y - 13]);
    path(p, "K", 10); path(p, (a, b) => (mod(a + b, 4) < 2 ? "W" : 0.4), 6);
    ell(x + s * 4, y - 12, 7, 5.5, [0.4, 1.1], 2, s * 0.3);
    seg(x + s * 3, y - 17, x - s * 3, y - 23, "K", 4); seg(x + s * 3, y - 17, x - s * 3, y - 23, "W", 2);
    dot(x + s * 5, y - 13, 1); dot(x + s * 6, y - 13, 1);
    seg(x + s * 7, y - 9, x + s * 12, y - 10, "K", 2);
  }
  function frame3() {
    for (const x of [22, 126]) {
      rect(x, 26, 9, 106, (p, q) => (p < x + 3 ? "W" : p > x + 6 ? "K" : mod(q, 10) < 3 ? 0.7 : 0.25), 2);
      poly([[x - 9, 142], [x - 5, 130], [x + 13, 130], [x + 17, 142]], (p, q) => (q < 133 ? "W" : hatch(p, q, 4, 2, 1, p < x + 4 ? 1 : -1)), 2);
    }
    beam(26); beam(79);
    dragon(24, 1, 29); dragon(131, -1, 29);
    ell(78, 21, 10, 7, [0.2, 1.1], 2); ell(78, 21, 3, 3, "K", 0); dot(77, 20, 2);
  }
  function bell(x, y, w, h, sw) {
    const hw = w / 2, k = sw;
    seg(x, y - 8, x + k * 0.2, y, "K", 4); seg(x, y - 8, x + k * 0.2, y, "W", 2);
    const p = [[x - hw * 0.55, y + 3], [x - hw * 0.25, y], [x + hw * 0.25, y], [x + hw * 0.55, y + 3], [x + hw * 0.75 + k * 0.5, y + h * 0.6], [x + hw + k, y + h], [x + hw * 0.4 + k, y + h - 4], [x + k, y + h - 5], [x - hw * 0.4 + k, y + h - 4], [x - hw + k, y + h], [x - hw * 0.75 + k * 0.5, y + h * 0.6]];
    poly(p, (a, b) => {
      const u = (a - x - k * (b - y) / h) / hw;
      if (u < -0.55) return 0.55;
      if (u < -0.25) return "W";
      if (u < 0.3) return 0.6;
      return 0.2;
    }, 2);
    // 帯と乳（突起）
    seg(x - hw * 0.62 + k * 0.25, y + h * 0.3, x + hw * 0.62 + k * 0.25, y + h * 0.3, "K", 2);
    seg(x - hw * 0.8 + k * 0.7, y + h * 0.7, x + hw * 0.8 + k * 0.7, y + h * 0.7, "K", 2);
    for (const r of [0.45, 0.58]) for (const u of [-0.42, 0, 0.42]) bead(x + u * hw + k * r, y + h * r, 0.8);
  }
  function scene(f, T) {
    layer("frame", frame3);
    const list = [[46, 46, 17, 24], [77, 46, 20, 26], [109, 46, 22, 28], [46, 98, 22, 29], [77, 98, 24, 32], [110, 98, 26, 34]];
    list.forEach(([x, y, w, h], i) => {
      const t = mod(f - i * 8, 48);
      const sw = t < 16 ? sin(t * PI / 4) * 5 * (1 - t / 16) : 0;
      bell(x, y, w, h, sw);
      if (t < 12) {
        const d = t * 0.7;
        // 金の音輪
        for (const s of [0, PI]) arc(x + sw, y + h * 0.55, w / 2 + 1 + d * 0.5, h * 0.3 + d * 0.5, s - 0.6, s + 0.6, "W", t < 6 ? 2.5 : 1.5, 1.5);
      }
    });
    twinkle(f, 10, 27, 58, 6); twinkle(f, 34, 94, 29, 6); twinkle(f, 22, 131, 104, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinese_bianzhong_bells_mono;
},
function(){
const rattlesnake_tail_rattle_mono = (() => {
  // ガラガラヘビの尾　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  function scales(x, y) {
    const r = Math.floor(y / 6), u = mod(x + (r % 2) * 4, 8), v = mod(y, 6);
    if (v === 0 || (u === 0 && v < 4)) return "K";
    if (v === 1 || v === 2) return "W";
    return 0.45;
  }
  function skin() {
    const p = bez([23, 132], [52, 137], [58, 126], [57, 106], 14);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 6 + i * 0.75, 6.75 + i * 0.75, "K", 2);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 6 + i * 0.75, 6.75 + i * 0.75, scales, 0);
    for (const [x, y, r] of [[30, 132, 4], [44, 128, 7], [54, 116, 8]]) {
      poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], "K", 0);
      path([[x, y - r - 1], [x + r + 1, y], [x, y + r + 1], [x - r - 1, y], [x, y - r - 1]], "W", 2);
    }
    ell(59, 101, 17, 10, (x, y) => ((x + y * 2) % 5 < 2 ? "W" : "K"), 2, 0.72);
  }
  function scene(f, T) {
    layer("skin", skin);
    const shake = [0, 4, 0, -4][f % 4];
    const nodes = [[65, 94, 21], [73, 83.5, 19.5], [81, 74, 18], [89, 65, 16], [96.5, 56, 14.5], [103.5, 47.5, 13], [110, 40, 11], [116, 33, 9]];
    const pos = nodes.map((n, i) => {
      const s = shake * Math.pow((i + 1) / 8, 1.7) * 0.8;
      return [n[0] + rnd(s * 0.75), n[1] + rnd(s * 0.68), n[2]];
    });
    const a = 0.74, c = cos(a), d = sin(a);
    pos.forEach(([x, y, r], i) => {
      // くびれのある象牙色の節
      ell(x, y, r * 0.62, r, (p, q, l) => clamp(0.15 + l * 1.05 - (i === 0 ? 0.2 : 0)), 2, a);
      path([[x - c * 2 + d * (r - 2), y - d * 2 - c * (r - 2)], [x + c * 2, y + d * 2], [x - c * 2 - d * (r - 2), y - d * 2 + c * (r - 2)]], "K", 2);
      path([[x - c * 5 + d * (r - 4), y - d * 5 - c * (r - 4)], [x - c * 2.5, y - d * 2.5], [x - c * 5 - d * (r - 4), y - d * 5 + c * (r - 4)]], "W", 2);
    });
    const tip = pos[7];
    ell(tip[0] + 6, tip[1] - 6, 5.5, 5, [0.35, 1.1], 2);
    // 音の線
    for (let k = 0; k < 2; k++) {
      const q = mod(f + k * 6, 12) * 1.2;
      const x = tip[0], y = tip[1];
      arc(x, y, 15 + q * 0.6, 15 + q * 0.6, -PI * 0.97, -PI * 0.72, "K", 2.5);
      arc(x, y, 15 + q * 0.5, 15 + q * 0.5, 0, PI * 0.26, "K", 2.5);
    }
    const b = f % 2 * 2;
    seg(66 - b, 52, 77 - b, 41, "K", 3); seg(57 + b, 65, 51 + b, 72, "K", 3);
    seg(116 + b, 70, 127 + b, 60, "K", 3); seg(103 - b, 87, 111 - b, 81, "K", 3);
    for (let k = 0; k < 4; k++) {
      const t = mod(f + k * 6, 24);
      if (t < 14) bead(92 + k * 13 + t * 0.4, 112 + (k % 2) * 12 - t, t < 7 ? 1.6 : 0.8);
    }
    twinkle(f, 4, 62, 85, 7); twinkle(f, 28, 98, 49, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rattlesnake_tail_rattle_mono;
},
function(){
const rummikub_color_tile_rack_mono = (() => {
  // 色記号牌の木製スタンド　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  // 色は塗りパターンで表す（黒・横縞・網点・白抜き）
  const FILLS = ["K", (x, y) => ((y & 3) < 2 ? "K" : "W"), (x, y) => ((x + y) & 1 ? "K" : "W"), "W"];
  function mark(x, y, s, c) {
    const tone = FILLS[c];
    if (s === 0) ell(x, y, 7.5, 7.5, tone, 2);
    else if (s === 1) poly([[x, y - 8], [x + 9, y + 7], [x - 9, y + 7]], tone, 2);
    else if (s === 2) rect(x - 6, y - 6, 13, 13, tone, 2);
    else poly([[x, y - 9], [x + 8, y], [x, y + 9], [x - 8, y]], tone, 2);
  }
  function wood(tone) { return (x, y) => (mod(y + rnd(sin(x * 0.09) * 2.5), 6) === 0 && hash(x >> 4, y) < 0.8 ? "K" : tone); }
  function tile(x, y, s, c) {
    poly([[x + 2, y], [x + 22, y], [x + 24, y + 2], [x + 24, y + 35], [x, y + 35], [x, y + 2]], "W", 2);
    rect(x, y + 31, 25, 5, (p, q) => ((p + q) & 1 ? "K" : "W"), 0);
    seg(x + 1, y + 31, x + 23, y + 31, "K", 1);
    seg(x + 22, y + 3, x + 22, y + 29, (p, q) => ((q & 1) ? "K" : "W"), 2);
    mark(x + 12, y + 13, s, c);
    rect(x + 9, y + 25, 7, 3, FILLS[c] === "W" ? "K" : FILLS[c], 1);
  }
  function scene(f, T) {
    layer("back", () => {
      poly([[24, 30], [132, 30], [136, 80], [20, 80]], wood(0.62), 2);
      rect(24, 30, 109, 4, "W", 1);
    });
    const row = (y, list, start) => list.forEach(([s, c], i) => {
      const t = mod(f - (i + start) * 4, 48);
      const hop = t < 10 ? rnd(sin(t / 10 * PI) * 12) : 0;
      tile(24 + i * 28, y - hop, s, c);
      if (t >= 3 && t < 9) spark(24 + i * 28 + 23, y - hop, t < 6 ? 5 : 3);
    });
    row(36, [[0, 0], [1, 1], [2, 2], [3, 3]], 0);
    layer("shelf", () => {
      rect(20, 71, 117, 14, wood(0.85), 2);
      rect(20, 71, 117, 4, "W", 0); rect(20, 81, 117, 4, (x, y) => hatch(x, y, 3, 2, 1, 1), 0);
    });
    row(87, [[2, 0], [3, 1], [0, 2], [1, 3]], 4);
    layer("front", () => {
      rect(17, 121, 123, 20, wood(0.75), 2);
      rect(17, 121, 123, 4, "W", 1); rect(17, 136, 123, 5, (x, y) => hatch(x, y, 4, 3, 1, -1), 1);
      for (const x of [15, 134]) {
        poly([[x + 1, 27], [x + 7, 27], [x + 10, 141], [x - 3, 141]], (p, q) => (p < x + 3 ? "W" : mod(q + p, 9) < 2 ? "K" : 0.4), 2);
        ell(x + 4, 76, 2.5, 2.5, "W", 1); ell(x + 4, 130, 2.5, 2.5, "W", 1);
      }
    });
    twinkle(f, 20, 80, 130, 6); twinkle(f, 40, 130, 33, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rummikub_color_tile_rack_mono;
}
]);
