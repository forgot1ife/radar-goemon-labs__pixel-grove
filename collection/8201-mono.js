window.pixelBatch("8201-mono",[
function(){
const flame_lily_gloriosa_mono = (() => {
  // 赤黄の波打つ花弁が反り返る炎の百合　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  // 角丸の四角
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー

  // 花弁: 根元は白(黄金)、先へ向けて網点が濃く(深紅)なる
  function petal(pts, w, ph) {
    tube(pts, s => Math.max(0.8, w * Math.pow(Math.sin(Math.PI * (0.08 + s * 0.9)), 0.8) * (1 + 0.22 * Math.sin(s * 22 + ph))),
      (x, y, l, s, v) => {
        if (Math.abs(v) < 0.13 && s < 0.82) return 1;
        if (Math.abs(v) < 0.3 && s < 0.72) return 0;
        if (Math.abs(v) > 0.72) return 0.9 - s * 0.6;
        return 1.08 - s * 1.05 + (l - 0.5) * 0.45;
      }, 2);
  }
  function scene(f, t) {
    const sw = k => Math.sin(t + k) * 3.2;
    path(bez([78, 100], [84, 118], [70, 128], [76, 141]), 1, 4, 0);
    path(bez([78, 100], [84, 118], [70, 128], [76, 141]), 0.55, 5, 2);
    tube(bez([75, 126], [58, 120], [44, 126], [34, 138]), s => 1 + 8 * Math.sin(Math.PI * s), (x, y, l, s, v) => Math.abs(v) < 0.14 ? 1 : l * 0.75, 2);
    path(bez([34, 138], [28, 144], [22, 136], [28, 133]), 0, 2, 0);
    tube(bez([76, 120], [94, 112], [108, 118], [118, 130]), s => 1 + 7 * Math.sin(Math.PI * s), (x, y, l, s, v) => Math.abs(v) < 0.15 ? 1 : l * 0.6, 2);
    path(bez([118, 130], [125, 139], [133, 131], [127, 128]), 0, 2, 0);
    petal(bez([74, 96], [46, 86], [44, 52], [56 + sw(0), 20]), 11, 0);
    petal(bez([82, 96], [108, 84], [112, 50], [100 + sw(1.4), 18]), 11, 2);
    petal(bez([78, 94], [64, 70], [92, 46], [77 + sw(2.6), 14]), 10, 4);
    petal(bez([72, 100], [40, 108], [14, 88], [22 + sw(3.4), 42 + sw(1)]), 11.5, 1);
    petal(bez([84, 100], [118, 110], [144, 86], [133 + sw(4.4), 40 + sw(2)]), 11.5, 3);
    petal(bez([78, 100], [56, 108], [40, 90], [44 + sw(5), 60]), 8, 5);
    for (let i = 0; i < 6; i++) {
      const a = 0.42 + i * 0.46, q = Math.sin(t * 3 + i * 2) * 1.6;
      const ex = 78 + Math.cos(a) * 52 + q, ey = 101 + Math.sin(a) * 26 + 8 + q * 0.5;
      const p = bez([78, 100], [78 + Math.cos(a) * 16, 112], [ex - Math.cos(a) * 6, ey + 8], [ex, ey], 12);
      path(p, 1, 2.4, 2);
      ell(ex, ey, 5.5, 3, [0, 0.5], 2, a + 1.5);
      dot(ex - 1, ey - 1, 2); dot(ex, ey - 1, 2);
    }
    ell(78, 101, 7, 8, [0.05, 0.95], 2);
    path([[78, 95], [78, 108]], 0, 1, 0);
    twinkle(f, 6, 40, 30, 5);
    twinkle(f, 30, 120, 62, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flame_lily_gloriosa_mono;
},
function(){
const mon_chess_rook_golem_mono = (() => {
  // 石の城塔駒が立ち上がったミニ塔魔物　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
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
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー

  // 白大理石: 明るい網点に細い石目
  function marble(x, y, l) {
    const vein = Math.sin(x * 0.11 + y * 0.19 + Math.sin(y * 0.09 - x * 0.05) * 3.2);
    if (Math.abs(vein) < 0.055 && l > 0.25) return 0.3;
    return l > 0.56 ? 1 : 0.12 + l * 1.25;
  }
  function scene(f, t) {
    const step = Math.sin(t * 2), bob = Math.round(Math.abs(Math.cos(t * 2)) * 2);
    const lift = s => Math.round(Math.max(0, s) * 7);
    for (const [x, s] of [[57, step], [99, -step]]) {
      const y = 132 - lift(s);
      box(x - 9, y - 14, 18, 14, 3, marble, 2);
      box(x - 15, y - 3, 30, 12, 5, marble, 2);
      seg(x - 9, y + 5, x + 9, y + 5, 0, 1);
    }
    const b = -bob;
    ell(78, 116 + b, 37, 9, marble, 2);
    box(45, 104 + b, 67, 10, 4, marble, 2);
    poly([[55, 62 + b], [101, 62 + b], [108, 106 + b], [48, 106 + b]], (x, y) => marble(x, y, clamp(1.05 - Math.abs(x - 66) / 44)), 2);
    box(43, 52 + b, 71, 12, 4, marble, 2);
    seg(48, 61 + b, 108, 61 + b, 0.4, 2);
    const h = Math.round(Math.max(0, Math.sin(t * 4 - 1.2)) * 4) - 2 + b;
    box(48, 33 + h, 61, 20, 3, marble, 2);
    for (const x of [48, 69, 91]) {
      box(x, 16 + h, 18, 21, 3, marble, 2);
      box(x - 1, 33 + h, 19, 6, 0, (X, Y) => marble(X, Y, 0.75), 0);
      seg(x + 2, 19 + h, x + 14, 19 + h, 1, 1);
    }
    for (const x of [66, 87]) seg(x, 34 + h, x, 39 + h, 0, 2);
    seg(52, 47 + h, 105, 47 + h, 0.45, 2);
    ell(78, 83 + b, 17, 16, 0, 2);
    ell(78, 83 + b, 14, 13, [0.7, 1], 0);
    const look = Math.round(Math.sin(t) * 2.5);
    ell(78 + look, 83 + b, 9, 9, [0.15, 0.7], 1);
    ell(78 + look, 83 + b, 4, 4.5, 0, 0);
    ell(75 + look, 79 + b, 2.6, 2.4, 1, 0);
    const blink = (f + 40) % 48;
    if (blink < 3) { ell(78, 83 + b, 15, 14, (x, y, l) => marble(x, y, 0.45), 0); seg(64, 85 + b, 92, 85 + b, 0, 3); }
    for (const [x, d] of [[31, 1], [126, -1]]) {
      const sw = Math.round(step * d * 6);
      tube([[x + d * 18, 80 + b], [x + d * 6, 85 + b + sw / 2], [x, 90 + b + sw]], 5.5, marble, 2);
      ell(x, 92 + b + sw, 11, 11, marble, 2);
      for (const k of [-3, 3]) seg(x + k, 96 + b + sw, x + k, 101 + b + sw, 0, 1);
    }
    if (Math.sin(t * 4 - 1.2) > 0.7) for (const d of [-1, 1]) { seg(78 + d * 36, 22, 78 + d * 44, 17, 0, 2); seg(78 + d * 37, 32, 78 + d * 47, 31, 0, 2); }
    twinkle(f, 18, 100, 22, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_chess_rook_golem_mono;
},
function(){
const hospital_call_domelight_mono = (() => {
  // 廊下で赤白に灯る病室の呼出灯　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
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
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function plate() {
    box(29, 16, 99, 125, 10, [0.1, 0.55], 2);
    box(32, 18, 92, 118, 8, (x, y, l) => (y % 3 === 0 ? 0.62 : 0.86) + l * 0.18, 1);
    for (const [x, y] of [[43, 29], [113, 29], [43, 124], [113, 124]]) {
      ell(x, y, 6, 6, [0.1, 1], 2);
      seg(x - 3, y + 2, x + 3, y - 2, 0, 2);
    }
    ell(78, 77, 42, 42, [0.05, 0.7], 2);
    ell(78, 77, 37, 37, 0, 1);
    seg(58, 130, 98, 130, 0, 2);
  }
  function scene(f, t) {
    const k = 0.5 - 0.5 * Math.cos(t); // 0=白い灯 1=赤い灯
    bake("plate", plate);
    ell(78, 77, 35, 35, (x, y, l) => {
      const r = Math.hypot(x - 76, y - 74) / 36;
      const white = 1.12 - r * r * 0.55;
      const red = r < 0.34 ? 0.82 : ((x + y) % 4 < 2 ? 0.02 : 0.42 - r * 0.2);
      return white * (1 - k) + red * k;
    }, 0);
    // ドーム内の電球と反射板
    ell(78, 77, 15, 15, k > 0.55 ? 0 : 0.35, 0);
    ell(78, 77, 13, 13, [0.75 - k * 0.55, 1.1 - k * 0.3], 0);
    const fil = k > 0.55 ? 1 : 0;
    path([[74, 88], [75, 80]], fil, 2); path([[82, 88], [81, 80]], fil, 2);
    path(arc(78, 76, 5, 5, 0, TAU, 14), fil, 1.6);
    box(73, 87, 11, 5, 1, k > 0.55 ? 0.7 : 0.25, 1);
    path(arc(78, 77, 29, 29, Math.PI * 1.04, Math.PI * 1.42), 1, 5, 1);
    ell(100, 63, 3, 4, 1, 1, -0.6);
    path(arc(78, 77, 30, 30, Math.PI * 0.12, Math.PI * 0.38), 1, 2);
    // 外へ広がる光条
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 + TAU / 24, len = 2 + k * 8;
      seg(78 + Math.cos(a) * 45, 77 + Math.sin(a) * 45, 78 + Math.cos(a) * (45 + len), 77 + Math.sin(a) * (45 + len), 0, 3);
    }
    twinkle(f, 2, 57, 55, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hospital_call_domelight_mono;
},
function(){
const funhouse_spinning_barrel_mono = (() => {
  // 中を歩く遊園地の回転樽遊具　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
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
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー

  // 樽の胴: 白・網点・黒の3色帯が軸まわりに流れる
  function scene(f, t) {
    const R = x => 44 + 7 * Math.sin(Math.PI * clamp((x - 44) / 82));
    const ph = f / 48 * 6;
    poly([[18, 126], [140, 126], [144, 140], [14, 140]], (x, y, l) => (y === 133 ? 0 : x % 23 === 0 ? 0 : 0.35 + l * 0.45), 2);
    area(46, 20, 138, 122, (x, y) => {
      const r = R(Math.min(x, 126)), v = (y - 70) / r;
      const end = 126 + 12 * Math.sqrt(Math.max(0, 1 - v * v));
      if (Math.abs(v) > 1 || x > end) return 0;
      const th = Math.asin(v), k = th / (Math.PI / 9) + x * 0.045 - ph;
      const band = ((Math.floor(k) % 3) + 3) % 3, l = clamp(Math.cos(th + 0.5));
      const edge = k - Math.floor(k) < 0.1;
      if (edge) return 1;
      const tone = band === 0 ? 0.45 + l * 0.75 : band === 1 ? 0.08 + l * 0.55 : l * 0.22;
      return ink(tone, x, y);
    }, 2);
    for (const hx of [70, 112]) {
      const r = R(hx);
      tube(arc(hx - 8, 70, 13, r + 1, -1.45, 1.45, 24), 3.5, (x, y, l, s) => (s * 24 % 4 < 0.6 ? 1 : 0.15 + l * 0.3), 2);
    }
    // 左の入口
    ell(44, 70, 24, 47, (x, y, l) => ((x + y) % 5 === 0 ? 0 : 0.3 + l * 0.7), 2);
    ell(45, 70, 18, 40, 0, 1);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 + f / 48 * TAU / 4;
      seg(45 + Math.cos(a) * 11, 70 + Math.sin(a) * 28, 45 + Math.cos(a) * 17, 70 + Math.sin(a) * 38, 0.55, 2);
    }
    // 中を歩く子
    const w = Math.sin(t * 4), bob = Math.round(Math.abs(w) * 2);
    const y = 82 - bob;
    path([[45, y + 10], [45 - w * 8, 101], [42 - w * 8, 102]], 1, 4, 1);
    path([[45, y + 10], [45 + w * 8, 101], [49 + w * 8, 102]], 1, 4, 1);
    tube([[45, y - 6], [45, y + 9]], 6.5, (x, Y) => (Y % 4 < 2 ? 1 : 0.5), 2);
    path([[42, y - 3], [35 - w * 3, y + 3 + w * 4]], 1, 3, 1);
    path([[49, y - 3], [56 + w * 3, y + 1 - w * 4]], 1, 3, 1);
    ell(46, y - 16, 8, 8, 1, 2);
    ell(45, y - 20, 9, 5, 0.2, 1);
    dot(49, y - 15, 1); dot(49, y - 14, 1); dot(44, y - 15, 1); dot(44, y - 14, 1);
    seg(45, y - 11, 49, y - 11, 0, 1);
    // ローラー
    for (const x of [55, 88, 120]) {
      ell(x, 124, 10, 10, [0, 0.75], 2);
      ell(x, 124, 4, 4, 1, 1);
      const a = t * 3;
      seg(x - Math.cos(a) * 8, 124 - Math.sin(a) * 8, x + Math.cos(a) * 8, 124 + Math.sin(a) * 8, 1, 1);
      dot(x, 124, 1);
    }
    twinkle(f, 10, 104, 34, 5);
    twinkle(f, 34, 84, 46, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return funhouse_spinning_barrel_mono;
},
function(){
const electric_herb_chopper_mini_mono = (() => {
  // 片手で押して刻む小型みじん切り機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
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
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー

  function leaf(x, y, a, s) {
    const c = Math.cos(a) * s, d = Math.sin(a) * s;
    poly([[x - c, y - d], [x - d * 0.6, y + c * 0.6], [x + c, y + d], [x + d * 0.6, y - c * 0.6]], (X, Y, l) => 0.05 + l * 0.6, 2);
    seg(x - c * 0.7, y - d * 0.7, x + c * 0.7, y + d * 0.7, 1, 1);
  }
  function scene(f, t) {
    const push = Math.round(Math.max(0, Math.sin(t)) * 4);
    box(40, 126, 77, 15, 6, [0.05, 0.6], 2);
    seg(45, 129, 110, 129, 1, 1);
    // 透明カップ
    box(38, 62, 81, 66, 20, 1, 2);
    path([[45, 80], [45, 112], [49, 119]], 0.5, 4);
    seg(51, 74, 51, 96, 0.6, 2);
    path([[111, 78], [111, 112], [106, 120]], 0.75, 5);
    path(arc(78, 119, 36, 6, 0.15, Math.PI - 0.15), 0.45, 2);
    // 渦を巻く葉
    const orbit = (i, front) => {
      const a = t * 2 + i * TAU / 9, z = Math.sin(a);
      if ((z >= 0) !== front) return;
      leaf(78 + Math.cos(a) * (19 + (i % 3) * 6), 96 + z * 9 + ((i * 7) % 25) - 14, a * 2 + i, 7 - (i % 3));
    };
    for (let i = 0; i < 9; i++) orbit(i, false);
    tube([[78, 58], [78, 116]], 3, [0.2, 1], 2);
    // 3枚刃(軸まわりに回転)
    for (const [y, off] of [[88, 0], [101, 2.1], [114, 4.2]]) {
      const a = t * 4 + off, c = Math.cos(a), d = Math.sin(a) * 7;
      poly([[78, y - 4], [78 + c * 22, y + d - 2], [78 + c * 33, y + d + 2], [78 + c * 14, y + d * 0.6 + 4], [78, y + 4]], (x, Y, l) => 0.72 + l * 0.35, 2);
      seg(78, y + 1, 78 + c * 24, y + d + 1, 0, 1);
      path(arc(78, y, 30, 8, a - 1.1, a - 0.25, 8), 0, 1);
    }
    ell(78, 101, 5, 5, [0.1, 0.9], 2);
    for (let i = 0; i < 9; i++) orbit(i, true);
    for (let i = 0; i < 14; i++) {
      const a = t * 3 + i * 2.4, r = 10 + (i * 11) % 24;
      const x = 78 + Math.cos(a) * r, y = 112 + Math.sin(a) * 8 - (i % 4) * 2;
      dot(x, y, 1); dot(x + 1, y, 1); dot(x, y + 1, 1);
    }
    // ふたと電源ヘッド
    box(36, 57, 85, 12, 5, (x, y, l) => (x % 6 === 0 ? 0.25 : 0.4 + l * 0.6), 2);
    box(50, 30 + push, 57, 28 - push, 12, [0.45, 1.15], 2);
    seg(54, 50 + push / 2, 103, 50 + push / 2, 0.35, 3);
    box(63, 17 + push, 31, 15, 6, [0.2, 1], 2);
    seg(68, 21 + push, 84, 21 + push, 1, 2);
    ell(78, 41 + push, 5, 4, 0, 1); ell(78, 41 + push, 2.5, 2, 1, 0);
    path([[57, 40 + push], [59, 36 + push], [66, 33 + push]], 1, 3);
    if (push > 2) for (const d of [-1, 1]) { seg(78 + d * 36, 26, 78 + d * 44, 22, 0, 2); seg(78 + d * 37, 37, 78 + d * 46, 37, 0, 2); }
    twinkle(f, 30, 108, 72, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_herb_chopper_mini_mono;
},
function(){
const porcelain_ink_mixing_tray_mono = (() => {
  // 滴を混ぜて調色する磁器の丸皿　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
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
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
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
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  // 梅花型: 中心と5枚の丸い花びらの合わさった形
  const LOBE = [0, 1, 2, 3, 4].map(i => -Math.PI / 2 + i * TAU / 5);
  function plum(cy, grow, tone, line) {
    area(8, 10, 148, 146, (x, y) => {
      const X = x - 78, Y = (y - cy) / 0.86;
      let ok = X * X + Y * Y <= (38 + grow) * (38 + grow);
      for (const a of LOBE) ok = ok || Math.hypot(X - Math.cos(a) * 41, Y - Math.sin(a) * 41) <= 27 + grow;
      return ok ? val(tone, x, y, clamp(1.1 - (x + y) / 260)) : 0;
    }, line);
  }
  // 色ごとの模様: 青=横縞 黄=粗い点 紅=斜線 紫=格子 緑=市松
  const INKS = [
    (x, y) => (y % 3 === 0 ? 1 : 0),
    (x, y) => (x % 3 === 0 && y % 3 === 0 ? 0 : 1),
    (x, y) => ((x + y) % 4 < 2 ? 0 : 1),
    (x, y) => (x % 3 === 0 || y % 3 === 0 ? 0 : 0.5),
    (x, y) => (((x >> 1) + (y >> 1)) % 2 ? 0.75 : 0.1)
  ];
  function tray() {
    plum(84, 0, (x, y) => (x % 5 === 0 ? 0.15 : 0.35), 2);
    plum(75, 0, [0.6, 1.1], 2);
    plum(75, -4, [0.95, 1.2], 0);
    LOBE.forEach((a, i) => {
      const x = 78 + Math.cos(a) * 41, y = 75 + Math.sin(a) * 41 * 0.86;
      ell(x, y, 19, 16.5, [1, 0.25], 2);
      ell(x, y + 2, 15, 12, INKS[i], 1);
      path(arc(x, y + 2, 11, 8, Math.PI * 1.1, Math.PI * 1.5), 1, 2.4, 1);
    });
  }
  function scene(f, t) {
    bake("tray", tray);
    ell(78, 75, 21, 18, [1, 0.3], 2);
    const mix = 0.5 - 0.5 * Math.cos(t);
    ell(78, 77, 17, 14, (x, y) => {
      const dx = x - 78, dy = (y - 77) * 1.2, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const sw = Math.sin(a * 2 + r * 0.45 - t * 2);
      const two = sw > 0 ? (y % 3 === 0 ? 1 : 0) : (x % 3 === 0 && y % 3 === 0 ? 0 : 1);
      return r < mix * 18 ? (((x >> 1) + (y >> 1)) % 2 ? 0.85 : 0.2) : two;
    }, 1);
    const u = (f % 24) / 24;
    if (u < 0.5) {
      // 左右から青と黄の滴が落ちる
      for (const [d, tone] of [[-1, 0], [1, 1]]) {
        const x = 78 + d * (20 - u * 26), y = 33 + u * u * 168;
        poly([[x, y - 10], [x + 4, y - 2], [x - 4, y - 2]], tone, 2);
        ell(x, y, 5, 5, tone, 2);
        dot(x - 2, y - 1, tone ? 1 : 2);
      }
    } else {
      const r = (u - 0.5) * 2;
      path(arc(78, 77, 5 + r * 14, 4 + r * 11, 0, TAU, 40), r < 0.5 ? 1 : 0.6, 2, 1);
    }
    if (f >= 14 && f < 46) spark(91, 66, 6 * Math.sin((f - 14) / 32 * Math.PI));
    twinkle(f, 36, 62, 87, 4);
    twinkle(f, 4, 45, 52, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcelain_ink_mixing_tray_mono;
},
function(){
const wooden_wall_plate_rack_mono = (() => {
  // 大皿を縦に飾る壁掛け皿飾り棚　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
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
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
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
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function wood(x, y, l) {
    const grain = Math.sin(y * 0.9 + Math.sin(x * 0.07) * 3 + x * 0.02);
    return grain > 0.86 ? 0.3 : 0.55 + l * 0.4;
  }
  function plate(cx, cy) {
    ell(cx, cy, 17, 19, [0.6, 1.15], 2);
    ell(cx, cy, 13.5, 15.5, (x, y) => ((x + y) % 2 ? 1 : 0.55), 0);
    ell(cx, cy, 11.5, 13.5, 1, 0);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5;
      ell(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6.5, 4, 4, (x, y) => ((x + y) % 3 ? 0 : 0.5), 0);
    }
    ell(cx, cy, 3, 3, 1, 1);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      dot(cx + Math.cos(a) * 15, cy + Math.sin(a) * 17, 1);
    }
  }
  const SPOT = [[46, 56], [78, 56], [110, 56], [46, 103], [78, 103], [110, 103]];
  function rack() {
    poly([[26, 34], [34, 28], [56, 25], [68, 16], [78, 13], [88, 16], [100, 25], [122, 28], [130, 34]], wood, 2);
    ell(78, 24, 6, 5, 0.25, 1); ell(78, 24, 2.5, 2, 1, 0);
    box(29, 34, 99, 96, 0, (x, y) => (x % 9 === 0 ? 0 : 0.22), 2);
    for (const x of [21, 127]) box(x, 30, 10, 106, 3, wood, 2);
    for (const [x, y] of SPOT) plate(x, y);
    for (const y of [68, 115]) {
      box(20, y, 118, 9, 3, wood, 2);
      seg(24, y + 2, 133, y + 2, 1, 1);
    }
    box(18, 32, 122, 5, 2, wood, 2);
    for (const x of [40, 62, 94, 116]) {
      tube([[x, 125], [x, 136], [x + 3, 140], [x + 6, 137]], 2, [0.1, 0.9], 2);
      ell(x, 127, 3.5, 3.5, [0.3, 1], 1);
    }
  }
  function scene(f, t) {
    bake("rack", rack);
    SPOT.forEach(([cx, cy], i) => {
      // 左から右へ順にきらりと光る
      const u = (f - (i % 3) * 8 - Math.floor(i / 3) * 24 + 48) % 48;
      if (u >= 14) return;
      const s = -24 + u * 3.6;
      area(cx - 17, cy - 19, cx + 17, cy + 19, (x, y) => {
        const d = (x - cx) + (y - cy) * 0.5 - s;
        if (((x - cx) / 16) ** 2 + ((y - cy) / 18) ** 2 > 1) return 0;
        return Math.abs(d) < 2.5 ? 2 : Math.abs(d) < 4 ? 1 : Math.abs(d - 7) < 1 ? 2 : 0;
      }, 0);
      if (u > 3) spark(cx + 9, cy - 11, 5 * Math.sin((u - 3) / 11 * Math.PI));
    });
    twinkle(f, 40, 78, 24, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_wall_plate_rack_mono;
},
function(){
const digital_luggage_scale_mono = (() => {
  // 吊りフックで重さを測る携帯電子秤　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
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
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー

  function scene(f, t) {
    // ぐっと引いて保持し、戻る
    const u = f / 48;
    const pull = u < 0.2 ? u / 0.2 : u < 0.65 ? 1 : u < 0.85 ? (0.85 - u) / 0.2 : 0;
    const e = pull * pull * (3 - 2 * pull), d = Math.round(e * 9);
    // ベルトと金具
    box(70, 60, 17, 14, 2, [0.1, 0.8], 2);
    box(72, 70, 13, 24 + d, 1, (x, y) => (x === 75 || x === 81 ? 0.6 : (y % 3 === 0 ? 0.35 : 0)), 2);
    box(67, 92 + d, 23, 11, 3, [0.15, 1], 2);
    seg(71, 97 + d, 85, 97 + d, 0, 2);
    ell(78, 108 + d, 7, 7, [0.2, 1], 2); ell(78, 108 + d, 2.5, 2.5, 0, 0);
    const hook = [[78, 112 + d], [78, 117 + d]].concat(bez([78, 117 + d], [96, 119 + d], [95, 141 + d * 0.3], [78, 135 + d], 14))
      .concat(bez([78, 135 + d], [70, 133 + d], [67, 128 + d], [68, 122 + d], 8));
    tube(hook, s => 4.6 - s * 2.2, (x, y, l, s, v) => (Math.abs(v + 0.35) < 0.18 ? 1 : 0.1 + l * 0.8), 2);
    // T字の握り本体
    for (const x of [13, 110]) {
      box(x, 26, 33, 29, 12, (X, Y, l) => ((X + Y) % 4 === 0 || (X - Y + 160) % 4 === 0 ? 0.55 : l * 0.22), 2);
      seg(x + 8, 30, x + 24, 30, 1, 1);
    }
    poly([[38, 22], [118, 22], [116, 56], [96, 60], [90, 66], [66, 66], [60, 60], [40, 56]], (x, y, l) => (y % 2 ? 0.55 : 0.75) + l * 0.4, 2);
    seg(43, 26, 112, 26, 1, 2);
    for (const x of [43, 113]) seg(x, 23, x, 57, 0.3, 2);
    // 表示画面: 引くと明るく灯る
    box(50, 30, 57, 22, 4, 0, 2);
    box(53, 33, 51, 16, 2, (x, y) => (e > 0.95 ? (y < 35 ? 0.75 : 1) : e * 0.95 + ((x - y + 200) % 23 < 3 ? 0.3 : 0)), 0);
    const bars = Math.round(e * 7);
    for (let i = 0; i < 7; i++) {
      const h = 3 + i;
      if (i < bars) box(58 + i * 6, 47 - h, 4, h, 0, 0, 0);
      else if (e < 0.3) dot(59 + i * 6, 45, 2);
    }
    if (e > 0.95) for (let i = 0; i < 5; i++) {
      const x = 56 + i * 11, k = 3 + ((f >> 2) + i) % 2 * 2;
      seg(x, 17, x + (i - 2) * 1.5, 17 - k, 0, 2);
    }
    ell(78, 61, 5, 3, [0.1, 1], 1);
    if (e > 0.5) for (const s of [-1, 1]) { seg(78 + s * 25, 124, 78 + s * 25, 138, 0, 2); seg(78 + s * 33, 128, 78 + s * 33, 136, 0, 1); }
    twinkle(f, 12, 100, 36, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return digital_luggage_scale_mono;
},
function(){
const city_noise_display_pole_mono = (() => {
  // 街角の騒音を色棒で示す環境表示柱　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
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
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function body() {
    ell(78, 135, 36, 8, [0.05, 0.7], 2);
    ell(78, 130, 22, 5, [0.3, 1], 2);
    box(70, 108, 17, 25, 2, (x, y, l, s) => 1.15 - Math.abs(s - 0.3) * 1.1, 2);
    box(55, 30, 47, 85, 11, (x, y, l, s) => (s > 0.82 ? 0.45 : s > 0.7 ? 0.7 : 1.05), 2);
    box(62, 40, 33, 65, 4, 0, 1);
    seg(66, 110, 91, 110, 0, 2);
    // 集音マイク
    box(73, 24, 11, 8, 2, [0.2, 0.9], 2);
    ell(78, 19, 10, 8, (x, y, l) => (x % 3 === 0 || y % 3 === 0 ? 0 : 0.25 + l), 2);
    for (const y of [36, 108]) { dot(59, y, 1); dot(98, y, 1); dot(60, y, 1); dot(97, y, 1); }
  }
  function scene(f, t) {
    bake("body", body);
    for (let c = 0; c < 3; c++) {
      const level = 5.6 + 2.6 * Math.sin(t * 2 - c * 0.9) + 1.3 * Math.sin(t * 3 + c * 1.7);
      for (let i = 0; i < 10; i++) {
        const x = 65 + c * 10, y = 98 - i * 6;
        if (i < level) {
          // 下段=白(緑) 中段=市松(黄) 上段=縦縞(赤)
          box(x, y, 8, 4, 0, i < 5 ? 1 : i < 8 ? (X, Y) => (X + Y) % 2 : (X, Y) => (X % 2 ? 1 : 0), 0);
        } else {
          dot(x + 2, y + 2, 2); dot(x + 5, y + 2, 2);
        }
      }
    }
    // 左右に広がる音の波
    for (let k = 0; k < 3; k++) {
      const u = ((f / 24 + k / 3) % 1), r = 28 + u * 30, h = 0.62 - u * 0.12;
      for (const a0 of [0, Math.PI]) path(arc(78, 62, r, r * 1.05, a0 - h, a0 + h, 14), u < 0.66 ? 0 : (x, y) => (y % 3 ? 0 : 1), u < 0.33 ? 3 : u < 0.66 ? 2 : 1.6, 0);
    }
    twinkle(f, 20, 62, 34, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return city_noise_display_pole_mono;
},
function(){
const galileo_inclined_bells_mono = (() => {
  // 落下距離の比を鐘で聞くガリレオ斜面　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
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
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  // 一度だけ描いて使い回すレイヤー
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
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  const P = s => [23 + s * 106, 62 + s * 52];
  function ramp() {
    const w = (x, y, l) => (Math.sin(y * 1.1 - x * 0.54) > 0.75 ? 0.15 : 0.35 + l * 0.5);
    box(14, 134, 130, 9, 3, w, 2);
    for (const [x, y] of [[28, 72], [84, 101], [128, 122]]) {
      box(x - 4, y, 9, 137 - y, 1, w, 2);
      seg(x - 1, y + 4, x - 1, 133, 1, 1);
    }
    path([[31, 130], [80, 108]], 0, 4); path([[31, 130], [80, 108]], 0.6, 2);
    poly([[14, 60], [20, 56], [142, 116], [140, 124], [132, 126], [14, 68]], w, 2);
    seg(19, 60, 137, 118, 1, 2);
    seg(19, 63, 137, 121, 0, 1);
    box(132, 100, 10, 19, 3, [0.1, 0.9], 2);
    box(11, 48, 8, 17, 2, [0.1, 0.9], 2);
  }
  function scene(f, t) {
    bake("ramp", ramp);
    // 0..24コマで下り、跳ね返って24..48で戻る。時間の2乗に比例して進む
    const tri = f <= 24 ? f / 24 : (48 - f) / 24;
    const s = tri * tri;
    for (let k = 1; k <= 4; k++) {
      const q = (k / 4) * (k / 4), at = k * 6;
      let hit = 99;
      for (const h of [at, 48 - at]) { const d = (f - h + 48) % 48; hit = Math.min(hit, d); }
      const swing = hit < 12 ? Math.sin(hit * 1.25) * 0.55 * (1 - hit / 12) : 0;
      const [bx, by] = P(q * 0.9 + 0.06);
      const px = bx, py = by - 44;
      path([[px - 10, by - 6], [px - 10, py - 4], [px + 1, py - 4]], 0.35, 2.4, 1);
      const R = (a, b) => [px + a * Math.cos(swing) - b * Math.sin(swing), py + a * Math.sin(swing) + b * Math.cos(swing)];
      seg(...R(0, -3), ...R(0, 3), 0, 2);
      const bell = [R(-3, 3), R(3, 3), R(6, 7), R(7, 14), R(10, 19), R(-10, 19), R(-7, 14), R(-6, 7)];
      poly(bell, (x, y, l, u) => (u > 0.2 && u < 0.36 ? 1 : u > 0.66 ? 0.25 : 0.4 + l * 0.55), 2);
      seg(...R(-9, 17), ...R(9, 17), 0, 1);
      ell(...R(-swing * 7, 21), 3, 3, [0.1, 0.9], 1);
      if (hit < 6) for (const d of [-1, 1]) {
        path(arc(px, py + 13, 12 + hit * 0.8, 12 + hit * 0.8, (d < 0 ? Math.PI : 0) - 0.55, (d < 0 ? Math.PI : 0) + 0.55, 8), 0, hit < 3 ? 2 : 1.4);
      }
    }
    const [x, y] = P(s * 0.9 + 0.04);
    const by = y - 8;
    ell(x, by, 9.5, 9.5, [0, 1.05], 2);
    const a = s * 22;
    dot(x + Math.cos(a) * 5, by + Math.sin(a) * 5, 1); dot(x - Math.cos(a) * 5, by - Math.sin(a) * 5, 2);
    ell(x - 3, by - 4, 2.2, 2, 1, 0);
    if (f > 8 && f < 23) for (let k = 1; k < 4; k++) seg(x - 11 - k * 5, by - 7 - k * 2.4, x - 14 - k * 5, by - 8.5 - k * 2.4, 0, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return galileo_inclined_bells_mono;
}
]);
