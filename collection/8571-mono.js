window.pixelBatch("8571-mono",[
function(){
const sport_golf_bag_clubs_mono = (() => {
  // 鮮やかな赤白のキャディバッグと並ぶゴルフ杖　1bit 12fps 48コマ
  const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // tone: "K" 黒 / "W" 白 / 数値=黒の網点密度 / 関数 / null=描かない
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(b * S + a);
    return (discs[r] = o);
  }
  // 塗る画素の一覧に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const px = i % S, py = (i / S) | 0;
        if (px > 6 && py > 6 && px < S - 7 && py < S - 7) {
          for (let k = 0; k < d.length; k++) if (!msk[i + d[k]]) g[i + d[k]] = 1;
          continue;
        }
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          const x = j % S, y = (j / S) | 0;
          if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && !msk[j]) g[j] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; msk[idx[n]] = 0; }
  }
  function area(x0, y0, x1, y1, has, tone, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!has(x, y)) continue;
        const c = ink(tone, x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function poly(p, tone, lw) {
    let a = S, b = S, c = 0, d = 0, row = -1, xs = [];
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py)) xs.push((xj - xi) * (py - yi) / (yj - yi) + xi);
        }
        xs.sort((m, n) => m - n);
      }
      for (let k = 0; k + 1 < xs.length; k += 2) if (x + 0.011 >= xs[k] && x + 0.011 < xs[k + 1]) return true;
      return false;
    }, tone, lw);
  }
  function rect(x, y, w, h, tone, lw) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => true, tone, lw || 0);
  }
  function rr(x, y, w, h, r, tone, lw) {
    area(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, lw);
  }
  // 太さ w の折れ線（全体をひとつの形として輪郭を付ける）
  function stroke(p, w, tone, lw) {
    const h = w / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const segs = [];
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
      segs.push([ax, ay, vx, vy, vx * vx + vy * vy || 1]);
    }
    area(a - h, b - h, c + h, d + h, (x, y) => {
      for (const s of segs) {
        const t = cl(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const ex = x - s[0] - t * s[2], ey = y - s[1] - t * s[3];
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, lw === undefined ? 0 : lw);
  }
  // 太さが変わる棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), vx = x1 - x0, vy = y1 - y0, L = vx * vx + vy * vy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * vx + (y - y0) * vy) / L);
      const ex = x - x0 - t * vx, ey = y - y0 - t * vy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, lw);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上光源の球面網点（lo=明部の黒密度, hi=影の黒密度）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * cl((-0.5 * u - 0.62 * v + 0.6 * z) * 1.2);
  };
  const cyl = (x0, x1, lo, hi) => (x) => lo + (hi - lo) * cl(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.05);
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => {
    const vx = x1 - x0, vy = y1 - y0;
    return a + (b - a) * cl(((x - x0) * vx + (y - y0) * vy) / (vx * vx + vy * vy || 1));
  };
  const stripe = (gap, w, ax, ay, off) => (x, y) => ((((x * ax + y * ay + (off || 0)) % gap) + gap) % gap < w ? "K" : "W");
  function group(fn, lw) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const store = {};
  // 一度だけ描いて使い回すレイヤー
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
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + shift] = L.c[k];
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    group(() => {
      for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) dot(x + i, y + j, 2);
    }, 1.5);
  }
  // 周期 P の中で at から len コマだけ光る
  function twinkle(f, P, at, x, y, r, len) {
    const L = len || 12, t = (f - at + P) % P;
    if (t < L) spark(x, y, r * Math.sin((t + 0.5) / L * Math.PI));
  }
  // 立ちのぼる湯気（切れ目が上へ流れる帯）
  function steam(x, y, h, f, P, seed) {
    group(() => {
      for (let k = 0; k <= h; k++) {
        const ph = (((k / h) * 1.5 - f / P * 3 + seed * 0.37) % 1 + 1) % 1;
        if (ph > 0.84) continue;
        const sx = x + Math.sin(k / h * TAU * 1.2 - f / P * TAU + seed) * (2 + 3 * k / h);
        const r = Math.sin(ph / 0.84 * Math.PI) * 2.1 * (1 - k / h * 0.35);
        if (r < 0.5) continue;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= r * r + 0.3) dot(sx + dx, y - k + dy, 2);
      }
    }, 1);
  }
  function render(frame, P, scene) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;
  const red = (x, y) => ((x + y) % 5 === 0 ? 0.3 : cyl(52, 112, 0.6, 0.95)(x, y));
  const metal = (x0, x1) => (x, y) => ((x - y + 300) % 9 < 2 ? "W" : lin(x0, 0, x1, 0, 0.05, 0.7)(x, y));
  function bag() {
    // 脚
    stroke([[62, 82], [40, 141]], 4, "W", 2);
    stroke([[70, 88], [54, 141]], 4, 0.6, 2);
    // 持ち手
    stroke(bez([109, 76], [134, 90], [108, 118], 16), 7, 0.75, 2);
    stroke(bez([110, 79], [128, 91], [110, 113], 14), 1.4, "W");
    poly([[58, 68], [110, 68], [106, 140], [62, 140]], red, 2.6);
    rr(61, 134, 47, 11, 4, cyl(61, 108, 0.55, 1), 2.4);
    for (const [y, h] of [[78, 11], [122, 8]]) {
      poly([[59, y], [109, y], [108, y + h], [60, y + h]], cyl(58, 110, 0, 0.55), 1.8);
    }
    stroke([[60, 92], [108, 92]], 2, "W");
    // ポケット
    rr(66, 95, 34, 24, 7, red, 2.2);
    stroke([[70, 101], [96, 101]], 2, "W", 1.2);
    stroke([[88, 101], [89, 108]], 2.4, "W", 1.2);
    ell(79, 110, 6, 6, "W", 1.5);
    stroke([[77, 113], [77, 106], [83, 108], [77, 110]], 1.4, "K");
    stroke([[64, 72], [63, 128]], 2, "W");
    ell(84, 68, 27, 7, "W", 2.4);
    ell(84, 68, 22, 4, 0.85, 1);
  }
  function wood(x, y, x0, s, f) {
    stroke([[x0, 70], [x, y]], 3.4, metal(x0 - 2, x0 + 2), 1.8);
    ell(x, y, 13 * s, 11 * s, sph(x, y, 13 * s, 11 * s, 0.05, 0.95), 2.2);
    stroke(bez([x - 10 * s, y + 2], [x, y - 3], [x + 10 * s, y + 2], 8), 3.4 * s, "W", 1);
    ell(x - 4 * s, y - 5 * s, 2.6 * s, 1.8 * s, "W", 0);
    cap(x + 1, y + 11 * s, x + 1, y + 17 * s, 4.4, 3.4, (px, py) => (py % 3 === 0 ? "K" : "W"), 1.6);
  }
  function iron(x, y, x0, dir) {
    stroke([[x0, 70], [x, y + 6]], 3, "W", 1.8);
    cap(x, y + 8, x, y + 14, 2.6, 2.6, 0.7, 1.5);
    poly([[x - 3 * dir, y + 9], [x - 3 * dir, y - 2], [x + 5 * dir, y - 9], [x + 17 * dir, y - 8], [x + 19 * dir, y], [x + 10 * dir, y + 6], [x + 2 * dir, y + 10]],
      metal(x - 16, x + 16), 2.2);
    for (let i = 0; i < 3; i++) stroke([[x + 4 * dir, y - 4 + i * 4], [x + 14 * dir, y - 5 + i * 4]], 1.2, "K");
  }
  function ball() {
    ell(28, 139, 9, 3, 0.7, 1.6);
    rect(27, 128, 3, 11, "W", 1.6);
    stroke([[23, 128], [33, 128]], 2.4, "W", 1.6);
    ell(28, 117, 10, 10, sph(28, 117, 10, 10, 0, 0.75), 2.2);
    for (const [x, y] of [[25, 114], [30, 113], [33, 118], [28, 118], [24, 120], [30, 122]]) rect(x, y, 2, 1, "K");
  }
  function scene(f) {
    const t = f / P * TAU, s = Math.sin(t) * 3;
    iron(50 + s * 1.2, 38, 68, -1);
    iron(112 + s * 1.2, 34, 98, 1);
    iron(70 + s, 26, 76, -1);
    iron(96 + s, 46, 92, 1);
    wood(86 + s * 1.4, 22, 85, 1, f);
    wood(57 + s, 58, 71, 0.78, f);
    wood(116 + s * 0.8, 59, 100, 0.72, f);
    bake("bag", bag);
    bake("ball", ball);
    twinkle(f, P, 2, 88 + s, 18, 8);
    twinkle(f, P, 14, 122 + s, 28, 7);
    twinkle(f, P, 26, 40 + s, 34, 7);
    twinkle(f, P, 38, 74 + s, 22, 6);
    twinkle(f, P, 20, 34, 112, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return sport_golf_bag_clubs_mono;
},
function(){
const cloth_turkish_kaftan_coat_mono = (() => {
  // 金糸の唐草模様が華やかな深青のカフタン　1bit 12fps 48コマ
  const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // tone: "K" 黒 / "W" 白 / 数値=黒の網点密度 / 関数 / null=描かない
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(b * S + a);
    return (discs[r] = o);
  }
  // 塗る画素の一覧に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const px = i % S, py = (i / S) | 0;
        if (px > 6 && py > 6 && px < S - 7 && py < S - 7) {
          for (let k = 0; k < d.length; k++) if (!msk[i + d[k]]) g[i + d[k]] = 1;
          continue;
        }
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          const x = j % S, y = (j / S) | 0;
          if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && !msk[j]) g[j] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; msk[idx[n]] = 0; }
  }
  function area(x0, y0, x1, y1, has, tone, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!has(x, y)) continue;
        const c = ink(tone, x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function poly(p, tone, lw) {
    let a = S, b = S, c = 0, d = 0, row = -1, xs = [];
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py)) xs.push((xj - xi) * (py - yi) / (yj - yi) + xi);
        }
        xs.sort((m, n) => m - n);
      }
      for (let k = 0; k + 1 < xs.length; k += 2) if (x + 0.011 >= xs[k] && x + 0.011 < xs[k + 1]) return true;
      return false;
    }, tone, lw);
  }
  function rect(x, y, w, h, tone, lw) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => true, tone, lw || 0);
  }
  function rr(x, y, w, h, r, tone, lw) {
    area(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, lw);
  }
  // 太さ w の折れ線（全体をひとつの形として輪郭を付ける）
  function stroke(p, w, tone, lw) {
    const h = w / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const segs = [];
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
      segs.push([ax, ay, vx, vy, vx * vx + vy * vy || 1]);
    }
    area(a - h, b - h, c + h, d + h, (x, y) => {
      for (const s of segs) {
        const t = cl(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const ex = x - s[0] - t * s[2], ey = y - s[1] - t * s[3];
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, lw === undefined ? 0 : lw);
  }
  // 太さが変わる棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), vx = x1 - x0, vy = y1 - y0, L = vx * vx + vy * vy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * vx + (y - y0) * vy) / L);
      const ex = x - x0 - t * vx, ey = y - y0 - t * vy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, lw);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上光源の球面網点（lo=明部の黒密度, hi=影の黒密度）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * cl((-0.5 * u - 0.62 * v + 0.6 * z) * 1.2);
  };
  const cyl = (x0, x1, lo, hi) => (x) => lo + (hi - lo) * cl(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.05);
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => {
    const vx = x1 - x0, vy = y1 - y0;
    return a + (b - a) * cl(((x - x0) * vx + (y - y0) * vy) / (vx * vx + vy * vy || 1));
  };
  const stripe = (gap, w, ax, ay, off) => (x, y) => ((((x * ax + y * ay + (off || 0)) % gap) + gap) % gap < w ? "K" : "W");
  function group(fn, lw) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const store = {};
  // 一度だけ描いて使い回すレイヤー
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
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + shift] = L.c[k];
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    group(() => {
      for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) dot(x + i, y + j, 2);
    }, 1.5);
  }
  // 周期 P の中で at から len コマだけ光る
  function twinkle(f, P, at, x, y, r, len) {
    const L = len || 12, t = (f - at + P) % P;
    if (t < L) spark(x, y, r * Math.sin((t + 0.5) / L * Math.PI));
  }
  // 立ちのぼる湯気（切れ目が上へ流れる帯）
  function steam(x, y, h, f, P, seed) {
    group(() => {
      for (let k = 0; k <= h; k++) {
        const ph = (((k / h) * 1.5 - f / P * 3 + seed * 0.37) % 1 + 1) % 1;
        if (ph > 0.84) continue;
        const sx = x + Math.sin(k / h * TAU * 1.2 - f / P * TAU + seed) * (2 + 3 * k / h);
        const r = Math.sin(ph / 0.84 * Math.PI) * 2.1 * (1 - k / h * 0.35);
        if (r < 0.5) continue;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= r * r + 0.3) dot(sx + dx, y - k + dy, 2);
      }
    }, 1);
  }
  function render(frame, P, scene) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;
  const dark = (x, y) => (x % 4 === 0 && y % 4 === 0 ? "W" : 0.86);
  function tulip(x, y, s) {
    stroke([[x, y + 3 * s], [x, y + 9 * s]], 1.6, "W");
    stroke(bez([x, y + 9 * s], [x - 5 * s, y + 8 * s], [x - 5 * s, y + 3 * s], 6), 1.4, "W");
    stroke(bez([x, y + 9 * s], [x + 5 * s, y + 8 * s], [x + 5 * s, y + 3 * s], 6), 1.4, "W");
    poly([[x - 5 * s, y - 6 * s], [x - 2 * s, y - 2 * s], [x, y - 7 * s], [x + 2 * s, y - 2 * s], [x + 5 * s, y - 6 * s], [x + 4.4 * s, y + 1 * s], [x, y + 4 * s], [x - 4.4 * s, y + 1 * s]], "W", 1);
    rect(x - 1, y - s, 2, 3, "K");
  }
  function trim(p, w) {
    stroke(p, w + 2, "K");
    stroke(p, w, "W");
    let acc = 0;
    for (let i = 1; i < p.length; i++) {
      const vx = p[i][0] - p[i - 1][0], vy = p[i][1] - p[i - 1][1], L = Math.hypot(vx, vy);
      for (let d = acc; d < L; d += 5) rect(p[i - 1][0] + vx * d / L, p[i - 1][1] + vy * d / L, 2, 2, "K");
      acc = (acc - L) % 5;
      if (acc < 0) acc += 5;
    }
  }
  function sleeve(s, sw) {
    const X = v => 78 + s * v;
    const p = [[X(22), 24], [X(40), 36], [X(52), 66], [X(66) + sw, 100], [X(50) + sw, 108], [X(36), 74], [X(26), 54]];
    poly(p, s < 0 ? dark : (x, y) => (x % 4 === 0 && y % 4 === 0 ? "W" : 0.92), 2.4);
    stroke([[X(30), 33], [X(43), 46], [X(52), 74], [X(58) + sw, 92]], 1.6, "W");
    trim([[X(65) + sw, 96], [X(50) + sw, 104]], 6);
    tulip(X(40), 52, 0.9);
    tulip(X(50) + sw * 0.5, 80, 0.9);
  }
  const cache = [];
  function scene(f) {
    if (cache[f]) { g.set(cache[f]); return; }
    const t = f / P * TAU;
    const sw = Math.round(3.4 * Math.sin(t)), sw2 = Math.round(3.4 * Math.sin(t - 1.2));
    sleeve(-1, -sw2 * 0.5);
    sleeve(1, sw2 * 0.5);
    // 裏地
    poly([[62, 20], [94, 20], [92, 70], [102 + sw2, 138], [54 + sw, 138], [64, 70]], (x, y) => ((x + y) % 8 === 0 || (x - y + 320) % 8 === 0 ? "K" : 0.06), 2);
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v, k = s < 0 ? sw : sw2;
      const body = [[X(10), 18], [X(24), 24], [X(27), 54], [X(24), 72], [X(34) + k * 0.5, 104], [X(46) + k, 138], [X(30) + k, 144], [X(13) + k, 140], [X(8) + k * 0.5, 104], [X(3), 72], [X(4), 44]];
      poly(body, s < 0 ? dark : (x, y) => (x % 4 === 0 && y % 4 === 0 ? "W" : 0.9), 2.4);
      stroke([[X(20), 80], [X(26) + k * 0.6, 108], [X(36) + k, 134]], 1.4, "W");
      trim([[X(10), 20], [X(4), 44], [X(3), 72], [X(8) + k * 0.5, 104], [X(13) + k, 138]], 5);
      trim([[X(13) + k, 137], [X(30) + k, 141], [X(45) + k, 135]], 5);
      tulip(X(16), 40, 1);
      tulip(X(15), 90, 1);
      tulip(X(29) + k * 0.7, 118, 1.15);
    }
    // 立ち襟
    for (const s of [-1, 1]) poly([[78 + s * 4, 26], [78 + s * 17, 12], [78 + s * 22, 24], [78 + s * 9, 34]], "W", 2.2);
    for (const s of [-1, 1]) stroke([[78 + s * 8, 26], [78 + s * 17, 17]], 2, 0.5);
    // 帯
    trim([[55, 68], [68, 71]], 7);
    trim([[88, 71], [101, 68]], 7);
    ell(78, 71, 9, 7, sph(78, 71, 9, 7, 0, 0.8), 2.2);
    ell(78, 71, 3, 3, "K", 0);
    rect(76, 69, 2, 2, "W");
    for (let i = 0; i < 2; i++) {
      stroke([[75 + i * 6, 78], [73 + i * 10 + sw * 0.6, 96 + i * 4]], 3, "W", 1.6);
      ell(73 + i * 10 + sw * 0.6, 99 + i * 4, 3.4, 4.4, 0.45, 1.6);
    }
    twinkle(f, P, 2, 74, 46, 7);
    twinkle(f, P, 14, 108 + sw2, 138, 7);
    twinkle(f, P, 26, 28, 100, 6);
    twinkle(f, P, 36, 96, 16, 6);
    cache[f] = g.slice();
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return cloth_turkish_kaftan_coat_mono;
},
function(){
const drink_chinese_eight_treasure_tea_mono = (() => {
  // 棗やクコの実が彩る蓋碗の八宝茶　1bit 12fps 48コマ
  const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // tone: "K" 黒 / "W" 白 / 数値=黒の網点密度 / 関数 / null=描かない
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(b * S + a);
    return (discs[r] = o);
  }
  // 塗る画素の一覧に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const px = i % S, py = (i / S) | 0;
        if (px > 6 && py > 6 && px < S - 7 && py < S - 7) {
          for (let k = 0; k < d.length; k++) if (!msk[i + d[k]]) g[i + d[k]] = 1;
          continue;
        }
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          const x = j % S, y = (j / S) | 0;
          if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && !msk[j]) g[j] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; msk[idx[n]] = 0; }
  }
  function area(x0, y0, x1, y1, has, tone, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!has(x, y)) continue;
        const c = ink(tone, x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function poly(p, tone, lw) {
    let a = S, b = S, c = 0, d = 0, row = -1, xs = [];
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py)) xs.push((xj - xi) * (py - yi) / (yj - yi) + xi);
        }
        xs.sort((m, n) => m - n);
      }
      for (let k = 0; k + 1 < xs.length; k += 2) if (x + 0.011 >= xs[k] && x + 0.011 < xs[k + 1]) return true;
      return false;
    }, tone, lw);
  }
  function rect(x, y, w, h, tone, lw) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => true, tone, lw || 0);
  }
  function rr(x, y, w, h, r, tone, lw) {
    area(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, lw);
  }
  // 太さ w の折れ線（全体をひとつの形として輪郭を付ける）
  function stroke(p, w, tone, lw) {
    const h = w / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const segs = [];
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
      segs.push([ax, ay, vx, vy, vx * vx + vy * vy || 1]);
    }
    area(a - h, b - h, c + h, d + h, (x, y) => {
      for (const s of segs) {
        const t = cl(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const ex = x - s[0] - t * s[2], ey = y - s[1] - t * s[3];
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, lw === undefined ? 0 : lw);
  }
  // 太さが変わる棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), vx = x1 - x0, vy = y1 - y0, L = vx * vx + vy * vy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * vx + (y - y0) * vy) / L);
      const ex = x - x0 - t * vx, ey = y - y0 - t * vy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, lw);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上光源の球面網点（lo=明部の黒密度, hi=影の黒密度）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * cl((-0.5 * u - 0.62 * v + 0.6 * z) * 1.2);
  };
  const cyl = (x0, x1, lo, hi) => (x) => lo + (hi - lo) * cl(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.05);
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => {
    const vx = x1 - x0, vy = y1 - y0;
    return a + (b - a) * cl(((x - x0) * vx + (y - y0) * vy) / (vx * vx + vy * vy || 1));
  };
  const stripe = (gap, w, ax, ay, off) => (x, y) => ((((x * ax + y * ay + (off || 0)) % gap) + gap) % gap < w ? "K" : "W");
  function group(fn, lw) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const store = {};
  // 一度だけ描いて使い回すレイヤー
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
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + shift] = L.c[k];
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    group(() => {
      for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) dot(x + i, y + j, 2);
    }, 1.5);
  }
  // 周期 P の中で at から len コマだけ光る
  function twinkle(f, P, at, x, y, r, len) {
    const L = len || 12, t = (f - at + P) % P;
    if (t < L) spark(x, y, r * Math.sin((t + 0.5) / L * Math.PI));
  }
  // 立ちのぼる湯気（切れ目が上へ流れる帯）
  function steam(x, y, h, f, P, seed) {
    group(() => {
      for (let k = 0; k <= h; k++) {
        const ph = (((k / h) * 1.5 - f / P * 3 + seed * 0.37) % 1 + 1) % 1;
        if (ph > 0.84) continue;
        const sx = x + Math.sin(k / h * TAU * 1.2 - f / P * TAU + seed) * (2 + 3 * k / h);
        const r = Math.sin(ph / 0.84 * Math.PI) * 2.1 * (1 - k / h * 0.35);
        if (r < 0.5) continue;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= r * r + 0.3) dot(sx + dx, y - k + dy, 2);
      }
    }, 1);
  }
  function render(frame, P, scene) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;
  function flower(x, y, r, n, a0, tone) {
    for (let i = 0; i < n; i++) {
      const a = a0 + i * TAU / n;
      ell(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.36, r * 0.55, r * 0.22, tone, 1, Math.atan2(Math.sin(a) * 0.6, Math.cos(a)));
    }
  }
  function saucer() {
    ell(72, 132, 66, 13, (x, y) => (y > 136 ? 0.35 : "W"), 2.4);
    ell(72, 130, 56, 9, lin(20, 122, 124, 140, 0.45, 0.05), 1.2);
    stroke(bez([14, 135], [72, 152], [130, 135], 24), 2, 0.6);
    rr(52, 120, 44, 10, 3, cyl(52, 96, 0.05, 0.75), 2);
  }
  function bowl() {
    const inB = (x, y) => y >= 76 && y <= 124 && Math.abs(x - 74) <= 54 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 76) / 54, 2.0)));
    area(18, 76, 130, 124, inB, (x, y) => {
      const u = (x - 74) / 54;
      return u > 0.55 ? (u - 0.55) * 1.5 : u < -0.82 ? 0.25 : "W";
    }, 2.6);
    stroke(bez([22, 86], [74, 108], [126, 86], 24), 2.2, "K");
    // 青花の模様
    for (const [x, y, r] of [[74, 109, 9], [42, 102, 7], [106, 102, 7]]) {
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6;
        ell(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.38, r * 0.3, 0.8, 0, a);
      }
      ell(x, y, r * 0.3, r * 0.3, "K", 0);
    }
    stroke(bez([50, 104], [58, 116], [65, 110], 10), 1.6, "K");
    stroke(bez([98, 104], [90, 116], [83, 110], 10), 1.6, "K");
    for (let x = 52; x <= 96; x += 7) rect(x, 119, 4, 2, "K");
    stroke([[27, 90], [34, 104], [43, 113]], 2.4, "W");
    ell(74, 76, 54, 16, "W", 2.6);
    ell(74, 77, 48, 12.5, (x, y) => (y < 70 ? 0.85 : (y + Math.round(x / 7)) % 5 === 0 ? 0.3 : 0.55), 1.4);
  }
  function jujube(x, y, a) {
    ell(x, y, 10, 7, sph(x, y, 10, 7, 0.55, 1), 1.8, a);
    stroke([[x - 6, y - 2], [x - 2, y - 4]], 1.8, "W");
    stroke([[x + 1, y + 2], [x + 6, y + 1]], 1, "W");
  }
  function goji(x, y, a) {
    ell(x, y, 5.6, 2.8, 0.9, 1.6, a);
    rect(x - 2, y - 1, 2, 1, "W");
  }
  function sugar(x, y) {
    poly([[x - 7, y - 3], [x - 1, y - 8], [x + 7, y - 5], [x + 6, y + 3], [x - 3, y + 4]], "W", 1.8);
    poly([[x - 1, y - 2], [x + 7, y - 5], [x + 6, y + 3], [x - 1, y + 3]], 0.3, 0);
    stroke([[x - 7, y - 3], [x - 1, y - 2], [x - 1, y + 3]], 1, "K");
  }
  function leafT(x, y, a) {
    ell(x, y, 9, 3.6, 0.3, 1.6, a);
    stroke([[x - Math.cos(a) * 7, y - Math.sin(a) * 7], [x + Math.cos(a) * 7, y + Math.sin(a) * 7]], 1.2, "K");
  }
  function lid() {
    ell(116, 46, 30, 15, (x, y) => sph(110, 40, 36, 22, 0, 0.6)(x, y), 2.4, -0.75);
    ell(117, 47, 23, 10, "W", 1, -0.75);
    for (let i = 0; i < 6; i++) {
      const at = rot(117, 47, -0.75), a = i * TAU / 6, q = at(Math.cos(a) * 16, Math.sin(a) * 6.4);
      ell(q[0], q[1], 3, 2, 0.8, 0, -0.75);
    }
    ell(113, 42, 9, 5.4, lin(106, 38, 120, 46, 0, 0.7), 2, -0.75);
    ell(111, 39, 6, 3, "W", 1.6, -0.75);
  }
  function scene(f) {
    const t = f / P * TAU;
    bake("saucer", saucer);
    bake("lid", lid);
    bake("bowl", bowl);
    const b = ph => Math.round(1.6 * Math.sin(t + ph));
    leafT(46, 70 + b(1), -0.3);
    leafT(100, 68 + b(3), 0.5);
    jujube(58, 72 + b(0), -0.3);
    sugar(79, 68 + b(2));
    flower(98, 79 + b(4), 15, 12, t / 12, "W");
    ell(98, 79 + b(4), 4.4, 3, 0.5, 1.4);
    jujube(79, 81 + b(5), 0.25);
    goji(37, 79 + b(2.5), 0.4);
    goji(50, 84 + b(4.5), -0.5);
    goji(65, 85 + b(1.5), 0.1);
    sugar(36, 74 + b(5.5));
    goji(113, 73 + b(0.5), -0.7);
    goji(90, 70 + b(5), 0.6);
    steam(44, 60, 34, f, P, 0);
    steam(66, 56, 44, f, P, 2);
    steam(86, 58, 32, f, P, 4);
    twinkle(f, P, 8, 30, 108, 6);
    twinkle(f, P, 24, 132, 34, 6);
    twinkle(f, P, 38, 116, 134, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return drink_chinese_eight_treasure_tea_mono;
},
function(){
const toy_cloth_quiet_book_mono = (() => {
  // ボタンやファスナーが付いた布製のしかけ絵本　1bit 12fps 48コマ
  const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // tone: "K" 黒 / "W" 白 / 数値=黒の網点密度 / 関数 / null=描かない
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(b * S + a);
    return (discs[r] = o);
  }
  // 塗る画素の一覧に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const px = i % S, py = (i / S) | 0;
        if (px > 6 && py > 6 && px < S - 7 && py < S - 7) {
          for (let k = 0; k < d.length; k++) if (!msk[i + d[k]]) g[i + d[k]] = 1;
          continue;
        }
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          const x = j % S, y = (j / S) | 0;
          if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && !msk[j]) g[j] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; msk[idx[n]] = 0; }
  }
  function area(x0, y0, x1, y1, has, tone, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!has(x, y)) continue;
        const c = ink(tone, x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function poly(p, tone, lw) {
    let a = S, b = S, c = 0, d = 0, row = -1, xs = [];
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py)) xs.push((xj - xi) * (py - yi) / (yj - yi) + xi);
        }
        xs.sort((m, n) => m - n);
      }
      for (let k = 0; k + 1 < xs.length; k += 2) if (x + 0.011 >= xs[k] && x + 0.011 < xs[k + 1]) return true;
      return false;
    }, tone, lw);
  }
  function rect(x, y, w, h, tone, lw) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => true, tone, lw || 0);
  }
  function rr(x, y, w, h, r, tone, lw) {
    area(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, lw);
  }
  // 太さ w の折れ線（全体をひとつの形として輪郭を付ける）
  function stroke(p, w, tone, lw) {
    const h = w / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const segs = [];
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
      segs.push([ax, ay, vx, vy, vx * vx + vy * vy || 1]);
    }
    area(a - h, b - h, c + h, d + h, (x, y) => {
      for (const s of segs) {
        const t = cl(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const ex = x - s[0] - t * s[2], ey = y - s[1] - t * s[3];
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, lw === undefined ? 0 : lw);
  }
  // 太さが変わる棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), vx = x1 - x0, vy = y1 - y0, L = vx * vx + vy * vy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * vx + (y - y0) * vy) / L);
      const ex = x - x0 - t * vx, ey = y - y0 - t * vy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, lw);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上光源の球面網点（lo=明部の黒密度, hi=影の黒密度）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * cl((-0.5 * u - 0.62 * v + 0.6 * z) * 1.2);
  };
  const cyl = (x0, x1, lo, hi) => (x) => lo + (hi - lo) * cl(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.05);
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => {
    const vx = x1 - x0, vy = y1 - y0;
    return a + (b - a) * cl(((x - x0) * vx + (y - y0) * vy) / (vx * vx + vy * vy || 1));
  };
  const stripe = (gap, w, ax, ay, off) => (x, y) => ((((x * ax + y * ay + (off || 0)) % gap) + gap) % gap < w ? "K" : "W");
  function group(fn, lw) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const store = {};
  // 一度だけ描いて使い回すレイヤー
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
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + shift] = L.c[k];
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    group(() => {
      for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) dot(x + i, y + j, 2);
    }, 1.5);
  }
  // 周期 P の中で at から len コマだけ光る
  function twinkle(f, P, at, x, y, r, len) {
    const L = len || 12, t = (f - at + P) % P;
    if (t < L) spark(x, y, r * Math.sin((t + 0.5) / L * Math.PI));
  }
  // 立ちのぼる湯気（切れ目が上へ流れる帯）
  function steam(x, y, h, f, P, seed) {
    group(() => {
      for (let k = 0; k <= h; k++) {
        const ph = (((k / h) * 1.5 - f / P * 3 + seed * 0.37) % 1 + 1) % 1;
        if (ph > 0.84) continue;
        const sx = x + Math.sin(k / h * TAU * 1.2 - f / P * TAU + seed) * (2 + 3 * k / h);
        const r = Math.sin(ph / 0.84 * Math.PI) * 2.1 * (1 - k / h * 0.35);
        if (r < 0.5) continue;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= r * r + 0.3) dot(sx + dx, y - k + dy, 2);
      }
    }, 1);
  }
  function render(frame, P, scene) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;
  function stitch(p) {
    for (let i = 1; i < p.length; i++) {
      const vx = p[i][0] - p[i - 1][0], vy = p[i][1] - p[i - 1][1], L = Math.hypot(vx, vy);
      for (let d = 1; d < L - 2; d += 6) stroke([[p[i - 1][0] + vx * d / L, p[i - 1][1] + vy * d / L], [p[i - 1][0] + vx * (d + 2.6) / L, p[i - 1][1] + vy * (d + 2.6) / L]], 1.4, "K");
    }
  }
  function book() {
    poly([[11, 42], [42, 34], [78, 44], [114, 34], [145, 42], [145, 132], [114, 126], [78, 138], [42, 126], [11, 132]], 0.72, 2.6);
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      const page = [[X(0), 38], [X(35), 27], [X(62), 35], [X(62), 124], [X(35), 117], [X(0), 130]];
      poly(page, (x, y) => (Math.abs(x - 78) < 7 ? 0.3 : hash(x, y) > 0.93 ? "K" : s < 0 ? 0.04 : 0.14), 2.2);
      stitch([[X(6), 41], [X(35), 32], [X(57), 39], [X(57), 119], [X(35), 112], [X(6), 123], [X(6), 41]]);
    }
    stroke([[78, 40], [78, 130]], 2, "K");
    for (let y = 48; y < 126; y += 15) {
      ell(78, y, 7, 3.6, "W", 1.8);
      stroke([[73, y], [83, y]], 1.4, 0.6);
    }
    // しおりひも
    poly([[40, 14], [50, 14], [50, 31], [45, 27], [40, 31]], 0.8, 2);
  }
  function flower() {
    stroke(bez([45, 80], [40, 96], [44, 114], 10), 5, 0.75, 1.8);
    for (const [x, y, a] of [[33, 100, 0.5], [55, 105, -0.5]]) {
      ell(x, y, 11, 5.4, 0.5, 2, a);
      stroke([[x - Math.cos(a) * 8, y - Math.sin(a) * 8], [x + Math.cos(a) * 8, y + Math.sin(a) * 8]], 1.2, "W");
    }
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 - 1.57, x = 45 + Math.cos(a) * 16, y = 67 + Math.sin(a) * 16;
      ell(x, y, 9.4, 9.4, sph(x, y, 10, 10, 0.05, 0.65), 2);
      for (let k = 0; k < 8; k++) rect(x + Math.cos(k * TAU / 8) * 6 - 0.5, y + Math.sin(k * TAU / 8) * 6 - 0.5, 1, 1, "K");
    }
    ell(45, 67, 11, 11, sph(45, 67, 11, 11, 0.3, 1), 2.2);
    ell(45, 67, 7.4, 7.4, 0.5, 1);
    for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) ell(45 + a, 67 + b, 1.5, 1.5, "W", 1);
    stroke([[42, 64], [48, 70]], 1.2, "W");
    stroke([[48, 64], [42, 70]], 1.2, "W");
  }
  function cloud(cx, cy, tone) {
    group(() => {
      ell(cx - 14, cy + 3, 11, 10, tone, 0);
      ell(cx - 2, cy - 4, 15, 13, tone, 0);
      ell(cx + 13, cy + 2, 12, 11, tone, 0);
      rr(cx - 25, cy + 3, 50, 12, 5, tone, 0);
    }, 2.2);
  }
  function sun(x, y, f) {
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + f / 48 * TAU / 8;
      poly([[x + Math.cos(a - 0.25) * 11, y + Math.sin(a - 0.25) * 11], [x + Math.cos(a) * 19, y + Math.sin(a) * 19], [x + Math.cos(a + 0.25) * 11, y + Math.sin(a + 0.25) * 11]], 0.3, 1.8);
    }
    ell(x, y, 11, 11, (px, py) => ((px + py) % 4 === 0 && px > x + 2 ? "K" : "W"), 2);
    for (const e of [-1, 1]) { rect(x + e * 4 - 1, y - 3, 2, 3, "K"); rect(x + e * 7 - 1, y + 1, 3, 1, "K"); }
    stroke([[x - 4, y + 3], [x, y + 6], [x + 4, y + 3]], 1.5, "K");
  }
  function scene(f) {
    bake("book", book);
    bake("flower", flower);
    const u = f < 6 ? 0 : f < 18 ? (f - 6) / 12 : f < 32 ? 1 : f < 44 ? 1 - (f - 32) / 12 : 0;
    const open = u * u * (3 - 2 * u);
    const cx = 111, cy = 70;
    if (open > 0.05) sun(cx + 1, cy + 4 - Math.round(16 * open), f);
    cloud(cx, cy + Math.round(8 * open), (x, y) => (y > cy + 8 + 8 * open ? 0.25 : "W"));
    const zy = cy + 9 + Math.round(8 * open);
    // ファスナー
    for (let x = cx - 23; x <= cx + 23; x += 4) {
      rect(x, zy - 3, 2, 3, "K");
      rect(x + 2, zy, 2, 3, "K");
    }
    stroke([[cx - 24, zy], [cx + 24, zy]], 1, "K");
    const zx = cx - 22 + Math.round(44 * open);
    ell(zx, zy, 4.4, 4.4, 0.75, 1.8);
    const sw = Math.sin(f / P * TAU * 3) * 2;
    stroke([[zx, zy + 2], [zx + sw, zy + 9]], 2.4, "W", 1.6);
    ell(zx + sw, zy + 13, 3.4, 4.4, 0.4, 1.8);
    // 雨つぶ
    for (let i = 0; i < 4; i++) {
      const x = 93 + i * 12, y = 104 + ((f + i * 6) % 16) * 0.7 + (i % 2) * 2;
      poly([[x, y - 7], [x + 3.4, y], [x + 2, y + 3], [x - 2, y + 3], [x - 3.4, y]], 0.6, 1.6);
      rect(x - 1, y - 1, 1, 2, "W");
    }
    twinkle(f, P, 16, 132, 46, 7);
    twinkle(f, P, 28, 94, 44, 5);
    twinkle(f, P, 40, 22, 52, 5);
    twinkle(f, P, 4, 60, 88, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return toy_cloth_quiet_book_mono;
},
function(){
const deco_japanese_suzu_bell_cord_mono = (() => {
  // 紅白の組紐に五つの金鈴が揺れる和の吊り飾り　1bit 12fps 48コマ
  const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // tone: "K" 黒 / "W" 白 / 数値=黒の網点密度 / 関数 / null=描かない
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(b * S + a);
    return (discs[r] = o);
  }
  // 塗る画素の一覧に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const px = i % S, py = (i / S) | 0;
        if (px > 6 && py > 6 && px < S - 7 && py < S - 7) {
          for (let k = 0; k < d.length; k++) if (!msk[i + d[k]]) g[i + d[k]] = 1;
          continue;
        }
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          const x = j % S, y = (j / S) | 0;
          if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && !msk[j]) g[j] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; msk[idx[n]] = 0; }
  }
  function area(x0, y0, x1, y1, has, tone, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!has(x, y)) continue;
        const c = ink(tone, x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function poly(p, tone, lw) {
    let a = S, b = S, c = 0, d = 0, row = -1, xs = [];
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py)) xs.push((xj - xi) * (py - yi) / (yj - yi) + xi);
        }
        xs.sort((m, n) => m - n);
      }
      for (let k = 0; k + 1 < xs.length; k += 2) if (x + 0.011 >= xs[k] && x + 0.011 < xs[k + 1]) return true;
      return false;
    }, tone, lw);
  }
  function rect(x, y, w, h, tone, lw) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => true, tone, lw || 0);
  }
  function rr(x, y, w, h, r, tone, lw) {
    area(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, lw);
  }
  // 太さ w の折れ線（全体をひとつの形として輪郭を付ける）
  function stroke(p, w, tone, lw) {
    const h = w / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const segs = [];
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], vx = p[i][0] - ax, vy = p[i][1] - ay;
      segs.push([ax, ay, vx, vy, vx * vx + vy * vy || 1]);
    }
    area(a - h, b - h, c + h, d + h, (x, y) => {
      for (const s of segs) {
        const t = cl(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const ex = x - s[0] - t * s[2], ey = y - s[1] - t * s[3];
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, lw === undefined ? 0 : lw);
  }
  // 太さが変わる棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), vx = x1 - x0, vy = y1 - y0, L = vx * vx + vy * vy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * vx + (y - y0) * vy) / L);
      const ex = x - x0 - t * vx, ey = y - y0 - t * vy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, lw);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上光源の球面網点（lo=明部の黒密度, hi=影の黒密度）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * cl((-0.5 * u - 0.62 * v + 0.6 * z) * 1.2);
  };
  const cyl = (x0, x1, lo, hi) => (x) => lo + (hi - lo) * cl(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.05);
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => {
    const vx = x1 - x0, vy = y1 - y0;
    return a + (b - a) * cl(((x - x0) * vx + (y - y0) * vy) / (vx * vx + vy * vy || 1));
  };
  const stripe = (gap, w, ax, ay, off) => (x, y) => ((((x * ax + y * ay + (off || 0)) % gap) + gap) % gap < w ? "K" : "W");
  function group(fn, lw) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const store = {};
  // 一度だけ描いて使い回すレイヤー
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
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + shift] = L.c[k];
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    group(() => {
      for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) dot(x + i, y + j, 2);
    }, 1.5);
  }
  // 周期 P の中で at から len コマだけ光る
  function twinkle(f, P, at, x, y, r, len) {
    const L = len || 12, t = (f - at + P) % P;
    if (t < L) spark(x, y, r * Math.sin((t + 0.5) / L * Math.PI));
  }
  // 立ちのぼる湯気（切れ目が上へ流れる帯）
  function steam(x, y, h, f, P, seed) {
    group(() => {
      for (let k = 0; k <= h; k++) {
        const ph = (((k / h) * 1.5 - f / P * 3 + seed * 0.37) % 1 + 1) % 1;
        if (ph > 0.84) continue;
        const sx = x + Math.sin(k / h * TAU * 1.2 - f / P * TAU + seed) * (2 + 3 * k / h);
        const r = Math.sin(ph / 0.84 * Math.PI) * 2.1 * (1 - k / h * 0.35);
        if (r < 0.5) continue;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= r * r + 0.3) dot(sx + dx, y - k + dy, 2);
      }
    }, 1);
  }
  function render(frame, P, scene) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;
  const braid = (x, y) => (((x + y + (x % 8 < 4 ? y : -y) + 640) % 12) < 6 ? "W" : ((x + y) % 4 === 0 ? "W" : 0.82));
  const twist = (x, y) => (((x + y) % 8) < 4 ? "W" : 0.8);
  function top() {
    area(66, 8, 90, 32, (x, y) => { const d = Math.hypot(x - 78, y - 20); return d <= 11 && d >= 5; }, (x, y) => sph(78, 20, 12, 12, 0, 0.75)(x, y), 2);
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      stroke([[X(6), 42], [X(20), 30], [X(36), 30], [X(42), 40], [X(36), 50], [X(20), 50], [X(8), 44]], 8, twist, 2);
      stroke([[X(8), 48], [X(22), 62], [X(28), 74]], 7, twist, 2);
      cap(X(28), 74, X(31), 84, 3.6, 6, (x, y) => (x % 3 === 0 ? "K" : "W"), 1.8);
      stroke([[X(25), 73], [X(31), 71]], 3, "W", 1.5);
    }
    ell(78, 43, 16, 14, braid, 2.6);
    stroke(bez([66, 37], [78, 46], [90, 37], 12), 3, "W", 1.5);
    stroke(bez([66, 49], [78, 40], [90, 49], 12), 3, 0.8, 1.5);
    rect(71, 28, 15, 6, "W", 2);
    for (let x = 73; x < 85; x += 3) rect(x, 29, 1, 4, "K");
  }
  function bell(x, y, r, ring) {
    ell(x, y - r - 2, 3.4, 3.4, "W", 1.8);
    ell(x, y, r, r, (px, py) => sph(x, y, r, r, 0, 0.72)(px, py), 2.4);
    stroke(bez([x - r + 1, y - 1], [x, y + 3], [x + r - 1, y - 1], 12), 3, "K");
    stroke(bez([x - r + 2, y - 3], [x, y + 1], [x + r - 2, y - 3], 12), 1.4, "W");
    stroke([[x - r * 0.45, y + r * 0.55], [x + r * 0.45, y + r * 0.55]], 2.6, "K");
    for (const s of [-1, 1]) ell(x + s * r * 0.5, y + r * 0.55, 2.2, 2.2, "K", 0);
    ell(x - r * 0.4, y - r * 0.5, r * 0.22, r * 0.18, "W", 0);
    if (ring) ell(x - r * 0.4, y - r * 0.5, r * 0.34, r * 0.28, "W", 0);
  }
  const BELLS = [[36, 46, 86, 0], [56, 68, 108, 1.4], [78, 78, 126, 2.8], [100, 88, 105, 4.2], [120, 110, 90, 5.4]];
  function scene(f) {
    const t = f / P * TAU;
    const pos = BELLS.map(([x, ax, y, ph]) => {
      const sw = Math.sin(t * 2 + ph) * 3.4;
      return [x + sw, y - Math.abs(sw) * 0.2, ax, ph];
    });
    for (const [x, y, ax] of pos) {
      const sx = ax === 46 ? 62 : ax === 110 ? 94 : ax;
      stroke(bez([sx, 50], [(sx + x) / 2 + (x - 78) * 0.12, (50 + y) / 2 - 6], [x, y - 12], 14), 4.4, twist, 1.8);
    }
    bake("top", top);
    pos.forEach(([x, y, , ph], i) => bell(x, y, i === 2 ? 13 : 11.6, Math.sin(t * 2 + ph) > 0.9));
    // 音のきらめき粒
    for (const [x, y, at] of [[18, 92, 0], [142, 96, 8], [40, 126, 16], [112, 126, 26], [56, 140, 34], [134, 66, 40], [22, 62, 22]]) twinkle(f, P, at, x, y, 6);
    for (let i = 0; i < 6; i++) {
      const u = (f / 24 + i / 6) % 1, s = i % 2 ? 1 : -1;
      const x = 78 + s * (50 + u * 14), y = 100 + (i % 3) * 12 - u * 16;
      group(() => { dot(x, y, 2); dot(x + 1, y, 2); dot(x, y + 1, 2); dot(x + 1, y + 1, 2); }, 1);
    }
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return deco_japanese_suzu_bell_cord_mono;
},
function(){
const mat_raw_galena_cubes_mono = (() => {
  // 鏡面のような銀灰立方体が連なる方鉛鉱塊　1bit 12fps 48コマ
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

  // 前面 (x,y) 一辺 s の方鉛鉱立方体。上面は鏡、側面は深い影
  function cube(x, y, s, seed) {
    const d = Math.round(s * 0.42), e = Math.round(d * 0.7);
    poly([[x, y], [x + d, y - e], [x + s + d, y - e], [x + s, y]], grad(x, y, x + s + d, y - e, 0.22, 0), 2);
    poly([[x + s, y], [x + s + d, y - e], [x + s + d, y + s - e], [x + s, y + s]], grad(x + s, y, x + s + d, y + s, 0.62, 0.92), 2);
    rect(x, y, s + 1, s + 1, grad(x, y, x + s, y + s, 0.14, 0.62), 2);
    // 鏡面の反射帯と劈開の段
    const k = s * (0.34 + 0.2 * hash(seed, 3));
    poly([[x + 3, y + k], [x + k, y + 3], [x + k + 6, y + 3], [x + 3, y + k + 6]], "W", 0);
    line(x + 3, y + k + 11, x + k + 11, y + 3, "W", 1);
    line(x + 2, y + 2, x + s - 2, y + 2, "W", 1);
    line(x + 2, y + 2, x + 2, y + s - 3, "W", 1);
    const sx = x + s - 5 - Math.round(hash(seed, 7) * 6), sy = y + s - 5 - Math.round(hash(seed, 9) * 6);
    path([[sx - 9, sy], [sx, sy], [sx, sy - 9]], "K", 1.6);
    line(sx - 8, sy + 2, sx + 2, sy + 2, "W", 1);
    line(x + s + 3, y + 2, x + s + d - 3, y - e + 8, "W", 1.6);
    line(x + d * 0.5 + 3, y - e * 0.5, x + d * 0.5 + s * 0.45, y - e * 0.5, "K", 1);
    for (let i = 0; i < s; i++) {
      const px = x + 3 + hash(i, seed) * (s - 6), py = y + 3 + hash(seed, i) * (s - 6);
      dot(px, py, hash(i, i + seed) > 0.5 ? 1 : 2);
    }
  }
  function pile() {
    ell(78, 140, 68, 6, 0.5, 0);
    cube(12, 107, 31, 1);
    cube(45, 101, 37, 2);
    cube(91, 104, 34, 3);
    cube(30, 76, 27, 4);
    cube(60, 66, 34, 5);
    cube(96, 72, 29, 6);
    cube(77, 35, 30, 7);
  }
  const faces = [[12, 107, 31], [45, 101, 37], [91, 104, 34], [30, 76, 27], [60, 66, 34], [96, 72, 29], [77, 35, 30]];
  function scene(f) {
    bake("pile", pile);
    // 斜めの光が鏡面を順に走る
    const band = f * 9 - 40;
    faces.forEach(([x, y, s]) => {
      for (let j = 4; j < s - 2; j++) for (let i = 4; i < s - 2; i++) {
        const v = x + i + y + j - band - 80;
        const i2 = (y + j) * S + x + i;
        if (g[i2] && ((v >= 0 && v < 7) || (v >= 10 && v < 12))) g[i2] = 2;
      }
    });
    twinkle(f, 2, 80, 37, 9);
    twinkle(f, 18, 31, 78, 7);
    twinkle(f, 31, 125, 106, 8);
    twinkle(f, 40, 47, 103, 6);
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
return mat_raw_galena_cubes_mono;
},
function(){
const inst_indian_tanpura_gourd_mono = (() => {
  // 大きな丸ひょうたん胴が優雅なインドのタンプーラ　1bit 12fps 48コマ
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

  const CX = 58, CY = 101;
  function body() {
    // 棹
    poly([[68, 76], [114, 27], [129, 41], [84, 92]], grad(94, 48, 110, 64, 0.05, 0.75), 2);
    line(76, 76, 122, 27, "K", 1);
    // ひょうたん胴
    ell(CX, CY, 39, 37, ball(CX, CY, 39, 37, 0.02, 0.76), 2.6);
    for (let k = -3; k <= 3; k++) {
      path(bez([CX + 22, CY - 28], [CX + 22 + k * 12, CY - 11 + k * 4], [CX + k * 14, CY + 22 + Math.abs(k)], [CX - 17 + k * 6.5, CY + 34 - Math.abs(k) * 3], 20),
        hatch(1, 1, 3, 1), 1.4);
    }
    // 表板と象牙の縁飾り
    ell(64, 94, 29, 25, "K", 0, -0.82);
    ell(64, 94, 27, 23, "W", 0, -0.82);
    ell(64, 94, 23, 19, "K", 0, -0.82);
    ell(64, 94, 22, 18, grad(48, 78, 80, 112, 0, 0.45), 0, -0.82);
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * TAU, u = Math.cos(a) * 25, v = Math.sin(a) * 21;
      const x = 64 + u * 0.68 + v * 0.73, y = 94 - u * 0.73 + v * 0.68;
      ell(x, y, 1, 1, "K", 0);
    }
    // 花形の象嵌
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      ell(76 + Math.cos(a) * 5, 82 + Math.sin(a) * 5, 2.4, 2.4, "W", 1);
    }
    ell(76, 82, 2.4, 2.4, "K", 0);
    // 棹の付け根の象牙葉飾り
    poly([[68, 72], [84, 70], [90, 76], [88, 92], [82, 84], [76, 82]], "W", 2);
    for (let i = 0; i < 4; i++) ell(74 + i * 4, 74 + i * 3, 1, 1, "K", 0);
    // 棹の象牙帯
    for (const t of [0.34, 0.62, 0.9]) {
      const x = 76 + 51 * t, y = 84 - 55 * t;
      line(x - 7, y - 7, x + 7, y + 7, "K", 6);
      line(x - 6, y - 6, x + 6, y + 6, "W", 3);
      dot(x, y, 1); dot(x - 3, y - 3, 1); dot(x + 3, y + 3, 1);
    }
    // 糸蔵と糸巻き
    poly([[112, 29], [124, 15], [136, 20], [138, 30], [129, 43]], grad(117, 20, 135, 38, 0.15, 0.8), 2);
    ell(130, 22, 5, 4, "W", 1.6);
    for (const [x, y, dx, dy] of [[116, 26, -10, -7], [126, 17, -6, -5], [133, 35, 8, 6], [123, 44, 7, 8]]) {
      line(x, y, x + dx, y + dy, "K", 5);
      ell(x + dx, y + dy, 4.6, 4.6, 0.4, 2);
      dot(x + dx - 1, y + dy - 1, 2); dot(x + dx - 2, y + dy - 1, 2);
    }
    // 駒と緒止め
    poly([[41, 105], [47, 99], [61, 113], [55, 119]], "W", 2);
    line(45, 104, 56, 115, "K", 1);
    poly([[25, 123], [31, 117], [40, 126], [34, 132]], "K", 2);
    line(29, 122, 35, 128, "W", 1.4);
  }
  function scene(f, a) {
    bake("body", body);
    // 四本の弦と共鳴波
    for (let s = 0; s < 4; s++) {
      const o = (s - 1.5) * 4.2;
      const x0 = 50 + o * 0.72, y0 = 108 + o * 0.72, x1 = 121 + o * 0.62, y1 = 32 + o * 0.62;
      line(30 + o * 0.3, 122 + o * 0.3, x0, y0, "K", 1);
      const amp = 2.6 * Math.sin(a * 3 + s * 1.6), pts = [];
      for (let i = 0; i <= 26; i++) {
        const t = i / 26, w = Math.sin(t * Math.PI) * amp * Math.sin(t * Math.PI * (1 + s % 2));
        pts.push([x0 + (x1 - x0) * t + w * 0.72, y0 + (y1 - y0) * t + w * 0.68]);
      }
      path(pts, "K", 2.6);
      path(pts, "W", 1);
    }
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48, r = 45 + p * 5;
      if (p > 0.85) continue;
      const w = p < 0.45 ? 2.4 : 1.4;
      path(arc(CX, CY, r, r, 2.7, 3.45), "K", w);
      path(arc(CX, CY, r, r, 0.3, 0.75), "K", w);
    }
    twinkle(f, 6, 40, 80, 8);
    twinkle(f, 28, 136, 18, 6);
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
return inst_indian_tanpura_gourd_mono;
},
function(){
const ui_snap_magnet_grid_mono = (() => {
  // 磁石マークへ四角枠がぴたりと吸着するUI　1bit 12fps 48コマ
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

  function panel() {
    rrect(17, 33, 117, 112, 9, 0.6, 2);
    rrect(13, 29, 117, 112, 9, "W", 2.4);
    for (let x = 28; x <= 118; x += 22) for (let y = 33; y <= 137; y += 1) if (y % 4 < 2) dot(x, y, 1);
    for (let y = 48; y <= 130; y += 22) for (let x = 17; x <= 126; x += 1) if (x % 4 < 2) dot(x, y, 1);
    // 吸着先の案内線
    line(17, 70, 126, 70, hatch(1, 0, 6, 4), 2);
    line(72, 33, 72, 137, hatch(0, 1, 6, 4), 2);
  }
  // U字磁石：開口部が左下を向く
  function magnet() {
    const cx = 110, cy = 42, c = Math.SQRT1_2;
    const local = (x, y) => { const u = x - cx, v = y - cy; return [(u + v) * c, (v - u) * c]; };
    const shape = (p, q) => {
      if (q <= 0) { const r = Math.hypot(p, q); return r <= 26 && r >= 10; }
      return q <= 26 && Math.abs(p) <= 26 && Math.abs(p) >= 10;
    };
    area(70, 4, 148, 82, (x, y) => { const [p, q] = local(x, y); return shape(p, q) && q <= 13; }, (x, y) => {
      const [p, q] = local(x, y), r = q <= 0 ? Math.hypot(p, q) : Math.abs(p);
      if (r > 21 && r < 23.4) return p < 0 ? "W" : 0.4;
      return r > 18 ? 0.62 : r > 13 ? 0.8 : 0.96;
    }, 2.4);
    area(70, 4, 148, 82, (x, y) => { const [p, q] = local(x, y); return shape(p, q) && q > 15; }, (x, y) => {
      const r = Math.abs(local(x, y)[0]);
      return r > 20 ? (r < 23 ? "W" : 0.25) : r > 14 ? 0.12 : 0.55;
    }, 2.4);
  }
  function scene(f, a) {
    bake("panel", panel);
    bake("magnet", magnet);
    const ease = t => t * t * t;
    let k = 0;
    if (f >= 8 && f < 22) k = ease((f - 8) / 14);
    else if (f >= 22 && f < 38) k = 1;
    else if (f >= 38) k = (1 + Math.cos((f - 38) / 10 * Math.PI)) / 2;
    const x = Math.round(24 + 48 * k), y = Math.round(100 - 30 * k);
    // 出発地点の残像枠
    if (k > 0.05) for (let i = 0; i < 30; i++) if (i % 6 < 3) {
      dot(24 + i, 100, 1); dot(24 + i, 130, 1); dot(24, 100 + i, 1); dot(54, 100 + i, 1);
    }
    if (f >= 12 && f < 22) for (let i = 0; i < 3; i++) line(x - 16 - i * 2, y + 17 + i * 9, x - 5, y + 10 + i * 9, "K", 2);
    rect(x, y, 31, 31, "K", 2);
    rect(x + 3, y + 3, 25, 25, grad(x, y, x + 30, y + 30, 0.25, 0.75), 0);
    rect(x + 8, y + 8, 15, 15, "W", 1.4);
    line(x + 5, y + 5, x + 16, y + 5, "W", 2);
    for (const [hx, hy] of [[0, 0], [30, 0], [0, 30], [30, 30]]) {
      rect(x + hx - 4, y + hy - 4, 9, 9, "K", 0);
      rect(x + hx - 2, y + hy - 2, 5, 5, "W", 0);
    }
    // 磁力の弧
    for (let k2 = 0; k2 < 3; k2++) {
      const p = ((f * 2 + k2 * 16) % 48) / 48, d = 30 - p * 18;
      if (f >= 22 && f < 38) break;
      path(arc(96, 56, d, d, 1.75, 2.95), "K", p > 0.6 ? 2.4 : 1.4);
    }
    if (f >= 22 && f < 34) {
      const t = f - 22;
      for (let i = 0; i < 8; i++) {
        const an = i / 8 * TAU + 0.39, r0 = 25 + t * 1.6, r1 = r0 + 9 - t * 0.6;
        line(x + 15 + Math.cos(an) * r0, y + 15 + Math.sin(an) * r0, x + 15 + Math.cos(an) * r1, y + 15 + Math.sin(an) * r1, "K", 3);
      }
      spark(x, y, 10 - t * 0.7);
    }
    twinkle(f, 40, 122, 23, 7);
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
return ui_snap_magnet_grid_mono;
},
function(){
const ani_royal_flycatcher_mono = (() => {
  // 扇状の赤い冠羽をぱっと開くオウギタイランチョウ　1bit 12fps 48コマ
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

  function perch() {
    cap(19, 137, 137, 128, 6, 5, grad(80, 126, 81, 141, 0.2, 0.92), 2);
    cap(112, 130, 132, 117, 3, 2, 0.6, 1.6);
    for (let i = 0; i < 16; i++) {
      const x = 22 + i * 7.4, y = 137 - i * 0.55 + (hash(i, 2) * 5 - 2);
      line(x, y, x + 5, y - 0.4, "K", 1);
      line(x + 1, y - 2, x + 4, y - 2, "W", 1);
    }
    ell(134, 115, 6, 3.5, 0.35, 1.6, -0.6);
  }
  function bird() {
    // 尾
    poly([[96, 100], [139, 110], [136, 120], [134, 118], [130, 124], [94, 116]], grad(96, 104, 140, 122, 0.55, 0.85), 2);
    for (let i = 0; i < 3; i++) line(104, 105 + i * 5, 138, 111 + i * 4, "W", 1);
    // 胴
    ell(78, 100, 34, 24, ball(78, 96, 36, 27, 0.04, 0.78), 2.4, 0.32);
    // 腹の羽毛
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
      const x = 52 + i * 6 + (j % 2) * 3, y = 98 + j * 6;
      path([[x - 2, y], [x, y + 2], [x + 2, y]], "K", 1);
    }
    // 翼
    const wing = bez([72, 84], [100, 80], [112, 100], [124, 112], 18).concat(bez([124, 112], [106, 114], [78, 116], [70, 96], 14));
    poly(wing, grad(74, 84, 114, 114, 0.35, 0.92), 2);
    for (let i = 0; i < 4; i++) path(bez([76 + i * 2, 93 + i * 5], [90, 90 + i * 6], [104, 100 + i * 4], [118 - i * 3, 110 + i], 14), "W", 1);
    for (let i = 0; i < 5; i++) ell(78 + i * 6, 90 + i * 2.6, 2.2, 2.2, "W", 1);
    // 脚
    for (const x of [70, 88]) {
      line(x, 119, x - 1, 131, "K", 4);
      path([[x - 6, 134], [x - 1, 130], [x + 5, 133]], "K", 3);
    }
    // 頭
    ell(62, 75, 21, 20, ball(62, 75, 21, 20, 0.15, 0.85), 2.4);
    // 喉の白
    ell(55, 87, 13, 7, "W", 0, 0.15);
    for (let i = 0; i < 6; i++) dot(48 + i * 3, 89 + (i % 2) * 2, 1);
    // くちばし
    poly([[44, 72], [19, 78], [23, 81], [44, 83]], "K", 2);
    line(24, 78, 42, 74, "W", 1.4);
    line(26, 80, 43, 79, "W", 1);
    for (let i = 0; i < 3; i++) line(43, 80 + i * 2, 33, 84 + i * 4, "K", 1);
    // 目の帯
    path([[46, 72], [56, 69], [72, 70], [80, 76]], "K", 5);
    ell(56, 70, 6.5, 6.5, "W", 1.4);
    ell(55, 71, 4, 4.4, "K", 0);
    dot(53, 69, 2); dot(54, 69, 2); dot(53, 70, 2); dot(57, 73, 2);
    path([[50, 61], [58, 59], [66, 62]], "W", 1.4);
  }
  // 扇の冠羽 o=開き具合
  function crest(o, sway) {
    const n = 13, order = [0, 12, 1, 11, 2, 10, 3, 9, 4, 8, 5, 7, 6];
    for (const i of order) {
      const open = Math.PI * 1.01 + i / (n - 1) * Math.PI * 0.98;
      const shut = Math.PI * 1.86 + i / (n - 1) * 0.34;
      const an = shut + (open - shut) * o + sway * (i - 6) * 0.004;
      const len = 36 + 15 * o + (i % 2 ? -4 : 2);
      const bx = 66, by = 66;
      const tx = bx + Math.cos(an) * len, ty = by + Math.sin(an) * len * 1.02;
      const mx = bx + Math.cos(an) * len * 0.45, my = by + Math.sin(an) * len * 0.45;
      cap(bx, by, tx, ty, 1.5, 4.2, 0.75, 1.6);
      line(mx, my, tx, ty, "W", 1);
      ell(tx, ty, 6, 6, "K", 1.6);
      ell(tx, ty, 4.2, 4.2, "W", 0);
      ell(tx + Math.cos(an) * 0.8, ty + Math.sin(an) * 0.8, 2.4, 2.4, "K", 0);
      dot(tx - 1, ty - 1, 2);
    }
  }
  function scene(f, a) {
    bake("perch", perch);
    let o = 1;
    if (f >= 20 && f < 28) o = (1 + Math.cos((f - 20) / 8 * Math.PI)) / 2;
    else if (f >= 28 && f < 35) o = 0;
    else if (f >= 35 && f < 45) { const t = (f - 35) / 10; o = 1 - Math.pow(1 - t, 3) + Math.sin(t * Math.PI) * 0.08; }
    crest(o, Math.sin(a * 3));
    bake("bird", bird);
    if (f === 30 || f === 31 || f === 32) {
      ell(56, 70, 5, 5, 0.6, 0);
      path([[51, 70], [55, 73], [61, 70]], "K", 2);
    }
    for (let i = 0; i < 5; i++) line(63 + i * 2, 57 + i, 70 + i * 3, 56 + i * 2, "K", 1.6);
    twinkle(f, 0, 24, 40, 7);
    twinkle(f, 44, 120, 46, 8);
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
return ani_royal_flycatcher_mono;
},
function(){
const food_japanese_nikumaki_onigiri_mono = (() => {
  // 甘辛い照り焼き肉で俵ご飯を巻く肉巻きおにぎり　1bit 12fps 48コマ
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

  function plate() {
    ell(78, 122, 68, 21, grad(30, 108, 120, 142, 0, 0.5), 2.4);
    ell(78, 118, 66, 18, "W", 1);
    ell(78, 118, 55, 13, grad(78, 105, 78, 132, 0.3, 0), 0);
    path(arc(78, 118, 60, 15.5, 0.2, 2.95), hatch(1, 0, 5, 3), 1.4);
  }
  // 俵：左端に米の断面、胴は照り焼き肉
  function roll(x, y, len, r, seed) {
    const body = [].concat(arc(x + len, y, r * 0.55, r, -Math.PI / 2, Math.PI / 2), arc(x, y, r * 0.55, r, Math.PI / 2, Math.PI * 1.5));
    poly(body, (X, Y) => {
      const v = (Y - y) / r, wob = Math.sin((X + Y * 0.6) * 0.42 + seed) * 0.12;
      return clamp(0.12 + Math.abs(v + 0.45) * 0.62 + wob);
    }, 2.4);
    // 肉の巻き目
    for (let k = 1; k < 4; k++) {
      const bx = x + len * k / 4 + (hash(k, seed) * 6 - 3);
      const fold = bez([bx - 3, y - r + 1], [bx + 9, y - r * 0.4], [bx + 6, y + r * 0.4], [bx - 1, y + r - 1], 14);
      path(fold, "K", 2);
      path(fold.map(p => [p[0] + 3, p[1]]).slice(1, 9), "W", 1);
    }
    for (let i = 0; i < 40; i++) {
      const px = x + hash(i, seed) * len, py = y - r * 0.7 + hash(seed, i) * r * 1.5;
      dot(px, py, 1); dot(px + 1, py, 1);
    }
    // 脂身の筋
    for (let k = 0; k < 3; k++) {
      const p = [];
      for (let i = 0; i <= 10; i++) p.push([x + 10 + i * (len - 8) / 10, y - r * 0.55 + k * r * 0.55 + Math.sin(i * 1.3 + k * 2 + seed) * 2.6]);
      path(p, "W", k === 1 ? 2.4 : 1.4);
    }
    // 米の断面
    ell(x, y, r * 0.66, r - 1, 0.55, 2);
    ell(x, y, r * 0.66 - 2, r - 4, "W", 1);
    // 米粒
    for (let j = -2; j <= 2; j++) for (let i = -1; i <= 1; i++) {
      const px = x + i * 6 + (j % 2) * 3 + hash(j, seed + i) * 2 - 1, py = y + j * 4.8;
      if (((px - x) / (r * 0.66 - 4)) ** 2 + ((py - y) / (r - 6)) ** 2 > 0.9) continue;
      path(arc(px, py, 2.6, 1.8, 0.1, 3.2), "K", 1);
    }
  }
  function sesame(x, y, an) {
    ell(x, y, 3, 1.8, "W", 1.4, an);
  }
  function negi(x, y) {
    ell(x, y, 4, 3, "K", 1);
    ell(x, y, 3, 2, "W", 0);
    ell(x, y, 1.2, 0.8, 0.7, 0);
  }
  function food() {
    roll(27, 101, 40, 18, 1);
    roll(84, 104, 40, 17, 2);
    roll(52, 70, 46, 19, 3);
    for (const [x, y, an] of [[60, 56, 0.4], [70, 60, -0.5], [88, 57, 0.8], [97, 63, -0.2], [39, 89, 0.3], [56, 92, -0.6], [96, 93, 0.5], [115, 96, -0.4], [80, 66, 0.1]]) sesame(x, y, an);
    negi(73, 52); negi(81, 55); negi(68, 53); negi(78, 49); negi(45, 85); negi(106, 89); negi(51, 87);
  }
  function scene(f, a) {
    bake("plate", plate);
    bake("food", food);
    // たれの艶が流れる
    const sweep = f * 4 - 20;
    for (const [x, y, w] of [[36, 90, 26], [62, 60, 34], [93, 94, 25]]) {
      const p = x + ((sweep + y) % 96) - 30;
      for (let i = 0; i < 9; i++) {
        const X = p + i;
        if (X > x && X < x + w) { line(X, y - 1, X - 4, y + 4, "W", 1); }
      }
      line(x + 2, y - 2, x + 8, y - 3, "W", 2);
    }
    steam(46, 62, 34, f, 0);
    steam(77, 42, 30, f, 1);
    steam(112, 76, 36, f, 2);
    twinkle(f, 10, 58, 64, 6);
    twinkle(f, 34, 110, 100, 6);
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
return food_japanese_nikumaki_onigiri_mono;
}
]);
