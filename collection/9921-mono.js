window.pixelBatch("9921-mono",[
function(){
const dev_ultrawide_monitor_mono = (() => {
  // ワイド液晶モニター　1bit 12fps 48コマ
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

  // 湾曲画面：中央ほど上下が内側へ反る
  const top = x => 26 + 9 * (1 - ((x - 78) / 66) ** 2);
  const bot = x => 108 - 7 * (1 - ((x - 78) / 66) ** 2);
  function body() {
    poly([[68, 92], [89, 92], [93, 128], [64, 128]], cyl(64, 93, 0.02, 0.72), 2.4);
    seg(72, 102, 70, 123, 2, "W");
    ell(78, 131, 35, 8, lin(50, 126, 112, 138, 0.1, 0.75), 2.4);
    ell(76, 129, 26, 4, lin(52, 126, 104, 132, 0, 0.3), 0);
    area(12, 22, 144, 112, (x, y) => y >= top(x) && y <= bot(x), "K", 2.4);
    area(15, 22, 141, 112, (x, y) => Math.abs(y - top(x) - 2) < 0.6, "W", 0);
    seg(13.6, 32, 13.6, 102, 1.4, "W");
  }
  function screen(f, a) {
    area(17, 22, 139, 110, (x, y) => y >= top(x) + 5 && y <= bot(x) - 9, (x, y) => {
      const v = (y - top(x) - 5) * 56 / (bot(x) - top(x) - 14);
      if (x >= 20 && x <= 50 && v >= 5 && v <= 45) { // 棒グラフ
        if (x === 20 || x === 50 || v > 44 || v < 6.2) return "W";
        if (v < 12) return x > 22 && x < 35 && v > 7.5 && v < 10.5 && x % 4 < 2 ? "W" : 0.5;
        const k = Math.floor((x - 23) / 7);
        if (x >= 23 && k < 4 && (x - 23) % 7 < 5) {
          const h = 11 + k * 4 + 7 * Math.sin(a + k * 1.7);
          if (v > 40 - h && v <= 40) return [1, 0.5, 0.75, 0.3][k];
        }
        return v > 40 && v < 42 ? "K" : "W";
      }
      if (x >= 54 && x <= 102 && v >= 3 && v <= 48) { // 折れ線
        if (x === 54 || x === 102 || v < 4.2 || v > 47) return "W";
        if (v < 11) return (x - 58) % 5 < 2 && x < 73 && v > 6 && v < 9 ? "W" : 0.5;
        const h = 29 + 8 * Math.sin((x - 54) * 0.17 - a) + 4.5 * Math.sin((x - 54) * 0.4 - a * 2);
        if (Math.abs(v - h) < 2) return "W";
        if (v > h && v < 44) return (x + y) % 4 === 0 ? "W" : "K";
        return (x - 59) % 10 === 0 && y % 3 === 0 ? "W" : "K";
      }
      if (x >= 106 && x <= 136 && v >= 7 && v <= 45) { // 円グラフ
        if (x === 106 || x === 136 || v > 44 || v < 8.2) return "W";
        if (v < 14) return x > 108 && x < 121 && v > 9.5 && v < 12.5 && x % 4 < 2 ? "W" : 0.5;
        const dx = x - 121, dy = (v - 29) * 1.05, r = Math.hypot(dx, dy);
        if (r < 12 && r > 5) {
          const q = ((Math.atan2(dy, dx) + a) / (Math.PI * 2) % 1 + 1) % 1;
          return q < 0.45 ? "K" : q < 0.72 ? 0.5 : 0.12;
        }
        return r < 13.4 && r > 4 ? "K" : "W";
      }
      if (v > 50 && v < 55) return x > 56 && x < 100 && (x - 58) % 7 < 4 ? "W" : "K";
      return 0.8;
    }, 0);
  }
  function scene(f, a) {
    put("body", body);
    screen(f, a);
    gloss(f * 6 - 20, 5, (x, y) => y >= top(x) + 5 && y <= bot(x) - 9, 17, 30, 139, 100);
    const led = Math.round(bot(78) - 4), on = f % 24 < 15;
    for (let x = 74; x <= 82; x++) for (let y = led - 2; y <= led + 2; y++) dot(x, y, 1);
    for (let x = 76; x <= 80; x++) for (let y = led - 1; y <= led + 1; y++) if (on || (x === 78 && y === led)) dot(x, y, 2);
    if (on) { dot(72, led, 2); dot(84, led, 2); }
    twinkle(f, 20, 137, 30, 8);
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
return dev_ultrawide_monitor_mono;
},
function(){
const dev_mouse_pad_set_mono = (() => {
  // マウスとマウスパッド　1bit 12fps 48コマ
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

  const face = [[34, 24], [122, 24], [130, 28], [145, 112], [142, 120], [134, 124], [22, 124], [14, 120], [11, 112], [26, 28]];
  function pad() {
    poly(face.map(p => [p[0], p[1] + 9]), 0.94, 2.4);
    poly(face, lin(30, 24, 120, 124, 0.38, 0.7), 2.2);
    const st = [[35, 32], [121, 32], [135, 111], [130, 116], [26, 116], [21, 111], [35, 32]];
    for (let i = 1; i < st.length; i++) {
      const a = st[i - 1], b = st[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let d = 2; d < len - 3; d += 9) {
        const p = t => [a[0] + (b[0] - a[0]) * t / len, a[1] + (b[1] - a[1]) * t / len];
        const s = p(d), e = p(d + 4);
        seg(s[0], s[1], e[0], e[1], 2, "W", 1);
      }
    }
    seg(36, 26.5, 120, 26.5, 1.4, "W");
    seg(27, 31, 13, 110, 1.4, "W");
    seg(24, 129, 132, 129, 1.2, 0.35);
  }
  const ROT = -0.24, CA = Math.cos(ROT), SA = Math.sin(ROT);
  const at = (u, v) => [78 + u * CA - v * SA, 73 + u * SA + v * CA];
  function shadow() {
    ell(87, 81, 28, 40, 0.88, 0, 1, ROT);
  }
  function mouse() {
    ell(78, 73, 27, 40, sph(72, 62, 42, 56, 0, 0.62), 2.6, 1, ROT);
    band([at(-26, -6), at(-14, 1), at(0, 3), at(14, 1), at(26, -6)], 1.8, "K");
    band([at(-25, -3.6), at(-14, 3.6), at(0, 5.6), at(14, 3.6), at(25, -3.6)], 1.2, "W");
    band([at(0, -39), at(0, 2)], 1.8, "K");
    band([at(0, -28), at(0, -13)], 9, "K", 1);
    for (let v = -26; v <= -14; v += 4) band([at(-2.4, v), at(2.4, v)], 1.2, "W");
    const c = at(0, 22);
    ell(c[0], c[1], 5, 5, "K", 0);
    ell(c[0], c[1], 3, 3, 0.2, 0);
    band([at(-21, 12), at(-18, 24), at(-11, 32)], 2.4, "W");
    band([at(-20, -18), at(-15, -29), at(-9, -34)], 2, "W");
    band([at(22, 12), at(17, 27), at(7, 35)], 1.4, 0.6);
  }
  function scene(f, a) {
    put("pad", pad);
    const dx = Math.round(5 * Math.sin(a)), dy = Math.round(2.5 * Math.sin(a * 2));
    put("shadow", shadow, dx, dy);
    put("mouse", mouse, dx, dy);
    const m = layer("mouse", mouse);
    gloss(f * 7 - 40, 4, (x, y) => m[(y - dy) * S + x - dx], 40, 28, 120, 120);
    twinkle(f, 6, 122, 44, 6);
    twinkle(f, 28, 34, 100, 6);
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
return dev_mouse_pad_set_mono;
},
function(){
const dev_usb_hub_silver_mono = (() => {
  // 銀のUSBハブ　1bit 12fps 48コマ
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

  function hub() {
    const cable = [[30, 78], [20, 83], [15, 93], [16, 106], [23, 116], [36, 122], [56, 122]];
    band(cable, 9, 0.62, 2.2);
    band(cable.map(p => [p[0] + 1.6, p[1] - 1.6]), 1.6, "W");
    box(52, 110, 27, 24, 6, lin(52, 110, 60, 134, 0.05, 0.75), 2.4);
    for (let x = 57; x <= 69; x += 5) { seg(x, 114, x, 129, 1.6, "K"); seg(x + 2, 114, x + 2, 129, 1, "W"); }
    box(78, 113, 25, 18, 1, lin(78, 113, 82, 131, 0, 0.55), 2.4);
    box(84, 117, 6, 5, 0, "K", 0); box(93, 117, 6, 5, 0, "K", 0);
    seg(80, 127, 100, 127, 1.2, "K");
    poly([[26, 64], [52, 40], [144, 42], [122, 64]], lin(52, 40, 118, 66, 0, 0.3), 2.6);
    poly([[26, 64], [123, 64], [123, 100], [26, 100]], lin(40, 64, 60, 100, 0.12, 0.5), 2.6);
    poly([[123, 64], [144, 42], [144, 78], [123, 100]], lin(124, 60, 146, 80, 0.55, 0.85), 2.6);
    seg(28, 65.5, 121, 65.5, 1.4, "W");
    seg(124, 64, 144, 43, 1.4, "W");
    for (let k = 0; k < 9; k++) {
      const y = 44 + (k * 7) % 17, x = 64 - (y - 40) + (k * 31) % 76;
      seg(x, y, x + 7, y, 1, 0.45);
    }
    // 三叉の接続マーク
    seg(66, 53, 106, 53, 2.2, "K");
    poly([[104, 48.5], [113, 53], [104, 58]], "K", 0);
    ell(66, 53, 4, 3.4, "K", 0);
    band([[76, 53], [84, 46], [91, 46]], 2, "K");
    box(89, 43.5, 7, 6, 0, "K", 0);
    band([[84, 53], [77, 59.5], [70, 59.5]], 2, "K");
    ell(70, 59.5, 3.2, 2.4, "K", 0);
    for (let k = 0; k < 4; k++) {
      const x = 32 + k * 22;
      box(x, 71, 19, 18, 2, "K", 1);
      seg(x + 1, 90, x + 18, 90, 1, "W");
      box(x + 3, 74, 13, 6, 0, "W", 0);
      for (let i = 0; i < 4; i++) box(x + 4 + i * 3, 74, 2, 2, 0, "K", 0);
    }
  }
  function scene(f, a) {
    put("hub", hub);
    gloss(f * 7 - 30, 5, (x, y) => y > 42 && y < 98 && x > 28 && x < 122 && !(y > 70 && y < 91), 28, 43, 121, 98);
    const ph = (1 - Math.cos(a * 2)) / 2;
    ell(129, 51, 6.5, 5.5, "K", 0);
    ell(129, 51, 2.4 + 2 * ph, 2 + 1.6 * ph, "W", 0);
    if (ph > 0.35) {
      for (let k = 0; k < 8; k++) {
        const t = k * Math.PI / 4 + 0.39, r0 = 10, r1 = 10 + 7 * ph;
        seg(129 + Math.cos(t) * r0, 51 + Math.sin(t) * r0 * 0.85, 129 + Math.cos(t) * r1, 51 + Math.sin(t) * r1 * 0.85, 1.6, "K", 1.2, 2);
      }
    }
    for (let k = 0; k < 4; k++) {
      const on = Math.floor(f / 6) % 4 === k;
      box(38 + k * 22, 93, 7, 4, 1, "K", 0);
      if (on) box(39 + k * 22, 94, 5, 2, 0, "W", 0);
    }
    twinkle(f, 14, 137, 32, 7);
    twinkle(f, 36, 30, 52, 6);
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
return dev_usb_hub_silver_mono;
},
function(){
const dev_wifi_extender_mono = (() => {
  // コンセントWi-Fi中継機　1bit 12fps 48コマ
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

  function unit() {
    for (const [bx, tx] of [[55, 37], [95, 115]]) {
      band([[bx, 66], [tx, 32]], 8, 0.14, 2.4);
      band([[bx + 2, 64], [tx + 2, 34]], 2.4, 0.65);
      const mx = (bx + tx) / 2;
      seg(mx - 4, 49 - (tx < bx ? -2 : 2), mx + 4, 49 + (tx < bx ? -2 : 2), 2.4, "K");
      ell(tx, 30, 7.5, 7.5, sph(tx, 30, 8, 8, 0, 0.8), 2.4);
    }
    for (const y of [76, 104]) {
      box(112, y, 28, 10, 2, lin(112, y, 112, y + 9, 0, 0.7), 2.4);
      ell(132, y + 5, 2.6, 2.6, "K", 0);
      seg(119, y + 1, 119, y + 8, 1.4, "K");
    }
    box(46, 56, 72, 80, 14, lin(100, 56, 118, 130, 0.4, 0.8), 2.6);
    box(36, 63, 72, 80, 14, lin(44, 70, 106, 142, 0.0, 0.42), 2.6);
    band([[42, 132], [40, 124], [40, 82], [43, 73], [50, 68]], 2, "W");
    seg(52, 66, 92, 66, 1.4, "W");
    for (const x of [46, 51]) ell(x, 55.5, 1.4, 1.4, "W", 0);
    box(46, 72, 52, 40, 5, "K", 1);
    box(48, 74, 48, 36, 4, "W", 0);
    box(49, 75, 46, 34, 3, "K", 0);
    for (let i = 0; i < 5; i++) seg(56 + i * 8, 133, 60 + i * 8, 133, 2.6, "K");
  }
  function scene(f, a) {
    put("unit", unit);
    const level = Math.floor(f / 6) % 4;
    for (let i = 0; i < 3; i++) {
      const r = 9 + i * 7.5;
      const lit = i < level;
      area(50, 76, 94, 108, (x, y) => {
        const dx = x - 72, dy = y - 103, d = Math.hypot(dx, dy);
        return Math.abs(d - r) < 2.4 && dy < 0 && Math.abs(dx) < -dy * 1.25;
      }, (x, y) => lit ? "W" : (x % 3 === 0 && y % 3 === 0 ? "W" : "K"), 0);
    }
    ell(72, 103, 3.4, 3.4, "W", 0);
    for (let k = 0; k < 3; k++) {
      const x = 56 + k * 16;
      ell(x, 121, 5, 4, "K", 0);
      if ((Math.floor(f / 4) + k) % 3) ell(x, 121, 2.6, 2, "W", 0);
      else ell(x, 121, 1, 1, "W", 0);
    }
    for (const [tx, dir] of [[37, Math.PI * 1.25], [115, Math.PI * 1.75]]) {
      for (let k = 0; k < 2; k++) {
        const t = (f + k * 12) % 24, r = 12 + t * 0.42;
        band(curve(tx, 30, r, r, dir - 0.72, dir + 0.72), t < 14 ? 3.2 : t < 20 ? 2.2 : 1.2, "K", 1, 2);
      }
    }
    gloss(f * 7 - 30, 4, (x, y) => x > 38 && x < 106 && y > 64 && y < 141 && !(x > 45 && x < 98 && y > 71 && y < 112), 38, 65, 105, 140);
    twinkle(f, 24, 100, 140, 6);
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
return dev_wifi_extender_mono;
},
function(){
const dev_printer_home_mono = (() => {
  // 家庭用プリンター　1bit 12fps 48コマ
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

  function machine() {
    poly([[49, 12], [105, 12], [109, 54], [45, 54]], lin(60, 14, 100, 52, 0, 0.22), 2.4);
    for (let y = 20; y <= 36; y += 5) seg(56, y, y % 10 ? 98 : 88, y, 1.4, 0.7);
    box(40, 40, 76, 12, 2, lin(40, 40, 40, 51, 0.15, 0.7), 2.2);
    seg(43, 42.5, 112, 42.5, 1.2, "W");
    poly([[29, 50], [128, 50], [144, 68], [13, 68]], lin(40, 50, 140, 70, 0, 0.4), 2.6);
    seg(31, 55, 125, 55, 1.6, "K");
    seg(29, 57.5, 127, 57.5, 1.2, "W");
    seg(22, 63, 134, 63, 1.4, 0.65);
    box(13, 67, 132, 42, 5, lin(30, 67, 60, 110, 0.04, 0.34), 2.6);
    box(131, 70, 12, 36, 3, 0.55, 0);
    seg(15, 70, 142, 70, 1.4, "K");
    seg(16, 72.5, 128, 72.5, 1.2, "W");
    box(21, 73, 28, 13, 2, "K", 1.4);
    seg(25, 76.5, 36, 76.5, 1.4, "W"); seg(25, 80, 43, 80, 1.4, "W");
    for (let i = 0; i < 4; i++) box(19 + i * 5, 93, 4, 8, 0, [0.25, 0.5, 0.75, 1][i], 1);
    for (const x of [110, 119, 128]) { ell(x, 78, 3.2, 3.2, "W", 1.6); ell(x, 78, 1, 1, "K", 0); }
    box(38, 87, 80, 11, 4, "K", 1.4);
    seg(42, 99.5, 114, 99.5, 1.2, "W");
    box(20, 108, 12, 7, 2, 0.8, 2); box(126, 108, 12, 7, 2, 0.8, 2);
  }
  function tray() {
    poly([[38, 104], [119, 104], [130, 141], [27, 141]], lin(40, 106, 120, 141, 0.2, 0.55), 2.4);
    for (let i = 0; i < 5; i++) seg(48 + i * 15, 108, 42 + i * 18, 136, 1.4, 0.75);
    seg(31, 137, 126, 137, 2, "W", 1);
  }
  function photo(h) {
    const L = 45, y0 = 93, off = y0 + h - L, s = h / L;
    const p = [[53, y0], [104, y0], [104 + 5 * s, y0 + h], [53 - 5 * s, y0 + h]];
    poly(p, "W", 2.2);
    area(46, y0 + 1, 112, y0 + h - 1, (x, y) => {
      const v = y - off;
      const wl = 53 - 5 * (y - y0) / L, wr = 104 + 5 * (y - y0) / L;
      return x > wl + 3.5 && x < wr - 3.5 && v > 4 && v < L - 4;
    }, (x, y) => {
      const v = y - off;
      if (Math.hypot(x - 91, v - 13) < 5.5) return Math.hypot(x - 91, v - 13) < 3.6 ? "W" : "K";
      const m1 = 12 + Math.abs(x - 70) * 0.9, m2 = 19 + Math.abs(x - 87) * 0.75;
      if (v > 31) return (x * 5 + v * 3) % 17 < 2 ? "W" : 0.72;
      if (v > m1 && (x <= 79 || m1 < m2)) return v < 18 ? "W" : x < 70 ? 0.4 : 0.85;
      if (v > m2) return x < 87 ? 0.3 : 0.65;
      return v < 10 ? 0.25 : 0.1;
    }, 0);
  }
  function scene(f) {
    put("tray", tray);
    put("machine", machine);
    const t = (f + 28) % 48;
    let s = t < 24 ? t / 24 : t < 40 ? 1 : 1 - (t - 40) / 8;
    s = s * s * (3 - 2 * s);
    const h = Math.round(45 * s);
    if (h > 3) photo(h);
    seg(40, 91.5, 116, 91.5, 3, "K");
    const on = t < 24 ? f % 6 < 3 : true;
    box(110, 91, 14, 6, 2, "K", 1);
    if (on) box(113, 93, 8, 2, 0, "W", 0);
    if (t < 24) seg(25, 83.5, 25 + Math.round(18 * t / 24), 83.5, 1.4, "W");
    gloss(f * 7 - 20, 5, (x, y) => y > 51 && y < 86 && x > 16 && x < 130 && !(x < 51 && y > 70), 16, 52, 130, 85);
    twinkle(f, 2, 136, 46, 7);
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
return dev_printer_home_mono;
},
function(){
const dev_portable_charger_mono = (() => {
  // 携帯充電アダプター　1bit 12fps 48コマ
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

  function charger() {
    poly([[26, 58], [51, 40], [133, 40], [108, 58]], lin(60, 40, 104, 60, 0, 0.25), 2.6);
    for (const x of [59, 93]) {
      ell(x + 6.5, 49, 10, 3.4, "K", 0);
      box(x, 10, 14, 40, 5, cyl(x, x + 13, 0, 0.72), 2.4);
      ell(x + 7, 20, 3.4, 4.2, "K", 0);
      ell(x + 7.6, 20.8, 1.6, 2.2, 0.35, 0);
      seg(x + 3.5, 28, x + 3.5, 44, 1.6, "W");
      seg(x + 10.5, 30, x + 10.5, 46, 1, "K");
    }
    poly([[108, 58], [133, 40], [133, 120], [108, 141]], lin(108, 60, 134, 120, 0.5, 0.82), 2.6);
    box(26, 58, 83, 84, 9, lin(40, 60, 100, 150, 0.0, 0.36), 2.6);
    band([[31, 132], [30, 70], [33, 64], [40, 62], [98, 62]], 2, "W");
    seg(111, 61, 130, 47, 1.4, "W");
    // 稲妻マーク
    poly([[71, 65], [55, 86], [65, 86], [60, 100], [81, 77], [69, 77], [78, 65]], "K", 1.4);
    seg(70, 68, 60, 82, 1.2, "W");
    box(46, 104, 43, 9, 4, "K", 1.2);
    box(44, 119, 47, 15, 3, "K", 1.6);
    seg(46, 136, 88, 136, 1, "W");
  }
  function scene(f, a) {
    put("charger", charger);
    const p = (1 - Math.cos(a * 2)) / 2;
    box(52, 107, 31, 3, 1, p > 0.3 ? "W" : 0.5, 0);
    box(49, 122, 37, 6, 1, "W", 0);
    for (let i = 0; i < 4; i++) box(53 + i * 8, 125, 4, 3, 0, "K", 0);
    seg(52, 131, 82, 131, 1.2, p > 0.55 ? "W" : "K");
    if (p > 0.25) {
      const n = 3 + 5 * p;
      for (const [y, x0, dir] of [[108, 42, -1], [126, 40, -1], [108, 93, 1], [126, 95, 1]]) {
        seg(x0, y, x0 + dir * n, y, 2.2, "K", 1.2, 2);
      }
    }
    gloss(f * 7 - 20, 6, (x, y) => x > 28 && x < 107 && y > 60 && y < 102, 28, 60, 106, 101);
    twinkle(f, 10, 86, 103, 7);
    twinkle(f, 30, 126, 40, 7);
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
return dev_portable_charger_mono;
},
function(){
const dev_digital_camera_mono = (() => {
  // コンパクトデジカメ　1bit 12fps 48コマ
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

  function camera() {
    const strap = [[130, 68], [140, 71], [143, 90], [141, 114], [133, 124], [122, 123]];
    band(strap, 7, 0.88, 2.2);
    band(strap, 1.2, "W");
    box(96, 34, 24, 15, 4, cyl(96, 119, 0, 0.75), 2.4);
    seg(98, 40, 117, 40, 1.2, "K");
    box(26, 38, 34, 12, 4, lin(26, 38, 60, 50, 0.1, 0.65), 2.4);
    box(12, 46, 124, 86, 13, lin(30, 50, 96, 150, 0.02, 0.5), 2.6);
    // 上面の段
    box(14, 48, 120, 18, 10, lin(20, 48, 130, 66, 0.0, 0.3), 0);
    seg(13, 68, 135, 68, 1.8, "K");
    seg(14, 70.5, 134, 70.5, 1.4, "W");
    seg(22, 127, 126, 127, 1.4, 0.7);
    box(21, 51, 28, 13, 2, "W", 2);
    for (let x = 25; x <= 45; x += 4) seg(x, 53, x, 62, 1.4, 0.4);
    box(60, 50, 19, 13, 2, "K", 1.6);
    seg(63, 59, 69, 53, 1.6, "W"); dot(74, 60, 2);
    box(84, 53, 9, 6, 1, 0.5, 1.4);
    box(108, 76, 21, 48, 6, 0.62, 2.2);
    for (let y = 81; y <= 120; y += 5) {
      for (let x = 112 + (y % 10 ? 2 : 0); x <= 125; x += 5) { dot(x, y, 2); dot(x + 1, y, 2); dot(x + 1, y + 1, 1); }
    }
    box(132, 62, 7, 10, 2, 0.4, 2);
    // 丸レンズ
    ell(68, 99, 33, 33, 0.9, 0);
    ell(66, 96, 32, 32, lin(44, 74, 90, 122, 0.0, 0.82), 2.6);
    ell(66, 96, 26, 26, "K", 0);
    ell(66, 96, 23.5, 23.5, lin(82, 112, 50, 80, 0.05, 0.75), 0);
    ell(66, 96, 18, 18, "K", 0);
    ell(66, 96, 14.5, 14.5, sph(72, 102, 16, 16, 0.35, 0.95), 0);
    ell(66, 96, 6.5, 6.5, "K", 0);
    for (let k = 0; k < 24; k++) {
      const t = k * Math.PI / 12;
      seg(66 + Math.cos(t) * 28, 96 + Math.sin(t) * 28, 66 + Math.cos(t) * 30.5, 96 + Math.sin(t) * 30.5, 1.2, "K");
    }
  }
  function scene(f, a) {
    put("camera", camera);
    band(curve(66, 96, 11, 11, a + 3.4, a + 4.6, 10), 3, "W");
    band(curve(66, 96, 11, 11, a + 0.4, a + 0.9, 6), 1.8, "W");
    ell(61, 90, 3.4, 2.8, "W", 0);
    const on = f % 24 < 16;
    ell(122, 57, 5.4, 5.4, "K", 0);
    ell(122, 57, on ? 3 : 1.2, on ? 3 : 1.2, "W", 0);
    gloss(f * 7 - 30, 5, (x, y) => y > 49 && y < 130 && x > 14 && x < 106 && Math.hypot(x - 66, y - 96) > 33 && !(x < 80 && y < 66), 14, 50, 105, 129);
    const t = (f - 22 + 48) % 48;
    if (t < 10) {
      const r = [10, 20, 23, 21, 17, 13, 10, 7, 5, 3][t];
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        seg(35 + dx * 3, 57 + dy * 3, 35 + dx * r * 0.55, 57 + dy * r * 0.55, 1.6, "W", 1.4);
      }
      spark(35, 57, r);
    }
    twinkle(f, 40, 84, 78, 7);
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
return dev_digital_camera_mono;
},
function(){
const dev_microphone_usb_mono = (() => {
  // 配信用コンデンサマイク　1bit 12fps 48コマ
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

  function stand() {
    // 台座と支柱
    ell(93, 133, 35, 10, "K", 2.4);
    ell(93, 129, 35, 9, lin(64, 120, 124, 138, 0.05, 0.75), 2.2);
    ell(90, 127, 24, 4, lin(70, 124, 112, 130, 0, 0.35), 0);
    box(87, 110, 13, 20, 2, cyl(87, 99, 0.05, 0.85), 2.2);
    // U字の支え
    const yoke = [[64, 55], [63, 90], [70, 106], [84, 114], [93, 115], [102, 114], [116, 106], [123, 90], [122, 55]];
    band(yoke, 7, 0.45, 2.2);
    band(yoke.map(p => [p[0] - 1.4, p[1] - 1]), 1.4, "W");
    box(75, 72, 37, 35, 9, cyl(75, 111, 0.35, 0.98), 2.4);
    seg(82, 78, 82, 101, 2.4, "W");
    seg(86, 80, 86, 100, 1, "W");
    ell(95, 85, 6.6, 6.6, sph(95, 85, 7, 7, 0, 0.75), 2);
    seg(95, 80, 95, 84, 1.8, "K");
    // 丸いメッシュ
    box(70, 12, 47, 58, 23, (x, y) => {
      const u = (x - 93) / 24, v = (y - 40) / 30, l = -0.62 * u - 0.6 * v;
      const w = l > 0.35 ? 3 : l > -0.25 ? 2 : 1;
      return (x + y) % 6 < w || (x - y + 600) % 6 < w ? "W" : "K";
    }, 2.6);
    band(curve(93, 36, 18, 19, 3.3, 4.3), 2.4, "W");
    box(68, 62, 51, 11, 3, cyl(68, 118, 0, 0.75), 2.2);
    seg(71, 67.5, 115, 67.5, 1.2, "K");
    for (const x of [64, 122]) {
      ell(x, 57, 6, 6, sph(x, 57, 6, 6, 0, 0.8), 2.2);
      seg(x - 2.5, 57, x + 2.5, 57, 1.4, "K");
    }
    // ポップガード
    const arm = [[49, 92], [51, 108], [58, 120], [70, 128]];
    band(arm, 6, 0.55, 2);
    band(arm, 1.2, "W");
    ell(46, 68, 26, 26, lin(28, 48, 66, 90, 0.2, 0.85), 2.6);
    ell(46, 68, 21, 21, (x, y) => (x + y) % 4 === 0 || (x - y + 400) % 4 === 0 ? "W" : ((x & 1) && (y & 1) ? 0.3 : "K"), 0);
    band(curve(46, 68, 21, 21, 0, Math.PI * 2, 36), 2.2, "K");
    band(curve(46, 68, 23.6, 23.6, 2.8, 4.6), 1.6, "W");
    band(curve(46, 68, 15, 15, 3.3, 4.4), 2, "W");
  }
  function scene(f, a) {
    put("stand", stand);
    const on = f % 16 < 11;
    ell(95, 99, 3.6, 3.6, "K", 0);
    ell(95, 99, on ? 2.2 : 0.8, on ? 2.2 : 0.8, "W", 0);
    // 音の波
    const wave = (cx, cy, r, dir, half, ph, w) => {
      const p = [];
      for (let i = 0; i <= 16; i++) {
        const t = dir - half + half * 2 * i / 16, q = r + 0.6 * Math.sin(i * 0.9 - a * 4 + ph);
        p.push([cx + Math.cos(t) * q, cy + Math.sin(t) * q]);
      }
      band(p, w, "K", 1.2, 2);
    };
    for (let k = 0; k < 3; k++) {
      const s = (1 + Math.sin(a * 2 - k * 1.8)) / 2;
      if (k < 2 || s > 0.35) wave(93, 40, 30 + k * 8.5 + s * 2, 0, 0.55 + 0.22 * s, k, 3.4 - k * 0.7);
      if (k < 2) wave(62, 58, 39 + k * 9 + s * 2, Math.PI, 0.3 + 0.18 * s, k + 2, 3.2 - k * 0.8);
    }
    gloss(f * 7 - 10, 4, (x, y) => y > 14 && y < 60 && x > 72 && x < 115, 72, 14, 114, 59);
    twinkle(f, 12, 108, 19, 7);
    twinkle(f, 34, 31, 50, 6);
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
return dev_microphone_usb_mono;
},
function(){
const street_bus_shelter_mono = (() => {
  // 屋根付きバス停　1bit 12fps 48コマ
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

  const wood = (x, y) => (y % 3 === 0 && (x * 7 + y * 13) % 11 < 6) || (x * 3 + y * 17) % 23 === 0 ? "K" : 0.3;
  function roofLine(x) { const u = (x - 78) / 68; return 17 + 20 * u * u; }
  function shelter() {
    poly([[19, 128], [137, 128], [145, 142], [11, 142]], lin(30, 128, 60, 142, 0.15, 0.55), 2.4);
    for (let x = 30; x <= 126; x += 19) seg(x, 130, x + (x - 78) * 0.14, 141, 1.2, "K");
    // 背面のガラス
    box(28, 44, 101, 78, 0, (x, y) => {
      const d = (x + y) % 44;
      return d < 4 ? "W" : d < 7 ? 0.35 : d < 16 ? 0.06 : 0.16;
    }, 2);
    seg(79, 44, 79, 121, 3, "W", 1.4);
    seg(28, 118, 128, 118, 3, 0.3, 1.4);
    // 時刻表
    box(33, 51, 33, 30, 2, "W", 2);
    box(34, 52, 31, 7, 0, "K", 0);
    for (let x = 39; x <= 55; x += 5) seg(x, 55, x + 2, 55, 1.4, "W");
    seg(44, 59, 44, 79, 1.2, "K");
    for (let y = 64; y <= 78; y += 5) {
      seg(34, y + 2, 64, y + 2, 1, 0.5);
      seg(37, y - 1, 40, y - 1, 2.2, "K");
      for (let x = 48; x <= 60; x += 6) seg(x, y - 1, x + 2 + ((x + y) % 2), y - 1, 2, "K");
    }
    // ベンチ
    for (const x of [46, 112]) { box(x, 88, 5, 30, 0, 0.75, 1.8); box(x, 112, 5, 21, 0, 0.75, 1.8); }
    box(42, 84, 78, 8, 2, wood, 2);
    box(42, 95, 78, 8, 2, wood, 2);
    seg(44, 85.5, 117, 85.5, 1.2, "W"); seg(44, 96.5, 117, 96.5, 1.2, "W");
    poly([[42, 106], [119, 106], [124, 115], [37, 115]], wood, 2.2);
    seg(43, 107.5, 118, 107.5, 1.4, "W");
    box(37, 115, 88, 6, 1, 0.65, 2);
    // 柱と屋根
    for (const x of [19, 129]) {
      box(x, 40, 9, 94, 1, cyl(x, x + 8, 0, 0.75), 2.2);
      box(x - 2, 130, 13, 6, 1, 0.5, 2);
    }
    const p = [];
    for (let x = 11; x <= 145; x += 6.7) p.push([x, roofLine(x)]);
    p.push([145, roofLine(145)], [145, 48], [11, 48]);
    poly(p, (x, y) => {
      const d = y - roofLine(x);
      if (d < 3) return "W";
      if ((x - 78 + 190) % 19 < 2) return "W";
      if ((x - 78 + 190) % 19 < 3) return "K";
      return d < 9 ? 0.25 : d < 17 ? 0.5 : 0.7;
    }, 2.6);
    box(10, 42, 137, 8, 3, lin(10, 42, 10, 50, 0.0, 0.45), 2.4);
    // 停留所の丸い標識
    ell(130, 72, 15, 15, "W", 2.6);
    ell(130, 72, 12.4, 12.4, 0.75, 0);
    ell(130, 72, 10, 10, "W", 0);
    box(123, 65, 15, 12, 3, "K", 0);
    box(125, 67, 5, 4, 0, "W", 0); box(131, 67, 5, 4, 0, "W", 0);
    dot(126, 74, 2); dot(134, 74, 2);
    box(124, 77, 3, 3, 0, "K", 0); box(134, 77, 3, 3, 0, "K", 0);
  }
  function scene(f) {
    put("shelter", shelter);
    gloss(f * 6 - 40, 7, (x, y) => y >= roofLine(x) && y < 49, 10, 17, 146, 49);
    gloss(f * 6 - 70, 5, (x, y) => x > 40 && x < 119 && y > 83 && y < 121, 40, 83, 119, 121);
    twinkle(f, 6, 40, 27, 8);
    twinkle(f, 24, 112, 24, 7);
    twinkle(f, 36, 70, 100, 6);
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
return street_bus_shelter_mono;
},
function(){
const street_zebra_sign_mono = (() => {
  // 横断旗ボックス　1bit 12fps 48コマ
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

  function back() {
    box(27, 11, 25, 135, 4, cyl(27, 51, 0.0, 0.78), 2.6);
    ell(39.5, 15, 10, 3, lin(30, 12, 50, 18, 0, 0.5), 1.4);
    for (const y of [46, 78, 112]) { seg(29, y, 50, y, 1.6, "K"); seg(29, y + 2, 50, y + 2, 1.2, "W"); }
    for (let y = 22; y < 140; y += 13) seg(45, y, 45, y + 5, 1, "K");
    poly([[55, 96], [69, 85], [128, 85], [115, 96]], 0.92, 2.4);
    seg(70, 87, 126, 87, 1.4, "W");
  }
  function front() {
    poly([[115, 94], [128, 85], [128, 133], [115, 143]], lin(115, 94, 128, 135, 0.5, 0.82), 2.4);
    box(53, 93, 63, 51, 4, lin(60, 96, 112, 150, 0.04, 0.45), 2.6);
    seg(56, 96.5, 112, 96.5, 1.4, "W");
    seg(56.5, 98, 56.5, 139, 1.4, "W");
    for (const y of [99, 126]) {
      box(25, y, 29, 8, 2, lin(25, y, 25, y + 7, 0.35, 0.9), 2);
      ell(49, y + 3.5, 2.4, 2.4, "W", 1);
    }
    box(63, 100, 42, 39, 3, "W", 2.2);
    box(66, 103, 36, 33, 2, "W", 0);
    band([[66, 103], [101, 103], [101, 135], [66, 135], [66, 103]], 1.4, "K");
    // 横断中の人
    ell(87, 110, 3.8, 3.8, "K", 0);
    band([[85, 115], [81, 124]], 4.4, "K");
    band([[84, 116], [91, 120], [95, 119]], 2.2, "K");
    band([[84, 116], [77, 117], [75, 122]], 2.2, "K");
    band([[81, 123], [87, 127], [89, 131]], 2.8, "K");
    band([[81, 123], [78, 128], [72, 131]], 2.8, "K");
    for (let x = 69; x <= 94; x += 9) poly([[x + 2, 132.5], [x + 7, 132.5], [x + 5, 135.5], [x, 135.5]], "K", 0);
  }
  function flag(x0, y0, len, h, a, ph) {
    const wave = x => 5.5 * Math.sin((x - x0) * 0.16 - a * 2 + ph) * clamp((x - x0) / 22);
    const p = [];
    for (let i = 0; i <= 12; i++) { const x = x0 + len * i / 12; p.push([x, y0 + wave(x) + i * 0.35]); }
    for (let i = 12; i >= 0; i--) { const x = x0 + len * i / 12; p.push([x, y0 + h + wave(x) - i * 0.25]); }
    poly(p, (x, y) => {
      const s = Math.cos((x - x0) * 0.16 - a * 2 + ph + 0.5);
      const edge = y - y0 - wave(x);
      if (edge > h - 6) return 0.45 + 0.2 * clamp(s);
      return s > 0.45 ? 0.38 : s > 0 ? 0.16 : "W";
    }, 2.4);
    band(p.slice(1, 12).map(q => [q[0], q[1] + 3]), 1.2, "W");
  }
  function scene(f, a) {
    put("back", back);
    for (const [bx, tx, ty] of [[71, 64, 17], [97, 100, 40]]) {
      seg(bx, 92, tx, ty, 4.4, 0.25, 2);
    }
    flag(65, 21, 53, 29, a, 0);
    flag(99, 47, 43, 26, a, 2.2);
    for (const [x, y] of [[64, 16], [100, 40]]) {
      ell(x, y, 4.6, 4.6, 0.8, 2.2);
      dot(x - 2, y - 2, 2); dot(x - 1, y - 2, 2); dot(x - 2, y - 1, 2);
    }
    put("front", front);
    gloss(f * 7 - 10, 4, (x, y) => x > 55 && x < 114 && y > 95 && y < 142 && !(x > 61 && x < 107 && y > 98 && y < 141), 55, 95, 113, 141);
    twinkle(f, 16, 112, 99, 8);
    twinkle(f, 34, 47, 28, 6);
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
return street_zebra_sign_mono;
}
]);
