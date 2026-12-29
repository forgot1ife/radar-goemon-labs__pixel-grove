window.pixelBatch("7771-mono",[
function(){
const hearing_aid_dryer_box_mono = (() => {
  // 補聴器の乾燥ケース　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  const pool = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && dx * dx + dy * dy <= r * r + 0.8;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  function oval(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 24); i++) {
      const a = a0 + (a1 - a0) * i / (n || 24);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  function group(fn, line) {
    const prev = g;
    const t = pool.pop() || new Uint8Array(N);
    g = t; fn(); g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; t[i] = 0; }
    pool.push(t);
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }

  function shell() {
    // ふた（外側）
    rrect(24, 12, 108, 80, 24, grad(30, 14, 128, 90, 0, 0.55), 3);
    path([[34, 24], [44, 17], [70, 16]], 0, 3);
    // 蝶番
    for (const x of [38, 102]) rrect(x, 87, 16, 9, 2, 0.6, 3);
  }
  function lidInside(f, a) {
    rrect(32, 20, 92, 66, 18, 1, 0);
    // 除菌の光：中心から広がる
    const p = 0.5 + 0.5 * Math.sin(a * 2);
    area(33, 21, 122, 84, (x, y) => {
      const dx = Math.max(32 + 18 - x, 0, x - (123 - 18)), dy = Math.max(20 + 18 - y, 0, y - (85 - 18));
      return dx * dx + dy * dy <= 16 * 16;
    }, (x, y) => {
      const d = Math.hypot((x - 78) / 44, (y - 56) / 32);
      const ray = Math.sin(Math.atan2(y - 74, x - 78) * 14 + a) > 0.4 ? 0.12 : 0;
      return clamp((d - 0.2 - p * 0.18) * 1.15) - ray;
    }, 0);
    // 光源
    rrect(58, 25, 40, 9, 4, 0, 2);
    for (let i = 0; i < 5; i++) ell(64 + i * 7, 29, 2, 2, p > 0.5 ? 0.15 : 0.55, 1);
    for (let i = -3; i <= 3; i++) {
      const x = 78 + i * 7, y = 38, L = 5 + p * 7 - Math.abs(i);
      seg(x + i * 1.5, y, x + i * 3.2, y + L, 0, 1.6);
    }
  }
  function base() {
    // 台座
    rrect(12, 98, 132, 44, 18, grad(12, 100, 144, 142, 0, 0.7), 3);
    ell(78, 101, 66, 15, grad(20, 90, 136, 116, 0, 0.35), 3);
    ell(78, 101, 56, 11, (x, y) => (y < 96 ? 0.75 : 0.45), 2);
    path(oval(78, 101, 61, 13, 0.3, 2.8, 30), 0, 2);
    path(oval(78, 118, 62, 11, 0.45, 2.7, 26), 1, 1);
    // 操作部
    rrect(62, 123, 32, 11, 5, 0.1, 2);
    path([[68, 128], [88, 128]], 1, 2);
  }
  function aid() {
    // 耳かけ型の本体
    const spine = bez([50, 99], [44, 70], [78, 64], [92, 82], 20);
    group(() => {
      for (let i = 0; i < 20; i++) {
        const r0 = 11 - Math.abs(i - 6) * 0.3;
        cap(spine[i][0], spine[i][1], spine[i + 1][0], spine[i + 1][1], r0, r0, 0.12, 0);
      }
    }, 3);
    path(spine.map(p => [p[0] + 3, p[1] + 5]).slice(2, 19), 0.55, 4);
    path(spine.map(p => [p[0] - 2, p[1] - 4]).slice(3, 16), 0, 3);
    path(spine.map(p => [p[0] + 1, p[1] + 1]).slice(2, 17), 1, 1);
    for (const i of [6, 10]) ell(spine[i][0] - 1, spine[i][1] - 3, 2.5, 2.5, 0.8, 1);
    // チューブと耳せん
    const tubePts = bez([92, 82], [112, 84], [116, 92], [106, 101], 14);
    path(tubePts, 0, 4, 2);
    path(tubePts.map(p => [p[0] + 1, p[1] + 1]), 0.5, 1);
    ell(104, 103, 9, 7.5, ball(104, 103, 11, 10, 0.05, 0.9), 3);
    ell(98, 105, 4, 5.5, 0.6, 2);
    dot(101, 99, 2); dot(102, 99, 2);
  }
  function scene(f, a) {
    bake("shell", shell);
    lidInside(f, a);
    bake("base", base);
    bake("aid", aid);
    // 操作ランプ
    ell(109, 128, 4.5, 4.5, 1, 2);
    ell(109, 128, Math.floor(f / 8) % 2 ? 1.5 : 3, Math.floor(f / 8) % 2 ? 1.5 : 3, 0, 0);
    // 飛んでいく湿気
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48;
      const x = [40, 118, 62, 100, 24, 134][i] + Math.sin(t * 7 + i) * 3;
      const y = [92, 92, 66, 64, 76, 78][i] - t * 30;
      const r = 4 * Math.sin(t * Math.PI);
      if (r > 1) {
        group(() => {
          poly([[x, y - r * 2], [x + r * 0.8, y - r * 0.4], [x - r * 0.8, y - r * 0.4]], 0, 0);
          ell(x, y, r, r, 0, 0);
        }, 2);
        dot(x + 1, y + 1, 1);
      }
    }
    twinkle(f, 0, 46, 74, 8);
    twinkle(f, 16, 112, 36, 7);
    twinkle(f, 32, 84, 66, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hearing_aid_dryer_box_mono;
},
function(){
const cedar_moth_rings_mono = (() => {
  // 杉の防虫リング　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const p = (x - cx) * c + (y - cy) * s, q = (y - cy) * c - (x - cx) * s;
      const u = p / (rx + 0.3), v = q / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const m = p / (rx - w), n = q / (ry - w);
      return m * m + n * n > 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && dx * dx + dy * dy <= r * r + 0.8;
    }, tone, line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function oval(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 24); i++) {
      const a = a0 + (a1 - a0) * i / (n || 24);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
  };
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }

  function wheel(x, y, r, ph) {
    // 厚み
    ring(x + 4, y + 4, r, r, r * 0.6, 0.88, 3);
    // 木目の輪（中心を少しずらした同心円）
    const gx = x + Math.cos(ph) * 3, gy = y + Math.sin(ph) * 3;
    ring(x, y, r, r, r * 0.6, (px, py) => {
      const d = Math.sqrt((px - gx) * (px - gx) + (py - gy) * (py - gy));
      const grain = (d + ((px * 3 + py) % 7 < 2 ? 0.8 : 0)) % 4.6 < 1.3;
      const light = clamp((px - x + py - y) / (r * 2) + 0.35);
      return 0.1 + light * 0.45 + (grain ? 0.46 : 0);
    }, 3);
    path(oval(x, y, r - 3, r - 3, 3.3, 4.5, 10), 0, 2.4);
    path(oval(x, y, r * 0.4 + 3, r * 0.4 + 3, 0.3, 1.5, 8), 0, 1.6);
    // 吊り紐の結び
    rrect(x - 5, y - r - 2, 10, 14, 3, (px) => (px % 3 === 0 ? 1 : 0.35), 3);
  }
  function scene(f, a) {
    const sw = Math.sin(a) * 0.03;
    const c = Math.cos(sw), s = Math.sin(sw);
    const R = (x, y) => [78 + x * c - (y - 14) * s, 14 + x * s + (y - 14) * c];
    const P = pts => pts.map(p => R(p[0], p[1]));
    // フック
    const hook = P([[0, 50], [0, 38], [10, 31], [12, 22], [6, 15], [-3, 14], [-9, 20], [-9, 25]]);
    path(hook, 0.25, 6, 3);
    path(hook.map(p => [p[0] - 1, p[1] - 1]), 0, 1.5);
    // 木の肩
    const bar = P([[-60, 72], [-58, 66], [-10, 45], [0, 42], [10, 45], [58, 66], [60, 72], [54, 74], [0, 55], [-54, 74]]);
    poly(bar, (x, y) => {
      const grain = Math.sin(y * 1.5 + Math.sin(x * 0.09) * 3) > 0.6;
      return 0.14 + (grain ? 0.5 : 0);
    }, 3);
    path(P([[-55, 66], [-8, 47], [8, 47]]), 0, 2);
    // 三つの輪
    const rings = [[-33, 103, 0, 0.9], [33, 103, 2, 0.9], [0, 109, 4, 1]];
    for (const [ox, oy, ph, k] of rings) {
      const top = R(ox * 0.95, ox ? 66 : 50);
      const swing = Math.sin(a * 2 + ph) * 1.8;
      const q = R(ox, oy), x = Math.round(q[0] + swing), y = Math.round(q[1]), r = Math.round(29 * k) + (k < 1 ? 1 : 0);
      seg(top[0], top[1], x, y - r + 3, 0.9, 7, 3);
      // 輪は一度だけ描き、揺れに合わせて動かす
      bake("ring" + ph, () => wheel(78, 80, r, ph), x - 78, y - 80);
    }
    // 中央のつまみ
    const m = R(0, 49);
    ell(m[0], m[1], 7, 7, ball(m[0], m[1], 9, 9, 0, 0.75), 3);
    // 立ち昇る香り
    const seeds = [[22, 98], [132, 100], [30, 54], [122, 50], [20, 66], [136, 70], [52, 42], [106, 40]];
    seeds.forEach((p, i) => {
      const t = ((f + i * 12) % 48) / 48;
      const k = Math.sin(t * Math.PI);
      const x = p[0] + Math.sin(t * TAU + i) * 4, y = p[1] - t * 24 + 6;
      if (k < 0.3) return;
      if (i % 2) {
        const ang = t * 3 + i, L = 7 * k, dx = Math.cos(ang) * L, dy = Math.sin(ang) * L;
        poly([[x - dx, y - dy], [x - dy * 0.5, y + dx * 0.5], [x + dx, y + dy], [x + dy * 0.5, y - dx * 0.5]], 0.3, 2);
        seg(x - dx * 0.7, y - dy * 0.7, x + dx * 0.7, y + dy * 0.7, 0, 1);
      } else {
        path([[x, y + 6 * k], [x - 3 * k, y + 2 * k], [x + 3 * k, y - 2 * k], [x, y - 6 * k]], 0, 2, 2);
      }
    });
    twinkle(f, 6, 40, 92, 6);
    twinkle(f, 22, 102, 116, 6);
    twinkle(f, 36, 92, 22, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cedar_moth_rings_mono;
},
function(){
const fx_origami_bird_burst_mono = (() => {
  // 舞い上がる折り鶴の光渦　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・泡・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        if (q[2] < 0.5) continue;
        const r = Math.round((pass ? q[2] : q[2] + (edge || 1.4)) * 2) / 2;
        for (const o of disc(r)) dot(Math.round(q[0]) + o[0], Math.round(q[1]) + o[1], pass ? 2 : 1);
      }
    }
  }

  function crane(x, y, s, dir, flap) {
    const P = (u, v) => [x + u * s * 1.08 * dir, y + v * s * 1.08];
    const F = (pts, t) => {
      const q = pts.map(p => P(p[0], p[1]));
      poly(q, t, 2);
    };
    const tip = -22 + flap * 34;
    // 奥の翼
    F([[-5, 0], [-12, tip * 0.85 - 2], [7, 1]], 0.4);
    // 尾と首
    F([[-6, 2], [-24, -9], [-9, 8]], 0.12);
    F([[5, 3], [16, -13], [13, 7]], 0.06);
    F([[16, -13], [25, -8], [15, -7]], 0.55);
    // 胴
    F([[-10, 3], [1, -3], [14, 5], [1, 11]], 0);
    F([[-10, 3], [1, 11], [14, 5], [1, 5]], 0.22);
    // 手前の翼
    F([[-10, 3], [0, tip], [10, 4]], 0);
    F([[0, tip], [10, 4], [1, 5]], 0.16);
  }
  function scene(f, a) {
    const pos = (p) => {
      const th = p * TAU * 1.75 + 0.6;
      const rad = 48.5 - p * 15;
      return [78 + Math.cos(th) * rad, 132 - p * 108 + Math.sin(th) * 11, Math.sin(th)];
    };
    // 光の渦
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 92; i++) {
        const p = i / 92;
        const m = (((i - f * 2 + k * 8) % 16) + 16) % 16;
        if (m > 9) continue;
        const q = pos(p);
        const r = (1 - m / 10) * 2.6 * Math.min(1, Math.sin(p * Math.PI) * 2.5);
        beads([[q[0] + (k ? 7 : -2), q[1] + (k ? 9 : 4), r]], 1.2);
      }
    }
    const birds = [];
    for (let i = 0; i < 7; i++) {
      const p = (i / 7 + f / 48) % 1;
      const q = pos(p);
      const size = Math.min(1, p * 7 + 0.15, (1 - p) * 7 + 0.15) * (0.94 + q[2] * 0.16);
      const th = p * TAU * 1.75 + 0.6;
      birds.push({ q, size, dir: -Math.sin(th) >= 0 ? 1 : -1, flap: 0.5 - 0.5 * Math.cos(a * 4 + i * 1.7) });
    }
    birds.sort((m, n) => m.q[2] - n.q[2]);
    for (const b of birds) {
      if (b.size < 0.45) spark(b.q[0], b.q[1], 2 + b.size * 8);
      else crane(b.q[0], b.q[1], b.size, b.dir, b.flap);
    }
    const sp = [[24, 30], [132, 40], [20, 96], [138, 104], [78, 76], [60, 18]];
    sp.forEach((p, i) => twinkle(f, i * 8, p[0], p[1], 5 + (i % 3)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_origami_bird_burst_mono;
},
function(){
const tetherball_pole_spin_mono = (() => {
  // テザーボール　12fps・24コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && dx * dx + dy * dy <= r * r + 0.8;
    }, tone, line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  function oval(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 24); i++) {
      const a = a0 + (a1 - a0) * i / (n || 24);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
  };
  // 軸に直交する向きの丸み。half は半径
  const tube = (x0, y0, x1, y1, half, lo, hi) => {
    let dx = x1 - x0, dy = y1 - y0;
    const L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.2 < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / half;
      return lo + (hi - lo) * clamp(Math.abs(s + 0.45) * 0.75);
    };
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・泡・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        if (q[2] < 0.5) continue;
        const r = Math.round((pass ? q[2] : q[2] + (edge || 1.4)) * 2) / 2;
        for (const o of disc(r)) dot(Math.round(q[0]) + o[0], Math.round(q[1]) + o[1], pass ? 2 : 1);
      }
    }
  }

  function stand() {
    ell(70, 134, 36, 10, 0.85, 3);
    ell(70, 130, 34, 9, grad(36, 122, 104, 138, 0, 0.55), 2);
    ell(70, 129, 18, 5, 0.6, 1);
    for (const x of [46, 94]) { ell(x, 130, 3, 2, 0, 1); dot(x, 130, 1); }
  }
  function pole() {
    rrect(65, 24, 11, 106, 3, tube(70, 24, 70, 130, 6, 0, 0.8), 3);
    seg(68, 30, 68, 124, 0, 2);
    rrect(62, 118, 17, 9, 2, grad(62, 118, 79, 126, 0.1, 0.8), 2);
    ell(70, 20, 8, 8, ball(70, 20, 10, 10, 0.15, 1), 3);
    dot(67, 17, 2); dot(68, 17, 2); dot(67, 18, 2);
  }
  function ball3(x, y, r, rot) {
    ell(x, y, r, r, ball(x, y, r * 1.2, r * 1.2, 0, 0.62), 3);
    // 三方向の縫い目
    for (let k = 0; k < 3; k++) {
      const t = rot + k * TAU / 3, c = Math.cos(t), s = Math.sin(t);
      const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      for (const off of [0, 6]) {
        const q = bez(P(off * 0.4, off * 0.3), P(r * 0.45, -r * 0.1 + off), P(r * 0.7, r * 0.15 + off * 0.8), P(r * (off ? 0.72 : 0.94), r * (off ? 0.66 : 0.3)), 10);
        path(q, 1, 1.4);
      }
    }
    path(oval(x, y, r - 3, r - 3, 3.4, 4.5, 8), 0, 2);
  }
  function scene(f, a) {
    bake("stand", stand);
    const at = t => [73 + Math.cos(t) * 45, 90 + Math.sin(t) * 20 - Math.cos(t) * 8];
    const b = at(a + 0.5), front = Math.sin(a + 0.5) >= 0;
    const r = 16 + Math.sin(a + 0.5) * 2.5;
    const rope = () => {
      const knot = [70 + Math.cos(a + 0.5) * 6, 46 + Math.sin(a + 0.5) * 2];
      const mid = [(knot[0] + b[0]) / 2, (knot[1] + b[1]) / 2 + 5];
      const line = bez(knot, mid, mid, [b[0], b[1] - r + 2], 18);
      path(line, 0, 5.4, 1);
      path(line, 1, 2.2);
    };
    // 勢いの軌跡
    const trail = () => {
      for (let i = 2; i <= 9; i++) {
        const p = at(a + 0.5 - i * 0.17);
        const behind = Math.sin(a + 0.5 - i * 0.17) < 0;
        if (behind === !front) beads([[p[0], p[1], (10 - i) * 0.55]], 1.4);
      }
    };
    if (!front) { trail(); rope(); ball3(b[0], b[1], r, a * 2); }
    bake("pole", pole);
    // 支柱に巻き付く紐
    for (let i = 0; i < 6; i++) {
      const y = 29 + i * 4 + ((f % 6) < 3 ? 0 : 1);
      path([[63, y], [70, y + 3], [78, y + 1]], 1, 4);
      path([[64, y], [70, y + 2.5], [77, y + 1]], 0, 1.6);
    }
    if (front) { trail(); rope(); ball3(b[0], b[1], r, a * 2); }
    twinkle(f, 0, 83, 18, 6, 24);
    twinkle(f, 12, 26, 44, 6, 24);
    twinkle(f, 6, 128, 40, 6, 24);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    g.fill(0);
    scene(f, f / 24 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tetherball_pole_spin_mono;
},
function(){
const electric_fabric_press_mono = (() => {
  // 大型衣類プレス機　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && dx * dx + dy * dy <= r * r + 0.8;
    }, tone, line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function oval(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 24); i++) {
      const a = a0 + (a1 - a0) * i / (n || 24);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
  };
  // 軸に直交する向きの丸み。half は半径
  const tube = (x0, y0, x1, y1, half, lo, hi) => {
    let dx = x1 - x0, dy = y1 - y0;
    const L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.2 < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / half;
      return lo + (hi - lo) * clamp(Math.abs(s + 0.45) * 0.75);
    };
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }

  function base() {
    // 背面の支柱
    rrect(62, 62, 32, 44, 4, tube(78, 62, 78, 106, 17, 0.25, 0.95), 3);
    // 台座
    rrect(26, 112, 104, 26, 7, grad(26, 112, 130, 138, 0, 0.45), 3);
    path([[30, 117], [126, 117]], 1, 1);
    for (const x of [34, 108]) rrect(x, 137, 14, 6, 2, 0.85, 3);
    // 操作部
    ell(41, 128, 5, 5, ball(41, 128, 7, 7, 0.3, 1), 2);
    ell(55, 128, 4, 4, 0.55, 2);
    rrect(84, 124, 38, 9, 3, 0.92, 2);
    for (let x = 88; x < 118; x += 6) rrect(x, 126, 3, 5, 1, 0, 0);
    // 布張りの受け台
    ell(78, 111, 52, 9, 0.75, 3);
    rrect(28, 101, 101, 10, 5, (x, y) => ((x + y) % 5 === 0 || (x - y + 200) % 5 === 0 ? 0.9 : 0.05), 3);
    // 畳んだ布
    rrect(42, 96, 72, 7, 3, hatch(4, 1, 0, 1), 2);
  }
  function head(y) {
    // y は熱板の下面
    const top = [[38, y - 38], [118, y - 38], [134, y - 20], [22, y - 20]];
    poly(top, grad(38, y - 40, 112, y - 18, 0, 0.22), 3);
    rrect(22, y - 21, 113, 16, 6, grad(22, y - 20, 134, y - 6, 0.08, 0.5), 3);
    path([[28, y - 18], [96, y - 18]], 0, 2);
    rrect(28, y - 6, 101, 6, 2, 0.8, 3);
    seg(32, y - 4, 124, y - 4, 0.25, 1);
    // 通気口
    for (let k = 0; k < 5; k++) seg(38 + k * 7, y - 14, 38 + k * 7, y - 9, 1, 3);
    rrect(90, y - 16, 32, 8, 3, 1, 2);
    seg(93, y - 13, 104, y - 13, 0, 2);
    // 持ち手
    for (const x of [52, 98]) rrect(x, y - 46, 9, 16, 2, 0.45, 3);
    rrect(40, y - 54, 77, 11, 5, tube(40, y - 49, 116, y - 49, 6, 0, 0.75), 3);
    seg(46, y - 52, 82, y - 52, 0, 2);
  }
  function scene(f, a) {
    let k;
    if (f < 8) k = 0;
    else if (f < 18) k = (f - 8) / 10;
    else if (f < 32) k = 1;
    else if (f < 42) k = 1 - (f - 32) / 10;
    else k = 0;
    k = k * k * (3 - 2 * k);
    const y = Math.round(78 + k * 19);
    bake("base", base);
    // 熱板の支え
    rrect(69, y - 8, 18, Math.max(4, 98 - y), 2, tube(78, y, 78, y + 20, 10, 0, 0.6), 2);
    head(y);
    // ランプ
    ell(69, 128, 4, 4, k > 0.9 && Math.floor(f / 3) % 2 === 0 ? 0 : 0.85, 2);
    // 左右へ噴き出す蒸気
    if (f >= 18 && f < 38) {
      const t = (f - 18) / 20;
      for (const s of [-1, 1]) {
        // 丸い雲を1つずつ重ねて、もこもこの輪郭を残す
        const grow = Math.sin(Math.min(1, t * 1.05) * Math.PI);
        const cx = 78 + s * (54 + t * 3), cy = 98 - t * t * 34;
        for (const [dx, dy, r] of [[-2, 9, 5], [5, 3, 6.5], [-3, -8, 6], [4, -13, 4], [-4, 1, 7.5]]) {
          const rr = r * grow;
          if (rr < 1.5) continue;
          const x = cx + s * dx * (0.5 + t * 0.4), y = cy + dy * (0.5 + t * 0.9);
          ell(x, y, rr, rr, 0, 2);
          if (rr > 3.5) path(oval(x, y, rr - 2, rr - 2, 0.4, 2.0, 6), 0.5, 1);
        }
        if (f < 25) for (let j = -1; j <= 1; j++) seg(78 + s * 59, 98 + j * 7, 78 + s * Math.min(69, 63 + (f - 18)), 98 + j * 12, 1, 2);
      }
    }
    twinkle(f, 0, 44, y - 30, 7);
    twinkle(f, 24, 126, y - 36, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_fabric_press_mono;
},
function(){
const desk_calendar_flip_blocks_mono = (() => {
  // サイコロを回して日付を組む万年暦文具　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  const PIPS = { 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]] };
  function die(x, y, face, squash) {
    const s = 40, d = 13, t = y + squash, h = s - squash;
    poly([[x, t], [x + d, t - d], [x + s + d, t - d], [x + s, t]], grad(x, t, x + s, t - d, 0.14, 0), 2);
    poly([[x + s, t], [x + s + d, t - d], [x + s + d, t + h - d], [x + s, t + h]], grad(x + s, t, x + s + d, t + h, 0.34, 0.66), 2);
    rrect(x, t, s + 1, h + 1, 6, (X, Y) => (bay(X, Y) < ((X - x) / s + (Y - t) / h - 1.2) * 0.45 ? K : W), 2);
    for (const [i, j] of PIPS[face]) {
      const px = x + 9 + i * 11, py = t + 9 + j * (h - 18) / 2;
      ell(px, py, 4.5, 4.5 - squash * 0.3, K, 0);
      put(px - 1, Math.round(py) - 2, W); put(px - 2, Math.round(py) - 1, W);
    }
    ell(x + s / 2 + 7, t - d / 2, 4.5, 2.2, K, 0);
    ell(x + s + 7, t + h / 2 - 7, 2.2, 4, W, 1);
    line(x + 4, t + 1, x + s - 5, t + 1, W, 1);
  }
  function tumble(cx, cy, face) {
    const top = [[cx, cy - 27], [cx + 25, cy - 13], [cx + 1, cy - 1], [cx - 24, cy - 14]];
    poly(top, W, 2);
    poly([[cx - 24, cy - 14], [cx + 1, cy - 1], [cx, cy + 27], [cx - 23, cy + 13]], grad(cx - 24, cy - 14, cx, cy + 27, 0.02, 0.2), 2);
    poly([[cx + 1, cy - 1], [cx + 25, cy - 13], [cx + 24, cy + 13], [cx, cy + 27]], den(0.55), 2);
    ell(cx, cy - 14, 6, 3.5, K, 0);
    for (const k of [-7, 0, 7]) if (face === 3 || k) ell(cx - 12 + k * 0.7, cy + 6 + k * 1.1, 3, 3.6, K, 0);
    for (const k of [-7, 7]) ell(cx + 13 + k * 0.6, cy + 6 - k * 0.9, 2.6, 3.2, W, 1);
  }
  function trayBack() {
    poly([[24, 84], [132, 84], [142, 112], [14, 112]], den(0.7), 2);
    poly([[24, 82], [132, 82], [132, 92], [24, 92]], hatch(7, 0, 1, 2, den(0.3)), 2);
    line(26, 83, 130, 83, W, 1);
  }
  function trayFront() {
    poly([[14, 116], [142, 116], [139, 137], [17, 137]], (x, y) => {
      const w = y + Math.round(2.4 * Math.sin(x * 0.07) + Math.sin(x * 0.19));
      if (w % 6 === 0) return K;
      return bay(x, y) < 0.16 + (y - 116) * 0.014 ? K : W;
    }, 2);
    line(17, 117, 139, 117, W, 2);
    line(17, 120, 139, 120, K, 1);
    for (const x of [13, 135]) {
      rrect(x, 100, 9, 38, 3, tube(x, 100, x + 9, 100, 0.08, 0.7), 2);
      ell(x + 4, 101, 4, 2.5, W, 1);
      ell(x + 4, 127, 2, 2, K, 0);
    }
  }
  function monthBlock() {
    poly([[30, 101], [36, 95], [132, 95], [126, 101]], den(0.1), 2);
    poly([[126, 101], [132, 95], [132, 110], [126, 116]], den(0.55), 2);
    rrect(30, 101, 96, 16, 2, (x, y) => ((y + Math.round(1.6 * Math.sin(x * 0.11))) % 5 === 0 && hash(x >> 3, y) > 0.35 ? K : bay(x, y) < 0.07 ? K : W), 2);
    for (let i = 0; i < 6; i++) {
      const x = 40 + i * 15;
      ell(x, 109, 5, 5, W, 1);
      ell(x, 109, 4, 4, (X, Y) => (X - x < -3 + i * 1.6 ? K : W), 0);
    }
  }
  function scene(f) {
    bake("back", trayBack);
    die(27, 58, 4, 0);
    const p = f % 24;
    const air = p >= 4 && p < 18 ? Math.round(22 * Math.sin((p - 3) / 15 * Math.PI)) : 0;
    const squash = p === 2 || p === 3 || p === 18 || p === 19 ? 4 : p === 20 ? 2 : 0;
    const face = f >= 11 && f < 35 ? 3 : 5;
    if (air >= 17) tumble(105, 75 - air, face);
    else die(82, 61 - air, face, squash);
    bake("month", monthBlock);
    bake("front", trayFront);
    if (air > 6) for (const x of [88, 104, 120]) line(x, 93 - air + 12, x, 93, K, 1);
    if (p >= 18 && p < 23) {
      const s = p - 18;
      puffs([[76 - s * 2, 90 - s, 2.6 - s * 0.4], [141 - (s >> 1), 88 - s * 2, 2.4 - s * 0.4]]);
    }
    twinkle(f, 20, 36, 49, 7);
    twinkle(f, 42, 120, 52, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desk_calendar_flip_blocks_mono;
},
function(){
const rattan_daybed_canopy_mono = (() => {
  // 籐編み背もたれの爽やかな昼寝用長台　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  const weave = (x, y) => {
    const a = (x + y) % 8, b = (x - y + 160) % 8;
    if (a < 2 && b < 2) return W;
    if (a < 2 || b < 2) return K;
    return (a === 2 || b === 2) && bay(x, y) < 0.5 ? K : W;
  };
  const rod = (p, w) => {
    path(p, K, w + 4);
    path(p, W, w);
    path(p.map(q => [q[0] + 1, q[1] + 2]), den(0.45), Math.max(2, w - 4));
  };
  function back() {
    const top = bez([20, 72], [22, 6], [134, 6], [136, 72], 36);
    poly(top.concat([[136, 100], [20, 100]]), weave, 2);
    rod(top, 7);
    rod(bez([31, 74], [34, 22], [122, 22], [125, 74], 30), 3);
    for (let i = 2; i < 35; i += 3) line(top[i][0] - 2, top[i][1] - 2, top[i][0] + 2, top[i][1] + 2, K, 1);
    ell(78, 34, 10, 10, W, 2);
    for (let i = 0; i < 8; i++) line(78, 34, 78 + Math.cos(i * TAU / 8) * 9, 34 + Math.sin(i * TAU / 8) * 9, K, 1);
    ell(78, 34, 4, 4, den(0.5), 2);
  }
  function frame_() {
    for (const x of [18, 130]) {
      poly([[x, 122], [x + 9, 122], [x + 6, 140], [x + 3, 140]], tube(x, 0, x + 9, 0, 0.08, 0.8), 2);
    }
    rrect(22, 110, 113, 13, 3, weave, 2);
    rod([[24, 111], [132, 111]], 3);
    rod([[24, 122], [132, 122]], 3);
    for (const x of [13, 133]) {
      rrect(x, 66, 11, 60, 4, tube(x, 0, x + 11, 0, 0.05, 0.75), 2);
      for (let y = 78; y < 122; y += 9) { line(x + 1, y, x + 9, y + 2, K, 2); line(x + 1, y + 2, x + 9, y + 4, W, 1); }
      ell(x + 5, 64, 8, 7, ball(x + 5, 64, 8, 7, 0, 0.8), 2);
    }
  }
  function mattress(lift) {
    const t = 89 - lift;
    poly([[27, t + 3], [33, t], [123, t], [129, t + 3], [132, 106], [127, 110], [29, 110], [24, 106]],
      (x, y) => (y > 102 ? (bay(x, y) < 0.22 ? K : W) : hash(x, y) > 0.965 ? K : W), 2);
    path(bez([26, t + 12], [50, t + 16], [106, t + 16], [130, t + 12]), K, 1);
    for (let x = 38; x <= 118; x += 16) { ell(x, t + 8, 1.6, 1.6, K, 0); line(x - 4, t + 6, x - 2, t + 7, K); line(x + 2, t + 7, x + 4, t + 6, K); }
  }
  function pillow(cx, cy, rx, ry, tilt) {
    const p = [];
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU, c = Math.cos(a), s = Math.sin(a);
      const x = rx * Math.sign(c) * Math.pow(Math.abs(c), 0.55), y = ry * Math.sign(s) * Math.pow(Math.abs(s), 0.7);
      p.push([cx + x, cy + y + x * tilt]);
    }
    poly(p, ball(cx, cy, rx * 1.15, ry * 1.2, 0.04, 0.62), 2);
    line(cx - rx + 4, cy - ry + 5 - rx * tilt, cx - rx + 10, cy - 2 - rx * tilt * 0.7, K);
    line(cx + rx - 5, cy + ry - 5 + rx * tilt, cx + rx - 11, cy + 3 + rx * tilt * 0.7, K);
    path(bez([cx - rx * 0.6, cy - ry * 0.55], [cx - rx * 0.2, cy - ry * 0.75], [cx + rx * 0.1, cy - ry * 0.7], [cx + rx * 0.3, cy - ry * 0.6]), W, 2);
  }
  function scene(f) {
    bake("back", back);
    const a = wave(f, 24), b = wave(f, 24, -1.5);
    mattress(Math.round(1.3 * wave(f, 24, -0.8)));
    pillow(55, 78 - 1.5 * a, 24 + a, 13 + 1.8 * a, -0.08);
    pillow(101, 78 - 1.5 * b, 24 + b, 13 + 1.8 * b, 0.08);
    bake("frame", frame_);
    twinkle(f, 5, 18, 62, 7);
    twinkle(f, 29, 110, 25, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rattan_daybed_canopy_mono;
},
function(){
const handheld_gps_navigator_mono = (() => {
  // アンテナと緑の地形画面の登山用GPS機　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  function body() {
    rrect(47, 14, 16, 28, 6, tube(47, 0, 63, 0, 0.45, 0.95), 2);
    for (let y = 22; y < 38; y += 5) line(49, y, 60, y, W, 1);
    line(51, 17, 51, 33, W, 2);
    for (const [x, y, h] of [[36, 56, 18], [36, 80, 12], [115, 62, 24]]) rrect(x, y, 7, h, 2, den(0.75), 2);
    poly([[48, 32], [108, 32], [118, 42], [118, 90], [114, 100], [118, 128], [108, 142], [48, 142], [38, 128], [42, 100], [38, 90], [38, 42]],
      tube(38, 0, 118, 0, 0.3, 0.72), 2);
    path([[40, 88], [40, 43], [49, 34], [104, 34]], W, 2);
    for (let y = 108; y <= 130; y += 6) { line(42, y, 49, y + 3, K, 3); line(107, y + 3, 114, y, K, 3); line(43, y - 2, 48, y, W); line(108, y + 1, 113, y - 2, W); }
    rrect(45, 39, 66, 70, 6, den(0.92), 1);
    rrect(48, 42, 60, 64, 2, W, 0);
    for (const [x, y] of [[48, 37], [108, 37], [45, 135], [111, 135]]) { ell(x, y, 2.2, 2.2, W, 1); line(x - 1, y + 1, x + 1, y - 1, K); }
  }
  function map() {
    for (let y = 42; y < 106; y++) {
      for (let x = 48; x < 108; x++) {
        const a = Math.hypot(x - 57, (y - 56) * 1.15), b = Math.hypot((x - 101) * 1.1, y - 94);
        const h = Math.min(a, b) + 2.2 * Math.sin(x * 0.21) + 1.8 * Math.sin(y * 0.27 + x * 0.09);
        const ring = ((h % 7) + 7) % 7;
        if (ring < 1.1 && h < 36) put(x, y, K);
        else if (h > 36 && (x + y * 2) % 6 === 0 && x % 2 === 0) put(x, y, K);
        else if (h < 7) put(x, y, bay(x, y) < 0.25 ? K : W);
      }
    }
    path(bez([48, 98], [70, 90], [66, 62], [108, 50], 30), W, 5);
    path(bez([48, 98], [70, 90], [66, 62], [108, 50], 30), den(0.5), 3);
    for (const [x, y] of [[94, 66], [100, 72], [90, 74]]) poly([[x, y - 6], [x + 4, y + 2], [x - 4, y + 2]], K, 1);
    rrect(50, 44, 20, 7, 2, K, 0);
    for (let i = 0; i < 4; i++) rrect(52 + i * 4, 49 - i, 2, 1 + i, 0, W, 0);
  }
  function scene(f) {
    bake("body", body);
    bake("map", map);
    for (const k of [f % 24, (f + 12) % 24]) {
      const r = 7 + k * 0.95;
      if (k < 19) {
        for (let i = 0; i < 96; i++) {
          const a = i / 96 * TAU, x = Math.round(78 + Math.cos(a) * r), y = Math.round(75 + Math.sin(a) * r);
          if (x < 49 || x > 106 || y < 43 || y > 104) continue;
          if (k > 12 && i % 4 < 2) continue;
          put(x, y, K); put(x + 1, y, K); if (k < 9) put(x, y + 1, K);
          put(x, y - 1, W);
        }
      }
    }
    const s = f % 24 < 6 ? 1 : 0;
    poly([[78, 57 - s], [94 + s, 91 + s], [78, 83], [62 - s, 91 + s]], W, 0);
    poly([[78, 62 - s], [89 + s, 86 + s], [78, 80], [67 - s, 86 + s]], (x, y) => (x < 78 ? K : bay(x, y) < 0.7 ? K : W), 2);
    line(77, 67 - s, 70 - s, 82 + s, W, 1);
    ell(78, 124, 15, 13, ball(78, 124, 15, 13, 0.02, 0.8), 2);
    ell(78, 124, 6, 5, ball(78, 124, 6, 5, 0.3, 0.95), 1);
    for (const [dx, dy, ex, ey] of [[0, -9, 3, 0], [0, 9, 3, 0], [-11, 0, 0, 2], [11, 0, 0, 2]]) line(78 + dx - ex, 124 + dy - ey, 78 + dx + ex, 124 + dy + ey, K, 2);
    for (const x of [54, 102]) { ell(x, 119, 5.5, 5.5, ball(x, 119, 6, 6, 0, 0.6), 2); put(x, 119, K); }
    rrect(68, 111, 20, 3, 1, W, 1);
    const on = f % 24 < 12;
    ell(98, 36, 2.5, 2, on ? W : K, 1);
    if (on) spark(98, 36, 4);
    const sh = f * 4 - 40;
    for (let y = 43; y < 105; y++) {
      for (let k = 0; k < 4; k++) {
        const x = sh + 80 - y + k;
        if (x > 48 && x < 107 && (x + y) % 2 === 0 && k !== 2) put(x, y, W);
      }
    }
    twinkle(f, 30, 53, 20, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return handheld_gps_navigator_mono;
},
function(){
const stomata_leaf_pores_mono = (() => {
  // 葉の裏で開閉する顕微鏡下の気孔細胞　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  function tissue() {
    const seeds = [];
    for (let j = 0; j < 8; j++) {
      for (let i = 0; i < 8; i++) seeds.push([8 + i * 20 + (j % 2) * 10 + (hash(i, j) - 0.5) * 10, 10 + j * 20 + (hash(i + 31, j + 7) - 0.5) * 10]);
    }
    for (let y = 8; y < 149; y++) {
      for (let x = 8; x < 149; x++) {
        const rr = Math.hypot(x - 78, y - 78);
        if (rr > 66) continue;
        if (rr > 62.5) { put(x, y, K); continue; }
        const wx = x + 3 * Math.sin(y * 0.23), wy = y + 3 * Math.sin(x * 0.19 + 1);
        let a = 1e9, b = 1e9, at = 0;
        for (let k = 0; k < seeds.length; k++) {
          const dx = wx - seeds[k][0], dy = wy - seeds[k][1];
          if (dx > 34 || dx < -34 || dy > 34 || dy < -34) continue;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < a) { b = a; a = d; at = k; } else if (d < b) b = d;
        }
        const edge = b - a;
        const lit = clamp((x + y - 90) / 110);
        if (edge < 1.8) put(x, y, K);
        else if (edge < 3.8) put(x, y, W);
        else if (hash(x >> 1, y >> 1) > 0.955 && at % 2 === 0) put(x, y, K);
        else put(x, y, bay(x, y) < 0.08 + lit * 0.42 ? K : W);
      }
    }
  }
  function guard(side, gap, rx) {
    const p = [];
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI / 2 + i / 24 * Math.PI;
      p.push([78 + side * (Math.cos(a) * rx + 0.5), 78 + Math.sin(a) * 47]);
    }
    for (let i = 24; i >= 0; i--) {
      const a = -Math.PI / 2 + i / 24 * Math.PI;
      p.push([78 + side * (Math.cos(a) * gap + 0.5), 78 + Math.sin(a) * 34]);
    }
    const mid = (gap + rx) / 2;
    poly(p, ball(78 + side * mid, 76, (rx - gap) / 2 + 6, 52, 0.12, 0.85), 3);
    for (const [u, v] of [[0.55, -31], [0.35, -20], [0.7, -11], [0.3, -2], [0.66, 9], [0.4, 19], [0.6, 30]]) {
      const x = 78 + side * (gap * Math.cos(v / 36) + (rx - gap) * u), y = 78 + v;
      ell(x, y, 3.6, 2.8, W, 1, side * 0.5);
      put(Math.round(x), Math.round(y), K); put(Math.round(x) + 1, Math.round(y), K);
    }
    const inner = [];
    for (let i = 2; i <= 22; i++) {
      const a = -Math.PI / 2 + i / 24 * Math.PI;
      inner.push([78 + side * (Math.cos(a) * (gap + 3)), 78 + Math.sin(a) * 37]);
    }
    path(inner, W, 2);
  }
  function scene(f) {
    bake("tissue", tissue);
    const open = 0.5 - 0.5 * Math.cos((f + 10) / 48 * TAU);
    const gap = 1.5 + open * 13, rx = 27 + open * 9;
    ell(78, 78, rx + 4, 51, W, 2);
    guard(-1, gap, rx);
    guard(1, gap, rx);
    ell(78, 78, Math.max(1, gap - 1), 33, (x, y) => (Math.hypot((x - 80) / (gap + 1), (y - 84) / 30) < 0.55 && bay(x, y) < 0.25 ? W : K), 1);
    line(78, 30, 78, 44 - open * 2, K, 2);
    line(78, 112 + open * 2, 78, 126, K, 2);
    for (let i = 0; i < 3; i++) {
      const k = (f - 14 - i * 6 + 48) % 48;
      if (k < 20) puffs([[78 + (i - 1) * 3 + 4 * Math.sin(k / 3 + i), 80 - k * 2.7, 2.8 - k * 0.07]]);
    }
    twinkle(f, 2, 52, 56, 6);
    twinkle(f, 26, 106, 98, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stomata_leaf_pores_mono;
},
function(){
const animal_mandarinfish_glow_mono = (() => {
  // 橙と蒼の渦巻き模様が鮮やかなニシキテグリ魚　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  // 迷路じま：黒い筋の両脇を白く残し、間は網点
  function maze(x, y) {
    const v = Math.sin(x * 0.2 + 2.6 * Math.sin(y * 0.14)) + Math.sin(y * 0.25 + 2.2 * Math.sin(x * 0.11 + 1));
    const a = Math.abs(v - 0.15);
    if (a < 0.36) return K;
    if (a < 0.68) return W;
    return bay(x, y) < 0.42 + (y - 84) * 0.008 ? K : W;
  }
  function fin(p, root, rays, tone) {
    poly(p, tone, 2);
    for (const i of rays) { line(root[0], root[1], p[i][0], p[i][1], K, 2); line(root[0] + 1, root[1] - 1, p[i][0] + 1, p[i][1] - 1, W, 1); }
  }
  function scene(f) {
    const by = Math.round(2 * wave(f, 48)), sw = wave(f, 24), flap = wave(f, 16);
    const y = v => v + by;
    fin([[46, y(78)], [28, y(60 + sw * 3)], [17, y(56 + sw * 5)], [13, y(72 + sw * 6)], [13, y(90 + sw * 6)], [19, y(106 + sw * 4)], [32, y(104 + sw * 2)], [46, y(90)]],
      [46, y(84)], [1, 2, 3, 4, 5, 6], grad(46, y(84), 14, y(84), 0.45, 0.08));
    fin([[62, y(62)], [56 + sw * 3, y(40)], [60 + sw * 5, y(24)], [72 + sw * 3, y(40)], [82 + sw * 2, y(30)], [86, y(46)], [97 + sw, y(40)], [98, y(62)]],
      [78, y(66)], [1, 2, 4, 6], hatch(5, 1, 1, 2, den(0.15)));
    fin([[52, y(66)], [38 - sw * 2, y(50)], [48 - sw, y(52)], [62, y(60)]], [56, y(66)], [1, 2], den(0.5));
    fin([[54, y(98)], [44 - sw * 2, y(116)], [58 - sw * 2, y(120)], [72, y(116)], [84, y(106)], [80, y(98)]], [68, y(96)], [1, 2, 3], den(0.3));
    const top = bez([44, 76], [62, 52], [112, 46], [138, 86], 28);
    const belly = bez([138, 86], [132, 108], [76, 118], [44, 92], 28);
    poly(top.concat(belly.slice(1)), (X, Y) => maze(X, Y - by), 0);
    const all = top.concat(belly.slice(1)).map(q => [q[0], y(q[1])]);
    all.push(all[0]);
    path(all, K, 3);
    path(bez([56, y(70)], [74, y(58)], [96, y(56)], [108, y(60)]), W, 2);
    path(bez([104, y(72)], [94, y(82)], [96, y(96)], [106, y(104)]), K, 3);
    path(bez([107, y(73)], [98, y(82)], [100, y(95)], [109, y(102)]), W, 1);
    ell(116, y(68), 12, 11, W, 2);
    ell(117, y(68), 8, 8, den(0.55), 2);
    ell(118, y(68), 5, 5.5, K, 0);
    ell(116, y(66), 2.4, 2.4, W, 0); put(121, y(73), W);
    path([[138, y(87)], [130, y(91)], [122, y(92)]], K, 2);
    path(bez([124, y(96)], [128, y(96)], [132, y(94)], [135, y(91)]), W, 1);
    const fl = flap * 0.32;
    const hub = [86, y(92)], pec = [hub];
    for (let i = 0; i <= 10; i++) {
      const a = 1.3 + i / 10 * 1.9 + fl, r = 35 + (i % 2 ? -3 : 1);
      pec.push([hub[0] + Math.cos(a) * r, hub[1] + Math.sin(a) * r * 0.94]);
    }
    poly(pec, (X, Y) => {
      const d = Math.hypot(X - hub[0], Y - hub[1]);
      if (d > 28 && d < 31) return K;
      return bay(X, Y) < (d < 14 ? 0.45 : d > 31 ? 0.3 : 0.05) ? K : W;
    }, 2);
    for (let i = 1; i <= 11; i += 2) line(hub[0], hub[1], pec[i][0], pec[i][1], K, 1);
    ell(hub[0], hub[1], 4, 5, W, 2);
    for (let i = 0; i < 3; i++) {
      const k = (f + i * 16) % 48;
      puffs([[138 + 3 * Math.sin(k / 6 + i), 74 - k * 1.25, 1.2 + k * 0.05]], 1.6);
    }
    twinkle(f, 8, 76, y(70), 7);
    twinkle(f, 32, 28, y(76), 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_mandarinfish_glow_mono;
}
]);
