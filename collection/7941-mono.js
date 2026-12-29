window.pixelBatch("7941-mono",[
function(){
const bg_moonlit_windmill_canal_mono = (() => {
  // 月夜の風車と運河　12fps・48コマ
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

  const frame = (x, y) => {
    const dx = Math.max(Math.abs(x - 78) - 53, 0), dy = Math.max(Math.abs(y - 78) - 51, 0);
    return dx * dx + dy * dy <= 144;
  };
  const HOR = 100, MX = 107, MY = 43;
  const still = bake(() => {
    shape(13, 15, 143, 141, frame, (x, y) => {
      if (y < HOR) {
        const halo = Math.hypot(x - MX, y - MY);
        if (halo < 25) return bay(x, y) < 6 ? 1 : 2;
        if (halo < 30) return bay(x, y) < 10 ? 1 : 2;
        return bay(x, y) < 14.6 - clamp((y - 56) / 6, 0, 7) ? 1 : 2;
      }
      return bay(x, y) < 13.4 ? 1 : 2;
    }, 3);
    // 月
    ell(MX, MY, 20, 20, (x, y) => (bay(x, y) < clamp((x - MX + y - MY - 8) / 4, 0, 6) ? 1 : 2), 1);
    for (const [x, y, r] of [[101, 37, 5], [113, 46, 3.5], [104, 53, 2.5], [115, 34, 2]]) {
      ell(x, y, r, r, tn(4), 0);
      arc(x, y, r, r, 3.3, 5.0, K, 1);
    }
    // 遠景の土手と町並み
    poly([[13, 99], [13, 93], [24, 90], [30, 84], [36, 90], [52, 93], [92, 95], [104, 90], [110, 84], [116, 90], [118, 86], [124, 86], [124, 91], [143, 94], [143, 99]], K, 0);
    for (const [x, y] of [[29, 92], [108, 93], [121, 93]]) box(x, y, 3, 3, W, 0);
    line(13, HOR, 142, HOR, W, 1);
    // 風車小屋
    poly([[34, 101], [42, 58], [66, 58], [74, 101]], K, 0);
    poly([[40, 59], [45, 47], [54, 42], [63, 47], [68, 59]], K, 0);
    path([[40, 59], [45, 47], [54, 42], [63, 47], [68, 59], [74, 100]], W, 1);
    line(40, 60, 68, 60, W, 2);
    line(38, 79, 70, 79, W, 1);
    for (let x = 40; x <= 70; x += 6) line(x, 79, x, 84, W, 1);
    line(38, 84, 70, 84, W, 1);
    box(50, 68, 7, 7, W, 0); line(53, 68, 53, 74, K, 1); line(50, 71, 56, 71, K, 1);
    box(50, 89, 9, 12, tn(3), 0);
    ell(54, 89, 4.5, 3, tn(3), 0);
  });
  function art(t) {
    const a = t / P * TAU;
    over(still);
    // 星
    [[20, 30], [33, 21], [70, 20], [82, 33], [136, 26], [132, 68], [22, 64], [86, 68], [139, 50], [18, 46], [76, 52]].forEach(([x, y], i) => {
      const d = (t + i * 13) % 48;
      dot(x, y, W);
      if (d < 12) { dot(x - 1, y, W); dot(x + 1, y, W); dot(x, y - 1, W); dot(x, y + 1, W); }
      if (d > 3 && d < 8) { dot(x - 2, y, W); dot(x + 2, y, W); dot(x, y - 2, W); dot(x, y + 2, W); }
    });
    // 雲
    const cx = Math.round(Math.sin(a) * 6);
    for (const [x, y, w] of [[86, 56, 38], [96, 60, 30], [14, 36, 24]]) line(x + cx, y, x + w + cx, y, K, 2);
    // 風車の羽根
    const hx = 54, hy = 54;
    for (let i = 0; i < 4; i++) {
      const q = a / 4 + i * TAU / 4 + 0.3;
      const B = (r, s) => [hx + Math.cos(q) * r - Math.sin(q) * s, hy + Math.sin(q) * r + Math.cos(q) * s];
      poly([B(10, 1), B(37, 1), B(37, 12), B(10, 12)], (x, y) => (bay(x, y) < 5 ? 1 : 2), 2);
      for (const r of [17, 24, 31]) path([B(r, 1), B(r, 12)], K, 2);
      path([B(10, 6.5), B(36, 6.5)], K, 1);
      path([B(0, 0), B(39, 0)], K, 4);
      path([B(4, -2), B(38, -2)], W, 1);
    }
    ell(hx, hy, 4.5, 4.5, W, 2);
    dot(hx, hy, K);
    // 水面の月影
    for (let i = 0; i < 13; i++) {
      const y = 104 + i * 3;
      const w = 17 - i * 0.7 + Math.sin(a * 2 + i * 1.7) * 5;
      const dx = Math.sin(a + i * 0.9) * (1.5 + i * 0.3);
      line(MX - w + dx, y, MX + w + dx, y, W, i < 3 ? 2 : 1);
      if (i % 3 === 1) line(MX - w + dx + 6, y, MX - w + dx + 9, y, K, 1);
    }
    // 風車の映り込みと波紋
    for (let i = 0; i < 9; i++) {
      const y = 104 + i * 4, dx = Math.round(Math.sin(a + i * 1.3) * 3);
      line(38 + i + dx, y, 70 - i + dx, y, K, 2);
      line(38 + i + dx, y - 1, 41 + i + dx, y - 1, W, 1);
      line(67 - i + dx, y - 1, 70 - i + dx, y - 1, W, 1);
    }
    for (let i = 0; i < 6; i++) {
      const y = 108 + i * 6;
      const x = 18 + ((i * 29 + t) % 96);
      if (y < 138) line(x, y, x + 5 + (i % 3) * 2, y, W, 1);
    }
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return bg_moonlit_windmill_canal_mono;
},
function(){
const hnefatafl_viking_board_mono = (() => {
  // 北欧タフル盤　12fps・48コマ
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

  const L0 = y => 30 - (y - 34) * 0.17, R0 = y => 126 + (y - 34) * 0.17;
  const cell = (c, r) => {
    const v = (r + 0.5) / 7, y = 34 + 96 * v;
    return [L0(y) + (R0(y) - L0(y)) * (c + 0.5) / 7, y];
  };
  const still = bake(() => {
    // 側面
    poly([[L0(130), 130], [R0(130), 130], [R0(130), 141], [L0(130), 141]], (x, y) => ((y + Math.round(Math.sin(x * 0.12) * 2)) % 4 === 0 ? 1 : bay(x, y) < 9 ? 1 : 2), 2);
    poly([[L0(34), 34], [R0(34), 34], [R0(130), 130], [L0(130), 130]], (x, y) => {
      const u = (x - L0(y)) / (R0(y) - L0(y)), v = (y - 34) / 96;
      const c = Math.floor(u * 7), r = Math.floor(v * 7);
      const corner = (c === 0 || c === 6) && (r === 0 || r === 6);
      if (corner || (c === 3 && r === 3)) return bay(x, y) < 8 ? 1 : 2;
      const grain = Math.sin(y * 0.9 + Math.sin(x * 0.08) * 3) > 0.93 && hash(x >> 2, y) > 0.3;
      return grain ? 1 : bay(x, y) < ((c + r) & 1 ? 3 : 0.5) ? 1 : 2;
    }, 3);
    for (let i = 0; i <= 7; i++) {
      const y = 34 + 96 * i / 7;
      line(L0(y), y, R0(y), y, K, 1);
      line(L0(34) + 96 * i / 7, 34, L0(130) + (R0(130) - L0(130)) * i / 7, 130, K, 1);
    }
    for (const [c, r] of [[0, 0], [6, 0], [0, 6], [6, 6]]) {
      const [x, y] = cell(c, r);
      path([[x - 5, y - 4], [x + 5, y + 4]], K, 2); path([[x + 5, y - 4], [x - 5, y + 4]], K, 2);
    }
  });
  function pawn(x, y, dark) {
    ell(x + 2, y + 4, 6, 2.5, tn(10), 0);
    const tone = dark ? ball(x, y - 1, 7, 8, 11, 16) : ball(x, y - 1, 7, 8, 0, 8);
    poly([[x - 5, y + 3], [x - 2, y - 4], [x + 2, y - 4], [x + 5, y + 3], [x + 3, y + 4], [x - 3, y + 4]], tone, 2);
    ell(x, y - 6, 3.2, 3.2, tone, 2);
    dot(x - 1, y - 7, W);
    if (dark) line(x - 3, y + 1, x - 2, y - 2, W, 1);
  }
  function art(t) {
    over(still);
    let s = 0;
    if (t >= 10 && t < 22) s = (1 - Math.cos((t - 10) / 12 * Math.PI)) / 2;
    else if (t >= 22 && t < 36) s = 1;
    else if (t >= 36) s = (1 + Math.cos((t - 36) / 12 * Math.PI)) / 2;
    // 王の通り道
    if (s > 0.05) {
      const [x0, y0] = cell(3, 3), [, y1] = cell(3, 3 + s);
      for (let y = y0; y <= y1; y += 4) { line(x0 - 6, y, x0 - 6, y + 1, K, 2); line(x0 + 6, y, x0 + 6, y + 1, K, 2); }
    }
    const pieces = [
      [2, 0, 1], [4, 0, 1], [0, 2, 1], [0, 4, 1], [6, 2, 1], [6, 4, 1], [2, 6, 1], [4, 6, 1],
      [3, 1, 0], [3, 5, 0], [1, 3, 0], [5, 3, 0]
    ].map(([c, r, d]) => [...cell(c, r), d, 0]);
    const [kx, ky] = cell(3, 3 + s);
    pieces.push([kx, ky, 0, 1]);
    pieces.sort((p, q) => p[1] - q[1]);
    for (const [x, y, dark, king] of pieces) {
      if (!king) { pawn(Math.round(x), Math.round(y), dark); continue; }
      const X = Math.round(x), Y = Math.round(y - Math.sin(s * Math.PI) * 3);
      // 王の光
      for (let i = 0; i < 10; i++) {
        const q = i * TAU / 10 + t / P * TAU / 5 * 2;
        const r0 = 16 + (i % 2) * 2, r1 = r0 + 6 + Math.sin(t / P * TAU * 4 + i) * 2;
        path([[X + Math.cos(q) * r0, Y - 8 + Math.sin(q) * r0], [X + Math.cos(q) * r1, Y - 8 + Math.sin(q) * r1]], K, 3);
        line(X + Math.cos(q) * (r0 + 1), Y - 8 + Math.sin(q) * (r0 + 1), X + Math.cos(q) * (r1 - 1), Y - 8 + Math.sin(q) * (r1 - 1), W, 1);
      }
      ell(X, Y + 6, 11, 4, tn(10), 0);
      const gold = (x0, y0) => (bay(x0, y0) < clamp((x0 - X + 3) * 0.9, 0, 9) ? 1 : 2);
      poly([[X - 10, Y + 5], [X - 5, Y - 10], [X + 5, Y - 10], [X + 10, Y + 5], [X + 6, Y + 8], [X - 6, Y + 8]], gold, 3);
      line(X - 8, Y + 3, X + 8, Y + 3, K, 1);
      ell(X, Y - 13, 6, 5, gold, 2);
      poly([[X - 7, Y - 16], [X - 8, Y - 25], [X - 4, Y - 21], [X, Y - 27], [X + 4, Y - 21], [X + 8, Y - 25], [X + 7, Y - 16]], gold, 2);
      dot(X - 3, Y - 18, K); dot(X, Y - 18, K); dot(X + 3, Y - 18, K);
    }
    twinkle(t, 6, kx + 9, ky - 28, 8, P);
    twinkle(t, 24, kx - 11, ky - 16, 7, P);
    twinkle(t, 38, 34, 42, 5, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return hnefatafl_viking_board_mono;
},
function(){
const electric_boot_warmer_tray_mono = (() => {
  // 温熱シューズマット　12fps・24コマ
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

  const still = bake(() => {
    // 電源コード
    tube([[133, 118], [141, 122], [142, 134], [132, 142], [112, 143]], 2, tn(12), 1);
    // 本体
    poly([[12, 112], [134, 112], [134, 128], [129, 132], [17, 132], [12, 128]], (x, y) => (bay(x, y) < (y < 116 ? 8 : 13) ? 1 : 2), 3);
    poly([[30, 74], [122, 74], [134, 112], [12, 112]], (x, y) => (bay(x, y) < 9 ? 1 : 2), 3);
    path([[31, 77], [121, 77]], W, 1);
    line(14, 114, 132, 114, W, 2);
    // 溝
    for (let i = 0; i < 9; i++) {
      const x0 = 37 + i * 9.6, x1 = 24 + i * 11.6;
      path([[x0, 80], [x1, 106]], K, 4);
      path([[x0 + 3, 80], [x1 + 4, 106]], W, 1);
    }
    for (const x of [26, 108]) box(x, 134, 13, 5, tn(14), 2);
    box(24, 119, 28, 8, tn(15), 1);
    for (let x = 27; x < 50; x += 5) line(x, 120, x, 125, W, 1);
  });
  function art(t) {
    const a = t / P * TAU;
    over(still);
    // 電源ランプ
    const glow = (Math.sin(a) + 1) / 2;
    box(108, 117, 17, 11, W, 2);
    ell(116, 122, 5, 3.5, tn(10 - glow * 9), 1);
    dot(114, 121, W);
    for (let i = 0; i < 5; i++) {
      const q = Math.PI * 1.12 + i * Math.PI * 0.19;
      if (glow > 0.45) line(116 + Math.cos(q) * 12, 120 + Math.sin(q) * 9, 116 + Math.cos(q) * (13 + glow * 6), 120 + Math.sin(q) * (10 + glow * 5), K, 2);
    }
    // 温かい空気のゆらぎ
    [[40, 0, 40], [59, 9, 54], [78, 3, 62], [97, 15, 52], [113, 6, 36]].forEach(([x, d, h], i) => {
      const u = ((t + d) % 24) / 24;
      const base = 94 - (i % 2) * 6 - u * 14;
      const len = h * Math.sin(Math.min(1, u + 0.18) * Math.PI * 0.82);
      const p = [];
      for (let k = 0; k <= 16; k++) {
        const v = k / 16;
        p.push([x + Math.sin(v * 8 - a * 2 + i) * (2 + v * 4), base - v * len]);
      }
      for (let k = 0; k < 16; k++) {
        const r = 3.4 * Math.sin((k + 0.7) / 17 * Math.PI);
        addCap(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r, r);
      }
      commit((X, Y) => (bay(X, Y) < clamp((Y - base + len * 0.7) / 8, 0, 5) ? 1 : 2), 1);
    });
    twinkle(t, 4, 30, 88, 5, P);
    twinkle(t, 16, 122, 84, 5, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return electric_boot_warmer_tray_mono;
},
function(){
const sketch_viewfinder_frame_mono = (() => {
  // デッサン枠　12fps・48コマ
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

  function plate(pts) {
    poly(pts, (x, y) => (bay(x, y) < 14.2 - (((x + y) % 46) < 9 ? 4 : 0) ? 1 : 2), 3);
  }
  function knob(x, y, q) {
    ell(x, y, 7, 7, ball(x, y, 7, 7, 0, 11), 2);
    path([[x - Math.cos(q) * 4, y - Math.sin(q) * 4], [x + Math.cos(q) * 4, y + Math.sin(q) * 4]], K, 2);
  }
  function art(t) {
    const a = t / P * TAU;
    const s = (1 - Math.cos(a)) / 2 * 13;
    const hw = Math.round(21 + s), hh = Math.round((21 + s) * 0.78), c = 78;
    const x0 = c - hw, x1 = c + hw, y0 = c - hh, y1 = c + hh, A = 21;
    // 左上のL板
    plate([[x0 - A, y0 - A], [x1 + 9, y0 - A], [x1 + 9, y0], [x0, y0], [x0, y1 + 9], [x0 - A, y1 + 9]]);
    path([[x0 - A + 3, y1 + 6], [x0 - A + 3, y0 - A + 3], [x1 + 6, y0 - A + 3]], W, 1);
    path([[x0 - 2, y1 + 6], [x0 - 2, y0 - 2], [x1 + 6, y0 - 2]], W, 2);
    // 右下のL板
    plate([[x1, y0 - 9], [x1 + A, y0 - 9], [x1 + A, y1 + A], [x0 - 9, y1 + A], [x0 - 9, y1], [x1, y1]]);
    path([[x0 - 6, y1 + 2], [x1 + 2, y1 + 2], [x1 + 2, y0 - 6]], W, 2);
    path([[x0 - 6, y1 + A - 3], [x1 + A - 3, y1 + A - 3], [x1 + A - 3, y0 - 6]], W, 1);
    // 目盛り
    for (let i = 0, x = x0 + 4; x < x1 - 2; x += 5, i++) {
      line(x, y0 - 5, x, y0 - (i % 2 ? 7 : 10), W, 1);
      line(x, y1 + 5, x, y1 + (i % 2 ? 7 : 10), W, 1);
    }
    for (let i = 0, y = y0 + 4; y < y1 - 2; y += 5, i++) {
      line(x0 - 5, y, x0 - (i % 2 ? 7 : 10), y, W, 1);
      line(x1 + 5, y, x1 + (i % 2 ? 7 : 10), y, W, 1);
    }
    // 中心合わせの印
    for (const [x, y, dx, dy] of [[c, y0 - 15, 0, 1], [c, y1 + 15, 0, 1], [x0 - 15, c, 1, 0], [x1 + 15, c, 1, 0]]) line(x - dx * 4, y - dy * 4, x + dx * 4, y + dy * 4, W, 2);
    knob(x1 + 11, y0 - 11, a * 2);
    knob(x0 - 11, y1 + 11, a * 2 + 1.2);
    // 窓の四隅の案内線
    for (const [x, y, dx, dy] of [[x0 + 5, y0 + 5, 1, 1], [x1 - 5, y0 + 5, -1, 1], [x0 + 5, y1 - 5, 1, -1], [x1 - 5, y1 - 5, -1, -1]]) {
      path([[x + dx * 6, y], [x, y], [x, y + dy * 6]], K, 2);
    }
    line(c - 3, c, c + 3, c, K, 1); line(c, c - 3, c, c + 3, K, 1);
    twinkle(t, 10, x0 - 14, y0 - 14, 7, P);
    twinkle(t, 34, x1 + 14, y1 + 12, 7, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return sketch_viewfinder_frame_mono;
},
function(){
const bamboo_room_divider_mono = (() => {
  // 青竹の衝立　12fps・32コマ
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
    const w = Math.sin(a) * 2.6;
    const H = [[16, 28], [57 + w, 18], [99 - w, 28], [140, 18]];
    const bottom = [131, 139, 131, 139];
    for (let p = 0; p < 3; p++) {
      const [x0, y0] = H[p], [x1, y1] = H[p + 1], b0 = bottom[p], b1 = bottom[p + 1];
      const yt = x => y0 + (y1 - y0) * (x - x0) / (x1 - x0);
      const yb = x => b0 + (b1 - b0) * (x - x0) / (x1 - x0);
      const shadow = p === 1 ? 3 : 0;
      const n = 5, pw = (x1 - x0 - 4) / n;
      // 竹の丸棒
      for (let i = 0; i < n; i++) {
        const l = x0 + 2 + i * pw, r = l + pw - 1, m = (l + r) / 2;
        const nodes = [0.2 + hash(p * 7 + i, 1) * 0.1, 0.5 + hash(p * 7 + i, 2) * 0.12, 0.76 + hash(p * 7 + i, 3) * 0.08];
        poly([[l, yt(l) + 5], [r, yt(r) + 5], [r, yb(r) - 8], [l, yb(l) - 8]], (x, y) => {
          const u = (x - l) / (pw - 1);
          const v = (y - yt(x)) / (yb(x) - yt(x));
          for (const k of nodes) {
            const d = (v - k) * 110 - Math.abs(u - 0.5) * 2;
            if (d > -1.2 && d < 0.6) return 1;
            if (d >= 0.6 && d < 2.6) return 2;
          }
          if (u > 0.18 && u < 0.42) return 2;
          return bay(x, y) < (u > 0.66 ? 11 : u < 0.18 ? 6 : 4) + shadow ? 1 : 2;
        }, 1);
        // 走る艶
        const g = ((t + p * 6) % 32) / 32;
        const gy = yt(m) + 8 + ((g * 150 + i * 13) % 150) * 0.66;
        if (gy < yb(m) - 16) line(l + 2, gy + 6, r - 2, gy, W, 2);
      }
      // 上下の横木
      for (const [fa, fb] of [[0, 8], [-10, -3]]) {
        const e = fa < 0 ? yb : yt;
        poly([[x0, e(x0) + fa], [x1, e(x1) + fa], [x1, e(x1) + fb], [x0, e(x0) + fb]], (x, y) => (bay(x, y) < (y - e(x) - fa < 3 ? 2 : 9 + shadow) ? 1 : 2), 2);
      }
      for (const e of [x => yt(x) + 4, x => yb(x) - 6]) {
        for (let i = 0; i < n; i++) {
          const m = x0 + 2 + i * pw + pw / 2 - 0.5;
          line(m - 2, e(m) - 3, m + 1, e(m) + 2, K, 1);
          line(m + 1, e(m) - 3, m - 2, e(m) + 2, K, 1);
        }
      }
    }
    // 柱
    for (let p = 0; p < 4; p++) {
      const [x, y] = H[p];
      cap(x, y - 2, x, bottom[p] + 1, 3, 3, cyl(x - 3, x + 3, 2, 13), 2);
      ell(x, y - 3, 3.5, 2.5, W, 2);
      for (const k of [0.33, 0.66]) line(x - 3, y + (bottom[p] - y) * k, x + 3, y + (bottom[p] - y) * k, K, 2);
    }
    twinkle(t, 2, 35, 56, 7, P);
    twinkle(t, 13, 80, 94, 6, P);
    twinkle(t, 23, 124, 62, 7, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return bamboo_room_divider_mono;
},
function(){
const portable_dvd_flip_player_mono = (() => {
  // 携帯ディスク再生機　12fps・48コマ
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

  const shell = (x, y) => (bay(x, y) < (y < 108 ? 4 : 7) ? 1 : 2);
  const still = bake(() => {
    // 本体（手前の台）
    poly([[12, 122], [144, 122], [144, 134], [139, 141], [17, 141], [12, 134]], (x, y) => (bay(x, y) < (y < 127 ? 9 : 13) ? 1 : 2), 3);
    poly([[28, 96], [128, 96], [144, 122], [12, 122]], shell, 3);
    line(14, 124, 142, 124, W, 2);
    path([[30, 98], [126, 98]], W, 1);
    for (let x = 30; x < 62; x += 5) line(x, 131, x, 136, W, 1);
    box(112, 131, 20, 6, W, 1);
  });
  function art(t) {
    const a = t / P * TAU;
    const k = Math.sin(a);
    over(still);
    // 銀盤トレイ
    const dx = 66, dy = 110;
    ell(dx, dy, 37, 10.5, tn(12), 2);
    ell(dx, dy, 33, 9, (x, y) => {
      const q = Math.atan2((y - dy) * 3.6, x - dx);
      const s = Math.cos(2 * (q - a * 2));
      return bay(x, y) < (s > 0.75 ? 0 : s > 0.3 ? 2.5 : 5.5) ? 1 : 2;
    }, 1);
    ell(dx, dy, 9, 3, W, 1);
    ell(dx, dy, 4, 1.5, K, 0);
    // 操作ボタン
    ell(119, 108, 9, 5, tn(3), 2);
    ell(119, 108, 3.5, 2, tn(12), 1);
    for (const [x, y] of [[108, 117], [119, 118], [131, 117]]) ell(x, y, 3.5, 2, tn(12), 1);
    // 回転軸
    box(69, 87, 19, 12, cyl(69, 87, 2, 13), 2);
    // 液晶パネル（首を振る）
    const half = 62 - Math.abs(k) * 10, lean = k * 8, cx = 78 + Math.round(k * 3);
    const TL = [cx - half, 22 + lean], TR = [cx + half, 22 - lean], BR = [cx + half, 88 + lean * 0.5], BL = [cx - half, 88 - lean * 0.5];
    if (Math.abs(k) > 0.15) {
      const s = k > 0 ? TR : TL, b = k > 0 ? BR : BL, d = k > 0 ? 6 * k : 6 * k;
      poly([s, [s[0] + d, s[1] + 3], [b[0] + d, b[1] - 2], b], tn(12), 2);
    }
    poly([TL, TR, BR, BL], (x, y) => (bay(x, y) < 13 ? 1 : 2), 3);
    path([[TL[0] + 2, TL[1] + 2], [TR[0] - 2, TR[1] + 2]], W, 1);
    const at = (u, v) => {
      const tx = TL[0] + (TR[0] - TL[0]) * u, ty = TL[1] + (TR[1] - TL[1]) * u;
      const bx = BL[0] + (BR[0] - BL[0]) * u, by = BL[1] + (BR[1] - BL[1]) * u;
      return [tx + (bx - tx) * v, ty + (by - ty) * v];
    };
    const screen = [at(0.07, 0.11), at(0.93, 0.11), at(0.93, 0.86), at(0.07, 0.86)];
    const levels = [1, 4, 8, 12, 15, 10, 6];
    poly(screen, (x, y) => {
      const d = x * 0.55 + y + Math.sin(x * 0.07 + a * 2) * 9 - t * 2;
      const i = ((Math.floor(d / 12) % 8) + 8) % 8;
      const e = ((d % 12) + 12) % 12;
      if (e < 1.5) return 2;
      return bay(x, y) < (i === 7 ? 2 : levels[i]) ? 1 : 2;
    }, 1);
    // 再生マーク
    const m = at(0.5, 0.48);
    ell(m[0], m[1], 12, 12, W, 2);
    poly([[m[0] - 4, m[1] - 7], [m[0] + 7, m[1]], [m[0] - 4, m[1] + 7]], K, 0);
    const g1 = at(0.12, 0.45), g2 = at(0.24, 0.17);
    line(g1[0], g1[1], g2[0], g2[1], W, 2);
    const led = at(0.5, 0.93);
    line(led[0] - 4, led[1], led[0] + 4, led[1], W, 2);
    twinkle(t, 6, 128, 34, 7, P);
    twinkle(t, 27, 36, 112, 6, P);
    twinkle(t, 39, 30, 34, 6, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return portable_dvd_flip_player_mono;
},
function(){
const coriolis_turntable_arc_mono = (() => {
  // コリオリ実験盤　12fps・48コマ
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

  const DX = 78, DY = 76, RX = 66, RY = 46;
  const still = bake(() => {
    // 軸受けと台
    ell(78, 138, 34, 7, tn(11), 2);
    poly([[64, 112], [92, 112], [98, 137], [58, 137]], cyl(58, 98, 3, 14), 2);
    // 盤の厚み
    shape(10, DY, 146, DY + RY + 12, (x, y) => {
      const u = (x - DX) / RX;
      if (Math.abs(u) > 1) return false;
      const e = Math.sqrt(1 - u * u) * RY;
      return y >= DY + e - 1 && y <= DY + e + 10;
    }, (x, y) => (bay(x, y) < 9 + Math.abs(x - 62) / 12 ? 1 : 2), 2);
  });
  function art(t) {
    const a = t / P * TAU;
    over(still);
    const spin = a / 4;
    ell(DX, DY, RX, RY, (x, y) => {
      const u = (x - DX) / RX, v = (y - DY) / RY;
      const q = Math.atan2(v, u) - spin, r = Math.hypot(u, v);
      if (r > 0.9) return bay(x, y) < 11 ? 1 : 2;
      const sec = Math.floor((q + TAU * 2) / (TAU / 8)) & 1;
      return bay(x, y) < (sec ? 8 : 4) ? 1 : 2;
    }, 3);
    arc(DX, DY, RX * 0.9, RY * 0.9, 0, TAU, K, 2);
    arc(DX, DY, RX * 0.95, RY * 0.95, 3.4, 4.6, W, 2);
    for (let i = 0; i < 16; i++) {
      const q = spin + i * TAU / 16;
      ell(DX + Math.cos(q) * RX * 0.95, DY + Math.sin(q) * RY * 0.95, i % 4 ? 1 : 2, i % 4 ? 1 : 2, W, 1);
    }
    // 曲がる軌道
    const at = s => {
      const q = 3.5 - s * 3.3, r = 0.14 + s * 0.66;
      return [DX + Math.cos(q) * r * RX, DY + Math.sin(q) * r * RY];
    };
    const tt = (t + 22) % P;
    const s = clamp((tt - 3) / 34, 0, 1);
    // 予定の弧（細い点）
    for (let k = 0; k <= 1.001; k += 0.05) { const p = at(k); dot(p[0], p[1], K); dot(p[0] + 1, p[1], K); }
    // 中央の軸
    ell(DX, DY, 7, 5, ball(DX, DY, 7, 5, 1, 13), 2);
    // 通った跡の白い点線
    for (let k = 0.04; k <= s + 0.001; k += 0.11) {
      const p = at(k);
      if (tt < 44 || (t & 1)) ell(p[0], p[1], 2.8, 2.4, W, 2);
    }
    // 赤い球
    const p = at(s);
    const lift = 5;
    if (tt < 42) {
      ell(p[0] + 3, p[1] + 2, 8, 4, tn(13), 0);
      ell(p[0], p[1] - lift, 8.5, 8.5, ball(p[0], p[1] - lift, 8.5, 8.5, 6, 15), 2);
      ell(p[0] - 3, p[1] - lift - 3, 2, 2, W, 0);
    } else {
      const r = 8 - (tt - 42);
      if (r > 1) ell(p[0], p[1] - lift, r, r, tn(10), 2);
    }
    // 回転方向の矢印
    const arrow = (a0, a1) => {
      const p2 = arcPts(DX, DY - 1, RX + 6, RY + 8, a0, a1, 12);
      path(p2, K, 3);
      const e = p2[12], f = p2[10];
      const q = Math.atan2(e[1] - f[1], e[0] - f[0]);
      poly([[e[0] + Math.cos(q) * 6, e[1] + Math.sin(q) * 6], [e[0] + Math.cos(q + 2.3) * 6, e[1] + Math.sin(q + 2.3) * 6], [e[0] + Math.cos(q - 2.3) * 6, e[1] + Math.sin(q - 2.3) * 6]], K, 0);
    };
    arrow(3.75, 4.35);
    arrow(5.1, 5.7);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return coriolis_turntable_arc_mono;
},
function(){
const spinal_reflex_arc_mono = (() => {
  // 脊髄の反射弓　12fps・36コマ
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

  const CX = 84, CY = 80;
  const SENSE = [[18, 42], [24, 45], [32, 48], [46, 52], [58, 56], [68, 62], [74, 68], [80, 80]];
  const MOTOR = [[80, 80], [74, 92], [68, 99], [58, 104], [46, 110], [32, 114], [22, 117]];
  const still = bake(() => {
    // 右側の神経根（合流して一本の脊髄神経になる）
    tube([[108, 62], [122, 56], [132, 64], [136, 80]], 4.5, W, 2);
    tube([[108, 100], [122, 104], [132, 94], [136, 80]], 4.5, tn(3), 2);
    tube([[136, 80], [139, 81]], 5, W, 2);
    ell(125, 57, 10, 8, ball(125, 57, 10, 8, 2, 12), 2, 0.2);
    path([[110, 61], [120, 56]], K, 1); path([[110, 101], [122, 103], [132, 95]], K, 1);
    // 左側の感覚神経と運動神経
    tube(SENSE.slice(0, 6), 5, W, 2);
    tube(MOTOR.slice(2), 5, tn(3), 2);
    ell(36, 49, 12, 9, ball(36, 49, 12, 9, 2, 12), 2, 0.25);
    for (const [x, y] of [[32, 46], [40, 53], [123, 54], [128, 61]]) ell(x, y, 1.8, 1.8, W, 1);
    // 脊髄の輪切り
    ell(CX, CY, 37, 40, (x, y) => {
      const h = hash(x >> 1, y >> 1);
      const edge = Math.hypot((x - CX) / 37, (y - CY) / 40);
      if (edge > 0.89) return bay(x, y) < 6 ? 1 : 2;
      return h > 0.91 ? 1 : bay(x, y) < (x - CX + y - CY > 26 ? 3 : 0.6) ? 1 : 2;
    }, 3);
    // 灰白質（蝶形）
    const half = [[84, 73], [77, 68], [70, 56], [63, 53], [61, 59], [68, 69], [70, 78], [61, 88], [59, 99], [66, 106], [75, 102], [79, 91], [84, 87]];
    poly(half.concat(half.slice().reverse().map(q => [168 - q[0], q[1]])), tn(9), 2);
    // 前後の溝
    poly([[80, 121], [83, 97], [85, 97], [88, 121]], K, 0);
    line(84, 41, 84, 68, K, 1);
    ell(CX, CY, 3, 3, W, 2);
  });
  function art(t) {
    over(still);
    // 反射の経路
    const route = SENSE.concat(MOTOR.slice(1));
    for (const r of [route]) {
      path(r, K, 3);
      path(r, W, 1);
    }
    const len = [0];
    for (let i = 1; i < route.length; i++) len.push(len[i - 1] + Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]));
    const total = len[len.length - 1];
    const at = d => {
      let i = 1;
      while (i < route.length - 1 && len[i] < d) i++;
      const f = clamp((d - len[i - 1]) / (len[i] - len[i - 1]), 0, 1);
      return [route[i - 1][0] + (route[i][0] - route[i - 1][0]) * f, route[i - 1][1] + (route[i][1] - route[i - 1][1]) * f];
    };
    // シナプス
    for (const q of [[68, 62], [80, 80], [68, 99]]) ell(q[0], q[1], 3, 3, K, 0);
    // 駆け抜ける電気信号
    for (let k = 0; k < 2; k++) {
      const head = ((t + k * 18) % 36) / 36 * total;
      for (let j = 4; j >= 1; j--) {
        const d = head - j * 6;
        if (d > 0) { const p = at(d); ell(p[0], p[1], 3 - j * 0.45, 3 - j * 0.45, W, 1); }
      }
      const p = at(head);
      for (let i = 0; i < 4; i++) {
        const q = i * TAU / 4 + TAU / 8;
        line(p[0] + Math.cos(q) * 6, p[1] + Math.sin(q) * 6, p[0] + Math.cos(q) * 10, p[1] + Math.sin(q) * 10, K, 2);
      }
      ell(p[0], p[1], 4.5, 4.5, W, 2);
      dot(p[0], p[1], K);
    }
    // 筋肉の反応
    const hit = (t % 18) < 5;
    const s = hit ? 3 : 0;
    ell(23, 126, 11 + s, 10 - s * 0.8, (x, y) => ((x + y) % 4 < 2 ? 1 : 2), 2, -0.3);
    if (hit) for (const [x, y, dx, dy] of [[36, 130, 7, 2], [32, 138, 5, 4], [21, 141, 0, 4]]) line(x, y, x + dx, y + dy, K, 2);
    // 刺激
    if ((t % 18) < 7) spark(19, 32, 9 - (t % 18) * 0.7);
    twinkle(t, 9, 100, 54, 6, P);
    twinkle(t, 26, 108, 96, 6, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return spinal_reflex_arc_mono;
},
function(){
const medical_triage_tags_mono = (() => {
  // 救急トリアージ札　12fps・32コマ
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
    const ang = Math.sin(a) * 0.11;
    const PX = 78, PY = 18;
    const Q = (x, y) => turn(x, y, PX, PY, ang);
    const c = Math.cos(ang), s = Math.sin(ang);
    const local = (x, y) => [PX + (x - PX) * c + (y - PY) * s, PY - (x - PX) * s + (y - PY) * c];
    // 上部の紐
    const loop = [Q(78, 34), Q(68, 22), Q(72, 13), Q(80, 12), Q(86, 18), Q(80, 34)];
    path(loop, K, 4);
    path(loop, W, 2);
    // 札の本体
    const tag = [[58, 28], [98, 28], [112, 42], [112, 141], [44, 141], [44, 42]];
    shape(20, 14, 136, 150, (x, y) => {
      const [u, v] = local(x, y);
      return inPoly(tag, u + 0.01, v + 0.01) && Math.hypot(u - 78, v - 36) > 4.5;
    }, (x, y) => {
      const [u, v] = local(x, y);
      const U = Math.round(u), V = Math.round(v);
      const curl = u > 104 ? 3 : u < 50 ? -1 : 0;
      if (v < 62) return bay(x, y) < 1 + curl ? 1 : 2;
      if (v < 82) return bay(x, y) < 6 + curl ? 1 : 2;
      if (v < 102) return bay(x, y) < 1.5 + curl ? 1 : 2;
      if (v < 122) return (((U + V) % 6 + 6) % 6 < 2 || ((U - V) % 6 + 6) % 6 < 2) ? 1 : 2;
      return bay(x, y) < 15 + curl ? 1 : 2;
    }, 3);
    const L = (x0, y0, x1, y1, col, w) => path([Q(x0, y0), Q(x1, y1)], col, w);
    // 帯の区切り
    for (const y of [62, 82, 102, 122]) {
      L(45, y, 111, y, K, 2);
      for (let x = 47; x < 110; x += 7) L(x, y + 2, x + 3, y + 2, W, 1);
    }
    // 穴の補強
    const h = Q(78, 36);
    arc(h[0], h[1], 8, 8, 0, TAU, K, 2);
    // 記入欄（線のみ）
    L(52, 49, 104, 49, K, 1); L(52, 56, 88, 56, K, 1);
    L(94, 56, 104, 56, K, 2);
    // 帯ごとの記号
    const badge = (y, fn) => {
      const m = Q(78, y);
      ell(m[0], m[1], 8, 8, W, 2);
      fn(y);
    };
    badge(72, y => { const m = Q(78, y); arc(m[0], m[1], 4, 4, 0, TAU, K, 2); });
    badge(92, y => poly([Q(78, y - 5), Q(84, y + 4), Q(72, y + 4)], K, 0));
    badge(112, y => { L(78, y - 5, 78, y + 5, K, 3); L(73, y, 83, y, K, 3); });
    badge(132, y => { L(74, y - 4, 82, y + 4, K, 2); L(82, y - 4, 74, y + 4, K, 2); });
    for (const y of [72, 92, 112, 132]) {
      for (const x of [52, 100]) {
        L(x, y - 3, x + 4, y - 3, y > 120 ? W : K, 2);
        L(x, y + 3, x + 4, y + 3, y > 120 ? W : K, 2);
      }
    }
    // 風の線
    for (const [x, y, d] of [[16, 62, 0], [20, 100, 11], [126, 48, 6], [128, 112, 20]]) {
      const u = ((t + d) % 32) / 32;
      if (u < 0.7) path([[x + u * 8, y], [x + 6 + u * 8, y - 2], [x + 12 + u * 8, y]], K, 2);
    }
    const g = Q(56, 44);
    twinkle(t, 6, g[0], g[1], 6, P);
    twinkle(t, 21, 102, 88, 7, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return medical_triage_tags_mono;
},
function(){
const wooden_sock_blocker_mono = (() => {
  // 木製の靴下型板　12fps・36コマ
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

  function art(t) {
    const a = t / P * TAU;
    const ang = Math.sin(a) * 0.13;
    const PX = 68, PY = 17;
    const Q = (x, y) => turn(x, y, PX, PY, ang);
    const c = Math.cos(ang), s = Math.sin(ang);
    const local = (x, y) => [PX + (x - PX) * c + (y - PY) * s, PY - (x - PX) * s + (y - PY) * c];
    const sock = [[48, 36], [88, 36], [89, 62], [88, 84], [92, 96], [102, 103], [116, 108], [126, 116], [128, 126], [123, 135], [113, 140], [100, 139], [82, 133], [64, 126], [52, 117], [46, 106], [46, 92], [49, 70]];
    const heart = (u, v) => {
      const X = (u - 68) / 12, Y = -(v - 68) / 12;
      const k = X * X + Y * Y - 1;
      return k * k * k - X * X * Y * Y * Y <= 0;
    };
    // 吊りフック
    const hook = [Q(68, 36), Q(68, 28), Q(73, 23), Q(75, 17), Q(71, 12), Q(65, 12), Q(62, 17), Q(63, 20)];
    path(hook, K, 6);
    path(hook, W, 2);
    // 板
    shape(16, 22, 148, 152, (x, y) => {
      const [u, v] = local(x, y);
      return inPoly(sock, u + 0.01, v + 0.01) && !heart(u, v);
    }, (x, y) => {
      const [u, v] = local(x, y);
      const flow = u + Math.sin(v * 0.055) * 5 + (v > 96 ? Math.pow((v - 96) / 12, 2) * -3 : 0);
      const grain = ((flow % 9) + 9) % 9;
      if (grain < 1 && hash((flow / 9) | 0, (v / 14) | 0) > 0.25) return 1;
      if (Math.hypot((u - 100) / 1.6, v - 122) < 4) return bay(x, y) < 9 ? 1 : 2;
      const shade = clamp((u - 72) / 9 + (v - 110) / 9, 0, 7);
      return bay(x, y) < 1.2 + shade + (grain < 3 ? 2 : 0) ? 1 : 2;
    }, 3);
    // 面取りの光と履き口の段
    path([Q(51, 40), Q(52, 70), Q(49, 93), Q(49, 105), Q(55, 115)], W, 2);
    path([Q(49, 44), Q(87, 44)], K, 1);
    path([Q(51, 40), Q(85, 40)], W, 2);
    const rim = [];
    for (let i = 0; i <= 24; i++) {
      const q = i / 24 * TAU;
      const x = 68 + 14.2 * Math.pow(Math.sin(q), 3);
      const y = 66 - 0.92 * (13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q));
      rim.push(Q(x, y));
    }
    path(rim, K, 2);
    // かかととつま先の切り替え線
    for (let i = 0; i < 7; i++) {
      const p = Q(47 + i * 3.2, 99 + i * 3.2 + Math.sin(i / 6 * Math.PI) * -5);
      ell(p[0], p[1], 1.2, 1.2, K, 0);
      const r = Q(112 - Math.sin(i / 6 * Math.PI) * 6, 108 + i * 5);
      ell(r[0], r[1], 1.2, 1.2, K, 0);
    }
    const n = Q(68, 36);
    ell(n[0], n[1], 4, 3, tn(10), 2);
    // そよ風
    for (const [x, y, d] of [[16, 48, 0], [20, 80, 12], [106, 56, 24]]) {
      const u = ((t + d) % 36) / 36;
      if (u < 0.75) {
        const X = x + u * 14;
        path([[X, y], [X + 7, y - 2], [X + 14, y], [X + 18, y - 3], [X + 15, y - 6]], K, 2);
      }
    }
    const g = Q(56, 52);
    twinkle(t, 7, g[0], g[1], 7, P);
    twinkle(t, 25, 108, 116, 6, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return wooden_sock_blocker_mono;
}
]);
