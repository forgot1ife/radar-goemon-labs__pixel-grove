window.pixelBatch("6321-mono",[
function(){
const retro_tram_bell_car_mono = (() => {
  // 赤いレトロ路面車両　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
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
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  function box(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const qx = Math.max(x0 + r - x, x - (x1 - r), 0), qy = Math.max(y0 + r - y, y - (y1 - r), 0);
      if (x < x0 || x > x1 || y < y0 || y > y1 || qx * qx + qy * qy > r * r + 0.5) return 0;
      return tint(tone, x, y, clamp(1 - ((x - x0) / w * 0.6 + (y - y0) / h * 0.4)));
    }, line);
  }
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  const rot = (cx, cy, a, pts) => pts.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  // まとめて描いて全体に一つの輪郭を付ける
  // 動かないレイヤーは一度だけ描いて使い回す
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
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  function car() {
    // 車体
    box(20, 48, 116, 74, 10, (x, y, l) => {
      if (y < 86) return (x + y) % 9 === 0 && x > 112 ? 0.7 : 1.05 - Math.max(0, x - 108) / 60;
      return 0.04 + l * 0.52;
    }, 2.6);
    box(20, 86, 116, 6, 0, (x) => x % 6 < 3 ? "W" : 0.8, 1.4);
    path([[24, 97], [132, 97]], "W", 1);
    // 屋根
    box(34, 34, 88, 9, 4, [0.2, 0.9]);
    box(15, 42, 126, 12, 6, (x, y) => y < 46 ? "W" : y < 50 ? 0.55 : 0.2, 2.2);
    for (let x = 42; x <= 112; x += 14) box(x, 37, 8, 3, 1, "K", 0);
    // 窓
    for (const x of [28, 55, 82]) {
      box(x, 58, 22, 24, 4, (X, Y) => {
        const s = X - x + (Y - 58);
        return (s > 10 && s < 17) || (s > 21 && s < 24) ? "W" : 0.25 + (Y - 58) / 80;
      }, 2.2);
      path([[x + 1, 66], [x + 20, 66]], "K", 1.6);
    }
    // 扉
    box(110, 58, 19, 56, 3, [0.45, 1], 2);
    box(113, 62, 13, 20, 2, (X, Y) => (X - Y + 200) % 13 < 3 ? "W" : 0.3, 1.4);
    path([[113, 92], [126, 92]], "K", 1); path([[122, 86], [122, 90]], "K", 2.4);
    // 番号板
    box(58, 100, 34, 13, 3, "W", 2);
    for (const [x, seg] of [[68, "111001111100111"], [76, "111001111001111"]]) {
      for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (seg[j * 3 + i] === "1") {
        dot(x + i * 2, 102 + j * 2, 1); dot(x + i * 2 + 1, 102 + j * 2, 1);
        dot(x + i * 2, 103 + j * 2, 1); dot(x + i * 2 + 1, 103 + j * 2, 1);
      }
    }
    box(26, 120, 106, 8, 3, [0.05, 0.6]);
  }
  function wheel(x, a) {
    ell(x, 129, 11, 11, "K", 2);
    ell(x, 129, 8.5, 8.5, [0.3, 1.2], 0);
    ell(x, 129, 6, 6, "K", 0);
    for (let k = 0; k < 4; k++) path([[x, 129], [x + Math.cos(a + k * TAU / 4) * 7, 129 + Math.sin(a + k * TAU / 4) * 7]], "W", 1);
    ell(x, 129, 2.6, 2.6, "W", 1);
  }
  function scene(f, ph) {
    const dy = f % 8 < 4 ? 0 : -1;
    // 線路
    box(14, 141, 128, 5, 1, [0.4, 1], 1.6);
    for (let i = 0; i < 9; i++) {
      const x = 18 + ((i * 16 - f * 2) % 144 + 144) % 144;
      if (x < 132) box(x, 146, 7, 3, 1, "K", 0);
    }
    // パンタグラフ
    path([[64, 34 + dy], [86, 26], [72, 18]], "K", 3.6); path([[92, 34 + dy], [70, 26], [84, 18]], "K", 3.6);
    box(58, 14, 40, 5, 2, [0.3, 1], 1.8);
    bake("car", car, 0, dy);
    for (const x of [44, 68, 98, 116]) wheel(x, f * TAU / 16);
    // 前照灯
    ell(31, 103 + dy, 9.5, 9.5, [0.1, 1.1], 2);
    ell(31, 103 + dy, 6, 6, "W", 1.4);
    ell(29, 101 + dy, 2, 2, "W", 0); dot(33, 105 + dy, 1); dot(34, 104 + dy, 1); dot(32, 106 + dy, 1);
    const g0 = f % 12 < 6 ? 1 : 0;
    for (const a of [2.5, 3.14, 3.78]) path([[31 + Math.cos(a) * 13, 103 + Math.sin(a) * 13], [31 + Math.cos(a) * (18 + g0 * 3), 103 + Math.sin(a) * (18 + g0 * 3)]], "K", 2.4);
    // 真鍮の鐘
    const sw = Math.sin(ph * 4) * 0.4;
    const B = q => rot(17, 62 + dy, sw, q);
    path([[24, 62 + dy], [17, 62 + dy]], "K", 3);
    poly(B([[-2, 1], [2, 1], [5, 4], [6, 11], [9, 15], [-9, 15], [-6, 11], [-5, 4]]), (x) => x < 16 ? "W" : 0.45, 2);
    const c = B([[0, 18]])[0];
    ell(c[0] + sw * 4, c[1], 2.4, 2.4, "K", 0);
    // 青い火花
    const s = f % 12;
    if (s < 8) {
      const x = f % 24 < 12 ? 61 : 95;
      const d = x < 78 ? -1 : 1;
      path([[x, 14], [x + d * 6, 11], [x + d * 5, 16], [x + d * (10 + s), 12]], "K", 1.4);
      spark(x + d * 3, 16, 4.5 - s * 0.45);
    }
    twinkle(f, 20, 40, 60 + dy, 5);
    twinkle(f, 40, 116, 46 + dy, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return retro_tram_bell_car_mono;
},
function(){
const stamina_wheel_ring_mono = (() => {
  // 緑の円形スタミナ輪　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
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
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // まとめて描いて全体に一つの輪郭を付ける
  // 動かないレイヤーは一度だけ描いて使い回す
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
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  function track() {
    ell(78, 78, 57, 57, [0.25, 1], 2.6);
    ell(78, 78, 52, 52, "K", 0);
    ell(78, 78, 34, 34, [0.3, 1.1], 0);
    ell(78, 78, 30, 30, "K", 0);
    ell(78, 78, 27, 27, (x, y, l) => 0.55 + l * 0.6, 0);
  }
  function scene(f, ph) {
    bake("track", track);
    // 残量：減る → 急回復 → 満タンで発光
    let v;
    if (f < 28) v = 1 - 0.82 * (f / 28);
    else if (f < 36) { const k = (f - 28) / 8; v = 0.18 + 0.82 * k * k; }
    else v = 1;
    const flash = f >= 36 && f < 40;
    area(27, 27, 129, 129, (x, y) => {
      const dx = x - 78, dy = y - 78, d = Math.hypot(dx, dy);
      if (d < 36 || d > 50) return 0;
      const t = (Math.atan2(dx, -dy) / TAU + 1) % 1;
      if ((t * 12) % 1 < 0.07) return 1;
      if (t > v) return ink(0.14, x, y);
      if (flash) return 2;
      if (d > 47) return ink(0.3, x, y);
      if (d < 39.5) return 2;
      return (x + y + (f % 8) + 160) % 8 < 3 ? 1 : ink(0.8, x, y);
    }, 0);
    if (v < 1) {
      const a = v * TAU - Math.PI / 2;
      path([[78 + Math.cos(a) * 36, 78 + Math.sin(a) * 36], [78 + Math.cos(a) * 50, 78 + Math.sin(a) * 50]], "W", 3.4, 1.4);
    }
    // 中央の稲妻
    const s = f >= 36 && f < 44 ? 1.18 : 1;
    poly([[84, 56], [65, 81], [76, 81], [71, 101], [92, 73], [80, 73]].map(([x, y]) => [78 + (x - 78) * s, 78 + (y - 78) * s]),
      (x, y) => f < 28 && v < 0.4 && f % 6 < 3 ? 0.4 : x + y < 156 ? "W" : 0.7, 2.4);
    // 満タンの光輪
    if (f >= 36) {
      const t = (f - 36) / 12, r = 60 + t * 10;
      if (t < 0.8) path(arc(78, 78, r, r, 0, TAU, 72), "K", 4 - t * 3);
      if (t < 0.6) path(arc(78, 78, r, r, 0, TAU, 72), "W", 1.4);
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + TAU / 16;
        spark(78 + Math.cos(a) * (58 + t * 8), 78 + Math.sin(a) * (58 + t * 8), Math.sin(t * Math.PI) * 5);
      }
    }
    twinkle(f, 10, 44, 40, 5);
    twinkle(f, 22, 114, 114, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stamina_wheel_ring_mono;
},
function(){
const glass_clock_pavilion_mono = (() => {
  // 硝子屋根の時計あずまや　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
    }, line);
  }
  // 角丸の板
  function box(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const qx = Math.max(x0 + r - x, x - (x1 - r), 0), qy = Math.max(y0 + r - y, y - (y1 - r), 0);
      if (x < x0 || x > x1 || y < y0 || y > y1 || qx * qx + qy * qy > r * r + 0.5) return 0;
      return tint(tone, x, y, clamp(1 - ((x - x0) / w * 0.6 + (y - y0) / h * 0.4)));
    }, line);
  }
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // まとめて描いて全体に一つの輪郭を付ける
  // 動かないレイヤーは一度だけ描いて使い回す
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
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  const iron = (x, y, l) => l > 0.55 ? "W" : 0.35 + l;
  function house() {
    // 土台の段
    box(16, 133, 124, 11, 2, [0.1, 0.65], 2.2);
    box(24, 123, 108, 11, 2, [0.4, 1.05], 2.2);
    path([[27, 125], [128, 125]], "W", 1.4);
    for (let x = 34; x < 130; x += 18) path([[x, 127], [x, 132]], "K", 1);
    // 奥の柱と長椅子
    for (const x of [58, 98]) box(x - 2, 80, 5, 43, 1, [0.1, 0.4], 1);
    box(56, 101, 44, 6, 2, [0.3, 0.8], 1.8); box(56, 111, 44, 5, 1, [0.3, 0.8], 1.8);
    for (const x of [60, 95]) box(x - 1, 116, 4, 8, 0, "K", 0);
    // 手前の白い柱
    for (const x of [34, 122]) {
      box(x - 4, 78, 9, 46, 1, iron, 2);
      box(x - 7, 116, 15, 8, 2, iron, 1.8);
      box(x - 7, 78, 15, 6, 2, iron, 1.8);
      path(bez([x + (x < 78 ? 4 : -4), 98], [x + (x < 78 ? 4 : -4), 88], [x + (x < 78 ? 10 : -10), 84], [x + (x < 78 ? 20 : -20), 84], 14), "K", 2.6);
    }
    // 硝子の丸屋根
    area(20, 28, 136, 74, (x, y) => {
      const u = (x - 78) / 55, v = (y - 74) / 44;
      if (u * u + v * v > 1 || y > 72) return 0;
      const t = u > 0.45 ? 0.45 : u > 0.1 ? 0.72 : u < -0.7 ? 0.75 : 0.9;
      return ink(t + (y > 64 ? -0.12 : 0), x, y);
    }, 2.6);
    for (const k of [-0.72, -0.36, 0, 0.36, 0.72]) {
      path(arc(78, 72, Math.abs(k) * 55 + 0.1, 41, k < 0 ? Math.PI : -Math.PI / 2, k < 0 ? Math.PI * 1.5 : 0, 20), "K", 2);
    }
    path(arc(78, 74, 45, 34, 3.2, 3.14 * 2 - 0.06, 40), "K", 1);
    box(18, 70, 121, 11, 4, (x, y) => y < 74 ? "W" : 0.55, 2.4);
    for (let x = 26; x < 134; x += 10) ell(x, 76, 1.8, 1.8, "K", 0);
    // 頂上の時計台
    box(70, 26, 17, 8, 2, iron, 1.8);
  }
  function scene(f, ph) {
    bake("house", house);
    // 硝子の反射が滑る
    const sx = 30 + (f % 48) * 2.6;
    area(sx - 26, 34, sx + 14, 68, (x, y) => {
      const u = (x - 78) / 52, v = (y - 74) / 41, s = x - sx + (y - 50) * 0.6;
      return u * u + v * v < 1 && ((s > -5 && s < 3) || (s > 7 && s < 9)) && y < 68 ? 2 : 0;
    }, 0);
    // 時計
    ell(78, 24, 14.5, 14.5, (x, y, l) => 0.15 + l * 0.9, 2.4);
    ell(78, 24, 11.5, 11.5, "W", 1.4);
    for (let k = 0; k < 12; k++) dot(78 + Math.cos(k * TAU / 12) * 9, 24 + Math.sin(k * TAU / 12) * 9, 1);
    path([[78, 24], [73, 21]], "K", 2.6);
    const a = ph - Math.PI / 2;
    path([[78, 24], [78 + Math.cos(a) * 9, 24 + Math.sin(a) * 9]], "K", 1.6);
    ell(78, 24, 2, 2, "K", 0);
    // 日差し
    const r = 3 + Math.round(Math.sin(ph * 2) * 1.4);
    ell(128, 26, 7, 7, "W", 2);
    for (let k = 0; k < 8; k++) {
      const q = k * TAU / 8 + ph / 8;
      path([[128 + Math.cos(q) * 11, 26 + Math.sin(q) * 11], [128 + Math.cos(q) * (11 + r), 26 + Math.sin(q) * (11 + r)]], "K", 2);
    }
    twinkle(f, 8, 48, 46, 7);
    twinkle(f, 24, 108, 56, 5);
    twinkle(f, 40, 34, 90, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_clock_pavilion_mono;
},
function(){
const lunar_chakram_ring_mono = (() => {
  // 銀月の双刃チャクラム　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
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
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // まとめて描いて全体に一つの輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かないレイヤーは一度だけ描いて使い回す
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  function scene(f, ph) {
    const cx = 78, cy = 78 + Math.round(Math.sin(ph) * 3);
    const a = ph;
    // 回転の軌跡
    for (const s of [0, Math.PI]) {
      for (const [r, len, w] of [[61, 1.5, 3], [66, 0.9, 1], [55, 1.1, 1]]) {
        const a1 = a + s - 0.35;
        if (w > 1) {
          tube(arc(cx, cy, r, r, a1 - len, a1, 24), 0.4, 2.6, (x, y) => (x + y) & 1 ? "K" : "W", 0);
        } else path(arc(cx, cy, r, r, a1 - len, a1, 24), "K", 1);
      }
    }
    group(() => {
      // 二枚の三日月刃
      for (const s of [0, Math.PI]) {
        const outer = [], innerE = [];
        for (let i = 0; i <= 18; i++) {
          const t = i / 18, q = a + s - 0.5 + t * 2.1;
          const r = 45 + Math.sin(Math.pow(t, 0.7) * Math.PI) * 14 + (i === 18 ? 8 : 0);
          outer.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]);
          innerE.unshift([cx + Math.cos(q) * 40, cy + Math.sin(q) * 40]);
        }
        poly(outer.concat(innerE), (x, y) => Math.hypot(x - cx, y - cy) > 50 ? "W" : 0.6, 0);
      }
      ell(cx, cy, 45, 45, (x, y, l) => 0.2 + l, 0);
    }, 2.6);
    // 中央の穴
    for (let y = cy - 25; y <= cy + 25; y++) for (let x = cx - 25; x <= cx + 25; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d < 25) g[y * S + x] = d < 22.5 ? 0 : 1;
    }
    // 刃文と彫り
    path(arc(cx, cy, 41, 41, 0, TAU, 60), "K", 1.6);
    path(arc(cx, cy, 27, 27, 0, TAU, 48), "W", 1);
    for (const s of [0, Math.PI]) {
      path(arc(cx, cy, 50, 50, a + s - 0.15, a + s + 1.15, 16), "K", 1);
      // 三日月の彫刻
      const m = a + s + 2.35, mx = cx + Math.cos(m) * 34, my = cy + Math.sin(m) * 34;
      ell(mx, my, 6, 6, "K", 0);
      ell(mx + Math.cos(m + 1.6) * 3, my + Math.sin(m + 1.6) * 3, 4.8, 4.8, "W", 0);
      // 巻き革の握り
      const h = a + s + 0.75;
      tube(arc(cx, cy, 34, 34, h - 0.45, h + 0.45, 12), 7, 7, (x, y) => (x + y) % 5 < 2 ? "W" : (x - y + 200) % 5 === 0 ? 0.6 : "K", 1.8);
    }
    // 固定の月光
    path(arc(cx, cy, 37, 37, 3.6, 4.5, 16), "W", 3);
    path(arc(cx, cy, 37, 37, 0.5, 1.0, 10), "W", 1.4);
    twinkle(f, 4, 40, 44, 7);
    twinkle(f, 20, 116, 112, 6);
    twinkle(f, 36, 120, 34, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lunar_chakram_ring_mono;
},
function(){
const dewdrop_fern_spiral_mono = (() => {
  // 朝露光るゼンマイの渦　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  const near = new Float32Array(N).fill(9), lit = new Float32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (Array.isArray(t)) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.35) / 1.35));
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
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? tint(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.55 + (y - b) / (d - b || 1) * 0.45))) : 0, line);
  }
  // 角丸の板
  // 太さが変わる丸棒（折れ線）。円柱状の陰影つき
  function tube(p, r0, r1, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len[p.length - 1] || 1, hit = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const R = Math.max(r0, r1) + 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 2, Math.ceil(Math.max(ay, by) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R)); x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          const w = r0 + (r1 - r0) * (len[i - 1] + (len[i] - len[i - 1]) * t) / T;
          const d = Math.sqrt(ex * ex + ey * ey) - w;
          if (d > 0.3) continue;
          const k = y * S + x;
          if (near[k] === 9) hit.push(k);
          if (d < near[k]) { near[k] = d; lit[k] = clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2); }
        }
      }
    }
    const idx = [], val = [];
    for (const k of hit) {
      near[k] = 9;
      const c = tint(tone, k % S, (k / S) | 0, lit[k]);
      if (c) { idx.push(k); val.push(c); msk[k] = 1; }
    }
    commit(idx, val, line === "in" ? 0 : line === undefined ? 2 : line);
  }
  // 太さ w の線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = Math.max(0.5, (w || 1) / 2);
    if (h > 0.6) { tube(p, h - 0.2, h - 0.2, tone, edge || 0); return; }
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        dot(x, y, ink(tone, x, y));
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (cx, cy, a, pts) => pts.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  // まとめて描いて全体に一つの輪郭を付ける
  // 動かないレイヤーは一度だけ描いて使い回す
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }

  const fern = (x, y, l) => l > 0.84 ? "W" : 0.12 + l * 0.85;
  function spiral(sw) {
    const p = bez([66, 140], [86, 118], [44, 100], [48, 68], 26);
    // 頂上から内側へ巻く
    const cx = 82, cy = 66;
    p.push(...bez([48, 68], [50, 45], [64, 34], [82, 34], 14).slice(1));
    for (let i = 1; i <= 56; i++) {
      const t = i / 56, a = -Math.PI / 2 + t * TAU * 1.55, r = 32 * (1 - t * 0.74);
      p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return p.map(([x, y]) => [x + sw * clamp((143 - y) / 110), y]);
  }
  function leaflet(x, y, a, n) {
    const P = q => rot(x, y, a, q);
    poly(P([[0, 0], [n * 0.25, -7], [n * 0.6, -7.5], [n, -1], [n * 0.7, 5], [n * 0.3, 5.5]]), (X, Y, l) => 0.2 + l * 0.85, 2);
    path(P([[0, 0], [n * 0.45, -0.5], [n * 0.86, -1]]), "K", 1);
    for (const k of [0.3, 0.55]) path(P([[n * k, 0], [n * (k + 0.16), -4.5]]), "K", 1);
  }
  function scene(f, ph) {
    const sw = Math.sin(ph) * 3.2, wag = Math.sin(ph + 1) * 0.09;
    const p = spiral(sw), at = i => p[i];
    leaflet(at(10)[0], at(10)[1], -0.45 + wag, 40);
    leaflet(at(19)[0], at(19)[1], 3.55 - wag, 34);
    leaflet(at(6)[0], at(6)[1], 3.2 - wag, 31);
    leaflet(at(25)[0], at(25)[1], -0.2 + wag, 27);
    tube(p, 7.5, 3.6, fern, 2.4);
    // 茎の節と産毛
    for (let i = 3; i < 74; i += 4) {
      const [x, y] = p[i], [u, v] = p[i + 1], d = Math.atan2(v - y, u - x) - Math.PI / 2;
      const w = 7.5 - i / 96 * 3.9;
      if (i < 40) {
        path([[x + Math.cos(d) * (w + 1), y + Math.sin(d) * (w + 1)], [x + Math.cos(d) * (w + 4), y + Math.sin(d) * (w + 4)]], "K", 1);
      }
      path([[x - Math.cos(d) * w * 0.6, y - Math.sin(d) * w * 0.6], [x, y]], "K", 1);
    }
    path(p.slice(28, 56).map(([x, y]) => [x - 1, y - 2]), "W", 1.6);
    const tip = p[p.length - 1];
    ell(tip[0], tip[1], 7, 7, fern, 2);
    // 朝露
    const top = p[40], wob = Math.sin(ph * 3);
    const rx = 11 + wob * 1.2, ry = 11 - wob * 1.2, x = top[0] + 1, y = top[1] + 1 - ry;
    ell(x, y, rx, ry, (X, Y) => {
      const u = (X - x) / rx, v = (Y - y) / ry;
      if (u * u + v * v > 0.66) return v > 0.2 ? "W" : 0.35;
      return u + v > 0.25 ? 0.8 : "W";
    }, 2.2);
    ell(x - 4, y - 3, 3, 2.4, "W", 0, -0.6);
    path(arc(x, y, rx - 3, ry - 3, 2.0, 3.6, 10), "K", 1);
    for (const [i, r, k] of [[16, 3.5, 0], [62, 3, 2]]) {
      const q = p[i];
      ell(q[0] - 7, q[1] + Math.sin(ph * 2 + k), r, r * 1.15, "W", 1.6);
      dot(q[0] - 6, q[1] + 1, 1);
    }
    // 朝日
    for (let k = 0; k < 4; k++) {
      const a = -0.95 + k * 0.32, d = 3 * Math.sin(ph * 2 + k);
      path([[104 + Math.cos(a) * (24 + d), 50 + Math.sin(a) * (24 + d)], [104 + Math.cos(a) * (33 + d), 50 + Math.sin(a) * (33 + d)]], "K", 2);
    }
    twinkle(f, 2, x - 5, y - 5, 7);
    twinkle(f, 26, x + 6, y + 2, 5);
    twinkle(f, 38, 40, 118, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dewdrop_fern_spiral_mono;
},
function(){
const leather_stitch_awl_mono = (() => {
  // 革細工の丸柄千枚通し　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function awl() {
    // 斜め軸に沿った座標（s: 軸方向, t: 横方向）
    const S = (x, y) => (x + y) * 0.707, T = (x, y) => (y - x) * 0.707;
    tube([[88, 88], [108, 108]], 5.5, 4, (x, y) => (T(x, y) < -1 ? W : T(x, y) < 1.5 ? tone(0.45)(x, y) : K), 2.5);
    tube([[108, 108], [132, 132]], 4, 0.6, (x, y) => (T(x, y) < -0.5 ? W : K), 2);
    seg(91, 89, 122, 120, W, 1);
    // 洋梨形の木柄
    tube([[37, 37], [43, 43], [50, 50], [57, 57], [65, 65], [73, 73]], 17, 8, (x, y) => {
      const t = T(x, y), s = S(x, y);
      const ring = Math.sin(t * 0.85 + Math.sin(s * 0.09) * 2.6 + s * 0.02);
      const shade = clamp((t + 9) / 24);
      if (ring > 0.82) return bay(x, y) < 0.55 + shade * 0.45 ? K : W;
      return bay(x, y) < 0.14 + shade * 0.72 ? K : W;
    }, 2.5);
    path(bez([28, 39], [28, 28], [39, 25], [46, 32]), W, 3.5);
    seg(52, 42, 63, 53, W, 2);
    // 真鍮の口金
    tube([[74, 74], [87, 87]], 10, 9, (x, y) => {
      const t = T(x, y);
      return t < -5 ? W : t < -2 ? tone(0.15)(x, y) : t < 3 ? tone(0.45)(x, y) : t < 6 ? tone(0.85)(x, y) : tone(0.4)(x, y);
    }, 2.5);
    seg(84, 68, 68, 84, K, 2);
    seg(92, 79, 79, 92, K, 2);
  }
  function scene(f, a) {
    const d = Math.sin(a) * 5;
    bake("awl", awl, d, d);
    const fast = Math.cos(a);
    if (fast > 0.55) {
      for (const [x, y, l] of [[22, 54, 16], [54, 22, 16], [66, 100, 11], [100, 66, 11]]) {
        seg(x + d, y + d, x + d + l * fast, y + d + l * fast, K, 2);
      }
    }
    const tip = 134 + d;
    const k = (f + 36) % 24;
    if (k < 14) spark(tip, tip, [3, 5, 7, 9, 10, 10, 9, 8, 7, 6, 5, 4, 3, 2][k]);
    twinkle(f, 30, 122, 96, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leather_stitch_awl_mono;
},
function(){
const teacup_cloud_sprite_mono = (() => {
  // 湯呑みに住む雲の精　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const grad = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L) ? K : W);
  };
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  const cyl = (x0, x1, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.35) * 0.9 - 0.12) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  function steam(x, y, h, f, ph) {
    let run = [];
    for (let k = 0; k <= h + 1; k++) {
      const on = k <= h && ((k - f + ph * 7 + 96) % 24) < 17;
      if (on) run.push([x + Math.sin(k * 0.17 - f * TAU / 24 + ph) * 4.5, y - k]);
      else if (run.length > 3) { tube(run, 2, 1, W, 1.5); run = []; }
      else run = [];
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  const half = y => 41 - Math.max(0, y - 90) * 0.16 - Math.max(0, y - 122) * 0.5;
  const rimY = x => 86 + 10 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 41) ** 2));
  function cupBack() {
    ell(78, 86, 41, 10, grad(78, 76, 78, 96, 0.95, 0.35), 2.5);
  }
  function cupFront() {
    const body = (x, y) => y >= rimY(x) && Math.abs(x - 78) <= half(y) && y <= 131 + 7 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 36) ** 2));
    const glaze = cyl(37, 119, 0, 0.7);
    shape(36, 86, 120, 139, body, (x, y) => {
      const d = y - rimY(x);
      if (d < 4) return d < 3 ? W : K;
      if (d >= 12 && d < 23) return d < 13 || d >= 22 ? K : bay(x, y) < 0.5 + clamp((x - 50) / 90) * 0.45 ? K : W;
      if (d >= 26 && d < 29) return K;
      return glaze(x, y);
    }, 2.5);
    // 青海波の小紋
    for (const x of [52, 66, 80, 94, 106]) {
      path(arc(x, rimY(x) + 38, 6, 6, Math.PI, TAU, 10), K, 1);
      path(arc(x, rimY(x) + 38, 3, 3, Math.PI, TAU, 8), K, 1);
    }
    for (let y = 100; y < 128; y++) put(46 + (y - 100) * 0.12, y, W), put(47 + (y - 100) * 0.12, y, W);
    path(arc(78, 86, 41, 10, 0.05, Math.PI - 0.05, 40), K, 1);
  }
  function cloud(f, a) {
    const b = Math.sin(a) * 4;
    const puffs = [[78, 52, 24], [54, 66, 16], [103, 65, 17], [62, 45, 14], [95, 43, 13], [78, 76, 28], [56, 82, 12], [101, 82, 12]];
    shape(30, 18, 126, 96, (x, y) => y <= rimY(x) - 1 && puffs.some(p => (x - p[0]) ** 2 + (y - p[1] - b) ** 2 <= p[2] * p[2]), (x, y) => {
      const shade = clamp((x - 82) / 34 + (y - b - 66) / 30);
      return bay(x, y) < shade * 0.55 ? K : W;
    }, 2.5);
    path(arc(56, 66 + b, 11, 10, 2.6, 4.4, 10), K, 1.5);
    path(arc(96, 46 + b, 8, 8, 4.3, 6.2, 10), K, 1.5);
    path(arc(104, 66 + b, 11, 11, 5.4, 7.2, 10), K, 1.5);
    // 頭のくるん
    path(bez([78, 29 + b], [76, 19 + b], [90, 17 + b], [88, 25 + b]), K, 2);
    const blink = f % 24 >= 20 && f % 24 <= 21;
    for (const x of [66, 90]) {
      if (blink) path(arc(x, 58 + b, 5, 3, 0.2, Math.PI - 0.2, 10), K, 2);
      else {
        ell(x, 59 + b, 4.5, 6, K, 0);
        ell(x - 1.5, 56.5 + b, 1.7, 2, W, 0);
        put(x + 2, 62 + b, W);
      }
    }
    path(arc(78, 66 + b, 5, 4.5, 0.25, Math.PI - 0.25, 10), K, 2);
    for (const x of [56, 100]) for (let i = 0; i < 3; i++) seg(x - 4 + i * 4, 70 + b, x - 6 + i * 4, 74 + b, K, 1);
  }
  function scene(f, a) {
    bake("back", cupBack);
    cloud(f, a);
    bake("front", cupFront);
    const b = Math.sin(a) * 1.5;
    for (const x of [52, 104]) {
      ell(x, 93 + b, 9, 7.5, ball(x, 93 + b, 9, 7.5, 0, 0.45), 2);
      seg(x - 3, 96 + b, x - 3, 99 + b, K, 1);
      seg(x + 2, 96 + b, x + 2, 99 + b, K, 1);
    }
    steam(29, 80, 40, f, 1);
    steam(128, 78, 44, f, 4);
    twinkle(f, 10, 120, 26, 7);
    twinkle(f, 32, 34, 34, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return teacup_cloud_sprite_mono;
},
function(){
const clockmaker_apprentice_mono = (() => {
  // 拡大鏡の時計見習い　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  const cyl = (x0, x1, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.35) * 0.9 - 0.12) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function torso() {
    // シャツ
    poly([[36, 138], [39, 106], [49, 92], [63, 87], [83, 87], [98, 93], [106, 106], [109, 138]], cyl(30, 115, 0, 0.55), 2.5);
    // ベスト
    const vest = (x, y) => (bay(x, y) < 0.68 + clamp((x - 60) / 50) * 0.28 ? K : W);
    poly([[37, 138], [40, 106], [50, 93], [61, 89], [72, 118], [71, 138]], vest, 2);
    poly([[108, 138], [105, 106], [97, 94], [85, 89], [74, 118], [75, 138]], vest, 2);
    seg(51, 97, 69, 122, W, 1);
    seg(95, 97, 77, 122, W, 1);
    for (const y of [122, 132]) ell(77, y, 2.6, 2.6, W, 1.5);
    path([[45, 120], [60, 123]], W, 1);
    // 懐中時計の鎖
    path(bez([77, 122], [86, 134], [94, 130], [98, 124]), W, 2, 1);
    // 襟と蝶タイ
    poly([[62, 86], [73, 93], [64, 101], [57, 92]], W, 2);
    poly([[84, 86], [73, 93], [82, 101], [89, 92]], W, 2);
    poly([[73, 95], [63, 90], [64, 101]], K, 1);
    poly([[73, 95], [83, 90], [82, 101]], K, 1);
    ell(73, 95.5, 3, 3.5, tone(0.5), 1.5);
  }
  function headArt() {
    tube([[73, 76], [73, 88]], 9, 9, tone(0.25), 2);
    ell(43, 58, 5, 7, W, 2);
    ell(101, 58, 5, 7, tone(0.25), 2);
    ell(72, 54, 28, 29, (x, y) => (bay(x, y) < clamp((x - 80) / 24 + (y - 62) / 40) * 0.42 ? K : W), 2.5);
    // 髪
    const hair = [[43, 56], [41, 36], [49, 23], [64, 17], [83, 17], [96, 24], [104, 38], [101, 56], [96, 45], [92, 36], [82, 39], [85, 32], [70, 40], [72, 34], [56, 43], [50, 45], [47, 55]];
    poly(hair, (x, y) => {
      const s = Math.sin((x - y * 0.5) * 0.75 + Math.sin(y * 0.2) * 1.5);
      const glint = Math.abs(Math.hypot(x - 72, (y - 46) * 1.2) - 26) < 3.5 && x < 84;
      if (glint) return s > 0 ? W : tone(0.6)(x, y);
      return s > 0.86 ? W : bay(x, y) < 0.9 ? K : W;
    }, 2);
    path(bez([66, 18], [68, 8], [82, 11], [78, 19]), K, 3);
    // 左目と眉
    path(bez([51, 48], [55, 45], [61, 45], [65, 48]), K, 2.5);
    path(bez([52, 58], [55, 52], [61, 52], [64, 58]), K, 2.5);
    for (let i = 0; i < 3; i++) seg(49 + i * 4, 67, 47 + i * 4, 71, K, 1);
    seg(72, 61, 70, 66, K, 1.5);
    seg(70, 66, 73, 67, K, 1.5);
    path(bez([63, 73], [68, 79], [78, 79], [83, 72]), K, 2);
    // 真鍮ルーペ
    path(bez([96, 50], [103, 47], [102, 45], [101, 42]), K, 2);
    ell(85, 56, 14, 14, tone(0.45), 2.5);
    ell(85, 56, 10, 10, W, 1.5);
    path(arc(85, 56, 12, 12, 3.3, 4.8, 12), W, 2);
    ell(84, 57, 5, 6, K, 0);
    ell(82, 54.5, 2, 2.2, W, 0);
    put(86, 60, W);
    path(arc(85, 56, 8, 8, 5.4, 6.3, 8), K, 1);
    path(bez([96, 66], [101, 76], [96, 86], [99, 93]), K, 1);
  }
  function gear(cx, cy, r, turn) {
    shape(cx - r - 5, cy - r - 5, cx + r + 5, cy + r + 5, (x, y) => {
      const d = Math.hypot(x - cx, y - cy), th = Math.atan2(y - cy, x - cx) - turn;
      return d <= r + (Math.cos(th * 8) > 0.1 ? 4 : 0);
    }, ball(cx, cy, r + 4, r + 4, 0, 0.6), 2);
    ell(cx, cy, r - 4, r - 4, K, 0);
    for (let i = 0; i < 4; i++) {
      const t = turn + i * Math.PI / 2;
      seg(cx, cy, cx + Math.cos(t) * (r - 3), cy + Math.sin(t) * (r - 3), W, 2);
    }
    ell(cx, cy, 2.5, 2.5, W, 1);
  }
  function scene(f, a) {
    const d = Math.sin(a) * 3.5;
    bake("torso", torso);
    bake("head", headArt, 0, d * 0.3);
    // ピンセットと手
    seg(115, 85 + d, 119, 58 + d, K, 4);
    seg(124, 87 + d, 127, 58 + d, K, 4);
    seg(115, 85 + d, 119, 59 + d, W, 1.5);
    seg(124, 87 + d, 127, 59 + d, tone(0.3), 1.5);
    gear(123, 45 + d, 13, f / 48 * TAU / 4);
    tube([[103, 124], [116, 116], [119, 98 + d]], 10, 7.5, cyl(95, 130, 0, 0.6), 2.5);
    ell(120, 89 + d, 10, 9, ball(120, 89 + d, 10, 9, 0, 0.5), 2);
    path(bez([112, 88 + d], [115, 82 + d], [120, 81 + d], [123, 84 + d]), K, 1.5);
    seg(114, 92 + d, 122, 91 + d, K, 1);
    seg(116, 96 + d, 123, 95 + d, K, 1);
    twinkle(f, 6, 133, 33 + d, 8);
    twinkle(f, 28, 91, 50 + d * 0.3, 6);
    twinkle(f, 40, 30, 28, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockmaker_apprentice_mono;
},
function(){
const dark_mode_moon_bar_mono = (() => {
  // 月太陽のテーマ切替バー　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function cloudPuff(x, y, s) {
    const p = [[x, y, 8], [x + 9, y - 3, 10], [x + 19, y + 1, 7]];
    shape(x - 10, y - 15, x + 28, y + 8, (px, py) => py <= y + 6 && p.some(q => (px - q[0]) ** 2 + (py - q[1]) ** 2 <= (q[2] * s) ** 2), W, 1.5);
  }
  function frameArt() {
    rrect(12, 46, 132, 66, 33, K, 2);
    rrect(14, 48, 128, 62, 31, tone(0.3), 0);
    path(bez([22, 72], [24, 52], [40, 50], [58, 50]), W, 2);
    rrect(19, 53, 118, 52, 26, W, 2);
  }
  function scene(f, a) {
    // 昼→夜→昼
    const e = v => v * v * (3 - 2 * v);
    const s = f < 10 ? 0 : f < 24 ? e((f - 10) / 14) : f < 34 ? 1 : e(1 - (f - 34) / 14);
    bake("frame", frameArt);
    const kx = 46 + 64 * s;
    const sky = (x, y) => (bay(x, y) < clamp(s * 1.25 + (y - 79) * 0.002 + (x - 78) * 0.003 * Math.sin(s * Math.PI) - 0.04) ? K : W);
    rrect(19, 53, 118, 52, 26, sky, 0);
    if (s < 0.6) {
      const dx = s * 70;
      cloudPuff(82 + dx * 0.6 + Math.sin(a * 2) * 2, 69, 1 - s);
      cloudPuff(96 + dx * 0.4 - Math.sin(a * 2) * 2, 93, 1 - s);
    }
    if (s > 0.4) {
      const stars = [[34, 66], [50, 93], [60, 62], [72, 80], [40, 82], [66, 97], [80, 63]];
      stars.forEach((q, i) => {
        const r = (s - 0.4) / 0.6 * (2 + ((f + i * 7) % 16 < 8 ? 2 : 0));
        if (r >= 2) { seg(q[0] - r, q[1], q[0] + r, q[1], W, 1); seg(q[0], q[1] - r, q[0], q[1] + r, W, 1); }
        else put(q[0], q[1], W);
      });
    }
    if (s < 0.5) {
      for (let i = 0; i < 8; i++) {
        const t = i * TAU / 8 + a / 4;
        const r0 = 21.5, r1 = 26 - (i % 2) - s * 6;
        if (r1 > r0) seg(kx + Math.cos(t) * r0, 79 + Math.sin(t) * r0, kx + Math.cos(t) * r1, 79 + Math.sin(t) * r1, K, 3);
      }
      ell(kx, 79, 18, 18, ball(kx, 79, 18, 18, 0, 0.55), 2.5);
      path(arc(kx, 79, 13, 13, 3.4, 4.7, 10), W, 3);
      path(arc(kx - 6, 77, 3, 2.5, Math.PI, TAU, 6), K, 1.5);
      path(arc(kx + 6, 77, 3, 2.5, Math.PI, TAU, 6), K, 1.5);
      path(arc(kx, 83, 4, 4, 0.3, Math.PI - 0.3, 8), K, 1.5);
    } else {
      const k = (s - 0.5) * 2;
      const bx = kx + 34 - k * 21, by = 79 - 6 * k;
      const lit = ball(kx, 79, 22, 22, 0, 0.6);
      shape(kx - 23, 56, kx + 23, 102, (x, y) => Math.hypot(x - kx, y - 79) <= 22 && Math.hypot(x - bx, y - by) > 19, lit, 2, W);
      for (const [ox, oy, r] of [[-13, -4, 3.5], [-8, 11, 4.5], [5, 15, 2.5]]) {
        if (Math.hypot(kx + ox - bx, 79 + oy - by) > 19 + r) {
          ell(kx + ox, 79 + oy, r, r, tone(0.45), 1);
        }
      }
    }
    twinkle(f, 2, 130, 40, 6);
    twinkle(f, 24, 26, 118, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dark_mode_moon_bar_mono;
},
function(){
const sleeping_red_fox_mono = (() => {
  // 丸まって眠る子キツネ　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function fur(cx, cy, base) {
    return (x, y) => {
      const u = (x - cx) / 56, v = (y - cy) / 42;
      const d = base + clamp(u * 0.35 + v * 0.55) * 0.5 - clamp(-u * 0.5 - v * 0.7) * 0.4;
      const tuft = ((x + Math.floor(y / 5) * 4) % 9 === 0 && y % 5 < 3);
      if (tuft) return d > 0.5 ? W : K;
      return bay(x, y) < d ? K : W;
    };
  }
  function scene(f, a) {
    const br = Math.sin(a);
    // 背中
    ell(82, 82 - br * 1.5, 57, 40 + br * 2.5, fur(82, 82, 0.48), 2.5);
    path(bez([47, 60 - br * 3], [66, 37 - br * 4], [112, 39 - br * 4], [130, 70 - br * 2]), W, 2);
    path(bez([104, 66 - br * 2], [126, 70], [132, 92], [118, 108]), K, 2);
    // 耳
    const ey = -br * 2;
    poly([[30, 84 + ey], [30, 44 + ey * 2], [55, 68 + ey]], fur(50, 60, 0.35), 2.5);
    poly([[34, 75 + ey], [34, 54 + ey * 2], [47, 68 + ey]], W, 2);
    poly([[30, 52 + ey * 2], [30, 44 + ey * 2], [37, 50 + ey * 2]], K, 1);
    poly([[60, 68 + ey], [84, 46 + ey * 2], [84, 83 + ey]], fur(60, 60, 0.45), 2.5);
    poly([[67, 68 + ey], [79, 56 + ey * 2], [79, 76 + ey]], tone(0.25), 2);
    poly([[77, 52 + ey * 2], [84, 46 + ey * 2], [84, 55 + ey * 2]], K, 1);
    // 顔
    const hy = -br * 0.8;
    ell(55, 87 + hy, 30, 26, fur(52, 80, 0.3), 2.5);
    poly([[25, 90 + hy], [37, 93 + hy], [48, 100 + hy], [56, 104 + hy], [64, 99 + hy], [79, 92 + hy], [81, 101 + hy], [68, 112 + hy], [50, 116 + hy], [34, 108 + hy], [22, 98 + hy]], W, 2);
    path(bez([37, 85 + hy], [40, 90 + hy], [47, 91 + hy], [50, 87 + hy]), K, 2.5);
    path(bez([63, 87 + hy], [66, 91 + hy], [73, 90 + hy], [76, 85 + hy]), K, 2.5);
    for (const [x, y, dx] of [[39, 89, -2], [44, 90, 0], [69, 90, 0], [74, 89, 2]]) seg(x, y + hy, x + dx, y + 3 + hy, K, 1);
    ell(55, 101 + hy, 5, 3.5, K, 0);
    put(53, 100 + hy, W);
    put(54, 100 + hy, W);
    path([[55, 104 + hy], [55, 107 + hy], [51, 109 + hy]], K, 1);
    seg(55, 107 + hy, 59, 109 + hy, K, 1);
    // 鼻先に巻いた尾
    bake("tail", () => {
      const tail = bez([124, 80], [152, 122], [106, 142], [62, 126], 26);
      const tail2 = bez([62, 126], [46, 123], [36, 121], [27, 112], 10);
      tube(tail.concat(tail2), 15, 12, fur(92, 112, 0.42), 2.5);
      tube(bez([46, 122], [36, 120], [29, 115], [22, 104], 10), 11.5, 3, W, 2.5);
    });
    path([[46, 111], [42, 117], [49, 120], [44, 127], [51, 130], [46, 134]], K, 1);
    path(bez([130, 103], [128, 122], [104, 128], [72, 123]), K, 1.5);
    path(bez([137, 98], [141, 113], [128, 127], [112, 131]), W, 2);
    // 寝息の Z
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 24) % 48) / 48;
      const s = 4 + t * 6;
      const x = 102 + t * 22 + Math.sin(t * TAU) * 3, y = 36 - t * 20;
      if (t > 0.05 && t < 0.92) path([[x, y], [x + s, y], [x, y + s], [x + s, y + s]], K, 2.5);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sleeping_red_fox_mono;
}
]);
