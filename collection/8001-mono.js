window.pixelBatch("8001-mono",[
function(){
const hip_ball_socket_joint_mono = (() => {
  // 滑らかに回る股関節の球関節　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, t, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      return ink(t, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  const HX = 87, HY = 66;
  const speck = (x, y, l) => clamp(0.55 - l * 0.85) + (hash(x >> 1, y >> 1) > 0.9 ? 0.22 : 0);
  function pelvis() {
    const wing = bez([20, 52], [14, 18], [62, 2], [98, 30], 20)
      .concat(bez([98, 30], [110, 40], [112, 56], [104, 66], 10))
      .concat([[92, 80], [86, 96], [68, 104], [50, 100], [46, 88], [54, 76], [40, 70], [30, 68]]);
    poly(wing, speck, 3);
    // 腸骨の浅いくぼみと稜線
    ell(52, 41, 25, 18, (x, y) => clamp(0.08 + ((x - 40) + (y - 30)) / 130), "in", -0.35);
    path(bez([24, 49], [24, 24], [62, 12], [93, 33], 20), "K", 1);
    for (let i = 0; i < 7; i++) seg(31 + i * 8, 33 - Math.sin(i / 6 * Math.PI) * 11, 34 + i * 8, 40 - Math.sin(i / 6 * Math.PI) * 10, "K", 1);
    // 閉鎖孔
    ell(64, 90, 9, 7, 0.88, 2, -0.5);
    path([[57, 90], [61, 95], [68, 96]], "W", 1);
    // 臼蓋（受け皿）
    ell(HX - 2, HY - 2, 25, 24, G(0.25, 0.9), 2);
    ell(HX - 1, HY - 1, 21, 20, (x, y) => clamp(0.95 - ((x - HX + 20) + (y - HY + 20)) / 62), 1);
  }
  function scene(f, a) {
    bake("pelvis", pelvis);
    const th = Math.sin(a) * 0.2, c = Math.cos(th), s = Math.sin(th);
    const R = (x, y) => [HX + (x - HX) * c - (y - HY) * s, HY + (x - HX) * s + (y - HY) * c];
    const bone = (p, q, r0, r1, t, line) => { const u = R(p[0], p[1]), v = R(q[0], q[1]); cap(u[0], u[1], v[0], v[1], r0, r1, t, line); };
    const white = G(0.62, -0.25);
    bone([HX, HY], [110, 80], 9, 11, white, 2);
    bone([116, 78], [119, 84], 10, 9, white, 2);
    bone([111, 82], [104, 126], 10, 7, white, 2);
    bone([104, 116], [101, 136], 7, 9, white, 2);
    bone([95, 138], [96, 139], 8, 8, white, 2);
    bone([109, 137], [110, 136], 8, 8, white, 2);
    path([R(113, 90), R(108, 112), R(105, 126)], "K", 1);
    path([R(96, 133), R(101, 139), R(103, 146)].slice(0, 2), "K", 2);
    path([R(105, 92), R(101, 118)], "W", 2);
    const n = R(HX + 12, HY + 2), m = R(HX + 7, HY + 14);
    path([n, R(HX + 13, HY + 10), m], "K", 1);
    ell(HX, HY, 17, 17, G(0.6, -0.3), 2);
    // 受け皿のふちが骨頭に上からかぶさる
    const lip = [];
    for (let i = 0; i <= 14; i++) {
      const t = Math.PI * (0.92 + i / 14 * 0.86);
      lip.push([HX - 2 + Math.cos(t) * 22, HY - 2 + Math.sin(t) * 21]);
    }
    path(lip, G(0, 0), 4, 2);
    ell(HX - 6, HY - 6, 4, 3, "W", 0, -0.7);
    twinkle(f, 6, HX - 8, HY - 8, 5);
    twinkle(f, 30, 38, 34, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hip_ball_socket_joint_mono;
},
function(){
const hospital_iv_warmer_mono = (() => {
  // 点滴液を温める青い輸液加温器　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  const TUBE = [[105, 15], [105, 30], [93, 40], [116, 56], [93, 72], [116, 88], [93, 104], [105, 116], [105, 139]];
  function device() {
    // 左側の固定クランプ
    rr(12, 54, 14, 48, 4, G(0.75, 0.2), 2);
    seg(16, 62, 16, 94, "W", 2);
    // 本体
    rr(22, 26, 108, 106, 12, G(0.3, -0.12), 3);
    path([[30, 29], [120, 29]], "W", 2);
    seg(26, 123, 126, 123, "K", 1);
    rr(26, 124, 100, 6, 2, 0.45, 0);
    // チューブ溝
    rr(84, 33, 40, 87, 7, G(0.92, 0.55), 2);
    seg(86, 35, 86, 116, "K", 2);
    // 液晶窓
    rr(32, 37, 44, 34, 4, "K", 1);
    rr(35, 40, 38, 28, 2, G(0.45, 0.08), 0);
    path([[37, 44], [37, 41], [44, 41]], "W", 2);
    // しずくの記号と目盛り
    ell(45, 57, 5, 5, "K", 0);
    poly([[40, 56], [45, 44], [50, 56]], "K", 0);
    seg(43, 56, 43, 59, "W", 2);
    for (let i = 0; i < 4; i++) rr(55 + i * 4, 60 - i * 4, 3, 4 + i * 4, 0, "K", 0);
    // 操作ボタン
    ell(41, 87, 7, 7, G(0.85, 0.3), 2);
    ell(41, 86, 3, 3, "W", 1);
    ell(65, 87, 7, 7, G(0.5, 0), 2);
    rr(34, 103, 14, 9, 3, G(0.65, 0.1), 2);
    rr(58, 103, 14, 9, 3, G(0.35, 0), 2);
    seg(37, 107, 44, 107, "W", 2);
    seg(61, 107, 68, 107, "K", 2);
    seg(65, 105, 65, 110, "K", 2);
  }
  function scene(f, a) {
    bake("device", device);
    // 上の接続口
    rr(99, 12, 13, 9, 2, G(0.8, 0.2), 2);
    path(TUBE, "K", 11);
    path(TUBE, "W", 7);
    const len = [0];
    for (let i = 1; i < TUBE.length; i++) len.push(len[i - 1] + Math.hypot(TUBE[i][0] - TUBE[i - 1][0], TUBE[i][1] - TUBE[i - 1][1]));
    const at = d => {
      let i = 1;
      while (i < TUBE.length - 1 && len[i] < d) i++;
      const k = clamp((d - len[i - 1]) / (len[i] - len[i - 1]));
      return [TUBE[i - 1][0] + (TUBE[i][0] - TUBE[i - 1][0]) * k, TUBE[i - 1][1] + (TUBE[i][1] - TUBE[i - 1][1]) * k];
    };
    const total = len[len.length - 1];
    // 温まった液の網点と流れる泡
    for (let d = 2; d < total; d += 2) {
      if ((d - f + 960) % 24 < 9) {
        const p = at(d);
        seg(p[0], p[1], p[0], p[1], 0.55, 5);
      }
    }
    for (let d = (f % 24) + 12; d < total - 4; d += 24) {
      const p = at(d);
      ell(p[0], p[1], 2, 2, "W", 1);
    }
    // 脈打つ表示灯
    const pulse = 0.5 - 0.5 * Math.cos(a * 2);
    ell(65, 87, 3 + pulse, 3 + pulse, "W", 1);
    if (pulse > 0.35) {
      for (let i = 0; i < 8; i++) {
        const t = i * Math.PI / 4;
        seg(65 + Math.cos(t) * 10, 87 + Math.sin(t) * 10, 65 + Math.cos(t) * (10 + pulse * 3), 87 + Math.sin(t) * (10 + pulse * 3), "K", 2);
      }
    }
    // 本体上の温かなゆらぎ
    for (let j = 0; j < 3; j++) {
      const x = 38 + j * 16, rise = (f + j * 8) % 24;
      const p = [];
      for (let k = 0; k < 4; k++) p.push([x + Math.sin(k * 2 + a * 2 + j) * 3, 21 - k * 3 - rise * 0.18]);
      path(p, "W", 2, 1);
    }
    twinkle(f, 10, 119, 38, 4);
    twinkle(f, 34, 31, 34, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hospital_iv_warmer_mono;
},
function(){
const tosenkyo_fan_target_mono = (() => {
  // 扇を投げて的を落とす投扇興　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  function stand() {
    // 敷物
    ell(108, 138, 36, 6, 0.55, 2);
    // 桐箱
    poly([[88, 90], [120, 90], [120, 138], [88, 138]], (x, y) => clamp(0.1 + 0.07 * Math.sin(x * 0.9 + Math.sin(y * 0.11) * 3) + (x - 100) / 180), 2);
    poly([[120, 90], [130, 83], [130, 131], [120, 138]], 0.55, 2);
    poly([[88, 90], [98, 83], [130, 83], [120, 90]], "W", 2);
    for (const x of [93, 101, 112]) path([[x, 93], [x - 1, 108], [x + 1, 124], [x, 136]], 0.75, 1);
    // 飾り紐と結び
    rr(88, 111, 33, 7, 0, 0.9, 1);
    seg(90, 112, 118, 112, "W", 1);
    poly([[120, 111], [130, 104], [130, 111], [120, 118]], 0.95, 1);
    ell(97, 110, 7, 5, 0.85, 2, 0.5);
    ell(111, 110, 7, 5, 0.85, 2, -0.5);
    path([[103, 117], [99, 127], [97, 131]], 0.9, 4, 1);
    path([[106, 117], [110, 126], [113, 130]], 0.9, 4, 1);
    ell(104, 114, 4, 4, "W", 2);
    // 的をのせる枕
    rr(93, 76, 32, 10, 4, G(0.7, 0.1), 2);
    seg(98, 79, 118, 79, "W", 1);
    for (let x = 98; x < 122; x += 6) ell(x, 83, 1, 1, "W", 0);
  }
  function butterfly(dx, tilt) {
    const cx = 109 + dx;
    const wing = s => {
      const t = tilt * s * 4;
      poly([[cx + s * 2, 68], [cx + s * 9, 47 - t], [cx + s * 20, 45 - t], [cx + s * 23, 57 - t], [cx + s * 16, 66], [cx + s * 20, 74], [cx + s * 9, 76]], G(0.35, -0.1), 2);
      for (let i = 0; i < 3; i++) seg(cx + s * 4, 67, cx + s * (13 + i * 4), 49 + i * 6 - t, "K", 1);
      ell(cx + s * 15, 54 - t, 4, 4, 0.9, 1);
      ell(cx + s * 15, 53 - t, 1, 1, "W", 0);
      seg(cx + s * 2, 56, cx + s * 7, 37 + Math.abs(dx), "K", 2);
      ell(cx + s * 8, 36 + Math.abs(dx), 2, 2, "W", 2);
    };
    wing(-1);
    wing(1);
    rr(cx - 4, 57, 9, 20, 3, G(0.9, 0.3), 2);
    seg(cx - 3, 63, cx + 3, 63, "W", 2);
    seg(cx - 3, 69, cx + 3, 69, "W", 2);
    ell(cx, 55, 4, 4, "W", 2);
    // 下がる鈴
    for (const s of [-1, 1]) {
      const bx = cx + s * 17 + dx;
      seg(cx + s * 16, 74, bx, 82, "K", 1);
      ell(bx, 84, 3, 3, G(0.8, 0.1), 2);
    }
  }
  function fan(px, py, rot) {
    const P = (t, r) => [px + Math.cos(t + rot) * r, py + Math.sin(t + rot) * r];
    const A = -Math.PI * 0.95, B = -Math.PI * 0.05, n = 9;
    const rim = [], inner = [];
    for (let i = 0; i <= n; i++) {
      rim.push(P(A + (B - A) * i / n, i % 2 ? 34 : 32));
      inner.push(P(A + (B - A) * i / n, 16));
    }
    poly(rim.concat(inner.slice().reverse()), "W", 3);
    for (let i = 0; i < n; i++) {
      poly([inner[i], rim[i], rim[i + 1], inner[i + 1]], i % 2 ? 0.5 : 0.08, 1);
    }
    // 扇面の日の丸と雲
    const sun = P(-Math.PI / 2, 26);
    ell(sun[0], sun[1], 6, 6, 0.95, 1);
    ell(sun[0] - 2, sun[1] - 2, 1, 1, "W", 0);
    for (let i = 0; i <= 6; i++) {
      const t = A + (B - A) * (i / 6 * 0.92 + 0.04);
      path([[px, py], P(t, 16)], "K", 3);
      path([[px, py], P(t, 13)], "W", 1);
    }
    ell(px, py, 3, 3, "W", 2);
    ell(px, py, 1, 1, "K", 0);
  }
  function scene(f, a) {
    bake("stand", stand);
    const near = 0.5 - 0.5 * Math.cos(a);
    const px = 44 + near * 8, py = 86 - near * 14 - Math.sin(a) * 9;
    const jitter = near > 0.8 ? (f % 4 < 2 ? 1 : -1) : 0;
    butterfly(jitter, Math.sin(a * 4) * (0.3 + near * 0.7));
    fan(px, py, -0.28 + near * 0.4 + Math.sin(a) * 0.08);
    // 弧を描く風の筋
    for (let i = 0; i < 3; i++) {
      const s = (f + i * 8) % 24;
      const x = px - 25 + i * 9 - s * 0.35, y = py + 12 + i * 7;
      path([[x, y], [x + 5, y + 3], [x + 12 - s * 0.2, y + 4]], "K", 2);
    }
    twinkle(f, 22, 128, 38, 6);
    twinkle(f, 40, 34, 40, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tosenkyo_fan_target_mono;
},
function(){
const electric_empanada_press_mono = (() => {
  // 半月パイを三つ焼く電気餃子パイ器　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  function beads(list, edge = 1.6) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + edge)) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 96) % 24 >= 16) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.2, y - k, k < h - 7 ? 1.6 : 0.8]);
    }
    beads(list, 1.5);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  function body() {
    // 開いたふた
    poly([[32, 22], [40, 14], [116, 14], [124, 22], [132, 76], [24, 76]], G(0.35, -0.15), 3);
    rr(66, 9, 24, 7, 3, G(0.9, 0.3), 2);
    poly([[39, 24], [117, 24], [124, 69], [32, 69]], G(0.88, 0.45), 2);
    for (let i = 0; i < 3; i++) {
      const x = 52 + i * 26;
      ell(x, 49, 12, 17, 0.7, 2);
      ell(x, 49, 8, 12, 0.92, 1);
      path(bez([x - 8, 46], [x - 8, 34], [x, 32], [x + 3, 35]), "W", 1);
    }
    // ヒンジ
    for (const x of [34, 74, 112]) rr(x, 71, 10, 9, 2, G(0.8, 0.2), 2);
    // 本体下半分
    poly([[26, 79], [130, 79], [140, 112], [16, 112]], 0.86, 3);
    path([[28, 81], [128, 81]], "W", 1);
    rr(16, 111, 125, 27, 9, G(0.28, -0.2), 3);
    seg(20, 114, 136, 114, "W", 2);
    rr(22, 129, 113, 6, 3, 0.42, 0);
    rr(28, 139, 16, 6, 2, 0.95, 1);
    rr(112, 139, 16, 6, 2, 0.95, 1);
    // つまみ
    ell(112, 122, 7, 7, G(0.85, 0.25), 2);
    seg(112, 122, 116, 118, "W", 2);
    rr(30, 119, 22, 7, 3, 0.6, 1);
  }
  function pie(cx, cy) {
    const at = (t, r) => [cx + Math.cos(t) * r, cy + 7 + Math.sin(t) * r];
    // ひだの波縁を先に並べて、本体を重ねる
    for (let i = 0; i <= 8; i++) {
      const p = at(Math.PI + Math.PI * i / 8, 16);
      ell(p[0], p[1], 3, 3, i > 5 ? 0.3 : "W", 2);
    }
    const dome = [];
    for (let i = 0; i <= 16; i++) dome.push(at(Math.PI + Math.PI * i / 16, 16));
    dome.push([cx + 12, cy + 11], [cx - 12, cy + 11]);
    poly(dome, (x, y) => {
      const u = (x - cx + 6) / 17, v = (y - cy + 4) / 15;
      return clamp(u * u + v * v - 0.35) * 0.6;
    }, 0);
    path(bez([cx - 12, cy + 6], [cx - 11, cy - 8], [cx + 11, cy - 8], [cx + 12, cy + 6]), "K", 1);
    for (let k = -1; k <= 1; k++) path([[cx + k * 5 - 1, cy + 2], [cx + k * 5 + 2, cy - 1]], "K", 2);
    seg(cx - 12, cy + 10, cx + 12, cy + 10, "K", 1);
  }
  function pies() {
    for (let i = 0; i < 3; i++) pie(39 + i * 39, 92);
  }
  function scene(f, a) {
    bake("body", body);
    bake("pies", pies);
    // 脈打つ加熱灯
    const p = 0.5 - 0.5 * Math.cos(a * 2);
    ell(77, 122, 7, 6, G(0.75, 0.15), 2);
    ell(77, 122, 2 + p * 2.5, 1.5 + p * 2.5, "W", 0);
    if (p > 0.5) {
      for (const s of [-1, 1]) {
        seg(77 + s * 11, 122, 77 + s * (13 + p * 3), 122, "K", 2);
        seg(77 + s * 10, 117, 77 + s * (12 + p * 2), 115, "K", 2);
      }
    }
    for (let i = 0; i < 3; i++) steam(39 + i * 39 + (i - 1) * 2, 70, i === 1 ? 46 : 38, f, i * 1.7);
    twinkle(f, 4, 33, 86, 4);
    twinkle(f, 20, 72, 85, 4);
    twinkle(f, 36, 111, 86, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_empanada_press_mono;
},
function(){
const photo_corner_album_sheet_mono = (() => {
  // 四隅ポケットで写真を留める台紙　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  function page() {
    // 下に重なる台紙
    poly([[28, 20], [136, 20], [136, 142], [28, 142]], 0.6, 3);
    poly([[22, 14], [130, 14], [130, 116], [110, 138], [22, 138]], (x, y) => clamp((x - 80) / 500 + (y - 90) / 420) + (hash(x, y) > 0.95 ? 0.35 : 0), 3);
    // とじ穴と折り筋
    seg(36, 16, 36, 136, 0.5, 2);
    for (const y of [32, 58, 92, 118]) {
      ell(29, y, 3, 3, 0.95, 1);
      seg(31, y + 2, 32, y + 1, "W", 1);
    }
    // 写真
    rr(46, 36, 74, 66, 1, "W", 2);
    rr(51, 41, 64, 52, 0, (x, y) => clamp(0.55 - (y - 41) / 70), 1);
    ell(98, 52, 7, 7, "W", 1);
    for (const [x, y] of [[62, 49], [70, 52], [78, 49]]) ell(x, y, 6, 3, "W", 0);
    poly([[51, 74], [70, 53], [81, 66], [92, 58], [115, 78], [115, 80], [51, 80]], 0.78, 1);
    poly([[63, 61], [70, 53], [78, 62], [73, 61], [70, 65], [67, 60]], "W", 0);
    poly([[86, 63], [92, 58], [100, 65], [95, 64], [92, 68], [90, 64]], "W", 0);
    rr(51, 77, 64, 16, 0, 0.18, 1);
    for (let i = 0; i < 9; i++) seg(62 + (i * 19) % 40, 80 + (i * 5) % 12, 69 + (i * 19) % 40, 80 + (i * 5) % 12, "K", 1);
    for (const [x, y] of [[55, 74], [60, 77], [109, 75]]) {
      poly([[x - 5, y + 10], [x, y - 8], [x + 5, y + 10]], 0.93, 1);
      seg(x, y + 9, x, y + 13, "K", 2);
    }
    // 台紙の書き込み線
    for (const [x, w] of [[52, 58], [60, 42]]) seg(x, 112 + (w < 50 ? 9 : 0), x + w, 112 + (w < 50 ? 9 : 0), 0.55, 2);
  }
  const CORNERS = [[42, 32, 1, 1], [124, 32, -1, 1], [124, 106, -1, -1], [42, 106, 1, -1]];
  function scene(f, a) {
    bake("page", page);
    for (const [x, y, sx, sy] of CORNERS) {
      poly([[x, y], [x + sx * 21, y], [x, y + sy * 21]], "K", 1);
      path([[x + sx * 2, y + sy * 16], [x + sx * 16, y + sy * 2]], "W", 1);
      path([[x + sx * 2, y + sy * 2], [x + sx * 9, y + sy * 2]], 0.4, 1);
    }
    // 四隅が順に光る
    for (let i = 0; i < 4; i++) {
      const [x, y, sx, sy] = CORNERS[i];
      twinkle(f, i * 12, x + sx * 5, y + sy * 5, 8);
    }
    // めくれて揺れるページ端
    const w = Math.round(Math.sin(a * 2) * 4);
    const tip = [106 - w, 114 - w];
    poly([[130, 116], [110, 138], tip], (x, y) => clamp((x + y - 222) / 40), 2);
    path([[130, 116], tip, [110, 138]], "K", 2);
    path([[tip[0] + 3, tip[1] + 3], [119, 125]], "W", 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return photo_corner_album_sheet_mono;
},
function(){
const butcher_block_island_mono = (() => {
  // 厚い木口寄木天板のキッチン作業台　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  // 左寄りにハイライトがある円柱の陰影
  const cyl = (cx, r, dark, light) => x => dark + (light - dark) * Math.max(0, Math.cos((clamp((x - cx) / r, -1, 1) + 0.4) * 1.25));
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  const grain = (x, y) => (hash(x >> 1, y >> 2) > 0.8 ? 0.3 : 0);
  function island() {
    // 奥の脚
    for (const x of [38, 110]) rr(x, 68, 9, 56, 1, 0.82, 2);
    // 下段の格子棚
    poly([[34, 100], [122, 100], [132, 118], [24, 118]], 0.12, 2);
    for (let i = 0; i <= 8; i++) path([[36 + i * 10.6, 101], [27 + i * 12.7, 117]], "K", 3);
    path([[29, 109], [127, 109]], "K", 3);
    rr(24, 118, 109, 8, 1, G(0.75, 0.15), 2);
    seg(26, 120, 130, 120, "W", 1);
    // 手前の脚
    for (const x of [22, 122]) {
      rr(x, 74, 13, 70, 2, cyl(x + 6, 8, 0.85, 0.02), 2);
      for (const y of [96, 132]) { seg(x + 1, y, x + 11, y, "K", 2); seg(x + 1, y + 2, x + 11, y + 2, "W", 1); }
    }
    // 引き出し框
    rr(27, 74, 102, 14, 1, G(0.62, 0.2), 2);
    rr(58, 78, 40, 6, 2, 0.1, 1);
    seg(62, 81, 93, 81, "K", 2);
    // 天板（木口の市松）
    const P = (u, v) => {
      const xa = 30 - 18 * v, xb = 124 + 18 * v;
      return [xa + (xb - xa) * u, 24 + 34 * v];
    };
    poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], "W", 3);
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 9; i++) {
        const dark = (i + j) % 2;
        const q = [P(i / 9, j / 4), P((i + 1) / 9, j / 4), P((i + 1) / 9, (j + 1) / 4), P(i / 9, (j + 1) / 4)];
        const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
        poly(q, dark ? (x, y) => 0.68 + grain(x, y) : (x, y) => 0.04 + grain(x, y), 0);
        if (!dark) {
          path([[cx - 4, cy + 1], [cx - 1, cy - 2], [cx + 3, cy - 2]], "K", 1);
          path([[cx - 1, cy + 2], [cx + 2, cy + 1]], "K", 1);
        } else path([[cx - 3, cy + 1], [cx, cy - 1], [cx + 3, cy - 1]], "W", 1);
      }
    }
    for (let j = 1; j < 4; j++) path([P(0, j / 4), P(1, j / 4)], "K", 1);
    // 天板の厚み
    poly([[12, 59], [143, 59], [143, 74], [12, 74]], "W", 2);
    for (let i = 0; i < 13; i++) {
      rr(12 + i * 10, 59, 10, 16, 0, i % 2 ? 0.75 : 0.25, 0);
      seg(12 + i * 10, 60, 12 + i * 10, 73, "K", 1);
    }
    seg(13, 60, 141, 60, "W", 2);
    seg(13, 72, 141, 72, "K", 2);
  }
  function hook(x, sway) {
    const bx = x + sway, by = 93;
    seg(x, 75, x, 79, "K", 3);
    path([[x, 79], [bx, by - 4], [bx - 3, by + 2], [bx - 1, by + 5], [bx + 3, by + 3]], "W", 2, 2);
    ell(x, 77, 2, 2, "W", 1);
  }
  function scene(f, a) {
    bake("island", island);
    hook(106, Math.sin(a) * 4);
    hook(118, Math.sin(a - 1) * 4);
    hook(136, Math.sin(a - 2) * 4);
    // 天板を走るつや
    const sx = 24 + f * 4;
    if (sx < 124) for (let k = 0; k < 7; k++) {
      const y = 28 + k * 4, x = sx - k * 3;
      if (x > 30 && x < 122) seg(x, y, x - 2, y + 2, "W", 3);
    }
    twinkle(f, 6, 40, 30, 6);
    twinkle(f, 28, 122, 45, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return butcher_block_island_mono;
},
function(){
const drum_machine_step_grid_mono = (() => {
  // 十六個の光る鍵が拍を刻むリズム盤　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  const px = i => 29 + (i % 4) * 26, py = i => 55 + ((i / 4) | 0) * 20;
  function body() {
    rr(18, 14, 120, 128, 10, 0.55, 3);
    rr(21, 16, 114, 119, 8, G(0.8, 0.55), 0);
    path([[27, 17], [128, 17]], "W", 2);
    seg(20, 24, 20, 126, "W", 1);
    rr(20, 135, 116, 4, 2, "K", 0);
    for (const [x, y] of [[25, 21], [130, 21], [25, 131], [130, 131]]) {
      ell(x, y, 2, 2, "W", 1);
      seg(x - 1, y, x + 1, y, "K", 1);
    }
    // 表示窓
    rr(29, 23, 62, 24, 3, "K", 1);
    path([[30, 48], [90, 48]], "W", 1);
    // つまみの座
    for (const x of [103, 122]) ell(x, 35, 10, 10, "K", 1);
    for (let i = 0; i < 16; i++) rr(px(i) - 1, py(i) - 1, 24, 18, 4, "K", 1);
  }
  function scene(f, a) {
    bake("body", body);
    const step = (f / 3) | 0;
    // 波形
    for (let i = 0; i < 14; i++) {
      const h = 3 + Math.round(7 * Math.abs(Math.sin(a * 2 + i * 0.9)) + (i === (step % 14) ? 6 : 0));
      rr(33 + i * 4, 43 - h, 3, h + 1, 0, i === (step % 14) ? "W" : (x, y) => (y % 3 ? "W" : "K"), 0);
    }
    for (const [x, ph] of [[103, 0], [122, 2.2]]) {
      ell(x, 35, 7, 7, G(0.6, -0.2), 1);
      const t = -Math.PI / 2 + Math.sin(a + ph) * 1.9;
      seg(x, 35, x + Math.cos(t) * 6, 35 + Math.sin(t) * 6, "K", 3);
      for (let k = -2; k <= 2; k++) dot(x + Math.cos(-Math.PI / 2 + k * 0.9) * 10, 35 + Math.sin(-Math.PI / 2 + k * 0.9) * 10, 2);
    }
    for (let i = 0; i < 16; i++) {
      const x = px(i), y = py(i), age = (step - i + 16) % 16;
      if (age === 0) {
        rr(x - 1, y - 2, 24, 19, 4, "W", 2);
        rr(x + 4, y + 2, 14, 10, 2, "W", 1);
      } else if (age === 1) {
        rr(x + 1, y + 1, 20, 14, 3, 0.18, 1);
        seg(x + 4, y + 3, x + 17, y + 3, "W", 2);
      } else {
        const tone = age === 2 ? 0.4 : [0.34, 0.5, 0.66, 0.8][(i / 4) | 0];
        rr(x + 1, y + 1, 20, 14, 3, tone, 0);
        seg(x + 3, y + 2, x + 18, y + 2, "W", 1);
        seg(x + 2, y + 4, x + 2, y + 11, "W", 1);
        seg(x + 4, y + 14, x + 19, y + 14, "K", 1);
      }
    }
    // 打った拍の弾ける線
    const x = px(step) + 11, y = py(step) + 7, k = f % 3;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      path([[x + dx * (13 + k), y + dy * (8 + k)], [x + dx * (16 + k), y + dy * (11 + k)]], "W", 2, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drum_machine_step_grid_mono;
},
function(){
const cast_iron_horse_hitch_mono = (() => {
  // 馬頭飾りのクラシックな鋳鉄馬繋ぎ柱　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  // 左寄りにハイライトがある円柱の陰影
  const cyl = (cx, r, dark, light) => x => dark + (light - dark) * Math.max(0, Math.cos((clamp((x - cx) / r, -1, 1) + 0.4) * 1.25));
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  const iron = (x, r) => cyl(x, r, 0.96, 0.34);
  function post() {
    // 石畳と台座
    ell(70, 140, 34, 5, 0.4, 2);
    for (let x = 44; x < 100; x += 12) seg(x, 138, x + 4, 143, "K", 1);
    rr(48, 130, 46, 11, 3, iron(71, 23), 2);
    seg(51, 132, 90, 132, "W", 1);
    rr(55, 121, 32, 10, 3, iron(71, 16), 2);
    seg(58, 123, 83, 123, "W", 1);
    // 縦溝の柱
    poly([[63, 78], [79, 78], [82, 122], [60, 122]], iron(71, 11), 2);
    for (const [a, b] of [[66, 64], [71, 71], [76, 78]]) {
      seg(a, 88, b, 118, "K", 2);
      seg(a + 1, 88, b + 1, 118, 0.5, 1);
    }
    for (const [y, w] of [[76, 24], [84, 18], [118, 22]]) {
      rr(71 - w / 2, y - 3, w, 7, 3, iron(71, w / 2), 2);
      seg(73 - w / 2, y - 2, 68 + w / 2, y - 2, "W", 1);
    }
    // 首
    const neck = bez([58, 75], [56, 58], [46, 40], [66, 24], 14)
      .concat([[84, 24], [86, 36]], bez([86, 36], [76, 46], [84, 64], [83, 75], 10));
    poly(neck, G(0.93, 0.55), 3);
    // 頭
    const head = [[66, 24], [72, 14], [77, 23], [86, 22], [96, 29], [112, 46], [118, 54], [116, 62], [108, 66], [100, 62], [96, 55], [86, 52], [76, 46], [70, 36]];
    poly(head, G(0.9, 0.45), 3);
    poly([[70, 22], [72, 17], [75, 22]], 0.2, 0);
    poly([[80, 22], [88, 13], [89, 25]], 0.75, 2);
    seg(84, 20, 87, 15, "W", 1);
    // たてがみ
    for (let i = 0; i < 7; i++) {
      const x = 62 - i * 1.4 - Math.sin(i * 0.5) * 3, y = 25 + i * 7;
      poly([[x + 7, y - 2], [x - 9, y + 4], [x - 4, y + 9], [x + 6, y + 7]], i % 2 ? 0.95 : 0.78, 2);
      path(bez([x + 5, y], [x, y], [x - 5, y + 2], [x - 7, y + 5]), "W", 1);
    }
    // 目・鼻・口
    ell(86, 33, 4, 3, "W", 1, 0.4);
    ell(87, 33, 2, 2, "K", 0);
    path([[80, 29], [86, 28], [92, 31]], "K", 2);
    ell(111, 54, 3, 3, "K", 0);
    path([[108, 52], [112, 50], [115, 54]], "W", 1);
    path([[97, 56], [105, 62], [115, 61]], "K", 2);
    path([[88, 27], [100, 38], [110, 47]], "W", 2);
    path(bez([78, 44], [86, 48], [94, 44], [95, 36]), "W", 1);
    path([[64, 70], [62, 56], [58, 46]], "W", 1);
  }
  function ring(cx, cy, rx) {
    const p = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32 * Math.PI * 2;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * 17]);
    }
    path(p, "K", 9);
    path(p, G(0.55, 0.55), 5);
    path(p.slice(16, 26), "W", 2);
    path(p.slice(2, 8), "W", 1);
  }
  function scene(f, a) {
    bake("post", post);
    const sw = Math.sin(a * 2) * (0.4 + 0.6 * Math.abs(Math.sin(a / 2)));
    ring(105 + sw * 7, 79 - Math.abs(sw), 14 - Math.abs(sw) * 5);
    ell(104, 62, 4, 4, G(0.8, 0.1), 2);
    // 柱を下る金属のつや
    const y = 82 + (f % 24) * 2;
    if (y < 116) {
      seg(66, y, 67, y + 5, "W", 3);
      seg(72, y + 6, 72, y + 8, "W", 1);
    }
    twinkle(f, 2, 76, 18, 5);
    twinkle(f, 18, 66, 133, 4);
    twinkle(f, 32, 101, 40, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cast_iron_horse_hitch_mono;
},
function(){
const calcite_double_refraction_mono = (() => {
  // 線を二重に映す透明方解石の複屈折　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  function paper() {
    poly([[32, 58], [143, 66], [124, 136], [13, 126]], 0.5, 2);
    poly([[30, 52], [141, 60], [122, 130], [11, 120]], (x, y) => clamp((x + y - 170) / 330) + (hash(x, y) > 0.96 ? 0.35 : 0), 3);
    // 実験の線
    path([[18, 91], [134, 101]], "K", 4);
  }
  function scene(f, a) {
    bake("paper", paper);
    const k = Math.sin(a), sx = k * 3, gap = 8 + k * 4;
    // 菱面体の結晶
    const A = [46 + sx, 42], B = [96 + sx, 28], C = [122 + sx, 48], D = [72 + sx, 63];
    const E = [40, 94], F = [66, 116], H = [116, 100];
    // 落ちる影
    poly([[F[0], F[1]], [H[0], H[1]], [132, 105], [82, 123]], 0.45, 0);
    poly([A, B, C, H, F, E], "W", 3);
    poly([A, D, F, E], 0.14, 0);
    poly([D, C, H, F], 0.34, 0);
    poly([A, B, C, D], 0.04, 0);
    // 透けて二重に見える線（結晶の内側だけ）
    const inside = (p, x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    };
    const top = [A, B, C, D];
    for (const off of [-gap, gap]) {
      area(40, 70, 124, 118, (x, y) => {
        const line = 91 + (x - 15) * 10 / 122 + off + (x - 80) * k * 0.03;
        if (Math.abs(y - line) > 2.1) return 0;
        const xr = x + 0.5, yr = y + 0.5;
        return inside([A, B, C, H, F, E], xr, yr) && !inside(top, xr, yr) ? 1 : 0;
      }, 0);
    }
    // 稜線と面の反射
    path([A, D, C], "K", 2);
    path([D, F], "K", 2);
    path([[A[0] + 3, A[1] + 1], [D[0], D[1] - 3], [C[0] - 4, C[1]]], "W", 1);
    seg(D[0] + 3, D[1] + 4, F[0] + 3, F[1] - 5, "W", 2);
    // 内部のへき開線
    for (let i = 0; i < 3; i++) {
      seg(B[0] - 24 + i * 8, B[1] + 9 + i * 4, B[0] - 6 + i * 8, B[1] + 4 + i * 4, "K", 1);
      seg(D[0] + 14 + i * 9, D[1] + 3 - i * 4, D[0] + 8 + i * 9, D[1] + 14 - i * 4, "W", 1);
    }
    path([[A[0] + 12, A[1] - 1], [B[0] - 6, B[1] + 4]], "K", 1);
    // 走る光
    const g0 = (f % 24) * 4;
    if (g0 < 48) seg(52 + sx + g0, 49 - g0 * 0.2, 60 + sx + g0, 55 - g0 * 0.2, "W", 3);
    twinkle(f, 8, B[0] + 2, B[1], 8);
    twinkle(f, 30, E[0] + 3, E[1], 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calcite_double_refraction_mono;
},
function(){
const glacial_kettle_pond_mono = (() => {
  // 氷河が残した丸い窪地の氷河湖床　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  function rock(x, y, r) {
    poly([[x - r, y + r * 0.4], [x - r * 0.7, y - r * 0.5], [x, y - r * 0.8], [x + r * 0.8, y - r * 0.4], [x + r, y + r * 0.4], [x + r * 0.3, y + r * 0.7], [x - r * 0.5, y + r * 0.7]], G(0.7, -0.15), 2);
    path([[x - r * 0.6, y - r * 0.2], [x - r * 0.1, y - r * 0.55]], "W", 1);
    path([[x + r * 0.1, y - r * 0.1], [x + r * 0.4, y + r * 0.35]], "K", 1);
  }
  function pine(x, y, h) {
    rr(x - 2, y - 6, 5, 9, 0, 0.9, 1);
    for (let i = 0; i < 3; i++) {
      const t = y - h + i * h * 0.24, w = h * (0.2 + i * 0.07);
      poly([[x, t], [x + w, t + h * 0.38], [x, t + h * 0.32], [x - w, t + h * 0.38]], (px) => (px < x ? 0.45 : 0.82), 2);
      seg(x - 1, t + 3, x - w + 3, t + h * 0.35, "W", 1);
    }
  }
  function land() {
    // 土の断面
    const side = [[12, 80]];
    for (let i = 0; i <= 16; i++) {
      const t = Math.PI - Math.PI * i / 16;
      side.push([78 + Math.cos(t) * 66, 102 + Math.sin(t) * 40]);
    }
    side.push([144, 80]);
    poly(side, (x, y) => clamp(0.45 + (x - 60) / 200 + (y - 100) / 90) + (hash(x >> 2, y >> 2) > 0.8 ? 0.25 : 0), 3);
    for (const [x, y, r] of [[34, 118, 5], [62, 130, 4], [96, 126, 6], [122, 114, 4], [78, 136, 3]]) rock(x, y, r);
    // 苔の地表
    ell(78, 85, 67, 39, (x, y) => 0.16 + (hash(x >> 1, y >> 1) > 0.78 ? 0.45 : 0), 3);
    for (let i = 0; i < 60; i++) {
      const t = i * 2.39996, r = 0.74 + (i % 5) * 0.055;
      const x = 78 + Math.cos(t) * 64 * r, y = 85 + Math.sin(t) * 37 * r;
      path([[x - 2, y - 2], [x, y + 1], [x + 2, y - 3]], "K", 1);
    }
    // すり鉢の斜面と水面
    ell(78, 90, 47, 26, (x, y) => clamp(0.85 - (y - 66) / 60), 2);
    ell(78, 93, 41, 21, (x, y) => clamp(0.72 - (y - 76) / 55), 2);
    path(bez([42, 88], [50, 74], [70, 71], [92, 74]), "W", 1);
  }
  function front() {
    for (const [x, y, r] of [[26, 92, 9], [38, 108, 7], [58, 117, 8], [99, 116, 9], [118, 107, 7], [133, 90, 8], [126, 73, 5], [34, 73, 6]]) rock(x, y, r);
  }
  function scene(f, a) {
    bake("land", land);
    // 同心円のさざ波
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48, rx = 4 + p * 33, ry = 2 + p * 16;
      const n = Math.ceil(rx * 7);
      for (let i = 0; i < n; i++) {
        const t = i / n * Math.PI * 2;
        if (p > 0.66 && (i >> 2) % 2) continue;
        const x = 76 + Math.cos(t) * rx, y = 94 + Math.sin(t) * ry;
        dot(x, y, 2);
        if (p < 0.6) dot(x, y - 1, 2);
        dot(x, y + 1, 1);
      }
    }
    ell(76, 94, 2, 1, "W", 0);
    bake("trees", () => { pine(34, 66, 44); pine(52, 58, 34); pine(112, 60, 40); pine(129, 68, 30); });
    bake("front", front);
    twinkle(f, 5, 62, 86, 5);
    twinkle(f, 24, 100, 99, 4);
    twinkle(f, 38, 88, 81, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glacial_kettle_pond_mono;
}
]);
