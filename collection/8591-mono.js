window.pixelBatch("8591-mono",[
function(){
const body_horse_frog_hoof_mono = (() => {
  // V字のクッションが刻まれた馬蹄裏　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  // 外形（蹄底を下から見た形）
  const rim0 = [].concat(
    bez([78, 12], [118, 12], [138, 50], [137, 82], 14), bez([137, 82], [136, 112], [124, 134], [104, 135], 10),
    bez([104, 135], [92, 135], [88, 118], [78, 118], 6), bez([78, 118], [68, 118], [64, 135], [52, 135], 6),
    bez([52, 135], [32, 134], [20, 112], [19, 82], 10), bez([19, 82], [18, 50], [38, 12], [78, 12], 14));
  const rim = rim0.map(p => [78 + (p[0] - 78) * 0.94, 77 + (p[1] - 75) * 0.94]);
  const shrink = (k, cy) => rim.map(p => [78 + (p[0] - 78) * k, cy + (p[1] - cy) * k]);
  function hoof() {
    // 蹄壁
    poly(rim, grad(30, 20, 130, 130, 0.62, 0.96), 2.6);
    for (let i = 0; i < 46; i++) {
      const an = Math.PI * 0.72 + i / 45 * Math.PI * 1.56;
      line(78 + Math.cos(an) * 52, 76 + Math.sin(an) * 57, 78 + Math.cos(an) * 57, 76 + Math.sin(an) * 62, "W", 1);
    }
    path(arc(78, 77, 55, 61, 3.35, 4.35), "W", 2.6);
    // 白線と蹄底
    poly(shrink(0.82, 80), "W", 2);
    poly(shrink(0.76, 80), ball(66, 66, 66, 72, 0.12, 0.72), 1.6);
    for (let i = 0; i < 230; i++) {
      const x = 32 + hash(i, 4) * 92, y = 28 + hash(9, i) * 92;
      const k = y * S + x;
      if (((x - 78) / 42) ** 2 + ((y - 76) / 50) ** 2 < 0.9) { dot(x, y, hash(i, i) > 0.45 ? 1 : 2); dot(x + 1, y, 1); }
    }
    // 蹄支と蹄叉溝
    poly([[42, 124], [53, 128], [76, 62], [78, 46], [80, 62], [103, 128], [114, 124], [92, 74], [78, 36], [64, 74]], "K", 0);
    line(48, 119, 72, 59, "W", 1.6);
    line(108, 119, 84, 59, "W", 1.6);
    // 蹄叉（V字クッション）
    const frog = [].concat([[78, 46]], bez([78, 46], [88, 68], [96, 92], [104, 122], 10), bez([104, 122], [96, 134], [86, 122], [78, 116], 8), bez([78, 116], [70, 122], [60, 134], [52, 122], 8), bez([52, 122], [60, 92], [68, 68], [78, 46], 10));
    poly(frog, (x, y) => clamp(Math.abs(x - 68) / 52 + (y - 46) / 400 - 0.04), 2.6);
    path(bez([78, 74], [78, 86], [78, 96], [78, 108], 6), "K", 4);
    poly([[78, 82], [72, 108], [78, 115], [84, 108]], "K", 0);
    path(bez([75, 60], [70, 78], [65, 98], [59, 117], 12), "W", 2.4);
    path(bez([81, 62], [87, 80], [91, 98], [97, 117], 12), "K", 1.6);
  }
  function scene(f, a) {
    // とん、と踏みしめる
    let y = 0;
    if (f >= 8 && f < 18) y = -Math.round(Math.sin((f - 8) / 10 * Math.PI / 2) * 6);
    else if (f >= 18 && f < 22) y = -6 + Math.round((f - 17) * 2.5);
    else if (f >= 22 && f < 25) y = 4;
    else if (f >= 25 && f < 32) y = Math.round(4 * (1 - (f - 25) / 7));
    bake("hoof", hoof, 0, y);
    if (f >= 22 && f < 38) {
      const t = (f - 22) / 16, w = Math.max(1, 3.6 - t * 3);
      for (const d of [-1, 1]) {
        path(arc(78, 92, 59 + t * 8, 56 + t * 4, d > 0 ? -0.15 : Math.PI - 0.55, d > 0 ? 0.55 : Math.PI + 0.15), "K", w);
        line(78 + d * (44 + t * 12), 135, 78 + d * (58 + t * 13), 139, "K", w);
        line(78 + d * (30 + t * 8), 137, 78 + d * (34 + t * 12), 141, "K", w);
        ell(78 + d * (50 + t * 18), 128 - Math.sin(t * Math.PI) * 9, 3 - t * 2, 3 - t * 2, 0.35, 1.4);
      }
      line(64, 139, 92, 139, "K", w);
    }
    twinkle(f, 40, 62, 90, 7);
    twinkle(f, 2, 38, 45, 7);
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
return body_horse_frog_hoof_mono;
},
function(){
const play_sand_bottle_funnel_mono = (() => {
  // 色砂を層にして詰める縁日の砂瓶遊び　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  // 星形の小瓶
  const star = (r, k) => {
    const p = [], cx = 78, cy = 101;
    for (let i = 0; i < 10; i++) {
      const an = -Math.PI / 2 + i / 10 * TAU, d = i % 2 ? r * k : r;
      p.push([cx + Math.cos(an) * d, cy + Math.sin(an) * d]);
    }
    return p;
  };
  const outer = star(50, 0.6), inner = star(45, 0.6);
  function within(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  let cells = null;
  function bottle() {
    rrect(69, 47, 19, 14, 2, "W", 2.4);
    poly(outer, "W", 2.4);
    rrect(66, 46, 25, 6, 3, tubeX(66, 90, 0.05, 0.6), 2);
  }
  function funnel() {
    poly([[45, 14], [111, 14], [84, 37], [83, 48], [73, 48], [72, 37]], tubeX(45, 111, 0.05, 0.75), 2.4);
    ell(78, 14, 33, 7, "W", 2);
    ell(78, 14, 28, 4.6, 0.55, 1.4);
    for (let i = 0; i < 60; i++) {
      const x = 54 + hash(i, 1) * 48, y = 11 + hash(1, i) * 6;
      if (((x - 78) / 27) ** 2 + ((y - 14) / 4.4) ** 2 < 1) dot(x, y, hash(i, i) > 0.5 ? 1 : 2);
    }
    line(55, 20, 73, 36, "W", 2);
  }
  // 層ごとの砂模様（黒・白・格子・粒・斜線）
  function sandTone(band, x, y) {
    switch (((band % 5) + 5) % 5) {
      case 0: return hash(x, y) > 0.86 ? 2 : 1;
      case 1: return hash(x, y) > 0.9 ? 1 : 2;
      case 2: return (x + y) % 2 ? 1 : 2;
      case 3: return (x + y) % 5 < 2 ? 1 : 2;
      default: return (x % 4 === 0 && y % 3 === 0) || (x % 4 === 2 && y % 3 === 1) ? 2 : (hash(y, x) > 0.5 ? 1 : 2);
    }
  }
  function scene(f, a) {
    if (!cells) {
      cells = [];
      for (let y = 56; y <= 148; y++) for (let x = 30; x <= 126; x++) if (within(inner, x, y)) cells.push([x, y]);
    }
    bake("bottle", bottle);
    // 砂の層。最後の4コマで締まって元の高さへ戻る
    const grow = f < 40 ? f / 40 : (48 - f) / 8;
    const top = 100 - Math.round(grow * 17);
    for (const [x, y] of cells) {
      const heap = Math.max(0, 8 - Math.abs(x - 78) * 0.34);
      const surf = top - heap + Math.sin(x * 0.3 + a * 4) * 1.2;
      if (y < surf) continue;
      const wave = Math.sin(x * 0.17 + 1) * 3.4;
      let band, edge;
      if (y + wave >= 100) { const v = y + wave - 100; band = Math.floor(v / 9); edge = v % 9 < 1.1; }
      else { const v = y - surf; band = v < 9 ? 3 : 2; edge = Math.abs(v - 9) < 0.8; }
      g[y * S + x] = y - surf < 1.6 || edge ? 1 : sandTone(band, x, y);
    }
    path(outer.concat([outer[0]]), "K", 3.4);
    // ガラスの反射
    line(73, 68, 64, 86, "W", 2);
    line(54, 90, 40, 91, "W", 2);
    line(58, 117, 54, 132, "W", 2.4);
    line(101, 91, 113, 90, "W", 1.6);
    // 流れ落ちる砂
    const end = top - 9;
    path([[78, 48], [78, end]], "K", 5);
    for (let y = 49; y < end; y++) {
      const w = Math.round(Math.sin(y * 0.6 - a * 12));
      dot(78 + w, y, 2);
      if ((y - f * 3 + 300) % 7 < 2) dot(77, y, 2);
    }
    for (let i = 0; i < 6; i++) {
      const t = ((f * 3 + i * 4) % 24) / 24, d = i % 2 ? 1 : -1;
      beads([[78 + d * (3 + t * 12), end - Math.sin(t * Math.PI) * 8 + t * 6, 1]], 1);
    }
    bake("funnel", funnel);
    twinkle(f, 5, 56, 87, 6);
    twinkle(f, 21, 113, 40, 8);
    twinkle(f, 37, 38, 56, 7);
    twinkle(f, 29, 105, 122, 5);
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
return play_sand_bottle_funnel_mono;
},
function(){
const appl_electric_oil_press_mono = (() => {
  // 種子から油を搾る卓上の電動搾油機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function body() {
    ell(78, 140, 68, 5, 0.5, 0);
    for (const x of [20, 78]) rrect(x, 133, 13, 8, 3, 0.85, 2);
    // 本体
    rrect(12, 68, 87, 68, 10, grad(14, 70, 96, 136, 0.08, 0.58), 2.4);
    rrect(12, 68, 87, 11, 5, tubeY(68, 79, 0, 0.5), 2);
    line(19, 84, 19, 126, "W", 2);
    rrect(25, 87, 50, 22, 4, "K", 1.6);
    for (let i = 0; i < 5; i++) line(17 + 80, 92 + i * 7, 92, 92 + i * 7, "K", 2);
    ell(33, 122, 8, 8, ball(31, 120, 10, 10, 0, 0.8), 2);
    line(33, 122, 37, 117, "K", 2);
    ell(53, 123, 4.5, 4.5, "K", 1.4); ell(53, 122, 2, 2, "W", 0);
    ell(68, 123, 4.5, 4.5, 0.4, 1.4);
    for (let i = 0; i < 6; i++) line(81, 113 + i * 3.6, 91, 113 + i * 3.6, "K", 1.6);
    // 搾り筒
    rect(97, 80, 9, 32, tubeY(80, 112, 0.1, 0.85), 2);
    rect(106, 84, 34, 23, tubeY(84, 107, 0, 0.9), 2.4);
    for (let i = 0; i < 6; i++) line(111 + i * 5, 85, 109 + i * 5, 106, "K", 2);
    line(108, 89, 137, 89, "W", 2);
    rrect(138, 86, 9, 19, 3, tubeY(86, 105, 0.1, 0.9), 2);
    // 排油口
    poly([[111, 108], [125, 108], [121, 116], [115, 116]], tubeX(111, 125, 0.1, 0.8), 2);
    // じょうご
    poly([[40, 56], [70, 56], [67, 68], [43, 68]], tubeX(40, 70, 0, 0.7), 2);
    poly([[18, 25], [92, 25], [66, 57], [44, 57]], tubeX(18, 92, 0, 0.62), 2.4);
    ell(55, 25, 37, 7, "W", 2);
    ell(55, 26, 32, 4.6, 0.6, 1.4);
    line(30, 33, 45, 50, "W", 2.4);
  }
  function seed(x, y, an) {
    ell(x, y, 4.2, 2.6, "K", 1.4, an);
    dot(x - 1, y - 1, 2); dot(x, y - 1, 2);
  }
  function bottle() {
    rrect(108, 119, 25, 23, 6, "W", 2.2);
    rrect(113, 114, 15, 8, 2, "W", 2);
    line(112, 114, 129, 114, "K", 3);
  }
  function scene(f, a) {
    bake("body", body);
    // 表示窓の搾油レベル
    for (let i = 0; i < 6; i++) {
      const h = 5 + Math.round((Math.sin(a * 4 + i * 1.1) + 1) * 5);
      rect(30 + i * 7, 105 - h, 5, h, "W", 0);
    }
    // ローラー
    for (let k = 0; k < 3; k++) {
      const x = 108 + ((f + k * 8) % 24) * 1.2;
      line(x + 2, 93, x, 104, "W", 1.6);
    }
    // じょうごの種と落ちる種
    for (const [x, y, an] of [[34, 22, 0.3], [45, 19, -0.5], [57, 22, 0.8], [68, 18, -0.2], [77, 23, 0.4], [51, 25, 0]])
      seed(x, y + Math.round(Math.sin(a * 6 + x) * 0.8), an);
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 12) % 24) / 24;
      seed(48 + k * 14 + Math.sin(t * TAU) * 2, 5 + t * 16 + 4, t * 5);
    }
    // 受け瓶と油
    bake("bottle", bottle);
    const level = 133 - Math.round(Math.sin(f / 48 * Math.PI) * 4);
    rrect(111, level, 20, 140 - level, 3, (x, y) => (y < level + 2 ? 1 : ((x + y * 2) % 4 === 0 ? 0.9 : 0.12)), 1);
    line(113, 123, 113, 137, "W", 2);
    const t = f % 16;
    if (t < 8) {
      const r = 1.4 + t * 0.28;
      ell(118, 118 + r * 0.5, r, r * 1.2, "K", 0);
    } else {
      const y = 120 + (t - 8) * (t - 8) * 0.3;
      if (y < level - 1) { ell(118, y, 2.6, 3.6, "K", 0); dot(117, y - 1, 2); }
      else line(111 + (15 - t), level - 2, 125 - (15 - t), level - 2, "K", 1);
    }
    twinkle(f, 3, 135, 88, 7);
    twinkle(f, 20, 83, 30, 7);
    twinkle(f, 36, 29, 119, 6);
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
return appl_electric_oil_press_mono;
},
function(){
const stat_book_corner_protectors_mono = (() => {
  // 手帳の角を飾る金色の金属コーナー金具　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function book() {
    // 小口と背表紙下の紙
    rrect(33, 26, 101, 117, 6, "W", 2.4);
    for (let y = 34; y < 138; y += 3) line(122, y, 132, y, "K", 1);
    for (let x = 40; x < 126; x += 3) line(x, 132, x, 140, "K", 1);
    // 表紙（藍）
    rrect(24, 17, 100, 115, 7, grad(24, 17, 124, 132, 0.5, 0.86), 2.4);
    rect(24, 18, 14, 113, tubeX(24, 38, 0.45, 0.95), 1.6);
    for (const y of [36, 58, 90, 112]) { rect(23, y, 16, 4, 0.2, 1.4); }
    for (let i = 0; i < 340; i++) {
      const x = 42 + hash(i, 3) * 78, y = 21 + hash(5, i) * 107;
      dot(x, y, i % 3 ? 1 : 2);
    }
    line(44, 21, 116, 21, "W", 1);
    // 題簽
    rrect(55, 53, 52, 34, 3, "W", 2);
    rect(59, 57, 44, 26, "W", 1);
    line(65, 65, 97, 65, "K", 2); line(68, 71, 94, 71, "K", 1); line(68, 76, 88, 76, "K", 1);
    for (const x of [59, 102]) for (const y of [57, 82]) ell(x, y, 2, 2, "K", 0);
    // しおり
    poly([[92, 130], [101, 130], [101, 144], [96.5, 140], [92, 144]], 0.35, 2);
  }
  // 唐草彫りの三角角金具。(x,y)=角、sx,sy=内向き
  function corner(x, y, sx, sy) {
    const P = (u, v) => [x + u * sx, y + v * sy];
    poly([P(-3, -3), P(40, -3), P(40, 4), P(4, 40), P(-3, 40)], (X, Y) => {
      const u = (X - x) * sx, v = (Y - y) * sy;
      return clamp(0.02 + (u + v) / 80 + (sx + sy < 0 ? 0.14 : 0));
    }, 2.4);
    path([P(1, 1), P(34, 1), P(1, 34), P(1, 1)], "K", 1.6);
    path([P(36, 5), P(5, 36)], "K", 1);
    for (const [cu, cv, d] of [[10, 10, 1], [22, 6, -1], [6, 22, 1]]) {
      const p = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, an = d * t * 7.5 + 0.8, r = (cu === 10 ? 6 : 4) * (1 - t * 0.75);
        p.push(P(cu + Math.cos(an) * r, cv + Math.sin(an) * r));
      }
      path(p, "K", 1.4);
    }
    const [rx, ry] = P(3, 3);
    ell(rx, ry, 2.6, 2.6, "W", 1.6);
  }
  function scene(f, a) {
    bake("book", book);
    let k = 0;
    if (f >= 18 && f < 26) k = (1 - Math.cos((f - 18) / 8 * Math.PI)) / 2;
    else if (f >= 26 && f < 34) k = 1;
    else if (f >= 34 && f < 41) k = 1 - ((f - 34) / 7) ** 2;
    const d = Math.round(k * 7) - (f === 41 ? 1 : 0);
    bake("c0", () => corner(24, 17, 1, 1), -d, -Math.min(d, 4));
    bake("c1", () => corner(123, 17, -1, 1), d, -Math.min(d, 4));
    bake("c2", () => corner(24, 131, 1, -1), -d, d);
    bake("c3", () => corner(123, 131, -1, -1), d, d);
    if (f >= 41 && f < 47) {
      const t = f - 41;
      for (const [x, y, sx, sy] of [[24, 17, -1, -1], [123, 17, 1, -1], [24, 131, -1, 1], [123, 131, 1, 1]]) {
        const r = 3 + t * 0.7;
        line(x + sx * r, y + sy * r, x + sx * (r + 4), y + sy * (r + 4), "K", 2.4);
      }
    }
    twinkle(f, 42, 33, 26, 8);
    twinkle(f, 45, 114, 26, 8);
    twinkle(f, 0, 114, 122, 8);
    twinkle(f, 3, 33, 122, 8);
    twinkle(f, 12, 80, 107, 6);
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
return stat_book_corner_protectors_mono;
},
function(){
const furn_japanese_tea_cabinet_mono = (() => {
  // 透かし彫りの引き戸が付く和風の茶箪笥　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  // 欅の木目
  const keyaki = (base) => (x, y) => {
    const w = y + Math.sin(x * 0.055 + Math.floor(y / 17)) * 5 + Math.sin(x * 0.17) * 1.4;
    const v = ((w % 7) + 7) % 7;
    return v < 1.1 ? Math.min(1, base + 0.32) : v < 2.2 ? base - 0.2 : base;
  };
  function cabinet() {
    for (const x of [17, 125]) poly([[x, 130], [x + 15, 130], [x + 13, 144], [x + 2, 144]], tubeX(x, x + 15, 0.35, 0.95), 2);
    poly([[36, 131], [120, 131], [112, 137], [44, 137]], 0.85, 1.6);
    rect(15, 24, 127, 108, keyaki(0.68), 2.4);
    // 天板
    rrect(11, 14, 135, 11, 3, keyaki(0.35), 2.4);
    line(15, 17, 141, 17, "W", 1);
    // 上段の開口
    rect(22, 31, 114, 47, "K", 1);
    // 丸窓の飾り棚
    rect(24, 33, 51, 43, keyaki(0.5), 1.4);
    ell(49, 54, 19, 19, "K", 2);
    ell(49, 54, 17, 17, "W", 0);
    for (const dx of [-9, 0, 9]) line(49 + dx, 37, 49 + dx, 71, "K", 2);
    for (const dy of [-8, 5]) line(32, 54 + dy, 66, 54 + dy, "K", 2);
    ring(49, 54, 19, 19, 2.6, keyaki(0.45), 1.4);
    // 下段：引き戸と引き出し
    for (const x of [22, 60]) {
      rect(x, 85, 36, 41, keyaki(0.4), 2);
      rect(x + 4, 89, 28, 33, keyaki(0.62), 1.4);
      line(x + 5, 90, x + 30, 90, "W", 1);
      for (let i = 1; i < 4; i++) line(x + 4 + i * 7, 90, x + 4 + i * 7, 121, "K", 2);
    }
    for (const x of [52, 66]) { ell(x, 106, 2.6, 4, "K", 1); dot(x - 1, 104, 2); }
    for (let i = 0; i < 3; i++) {
      const y = 85 + i * 14;
      rect(100, y, 36, 13, keyaki(0.42), 2);
      line(102, y + 2, 133, y + 2, "W", 1);
      ring(118, y + 7, 5, 3.6, 1.4, "W", 1);
    }
  }
  function alcove() {
    // 引き戸の奥
    rect(79, 33, 55, 43, grad(106, 33, 106, 76, 0.92, 0.55), 1.4);
    rect(79, 69, 55, 7, keyaki(0.25), 1);
    // 茶碗
    poly([].concat([[109, 52], [131, 52]], bez([131, 52], [130, 66], [126, 68], [124, 69], 8), [[116, 69]], bez([116, 69], [110, 66], [109, 60], [109, 52], 8)), tubeX(109, 131, 0, 0.55), 2);
    ell(120, 52, 11, 3, "W", 1.6);
    ell(120, 53, 8, 1.6, 0.55, 0);
    path(bez([111, 60], [116, 57], [122, 64], [129, 59], 10), "K", 1.6);
    rect(116, 69, 9, 3, "W", 1.4);
    // 茶筒
    rrect(86, 54, 13, 17, 3, tubeX(86, 99, 0.15, 0.85), 2);
    rect(86, 57, 13, 3, "W", 1);
  }
  function door() {
    rect(79, 33, 29, 43, keyaki(0.45), 1.8);
    rect(83, 37, 21, 35, "W", 1.4);
    for (let i = 1; i < 3; i++) line(83 + i * 7, 37, 83 + i * 7, 71, "K", 2);
    for (let i = 1; i < 4; i++) line(83, 37 + i * 9, 103, 37 + i * 9, "K", 2);
    ell(105, 55, 1.4, 4, "W", 1);
  }
  function scene(f, a) {
    bake("cab", cabinet);
    bake("alcove", alcove);
    let k = 0;
    if (f >= 8 && f < 20) k = (1 - Math.cos((f - 8) / 12 * Math.PI)) / 2;
    else if (f >= 20 && f < 34) k = 1;
    else if (f >= 34 && f < 46) k = (1 + Math.cos((f - 34) / 12 * Math.PI)) / 2;
    // 戸は左の丸窓の裏へ（右側の茶碗が覗く）
    const dx = Math.round(26 * (1 - k));
    bake("door", door, dx, 0);
    line(78, 32, 78, 77, "K", 4);
    line(23, 78, 135, 78, "K", 3);
    line(23, 80, 135, 80, "W", 1);
    if (f >= 18 && f < 38) steam(120, 48, 15, f, 1);
    twinkle(f, 22, 128, 55, 6);
    twinkle(f, 4, 30, 19, 7);
    twinkle(f, 30, 136, 92, 6);
    twinkle(f, 42, 49, 45, 5);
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
return furn_japanese_tea_cabinet_mono;
},
function(){
const dev_studio_monitor_speaker_mono = (() => {
  // 黄色い振動板が映える音楽制作モニター箱　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function box() {
    ell(80, 143, 46, 4, 0.5, 0);
    poly([[37, 13], [103, 13], [120, 23], [54, 23]], grad(37, 13, 120, 23, 0.3, 0.6), 2.4);
    poly([[103, 13], [120, 23], [120, 143], [103, 135]], grad(103, 40, 120, 140, 0.62, 0.95), 2.4);
    rect(37, 14, 67, 128, (x, y) => (hash(x, y) > 0.94 ? 0.6 : 0.93), 2.4);
    line(39, 17, 39, 138, "W", 1);
    line(40, 16, 101, 16, "W", 1);
    line(106, 19, 117, 26, "W", 1);
    for (const [x, y] of [[43, 20], [97, 20], [43, 135], [97, 135]]) {
      ell(x, y, 3, 3, "W", 1); line(x - 2, y - 2, x + 2, y + 2, "K", 1);
    }
    // 高音ドーム
    ell(70, 37, 17, 17, ball(68, 34, 20, 20, 0.05, 0.6), 2);
    ell(70, 37, 12, 12, "K", 0);
    ell(70, 37, 8.5, 8.5, ball(67, 34, 10, 10, 0.05, 0.95), 1);
    ell(67, 34, 2, 2, "W", 0);
    // 低音の外枠
    ell(70, 92, 31, 31, ball(62, 84, 46, 46, 0, 0.7), 2.4);
    for (let i = 0; i < 6; i++) {
      const an = i / 6 * TAU + 0.52;
      ell(70 + Math.cos(an) * 28, 92 + Math.sin(an) * 28, 1.4, 1.4, "K", 0);
    }
    // 下部
    rrect(52, 128, 30, 7, 3, "K", 1);
    line(56, 131, 76, 131, 0.5, 1);
    ell(92, 131, 3, 3, "W", 1);
  }
  function scene(f, a) {
    bake("box", box);
    const beat = f % 12, p = beat < 3 ? beat / 2 : Math.max(0, 1 - (beat - 2) / 6);
    const R = 23.5 + p * 2;
    ell(70, 92, R, R, "K", 0);
    ell(70, 92, R - 2.4, R - 2.4, ball(78, 100, R * 1.5, R * 1.5, 0, 0.42), 0);
    ring(70, 92, R * 0.72, R * 0.72, 1.6, "K", 0);
    path(arc(70, 92, R * 0.83, R * 0.83, 3.4, 4.5), "W", 2.4);
    path(arc(70, 92, R * 0.58, R * 0.58, 0.2, 1.4), "K", 2);
    const r = 9 + p * 1.5;
    ell(70, 92 - p, r, r, ball(67, 89 - p, r * 1.2, r * 1.2, 0, 0.85), 1.6);
    ell(67, 88 - p, 2.4, 2.4, "W", 0);
    // 音波の弧
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 12) % 24) / 24;
      const d = t * 14, w = Math.max(1, 3.4 - t * 2.4);
      path(arc(70, 92, 57 + d, 44 + d, -0.45, 0.45), "K", w);
      path(arc(70, 92, 41 + d, 44 + d, Math.PI - 0.45, Math.PI + 0.45), "K", w);
    }
    // 電源ランプ
    if (f % 24 < 18) { ell(92, 131, 1.4, 1.4, "K", 0); }
    // 浮かぶ音符
    for (const [x, at] of [[20, 0], [135, 24]]) {
      const t = ((f + at) % 48) / 48, y = 54 - t * 34, nx = x + Math.sin(t * TAU * 1.5) * 4;
      if (t < 0.9) {
        ell(nx, y, 4, 3, "K", 0, -0.4);
        line(nx + 3, y, nx + 3, y - 13, "K", 2);
        line(nx + 4, y - 13, nx + 8, y - 8, "K", 2.4);
      }
    }
    twinkle(f, 10, 101, 28, 6);
    twinkle(f, 30, 50, 130, 5);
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
return dev_studio_monitor_speaker_mono;
},
function(){
const street_railway_token_hoop_mono = (() => {
  // 駅ホームに立つ列車のタブレット受け支柱　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function post() {
    // ホームの床
    poly([[19, 130], [137, 130], [142, 138], [14, 138]], grad(19, 130, 137, 138, 0.05, 0.45), 2);
    rect(14, 138, 129, 6, 0.72, 2);
    line(16, 140, 141, 140, "W", 2);
    for (let x = 22; x < 140; x += 17) line(x, 141, x, 143, "W", 1);
    for (let i = 0; i < 50; i++) dot(18 + hash(i, 1) * 120, 132 + hash(1, i) * 5, 1);
    // 支柱（緑）
    rect(35, 24, 13, 109, tubeX(35, 48, 0.2, 0.92), 2.4);
    rrect(28, 122, 27, 12, 3, tubeX(28, 55, 0.2, 0.92), 2);
    rect(32, 116, 19, 6, tubeX(32, 51, 0.1, 0.8), 1.6);
    for (const y of [46, 92]) rect(33, y, 17, 5, tubeX(33, 50, 0, 0.7), 1.6);
    ell(41, 19, 9, 9, ball(39, 17, 10, 10, 0, 0.85), 2.4);
    // 腕木と斜材
    cap(46, 66, 91, 33, 3.4, 3.4, 0.55, 2);
    rect(47, 29, 76, 9, tubeY(29, 38, 0.2, 0.9), 2.4);
    ell(124, 33, 5, 5, ball(123, 31, 6, 6, 0, 0.8), 2);
    path([[105, 38], [105, 43], [101, 46]], "K", 3);
    for (const x of [54, 96]) ell(x, 33, 1.6, 1.6, "W", 1);
    // 駅の札
    rrect(15, 56, 30, 34, 3, "W", 2.2);
    rect(17, 60, 22, 6, "K", 0);
    line(18, 72, 37, 72, "K", 2); line(18, 77, 34, 77, "K", 1); line(18, 83, 37, 83, "K", 1);
  }
  function hoop(an) {
    const c = Math.cos(an), s = Math.sin(an);
    const P = (u, v) => [105 + u * c - v * s, 44 + u * s + v * c];
    const [hx, hy] = P(0, 30);
    // 真鍮の輪
    ring(hx, hy, 29, 29, 9, (x, y) => {
      const d = Math.hypot(x - hx, y - hy), l = ((x - hx) + (y - hy)) / d;
      if (d > 26.4) return 0.75;
      return clamp(0.3 + l * 0.3 - (Math.abs(d - 23.5) < 1 ? 0.3 : 0));
    }, 2.2);
    path(arc(hx, hy, 24.5, 24.5, 3.3 + an, 4.6 + an), "W", 2.4);
    // 革の吊り手
    cap(...P(0, -2), ...P(0, 7), 4, 5, 0.75, 1.8);
    // 革袋
    const bag = [P(-12, 52), P(12, 52), P(17, 80), P(11, 86), P(-11, 86), P(-17, 80)];
    poly(bag, grad(...P(-16, 52), ...P(14, 86), 0.45, 0.92), 2.4);
    poly([P(-13, 52), P(13, 52), P(12, 63), P(0, 70), P(-12, 63)], grad(...P(-12, 52), ...P(12, 68), 0.2, 0.65), 2);
    path([P(-10, 55), P(-9, 61), P(0, 66), P(9, 61), P(10, 55)], hatch(1, 1, 4, 2, "W", "K"), 1);
    const [bx, by] = P(0, 67);
    ell(bx, by, 3.4, 3.4, "W", 1.6);
    path([P(-10, 79), P(0, 82), P(10, 79)], "W", 1);
    cap(...P(0, 46), ...P(0, 56), 3.4, 3.4, "W", 1.6);
  }
  function scene(f, a) {
    bake("post", post);
    const an = Math.sin(a * 2) * 0.12;
    hoop(an);
    // 風
    for (const [y, at, w] of [[56, 0, 16], [103, 20, 12], [17, 30, 18]]) {
      const t = (f + at) % 48;
      if (t < 30) {
        const x = 56 + t * 2.4;
        const p = [];
        for (let i = 0; i <= 8; i++) p.push([Math.min(148, x + i * w / 8), y + Math.sin(i * 0.8 + t * 0.4) * 2.4]);
        if (y !== 56 || x < 60 || x > 130) path(p, "K", 1.6);
      }
    }
    twinkle(f, 6, 126, 62, 8);
    twinkle(f, 24, 38, 17, 7);
    twinkle(f, 38, 87, 88, 7);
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
return street_railway_token_hoop_mono;
},
function(){
const sci_euler_disk_spin_mono = (() => {
  // 回転しながら金属音を響かせるオイラー円盤　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function mirror() {
    // 凹面ガラス盤
    ell(78, 122, 66, 23, grad(20, 108, 136, 144, 0.3, 0.92), 2.4);
    ell(78, 115, 66, 23, grad(20, 96, 136, 138, 0, 0.5), 2.4);
    ell(78, 115, 58, 18, "K", 0);
    ell(78, 115, 56, 17, grad(78, 98, 78, 132, 0.75, 0.08), 0);
    for (const k of [0.74, 0.5]) ring(78, 115, 56 * k, 17 * k, 1.2, hatch(1, 0, 6, 4), 0);
    path(arc(78, 115, 62, 20.5, 0.4, 1.4), "W", 2);
    path(arc(78, 115, 62, 20.5, 2.3, 2.8), "W", 2);
  }
  function scene(f, a) {
    bake("mirror", mirror);
    const p = a * 3;
    const tx = Math.cos(p), ty = Math.sin(p);
    const ang = -0.22 + tx * 0.17, rx = 54, ry = 27 + ty * 5, cy = 76 + ty * 3, cx = 78 + tx * 3;
    // 接地点の影
    ell(78 + tx * 25, 118 + ty * 5, 27, 6, 0.85, 0);
    const th = 13;
    // 側面（厚み）
    const c = Math.cos(ang), s = Math.sin(ang);
    // 重ねた楕円をまとめて1回で塗る
    const ex = rx + 0.3, ey = ry + 0.3, tube = tubeX(cx - rx, cx + rx, 0, 0.85), R = rx + 1;
    area(cx - R, cy - 40, cx + R, cy + th + 40, (x, y) => {
      for (let k = th; k >= 1; k -= 4) {
        const u = ((x - cx) * c + (y - cy - k) * s) / ex, v = ((y - cy - k) * c - (x - cx) * s) / ey;
        if (u * u + v * v <= 1) return true;
      }
      return false;
    }, (x, y) => {
      const u = ((x - cx) * c + (y - cy - 6) * s) / rx, v = ((y - cy - 6) * c - (x - cx) * s) / ry;
      return u * u + v * v < 0.94 ? tube(x, y) : "K";
    }, 2.4);
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * TAU - a * 2;
      if (Math.sin(t) < 0.05) continue;
      const u = Math.cos(t) * rx, v = Math.sin(t) * ry, x = cx + u * c - v * s, y = cy + u * s + v * c;
      line(x, y + 3, x, y + th - 3, "K", 1.4);
    }
    ell(cx, cy, rx, ry, "W", 2.2, ang);
    ell(cx, cy, rx - 4, ry - 3, "K", 0, ang);
    // 虹色ホログラム：扇ごとに違う網目が回る
    area(cx - 58, cy - 42, cx + 58, cy + 42, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx - 5.4), v = ((y - cy) * c - (x - cx) * s) / (ry - 4.2);
      return u * u + v * v <= 1;
    }, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx - 5.4), v = ((y - cy) * c - (x - cx) * s) / (ry - 4.2);
      const d = Math.hypot(u, v);
      if (d < 0.2) return d < 0.09 ? "K" : "W";
      const w = ((Math.atan2(v, u) + d * 2.4 - a * 3) / TAU * 12 + 600) % 6;
      switch (w | 0) {
        case 0: return "W";
        case 1: return (x + y) % 4 === 0 ? "K" : "W";
        case 2: return 0.55;
        case 3: return (x - y + 200) % 3 === 0 ? "W" : "K";
        case 4: return 0.82;
        default: return y % 3 === 0 && x % 2 === 0 ? "K" : "W";
      }
    }, 0);
    path(arc(cx, cy, rx - 2, ry - 1.5, 3.5, 4.4).map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]), "K", 1);
    // 回転の風切り線
    for (let k = 0; k < 2; k++) {
      const off = ((f + k * 8) % 16) / 16 * 0.5;
      path(arc(78, 72, 66, 46, 3.3 + off, 3.75 + off), "K", 2.4);
      path(arc(78, 72, 66, 46, -0.65 + off, -0.2 + off), "K", 2.4);
      path(arc(78, 72, 58, 39, 3.55 + off, 3.8 + off), "K", 1.4);
    }
    twinkle(f, 0, cx - 36, cy - 8, 8);
    twinkle(f, 16, 118, 56, 7);
    twinkle(f, 32, 36, 122, 6);
    twinkle(f, 8, 78, 26, 6);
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
return sci_euler_disk_spin_mono;
},
function(){
const terr_glacial_esker_ridge_mono = (() => {
  // 氷河下の川が残した蛇行する砂利の細尾根　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  // 尾根の中心線（奥→手前にかけて太る）
  const spine = [].concat(
    bez([92, 51], [70, 58], [52, 66], [66, 76], 16),
    bez([66, 76], [82, 86], [112, 84], [108, 97], 16).slice(1),
    bez([108, 97], [104, 110], [48, 104], [68, 128], 20).slice(1));
  const width = i => 4 + 19 * Math.pow(i / (spine.length - 1), 1.25);
  function diorama() {
    // 雪山
    const peaks = [[25, 50], [25, 38], [38, 23], [50, 37], [66, 12], [83, 36], [98, 20], [112, 34], [120, 27], [131, 40], [131, 50]];
    poly(peaks, grad(30, 14, 120, 50, 0.05, 0.6), 2.2);
    for (const [x, y] of [[38, 23], [66, 12], [98, 20], [120, 27]]) {
      poly([[x, y + 1], [x + 9, y + 12], [x + 4, y + 10], [x + 1, y + 16], [x - 3, y + 10], [x - 8, y + 12]], "W", 1);
      line(x + 1, y + 3, x + 11, y + 20, "K", 1);
    }
    // 土の断面
    poly([[12, 126], [144, 126], [141, 143], [15, 143]], 0.66, 2.4);
    path([[14, 132], [40, 134], [78, 131], [112, 135], [142, 132]], "W", 1.6);
    path([[15, 138], [50, 137], [90, 140], [141, 137]], "K", 3);
    for (let i = 0; i < 26; i++) ell(19 + hash(i, 6) * 118, 131 + hash(6, i) * 9, 2, 1.4, i % 2 ? "W" : "K", 0);
    // 草原
    poly([[27, 49], [129, 49], [144, 127], [12, 127]], grad(78, 49, 78, 127, 0.42, 0.22), 2.4);
    for (let i = 0; i < 190; i++) {
      const y = 53 + hash(i, 2) * 73, half = 51 + (y - 49) * 0.19 - 4;
      const x = 78 + (hash(2, i) * 2 - 1) * half;
      path([[x - 2, y - 2], [x, y], [x + 2, y - 3]], i % 4 ? "K" : "W", 1);
    }
    // 砂利の尾根
    for (let i = 0; i < spine.length; i++) {
      const [x, y] = spine[i], w = width(i);
      ell(x + 2, y + 3, w * 0.62 + 1, w * 0.36 + 1, "K", 0);
    }
    for (let i = 0; i < spine.length; i++) {
      const [x, y] = spine[i], w = width(i);
      ell(x, y, w * 0.56 + 1.6, w * 0.32 + 1.4, "K", 0);
    }
    for (let i = 0; i < spine.length; i++) {
      const [x, y] = spine[i], w = width(i);
      ell(x, y, w * 0.56, w * 0.32, 0.55, 0);
      ell(x - w * 0.15, y - w * 0.16, w * 0.36, w * 0.18, 0.2, 0);
    }
    for (let i = 3; i < spine.length; i += 1) {
      const [x, y] = spine[i], w = width(i);
      for (let k = 0; k < 2; k++) {
        const px = x + (hash(i, k) - 0.5) * w * 0.9, py = y + (hash(k, i) - 0.35) * w * 0.4;
        if (w > 9 && hash(i + 7, k) > 0.62) { ell(px, py, 2.2, 1.6, "W", 1); }
        else { dot(px, py, 1); dot(px + 1, py, 1); dot(px, py - 1, 2); }
      }
    }
    path(spine.slice(2).map((p, i) => [p[0] - 1, p[1] - width(i + 2) * 0.24]), "W", 2);
    // 迷子石と池
    for (const [x, y, r] of [[28, 98, 6], [128, 74, 5], [132, 114, 7], [24, 119, 4], [44, 60, 3.4]]) {
      ell(x + 2, y + r * 0.6, r + 1, r * 0.4, "K", 0);
      ell(x, y, r, r * 0.78, ball(x - 1, y - 1, r * 1.2, r, 0, 0.85), 1.8);
    }
    ell(38, 80, 12, 4.6, "W", 2);
    ell(39, 81, 10, 3, hatch(0, 1, 3, 1), 0);
  }
  function scene(f, a) {
    bake("land", diorama);
    // 尾根の草が風に揺れる
    for (let i = 4; i < spine.length - 2; i += 4) {
      const [x, y] = spine[i], w = width(i), sw = Math.round(Math.sin(a * 3 - i * 0.35) * 2.6);
      const by = y - w * 0.2, h = 4 + w * 0.28;
      for (const d of [-1, 0, 1]) {
        path([[x + d * 2.4, by], [x + d * 3.4 + sw * 0.5, by - h * 0.6], [x + d * 4.4 + sw, by - h + Math.abs(d) * 2]], "K", 2.4);
      }
      line(x, by - 1, x + sw * 0.5, by - h * 0.6, "W", 1);
    }
    // 朝の光が斜面を流れる
    const band = ((f * 4) % 192) + 40;
    for (let i = 0; i < spine.length; i++) {
      const [x, y] = spine[i], w = width(i);
      if (Math.abs(x + y - band) < 5) line(x - w * 0.32, y + w * 0.02, x + w * 0.06, y - w * 0.2, "W", 2);
    }
    // 雲
    for (const [y, at, k] of [[18, 0, 1], [31, 24, 0.7]]) {
      const x = 22 + ((f + at) % 48) / 48 * 24 + (k < 1 ? 80 : 0);
      ell(x, y, 9 * k, 4 * k, "W", 1.6); ell(x + 8 * k, y - 2, 7 * k, 5 * k, "W", 1.6); ell(x + 4 * k, y + 1, 10 * k, 3 * k, "W", 0);
    }
    twinkle(f, 10, 66, 16, 7);
    twinkle(f, 26, 39, 80, 6);
    twinkle(f, 38, 98, 24, 5);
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
return terr_glacial_esker_ridge_mono;
},
function(){
const bg_pottery_kiln_hillside_mono = (() => {
  // 斜面に連なる登り窯から白煙が昇る里山の景　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function pine(x, y, h) {
    rect(x - 2, y - 5, 5, 8, 0.8, 1.4);
    for (let i = 0; i < 3; i++) {
      const b = y - 3 - i * h * 0.22, w = h * (0.36 - i * 0.07);
      poly([[x - w, b], [x, b - h * 0.42], [x + w, b]], grad(x - w, b - 8, x + w, b, 0.45, 0.95), 1.8);
    }
  }
  // 窯の一室（瓦屋根＋土壁＋覗き穴）
  function chamber(x, y) {
    rrect(x + 3, y + 12, 32, 21, 7, grad(x, y + 12, x + 36, y + 33, 0.08, 0.6), 2);
    for (let i = 0; i < 16; i++) dot(x + 6 + hash(i, x) * 26, y + 16 + hash(x, i) * 14, 1);
    poly([[x - 2, y + 15], [x + 7, y + 2], [x + 31, y + 2], [x + 40, y + 15]], grad(x, y + 2, x + 38, y + 15, 0.5, 0.9), 2.2);
    for (let i = 0; i < 6; i++) line(x + 8 + i * 4.4, y + 3, x + 1 + i * 7.2, y + 14, "W", 1);
    rect(x + 6, y, 27, 4, "W", 1.6);
    for (let i = 0; i < 4; i++) line(x + 10 + i * 6, y + 1, x + 10 + i * 6, y + 2, "K", 1);
    ell(x + 19, y + 24, 6, 6.5, "K", 1);
    ring(x + 19, y + 24, 7, 7.5, 1.6, "W", 1);
  }
  const kilns = [[20, 102], [50, 83], [80, 64]];
  function hill() {
    rrect(11, 11, 134, 134, 10, "W", 2.4);
    // 空
    rrect(13, 13, 130, 130, 8, grad(78, 12, 78, 80, 0.3, 0), 0);
    // 遠山と近山
    poly([[12, 78], [36, 50], [56, 66], [74, 54], [96, 70], [144, 40], [144, 100], [12, 100]], grad(78, 40, 78, 100, 0.4, 0.12), 2);
    poly([[12, 112], [34, 100], [70, 90], [110, 70], [132, 56], [144, 60], [144, 143], [12, 143]], grad(30, 80, 130, 142, 0.34, 0.62), 2.2);
    for (let i = 0; i < 90; i++) {
      const x = 14 + hash(i, 12) * 126, y = 70 + hash(12, i) * 70;
      if (g[Math.round(y) * S + Math.round(x)]) path([[x - 2, y], [x, y - 2], [x + 2, y]], i % 3 ? "K" : "W", 1);
    }
    pine(22, 94, 30); pine(38, 88, 24); pine(137, 110, 34); pine(129, 134, 28);
    // 煙突
    rect(119, 38, 14, 49, tubeX(119, 133, 0.05, 0.85), 2.2);
    for (let y = 43; y < 86; y += 6) { line(119, y, 132, y, "K", 1); for (let k = 0; k < 2; k++) line(123 + k * 5 + (y % 12 ? 2 : 0), y, 123 + k * 5 + (y % 12 ? 2 : 0), y + 5, "K", 1); }
    rect(116, 33, 20, 7, tubeX(116, 136, 0.2, 0.9), 2);
    for (const [x, y] of kilns) chamber(x, y);
    chamber(96, 80);
    // 割り薪の束
    for (const [x, y] of [[62, 136], [72, 136], [82, 136], [92, 136], [102, 136], [67, 127], [77, 127], [87, 127], [97, 127], [72, 118]].slice(0, 9)) {
      ell(x, y, 4.8, 4.6, "W", 1.8);
      ring(x, y, 3, 3, 1.1, "K", 0);
      dot(x, y, 1);
    }
    line(57, 142, 108, 142, "K", 3);
    // 石段
    for (let i = 0; i < 5; i++) rect(17 + i * 4, 138 - i * 1, 13, 4, "W", 1.4);
  }
  function scene(f, a) {
    bake("hill", hill);
    // 雲
    const cx = 30 + Math.round(Math.sin(a) * 7);
    ell(cx, 28, 11, 5, "W", 1.6); ell(cx + 10, 25, 9, 7, "W", 1.6); ell(cx + 19, 29, 9, 4, "W", 1.6); ell(cx + 9, 29, 13, 3.6, "W", 0);
    // 白煙
    const puffs = [];
    for (let k = 0; k < 5; k++) {
      const t = ((f + k * 9.6) % 48) / 48;
      puffs.push([126 - t * 46 - Math.sin(t * 7) * 3, 29 - Math.sin(t * Math.PI * 0.55) * 11, 3 + Math.sin(t * Math.PI * 0.85) * 6]);
    }
    for (const [x, y, r] of puffs) ell(x, y, r, r * 0.85, "K", 0);
    for (const [x, y, r] of puffs) if (r > 2) ell(x, y, r - 1.6, r * 0.85 - 1.6, ball(x - 1, y - 2, r * 1.4, r * 1.3, 0, 0.4), 0);
    // 覗き穴の火が瞬く
    [...kilns, [96, 80]].forEach(([x, y], i) => {
      const t = (f + i * 7) % 24, r = t < 12 ? 2 + Math.sin(t / 12 * Math.PI) * 3 : 2 + (t % 3 === 0 ? 0.8 : 0);
      poly([[x + 19 - r, y + 26], [x + 19 - r * 0.6, y + 23], [x + 19, y + 24 - r * 1.3], [x + 19 + r * 0.6, y + 23], [x + 19 + r, y + 26], [x + 19, y + 28]], "W", 0);
      if (r > 3.6) {
        for (const d of [-1, 1]) line(x + 19 + d * 10, y + 24, x + 19 + d * 13, y + 22, "W", 2);
      }
    });
    twinkle(f, 14, 36, 129, 5);
    twinkle(f, 34, 126, 36, 6);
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
return bg_pottery_kiln_hillside_mono;
}
]);
