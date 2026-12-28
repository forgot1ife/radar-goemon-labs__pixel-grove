window.pixelBatch("6531-mono",[
function(){
const tin_drummer_bear_mono = (() => {
  // ブリキの太鼓熊　12fps・16コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    const hit = s => { const t = mod(f - s, 16); return t < 2 ? 1 : t < 5 ? 1 - (t - 1) / 4 : t > 11 ? (t - 11) / 6 - 0.6 : 0; };
    const bob = (f % 8) < 2 ? 1 : 0;
    // ぜんまい
    const kw = Math.abs(Math.cos(p)) * 7 + 2;
    path([[44, 93], [28, 93]], 4, 0.3, 2);
    ell(23, 93 - kw, 7, kw, hatch(3, 1, 1, 1), 2);
    ell(23, 93 + kw, 7, kw, hatch(3, 1, 1, 1), 2);
    bake('legs', () => {
      for (const s of [-1, 1]) {
        cap(78 + s * 17, 110, 78 + s * 21, 133, 11, 10, cyl(78 + s * 21 - 11, 78 + s * 21 + 11, 0.05, 0.7), 2);
        ell(78 + s * 25, 136, 16, 8, sph(78 + s * 25, 136, 16, 8, 0.45, 1), 2);
        ell(78 + s * 25 - 7, 133, 4, 2, W, 0);
        ell(78 + s * 19, 120, 2, 2, W, 1);
      }
    });
    bake('body', () => {
      ell(78, 90, 34, 32, sph(78, 90, 34, 32, 0, 0.7), 2);
      // 赤いベスト
      for (const s of [-1, 1]) {
        poly([[78 + s * 9, 62], [78 + s * 28, 68], [78 + s * 33, 92], [78 + s * 27, 114], [78 + s * 12, 118], [78 + s * 18, 86]], hatch(4, 1, s, 2, 0.55), 2);
        path([[78 + s * 11, 66], [78 + s * 20, 86], [78 + s * 15, 112]], 1, W);
      }
    }, 0, bob);
    bake('head', () => {
      for (const s of [-1, 1]) {
        ell(78 + s * 27, 24, 13, 13, sph(78 + s * 27, 24, 13, 13, 0, 0.7), 3);
        ell(78 + s * 27, 25, 7, 7, hatch(3, 1, 1, 1), 1);
      }
      ell(78, 44, 33, 28, sph(78, 44, 33, 28, -0.05, 0.62), 3);
      path([[78, 17], [78, 32]], 1, K);
      for (const y of [20, 27]) ell(78, y, 1.6, 1.6, W, 1);
      ell(78, 56, 17, 13, sph(78, 54, 19, 15, -0.2, 0.35), 2);
      ell(78, 49, 7, 4.5, K, 0);
      ell(76, 48, 2, 1, W, 0);
      path([[78, 53], [78, 60]], 2);
      path([[70, 61], [74, 64], [78, 61], [82, 64], [86, 61]], 2);
      for (const s of [-1, 1]) {
        ell(78 + s * 15, 40, 4.5, 5, K, 1);
        ell(78 + s * 15 - 1, 38, 1.6, 1.6, W, 0);
        ell(78 + s * 24, 52, 5, 3, hatch(3, 1, -1, 1), 0);
      }
    }, 0, bob);
    // 胸の太鼓
    fill(47, 80, 109, 120, (x, y) => x >= 49 && x <= 107 && y >= 85 && y <= 112 + Math.sqrt(Math.max(0, 1 - ((x - 78) / 29.5) ** 2)) * 8, (x, y) => {
      const sh = clamp((x - 80) / 40) * 0.5;
      return mod(x - 49, 16) < 8 ? 0.55 + sh * 0.7 : sh;
    }, 3);
    const zig = [];
    for (let i = 0; i <= 8; i++) zig.push([50 + i * 7, i % 2 ? 112 + Math.sin(i / 8 * Math.PI) * 6 : 90 + Math.sin(i / 8 * Math.PI) * 7]);
    path(zig, 2, W, 1);
    path(arc(78, 111, 29, 8, 0, Math.PI), 4, hatch(5, 1, 0, 2), 1);
    ell(78, 85, 30, 9, hatch(3, 1, 0, 1), 3);
    ell(78, 85, 25, 6, sph(78, 85, 25, 6, -0.1, 0.35), 1);
    // 両手とばち
    for (const s of [-1, 1]) {
      const h = hit(s < 0 ? 0 : 8);
      const tipY = Math.round(86 - (1 - h) * 14);
      const handY = Math.round(79 - (1 - h) * 12);
      const hx = 78 + s * 40;
      cap(78 + s * 29, 75 + bob, hx, handY, 9, 8, sph(78 + s * 34, 72, 16, 16, 0.05, 0.75), 2);
      path([[hx, handY], [78 + s * 10, tipY]], 3, W, 2);
      ell(78 + s * 10, tipY, 4.5, 4.5, sph(78 + s * 10, tipY, 4.5, 4.5, 0, 0.5), 2);
      ell(hx, handY, 8, 8, sph(hx, handY, 8, 8, -0.1, 0.55), 2);
      const t = mod(f - (s < 0 ? 0 : 8), 16);
      if (t < 4) {
        for (const a of [-2.6, -1.57, -0.55]) {
          const bx = 78 + s * 10, by = 85;
          path([[bx + Math.cos(a) * (8 + t * 2), by + Math.sin(a) * (8 + t * 2)], [bx + Math.cos(a) * (14 + t * 2), by + Math.sin(a) * (14 + t * 2)]], 2, W, 1);
        }
      }
    }
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 16);
    g.fill(0);
    art(f, f / 16 * TAU);
    flush();
    return canvas;
  };
})();
return tin_drummer_bear_mono;
},
function(){
const bouldering_crash_pad_mono = (() => {
  // ボルダリングマット　12fps・36コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    const t = (f + 12) % 36;
    const press = t < 4 ? t / 4 : t < 9 ? 1 - (t - 4) / 5 * 1.3 : t < 14 ? -0.3 + (t - 9) / 5 * 0.45 : t < 20 ? 0.15 * (1 - (t - 14) / 6) : 0;
    const d = press * 9;
    const A = [12, 76], B = [94, 42], C = [144, 76], D = [62, 114];
    const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const AB = lerp(A, B, 0.5), DC = lerp(D, C, 0.5);
    const low = (pt, dy = 26) => [pt[0], pt[1] + dy];
    const dip = (pt, k = 1) => [pt[0], pt[1] + d * k];
    // 側面
    poly([A, D, low(D), low(A)], 0.72, 3);
    poly([D, C, low(C), low(D)], hatch(4, 1, 1, 2, 0.6), 3);
    path([[A[0] + 1, A[1] + 13], [D[0], D[1] + 13], [C[0] - 1, C[1] + 13]], 2, W);
    path([DC, low(DC)], 3, K);
    // 上面（二つ折り）
    const front = [D, dip(lerp(D, DC, 0.6), 0.35), dip(DC, 0.5), dip(lerp(DC, C, 0.4), 0.35), C];
    const mid = dip([78, 77.5]);
    poly([A, AB, mid, dip(DC, 0.5)].concat(front.slice(0, 2).reverse()), lin(20, 70, 80, 100, 0.1, 0.45), 2);
    poly([AB, B, C].concat(front.slice(2).reverse(), [mid]), lin(90, 50, 130, 90, 0.5, 0.82), 2);
    path([AB, mid, dip(DC, 0.5)], 2);
    // ステッチ
    const inner = [lerp(A, C, 0.08), lerp(B, D, 0.1), lerp(C, A, 0.08), lerp(D, B, 0.1)];
    for (let k = 0; k < 4; k++) {
      const a = inner[k], b = inner[(k + 1) % 4];
      for (let i = 0; i < 12; i++) path([lerp(a, b, i / 12), lerp(a, b, (i + 0.5) / 12)], 1, W);
    }
    // くぼみ
    if (d > 1) {
      ell(mid[0], mid[1], 14 + d, 7 + d * 0.5, (x, y) => {
        const v = (y - mid[1]) / (7 + d * 0.5);
        return clamp(0.5 - v * 0.5);
      }, 0, -0.12);
      path(arc(mid[0], mid[1], 20 + d, 11 + d * 0.5, 0.3, 2.8), 2, W, 1);
      path(arc(mid[0], mid[1], 20 + d, 11 + d * 0.5, 3.5, 5.9), 1, K);
    }
    // ベルトと持ち手
    for (const k of [0.22, 0.78]) {
      const x = lerp(D, C, k);
      poly([[x[0] - 5, x[1] + 3], [x[0] + 5, x[1] - 3], [x[0] + 5, x[1] + 22], [x[0] - 5, x[1] + 28]], K, 1);
      poly([[x[0] - 4, x[1] + 10], [x[0] + 4, x[1] + 6], [x[0] + 4, x[1] + 14], [x[0] - 4, x[1] + 18]], W, 1);
      path([[x[0] - 2, x[1] + 13], [x[0] + 2, x[1] + 11]], 2);
    }
    path(bez([24, 96], [20, 116], [38, 126], [48, 112]), 4, W, 2);
    // チョーク粉
    for (let i = 0; i < 16; i++) {
      const q = (t - 3 - (i % 3)) / 24;
      if (q < 0 || q > 1) continue;
      const a = i / 16 * TAU;
      const r = 14 + q * (34 + (i % 4) * 7);
      puff(78 + Math.cos(a) * r, 74 + Math.sin(a) * r * 0.4 - Math.sin(q * Math.PI * 0.8) * (18 + (i % 5) * 5), q < 0.35 ? 3 : q < 0.7 ? 2 : 1, 1);
    }
    // 着地前の落下線
    if (t > 29 || t < 2) {
      const k = mod(t - 30, 36);
      for (const x of [62, 78, 94]) path([[x, 17 + k * 4 + (x === 78 ? 6 : 0)], [x, 31 + k * 4 + (x === 78 ? 6 : 0)]], 3, W, 2);
    } else {
      twinkle(t, 36, 10, 40, 38, 7);
      twinkle(t, 36, 16, 124, 40, 5);
    }
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 36);
    g.fill(0);
    art(f, f / 36 * TAU);
    flush();
    return canvas;
  };
})();
return bouldering_crash_pad_mono;
},
function(){
const woven_straw_star_mono = (() => {
  // 麦わらの北欧星　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    const a = Math.sin(p) * 0.2, sq = 0.9 + 0.1 * Math.cos(p * 2);
    const cx = 78, cy = 84;
    const at = (ang, r, off = 0) => [cx + (Math.cos(ang) * r - Math.sin(ang) * off) * sq, cy + Math.sin(ang) * r + Math.cos(ang) * off];
    // つり糸
    const top = at(-Math.PI / 2 + a, 57);
    path(bez([78, 17], [78, 24], [top[0], 22], top), 2, W, 1);
    path(arc(78, 18, 4, 4, 0, TAU), 2, hatch(3, 1, 1, 1), 1);
    const arms = [];
    for (let i = 0; i < 8; i++) arms.push({ ang: i * TAU / 8 - Math.PI / 2 + a, len: i % 2 ? 44 : 54 });
    for (let i = 0; i < 8; i++) arms.push({ ang: i * TAU / 8 + TAU / 16 - Math.PI / 2 + a, len: 34, thin: true });
    // 影
    for (const m of arms) {
      const s = at(m.ang, m.len);
      path([[cx + 6, cy + 7], [s[0] + 6, s[1] + 7]], m.thin ? 2 : 5, (x, y) => ((x + y) % 2 ? null : 1));
    }
    const straw = m => {
      poly([at(m.ang, 6, -4), at(m.ang, m.len - 4, -8), at(m.ang, m.len + 2, -3), at(m.ang, m.len - 3, 0), at(m.ang, m.len + 2, 3), at(m.ang, m.len - 4, 8), at(m.ang, 6, 4)], (x, y) => {
        const d = (x - cx) * -Math.sin(m.ang) + (y - cy) * Math.cos(m.ang);
        return d > 2 ? 0.35 : 0;
      }, 2);
      for (const s of [-1, 1]) path([at(m.ang, 12, s * 1.6), at(m.ang, m.len - 4, s * 3.4)], 1, K);
    };
    for (const m of arms.slice(8)) {
      path([at(m.ang, 8), at(m.ang, m.len)], 4, W, 1.5);
      const tip = at(m.ang, m.len);
      puff(tip[0], tip[1], 2, 1);
    }
    for (const m of arms.slice(0, 8)) {
      straw(m);
      // 赤い糸の結び
      const k = m.len * 0.62;
      path([at(m.ang, k, -7), at(m.ang, k + 3, 0), at(m.ang, k, 7)], 4, K);
      path([at(m.ang, k, -5), at(m.ang, k + 3, 0), at(m.ang, k, 5)], 1, hatch(3, 1, 1, 1));
    }
    ell(cx, cy, 16 * sq, 16, 0.85, 2);
    for (let i = 0; i < 8; i++) {
      const g1 = i * TAU / 8 + a;
      path([at(g1, 14), at(g1 + TAU * 3 / 8, 14)], 2, W);
    }
    ell(cx, cy, 6 * sq, 6, hatch(3, 1, 1, 1), 2);
    ell(cx - 2, cy - 2, 2, 2, W, 0);
    twinkle(f, 48, 4, 39, 46, 8);
    twinkle(f, 48, 20, 122, 58, 6);
    twinkle(f, 48, 34, 110, 128, 7);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return woven_straw_star_mono;
},
function(){
const ceramic_udu_shaker_mono = (() => {
  // 素焼きの壺シェイカー　12fps・24コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    const a = Math.sin(p) * 0.22, dx = Math.sin(p) * 7;
    const cx = 78 + dx, cy = 96;
    const c = Math.cos(a), s = Math.sin(a);
    const world = pts => turn(pts.map(([x, y]) => [x + cx, y + cy]), cx, cy, a);
    const local = (x, y) => [(x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s];
    const shape = bez([-13, -40], [-12, -24], [-48, -22], [-46, 8], 14).concat(bez([-46, 8], [-44, 34], [-24, 42], [0, 42], 10), bez([0, 42], [24, 42], [44, 34], [46, 8], 10), bez([46, 8], [48, -22], [12, -24], [13, -40], 14));
    const shade = sph(cx, cy, 52, 48, 0.02, 0.85);
    poly(world(shape), (x, y) => {
      const [u, v] = local(x, y);
      const base = shade(x, y);
      // 幾何学模様
      if (Math.abs(v + 11) < 2 || Math.abs(v - 16) < 2) return 1;
      if (Math.abs(v + 6.5) < 1.5 || Math.abs(v - 11.5) < 1.5) return base * 0.4;
      if (v > -4 && v < 10) {
        const z = Math.abs(mod(u, 16) - 8);
        const q = (v + 4) / 14 * 8;
        if (Math.abs(z - q) < 1.6) return 0;
        return z > q ? 0.92 : base;
      }
      if (v > 20 && v < 30 && Math.hypot(mod(u + 6, 12) - 6, v - 25) < 2.6) return base > 0.5 ? 0 : 1;
      return hash(Math.round(u), Math.round(v)) > 0.93 ? clamp(base + 0.45) : base;
    }, 3);
    // 口
    const lip = world([[0, -40]])[0];
    ell(lip[0], lip[1], 17, 6.5, sph(lip[0], lip[1], 17, 6.5, 0, 0.6), 2, a);
    ell(lip[0], lip[1] + 0.5, 11, 3.5, K, 0, a);
    // つや
    path(world(bez([-38, 6], [-38, -10], [-28, -16], [-20, -19])), 3, W);
    path(world([[-38, 22], [-34, 27]]), 3, W);
    // さらさら音の粒
    const side = Math.sin(p) > 0 ? 1 : -1;
    const t = mod(f - (side > 0 ? 3 : 15), 12);
    if (t < 9) {
      for (let i = 0; i < 9; i++) {
        const ang = (side > 0 ? 0 : Math.PI) + (i - 4) * 0.24;
        const r = 49 + t * 1.3 + (i % 3) * 3;
        const x = 78 + Math.cos(ang) * r, y = 90 + Math.sin(ang) * r * 0.8;
        if (i % 3 === 1) puff(x, y, t < 6 ? 2.5 : 1.5, 1);
        else {
          const k = t < 6 ? 3.5 : 2;
          poly([[x, y - k], [x + k, y], [x, y + k], [x - k, y]], hatch(3, 1, 1, 1), 1.5);
        }
      }
    }
    for (const k of [0, 1]) {
      path(arc(78 + dx, 92, 55 + k * 6, 50, side > 0 ? 2.75 : -0.4, side > 0 ? 3.45 : 0.3), 2, W, 1);
      if (Math.abs(Math.sin(p)) < 0.5) break;
    }
    // 音符
    const n = mod(f, 24);
    const ny = 40 - n;
    ell(30, ny + 8, 4.5, 3.5, K, 1, -0.4);
    path([[34, ny + 7], [34, ny - 7], [41, ny - 3]], 2, K, 1);
    ell(120, 40 - mod(f + 12, 24) + 8, 4.5, 3.5, K, 1, -0.4);
    path([[124, 40 - mod(f + 12, 24) + 7], [124, 40 - mod(f + 12, 24) - 7], [131, 40 - mod(f + 12, 24) - 3]], 2, K, 1);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 24);
    g.fill(0);
    art(f, f / 24 * TAU);
    flush();
    return canvas;
  };
})();
return ceramic_udu_shaker_mono;
},
function(){
const bundled_cinnamon_bark_mono = (() => {
  // 麻紐の肉桂束　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    bake('sticks', () => {
      const stick = (x0, y0, x1, y1, r, tone, seed) => {
        const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
        const at = (k, o) => [x0 + (x1 - x0) * k + nx * o, y0 + (y1 - y0) * k + ny * o];
        poly([at(0, -r), at(1, -r), at(1, r), at(0, r)], (x, y) => {
          const o = ((x - x0) * nx + (y - y0) * ny) / r;
          const l = (x - x0) * Math.cos(a) + (y - y0) * Math.sin(a);
          if (hash((l + seed * 13) / 7, o * 4 + seed) > 0.8) return 0.95;
          return clamp(tone + o * 0.4 - (o > -0.65 && o < -0.3 ? 0.4 : 0));
        }, 2);
        path([at(0.04, r * 0.35), at(0.55, r * 0.5), at(0.96, r * 0.3)], 1, K);
        // 巻き込んだ切り口
        for (const k of [0, 1]) {
          const [ex, ey] = at(k, 0);
          ell(ex, ey, r * 0.62, r, k ? 0.15 : 0.6, 2, a);
          const sp = [];
          for (let i = 0; i <= 30; i++) {
            const t = i / 30 * TAU * 1.8, q = 0.85 * (1 - i / 38);
            const u = Math.cos(t) * r * 0.62 * q, v = Math.sin(t) * r * q;
            sp.push([ex + u * Math.cos(a) - v * Math.sin(a), ey + u * Math.sin(a) + v * Math.cos(a)]);
          }
          path(sp, k ? 2 : 1, k ? K : W);
        }
      };
      stick(30, 82, 128, 56, 10, 0.72, 1);
      stick(24, 102, 134, 78, 11, 0.55, 2);
      stick(28, 122, 120, 108, 11, 0.68, 3);
      stick(20, 132, 112, 130, 8, 0.8, 4);
      stick(40, 98, 138, 98, 9.5, 0.45, 5);
      // 麻紐
      const rope = (pts, w) => {
        path(pts, w, W, 2);
        for (let i = 1; i < pts.length; i += 2) {
          const [x, y] = pts[i];
          path([[x - 2, y - 2], [x + 2, y + 1]], 1, K);
        }
      };
      for (const dx of [-7, 0, 7]) rope(bez([72 + dx, 62], [84 + dx, 82], [82 + dx, 118], [70 + dx, 137], 20), 5);
      rope(bez([78, 96], [52, 68], [44, 100], [76, 100], 20), 4);
      rope(bez([80, 96], [102, 66], [118, 100], [82, 101], 20), 4);
      rope(bez([77, 101], [66, 112], [62, 120], [54, 130], 12), 4);
      rope(bez([82, 101], [92, 114], [90, 124], [100, 134], 12), 4);
      ell(79, 99, 7, 6, hatch(3, 1, 1, 1), 2);
    });
    // 香りの粒
    for (let i = 0; i < 9; i++) {
      const t = mod(f * 1 + i * 16 / 3, 48) / 48;
      const x = 38 + (i * 37) % 86 + Math.sin(t * TAU + i) * 5;
      const y = 62 - t * 45;
      if (t > 0.85) puff(x, y, 0.8, 1);
      else if (i % 3 === 0) spark(x, y, 2 + Math.sin(t * Math.PI) * 4);
      else puff(x, y, 1 + Math.sin(t * Math.PI) * 2, 1.2);
    }
    for (const [x0, k] of [[52, 0], [100, 2.4]]) {
      const pts = [];
      for (let i = 0; i <= 20; i++) pts.push([x0 + Math.sin(i * 0.32 - p * 2 + k) * 4, 52 - i * 1.7]);
      path(pts.slice(2, 8 + Math.round((Math.sin(p + k) + 1) * 6)), 3, W, 1);
    }
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return bundled_cinnamon_bark_mono;
},
function(){
const enamel_soap_bucket_mono = (() => {
  // 白ホーローの桶　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    bake('handle', () => {
      path(bez([28, 66], [26, 2], [130, 2], [128, 66], 40), 4, W, 2);
      cap(62, 19, 94, 19, 6.5, 6.5, hatch(5, 1, 0, 2, 0.25), 2);
      path([[65, 16], [90, 16]], 1, W);
    });
    bake('body', () => {
      const side = [[26, 68], [130, 68], [120, 128], [114, 138], [96, 143], [60, 143], [42, 138], [36, 128]];
      poly(side, cyl(26, 130, 0, 0.55), 3);
      // 青い縁取り
      path(bez([36, 126], [52, 140], [104, 140], [120, 126]), 7, K);
      path(bez([39, 126], [56, 137], [100, 137], [117, 126]), 1, W);
      path([[36, 82], [43, 122]], 5, W);
      path([[46, 90], [48, 104]], 2, W);
      path([[119, 82], [114, 118]], 2, W);
      // 琺瑯の欠け
      poly([[108, 112], [113, 110], [114, 115], [110, 118]], K, 1);
      // ラベルの泡印
      for (const [x, y, r] of [[78, 103, 11], [93, 93, 6], [66, 90, 4]]) {
        path(arc(x, y, r, r, 0, TAU), 2);
        path(arc(x, y, r - 3, r - 3, 3.4, 4.6), 1);
      }
      ell(78, 68, 52, 15, K, 3);
      ell(78, 68, 47, 11.5, W, 0);
      ell(78, 69, 44, 9.5, K, 0);
      for (const s of [-1, 1]) ell(78 + s * 50, 66, 5, 6, sph(78 + s * 50, 66, 5, 6, 0, 0.6), 2);
    });
    // 水
    const wy = x => 68 + Math.sin(x * 0.13 - p * 2) * 2;
    fill(34, 62, 122, 80, (x, y) => ((x - 78) / 44) ** 2 + ((y - 69) / 9.5) ** 2 <= 1 && y >= wy(x), (x, y) => {
      if (mod(y - wy(x), 5) < 1 && hash((x - f) >> 2, y) > 0.45) return 0;
      return 0.45;
    }, 0);
    const line = [];
    for (let x = 38; x <= 118; x += 4) line.push([x, wy(x)]);
    path(line, 1, W);
    // 前の縁
    path(arc(78, 68, 49.5, 13, 0.06, Math.PI - 0.06, 48), 3, W);
    // 浮かぶ泡
    for (const [x, r, ph] of [[54, 5, 0], [66, 3, 2], [98, 6, 4], [108, 3, 1]]) {
      const y = wy(x) + Math.sin(p + ph);
      ell(x, y, r, r, sph(x, y, r, r, -0.2, 0.45), 1.5);
      set(Math.round(x - r / 2), Math.round(y - r / 2), 2);
    }
    // のぼる泡
    for (let i = 0; i < 6; i++) {
      const t = mod(f + i * 8, 48) / 48;
      const x = 46 + (i * 29) % 70 + Math.sin(t * TAU * 2 + i) * 3, y = 58 - t * 32;
      const r = 2 + (i % 3) * 1.6;
      if (t < 0.88) {
        path(arc(x, y, r + 1, r + 1, 0, TAU, 20), 1, K);
        path(arc(x, y, r, r, 0, TAU, 20), 1, W);
        set(Math.round(x - r / 3), Math.round(y - r / 3), 1);
      } else spark(x, y, 4);
    }
    twinkle(f, 48, 6, 40, 92, 8);
    twinkle(f, 48, 28, 116, 98, 7);
    twinkle(f, 24, 14, 126, 36, 7);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return enamel_soap_bucket_mono;
},
function(){
const moon_crescent_wave_mono = (() => {
  // 三日月斬波　12fps・24コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    const ox = Math.round(Math.sin(p) * 4);
    // 後ろへ流れる速度線
    for (let i = 0; i < 7; i++) {
      const y = 30 + i * 16;
      const t = mod(f * 3 + i * 29, 72);
      const x1 = 100 - t + Math.abs(i - 3) * -3;
      const x0 = Math.max(20, x1 - 26);
      const x2 = Math.min(x1, 84 - Math.abs(i - 3) * 6);
      if (x2 - x0 > 3) path([[x0, y], [x2, y]], i % 2 ? 3 : 2, W, 1.5);
    }
    const A = { x: 70 + ox, y: 78, r: 64 }, B = { x: 34 + ox, y: 78, r: 72 };
    const test = (x, y) => (x - A.x) ** 2 + (y - A.y) ** 2 <= A.r * A.r && (x - B.x) ** 2 + (y - B.y) ** 2 > B.r * B.r;
    fill(20, 10, 146, 146, test, (x, y) => {
      const outer = A.r - Math.hypot(x - A.x, y - A.y);
      const inner = Math.hypot(x - B.x, y - B.y) - B.r;
      const k = outer / (outer + inner);
      const ang = Math.atan2(y - 78, x - B.x);
      if (outer < 7) return 0;
      if (outer < 10) return 0.8;
      if (mod(k * 30 - Math.sin(ang * 7 + p * 2) * 2.5, 11) < 2.2) return 0;
      return 0.15 + k * 0.85;
    }, 3);
    // 刃先のひかり
    path(arc(A.x, A.y, 59, 59, -0.85, -0.2), 2, W);
    // 尾からこぼれる光粒
    for (let i = 0; i < 16; i++) {
      const t = mod(f + i * 5, 24) / 24;
      const top = i % 2 === 0;
      const x = 82 + ox - t * (32 + (i % 5) * 5) - (i % 3) * 5;
      const y = (top ? 26 : 130) + (top ? 1 : -1) * ((i % 4) * 5 + t * 8) + Math.sin(t * TAU + i) * 3;
      if (t > 0.8) puff(x, y, 0.6, 1);
      else if (i % 4 === 0) spark(x, y, 6 * (1 - t));
      else puff(x, y, 3 * (1 - t) + 0.5, 1.2);
    }
    twinkle(f, 24, 0, 128 + ox, 58, 9);
    twinkle(f, 24, 12, 130 + ox, 104, 7);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 24);
    g.fill(0);
    art(f, f / 24 * TAU);
    flush();
    return canvas;
  };
})();
return moon_crescent_wave_mono;
},
function(){
const mountain_cable_basket_mono = (() => {
  // 一人乗りロープ籠　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    const cableY = x => 46 - (x - 12) * 0.24;
    path([[10, cableY(10)], [146, cableY(146)]], 4, K, 0);
    for (let x = 14 - mod(f * 2, 16); x <= 142; x += 16) {
      if (x < 12) continue;
      path([[x, cableY(x) + 1], [x + 3, cableY(x + 3) - 1]], 1, W);
    }
    const px = 76, py = cableY(76);
    const a = Math.sin(p) * 0.09;
    const T = pts => turn(pts, px, py, a);
    // 滑車
    const slope = Math.atan(-0.24);
    for (const s of [-1, 1]) {
      const wx = px + s * 14, wyy = cableY(wx) - 4;
      ell(wx, wyy, 8, 8, sph(wx, wyy, 8, 8, 0, 0.7), 2);
      const r = p * 4;
      path([[wx - Math.cos(r) * 6, wyy - Math.sin(r) * 6], [wx + Math.cos(r) * 6, wyy + Math.sin(r) * 6]], 1, K);
      path([[wx + Math.sin(r) * 6, wyy - Math.cos(r) * 6], [wx - Math.sin(r) * 6, wyy + Math.cos(r) * 6]], 1, K);
      ell(wx, wyy, 2, 2, W, 1);
    }
    path(turn([[px - 16, py - 4], [px + 16, py - 4]], px, py - 4, slope), 4, 0.3, 2);
    // 吊り腕
    path(T([[px, py - 3], [px + 2, py + 14], [px + 1, 62]]), 5, hatch(4, 1, 1, 2), 2);
    path(T([[36, 88], [77, 60], [118, 88]]), 4, W, 2);
    ell(T([[77, 61]])[0][0], T([[77, 61]])[0][1], 5, 5, K, 1);
    // 座席の背と乗り手のいない座面
    poly(T([[52, 92], [104, 92], [102, 116], [54, 116]]), hatch(5, 1, 0, 2, 0.15), 2);
    poly(T([[48, 114], [108, 114], [112, 122], [44, 122]]), 0.7, 2);
    // 黄色い鉄籠
    poly(T([[34, 108], [122, 108], [112, 142], [44, 142]]).map(q => q), (x, y) => {
      const c = Math.cos(a), s = Math.sin(a);
      const u = (x - px) * c + (y - py) * s + px, v = -(x - px) * s + (y - py) * c + py;
      if (v > 134) return clamp(0.35 + (u - 78) / 110);
      return mod(u - 34, 11) < 4 ? clamp((u - 90) / 70) : (mod(v, 13) < 3 ? 0.15 : 0.82);
    }, 3);
    path(T([[36, 88], [34, 110]]), 4, W, 2);
    path(T([[118, 88], [122, 110]]), 4, W, 2);
    path(T([[30, 108], [126, 108]]), 7, W, 2);
    path(T([[34, 110], [122, 110]]), 1, K);
    path(T([[46, 135], [110, 135]]), 3, W, 1);
    for (const x of [36, 120]) ell(T([[x, 87]])[0][0], T([[x, 87]])[0][1], 4, 4, sph(T([[x, 87]])[0][0], T([[x, 87]])[0][1], 4, 4), 2);
    // 風
    for (const [y, k] of [[70, 0], [98, 17], [130, 33]]) {
      const t = mod(f + k, 48);
      if (t < 30) {
        const x = 40 - t * 0.9;
        path(bez([x, y], [x + 6, y - 3], [x + 10, y + 3], [x + 17, y], 10), 2, W, 1);
      }
      const t2 = mod(f + k + 24, 48);
      if (t2 < 24) path([[143 - t2 * 0.6, y + 6], [131 - t2 * 0.6, y + 8]], 2, W, 1);
    }
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return mountain_cable_basket_mono;
},
function(){
const poison_vial_warning_mono = (() => {
  // 毒状態のしずく印　12fps・24コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    bake('badge', () => {
      ell(78, 80, 62, 62, sph(78, 80, 62, 62, 0, 0.75), 3);
      ell(78, 80, 52, 52, K, 0);
      ell(78, 80, 50, 50, (x, y) => {
        const d = Math.hypot(x - 78, y - 80);
        return 0.45 + clamp((d - 20) / 32) * 0.45;
      }, 0);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + TAU / 16;
        ell(78 + Math.cos(a) * 57, 80 + Math.sin(a) * 57, 2.5, 2.5, W, 1.5);
      }
    });
    const sq = Math.round(Math.sin(p * 2) * 1.5);
    bake('drop' + sq, () => {
    const drop = bez([78, 30 - sq], [86, 56], [112 + sq, 68], [110 + sq, 92], 16)
      .concat(bez([110 + sq, 92], [108 + sq, 130], [48 - sq, 130], [46 - sq, 92], 20), bez([46 - sq, 92], [44 - sq, 68], [70, 56], [78, 30 - sq], 16));
    poly(drop, W, 4);
    const inner = drop.map(([x, y]) => [78 + (x - 78) * 0.88, 88 + (y - 88) * 0.9]);
    poly(inner, sph(78, 92, 36, 44, 0.35, 1.15), 0);
    path(bez([56, 92], [56, 80], [66, 68], [73, 56]), 4, W);
    ell(57, 101, 2.5, 3, W, 0);
    // どくろ顔
    ell(78, 93, 17, 14, sph(78, 93, 17, 14, -0.2, 0.35), 2);
    poly([[69, 103], [87, 103], [85, 113], [71, 113]], 0.05, 2);
    for (const x of [75, 81]) path([[x, 107], [x, 113]], 1, K);
    for (const s of [-1, 1]) {
      path([[78 + s * 8 - 3, 89], [78 + s * 8 + 3, 96]], 3, K);
      path([[78 + s * 8 + 3, 89], [78 + s * 8 - 3, 96]], 3, K);
    }
    poly([[78, 97], [81, 101], [75, 101]], K, 0);
    });
    // ぽこぽこ泡
    for (const [x, y, r, k] of [[46, 116, 7, 0], [112, 118, 6, 9], [116, 66, 8, 15], [36, 66, 5, 5], [99, 46, 5, 19]]) {
      const t = mod(f + k, 24);
      const yy = y - t * 1.1;
      if (t < 18) {
        const rr = r * (0.45 + 0.55 * t / 18);
        ell(x + Math.sin(t * 0.6) * 2, yy, rr, rr, sph(x + Math.sin(t * 0.6) * 2, yy, rr, rr, -0.2, 0.7), 2);
        puff(x + Math.sin(t * 0.6) * 2 - rr / 3, yy - rr / 3, rr / 5, 0);
      } else if (t < 22) {
        for (let i = 0; i < 6; i++) {
          const a = i * TAU / 6, d = r + (t - 18) * 2;
          puff(x + Math.cos(a) * d, yy + Math.sin(a) * d, t < 20 ? 1.5 : 0.7, 1.2);
        }
      }
    }
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 24);
    g.fill(0);
    art(f, f / 24 * TAU);
    flush();
    return canvas;
  };
})();
return poison_vial_warning_mono;
},
function(){
const wooden_ferry_pier_hut_mono = (() => {
  // 桟橋の切符小屋　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    bake('hut', () => {
      // 橋脚と床板
      for (const x of [26, 52, 104, 130]) poly([[x - 4, 118], [x + 4, 118], [x + 4, 142], [x - 4, 142]], cyl(x - 4, x + 4, 0.35, 1), 2);
      path([[28, 124], [50, 138]], 2); path([[128, 124], [106, 138]], 2);
      poly([[14, 114], [142, 114], [142, 123], [14, 123]], hatch(14, 1, 0, 1, 0.3), 2);
      // 水色の板壁
      poly([[34, 60], [122, 60], [122, 113], [34, 113]], (x, y) => (mod(y, 8) < 1 ? 1 : mod(y, 8) < 2 ? 0 : 0.2 + (y < 72 ? 0.4 : 0)), 2);
      // 切符の小窓口
      poly([[44, 73], [76, 73], [76, 100], [44, 100]], W, 2);
      poly([[47, 76], [73, 76], [73, 97], [47, 97]], 0.88, 1);
      path([[60, 76], [60, 97]], 2, W); path([[47, 85], [73, 85]], 2, W);
      poly([[40, 99], [80, 99], [78, 105], [42, 105]], 0.1, 2);
      // 扉
      poly([[90, 76], [112, 76], [112, 113], [90, 113]], hatch(5, 1, 0, 1, 0.55), 2);
      path([[92, 80], [92, 110]], 1, W);
      ell(107, 96, 2, 2, W, 1);
      // 切符の看板
      poly([[86, 64], [116, 64], [116, 73], [86, 73]], W, 2);
      for (let x = 90; x < 112; x += 6) path([[x, 67], [x + 2, 67], [x + 2, 70]], 1, K);
      // 屋根
      poly([[22, 62], [40, 34], [116, 34], [134, 62]], (x, y) => {
        const row = Math.floor((y - 34) / 7);
        if (mod(y - 34, 7) < 1.2) return 1;
        if (mod(x + row * 6, 12) < 1.2) return 0.9;
        return mod(y - 34, 7) < 3 ? 0.25 : 0.6;
      }, 3);
      path([[41, 33], [115, 33]], 4, W, 2);
      path([[22, 62], [134, 62]], 4, W, 2);
      path([[78, 33], [78, 10]], 2, K, 0);
      ell(78, 10, 2.5, 2.5, W, 1.5);
    });
    // 旗
    const top = [], bot = [];
    for (let i = 0; i <= 10; i++) {
      const q = i / 10, w = Math.sin(q * 5 - p * 2) * 3.5 * q;
      top.push([80 + q * 30, 13 + w + q * 3]);
      bot.unshift([80 + q * 30, 27 + w - q * 3]);
    }
    poly(top.concat(bot), (x, y) => (mod(x - 80 - f, 12) < 4 ? 0.1 : 0.75), 2);
    // 浮き輪
    const a = Math.sin(p) * 0.3;
    const hx = 126, hy = 63;
    const [rx, ry] = turn([[hx, hy + 24]], hx, hy, a)[0];
    path([[hx, hy], turn([[hx, hy + 10]], hx, hy, a)[0]], 2, W, 1);
    fill(rx - 17, ry - 17, rx + 17, ry + 17, (x, y) => {
      const d = Math.hypot(x - rx, y - ry);
      return d <= 15 && d >= 6.5;
    }, (x, y) => (mod(Math.atan2(y - ry, x - rx) - a + 0.4, Math.PI / 2) < 0.8 ? 0.8 : (y - ry > 6 ? 0.3 : 0)), 2.5);
    // 水面
    for (let row = 0; row < 2; row++) {
      const y = 135 + row * 8;
      for (let x = 12 + row * 8 + mod(f / 3 * (row ? -1 : 1), 16); x < 134; x += 32) {
        path(bez([x, y], [x + 4, y - 4], [x + 8, y - 4], [x + 12, y], 10), 2, W, 1);
      }
    }
    twinkle(f, 48, 10, 52, 80, 5);
    twinkle(f, 48, 32, 24, 130, 5);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return wooden_ferry_pier_hut_mono;
}
]);
