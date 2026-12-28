window.pixelBatch("6541-mono",[
function(){
const silver_compass_amulet_mono = (() => {
  // 銀の羅針盤護符　12fps・48コマ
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
    bake('body', () => {
      // 鎖と吊り環
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const x = 78 + s * (9 + i * 11), y = 24 - i * 3;
          path(arc(x, y, 6.5, 3.5, 0, TAU), 2, i % 2 ? W : 0.3, 1.5);
        }
      }
      path(arc(78, 29, 9, 9, 0, TAU), 4, W, 2);
      ell(78, 90, 54, 54, sph(78, 90, 54, 54, -0.05, 0.75), 3);
      ell(78, 90, 45, 45, K, 0);
      ell(78, 90, 43, 43, sph(78, 90, 43, 43, -0.3, 0.3), 0);
      path(arc(78, 90, 37, 37, 0, TAU, 72), 1, K);
      for (let i = 0; i < 32; i++) {
        const a = i * TAU / 32;
        const r = i % 4 ? 40 : 37;
        path([[78 + Math.cos(a) * r, 90 + Math.sin(a) * r], [78 + Math.cos(a) * 43, 90 + Math.sin(a) * 43]], 1, K);
      }
      // 八芒星
      for (const [n, len, off] of [[4, 24, TAU / 8], [4, 35, 0]]) {
        for (let i = 0; i < n; i++) {
          const a = i * TAU / 4 + off - TAU / 4;
          const tip = [78 + Math.cos(a) * len, 90 + Math.sin(a) * len];
          for (const s of [-1, 1]) {
            const side = [78 + Math.cos(a + s * TAU / 8) * 10, 90 + Math.sin(a + s * TAU / 8) * 10];
            poly([[78, 90], side, tip], s < 0 ? 0.9 : 0.05, 1);
          }
        }
      }
      // 外周の打ち出し
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + TAU / 16;
        ell(78 + Math.cos(a) * 49.5, 90 + Math.sin(a) * 49.5, 2.2, 2.2, 0, 1.5);
      }
      path(arc(78, 90, 50, 50, 3.3, 4.4), 2, W);
    });
    // 青い針
    let a = 0.62;
    if (f >= 10 && f < 28) {
      const q = (f - 10) / 18;
      a += TAU * q * q * (3 - 2 * q);
    } else if (f >= 28) a += Math.sin((f - 28) * 0.85) * 0.55 * Math.exp(-(f - 28) / 6);
    const N0 = turn([[78, 55], [86, 90], [78, 96], [70, 90]], 78, 90, a);
    poly(N0, hatch(3, 1, 1, 2, 0.55), 2.5);
    path([N0[0], turn([[78, 90]], 78, 90, a)[0]], 1, W);
    poly(turn([[78, 120], [70, 90], [78, 84], [86, 90]], 78, 90, a), 0.1, 2.5);
    ell(78, 90, 7, 7, sph(78, 90, 7, 7, 0, 0.8), 2);
    ell(76, 88, 2, 2, W, 0);
    // 星光
    twinkle(f, 48, 28, 111, 55, 11, 12);
    twinkle(f, 48, 2, 39, 108, 8);
    twinkle(f, 48, 16, 128, 122, 6);
    twinkle(f, 48, 38, 30, 52, 7);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return silver_compass_amulet_mono;
},
function(){
const opening_pine_cone_mono = (() => {
  // 鱗が開く松ぼっくり　12fps・48コマ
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
    const open = Math.round((1 - Math.cos(p)) * 3) / 6;
    path(bez([78, 34], [78, 24], [82, 18], [91, 15]), 7, hatch(3, 1, 1, 1, 0.3), 2.5);
    ell(91, 15, 4, 4.5, sph(91, 15, 4, 4.5, 0, 0.7), 2);
    bake('cone' + open, () => {
    // 芯
    ell(78, 84, 32 + open * 2, 52, 0.95, 3);
    // 翼のある種
    if (open > 0.15) {
      for (const [x, y, s] of [[45, 62, -1], [113, 80, 1], [42, 100, -1]]) {
        const k = open * 9;
        ell(x + s * (k + 4), y - 3, 10, 4.5, hatch(3, 1, -s, 1), 2, -s * 0.5);
        ell(x + s * k, y, 4.5, 3.5, sph(x + s * k, y, 4.5, 3.5, 0, 0.6), 2, -s * 0.5);
      }
    }
    const scale = (x, y, w, h, tilt) => {
      const pts = turn([[x - w * 0.45, y - h * 0.55], [x + w * 0.45, y - h * 0.55], [x + w, y + h * 0.05], [x + w * 0.62, y + h * 0.55], [x, y + h * 0.85], [x - w * 0.62, y + h * 0.55], [x - w, y + h * 0.05]], x, y, tilt);
      const lit = clamp((x - 50) / 60) * 0.3;
      poly(pts, (a, b) => {
        const v = (b - y) / h - (a - x) / w * Math.sin(tilt) * 0.4;
        if (v < -0.2) return 0.95;
        if (v < 0.25) return 0.6 + lit;
        return 0.2 + lit;
      }, 2);
      // 先端の盛り上がり
      const tip = turn([[x - w * 0.55, y + h * 0.3], [x, y + h * 0.45], [x + w * 0.55, y + h * 0.3]], x, y, tilt);
      path(tip, 2, K);
      path(tip.map(q => [q[0], q[1] - 2]), 1, W);
      const nub = turn([[x, y + h * 0.62]], x, y, tilt)[0];
      ell(nub[0], nub[1], 2, 1.6, W, 1);
    };
    // 下の段から重ねる
    const rows = [[128, 2, 12], [115, 3, 14], [101, 4, 15], [86, 3, 16], [71, 4, 13], [56, 3, 13], [43, 2, 11]];
    rows.forEach(([y, n, w], r) => {
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0 : i / (n - 1) * 2 - 1;
        const spread = (n === 4 ? 33 : n === 3 ? 27 : 13) * (r === 1 ? 0.95 : r === 5 ? 0.82 : 1);
        const x = 78 + u * (spread + open * 7);
        const yy = y + Math.abs(u) * -3 + open * (y - 84) * 0.04;
        scale(x, yy, w, 13, -u * (0.35 + open * 0.25));
      }
    });
    scale(78, 33, 9, 10, 0);
    });
    for (let i = 0; i < 4; i++) {
      const t = mod(f + i * 12, 48) / 48;
      if (t < 0.5) puff((i % 2 ? 123 : 32) + Math.sin(t * 9) * 3, 44 + i * 16 + t * 44, t < 0.35 ? 1.5 : 0.8, 1);
    }
    twinkle(f, 48, 18, 120, 40, 7);
    twinkle(f, 48, 36, 33, 126, 6);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return opening_pine_cone_mono;
},
function(){
const wooden_butter_paddle_mono = (() => {
  // 溝入りバターへら　12fps・48コマ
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
    const sway = Math.sin(p) * 0.05;
    const gloss = mod(f * 4, 192) - 40;
    for (const s of [-1, 1]) {
      const px = 78 + s * 23, py = 136;
      const a = s * 0.14 + sway;
      const c = Math.cos(a), sn = Math.sin(a);
      const local = (x, y) => [(x - px) * c + (y - py) * sn, (y - py) * c - (x - px) * sn];
      const world = pts => turn(pts.map(([x, y]) => [px + x, py + y]), px, py, a);
      const blade = world([[-19, -112], [-14, -119], [14, -119], [19, -112], [20, -62], [17, -52], [7, -44], [6, -8], [9, -3], [6, 3], [-6, 3], [-9, -3], [-6, -8], [-7, -44], [-17, -52], [-20, -62]]);
      poly(blade, (x, y) => {
        const [u, v] = local(x, y);
        const light = Math.abs(u + v * 0.7 - (gloss - 70) * 1.2) < 8 || Math.abs(u + v * 0.7 - (gloss - 56) * 1.2) < 2;
        if (v < -52 && v > -112 && Math.abs(u) < 16) {
          const m = mod(u + 2.5, 6);
          if (m < 1.3) return 1;
          if (m < 2.6) return 0;
          return light ? 0 : 0.2 + clamp((u + 10) / 34) * 0.4;
        }
        const grain = mod(u * 1.4 + Math.sin(v * 0.07 + s) * 4, 8) < 1.1 ? 0.55 : 0;
        return light ? 0 : clamp(0.1 + grain + clamp((u - 2) / 20) * 0.4);
      }, 3);
      path(world([[-16, -112], [-17, -64]]), 2, W);
      path(world([[-4, -42], [-4, -12]]), 2, W);
      path(world([[-16, -49], [-6, -44], [6, -44], [16, -49]]), 1, K);
      const hole = world([[0, -4]])[0];
      ell(hole[0], hole[1], 3, 3, K, 0);
      ell(hole[0], hole[1], 1.5, 1.5, W, 0);
    }
    // 丸めたバター
    const by = 40 + Math.round(Math.sin(p * 2) * 2);
    ell(78, by, 12, 10, sph(78, by, 12, 10, -0.1, 0.55), 2.5);
    const curl = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30 * TAU * 1.6 + 1;
      const r = 8 * (1 - i / 36);
      curl.push([78 + Math.cos(t) * r, by + Math.sin(t) * r * 0.8]);
    }
    path(curl, 1, K);
    twinkle(f, 48, 8, 40, 30, 8);
    twinkle(f, 48, 26, 119, 44, 7);
    twinkle(f, 48, 38, 78, 17, 6);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return wooden_butter_paddle_mono;
},
function(){
const moss_shell_hermit_mono = (() => {
  // 苔貝の森ヤドカリ　12fps・24コマ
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
    const rock = Math.sin(p) * 0.07;
    const bob = Math.round(Math.abs(Math.sin(p)) * 2);
    // 地面の小石(歩みに合わせて流れる)
    path([[16, 140], [140, 140]], 1, K);
    for (let i = 0; i < 8; i++) {
      const x = 18 + mod(i * 17 + f * 17 / 12, 119);
      ell(x, 141, 2 + (i % 3), 1.5, 0.5, 1);
    }
    const leg = (hx, hy, fx, ph, t) => {
      const s = Math.sin(p * 2 + ph);
      const foot = [fx + Math.cos(p * 2 + ph) * 5, 136 - Math.max(0, s) * 7];
      const knee = [(hx + foot[0]) / 2 - 7, hy - 4 - Math.max(0, s) * 3];
      cap(hx, hy, knee[0], knee[1], 5.5, 4.5, t, 2);
      cap(knee[0], knee[1], foot[0], foot[1], 4.5, 1.2, t, 2);
    };
    leg(62, 115, 46, Math.PI, 0.8);
    leg(76, 118, 74, 0, 0.8);
    // 殻
    const sx = 96, sy = 80 - bob;
    const T = pts => turn(pts, sx, 118, rock);
    const [cx, cy] = T([[sx, sy]])[0];
    ell(cx, cy, 42, 39, sph(cx, cy, 42, 39, 0, 0.8), 3);
    const sp = [];
    for (let i = 0; i <= 70; i++) {
      const t = i / 70 * TAU * 2.2 + 2.4;
      const r = 40 * (1 - i / 82);
      sp.push([cx + 6 * (i / 70) + Math.cos(t) * r, cy - 2 + Math.sin(t) * r * 0.9]);
    }
    path(sp, 3, K);
    path(sp.map(q => [q[0] + 2, q[1] + 3]).slice(0, 60), 1, W);
    // 苔
    const moss = [[-30, -24, 9], [-18, -34, 11], [-2, -39, 12], [15, -36, 11], [29, -26, 10], [37, -12, 8], [-9, -29, 9], [8, -27, 8], [22, -18, 6], [-36, -12, 6]];
    for (const [dx, dy, r] of moss) {
      const [mx, my] = T([[sx + dx, sy + dy]])[0];
      const shade = sph(mx, my, r, r * 0.8, 0.15, 0.9);
      ell(mx, my, r, r * 0.8, (x, y) => {
        const l = shade(x, y);
        return hash(Math.round(x - mx) >> 1, Math.round(y - my) >> 1) > 0.72 ? (l > 0.5 ? 0.1 : 0.9) : l;
      }, 1.5);
    }
    // 小さなきのこ
    for (const [dx, dy, r] of [[2, -50, 7], [20, -46, 5]]) {
      const [mx, my] = T([[sx + dx, sy + dy]])[0];
      path([[mx, my + 8], [mx, my]], 3, W, 1.5);
      poly([[mx - r - 1, my + 1], [mx - r * 0.6, my - r * 0.8], [mx, my - r], [mx + r * 0.6, my - r * 0.8], [mx + r + 1, my + 1]], sph(mx, my - 2, r + 2, r, 0, 0.7), 2);
      ell(mx - 2, my - r * 0.5, 1.5, 1.2, W, 0);
    }
    // 体と顔
    const hy = 104 - bob;
    ell(58, hy + 8, 20, 16, sph(58, hy + 8, 20, 16, 0.15, 0.85), 2.5);
    path(arc(58, hy + 12, 13, 8, 0.4, 2.4), 1, K);
    for (const [ex, ey, k] of [[43, 72, 0], [63, 68, 1.3]]) {
      const x = ex + Math.sin(p + k) * 2, y = ey - bob;
      path([[ex + 7, hy + 2], [x, y + 5]], 4, 0.3, 2);
      ell(x, y, 8, 8.5, W, 2.5);
      if (f === 14 || f === 15) path([[x - 5, y], [x, y + 2], [x + 4, y]], 2);
      else { ell(x - 1.5, y + 0.5, 4.5, 5, K, 0); ell(x - 3, y - 2, 1.8, 1.8, W, 0); }
    }
    path(bez([42, hy - 2], [30, hy - 24], [22, hy - 28], [18, hy - 40]), 1, K);
    leg(52, 118, 32, 0, 0.55);
    leg(72, 122, 90, Math.PI, 0.55);
    // はさみ
    const claw = (x, y, s, ph) => {
      const gap = 3 + Math.max(0, Math.sin(p * 2 + ph)) * 4;
      cap(x + 18 * s, y - 4, x + 6, y, 5 * s, 7 * s, hatch(3, 1, 1, 1, 0.3), 2);
      poly([[x + 8 * s, y - 9 * s], [x - 6 * s, y - 13 * s], [x - 19 * s, y - 6 * s], [x - 22 * s, y - gap], [x - 7 * s, y - 2], [x - 2 * s, y + 1], [x - 17 * s, y + gap], [x - 13 * s, y + 9 * s + gap * 0.4], [x, y + 12 * s], [x + 10 * s, y + 6 * s]], sph(x - 5 * s, y - 2, 18 * s, 14 * s, 0.2, 0.9), 2.5);
      path([[x - 14 * s, y - 7 * s], [x - 4 * s, y - 10 * s], [x + 4 * s, y - 7 * s]], 2, W);
      for (let i = 0; i < 3; i++) set(Math.round(x - 16 * s + i * 4 * s), Math.round(y - gap + 1 + i * 0.5), 2);
    };
    claw(34, 120 - bob, 1, 0);
    claw(75, 127 - bob, 0.72, Math.PI);
    twinkle(f, 24, 4, 130, 34, 7);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 24);
    g.fill(0);
    art(f, f / 24 * TAU);
    flush();
    return canvas;
  };
})();
return moss_shell_hermit_mono;
},
function(){
const glassblower_artisan_mono = (() => {
  // 吹き竿のガラス職人　12fps・48コマ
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
    const puffing = (1 - Math.cos(p)) / 2;
    const gr = 15 + puffing * 7;
    const bx = 115, by = 96;
    bake('person', () => {
      // 脚と靴
      cap(37, 112, 32, 135, 9, 7, 0.75, 2.5);
      cap(56, 112, 63, 135, 9, 7, 0.6, 2.5);
      ell(34, 139, 12, 6, 0.9, 2);
      ell(68, 139, 12, 6, 0.9, 2);
      // 胴とエプロン
      poly([[28, 66], [40, 58], [58, 60], [68, 72], [66, 116], [28, 116]], hatch(4, 1, 1, 1, 0.15), 3);
      poly([[38, 76], [64, 76], [68, 126], [30, 126]], lin(34, 0, 68, 0, 0.2, 0.7), 2);
      path([[42, 76], [36, 62]], 3, K); path([[61, 76], [58, 62]], 3, K);
      poly([[40, 96], [58, 96], [57, 108], [42, 108]], 0.45, 1.5);
      path([[31, 90], [66, 90]], 2, K);
      // 頭
      ell(46, 38, 19, 20, sph(46, 38, 19, 20, -0.1, 0.45), 3);
      // 髪と帽子
      poly([[26, 38], [27, 22], [38, 14], [56, 14], [66, 24], [66, 30], [52, 27], [40, 28], [34, 36], [34, 50], [28, 48]], (x, y) => (mod(x + y * 2, 5) < 2 ? 0.5 : 1), 2);
      path(bez([32, 24], [38, 18], [48, 17], [56, 19]), 1, W);
      // 保護眼鏡
      path([[28, 36], [66, 34]], 4, K);
      for (const [x, r] of [[50, 7], [63, 5.5]]) {
        ell(x, 35, r, 6.5, W, 2);
        ell(x, 35, r - 2, 4.5, lin(x - 4, 31, x + 4, 40, 0, 0.7), 1);
        path([[x - 2, 33], [x, 31]], 1, W);
      }
      ell(35, 42, 3.5, 5, 0.15, 1.5);
    });
    // ふくらむ頬と口
    ell(55, 49, 4 + puffing * 4, 4 + puffing * 3, sph(55, 49, 8, 7, 0, 0.5), 1.5);
    path([[58, 39], [65, 45], [61, 47]], 2, K);
    // 奥の腕
    path([[52, 70], [78, 80], [84, 70]], 8, 0.7, 2.5);
    // 吹き竿
    const tipX = bx - 6, tipY = by - 4;
    path([[62, 54], [tipX, tipY]], 7, W, 2.5);
    const dx = tipX - 62, dy = tipY - 54, len = Math.hypot(dx, dy);
    for (let k = mod(f, 8); k < len - 6; k += 8) {
      const x = 62 + dx * k / len, y = 54 + dy * k / len;
      path([[x + 1, y - 3], [x + 4, y + 3]], 1, K);
    }
    path([[62, 54], [68, 58]], 9, K);
    // 手前の腕と手
    path([[40, 70], [50, 92], [76, 76]], 11, hatch(4, 1, 1, 1, 0.1), 2.5);
    ell(78, 70, 6, 6, sph(78, 70, 6, 6, 0, 0.5), 2);
    ell(84, 74, 7, 6.5, sph(84, 74, 7, 6.5, -0.1, 0.55), 2);
    path([[81, 70], [86, 76]], 1, K);
    // 熱いガラス
    ell(bx, by, gr + 9, gr + 9, (x, y) => ((x + y * 3 + f) % 6 === 0 && Math.hypot(x - bx, y - by) > gr + 3 ? 1 : null), 0);
    ell(bx, by, gr, gr * 0.95, (x, y) => {
      const u = (x - bx) / gr, v = (y - by) / gr, d = Math.hypot(u, v);
      const swirl = mod(Math.atan2(v, u) * 3 + d * 6 - p * 4, TAU);
      if (d < 0.35) return 0;
      if (swirl < 1.5) return 0.08;
      return clamp(0.12 + (d - 0.35) * 1.15);
    }, 3);
    ell(bx - gr * 0.4, by - gr * 0.45, 3.5, 2.5, W, 0, -0.6);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + p / 4;
      const r0 = gr + 6 + (mod(f + i * 3, 12) / 3);
      const x = bx + Math.cos(a) * r0, y = by + Math.sin(a) * r0;
      if (Math.cos(a) > -0.75 || Math.sin(a) > -0.3) path([[x, y], [bx + Math.cos(a) * (r0 + 4), by + Math.sin(a) * (r0 + 4)]], 2, W, 1);
    }
    for (let i = 0; i < 4; i++) {
      const t = mod(f + i * 12, 24) / 24;
      puff(bx - 14 + i * 9 + Math.sin(t * 6) * 3, by - gr - 6 - t * 22, t < 0.6 ? 1.5 : 0.7, 1);
    }
    twinkle(f, 48, 22, 130, 40, 7);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return glassblower_artisan_mono;
},
function(){
const notification_mute_bell_mono = (() => {
  // 通知オフの鐘　12fps・48コマ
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
    const t = (f + 30) % 48;
    const s = t >= 18 && t < 30 ? Math.sin((t - 18) * Math.PI / 3) * 0.17 * (1 - (t - 18) / 12) : 0;
    const T = pts => turn(pts, 78, 28, s);
    const cl = turn([[78, 126]], 78, 28, s * 1.8)[0];
    ell(cl[0], cl[1], 13, 13, sph(cl[0], cl[1], 13, 13, 0.1, 0.9), 3);
    const shape = bez([78, 32], [46, 32], [42, 58], [41, 82], 14)
      .concat(bez([41, 82], [39, 102], [32, 106], [22, 114], 10), [[22, 122], [134, 122], [134, 114]], bez([134, 114], [124, 106], [117, 102], [115, 82], 10), bez([115, 82], [114, 58], [110, 32], [78, 32], 14));
    const c = Math.cos(s), sn = Math.sin(s);
    const bell = () => {
    poly(T(shape), (x, y) => {
      const u = (x - 78) * c + (y - 28) * sn;
      const k = u / 50;
      if (k > -0.55 && k < -0.35) return 0;
      if (k > 0.45 && k < 0.58) return 0.15;
      return clamp(Math.abs(k + 0.25) * 0.75 - 0.05);
    }, 3);
    path(T(bez([54, 80], [54, 54], [62, 45], [72, 42])), 4, W);
    path(T([[27, 113], [129, 113]]), 2, K);
    path(T([[30, 118], [100, 118]]), 2, W);
    const knob = T([[78, 25]])[0];
    ell(knob[0], knob[1], 10, 9, sph(knob[0], knob[1], 10, 9, 0, 0.8), 3);
    };
    if (s === 0) bake('bell', bell); else bell();
    // 斜線
    const head = t < 8 ? 0 : t < 16 ? 1 - Math.pow(1 - (t - 8) / 8, 2) : 1;
    const tail = t < 42 ? 0 : (t - 41) / 6;
    if (head > tail) {
      const at = q => [24 + q * 108, 20 + q * 118];
      path([at(tail), at(head)], 11, W, 3);
      if (head - tail > 0.04) path([at(tail + 0.015), at(head - 0.015)], 6, hatch(4, 1, -1, 3, 0.5));
      if (t >= 8 && t < 16) spark(at(head)[0] + 3, at(head)[1] + 2, 7);
    }
    // 震え
    if (t >= 18 && t < 28) {
      for (const d of [-1, 1]) {
        const k = (t - 18) * 0.5;
        path(arc(78, 76, 52 + k, 52, d < 0 ? 2.85 : -0.3, d < 0 ? 3.45 : 0.3), 2, W, 1);
        path(arc(78, 76, 61 + k, 60, d < 0 ? 2.95 : -0.2, d < 0 ? 3.35 : 0.2), 2, W, 1);
      }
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
return notification_mute_bell_mono;
},
function(){
const floating_sea_angel_mono = (() => {
  // 羽ばたく海の妖精　12fps・24コマ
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
    const y = Math.round(Math.sin(p) * 4);
    const flap = Math.sin(p * 2);
    const sway = Math.sin(p + 1) * 5;
    // 翼足
    for (const s of [-1, 1]) {
      const a = s * (flap * 0.55 - 0.12);
      const base = [78 + s * 19, 68 + y];
      const wing = turn([[0, -6], [14, -17], [32, -22], [48, -15], [50, -3], [39, 7], [20, 10], [0, 7]].map(([u, v]) => [base[0] + u * s * 0.9, base[1] + v]), base[0], base[1], a);
      poly(wing, (x, yy) => {
        const d = Math.hypot(x - base[0], yy - base[1]);
        return d < 16 ? 0.3 : d > 38 ? 0.15 : (hash(x, yy) > 0.94 ? 0.6 : 0);
      }, 2.5);
      for (const k of [1, 3, 5]) path([base, [base[0] + (wing[k + 0][0] - base[0]) * 0.8, base[1] + (wing[k][1] - base[1]) * 0.8]], 1, hatch(3, 1, 1, 2));
    }
    // 体
    const body = bez([78, 40 + y], [112, 44 + y], [104, 96 + y], [90, 116 + y], 16)
      .concat(bez([90, 116 + y], [84, 126 + y], [82 + sway, 132 + y], [78 + sway, 141 + y], 10), bez([78 + sway, 141 + y], [74 + sway, 130 + y], [72, 126 + y], [66, 116 + y], 10), bez([66, 116 + y], [52, 96 + y], [44, 44 + y], [78, 40 + y], 16));
    // 頭と角
    for (const s of [-1, 1]) {
      const tip = [78 + s * (17 + flap * 1.5), 17 + y];
      cap(78 + s * 8, 34 + y, tip[0], tip[1], 6.5, 3, sph(78 + s * 11, 26 + y, 9, 12, 0, 0.6), 2.5);
      ell(tip[0], tip[1], 3, 3, 0.55, 1.5);
    }
    poly(body, (x, yy) => {
      const u = (x - 78) / 28;
      const edge = Math.abs(u);
      if (yy - y > 119) return 0.5 + clamp((yy - y - 119) / 30) * 0.3;
      return edge > 0.7 ? (u > 0 ? 0.45 : 0.22) : (hash(x, yy - y) > 0.96 ? 0.55 : 0);
    }, 3);
    ell(78, 42 + y, 20, 17, sph(78, 42 + y, 20, 17, -0.2, 0.4), 2.5);
    // 透ける内臓の核
    const beat = Math.max(0, Math.sin(p * 2)) * 1.5;
    ell(78, 77 + y, 12 + beat, 18 + beat, sph(78, 77 + y, 12, 18, 0.3, 1.05), 1.5);
    ell(74, 70 + y, 3, 5, W, 0, 0.5);
    ell(79, 99 + y, 7, 9, hatch(3, 1, 1, 1, 0.3), 1.5);
    path([[78, 58 + y], [78, 61 + y]], 3, K);
    path(bez([64, 62 + y], [58, 78 + y], [64, 98 + y], [72, 112 + y]), 3, W);
    path(bez([95, 66 + y], [97, 82 + y], [90, 100 + y], [84, 110 + y]), 1, K);
    // 顔
    for (const s of [-1, 1]) {
      ell(78 + s * 8, 42 + y, 3, 4, K, 0);
      set(77 + s * 8, 40 + y, 2); set(76 + s * 8, 40 + y, 2); set(77 + s * 8, 41 + y, 2);
      ell(78 + s * 13, 49 + y, 3, 1.8, hatch(3, 1, -1, 1), 0);
    }
    path(arc(78, 49 + y, 3, 2.5, 0.2, 2.9), 1, K);
    // 泡
    for (const [x, r, k] of [[28, 4, 0], [40, 2.5, 11], [122, 3, 6], [132, 4.5, 17], [112, 2, 2]]) {
      const t = mod(f + k, 24);
      const yy = 138 - t * 2.2 - (r > 3 ? 0 : 6);
      const xx = x + Math.sin(t * TAU / 12 + k) * 2;
      path(arc(xx, yy, r, r, 0, TAU, 16), 2, W, 1);
    }
    twinkle(f, 24, 2, 33, 30, 6);
    twinkle(f, 24, 14, 124, 108, 6);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 24);
    g.fill(0);
    art(f, f / 24 * TAU);
    flush();
    return canvas;
  };
})();
return floating_sea_angel_mono;
},
function(){
const roasted_chestnut_bag_mono = (() => {
  // 紙袋の焼き栗　12fps・48コマ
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
    const nut = (x, y, r, a, cracked) => {
      const pts = turn(bez([x, y - r * 1.15], [x + r * 0.5, y - r * 0.75], [x + r * 1.2, y - r * 0.55], [x + r * 1.1, y + r * 0.2], 10)
        .concat(bez([x + r * 1.1, y + r * 0.2], [x + r, y + r], [x - r, y + r], [x - r * 1.1, y + r * 0.2], 16), bez([x - r * 1.1, y + r * 0.2], [x - r * 1.2, y - r * 0.55], [x - r * 0.5, y - r * 0.75], [x, y - r * 1.15], 10)), x, y, a);
      poly(pts, sph(x, y, r * 1.15, r * 1.1, 0.4, 1.15), 3);
      const T = q => turn(q.map(([u, v]) => [x + u * r, y + v * r]), x, y, a);
      // ざらついた座
      poly(T([[-0.85, 0.45], [-0.3, 0.32], [0.3, 0.32], [0.85, 0.45], [0.45, 0.72], [-0.45, 0.72]]), hatch(3, 1, 1, 1, 0.1), 1);
      path(T([[-0.75, -0.05], [-0.6, -0.4], [-0.3, -0.62]]), 3, W);
      if (cracked) {
        poly(T([[-0.45, -0.3], [-0.1, -0.42], [0.2, -0.62], [0.42, -0.3], [0.75, -0.18], [0.45, 0.04], [0.2, 0.2], [-0.05, -0.02]]), sph(x + r * 0.2, y - r * 0.3, r * 0.7, r * 0.6, -0.2, 0.4), 2);
        path(T([[-0.2, -0.22], [0.15, -0.16], [0.45, -0.18]]), 1, K);
      }
    };
    const j = Math.round(Math.sin(p * 2) * 1);
    bake('back', () => {
      poly([[34, 72], [42, 62], [50, 70], [58, 58], [68, 68], [78, 56], [88, 68], [98, 58], [106, 70], [116, 62], [122, 72], [116, 90], [40, 90]], 0.75, 3);
    });
    nut(56, 67 - j, 16, -0.3, true);
    nut(98, 66 + j, 16, 0.28, true);
    nut(78, 58, 17, 0.05, true);
    bake('bag', () => {
      const front = [[30, 72], [39, 80], [48, 73], [58, 82], [68, 74], [78, 83], [88, 74], [98, 82], [108, 73], [117, 80], [126, 72], [106, 112], [80, 143], [75, 143], [50, 112]];
      poly(front, (x, y) => {
        const fold = x > 78 + (143 - y) * 0.32;
        const base = fold ? 0.55 : 0.25 + clamp((60 - x) / 40) * -0.1;
        return hash(x * 3, y) > 0.9 ? base + 0.3 : base;
      }, 3);
      path([[36, 82], [76, 140]], 2, W);
      path([[104, 92], [79, 141]], 1, K);
      path([[52, 84], [62, 100]], 1, K);
      // 栗の印
      ell(77, 104, 17, 16, W, 2.5);
      path(arc(77, 104, 14, 13, 0, TAU), 1, K);
      const mark = bez([77, 94], [82, 99], [90, 101], [86, 110], 8).concat(bez([86, 110], [82, 115], [72, 115], [68, 110], 8), bez([68, 110], [64, 101], [72, 99], [77, 94], 8));
      poly(mark, 0.85, 1);
      path([[70, 109], [84, 109]], 2, W);
    });
    nut(120, 130, 13, 0.15, true);
    steam(46, 45, 30, f, 0, 4);
    steam(78, 34, 22, f, 1.4, 4);
    steam(111, 45, 30, f, 2.8, 4);
    twinkle(f, 48, 12, 29, 124, 6);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return roasted_chestnut_bag_mono;
},
function(){
const cupped_blowing_lips_mono = (() => {
  // 息を吹く唇　12fps・48コマ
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
    const k = (1 - Math.cos(p * 2)) / 2;
    const cx = 52 + Math.round(k * 3), cy = 78;
    const rx = 38 - k * 4;
    // 上唇(山が二つ)と厚い下唇
    const up = bez([cx - rx, cy], [cx - rx + 12, cy - 10], [cx - 24, cy - 36], [cx - 10, cy - 34], 16)
      .concat(bez([cx - 10, cy - 34], [cx - 4, cy - 33], [cx - 2, cy - 24], [cx + 3, cy - 24], 8), bez([cx + 3, cy - 24], [cx + 8, cy - 24], [cx + 10, cy - 33], [cx + 16, cy - 34], 8), bez([cx + 16, cy - 34], [cx + 30, cy - 36], [cx + rx - 12, cy - 10], [cx + rx, cy], 16), bez([cx + rx, cy], [cx + 18, cy + 6], [cx - 12, cy + 6], [cx - rx, cy], 16));
    const low = bez([cx - rx, cy], [cx - 14, cy - 5], [cx + 20, cy - 5], [cx + rx, cy], 14)
      .concat(bez([cx + rx, cy], [cx + rx - 6, cy + 24], [cx + 22, cy + 43], [cx + 3, cy + 43], 16), bez([cx + 3, cy + 43], [cx - 16, cy + 43], [cx - rx + 6, cy + 24], [cx - rx, cy], 16));
    poly(low, (x, y) => {
      const u = (x - cx) / 36, v = (y - cy - 20) / 24;
      return clamp(0.4 + u * 0.28 + v * 0.42);
    }, 3);
    poly(up, (x, y) => {
      const u = (x - cx) / 36, v = (y - cy + 16) / 20;
      return clamp(0.68 + u * 0.22 + v * 0.22);
    }, 3);
    path(bez([cx - rx + 2, cy], [cx - 18, cy + 5], [cx - 12, cy], [cx - 4, cy], 10), 3, K);
    path(bez([cx + 10, cy], [cx + 18, cy], [cx + 24, cy + 5], [cx + rx - 2, cy], 10), 3, K);
    // すぼめた口
    const or = 8 + k * 3;
    ell(cx + 3, cy, or, or * 0.85, K, 2);
    path(arc(cx + 3, cy, or + 5, or + 4, 3.5, 4.3), 2, W);
    path(arc(cx + 3, cy, or + 5, or + 4, 0.7, 2.4), 2, W);
    // 縦じわとつや
    for (const [a, b] of [[[-23, -14], [-14, -9]], [[-12, -24], [-7, -15]], [[20, -24], [15, -15]], [[28, -13], [20, -8]], [[-22, 17], [-13, 10]], [[-6, 29], [-2, 16]], [[14, 28], [10, 16]], [[28, 16], [19, 10]]]) {
      path([[cx + a[0], cy + a[1]], [cx + b[0], cy + b[1]]], 1, K);
    }
    path(bez([cx - 27, cy - 12], [cx - 22, cy - 25], [cx - 16, cy - 30], [cx - 9, cy - 29]), 3, W);
    path(bez([cx - 14, cy + 32], [cx - 6, cy + 38], [cx + 8, cy + 38], [cx + 18, cy + 32]), 5, W);
    ell(cx + 24, cy + 27, 2.5, 2.5, W, 0);
    // 息の渦
    for (let i = 0; i < 4; i++) {
      const t = mod(f + i * 12, 48) / 48;
      const x = cx + 12 + t * 76, y = cy + Math.sin(t * 5 + i * Math.PI) * 20 * t;
      const size = 3 + Math.sin(Math.min(1, t * 1.1) * Math.PI) * 14;
      if (t > 0.9) { puff(x, y - 6, 1.5, 1); puff(x + 4, y + 5, 1, 1); continue; }
      const sp = [];
      const dir = i % 2 ? 1 : -1;
      for (let j = 0; j <= 30; j++) {
        const q = j / 30;
        const a = Math.PI + dir * q * TAU * 1.35;
        const r = size * (1 - q * 0.72);
        sp.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
      path(sp, t < 0.7 ? 3 : 2, W, t < 0.7 ? 1.5 : 1);
    }
    for (const [dy, s] of [[-7, -1], [0, 0], [7, 1]]) {
      const x0 = cx + 42 + mod(f, 12);
      path([[x0, cy + dy + s * mod(f, 12) * 0.4], [x0 + 7, cy + dy + s * (mod(f, 12) + 7) * 0.4]], 2, W, 1);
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
return cupped_blowing_lips_mono;
},
function(){
const portable_uv_wand_mono = (() => {
  // 携帯紫外線除菌棒　12fps・48コマ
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
    const hy = 34 + Math.round(Math.sin(p) * 2);
    // 光の帯
    const half = y => 35 + (y - hy) * 0.2;
    for (let y = hy + 13; y <= 130; y++) {
      const h = half(y);
      for (let x = Math.ceil(66 - h); x <= 66 + h; x++) {
        const u = Math.abs(x - 66) / h;
        const wave = (y - f * 2 - u * u * 8 + 480) % 16;
        const dark = wave < 2 ? ((x + y) & 1) : u > 0.86 ? (x + y) % 3 === 0 : (x % 4 === 0 && (y - f + 480) % 4 === 0);
        set(x, y, dark ? 1 : 2);
      }
    }
    for (const s of [-1, 1]) {
      for (let y = hy + 16 + mod(f, 8); y < 126; y += 8) path([[66 + s * half(y), y], [66 + s * half(y + 4), y + 4]], 2, K);
    }
    bake('floor', () => { ell(66, 133, 52, 8, lin(14, 0, 118, 0, 0.3, 0.6), 2); ell(66, 132, 40, 5, W, 0); });
    // 菌(光で弾けて消える)
    [[44, 112, 9, 0], [86, 104, 8, 16], [64, 120, 7, 32]].forEach(([x, y, r, k]) => {
      const t = mod(f + k, 48);
      const wob = Math.sin(t * TAU / 12) * 2;
      if (t < 30) {
        const rr = t < 5 ? r * t / 5 : r;
        for (let i = 0; i < 8; i++) {
          const a = i * TAU / 8 + t * 0.08;
          path([[x + wob, y], [x + wob + Math.cos(a) * (rr + 4), y + Math.sin(a) * (rr + 4)]], 2, K);
          puff(x + wob + Math.cos(a) * (rr + 4), y + Math.sin(a) * (rr + 4), 0.5, 1);
        }
        ell(x + wob, y, rr, rr, sph(x + wob, y, r, r, 0.2, 0.85), 2);
        for (const s of [-1, 1]) { ell(x + wob + s * 3, y - 1, 2, 2, W, 0); set(Math.round(x + wob + s * 3), Math.round(y - 1), 1); }
        path([[x + wob - 2, y + 4], [x + wob + 2, y + 3]], 1, W);
      } else if (t < 40) {
        const d = r + (t - 30) * 1.3;
        for (let i = 0; i < 6; i++) {
          const a = i * TAU / 6;
          puff(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, t < 35 ? 1.6 : 0.7, 1);
        }
        spark(x, y, 9 - (t - 30));
      }
    });
    // 持ち手
    cap(111, hy + 2, 133, hy + 74, 10, 10, (x, y) => {
      const d = ((x - 111) * 72 - (y - hy - 2) * 22) / 75.3;
      return d < -5 ? 0.5 : d < -2 ? 0 : d < 5 ? 0.08 : 0.4;
    }, 3);
    path([[121, hy + 37], [125, hy + 51]], 6, hatch(3, 1, 0, 2, 0.6), 1.5);
    ell(118, hy + 25, 3.5, 3.5, W, 2);
    path([[129, hy + 66], [137, hy + 63]], 2, K);
    // 照射ヘッド
    cap(29, hy, 108, hy, 13, 13, (x, y) => (y < hy - 8 ? 0.1 : y < hy - 4 ? 0 : y > hy + 6 ? 0.45 : y > hy + 3 ? 0.15 : 0), 3);
    path([[34, hy - 3], [96, hy - 3]], 5, hatch(3, 1, 1, 2, 0.5), 1);
    path([[28, hy + 9], [104, hy + 9]], 7, K);
    path([[30, hy + 9], [102, hy + 9]], 3, W);
    for (let x = 32 + mod(f, 8); x < 102; x += 8) path([[x, hy + 8], [x, hy + 10]], 2, K);
    ell(112, hy + 1, 9, 9, sph(112, hy + 1, 9, 9, 0, 0.75), 2.5);
    ell(112, hy + 1, 3, 3, K, 0);
    set(111, hy, 2);
    twinkle(f, 48, 6, 24, hy + 34, 8);
    twinkle(f, 48, 24, 106, hy + 56, 7);
    twinkle(f, 24, 14, 52, 16, 6);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return portable_uv_wand_mono;
}
]);
