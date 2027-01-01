window.pixelBatch("9931-mono",[
function(){
const street_coin_locker_mono = (() => {
  // 駅のコインロッカー　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 濃さ 0=白〜1=黒 を網点にする（"K"=黒 / "W"=白）
  function ink(d, x, y) {
    if (d === "K") return 1;
    if (d === "W") return 2;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  // test の内側を tone で塗り line px のフチを付ける（lc=2 は白フチ、line="in" は下地の上だけ）
  function area(x0, y0, x1, y1, test, tone, line = 2, lc = 1) {
    const clip = line === "in";
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        const d = typeof tone === "function" ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (!clip && line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.6, ring = [];
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= rr) ring.push(a, b);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < ring.length; k += 2) {
          const X = x + ring[k], Y = y + ring[k + 1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = lc;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, tone, line, lc) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    let row = -1, cut = [];
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (y !== row) {
        row = y; cut = [];
        const v = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > v) !== (b[1] > v)) cut.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let c = false;
      for (let i = 0; i < cut.length; i++) if (x + 0.01 < cut[i]) c = !c;
      return c;
    }, tone, line, lc);
  }
  function ell(cx, cy, rx, ry, tone, line, lc, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1.03;
    }, tone, line, lc);
  }
  function box(x, y, w, h, r, tone, line, lc) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, lc);
  }
  // 折れ線を太さ w の帯にする
  function band(p, w, tone, line = 0, lc = 1) {
    const h = w / 2;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - h, Math.min(...ys) - h, Math.max(...xs) + h, Math.max(...ys) + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1));
        const ex = x - ax - t * vx, ey = y - ay - t * vy;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line, lc);
  }
  const seg = (x0, y0, x1, y1, w, tone, line, lc) => band([[x0, y0], [x1, y1]], w, tone, line, lc);
  function curve(cx, cy, rx, ry, a0, a1, n = 14) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  // 濃淡：直線勾配・球・円柱
  function lin(ax, ay, bx, by, d0, d1) {
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * vx + (y - ay) * vy) / L);
  }
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - (-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6 - 0.08);
  }
  // 黒フチ付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { dot(x + i, y + k, 1); dot(x + k, y + i, 1); }
    }
    for (let b = -2; b <= 2; b++) {
      for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) < 4) dot(x + a, y + b, 1);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI) + 0.5);
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = g;
      g = prev;
    }
    return L;
  }
  function put(key, fn, dx = 0, dy = 0) {
    const L = layer(key, fn);
    for (let i = 0; i < N; i++) if (L[i]) dot((i % S) + dx, ((i / S) | 0) + dy, L[i]);
  }
  // 斜めに走る光の帯（test の内側の塗り面だけ）
  function gloss(pos, w, test, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x + y * 0.7 - pos, i = y * S + x;
        if (u < -w || u > w + 6 || !g[i] || !test(x, y)) continue;
        const a = Math.abs(u);
        if (a <= w * 0.45) g[i] = 2;
        else if (a <= w) g[i] = (x + y) & 1 ? 2 : g[i] === 2 && (x & 1) ? 2 : 1;
        else if (u > w + 3 && u <= w + 5) g[i] = 2;
      }
    }
  }

  function locker() {
    for (const [x, y] of [[20, 128], [104, 128], [130, 112]]) box(x, y, 12, 13, 1, cyl(x, x + 11, 0.3, 0.9), 2.2);
    poly([[13, 35], [36, 17], [143, 17], [120, 35]], lin(50, 17, 100, 35, 0, 0.25), 2.6);
    poly([[120, 35], [143, 17], [143, 114], [120, 132]], lin(120, 40, 145, 120, 0.45, 0.8), 2.6);
    for (let y = 44; y <= 60; y += 5) seg(126, y, 137, y - 8, 1.4, "K");
    box(13, 35, 108, 98, 2, lin(20, 40, 118, 132, 0.3, 0.62), 2.6);
    seg(15, 36.5, 118, 36.5, 1.4, "W");
    seg(122, 35, 141, 20, 1.2, "W");
    for (let c = 0; c < 3; c++) {
      for (let r = 0; r < 2; r++) {
        const x = 17 + c * 34, y = 40 + r * 45;
        box(x, y, 32, 42, 2, lin(x, y, x + 32, y + 42, 0.0, 0.3), 1.8);
        seg(x + 2, y + 1.5, x + 29, y + 1.5, 1.2, "W");
        for (let k = 0; k < 3; k++) { seg(x + 6, y + 6 + k * 4, x + 19, y + 6 + k * 4, 1.8, "K"); seg(x + 7, y + 8 + k * 4, x + 20, y + 8 + k * 4, 1, "W"); }
        box(x + 5, y + 21, 12, 9, 1, "W", 1.4);
        seg(x + 8, y + 25, x + 14, y + 25, 1.4, "K");
        seg(x + 7, y + 35, x + 17, y + 35, 1.8, "K");
        ell(x + 25, y + 26, 4.6, 4.6, sph(x + 25, y + 26, 5, 5, 0, 0.7), 1.8);
        seg(x + 25, y + 24, x + 25, y + 28, 1.6, "K");
        box(x - 1, y + 7, 3, 7, 0, "K", 0); box(x - 1, y + 29, 3, 7, 0, "K", 0);
      }
    }
    // 使用中の扉は暗い無地にして鍵を目立たせる
    box(51, 40, 32, 42, 2, lin(51, 40, 83, 82, 0.55, 0.82), 1.8);
    seg(53, 41.5, 80, 41.5, 1.2, "W");
  }
  function scene(f, a) {
    put("locker", locker);
    const on = f % 16 < 10;
    ell(67, 46, 7.5, 7.5, "K", 0);
    ell(67, 46, 5.6, 5.6, "W", 0);
    ell(67, 46, 4, 4, on ? "K" : 0.5, 0);
    ell(65.5, 44.5, 1.4, 1.4, "W", 0);
    if (on) {
      for (const t of [-2.6, -2.05, -1.1, -0.55]) {
        seg(67 + Math.cos(t) * 10, 46 + Math.sin(t) * 10, 67 + Math.cos(t) * 15, 46 + Math.sin(t) * 15, 2, "K", 1.2, 2);
      }
    }
    // 差し込んだ鍵が揺れる
    const s = 0.34 * Math.sin(a * 2), px = 67, py = 57;
    const P = (u, v) => [px + u * Math.cos(s) - v * Math.sin(s), py + u * Math.sin(s) + v * Math.cos(s)];
    band(curve(0, 8, 6.5, 6.5, 0, Math.PI * 2, 18).map(q => P(q[0], q[1])), 4.6, "W", 2.4);
    poly([P(-2.5, 14), P(2.5, 14), P(2.5, 27), P(0, 30), P(-2.5, 27)], "W", 2.2);
    poly([P(2, 18), P(8, 18), P(8, 21), P(5, 21), P(5, 23), P(8, 23), P(8, 27), P(2, 27)], "W", 2.2);
    band([P(0, 16), P(0, 26)], 1.2, 0.55);
    ell(px, py, 4.6, 4.6, "W", 2.2);
    seg(px - 2.5, py, px + 2.5, py, 2, "K");
    gloss(f * 7 - 30, 5, (x, y) => x > 15 && x < 119 && y > 36 && y < 131, 15, 37, 118, 130);
    twinkle(f, 4, 128, 25, 8);
    twinkle(f, 28, 24, 88, 6);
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
return street_coin_locker_mono;
},
function(){
const street_park_fountain_mono = (() => {
  // 公園の丸い噴水　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 濃さ 0=白〜1=黒 を網点にする（"K"=黒 / "W"=白）
  function ink(d, x, y) {
    if (d === "K") return 1;
    if (d === "W") return 2;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  // test の内側を tone で塗り line px のフチを付ける（lc=2 は白フチ、line="in" は下地の上だけ）
  function area(x0, y0, x1, y1, test, tone, line = 2, lc = 1) {
    const clip = line === "in";
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        const d = typeof tone === "function" ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (!clip && line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.6, ring = [];
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= rr) ring.push(a, b);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < ring.length; k += 2) {
          const X = x + ring[k], Y = y + ring[k + 1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = lc;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, tone, line, lc) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    let row = -1, cut = [];
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (y !== row) {
        row = y; cut = [];
        const v = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > v) !== (b[1] > v)) cut.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let c = false;
      for (let i = 0; i < cut.length; i++) if (x + 0.01 < cut[i]) c = !c;
      return c;
    }, tone, line, lc);
  }
  function ell(cx, cy, rx, ry, tone, line, lc, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1.03;
    }, tone, line, lc);
  }
  function box(x, y, w, h, r, tone, line, lc) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, lc);
  }
  // 折れ線を太さ w の帯にする
  function band(p, w, tone, line = 0, lc = 1) {
    const h = w / 2;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - h, Math.min(...ys) - h, Math.max(...xs) + h, Math.max(...ys) + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1));
        const ex = x - ax - t * vx, ey = y - ay - t * vy;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line, lc);
  }
  const seg = (x0, y0, x1, y1, w, tone, line, lc) => band([[x0, y0], [x1, y1]], w, tone, line, lc);
  function curve(cx, cy, rx, ry, a0, a1, n = 14) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  // 濃淡：直線勾配・球・円柱
  function lin(ax, ay, bx, by, d0, d1) {
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * vx + (y - ay) * vy) / L);
  }
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - (-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6 - 0.08);
  }
  // 黒フチ付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { dot(x + i, y + k, 1); dot(x + k, y + i, 1); }
    }
    for (let b = -2; b <= 2; b++) {
      for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) < 4) dot(x + a, y + b, 1);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI) + 0.5);
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = g;
      g = prev;
    }
    return L;
  }
  function put(key, fn, dx = 0, dy = 0) {
    const L = layer(key, fn);
    for (let i = 0; i < N; i++) if (L[i]) dot((i % S) + dx, ((i / S) | 0) + dy, L[i]);
  }
  // 斜めに走る光の帯（test の内側の塗り面だけ）
  function gloss(pos, w, test, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x + y * 0.7 - pos, i = y * S + x;
        if (u < -w || u > w + 6 || !g[i] || !test(x, y)) continue;
        const a = Math.abs(u);
        if (a <= w * 0.45) g[i] = 2;
        else if (a <= w) g[i] = (x + y) & 1 ? 2 : g[i] === 2 && (x & 1) ? 2 : 1;
        else if (u > w + 3 && u <= w + 5) g[i] = 2;
      }
    }
  }

  const E = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02;
  const CX = 78, TOP = 111, RX = 65, RY = 20, H = 17;
  const lip = x => TOP + RY * Math.sqrt(Math.max(0, 1 - ((x - CX) / RX) ** 2));
  const inWater = (x, y) => E(x, y, CX, TOP, 54, 14) && E(x, y, CX, TOP + 4, 54, 14);

  // 石の水盤（外壁・笠石・水面）
  function basin() {
    area(13, TOP, 143, TOP + H + RY, (x, y) => E(x, y, CX, TOP + H, RX, RY) || (x >= 13 && x <= 143 && y <= TOP + H), (x, y) => {
      const u = (x - 13) / 130;
      if (u > 0.74 && ((x + y) & 3) === 0) return "K";
      return 0.04 + (y > lip(x) + H - 4 ? 0.24 : 0) + 0.62 * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
    }, 2.3);
    band(curve(CX, TOP + H - 4, RX, RY, 0.03, Math.PI - 0.03, 32), 1.6, "K");
    for (let k = 1; k < 9; k++) {
      const x = Math.round(CX - Math.cos(k * Math.PI / 9) * RX);
      seg(x, lip(x) + 1, x, lip(x) + H - 5, 1.2, "K");
    }
    ell(CX, TOP, RX, RY, lin(40, 96, 128, 132, 0, 0.34), 2);
    for (let k = 0; k < 12; k++) {
      const t = k * Math.PI / 6 + 0.26, c = Math.cos(t), s = Math.sin(t);
      seg(CX + c * 56, TOP + s * 15.8, CX + c * 64, TOP + s * 19.4, 1.2, "K");
    }
    // 奥の内壁と水面（手前ほど明るい）
    ell(CX, TOP, 55, 15, (x, y) => {
      if (!E(x, y, CX, TOP + 4, 55, 15)) return 0.86;
      if (y < 104) return (y & 1) ? 0.6 : "K";
      if (y & 1) return y < 117 ? 0.25 : "W";
      return (x + y * 5) % 19 < (y < 117 ? 15 : 12) ? "K" : "W";
    }, 1.6);
  }

  // 中央の台座・上の水盤・吹き出し口
  function pedestal() {
    ell(CX, 117, 17, 5.5, lin(62, 114, 94, 121, 0, 0.55), 1.8);
    ell(CX, 113, 13, 4.2, lin(66, 110, 90, 117, 0, 0.45), 1.5);
    poly([[70, 91], [87, 91], [83, 100], [89, 109], [86, 114], [71, 114], [68, 109], [74, 100]], cyl(68, 90, 0, 0.72), 2.2);
    seg(75, 102, 73, 110, 1, "K"); seg(82, 102, 84, 110, 1, "K");
    seg(74, 100, 83, 100, 1.4, "K");
    area(52, 83, 104, 95, (x, y) => y >= 83 && E(x, y, CX, 83, 25, 11), cyl(53, 103, 0.02, 0.82), 2);
    for (let k = -3; k <= 3; k++) {
      const a = k * 7, b = k * 4.2;
      seg(CX + a, 83 + 6.5 * Math.sqrt(1 - (a / 25) ** 2), CX + b, 83 + 10.5 * Math.sqrt(1 - (b / 25) ** 2), 1, "K");
    }
    ell(CX, 83, 25, 6.5, lin(56, 79, 100, 88, 0, 0.3), 1.8);
    ell(CX, 82.6, 20, 4, 0.5, 0);
    seg(62, 82, 68, 82, 1, "W"); seg(88, 84, 95, 84, 1, "W");
    box(74, 70, 9, 13, 1, cyl(74, 82, 0, 0.75), 1.8);
    ell(CX, 80.5, 7.5, 2.2, lin(72, 79, 84, 83, 0, 0.4), 1.3);
    ell(CX, 70, 7.5, 2.8, lin(72, 68, 85, 73, 0, 0.5), 1.8);
  }
  let stone = null;
  function stampPedestal() {
    const L = layer("pedestal", pedestal);
    if (!stone) { stone = []; for (let i = 0; i < N; i++) if (L[i]) stone.push(i); }
    for (const i of stone) g[i] = L[i];
  }

  // 丸い水の玉（半径ごとの形を使い回す）
  const discs = [];
  function blob(x, y, r, c) {
    const key = Math.round(r * 4);
    let o = discs[key];
    if (!o) {
      o = discs[key] = [];
      const q = key / 4, n = Math.ceil(q);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= q * q + 0.4) o.push(b * S + a);
    }
    const i = Math.round(y) * S + Math.round(x);
    for (let k = 0; k < o.length; k++) g[i + o[k]] = c;
  }
  // [x, y, r, ...] をまとめて黒フチ付きの水にする
  function water(p, edge = 1.25) {
    for (let k = 0; k < p.length; k += 3) blob(p[k], p[k + 1], p[k + 2] + edge, 1);
    for (let k = 0; k < p.length; k += 3) blob(p[k], p[k + 1], p[k + 2], 2);
  }
  // 放物線の噴水：脈を打ちながら進み、先端は粒にちぎれる
  function stream(f, x0, y0, x1, y1, Hh) {
    const X = t => x0 + (x1 - x0) * t, Y = t => y0 + (y1 - y0) * t - Hh * 4 * t * (1 - t);
    const p = [];
    for (let i = 0; i <= 64; i++) {
      const t = i / 90, w = Math.sin(Math.PI * 2 * (t * 5 - f / 6));
      p.push(X(t), Y(t), 1.5 + 0.55 * w + (t > 0.55 ? (0.55 - t) * 3 : 0.4 * t));
    }
    water(p);
    for (let k = 0; k < 4; k++) {
      const u = (k + (f % 6) / 6) / 4, t = 0.72 + u * 0.27;
      const r = 2.3 - u * 0.8;
      water([X(t), Y(t), r, X(t - 0.022), Y(t - 0.022), r * 0.6], 1.15);
    }
    for (let n = 0; n < 4; n++) {
      const t0 = (n + (f % 12) / 12) / 4 * 0.62 + 0.03;
      for (let j = 0; j < 4; j++) dot(X(t0 + j * 0.012), Y(t0 + j * 0.012), 1);
    }
  }
  // 着水点の波紋
  function ripple(f, cx, cy, ph) {
    {
      const t = (f + ph) % 16, r = 5 + t * 0.75;
      for (let q = 0; q < 56; q++) {
        const a = q * Math.PI / 28, x = Math.round(cx + Math.cos(a) * r * 1.35), y = Math.round(cy + Math.sin(a) * r * 0.55);
        if (!inWater(x, y) || (t > 10 && (q & 1))) continue;
        g[y * S + x] = 1;
        if (inWater(x, y - 1)) g[(y - 1) * S + x] = 2;
      }
    }
  }
  // 着水の王冠しぶき
  function splash(f, x, y, ph) {
    const t = ((f + ph) % 12) / 12, h = Math.sin(t * Math.PI);
    const p = [x, y, 2.2, x - 3, y, 1.3, x + 3, y, 1.3];
    for (const [dx, up, r] of [[-5, 5, 1], [-2, 8, 1.1], [2, 7, 1.1], [5, 4, 1]]) {
      for (let i = 1; i <= 3; i++) p.push(x + dx * i / 3, y - (up * (0.55 + 0.45 * h)) * i / 3, 0.6);
      p.push(x + dx * (1.2 + t * 0.7), y - up * (0.8 + 0.7 * h), r);
    }
    water(p, 1.1);
  }
  const LAND = [[29, 111, 0], [127, 111, 6], [46, 119, 3], [110, 119, 9]];
  function scene(f, a) {
    g.set(layer("basin", basin));
    for (const [x, y, ph] of LAND) ripple(f, x, y, ph);
    // 左右の大きなアーチ（台座の奥）
    stream(f, 75, 66, 29, 111, 38);
    stream(f, 81, 66, 127, 111, 38);
    stampPedestal();
    // 上の水盤からこぼれる水
    for (const [x, k] of [[59, 0], [97, 5]]) {
      const y0 = Math.round(84 + 6.5 * Math.sqrt(1 - ((x - CX) / 25) ** 2)), y1 = 113;
      for (let y = y0; y <= y1; y++) {
        const ph = (((y - f - k) % 8) + 8) % 8;
        if (ph >= 6) continue;
        dot(x - 1, y, 1); dot(x, y, 2); dot(x + 1, y, ph < 3 ? 2 : 1);
        if (ph < 3) dot(x + 2, y, 1);
      }
      water([x - 2.5 - ((f + k) % 4) * 0.7, y1 + 1, 0.8, x + 3 + ((f + k) % 4) * 0.7, y1 + 1, 0.8], 1);
    }
    // 中央の噴き上げ
    const top = 23 + Math.round(2 * Math.sin(a * 4));
    const p = [78, top, 5.2, 72.5, top + 2.5, 3.1, 83.5, top + 2.5, 3.1];
    for (let y = 67; y > top; y -= 1.5) {
      const t = (67 - y) / (67 - top);
      p.push(78, y, 2.5 + 1.2 * t + 0.75 * Math.sin(Math.PI * 2 * (y / 14 + f / 8)));
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        if (t > 0.72 && (i + (f >> 1)) % 3 === 0) continue;
        p.push(78 + side * (3 + 13 * t), top + 1 - 22 * t * (1 - t) + 15 * t * t, 2.7 - 1.7 * t);
      }
    }
    water(p, 1.4);
    for (let y = top + 3; y < 66; y++) {
      if ((y + f * 2) % 12 < 5) dot(77, y, 1);
      if ((y + f * 2 + 6) % 12 < 3) dot(79, y, 1);
      if ((y & 1) === 0) dot(80, y, 1);
    }
    // 頭から弾けるしぶき
    for (let k = 0; k < 10; k++) {
      const t = ((f + k * 7) % 24) / 24, side = k % 2 ? 1 : -1;
      const x = 78 + side * (6 + t * (8 + (k % 3) * 8)), y = top + 2 - (10 + (k % 4) * 3) * t + 36 * t * t;
      water([x, y, 2.2 - t * 1.2], 1.2);
    }
    // 手前のアーチ
    stream(f, 75, 67, 46, 118, 33);
    stream(f, 81, 67, 110, 118, 33);
    for (const [x, y, ph] of LAND) splash(f, x, y, ph);
    twinkle(f, 6, 34, 42, 7);
    twinkle(f, 22, 122, 36, 8);
    twinkle(f, 33, 108, 22, 5);
    twinkle(f, 40, 20, 78, 5);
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
return street_park_fountain_mono;
},
function(){
const street_road_sign_stop_mono = (() => {
  // 赤い八角標識　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 濃さ 0=白〜1=黒 を網点にする（"K"=黒 / "W"=白）
  function ink(d, x, y) {
    if (d === "K") return 1;
    if (d === "W") return 2;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  // test の内側を tone で塗り line px のフチを付ける（lc=2 は白フチ、line="in" は下地の上だけ）
  function area(x0, y0, x1, y1, test, tone, line = 2, lc = 1) {
    const clip = line === "in";
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        const d = typeof tone === "function" ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (!clip && line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.6, ring = [];
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= rr) ring.push(a, b);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < ring.length; k += 2) {
          const X = x + ring[k], Y = y + ring[k + 1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = lc;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, tone, line, lc) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    let row = -1, cut = [];
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (y !== row) {
        row = y; cut = [];
        const v = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > v) !== (b[1] > v)) cut.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let c = false;
      for (let i = 0; i < cut.length; i++) if (x + 0.01 < cut[i]) c = !c;
      return c;
    }, tone, line, lc);
  }
  function ell(cx, cy, rx, ry, tone, line, lc, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1.03;
    }, tone, line, lc);
  }
  function box(x, y, w, h, r, tone, line, lc) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, lc);
  }
  // 折れ線を太さ w の帯にする
  function band(p, w, tone, line = 0, lc = 1) {
    const h = w / 2;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - h, Math.min(...ys) - h, Math.max(...xs) + h, Math.max(...ys) + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1));
        const ex = x - ax - t * vx, ey = y - ay - t * vy;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line, lc);
  }
  const seg = (x0, y0, x1, y1, w, tone, line, lc) => band([[x0, y0], [x1, y1]], w, tone, line, lc);
  function curve(cx, cy, rx, ry, a0, a1, n = 14) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  // 濃淡：直線勾配・球・円柱
  function lin(ax, ay, bx, by, d0, d1) {
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * vx + (y - ay) * vy) / L);
  }
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - (-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6 - 0.08);
  }
  // 黒フチ付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { dot(x + i, y + k, 1); dot(x + k, y + i, 1); }
    }
    for (let b = -2; b <= 2; b++) {
      for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) < 4) dot(x + a, y + b, 1);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI) + 0.5);
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = g;
      g = prev;
    }
    return L;
  }
  function put(key, fn, dx = 0, dy = 0) {
    const L = layer(key, fn);
    for (let i = 0; i < N; i++) if (L[i]) dot((i % S) + dx, ((i / S) | 0) + dy, L[i]);
  }
  // 斜めに走る光の帯（test の内側の塗り面だけ）
  function gloss(pos, w, test, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x + y * 0.7 - pos, i = y * S + x;
        if (u < -w || u > w + 6 || !g[i] || !test(x, y)) continue;
        const a = Math.abs(u);
        if (a <= w * 0.45) g[i] = 2;
        else if (a <= w) g[i] = (x + y) & 1 ? 2 : g[i] === 2 && (x & 1) ? 2 : 1;
        else if (u > w + 3 && u <= w + 5) g[i] = 2;
      }
    }
  }

  const CX = 77, CY = 62;
  function oct(R, dx = 0, dy = 0) {
    const k = R * 0.4142;
    return [[-k, -R], [k, -R], [R, -k], [R, k], [k, R], [-k, R], [-R, k], [-R, -k]].map(p => [CX + dx + p[0], CY + dy + p[1]]);
  }
  function tuft(x, y) {
    for (const [dx, h, lean] of [[-8, 9, -5], [-4, 14, -3], [0, 11, 1], [4, 15, 4], [8, 8, 6]]) {
      poly([[x + dx - 3, y], [x + dx + lean, y - h], [x + dx + 3, y]], lin(x - 8, y - h, x + 8, y, 0.15, 0.65), 1.8);
    }
  }
  function sign() {
    box(70, 108, 15, 34, 1, cyl(70, 84, 0.0, 0.82), 2.4);
    seg(74, 112, 74, 138, 1.4, "W");
    ell(77, 142, 16, 4.5, lin(64, 138, 92, 146, 0.1, 0.7), 2);
    tuft(57, 145); tuft(97, 145);
    poly(oct(52, 5, 3), lin(80, 30, 130, 100, 0.55, 0.85), 2.6);
    poly(oct(52), lin(40, 30, 115, 100, 0.0, 0.16), 2.6);
    poly(oct(45.5), "K", 0);
    poly(oct(43), lin(45, 30, 108, 100, 0.56, 0.93), 0);
    seg(CX - 38, CY - 16, CX - 18, CY - 38, 3, "W");
    seg(CX - 38, CY - 8, CX - 36, CY - 10, 3, "W");
    seg(CX - 15, CY - 39.5, CX + 12, CY - 39.5, 1.4, "W");
    seg(CX + 19, CY + 39, CX + 39, CY + 19, 1.4, 0.3);
    for (const y of [CY - 31, CY + 31]) {
      ell(CX, y, 3.8, 3.8, "W", 1.8);
      seg(CX - 1.5, y + 1, CX + 1.5, y - 1, 1.4, "K");
    }
  }
  function scene(f, a) {
    put("sign", sign);
    gloss(f * 7 - 20, 8, (x, y) => Math.abs(x - CX) < 45 && Math.abs(y - CY) < 45 && Math.abs(x - CX) + Math.abs(y - CY) < 62, 33, 19, 121, 105);
    twinkle(f, 4, 38, 21, 9);
    twinkle(f, 22, 120, 84, 8);
    twinkle(f, 36, 106, 20, 6);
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
return street_road_sign_stop_mono;
},
function(){
const street_mailbox_home_mono = (() => {
  // 家の赤い郵便受け　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 濃さ 0=白〜1=黒 を網点にする（"K"=黒 / "W"=白）
  function ink(d, x, y) {
    if (d === "K") return 1;
    if (d === "W") return 2;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  // test の内側を tone で塗り line px のフチを付ける（lc=2 は白フチ、line="in" は下地の上だけ）
  function area(x0, y0, x1, y1, test, tone, line = 2, lc = 1) {
    const clip = line === "in";
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        const d = typeof tone === "function" ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (!clip && line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.6, ring = [];
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= rr) ring.push(a, b);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < ring.length; k += 2) {
          const X = x + ring[k], Y = y + ring[k + 1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = lc;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, tone, line, lc) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    let row = -1, cut = [];
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (y !== row) {
        row = y; cut = [];
        const v = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > v) !== (b[1] > v)) cut.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let c = false;
      for (let i = 0; i < cut.length; i++) if (x + 0.01 < cut[i]) c = !c;
      return c;
    }, tone, line, lc);
  }
  function ell(cx, cy, rx, ry, tone, line, lc, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1.03;
    }, tone, line, lc);
  }
  function box(x, y, w, h, r, tone, line, lc) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, lc);
  }
  // 折れ線を太さ w の帯にする
  function band(p, w, tone, line = 0, lc = 1) {
    const h = w / 2;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - h, Math.min(...ys) - h, Math.max(...xs) + h, Math.max(...ys) + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1));
        const ex = x - ax - t * vx, ey = y - ay - t * vy;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line, lc);
  }
  const seg = (x0, y0, x1, y1, w, tone, line, lc) => band([[x0, y0], [x1, y1]], w, tone, line, lc);
  function curve(cx, cy, rx, ry, a0, a1, n = 14) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  // 濃淡：直線勾配・球・円柱
  function lin(ax, ay, bx, by, d0, d1) {
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * vx + (y - ay) * vy) / L);
  }
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - (-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6 - 0.08);
  }
  // 黒フチ付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { dot(x + i, y + k, 1); dot(x + k, y + i, 1); }
    }
    for (let b = -2; b <= 2; b++) {
      for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) < 4) dot(x + a, y + b, 1);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI) + 0.5);
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = g;
      g = prev;
    }
    return L;
  }
  function put(key, fn, dx = 0, dy = 0) {
    const L = layer(key, fn);
    for (let i = 0; i < N; i++) if (L[i]) dot((i % S) + dx, ((i / S) | 0) + dy, L[i]);
  }
  // 斜めに走る光の帯（test の内側の塗り面だけ）
  function gloss(pos, w, test, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x + y * 0.7 - pos, i = y * S + x;
        if (u < -w || u > w + 6 || !g[i] || !test(x, y)) continue;
        const a = Math.abs(u);
        if (a <= w * 0.45) g[i] = 2;
        else if (a <= w) g[i] = (x + y) & 1 ? 2 : g[i] === 2 && (x & 1) ? 2 : 1;
        else if (u > w + 3 && u <= w + 5) g[i] = 2;
      }
    }
  }

  function tuft(x, y) {
    for (const [dx, h, lean] of [[-8, 9, -5], [-4, 14, -3], [0, 10, 1], [4, 15, 4], [8, 9, 6]]) {
      poly([[x + dx - 3, y], [x + dx + lean, y - h], [x + dx + 3, y]], lin(x - 8, y - h, x + 8, y, 0.15, 0.65), 1.8);
    }
  }
  const wood = (x, y) => (x % 5 === 0 && (y * 7 + x * 3) % 13 < 8) ? "K" : x > 82 ? 0.45 : x > 76 ? 0.18 : 0.02;
  function base() {
    box(68, 92, 20, 50, 1, wood, 2.4);
    poly([[88, 98], [108, 98], [88, 120]], lin(88, 98, 100, 116, 0.25, 0.6), 2.2);
    tuft(60, 145); tuft(97, 145);
    // 胴
    const p = [[44, 36]];
    p.push(...curve(118, 60, 24, 24, -Math.PI / 2, 0, 10), [142, 97], [70, 97], [70, 60]);
    p.push(...curve(44, 60, 26, 24, 0, -Math.PI / 2, 10));
    poly(p, (x, y) => {
      const top = x > 118 ? 60 - Math.sqrt(Math.max(0, 576 - (x - 118) ** 2)) : 36;
      const d = y - top;
      return d < 3 ? 0.5 : d < 8 ? "W" : d < 13 ? 0.3 : d < 38 ? 0.68 : 0.86;
    }, 2.6);
    seg(52, 94, 140, 94, 1.4, "W");
    for (let x = 80; x <= 136; x += 14) { ell(x, 88, 2, 2, "W", 1); }
    // 前面
    const q = [...curve(44, 62, 26, 26, Math.PI, Math.PI * 2, 18), [70, 97], [18, 97]];
    poly(q, lin(20, 40, 66, 96, 0.35, 0.72), 2.8);
    const r = [...curve(44, 63, 20, 20, Math.PI, Math.PI * 2, 16), [64, 91], [24, 91]];
    poly(r, "K", 1.2, 2);
    ell(44, 38.5, 5, 4, sph(44, 38.5, 5, 4, 0, 0.7), 2);
  }
  function envelope(a) {
    const t = 0.07 * Math.sin(a * 2), cx = 46, cy = 72;
    const P = (u, v) => [cx + u * Math.cos(t - 0.14) - v * Math.sin(t - 0.14), cy + u * Math.sin(t - 0.14) + v * Math.cos(t - 0.14)];
    poly([P(-34, -13), P(9, -13), P(9, 13), P(-34, 13)], lin(cx - 30, cy - 10, cx + 10, cy + 14, 0, 0.2), 2.4);
    band([P(-33, -12), P(-13, 3), P(8, -12)], 1.8, "K");
    band([P(-33, 12), P(-19, 0)], 1.4, "K");
    band([P(8, 12), P(-7, 0)], 1.4, "K");
    const s = P(-13, 3);
    ell(s[0], s[1], 3.6, 3.6, "K", 1);
    dot(s[0] - 1, s[1] - 1, 2);
  }
  function scene(f, a) {
    put("base", base);
    envelope(a);
    // 赤い旗：寝た状態(0)から立つ(1)
    const t = (f + 20) % 48;
    let u = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    u = u * u * (3 - 2 * u);
    const th = -u * Math.PI / 2, px = 100, py = 74;
    const P = (d, w) => [px + d * Math.cos(th) - w * Math.sin(th), py + d * Math.sin(th) + w * Math.cos(th)];
    band([P(0, 0), P(40, 0)], 4.4, "W", 2);
    poly([P(26, 2), P(42, 2), P(42, 20), P(26, 20)], lin(px, py - 44, px + 20, py, 0.6, 0.85), 2.4, 1);
    band([P(29, 5), P(39, 5)], 1.6, "W");
    ell(px, py, 5.6, 5.6, "W", 2);
    ell(px, py, 2, 2, "K", 0);
    gloss(f * 7 - 30, 5, (x, y) => x > 70 && x < 141 && y > 38 && y < 93, 70, 38, 141, 93);
    twinkle(f, 2, 128, 32, 8);
    twinkle(f, 30, 20, 42, 6);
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
return street_mailbox_home_mono;
},
function(){
const street_trash_park_mono = (() => {
  // 公園のくずかご　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 濃さ 0=白〜1=黒 を網点にする（"K"=黒 / "W"=白）
  function ink(d, x, y) {
    if (d === "K") return 1;
    if (d === "W") return 2;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  // test の内側を tone で塗り line px のフチを付ける（lc=2 は白フチ、line="in" は下地の上だけ）
  function area(x0, y0, x1, y1, test, tone, line = 2, lc = 1) {
    const clip = line === "in";
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        const d = typeof tone === "function" ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (!clip && line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.6, ring = [];
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= rr) ring.push(a, b);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < ring.length; k += 2) {
          const X = x + ring[k], Y = y + ring[k + 1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = lc;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, tone, line, lc) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    let row = -1, cut = [];
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (y !== row) {
        row = y; cut = [];
        const v = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > v) !== (b[1] > v)) cut.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let c = false;
      for (let i = 0; i < cut.length; i++) if (x + 0.01 < cut[i]) c = !c;
      return c;
    }, tone, line, lc);
  }
  function ell(cx, cy, rx, ry, tone, line, lc, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1.03;
    }, tone, line, lc);
  }
  function box(x, y, w, h, r, tone, line, lc) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, lc);
  }
  // 折れ線を太さ w の帯にする
  function band(p, w, tone, line = 0, lc = 1) {
    const h = w / 2;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - h, Math.min(...ys) - h, Math.max(...xs) + h, Math.max(...ys) + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1));
        const ex = x - ax - t * vx, ey = y - ay - t * vy;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line, lc);
  }
  const seg = (x0, y0, x1, y1, w, tone, line, lc) => band([[x0, y0], [x1, y1]], w, tone, line, lc);
  function curve(cx, cy, rx, ry, a0, a1, n = 14) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  // 濃淡：直線勾配・球・円柱
  function lin(ax, ay, bx, by, d0, d1) {
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * vx + (y - ay) * vy) / L);
  }
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - (-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6 - 0.08);
  }
  // 黒フチ付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { dot(x + i, y + k, 1); dot(x + k, y + i, 1); }
    }
    for (let b = -2; b <= 2; b++) {
      for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) < 4) dot(x + a, y + b, 1);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI) + 0.5);
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = g;
      g = prev;
    }
    return L;
  }
  function put(key, fn, dx = 0, dy = 0) {
    const L = layer(key, fn);
    for (let i = 0; i < N; i++) if (L[i]) dot((i % S) + dx, ((i / S) | 0) + dy, L[i]);
  }
  // 斜めに走る光の帯（test の内側の塗り面だけ）
  function gloss(pos, w, test, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x + y * 0.7 - pos, i = y * S + x;
        if (u < -w || u > w + 6 || !g[i] || !test(x, y)) continue;
        const a = Math.abs(u);
        if (a <= w * 0.45) g[i] = 2;
        else if (a <= w) g[i] = (x + y) & 1 ? 2 : g[i] === 2 && (x & 1) ? 2 : 1;
        else if (u > w + 3 && u <= w + 5) g[i] = 2;
      }
    }
  }

  // 胴の縦板：円柱の陰影と板の溝
  const slats = (x) => {
    const m = (x - 36) % 12;
    if (m < 1.5) return "K";
    const d = 0.32 + 0.6 * clamp(Math.abs((x - 36) / 84 - 0.3) * 1.5 - 0.06);
    return m < 3.5 ? d - 0.28 : d;
  };
  function tuft(x, y) {
    for (const [dx, h, lean] of [[-7, 10, -5], [-3, 15, -2], [1, 11, 2], [5, 16, 5], [9, 8, 6]]) {
      poly([[x + dx - 3, y], [x + dx + lean, y - h], [x + dx + 3, y]], lin(x - 7, y - h, x + 9, y, 0.15, 0.65), 1.8);
    }
  }
  function bin() {
    poly([[35, 62], [121, 62], [117, 134], [39, 134]], slats, 2.8);
    box(35, 130, 87, 13, 5, cyl(35, 121, 0.35, 0.95), 2.6);
    seg(40, 132.5, 116, 132.5, 1.2, "W");
    // 丸屋根
    const dome = [...curve(78, 58, 43, 41, Math.PI, Math.PI * 2, 32)];
    poly(dome, sph(78, 60, 46, 46, 0.18, 0.95), 2.8);
    band(curve(78, 58, 37, 35, 3.35, 4.25, 12), 2.4, "W");
    box(31, 56, 95, 13, 5, cyl(31, 125, 0.1, 0.9), 2.6);
    seg(36, 59, 118, 59, 1.4, "W");
    seg(36, 71, 119, 71, 1.6, "K");
    // 投入口
    ell(78, 40, 27, 15, lin(56, 28, 100, 54, 0, 0.55), 2.4);
    ell(78, 40, 21.5, 11, "K", 1);
    band(curve(78, 39, 17, 7, 0.35, 2.8, 14), 1.4, 0.5);
    // 葉のマーク
    ell(78, 101, 20, 20, "W", 2.4);
    ell(78, 101, 17, 17, 0.12, 0);
    const leaf = [[67, 112], [68, 101], [73, 93], [81, 89], [91, 89], [90, 99], [86, 107], [78, 112]];
    poly(leaf, lin(70, 95, 88, 110, 0.6, 0.95), 1.6);
    band([[65, 115], [72, 107], [81, 99], [88, 92]], 1.8, "W");
    seg(65, 115, 68, 112, 2.2, "K");
    seg(76, 103, 76, 96, 1.2, "W"); seg(82, 98, 88, 99, 1.2, "W"); seg(76, 103, 83, 106, 1.2, "W");
    tuft(28, 145); tuft(128, 145);
  }
  function leafAt(x, y, t, s) {
    const P = (u, v) => [x + u * Math.cos(t) - v * Math.sin(t), y + u * Math.sin(t) + v * Math.cos(t)];
    poly([P(-s, 0), P(-s * 0.4, -s * 0.55), P(s * 0.4, -s * 0.5), P(s, 0), P(s * 0.3, s * 0.55), P(-s * 0.4, s * 0.5)], 0.28, 2);
    band([P(-s - 2, 0), P(s * 0.5, 0)], 1.4, "K");
  }
  function scene(f, a) {
    put("bin", bin);
    // 木漏れ日が上から下へ滑る
    for (let k = 0; k < 6; k++) {
      const y = 22 + ((f * 2 + k * 16) % 96), x = 48 + (k * 37) % 62 + Math.round(4 * Math.sin(a + k)), r = 5 + (k % 3) * 2;
      area(x - r - 2, y - r, x + r + 2, y + r, (X, Y) => {
        const d = Math.hypot((X - x) / 1.3, Y - y);
        const thin = d < r * 0.55 ? (X + Y) % 2 === 0 : X % 2 === 0 && Y % 2 === 0;
        return d < r && thin && (X - 78) ** 2 / 2000 + (Y - 82) ** 2 / 3600 < 1 &&
          Math.hypot(X - 78, Y - 101) > 22 && Math.hypot((X - 78) / 2, Y - 40) > 15;
      }, "W", "in");
    }
    for (let k = 0; k < 3; k++) {
      const q = (f + k * 16) % 48;
      const y = 24 + q * 2.1, x = [25, 129, 28][k] + 6 * Math.sin(q * Math.PI / 12 + k * 2);
      leafAt(x, y, 0.8 * Math.sin(q * Math.PI / 8 + k), 7.5);
    }
    twinkle(f, 10, 46, 30, 7);
    twinkle(f, 34, 118, 78, 6);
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
return street_trash_park_mono;
},
function(){
const street_solar_lamp_mono = (() => {
  // ソーラー街路灯　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 濃さ 0=白〜1=黒 を網点にする（"K"=黒 / "W"=白）
  function ink(d, x, y) {
    if (d === "K") return 1;
    if (d === "W") return 2;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  // test の内側を tone で塗り line px のフチを付ける（lc=2 は白フチ、line="in" は下地の上だけ）
  function area(x0, y0, x1, y1, test, tone, line = 2, lc = 1) {
    const clip = line === "in";
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        const d = typeof tone === "function" ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (!clip && line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.6, ring = [];
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= rr) ring.push(a, b);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < ring.length; k += 2) {
          const X = x + ring[k], Y = y + ring[k + 1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = lc;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, tone, line, lc) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    let row = -1, cut = [];
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (y !== row) {
        row = y; cut = [];
        const v = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > v) !== (b[1] > v)) cut.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let c = false;
      for (let i = 0; i < cut.length; i++) if (x + 0.01 < cut[i]) c = !c;
      return c;
    }, tone, line, lc);
  }
  function ell(cx, cy, rx, ry, tone, line, lc, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1.03;
    }, tone, line, lc);
  }
  function box(x, y, w, h, r, tone, line, lc) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, lc);
  }
  // 折れ線を太さ w の帯にする
  function band(p, w, tone, line = 0, lc = 1) {
    const h = w / 2;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - h, Math.min(...ys) - h, Math.max(...xs) + h, Math.max(...ys) + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1));
        const ex = x - ax - t * vx, ey = y - ay - t * vy;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line, lc);
  }
  const seg = (x0, y0, x1, y1, w, tone, line, lc) => band([[x0, y0], [x1, y1]], w, tone, line, lc);
  function curve(cx, cy, rx, ry, a0, a1, n = 14) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  // 濃淡：直線勾配・球・円柱
  function lin(ax, ay, bx, by, d0, d1) {
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * vx + (y - ay) * vy) / L);
  }
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - (-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6 - 0.08);
  }
  // 黒フチ付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { dot(x + i, y + k, 1); dot(x + k, y + i, 1); }
    }
    for (let b = -2; b <= 2; b++) {
      for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) < 4) dot(x + a, y + b, 1);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI) + 0.5);
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = g;
      g = prev;
    }
    return L;
  }
  function put(key, fn, dx = 0, dy = 0) {
    const L = layer(key, fn);
    for (let i = 0; i < N; i++) if (L[i]) dot((i % S) + dx, ((i / S) | 0) + dy, L[i]);
  }
  // 斜めに走る光の帯（test の内側の塗り面だけ）
  function gloss(pos, w, test, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x + y * 0.7 - pos, i = y * S + x;
        if (u < -w || u > w + 6 || !g[i] || !test(x, y)) continue;
        const a = Math.abs(u);
        if (a <= w * 0.45) g[i] = 2;
        else if (a <= w) g[i] = (x + y) & 1 ? 2 : g[i] === 2 && (x & 1) ? 2 : 1;
        else if (u > w + 3 && u <= w + 5) g[i] = 2;
      }
    }
  }

  function tuft(x, y) {
    for (const [dx, h, lean] of [[-8, 9, -5], [-4, 14, -3], [0, 10, 1], [4, 15, 4], [8, 9, 6]]) {
      poly([[x + dx - 3, y], [x + dx + lean, y - h], [x + dx + 3, y]], lin(x - 8, y - h, x + 8, y, 0.15, 0.65), 1.8);
    }
  }
  const panel = [[34, 11], [142, 11], [124, 39], [14, 39]];
  function post() {
    // 支柱
    box(70, 98, 17, 42, 2, cyl(70, 86, 0, 0.82), 2.4);
    for (const y of [108, 128]) { box(67, y, 23, 6, 2, cyl(67, 89, 0, 0.75), 2); }
    box(60, 136, 37, 9, 3, cyl(60, 96, 0.05, 0.85), 2.4);
    tuft(48, 145); tuft(109, 145);
    // 太陽パネル
    box(73, 40, 11, 14, 0, cyl(73, 83, 0.1, 0.9), 2.2);
    poly([[14, 39], [124, 39], [124, 45], [14, 45]], 0.65, 2.4);
    poly([[124, 39], [142, 11], [142, 17], [124, 45]], 0.88, 2.4);
    poly(panel, "W", 2.6);
    area(14, 13, 142, 37, (x, y) => {
      const v = (y - 11) / 28, left = 34 - 20 * v, w = 108 + 2 * v, u = (x - left) / w;
      return u > 0.025 && u < 0.975 && v > 0.09 && v < 0.91;
    }, (x, y) => {
      const v = (y - 11) / 28, u = (x - (34 - 20 * v)) / (108 + 2 * v);
      if (y === 25 || (u * 5) % 1 < 0.075) return "W";
      return (x + y * 2) % 23 < 7 ? 0.62 : 0.86;
    }, 0);
  }
  function head() {
    ell(78, 74, 21, 21, sph(72, 67, 28, 28, 0, 0.38), 2.6);
    poly([[60, 59], [66, 51], [91, 51], [97, 59]], lin(62, 50, 96, 60, 0.05, 0.75), 2.4);
    box(57, 58, 43, 7, 2, cyl(57, 99, 0.0, 0.75), 2.2);
    box(62, 92, 33, 8, 3, cyl(62, 94, 0.0, 0.8), 2.4);
    band(curve(78, 74, 15, 15, 2.6, 3.9), 2.4, "W");
  }
  function scene(f, a) {
    put("post", post);
    const ph = (1 - Math.cos(a * 2)) / 2;
    // 光の輪と放射
    for (const t of [-0.3, 0.1, 0.5, Math.PI - 0.5, Math.PI - 0.1, Math.PI + 0.3]) {
      const r0 = 27, r1 = 31 + 9 * ph;
      seg(78 + Math.cos(t) * r0, 76 + Math.sin(t) * r0, 78 + Math.cos(t) * r1, 76 + Math.sin(t) * r1, 2.2, "K", 1.4, 2);
    }
    for (let k = 0; k < 20; k++) {
      const t = k * Math.PI / 10 + a / 10, r = 35 + 9 * ph + (k % 2) * 7;
      const x = 78 + Math.cos(t) * r * 1.05, y = 78 + Math.sin(t) * r * 0.72;
      if (y > 53 && Math.abs(x - 78) > 25) { ell(x, y, 1.6, 1.6, "K", 0); if (k % 2 === 0) dot(x, y, 2); }
    }
    put("head", head);
    for (let k = 0; k < 28; k++) {
      const t = k * Math.PI / 14, r = 24.5 + 1.5 * ph;
      if (Math.abs(Math.sin(t)) < 0.6) dot(78 + Math.cos(t) * r, 75 + Math.sin(t) * r, 1);
    }
    ell(78, 75, 7 + 5 * ph, 7 + 5 * ph, "W", 0);
    band(curve(78, 75, 8 + 6 * ph, 8 + 6 * ph, 0, Math.PI * 2, 30), 1, 0.3);
    gloss(f * 7 - 30, 5, (x, y) => y > 13 && y < 38 && x > 16 && x < 140, 16, 13, 140, 37);
    twinkle(f, 6, 128, 24, 8);
    twinkle(f, 30, 40, 22, 6);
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
return street_solar_lamp_mono;
},
function(){
const deco_christmas_wreath_mono = (() => {
  // 赤い実のリース　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 濃さ 0=白〜1=黒 を網点にする（"K"=黒 / "W"=白）
  function ink(d, x, y) {
    if (d === "K") return 1;
    if (d === "W") return 2;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  // test の内側を tone で塗り line px のフチを付ける（lc=2 は白フチ、line="in" は下地の上だけ）
  function area(x0, y0, x1, y1, test, tone, line = 2, lc = 1) {
    const clip = line === "in";
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        const d = typeof tone === "function" ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (!clip && line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.6, ring = [];
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= rr) ring.push(a, b);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < ring.length; k += 2) {
          const X = x + ring[k], Y = y + ring[k + 1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = lc;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, tone, line, lc) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    let row = -1, cut = [];
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (y !== row) {
        row = y; cut = [];
        const v = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > v) !== (b[1] > v)) cut.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let c = false;
      for (let i = 0; i < cut.length; i++) if (x + 0.01 < cut[i]) c = !c;
      return c;
    }, tone, line, lc);
  }
  function ell(cx, cy, rx, ry, tone, line, lc, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1.03;
    }, tone, line, lc);
  }
  function box(x, y, w, h, r, tone, line, lc) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, lc);
  }
  // 折れ線を太さ w の帯にする
  function band(p, w, tone, line = 0, lc = 1) {
    const h = w / 2;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - h, Math.min(...ys) - h, Math.max(...xs) + h, Math.max(...ys) + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1));
        const ex = x - ax - t * vx, ey = y - ay - t * vy;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line, lc);
  }
  const seg = (x0, y0, x1, y1, w, tone, line, lc) => band([[x0, y0], [x1, y1]], w, tone, line, lc);
  function curve(cx, cy, rx, ry, a0, a1, n = 14) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  // 濃淡：直線勾配・球・円柱
  function lin(ax, ay, bx, by, d0, d1) {
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * vx + (y - ay) * vy) / L);
  }
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - (-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6 - 0.08);
  }
  // 黒フチ付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { dot(x + i, y + k, 1); dot(x + k, y + i, 1); }
    }
    for (let b = -2; b <= 2; b++) {
      for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) < 4) dot(x + a, y + b, 1);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI) + 0.5);
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = g;
      g = prev;
    }
    return L;
  }
  function put(key, fn, dx = 0, dy = 0) {
    const L = layer(key, fn);
    for (let i = 0; i < N; i++) if (L[i]) dot((i % S) + dx, ((i / S) | 0) + dy, L[i]);
  }
  // 斜めに走る光の帯（test の内側の塗り面だけ）
  function gloss(pos, w, test, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x + y * 0.7 - pos, i = y * S + x;
        if (u < -w || u > w + 6 || !g[i] || !test(x, y)) continue;
        const a = Math.abs(u);
        if (a <= w * 0.45) g[i] = 2;
        else if (a <= w) g[i] = (x + y) & 1 ? 2 : g[i] === 2 && (x & 1) ? 2 : 1;
        else if (u > w + 3 && u <= w + 5) g[i] = 2;
      }
    }
  }

  const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const CX = 78, CY = 84;
  function ring() {
    area(15, 20, 141, 147, (x, y) => {
      const r = Math.hypot(x - CX, y - CY), t = Math.atan2(y - CY, x - CX);
      return r > 29 + 2.5 * Math.sin(t * 23) && r < 54 + 3.5 * Math.sin(t * 19) + 1.5 * Math.sin(t * 31);
    }, 0.86, 2);
    // 外へ跳ねる葉先
    for (let i = 0; i < 46; i++) {
      const t = i * Math.PI / 23, r = 51, d = t + 1.05 + rnd(i, 1) * 0.4;
      const x = CX + Math.cos(t) * r, y = CY + Math.sin(t) * r, ex = x + Math.cos(d) * 12, ey = y + Math.sin(d) * 12;
      seg(x, y, ex, ey, 3.4, "K", 1);
      seg(x, y, x + Math.cos(d) * 9, y + Math.sin(d) * 9, 1.1, "W");
    }
    for (let i = 0; i < 230; i++) {
      const t = i * 2.39996, r = 32 + rnd(i, 2) * 18;
      const x = CX + Math.cos(t) * r, y = CY + Math.sin(t) * r;
      const d = t + Math.PI / 2 + (rnd(i, 3) - 0.5) * 1.9, len = 6 + rnd(i, 4) * 5;
      const ex = x + Math.cos(d) * len, ey = y + Math.sin(d) * len;
      if (i % 3 === 0) seg(x + 1, y + 1, ex + 1, ey + 1, 2.4, "K");
      seg(x, y, ex, ey, 1.2, i % 4 === 0 ? 0.45 : "W");
    }
  }
  function berry(x, y) {
    ell(x, y, 6.4, 6.4, "W", 0);
    ell(x, y, 5.2, 5.2, "K", 0);
    band(curve(x, y, 3, 3, 0.2, 1.8, 6), 1, 0.4);
    ell(x - 1.6, y - 1.6, 1.4, 1.4, "W", 0);
  }
  function fruit() {
    for (const [x, y] of [[33, 66], [41, 60], [40, 72], [120, 70], [114, 62], [127, 80], [38, 112], [47, 119], [35, 101],
      [112, 116], [121, 106], [74, 132], [84, 130], [80, 138]]) berry(x, y);
  }
  function bow() {
    const halves = [-1, 1];
    for (const s of halves) {
      const X = d => 78 + s * d;
      poly([[X(3), 34], [X(16), 58], [X(16), 50], [X(25), 54], [X(13), 30]], lin(X(0), 30, X(24), 58, 0.35, 0.85), 4, 2);
    }
    for (const s of halves) {
      const X = d => 78 + s * d;
      poly([[X(3), 34], [X(16), 58], [X(16), 50], [X(25), 54], [X(13), 30]], lin(X(0), 30, X(24), 58, 0.35, 0.85), 2);
      const loop = [[X(3), 26], [X(20), 14], [X(31), 16], [X(34), 27], [X(29), 39], [X(19), 39], [X(3), 33]];
      poly(loop, "W", 4, 2);
      poly(loop, lin(X(4), 16, X(30), 40, 0.4, 0.8), 2);
      band([[X(9), 26], [X(21), 19], [X(28), 20]], 2.4, "W");
      band([[X(8), 31], [X(20), 30], [X(27), 25]], 1.8, "K");
    }
    box(69, 22, 19, 18, 5, "W", 4, 2);
    box(69, 22, 19, 18, 5, lin(70, 22, 88, 40, 0.3, 0.78), 2);
    seg(73, 26, 73, 34, 2, "W");
  }
  function bell(px, py, len, th) {
    const ex = px + Math.sin(th) * len, ey = py + Math.cos(th) * len;
    seg(px, py, ex, ey, 2.2, "W", 1.4);
    const P = (u, v) => [ex + 1.18 * (u * Math.cos(th) + v * Math.sin(th)), ey + 1.18 * (v * Math.cos(th) - u * Math.sin(th))];
    const body = [P(-3, 0), P(3, 0), P(7.5, 4), P(8.5, 13), P(13, 19), P(-13, 19), P(-8.5, 13), P(-7.5, 4)];
    const c = P(0, 22);
    ell(c[0], c[1], 3.6, 3.6, 0.4, 2);
    poly(body, "W", 4, 2);
    poly(body, (x, y) => {
      const u = (x - ex) * Math.cos(th) - (y - ey) * Math.sin(th);
      return u < -6 ? 0.18 : u < -2 ? "W" : u < 3 ? 0.12 : u < 7 ? 0.35 : 0.65;
    }, 2);
    band([P(-9, 15), P(9, 15)], 1.6, "K");
    band([P(-4, 5), P(-5, 11)], 1.6, "W");
  }
  function scene(f, a) {
    put("ring", ring);
    put("fruit", fruit);
    put("bow", bow);
    bell(71, 40, 18, 0.22 * Math.sin(a * 2) - 0.16);
    bell(86, 40, 31, 0.22 * Math.sin(a * 2 - 1.3) + 0.12);
    gloss(f * 7 - 30, 3, (x, y) => y > 14 && y < 58 && x > 44 && x < 112, 44, 14, 112, 58);
    twinkle(f, 0, 118, 40, 9);
    twinkle(f, 12, 30, 88, 7);
    twinkle(f, 24, 108, 130, 8);
    twinkle(f, 36, 40, 36, 7);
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
return deco_christmas_wreath_mono;
},
function(){
const deco_paper_star_gold_mono = (() => {
  // 立体金の星飾り　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 濃さ 0=白〜1=黒 を網点にする（"K"=黒 / "W"=白）
  function ink(d, x, y) {
    if (d === "K") return 1;
    if (d === "W") return 2;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  // test の内側を tone で塗り line px のフチを付ける（lc=2 は白フチ、line="in" は下地の上だけ）
  function area(x0, y0, x1, y1, test, tone, line = 2, lc = 1) {
    const clip = line === "in";
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        const d = typeof tone === "function" ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (!clip && line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.6, ring = [];
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= rr) ring.push(a, b);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < ring.length; k += 2) {
          const X = x + ring[k], Y = y + ring[k + 1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = lc;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, tone, line, lc) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    let row = -1, cut = [];
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (y !== row) {
        row = y; cut = [];
        const v = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > v) !== (b[1] > v)) cut.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let c = false;
      for (let i = 0; i < cut.length; i++) if (x + 0.01 < cut[i]) c = !c;
      return c;
    }, tone, line, lc);
  }
  function ell(cx, cy, rx, ry, tone, line, lc, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1.03;
    }, tone, line, lc);
  }
  function box(x, y, w, h, r, tone, line, lc) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, lc);
  }
  // 折れ線を太さ w の帯にする
  function band(p, w, tone, line = 0, lc = 1) {
    const h = w / 2;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - h, Math.min(...ys) - h, Math.max(...xs) + h, Math.max(...ys) + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1));
        const ex = x - ax - t * vx, ey = y - ay - t * vy;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line, lc);
  }
  const seg = (x0, y0, x1, y1, w, tone, line, lc) => band([[x0, y0], [x1, y1]], w, tone, line, lc);
  function curve(cx, cy, rx, ry, a0, a1, n = 14) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  // 濃淡：直線勾配・球・円柱
  function lin(ax, ay, bx, by, d0, d1) {
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * vx + (y - ay) * vy) / L);
  }
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - (-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6 - 0.08);
  }
  // 黒フチ付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { dot(x + i, y + k, 1); dot(x + k, y + i, 1); }
    }
    for (let b = -2; b <= 2; b++) {
      for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) < 4) dot(x + a, y + b, 1);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI) + 0.5);
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = g;
      g = prev;
    }
    return L;
  }
  function put(key, fn, dx = 0, dy = 0) {
    const L = layer(key, fn);
    for (let i = 0; i < N; i++) if (L[i]) dot((i % S) + dx, ((i / S) | 0) + dy, L[i]);
  }
  // 斜めに走る光の帯（test の内側の塗り面だけ）
  function gloss(pos, w, test, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x + y * 0.7 - pos, i = y * S + x;
        if (u < -w || u > w + 6 || !g[i] || !test(x, y)) continue;
        const a = Math.abs(u);
        if (a <= w * 0.45) g[i] = 2;
        else if (a <= w) g[i] = (x + y) & 1 ? 2 : g[i] === 2 && (x & 1) ? 2 : 1;
        else if (u > w + 3 && u <= w + 5) g[i] = 2;
      }
    }
  }

  function scene(f, a) {
    const th = 0.14 * Math.sin(a), sq = 1 - 0.11 * (1 - Math.cos(a * 2)) / 2;
    const ct = Math.cos(th), st = Math.sin(th);
    // 吊り元を支点に少し傾き、横幅が縮む
    const T = (x, y) => {
      const dx = (x - 78) * sq, dy = y - 14;
      return [78 + dx * ct - dy * st, 14 + dx * st + dy * ct];
    };
    const R = 61, r = 27, cy = 89;
    const polar = (deg, d) => T(78 + Math.cos(deg * Math.PI / 180) * d, cy + Math.sin(deg * Math.PI / 180) * d);
    const C = T(78, cy), tips = [], inner = [], all = [];
    for (let i = 0; i < 5; i++) {
      tips.push(polar(-90 + i * 72, R));
      inner.push(polar(-54 + i * 72, r));
      all.push(tips[i], inner[i]);
    }
    // 吊り紐
    const loop = curve(78, 15, 6.5, 9, 0, Math.PI * 2, 22).map(q => T(q[0], q[1]));
    band(loop, 4.4, 0.72, 2);
    band(loop.slice(10, 17), 1.2, "W");
    poly(all, "W", 2.8);
    const tone = [0.1, 0.0, 0.4, 0.24, 0.72, 0.5, 0.82, 0.3, 0.5, 0.02];
    for (let i = 0; i < 5; i++) {
      const left = inner[(i + 4) % 5], right = inner[i], tip = tips[i];
      [[C, left, tip], [C, tip, right]].forEach((tri, s) => {
        const d = tone[i * 2 + s];
        poly(tri, (x, y) => {
          const fade = clamp(Math.sqrt((x - C[0]) * (x - C[0]) + (y - C[1]) * (y - C[1])) / R);
          if (d >= 0.4 && (x - y + 300) % 7 === 0) return "W";
          return d === 0 ? (fade < 0.3 ? 0.1 : "W") : d + 0.18 * (0.5 - fade);
        }, "in");
      });
    }
    for (let i = 0; i < 5; i++) {
      seg(C[0], C[1], tips[i][0], tips[i][1], 1.8, "K");
      const u = [C[0] + (tips[i][0] - C[0]) * 0.12, C[1] + (tips[i][1] - C[1]) * 0.12];
      const v = [C[0] + (tips[i][0] - C[0]) * 0.8, C[1] + (tips[i][1] - C[1]) * 0.8];
      seg(u[0] - 1.8, u[1], v[0] - 1.8, v[1], 1, "W");
      seg(C[0], C[1], inner[i][0], inner[i][1], 1.2, 0.6);
    }
    ell(C[0], C[1], 3.4, 3.4, "W", 1.6);
    // 紐を通した小さな留め具
    const eye = T(78, cy - R + 1);
    band([T(78, 23), eye], 3, 0.6, 1.6);
    ell(eye[0], eye[1], 4, 4, "W", 2);
    dot(eye[0], eye[1], 1); dot(eye[0] + 1, eye[1], 1); dot(eye[0], eye[1] + 1, 1); dot(eye[0] + 1, eye[1] + 1, 1);
    gloss(f * 7 - 40, 5, (x, y) => y > 30 && y < 142, 8, 30, 148, 141);
    twinkle(f, 0, 118, 36, 10);
    twinkle(f, 12, 28, 52, 8);
    twinkle(f, 24, 128, 118, 8);
    twinkle(f, 36, 24, 120, 9);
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
return deco_paper_star_gold_mono;
},
function(){
const deco_mini_cactus_pot_mono = (() => {
  // 三連ミニサボテン　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 濃さ 0=白〜1=黒 を網点にする（"K"=黒 / "W"=白）
  function ink(d, x, y) {
    if (d === "K") return 1;
    if (d === "W") return 2;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  // test の内側を tone で塗り line px のフチを付ける（lc=2 は白フチ、line="in" は下地の上だけ）
  function area(x0, y0, x1, y1, test, tone, line = 2, lc = 1) {
    const clip = line === "in";
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        const d = typeof tone === "function" ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (!clip && line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.6, ring = [];
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= rr) ring.push(a, b);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < ring.length; k += 2) {
          const X = x + ring[k], Y = y + ring[k + 1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = lc;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, tone, line, lc) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    let row = -1, cut = [];
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (y !== row) {
        row = y; cut = [];
        const v = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > v) !== (b[1] > v)) cut.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let c = false;
      for (let i = 0; i < cut.length; i++) if (x + 0.01 < cut[i]) c = !c;
      return c;
    }, tone, line, lc);
  }
  function ell(cx, cy, rx, ry, tone, line, lc, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1.03;
    }, tone, line, lc);
  }
  function box(x, y, w, h, r, tone, line, lc) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, lc);
  }
  // 折れ線を太さ w の帯にする
  function band(p, w, tone, line = 0, lc = 1) {
    const h = w / 2;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - h, Math.min(...ys) - h, Math.max(...xs) + h, Math.max(...ys) + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1));
        const ex = x - ax - t * vx, ey = y - ay - t * vy;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line, lc);
  }
  const seg = (x0, y0, x1, y1, w, tone, line, lc) => band([[x0, y0], [x1, y1]], w, tone, line, lc);
  function curve(cx, cy, rx, ry, a0, a1, n = 14) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  // 濃淡：直線勾配・球・円柱
  function lin(ax, ay, bx, by, d0, d1) {
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * vx + (y - ay) * vy) / L);
  }
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - (-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6 - 0.08);
  }
  // 黒フチ付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { dot(x + i, y + k, 1); dot(x + k, y + i, 1); }
    }
    for (let b = -2; b <= 2; b++) {
      for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) < 4) dot(x + a, y + b, 1);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI) + 0.5);
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = g;
      g = prev;
    }
    return L;
  }
  function put(key, fn, dx = 0, dy = 0) {
    const L = layer(key, fn);
    for (let i = 0; i < N; i++) if (L[i]) dot((i % S) + dx, ((i / S) | 0) + dy, L[i]);
  }
  // 斜めに走る光の帯（test の内側の塗り面だけ）
  function gloss(pos, w, test, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x + y * 0.7 - pos, i = y * S + x;
        if (u < -w || u > w + 6 || !g[i] || !test(x, y)) continue;
        const a = Math.abs(u);
        if (a <= w * 0.45) g[i] = 2;
        else if (a <= w) g[i] = (x + y) & 1 ? 2 : g[i] === 2 && (x & 1) ? 2 : 1;
        else if (u > w + 3 && u <= w + 5) g[i] = 2;
      }
    }
  }

  function cross(x, y) {
    for (let i = -2; i <= 2; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    dot(x, y, 1); dot(x + 1, y + 1, 1); dot(x - 1, y + 1, 1);
  }
  function ball() {
    ell(36, 85, 20, 21, sph(36, 85, 20, 21, 0.18, 0.9), 2.6);
    for (const k of [-13, 0, 13]) {
      const p = curve(36, 85, Math.abs(k) || 0.1, 20.5, -Math.PI / 2, Math.PI / 2, 12);
      const q = k < 0 ? p.map(v => [72 - v[0], v[1]]) : p;
      band(q, 1.6, "K");
      band(q.map(v => [v[0] - 1.6, v[1]]), 1, 0.25);
    }
    for (const [x, y] of [[23, 78], [21, 91], [30, 72], [31, 85], [29, 97], [43, 76], [44, 91], [40, 101], [52, 85]]) cross(x, y);
    for (let k = 0; k < 6; k++) {
      const t = k * Math.PI / 3;
      ell(36 + Math.cos(t) * 6.5, 62 + Math.sin(t) * 4.5, 4.8, 3.8, "W", 1.6);
    }
    ell(36, 62, 3.4, 3, "K", 0);
    dot(35, 61, 2); dot(37, 63, 2);
  }
  function column() {
    const tone = cyl(64, 93, 0.14, 0.9);
    band([[78, 104], [78, 40]], 29, tone, 2.6);
    for (const x of [71, 80, 87]) {
      seg(x, x === 80 ? 27 : 31, x, 100, 1.4, "K");
      seg(x - 1.6, 34, x - 1.6, 98, 1, 0.2);
      for (let y = x === 80 ? 40 : 45; y <= 92; y += 13) cross(x, y);
    }
    ell(78, 23, 8, 8, sph(78, 23, 8, 8, 0, 0.6), 2.4);
    band([[74, 27], [75, 19], [78, 16]], 1.4, "K");
    band([[82, 27], [81, 19], [78, 16]], 1.4, "K");
    dot(75, 22, 2); dot(76, 21, 2);
  }
  function bunny() {
    const ears = [[110, 63, 9.5, 15, -0.34], [131, 61, 9.5, 16, 0.34]];
    for (const [x, y, rx, ry, rot] of ears) ell(x, y, rx, ry, sph(x, y, ry, ry, 0.15, 0.85), 2.4, 1, rot);
    ell(120, 88, 16, 19, sph(120, 88, 17, 20, 0.15, 0.88), 2.6);
    for (const [x, y] of [[108, 56], [113, 66], [105, 66], [131, 52], [135, 64], [127, 67], [116, 79], [127, 80], [110, 90],
      [121, 91], [131, 92], [115, 100], [126, 101]]) {
      dot(x, y, 2); dot(x + 1, y, 2); dot(x, y + 1, 2); dot(x + 1, y + 1, 2); dot(x - 1, y + 2, 1); dot(x + 2, y - 1, 1);
    }
  }
  const wood = (x, y) => (y % 4 === 1 && (x + y * 5) % 19 < 12) ? "K" : y < 133 ? 0.12 : 0.5;
  function tray() {
    box(12, 128, 133, 15, 4, wood, 2.6);
    seg(15, 129.5, 141, 129.5, 1.2, "W");
    seg(15, 137, 141, 137, 1.2, "K");
  }
  function pots() {
    for (const [cx, kind] of [[36, 0], [78, 1], [120, 2]]) {
      const pat = (x, y) => {
        if (kind === 0) return Math.hypot(((x - cx + 60) % 10) - 5, ((y + (Math.floor((x - cx + 60) / 10) % 2) * 4) % 8) - 4) < 2.2 ? "W" : 0.5;
        if (kind === 1) return (y - 110) % 7 < 3 && y > 110 ? 0.65 : "W";
        const z = Math.abs(((x - cx + 60) % 12) - 6);
        return Math.abs(y - 115 - z) < 2 || Math.abs(y - 124 - z) < 1.2 ? "K" : 0.12;
      };
      poly([[cx - 17, 108], [cx + 18, 108], [cx + 13, 134], [cx - 12, 134]], pat, 2.4);
      seg(cx + 12, 111, cx + 9, 131, 2, 0.7);
      seg(cx - 13, 111, cx - 10, 130, 1.4, "W");
      box(cx - 20, 98, 41, 11, 3, cyl(cx - 20, cx + 20, 0.0, 0.62), 2.4);
      seg(cx - 17, 100, cx + 16, 100, 1.4, "W");
    }
  }
  // 根元を固定して、しなりと伸び縮みを与える
  function wobble(key, fn, f, k) {
    const L = layer(key, fn), t = (f - k * 13 + 48) % 48, base = 101;
    const e = t < 20 ? 1 - t / 20 : 0;
    const sh = 8 * e * Math.sin(t * Math.PI / 6), sq = 1 + 0.11 * e * Math.sin(t * Math.PI / 4);
    for (let y = 3; y < S - 3; y++) {
      const sy = Math.round(base - (base - y) / sq);
      if (sy < 0 || sy >= S) continue;
      const off = Math.round(sh * clamp((base - y) / 60));
      for (let x = 3; x < S - 3; x++) {
        const sx = x - off;
        if (sx >= 0 && sx < S && L[sy * S + sx]) g[y * S + x] = L[sy * S + sx];
      }
    }
  }
  function scene(f) {
    put("tray", tray);
    wobble("ball", ball, f, 0);
    wobble("column", column, f, 1);
    wobble("bunny", bunny, f, 2);
    put("pots", pots);
    gloss(f * 7 - 60, 4, (x, y) => y > 99 && y < 134, 14, 99, 142, 133);
    twinkle(f, 4, 56, 44, 8);
    twinkle(f, 20, 101, 30, 7);
    twinkle(f, 36, 18, 58, 7);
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
return deco_mini_cactus_pot_mono;
},
function(){
const deco_aroma_diffuser_mono = (() => {
  // リードディフューザー　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 濃さ 0=白〜1=黒 を網点にする（"K"=黒 / "W"=白）
  function ink(d, x, y) {
    if (d === "K") return 1;
    if (d === "W") return 2;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  // test の内側を tone で塗り line px のフチを付ける（lc=2 は白フチ、line="in" は下地の上だけ）
  function area(x0, y0, x1, y1, test, tone, line = 2, lc = 1) {
    const clip = line === "in";
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        const d = typeof tone === "function" ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (!clip && line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.6, ring = [];
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= rr) ring.push(a, b);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < ring.length; k += 2) {
          const X = x + ring[k], Y = y + ring[k + 1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = lc;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, tone, line, lc) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    let row = -1, cut = [];
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (y !== row) {
        row = y; cut = [];
        const v = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > v) !== (b[1] > v)) cut.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let c = false;
      for (let i = 0; i < cut.length; i++) if (x + 0.01 < cut[i]) c = !c;
      return c;
    }, tone, line, lc);
  }
  function ell(cx, cy, rx, ry, tone, line, lc, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1.03;
    }, tone, line, lc);
  }
  function box(x, y, w, h, r, tone, line, lc) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, lc);
  }
  // 折れ線を太さ w の帯にする
  function band(p, w, tone, line = 0, lc = 1) {
    const h = w / 2;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - h, Math.min(...ys) - h, Math.max(...xs) + h, Math.max(...ys) + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1));
        const ex = x - ax - t * vx, ey = y - ay - t * vy;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line, lc);
  }
  const seg = (x0, y0, x1, y1, w, tone, line, lc) => band([[x0, y0], [x1, y1]], w, tone, line, lc);
  function curve(cx, cy, rx, ry, a0, a1, n = 14) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  // 濃淡：直線勾配・球・円柱
  function lin(ax, ay, bx, by, d0, d1) {
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * vx + (y - ay) * vy) / L);
  }
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - (-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6 - 0.08);
  }
  // 黒フチ付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { dot(x + i, y + k, 1); dot(x + k, y + i, 1); }
    }
    for (let b = -2; b <= 2; b++) {
      for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) < 4) dot(x + a, y + b, 1);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI) + 0.5);
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = g;
      g = prev;
    }
    return L;
  }
  function put(key, fn, dx = 0, dy = 0) {
    const L = layer(key, fn);
    for (let i = 0; i < N; i++) if (L[i]) dot((i % S) + dx, ((i / S) | 0) + dy, L[i]);
  }
  // 斜めに走る光の帯（test の内側の塗り面だけ）
  function gloss(pos, w, test, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x + y * 0.7 - pos, i = y * S + x;
        if (u < -w || u > w + 6 || !g[i] || !test(x, y)) continue;
        const a = Math.abs(u);
        if (a <= w * 0.45) g[i] = 2;
        else if (a <= w) g[i] = (x + y) & 1 ? 2 : g[i] === 2 && (x & 1) ? 2 : 1;
        else if (u > w + 3 && u <= w + 5) g[i] = 2;
      }
    }
  }

  const tips = [[37, 45], [55, 34], [78, 30], [101, 34], [119, 45]];
  function sticks() {
    for (let i = 0; i < 5; i++) {
      const [x, y] = tips[i], bx = 78 - (x - 78) * 0.12, by = 84;
      band([[bx, by], [x, y]], 4, i % 2 ? 0.55 : 0.3, 2);
      band([[bx - 1, by], [x - 1, y]], 1, "W");
      band([[bx + (x - bx) * 0.45 + 1, by + (y - by) * 0.45], [bx + (x - bx) * 0.9 + 1, by + (y - by) * 0.9]], 1, "K");
    }
  }
  function bottle() {
    box(65, 70, 27, 22, 2, cyl(65, 91, 0.0, 0.55), 2.6);
    ell(78, 114, 43, 31, (x, y) => {
      const u = (x - 78) / 43, v = (y - 114) / 31, r = u * u + v * v;
      return r > 0.8 && (u > 0.1 || v > 0.3) ? 0.32 : r > 0.86 ? 0.12 : "W";
    }, 2.8);
    box(60, 66, 37, 13, 3, cyl(60, 96, 0.0, 0.75), 2.6);
    seg(63, 69, 93, 69, 1.4, "W");
    seg(62, 74.5, 95, 74.5, 1.4, "K");
    box(71, 82, 15, 3, 0, 0.5, 0);
  }
  function ribbon() {
    for (const s of [-1, 1]) {
      const X = d => 78 + s * d;
      poly([[X(1), 88], [X(8), 103], [X(11), 98], [X(15), 101], [X(6), 86]], 0.72, 2.2);
      poly([[X(2), 85], [X(13), 78], [X(19), 81], [X(18), 90], [X(12), 93], [X(2), 89]], lin(X(0), 78, X(19), 94, 0.45, 0.85), 2.2);
      band([[X(6), 84], [X(14), 81.5]], 1.6, "W");
    }
    ell(78, 87, 5.4, 5.4, 0.55, 2.2);
    dot(76, 85, 2); dot(77, 85, 2); dot(76, 86, 2);
  }
  function scene(f, a) {
    put("sticks", sticks);
    put("bottle", bottle);
    // 揺れるオイル
    const level = x => 108 + 2.2 * Math.sin((x - 78) * 0.09 + a * 2) + 0.8 * Math.sin((x - 78) * 0.21 - a * 2);
    const inside = (x, y) => ((x - 78) / 39) ** 2 + ((y - 114) / 27.5) ** 2 <= 1;
    area(38, 100, 118, 143, (x, y) => inside(x, y) && y >= level(x), (x, y) => {
      if (y < level(x) + 2) return "K";
      if (y < level(x) + 4.5) return "W";
      const u = (x - 78) / 39, v = (y - 114) / 27.5;
      return clamp(0.4 + 0.34 * u + 0.3 * v) + 0.05;
    }, 0);
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 48) / 48, x = 62 + k * 11 + 3 * Math.sin(a * 2 + k), y = 136 - t * 22;
      if (y > level(x) + 6) { ell(x, y, 2.4, 2.4, "K", 0); ell(x, y, 1.2, 1.2, "W", 0); }
    }
    band(curve(78, 114, 36, 25, 3.25, 4.05, 14), 3.4, "W");
    band(curve(78, 114, 36, 25, 2.75, 2.98, 4), 2.6, "W");
    band(curve(78, 114, 37, 26, 0.35, 0.95, 10), 1.8, "W");
    put("ribbon", ribbon);
    // 香りの光粒
    for (let i = 0; i < 5; i++) {
      for (let k = 0; k < 2; k++) {
        const t = ((f + i * 10 + k * 24) % 48) / 48;
        const x = tips[i][0] + 7 * Math.sin(t * Math.PI * 2 + i * 1.7), y = tips[i][1] - 5 - t * 13;
        const r = 4.2 * Math.sin(Math.PI * (0.08 + 0.9 * t));
        if (k === 0) {
          const s = Math.round(r);
          poly([[x, y - s - 1.5], [x + 1.8, y - 1.5], [x + s + 1.5, y], [x + 1.8, y + 1.8], [x, y + s + 1.5],
            [x - 1.5, y + 1.8], [x - s - 1.5, y], [x - 1.5, y - 1.5]], "W", 1.6);
        } else if (r > 1.6) ell(x, y, r * 0.55, r * 0.55, "W", 1.6);
      }
    }
    gloss(f * 7 - 60, 4, (x, y) => inside(x, y), 38, 86, 118, 143);
    twinkle(f, 14, 122, 100, 8);
    twinkle(f, 36, 32, 132, 6);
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
return deco_aroma_diffuser_mono;
}
]);
