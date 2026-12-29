window.pixelBatch("7931-mono",[
function(){
const mon_windmill_scarab_mono = (() => {
  // 風見甲虫　12fps・24コマ
  const P = 24;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function leg(x, y, dx, lift, dark) {
    const kx = x + dx * 0.6, ky = y + 9 - lift;
    const fx = x + dx, fy = 136 - lift;
    tube([[x, y], [kx + (dx < 0 ? -5 : 5), ky]], 4, dark ? tn(13) : tn(7), 2);
    tube([[kx + (dx < 0 ? -5 : 5), ky], [fx, fy]], 3, dark ? tn(13) : tn(7), 2);
    cap(fx - 3, fy + 1, fx + 6, fy + 1, 2.5, 2, dark ? tn(14) : tn(10), 2);
  }
  function art(t) {
    const a = t / P * TAU;
    const bob = Math.round(Math.sin(a * 2) * 2);
    const step = ph => Math.max(0, Math.sin(a + ph)) * 6;
    const swing = ph => Math.cos(a + ph) * 5;
    leg(52, 108 + bob, -12 + swing(Math.PI), step(Math.PI), true);
    leg(78, 112 + bob, 2 + swing(0), step(0), true);
    leg(100, 108 + bob, 14 + swing(Math.PI), step(Math.PI), true);
    // 甲羅
    const cx = 70, cy = 100 + bob;
    shape(20, 60, 122, 130, (x, y) => {
      const u = (x - cx) / 48, v = (y - cy) / (y < cy ? 36 : 19);
      return u * u + v * v <= 1;
    }, (x, y) => {
      const u = (x - cx) / 48, v = (y - cy) / 36;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.45 * u - 0.65 * v + 0.55 * z, 0, 1);
      let d = 13 - l * 13;
      const h = hash((x - cx) >> 2, (y - cy) >> 2);
      if (h > 0.84) d += 4; else if (h < 0.08) d -= 4;
      return bay(x, y) < d ? 1 : 2;
    }, 3);
    // 甲羅の合わせ目と縁
    arc(cx + 2, cy + 40, 30, 74, 4.1, 4.75, K, 2);
    arc(cx, cy - 6, 47, 17, 0.12, Math.PI - 0.12, K, 2);
    arc(cx, cy - 8, 47, 17, 0.3, Math.PI - 0.3, W, 1);
    for (let i = 0; i < 6; i++) {
      const q = 0.45 + i * 0.45;
      ell(cx + Math.cos(q) * 42, cy - 2 + Math.sin(q) * 16, 2, 2, W, 1);
    }
    arc(cx - 6, cy - 2, 32, 27, 3.5, 4.35, W, 3);
    // 頭
    const hx = 119, hy = 108 + bob;
    tube([[hx + 4, hy - 12], [hx + 10, hy - 27], [hx + 18, hy - 29 + Math.sin(a * 2) * 2]], 2, tn(12), 1);
    ell(hx + 18, hy - 29 + Math.sin(a * 2) * 2, 4, 4, tn(6), 2);
    ell(hx, hy, 16, 15, ball(hx, hy, 16, 15, 3, 14), 3);
    ell(hx + 5, hy - 3, 6, 6.5, W, 2);
    ell(hx + 7, hy - 2, 3, 3.5, K, 0);
    dot(hx + 6, hy - 4, W); dot(hx + 7, hy - 4, W);
    poly([[hx + 9, hy + 7], [hx + 20, hy + 6], [hx + 18, hy + 11], [hx + 13, hy + 9]], tn(11), 2);
    // 手前の脚
    leg(48, 114 + bob, -16 + swing(0), step(0), false);
    leg(76, 117 + bob, -1 + swing(Math.PI), step(Math.PI), false);
    leg(98, 114 + bob, 10 + swing(0), step(0), false);
    // 風車
    const wx = 68, wy = 43 + bob;
    tube([[68, 66 + bob], [wx, wy]], 3.5, cyl(64, 72, 3, 13), 2);
    ell(68, 66 + bob, 9, 4, tn(10), 2);
    for (let i = 0; i < 4; i++) {
      const q = a / 4 * 2 + i * TAU / 4 + 0.35;
      const P2 = (r, s) => [wx + Math.cos(q) * r - Math.sin(q) * s, wy + Math.sin(q) * r + Math.cos(q) * s];
      line(wx, wy, wx + Math.cos(q) * 12, wy + Math.sin(q) * 12, K, 4);
      poly([P2(8, 0), P2(31, 0), P2(31, 12), P2(10, 8)], W, 2);
      poly([P2(9, 3), P2(30, 6), P2(30, 11), P2(11, 8)], tn(4), 0);
      for (const r of [15, 21, 26]) path([P2(r, 1), P2(r, 10)], K, 1);
    }
    ell(wx, wy, 5, 5, ball(wx, wy, 5, 5, 0, 12), 2);
    twinkle(t, 3, 46, 84 + bob, 7, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return mon_windmill_scarab_mono;
},
function(){
const toy_tin_fire_truck_mono = (() => {
  // ブリキ消防車　12fps・48コマ
  const P = 48;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function wheel(x, y, a) {
    ell(x, y, 17, 17, tn(14), 2);
    ell(x, y, 13, 13, ball(x, y, 13, 13, 0, 6), 1);
    ell(x, y, 6, 6, tn(11), 1);
    for (let i = 0; i < 5; i++) {
      const q = a + i * TAU / 5;
      dot(x + Math.cos(q) * 9, y + Math.sin(q) * 9, K);
      line(x + Math.cos(q) * 9, y + Math.sin(q) * 9, x + Math.cos(q) * 10, y + Math.sin(q) * 10, K, 2);
    }
    ell(x, y, 2, 2, W, 0);
  }
  const paint = (x, y) => (bay(x, y) < (y < 92 ? 8 : y < 108 ? 10 : 13) ? 1 : 2);
  function art(t) {
    const a = t / P * TAU;
    const ext = (1 - Math.cos(a)) / 2;
    // 車体
    poly([[14, 92], [18, 86], [92, 86], [92, 122], [16, 122], [12, 116], [12, 98]], paint, 2);
    // 運転席
    poly([[90, 62], [96, 56], [124, 56], [132, 64], [136, 86], [144, 92], [144, 118], [139, 123], [90, 123]], paint, 2);
    line(98, 59, 122, 59, W, 2);
    poly([[99, 65], [122, 65], [128, 84], [99, 84]], W, 3);
    poly([[100, 77], [118, 66], [122, 66], [126, 80], [126, 83], [100, 83]], tn(4), 0);
    line(104, 77, 114, 66, K, 1);
    line(110, 79, 119, 70, K, 1);
    line(92, 92, 92, 118, K, 2);
    box(97, 93, 10, 4, W, 1);
    ell(138, 100, 4, 6, W, 2);
    box(135, 116, 9, 7, tn(3), 2);
    box(11, 114, 8, 8, tn(3), 2);
    // 側面の意匠
    line(16, 90, 88, 90, W, 2);
    box(20, 96, 30, 13, tn(12), 2);
    for (let x = 23; x < 48; x += 6) line(x, 98, x, 107, W, 2);
    ell(70, 102, 9, 9, tn(3), 2);
    ell(70, 102, 4, 4, W, 1);
    dot(70, 102, K);
    // はしごの台座
    poly([[62, 86], [66, 74], [84, 74], [88, 86]], tn(9), 2);
    // はしご（伸縮）
    const ang = 0.2 + ext * 0.3, len = 54 + ext * 18;
    const ux = -Math.cos(ang), uy = -Math.sin(ang), px0 = 78, py0 = 74;
    const at = (r, s) => [px0 + ux * r - uy * s, py0 + uy * r + ux * s];
    const ladder = (r0, r1, half, tone) => {
      for (const s of [-half, half]) tube([at(r0, s), at(r1, s)], 1.6, tone, 2);
      for (let r = r0 + 4; r < r1 - 1; r += 8) {
        path([at(r, -half + 2), at(r, half - 2)], K, 3);
        path([at(r, -half + 2), at(r, half - 2)], W, 1);
      }
    };
    ladder(-6, 52, 8, tn(5));
    ladder(len - 50, len, 5, W);
    cap(...at(len, -6), ...at(len, 6), 2.5, 2.5, tn(10), 2);
    ell(px0, py0, 5, 5, ball(px0, py0, 5, 5, 0, 12), 2);
    // 屋根のベル
    const sw = Math.sin(a * 4) * 0.35 * ext;
    box(108, 50, 4, 7, tn(12), 2);
    box(122, 50, 4, 7, tn(12), 2);
    line(108, 45, 125, 45, K, 3);
    line(110, 45, 110, 50, K, 3); line(123, 45, 123, 50, K, 3);
    const bell = [[113, 56], [115, 48], [119, 48], [121, 56]].map(p => turn(p[0], p[1], 117, 46, sw));
    poly(bell, ball(117, 52, 6, 6, 0, 8), 2);
    const c = turn(117, 58, 117, 46, sw * 1.8);
    ell(c[0], c[1], 1.5, 1.5, K, 0);
    if (ext > 0.45) {
      const q = (t % 6) / 3;
      arc(117, 50, 13 + q * 2, 11 + q, 3.5, 4.1, K, 2);
      arc(117, 50, 13 + q * 2, 11 + q, 5.35, 5.95, K, 2);
    }
    wheel(40, 122, a * 2);
    wheel(116, 122, a * 2);
    twinkle(t, 6, 56, 94, 7, P);
    twinkle(t, 30, 128, 96, 6, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return toy_tin_fire_truck_mono;
},
function(){
const korfball_wicker_basket_mono = (() => {
  // コーフボール籠　12fps・36コマ
  const P = 36;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function ball2(x, y, r, spin) {
    ell(x, y, r, r, ball(x, y, r, r, 3, 14), 2);
    for (const off of [-0.9, 0.9]) {
      const p = arcPts(x + off * r * 1.15, y, r * 0.9, r, off < 0 ? -0.85 : Math.PI - 0.85, off < 0 ? 0.85 : Math.PI + 0.85, 8).map(q => turn(q[0], q[1], x, y, spin));
      path(p, K, 1);
    }
    path([turn(x - r + 2, y, x, y, spin), turn(x + r - 2, y, x, y, spin)], K, 1);
    dot(x - r * 0.45, y - r * 0.45, W); line(x - r * 0.45, y - r * 0.55, x - r * 0.15, y - r * 0.65, W, 2);
  }
  const wicker = (x, y) => {
    const bend = Math.pow((x - 68) / 34, 2) * -7;
    const Y = Math.round(y + bend), row = Math.floor(Y / 7), col = Math.floor((x + (row & 1) * 5) / 10);
    const fx = (x + (row & 1) * 5) % 10, fy = ((Y % 7) + 7) % 7;
    if (fy === 0 || fx === 0) return 1;
    const shade = (x > 84 ? 6 : x > 72 ? 2 : 0) + (fy > 4 ? 5 : 0);
    return bay(x, y) < shade + ((row + col) & 1 ? 2 : 0) ? 1 : 2;
  };
  function art(t) {
    const cx = 68;
    // 支柱
    box(105, 46, 9, 91, cyl(105, 113, 0, 11), 2);
    ell(109, 138, 22, 5, tn(10), 2);
    box(105, 129, 9, 8, cyl(105, 113, 4, 14), 2);
    // ブラケット
    tube([[96, 66], [108, 66]], 3, tn(9), 2);
    tube([[92, 84], [108, 96]], 2.5, tn(9), 2);
    ell(109, 46, 6, 5, ball(109, 46, 6, 5, 0, 12), 2);
    // 籠の内側
    ell(cx, 54, 34, 10, tn(13), 3);
    // ボールの位置
    let by, spin;
    if (t < 9) { by = 30 + t * t * 0.3; spin = t * 0.2; }
    else if (t < 17) { by = 56 + (t - 8) * 6; spin = t * 0.2; }
    else if (t < 27) { by = 102 + Math.pow(t - 16, 2) * 0.33; spin = t * 0.25; }
    else { by = -99; spin = 0; }
    by = Math.min(by, 128);
    const inside = by > 34 && by < 110;
    if (!inside && by > 0 && by <= 54) ball2(cx, by, 15, spin);
    else if (inside && by < 70) ball2(cx, by, 15, spin);
    if (by >= 70 && by > 0) ball2(cx, by, 15, spin);
    // 籠の胴（手前側）
    shape(cx - 36, 54, cx + 36, 104, (x, y) => {
      const v = (y - 54) / 40, half = 34 - v * 5;
      const u = (x - cx) / half;
      if (Math.abs(u) > 1) return false;
      const c = Math.sqrt(1 - u * u);
      return y >= 54 + 10 * c && y <= 92 + 8 * c;
    }, wicker, 2);
    // 縁
    const rim = (y, rx, ry, a0, a1) => {
      const p = arcPts(cx, y, rx, ry, a0, a1, 24);
      path(p, K, 7);
      path(p, W, 3);
    };
    rim(92, 29, 8, 0.02, Math.PI - 0.02);
    rim(54, 34, 10, 0, Math.PI);
    arc(cx, 54, 34, 10, Math.PI, TAU, K, 4);
    arc(cx, 53, 34, 10, Math.PI + 0.2, TAU - 0.2, W, 1);
    // 落下線
    if (t >= 2 && t < 9) for (const dx of [-9, 0, 9]) line(cx + dx, by - 20 - (dx ? 0 : 3), cx + dx, by - 17, K, 2);
    if (t >= 18 && t < 23) for (const dx of [-8, 8]) line(cx + dx, by - 22, cx + dx, by - 17, K, 2);
    if (t >= 27 && t < 36) {
      const s = t - 27;
      for (let i = 0; i < 6; i++) {
        const q = Math.PI + 0.25 + i * 0.52, r = 8 + s * 3;
        const rr = Math.round(5 - s * 0.55);
        if (rr >= 1) bead(cx + Math.cos(q) * r * 1.5, 138 + Math.sin(q) * r * 0.55, rr);
      }
      if (s >= 4) ball2(cx, 30 - (8 - s) * 1.5, Math.min(15, 4 + (s - 4) * 3), 0);
    }
    line(30, 142, 84, 142, K, 2);
    twinkle(t, 12, 45, 66, 7, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return korfball_wicker_basket_mono;
},
function(){
const fishing_chest_waders_mono = (() => {
  // 渓流胴長靴　12fps・24コマ
  const P = 24;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const proof = (x, y) => {
    const fold = Math.sin(x * 0.19 + Math.sin(y * 0.07) * 2);
    return bay(x, y) < 11 + (x > 84 ? 2 : 0) - (fold > 0.86 ? 6 : 0) + (fold < -0.9 ? 3 : 0) ? 1 : 2;
  };
  function art(t) {
    const a = t / P * TAU;
    const sw = Math.round(Math.sin(a) * 1.4);
    // 肩紐
    const strap = (x0, x1) => {
      tube([[x0, 46], [x0 + sw * 2, 30], [x1 + sw * 2, 15]], 3.5, tn(6), 2);
      path([[x0, 46], [x0 + sw * 2, 30], [x1 + sw * 2, 15]], K, 1);
    };
    strap(57, 64); strap(99, 92);
    // 本体
    poly([[50, 42], [70, 45], [86, 45], [106, 42], [110, 66], [106, 82], [108, 100], [105, 122], [82, 122], [79, 92], [77, 92], [74, 122], [51, 122], [48, 100], [50, 82], [46, 66]], proof, 3);
    // 胸の縁取りと縫い目
    path([[52, 45], [70, 49], [86, 49], [104, 45]], W, 2);
    for (let x = 52; x < 104; x += 6) line(x, 82, x + 2, 82, W, 1);
    line(48, 84, 108, 84, K, 2);
    line(48, 79, 108, 79, K, 2);
    line(78, 85, 78, 92, K, 1);
    path([[56, 90], [60, 104], [59, 116]], W, 1);
    path([[99, 90], [96, 104], [99, 116]], W, 1);
    // 胸ポケット
    poly([[64, 53], [92, 53], [92, 73], [88, 76], [68, 76], [64, 73]], tn(9), 2);
    poly([[63, 52], [93, 52], [93, 59], [78, 63], [63, 59]], tn(5), 2);
    ell(78, 59, 2, 2, K, 0);
    for (let x = 68; x < 90; x += 5) line(x, 72, x + 2, 72, W, 1);
    // 肩バックル
    for (const x of [57, 99]) {
      box(x - 7, 38, 15, 12, W, 2);
      box(x - 3, 41, 7, 6, tn(12), 1);
      line(x - 5, 39, x + 5, 39, W, 1);
    }
    // 長靴
    const boot = (x, dir) => {
      poly([[x, 119], [x + 25, 119], [x + 25, 130], [x + 25, 138], [x, 138]].map(p => [dir > 0 ? p[0] : 156 - p[0], p[1]]), tn(12), 2);
      const toe = [[x + 14, 124], [x + 30, 128], [x + 36, 133], [x + 35, 139], [x, 139], [x, 126]].map(p => [dir > 0 ? p[0] : 156 - p[0], p[1]]);
      poly(toe, tn(12), 2);
      const q = v => (dir > 0 ? v : 156 - v);
      line(q(x + 16), 127, q(x + 30), 131, W, 2);
      line(q(x + 2), 122, q(x + 23), 122, W, 2);
      line(q(x), 140, q(x + 34), 140, K, 4);
      for (let i = 2; i < 34; i += 6) line(q(x + i), 143, q(x + i + 2), 143, K, 2);
    };
    boot(80, 1);
    boot(80, -1);
    line(64, 30 + 0, 64, 30, K, 1);
    // 水しぶき
    for (let k = 0; k < 10; k++) {
      const u = ((t + k * 7) % 24) / 24;
      const side = k % 2 ? 1 : -1;
      const x = 78 + side * (43 + u * 17 + (k % 3) * 2);
      const y = 140 - Math.sin(u * Math.PI) * (16 + (k % 4) * 6);
      const r = Math.round(3.4 * (1 - u));
      if (r >= 1) bead(x, y, r);
    }
    for (const [x, d] of [[26, 0], [130, 12]]) {
      const u = ((t + d) % 24) / 24;
      arc(x, 143, 4 + u * 10, 2 + u * 2, 0.1, Math.PI - 0.1, K, 1);
    }
    twinkle(t, 2, 62, 66, 6, P);
    twinkle(t, 14, 96, 100, 7, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return fishing_chest_waders_mono;
},
function(){
const black_currant_cassis_mono = (() => {
  // カシスオレンジ　12fps・32コマ
  const P = 32;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function art(t) {
    const a = t / P * TAU;
    const half = y => 35 - (y - 34) * 0.12;
    const level = x => 86 + Math.sin(x * 0.12 + a) * 3 + Math.sin(x * 0.27 - a * 2) * 1.5;
    // ストロー（奥）
    tube([[88, 50], [112, 13]], 3.5, (x, y) => ((x - y + 512) % 8 < 4 ? 1 : 2), 2);
    // グラス全体
    poly([[43, 34], [113, 34], [101, 132], [96, 137], [60, 137], [55, 132]], W, 3);
    // 液体
    shape(46, 46, 110, 128, (x, y) => Math.abs(x - 78) <= half(y) - 4 && y >= 47 + Math.sin(x * 0.1 + a) * 1.2 && y <= 126, (x, y) => {
      const l = level(x);
      let d;
      if (y < l - 10) d = 2;
      else if (y < l + 8) d = 2 + (y - l + 10) * 0.66;
      else d = 14;
      const e = Math.abs(x - 78) / half(y);
      if (e > 0.66) d += 1.5;
      return bay(x, y) < d ? 1 : 2;
    }, 0);
    // 氷
    const ice = (x, y, s, rot) => {
      const p = [[-s, -s + 3], [-s + 3, -s], [s - 2, -s + 1], [s, -s + 4], [s - 1, s - 2], [s - 4, s], [-s + 2, s - 1], [-s, s - 4]].map(q => turn(x + q[0], y + q[1], x, y, rot));
      poly(p, (X, Y) => (bay(X, Y) < (Y > y + 2 ? 5 : 1) ? 1 : 2), 2);
      path([turn(x - s + 4, y + s - 5, x, y, rot), turn(x - s + 4, y - s + 4, x, y, rot), turn(x + s - 5, y - s + 4, x, y, rot)], W, 2);
      path([turn(x - 2, y + 3, x, y, rot), turn(x + s - 4, y + 3, x, y, rot), turn(x + s - 4, y - 3, x, y, rot)], K, 1);
    };
    ice(64, 57 + Math.round(Math.sin(a) * 2), 12, -0.2);
    ice(89, 63 + Math.round(Math.sin(a + 2) * 2), 11, 0.3);
    ice(73, 79 + Math.round(Math.sin(a + 4) * 1.5), 9, 0.1);
    line(88, 49, 80, 70, K, 3);
    // 泡
    for (let k = 0; k < 6; k++) {
      const u = ((t + k * 9) % 32) / 32;
      const x = 58 + hash(k, 5) * 40 + Math.sin(u * TAU) * 2, y = 123 - u * 26;
      ell(x, y, 1.5, 1.5, W, 0);
    }
    // グラスの反射
    line(51, 44, 59, 122, W, 3);
    line(56, 46, 57, 54, W, 2);
    line(105, 46, 98, 112, W, 1);
    line(58, 130, 98, 130, K, 2);
    // 口縁
    arc(78, 34, 35, 6, 0, Math.PI, K, 3);
    arc(78, 34, 35, 6, Math.PI, TAU, K, 2);
    arc(78, 34, 32, 4, 0.2, Math.PI - 0.2, W, 1);
    // オレンジの輪切り
    const ox = 43, oy = 35;
    ell(ox, oy, 19, 19, tn(5), 2);
    ell(ox, oy, 15, 15, W, 1);
    for (let i = 0; i < 8; i++) {
      const q = i * TAU / 8 + 0.2;
      poly([[ox + Math.cos(q) * 3, oy + Math.sin(q) * 3], [ox + Math.cos(q - 0.27) * 12, oy + Math.sin(q - 0.27) * 12], [ox + Math.cos(q + 0.27) * 12, oy + Math.sin(q + 0.27) * 12]], tn(4), 1);
    }
    // コースター
    arc(78, 138, 38, 7, 0.15, Math.PI - 0.15, K, 3);
    arc(78, 141, 30, 5, 0.3, Math.PI - 0.3, K, 1);
    // 水滴
    for (const [x, y, d] of [[96, 98, 0], [62, 110, 11], [93, 118, 21]]) {
      const u = (t + d) % 32;
      ell(x, y + u * 0.3, 2, 2.6, W, 1);
    }
    twinkle(t, 1, 66, 53, 8, P);
    twinkle(t, 12, 91, 70, 7, P);
    twinkle(t, 22, 99, 40, 6, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return black_currant_cassis_mono;
},
function(){
const ceramic_house_incense_mono = (() => {
  // 陶器の家香炉　12fps・32コマ
  const P = 32;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const plaster = (x, y) => (bay(x, y) < (x > 96 ? 5 : x > 86 ? 2.5 : 0.6) ? 1 : hash(x, y) > 0.988 ? 1 : 2);
  const still = bake(() => {
    // 受け皿
    ell(76, 132, 58, 12, ball(76, 130, 58, 14, 1, 11), 3);
    ell(76, 129, 48, 8, tn(3), 1);
    arc(76, 132, 52, 9, 0.5, 2.3, W, 2);
    // 煙突
    box(96, 46, 15, 30, (x, y) => (y % 6 === 0 || (x + ((y / 6) | 0) * 5) % 9 === 0 ? 1 : bay(x, y) < 5 ? 1 : 2), 2);
    box(93, 42, 21, 7, tn(11), 2);
    // 壁
    poly([[38, 84], [76, 56], [114, 84], [114, 127], [110, 130], [42, 130], [38, 127]], plaster, 3);
    // 屋根
    const roof = [[76, 39], [121, 75], [124, 84], [118, 88], [76, 56], [34, 88], [28, 84], [31, 75]];
    poly(roof, (x, y) => {
      const d = y - Math.abs(x - 76) * 0.78;
      const row = Math.floor((d - 40) / 6), col = (x + (row & 1) * 5) % 10;
      const fy = ((d - 40) % 6 + 6) % 6;
      if (fy > 4.6 - Math.abs(col - 5) * 0.35) return 1;
      return bay(x, y) < (col > 6 ? 12 : col < 3 ? 6 : 9) ? 1 : 2;
    }, 3);
    path([[34, 76], [76, 42], [118, 76]], W, 2);
    ell(76, 39, 5, 4, ball(76, 39, 5, 4, 0, 12), 2);
    // 扉
    shape(66, 98, 86, 130, (x, y) => y >= 108 ? x >= 66 && x <= 86 : Math.hypot(x - 76, y - 108) <= 10.3, (x, y) => (x % 5 === 0 ? 1 : bay(x, y) < 10 ? 1 : 2), 2);
    ell(82, 116, 1.5, 1.5, W, 1);
    box(63, 128, 27, 4, tn(5), 2);
    // 小さな植え込み
    for (const [x, y, r] of [[40, 126, 6], [47, 129, 4], [111, 127, 5]]) ell(x, y, r, r - 1, ball(x, y, r, r, 4, 14), 2);
  });
  function art(t) {
    const a = t / P * TAU;
    over(still);
    const lit = (x, y, w, h) => {
      box(x, y, w, h, W, 3);
      const glow = 2.5 + Math.sin(a * 2 + x) * 1.5;
      box(x + 1, y + 1, w - 2, h - 2, (X, Y) => (bay(X, Y) < glow * Math.hypot((X - x - w / 2) / (w / 2), (Y - y - h / 2) / (h / 2)) * 2 ? 1 : 2), 0);
      line(x + (w >> 1), y, x + (w >> 1), y + h - 1, K, 2);
      line(x, y + (h >> 1), x + w - 1, y + (h >> 1), K, 2);
      box(x - 2, y + h + 2, w + 4, 4, tn(7), 2);
    };
    lit(46, 94, 15, 15);
    lit(91, 94, 15, 15);
    lit(70, 71, 13, 12);
    // 香の煙
    for (let k = 0; k < 16; k++) {
      const u = ((k + (t % 8) / 8 * 2) % 16) / 16;
      const x = 103 + Math.sin(u * 9 - a) * (2 + u * 13) - u * 10;
      const y = 36 - u * 22;
      const r = u < 0.12 ? 3 : Math.round(2 + Math.sin(u * Math.PI) * 4 - u * 1.5);
      if (r >= 1) { addEll(x, y, r, r); }
    }
    commit((x, y) => (bay(x, y) < clamp((y - 20) / 5, 0, 3.5) ? 1 : 2), 2);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 11) % 32) / 32;
      arc(103 + Math.sin(u * 9 - a) * (2 + u * 13) - u * 10, 36 - u * 22, 3, 3, a + k, a + k + 2.4, K, 1);
    }
    twinkle(t, 5, 47, 60, 7, P);
    twinkle(t, 20, 116, 122, 6, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return ceramic_house_incense_mono;
},
function(){
const flint_nodule_split_mono = (() => {
  // 火打石の割れ原石　12fps・32コマ
  const P = 32;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const cortex = (cx, cy) => (x, y) => {
    const l = clamp((-(x - cx) * 0.5 - (y - cy) * 0.8) / 50 + 0.5, 0, 1);
    const h = hash(x >> 1, y >> 1);
    let d = 7 - l * 7;
    if (h > 0.86) d += 8; else if (h > 0.76) d -= 3;
    return bay(x, y) < d ? 1 : 2;
  };
  function facet(pts, hx, hy, phase) {
    poly(pts, (x, y) => {
      const d = Math.hypot(x - hx, y - hy);
      const ring = (d + Math.sin(Math.atan2(y - hy, x - hx) * 3) * 2) % 11;
      if (ring < 1.3) return bay(x, y) < 6 ? 2 : 1;
      let k = 14.2 - clamp((ring - 6) * 1.3, 0, 6) - clamp((60 - d) / 14, 0, 3);
      const s = (x + y * 0.6 - phase + 400) % 190;
      if (s < 8) k -= 7; else if (s < 12) k -= 3;
      return bay(x, y) < k ? 1 : 2;
    }, 2);
  }
  function art(t) {
    const u = t / P;
    const phase = u * 190;
    // 左の半割れ
    poly([[30, 40], [50, 30], [66, 34], [72, 60], [68, 92], [74, 122], [54, 134], [30, 132], [14, 112], [11, 82], [17, 56]], cortex(36, 70), 3);
    poly([[40, 37], [60, 36], [72, 58], [68, 92], [74, 122], [56, 131], [38, 118], [28, 86], [30, 56]], W, 2);
    const L = [[42, 43], [58, 41], [68, 59], [64, 91], [69, 118], [55, 126], [42, 114], [33, 86], [35, 59]];
    facet(L, 62, 40, phase);
    // 右の半割れ
    poly([[88, 44], [104, 34], [126, 40], [141, 60], [145, 90], [137, 118], [118, 134], [96, 132], [84, 120], [88, 94], [82, 68]], cortex(108, 72), 3);
    poly([[90, 46], [106, 40], [122, 52], [127, 80], [122, 108], [104, 126], [88, 119], [91, 94], [84, 68]], W, 2);
    const R = [[92, 51], [105, 46], [117, 56], [121, 81], [116, 105], [103, 119], [93, 114], [96, 94], [89, 68]];
    facet(R, 98, 124, phase + 60);
    // 鋭い稜線の光
    const edges = [[[42, 43], [58, 41], [68, 59], [64, 91], [69, 118]], [[92, 51], [89, 68], [96, 94], [93, 114]]];
    for (const e of edges) path(e, W, 2);
    const run = (p, s) => {
      const n = p.length - 1, q = s * n, i = Math.min(n - 1, Math.floor(q)), f = q - i;
      return [p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f];
    };
    if (u < 0.55) spark(...run(edges[0], u / 0.55), 5 + Math.sin(u / 0.55 * Math.PI) * 5);
    if (u >= 0.45) spark(...run(edges[1], (u - 0.45) / 0.55), 4 + Math.sin((u - 0.45) / 0.55 * Math.PI) * 6);
    // かけら
    const hop = Math.round(Math.max(0, Math.sin(u * TAU)) * 3);
    poly([[76, 132 - hop], [83, 125 - hop], [87, 135 - hop], [80, 139 - hop]], tn(12), 2);
    line(78, 131 - hop, 83, 127 - hop, W, 1);
    poly([[20, 137], [27, 134], [31, 141], [22, 142]], tn(3), 2);
    poly([[128, 136], [134, 128], [142, 139], [132, 141]], tn(10), 2);
    line(130, 135, 134, 131, W, 1);
    poly([[75, 22 + hop], [82, 30 + hop], [73, 33 + hop]], tn(11), 2);
    twinkle(t, 8, 122, 46, 7, P);
    twinkle(t, 24, 22, 52, 6, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return flint_nodule_split_mono;
},
function(){
const sistrum_egypt_rattle_mono = (() => {
  // シストラム　12fps・24コマ
  const P = 24;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const gold = (x0, x1) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    if (u > 0.2 && u < 0.34) return 2;
    return bay(x, y) < (u > 0.68 ? 11 : u > 0.5 ? 6 : 2) ? 1 : 2;
  };
  function art(t) {
    const a = t / P * TAU;
    const s = Math.sin(a * 2);
    const ang = s * 0.13;
    const Q = (x, y) => turn(x, y, 78, 124, ang);
    const QP = p => p.map(q => Q(q[0], q[1]));
    // 持ち手
    tube(QP([[78, 96], [78, 134]]), 7, gold(70, 87), 2);
    for (const y of [100, 108, 124, 130]) { path(QP([[71, y], [85, y]]), K, 3); path(QP([[72, y - 2], [82, y - 2]]), W, 1); }
    poly(QP([[68, 134], [88, 134], [91, 141], [65, 141]]), gold(65, 91), 2);
    // 飾り首
    poly(QP([[60, 80], [96, 80], [88, 90], [83, 97], [73, 97], [68, 90]]), gold(60, 96), 2);
    path(QP([[70, 85], [74, 83], [78, 85]]), K, 1); path(QP([[78, 85], [82, 83], [86, 85]]), K, 1);
    const eyeA = Q(74, 87), eyeB = Q(82, 87);
    dot(eyeA[0], eyeA[1], K); dot(eyeA[0] + 1, eyeA[1], K); dot(eyeB[0], eyeB[1], K); dot(eyeB[0] - 1, eyeB[1], K);
    // U字の枠
    const frame = [[60, 82], [46, 66], [42, 46], [46, 29], [58, 18], [78, 13], [98, 18], [110, 29], [114, 46], [110, 66], [96, 82]];
    tube(QP(frame), 4.5, (x, y) => (bay(x, y) < clamp((x - 62) / 4, 1, 11) ? 1 : 2), 2);
    path(QP(frame.slice(1, 6).map(q => [q[0] - 1, q[1]])), W, 2);
    // 横棒と円盤
    [33, 50, 67].forEach((y, i) => {
      const L = i === 0 ? 40 : i === 1 ? 37 : 40, R = 156 - L;
      path(QP([[L, y], [R, y]]), K, 4);
      path(QP([[L + 1, y - 1], [R - 1, y - 1]]), W, 1);
      for (const x of [L - 1, R + 1]) { const c = Q(x, y); ell(c[0], c[1], 2.5, 2.5, tn(8), 1); }
      const slide = Math.sin(a * 2 - 0.9 - i * 0.4) * 5;
      for (let j = 0; j < 2; j++) {
        const c = Q(65 + j * 26 + slide, y);
        for (const d of [-3, 4]) {
          ell(c[0] + d, c[1] + (d > 0 ? 1 : 0), 3, 7.5, ball(c[0] + d, c[1], 4, 8, 0, 12), 1, ang + s * 0.25 * (d > 0 ? 1 : -1));
          line(c[0] + d - 1, c[1] - 4, c[0] + d - 1, c[1] + 2, W, 1);
        }
      }
    });
    const c = Q(78, 13);
    ell(c[0], c[1], 5, 4, ball(c[0], c[1], 5, 4, 0, 12), 2);
    // 音の波
    if (Math.abs(s) > 0.6) {
      const side = s > 0 ? 1 : -1;
      const x = 78 + side * 45, base = side > 0 ? 0 : Math.PI;
      for (const r of [8, 15]) {
        arc(x, 48, r, r + 4, base - 0.7, base + 0.7, K, 2);
      }
    }
    twinkle(t, 3, 50, 25, 8, P);
    twinkle(t, 9, 103, 58, 7, P);
    twinkle(t, 15, 64, 62, 7, P);
    twinkle(t, 20, 92, 33, 6, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return sistrum_egypt_rattle_mono;
},
function(){
const park_dog_waste_station_mono = (() => {
  // 愛犬マナー柱　12fps・24コマ
  const P = 24;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const green = (x0, x1) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    if (u > 0.14 && u < 0.24) return bay(x, y) < 4 ? 1 : 2;
    return bay(x, y) < (u > 0.72 ? 14 : u > 0.45 ? 12 : 9) ? 1 : 2;
  };
  function paw(x, y, k, c) {
    ell(x, y + 4 * k, 6 * k, 4.8 * k, c, 0);
    for (const [dx, dy] of [[-7.5, -2], [-3, -6.5], [3, -6.5], [7.5, -2]]) ell(x + dx * k, y + dy * k, 2.3 * k, 2.8 * k, c, 0);
  }
  const still = bake(() => {
    // 地面
    ell(78, 141, 56, 5, tn(6), 1);
    for (let i = 0; i < 16; i++) {
      const x = 26 + i * 7;
      if (x > 56 && x < 100) continue;
      line(x, 141, x - 3, 134 - (i % 3) * 2, K, 2);
      line(x, 141, x + 3, 135, K, 2);
    }
    // 支柱
    box(71, 26, 15, 116, green(71, 85), 2);
    ell(78, 24, 9, 6, ball(78, 24, 9, 6, 0, 13), 2);
    // 袋箱
    poly([[50, 34], [106, 34], [108, 37], [108, 76], [105, 79], [51, 79], [48, 76], [48, 37]], green(48, 108), 3);
    box(46, 32, 65, 7, green(46, 111), 2);
    line(50, 34, 100, 34, W, 1);
    line(52, 75, 104, 75, W, 1);
    ell(78, 52, 15, 13, W, 2);
    paw(78, 51, 1.1, K);
    box(63, 69, 31, 6, K, 2);
    line(65, 74, 92, 74, W, 1);
    // 回収箱
    poly([[50, 98], [106, 98], [102, 136], [54, 136]], green(50, 106), 3);
    box(46, 90, 65, 10, green(46, 111), 2);
    line(50, 92, 102, 92, W, 2);
    ell(78, 89, 9, 4, tn(10), 2);
    box(66, 106, 25, 5, K, 2);
    line(67, 112, 89, 112, W, 1);
    paw(78, 122, 0.75, W);
    for (const x of [58, 98]) { line(x, 103, x + (x < 78 ? 2 : -2), 131, x < 78 ? W : K, 2); }
    for (const [x, y] of [[53, 42], [103, 42], [53, 70], [103, 70]]) { ell(x, y, 2, 2, W, 1); }
  });
  function art(t) {
    const a = t / P * TAU;
    over(still);
    // ひらひら揺れる袋
    const top = [], bot = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      const x = 84 + u * 46;
      const y = 73 + u * u * 16 + Math.sin(u * 5.5 - a * 2) * 6 * u;
      top.push([x, y]);
      bot.push([x - u * 6, y + 5 + Math.sin(u * Math.PI) * 9 + Math.sin(u * 8 - a * 2) * 2]);
    }
    const bag = top.concat(bot.slice().reverse());
    poly(bag, (x, y) => (bay(x, y) < 5 + Math.sin(x * 0.28 - a * 2) * 4 ? 1 : 2), 2);
    path(top.map(q => [q[0], q[1] + 2]), W, 2);
    path([[86, 77], [98, 82 + Math.sin(a * 2) * 2], [112, 88 + Math.sin(a * 2 + 2) * 3]], K, 1);
    // 風の線
    for (const [y, d] of [[46, 0], [60, 9], [112, 15]]) {
      const u = ((t + d) % 24) / 24;
      const x = 112 + u * 20;
      if (u < 0.75) path([[x, y], [x + 6, y - 1], [x + 12, y]], K, 2);
    }
    twinkle(t, 4, 56, 40, 6, P);
    twinkle(t, 16, 66, 104, 6, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return park_dog_waste_station_mono;
},
function(){
const hot_spring_mud_pot_mono = (() => {
  // 坊主地獄の泥池　12fps・36コマ
  const P = 36;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const rock = (cx, cy, r) => (x, y) => {
    const l = clamp((-(x - cx) * 0.6 - (y - cy) * 0.9) / r + 0.35, 0, 1);
    const h = hash(x >> 1, y >> 1);
    return bay(x, y) < 13 - l * 8 + (h > 0.85 ? 4 : h < 0.1 ? -5 : 0) ? 1 : 2;
  };
  function stoneLump(x, y, rx, ry, k) {
    const p = [];
    for (let i = 0; i < 9; i++) {
      const q = i * TAU / 9, m = 0.82 + hash(k, i) * 0.32;
      p.push([x + Math.cos(q) * rx * m, y + Math.sin(q) * ry * m]);
    }
    poly(p, rock(x, y, rx), 2);
    path([[x - rx * 0.55, y - ry * 0.4], [x - rx * 0.1, y - ry * 0.65], [x + rx * 0.35, y - ry * 0.55]], W, 1);
  }
  const still = bake(() => {
    ell(78, 112, 59, 29, tn(10), 3);
    for (let i = 0; i < 8; i++) {
      const q = Math.PI + 0.22 + i * 0.385;
      stoneLump(78 + Math.cos(q) * 52, 104 + Math.sin(q) * 25, 12, 11, i);
    }
    ell(78, 106, 50, 22, (x, y) => (bay(x, y) < 3 + clamp((y - 100) / 6, -2, 4) ? 1 : 2), 3);
  });
  const front = bake(() => {
    for (let i = 0; i < 9; i++) {
      const q = -0.12 + i * 0.423;
      stoneLump(78 + Math.cos(q) * 52, 111 + Math.sin(q) * 24, 12, 11, i + 20);
    }
  });
  function art(t) {
    const a = t / P * TAU;
    over(still);
    for (const [x, y, d] of [[52, 102, 0], [104, 112, 14], [92, 96, 25]]) {
      const u = ((t + d) % 36) / 36;
      arc(x, y, 3 + u * 12, 1.5 + u * 5, 0, TAU, K, 1);
      if (u < 0.6) ell(x, y - 1, 3 * u * 3, 2 * u * 3, ball(x, y - 1, 6, 4, 0, 8), 1);
    }
    const bx = 76, base = 111;
    if (t < 23) {
      const u = t / 22;
      const r = 8 + u * 22, h = 6 + u * u * 30;
      arc(bx, base, r + 6, (r + 6) * 0.36, 0, TAU, K, 1);
      shape(bx - r - 1, base - h - 1, bx + r + 1, base + 10, (x, y) => {
        const du = (x - bx) / r, dv = (y - base) / (y < base ? h : r * 0.28);
        return du * du + dv * dv <= 1;
      }, (x, y) => {
        const du = (x - bx) / r, dv = (y - base) / h;
        const l = clamp(-du * 0.6 - dv * 0.5 + 0.2, 0, 1);
        return bay(x, y) < 10 - l * 10 ? 1 : 2;
      }, 2);
      arc(bx, base - h * 0.45, r * 0.62, h * 0.36, 3.5, 4.4, W, 3);
    } else if (t < 29) {
      const s = (t - 23) / 6;
      arc(bx, base, 26 + s * 12, 9 + s * 4, 0, TAU, K, 3);
      arc(bx, base, 22 + s * 10, 7 + s * 3, 0, TAU, W, 2);
      for (let i = 0; i < 9; i++) {
        const q = Math.PI + 0.15 + i * 0.355;
        const x = bx + Math.cos(q) * (18 + s * 30), y = base - 14 + Math.sin(q) * (14 + s * 22) + s * s * 16;
        ell(x, y, 3.5 - s * 1.5, 3.5 - s * 1.5, tn(4), 2);
      }
    } else {
      const s = (t - 29) / 7;
      arc(bx, base, 34 - s * 8, 11 - s * 3, 0, TAU, K, 1);
      arc(bx, base, 14 + s * 8, 5 + s * 3, 0, TAU, K, 2);
      ell(bx, base, 6, 3, tn(3), 1);
    }
    over(front);
    // 湯気
    for (const [sx, d, amp] of [[48, 0, 7], [78, 12, 9], [110, 24, 7]]) {
      const u = ((t + d) % 36) / 36;
      const y = 72 - u * 46, x = sx + Math.sin(u * 7 + d) * amp;
      const r = 3 + Math.sin(u * Math.PI) * 6;
      addEll(x, y, r, r * 0.8);
      addEll(x + r * 0.7, y + r * 0.4, r * 0.75, r * 0.65);
      addEll(x - r * 0.6, y + r * 0.55, r * 0.6, r * 0.5);
      commit((X, Y) => (bay(X, Y) < clamp((Y - y) * 0.8 + 1, 0, 4) ? 1 : 2), 2);
    }
    path([[64, 62], [60, 54], [65, 46], [62, 40]], K, 2);
    path([[95, 66], [99, 57], [94, 50]], K, 2);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return hot_spring_mud_pot_mono;
}
]);
