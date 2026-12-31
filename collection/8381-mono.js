window.pixelBatch("8381-mono",[
function(){
const river_chain_ferry_mono = (() => {
  // 鎖で進む渡し船　1bit 12fps 48コマ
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

  function water() {
    ell(78, 122, 63, 20, (x, y) => (mod(y + rnd(sin(x * 0.13) * 1.5), 5) === 0 ? "W" : hash(x, y) < 0.14 ? "W" : "K"), 2);
    arc(78, 122, 58, 16, PI * 0.05, PI * 0.95, (x, y) => (mod(x, 9) < 6 ? "W" : null), 1);
  }
  function hull() {
    // 渡り板（市松と斜線で赤い板を表す）
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      poly([[X(48), 88], [X(61), 105], [X(61), 112], [X(48), 97]], (x, y) => (mod(x + y * s, 4) < 2 ? "K" : 0.7), 2);
      seg(X(49), 89, X(60), 105, "W", 2);
      seg(X(44), 66, X(59), 104, "K", 2);
    }
    // 甲板と船腹
    poly([[28, 82], [128, 82], [134, 90], [22, 90]], (x, y) => (mod(x + (y - 82), 11) < 1 ? "K" : 0.93), 2);
    poly([[22, 90], [134, 90], [122, 116], [34, 116]], (x, y) => {
      const r = mod(y - 90, 8);
      if (r < 1) return "K";
      if (r < 2) return "W";
      return hash(x >> 3, y) < 0.14 ? "K" : clamp(0.82 - (y - 90) / 40 - (x - 30) / 400);
    }, 2);
    for (let x = 36; x < 126; x += 18) { bead(x, 94, 0.8); bead(x + 6, 102, 0.8); }
    // 小屋
    rect(80, 46, 34, 36, (x, y) => (mod(x - 80, 6) < 1 ? "K" : mod(x - 80, 6) < 2 ? "W" : 0.7), 2);
    rect(87, 56, 19, 17, "K", 1); rect(89, 58, 15, 13, (x, y) => (x + y < 154 ? "W" : 0.3), 0);
    seg(96, 56, 96, 72, "K", 2); seg(87, 64, 106, 64, "K", 2); rect(85, 73, 23, 3, "W", 1);
    poly([[72, 47], [81, 31], [113, 31], [122, 47]], (x, y) => (mod(y, 5) === 0 ? "K" : mod(x + (mod(y, 10) < 5 ? 0 : 4), 8) === 0 ? "K" : mod(y, 5) === 1 ? "W" : 0.4), 2);
    seg(82, 32, 112, 32, "W", 2);
    // 樽
    ell(46, 72, 10, 11, [0.15, 0.95], 2);
    for (const y of [66, 78]) seg(37, y, 55, y, "K", 2);
    for (const x of [42, 50]) seg(x, 62, x, 82, (p, q) => (q & 1 ? "K" : null), 1);
    ell(46, 61.5, 7, 2, "W", 1);
    rect(62, 40, 4, 42, (x, y) => (x < 64 ? "W" : "K"), 1);
    // 手すり
    for (let x = 28; x <= 124; x += 16) rect(x, 72, 3, 11, "W", 1);
    rect(28, 71, 100, 3, "W", 1);
  }
  function wheel(x, y, a) {
    ell(x, y, 11, 11, [0.3, 1], 2);
    ell(x, y, 7, 7, "K", 0);
    for (let k = 0; k < 6; k++) { const t = a + k * PI / 3; seg(x, y, x + cos(t) * 9, y + sin(t) * 9, "W", 2); }
    ell(x, y, 3, 3, "W", 1); dot(x, y, 1);
  }
  function scene(f, T) {
    const dx = rnd(sin(T) * 4), dy = rnd(sin(T * 2) * 1.2);
    layer("water", water);
    layer("hull", hull, dx, dy);
    // 旗
    const wv = sin(T * 3) * 2;
    poly([[66 + dx, 41 + dy], [76 + dx, 40 + dy + wv], [73 + dx, 45 + dy + wv], [78 + dx, 50 + dy + wv * 0.5], [66 + dx, 51 + dy]], (x, y) => hatch(x, y, 3, 1), 2);
    // 鉄鎖
    const shift = -dx * 3;
    seg(17, 103, 139, 103, "K", 3);
    for (let i = -2; i < 18; i++) {
      const x = 10 + i * 9 + mod(shift, 18) / 2 * 1;
      if (x < 20 || x > 136) continue;
      if (i & 1) { ell(x, 103, 6, 4, "W", 1); ell(x, 103, 2.6, 1.3, "K", 0); }
      else { ell(x, 103, 4.5, 2, "W", 1); seg(x - 2, 103, x + 2, 103, "K", 1); }
    }
    const a = T * 2 + dx * 0.2;
    wheel(52 + dx, 104 + dy, a); wheel(104 + dx, 104 + dy, a);
    for (const x of [15, 136]) { rect(x, 92, 6, 32, (p, q) => (p < x + 2 ? "W" : hatch(p, q, 3, 2, 0, 1)), 2); rect(x - 1, 90, 8, 4, "W", 1); }
    // 波しぶき
    for (let k = 0; k < 11; k++) {
      const x = 22 + mod(k * 29 + f * 2.25 * (k % 2 ? 1 : -1), 108), y = 120 + (k % 4) * 5;
      seg(x, y, x + 5 + (k % 3) * 2, y, "W", 2, 1);
    }
    for (let x = 33 + dx; x < 124 + dx; x++) if (mod(x + f, 8) < 5) { dot(x, 116 + rnd(sin(x * 0.4 + T * 4)), 2); dot(x, 118 + rnd(sin(x * 0.4 + T * 4)), 1); }
    twinkle(f, 14, 128, 128, 6); twinkle(f, 34, 30, 126, 5);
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
return river_chain_ferry_mono;
},
function(){
const korean_hanok_pavilion_mono = (() => {
  // 韓屋の小亭　1bit 12fps 48コマ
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

  function eaveY(x) { const u = (x - 78) / 62; return 64 - 17 * u * u * u * u; }
  function house() {
    // 石の基壇
    rect(20, 126, 116, 15, "W", 2);
    for (let r = 0; r < 2; r++) for (let x = 20 + r * 8; x < 136; x += 17) {
      ell(x + 8, 130 + r * 7, 8, 3.5, (p, q, l) => (hash(p, q) < 0.12 ? "K" : 0.35 + l * 0.7), 1);
    }
    for (const x of [30, 76, 122]) rect(x, 115, 6, 11, (p, q) => hatch(p, q, 3, 2, 1, 0), 2);
    rect(36, 115, 40, 11, "K"); rect(82, 115, 40, 11, "K");
    // 壁
    rect(34, 66, 88, 40, (x, y) => (hash(x, y) < 0.05 ? "K" : "W"), 2);
    rect(34, 66, 88, 9, (x, y) => hatch(x, y, 3, 2, 1, 1), 1);
    for (const x of [31, 57, 95, 121]) rect(x, 66, 5, 40, (p, q) => (p === x ? "W" : mod(q + p * 2, 7) === 0 ? "W" : "K"), 2);
    // 縁側
    rect(24, 105, 108, 9, (x, y) => (y < 108 ? "W" : mod(x, 13) === 0 ? "K" : hatch(x, y, 4, 2, 0, 1)), 2);
    // 高欄
    for (const [a, b] of [[25, 56], [97, 128]]) {
      rect(a, 91, b - a + 4, 3, "W", 1);
      for (let x = a + 3; x < b; x += 7) rect(x, 94, 3, 11, (p, q) => (p === x ? "W" : 0.3), 1);
      rect(a, 89, 4, 16, "W", 2);
    }
    rect(62, 115, 32, 6, "W", 2); rect(58, 123, 40, 6, [0.5, 0.9], 2);
  }
  function roof() {
    const top = [], bot = [];
    for (let i = 0; i <= 26; i++) {
      const x = 15 + i * 126 / 26, u = (x - 78) / 63;
      bot.push([x, eaveY(x)]);
      top.push([x, eaveY(x) - 8 - 17 * Math.max(0, 1 - u * u * 1.6)]);
    }
    poly(top.concat(bot.reverse()), "K", 2);
    // 瓦の列
    for (let k = -7; k <= 7; k++) {
      const x0 = 78 + k * 5.6, x1 = 78 + k * 8.1, u = (x0 - 78) / 63;
      const y0 = eaveY(x0) - 6 - 17 * Math.max(0, 1 - u * u * 1.6), y1 = eaveY(x1) - 2;
      const p = bez([x0, y0], [x0, y0 + 9], [(x0 + x1) / 2, y1 - 6], [x1, y1], 8);
      path(p, (x, y) => (mod(y, 4) === 0 ? "K" : "W"), 3);
      path(p.map(q => [q[0] + 2, q[1]]), "W", 1);
      ell(x1, eaveY(x1) + 1, 3, 3, "W", 1); dot(x1, eaveY(x1) + 1, 1);
    }
    // 軒と垂木
    path(Array.from({ length: 21 }, (_, i) => { const x = 20 + i * 5.8; return [x, eaveY(x) + 6]; }), (x, y) => (mod(x, 6) < 3 ? "W" : "K"), 4, 1);
    // 大棟
    path(bez([43, 33], [62, 44], [94, 44], [113, 33]), "K", 10);
    path(bez([43, 31], [62, 42], [94, 42], [113, 31]), "W", 3);
    path(bez([43, 36], [62, 47], [94, 47], [113, 36]), (x, y) => (mod(x, 4) < 2 ? "W" : "K"), 2);
    for (const [x, s] of [[43, -1], [113, 1]]) { cap(x, 34, x + s * 6, 27, 4, 2, "W", 2); dot(x + s * 3, 31, 1); }
    path([[17, eaveY(17) - 8], [26, eaveY(26) - 9], [36, eaveY(36) - 14]], "W", 2);
    path([[139, eaveY(139) - 8], [130, eaveY(130) - 9], [120, eaveY(120) - 14]], "W", 2);
  }
  function scene(f, T) {
    layer("house", house);
    const gl = sin(T * 2) * 0.06;
    for (const [x, w, b] of [[38, 17, 0.7], [64, 29, 0.9], [102, 17, 0.7]]) {
      rect(x, 76, w, 29, (p, q) => clamp(b + gl * 2 + 0.25 - Math.hypot((p - x - w / 2) / w, (q - 92) / 29) * 0.7), 2);
      for (let i = x + 4; i < x + w - 1; i += 6) seg(i, 76, i, 104, "K", 1);
      for (let j = 82; j < 100; j += 8) seg(x, j, x + w - 1, j, "K", 1);
      seg(x, 98, x + w - 1, 98, "K", 2);
    }
    seg(78, 76, 78, 104, "K", 3);
    ell(75, 90, 2, 2, "W", 1); ell(82, 90, 2, 2, "W", 1);
    layer("roof", roof);
    // 軒の風鈴
    for (const [x, k] of [[23, 0], [133, 1]]) {
      const y = eaveY(x) + 5, s = sin(T * 2 + k * 2) * 4;
      seg(x, y, x + s * 0.4, y + 8, "K", 2);
      poly([[x + s * 0.4 - 3, y + 8], [x + s * 0.4 + 3, y + 8], [x + s * 0.7 + 6, y + 19], [x + s * 0.7 - 6, y + 19]], [0.2, 1], 2);
      seg(x + s * 0.7, y + 19, x + s, y + 25, "K", 2);
      rect(rnd(x + s - 3), rnd(y + 25), 7, 9, (p, q) => hatch(p, q, 3, 1), 2);
      if (mod(f + k * 24, 24) < 9) {
        const d = mod(f + k * 24, 24) * 0.5;
        arc(x + s * 0.7, y + 14, 8 + d * 0.6, 8 + d * 0.6, k ? -0.5 : PI - 0.5, k ? 0.4 : PI + 0.4, "K", 1.5);
      }
    }
    twinkle(f, 6, 46, 42, 6); twinkle(f, 30, 108, 122, 5);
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
return korean_hanok_pavilion_mono;
},
function(){
const clockmaker_pauldrons_mono = (() => {
  // 時計師の肩鎧　1bit 12fps 48コマ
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

  function pend(x, y, a, L, r) {
    const ex = x + sin(a) * L, ey = y + cos(a) * L;
    seg(x, y, ex, ey, "K", 4); seg(x, y, ex, ey, "W", 2);
    ell(ex, ey + 2, r, r, [0.25, 1.1], 2);
    arc(ex, ey + 2, r - 3, r - 3, 0, PI * 2, "K", 1);
    ell(ex, ey + 2, 1.6, 1.6, "K", 0);
  }
  function lame(p, edge, tone) {
    poly(p, tone, 2);
    path(edge.map(q => [q[0], q[1] - 6]), "K", 2);
    path(edge.map(q => [q[0], q[1] - 3]), "W", 3);
    path(edge, "K", 1);
    for (let i = 0; i < edge.length - 1; i++) for (const t of [0.25, 0.75]) {
      const x = edge[i][0] + (edge[i + 1][0] - edge[i][0]) * t, y = edge[i][1] + (edge[i + 1][1] - edge[i][1]) * t - 10;
      ell(x, y, 2, 2, "W", 1); dot(x + 1, y + 1, 1);
    }
  }
  function armor() {
    // 下の重ね板
    lame([[52, 84], [84, 86], [118, 92], [128, 106], [106, 112], [80, 106], [56, 102], [47, 94]], [[55, 100], [78, 104], [104, 110], [122, 106]], (x, y) => hatch(x, y, 4, 3, 1, 1));
    lame([[38, 70], [74, 70], [112, 76], [139, 92], [131, 104], [101, 92], [68, 86], [39, 90]], [[43, 87], [68, 83], [99, 89], [127, 101]], (x, y) => clamp(0.65 - (y - 70) / 70));
    lame([[24, 58], [56, 54], [103, 58], [144, 77], [139, 93], [106, 78], [65, 72], [30, 82]], [[34, 77], [65, 69], [104, 74], [136, 90]], (x, y) => clamp(0.8 - (y - 56) / 60));
    // 肩の丸鉄
    poly([[24, 68], [24, 47], [38, 27], [59, 16], [90, 17], [117, 28], [135, 50], [145, 74], [118, 63], [86, 55], [53, 57]],
      (x, y) => { const d = Math.hypot(x - 66, y - 32); return d < 9 ? "W" : clamp(1.05 - d / 70); }, 2);
    path([[28, 63], [52, 52], [86, 50], [118, 58], [141, 71]], "K", 2);
    path([[28, 60], [52, 49], [86, 47], [118, 55], [139, 68]], "W", 2);
    path([[30, 46], [42, 30], [59, 21], [74, 19]], "W", 3);
    for (const [x, y] of [[40, 57], [58, 52], [78, 51], [100, 53], [118, 60]]) bead(x, y - 1, 1);
    // 立ち襟の板
    poly([[11, 11], [22, 13], [36, 29], [49, 38], [40, 66], [20, 75], [13, 48]], (x, y) => clamp(0.15 + (x - 11) / 55), 2);
    path([[13, 13], [21, 15], [35, 31], [46, 39], [39, 63]], "W", 2);
    path([[16, 19], [20, 48], [22, 69]], "K", 2); path([[18, 19], [22, 48], [24, 69]], "W", 1);
    for (const [x, y] of [[20, 28], [27, 45], [27, 63]]) { ell(x + 3, y, 2.4, 2.4, "W", 1); dot(x + 4, y + 1, 1); }
  }
  function gear(x, y, r, a) {
    for (let k = 0; k < 8; k++) { const t = a + k * PI / 4; cap(x + cos(t) * r, y + sin(t) * r, x + cos(t) * (r + 3), y + sin(t) * (r + 3), 2, 1.6, "W", 1); }
    ell(x, y, r, r, [0.3, 1], 1);
    ell(x, y, r * 0.35, r * 0.35, "K", 0);
  }
  function scene(f, T) {
    const sw = sin(T * 2) * 0.55;
    pend(64, 96, sw, 27, 8); pend(90, 101, -sw, 27, 8); pend(116, 104, sw, 24, 7);
    layer("armor", armor);
    gear(48, 43, 7, T); gear(119, 45, 7, -T);
    // 文字盤
    const cx = 83, cy = 40;
    for (let k = 0; k < 24; k++) { const a = k * PI / 12 + T / 6; ell(cx + cos(a) * 26, cy + sin(a) * 26, 2.6, 2.6, "W", 1); }
    ell(cx, cy, 26, 26, [0.2, 0.95], 2);
    ell(cx, cy, 21, 21, "W", 2);
    for (let k = 0; k < 12; k++) {
      const a = k * PI / 6, r = k % 3 ? 17 : 14;
      seg(cx + cos(a) * r, cy + sin(a) * r, cx + cos(a) * 19, cy + sin(a) * 19, "K", k % 3 ? 1 : 3);
    }
    arc(cx, cy, 9, 9, 0, PI * 2, (x, y) => ((x + y) & 1 ? "K" : null), 1);
    const h = -PI * 0.83, m = T - PI / 2;
    seg(cx, cy, cx + cos(h) * 10, cy + sin(h) * 10, "K", 4);
    seg(cx, cy, cx + cos(m) * 17, cy + sin(m) * 17, "K", 2);
    ell(cx, cy, 3, 3, "W", 2);
    twinkle(f, 8, 50, 25, 8); twinkle(f, 24, 101, 22, 6); twinkle(f, 40, 128, 80, 6);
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
return clockmaker_pauldrons_mono;
},
function(){
const staghorn_sumac_velvet_mono = (() => {
  // 深紅のビロード穂　1bit 12fps 48コマ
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

  function leaflet(x, y, a, L, tone) {
    const c = cos(a), s = sin(a), P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    poly([P(0, 0), P(L * 0.25, -L * 0.2), P(L * 0.6, -L * 0.18), P(L, 0), P(L * 0.6, L * 0.18), P(L * 0.25, L * 0.2)], tone, 1);
    seg(x, y, x + c * L * 0.75, y + s * L * 0.75, "K", 1);
  }
  function frond(x, y, a, L, droop, tone) {
    const pt = t => [x + cos(a) * L * t, y + sin(a) * L * t + droop * t * t];
    for (let i = 5; i >= 1; i--) {
      const t = i / 6, p = pt(t), q = pt(t + 0.05), d = Math.atan2(q[1] - p[1], q[0] - p[0]);
      leaflet(p[0], p[1], d - 1.05, L * 0.3, tone);
      leaflet(p[0], p[1], d + 1.05, L * 0.3, tone);
    }
    const e = pt(0.9), e2 = pt(0.98);
    leaflet(e[0], e[1], Math.atan2(e2[1] - e[1], e2[0] - e[0]), L * 0.26, tone);
    const rib = []; for (let i = 0; i <= 8; i++) rib.push(pt(i / 8 * 0.9));
    path(rib, "K", 3, 1); path(rib, "W", 1);
  }
  function scene(f, T) {
    const s = sin(T) * 0.09, s2 = sin(T - 1.3) * 0.09, lean = sin(T) * 3;
    const hat = (p, q, l) => (mod(p - q, 4) === 0 ? "K" : l > 0.4 ? "W" : 0.6);
    cap(72, 140, 78, 115, 6, 5, [0.1, 0.8], 2); cap(78, 115, 78, 90, 5, 4.5, [0.1, 0.8], 2);
    for (let y = 100; y < 140; y += 6) seg(73 + (y % 12) / 3, y, 78 + (y % 12) / 3, y - 1, "K", 1);
    frond(78, 94, -PI + 0.62 + s, 57, 16, [0.45, 1]);
    frond(78, 94, -0.62 + s2, 57, 16, [0.45, 1]);
    frond(77, 106, PI - 0.05 + s2, 58, 20, hat);
    frond(79, 106, 0.05 + s, 58, 20, hat);
    frond(76, 115, PI - 0.72 + s, 36, 6, 0.4);
    frond(80, 115, 0.72 + s2, 36, 6, 0.4);
    // 円錐の実穂
    const spine = t => [78 + lean * t * t, 92 - t * 76];
    const wid = t => (t < 0.25 ? 14 + t * 24 : 20 * (1 - (t - 0.25) / 0.75) + 2.5);
    const L = [], R = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, p = spine(t), w = wid(t) + (i % 2 ? 1.5 : -0.5);
      L.push([p[0] - w, p[1]]); R.unshift([p[0] + w, p[1]]);
    }
    poly(L.concat(R), "K", 3);
    for (let row = 0; row < 14; row++) {
      const t = row / 14, p = spine(t + 0.02), w = wid(t), n = Math.max(1, rnd(w / 4.4));
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0 : i / (n - 1) * 2 - 1;
        const x = p[0] + u * (w - 3) + (row % 2 ? 1.5 : -1.5), y = p[1] + u * u * 3 - 2;
        const lit = 0.75 - u * 0.45;
        ell(x, y, 4, 4.4, (a, b, l) => clamp((l - 0.45) * 1.6 + lit - 0.25), 1);
        dot(x - 1, y - 3, 2);
        if (u < -0.3) { dot(x - 3, y - 2, 2); dot(x - 2, y - 2, 2); }
      }
    }
    // 産毛
    for (let i = 0; i < 26; i++) {
      const t = i / 26, p = spine(t), side = i % 2 ? 1 : -1, x = p[0] + side * (wid(t) + 2), y = p[1];
      seg(x, y, x + side * 2.5, y - 2.5, "K", 1);
    }
    // 穂先から舞う火の粉
    for (let k = 0; k < 4; k++) {
      const p = mod(f + k * 12, 48);
      if (p < 32) bead(78 + [-26, 22, -18, 28][k] + sin(p * 0.25 + k) * 4, 48 - p * 1.1, p < 16 ? 1.4 : 0.7);
    }
    twinkle(f, 10, 70, 42, 7); twinkle(f, 34, 87, 70, 6);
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
return staghorn_sumac_velvet_mono;
},
function(){
const mon_origami_boat_kelpie_mono = (() => {
  // 折り紙舟の水馬精　1bit 12fps 48コマ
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

  function mane(p, w) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w * (1 - (i - 1) / p.length), w * (1 - i / p.length), (x, y) => (mod(y + rnd(sin(x * 0.2) * 4), 5) < 2 ? "W" : 0.4), 2);
    path(p, "W", 1);
  }
  function scene(f, T) {
    const bob = rnd(sin(T) * 3), w = sin(T * 2);
    for (let k = 0; k < 3; k++) {
      const d = mod(f + k * 16, 48) / 48;
      arc(78, 126, 44 + d * 24, 8 + d * 8, 0, PI * 2, "K", d < 0.5 ? 2 : 1.2);
    }
    ell(78, 127, 50, 12, (x, y) => (mod(y + rnd(sin(x * 0.15 + T) * 2), 4) === 0 ? "W" : hatch(x, y, 4, 2, 1, 1)), 2);
    const y = bob;
    // 後ろ髪
    mane([[95, 40 + y], [112, 50 + y + w * 3], [118, 68 + y], [128, 76 + y - w * 3], [134, 70 + y - w * 3]], 11);
    mane([[98, 62 + y], [108, 80 + y + w * 2], [120, 86 + y - w], [127, 84 + y]], 8);
    // 首
    cap(81, 92 + y, 81, 60 + y, 17, 15, (p, q, l) => 0.3 + l * 0.8, 2);
    // 耳
    for (const [s, x] of [[-1, 61], [1, 99]]) {
      poly([[x - 8, 31 + y], [x + s * 6 + s * w, 9 + y], [x + 8, 30 + y]], [0.4, 1], 2);
      poly([[x - 3, 28 + y], [x + s * 4, 16 + y], [x + 4, 28 + y]], (p, q) => ((p + q) & 1 ? "K" : "W"), 1);
    }
    ell(78, 48 + y, 30, 27, (p, q, l) => 0.55 + l * 0.6, 2);
    // 鼻先
    ell(70, 66 + y, 18, 12, (p, q, l) => 0.75 + l * 0.4, 2);
    ell(62, 63 + y, 2, 2.4, "K", 0); ell(75, 63 + y, 2, 2.4, "K", 0);
    path([[63, 71 + y], [66, 73 + y], [69, 71 + y], [72, 73 + y], [75, 71 + y]], "K", 2);
    // 目
    const shut = f >= 30 && f < 34;
    for (const x of [62, 90]) {
      if (shut) path([[x - 5, 45 + y], [x, 48 + y], [x + 5, 45 + y]], "K", 2.5);
      else { ell(x, 45 + y, 5.5, 7.5, "K", 1); ell(x - 1.5, 42 + y, 2.2, 2.6, "W", 0); dot(x + 2, 49 + y, 2); dot(x + 1, 49 + y, 2); }
    }
    for (const x of [53, 97]) for (let k = 0; k < 3; k++) seg(x + k * 3 - 3, 55 + y, x + k * 3 - 5, 59 + y, "K", 1);
    // 前髪
    mane([[79, 24 + y], [66, 27 + y + w], [58, 36 + y + w], [55, 34 + y]], 8);
    mane([[79, 24 + y], [93, 29 + y], [99, 39 + y - w]], 8);
    mane([[79, 24 + y], [76, 15 + y - w], [84, 11 + y - w]], 6);
    // 折り紙の舟
    const P = pts => pts.map(q => [q[0], q[1] + y]);
    poly(P([[16, 84], [60, 93], [96, 93], [140, 84], [115, 125], [41, 125]]), "W", 2);
    poly(P([[16, 84], [60, 93], [41, 125]]), (p, q) => (mod(p + q, 7) === 0 ? "K" : 0.88), 2);
    poly(P([[140, 84], [96, 93], [115, 125]]), (p, q) => hatch(p, q, 4, 2, 1, -1), 2);
    poly(P([[78, 74], [47, 93], [78, 125]]), "W", 2);
    poly(P([[78, 74], [109, 93], [78, 125]]), 0.7, 2);
    seg(43, 122 + y, 113, 122 + y, (p, q) => ((p & 3) < 2 ? "K" : null), 1);
    seg(50, 94 + y, 77, 78 + y, (p, q) => ((p & 3) < 2 ? "K" : null), 1);
    // ひづめ
    for (const x of [52, 104]) { ell(x, 92 + y, 7, 5, [0.4, 1], 2); seg(x - 3, 95 + y, x - 3, 92 + y, "K", 1); seg(x + 2, 96 + y, x + 2, 92 + y, "K", 1); }
    // 手前の波
    for (let x = 34; x < 123; x++) {
      const wy = 126 + rnd(sin(x * 0.22 + T * 2) * 2);
      dot(x, wy, 2); dot(x, wy + 1, 2); dot(x, wy - 1, 1); dot(x, wy + 2, 1);
    }
    for (let k = 0; k < 4; k++) {
      const p = mod(f + k * 12, 24);
      if (p < 17) { const x = [26, 132, 36, 122][k], yy = [78, 56, 46, 30][k] - p; bead(x, yy, p < 9 ? 2.4 : 1.4); }
    }
    twinkle(f, 8, 60, 28, 7); twinkle(f, 32, 126, 104, 6);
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
return mon_origami_boat_kelpie_mono;
},
function(){
const ceramic_egg_coddler_cup_mono = (() => {
  // 英国式エッグコドラー　1bit 12fps 48コマ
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

  function flower(x, y, r, tone) {
    for (let k = 0; k < 5; k++) { const a = -PI / 2 + k * PI * 2 / 5; ell(x + cos(a) * r, y + sin(a) * r, r * 0.72, r * 0.72, tone, 1); }
    ell(x, y, r * 0.55, r * 0.55, "W", 1); dot(x, y, 1); dot(x + 1, y, 1);
  }
  function cup() {
    ell(78, 129, 54, 12, (x, y, l) => clamp(l + 0.35), 2);
    arc(78, 127, 45, 8, 0, PI, (x, y) => ((x & 3) < 2 ? "K" : "W"), 2);
    ell(78, 122, 25, 7, [0.25, 0.9], 2);
    // 磁器の胴（右側ほど網点を濃く）
    const body = [[39, 68], [117, 68], [116, 93], [108, 108], [96, 120], [60, 120], [48, 108], [40, 93]];
    poly(body, (x, y) => {
      const u = (x - 78) / 39;
      if (u < -0.82) return 0.7;
      if (u < -0.62) return "W";
      if (u < 0.2) return 0.97;
      if (u < 0.5) return 0.8;
      if (u < 0.75) return 0.6;
      return 0.35;
    }, 2);
    // 花と蔓
    path(bez([46, 100], [62, 118], [92, 82], [112, 92]), "K", 2);
    for (const [x, y, a] of [[52, 106, 0.8], [64, 107, -0.9], [86, 98, 0.9], [101, 89, -0.7], [72, 101, -0.6], [97, 101, 0.5]]) {
      ell(x, y, 6, 3, (p, q) => hatch(p, q, 3, 2, 1, 1), 1, a); seg(x - cos(a) * 4, y - sin(a) * 4, x + cos(a) * 4, y + sin(a) * 4, "W", 1);
    }
    flower(72, 92, 7.5, 0.5);
    flower(101, 80, 5, 0.3);
    flower(52, 82, 4.5, 0.62);
    for (const [x, y] of [[62, 77], [87, 83], [90, 111], [44, 90]]) { bead(x, y, 0.8); }
    seg(42, 71, 114, 71, "K", 1); seg(42, 73, 114, 73, (x, y) => ((x & 1) ? "K" : "W"), 1);
    seg(61, 117, 95, 117, "K", 2);
    // 銀のねじ蓋
    rect(35, 56, 86, 14, (x, y) => (y < 58 || y > 66 ? (y > 67 ? "K" : "W") : mod(x, 7) < 2 ? "K" : mod(x, 7) < 4 ? "W" : x > 96 ? 0.25 : x < 56 ? 0.85 : 0.55), 2);
    ell(78, 55, 41, 16, (x, y, l) => clamp((l - 0.2) * 1.3), 2);
    rect(36, 56, 84, 4, (x, y) => (y < 58 ? "W" : "K"), 1);
    arc(78, 52, 30, 9, PI, PI * 2, "K", 1);
    arc(73, 54, 32, 13, PI * 1.08, PI * 1.38, "W", 4);
    // 取っ手の輪
    rect(71, 33, 14, 9, (x, y) => (x < 75 ? "W" : hatch(x, y, 3, 2, 0, 1)), 2);
    arc(78, 23, 14, 12, 0, PI * 2, "K", 9);
    arc(78, 23, 14, 12, 0, PI * 2, 0.6, 5);
    arc(78, 23, 14, 12, PI * 0.95, PI * 1.6, "W", 3);
  }
  function scene(f, T) {
    layer("cup", cup);
    // 銀の光沢が流れる
    const gx = 34 + (f % 48) * 2.6;
    if (gx < 104) { seg(gx, 53, gx + 8, 44, "W", 3); seg(gx + 8, 54, gx + 12, 49, "W", 1); }
    steam(28, 62, 42, f, 0);
    steam(130, 60, 44, f, 1);
    steam(108, 40, 26, f, 2);
    twinkle(f, 14, 56, 90, 6); twinkle(f, 34, 104, 46, 6);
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
return ceramic_egg_coddler_cup_mono;
},
function(){
const fx_alchemical_transmute_mono = (() => {
  // 錬金の変成光　1bit 12fps 48コマ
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

  function vortex(f, T) {
    ell(78, 121, 62, 19, "K", 2);
    area(16, 102, 140, 140, (x, y) => {
      const u = (x - 78) / 59, v = (y - 121) / 17, d = Math.sqrt(u * u + v * v);
      if (d > 1) return 0;
      if (d < 0.16) return 2;
      const w = sin(Math.atan2(v, u) * 3 + d * 8.5 - T * 2);
      if (w > 0.75) return 2;
      if (w > 0.3) return val(0.55, x, y, 0);
      if (w > -0.45) return val(0.2, x, y, 0);
      return 1;
    }, 0);
    arc(78, 121, 66, 21, PI * 0.1, PI * 0.9, (x, y) => (mod(x, 8) < 5 ? "K" : null), 2);
  }
  function fourStar(x, y, R, tone, line) { star(x, y, R, R * 0.28, 4, -PI / 2, tone, line); }
  function scene(f, T) {
    vortex(f, T);
    // 立ち昇る光柱
    const beam = 9 + sin(T * 2) * 3;
    area(64, 52, 92, 120, (x, y) => {
      const dx = Math.abs(x - 78);
      if (dx > beam) return 0;
      if (dx > beam - 2) return mod(y + f * 2, 12) < 8 ? 2 : 1;
      return mod(y * 2 + x * 3 + f * 3, 13) < 2 ? 2 : 0;
    }, 0);
    // 泡と星への変化
    const list = [[-42, 12, 0, 62], [34, 11, 8, 72], [-22, 9, 18, 82], [48, 7, 28, 52], [15, 10, 36, 76], [-50, 7, 30, 80], [-4, 8, 42, 70]];
    for (const [dx, r, ph, H] of list) {
      const t = mod(f + ph, 48) / 48;
      const x = 78 + dx * (1 - t * t * 0.55), y = 117 - t * H - sin(t * PI * 3) * 4;
      const rr = r * (t < 0.15 ? 0.5 + t * 3.3 : 1);
      if (t < 0.76) {
        ell(x, y, rr, rr, t > 0.52 ? (p, q, l) => 0.55 + l * 0.6 : (p, q, l) => clamp((l - 0.3) * 1.2), 2);
        arc(x, y, rr - 2, rr - 2, 0.15, 1.4, "W", 1.5);
        dot(x - rr * 0.4, y - rr * 0.45, 2); dot(x - rr * 0.4 + 1, y - rr * 0.45, 2); dot(x - rr * 0.4, y - rr * 0.45 + 1, 2);
      } else {
        const s = (t - 0.76) / 0.24;
        for (let k = 0; k < 6; k++) { const a = k * PI / 3 + 0.4; bead(x + cos(a) * (rr + s * 9), y + sin(a) * (rr + s * 9), 1.2); }
        fourStar(x, y, rr * (1.8 - s * 1.2), "W", 2);
      }
    }
    // 頂点の黄金の四芒星
    const R = 32 + sin(T * 2) * 4;
    for (let k = 0; k < 12; k++) {
      const a = k * PI / 6 + T / 6;
      if (k % 3) seg(78 + cos(a) * 20, 43 + sin(a) * 20, 78 + cos(a) * (26 + (k % 2) * 4), 43 + sin(a) * (26 + (k % 2) * 4), "K", 2);
    }
    star(78, 43, 19, 7, 4, -PI / 4, (p, q) => hatch(p, q, 3, 1), 2);
    fourStar(78, 43, R, (p, q) => (p > 78 === q > 43 && Math.hypot(p - 78, q - 43) > 8 ? 0.72 : "W"), 2);
    seg(78, 43 - R * 0.72, 78, 43 + R * 0.72, "K", 1); seg(78 - R * 0.72, 43, 78 + R * 0.72, 43, "K", 1);
    ell(78, 43, 5, 5, "W", 2);
    for (let k = 0; k < 10; k++) {
      const t = mod(f + k * 5, 24), a = k * PI / 5 + 0.2, d = 20 + t * 1.7;
      if (t < 18) bead(78 + cos(a) * d * 1.3, 45 + sin(a) * d * 0.75, t < 9 ? 1.4 : 0.6);
    }
    twinkle(f, 6, 30, 66, 7); twinkle(f, 30, 126, 80, 7);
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
return fx_alchemical_transmute_mono;
},
function(){
const hospital_oxygen_flowmeter_mono = (() => {
  // 壁掛け酸素流量計　1bit 12fps 48コマ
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

  function screw(x, y) { ell(x, y, 4, 4, [0.3, 1], 1); seg(x - 2, y + 2, x + 2, y - 2, "K", 1.5); }
  function plate() {
    poly([[34, 30], [42, 22], [114, 22], [122, 30], [122, 112], [114, 120], [42, 120], [34, 112]], (x, y) => (x > 114 ? 0.55 : y > 112 ? 0.7 : hash(x, y) < 0.03 ? "K" : 0.94), 2);
    poly([[38, 32], [44, 26], [112, 26], [118, 32], [118, 110], [112, 116], [44, 116], [38, 110]], (x, y) => (x < 100 ? "W" : 0.85), 1);
    screw(45, 33); screw(111, 33); screw(45, 108); screw(111, 108);
    for (let y = 70; y < 100; y += 6) seg(42, y, 54, y, "K", 2);
    // 十字の札
    rect(102, 50, 13, 19, (x, y) => hatch(x, y, 3, 2), 2);
    rect(106, 52, 5, 15, "W", 1); rect(103, 57, 11, 5, "W", 1); rect(106, 57, 5, 5, "W", 0);
    // 上の接続口
    rect(66, 16, 25, 8, (x, y) => (x < 70 ? "W" : x > 84 ? "K" : hatch(x, y, 4, 2, 1, 0)), 2);
    for (let x = 69; x < 89; x += 5) rect(x, 9, 3, 7, (p, q) => (p === x ? "W" : 0.4), 1);
    rect(61, 24, 35, 7, (x, y) => (y < 27 ? "W" : 0.45), 2);
    // ガラス管
    rect(60, 31, 37, 76, (x, y) => (x < 63 ? 0.45 : x < 69 ? "W" : x > 92 ? 0.25 : x > 87 ? 0.6 : 0.95), 2);
    for (let y = 37, i = 0; y < 100; y += 6, i++) seg(86 - (i % 3 ? 4 : 10), y, 86, y, "K", i % 3 ? 1 : 2);
    // 右の配管
    cap(100, 108, 122, 108, 6, 6, (x, y, l) => clamp((l - 0.2) * 1.4), 2);
    cap(122, 108, 132, 118, 5, 5, [0.1, 0.9], 2);
    cap(132, 118, 134, 133, 5, 5, (x, y) => (mod(y, 4) < 2 ? "K" : "W"), 2);
    rect(112, 100, 7, 17, (x, y) => (x < 114 ? "W" : 0.4), 2);
  }
  function scene(f, T) {
    layer("plate", plate);
    // 流れと銀球
    const h = rnd(65 + 17 * sin(T) + 2 * sin(T * 4));
    area(69, h + 10, 82, 103, (x, y) => (x >= 70 && x <= 81 ? val(mod(y + f, 6) < 2 ? 0.75 : 0.35, x, y, 0) : 0), 0);
    for (let k = 0; k < 4; k++) {
      const y = 102 - mod(f * 2 + k * 13, Math.max(8, 92 - h));
      if (y > h + 12) bead(72 + (k * 5) % 8, y, 0.9);
    }
    ell(76, h, 11.5, 11.5, (x, y, l) => clamp((l - 0.25) * 1.35), 2);
    ell(72, h - 4, 3, 2.6, "W", 0); dot(79, h + 6, 2); dot(80, h + 5, 2);
    arc(76, h, 8, 8, 0.2, 1.4, "W", 1.5);
    // 台座と調整つまみ
    rect(56, 103, 45, 11, (x, y) => (y < 106 ? "W" : y > 111 ? "K" : mod(x, 9) < 4 ? 0.7 : 0.35), 2);
    const a = sin(T) * 0.6;
    rect(70, 115, 17, 5, "K", 1);
    ell(78, 129, 23, 13, (x, y, l) => l * 0.8, 2);
    for (let k = -5; k <= 5; k++) {
      const t = k * 0.36 + a;
      if (Math.abs(t) < 1.45) { seg(78 + sin(t) * 22, 121, 78 + sin(t) * 22, 137, "K", 2); seg(78 + sin(t) * 22 + 2, 122, 78 + sin(t) * 22 + 2, 136, "W", 1); }
    }
    ell(78, 128, 11, 7, [0.55, 1.1], 2);
    seg(78, 128, 78 + sin(a * 2) * 9, 128 - cos(a * 2) * 5, "K", 2);
    ell(48, 51, 4, 4, f % 24 < 12 ? "W" : 0.25, 2);
    if (f % 24 < 12) for (let k = 0; k < 4; k++) { const q = k * PI / 2 + PI / 4; seg(48 + cos(q) * 7, 51 + sin(q) * 7, 48 + cos(q) * 9, 51 + sin(q) * 9, "K", 1.5); }
    twinkle(f, 12, 65, 42, 6); twinkle(f, 36, 92, 20, 5);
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
return hospital_oxygen_flowmeter_mono;
},
function(){
const web_font_ligature_blend_mono = (() => {
  // 合字が繋がる書体UI　1bit 12fps 48コマ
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

  function ribbonTone(x, y) { return mod(x + y, 8) < 2 ? "W" : 0.78; }
  function thick(p, w, tone) {
    path(p, "K", w + 4);
    path(p, tone, w);
  }
  function node(x, y, r) { rect(x - r, y - r, r * 2 + 1, r * 2 + 1, "W", 2); rect(x - 1, y - 1, 3, 3, "K", 0); }
  function scene(f, T) {
    const d = rnd(sin(T) * 3);
    // 文字の基準線
    layer("guide", () => {
      for (const y of [52, 122]) for (let x = 14; x < 143; x += 6) { seg(x, y, x + 2, y, "K", 2); }
      for (const [x, y] of [[20, 34], [134, 134], [24, 134]]) { rect(x - 5, y - 5, 11, 11, (p, q) => hatch(p, q, 3, 1), 2); rect(x - 2, y - 2, 5, 5, "W", 1); }
    });
    // 左の丸輪
    const ring = [];
    for (let i = 0; i <= 40; i++) { const a = i * PI / 20; ring.push([46 + d + cos(a) * 24, 87 + sin(a) * 28]); }
    thick(ring, 13, (x, y) => (x + y < 124 + d ? "W" : hatch(x, y, 4, 2, 1, 1)));
    arc(46 + d, 87, 27, 31, PI * 1.02, PI * 1.4, "W", 2);
    arc(46 + d, 87, 22, 26, PI * 0.1, PI * 0.5, "W", 1);
    // 右の曲線
    const s = [bez([98 - d, 93], [96 - d, 132], [128 - d, 132], [129 - d, 103]), bez([129 - d, 103], [132 - d, 72], [95 - d, 72], [105 - d, 45]), bez([105 - d, 45], [110 - d, 29], [123 - d, 30], [129 - d, 38])];
    for (const p of s) path(p, "K", 17);
    for (const p of s) path(p, 0.45, 13);
    for (const p of s) path(p.map(q => [q[0] - 3, q[1] - 2]), "W", 3);
    ell(129 - d, 38, 8, 8, [0.3, 1], 2);
    // 中央のリボン橋
    const rib = bez([52, 61], [80, 56], [76, 107], [102, 103], 32);
    thick(bez([52, 61], [44, 59], [36, 61], [32, 66]), 8, ribbonTone);
    thick(bez([102, 103], [111, 103], [114, 107], [117, 115]), 7, ribbonTone);
    thick(rib, 12, ribbonTone);
    path(rib.map(q => [q[0] + 1, q[1] - 3]), "W", 2);
    path(rib.map(q => [q[0] - 1, q[1] + 3]), (x, y) => (((x + y) & 1) ? "K" : null), 2);
    // 走る光
    const pos = rnd((f % 24) / 24 * 32);
    for (let k = -3; k <= 3; k++) {
      const q = rib[Math.max(0, Math.min(32, pos + k))];
      ell(q[0], q[1], 5 - Math.abs(k), 5 - Math.abs(k), "W", 0);
    }
    spark(rib[pos][0], rib[pos][1], 6);
    // ベジェの操作ハンドル
    const hy = rnd(sin(T * 2) * 3);
    seg(57, 33 + hy, 99, 33 - hy, "K", 3); seg(57, 33 + hy, 99, 33 - hy, "W", 1);
    seg(78, 33, 77, 66, (x, y) => ((y & 3) < 2 ? "K" : null), 2);
    ell(57, 33 + hy, 5, 5, [0.25, 1], 2); ell(99, 33 - hy, 5, 5, [0.25, 1], 2);
    node(78, 33, 5); node(52, 61 - 0, 4); node(102, 103, 4);
    seg(78, 112, 78, 130, (x, y) => ((y & 3) < 2 ? "K" : null), 2);
    node(78, 132, 4);
    twinkle(f, 2, 77, 82, 7); twinkle(f, 18, 24, 66, 6); twinkle(f, 32, 134, 68, 7); twinkle(f, 42, 100, 128, 5);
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
return web_font_ligature_blend_mono;
},
function(){
const animal_hummingbird_moth_mono = (() => {
  // ホバリングするオオスカシバ　1bit 12fps 48コマ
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

  function wing(x, y, a, L, w, blur) {
    const c = cos(a), s = sin(a), P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    const pts = [P(0, 0), P(L * 0.3, -w * 0.75), P(L * 0.7, -w), P(L, -w * 0.45), P(L * 0.93, w * 0.3), P(L * 0.6, w * 0.65), P(L * 0.25, w * 0.45)];
    if (blur) {
      poly(pts, (p, q) => (((p + q * 2) % 5) === 0 ? "K" : (p & 1) && (q & 1) ? null : "W"), 1);
      return;
    }
    // 透ける翅：茶の縁と翅脈
    poly(pts, (p, q) => (mod(p * 2 + q, 11) === 0 ? 0.5 : "W"), 2);
    path(pts.concat([pts[0]]), (p, q) => (((p + q) & 1) ? "K" : "W"), 3);
    for (const [u, v] of [[0.92, -0.45], [0.85, 0.15], [0.55, 0.4], [0.68, -0.75]]) path([P(3, 0), P(L * u * 0.55, w * v * 0.6), P(L * u, w * v)], "K", 1);
    path(pts.concat([pts[0]]), "K", 1);
  }
  function scene(f, T) {
    const bob = rnd(sin(T) * 6), y = bob;
    const beat = [0, 0.55, 1, 0.55][f % 4];
    wing(72, 66 + y, -1.02 + beat * 0.6, 56, 17, beat === 1);
    // 尾の房
    poly([[100, 85 + y], [130, 76 + y], [123, 85 + y], [144, 90 + y], [127, 97 + y], [138, 108 + y], [119, 106 + y], [121, 119 + y], [98, 100 + y]], (p, q) => hatch(p, q, 3, 2, 1, -1), 2);
    for (const [a, b] of [[128, 79], [138, 91], [133, 105], [119, 115]]) seg(104, 92 + y, a, b + y, "W", 1);
    // 腹
    ell(97, 87 + y, 26, 19, (p, q, l) => {
      const band = (p - 97) * 0.9 + (q - 87 - y) * 0.44;
      if (band > 1 && band < 8) return hatch(p, q, 3, 2, 1, 1);
      if (band >= 8 && band < 11) return "W";
      return clamp(l * 1.15);
    }, 2, 0.45);
    // 胸
    ell(72, 76 + y, 23, 21, (p, q, l) => (hash(p, q - y) < 0.1 ? "W" : clamp(l * 1.2)), 2);
    ell(78, 91 + y, 20, 10, (p, q, l) => 0.8 + l * 0.3, 2, 0.35);
    for (let i = 0; i < 16; i++) { const px = 60 + (i * 13) % 26, py = 63 + (i * 7) % 24 + y; seg(px, py, px + 3, py - 2, "K", 1); }
    // 頭と目
    ell(50, 74 + y, 18, 18, (p, q, l) => clamp(l * 1.25), 2);
    ell(43, 72 + y, 10.5, 11.5, "K", 1);
    ell(39, 67 + y, 3.6, 3.8, "W", 0); dot(46, 78 + y, 2); dot(47, 77 + y, 2);
    arc(43, 72 + y, 11, 12, PI * 0.2, PI * 0.8, "W", 1);
    // 触角
    const an = sin(T * 2) * 2;
    for (const [a, b, c, d] of [[45, 58, 20, 28], [55, 57, 46, 16]]) {
      const p = bez([a, b + y], [a - 2, b - 14 + y], [c + 10, d + 4 + y], [c, d + y + an]);
      path(p, "K", 3);
      ell(c - 1, d + y + an - 1, 4.5, 3.5, [0.2, 1], 2, 0.7);
    }
    // くるりと巻く口吻
    const tip = sin(T * 2 + 1) * 3;
    const pro = bez([36, 82 + y], [22, 92 + y], [8 + tip, 112 + y], [18 + tip, 124 + y]).concat(bez([18 + tip, 124 + y], [28 + tip, 132 + y], [32 + tip, 118 + y], [22 + tip, 117 + y]));
    path(pro, "K", 4); path(pro.slice(0, 20), (p, q) => ((q % 5) < 2 ? "W" : null), 2);
    // 脚
    for (const [a, b] of [[68, 95], [84, 100], [94, 103]]) { path([[a, b + y], [a - 6, b + 10 + y], [a - 4, b + 18 + y]], "K", 3); seg(a - 4, b + 18 + y, a - 8, b + 20 + y, "K", 2); }
    wing(70, 66 + y, -1.78 + beat * 1.7, 55, 18, beat === 1);
    // 羽音の線
    for (let k = 0; k < 3; k++) {
      const t = mod(f + k * 16, 48);
      if (t < 22) { const x = 116 + k * 6 + t * 0.4, yy = 26 + k * 15 + y; path([[x, yy], [x + 4, yy + 2], [x + 6, yy + 7]], "K", 2); }
    }
    twinkle(f, 14, 24, 42, 6); twinkle(f, 36, 134, 132, 7);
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
return animal_hummingbird_moth_mono;
}
]);
