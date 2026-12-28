window.pixelBatch("6301-mono",[
function(){
const braided_side_tail_mono = (() => {
  // 肩に垂れる横三つ編み　1bit 12fps 48コマ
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

  // 髪の陰影（中間の網点に黒い毛流れ）
  const hair = (x, y, l) => 0.12 + l * 0.95;
  function roots() {
    group(() => {
      poly([[20, 16], [44, 11], [66, 22], [70, 42], [52, 50], [30, 46], [17, 33]], [0.2, 0.9], 0);
      ell(41, 30, 25, 20, [0.2, 0.9], 0, -0.3);
    });
    // 結び目へ流れ込む毛流れ
    for (const [x, y, cx, cy] of [[24, 19, 46, 16], [19, 27, 34, 22], [19, 35, 32, 36], [25, 43, 40, 48], [38, 13, 62, 20], [52, 17, 66, 30]]) {
      path(bez([x, y], [cx, cy], [cx + 8, cy + 6], [54, 40], 20), "K", 1.4);
      path(bez([x + 3, y + 3], [cx, cy + 4], [cx + 4, cy + 8], [46, 37], 16), "W", 1);
    }
  }
  function knot(t, sw) {
    const c = bez([54, 38], [96, 52], [70, 90], [102, 112], 24)[Math.round(t * 24)];
    return [c[0] + sw * t * t, c[1]];
  }
  function lobe(x, y, a, rx, ry) {
    ell(x, y, rx, ry, hair, 2, a);
    const P = q => rot(x, y, a, q);
    path(P(bez([-rx + 3, 2], [-6, -ry * 0.5], [6, -ry * 0.5], [rx - 2, 1], 12)), "K", 1);
    path(P(bez([-rx + 5, 6], [-4, 2], [6, 2], [rx - 4, 4], 12)), "K", 1);
    path(P(bez([-rx + 6, -5], [-3, -ry + 2], [4, -ry + 2], [rx - 8, -5], 10)), "W", 1.6);
  }
  function scene(f, ph) {
    const sw = Math.sin(ph) * 9;
    bake("roots", roots);
    const end = knot(1, sw);
    // 毛先
    group(() => {
      for (let k = -3; k <= 3; k++) {
        const flick = Math.sin(ph - 0.8 + k * 0.2) * 5;
        tube(bez([end[0], end[1] + 6], [end[0] + k * 4, end[1] + 16], [end[0] + k * 6 + flick * 0.5, end[1] + 24], [end[0] + k * 6 + flick + 6, end[1] + 30 - Math.abs(k) * 2], 8), 5, 1, hair, 0);
      }
    });
    for (let k = -2; k <= 2; k++) {
      const flick = Math.sin(ph - 0.8 + k * 0.2) * 5;
      path(bez([end[0] + k, end[1] + 8], [end[0] + k * 4, end[1] + 16], [end[0] + k * 6 + flick * 0.5, end[1] + 23], [end[0] + k * 6 + flick + 4, end[1] + 27 - Math.abs(k) * 2], 10), "K", 1);
    }
    // 三つ編み（下から上へ重ねる）
    for (let i = 7; i >= 0; i--) {
      const t = i / 8 + 0.05, p = knot(t, sw), q = knot(Math.min(1, t + 0.08), sw);
      const dir = Math.atan2(q[1] - p[1], q[0] - p[0]), side = i % 2 ? 1 : -1;
      const off = 9 - i * 0.6, nx = Math.cos(dir + Math.PI / 2), ny = Math.sin(dir + Math.PI / 2);
      lobe(p[0] + nx * side * off, p[1] + ny * side * off, dir - side * 0.75, 17 - i * 0.9, 11 - i * 0.55);
    }
    // 赤いリボン
    const red = (x, y, l) => 0.05 + l * 0.55;
    const bx = end[0], by = end[1] + 3, w = Math.sin(ph * 2) * 2;
    for (const s of [-1, 1]) {
      poly([[bx, by], [bx + s * 8, by + 8], [bx + s * 13 + w, by + 24], [bx + s * 6 + w, by + 21], [bx + s * 2 + w, by + 25], [bx + s * 1, by + 8]], red);
      poly([[bx, by - 1], [bx + s * 14, by - 11], [bx + s * 21, by - 7 + w * 0.5], [bx + s * 20, by + 6 + w * 0.5], [bx + s * 11, by + 8]], red);
      path([[bx + s * 6, by - 1], [bx + s * 16, by - 4 + w * 0.4]], "K", 2);
      path([[bx + s * 9, by - 6], [bx + s * 16, by - 8]], "W", 1.6);
    }
    ell(bx, by, 6, 6, [0.1, 0.8]);
    twinkle(f, 6, 40, 22, 5);
    twinkle(f, 30, 76, 62, 4);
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
return braided_side_tail_mono;
},
function(){
const reflex_pinwheel_mono = (() => {
  // 神経検査の歯車ピン輪　1bit 12fps 48コマ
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

  const WX = 98, WY = 55;
  function handle() {
    cap(20, 135, 34, 121, 8, 8, [0.1, 0.9]);
    cap(30, 125, 62, 93, 7, 7, (x, y, l) => ((x + y) % 5 === 0 || (x - y + 200) % 5 === 0) ? "K" : 0.3 + l * 0.8);
    cap(62, 93, 86, 69, 4.5, 3.5, (x, y, l) => l > 0.68 ? "W" : l < 0.3 ? "K" : 0.7);
    cap(60, 95, 66, 89, 7.5, 7.5, [0.15, 1.1]);
    ell(21, 134, 3, 3, "K", 0); dot(20, 133, 2); dot(21, 133, 2);
    path([[24, 127], [35, 116]], "W", 2);
  }
  function scene(f, ph) {
    bake("handle", handle);
    const a0 = f * Math.PI / 48;
    // 放射状の針
    for (let k = 0; k < 16; k++) {
      const a = a0 + k * TAU / 16;
      poly(rot(WX, WY, a, [[24, -5.5], [42, 0], [24, 5.5]]), Math.cos(a + 2.2) > 0 ? "W" : 0.5, 1.6);
      path(rot(WX, WY, a, [[26, 1], [38, 0]]), Math.cos(a + 2.2) > 0 ? 0.55 : "K", 1);
    }
    ell(WX, WY, 27, 27, [0.25, 1.15]);
    ell(WX, WY, 21, 21, (x, y, l) => 1.05 - l * 0.6, 1);
    for (let k = 0; k < 4; k++) {
      const a = a0 + k * TAU / 4 + 0.4;
      ell(WX + Math.cos(a) * 13, WY + Math.sin(a) * 13, 5.5, 5.5, "K", 0);
      path(arc(WX + Math.cos(a) * 13, WY + Math.sin(a) * 13, 4, 4, 0.2, 1.8, 6), "W", 1);
    }
    ell(WX, WY, 7, 7, [0.2, 1.2]);
    path(rot(WX, WY, a0 * 2, [[-4, 0], [4, 0]]), "K", 2);
    // 固定の光沢
    path(arc(WX, WY, 24, 24, 3.5, 4.5, 14), "W", 3);
    path(arc(WX, WY, 24, 24, 0.5, 1.1, 10), "W", 1.4);
    const s = (f % 24) / 24;
    spark(24 + s * 60, 128 - s * 60, Math.sin(s * Math.PI) * 4);
    twinkle(f, 14, 76, 30, 6);
    twinkle(f, 38, 128, 78, 5);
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
return reflex_pinwheel_mono;
},
function(){
const mini_rice_steamer_mono = (() => {
  // 二段の電気蒸し器　1bit 12fps 48コマ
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

  const clear = (x, y, l) => ((x - y + 312) % 22 < 4 ? "W" : 0.86 + l * 0.12);
  function body() {
    // 本体
    box(27, 108, 102, 31, 9, [0.3, 1.2]);
    box(34, 138, 14, 6, 2, "K", 1); box(108, 138, 14, 6, 2, "K", 1);
    path([[29, 114], [126, 114]], "K", 2);
    ell(58, 127, 9, 9, [0.3, 1.2]); ell(58, 127, 4, 4, "W", 1.4);
    path([[58, 119], [58, 124]], "K", 2);
    box(76, 122, 22, 11, 3, "K", 1); path([[80, 127], [84, 127]], "W", 2); path([[89, 127], [93, 127]], 0.5, 2);
    for (const y of [88, 58]) {
      box(20, y + 6, 14, 9, 3, [0.2, 1]); box(122, y + 6, 14, 9, 3, [0.2, 1]);
      box(31, y, 94, 25, 5, clear);
      box(29, y + 22, 98, 8, 3, [0.25, 1]);
      path([[36, y + 4], [36, y + 18]], "W", 3);
    }
    // 下段の野菜と卵
    for (const [x, y] of [[50, 101], [60, 104], [55, 96]]) {
      cap(x, y + 3, x, y + 8, 2.5, 2.5, 0.7, 1);
      for (const [a, b] of [[-4, 1], [4, 1], [0, -2]]) ell(x + a, y + b, 4.5, 4.5, (X, Y) => hash(X, Y) > 0.55 ? "W" : "K", 1);
    }
    ell(80, 101, 9, 8, [0.8, 1.3], 1.6); ell(81, 101, 3.5, 3.5, 0.3, 1);
    ell(100, 103, 11, 6, (x, y, l) => (x + y) % 4 === 0 ? "K" : 0.4 + l * 0.6, 1.6, -0.2);
    // 上段のしゅうまい
    for (const x of [52, 78, 104]) {
      box(x - 10, 67, 20, 13, 4, [0.55, 1.2], 1.6);
      for (let k = -6; k <= 6; k += 4) path([[x + k, 69], [x + k + 1, 75]], "K", 1);
      ell(x, 67, 9, 4, (X, Y) => hash(X, Y) > 0.6 ? "K" : "W", 1.6);
      ell(x, 65, 2.5, 2.5, 0.25, 1);
    }
    box(29, 54, 98, 6, 2, [0.25, 1]);
    // ふた
    group(() => area(34, 32, 122, 54, (x, y) => {
      const u = (x - 78) / 44, v = (y - 55) / 22;
      if (u * u * u * u + v * v > 1) return 0;
      return ink((x - y + 312) % 28 < 5 ? "W" : 0.92 - u * 0.2, x, y);
    }, 0));
    path(bez([41, 52], [42, 40], [52, 36], [70, 35], 16), "W", 3);
    box(66, 24, 24, 10, 4, [0.15, 0.9]);
    path([[70, 27], [82, 27]], "W", 2);
  }
  function scene(f, ph) {
    bake("body", body);
    // ふたの中と上の湯気
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 48) / 48, x = 50 + k * 19 + Math.sin(ph * 2 + k) * 3, y = 56 - t * 14;
      if (t < 0.8) path(bez([x, y], [x - 5, y - 4], [x + 5, y - 7], [x, y - 11 + t * 4], 10), "K", 1);
    }
    for (let k = 0; k < 6; k++) {
      const t = ((f + k * 8) % 24) / 24, x = (k % 2 ? 100 : 58) + Math.sin(t * 5 + k) * 5, y = 30 - t * 19;
      const r = Math.sin(t * Math.PI) * 5.5;
      if (r > 1.2) ell(x, y, r, r * 0.8, (X, Y, l) => 0.6 + l * 0.6, 1.4);
    }
    // 水滴
    for (const [x, y, k] of [[52, 45, 0], [96, 42, 2], [108, 49, 4], [72, 48, 5]]) {
      const dy = Math.round(Math.sin(ph * 2 + k) * 1.4);
      ell(x, y + dy, 2.5, 3, "W", 1.4);
      dot(x + 1, y + dy + 1, 1);
    }
    // 電源灯
    const on = 4 + Math.round(Math.sin(ph * 2));
    ell(111, 127, 6, 6, "K", 0);
    ell(111, 127, on - 1, on - 1, "W", 0);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      if (on > 3) path([[111 + Math.cos(a) * 8, 127 + Math.sin(a) * 8], [111 + Math.cos(a) * 10, 127 + Math.sin(a) * 10]], "K", 1);
    }
    twinkle(f, 4, 56, 40, 5);
    twinkle(f, 28, 112, 68, 5);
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
return mini_rice_steamer_mono;
},
function(){
const wooden_marbles_run_mono = (() => {
  // 木製ビー玉からくり坂　1bit 12fps 48コマ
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

  const wood = (x, y, l) => Math.sin(y * 1.3 + Math.sin(x * 0.11) * 3) > 0.86 ? "K" : 0.2 + l * 0.85;
  const post = (x, y, l) => Math.sin(x * 1.5 + Math.sin(y * 0.09) * 3) > 0.86 ? "K" : 0.15 + l * 0.85;
  const RAILS = [[26, 42, 112, 57], [130, 75, 44, 90], [26, 108, 104, 122]];
  function frame() {
    box(17, 24, 11, 112, 3, post); box(128, 24, 11, 112, 3, post);
    ell(22.5, 21, 7, 7, [0.2, 1.1]); ell(133.5, 21, 7, 7, [0.2, 1.1]);
    for (const [x0, y0, x1, y1] of RAILS) {
      poly([[x0, y0], [x1, y1], [x1, y1 + 10], [x0, y0 + 10]], wood);
      path([[x0, y0 + 3], [x1, y1 + 3]], "K", 1);
      path([[x0, y0 + 1], [x1, y1 + 1]], "W", 1.6);
    }
    for (const [x, y] of [[22, 47], [133, 80], [22, 113]]) { ell(x, y, 3, 3, "K", 0); dot(x - 1, y - 1, 2); }
    box(10, 133, 136, 12, 4, wood);
    path([[13, 135], [142, 135]], "W", 1.4);
  }
  function marblePos(t) {
    if (t < 13) { const k = t / 13; return [34 + 84 * k * (0.5 + k * 0.5), 34 + 15 * k * (0.5 + k * 0.5)]; }
    if (t < 17) { const k = (t - 13) / 4; return [118 + Math.sin(k * Math.PI) * 6, 49 + 33 * k * k]; }
    if (t < 30) { const k = (t - 17) / 13; return [118 - 80 * k * (0.5 + k * 0.5), 67 + 15 * k * (0.5 + k * 0.5)]; }
    if (t < 34) { const k = (t - 30) / 4; return [38 - Math.sin(k * Math.PI) * 5, 82 + 32 * k * k]; }
    if (t < 44) { const k = (t - 34) / 10; return [38 + 66 * k * (0.5 + k * 0.5), 100 + 13 * k * (0.5 + k * 0.5)]; }
    const k = (t - 44) / 4;
    return [104 - Math.sin(k * Math.PI / 2) * 6, 113 + k * 11];
  }
  function marble(t) {
    const [x, y] = marblePos(t);
    const r = t > 44 ? 8 - (t - 44) : 8;
    if (r < 4) return;
    ell(x, y, r, r, (X, Y, l) => (Y & 1) ? l * 0.55 : l * 0.95 - 0.2);
    const a = t * 0.7;
    path(arc(x, y, r - 3, r - 3, a, a + 1.6, 8), "W", 1);
    dot(x - 3, y - 4, 2); dot(x - 2, y - 4, 2); dot(x - 3, y - 3, 2); dot(x - 4, y - 3, 2);
  }
  function scene(f, ph) {
    bake("frame", frame);
    // 鈴（当たると揺れる）
    const hit = (f - 44 + 48) % 48;
    const sw = hit < 16 ? Math.sin(hit * 1.1) * (1 - hit / 16) * 0.45 : 0;
    path([[117, 89], [117, 100]], "K", 2);
    const B = q => rot(117, 99, sw, q);
    poly(B([[-4, 1], [4, 1], [8, 6], [9, 17], [13, 22], [-13, 22], [-9, 17], [-8, 6]]), (x, y, l) => l > 0.55 ? "W" : 0.2 + l);
    path(B([[-9, 17], [9, 17]]), "K", 1.4);
    const c = B([[0, 25]])[0];
    ell(c[0] + sw * 6, c[1], 3, 3, 0.3, 1.4);
    marble(f);
    marble((f + 24) % 48);
    if (hit < 10) {
      const d = 14 + hit;
      for (const a of [-0.5, 0.15, 0.8]) path([[117 + Math.cos(a) * d, 112 + Math.sin(a) * d * 0.8], [117 + Math.cos(a) * (d + 5), 112 + Math.sin(a) * (d + 5) * 0.8]], "K", 2);
    }
    twinkle(f, 44, 104, 100, 8);
    twinkle(f, 20, 104, 108, 5);
    twinkle(f, 12, 60, 24, 4);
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
return wooden_marbles_run_mono;
},
function(){
const brass_ruler_bookmark_mono = (() => {
  // 真鍮の定規しおり　1bit 12fps 48コマ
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

  // 定規の軸方向 (u) と幅方向 (v)
  const AX = 30, AY = 130, A = -0.84, CA = Math.cos(A), SA = Math.sin(A), LEN = 144;
  const at = (u, v) => [AX + u * CA - v * SA, AY + u * SA + v * CA];
  function ruler() {
    poly([at(0, -14), at(LEN - 8, -14), at(LEN, -6), at(LEN, 8), at(LEN - 8, 14), at(0, 14), at(-6, 6), at(-6, -6)], (x, y) => {
      const v = -(x - AX) * SA + (y - AY) * CA, u = (x - AX) * CA + (y - AY) * SA;
      if (v < -9) return 0.96;
      if (v < -3) return 0.72 + Math.sin(u * 0.07) * 0.2;
      if (v < 2) return "W";
      if (v < 8) return 0.56;
      return 0.3;
    }, 2.4);
    for (let i = 0; i <= 30; i++) {
      const u = 6 + i * 4, len = i % 5 === 0 ? 11 : 6;
      path([at(u, -14), at(u, -14 + len)], "K", i % 5 === 0 ? 1.6 : 1);
    }
    const DIG = ["010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111"];
    for (let n = 0; n < 5; n++) {
      const [cx, cy] = at(26 + n * 20, 4);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (DIG[n][j * 3 + i] === "1") {
        for (let a = 0; a < 4; a++) {
          const du = i * 2 - 3 + (a & 1), dv = j * 2 - 5 + (a >> 1);
          dot(cx + du * CA - dv * SA, cy + du * SA + dv * CA, 1);
        }
      }
    }
    path([at(2, 11), at(LEN - 10, 11)], "K", 1);
    const [hx, hy] = at(LEN - 12, 1);
    ell(hx, hy, 5.5, 5.5, "W", 1.4); ell(hx, hy, 2.6, 2.6, "K", 0);
  }
  function scene(f, ph) {
    bake("ruler", ruler);
    // 走る光
    const u = (f % 48) / 32 * LEN;
    if (u < LEN - 24) {
      path([at(u + 8, -8), at(u, 12)], "W", 4);
      path([at(u + 16, -8), at(u + 8, 12)], "W", 1.4);
    }
    const [hx, hy] = at(LEN - 12, 1);
    const sw = Math.sin(ph) * 0.2, nx = 124 + Math.sin(ph) * 6, ny = 66;
    path(bez([hx, hy], [hx + 18, hy - 8], [nx + 8, ny - 24], [nx, ny], 20), "K", 3.4);
    path(bez([hx, hy], [hx + 18, hy - 8], [nx + 8, ny - 24], [nx, ny], 20), "W", 1);
    // 房
    group(() => {
      for (let k = -6; k <= 6; k++) {
        const flick = Math.sin(ph - 0.9 + k * 0.3) * 3;
        const tip = rot(nx, ny, -sw, [[k * 2.3 + flick, 46 - Math.abs(k) * 0.7]])[0];
        tube(bez([nx, ny + 4], [nx + k * 1.8, ny + 12], [tip[0] - flick * 0.5, tip[1] - 16], tip, 8), 2, 1.6, (x, y, l) => k % 2 ? 0.12 + l * 0.35 : 0.35 + l * 0.5, 0);
      }
    });
    for (let k = -5; k <= 5; k += 2) {
      const tip = rot(nx, ny, -sw, [[k * 2.2, 40]])[0];
      path([[nx + k, ny + 12], tip], "K", 1);
    }
    ell(nx, ny, 7, 6.5, [0.1, 0.9]);
    path(rot(nx, ny + 8, -sw * 0.5, [[-7, 0], [7, 0]]), "K", 5);
    path(rot(nx, ny + 8, -sw * 0.5, [[-6, -1], [6, -1]]), "W", 1.4);
    twinkle(f, 10, 116, 22, 6);
    twinkle(f, 34, 40, 108, 5);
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
return brass_ruler_bookmark_mono;
},
function(){
const bentwood_coat_stand_mono = (() => {
  // 曲げ木のコート掛け柱　1bit 12fps 48コマ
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

  const wood = (x, y, l) => l > 0.82 ? "W" : 0.03 + l * 0.62;
  function lower() {
    // 曲げ木の脚
    tube(bez([78, 104], [78, 132], [52, 116], [34, 140], 20), 5.5, 4, wood);
    tube(bez([78, 104], [78, 132], [104, 116], [122, 140], 20), 5.5, 4, wood);
    ell(34, 141, 5, 4, wood); ell(122, 141, 5, 4, wood);
    tube(arc(78, 117, 25, 7, 0, TAU, 40), 2.6, 2.6, wood);
    tube([[78, 36], [78, 138]], 5.5, 6, wood);
    ell(78, 141, 6, 4, wood);
    for (const y of [38, 66, 104]) box(70, y, 17, 7, 3, [0.15, 0.85]);
  }
  function scene(f, ph) {
    const sw = Math.sin(ph) * 3.5;
    // 後ろのフック
    tube(bez([78, 46], [68, 40], [58 + sw, 36], [56 + sw, 24], 16), 3.4, 2.6, [0, 0.4]);
    tube(bez([78, 46], [88, 40], [98 + sw, 36], [100 + sw, 24], 16), 3.4, 2.6, [0, 0.4]);
    ell(56 + sw, 22, 4.5, 4.5, [0.15, 0.9]); ell(100 + sw, 22, 4.5, 4.5, [0.15, 0.9]);
    bake("lower", lower);
    // 上の大きなフック
    for (const s of [-1, 1]) {
      const x = dx => 78 + s * dx + sw;
      tube(bez([78, 56], [x(22), 58], [x(46), 40], [x(44), 27], 24), 4.6, 3.2, wood);
      tube(bez([x(30), 49], [x(40), 62], [x(56), 60], [x(55), 50], 18), 3.2, 2.6, wood);
      ell(x(44), 25, 6, 6, wood); ell(x(55), 48, 5, 5, wood);
      dot(x(44) - 2, 23, 2); dot(x(55) - 2, 46, 2);
      path(bez([78 + s * 4, 54], [x(18), 55], [x(30), 49], [x(38), 41], 16), "W", 1);
    }
    cap(78, 36, 78, 22, 4, 3, wood);
    ell(78, 17, 7.5, 7, wood);
    path([[74, 15], [76, 13]], "W", 2);
    // 走る艶
    const y = 136 - (f % 48) * 2.6;
    if (y > 46) path([[75, y], [75, y - 12]], "W", 2);
    twinkle(f, 4, 34 + sw, 24, 5);
    twinkle(f, 22, 122, 46, 4);
    twinkle(f, 36, 76, 82, 5);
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
return bentwood_coat_stand_mono;
},
function(){
const galvanometer_dial_mono = (() => {
  // 検流計の揺れる針盤　1bit 12fps 48コマ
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

  function body() {
    // 木の台と端子
    box(27, 116, 102, 27, 5, (x, y, l) => Math.sin(y * 1.2 + Math.sin(x * 0.1) * 3) > 0.85 ? "K" : 0.05 + l * 0.45);
    path([[31, 119], [124, 119]], "W", 1.4);
    for (const x of [46, 110]) {
      ell(x, 129, 8, 8, [0.3, 1.2]); ell(x, 129, 3.5, 3.5, "K", 0); dot(x - 1, 128, 2);
    }
    path([[42, 129], [50, 129]], "W", 1.4);
    path([[74, 129], [82, 129]], "W", 2); path([[106, 129], [114, 129]], "W", 1.4); path([[110, 125], [110, 133]], "W", 1.4);
    box(58, 106, 40, 14, 3, [0.2, 0.9]);
    // 真鍮の枠
    ell(78, 66, 55, 55, (x, y, l) => {
      const a = Math.atan2(y - 66, x - 78);
      return Math.sin(a * 2 + 2.6) > 0.7 ? "W" : 0.12 + l * 0.75;
    }, 2.4);
    ell(78, 66, 46, 46, "K", 0);
    ell(78, 66, 43, 43, (x, y, l) => (y > 92 ? 0.75 : 0.9) + l * 0.2, 0);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + TAU / 16;
      ell(78 + Math.cos(a) * 50.5, 66 + Math.sin(a) * 50.5, 2.2, 2.2, "W", 1.2);
    }
    // 目盛り
    path(arc(78, 84, 46, 46, -2.38, -0.76, 30), "K", 1);
    for (let i = -10; i <= 10; i++) {
      const a = -Math.PI / 2 + i * 0.079, r = i % 5 === 0 ? 37 : 41;
      path([[78 + Math.cos(a) * r, 84 + Math.sin(a) * r], [78 + Math.cos(a) * 46, 84 + Math.sin(a) * 46]], "K", i % 5 === 0 ? 2 : 1);
    }
    path([[48, 68], [55, 68]], "K", 2); path([[101, 68], [108, 68]], "K", 2); path([[104.5, 65], [104.5, 72]], "K", 2);
    // G の文字
    path(arc(78, 98, 6, 6, 0.1, 5.4, 16), "K", 2.4);
    path([[79, 98], [84, 98]], "K", 2);
  }
  function scene(f, ph) {
    bake("body", body);
    const v = Math.sin(ph * 2) * 0.55 + Math.sin(ph * 7) * 0.1;
    const P = q => rot(78, 84, v, q);
    poly(P([[-3, 0], [0, -43], [3, 0], [3, 8], [-3, 8]]), (x, y) => (x + y) & 1 ? "K" : 0.2, 1.4);
    path(P([[0, 0], [0, -40]]), "K", 1);
    ell(78, 84, 7, 7, [0.1, 1.1]);
    dot(76, 82, 2); dot(77, 82, 2);
    // ガラスの反射
    path(arc(78, 66, 37, 37, 3.55, 4.15, 12), "W", 3);
    path(arc(78, 66, 37, 37, 0.35, 0.8, 10), "K", 1);
    if (Math.abs(v) > 0.4) {
      const s = v > 0 ? 1 : -1;
      for (const dy of [0, 8]) path([[78 + s * 63, 40 + dy], [78 + s * 68, 37 + dy * 1.4]], "K", 2);
    }
    twinkle(f, 8, 40, 30, 6);
    twinkle(f, 32, 118, 98, 5);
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
return galvanometer_dial_mono;
},
function(){
const pocket_synthesizer_mono = (() => {
  // 小型ポケットシンセ機器　1bit 12fps 48コマ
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

  const BEAT = [0, 4, 2, 6, 3, 7, 5, 9];
  function body() {
    box(12, 44, 132, 84, 10, (x, y, l) => 0.02 + l * 0.3, 2.4);
    path([[20, 47], [135, 47]], "W", 1.6);
    path([[15, 53], [15, 116]], 0.6, 1.4);
    box(17, 87, 122, 37, 3, "K", 0);
    box(75, 51, 62, 30, 4, "W", 0); box(77, 53, 58, 26, 3, "K", 0);
    for (let y = 70; y < 82; y += 4) for (let x = 24; x < 44; x += 4) { dot(x, y, 2); dot(x + 1, y, 2); }
    for (const x of [50, 58, 66]) box(x, 72, 6, 6, 2, [0.5, 1.1], 1);
  }
  function scene(f, ph) {
    bake("body", body);
    // 鍵盤
    const step = Math.floor(f / 6);
    for (let i = 0; i < 11; i++) {
      const down = i === BEAT[step] || (step % 4 === 0 && i === 10);
      const x = 18 + i * 11;
      box(x, 89 + (down ? 2 : 0), 10, 33 - (down ? 2 : 0), 2, down ? (X, Y) => (X + Y) & 1 ? "K" : "W" : (X, Y) => Y > 116 ? 0.6 : X > x + 7 ? 0.8 : "W", 1);
    }
    for (const i of [0, 1, 3, 4, 5, 7, 8]) {
      const x = 25 + i * 11;
      box(x, 88, 8, 20, 1, "K", 1);
      path([[x + 2, 91], [x + 2, 103]], 0.5, 1);
    }
    // ノブ
    for (let k = 0; k < 3; k++) {
      const x = 28 + k * 17, a = -1.57 + Math.sin(ph + k * 2) * 1.6;
      ell(x, 60, 8, 8, "W", 1);
      ell(x, 60, 6.5, 6.5, [0.1, 0.8], 0);
      path([[x, 60], [x + Math.cos(a) * 6, 60 + Math.sin(a) * 6]], "W", 2.4);
    }
    // 波形
    const amp = 6 + 3 * Math.sin(ph * 4);
    const wave = [];
    for (let x = 80; x <= 132; x++) wave.push([x, 66 + Math.sin((x - 80) * 0.3 - ph * 3) * amp * Math.sin((x - 79) / 54 * Math.PI)]);
    for (let x = 84; x < 132; x += 8) for (let y = 56; y < 78; y += 3) dot(x, y, 2);
    path(wave, "W", 2);
    // 拍のランプ
    for (let k = 0; k < 3; k++) if (step % 3 === k) ell(53 + k * 8, 75, 2, 2, "W", 0);
    // 音符
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const x = 34 + k * 40 + Math.sin(t * TAU) * 6, y = 36 - t * 16;
      if (t > 0.05 && t < 0.92) {
        ell(x, y, 4.5, 3.5, "K", 0, -0.4);
        path([[x + 3.5, y - 1], [x + 3.5, y - 14], [x + 9, y - 10]], "K", 2);
        if (k === 1) { ell(x + 11, y - 1, 4.5, 3.5, "K", 0, -0.4); path([[x + 14.5, y - 2], [x + 14.5, y - 15], [x + 3.5, y - 14]], "K", 2); }
      }
    }
    twinkle(f, 12, 136, 46, 5);
    twinkle(f, 36, 20, 48, 4);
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
return pocket_synthesizer_mono;
},
function(){
const water_level_bell_mono = (() => {
  // 水位警報の回転灯柱　1bit 12fps 48コマ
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

  function base() {
    // 川岸の台座
    box(48, 120, 60, 13, 3, (x, y, l) => hash(x, y) > 0.85 ? "K" : 0.45 + l * 0.6);
    // 縞の支柱
    box(69, 49, 18, 72, 2, (x, y) => {
      const k = (x - 69) / 17;
      if (((x + y) % 18 + 18) % 18 < 9) return k > 0.72 ? "K" : k > 0.5 ? 0.12 : "K";
      return k < 0.25 ? "W" : 1.05 - k * 0.6;
    }, 2.2);
    // 拡声器
    box(87, 72, 10, 18, 2, [0.3, 0.9]);
    poly([[96, 76], [113, 68], [113, 96], [96, 86]], [0.2, 1.1]);
    ell(113, 82, 4, 14, [0.1, 0.6], 1.6);
    box(63, 46, 30, 8, 2, [0.25, 1.1]);
  }
  function scene(f, ph) {
    const a = ph * 2, c = Math.cos(a), s = Math.sin(a);
    // 回る光の筋
    for (const d of [1, -1]) {
      const x = 78 + d * c * 62, w = 6 + 9 * (1 + d * s) / 2;
      if (Math.abs(x - 78) > 20) {
        poly([[78 + d * Math.sign(c) * 15, 31], [x, 32 - w], [x, 32 + w]], (X, Y) => Math.abs(Y - 32) * 3 % 9 < 3 ? "K" : d * s > 0 ? "W" : 0.5, 1.4);
      }
    }
    bake("base", base);
    // 赤色灯
    group(() => {
      ell(78, 29, 17, 17, (x, y, l) => y > 30 ? null : 0.1 + l * 0.6, 0);
      box(61, 29, 35, 18, 2, (x) => 0.55 - (x - 61) / 70, 0);
    });
    const bx = Math.round(c * 11);
    if (s >= -0.2) {
      ell(78 + bx, 33, 3 + 4 * Math.max(0, s), 10, "W", 1);
    } else path([[78 - bx, 25], [78 - bx, 40]], 0.75, 3);
    path([[65, 26], [69, 19], [75, 16]], "W", 2);
    for (const x of [70, 86]) path([[x, 34], [x, 45]], "K", 1);
    box(60, 44, 37, 6, 2, [0.2, 1.1]);
    box(73, 11, 11, 4, 1, [0.3, 1], 1.6);
    if (s > 0.5) {
      for (let k = 0; k < 4; k++) {
        const g0 = -Math.PI * (0.12 + k * 0.253);
        path([[78 + Math.cos(g0) * 24, 30 + Math.sin(g0) * 20], [78 + Math.cos(g0) * (26 + s * 6), 30 + Math.sin(g0) * (22 + s * 4)]], "K", 2);
      }
    }
    // 音の波
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 8) % 24) / 24;
      path(arc(116, 82, 7 + t * 17, 10 + t * 17, -0.8, 0.8, 12), "K", t < 0.6 ? 2 : 1);
    }
    // 川の流れ
    group(() => area(12, 130, 144, 147, (x, y) => {
      const top = 133 + Math.sin(x * 0.13 - ph * 2) * 2.4, u = (x - 78) / 66, v = (y - 135) / 8;
      if (y < top || u * u + v * v > 1) return 0;
      const w = Math.sin(x * 0.2 - ph * 3 + y * 0.9);
      return y < top + 2 ? 2 : ink(w > 0.6 ? "W" : w < -0.5 ? "K" : 0.35, x, y);
    }, 0));
    twinkle(f, 18, 34, 134, 4);
    twinkle(f, 42, 122, 138, 4);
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
return water_level_bell_mono;
},
function(){
const misty_bamboo_bridge_mono = (() => {
  // 朝霧の竹橋と渓流　1bit 12fps 48コマ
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

  const clip = (x, y) => {
    const qx = Math.max(30 - x, x - 126, 0), qy = Math.max(32 - y, y - 124, 0);
    return qx * qx + qy * qy <= 18 * 18;
  };
  function far() {
    area(12, 14, 144, 142, (x, y) => {
      if (!clip(x, y)) return 0;
      // 遠くの竹
      let t = 1.05;
      for (const [bx, w, d] of [[52, 3, 0.62], [66, 2, 0.75], [96, 3, 0.7], [108, 2, 0.6], [80, 1.5, 0.82]]) {
        const cx = bx + (y - 60) * (bx - 78) * 0.0006;
        if (Math.abs(x - cx) < w && y < 96) t = y % 19 < 2 ? d - 0.3 : d;
      }
      // 朝もや
      if (y > 60 && y < 98) t = Math.min(1.1, t + (1 - Math.abs(y - 80) / 20) * 0.6);
      // 川
      if (y > 100) t = 0.34 + (y > 126 ? -0.12 : 0.04);
      if (y > 96 && y <= 100) t = 0.7;
      return ink(t, x, y);
    }, 3);
  }
  function stalk(x0, x1, w) {
    tube([[x0, 134], [x1, 20]], w, w - 1, (x, y, l) => l > 0.72 ? "W" : 0.05 + l * 0.75, 1.8);
    for (let y = 36; y < 130; y += 24) {
      const x = x0 + (x1 - x0) * (134 - y) / 114;
      path([[x - w - 1, y], [x + w + 1, y]], "K", 3);
      path([[x - w, y - 2], [x + w, y - 2]], "W", 1);
    }
  }
  function front() {
    stalk(27, 33, 6); stalk(43, 40, 4);
    stalk(130, 122, 6); stalk(113, 116, 3.5);
    // 両岸の岩
    ell(27, 112, 16, 10, (x, y, l) => hash(x, y) > 0.8 ? "K" : l * 0.8);
    ell(132, 112, 14, 11, (x, y, l) => hash(x, y) > 0.8 ? "K" : l * 0.8);
    // 丸木の反り橋
    tube(bez([22, 106], [55, 84], [101, 84], [136, 106], 30), 6.5, 6.5, (x, y, l) => Math.sin(x * 0.9 + y) > 0.85 ? "K" : 0.2 + l * 0.8);
    for (let k = 1; k < 8; k++) {
      const p = bez([22, 106], [55, 84], [101, 84], [136, 106], 8)[k];
      path([[p[0], p[1] - 4], [p[0], p[1] - 17]], "K", 3);
    }
    tube(bez([24, 90], [55, 66], [101, 66], [134, 90], 30), 2.4, 2.4, [0.2, 1]);
  }
  function leaf(x, y, a, n) {
    poly(rot(x, y, a, [[0, 0], [n * 0.3, -6], [n * 0.65, -4.5], [n * 1.15, 1], [n * 0.6, 4.5], [n * 0.25, 4]]), (X, Y, l) => 0.02 + l * 0.6, 1.4);
    path(rot(x, y, a, [[2, 0], [n * 0.75, 0]]), "W", 1);
  }
  function scene(f, ph) {
    bake("far", far);
    // せせらぎ
    for (let i = 0; i < 26; i++) {
      const y = 103 + (i * 7) % 34, x = 26 + ((i * 37 + f * (i % 2 ? 2 : 4)) % 96);
      for (let k = 0; k < 9; k++) if (clip(x + k, y)) { dot(x + k, y, 2); dot(x + k, y + 1, 1); }
    }
    bake("front", front);
    const s = Math.sin(ph) * 0.14;
    for (const [x, y, a, n, k] of [[35, 36, 0.05, 27, 0], [34, 40, 0.8, 23, 1], [36, 33, -0.6, 20, 2], [41, 64, 0.3, 21, 3], [121, 36, 3.05, 27, 4], [122, 40, 2.3, 23, 5], [120, 32, 3.75, 20, 1], [115, 66, 2.8, 20, 2]]) {
      leaf(x, y, a + Math.sin(ph + k) * 0.13 + s * 0.4, n);
    }
    // 流れる朝もや
    for (let k = 0; k < 3; k++) {
      const x = 58 + ((k * 31 + f * 1) % 48), y = 58 + k * 6;
      if (f >= 0) area(x - 14, y - 2, x + 14, y + 2, (X, Y) => clip(X, Y) && Math.abs(X - x) / 14 + Math.abs(Y - y) / 3 < 1 && ((X + Y) & 1) ? 2 : 0, 0);
    }
    twinkle(f, 6, 62, 118, 4);
    twinkle(f, 28, 98, 126, 5);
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
return misty_bamboo_bridge_mono;
}
]);
