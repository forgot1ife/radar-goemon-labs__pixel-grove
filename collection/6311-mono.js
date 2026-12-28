window.pixelBatch("6311-mono",[
function(){
const crystal_stepping_tile_mono = (() => {
  // 水晶の浮遊踏み石　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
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
    commit(idx, val, lw);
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
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  // まとめて描いて全体に一つの輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かないレイヤーは一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  const TOP = [[18, 58], [46, 34], [110, 34], [138, 58], [110, 80], [46, 80]];
  function crystal() {
    group(() => {
      poly([[18, 58], [46, 80], [52, 100], [78, 123]], [0.45, 0.85], 0);
      poly([[46, 80], [110, 80], [104, 100], [78, 123], [52, 100]], [0.2, 0.55], 0);
      poly([[110, 80], [138, 58], [78, 123], [104, 100]], [0.02, 0.3], 0);
      poly(TOP, [0.8, 1.15], 0);
    }, 2.6);
    for (const p of [[[18, 58], [46, 80], [110, 80], [138, 58]], [[46, 80], [52, 100], [78, 123], [104, 100], [110, 80]]]) {
      path(p, "K", 3);
      path(p.map(q => [q[0], q[1] - 1.5]), "W", 1);
    }
    path([[52, 100], [78, 108], [104, 100]], "W", 1);
    path([[78, 80], [78, 123]], "W", 1.6);
    // 上面のカット
    const inner = [[40, 57], [56, 44], [100, 44], [116, 57], [100, 69], [56, 69]];
    poly(inner, (x, y) => (x * 0.55 + y) % 30 < 6 ? "W" : 0.72 + (y - 44) * 0.008, 1.4);
    for (let i = 0; i < 6; i++) path([TOP[i], inner[i]], "K", 1);
    path([[46, 35.5], [110, 35.5]], "W", 1.6);
  }
  function scene(f, ph) {
    const dy = Math.round(Math.sin(ph) * 5);
    // 足元の影
    const sr = 36 - dy;
    area(78 - sr, 134, 78 + sr, 146, (x, y) => {
      const u = (x - 78) / sr, v = (y - 140) / 5.5, d = u * u + v * v;
      return d > 1 ? 0 : ink(d < 0.45 ? 0.12 : 0.5, x, y);
    }, 0);
    bake("crystal", crystal, 0, dy);
    // 内部で脈打つ光の筋
    const pulse = (f % 24) / 24;
    for (const [x0, y0, x1, y1, k] of [[60, 66, 84, 46, 0], [78, 68, 98, 52, 0.33], [44, 58, 58, 47, 0.66]]) {
      const t = (pulse + k) % 1, w = Math.sin(t * Math.PI);
      if (w > 0.25) {
        path([[x0, y0 + dy], [x1, y1 + dy]], "K", 1);
        path([[x0 + 2, y0 + 2 + dy], [x1 + 2, y1 + 2 + dy]], "W", w * 3);
      }
      const yy = 84 + t * 24;
      path([[62 + k * 30, yy + dy], [68 + k * 30, yy + 5 + dy]], "W", w * 2.6);
    }
    for (let k = 0; k < 5; k++) {
      const t = ((f + k * 10) % 48) / 48, x = [20, 138, 32, 126, 78][k], y = [96, 92, 120, 116, 24][k];
      const c = y - Math.sin(t * TAU) * 6 + dy * 0.4;
      poly([[x, c - 6], [x + 4, c], [x, c + 6], [x - 4, c]], [0.3, 1.2], 1.6);
    }
    twinkle(f, 2, 40, 36 + dy, 7);
    twinkle(f, 18, 132, 36 + dy, 5);
    twinkle(f, 32, 104, 74 + dy, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_stepping_tile_mono;
},
function(){
const pleated_tartan_cape_mono = (() => {
  // 格子柄のショートケープ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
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
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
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
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // まとめて描いて全体に一つの輪郭を付ける
  // 動かないレイヤーは一度だけ描いて使い回す
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  const HALF = Float32Array.from({ length: S }, (_, y) => 24 + 40 * Math.pow(clamp((y - 36) / 90), 0.7));
  const BEND = Float32Array.from({ length: 401 }, (_, i) => Math.asin(i / 200 - 1) * 46 + 200);
  function scene(f, ph) {
    const hem = u => 122 + 8 * u * u + Math.sin(u * 11 - ph) * 5;
    const half = y => HALF[Math.round(y)];
    const skew = Float32Array.from({ length: S }, (_, y) => Math.sin(y * 0.05 - ph) * 2 * clamp((y - 60) / 60));
    // 裏地
    area(12, 90, 144, 142, (x, y) => {
      const u = (x - 78) / half(y);
      return Math.abs(u) <= 1 && y > 90 && y < hem(u) + 6 ? ink(0.12, x, y) : 0;
    }, 2);
    // 格子柄の表地
    area(12, 36, 144, 142, (x, y) => {
      const u = (x - 78 - skew[y]) / HALF[y];
      if (u < -1 || u > 1 || y < 36 + 6 * u * u || y > 135) return 0;
      const wave = Math.sin(u * 11 - ph);
      if (y > 122 + 8 * u * u + wave * 5) return 0;
      const a = BEND[Math.round(u * 200 + 200)] % 26;
      const b = (y + 6 * u * u + wave * 2 * clamp((y - 60) / 60)) % 26;
      const va = a < 9, vb = b < 9;
      let t = va && vb ? 0.06 : va || vb ? 0.34 : 0.72;
      if (Math.abs(a - 17) < 1.1 || Math.abs(b - 17) < 1.1) t = "W";
      if (Math.abs(a - 4.5) < 0.6 || Math.abs(b - 4.5) < 0.6) t = 0.75;
      if (Math.abs(a - 21) < 0.6 || Math.abs(b - 21) < 0.6) t = "K";
      if (typeof t === "number") {
        // ひだの陰影
        const s = Math.cos(u * 11 - ph) * clamp((y - 48) / 50);
        t += s * 0.22 - Math.max(0, u - 0.45) * 0.5 + Math.max(0, -u - 0.5) * 0.3;
        t = clamp(t);
      }
      return ink(t, x, y);
    }, 2.4);
    // 裾の折り返しとひだの線
    const edge = [];
    for (let i = -20; i <= 20; i++) { const u = i / 20; edge.push([78 + u * half(hem(u)), hem(u) - 4]); }
    path(edge, "W", 2);
    path(edge.map(p => [p[0], p[1] - 2.4]), "K", 1.6);
    for (let k = -2; k <= 2; k++) {
      const u = Math.sin((Math.PI * 1.5 + k * TAU + ph) / 11);
      const c = (Math.PI + k * TAU + ph) / 11;
      if (Math.abs(c) < 0.95) path([[78 + c * 26, 62], [78 + c * half(96), 96], [78 + c * half(hem(c)), hem(c) - 5]], "K", 2);
      if (Math.abs(u) < 0.9) path([[78 + u * half(90), 90], [78 + u * half(hem(u)), hem(u) - 8]], "W", 1);
    }
    // 立て衿
    poly([[52, 20], [66, 25], [78, 27], [90, 25], [104, 20], [106, 40], [78, 48], [50, 40]], (x, y, l) => ((x + y) % 6 === 0 ? "K" : 0.15 + l * 0.6), 2.4);
    path([[55, 24], [66, 29], [78, 31], [90, 29], [101, 24]], "W", 2);
    // 金の留め具と鎖
    const sag = 58 + Math.sin(ph * 2) * 1.5;
    const chain = bez([60, 47], [66, sag + 4], [90, sag + 4], [96, 47], 8);
    for (const p of chain) { ell(p[0], p[1], 2.8, 2.8, "W", 1.4); dot(p[0], p[1], 1); }
    for (const x of [59, 97]) {
      ell(x, 45, 8, 8, (X, Y, l) => l > 0.55 ? "W" : 0.15 + l, 2);
      ell(x, 45, 3.5, 3.5, 0.3, 1); dot(x - 1, 43, 2);
    }
    twinkle(f, 8, 56, 42, 6);
    twinkle(f, 30, 100, 41, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pleated_tartan_cape_mono;
},
function(){
const iced_hojicha_latte_mono = (() => {
  // 二層の冷たいほうじ茶ラテ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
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
    commit(idx, val, lw);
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
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (cx, cy, a, pts) => pts.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  // まとめて描いて全体に一つの輪郭を付ける
  // 動かないレイヤーは一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  const L = y => 40 + (y - 36) * 0.11, R = y => 116 - (y - 36) * 0.11;
  function straw() {
    tube([[92, 74], [112, 14]], 4.5, 4.5, (x, y) => (x + y * 2) % 14 < 6 ? 0.25 : "W", 2);
  }
  function scene(f, ph) {
    bake("straw", straw);
    const surf = x => 93 + Math.sin(x * 0.12 + ph) * 3 + Math.sin(x * 0.27 - ph * 2) * 1.6;
    // グラスと中身
    area(36, 36, 120, 142, (x, y) => {
      if (x < L(y) || x > R(y) || y < 36 || y > 141 - Math.pow((x - 78) / 30, 4) * 4) return 0;
      const k = (x - L(y)) / (R(y) - L(y));
      let t;
      if (y < 46) t = 0.96;
      else if (y > 133) t = k > 0.75 ? 0.45 : 0.8;
      else if (y < surf(x)) t = y < 50 ? "W" : 0.14 + (k < 0.16 ? 0.24 : 0) + (y > surf(x) - 5 ? 0.3 : 0);
      else t = k > 0.82 ? 0.7 : k > 0.66 ? 0.86 : "W";
      // ミルクに垂れる筋
      for (const [sx, len] of [[58, 18], [76, 11], [95, 23]]) {
        const d = y - surf(x), wx = sx + Math.sin(y * 0.2 + ph + sx) * 2.5;
        if (d > 0 && d < len && Math.abs(x - wx) < 3.2 * (1 - d / len)) t = 0.45;
      }
      return ink(t, x, y);
    }, 2.4);
    // 氷
    for (const [x, y, a, k] of [[64, 57, -0.3, 0], [89, 62, 0.35, 2], [75, 74, 0.12, 4]]) {
      const by = y + Math.sin(ph * 2 + k) * 3, P = q => rot(x, by, a + Math.sin(ph + k) * 0.08, q);
      poly(P([[-9, -6], [-6, -9], [7, -8], [9, -5], [8, 7], [5, 9], [-7, 8], [-9, 5]]), (X, Y, l) => 0.25 + l * 0.7, 1.6);
      path(P([[-6, 5], [-6, -5], [5, -6]]), "W", 1.6);
      path(P([[-1, 6], [6, 5], [6, -1]]), "K", 1);
    }
    // 飲み口の縁
    path(arc(78, 37, 38, 6, 0, TAU, 48), "K", 4);
    path(arc(78, 37, 37, 5, 0, TAU, 48), "W", 1.4);
    path([[47, 50], [52, 126]], "W", 3.4);
    path([[55, 112], [56, 128]], "W", 1.4);
    path([[108, 52], [103, 120]], "W", 1.4);
    // 結露の雫
    for (const [x, y0, k] of [[103, 62, 0], [56, 74, 17], [96, 104, 31]]) {
      const t = ((f + k) % 48) / 48, y = y0 + t * t * 26;
      poly([[x, y - 6], [x + 3.5, y], [x + 2, y + 3], [x - 2, y + 3], [x - 3.5, y]], "W", 1.6);
      dot(x + 1, y + 1, 1); dot(x + 2, y, 1);
    }
    twinkle(f, 6, 50, 56, 5);
    twinkle(f, 28, 100, 50, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_hojicha_latte_mono;
},
function(){
const clockwork_tin_whale_mono = (() => {
  // ぜんまい仕掛けのブリキ鯨　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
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
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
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
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, line) => tube([[x0, y0], [x1, y1]], r0, r1, tone, line);
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const rot = (cx, cy, a, pts) => pts.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  // まとめて描いて全体に一つの輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かないレイヤーは一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  function body() {
    group(() => {
      ell(68, 92, 54, 39, (x, y, l) => y > 98 + Math.sin((x - 20) * 0.045) * 7 ? null : 0.02 + l * 0.72, 0);
      ell(68, 92, 54, 39, (x, y, l) => y <= 98 + Math.sin((x - 20) * 0.045) * 7 ? null : 0.45 + l * 0.85, 0);
    }, 2.6);
    // 継ぎ目と腹の溝
    const seam = [];
    for (let x = 16; x <= 120; x += 4) seam.push([x, 98 + Math.sin((x - 20) * 0.045) * 7]);
    path(seam, "K", 2.4);
    path(seam.map(p => [p[0], p[1] - 2]), "W", 1);
    for (const [y, x0, x1] of [[112, 30, 98], [119, 38, 90], [125, 50, 80]]) path(bez([x0, y - 3], [x0 + 16, y + 2], [x1 - 16, y + 2], [x1, y - 3], 16), "K", 1);
    for (let x = 26; x <= 112; x += 14) { const y = 93 + Math.sin((x - 20) * 0.045) * 7; ell(x, y, 2, 2, "W", 1); }
    path(bez([28, 75], [40, 60], [58, 55], [76, 56], 20), "W", 3.4);
    path([[82, 57], [90, 60]], "W", 2);
    // 目と口
    ell(38, 84, 9, 9, "W", 2); ell(36.5, 84, 5, 5.5, "K", 0); dot(34, 82, 2); dot(35, 82, 2); dot(34, 81, 2);
    path(bez([16, 100], [24, 108], [34, 109], [42, 105], 12), "K", 2.4);
    ell(46, 98, 5, 2.5, (x, y) => (x + y) & 1 ? "K" : "W", 0);
    // 鍵の座金
    ell(74, 54, 10, 4, [0.3, 1.2]);
  }
  function scene(f, ph) {
    const flap = Math.sin(ph * 2) * 0.28;
    const P = q => rot(112, 88, -0.35 + flap, q);
    // 尾びれ
    group(() => {
      tube(P([[-8, 0], [10, -1], [20, -5]]), 11, 5, [0.05, 0.7], 0);
      poly(P([[16, -5], [20, -18], [33, -25], [31, -14], [27, -6], [34, 0], [37, 11], [24, 6], [17, 0]]), [0.2, 0.8], 0);
    }, 2.4);
    path(P([[21, -7], [30, -21]]), "W", 1.4);
    path(P([[22, -1], [33, 8]]), "K", 1.4);
    bake("body", body);
    // 胸びれ
    const fa = 0.55 + Math.sin(ph * 2 + 1.5) * 0.18;
    poly(rot(66, 102, fa, [[-4, -6], [8, -7], [26, 2], [27, 7], [12, 9], [0, 6]]), [0.15, 0.75], 2);
    path(rot(66, 102, fa, [[2, -2], [21, 4]]), "W", 1.4);
    // ぜんまいの鍵
    const w = Math.cos(ph * 2), W = Math.max(0.16, Math.abs(w));
    cap(74, 54, 74, 38, 3.4, 3.4, [0.2, 1]);
    for (const s of [-1, 1]) {
      const x = 74 + s * 14 * W;
      ell(x, 31, 13 * W + 1.5, 11, (X, Y, l) => (s * w > 0 ? 0.15 : 0.02) + l * 0.55, 2);
      if (W > 0.35) ell(x + s, 31, 6 * W, 4.5, "K", 0);
      path([[x - 7 * W, 23.5], [x + 1, 22.5]], "W", 1.4);
    }
    ell(74, 34, 4, 6, [0.3, 1.2]);
    // 水しぶきの泡
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 48) / 48;
      const x = 22 + k * 3 + Math.sin(t * TAU + k) * 4, y = 58 - t * 30, r = 2 + (k % 2) * 1.8;
      if (t < 0.9) { ell(x, y, r, r, "W", 1.6); dot(x + 1, y + 1, 1); }
    }
    for (let i = 0; i < 6; i++) {
      const x = 26 + i * 19 + ((f % 24) - 12) * 0.4, y = 138 + Math.sin(ph * 2 + i) * 2;
      path([[x, y], [x + 3, y - 2], [x + 7, y - 2], [x + 10, y]], "K", 2);
    }
    twinkle(f, 10, 40, 66, 6);
    twinkle(f, 34, 96, 72, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_tin_whale_mono;
},
function(){
const archery_quiver_stand_mono = (() => {
  // 競技アーチェリーの矢立て　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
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
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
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
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  function box(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const qx = Math.max(x0 + r - x, x - (x1 - r), 0), qy = Math.max(y0 + r - y, y - (y1 - r), 0);
      if (x < x0 || x > x1 || y < y0 || y > y1 || qx * qx + qy * qy > r * r + 0.5) return 0;
      return tint(tone, x, y, clamp(1 - ((x - x0) / w * 0.6 + (y - y0) / h * 0.4)));
    }, line);
  }
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, line) => tube([[x0, y0], [x1, y1]], r0, r1, tone, line);
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  const rot = (cx, cy, a, pts) => pts.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  // まとめて描いて全体に一つの輪郭を付ける
  // 動かないレイヤーは一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  function stand() {
    cap(62, 112, 36, 142, 3.5, 3.5, [0.05, 0.7]);
    cap(94, 112, 120, 142, 3.5, 3.5, [0.05, 0.7]);
    cap(78, 126, 78, 144, 3.5, 3.5, [0.05, 0.6]);
    for (const x of [35, 121]) ell(x, 143, 5, 3, "K", 0);
  }
  function quiver() {
    poly([[54, 74], [102, 74], [96, 132], [88, 137], [68, 137], [60, 132]], (x, y) => {
      const k = (x - 54) / 48, lit = 1 - Math.abs(k - 0.3) * 1.3;
      const s = y - (x - 78) * 0.45;
      if (s > 92 && s < 109) return 0.65 + lit * 0.55;
      if (s >= 111 && s < 115) return "W";
      return 0.02 + lit * 0.5;
    }, 2.6);
    for (const y of [75, 126]) box(y === 75 ? 51 : 58, y, y === 75 ? 55 : 41, 8, 3, [0.25, 1.15]);
    path([[62, 86], [65, 122]], "W", 2);
    ell(86, 101, 8, 8, "W", 1.6); ell(86, 101, 5, 5, "K", 0); ell(86, 101, 2.4, 2.4, "W", 0);
  }
  function scene(f, ph) {
    bake("stand", stand);
    const STYLES = [() => 0.08, (u) => (u % 6 < 3 ? "K" : "W"), (u, x, y) => (x % 4 === 0 && y % 4 === 0) ? "K" : "W",
      (u, x, y) => (x + y) % 4 < 2 ? "K" : "W", () => 0.55, () => "W"];
    const ARROWS = [[58, -0.34, 51, 0], [96, 0.34, 51, 3], [67, -0.19, 60, 1], [88, 0.2, 62, 2], [74, -0.04, 55, 4], [82, 0.08, 47, 5]];
    ARROWS.forEach(([x, a, len, st], i) => {
      const P = q => rot(x, 80, a + Math.sin(ph + i * 1.1) * 0.025, q);
      path(P([[0, 0], [0, -len]]), "K", 4);
      path(P([[0, 0], [0, -len]]), "W", 1);
      const wob = Math.sin(ph * 2 + i) * 1.2;
      for (const s of [-1, 1]) {
        const pts = P([[0, -len + 14], [s * 8 + wob, -len + 10], [s * 8 + wob, -len - 6], [0, -len - 1]]);
        poly(pts, (X, Y) => STYLES[st](-(X - x) * Math.sin(a) + Y + 200, X, Y), 1.6);
      }
      path(P([[0, -len + 14], [0, -len - 4]]), "K", 1.4);
    });
    bake("quiver", quiver);
    // 前に立てかけた金の鏃の矢
    const P = q => rot(116, 140, 0.13, q);
    path(P([[0, 0], [0, -76]]), "K", 4); path(P([[0, 0], [0, -76]]), "W", 1);
    poly(P([[0, -96], [8, -76], [2.5, -79], [0, -73], [-2.5, -79], [-8, -76]]), (x, y, l) => l > 0.55 ? "W" : 0.3 + l * 0.5, 2);
    path(P([[0, -93], [0, -80]]), "K", 1);
    const [gx, gy] = P([[1, -93]])[0];
    twinkle(f, 4, gx, gy, 8);
    twinkle(f, 24, 80, 30, 4);
    twinkle(f, 34, gx + 3, gy + 14, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archery_quiver_stand_mono;
},
function(){
const amber_glass_suncatcher_mono = (() => {
  // 琥珀ガラスの窓飾り　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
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
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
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
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // まとめて描いて全体に一つの輪郭を付ける
  // 動かないレイヤーは一度だけ描いて使い回す
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  function scene(f, ph) {
    const turn = Math.sin(ph) * 0.95, sx = 0.55 + 0.45 * Math.cos(turn);
    const sway = Math.sin(ph) * 2;
    const cx = 78 + sway, cy = 66, X = dx => cx + dx * sx;
    // 吊り紐と金具
    path([[78, 12], [cx, 24]], "K", 3);
    ell(78, 14, 4.5, 4.5, "W", 1.4); ell(78, 14, 1.6, 1.6, "K", 0);
    ell(cx, 23, 5, 5, [0.3, 1.2], 1.6);
    // 金の輪
    const gold = (x, y) => {
      const a = Math.atan2(y - cy, x - cx);
      return Math.sin(a * 3 - ph * 2) > 0.55 ? "W" : Math.sin(a * 3 - ph * 2) < -0.7 ? 0.12 : 0.55;
    };
    tube(arc(cx, cy, 43 * sx, 43, 0, TAU, 56), 4.5, 4.5, gold, 2);
    // 切子のひし形
    const V = [[X(0), cy - 37], [X(32), cy], [X(0), cy + 37], [X(-32), cy]];
    const M = [[X(0), cy - 17], [X(14), cy], [X(0), cy + 17], [X(-14), cy]];
    const lum = i => 0.52 + 0.42 * Math.cos(i * TAU / 4 - 3.9 + turn * 2.2);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, v = lum(i);
      poly([V[i], V[j], M[j], M[i]], (x, y) => clamp(v + ((x + y) % 14 < 2 ? 0.3 : 0)), 1.6);
    }
    poly(M, (x, y) => (x - y + 156) % 12 < 3 ? "W" : 0.75, 1.6);
    path([V[0], M[0], M[3], V[3]], "W", 1);
    for (const i of [0, 2]) path([V[i], M[i]], "K", 1.6);
    // 輪とひしの留め金
    for (const [x, y] of [[0, -39], [32, 0], [0, 39], [-32, 0]]) ell(X(x), cy + y, 3, 3, "W", 1.4);
    // 下の雫玉
    for (const [dx, len, r, k] of [[-25, 14, 6, 0], [0, 22, 8, 1.6], [25, 14, 6, 3.2]]) {
      const x0 = X(dx), y0 = dx ? cy + 35 : cy + 47, sw = Math.sin(ph * 2 + k) * 2.4;
      const x = x0 + sw, y = y0 + len;
      path([[x0, y0], [x, y - r]], "K", 2);
      ell(x0 + sw * 0.4, y0 + len * 0.3, 2.6, 2.6, "W", 1.2);
      poly([[x, y - r - 3], [x + r * 0.8, y], [x + r * 0.7, y + r * 0.7], [x, y + r], [x - r * 0.7, y + r * 0.7], [x - r * 0.8, y]],
        (X2, Y2) => X2 < x - 1 ? (Y2 < y + 1 ? "W" : 0.7) : (Y2 < y ? 0.45 : 0.15), 1.8);
    }
    // 光の粒
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 6) % 24) / 24, a = k * TAU / 8 + 0.35, d = 50 + t * 14;
      if (t < 0.85) spark(78 + Math.cos(a) * d, cy + Math.sin(a) * d * 0.95, Math.sin(t * Math.PI) * 3.2);
    }
    twinkle(f, 6, X(-12), cy - 14, 7);
    twinkle(f, 30, X(14), cy + 8, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_glass_suncatcher_mono;
},
function(){
const ceramic_ocarina_bird_mono = (() => {
  // 小鳥形の陶器オカリナ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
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
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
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
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, line) => tube([[x0, y0], [x1, y1]], r0, r1, tone, line);
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // まとめて描いて全体に一つの輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かないレイヤーは一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  const glaze = (x, y, l) => 0.02 + l * 0.82;
  function bird() {
    // 尾と吹き口
    poly([[44, 92], [17, 71], [22, 86], [15, 92], [27, 100], [23, 108], [50, 116]], glaze, 2.4);
    path([[18, 76], [42, 98]], "W", 1.6); path([[17, 92], [40, 105]], "K", 1.6);
    cap(62, 124, 54, 137, 10, 7.5, [0.15, 1.05]);
    ell(54, 137, 6.5, 4, "K", 0, 0.55); ell(54, 137, 3.5, 1.6, "W", 0, 0.55);
    group(() => {
      ell(72, 101, 44, 31, glaze, 0);
      ell(103, 76, 25, 24, glaze, 0);
    }, 2.6);
    // 腹の素焼き部分
    area(30, 104, 116, 134, (x, y) => {
      const u = (x - 72) / 43, v = (y - 101) / 30, top = 116 + Math.sin(x * 0.28) * 2.5 - (x - 72) * 0.06;
      if (u * u + v * v > 1 || y < top) return 0;
      return y < top + 1.6 ? 1 : ink(hash(x, y) > 0.93 ? "K" : 0.92 - Math.max(0, u) * 0.5, x, y);
    }, "in");
    path(bez([40, 92], [46, 78], [62, 73], [78, 74], 20), "W", 3.4);
    path(bez([88, 66], [92, 57], [100, 55], [108, 57], 14), "W", 3);
    path([[82, 79], [84, 76]], "W", 2);
    // くちばしと目
    poly([[124, 70], [141, 79], [125, 88]], (x, y) => y < 79 ? "W" : 0.45, 2.4);
    path([[126, 79], [138, 79]], "K", 1.4);
    ell(110, 71, 6.5, 7, "W", 1.4); ell(111, 72, 4, 4.5, "K", 0); dot(109, 70, 2); dot(110, 70, 2);
    ell(107, 87, 6, 3, (x, y) => (x + y) & 1 ? "K" : "W", 0);
    // 指穴
    for (const [x, y, r] of [[55, 97, 5.5], [71, 101, 6], [87, 100, 5.5], [76, 85, 4.5]]) {
      ell(x, y, r + 1.6, r + 1.2, "W", 1);
      ell(x, y, r - 0.6, r - 1, "K", 0);
      path(arc(x, y, r - 2, r - 2.4, 0.4, 1.8, 6), 0.5, 1);
    }
  }
  function note(x, y, beam) {
    ell(x, y, 4.5, 3.5, "W", 2, -0.4);
    path([[x + 3.5, y - 1], [x + 3.5, y - 15], [x + 9, y - 10]], "K", 2.6);
    if (beam) { ell(x + 12, y - 2, 4.5, 3.5, "W", 2, -0.4); path([[x + 15.5, y - 3], [x + 15.5, y - 17], [x + 3.5, y - 15]], "K", 2.6); }
  }
  function scene(f, ph) {
    const dy = Math.round(Math.sin(ph) * 2);
    bake("bird", bird, 0, dy);
    for (const [x, y, k, beam] of [[34, 76, 0, false], [60, 64, 16, true], [26, 60, 32, false]]) {
      const t = ((f + k) % 48) / 48;
      if (t > 0.04 && t < 0.9) note(x + Math.sin(t * TAU) * 7, y - t * 26, beam);
    }
    for (let k = 0; k < 6; k++) {
      const t = ((f + k * 8) % 24) / 24;
      const x = [55, 71, 87, 76, 130, 46][k], y = [97, 101, 100, 85, 50, 36][k];
      if (t < 0.8) spark(x + Math.sin(t * 5) * 3, y - 6 - t * 24, Math.sin(t / 0.8 * Math.PI) * 2.6);
    }
    twinkle(f, 14, 56, 84, 6);
    twinkle(f, 38, 120, 56, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_ocarina_bird_mono;
},
function(){
const raw_indigo_leaves_mono = (() => {
  // 摘みたての藍の生葉束　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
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
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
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
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  function box(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const qx = Math.max(x0 + r - x, x - (x1 - r), 0), qy = Math.max(y0 + r - y, y - (y1 - r), 0);
      if (x < x0 || x > x1 || y < y0 || y > y1 || qx * qx + qy * qy > r * r + 0.5) return 0;
      return tint(tone, x, y, clamp(1 - ((x - x0) / w * 0.6 + (y - y0) / h * 0.4)));
    }, line);
  }
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, line) => tube([[x0, y0], [x1, y1]], r0, r1, tone, line);
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const rot = (cx, cy, a, pts) => pts.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  // まとめて描いて全体に一つの輪郭を付ける
  // 動かないレイヤーは一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  function leaf(a, len, wid, sway, shade) {
    const P = q => rot(78, 108, a + sway, q);
    const pts = [[6, 0], [len * 0.25, -wid * 0.6], [len * 0.52, -wid], [len * 0.76, -wid * 0.72], [len, 0], [len * 0.76, wid * 0.72], [len * 0.52, wid], [len * 0.25, wid * 0.6]];
    const nx = -Math.sin(a + sway), ny = Math.cos(a + sway);
    poly(P(pts), (x, y) => {
      const side = (x - 78) * nx + (y - 108) * ny;
      return side < 0 ? shade + 0.28 : shade;
    }, 2.6);
    path(P([[8, 0], [len * 0.9, 0]]), "W", 1.4);
    for (let k = 1; k <= 4; k++) {
      const u = len * (0.16 + k * 0.14), v = wid * (k === 4 ? 0.5 : 0.7);
      for (const s of [-1, 1]) path(P([[u, 0], [u + len * 0.13, s * v]]), s < 0 ? 0.75 : "W", 1);
    }
  }
  function stems() {
    for (const [x, y] of [[62, 142], [72, 145], [84, 144], [94, 139]]) {
      cap(78 + (x - 78) * 0.25, 108, x, y, 3.4, 3, [0.05, 0.75]);
      ell(x, y, 2.4, 1.6, "W", 1);
    }
  }
  function scene(f, ph) {
    const w = k => Math.sin(ph + k) * 0.035;
    bake("stems", stems);
    leaf(-2.76, 66, 13, w(0), 0.12);
    leaf(-0.38, 66, 13, w(2.4), 0.04);
    leaf(-2.25, 82, 16, w(1), 0.24);
    leaf(-0.9, 82, 16, w(3.4), 0.16);
    leaf(-1.57, 94, 17, w(2), 0.3);
    leaf(-1.98, 58, 13, w(4), 0.36);
    leaf(-1.14, 58, 13, w(5), 0.26);
    // 麻紐
    box(63, 103, 31, 17, 5, (x, y) => (x + y * 2) % 8 < 2 ? "K" : y % 6 < 3 ? "W" : 0.7, 2.4);
    for (const s of [-1, 1]) {
      const sw = Math.sin(ph * 2 + s) * 2;
      path(bez([78, 115], [78 + s * 18, 108], [78 + s * 30, 120], [78 + s * 22 + sw, 134], 16), "K", 4.6);
      path(bez([78, 115], [78 + s * 18, 108], [78 + s * 30, 120], [78 + s * 22 + sw, 134], 16), "W", 1.6);
    }
    ell(78, 114, 5.5, 5, (x, y) => (x - y) & 2 ? "W" : 0.4, 2);
    // 藍色の露
    for (const [a, len, k, off] of [[-2.76, 66, 0, 0], [-0.38, 66, 2.4, 24]]) {
      const [tx, y] = rot(78, 108, a + w(k), [[len, 0]])[0], x = tx + (tx < 78 ? -1 : 1);
      const t = ((f + off) % 48) / 48;
      const grow = Math.min(1, t / 0.55), fall = Math.max(0, t - 0.55) / 0.45;
      const r = 3 + grow * 2.5, yy = y + 9 + fall * fall * 42;
      if (fall < 0.92) {
        poly([[x, yy - r - 3], [x + r, yy], [x + r * 0.6, yy + r * 0.8], [x - r * 0.6, yy + r * 0.8], [x - r, yy]], 0.3, 2.2);
        dot(x - 1, yy - 1, 2); dot(x - 2, yy, 2); dot(x - 1, yy, 2);
      }
    }
    twinkle(f, 6, 77, 24, 6);
    twinkle(f, 22, 35, 58, 5);
    twinkle(f, 38, 122, 62, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_indigo_leaves_mono;
},
function(){
const copper_tea_canister_mono = (() => {
  // 鎚目模様の銅製茶筒　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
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
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
    }, line);
  }
  // 角丸の板
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // まとめて描いて全体に一つの輪郭を付ける
  // 動かないレイヤーは一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  // 銅の筒の明暗帯
  const copper = k => k < 0.08 ? 0.35 : k < 0.2 ? 0.8 : k < 0.32 ? 1 : k < 0.45 ? 0.62 : k < 0.68 ? 0.44 : k < 0.86 ? 0.2 : 0.42;
  function can() {
    area(38, 64, 118, 144, (x, y) => {
      const k = (x - 40) / 76;
      if (k < 0 || k > 1 || y < 70 || y > 134 + 9 * Math.sqrt(Math.max(0, 1 - (2 * k - 1) * (2 * k - 1)))) return 0;
      let t = copper(k);
      // 鎚目
      const row = Math.floor((y - 70) / 10), cx = ((x + (row & 1) * 6) % 12) - 6, cy = ((y - 70) % 10) - 5;
      const d = cx * cx + cy * cy * 1.4;
      if (d > 9 && d < 24) t += cy + cx > 1 ? 0.3 : cy + cx < -2 ? -0.26 : 0;
      return ink(clamp(t), x, y);
    }, 2.6);
    path(arc(78, 128, 38, 9, 0.1, Math.PI - 0.1, 32), "K", 3);
    path(arc(78, 126, 37, 9, 0.2, Math.PI - 0.2, 32), "W", 1.2);
    ell(78, 70, 38, 10, (x) => copper((x - 40) / 76) + 0.2, 2.4);
    ell(78, 70, 30, 7, "K", 1);
    // 茶葉
    for (let i = 0; i < 26; i++) {
      const x = 56 + (i * 29) % 45, y = 69 + (i * 7) % 7;
      ell(x, y, 3.6, 1.6, i % 3 ? "W" : 0.45, 1, (i % 5) * 0.6 - 1.2);
    }
  }
  function scene(f, ph) {
    bake("can", can);
    const open = 0.5 - 0.5 * Math.cos(ph), ly = 62 - open * 34;
    // 香りの湯気
    if (open > 0.15) {
      for (let k = 0; k < 3; k++) {
        const x = 62 + k * 16, h = (69 - ly) * 0.9 + 14 * open;
        const p = [];
        for (let i = 0; i <= 14; i++) p.push([x + Math.sin(i * 0.55 - ph * 3 + k * 2) * (2 + i * 0.35) + (k - 1) * i, 68 - i / 14 * h]);
        path(p, "K", 4.4); path(p, "W", 1.8);
      }
      for (let k = 0; k < 4; k++) {
        const t = ((f + k * 12) % 48) / 48, x = [34, 122, 46, 112][k] + Math.sin(t * TAU) * 5;
        ell(x, 66 - t * 38, 5 * open + 1, 2.4 * open + 0.6, [0.3, 1.1], 1.4, t * 5 + k);
      }
    }
    // 内蓋
    area(46, ly - 6, 110, ly + 12, (x, y) => {
      const k = (x - 48) / 60;
      if (k < 0 || k > 1 || y < ly || y > ly + 5 + 5 * Math.sqrt(Math.max(0, 1 - (2 * k - 1) * (2 * k - 1)))) return 0;
      return ink(copper(k), x, y);
    }, 2.4);
    ell(78, ly, 30, 6.5, (x, y, l) => (x - y + 300) % 26 < 5 ? "W" : 0.5 + l * 0.35, 1.6);
    ell(78, ly - 4, 8, 4.5, [0.2, 1.15], 2);
    path([[74, ly - 6], [79, ly - 7]], "W", 1.6);
    path([[52, 82], [52, 122]], "W", 2.4);
    const s = (f % 24) / 24;
    spark(56 + s * 44, 110 - s * 24, Math.sin(s * Math.PI) * 4);
    twinkle(f, 30, 106, 88, 6);
    twinkle(f, 8, 46, 128, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return copper_tea_canister_mono;
},
function(){
const prism_star_burst_mono = (() => {
  // 七色星の炸裂エフェクト　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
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
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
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
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  const rot = (cx, cy, a, pts) => pts.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  // まとめて描いて全体に一つの輪郭を付ける
  // 動かないレイヤーは一度だけ描いて使い回す
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  const FILL = [
    () => "W",
    (x, y) => (x + y) % 4 < 2 ? "K" : "W",
    () => 0.45,
    (x, y) => y % 4 < 2 ? "K" : "W",
  ];
  function scene(f, ph) {
    const k = 0.5 - 0.5 * Math.cos(ph), e = 1 - (1 - k) * (1 - k);
    const C = 78, spin = Math.sin(ph) * 0.12;
    // 外へ広がる光の輪
    const t = (f % 24) / 24, rr = 22 + t * 44;
    for (let i = 0; i < 40; i++) {
      if (t > 0.75 && i % 2) continue;
      if (i % 5 > 2) continue;
      const a = i * TAU / 40;
      dot(C + Math.cos(a) * rr, C + Math.sin(a) * rr, 1);
      dot(C + Math.cos(a) * rr + 1, C + Math.sin(a) * rr, 1);
      dot(C + Math.cos(a) * rr, C + Math.sin(a) * rr + 1, 1);
    }
    // 長短の星芒
    for (let i = 0; i < 8; i++) {
      const long = i % 2 === 0;
      const a = i * TAU / 8 - Math.PI / 2 + spin;
      const len = long ? 36 + 30 * e : 26 + 24 * e, w = long ? 0.23 : 0.2, b = long ? 19 : 17;
      const tip = [C + Math.cos(a) * len, C + Math.sin(a) * len];
      const l = [C + Math.cos(a - w) * b, C + Math.sin(a - w) * b], r = [C + Math.cos(a + w) * b, C + Math.sin(a + w) * b];
      const fill = FILL[long ? (i / 2) % 2 ? 2 : 0 : i % 4 === 1 ? 1 : 3];
      poly([[C, C], l, tip], fill, 2);
      poly([[C, C], tip, r], long ? 0.18 : 0.75, 2);
      path([[C, C], tip], "W", 1);
    }
    // 中心の閃光
    const core = 14 + 7 * e;
    const star = [];
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24 + ph, r = i % 2 ? core * 0.7 : core + (i % 4 ? 0 : 4);
      star.push([C + Math.cos(a) * r, C + Math.sin(a) * r]);
    }
    poly(star, "W", 2.4);
    ell(C, C, core * 0.55, core * 0.55, (x, y) => {
      const d = Math.hypot(x - C, y - C) / (core * 0.55);
      return d < 0.6 ? "W" : 1.5 - d * 0.9;
    }, 0);
    // 飛び散る光片
    for (let i = 0; i < 16; i++) {
      const u = ((f + i * 7) % 48) / 48, a = i * TAU / 16 + 0.2, r = 30 + u * 36;
      const x = C + Math.cos(a) * r, y = C + Math.sin(a) * r, s = 5.5 * (1 - u) + 1.5;
      if (u < 0.92) poly(rot(x, y, u * 6 + i, [[0, -s], [s * 0.7, 0], [0, s], [-s * 0.7, 0]]), i % 3 === 0 ? "K" : i % 3 === 1 ? "W" : 0.5, 1.4);
    }
    twinkle(f, 0, 116, 36, 6);
    twinkle(f, 16, 34, 112, 5);
    twinkle(f, 32, 40, 36, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return prism_star_burst_mono;
}
]);
