window.pixelBatch("8411-mono",[
function(){
const ui_coop_revive_heart_mono = (() => {
  // 倒れた仲間を助ける回転蘇生リングUI　1-bit 12fps・48コマ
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
  function scene(f) {
    const cx = 78, cy = 78;
    const prog = f < 36 ? f / 36 : 1;
    bake("ring", () => {
      ell(cx, cy, 67, 67, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        return d < 47 ? 0 : d > 63 || d < 51 ? W : dith(x, y, 0.82);
      }, 2.5);
      ell(cx, cy, 45, 45, (x, y) => dith(x, y, Math.hypot(x - cx + 8, y - cy + 8) / 140), 2);
      for (let i = 0; i < 24; i++) {
        const t = i / 24 * 6.283;
        line([[cx + Math.cos(t) * 64, cy + Math.sin(t) * 64], [cx + Math.cos(t) * 66, cy + Math.sin(t) * 66]], K, 2);
      }
    });
    area(cx - 64, cy - 64, cx + 64, cy + 64, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d < 50.5 || d > 63.5) return 0;
      const t = (Math.atan2(x - cx, cy - y) / 6.283 + 1) % 1;
      if (t > prog) return 0;
      if (d < 52 || d > 62) return K;
      const s = ((t * 48 - d * 0.18 - f * 0.5) % 4 + 4) % 4;
      return s < 1.4 ? dith(x, y, 0.45) : W;
    }, 0);
    for (let i = 0; i < 8; i++) {
      const t = i / 8 * 6.283;
      line([[cx + Math.sin(t) * 51, cy - Math.cos(t) * 51], [cx + Math.sin(t) * 63, cy - Math.cos(t) * 63]], K, 1.5);
    }
    const et = prog * 6.283;
    const ex = cx + Math.sin(et) * 57, ey = cy - Math.cos(et) * 57;
    ell(ex, ey, 8, 8, ball(ex, ey, 8, 8, 0, 0.5), 2.5);
    // 跳ねるハート
    const pop = f >= 36 ? Math.sin((f - 36) / 12 * Math.PI) : 0;
    const beat = f % 18 < 4 ? 1 : 0;
    const s = 1.85 + pop * 0.3 + beat * 0.07;
    const hy = cy + 1 - Math.round(pop * 5);
    const heart = [];
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * 6.283, q = Math.sin(t);
      heart.push([cx + 16 * q * q * q * s, hy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s - 2]);
    }
    poly(heart, ball(cx, hy, 32, 30, 0.08, 0.75), 3);
    ell(cx - 17, hy - 14, 6, 4, W, 0, -0.6);
    const k = s / 1.85;
    const cross = [[-4, -13], [4, -13], [4, -4], [13, -4], [13, 4], [4, 4], [4, 13], [-4, 13], [-4, 4], [-13, 4], [-13, -4], [-4, -4]];
    poly(cross.map(p => [cx + p[0] * k, hy - 2 + p[1] * k]), W, 2.5);
    if (f >= 36) {
      for (let i = 0; i < 8; i++) {
        const t = i / 8 * 6.283 + 0.39, r = 34 + (f - 36) * 1.1;
        if (f < 45) line([[cx + Math.cos(t) * r, cy + Math.sin(t) * r], [cx + Math.cos(t) * (r + 5), cy + Math.sin(t) * (r + 5)]], K, 2.5);
      }
    }
    spark(ex, ey, 5 + (f % 4 < 2 ? 2 : 0));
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
return ui_coop_revive_heart_mono;
},
function(){
const airport_follow_me_car_mono = (() => {
  // 市松模様の屋根灯が光る空港先導車　1-bit 12fps・24コマ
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
  // 左上光源の球面網点。lo=明部の黒密度 hi=影の黒密度
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
      return dith(x, y, hi - (hi - lo) * l);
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

  const P = 24;
  function wheel(x, y, a) {
    ell(x, y, 19, 19, tone(0.92), 2.5);
    ell(x, y, 13, 13, ball(x, y, 13, 13, 0, 0.65), 1.5);
    for (let i = 0; i < 5; i++) {
      const t = a + i * 1.2566;
      line([[x, y], [x + Math.cos(t) * 11, y + Math.sin(t) * 11]], K, 3);
    }
    ell(x, y, 4, 4, W, 1.5); dot(x, y, K);
    for (let i = 0; i < 10; i++) {
      const t = a + i * 0.628;
      line([[x + Math.cos(t) * 16, y + Math.sin(t) * 16], [x + Math.cos(t) * 18, y + Math.sin(t) * 18]], W, 1.5);
    }
  }
  function scene(f, a) {
    const bob = f % 6 < 3 ? 0 : 1;
    // 車体
    poly([[40, 73 + bob], [51, 51 + bob], [108, 51 + bob], [122, 73 + bob]], W, 3);
    poly([[48, 70 + bob], [55, 56 + bob], [76, 56 + bob], [76, 70 + bob]], grad(48, 56, 76, 70, 0.5, 0.05), 2);
    poly([[82, 56 + bob], [104, 56 + bob], [113, 70 + bob], [82, 70 + bob]], grad(82, 56, 113, 70, 0.55, 0.1), 2);
    line([[58, 68 + bob], [68, 58 + bob]], W, 2); line([[90, 68 + bob], [99, 59 + bob]], W, 2);
    const body = [[13, 84], [20, 74], [134, 73], [144, 84], [144, 110], [136, 116], [18, 116], [12, 108]];
    poly(body.map(p => [p[0], p[1] + bob]), (x, y) => {
      const yy = y - bob;
      if (yy >= 86 && yy < 106) {
        const c = (Math.floor((x + 3) / 10) + Math.floor((yy - 86) / 10)) % 2;
        return c ? dith(x, y, 0.94) : W;
      }
      return dith(x, y, yy < 80 ? 0 : yy > 108 ? 0.6 : 0.18);
    }, 3);
    for (const y of [85, 106]) line([[13, y + bob], [143, y + bob]], K, 2);
    line([[79, 75 + bob], [79, 85 + bob]], K, 1.5);
    line([[66, 80 + bob], [73, 80 + bob]], K, 2.5);
    ell(16, 81 + bob, 4, 4, W, 2); ell(141, 81 + bob, 3, 4, tone(0.6), 2);
    // タイヤハウスと車輪
    for (const x of [41, 115]) {
      ell(x, 115 + bob, 23, 22, (px, py) => (py > 116 + bob ? 0 : K), 1);
      wheel(x, 119, a * 2);
    }
    // 屋根の案内板
    for (const x of [56, 100]) line([[x, 42 + bob], [x, 52 + bob]], K, 4);
    poly([[40, 30 + bob], [116, 30 + bob], [116, 45 + bob], [40, 45 + bob]], tone(0.96), 2.5);
    line([[43, 33 + bob], [113, 33 + bob]], W, 1);
    const shift = f % 12;
    for (let i = 0; i < 4; i++) {
      const x = 47 + i * 17 + Math.floor(shift / 2);
      line([[x, 35 + bob], [x + 5, 38.5 + bob], [x, 42 + bob]], W, 2.5);
    }
    // 回転灯
    poly([[66, 24 + bob], [90, 24 + bob], [92, 30 + bob], [64, 30 + bob]], tone(0.5), 2);
    const lamp = [[69, 24 + bob], [70, 16 + bob], [74, 12 + bob], [82, 12 + bob], [86, 16 + bob], [87, 24 + bob]];
    poly(lamp, (x, y) => {
      const s = (((x - f * 1.5) % 12) + 12) % 12;
      return s < 5 ? W : dith(x, y, 0.55);
    }, 2.5);
    ell(74, 16 + bob, 1.5, 3, W, 0);
    for (const d of [-1, 1]) {
      const c = Math.cos(a * 2 + (d > 0 ? 0 : Math.PI));
      const len = 8 + Math.abs(c) * 17;
      for (const k of [-1, 0, 1]) {
        if (k && c < 0) continue;
        line([[78 + d * 14, 18 + k * 4], [78 + d * (14 + len), 18 + k * 10]], K, k ? 2 : 3);
      }
    }
    // 走行の風
    for (let i = 0; i < 3; i++) {
      const x = 14 + ((i * 41 - f * 5) % 120 + 120) % 120;
      line([[x, 141], [x + 14, 141]], K, 2);
    }
    twinkle(f, 2, 30, 80, 6, P);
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
return airport_follow_me_car_mono;
},
function(){
const portuguese_azulejo_chapel_mono = (() => {
  // 青白タイルで壁一面を飾る小さな礼拝堂　1-bit 12fps・48コマ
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

  const P = 48;
  const tile = (x, y) => {
    const u = ((x - 27) % 14 + 14) % 14, v = ((y - 71) % 14 + 14) % 14;
    if (u === 0 || v === 0) return K;
    const du = Math.abs(u - 7), dv = Math.abs(v - 7), d = du + dv;
    if (d < 2) return K;
    if (d < 4) return W;
    if (d < 7) return dith(x, y, 0.82);
    return Math.hypot(du - 7, dv - 7) < 4.2 ? K : W;
  };
  function scene(f, a) {
    bake("chapel", () => {
      // 石段
      poly([[18, 130], [138, 130], [140, 136], [16, 136]], tone(0.1), 2);
      poly([[12, 136], [144, 136], [144, 141], [12, 141]], tone(0.4), 2);
      // 壁とタイル
      poly([[22, 66], [134, 66], [134, 130], [22, 130]], W, 2.5);
      poly([[28, 72], [60, 72], [60, 128], [28, 128]], tile, 1.8);
      poly([[96, 72], [128, 72], [128, 128], [96, 128]], tile, 1.8);
      // 扉
      const door = [[64, 130], [64, 94]];
      for (let i = 0; i <= 12; i++) door.push([78 - Math.cos(i / 12 * Math.PI) * 14, 94 - Math.sin(i / 12 * Math.PI) * 15]);
      door.push([92, 130]);
      poly(door, (x, y) => (x % 7 === 0 ? K : dith(x, y, x < 78 ? 0.62 : 0.85)), 3);
      line([[78, 80], [78, 130]], K, 2.5);
      ell(74, 108, 1.8, 1.8, W, 1); ell(82, 108, 1.8, 1.8, W, 1);
      for (let i = 0; i <= 12; i++) {
        const t = i / 12 * Math.PI;
        line([[78 - Math.cos(t) * 17, 94 - Math.sin(t) * 18], [78 - Math.cos(t) * 17.4, 94 - Math.sin(t) * 18.4]], K, 2);
      }
      ell(78, 73, 4.5, 4.5, W, 2); line([[74, 73], [82, 73]], K, 1); line([[78, 69], [78, 77]], K, 1);
      // 瓦屋根
      poly([[14, 66], [36, 47], [120, 47], [142, 66]], (x, y) => {
        const row = Math.floor((y - 47) / 6), u = ((x + row * 4) % 8 + 8) % 8, v = (y - 47) % 6;
        if (v === 5 || (v === 4 && (u < 2 || u > 5))) return K;
        return dith(x, y, u < 3 ? 0.25 : u < 6 ? 0.5 : 0.85);
      }, 2.5);
      line([[36, 49], [120, 49]], W, 2);
      // 鐘楼
      poly([[60, 50], [60, 30], [96, 30], [96, 50]], W, 2.5);
      const hole = [[68, 50], [68, 39]];
      for (let i = 0; i <= 8; i++) hole.push([78 - Math.cos(i / 8 * Math.PI) * 10, 39 - Math.sin(i / 8 * Math.PI) * 8]);
      hole.push([88, 50]);
      poly(hole, tone(0.94), 1.5);
      for (const x of [63, 93]) line([[x, 34], [x, 48]], K, 2);
      poly([[55, 30], [78, 18], [101, 30]], tone(0.6), 2.5);
      line([[60, 28], [77, 20]], W, 1.5);
      line([[78, 17], [78, 9]], K, 6); line([[73, 12], [83, 12]], K, 6);
      line([[78, 16], [78, 9]], W, 2); line([[74, 12], [82, 12]], W, 2);
    });
    // 小さな鐘
    const sw = Math.sin(a) * 0.3;
    const p = (u, v) => [78 + u * Math.cos(sw) - v * Math.sin(sw), 32 + u * Math.sin(sw) + v * Math.cos(sw)];
    poly([p(-2.5, 1), p(2.5, 1), p(4, 7), p(7, 12), p(-7, 12), p(-4, 7)], grad(72, 0, 86, 0, 0, 0.5), 1.5);
    const c = p(Math.sin(a) * 4, 15);
    ell(c[0], c[1], 2, 2, W, 0);
    twinkle(f, 2, 38, 84, 7, P);
    twinkle(f, 18, 118, 100, 7, P);
    twinkle(f, 34, 46, 118, 6, P);
    twinkle(f, 26, 108, 54, 6, P);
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
return portuguese_azulejo_chapel_mono;
},
function(){
const spore_moss_blowgun_mono = (() => {
  // 発光胞子を放つ苔むした森人の吹き筒　1-bit 12fps・48コマ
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
  const ux = 0.819, uy = -0.574;
  const at = (s, w) => [18 + ux * s - uy * w, 131 + uy * s + ux * w];
  function moss(s, w, r) {
    const [x, y] = at(s, w);
    ell(x, y, r, r * 0.85, (px, py) => dith(px, py, hash(px, py) > 0.7 ? 0.2 : clamp(0.55 + (px - x + py - y) / (r * 3))), 1.6);
  }
  function scene(f, a) {
    bake("tube", () => {
      cap(at(0, 0)[0], at(0, 0)[1], at(118, 0)[0], at(118, 0)[1], 8, 9, (x, y) => {
        const w = ((x - 18) * 0.574 + (y - 131) * 0.819) / 9;
        return dith(x, y, clamp(Math.abs(w + 0.35) * 0.75 - 0.05));
      }, 2.5);
      line([at(4, -4), at(114, -5)], W, 1.5);
      for (const s of [20, 52, 86]) {
        line([at(s, -10), at(s, 10)], K, 5);
        line([at(s, -8), at(s, 8)], W, 1.5);
      }
      const m = at(120, 0);
      ell(m[0], m[1], 6, 10, tone(0.3), 2.5, -0.611);
      ell(m[0] + 1, m[1] - 1, 3, 6, K, 0, -0.611);
      cap(at(1, 0)[0], at(1, 0)[1], at(9, 0)[0], at(9, 0)[1], 9, 9, tone(0.85), 2);
      // 巻きついた蔓と苔
      for (let s = 26; s < 108; s += 26) line([at(s, -9), at(s + 9, 9)], K, 2);
      for (const [s, w, r] of [[30, 5, 8], [39, 9, 6], [34, -6, 5], [66, -7, 8], [74, -5, 6], [70, 6, 5], [96, 7, 7], [104, -8, 5]]) moss(s, w, r);
      for (const [s, w] of [[26, 11], [44, 12], [62, -13], [80, -10], [99, 13]]) {
        const [x, y] = at(s, w);
        ell(x, y, 4.5, 4.5, ball(x, y, 5, 5, 0.35, 1), 1.8);
        dot(x - 2, y - 2, W); dot(x - 1, y - 2, W);
      }
    });
    // 翡翠の矢羽
    const tie = at(108, 7);
    for (const [len, t0, ph] of [[30, 1.2, 0], [34, 0.55, 1.6], [26, 1.85, 3]]) {
      const t = t0 + Math.sin(a + ph) * 0.09;
      const c = Math.cos(t), n = Math.sin(t), q = (u, v) => [tie[0] + c * u - n * v, tie[1] + n * u + c * v];
      line([q(0, 0), q(len * 0.35, 0)], K, 2.5);
      poly([q(len * 0.25, 0), q(len * 0.5, -6.5), q(len * 0.82, -5), q(len * 1.12, 0), q(len * 0.82, 5), q(len * 0.5, 6.5)],
        (x, y) => dith(x, y, ((x - tie[0]) * n - (y - tie[1]) * c) > 0 ? 0.55 : 0.08), 2);
      line([q(len * 0.3, 0), q(len * 0.95, 0)], K, 1);
    }
    ell(tie[0], tie[1], 4, 4, W, 2);
    // 胞子が三粒ふわり
    for (let i = 0; i < 3; i++) {
      const s = ((f + i * 16) % 48) / 48;
      const [mx, my] = at(122, 0);
      const x = mx + s * (14 + i * 3) + Math.sin(s * 8 + i) * 2, y = my - s * (30 - i * 6) - 3;
      const r = s < 0.2 ? 2 + s * 15 : 5 - (s > 0.75 ? (s - 0.75) * 10 : 0);
      for (let k = 0; k < 6; k++) {
        const t = k * 1.047 + a + i;
        line([[x + Math.cos(t) * (r + 2), y + Math.sin(t) * (r + 2)], [x + Math.cos(t) * (r + 3.5), y + Math.sin(t) * (r + 3.5)]], K, 1.5);
      }
      ell(x, y, r, r, ball(x, y, r, r, 0, 0.35), 1.8);
    }
    twinkle(f, 10, 44, 100, 6, P);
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
return spore_moss_blowgun_mono;
},
function(){
const star_moss_dew_cushion_mono = (() => {
  // 星形の極小葉が絨毯のように光る苔塊　1-bit 12fps・48コマ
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
  function star(x, y, r, rot, dark) {
    const p = [];
    for (let i = 0; i < 12; i++) {
      const t = rot + i * Math.PI / 6, q = i % 2 ? r * 0.36 : r;
      p.push([x + Math.cos(t) * q, y + Math.sin(t) * q * 0.85]);
    }
    poly(p, dark ? tone(0.3) : W, 1.3);
    dot(x, y, K);
  }
  function scene(f, a) {
    bake("moss", () => {
      // 土台の土
      ell(78, 121, 62, 20, (x, y) => (hash(x >> 1, y >> 1) > 0.78 ? W : dith(x, y, 0.82)), 2.5);
      ell(78, 101, 64, 39, (x, y) => dith(x, y, 0.72 + (y - 100) / 160), 2.5);
      // 星形の葉を奥から手前へ
      const list = [];
      for (let j = 0; j < 10; j++) {
        for (let i = 0; i < 14; i++) {
          const x = 18 + i * 9.4 + (j % 2) * 4.5 + (hash(i, j) - 0.5) * 4, y = 66 + j * 7.6 + (hash(j, i) - 0.5) * 4;
          const u = (x - 78) / 62, v = (y - 101) / 37;
          if (u * u + v * v < 1) list.push([x, y, i, j, u, v]);
        }
      }
      for (const [x, y, i, j, u, v] of list) {
        const shade = u * 0.5 + v * 0.8 + (hash(i + 7, j + 3) - 0.5) * 0.8;
        star(x, y, 6.5 + hash(i, j + 9) * 2, hash(i + 2, j) * 1.1, shade > 0.15);
      }
      // 胞子の柄
      for (const [x, y, h] of [[36, 82, 26], [62, 68, 30], [103, 70, 34], [126, 86, 22]]) {
        line([[x, y], [x + 1, y - h]], W, 2, 1.5);
        ell(x + 1, y - h - 3, 3, 5, tone(0.55), 2);
      }
    });
    // 朝露三粒
    const dews = [[50, 88, 15], [84, 74, 18], [111, 95, 14]];
    for (let i = 0; i < 3; i++) {
      const [x, y, r] = dews[i];
      const t = (f - i * 16 + 48) % 48;
      const q = t < 16 ? Math.sin(t * Math.PI / 3) * (1 - t / 16) * 2.5 : 0;
      const rx = r + q, ry = r * 0.93 - q, cy = y + q * 0.6;
      ell(x + 3, y + r - 1, r * 0.95, 4, K, 0);
      ell(x, cy, rx, ry, (px, py) => {
        const u = (px - x) / rx, v = (py - cy) / ry, d = u * u + v * v;
        const low = (u - 0.2) * (u - 0.2) + (v - 0.45) * (v - 0.45);
        if (low < 0.16) return W;
        return dith(px, py, clamp(d * d * 0.7 + (v < 0 ? 0.45 : 0.15) * (1 - d)));
      }, 2.5);
      ell(x - rx * 0.38, cy - ry * 0.4, r * 0.24, r * 0.18, W, 0, -0.7);
      dot(x - rx * 0.05, cy - ry * 0.62, W); dot(x - rx * 0.62, cy - ry * 0.05, W);
      twinkle(f, i * 16 + 2, x + r * 0.45, cy - r * 0.55, 9, P);
    }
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
return star_moss_dew_cushion_mono;
},
function(){
const mon_hourglass_sand_cat_mono = (() => {
  // さらさらの金砂でできた砂漠の子猫精　1-bit 12fps・48コマ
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
  const sand = (x, y, d) => {
    const h = hash(x, y);
    return h > 0.93 ? K : h < 0.05 ? W : dith(x, y, d);
  };
  const fur = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return sand(x, y, clamp(lo + (hi - lo) * (u * 0.55 + v * 0.75)));
  };
  function scene(f, a) {
    // 尾（砂が渦巻く）
    const tail = [[92, 120], [112, 126], [130, 118], [138, 102], [134, 86], [124 + Math.sin(a) * 4, 76 + Math.cos(a) * 2]];
    for (let i = 1; i < tail.length; i++) {
      cap(tail[i - 1][0], tail[i - 1][1], tail[i][0], tail[i][1], 10 - i * 1.1, 9 - i * 1.1, fur(132, 100, 16, 30, 0.15, 0.6), 2.2);
    }
    bake("body", () => {
      // 砂の山
      poly([[14, 141], [28, 132], [52, 128], [104, 129], [128, 134], [142, 141]], (x, y) => sand(x, y, 0.3), 2);
      for (let i = 0; i < 4; i++) line([[30 + i * 26, 137], [42 + i * 26, 135]], K, 1.5);
      // 胴と足
      ell(72, 108, 31, 29, fur(68, 104, 31, 29, 0.1, 0.65), 2.5);
      for (const x of [46, 98]) ell(x, 124, 15, 12, fur(x, 122, 15, 12, 0.15, 0.7), 2.2);
      ell(72, 104, 14, 19, (x, y) => sand(x, y, 0.04), 0);
      for (const x of [62, 82]) {
        cap(x, 106, x, 130, 7, 7, fur(x, 120, 9, 16, 0, 0.45), 2.2);
        ell(x, 132, 9, 6, fur(x, 131, 9, 6, 0, 0.35), 2.2);
        line([[x - 3, 133], [x - 3, 137]], K, 1.3); line([[x + 3, 133], [x + 3, 137]], K, 1.3);
      }
    });
    const tw = f % 24 < 8 ? Math.sin(f % 24 * Math.PI / 4) * 4 : 0;
    // 耳
    for (const s of [-1, 1]) {
      const tip = [72 + s * (38 + (s > 0 ? tw : -tw * 0.3)), 14 + (s > 0 ? tw * 0.5 : 0)];
      poly([[72 + s * 34, 56], tip, [72 + s * 8, 36]], (x, y) => sand(x, y, s > 0 ? 0.45 : 0.25), 2.8);
      poly([[72 + s * 29, 46], [tip[0] - s * 4, tip[1] + 10], [72 + s * 15, 37]], tone(0.8), 1);
    }
    // 頭
    ell(72, 62, 37, 30, fur(64, 56, 37, 30, 0.05, 0.6), 2.8);
    ell(72, 74, 17, 12, (x, y) => sand(x, y, 0.03), 0);
    for (const s of [-1, 1]) {
      const ex = 72 + s * 17;
      if (f >= 40 && f < 43) {
        line([[ex - 7, 62], [ex, 65], [ex + 7, 62]], K, 3);
      } else {
        ell(ex, 62, 9, 10, W, 2.2);
        ell(ex, 63, 6, 8, tone(0.75), 0);
        ell(ex, 63, 2.5, 7, K, 0);
        ell(ex - 3, 58, 2.6, 2.6, W, 0);
        dot(ex + 3, 67, W); dot(ex + 4, 67, W);
        line([[ex - 9, 57], [ex, 51], [ex + 9, 57]], K, 2);
      }
      for (const [dy, len] of [[0, 20], [6, 18]]) line([[72 + s * 24, 72 + dy], [72 + s * (24 + len), 70 + dy * 1.8]], K, 1.3);
    }
    poly([[68, 70], [76, 70], [72, 75]], K, 0);
    line([[72, 75], [72, 78], [68, 81], [65, 79]], K, 1.5); line([[72, 78], [76, 81], [79, 79]], K, 1.5);
    // 額の宝石と首の砂時計
    poly([[72, 36], [78, 44], [72, 52], [66, 44]], tone(0.45), 2);
    poly([[72, 38], [72, 44], [68, 44]], W, 0);
    line([[50, 86], [72, 93], [94, 86]], K, 2);
    poly([[65, 92], [79, 92], [74, 100], [79, 108], [65, 108], [70, 100]], W, 2);
    poly([[68, 93 + (f % 24) / 8], [76, 93 + (f % 24) / 8], [72, 99]], tone(0.7), 0);
    poly([[68, 107], [72, 107 - (f % 24) / 5], [76, 107]], tone(0.7), 0);
    line([[64, 91], [80, 91]], K, 3); line([[64, 109], [80, 109]], K, 3);
    // 舞う金砂
    const tx = tail[5][0], ty = tail[5][1];
    for (let i = 0; i < 16; i++) {
      const s = ((f + i * 3) % 48) / 48;
      const r = 5 + s * 16, t = i * 0.9 + s * 6.283;
      const x = tx + Math.cos(t) * r, y = ty - 6 + Math.sin(t) * r * 0.7 - s * 14;
      if (s < 0.45) ell(x, y, 1.6, 1.6, W, 1.3);
      else { dot(x, y, K); dot(x + 1, y, K); dot(x, y + 1, K); dot(x + 1, y + 1, K); }
    }
    twinkle(f, 6, 72, 42, 9, P);
    twinkle(f, 28, 36, 108, 6, P);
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
return mon_hourglass_sand_cat_mono;
},
function(){
const japanese_shichirin_grill_mono = (() => {
  // 珪藻土の丸い七輪炭火コンロと焼き網　1-bit 12fps・24コマ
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
  const clay = (x, y) => {
    const u = (x - 78) / 62;
    return hash(x, y) > 0.94 ? K : dith(x, y, clamp(Math.abs(u + 0.35) * 0.6 - 0.1));
  };
  const belly = (cy, ry) => {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20 * Math.PI;
      p.push([78 + Math.cos(t) * 57, cy + Math.sin(t) * ry]);
    }
    return p;
  };
  function scene(f, a) {
    bake("pot", () => {
      // 胴
      poly([[13, 68], [143, 68], [134, 122]].concat(belly(122, 19).slice(1, -1).map(p => [78 + (p[0] - 78) * 0.98, p[1]]), [[22, 122]]), clay, 2.8);
      // 真鍮の帯
      for (const [y, rx] of [[84, 62], [120, 57]]) {
        const p = [];
        for (let i = 0; i <= 24; i++) p.push([78 - Math.cos(i / 24 * Math.PI) * rx, y + Math.sin(i / 24 * Math.PI) * 17]);
        line(p, tone(0.55), 6, 1.5);
        line(p.map(q => [q[0], q[1] - 1]), W, 1);
        for (let i = 3; i < 24; i += 6) ell(p[i][0], p[i][1], 1.5, 1.5, W, 1.2);
      }
      // 上の縁
      ell(78, 66, 66, 26, clay, 2.8);
      ell(78, 65, 55, 20, K, 1);
      // 通気口
      poly([[56, 108], [100, 108], [100, 130], [56, 130]], tone(0.3), 2.5);
      poly([[61, 112], [95, 112], [95, 126], [61, 126]], K, 1);
    });
    const glow = (Math.sin(a) + 1) / 2;
    // 炭火
    const coals = [[44, 66, 18, 0.3], [70, 57, 20, -0.15], [101, 61, 19, 0.2], [62, 74, 22, -0.1], [96, 74, 20, -0.35], [118, 69, 12, 0.5]];
    for (let i = 0; i < coals.length; i++) {
      const [x, y, l, t] = coals[i];
      const heat = (Math.sin(a + i * 1.7) + 1) / 2;
      const c = Math.cos(t), n = Math.sin(t);
      cap(x - c * l / 2, y - n * l / 2, x + c * l / 2, y + n * l / 2, 6.5, 6.5, (px, py) => {
        const h = hash((px + i * 9) >> 1, py >> 1);
        if (h > 0.9 - heat * 0.35) return W;
        return dith(px, py, 0.95 - heat * 0.35);
      }, 1.8);
      line([[x - c * 4, y - 1], [x, y + 2], [x + c * 5, y - 1]], W, 1.5);
    }
    // 網
    for (let k = -4; k <= 4; k++) {
      const x = 78 + k * 12.5, hy = 21 * Math.sqrt(1 - Math.pow(k * 12.5 / 57, 2));
      line([[x, 65 - hy], [x, 65 + hy]], W, 1.6, 1);
    }
    for (let k = -2; k <= 2; k++) {
      const y = 65 + k * 8, hx = 57 * Math.sqrt(1 - Math.pow(k * 8 / 22, 2));
      line([[78 - hx, y], [78 + hx, y]], W, 1.6, 1);
    }
    const rim = [];
    for (let i = 0; i <= 48; i++) rim.push([78 + Math.cos(i / 48 * 6.283) * 57, 65 + Math.sin(i / 48 * 6.283) * 21]);
    line(rim, W, 3, 1.8);
    // 窓の火
    for (let i = 0; i < 5; i++) {
      const h = 4 + ((f * 3 + i * 7) % 12) * 0.6;
      poly([[63 + i * 6, 126], [66 + i * 6, 126 - h], [70 + i * 6, 126]], tone(0.1 + (1 - glow) * 0.3), 0);
    }
    // 火の粉と熱気
    for (let i = 0; i < 9; i++) {
      const s = ((f + i * 8) % 24) / 24;
      const x = 42 + i * 9 + Math.sin(s * 7 + i) * 4, y = 52 - s * (26 + (i % 3) * 9);
      if (s < 0.65) spark(x, y, i % 3 === 0 ? 3.5 : 2);
      else { dot(x, y, K); dot(x + 1, y, K); dot(x, y - 1, K); }
    }
    for (const [x0, ph] of [[48, 0], [112, 2]]) {
      const p = [];
      for (let y = 40; y >= 12; y -= 4) p.push([x0 + Math.sin(y * 0.22 + a + ph) * 4, y]);
      line(p, W, 2, 1.5);
    }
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
return japanese_shichirin_grill_mono;
},
function(){
const fx_peacock_feather_fan_mono = (() => {
  // 孔雀色の七色羽根が扇状に広がる幻惑　1-bit 12fps・48コマ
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

  const P = 48;
  const px0 = 78, py0 = 128;
  function feather(t, len, f, i) {
    const s = Math.sin(t), c = -Math.cos(t);
    const q = (u, v) => [px0 + s * u - c * v, py0 + c * u + s * v];
    const shape = [q(len * 0.22, 0), q(len * 0.5, -10), q(len * 0.72, -16), q(len * 0.92, -13), q(len * 1.02, 0), q(len * 0.92, 13), q(len * 0.72, 16), q(len * 0.5, 10)];
    poly(shape, (x, y) => {
      const u = (x - px0) * s + (y - py0) * c, v = -(x - px0) * c + (y - py0) * s;
      const barb = (((u - Math.abs(v) * 1.15) % 5) + 5) % 5;
      return barb < 2 ? K : dith(x, y, i % 2 ? 0.3 : 0.05);
    }, 2.2);
    line([q(4, 0), q(len * 0.68, 0)], W, 2, 1.2);
    // 目玉模様（虹色の瞬き）
    const m = q(len * 0.78, 0), ph = (f + i * 7) % 24;
    ell(m[0], m[1], 10.5, 12, W, 1.8, t);
    ell(m[0], m[1], 8.5, 9.5, ph < 8 ? tone(0.3) : ph < 16 ? tone(0.55) : tone(0.8), 1, t);
    ell(m[0] - s * 1, m[1] - c * 1, 5.5, 6, K, 0, t);
    ell(m[0] - s * 2, m[1] - c * 2, 2.8, 3, ph < 12 ? W : tone(0.45), 0, t);
    dot(m[0] - 2, m[1] - 2, W);
  }
  function scene(f, a) {
    const open = 0.84 + 0.16 * Math.sin(a - 1.57) + (f > 16 && f < 32 ? 0.03 * Math.sin((f - 16) * Math.PI / 8) : 0);
    for (const i of [0, 6, 1, 5, 2, 4, 3]) feather((i - 3) * 0.37 * open, 94 - Math.abs(i - 3) * 7, f, i);
    // 根元の飾り
    for (const d of [-1, 1]) line([[px0, py0], [px0 + d * 12, 138], [px0 + d * 24, 134]], W, 3, 2);
    ell(px0, py0, 11, 11, ball(px0, py0, 11, 11, 0, 0.85), 2.5);
    ell(px0, py0, 4.5, 4.5, K, 0); dot(px0 - 1, py0 - 1, W);
    // 光の尾と光粉
    for (let i = 0; i < 14; i++) {
      const s = ((f + i * 7) % 48) / 48;
      const t = (i / 13 - 0.5) * 2.8, r = 100 + s * 18;
      const x = px0 + Math.sin(t) * r * 0.54 + Math.sin(a + i) * 3, y = Math.max(16, py0 - Math.cos(t) * r * 0.98);
      const rr = Math.sin(s * Math.PI) * 4;
      if (rr > 2) spark(x, y, rr); else { dot(x, y, K); dot(x + 1, y, K); dot(x, y + 1, K); dot(x + 1, y + 1, K); }
    }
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
return fx_peacock_feather_fan_mono;
},
function(){
const medical_suture_scissors_mono = (() => {
  // 糸を掬う小さな鉤付き抜糸ばさみ　1-bit 12fps・36コマ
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
  const ox = 72, oy = 74;
  const steel = (ang, side) => (x, y) => {
    const v = -(x - ox) * Math.sin(ang) + (y - oy) * Math.cos(ang);
    return dith(x, y, clamp(0.2 + v * side * 0.06));
  };
  const frameOf = ang => (u, v) => [ox + Math.cos(ang) * u - Math.sin(ang) * v, oy + Math.sin(ang) * u + Math.cos(ang) * v];
  // 刃は左上、持ち手は右下。hook のある刃は先端近くに三日月のくぼみ
  function half(ang, side, hook) {
    const q = frameOf(ang), k = v => v * side, j = v => -v * side;
    const a1 = q(26, k(11)), a2 = q(42, k(19));
    cap(ox, oy, a1[0], a1[1], 7, 5, steel(ang, side), 2.2);
    cap(a1[0], a1[1], a2[0], a2[1], 5, 4.5, steel(ang, side), 2.2);
    const rc = q(53, k(24));
    ell(rc[0], rc[1], 17, 15, (x, y) => (Math.hypot(x - rc[0], y - rc[1]) < 9 ? 0 : dith(x, y, clamp(0.25 + (x - rc[0] + y - rc[1]) / 36))), 2.5);
    const hole = [];
    for (let i = 0; i <= 24; i++) hole.push([rc[0] + Math.cos(i / 24 * 6.283) * 8.5, rc[1] + Math.sin(i / 24 * 6.283) * 8.5]);
    line(hole, K, 2);
    const edge = hook
      ? [q(3, j(-8)), q(-34, j(-6)), q(-37, j(2)), q(-43, j(4)), q(-49, j(1)), q(-51, j(-9)), q(-62, j(-6)), q(-70, j(2)), q(-56, j(9)), q(-30, j(11)), q(3, j(8))]
      : [q(3, j(-8)), q(-40, j(-5)), q(-68, j(0)), q(-54, j(8)), q(-30, j(10)), q(3, j(8))];
    poly(edge, steel(ang, side), 2.8);
    line([q(-4, j(3)), q(-36, j(6)), q(-58, j(3))], W, 1.8);
    line([q(-6, j(-2)), q(-30, j(-1))], K, 1);
  }
  function scene(f, a) {
    const open = f < 10 ? 1 : f < 14 ? 1 - (f - 10) / 4 : f < 22 ? 0 : f < 30 ? (f - 22) / 8 : 1;
    const g2 = 0.06 + open * 0.24;
    const base = 0.74;
    half(base - g2, -1, false);
    half(base + g2, 1, true);
    // ねじ
    ell(ox, oy, 7.5, 7.5, ball(ox, oy, 8, 8, 0, 0.8), 2);
    line([[ox - 3, oy + 3], [ox + 3, oy - 3]], K, 2.5);
    // くぼみに掛かる縫合糸
    const h = frameOf(base + g2)(-43, 1);
    const sag = Math.sin(a) * 3;
    const thread = [[13, 138], [16 + sag, 118], [h[0] - 14 - sag, h[1] + 34], [h[0] - 5, h[1] + 11], h, [h[0] + 1, h[1] - 12], [h[0] - 11 - sag, h[1] - 19]];
    line(thread, tone(0.85), 3, 1.6);
    for (let i = 0; i < thread.length - 1; i++) dot((thread[i][0] + thread[i + 1][0]) / 2, (thread[i][1] + thread[i + 1][1]) / 2, W);
    ell(thread[2][0], thread[2][1], 4, 4, tone(0.7), 2);
    line([[thread[2][0], thread[2][1]], [thread[2][0] - 9, thread[2][1] + 4 + sag]], K, 2.5);
    twinkle(f, 12, h[0] + 1, h[1] - 1, 11, P);
    twinkle(f, 26, 100, 98, 7, P);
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
return medical_suture_scissors_mono;
},
function(){
const camel_cushioned_foot_mono = (() => {
  // 砂に沈まないラクダの広い足裏　1-bit 12fps・36コマ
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
  function scene(f, a) {
    const lift = f < 18 ? Math.round(Math.sin(f / 18 * Math.PI) * 13) : 0;
    const t = f - 18;
    const sq = t >= 0 && t < 14 ? Math.sin(t / 14 * Math.PI) : 0;
    const fur = (cx, w) => (x, y) => {
      const h = hash(x, (y + lift) >> 2);
      if (h > 0.9) return K;
      return dith(x, y, clamp(0.24 + (x - cx) / w * 0.5 + (h < 0.12 ? -0.2 : 0)));
    };
    const Y = -lift;
    // 脚
    poly([[58, 12], [98, 12], [94, 36], [92, 60 + Y / 2], [103, 92 + Y], [53, 92 + Y], [64, 60 + Y / 2], [62, 36]], fur(78, 30), 2.8);
    for (let i = 0; i < 6; i++) {
      const x = 64 + i * 5.6;
      line([[x, 46 + Y / 3 + (i % 2) * 4], [x - 1, 58 + Y / 3 + (i % 2) * 4]], K, 1.3);
      line([[x + 2, 20 + (i % 3) * 3], [x + 1, 30 + (i % 3) * 3]], K, 1.3);
    }
    // はみ出す肉球
    const w = 57 + sq * 8, py = 122 + Y + sq;
    ell(78, py, w, 14 - sq * 2, (x, y) => (hash(x >> 1, y >> 1) > 0.84 ? W : dith(x, y, y > py + 4 ? 0.94 : 0.76)), 2.8);
    // 二本の太い指
    for (const s of [-1, 1]) {
      const c = 78 + s * (23 + sq * 6), y0 = Y + sq * 3;
      const toe = [[78 + s * 2, 84 + Y], [78 + s * 24, 86 + Y], [c + s * 22, 100 + y0], [c + s * 24, 118 + y0], [c + s * 14, 127 + y0], [c - s * 14, 127 + y0], [78 + s * 1, 116 + y0]];
      poly(toe, fur(c - 8, 36), 3);
      line([[c - 14, 101 + y0], [c - 6, 96 + y0], [c + 4, 95 + y0]], W, 4);
      // 爪（下向きに尖る）
      const nx = c + s * 4, ny = 122 + y0;
      poly([[nx - 8, ny - 6], [nx - 3, ny - 9], [nx + 3, ny - 9], [nx + 8, ny - 6], [nx + 6 + s, ny + 4], [nx + s * 4, ny + 13], [nx - 6 + s, ny + 4]], (x, y) => dith(x, y, x < nx - 1 ? 0.45 : 0.85), 2.8);
      line([[nx - 7, ny - 6], [nx - 3, ny - 8], [nx + 3, ny - 8], [nx + 7, ny - 6]], W, 2.5);
      line([[nx - 4, ny - 3], [nx - 3, ny + 2], [nx + s * 2, ny + 7]], W, 1.8);
    }
    line([[78, 86 + Y], [78, 118 + Y]], K, 4);
    // 砂地
    const ground = [];
    for (let x = 14; x <= 144; x += 10) ground.push([x, 136 + Math.sin(x * 0.07) * 2 + (x > 30 && x < 126 ? sq * 2 : -sq)]);
    ground.push([142, 144], [14, 144]);
    poly(ground, (x, y) => (hash(x, y) > 0.86 ? K : dith(x, y, 0.1 + (y - 134) / 40)), 2.2);
    line([[22, 141], [52, 140]], K, 1); line([[90, 141], [128, 140]], K, 1);
    if (t >= 0 && t < 12) {
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const x = 78 + s * (58 + t * (0.8 + i * 0.3) - i * 3), y = 132 - Math.sin(t / 12 * Math.PI) * (5 + i * 6);
          ell(Math.max(14, Math.min(142, x)), y, 3.5 - t * 0.18, 3 - t * 0.15, W, 1.5);
        }
      }
    }
    twinkle(f, 6, 132, 52, 6, P);
    twinkle(f, 24, 24, 68, 6, P);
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
return camel_cushioned_foot_mono;
}
]);
