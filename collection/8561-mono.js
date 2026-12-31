window.pixelBatch("8561-mono",[
function(){
const body_snail_tentacles_mono = (() => {
  // 触れると引っ込むカタツムリの角目　1bit 12fps 48コマ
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
  function leaf() {
    poly([[15, 134], [34, 126], [70, 128], [112, 126], [146, 134], [124, 142], [88, 146], [48, 144], [24, 141]], (x, y) => (y > 136 ? 0.72 : 0.5), 2);
    stroke([[21, 135], [70, 137], [140, 134]], 2, "W");
    for (let x = 32; x < 126; x += 16) {
      stroke([[x, 137], [x + 10, 131]], 1.2, "W");
      stroke([[x + 2, 137], [x + 11, 142]], 1.2, "W");
    }
  }
  function body() {
    // 足と首
    poly([[14, 128], [30, 117], [80, 112], [92, 96], [96, 82], [106, 74], [124, 74], [134, 84], [136, 100], [130, 116], [140, 124], [136, 133], [110, 136], [50, 135], [24, 133]],
      (x, y) => (hash(x >> 1, y >> 1) > 0.9 && y > 88 ? "K" : y > 126 ? 0.45 : sph(110, 98, 44, 44, 0, 0.45)(x, y)), 2.4);
    for (let x = 26; x < 132; x += 8) stroke([[x, 130], [x + 3, 133]], 1.4, "K");
    // 殻
    const cx = 56, cy = 86;
    ell(cx, cy, 38, 37, (x, y) => {
      const dx = x - cx - 3, dy = y - cy - 3, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const s = ((r - a * 13 / TAU) % 13 + 13) % 13;
      const shade = sph(cx, cy, 38, 37, 0.1, 0.85)(x, y);
      if (s < 2.2) return "K";
      if (s < 4.2) return shade > 0.6 ? 0.3 : "W";
      return ((r | 0) % 3 === 0 && s > 9) ? "K" : shade;
    }, 2.8);
    ell(cx - 17, cy - 21, 7, 3.4, "W", 0, -0.7);
  }
  function horn(x0, y0, x1, y1, len, sway, r) {
    const tip = [x0 + (x1 - x0) * len + sway, y0 + (y1 - y0) * len];
    const p = bez([x0, y0], [x0 + (x1 - x0) * len * 0.4 - sway * 0.4, y0 + (y1 - y0) * len * 0.6], tip, 8);
    for (let i = 0; i < 8; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 5.4 - i * 0.3, 5.1 - i * 0.3, "K", 0);
    for (let i = 0; i < 8; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 3.4 - i * 0.2, 3.2 - i * 0.2, i % 2 ? "W" : 0.12, 0);
    return tip;
  }
  function scene(f) {
    bake("leaf", leaf);
    bake("body", body);
    const t = f / P * TAU;
    const pull = c => { const d = (f - c + P) % P; return d < 6 ? d / 6 : d < 12 ? 1 : d < 22 ? 1 - (d - 12) / 10 : 0; };
    for (const [bx, ex, ey, c, ph] of [[108, 96, 24, 4, 0], [122, 140, 30, 26, 2]]) {
      const len = 1 - 0.55 * pull(c);
      const tip = horn(bx, 80, ex, ey, len, 3 * Math.sin(t * 2 + ph), 0);
      ell(tip[0], tip[1], 7.6, 7.6, sph(tip[0], tip[1], 8, 8, 0, 0.4), 2);
      ell(tip[0] + 1, tip[1], 4, 4.4, "K", 0);
      rect(tip[0] - 1, tip[1] - 3, 2, 2, "W");
    }
    const k = 1 - 0.3 * pull(4);
    for (const [x1, y1] of [[146, 96], [145, 112]]) {
      const tip = horn(130, y1 - 4, x1, y1, k, 0, 0);
      ell(tip[0] - 1, tip[1], 3.4, 3.4, "W", 1.8);
    }
    // 顔
    const shy = pull(4) > 0.5;
    if (shy) stroke([[107, 92], [112, 95], [117, 92]], 2.2, "K");
    else { ell(112, 93, 3, 3.6, "K", 0); rect(111, 91, 2, 2, "W"); }
    stroke(bez([120, 105], [126, 110], [132, 104], 8), 2.2, "K");
    for (let i = 0; i < 3; i++) stroke([[104 + i * 4, 104], [102 + i * 4, 108]], 1.2, "K");
    twinkle(f, P, 14, 32, 62, 6);
    twinkle(f, P, 34, 22, 116, 5);
    twinkle(f, P, 40, 72, 52, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return body_snail_tentacles_mono;
},
function(){
const play_mahjong_tile_wall_mono = (() => {
  // 二段に積まれた麻雀牌の緑の牌山　1bit 12fps 48コマ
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

  const P = 48, TW = 17;
  const felt = (x, y) => (hash(x, y) > 0.9 ? "W" : 0.75);
  function mat() {
    poly([[24, 68], [143, 68], [132, 138], [11, 138]], felt, 2.4);
    stroke([[28, 72], [138, 72], [129, 133], [16, 133], [28, 72]], 1.4, "W");
    poly([[11, 138], [132, 138], [132, 144], [11, 144]], 0.9, 2);
    poly([[132, 138], [143, 68], [143, 74], [132, 144]], 0.6, 2);
    rect(17, 140, 110, 1, "W");
    // 牌山の影
    poly([[20, 108], [137, 108], [142, 94], [140, 112], [134, 116], [22, 116]], "K", 0);
  }
  // 伏せ牌：上面は緑の背、手前は緑と白の二層
  function tile(x, y, top) {
    if (top) poly([[x, y], [x + TW, y], [x + TW + 10, y - 15], [x + 10, y - 15]], (px, py) => ((px + py) % 4 === 0 && py % 2 === 0 ? "W" : 0.62), 1.6);
    if (top) stroke([[x + 12, y - 13], [x + TW + 7, y - 13]], 1.4, "W");
    rect(x, y, TW + 1, 8, 0.7, 1.6);
    rect(x + 2, y + 2, 2, 5, "W");
    rect(x, y + 8, TW + 1, 12, (px) => (px > x + TW - 4 ? 0.2 : "W"), 1.6);
    rect(x, y + 8, TW + 1, 1, "K");
  }
  function side(x, y) {
    poly([[x + TW, y], [x + TW + 10, y - 15], [x + TW + 10, y - 7], [x + TW, y + 8]], 0.88, 1.6);
    poly([[x + TW, y + 8], [x + TW + 10, y - 7], [x + TW + 10, y + 5], [x + TW, y + 20]], 0.38, 1.6);
  }
  function wall(n, y, top) {
    for (let i = 0; i < n; i++) tile(14 + i * TW, y, top || i === 6);
    side(14 + (n - 1) * TW, y);
  }
  function faceUp(x, y, kind) {
    poly([[x, y + 15], [x + 20, y + 15], [x + 24, y + 10], [x + 24, y + 14], [x + 20, y + 20], [x, y + 20]], 0.55, 2);
    rr(x, y - 6, 20, 22, 3, "W", 2);
    if (kind === 0) {
      for (const [a, b] of [[6, 0], [14, 0], [10, 5], [6, 10], [14, 10]]) {
        ell(x + a, y - 1 + b, 2.8, 2.8, "K", 0);
        rect(x + a - 1, y - 2 + b, 2, 2, "W");
      }
    } else {
      for (const a of [5, 10, 15]) for (const b of [-2, 8]) {
        rect(x + a - 1, y + b, 3, 7, "K");
        rect(x + a, y + b + 3, 1, 1, "W");
      }
    }
  }
  function die(x, y) {
    poly([[x, y], [x + 14, y], [x + 20, y - 6], [x + 6, y - 6]], 0.1, 1.8);
    poly([[x + 14, y], [x + 20, y - 6], [x + 20, y + 8], [x + 14, y + 14]], 0.55, 1.8);
    rect(x, y, 15, 14, "W", 1.8);
    for (const [a, b] of [[4, 3], [10, 9], [7, 6]]) ell(x + a, y + b, 1.5, 1.5, "K", 0);
    ell(x + 10, y - 3, 1.8, 1, "K", 0);
  }
  function fixed() {
    mat();
    wall(7, 90, false);
    wall(6, 72, true);
    faceUp(28, 119, 0);
    faceUp(55, 119, 1);
    die(104, 122);
  }
  function scene(f) {
    bake("fixed", fixed);
    const u = f < 8 ? 0 : f < 18 ? (f - 8) / 10 : f < 32 ? 1 : f < 42 ? 1 - (f - 32) / 10 : 0;
    const e = u * u * (3 - 2 * u);
    const lift = Math.round(24 * e), x = 14 + 6 * TW, y = 72 - lift;
    const at = rot(x + 12, y + 8, 0.24 * e);
    const q = p => p.map(v => at(v[0], v[1]));
    if (lift < 2) { tile(x, y, true); side(x, y); }
    else {
      poly(q([[-12, -8], [5, -8], [15, -23], [-2, -23]]), 0.62, 1.8);
      stroke(q([[0, -21], [12, -21]]), 1.4, "W");
      poly(q([[5, -8], [15, -23], [15, -15], [5, 0]]), 0.88, 1.8);
      poly(q([[5, 0], [15, -15], [15, -3], [5, 12]]), 0.38, 1.8);
      poly(q([[-12, -8], [6, -8], [6, 0], [-12, 0]]), 0.7, 1.8);
      poly(q([[-12, 0], [6, 0], [6, 12], [-12, 12]]), "W", 1.8);
      stroke(q([[-12, 0], [6, 0]]), 1.2, "K");
      for (let i = 0; i < 3; i++) stroke([[x + 3 + i * 7, y + 24], [x + 3 + i * 7, y + 24 + lift / 4]], 1.6, "W", 1.3);
    }
    twinkle(f, P, 18, x + 24, 24, 7);
    twinkle(f, P, 2, 34, 56, 6);
    twinkle(f, P, 34, 70, 40, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return play_mahjong_tile_wall_mono;
},
function(){
const appl_electric_cheese_grater_mono = (() => {
  // チーズを細く削り出す電動チーズ削り器　1bit 12fps 24コマ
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

  const P = 24;
  function fixed() {
    // 受け皿
    ell(46, 138, 38, 8, lin(10, 132, 80, 146, 0, 0.5), 2);
    ell(46, 137, 29, 4.5, 0.12, 1);
    // 本体
    for (const x of [88, 126]) rr(x, 134, 12, 10, 2, 0.8, 2);
    rr(78, 40, 62, 96, 20, (x, y) => sph(100, 70, 58, 86, 0, 0.55)(x, y), 2.6);
    stroke(bez([86, 62], [87, 46], [106, 46], 10), 3, "W");
    stroke([[86, 124], [132, 124]], 2, "K");
    rect(92, 129, 34, 2, 0.6);
    ell(112, 70, 13, 13, "W", 2.2);
    ell(112, 70, 9.5, 9.5, sph(112, 70, 10, 10, 0.3, 1), 1.6);
    ell(108, 66, 2.6, 2, "W", 0);
    for (let i = 0; i < 3; i++) rr(98 + i * 10, 108, 7, 5, 2, "W", 1.5);
    for (let i = 0; i < 4; i++) stroke([[100, 90 + i * 4], [126, 90 + i * 4]], 1.4, 0.7);
    // 削り口
    poly([[30, 92], [70, 92], [62, 108], [36, 108]], cyl(30, 70, 0.1, 0.8), 2);
  }
  function drum(f) {
    // 筒の外枠
    rect(68, 58, 14, 40, cyl(68, 81, 0.2, 0.8), 2);
    area(24, 60, 68, 96, () => true, (x, y) => {
      const v = (y - 78) / 18;
      return 0.04 + 0.7 * cl(Math.abs(v + 0.35) * 0.8);
    }, 2.4);
    const a = f / P * TAU / 2;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 4; col++) {
        const t = row * TAU / 8 + (col % 2) * TAU / 16 + a;
        const c = Math.cos(t);
        if (c < 0.15) continue;
        const y = 78 + Math.sin(t) * 16, x = 32 + col * 10;
        ell(x, y, 2.8, 2.8 * c, "K", 0);
        stroke([[x - 2, y + 2.8 * c + 1], [x + 2, y + 2.8 * c + 1]], 1.2, "W");
      }
    }
    ell(24, 78, 6, 18, lin(18, 62, 30, 96, 0, 0.65), 2.4);
    ell(24, 78, 2.6, 6, 0.8, 1.2);
  }
  function chute(f) {
    const push = Math.round(5 + 5 * Math.sin(f / P * TAU));
    rect(46, 24 + push, 10, 28, cyl(46, 55, 0, 0.8), 2);
    rr(34, 12 + push, 34, 12, 5, lin(34, 12 + push, 62, 26 + push, 0.3, 0.9), 2.4);
    stroke([[39, 16 + push], [54, 15 + push]], 2.4, "W");
    poly([[32, 44], [70, 44], [66, 60], [36, 60]], lin(32, 44, 70, 60, 0, 0.55), 2.4);
    rect(30, 41, 43, 6, "W", 2);
    stroke([[40, 49], [42, 56]], 2, "W");
    for (let x = 46; x < 62; x += 7) rect(x, 49, 3, 9, 0.6);
  }
  function scene(f) {
    bake("fixed", fixed);
    chute(f);
    drum(f);
    // 削れたチーズ
    for (let i = 0; i < 16; i++) {
      const u = (f / P + i * 0.618) % 1;
      const x = 50 + ((i * 7) % 26) - 13 + (i % 2 ? 4 : -4) * u, y = 110 + u * 20;
      const a = i * 1.3 + u * 4;
      stroke([[x - Math.cos(a) * 3, y - Math.sin(a) * 3], [x, y + 1], [x + Math.cos(a) * 3, y + Math.sin(a) * 3]], 2, "W", 1.2);
    }
    group(() => {
      poly([[22, 137], [30, 130], [38, 128], [44, 121], [54, 122], [60, 129], [68, 131], [72, 137], [60, 140], [34, 140]], (x, y) => (hash(x >> 1, y >> 1) > 0.8 ? 0.5 : "W"), 0);
      for (let i = 0; i < 26; i++) {
        const x = 28 + (i * 17) % 38, y = 138 - ((i * 7) % 11) * (1 - Math.abs(x - 47) / 30);
        stroke([[x, y], [x + 4, y + (i % 3) - 1]], 1, "K");
      }
    }, 2);
    twinkle(f, P, 3, 130, 36, 7);
    twinkle(f, P, 15, 20, 56, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return appl_electric_cheese_grater_mono;
},
function(){
const stat_wax_seal_warmer_stove_mono = (() => {
  // 封蝋スプーンを温める小さな木製蝋炉　1bit 12fps 48コマ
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
  const wood = (x0, x1) => (x, y) => {
    const d = cyl(x0, x1, 0.12, 0.88)(x, y);
    return (x + Math.round(2.4 * Math.sin(y / 9 + x / 13))) % 8 === 0 ? Math.min(1, d + 0.45) : d;
  };
  function stove() {
    ell(64, 136, 45, 8, wood(18, 110), 2.4);
    rect(26, 78, 77, 56, wood(26, 102), 2.4);
    ell(64, 134, 38, 7, wood(26, 102), 0);
    stroke(bez([27, 130], [64, 144], [101, 130], 16), 2, "K");
    for (const y of [86, 122]) {
      stroke(bez([26, y], [64, y + 9], [102, y], 16), 5, 0.3, 1.5);
      stroke(bez([27, y - 1], [64, y + 8], [101, y - 1], 16), 1.4, "W");
    }
    ell(64, 78, 39, 9, wood(25, 103), 2);
    ell(64, 77, 29, 5.6, "K", 0);
    // 焚き口
    area(44, 92, 84, 127, (x, y) => (x - 64) * (x - 64) / 400 + Math.min(0, y - 111) * Math.min(0, y - 111) / 361 <= 1 && y <= 126, "K", 3);
    area(47, 95, 81, 123, (x, y) => (x - 64) * (x - 64) / 289 + Math.min(0, y - 111) * Math.min(0, y - 111) / 256 <= 1 && y <= 123,
      (x, y) => 1 - 0.55 * cl(1 - Math.hypot(x - 64, (y - 108) * 0.9) / 19), 0);
  }
  function candle() {
    rect(56, 114, 17, 12, cyl(56, 72, 0, 0.6), 2);
    ell(64, 114, 8, 2.5, "W", 1.2);
    rect(59, 115, 2, 5, "W");
  }
  function spoon() {
    // 支えの五徳
    for (const x of [44, 82]) stroke([[x, 76], [x + (x < 64 ? 4 : -4), 64]], 3.4, 0.5, 1.8);
    // 柄
    stroke([[88, 58], [108, 50]], 5, lin(88, 50, 108, 62, 0, 0.6), 2);
    cap(106, 51, 138, 37, 5, 7, (x, y) => ((x * 2 + y * 5) % 17 < 3 ? "K" : 0.45), 2.4);
    stroke([[110, 46], [134, 35]], 1.6, "W");
    ell(106, 51, 4, 6, 0.2, 1.6, -0.4);
    // 匙の皿
    poly([[34, 58], [94, 58], [88, 68], [76, 74], [52, 74], [40, 68]], lin(34, 58, 90, 74, 0.05, 0.75), 2.4);
    ell(64, 57, 31, 10, "W", 2.2);
    ell(64, 58, 26, 7.5, 0.7, 1);
    stroke(bez([44, 68], [52, 72], [62, 72], 8), 1.6, "W");
  }
  function seal() {
    ell(128, 136, 16, 6, lin(112, 130, 144, 142, 0.1, 0.8), 2);
    rect(113, 126, 31, 10, cyl(113, 143, 0, 0.85), 2);
    ell(128, 126, 15, 4, 0.1, 1.5);
    cap(128, 122, 128, 108, 8, 4.5, wood(120, 137), 2);
    ell(128, 100, 10, 10, sph(128, 100, 10, 10, 0.1, 0.95), 2.2);
    ell(124, 96, 2.6, 2, "W", 0);
    rect(122, 119, 13, 3, "W", 1.2);
  }
  function beadsWax() {
    for (const [x, y, r] of [[18, 143, 4.4], [29, 140, 3.6], [15, 133, 3.4]]) {
      ell(x, y, r, r * 0.75, sph(x, y, r, r, 0.3, 1), 1.8);
      rect(x - 2, y - 2, 2, 1, "W");
    }
  }
  function scene(f) {
    bake("stove", stove);
    bake("seal", seal);
    bake("beads", beadsWax);
    const t = f / P * TAU;
    // 炎
    const sx = Math.sin(t * 3) * 2.2, h = 19 + 2.5 * Math.sin(t * 5 + 1);
    poly([[64 + sx, 111 - h], [68 + sx * 0.4, 103], [70, 108], [68, 112], [64, 113], [60, 112], [58, 108], [60 + sx * 0.4, 103]], "W", 1.6);
    poly([[64 + sx * 0.5, 102], [66, 108], [64, 111], [62, 108]], 0.45, 0);
    bake("candle", candle);
    bake("spoon", spoon);
    // 封蝋の艶
    const gx = 62 + Math.round(Math.sin(t) * 12);
    ell(64, 59, 23, 5.6, (x, y) => (Math.abs(x - gx - (y - 59)) < 2.4 ? "W" : 0.86), 0);
    stroke([[gx - 12, 56], [gx - 5, 55]], 1.8, "W");
    const b = (f % 16) / 16;
    if (b < 0.7) { ell(76 - (f >> 4) * 9, 59, 1 + 2.4 * b, 1 + 2 * b, 0.3, 1); }
    steam(50, 44, 28, f, P, 1);
    steam(68, 43, 30, f, P, 3);
    steam(82, 45, 26, f, P, 5);
    twinkle(f, P, 8, 122, 76, 6);
    twinkle(f, P, 30, 22, 62, 6);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return stat_wax_seal_warmer_stove_mono;
},
function(){
const furn_vinyl_listening_stand_mono = (() => {
  // レコードを前面に飾る木製リスニング台　1bit 12fps 48コマ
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
  const walnut = d => (x, y) => ((y + Math.round(2.2 * Math.sin(x / 17 + y))) % 5 === 0 && hash(x >> 4, y) > 0.3 ? Math.min(1, d + 0.3) : d);
  function record() {
    ell(105, 52, 33, 33, "K", 2.4);
    for (const r of [29, 25, 21, 17]) {
      area(105 - r, 52 - r, 105 + r, 52 + r, (x, y) => Math.abs(Math.hypot(x - 105, y - 52) - r) < 0.55, (x, y) => (Math.cos(Math.atan2(y - 52, x - 105) + 0.8) > 0.5 ? "W" : 0.75), 0);
    }
    ell(105, 52, 12, 12, "W", 1.5);
    ell(105, 52, 8, 8, 0.4, 0);
    ell(105, 52, 2, 2, "K", 0);
  }
  function stand() {
    for (const [a, b] of [[24, 18], [128, 134]]) poly([[a - 5, 126], [a + 7, 126], [b + 4, 144], [b - 2, 144]], walnut(0.75), 2);
    rect(14, 92, 128, 40, walnut(0.62), 2.4);
    rect(20, 98, 116, 30, "K", 1);
    let x = 22, i = 0;
    const W = [6, 4, 7, 5, 3, 8, 5, 6, 4, 7, 5, 4, 6, 8, 5, 4, 6, 3];
    const T = ["W", 0.55, 0.12, "W", 0.8, 0.3, "W", 0.12, 0.65, "W", 0.4, 0.05, 0.75, 0.2, "W", 0.5, 0.1, 0.6];
    while (x < 132) {
      const w = Math.min(W[i % W.length], 134 - x), top = 100 + (i * 3) % 4;
      const lean = i === 12 ? 4 : 0;
      poly([[x + lean, top], [x + w - 1 + lean, top], [x + w - 1, 128], [x, 128]], T[i % T.length], 1.2);
      if (w > 3) { rect(x + 1, top + 5 + (i % 3), w - 3, 2, T[i % T.length] === "W" ? "K" : "W"); }
      x += w + (i === 11 ? 4 : 1); i++;
    }
    rect(10, 84, 136, 9, walnut(0.3), 2.4);
    rect(12, 85, 132, 2, "W");
    stroke([[18, 135], [138, 135]], 1, "W");
  }
  function jacket(f) {
    const x = 20, y = 14, w = 70;
    rect(x, y, w, w, "W", 2.6);
    area(x + 5, y + 5, x + w - 6, y + w - 6, () => true, (px, py) => {
      if (py < y + 44) {
        const d = Math.hypot(px - 55, py - 45);
        if (d < 15) return (py > y + 30 && py % 4 === 0) ? "K" : "W";
        if (d < 19 && (px + py) % 2 === 0) return 0.25;
        return lin(0, y, 0, y + 44, 0.95, 0.3)(px, py);
      }
      return (py % 5 === 0 && Math.abs(px - 55 + 6 * Math.sin(py)) < 22 - (py - y - 44)) ? "W" : 0.82;
    }, 1.5);
    poly([[25, 62], [37, 51], [46, 58], [52, 61], [25, 66]], "K", 0);
    poly([[58, 62], [72, 49], [85, 59], [85, 66]], "K", 0);
    stroke([[25, 62], [37, 51], [46, 58], [52, 61]], 1.2, "W");
    stroke([[58, 62], [72, 49], [85, 59]], 1.2, "W");
    for (const [a, b] of [[31, 24], [42, 33], [74, 22], [80, 36], [66, 29]]) rect(a, b, 2, 2, "W");
    const sweep = (f / P) * 200 - 40;
    area(x, y, x + w - 1, y + w - 1, (px, py) => { const d = px - x + (py - y) * 0.6 - sweep; return (d >= 0 && d < 7) || (d >= 11 && d < 13); },
      (px, py) => ((px + py) % 2 ? "W" : null), 0);
  }
  function plant() {
    for (const [x, y, a] of [[124, 66, -1.2], [134, 68, -0.6], [118, 71, -2.1], [131, 58, -1.5]]) {
      ell(x, y, 8, 3.6, 0.55, 1.8, a);
      stroke([[x - Math.cos(a) * 5, y - Math.sin(a) * 5], [x + Math.cos(a) * 5, y + Math.sin(a) * 5]], 1, "W");
    }
    poly([[115, 73], [137, 73], [133, 84], [119, 84]], cyl(115, 137, 0, 0.75), 2);
    rect(114, 72, 25, 4, "W", 1.6);
  }
  function scene(f) {
    bake("record", record);
    const a = f / P * TAU;
    for (let i = 0; i < 2; i++) {
      const t = a + i * Math.PI;
      ell(105 + Math.cos(t) * 5.5, 52 + Math.sin(t) * 5.5, 1.8, 1.8, "K", 0);
    }
    bake("stand", stand);
    jacket(f);
    bake("plant", plant);
    twinkle(f, P, 6, 90, 19, 7);
    twinkle(f, P, 22, 130, 34, 5);
    twinkle(f, P, 34, 56, 110, 6);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return furn_vinyl_listening_stand_mono;
},
function(){
const dev_vinyl_cleaning_machine_mono = (() => {
  // レコード盤の埃を洗う卓上超音波洗浄機　1bit 12fps 48コマ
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

  const P = 48, CX = 70, CY = 70;
  function platter(f) {
    ell(CX, CY, 56, 56, "K", 2.4);
    const a = f / P * TAU;
    for (const r of [52, 47, 42, 37, 32, 27]) {
      area(CX - r, CY - r, CX + r, CY, (x, y) => Math.abs((x - CX) * (x - CX) + (y - CY) * (y - CY) - r * r) < r * 1.05, (x, y) => {
        const g0 = Math.atan2(y - CY, x - CX);
        return Math.cos(g0 + 2.2) > 0.72 ? "W" : Math.cos(g0 + 0.7) > 0.9 ? 0.5 : 0.86;
      }, 0);
    }
    // 回転する傷とほこり
    for (let i = 0; i < 6; i++) {
      const t = a + i * TAU / 6, r = 30 + (i * 11) % 22;
      rect(CX + Math.cos(t) * r - 1, CY + Math.sin(t) * r - 1, 2, 2, "W");
    }
    ell(CX, CY, 21, 21, "W", 1.6);
    for (let i = 0; i < 2; i++) {
      const at = rot(CX, CY, a + i * Math.PI);
      poly([at(6, -2), at(17, -9), at(19, 0), at(17, 9), at(6, 2)], i ? 0.3 : 0.7, 0);
    }
    stroke([rot(CX, CY, a + Math.PI / 2)(-7, -13), rot(CX, CY, a + Math.PI / 2)(7, -13)], 2.4, "K");
    ell(CX, CY, 5, 5, sph(CX, CY, 5, 5, 0, 0.9), 2);
  }
  function arm() {
    rect(132, 48, 12, 46, cyl(132, 143, 0.2, 0.9), 2);
    stroke([[138, 50], [128, 40], [CX + 4, CY - 2]], 5, lin(70, 30, 140, 70, 0.05, 0.5), 2);
    ell(138, 50, 6, 6, sph(138, 50, 6, 6, 0, 0.9), 2);
    ell(CX, CY, 7, 7, sph(CX, CY, 7, 7, 0, 0.7), 2);
    rect(CX - 3, CY - 3, 2, 2, "W");
  }
  function tank() {
    for (const x of [18, 126]) rect(x, 140, 14, 6, 0.85, 1.6);
    rr(10, 86, 136, 55, 5, lin(10, 86, 40, 141, 0, 0.5), 2.6);
    rect(12, 122, 133, 18, 0.82, 0);
    stroke([[12, 122], [144, 122]], 2, "K");
    stroke([[12, 124], [144, 124]], 1.2, "W");
    ell(30, 132, 6, 6, "W", 1.8);
    stroke([[30, 132], [33, 128]], 2, "K");
    rr(48, 128, 44, 8, 2, "K", 1);
    for (let i = 0; i < 4; i++) rect(52 + i * 8, 131, 4, 2, "W");
    for (const x of [108, 120, 132]) ell(x, 132, 3, 3, "W", 1.5);
    rect(18, 94, 118, 24, "W", 2);
  }
  function scene(f) {
    platter(f);
    bake("tank", tank);
    // 水槽の中
    area(20, 96, 133, 115, () => true, (x, y) => {
      const surf = 100 + 1.6 * Math.sin(x / 7 + f * TAU / 24);
      if (y < surf - 1) return "W";
      if (y < surf + 1) return "K";
      const inside = (x - CX) * (x - CX) + (y - CY) * (y - CY) <= 56 * 56;
      if (inside) {
        const r = Math.sqrt((x - CX) * (x - CX) + (y - CY) * (y - CY));
        return (Math.round(r + Math.sin(x / 5 + f * TAU / 16)) % 6 === 0) ? "W" : 0.88;
      }
      return (y - Math.round(surf)) % 5 === 3 && Math.sin(x / 4 - f * TAU / 12) > 0.3 ? "W" : 0.35;
    }, 0);
    for (let i = 0; i < 16; i++) {
      const u = (f / 24 + i * 0.618) % 1;
      const x = 23 + (i * 29) % 108 + Math.sin(u * 8 + i) * 2, y = 114 - u * 12, r = 1 + (i % 3) * 0.8;
      ell(x, y, r, r, "W", 1.2);
    }
    bake("arm", arm);
    stroke([[136, 90], [140, 90]], 2, "W");
    if (f % 12 < 6) rect(137, 82, 3, 3, "W", 1.5);
    twinkle(f, P, 4, 36, 92, 6);
    twinkle(f, P, 18, 108, 94, 5);
    twinkle(f, P, 30, 32, 40, 7);
    twinkle(f, P, 40, 104, 30, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return dev_vinyl_cleaning_machine_mono;
},
function(){
const street_park_water_wheel_play_mono = (() => {
  // 水を汲み上げて流す公園の木製水遊び樋　1bit 12fps 48コマ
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

  const P = 48, WX = 50, WY = 78;
  const wood = d => (x, y) => ((x * 3 + y * 7) % 31 < 3 ? Math.min(1, d + 0.4) : d);
  function beam(x0, y0, x1, y1, w, d) {
    stroke([[x0, y0], [x1, y1]], w, wood(d), 2);
  }
  function basin() {
    poly([[10, 124], [146, 124], [141, 142], [128, 146], [28, 146], [15, 142]], (x, y) => ((x + (y > 134 ? 9 : 0)) % 18 === 0 || y === 134 ? "W" : 0.7), 2.4);
    ell(78, 124, 68, 8, wood(0.25), 2);
    ell(78, 124, 61, 5, 0.6, 1);
  }
  function frame() {
    beam(WX, WY, 26, 124, 6, 0.55);
    beam(WX, WY, 70, 124, 6, 0.55);
    beam(34, 108, 62, 108, 4, 0.35);
    // 樋の脚
    beam(94, 52, 94, 122, 5, 0.45);
    beam(132, 90, 132, 122, 5, 0.45);
    beam(94, 100, 132, 114, 3.5, 0.6);
  }
  function trough(x0, y0, x1, y1, f) {
    poly([[x0, y0 - 6], [x1, y1 - 6], [x1, y1 + 2], [x0, y0 + 2]], (x, y) => {
      const s = y0 + (y1 - y0) * (x - x0) / (x1 - x0);
      return y < s - 3 ? (((x - f * 2) % 12 + 12) % 12 < 5 ? "W" : 0.6) : null;
    }, 2);
    poly([[x0, y0 - 3], [x1, y1 - 3], [x1, y1 + 8], [x0, y0 + 8]], wood(0.3), 2);
    stroke([[x0 + 1, y0 - 1], [x1 - 1, y1 - 1]], 1.4, "W");
    for (const x of [x0 + 2, x1 - 3]) rect(x, y0 + (y1 - y0) * (x - x0) / (x1 - x0), 2, 6, "K");
  }
  function fall(x, y0, y1, w, f) {
    poly([[x - 2, y0], [x + w * 0.6, y0 + 3], [x + w, y0 + 12], [x + w + 1, y1], [x, y1], [x, y0 + 12]],
      (px, py) => (((py - f * 3 + (px % 3) * 4) % 12 + 12) % 12 < 3 ? 0.6 : (px - x) % 4 === 3 ? "K" : "W"), 1.6);
  }
  function wheel(f) {
    const a = f / P * TAU / 4;
    for (let i = 0; i < 8; i++) {
      const at = rot(WX, WY, a + i * TAU / 8);
      poly([at(31, -8), at(40, -8), at(40, 5), at(31, 5)], wood(i % 2 ? 0.45 : 0.3), 2);
      stroke([at(33, -5), at(38, -5)], 1.4, "W");
    }
    area(WX - 34, WY - 34, WX + 34, WY + 34, (x, y) => { const d = Math.hypot(x - WX, y - WY); return d <= 34 && d >= 26; },
      (x, y) => (Math.cos(Math.atan2(y - WY, x - WX) + 2.3) > 0.4 ? 0.12 : 0.42), 2);
    for (let i = 0; i < 8; i++) {
      const at = rot(WX, WY, a + i * TAU / 8 + TAU / 16);
      stroke([at(0, 0), at(27, 0)], 4, wood(0.2), 1.6);
    }
    ell(WX, WY, 9, 9, sph(WX, WY, 9, 9, 0.1, 0.9), 2.2);
    ell(WX, WY, 3, 3, "W", 1.5);
    // 手回しの取っ手
    const c = a * 4, hx = WX + Math.cos(c) * 13, hy = WY + Math.sin(c) * 13;
    stroke([[WX, WY], [hx, hy]], 3, "W", 1.8);
    ell(hx, hy, 4, 4, 0.75, 2);
    rect(hx - 2, hy - 2, 2, 2, "W");
  }
  function scene(f) {
    bake("basin", basin);
    bake("frame", frame);
    trough(64, 40, 110, 50, f);
    fall(108, 46, 76, 9, f);
    trough(104, 78, 139, 87, f);
    fall(132, 84, 123, 8, f);
    wheel(f);
    for (const [bx, by] of [[113, 76], [136, 124]]) {
      for (let i = 0; i < 6; i++) {
        const u = (f / 16 + i / 6) % 1, vx = (i - 2.5) * 4;
        const x = bx + vx * u, y = by - Math.sin(u * Math.PI) * (7 + (i % 3) * 3);
        ell(x, y, 1.8 - u, 1.8 - u, "W", 1.2);
      }
      ell(bx, by, 6 + (f % 8) * 0.4, 2, "W", 1);
    }
    for (const [x, w] of [[30, 14], [62, 18], [96, 12]]) {
      const s = Math.round(3 * Math.sin(f / P * TAU * 2 + x));
      stroke([[x + s, 125], [x + w + s, 125]], 1.4, "W");
    }
    twinkle(f, P, 10, 84, 22, 6);
    twinkle(f, P, 32, 20, 34, 6);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return street_park_water_wheel_play_mono;
},
function(){
const sci_tensegrity_table_model_mono = (() => {
  // 糸の張力だけで宙に浮かぶテンセグリティ　1bit 12fps 48コマ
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
  const grain = d => (x, y) => ((y * 3 + Math.round(3 * Math.sin(x / 11 + y / 7))) % 11 < 2 ? Math.min(1, d + 0.4) : d);
  function plate(cy) {
    const L = [14, cy], R = [142, cy - 4], F = [66, cy + 12], B = [90, cy - 15];
    poly([L, F, [F[0], F[1] + 7], [L[0], L[1] + 7]], grain(0.45), 2);
    poly([F, R, [R[0], R[1] + 7], [F[0], F[1] + 7]], grain(0.75), 2);
    poly([L, B, R, F], grain(0.14), 2);
    stroke([L, F, R], 1.4, "W");
    for (const [x, y] of [[25, cy], [129, cy - 4], [67, cy + 7]]) { ell(x, y, 3, 2, "W", 1.5); rect(x - 1, y - 1, 2, 1, "K"); }
  }
  function arm(pts, d) {
    for (let i = 1; i < pts.length; i++) stroke([pts[i - 1], pts[i]], 8, grain(d), 2);
    for (let i = 1; i < pts.length; i++) stroke([pts[i - 1], pts[i]], 5, grain(d), 0);
    stroke(pts.map(p => [p[0] - 1, p[1] - 2]), 1.4, "W");
  }
  // 細い撚り糸
  function string(a, b) {
    stroke([a, b], 1, (x, y) => (y % 5 === 0 ? 0.5 : "W"), 1);
  }
  function scene(f) {
    const dy = Math.round(3 * Math.sin(f / P * TAU));
    const low = 123, top = 42 + dy;
    bake("low", () => plate(low));
    string([102, 46 + dy], [102, 110]);
    // 下板から立ち上がる腕
    arm([[108, 119], [128, 103], [126, 76], [80, 68]], 0.5);
    // 上板から下がる腕
    arm([[46, top + 12], [24, top + 27], [32, top + 50], [80, top + 56]], 0.28);
    // 中央の張り糸（上板の腕先を吊る）
    string([80, 70], [80, top + 55]);
    group(() => plate(top), 0);
    string([18, top + 7], [18, 123]);
    string([138, top + 3], [138, 119]);
    for (const [x, y] of [[80, 69], [80, top + 56], [18, top + 8], [18, 123], [138, top + 4], [138, 119]]) {
      ell(x, y, 3, 3, sph(x, y, 3, 3, 0, 0.8), 1.5);
    }
    // 植木鉢
    const px = 82, py = top - 4;
    for (const [a, len] of [[-2.5, 12], [-0.6, 12], [-1.62, 12]]) {
      const sway = 0.08 * Math.sin(f / P * TAU * 2 + a * 3);
      const ex = px + Math.cos(a + sway) * len, ey = py - 12 + Math.sin(a + sway) * len;
      stroke([[px, py - 10], [ex, ey]], 2, "K");
      ell(ex, ey, 6.4, 3.6, 0.3, 1.6, a + sway);
      stroke([[px + Math.cos(a) * 5, py - 12 + Math.sin(a) * 5], [ex, ey]], 1.2, "W");
    }
    poly([[px - 11, py - 11], [px + 11, py - 11], [px + 7, py + 2], [px - 7, py + 2]], cyl(px - 11, px + 11, 0.2, 0.95), 2);
    rect(px - 12, py - 13, 25, 5, "W", 1.8);
    twinkle(f, P, 6, 80, 84, 6);
    twinkle(f, P, 24, 34, 22, 6);
    twinkle(f, P, 36, 138, 80, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return sci_tensegrity_table_model_mono;
},
function(){
const terr_tidal_causeway_poles_mono = (() => {
  // 満潮で沈む海上の道を示す木杭の浅瀬道　1bit 12fps 48コマ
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
  const inSea = (x, y) => (x - 78) * (x - 78) / 4624 + (y - 94) * (y - 94) / 1764 <= 1;
  function rock() {
    area(10, 94, 146, 147, (x, y) => {
      const k = 1 - (x - 78) * (x - 78) / 4624;
      return k > 0 && y >= 94 && y <= 94 + 42 * Math.sqrt(k) + 9 - 2 * Math.abs(((x / 9) % 2) - 1);
    }, (x, y) => {
      if ((y + Math.round(3 * Math.sin(x / 13))) % 7 === 0) return "K";
      return hash(x >> 2, y >> 1) > 0.75 ? 0.3 : x > 100 ? 0.82 : 0.6;
    }, 2.6);
  }
  const path = s => [30 + s * 82, 122 - s * 56 + Math.sin(s * Math.PI * 2) * 6];
  function sea(f) {
    const t = f / P * TAU;
    area(10, 52, 146, 137, inSea, (x, y) => {
      const e = (x - 78) * (x - 78) / 4624 + (y - 94) * (y - 94) / 1764;
      if (e > 0.93) return "W";
      const w = Math.sin(x / 9 + y / 4 + t) + Math.sin(x / 17 - y / 5 - t);
      if (w > 1.45) return "W";
      return w < -1.2 ? 0.72 : 0.42 + 0.18 * cl((y - 60) / 70);
    }, 2.6);
  }
  function stones(f) {
    const t = f / P * TAU;
    for (let i = 0; i <= 10; i++) {
      const s = i / 10, q = path(s), rx = 10 - s * 3.4, ry = 5.4 - s * 1.8;
      const wob = Math.round(Math.sin(t + i * 0.9) * 1.4);
      ell(q[0] + wob, q[1], rx, ry, (x, y) => ((y - Math.round(1.5 * Math.sin(x / 6 + t * 2))) % 6 === 0 ? "K" : y > q[1] + 1 ? 0.3 : "W"), 1.6);
    }
  }
  function pole(x, y, h, f, ph) {
    const t = f / P * TAU;
    cap(x, y - h, x, y, 3, 3.4, cyl(x - 3, x + 3, 0.35, 1), 1.8);
    rect(x - 2, y - h + 3, 5, 6, "W");
    rect(x - 2, y - h + 5, 5, 2, "K");
    ell(x, y - h - 1, 3.2, 2, 0.15, 1.5);
    ell(x + Math.round(Math.sin(t + ph)), y + 3, 6.4, 2.4, (px, py) => (Math.abs(px - x) > 3 || py > y + 3 ? "W" : null), 1);
  }
  function pine() {
    cap(120, 58, 120, 70, 3, 4, 0.7, 2);
    for (const [y, w, h] of [[62, 17, 16], [50, 14, 15], [37, 10, 16]]) {
      poly([[120, y - h], [120 + w * 0.45, y - h * 0.45], [120 + w, y], [120 + w * 0.4, y - 2], [120, y + 2], [120 - w * 0.4, y - 2], [120 - w, y], [120 - w * 0.45, y - h * 0.45]],
        (px, py) => (px < 119 ? ((px + py) % 4 === 0 ? "W" : 0.5) : 0.85), 2);
      stroke([[119, y - h + 4], [120 - w * 0.6, y - 4]], 1.4, "W");
    }
  }
  function islet() {
    ell(119, 70, 21, 8, sph(116, 66, 22, 10, 0, 0.8), 2);
    for (const [x, y, r] of [[103, 72, 5], [136, 72, 4.4], [130, 76, 3.4]]) ell(x, y, r, r * 0.7, sph(x, y, r, r, 0.2, 1), 1.6);
    pine();
  }
  function scene(f) {
    bake("rock", rock);
    sea(f);
    stones(f);
    const posts = [];
    for (let i = 0; i < 4; i++) {
      const s = 0.06 + i * 0.25, q = path(s), h = 32 - i * 5;
      posts.push([q[0] - 15 + i * 1.5, q[1] - 7 + i, h, i], [q[0] + 17 - i * 1.5, q[1] + 6 - i, h, i + 2]);
    }
    posts.sort((a, b) => a[1] - b[1]);
    for (const p of posts) pole(p[0], p[1], p[2], f, p[3]);
    bake("islet", islet);
    for (const [x, y] of [[32, 82], [102, 118]]) {
      const u = (f / 24 + x / 50) % 1;
      stroke(bez([x - 10 - u * 4, y], [x, y - 6 - u * 2], [x + 10 + u * 4, y], 8), 1.6, "W", 1);
    }
    for (let i = 0; i < 2; i++) {
      const x = 40 + i * 24 + Math.round(3 * Math.sin(f / P * TAU + i)), y = 28 + i * 14, w = Math.round(3 * Math.sin(f / P * TAU * 3 + i * 2));
      stroke([[x - 9, y - w], [x - 4, y - 3], [x, y], [x + 4, y - 3], [x + 9, y - w]], 2.4, "W", 1.6);
    }
    twinkle(f, P, 4, 52, 70, 6);
    twinkle(f, P, 20, 128, 100, 6);
    twinkle(f, P, 34, 70, 126, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return terr_tidal_causeway_poles_mono;
},
function(){
const bg_snow_monkeys_hotspring_mono = (() => {
  // 湯気立つ冬の露天岩風呂に雪が舞う渓谷景　1bit 12fps 48コマ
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
  const frameIn = (x, y) => {
    const dx = Math.max(26 - x, 0, x - 130), dy = Math.max(26 - y, 0, y - 130);
    return x >= 12 && x <= 144 && y >= 12 && y <= 144 && dx * dx + dy * dy <= 196;
  };
  function scenery() {
    area(12, 12, 144, 144, frameIn, (x, y) => lin(0, 10, 0, 70, 0.95, 0.25)(x, y), 2.6);
    // 遠い雪山（岩肌に雪の冠）
    poly([[14, 66], [38, 38], [56, 56], [82, 24], [114, 60], [126, 48], [142, 66], [142, 84], [14, 84]], (x, y) => ((x + y * 2) % 7 === 0 ? "W" : 0.5), 1.8);
    poly([[82, 24], [114, 60], [126, 48], [142, 66], [142, 84], [100, 84], [88, 50]], (x, y) => ((x - y + 300) % 5 === 0 ? "W" : 0.75), 0);
    poly([[82, 24], [99, 43], [93, 41], [90, 50], [84, 42], [78, 52], [73, 43], [66, 46]], "W", 1.2);
    poly([[82, 25], [99, 43], [93, 41], [90, 50], [86, 40]], 0.22, 0);
    poly([[38, 38], [49, 49], [43, 48], [40, 55], [35, 49], [27, 52]], "W", 1.2);
    poly([[126, 48], [137, 60], [130, 58], [126, 64], [122, 57], [116, 59]], "W", 1.2);
    // 雪の松
    for (const [x, y, s] of [[120, 80, 1.15], [103, 79, 0.8], [132, 92, 0.9]]) {
      for (let i = 0; i < 3; i++) {
        const w = (12 - i * 2.6) * s, b = y - i * 9 * s;
        poly([[x, b - 14 * s], [x + w, b], [x - w, b]], 0.85, 1.6);
        stroke([[x - w + 2, b - 2], [x, b - 13 * s], [x + w - 2, b - 2]], 2.4, "W");
      }
    }
    poly([[13, 82], [50, 76], [100, 80], [143, 74], [143, 130], [131, 143], [25, 143], [13, 130]], (x, y) => (hash(x, y) > 0.95 ? "K" : y > 90 && y < 96 ? 0.12 : "W"), 1.6);
    // 南天の枝
    stroke([[13, 40], [26, 46], [36, 58]], 3.4, "K", 1.4);
    stroke([[24, 46], [34, 38]], 2.4, "K", 1.4);
    for (const [x, y, a] of [[20, 34, -1], [39, 32, -0.5], [18, 55, 2.2], [44, 62, 0.6], [30, 68, 1.7]]) {
      ell(x, y, 7.5, 3.2, 0.45, 1.6, a);
      stroke([[x - Math.cos(a) * 5, y - Math.sin(a) * 5], [x + Math.cos(a) * 5, y + Math.sin(a) * 5]], 1, "W");
    }
    for (const [x, y] of [[33, 50], [39, 52], [36, 56], [42, 57], [30, 55], [38, 46]]) {
      ell(x, y, 3.2, 3.2, 0.85, 1.6);
      rect(x - 1, y - 2, 2, 2, "W");
    }
    stroke([[13, 39], [27, 43], [34, 47]], 3, "W", 1.2);
  }
  function water(f) {
    ell(78, 118, 56, 20, (x, y) => {
      const r = Math.hypot((x - 70) / 1.0, (y - 116) * 2.6);
      if (Math.round(r - f / 3 + 160) % 16 < 2 && r > 26) return "W";
      return y < 106 ? 0.62 : 0.4;
    }, 2.2);
  }
  function rocks(list) {
    for (const [x, y, rx, ry] of list) {
      ell(x, y, rx, ry, (px, py) => (hash(px >> 1, py >> 1) > 0.8 ? "K" : sph(x, y, rx, ry, 0.3, 0.95)(px, py)), 2);
      ell(x - 1, y - ry * 0.55, rx * 0.82, ry * 0.5, (px, py) => (py > y - ry * 0.45 ? 0.2 : "W"), 1.4);
    }
  }
  function monkey(x, y, s, f, blinkAt) {
    const fur = (px, py) => ((px * 2 + py) % 5 === 0 || (px % 3 === 0 && py % 4 === 0) ? "K" : sph(x, y, 22 * s, 22 * s, 0.1, 0.8)(px, py));
    ell(x, y + 23 * s, 21 * s, 15 * s, fur, 2);
    for (const e of [-1, 1]) {
      ell(x + e * 18 * s, y - 1, 6 * s, 6 * s, fur, 2);
      ell(x + e * 18 * s, y - 1, 2.6 * s, 2.6 * s, "W", 0);
    }
    ell(x, y, 18 * s, 18 * s, fur, 2);
    // 顔
    group(() => {
      ell(x - 6 * s, y - s, 8 * s, 8 * s, "W", 0);
      ell(x + 6 * s, y - s, 8 * s, 8 * s, "W", 0);
      ell(x, y + 6 * s, 11 * s, 9 * s, "W", 0);
    }, 1.6);
    const shut = (f - blinkAt + 48) % 48 < 14;
    for (const e of [-1, 1]) {
      const ex = x + e * 6 * s;
      if (shut) stroke([[ex - 3 * s, y - 1], [ex, y + s], [ex + 3 * s, y - 1]], 1.8, "K");
      else { ell(ex, y - s, 2.2 * s, 2.8 * s, "K", 0); rect(ex - 1, y - s - 2, 1, 1, "W"); }
      ell(x + e * 10 * s, y + 5 * s, 3 * s, 2 * s, 0.3, 0);
      rect(x + e * 2 * s - 1, y + 5 * s, 2, 2, "K");
    }
    stroke([[x - 4 * s, y + 10 * s], [x, y + 11.5 * s], [x + 4 * s, y + 10 * s]], 1.6, "K");
  }
  function scene(f) {
    bake("scenery", scenery);
    bake("back", () => rocks([[30, 101, 15, 11], [55, 96, 13, 9], [106, 98, 15, 10], [131, 106, 13, 12]]));
    water(f);
    const bob = Math.round(1.3 * Math.sin(f / P * TAU));
    group(() => monkey(66, 89 + bob, 1, f, 6), 0);
    // 頭にのせた手ぬぐい
    rr(55, 66 + bob, 23, 9, 3, (x, y) => (x % 8 < 2 ? 0.5 : "W"), 2);
    monkey(105, 104 - bob, 0.66, f, 28);
    // 湯の面（体の下半分を沈める）
    for (const [x, y, w] of [[66, 119, 27], [105, 122, 17]]) {
      ell(x, y + 3, w, 6, (px, py) => (py < y ? null : (py === y + 2 || py === y + 6) && Math.sin(px / 3 + f * TAU / 24) > 0 ? "W" : 0.45), 0);
      stroke([[x - w + 2, y], [x - w / 2, y + 1 + bob * 0.4], [x, y], [x + w / 2, y + 1 - bob * 0.4], [x + w - 2, y]], 2, "W", 1);
    }
    bake("front", () => rocks([[27, 121, 13, 12], [42, 133, 17, 9], [72, 136, 17, 7], [103, 135, 17, 8], [128, 125, 14, 13]]));
    steam(36, 108, 34, f, P, 1);
    steam(90, 100, 40, f, P, 4);
    steam(123, 102, 30, f, P, 2);
    // 粉雪
    group(() => {
    for (let i = 0; i < 38; i++) {
      const x = 16 + (i * 47) % 128 + Math.round(3 * Math.sin(f / P * TAU + i));
      const y = 16 + ((i * 29) % 96 + f * 2) % 96 + (i % 3) * 8;
      if (i % 5 === 0) { dot(x, y - 1, 2); dot(x - 1, y, 2); dot(x, y, 2); dot(x + 1, y, 2); dot(x, y + 1, 2); }
      else { dot(x, y, 2); if (i % 2) { dot(x + 1, y, 2); dot(x, y + 1, 2); dot(x + 1, y + 1, 2); } }
    }
    }, 1);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return bg_snow_monkeys_hotspring_mono;
}
]);
