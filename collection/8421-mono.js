window.pixelBatch("8421-mono",[
function(){
const japanese_binzasara_mono = (() => {
  // 薄い竹板が波打つように鳴るびんざさら　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - s * ax, ey = y - y0 - s * ay, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w + 0.2 ? paint(t, x, y) : 0;
    }, lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r, P) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, r * [0.4, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.5, 0.4][t]);
  }

  const P = 48;
  const cx = 78, cy = 88;
  const pol = (t, r) => [cx - Math.cos(t) * r, cy - Math.sin(t) * r];
  function grip(s, f) {
    const x = cx + s * 43, lift = Math.round(Math.sin(f / P * 6.283 * 2 + (s > 0 ? 3.14 : 0)) * 2);
    cap(x, 94 + lift, x + s * 3, 134 + lift, 11, 11, (px, py) => {
      const u = (px - x - s * (py - 94 - lift) * 0.075) / 11;
      return dith(px, py, clamp(0.55 + Math.abs(u + 0.35) * 0.55 - 0.1));
    }, 2.8);
    line([[x - s * 0 - 5, 100 + lift], [x - 3, 128 + lift]], W, 2);
    for (const y of [97, 128]) {
      const dx = s * (y - 94) * 0.075;
      poly([[x + dx - 13, y + lift], [x + dx + 13, y + lift], [x + dx + 13, y + 7 + lift], [x + dx - 13, y + 7 + lift]], W, 2);
      line([[x + dx - 10, y + 3 + lift], [x + dx + 10, y + 3 + lift]], K, 1.5);
    }
    line([[x + s * 3, 144 + lift - 6], [x + s * 9, 140 + lift]], K, 2);
  }
  function scene(f, a) {
    const n = 21;
    const head = ((f % 36) / 36) * 1.5 - 0.25;
    const bump = i => {
      const d = (i / (n - 1) - head) * 6;
      return Math.exp(-d * d) * 9;
    };
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) * Math.PI, lift = bump(i);
      const r0 = 31 + lift, r1 = 57 + lift, h = 0.068;
      const p = [pol(t - h * 0.8, r0), pol(t - h, r1), pol(t + h, r1), pol(t + h * 0.8, r0)];
      poly(p, (x, y) => {
        const r = Math.hypot(x - cx, y - cy);
        const grain = hash(Math.round(Math.atan2(cy - y, cx - x) * 120), i) > 0.86;
        return grain ? K : dith(x, y, i % 2 ? 0.02 : 0.28 - (r - r0) / 200);
      }, 2.2);
      const k = pol(t, r1 - 5); dot(k[0], k[1], K); dot(k[0] + 1, k[1], K); dot(k[0], k[1] + 1, K);
    }
    // 紅白の紐
    for (const rr of [38]) {
      const c = [];
      for (let i = 0; i < n; i++) c.push(pol(i / (n - 1) * Math.PI, rr + bump(i)));
      line(c, (x, y) => (((x + y) % 7 + 7) % 7 < 3 ? K : W), 3, 1.2);
    }
    grip(-1, f);
    grip(1, f);
    // 音符
    for (const [x, y, ph] of [[68, 96, 0], [88, 112, 24]]) {
      const s = ((f + ph) % 48) / 48;
      const yy = y - s * 16, xx = x + Math.sin(s * 9) * 4;
      ell(xx, yy + 10, 5.5, 4, K, 0, -0.4);
      line([[xx + 4.5, yy + 9], [xx + 4.5, yy - 8]], K, 2.5);
      line([[xx + 5, yy - 8], [xx + 11, yy - 2], [xx + 10, yy + 3]], K, 2.5);
    }
    twinkle(f, 12, 30, 24, 7, P);
    twinkle(f, 30, 126, 24, 7, P);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_binzasara_mono;
},
function(){
const boxing_ring_turnbuckle_mono = (() => {
  // 四隅を締める赤白青のリング金具　1-bit 12fps・24コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - s * ax, ey = y - y0 - s * ay, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w + 0.2 ? paint(t, x, y) : 0;
    }, lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  // 左上光源の球面網点。lo=明部の黒密度 hi=影の黒密度
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
      return dith(x, y, hi - (hi - lo) * l);
    };
  }
  // 縦向き円柱（x0→x1 の間で陰影）
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      return dith(x, y, lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.7 - 0.12));
    };
  }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay;
    return (x, y) => dith(x, y, d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L));
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r, P) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, r * [0.4, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.5, 0.4][t]);
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 24;
  function scene(f, a) {
    const hit = f < 6 ? f / 6 : Math.cos((f - 6) * Math.PI / 5) * Math.exp(-(f - 6) / 7);
    const pull = Math.round(hit * 7);
    bake("post", () => {
      poly([[58, 128], [98, 128], [108, 141], [48, 141]], grad(0, 128, 0, 141, 0.3, 0.85), 2.5);
      line([[60, 130], [96, 130]], W, 1.5);
      for (const x of [58, 98]) ell(x, 136, 3, 2, W, 1.2);
      cap(78, 18, 78, 127, 11, 11, cyl(67, 89, 0.05, 0.85), 2.8);
      ell(78, 16, 13, 7, ball(78, 16, 13, 7, 0, 0.75), 2.5);
    });
    const styles = [tone(0.72), tone(0.02), (x, y) => dith(x, y, ((x - y) % 8 + 8) % 8 < 4 ? 0.92 : 0.45)];
    const rows = [34, 66, 98];
    for (let i = 0; i < 3; i++) {
      const y = rows[i], py = y + Math.round(pull * 0.7);
      for (const s of [-1, 1]) {
        const at = k => [78 + s * (10 + 54 * k), py + 24 * k - pull * 0.7 * k + Math.sin(k * Math.PI) * Math.sin(a * 3 + i) * hit * 3];
        const rope = [at(0), at(0.25), at(0.5), at(0.75), at(1)];
        line(rope, styles[i], 7, 2);
        line(rope.map(q => [q[0], q[1] - 2]), i === 1 ? K : W, 1);
        // 締め金具（ターンバックル）
        const p0 = at(0.36), p1 = at(0.74);
        cap(p0[0], p0[1], p1[0], p1[1], 5.5, 5.5, tone(0.5), 2);
        line([[p0[0] + s * 4, p0[1] - 1], [p1[0] - s * 4, p1[1] - 4]], W, 1.5);
        for (const q of [p0, p1]) {
          ell(q[0], q[1], 4, 7.5, ball(q[0], q[1], 4, 8, 0, 0.6), 2, -s * 0.4);
          line([[q[0] - 2, q[1]], [q[0] + 2, q[1]]], K, 1.5);
        }
      }
      // クッションパッド
      const hw = 19 + pull * 0.4, hh = 13 - pull * 0.3;
      const p = [[78 - hw, py - hh + 4], [78 - hw + 7, py - hh], [78 + hw - 7, py - hh], [78 + hw, py - hh + 4], [78 + hw, py + hh - 1], [78 + hw - 7, py + hh + 3], [78 - hw + 7, py + hh + 3], [78 - hw, py + hh - 1]];
      poly(p, (x, y2) => {
        const v = (y2 - py) / hh, u = (x - 78) / hw;
        const l = Math.abs(u + 0.35) * 0.45 + clamp(v) * 0.25;
        if (i === 0) return dith(x, y2, clamp(0.42 + l));
        if (i === 1) return dith(x, y2, clamp(l * 0.7 - 0.08));
        return x % 3 === 0 && y2 % 3 === 0 ? W : dith(x, y2, clamp(0.72 + l * 0.5));
      }, 3);
      line([[78 - 10, py - hh + 4], [78 - 10, py + hh - 2]], W, 4);
      line([[78 + 6, py - hh + 1], [78 + 6, py + hh + 1]], i === 1 ? K : W, 1.2);
    }
    if (f >= 5 && f < 12) {
      for (const s of [-1, 1]) for (const [y, d] of [[40, 0], [72, 1]]) {
        const x = 78 + s * (28 + f - 5);
        line([[x, y - 8 + d * 2], [x + s * 6, y - 12 + d * 4]], K, 2);
      }
    }
    twinkle(f, 2, 72, 14, 7, P);
    twinkle(f, 14, 104, 90, 6, P);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return boxing_ring_turnbuckle_mono;
},
function(){
const japanese_maekake_apron_mono = (() => {
  // 紺帆布に赤紐を結ぶ老舗の商店前掛け　1-bit 12fps・36コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r, P) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, r * [0.4, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.5, 0.4][t]);
  }

  const P = 36;
  function cord(p, w) {
    line(p, (x, y) => (((x + y) % 10 + 10) % 10 < 5 ? dith(x, y, 0.82) : W), w, 2.2);
  }
  function scene(f, a) {
    const sway = y => Math.round(Math.sin(a + y * 0.06) * 2.2 * clamp((y - 44) / 70));
    // 白い房
    for (let i = 0; i < 19; i++) {
      const x = 32 + i * 5.1, ph = a * 2 - i * 0.55;
      const s = Math.sin(ph) * 4;
      line([[x + sway(116), 116], [x + sway(116) + s * 0.4, 128], [x + sway(116) + s, 139 + Math.cos(ph) * 1.5]], W, 3.2, 1.3);
    }
    // 帆布
    const L = [], R = [];
    for (let y = 40; y <= 118; y += 13) {
      L.push([31 - (y - 40) * 0.05 + sway(y), y]);
      R.push([125 + (y - 40) * 0.05 + sway(y), y]);
    }
    poly(L.concat(R.reverse()), (x, y) => {
      const u = x - sway(y);
      const fold = Math.sin(u * 0.11 + 1) * 0.06;
      return (x % 3 === 0 && y % 3 === 0) || (hash(x, y >> 2) > 0.96) ? W : dith(x, y, clamp(0.86 + fold + (u - 78) / 600));
    }, 3);
    // 腰帯とステッチ
    poly([[29, 38], [127, 38], [127, 52], [29, 52]], tone(0.6), 2.5);
    for (let x = 33; x < 124; x += 7) { line([[x, 42], [x + 3, 42]], W, 1.5); line([[x + sway(110), 111], [x + 3 + sway(110), 111]], W, 1.5); }
    // 屋号紋（山と波）
    const mx = 78 + sway(82), my = 81;
    ell(mx, my, 23, 23, W, 2.5);
    ell(mx, my, 19, 19, K, 0);
    ell(mx, my, 16.5, 16.5, W, 0);
    poly([[mx - 14, my + 2], [mx, my - 13], [mx + 14, my + 2]], K, 0);
    poly([[mx - 4, my - 9], [mx, my - 13], [mx + 4, my - 9], [mx + 1, my - 7], [mx - 1, my - 9]], W, 0);
    for (const [dy, o] of [[6, 0], [11, 3]]) {
      for (let x = -13 + dy / 3; x <= 13 - dy / 3; x += 1) {
        const y = my + dy + Math.sin((x + o) * 0.7) * 1.8;
        dot(mx + x, y, K); dot(mx + x, y + 1, K);
      }
    }
    // 紅白の結び紐
    cord([[17, 46], [24, 44], [32, 45]], 8);
    cord([[124, 45], [132, 42], [139, 37]], 8);
    cord([[30, 45], [60, 41], [90, 43], [128, 45]], 7);
    const t = Math.sin(a) * 3;
    cord([[103, 43], [86, 24], [88, 14], [100, 16], [105, 40]], 7);
    cord([[107, 40], [116, 15], [128, 14], [130, 25], [110, 43]], 7);
    cord([[103, 48], [99 + t * 0.5, 64], [95 + t, 82]], 6.5);
    cord([[110, 48], [117 + t * 0.4, 62], [119 + t, 76]], 6.5);
    for (const [x, y] of [[95 + t, 85], [119 + t, 79]]) {
      for (const d of [-4, 0, 4]) line([[x + d * 0.4, y], [x + d, y + 9]], W, 2, 1.2);
    }
    ell(106, 44, 8, 7, (x, y) => dith(x, y, x + y < 148 ? 0.3 : 0.75), 2.5);
    line([[101, 41], [110, 48]], W, 1.5);
    twinkle(f, 4, mx - 16, my - 17, 7, P);
    twinkle(f, 22, 40, 60, 6, P);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_maekake_apron_mono;
},
function(){
const thai_pandan_iced_tea_mono = (() => {
  // 結んだ緑のパンダン葉が香る翡翠茶杯　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - s * ax, ey = y - y0 - s * ay, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w + 0.2 ? paint(t, x, y) : 0;
    }, lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r, P) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, r * [0.4, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.5, 0.4][t]);
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 48;
  function blade(p, w, dark) {
    for (let i = 1; i < p.length; i++) {
      const w0 = w * (1 - Math.pow((i - 1) / (p.length - 1), 2) * 0.9), w1 = w * (1 - Math.pow(i / (p.length - 1), 2) * 0.9);
      cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w0, w1, tone(dark ? 0.82 : 0.45), 2);
    }
    line(p, W, 1.4);
    line(p.map(q => [q[0] + 2.5, q[1] + 1]), K, 1);
  }
  function ice(x, y, s, t) {
    const c = Math.cos(t), n = Math.sin(t), q = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s];
    poly([q(-1, -0.8), q(-0.6, -1.1), q(0.9, -0.9), q(1.1, -0.6), q(0.9, 0.9), q(0.6, 1.1), q(-0.9, 0.9), q(-1.1, 0.6)], (px, py) => dith(px, py, clamp(0.02 + (px - x + py - y) / (s * 7))), 1.8);
    line([q(-0.7, -0.6), q(0.5, -0.6)], K, 1);
    line([q(-0.7, -0.6), q(-0.7, 0.5)], K, 1);
    line([q(0.2, 0.7), q(0.7, 0.2)], K, 1.5);
  }
  function scene(f, a) {
    const sw = Math.sin(a) * 2;
    bake("coaster", () => {
      ell(78, 135, 54, 9, (x, y) => dith(x, y, Math.sin(x * 0.25 + y * 1.3) > 0.5 ? 0.9 : 0.55), 2.5);
      ell(78, 132, 50, 7, tone(0.25), 1.5);
      // グラス
      poly([[36, 56], [120, 56], [110, 129], [102, 134], [54, 134], [46, 129]], W, 3);
    });
    // 液体
    const surf = 70;
    const liq = [[40, surf]];
    for (let x = 48; x <= 108; x += 10) liq.push([x, surf + Math.sin(x * 0.12 + a * 2) * 1.5]);
    liq.push([116, surf], [107, 126], [100, 130], [56, 130], [49, 126]);
    poly(liq, (x, y) => dith(x, y, clamp(0.12 + (y - surf) / 160 + Math.pow((x - 68) / 50, 2) * 0.45)), 1.2);
    ell(78, surf, 37, 6, tone(0.28), 1.2);
    line([[50, surf - 2], [66, surf - 4]], W, 1.5);
    // ストロー代わりの葉の茎
    blade([[88, 118], [82, 96], [76, 70], [72, 50]], 5, true);
    const b = Math.sin(a * 2) * 1.5;
    ice(62, 76 + b, 12, -0.25 + Math.sin(a) * 0.08);
    ice(98, 78 - b, 11, 0.35 - Math.sin(a) * 0.08);
    ice(77, 95 + b * 0.6, 10, 0.1);
    // パンダン葉
    blade([[72, 52], [56, 36], [38 + sw, 28], [20 + sw, 34]], 7, false);
    blade([[74, 50], [66, 30], [58 + sw, 18], [46 + sw * 1.5, 10]], 7, true);
    blade([[76, 50], [90, 28], [108 + sw, 18], [132 + sw, 20]], 7.5, false);
    blade([[76, 52], [96, 42], [114 + sw, 42], [130 + sw, 52]], 6, true);
    blade([[74, 50], [77, 30], [84 + sw, 16], [92 + sw * 1.5, 8]], 6, false);
    // 結び目
    ell(74, 50, 11, 8, tone(0.55), 2.5, -0.5);
    cap(66, 54, 82, 45, 3.5, 3.5, tone(0.15), 2);
    cap(70, 43, 80, 57, 3, 3, tone(0.8), 2);
    // グラスの縁と反射
    const rim = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40 * Math.PI;
      rim.push([78 + Math.cos(t) * 42, 56 + Math.sin(t) * 6]);
    }
    line(rim, K, 2);
    line(rim.map(p => [p[0], p[1] - 1.8]), W, 1.5);
    line([[43, 64], [52, 122]], W, 4);
    line([[49, 66], [56, 112]], W, 1.5);
    line([[112, 66], [106, 112]], W, 2);
    line([[56, 131], [100, 131]], W, 1.5);
    // 水滴
    for (const [x, y0, lag] of [[58, 100, 0], [102, 94, 20], [92, 112, 34]]) {
      const s = ((f + lag) % 48) / 48;
      const y = y0 + (s > 0.6 ? (s - 0.6) * 45 : 0);
      ell(x, y, 2.2, 3, W, 1.3);
    }
    twinkle(f, 6, 46, 70, 8, P);
    twinkle(f, 30, 108, 62, 6, P);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thai_pandan_iced_tea_mono;
},
function(){
const mini_wooden_loom_toy_mono = (() => {
  // 虹色毛糸を通す子ども用の小さな織り機　1-bit 12fps・60コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  // 左上光源の球面網点。lo=明部の黒密度 hi=影の黒密度
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
      return dith(x, y, hi - (hi - lo) * l);
    };
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r, P) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, r * [0.4, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.5, 0.4][t]);
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 60;
  const wood = (x, y) => {
    const s = Math.sin(x * 0.55 + Math.sin(y * 0.09) * 3) + Math.sin(y * 0.55 + Math.sin(x * 0.09) * 3);
    return dith(x, y, s > 1.55 ? 0.6 : 0.1);
  };
  // 五色の毛糸を五種類の模様で表す
  const yarn = [
    (x, y) => dith(x, y, 0.88),
    (x, y) => (((x + y) % 6 + 6) % 6 < 3 ? K : W),
    (x, y) => ((x % 4 < 2) === (y % 4 < 2) ? K : W),
    (x, y) => dith(x, y, 0.4),
    (x, y) => (x % 5 < 2 && y % 4 < 2 ? K : W)
  ];
  function scene(f, a) {
    bake("frame", () => {
      poly([[26, 26], [130, 26], [130, 130], [26, 130]], W, 0);
      for (let x = 36; x <= 120; x += 6) line([[x, 26], [x, 130]], K, 2);
    });
    const pass = Math.floor(f / 12), t = (f % 12) / 12;
    const shift = Math.round(clamp((t - 0.7) / 0.3) * 9);
    // 織り目（下へ一段ずつ送られる）
    for (let k = -1; k < 6; k++) {
      const top = 130 - 9 * (k + 1) + shift;
      const color = yarn[(((pass - k) % 5) + 5) % 5];
      if (k < 0) continue;
      const y1 = Math.min(130, top + 8);
      if (top > 126) continue;
      poly([[33, top], [123, top], [123, y1], [33, y1]], color, 1.5);
      for (let x = 36; x <= 120; x += 12) line([[x + (k % 2) * 6, top + 1], [x + (k % 2) * 6, y1 - 1]], W, 2.5, 1);
    }
    // 通している最中の段
    const dir = pass % 2 ? -1 : 1;
    const sx = dir > 0 ? 34 + clamp(t / 0.65) * 88 : 122 - clamp(t / 0.65) * 88;
    const row = 68 + Math.round(clamp((t - 0.7) / 0.3) * 8);
    const color = yarn[(((pass + 1) % 5) + 5) % 5];
    line([[dir > 0 ? 34 : 122, row], [sx, row]], color, 7, 1.5);
    // 木枠
    const bar = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], wood, 2.8);
    bar(18, 16, 34, 141);
    bar(122, 16, 138, 141);
    bar(14, 20, 142, 34);
    bar(14, 127, 142, 140);
    line([[22, 38], [22, 123]], W, 2); line([[126, 38], [126, 123]], W, 2);
    for (let x = 36; x <= 120; x += 6) { line([[x, 33], [x, 38]], K, 3.5); dot(x, 34, W); }
    for (const [x, y] of [[26, 27], [130, 27], [26, 133], [130, 133]]) {
      ell(x, y, 7, 7, ball(x, y, 7, 7, 0, 0.8), 2.2);
      line([[x - 2, y + 2], [x + 2, y - 2]], K, 1.5);
    }
    // シャトル
    const sy = row;
    poly([[sx - 20, sy], [sx - 11, sy - 9], [sx + 11, sy - 9], [sx + 20, sy], [sx + 11, sy + 9], [sx - 11, sy + 9]], wood, 2.8);
    poly([[sx - 9, sy - 6], [sx + 9, sy - 6], [sx + 9, sy + 6], [sx - 9, sy + 6]], color, 2);
    for (let k = -6; k <= 6; k += 4) line([[sx + k, sy - 6], [sx + k + 2, sy + 6]], W, 1);
    line([[sx - 14, sy - 5], [sx - 10, sy - 7]], W, 2);
    twinkle(f, 8, 44, 54, 7, P);
    twinkle(f, 38, 112, 46, 6, P);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_wooden_loom_toy_mono;
},
function(){
const moving_sand_art_frame_mono = (() => {
  // 色砂が山を描く砂絵のガラス額飾り　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  function frameBack() {
    // 台座の脚
    poly([[38, 122], [54, 126], [46, 145], [28, 145]], (x, y) => ((x + y) % 5 < 2 ? K : dz(x, y, 0.45)), 2);
    poly([[102, 126], [118, 122], [128, 145], [110, 145]], (x, y) => ((x + y) % 5 < 2 ? K : dz(x, y, 0.6)), 2);
    // 木の丸枠
    ell(78, 75, 63, 63, (x, y) => {
      const r = Math.hypot(x - 78, y - 75), a = Math.atan2(y - 75, x - 78);
      const l = clamp(-(x - 78) / 90 - (y - 75) / 80 + 0.5);
      if (Math.abs(r - 60) < 0.8 && l > 0.6) return W;
      if (Math.sin(r * 1.7 + Math.sin(a * 5) * 2.2) > 0.82) return K;
      return dz(x, y, 0.72 - l * 0.55);
    }, 2);
    ell(78, 75, 51, 51, K, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 + 0.4;
      ell(78 + Math.cos(a) * 57, 75 + Math.sin(a) * 57, 2, 2, W, 1.5);
    }
  }
  const ridge = (x, peaks) => {
    let h = 999;
    for (const p of peaks) h = Math.min(h, p[1] + Math.abs(x - p[0]) * p[2] + (hash(x >> 1, p[0]) - 0.5) * 2);
    return h;
  };
  function scene(f, a) {
    bake("frame", frameBack);
    const grow = 5 - 5 * Math.cos(a);
    const far = [[62, 62, 0.85], [101, 70, 0.8]], near = [[46, 82, 0.6], [88, 86, 0.55], [122, 90, 0.6]];
    ell(78, 75, 48, 48, (x, y) => {
      const dune = 114 - grow * Math.max(0, 1 - Math.abs(x - 72) / 34) + Math.sin(x * 0.16) * 2.5;
      if (y >= dune) {
        if (y < dune + 2) return K;
        if (y > 118) return (x * 3 + y * 5) % 11 < 4 ? K : W;
        return hash(x, y) < 0.14 ? K : W;
      }
      const n = ridge(x, near);
      if (y >= n) {
        if (y < n + 2) return K;
        return mod(x - y * 2, 7) < 2 ? K : dz(x, y, 0.3);
      }
      const m = ridge(x, far);
      if (y >= m) {
        if (y < m + 1.5) return K;
        const cap = y < 82 + Math.sin(x * 0.9) * 3 && y < m + 13;
        if (cap) return mod(x + y, 6) === 0 && x > 62 ? K : W;
        return dz(x, y, 0.82);
      }
      return y < 58 ? dz(x, y, 0.2 * clamp((58 - y) / 28)) : W;
    }, 0);
    // 流れ落ちる色砂
    for (const [sx, phase, bottom, kind] of [[56, 0, 80, 1], [72, 7, 108, 0], [90, 13, 74, 1], [104, 3, 88, 0]]) {
      for (let k = 0; k < 16; k++) {
        const y = 30 + mod(k * 6 + f * 2 + phase, 96);
        if (y > bottom) continue;
        const x = sx + Math.round(Math.sin(y * 0.13 + phase) * 2);
        if (kind) { dot(x, y, K); dot(x + 1, y, K); dot(x, y + 1, K); dot(x + 1, y + 1, K); }
        else { dot(x, y - 1, K); dot(x - 1, y, K); dot(x, y, W); dot(x + 1, y, K); dot(x, y + 1, K); }
      }
    }
    // 気泡の帯
    for (let i = 0; i < 9; i++) {
      const x = 40 + i * 9.5, y = 46 + Math.sin(i * 0.8 + a) * 3 + (i % 2) * 3;
      if (i % 3 === 1) { ell(x, y, 3, 3, W, 1.2); dot(x + 1, y + 1, K); }
      else { ell(x, y, 1.6, 1.6, W, 1); }
    }
    arc(78, 75, 43, 43, 3.5, 4.35, W, 3);
    arc(78, 75, 43, 43, 4.55, 4.75, W, 2);
    arc(78, 75, 49, 49, 0, TAU, K, 2);
    twinkle(f, 6, 40, 30, 6);
    twinkle(f, 28, 118, 112, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moving_sand_art_frame_mono;
},
function(){
const raw_walnut_burl_slab_mono = (() => {
  // 渦巻く瘤杢が美しい胡桃の銘木板　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  const TOP = [[18, 52], [30, 38], [46, 40], [62, 28], [86, 32], [102, 26], [120, 36], [134, 38], [140, 54], [132, 64], [144, 78], [136, 96], [120, 100], [108, 112], [86, 106], [68, 114], [48, 104], [30, 106], [22, 90], [10, 80], [20, 68]];
  const BURL = [[46, 62, 1], [94, 52, -1], [72, 88, 1], [116, 82, -1], [30, 82, -1], [122, 48, 1], [66, 44, -1], [98, 96, 1]];
  function grainTone(x, y) {
    const X = x + Math.sin(y * 0.19) * 3 + Math.sin(x * 0.07) * 2, Y = y + Math.sin(x * 0.17) * 3;
    let best = 999, c = null;
    for (const b of BURL) {
      const d = Math.hypot(X - b[0], (Y - b[1]) * 1.15);
      if (d < best) { best = d; c = b; }
    }
    const ang = Math.atan2((Y - c[1]) * 1.15, X - c[0]) * c[2];
    if (best < 3) return K;
    if (best < 19) {
      const s = mod(best - (ang / TAU) * 7, 7);
      if (s < 2.6) return K;
      return dz(x, y, s > 5 ? 0.5 : 0.18);
    }
    const s = mod(Y * 0.9 + Math.sin(X * 0.11) * 5, 7);
    if (s < 1.6) return K;
    if (hash(x >> 1, y >> 1) > 0.9) return K;
    return dz(x, y, 0.4);
  }
  function slab() {
    const side = TOP.map(p => [p[0], p[1] + 17]);
    poly(side, K, 2);
    for (let i = 0; i < TOP.length; i++) {
      const p = TOP[i], q = TOP[(i + 1) % TOP.length];
      poly([p, q, [q[0], q[1] + 17], [p[0], p[1] + 17]], (x, y) => {
        const n = hash(x >> 1, y >> 2);
        return n > 0.76 ? W : n > 0.56 ? dz(x, y, 0.6) : K;
      }, 1);
    }
    poly(TOP, grainTone, 2.6);
    // 樹皮の耳
    for (let i = 0; i < TOP.length; i++) {
      const p = TOP[i], q = TOP[(i + 1) % TOP.length];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (let t = 2; t < len; t += 4) {
        const x = p[0] + ((q[0] - p[0]) * t) / len, y = p[1] + ((q[1] - p[1]) * t) / len;
        ell(x, y, 2.4, 2, hash(i, t) > 0.5 ? K : tone(0.7), 0);
      }
    }
    for (const b of BURL.slice(0, 4)) { dot(b[0] - 1, b[1] - 1, W); dot(b[0], b[1] - 1, W); }
  }
  function scene(f) {
    bake("slab", slab);
    // 斜めに滑る艶
    const s = -10 + f * 6;
    for (let y = 28; y < 114; y++) for (let x = 12; x < 142; x++) {
      const d = x + y * 0.7 - s;
      if (d < -3 || d > 17 || !inside(TOP, x, y) || !inside(TOP, x - 4, y) || !inside(TOP, x + 4, y)) continue;
      if ((d >= 0 && d < 8) || (d >= 12 && d < 15)) {
        if ((x + y) % 2 === 0 || (d > 2 && d < 6)) dot(x, y, W);
      } else if ((x + y * 3) % 4 === 0) dot(x, y, W);
    }
    twinkle(f, 4, 56, 46, 6);
    twinkle(f, 22, 112, 62, 7);
    twinkle(f, 36, 40, 92, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_walnut_burl_slab_mono;
},
function(){
const wax_hand_dip_carnival_mono = (() => {
  // 溶けた色蝋に浸す縁日の蝋手形　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  function tray() {
    poly([[12, 112], [144, 112], [138, 140], [18, 140]], (x, y) => (y < 117 ? dz(x, y, 0.15) : dz(x, y, 0.55 + clamp((x - 20) / 130) * 0.35)), 2);
    poly([[14, 103], [142, 103], [146, 113], [10, 113]], W, 2);
    for (let i = 0; i < 3; i++) {
      const x = 18 + i * 42;
      poly([[x + 2, 104], [x + 36, 104], [x + 38, 111], [x, 111]],
        i === 0 ? tone(0.75) : i === 1 ? (X, Y) => ((X + Y) % 4 < 2 ? K : W) : tone(0.2), 1.5);
      line([[x + 6, 106], [x + 16, 106]], W, 1);
      box(x + 8, 123, 22, 10, W, 1.5, 4);
      for (let k = 0; k <= i; k++) ell(x + 19 - i * 3 + k * 6, 128, 2, 2, K, 0);
    }
    line([[18, 118], [138, 118]], W, 1);
  }
  const bands = [
    (x, y) => dz(x, y, 0.85),
    (x, y) => (mod(x + y, 5) < 2 ? K : W),
    () => W,
    (x, y) => (mod(x, 4) < 2 && mod(y, 4) < 2 ? K : W),
    (x, y) => dz(x, y, 0.5),
    (x, y) => (mod(x - y, 4) < 1 ? K : W)
  ];
  const waxPaint = dy => (x, y) => {
    const v = y - dy - 18 + Math.sin(x * 0.13) * 3;
    const i = Math.max(0, Math.min(5, Math.floor(v / 15)));
    if (mod(v, 15) < 1.5 && v > 3 && v < 88) return K;
    return bands[i](x, y);
  };
  function hand(dy) {
    const fingers = [[[63, 66], [57, 46], [53, 30], 7.5], [[76, 62], [75, 40], [75, 21], 8], [[89, 64], [93, 44], [96, 27], 7.5], [[99, 72], [110, 58], [118, 45], 7], [[62, 84], [46, 76], [33, 63], 8]];
    const paint = waxPaint(dy);
    const m = p => [p[0], p[1] + dy];
    const prev = g;
    g = new Uint8Array(N);
    for (const [a, b, c, r] of fingers) tube([m(a), m(b), m(c)], r + 1, r - 0.5, paint, 2);
    poly([[55, 62], [100, 62], [106, 76], [96, 94], [94, 108], [64, 108], [62, 94], [52, 82]].map(m), paint, 0);
    for (const [a, b, c] of fingers) line(curve(m([b[0] - 3, b[1] + 8]), m([c[0] - 4, c[1] + 6]), m([c[0] - 2, c[1] - 2]), 8), W, 2);
    line(curve(m([60, 76]), m([74, 88]), m([74, 101]), 10), K, 1);
    line(curve(m([68, 70]), m([82, 76]), m([98, 72]), 10), K, 1);
    line(curve(m([59, 82]), m([58, 94]), m([66, 102]), 8), W, 3);
    const hg = g;
    g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (hg[i] && ((i / S) | 0) < 108) { idx.push(i); val.push(hg[i]); msk[i] = 1; }
    commit(idx, val, 2);
  }
  function scene(f, a) {
    bake("tray", tray);
    const dy = Math.round(Math.sin(a) * 2);
    bake("hand" + dy, () => hand(dy));
    ell(78, 108, 22, 3.5, tone(0.2), 1.5);
    arc(78, 108, 27 + (f % 12) / 2, 4, 0.2, 2.9, W, 1);
    const t = f % 24;
    if (t < 16) {
      const y = 88 + dy + t * t * 0.09;
      ell(99 - t * 0.1, Math.min(108, y), 2, 3, W, 1.5);
    }
    wisp(24, 92, 38, f, 0);
    wisp(133, 90, 42, f, 2);
    wisp(122, 34, 22, f, 4);
    twinkle(f, 10, 60, 42 + dy, 5);
    twinkle(f, 32, 92, 80 + dy, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wax_hand_dip_carnival_mono;
},
function(){
const electric_turkish_coffee_pot_mono = (() => {
  // 泡を検知して止める電動トルコ珈琲鍋　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  function cordBase() {
    poly([[26, 122], [114, 122], [124, 134], [124, 143], [16, 143], [16, 134]], K, 2);
    line([[18, 134], [122, 134]], W, 1);
    line([[28, 123], [112, 123]], W, 1);
    for (let x = 24; x < 46; x += 4) line([[x, 137], [x, 140]], W, 2);
    ell(105, 138.5, 4, 3, W, 0);
    ell(105, 138.5, 1.5, 1, K, 0);
    ell(70, 122, 42, 7, tone(0.5), 1.5);
  }
  function potBody() {
    // 持ち手
    tube([[96, 66], [118, 56], [142, 38]], 4.5, 6.5, K, 2);
    line([[104, 60], [118, 53], [138, 37]], W, 2);
    ell(141, 39, 2, 2, W, 0);
    poly([[47, 60], [93, 60], [90, 70], [99, 78], [110, 92], [110, 106], [100, 118], [82, 123], [58, 123], [40, 118], [30, 106], [30, 92], [41, 78], [50, 70]],
      (x, y) => {
        const c = ball(70, 96, 43, 36, 0.05, 0.95)(x, y);
        const u = (x - 70) / 40;
        if (Math.abs(u + 0.55 - ((y - 96) * (y - 96)) / 3000) < 0.07 && y > 82 && y < 114) return W;
        return c;
      }, 2.6);
    // 打ち出し模様
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
      const t = -1.2 + i * 0.3 + (r % 2) * 0.15, x = 70 + Math.sin(t) * 37, y = 88 + r * 9 + Math.cos(t) * 3;
      ell(x, y, 2, 2, i < 4 ? W : K, 0);
      dot(x + 1, y + 2, K); dot(x, y + 2, K);
    }
    line([[50, 70], [70, 73], [90, 70]], K, 2);
    line([[52, 68], [68, 70]], W, 1);
    line([[37, 112], [55, 117], [85, 117], [103, 112]], K, 2);
  }
  function scene(f, a) {
    bake("base", cordBase);
    // 点灯する電源リング
    for (let i = 0; i < 12; i++) {
      const t = -1.35 + i * 0.245, x = 70 + Math.sin(t) * 45, y = 125 + Math.cos(t) * 5;
      if (mod(i - Math.floor(f / 4), 3) === 0) spark(x, y, 2);
      else ell(x, y, 1.5, 1, W, 1);
    }
    bake("pot", potBody);
    // 盛り上がって止まる泡
    const rise = f < 24 ? f / 24 : f < 36 ? 1 : 1 - (f - 36) / 12;
    const h = 6 + rise * 16;
    ell(70, 58, 25, 8, K, 2);
    const foam = (x, y) => (hash(x >> 1, y >> 1) < 0.22 + clamp((x - 58) / 70) * 0.3 ? K : W);
    shape(48, 58 - h - 4, 92, 62, (x, y) => {
      const u = (x - 70) / 21;
      return Math.abs(u) <= 1 && y <= 59 + 3 * Math.sqrt(1 - u * u) && y >= 58 - h * Math.sqrt(1 - u * u * u * u) + Math.sin(x * 0.55 + a * 2) * 1.5;
    }, foam, 2);
    for (const [x, o, r] of [[58, 0, 3.5], [74, 8, 4.5], [84, 14, 3], [66, 19, 2.5]]) {
      const t = mod(f + o, 24);
      const y = 57 - h * (0.25 + 0.6 * (t / 24));
      if (t < 20) { ell(x, y, r * Math.min(1, t / 9 + 0.3), r * Math.min(1, t / 9 + 0.3), W, 1); dot(x + 1, y + 1, K); }
      else for (let i = 0; i < 6; i++) dot(x + Math.cos(i) * (t - 17), y + Math.sin(i) * (t - 17), K);
    }
    arc(70, 59, 25, 8, 0.1, 3.04, W, 2);
    arc(70, 59, 26, 10, 0.1, 3.04, K, 2);
    wisp(44, 50, 32, f, 1);
    wisp(70, 36 - rise * 8, 20, f, 3);
    twinkle(f, 26, 46, 92, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_turkish_coffee_pot_mono;
},
function(){
const fixative_mouth_atomizer_mono = (() => {
  // 息で定着液を霧にする銀の吹き管　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  const silverH = (y0, h) => (x, y) => {
    const v = (y - y0) / h;
    return v > 0.18 && v < 0.42 ? W : v > 0.66 ? dz(x, y, 0.75) : dz(x, y, 0.25);
  };
  function bottle() {
    poly([[46, 90], [58, 82], [58, 76], [82, 76], [82, 82], [94, 90], [97, 100], [97, 136], [90, 143], [50, 143], [43, 136], [43, 100]], W, 2.6);
    // 液面と液
    poly([[46, 112], [94, 112], [94, 134], [88, 140], [52, 140], [46, 134]], (x, y) => dz(x, y, 0.32 + clamp((x - 50) / 44) * 0.4 + clamp((y - 126) / 20) * 0.2), 0);
    ell(70, 112, 24, 4, tone(0.12), 1);
    line([[46, 138], [94, 138]], K, 1);
    line([[50, 94], [48, 104], [48, 130]], K, 1);
    line([[90, 92], [93, 102], [93, 132]], K, 2);
    // 縦の吸い上げ管
    box(66, 48, 8, 88, cyl(66, 73, 0.05, 0.8), 1.5);
    // 口金
    box(55, 70, 30, 11, (x, y) => (x % 4 === 0 ? K : cyl(55, 84, 0.1, 0.8)(x, y)), 2, 2);
    box(62, 64, 16, 6, cyl(62, 77, 0.1, 0.75), 1.5, 1);
    box(65, 38, 10, 14, cyl(65, 74, 0.05, 0.8), 2, 2);
  }
  function scene(f, a) {
    bake("bottle", bottle);
    line([[52, 96], [52, 108]], K, 1);
    // 液中の泡
    for (const [x, o] of [[58, 0], [83, 11], [64, 19]]) {
      const y = 136 - mod(f + o, 24);
      if (y > 116) { ell(x, y, 1.6, 1.6, W, 1); }
    }
    // 横の吹き管
    box(14, 33, 50, 12, silverH(33, 12), 2, 2);
    box(10, 30, 10, 18, silverH(30, 18), 2, 3);
    box(26, 32, 5, 14, silverH(32, 14), 1.5, 1);
    box(58, 34, 12, 10, silverH(34, 10), 1.5, 3);
    // 蝶番
    ell(71, 39, 8, 8, ball(71, 39, 8, 8, 0, 0.9), 2);
    ell(71, 39, 3, 3, W, 1.5);
    line([[69, 41], [73, 37]], K, 1);
    poly([[76, 35], [86, 37], [86, 41], [76, 43]], silverH(35, 8), 1.5);
    // 霧
    for (let i = 0; i < 46; i++) {
      const t = mod(f * 2 + i * 23, 48) / 48;
      const spread = (hash(i, 7) - 0.5) * 2;
      const x = 90 + t * 52 + hash(i, 3) * 3, y = 39 + spread * (3 + t * 38) + t * t * 8;
      if (t < 0.25) ell(x, y, 1, 1, W, 1.2);
      else if (i % 4 === 0) bead(x, y, 1.2 + t * 1.8);
      else if (t < 0.85 || i % 2) { dot(x, y, W); dot(x - 1, y, K); dot(x + 1, y, K); dot(x, y - 1, K); dot(x, y + 1, K); }
    }
    twinkle(f, 3, 36, 36, 5);
    twinkle(f, 24, 56, 98, 6);
    const puffT = f % 16;
    if (puffT < 9) { line([[8, 22 + puffT], [14, 26 + puffT / 2]], K, 2); line([[20, 18 + puffT], [23, 24 + puffT / 2]], K, 2); }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fixative_mouth_atomizer_mono;
}
]);
