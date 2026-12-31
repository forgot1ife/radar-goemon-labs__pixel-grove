window.pixelBatch("8651-mono",[
function(){
const street_harbor_life_ladder_mono = (() => {
  // 港の岸壁に埋め込まれた黄色い救助はしご　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function wall() {
    poly([[14, 30], [142, 30], [142, 126], [14, 126]], 0.5, 2.5);
    // 石積み
    for (let row = 0; row < 6; row++) {
      const y = 33 + row * 15;
      const off = row % 2 ? 0 : 13;
      for (let x = 14 - off; x < 142; x += 26) {
        const xa = Math.max(16, x + 1), xb = Math.min(140, x + 25);
        if (xb - xa < 4) continue;
        const base = 0.52 + hash(x, row) * 0.3;
        rect(xa, y, xb - xa, 13, (X, Y) => {
          if (Y < y + 2 || X < xa + 2) return "W";
          if (Y > y + 10 || X > xb - 3) return 0.2;
          return hash(X >> 1, Y >> 1) < 0.1 ? "K" : base;
        }, 1.5);
      }
    }
    // 笠石
    poly([[13, 17], [143, 17], [143, 31], [13, 31]], [0.82, 1], 2.5);
    rect(12, 27, 132, 3, 0.3);
    for (const x of [34, 122]) seg(x, 18, x, 27, "K", 1.5);
    for (let i = 0; i < 50; i++) dot(14 + (i * 29) % 128, 20 + (i * 7) % 6, 1);
    // 縦溝
    rect(54, 31, 48, 95, hatchW(5, 1, 1), 2);
    rect(54, 31, 5, 95, "K");
    rect(97, 31, 5, 95, 0.6);
    // 防舷タイヤと鎖
    seg(34, 33, 27, 66, "W", 2, 1.2);
    seg(34, 33, 41, 66, "W", 2, 1.2);
    ell(34, 33, 3, 3, "W", 1.5);
    ell(34, 76, 15, 16, [0, 0.45], 2.5);
    ell(34, 76, 7, 8, [0.5, 1], 2);
    arc(34, 76, 11, 12, 2.7, 4.4, "W", 1.5);
    // 係船環
    ell(122, 58, 5, 5, "W", 2);
    ell(122, 58, 2, 2, "K", 0);
    arc(122, 69, 8, 9, -0.2, Math.PI + 0.2, "W", 3, 1.5);
  }
  function ladder() {
    for (let y = 42; y < 128; y += 13) {
      rect(65, y + 5, 27, 3, "K");
      seg(65, y, 91, y, "W", 4.6, 1.6);
      seg(67, y + 1.6, 89, y + 1.6, 0.45, 1);
    }
    for (const x of [64, 92]) {
      const d = x < 78 ? -1 : 1;
      path([[x, 130], [x, 17], [x + d * 2, 12], [x + d * 7, 10], [x + d * 12, 12], [x + d * 13, 20]], "W", 6, 2);
      seg(x + 2, 20, x + 2, 128, 0.4, 1.4);
      for (const y of [36, 75, 106]) rect(x - 4, y, 9, 3, "K");
    }
  }
  function scene(f, t) {
    bake("wall", () => { wall(); ladder(); });
    // 水面
    const top = x => 118 + Math.sin(x * 0.11 + t) * 2.6 + Math.sin(x * 0.23 - t * 2) * 1.2;
    area(12, 110, 144, 142, (x, y) => {
      const edge = 141 - ((x < 22 ? 22 - x : x > 134 ? x - 134 : 0) * 0.7);
      const s = top(x);
      if (y < s || y > edge) return 0;
      const d = y - s;
      if (d < 3) return 2;
      if (d < 4.5) return 1;
      const band = Math.sin((y - 118) * 0.75 + Math.sin(x * 0.09 + t) * 2.2);
      if (band > 0.82 && mod(x + Math.floor(y / 5) * 9 - f, 24) < 14) return 2;
      return ink(y > 132 ? 0.08 : 0.28, x, y);
    }, 2);
    // はしごの周りの水しぶき
    for (let i = 0; i < 2; i++) {
      const x = i ? 92 : 64;
      const k = mod(f + i * 12, 24);
      if (k < 14) {
        const r = 5 + k * 0.9;
        arc(x, top(x) + 2, r, r * 0.3, 0.2, Math.PI - 0.2, "W", 1.6);
        if (k < 9) {
          bead(x - 4 - k * 0.8, top(x) - 2 - k * 1.1 + k * k * 0.11, 1.2, 1.2);
          bead(x + 4 + k * 0.7, top(x) - 1 - k * 0.9 + k * k * 0.1, 0.8, 1.2);
        }
      }
    }
    twinkle(f, 4, 71, 55, 6);
    twinkle(f, 28, 92, 14, 5);
    twinkle(f, 38, 118, 130, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return street_harbor_life_ladder_mono;
},
function(){
const sci_copper_eddy_current_mono = (() => {
  // 銅パイプの中を磁石がゆっくり落ちる実験　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  // 円筒の陰影（銅の金属光沢）
  function copper(x0, x1) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      if (u > 0.2 && u < 0.29) return "W";
      if (u < 0.08) return 0.4;
      if (u < 0.55) return 0.92 - (u - 0.29) * 1.4;
      if (u > 0.9) return 0.45;
      return mod(x, 4) === 0 ? "K" : 0.34 - (u - 0.55) * 0.5;
    };
  }
  function stand() {
    ell(78, 135, 52, 9, [0.1, 0.6], 2.5);
    rect(26, 132, 105, 4, "K");
    ell(78, 130, 52, 9, [0.55, 1], 2);
    ell(78, 130, 38, 6, 0.5, 1);
    // 管
    rect(50, 24, 57, 102, copper(50, 106), 2.5);
    ell(78, 126, 28, 6, copper(50, 106), "in");
    arc(78, 124, 29, 6, 0, Math.PI, "K", 2);
    // 上の口
    ell(78, 24, 28, 9, [0.55, 1], 2.5);
    ell(78, 24, 20, 6, "K", 1);
    arc(78, 25, 16, 3, 0.3, Math.PI - 0.3, "W", 1.5);
    for (const y of [34, 115]) {
      rect(46, y, 65, 8, copper(46, 110), 2);
      rect(46, y + 1, 65, 1, "W");
      for (const x of [52, 66, 92, 104]) { rect(x, y + 3, 3, 3, "K"); dot(x, y + 3, 2); }
    }
  }
  function magnet(cy) {
    const top = cy - 13, bot = cy + 13;
    const body = (y0, lo) => (x, y) => {
      const u = (x - 64) / 28;
      if (u > 0.18 && u < 0.3) return "W";
      if (lo) return u < 0.55 ? 0.62 - u * 0.5 : 0.12;
      return u < 0.55 ? 1 - u * 0.25 : 0.55;
    };
    const clip = (x, y) => y >= 46 && y <= 112;
    area(64, top, 92, bot + 4, (x, y) => {
      if (!clip(x, y)) return 0;
      const e = 4 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 14) ** 2));
      if (y < top || y > bot + e) return 0;
      return ink(body(0, y > cy + e - 1)(x, y), x, y, 0.5);
    }, 0);
    area(63, top - 5, 93, bot + 5, (x, y) => {
      if (!clip(x, y)) return 0;
      const d = ((x - 78) / 14) ** 2 + ((y - top) / 4) ** 2;
      if (d <= 1) return ink(d > 0.55 ? "W" : 0.75, x, y, 0.5);
      if (d <= 1.45) return 1;
      return 0;
    }, 0);
    // N極とS極の境目
    for (let x = 65; x <= 91; x++) {
      const y = cy + Math.round(4 * Math.sqrt(1 - ((x - 78) / 14) ** 2));
      if (y - 1 >= 47 && y + 1 <= 111) { dot(x, y - 1, 1); dot(x, y, 1); dot(x, y + 1, 2); }
    }
  }
  function ring(cy, rx, front, phase) {
    for (let i = 0; i < 56; i++) {
      const a = i / 56 * TAU;
      if ((Math.sin(a) > 0) !== front) continue;
      if (mod(i - phase, 14) >= 10) continue;
      const x = 78 + Math.cos(a) * rx, y = cy + Math.sin(a) * 7;
      if (y < 46 || y > 112) continue;
      bead(x, y, 0.8, 1.2);
    }
  }
  function scene(f, t) {
    bake("stand", stand);
    // 切り欠き窓
    rect(57, 45, 43, 69, "W", 2);
    rect(59, 47, 39, 65, (x, y) => {
      if (x < 62 || x > 94) return 0.3;
      if (x === 65 || x === 66) return mod(y, 3) ? "W" : "K";
      return mod(x + y * 2, 9) === 0 && x > 70 ? 0.5 : "K";
    });
    const cy = 30 + mod(f + 24, 48) * 2;
    ring(cy - 19, 19, false, f);
    ring(cy + 19, 19, false, -f);
    magnet(cy);
    ring(cy - 19, 19, true, f);
    ring(cy + 19, 19, true, -f);
    // 渦電流の矢印（管の外側）
    const yy = Math.max(56, Math.min(102, cy));
    const w = Math.sin(t * 4) * 1.5;
    for (const d of [-1, 1]) {
      arc(78 + d * 26, yy, 15 + w, 18, d > 0 ? -0.9 : Math.PI - 0.9, d > 0 ? 0.9 : Math.PI + 0.9, "W", 2.4, 1.8);
      arc(78 + d * 31, yy, 18 + w, 24, d > 0 ? -0.6 : Math.PI - 0.6, d > 0 ? 0.6 : Math.PI + 0.6, "W", 1.6, 1.5);
    }
    twinkle(f, 2, 63, 29, 5);
    twinkle(f, 26, 68, 123, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return sci_copper_eddy_current_mono;
},
function(){
const terr_granite_tor_stack_mono = (() => {
  // 巨岩が積み木のように重なる花崗岩の岩塔　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function boulder(pts, seed, shadeY, bottom) {
    const xs = pts.map(p => p[0]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs);
    poly(pts, (x, y) => {
      const u = (x - x0) / (x1 - x0);
      const wob = Math.sin(x * 0.17 + seed) * 2.4;
      const h = hash(x >> 1, (y >> 1) + seed * 31);
      if (y > shadeY + wob + 6) return mod(x + y, 4) === 0 ? "W" : 0.1;
      if (y > shadeY + wob - 2) return h < 0.12 ? "K" : 0.4;
      if (h < 0.07) return "K";
      if (u > 0.82) return 0.55;
      if (u > 0.66) return 0.78;
      if (h > 0.93) return 0.45;
      return 0.95;
    }, 2.6);
  }
  function rocks() {
    // 下から四段
    boulder([[38, 92], [52, 87], [94, 86], [113, 91], [119, 100], [114, 112], [100, 118], [58, 119], [41, 114], [34, 102]], 1, 107);
    boulder([[47, 67], [66, 62], [101, 64], [116, 71], [115, 82], [104, 89], [68, 91], [49, 87], [40, 79], [41, 72]], 2, 80);
    boulder([[41, 43], [56, 37], [88, 39], [101, 46], [104, 56], [95, 65], [62, 67], [45, 63], [36, 54]], 3, 57);
    boulder([[53, 18], [70, 12], [98, 13], [113, 20], [117, 31], [108, 40], [88, 43], [61, 41], [48, 33], [47, 25]], 4, 33);
    // ひび
    path([[84, 13], [81, 21], [86, 27], [84, 33]], "K", 1.6);
    path([[55, 67], [59, 73], [57, 79]], "K", 1.4);
    path([[98, 92], [93, 98], [96, 104], [92, 108]], "K", 1.6);
    path([[47, 47], [54, 49], [58, 46]], "K", 1.2);
    // 地衣
    for (const [x, y, r] of [[61, 24, 5], [103, 73, 4], [52, 99, 6], [91, 47, 3]]) {
      for (let i = 0; i < 30; i++) {
        const a = hash(i, x) * TAU, d = Math.sqrt(hash(i, y)) * r;
        dot(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, i % 3 ? 1 : 2);
      }
    }
  }
  function hill() {
    area(10, 108, 146, 143, (x, y) => {
      const u = (x - 78) / 68;
      const top = 112 + u * u * 24;
      if (y < top || y > 141 - u * u * 4) return 0;
      const h = hash(x, y >> 2);
      if (y < top + 3) return 2;
      if (h < 0.18) return 1;
      return ink(y > 130 ? 0.2 : 0.42 - u * 0.2, x, y);
    }, 2.4);
    ell(79, 120, 33, 4, "K", 0);
  }
  function tuft(x, y, s, sway) {
    for (let i = -2; i <= 2; i++) {
      const h = s * (1 - Math.abs(i) * 0.18);
      path(curve([x + i * 2, y], [x + i * 3, y - h * 0.6], [x + i * 4.5 + sway, y - h], 6), "W", 1.6, 1.2);
    }
  }
  function flower(x, y, sway) {
    path(curve([x, y + 13], [x - 1, y + 6], [x + sway, y], 6), "W", 1.6, 1.4);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + sway * 0.1;
      ell(x + sway + Math.cos(a) * 4.2, y + Math.sin(a) * 4.2, 2.6, 2.6, "W", 1.3);
    }
    ell(x + sway, y, 2, 2, "K", 0);
  }
  function scene(f, t) {
    bake("hill", () => { hill(); rocks(); });
    const w = Math.sin(t * 2) * 2.6;
    tuft(29, 126, 15, w);
    tuft(52, 122, 9, w * 0.7);
    tuft(108, 122, 12, Math.sin(t * 2 - 1) * 2.6);
    tuft(131, 130, 13, Math.sin(t * 2 - 2) * 2.6);
    flower(22, 120, w);
    flower(42, 127, Math.sin(t * 2 - 0.8) * 2.4);
    flower(94, 128, Math.sin(t * 2 - 1.6) * 2.4);
    flower(122, 118, Math.sin(t * 2 - 2.4) * 2.4);
    // 二羽の鳥
    const flap = Math.sin(t * 6) * 3;
    for (const [bx, by, p] of [[129 + Math.cos(t) * 6, 50 + Math.sin(t) * 5, 0], [23 + Math.cos(t + 2) * 5, 30 + Math.sin(t * 2) * 3, 1]]) {
      const fl = p ? -flap : flap;
      path([[bx - 8, by - fl], [bx - 4, by - 2], [bx, by], [bx + 4, by - 2], [bx + 8, by - fl]], "W", 1.8, 1.6);
    }
    twinkle(f, 6, 66, 18, 5);
    twinkle(f, 30, 52, 70, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return terr_granite_tor_stack_mono;
},
function(){
const bg_desert_stargazing_dome_mono = (() => {
  // 砂漠の岩台に透明ドームが灯る星空キャンプ景　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const frameShape = [[18, 12], [138, 12], [144, 18], [144, 138], [138, 144], [18, 144], [12, 138], [12, 18]];
  function sky() {
    poly(frameShape, (x, y) => {
      // 天の川
      const d = Math.abs((y - 62) + (x - 78) * 0.42);
      const h = hash(x * 3, y * 5);
      if (y < 92 && d < 18 && h < 0.2 * (1 - d / 18)) return "W";
      if (h > 0.9945) return "W";
      if (y > 80 && y < 100) return (y - 80) / 70;
      return "K";
    }, 2.6);
    // 三日月
    area(108, 18, 134, 44, (x, y) => ((x - 121) ** 2 + (y - 31) ** 2 <= 100 && (x - 126) ** 2 + (y - 28) ** 2 > 82) ? 2 : 0, 0);
    // 遠くの岩山
    poly([[13, 96], [13, 74], [22, 70], [25, 60], [38, 58], [41, 72], [50, 80], [56, 96]], (x, y) => (y < 63 || (mod(y, 7) === 0 && hash(x >> 2, y) > 0.3)) ? "W" : 0.22, 1.6);
    poly([[98, 96], [106, 78], [112, 76], [115, 66], [129, 64], [133, 75], [143, 80], [143, 96]], (x, y) => (y < 69 || (mod(y, 6) === 0 && hash(x >> 2, y) > 0.4)) ? "W" : 0.3, 1.6);
    path([[13, 74], [22, 70], [25, 60], [38, 58], [41, 72], [50, 80], [55, 93]], "W", 1.4);
    path([[100, 93], [106, 78], [112, 76], [115, 66], [129, 64], [133, 75], [143, 80]], "W", 1.4);
  }
  function ground() {
    poly([[13, 96], [52, 93], [100, 95], [143, 92], [143, 138], [138, 143], [18, 143], [13, 138]], (x, y) => {
      const band = mod(y + Math.sin(x * 0.08) * 4, 11);
      if (band < 1.2 && hash(x >> 3, y >> 2) > 0.25) return "W";
      if (y > 130) return 0.14;
      return hash(x >> 1, y >> 1) < 0.14 ? "K" : 0.45 - (y - 96) * 0.005;
    }, 1.6);
    // 岩台
    poly([[20, 112], [34, 106], [106, 107], [116, 114], [110, 126], [30, 127]], (x, y) => y < 112 ? 0.95 : (mod(x * 2 + y, 9) < 2 ? "K" : 0.3), 2);
  }
  function dome() {
    const cx = 63, cy = 108;
    area(cx - 36, cy - 44, cx + 36, cy, (x, y) => {
      const d = Math.hypot(x - cx, (y - cy) * 36 / 42);
      if (d > 36 || y > cy) return 0;
      const l = Math.hypot(x - cx + 2, y - cy + 12);
      return ink(clamp(1.15 - l / 52), x, y, 0);
    }, 2.6);
    // 骨組み
    arc(cx, cy, 36, 42, Math.PI, TAU, "W", 2.4, 1);
    arc(cx, cy, 20, 42, Math.PI, TAU, "K", 1);
    arc(cx, cy, 6, 42, Math.PI * 1.5, TAU, "K", 1);
    arc(cx, cy, 34, 16, Math.PI, TAU, "K", 1);
    arc(cx, cy, 27, 30, Math.PI, TAU, "K", 1);
    // ベッドとランタン
    rect(43, 97, 37, 8, "W", 1.6);
    rect(43, 101, 37, 4, hatch(4, 1, 1, 2));
    ell(49, 96, 6, 3, "W", 1.4);
    rect(41, 91, 3, 15, "K");
    rect(44, 105, 3, 3, "K"); rect(76, 105, 3, 3, "K");
    ell(84, 93, 3, 4, "W", 1.6);
    seg(84, 97, 84, 106, "K", 2);
    rect(26, 108, 75, 4, "W", 1.6);
    arc(cx - 3, cy - 3, 28, 33, 3.5, 4.25, "W", 1.6);
  }
  function scene(f, t) {
    bake("back", () => { sky(); ground(); dome(); });
    // 瞬く星
    const stars = [[24, 24, 0], [43, 34, 7], [62, 19, 17], [86, 27, 30], [96, 50, 11], [27, 47, 37], [135, 52, 24], [76, 46, 42]];
    for (const [x, y, p] of stars) {
      const k = mod(f - p, 48);
      const r = k < 8 ? [1, 2, 3, 3, 3, 2, 2, 1][k] : 0;
      if (r) { for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); } }
      else dot(x, y, 2);
    }
    // 流れ星
    const s = f - 8;
    if (s >= 0 && s < 18) {
      const x = 22 + s * 5.6, y = 24 + s * 1.9;
      const len = Math.min(30, s * 5, (18 - s) * 6);
      if (len > 2) seg(x - len, y - len * 0.34, x, y, "W", 1.4, 1);
      seg(x - len * 0.35, y - len * 0.12, x, y, "W", 2.6, 1);
      spark(x, y, s < 15 ? 3 : 2);
    }
    // 焚き火
    const fx = 121, fy = 121;
    seg(fx - 12, fy + 5, fx + 11, fy - 1, "W", 4, 1.6);
    seg(fx - 11, fy - 1, fx + 12, fy + 5, 0.55, 4, 1.6);
    const a = Math.sin(t * 6), b = Math.sin(t * 8 + 2);
    poly([[fx - 10, fy], [fx - 8, fy - 9], [fx - 5 + b, fy - 6], [fx - 1 + a * 3, fy - 23 - b * 2], [fx + 4, fy - 9], [fx + 8 - a, fy - 15 + b], [fx + 10, fy - 4], [fx + 6, fy + 1]], "W", 2.2);
    poly([[fx - 5, fy], [fx - 3, fy - 6], [fx + a * 2, fy - 13 - a], [fx + 4, fy - 5], [fx + 3, fy]], 0.4, 1);
    for (let i = 0; i < 4; i++) {
      const k = mod(f + i * 12, 24);
      dot(fx + Math.sin(k * 0.4 + i * 2) * 6, fy - 20 - k * 1.3, 2);
      if (k < 12) dot(fx + Math.sin(k * 0.4 + i * 2) * 6 + 1, fy - 20 - k * 1.3, 2);
    }
    for (const x of [107, 114, 122, 130, 136]) ell(x, fy + 7 - Math.abs(x - 121) * 0.12, 4, 2.6, "W", 1.6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return bg_desert_stargazing_dome_mono;
},
function(){
const sport_baseball_chalk_bag_mono = (() => {
  // 投手が握って白い粉が舞うロジンバッグ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function mound() {
    area(12, 104, 144, 143, (x, y) => {
      const u = (x - 78) / 65;
      if (u * u > 1) return 0;
      const top = 112 + u * u * 16, bot = 141 - u * u * 11;
      if (y < top || y > bot) return 0;
      const h = hash(x, y);
      if (y < top + 3) return 2;
      if (h < 0.12) return 1;
      if (h > 0.94) return 2;
      return ink(y > 132 ? 0.18 : 0.5 - u * 0.18, x, y);
    }, 2.4);
    // 投手板
    poly([[22, 112], [72, 108], [76, 116], [25, 121]], [0.85, 1], 2);
    poly([[25, 121], [76, 116], [76, 120], [26, 125]], 0.3, 2);
  }
  function ball() {
    ell(119, 114, 17, 17, [0.35, 1.15], 2.6);
    for (const d of [-1, 1]) {
      const p = curve([119 + d * 7, 99], [119 + d * 1, 114], [119 + d * 7, 129], 12);
      path(p, "K", 1.2);
      for (let i = 1; i < p.length - 1; i++) {
        const [x, y] = p[i];
        seg(x - 2.5 * d, y - 2, x, y, "K", 1.2);
        seg(x + 2.5 * d, y - 2, x, y, "K", 1.2);
      }
    }
  }
  function bag(dy, sq) {
    const cx = 72, by = 119;
    const w = 33 + sq * 5, h = 54 - sq * 7;
    const Y = v => by + dy - h * v;
    const body = curve([cx - 8, Y(1)], [cx - w - 10, Y(0.55)], [cx - w + 3, Y(0.08)], 10)
      .concat(curve([cx - w + 3, Y(0.08)], [cx, Y(-0.12)], [cx + w - 3, Y(0.08)], 10))
      .concat(curve([cx + w - 3, Y(0.08)], [cx + w + 10, Y(0.55)], [cx + 8, Y(1)], 10));
    poly(body, (x, y) => {
      const u = (x - cx) / w, v = (by + dy - y) / h;
      let l = 1.08 - Math.max(0, u + 0.05) * 0.75 - Math.max(0, 0.3 - v) * 1.6;
      if (mod(x, 4) === 0 && mod(y, 4) === 0) l -= 0.5;
      return clamp(l);
    }, 2.8);
    // しわ
    for (const [dx, ex, ev] of [[-4, -21, 0.42], [1, -4, 0.5], [5, 17, 0.38]]) {
      path(curve([cx + dx, Y(0.96)], [cx + (dx + ex) / 2 - 3, Y(0.75)], [cx + ex, Y(ev)], 8), "K", 1.6);
    }
    // 口と紐
    const ny = Y(1);
    const lip = [[cx - 9, ny], [cx - 18, ny - 15], [cx - 10, ny - 11], [cx - 5, ny - 18], [cx + 1, ny - 12], [cx + 8, ny - 18], [cx + 11, ny - 11], [cx + 18, ny - 14], [cx + 9, ny]];
    poly(lip, [0.6, 1.1], 2.4);
    seg(cx - 4, ny - 2, cx - 8, ny - 11, "K", 1.4);
    seg(cx + 3, ny - 2, cx + 6, ny - 11, "K", 1.4);
    cap(cx - 11, ny + 1, cx + 11, ny + 1, 3.6, 3.6, hatch(4, 1, 1, 2), 2);
    path(curve([cx + 6, ny + 2], [cx + 18, ny + 6], [cx + 17 + sq * 3, ny + 19], 8), "W", 2.6, 1.8);
    path(curve([cx + 4, ny + 3], [cx + 7, ny + 14], [cx + 10 - sq * 3, ny + 21], 8), "W", 2.6, 1.8);
  }
  function puff(x, y, r, age) {
    if (r < 1) return;
    const fade = age > 0.65 ? (age - 0.65) / 0.35 : 0;
    const blobs = [[0, 0, 1], [-0.85, 0.3, 0.7], [0.8, 0.35, 0.65], [0.15, -0.75, 0.7]];
    for (const [a, b, s] of blobs) ell(x + a * r, y + b * r, r * s + 1.5, r * s + 1.5, "K", 0);
    for (const [a, b, s] of blobs) {
      ell(x + a * r, y + b * r, r * s, r * s, (X, Y, l) => (hash(X, Y) < fade ? "K" : clamp(0.55 + l * 0.7)), 0);
    }
  }
  function scene(f) {
    bake("mound", mound);
    const k = mod(f, 24);
    const jump = k < 10 ? Math.sin(k / 10 * Math.PI) : 0;
    const sq = k >= 10 && k < 16 ? Math.sin((k - 10) / 6 * Math.PI) : 0;
    bake("ball", ball);
    bag(-Math.round(jump * 9), sq);
    // 白い粉煙（着地のたびに左右と上へ）
    const list = [[-1, 38, 101, 26, 24], [1, 104, 92, 24, 18], [-1, 46, 60, 18, 30], [1, 102, 55, 22, 24], [1, 76, 38, 4, 16]];
    list.forEach(([d, x, y, dx, dy], i) => {
      const age = mod(f - 12 - i, 24) / 24;
      const r = Math.sin(Math.min(1, age * 1.15) * Math.PI) * (i === 4 ? 6.5 : 8.5);
      puff(x + d * dx * age * 0.55, y - dy * age * 0.5, r, age);
    });
    for (let i = 0; i < 14; i++) {
      const age = mod(f - 12 - i * 0.7, 24) / 24;
      const a = -Math.PI * (0.05 + 0.9 * hash(i, 3));
      const d = 24 + age * (30 + hash(i, 7) * 16);
      if (age < 0.8) bead(74 + Math.cos(a) * d * 1.05, 92 + Math.sin(a) * d * 0.95 + age * age * 22, age < 0.4 ? 1 : 0.5, 1);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return sport_baseball_chalk_bag_mono;
},
function(){
const cloth_korean_jokduri_crown_mono = (() => {
  // 宝石と金飾りが輝く韓国の小さな花冠帽　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function cushion() {
    ell(78, 127, 45, 13, [0.05, 0.65], 2.5);
    ell(78, 122, 40, 9, [0.5, 1], 2);
    for (let x = 44; x <= 114; x += 10) {
      path([[x, 133], [x + 3, 136], [x + 6, 133]], "W", 1.4);
    }
  }
  function crown() {
    // 六角の黒い冠（三面が見える）
    const faces = [
      [[[39, 75], [56, 82], [58, 119], [43, 111]], 0.3],
      [[[56, 82], [100, 82], [98, 119], [58, 119]], 0],
      [[[100, 82], [117, 75], [113, 111], [98, 119]], 0.12]
    ];
    for (const [p, w] of faces) poly(p, (x, y) => (mod(x, 4) === 0 && mod(y, 4) === 0) ? "W" : w, 2.4);
    poly([[39, 75], [56, 67], [100, 67], [117, 75], [100, 82], [56, 82]], (x, y) => mod(x + y, 5) === 0 ? "W" : 0.18, 2.4);
    path([[40, 75], [56, 82], [100, 82], [116, 75]], "W", 2);
    path([[56, 84], [58, 117]], "W", 1.4);
    path([[100, 84], [98, 117]], "W", 1.4);
    path([[44, 108], [58, 115], [98, 115], [112, 108]], "W", 1.6);
    // 金の唐草
    for (const d of [-1, 1]) {
      path(curve([78 + d * 3, 99], [78 + d * 13, 87], [78 + d * 19, 100], 10), "W", 1.8);
      path(curve([78 + d * 19, 100], [78 + d * 15, 108], [78 + d * 10, 100], 8), "W", 1.6);
      for (const [x, y] of [[9, 107], [17, 109]]) ell(78 + d * x, y, 2, 2, "W", 0);
    }
    ell(78, 100, 7, 8, "W", 1.6);
    ell(78, 100, 4, 5, [0.05, 0.6], 1.2);
    dot(76, 97, 2); dot(77, 97, 2); dot(76, 98, 2);
  }
  // 宝石: 0=真珠 1=紅玉 2=翡翠
  function gem(x, y, r, kind) {
    if (kind === 0) ell(x, y, r, r, [0.5, 1.3], 2);
    else if (kind === 1) {
      ell(x, y, r, r, [0, 0.55], 2);
      arc(x, y, r - 2, r - 2, 3.3, 4.5, "W", 1.8);
    } else {
      ell(x, y, r, r, (X, Y, l) => (mod(X - Y, 3) === 0 ? "K" : clamp(0.35 + l)), 2);
      dot(x - 2, y - 2, 2); dot(x - 1, y - 2, 2); dot(x - 2, y - 1, 2);
    }
  }
  function flower(x, y, r, kind, rot) {
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + rot;
      ell(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.2, r * 0.75, r * 0.75, "W", 1.6);
    }
    gem(x, y, r, kind);
  }
  function top() {
    ell(78, 71, 22, 6, [0.4, 1], 2);
    flower(58, 63, 5.5, 2, 0.2);
    flower(98, 63, 5.5, 2, 0.5);
    seg(78, 68, 78, 39, "W", 3, 1.8);
    flower(70, 55, 5, 0, 0);
    flower(86, 55, 5, 0, 0.5);
    flower(78, 65, 7, 1, 0.26);
    gem(78, 36, 10, 1);
    for (const d of [-1, 1]) {
      path(curve([78 + d * 5, 49], [78 + d * 19, 37], [78 + d * 22, 49], 10), "W", 2, 1.6);
      gem(78 + d * 22, 50, 4, 0);
    }
  }
  function tassel(x, d, sw) {
    path(curve([x, 76], [x + d * 8, 82], [x + d * 11 + sw * 0.4, 92], 8), "W", 2.6, 1.8);
    const bx = x + d * 11 + sw * 0.4;
    gem(bx, 94, 5, 0);
    poly([[bx - 5, 99], [bx + 5, 99], [bx + 8 + sw, 128], [bx - 8 + sw, 128]], (X, Y) => {
      const u = X - bx - sw * (Y - 99) / 29;
      return mod(Math.round(u + 20), 3) === 0 ? "W" : 0.12;
    }, 2.4);
    cap(bx - 5, 101, bx + 5, 101, 3, 3, hatch(3, 1, 1, 1), 1.8);
  }
  function scene(f, t) {
    bake("crown", () => { cushion(); crown(); top(); });
    tassel(41, -1, Math.sin(t * 2) * 4.5);
    tassel(115, 1, Math.sin(t * 2 - 1) * 4.5);
    // 垂れ珠
    for (let i = 0; i < 5; i++) {
      const x = 62 + i * 8, s = Math.sin(t * 2 - i * 0.8) * 1.6;
      seg(x, 83, x + s, 87, "W", 1);
      bead(x + s, 89, 2, 1.3);
    }
    twinkle(f, 2, 74, 32, 7);
    twinkle(f, 13, 101, 60, 5);
    twinkle(f, 24, 55, 61, 6);
    twinkle(f, 33, 100, 100, 5);
    twinkle(f, 40, 84, 52, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return cloth_korean_jokduri_crown_mono;
},
function(){
const drink_indian_kesar_badam_milk_mono = (() => {
  // サフランと砕きアーモンドが浮く黄金乳杯　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function silver(x0, x1) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      if (u > 0.16 && u < 0.27) return "W";
      if (u < 0.09) return 0.45;
      if (u < 0.55) return 1.02 - (u - 0.27) * 1.2;
      if (u > 0.91) return 0.8;
      return 0.6 - (u - 0.55) * 1.2;
    };
  }
  function cup() {
    // 受け皿
    ell(76, 130, 56, 12, [0.15, 0.7], 2.5);
    ell(76, 127, 56, 12, [0.6, 1.1], 2.2);
    ell(76, 127, 42, 8, (x, y) => (mod(x + y * 2, 5) === 0 ? "K" : "W"), 1.6);
    ell(74, 128, 29, 5, 0.25, 1);
    // 持ち手
    path([[106, 79], [120, 77], [127, 86], [124, 100], [114, 108], [102, 110]], "W", 8, 2.4);
    path([[107, 81], [119, 80], [123, 87], [121, 98], [112, 105], [103, 107]], 0.45, 2);
    // 胴
    const body = [[41, 66], [111, 66], [107, 100], [99, 119], [88, 126], [64, 126], [53, 119], [45, 100]];
    poly(body, silver(41, 111), 2.8);
    // 刻み模様の帯
    rect(44, 80, 65, 17, "K");
    rect(43, 82, 67, 13, silver(43, 110));
    for (let x = 48; x < 108; x += 12) {
      path([[x, 88], [x + 5, 83], [x + 10, 88], [x + 5, 93], [x, 88]], "K", 1.4);
      rect(x + 4, 87, 3, 3, "K");
      dot(x + 11, 85, 1); dot(x + 11, 91, 1); dot(x + 11, 88, 1);
    }
    arc(76, 107, 28, 7, 0.15, Math.PI - 0.15, "K", 1.4);
    for (let x = 56; x <= 96; x += 8) ell(x, 115 + (x === 56 || x === 96 ? -2 : 0), 2, 3, "K", 0);
    // 口と乳
    ell(76, 66, 36, 11, silver(40, 112), 2.6);
    ell(76, 66, 31, 8, (x, y) => (y < 62 ? 0.35 : (x > 92 ? 0.7 : 0.93)), 1.6);
  }
  function almond(x, y, a, s) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [x + (u * ca - v * sa) * s, y + (u * sa + v * ca) * s];
    poly([P(-9, 0), P(-4, -5), P(3, -5), P(10, 0), P(3, 5), P(-4, 5)], (X, Y, l) => (mod(X + Y * 2, 4) === 0 ? "K" : clamp(0.2 + l * 0.75)), 2);
    path([P(-5, -1), P(6, 0)], "K", 1);
    path([P(-4, 2), P(3, 3)], "K", 1);
  }
  function extras() {
    almond(24, 127, -0.5, 1.1);
    almond(36, 136, 0.2, 1);
    almond(130, 131, 0.7, 1.05);
    // サフランの花糸
    for (const [a, b, c] of [[[113, 138], [124, 134], [135, 140]], [[116, 134], [128, 142], [137, 132]]]) {
      path(curve(a, b, c, 10), "W", 2.6, 1.6);
      ell(c[0], c[1], 2.4, 2.4, 0.3, 1.6);
    }
  }
  function wisp(x, f, seed, h) {
    const p = [];
    const rise = Math.sin(f * TAU / 48 + seed) * 4;
    for (let i = 0; i <= 14; i++) {
      const k = i / 14, y = 52 - k * h - rise;
      p.push([x + Math.sin(k * 6 - f * TAU / 24 + seed) * (1.5 + k * 4.5), y]);
    }
    path(p.slice(0, 11), "W", 3.4, 1.6);
    path(p.slice(10), "W", 1.6, 1.4);
  }
  function scene(f, t) {
    bake("cup", () => { cup(); extras(); });
    // 浮かぶ具
    const bits = [[61, 65, 0], [88, 63, 2], [75, 70, 4], [97, 68, 1], [68, 61, 3]];
    bits.forEach(([x, y, p], i) => {
      const bx = x + Math.sin(t + p) * 2.5, by = y + Math.cos(t * 2 + p) * 0.9;
      if (i % 2) {
        ell(bx, by, 4.5, 2.2, 0.35, 1.2, 0.4 - i * 0.3);
        dot(bx - 1, by, 2);
      } else {
        ell(bx, by, 5, 2, "W", 1.3, i * 0.5 - 0.6);
        seg(bx - 2, by, bx + 2, by, 0.5, 1);
      }
    });
    // サフラン糸
    for (const [x, y, p] of [[52, 67, 0], [78, 62, 2], [86, 70, 4], [102, 65, 1]]) {
      const s = Math.sin(t * 2 + p) * 2.5;
      path(curve([x - 6, y + 1], [x + s, y - 4 - s * 0.4], [x + 7, y + s * 0.5], 8), "K", 1.4);
      dot(x + 7, y + s * 0.5 - 1, 1); dot(x + 8, y + s * 0.5, 1);
    }
    wisp(57, f, 0.5, 30);
    wisp(76, f, 2.4, 40);
    wisp(95, f, 4.6, 33);
    twinkle(f, 12, 53, 74, 5);
    twinkle(f, 36, 112, 124, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return drink_indian_kesar_badam_milk_mono;
},
function(){
const toy_plush_red_panda_mono = (() => {
  // ふさふさ縞尾が愛らしいレッサーパンダ人形　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  // 毛並み（赤茶は中間調に短い斜めの毛）
  function fur(base) {
    return (x, y, l) => {
      const h = hash((x + y) >> 2, (x - y) >> 1);
      if (h < 0.07) return "K";
      if (h > 0.93 && l > 0.4) return "W";
      return clamp(base * (0.45 + l * 0.85));
    };
  }
  function tail(sw) {
    const pts = [[92, 116], [114, 120], [128, 110], [133, 94], [128, 78], [119, 68]];
    const rad = [11, 14, 15, 15, 13, 9];
    const P = pts.map((p, i) => [p[0] + sw * (i / 5) * (i / 5), p[1] - Math.abs(sw) * 0.15 * (i / 5)]);
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 2; j++) {
        const a = j / 2, b = (j + 1) / 2;
        const x0 = P[i][0] + (P[i + 1][0] - P[i][0]) * a, y0 = P[i][1] + (P[i + 1][1] - P[i][1]) * a;
        const x1 = P[i][0] + (P[i + 1][0] - P[i][0]) * b, y1 = P[i][1] + (P[i + 1][1] - P[i][1]) * b;
        const r = rad[i] + (rad[i + 1] - rad[i]) * a;
        const dark = (i * 2 + j) % 3 === 0;
        cap(x0, y0, x1, y1, r, r, dark ? fur(0.32) : (x, y, l) => (hash(x >> 1, y >> 1) < 0.08 ? 0.3 : clamp(0.55 + l * 0.6)), j === 0 && i === 0 ? 2.6 : 2);
      }
    }
  }
  function body() {
    ell(70, 107, 31, 27, fur(0.55), 2.8);
    ell(70, 113, 19, 18, (x, y, l) => (hash(x, y >> 1) < 0.07 ? "W" : "K"), 0);
    // 後ろ足と肉球
    for (const [x, d] of [[45, -1], [95, 1]]) {
      ell(x, 127, 15, 12, fur(0.2), 2.8, d * 0.3);
      ell(x + d, 130, 6, 5, [0.55, 1.2], 1.4);
      for (let i = -1; i <= 1; i++) ell(x + d + i * 6, 122 + Math.abs(i) * 2, 2.2, 2.4, "W", 1.2);
    }
    // 前足
    for (const [x, d] of [[55, -1], [85, 1]]) {
      cap(x + d * 3, 95, x, 116, 7.5, 8, fur(0.18), 2.4);
      path(curve([x + d * 10, 97], [x + d * 9, 110], [x + d * 6, 119], 8), "W", 1.6);
      for (const dx of [-3, 2]) seg(x + dx, 119, x + dx, 123, "W", 1);
    }
    // 縫い目
    for (let y = 99; y < 130; y += 5) seg(70, y, 70, y + 2, "W", 1);
  }
  function ear(x, y, d, w) {
    poly([[x - d * 14, y + 17], [x + d * (3 + w), y - 18], [x + d * 8, y - 16 + w], [x + d * 15, y + 14]], fur(0.6), 2.8);
    poly([[x - d * 7, y + 13], [x + d * (4 + w), y - 11], [x + d * 10, y + 12]], (X, Y) => (mod(X + Y, 3) === 0 ? "K" : "W"), 1.6);
    ell(x + d * 3, y + 10, 4, 7, fur(0.2), 0, d * 0.5);
  }
  function head(blink) {
    const cy = 59;
    // 頬の張った頭
    poly([[70, cy - 30], [90, cy - 26], [103, cy - 13], [106, cy + 3], [115, cy + 15], [103, cy + 17], [101, cy + 24], [88, cy + 29], [70, cy + 32], [52, cy + 29], [39, cy + 24], [37, cy + 17], [25, cy + 15], [34, cy + 3], [37, cy - 13], [50, cy - 26]], fur(0.68), 2.8);
    // 白い頬・眉・口元
    for (const d of [-1, 1]) {
      poly([[70 + d * 19, cy + 3], [70 + d * 33, cy + 2], [70 + d * 41, cy + 13], [70 + d * 31, cy + 14], [70 + d * 30, cy + 21], [70 + d * 17, cy + 20]], [0.86, 1.1], 0);
      ell(70 + d * 16, cy - 13, 8, 4.5, "W", 0, d * 0.35);
      cap(70 + d * 16, cy + 1, 70 + d * 24, cy + 18, 4.5, 3, fur(0.22), 0);
      ell(70 + d * 15, cy + 1, 7, 7.5, "K", 0);
      if (blink) path(curve([70 + d * 15 - 5, cy + 1], [70 + d * 15, cy + 5], [70 + d * 15 + 5, cy + 1], 8), "W", 2);
      else {
        ell(70 + d * 14.5, cy + 0.5, 5.2, 5.8, "W", 0);
        ell(70 + d * 14, cy + 1.2, 4, 4.6, "K", 0);
        rect(Math.round(70 + d * 14) - 3, cy - 2, 3, 3, "W");
        dot(70 + d * 14 + 1, cy + 3, 2);
      }
    }
    ell(70, cy + 17, 15, 11, [0.85, 1.15], 1.4);
    poly([[64, cy + 10], [76, cy + 10], [72, cy + 16], [68, cy + 16]], "K", 1);
    rect(66, cy + 11, 3, 1, "W");
    seg(70, cy + 16, 70, cy + 20, "K", 1.4);
    path([[63, cy + 20], [66, cy + 23], [70, cy + 20], [74, cy + 23], [77, cy + 20]], "K", 1.5);
    for (let y = cy - 27; y < cy - 9; y += 5) seg(70, y, 70, y + 2, "K", 1);
  }
  function scene(f, t) {
    const sw = Math.sin(t * 2) * 5;
    tail(sw);
    bake("body", body);
    const dy = Math.round(Math.sin(t * 2 - 0.5) * 1.6);
    const wig = Math.sin(t * 4) * 2.5, blink = f >= 31 && f < 34;
    ear(43, 37 + dy, -1, wig);
    ear(97, 37 + dy, 1, -wig * 0.5);
    bake(blink ? "shut" : "head", () => head(blink), 0, dy);
    twinkle(f, 8, 22, 100, 5);
    twinkle(f, 26, 128, 42, 6);
    twinkle(f, 40, 17, 62, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return toy_plush_red_panda_mono;
},
function(){
const deco_porcelain_delft_windmill_mono = (() => {
  // 青と白の絵付けが繊細なオランダ陶器の風車像　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function glaze(x0, x1) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      if (u > 0.18 && u < 0.27) return "W";
      if (u < 0.62) return 1;
      return 1 - (u - 0.62) * 1.5;
    };
  }
  // コバルト絵付けの花
  function bloom(x, y, r) {
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - 1.57;
      ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.62, r * 0.62, hatch(3, 1, 1, 2), 1);
    }
    ell(x, y, r * 0.45, r * 0.45, "W", 1);
  }
  function tower() {
    // 台皿
    ell(78, 132, 55, 10, [0.2, 0.8], 2.5);
    ell(78, 129, 55, 10, [0.8, 1.15], 2.2);
    arc(78, 129, 48, 7.5, 0, TAU, "K", 1.6);
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * TAU;
      ell(78 + Math.cos(a) * 51.5, 129 + Math.sin(a) * 8.8, 1.6, 1.2, "K", 0);
    }
    // 塔
    poly([[57, 58], [99, 58], [111, 127], [45, 127]], glaze(45, 111), 2.8);
    arc(78, 122, 31, 6, 0.1, Math.PI - 0.1, "K", 3);
    arc(78, 116, 30, 5, 0.15, Math.PI - 0.15, "K", 1.2);
    for (let x = 55; x <= 101; x += 9) {
      path([[x - 3, 119], [x, 116 + 6], [x + 3, 119]], "K", 1.4);
    }
    // 扉と窓
    poly([[71, 125], [71, 106], [74, 101], [78, 99], [82, 101], [85, 106], [85, 125]], hatch(4, 1, 0, 3), 2);
    seg(78, 101, 78, 124, "W", 1.2);
    dot(82, 113, 2); dot(82, 114, 2);
    for (const x of [63, 93]) {
      ell(x, 95, 5, 6, "K", 0);
      ell(x, 95, 3.2, 4.2, "W", 0);
      seg(x, 90, x, 100, "K", 1.2); seg(x - 4, 95, x + 4, 95, "K", 1.2);
    }
    bloom(58, 108, 4.5);
    bloom(98, 108, 4.5);
    path(curve([54, 100], [52, 88], [61, 82], 8), "K", 1.4);
    path(curve([102, 100], [104, 88], [95, 82], 8), "K", 1.4);
    // 回廊と屋根
    rect(52, 56, 53, 6, "K");
    for (let x = 55; x < 104; x += 6) rect(x, 58, 3, 2, "W");
    poly([[56, 56], [57, 42], [64, 31], [78, 25], [92, 31], [99, 42], [100, 56]], glaze(56, 100), 2.8);
    for (const x of [66, 78, 90]) path(curve([78, 27], [x, 36], [x + (x - 78) * 0.5, 55], 10), "K", 1.8);
    arc(78, 55, 21, 3, 0, Math.PI, "K", 3);
    ell(78, 21, 4.5, 4.5, hatch(3, 1, 1, 2), 2);
    seg(78, 14, 78, 17, "W", 2.4, 1.6);
  }
  function sail(a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [78 + u * ca - v * sa, 57 + u * sa + v * ca];
    poly([P(12, 1), P(46, 1), P(46, 15), P(14, 15)], "W", 2.4);
    for (let u = 14; u <= 36; u += 10.5) {
      poly([P(u + 2, 4), P(u + 9, 4), P(u + 9, 12), P(u + 2, 12)], (x, y) => (mod(x + y, 3) === 0 ? "W" : "K"), 0);
      const c = P(u + 5.5, 8);
      bead(c[0], c[1], 1, 1);
    }
    const s = P(4, 0), e = P(48, 0);
    seg(s[0], s[1], e[0], e[1], "W", 3.4, 1.8);
  }
  function scene(f, t) {
    bake("tower", tower);
    const rot = f / 48 * (Math.PI / 2) + 0.42;
    for (let i = 0; i < 4; i++) sail(rot + i * Math.PI / 2);
    ell(78, 57, 8, 8, "W", 2.2);
    ell(78, 57, 4.5, 4.5, hatch(3, 1, 1, 2), 1);
    dot(76, 55, 2); dot(77, 55, 2); dot(76, 56, 2);
    twinkle(f, 3, 68, 40, 6);
    twinkle(f, 19, 55, 118, 5);
    twinkle(f, 34, 108, 130, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return deco_porcelain_delft_windmill_mono;
},
function(){
const mat_raw_kintsugi_gold_powder_mono = (() => {
  // 漆器を継ぐ純金粉が入った小さな紙包み　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function paper() {
    // 開いた和紙
    poly([[11, 101], [72, 62], [145, 96], [83, 143]], (x, y) => (hash(x >> 1, y) < 0.035 ? "K" : "W"), 2.8);
    poly([[11, 101], [83, 143], [80, 126], [30, 98]], (x, y, l) => (mod(x - y, 6) === 0 ? "K" : 0.82), 1.8);
    poly([[145, 96], [83, 143], [80, 126], [127, 93]], (x, y) => (mod(x + y, 4) === 0 ? "K" : 0.62), 1.8);
    poly([[72, 62], [145, 96], [127, 93], [76, 74]], 0.8, 1.6);
    poly([[72, 62], [11, 101], [30, 98], [76, 74]], [0.85, 1.1], 1.6);
    seg(30, 98, 76, 74, "K", 1);
    seg(76, 74, 127, 93, "K", 1);
    // 金粉の山
    const mound = [[33, 108], [45, 98], [55, 87], [65, 73], [72, 64], [80, 63], [88, 72], [96, 84], [108, 96], [120, 105], [110, 113], [94, 119], [74, 120], [53, 117], [39, 113]];
    poly(mound, (x, y) => {
      const ridge = 76 + (y - 64) * 0.18;
      const h = hash(x, y);
      let l = x < ridge ? 0.82 - (y - 64) / 220 : 0.46 - (y - 64) / 260;
      if (y > 109) l -= 0.18;
      if (h > 0.9) return "W";
      if (h < 0.1) return "K";
      return clamp(l);
    }, 2.6);
    path([[75, 65], [73, 80], [80, 93], [77, 108]], "W", 1.6);
    // こぼれた粒
    for (let i = 0; i < 26; i++) {
      const x = 28 + hash(i, 1) * 98, y = 112 + hash(i, 2) * 17;
      if (inside([[24, 105], [80, 122], [128, 100], [84, 136]], x, y)) {
        dot(x, y, 1); dot(x + 1, y, 1); if (i % 3 === 0) { dot(x, y - 1, 1); }
      }
    }
  }
  function shard() {
    // 金で継いだ黒漆の器のかけら
    poly([[13, 40], [30, 21], [52, 24], [59, 42], [48, 57], [23, 60]], (x, y) => (x - y > 2 && x - y < 6 ? "W" : 0.04), 2.8);
    arc(36, 41, 17, 14, 3.4, 4.6, "W", 2);
    path([[31, 23], [34, 33], [29, 40], [38, 47], [36, 58]], "W", 3.6, 1.4);
    path([[34, 33], [46, 34], [56, 41]], "W", 3, 1.4);
    for (const [x, y] of [[31, 28], [33, 43], [46, 34], [36, 52]]) dot(x, y, 1);
  }
  function brush() {
    seg(142, 14, 110, 52, "W", 7, 2.4);
    seg(142, 15, 112, 51, 0.25, 2);
    cap(112, 49, 106, 57, 5, 5, hatch(3, 1, -1, 1), 2.2);
    cap(105, 58, 93, 72, 5, 1, (x, y, l) => (mod(x * 1 + y, 3) === 0 ? "K" : clamp(l)), 2.2);
  }
  function scene(f, t) {
    bake("paper", () => { paper(); shard(); });
    const lift = Math.round(Math.sin(t) * 2.5);
    bake("brush", brush, 0, lift);
    // 穂先からこぼれる金の粒
    for (let i = 0; i < 4; i++) {
      const k = mod(f + i * 6, 24);
      const x = 92 - k * 0.45 + Math.sin(k * 0.7 + i) * 1.2, y = 74 + lift + k * k * 0.06 + k * 0.5;
      if (y < 98) bead(x, y, k % 6 < 3 ? 1 : 0.5, 1.2);
    }
    const stars = [[61, 85, 0, 7], [86, 99, 8, 6], [76, 67, 16, 7], [50, 106, 22, 5], [100, 106, 29, 5], [72, 103, 35, 6], [91, 80, 41, 4], [33, 36, 12, 4]];
    for (const [x, y, at, R] of stars) twinkle(f, at, x, y, R);
    // 舞う金の微粒子
    for (let i = 0; i < 12; i++) {
      const k = mod(f / 48 + hash(i, 5), 1);
      const x = 40 + hash(i, 9) * 74 + Math.sin(k * TAU + i) * 3, y = 92 - k * 40 - hash(i, 4) * 12;
      if (k > 0.1 && k < 0.8 && !(x > 88 && y < 74)) bead(x, y, k < 0.45 ? 0.8 : 0.4, 1);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return mat_raw_kintsugi_gold_powder_mono;
}
]);
