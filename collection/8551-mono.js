window.pixelBatch("8551-mono",[
function(){
const fx_kaleidoscope_mandala_mono = (() => {
  // 幾何学の色硝子紋が咲き広がる万華鏡光　1bit 12fps 48コマ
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

  const P = 48, C = 78;
  function petal(a, r0, r1, hw, tone, lw) {
    const at = rot(C, C, a), m = r0 + (r1 - r0) * 0.45;
    poly([at(r0, 0), at(m - 3, -hw * 0.82), at(m + 4, -hw), at(r1 - 5, -hw * 0.45), at(r1, 0),
      at(r1 - 5, hw * 0.45), at(m + 4, hw), at(m - 3, hw * 0.82)], tone, lw);
  }
  function gem(a, r, rad, tone) {
    const q = rot(C, C, a)(r, 0);
    ell(q[0], q[1], rad, rad, tone, 2);
    rect(q[0] - 2, q[1] - 2, 2, 2, "W");
  }
  function draw(f) {
    const t = f / P, spin = t * TAU / 8, b = Math.sin(t * TAU), b2 = Math.sin(t * TAU + 2);
    const rad = (x, y) => Math.sqrt((x - C) * (x - C) + (y - C) * (y - C));
    for (let i = 0; i < 8; i++) {
      const a = spin + i * TAU / 8;
      petal(a, 24, 60 + 3 * b, 14, (x, y) => (rad(x, y) % 8 < 2 ? "W" : 0.82), 2);
      petal(a, 34, 52 + 3 * b, 6, (x, y) => (rad(x, y) % 5 < 2 ? 0.5 : "W"), 1.5);
    }
    for (let i = 0; i < 8; i++) {
      const a = spin + (i + 0.5) * TAU / 8;
      stroke([rot(C, C, a)(30, 0), rot(C, C, a)(58, 0)], 3, "W", 1.5);
      gem(a, 59 - 2 * b, 5.2, 0.3);
    }
    for (let i = 0; i < 8; i++) {
      const a = -spin + (i + 0.5) * TAU / 8;
      petal(a, 12, 44 + 4 * b2, 10, lin(C - 30, C - 30, C + 30, C + 30, 0.0, 0.5), 2);
      stroke([rot(C, C, a)(18, 0), rot(C, C, a)(36 + 3 * b2, 0)], 1.4, "K");
    }
    for (let i = 0; i < 8; i++) {
      const a = -spin + i * TAU / 8;
      petal(a, 8, 30 - 2 * b, 7, 0.62, 2);
      petal(a, 14, 25 - 2 * b, 2.5, "W", 0);
    }
    ell(C, C, 14, 14, "W", 2);
    for (let i = 0; i < 8; i++) {
      const at = rot(C, C, spin * 2 + i * TAU / 8);
      poly([at(3, 0), at(10, -3.4), at(13, 0), at(10, 3.4)], i % 2 ? 0.75 : "K", 0);
    }
    ell(C, C, 6, 6, sph(C, C, 6, 6, 0, 0.8), 2);
    rect(C - 3, C - 3, 2, 2, "W");
  }
  const cache = [];
  function scene(f) {
    if (cache[f]) { g.set(cache[f]); return; }
    draw(f);
    twinkle(f, P, 4, 30, 30, 8);
    twinkle(f, P, 20, 128, 44, 6);
    twinkle(f, P, 34, 112, 128, 7);
    twinkle(f, P, 42, 26, 114, 6);
    cache[f] = g.slice();
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return fx_kaleidoscope_mandala_mono;
},
function(){
const gui_parry_spark_ring_mono = (() => {
  // 受け流しの好機を知らせる黄金の閃き輪UI　1bit 12fps 36コマ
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

  const P = 36, C = 78;
  function ring(r, w) {
    const inner = r - w, mid = r - w / 2;
    area(C - r, C - r, C + r, C + r, (x, y) => {
      const d = Math.hypot(x - C, y - C);
      return d <= r && d >= inner;
    }, (x, y) => {
      const d = Math.hypot(x - C, y - C), a = Math.atan2(y - C, x - C);
      const light = Math.cos(a + 2.2);
      if (Math.abs(d - mid) < 0.7) return "K";
      if (d > mid) return light > 0.55 ? "W" : 0.45 - light * 0.35;
      return light < -0.6 ? "W" : 0.25 + light * 0.2;
    }, 2);
  }
  function shield(s) {
    const q = p => p.map(v => [C + v[0] * s, C + v[1] * s]);
    poly(q([[-25, -28], [0, -33], [25, -28], [23, 4], [13, 21], [0, 31], [-13, 21], [-23, 4]]), "W", 2.5);
    poly(q([[-20, -23], [0, -27], [20, -23], [18, 3], [10, 17], [0, 25], [-10, 17], [-18, 3]]), lin(C - 22, C - 25, C + 20, C + 22, 0.42, 0.9), 1.5);
    stroke(q([[-16, -20], [-15, 0], [-10, 10]]), 2, "W");
    poly(q([[0, -18], [4, -5], [16, -1], [4, 3], [0, 17], [-4, 3], [-16, -1], [-4, -5]]), "W", 2);
    poly(q([[0, -10], [3, -1], [0, 9], [-3, -1]]), 0.3, 0);
  }
  function scene(f) {
    const hit = 22, pre = cl((f - 6) / (hit - 6));
    const back = f > hit ? cl((f - hit - 2) / 10) : 0;
    const r = 57 - 10 * (f <= hit + 2 ? pre * pre : 1 - back);
    ring(r, 11);
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + TAU / 8, x = C + Math.cos(a) * (r - 5.5), y = C + Math.sin(a) * (r - 5.5);
      ell(x, y, 5, 5, sph(x, y, 5, 5, 0, 0.8), 2);
      rect(x - 2, y - 2, 2, 2, "W");
    }
    const flash = f >= hit && f < hit + 9 ? 1 - (f - hit) / 9 : 0;
    shield(flash > 0.6 ? 1.08 : 1);
    if (flash > 0) {
      const L = 30 + 31 * flash, w = 2 + 7 * flash;
      poly([[C, C - L], [C + w * 0.6, C - w], [C + L, C], [C + w * 0.6, C + w], [C, C + L], [C - w * 0.6, C + w], [C - L, C], [C - w * 0.6, C - w]], "W", 2);
      for (let i = 0; i < 4; i++) {
        const a = i * TAU / 4 + TAU / 8;
        stroke([[C + Math.cos(a) * (14 + 10 * (1 - flash)), C + Math.sin(a) * (14 + 10 * (1 - flash))],
          [C + Math.cos(a) * (22 + 20 * (1 - flash)), C + Math.sin(a) * (22 + 20 * (1 - flash))]], 1 + 3 * flash, "W", 1.5);
      }
      ell(C, C, 4 + 8 * flash, 4 + 8 * flash, "W", 0);
    } else if (f < hit) {
      // 収縮を知らせる外側の目印
      for (let i = 0; i < 4; i++) {
        const at = rot(C, C, i * TAU / 4), d = r + 3 + (1 - pre) * 3;
        if (pre > 0) poly([at(d, 0), at(d + 5, -5), at(d + 5, 5)], "W", 1.5);
      }
    }
    twinkle(f, P, 0, C - 38, C - 40, 6);
    twinkle(f, P, 10, C + 46, C + 30, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return gui_parry_spark_ring_mono;
},
function(){
const veh_rail_caboose_red_mono = (() => {
  // 屋根に展望窓が乗る赤いレトロな車掌車　1bit 12fps 48コマ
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
  function pane(x, y, w, h) {
    rect(x, y, w, h, "W", 2);
    rect(x + 1, y + h - 4, w - 2, 3, 0.25);
    rect(x + (w >> 1) - 1, y, 2, h, "K");
    rect(x, y + (h >> 1) - 1, w, 2, "K");
    stroke([[x + 2, y + 5], [x + 5, y + 2]], 1, 0.5);
  }
  const planks = (x, y) => (x % 7 === 0 ? "K" : x % 7 === 1 ? 0.3 : lin(0, 62, 0, 112, 0.6, 0.85)(x, y));
  function body() {
    // 煙突
    rect(108, 34, 7, 22, cyl(108, 114, 0.1, 0.9), 2);
    rect(105, 30, 13, 5, 0.6, 2);
    rect(106, 31, 10, 1, "W");
    // 展望室
    rect(57, 40, 42, 20, planks, 2);
    pane(63, 43, 13, 13);
    pane(81, 43, 13, 13);
    poly([[51, 40], [56, 33], [100, 33], [105, 40]], 0.88, 2);
    stroke([[57, 35], [99, 35]], 1.4, "W");
    // 屋根
    poly([[18, 65], [25, 57], [42, 54], [114, 54], [131, 57], [138, 65]], (x, y) => (x % 12 === 0 ? 0.55 : 0.9), 2);
    stroke([[27, 58], [43, 56], [113, 56], [128, 58]], 1.6, "W");
    rect(20, 63, 117, 3, "W", 1);
    // 車体
    rect(26, 68, 105, 42, planks, 2);
    for (const x of [34, 68, 102]) {
      rect(x - 2, 74, 24, 24, "W", 1.5);
      pane(x, 76, 20, 20);
      rect(x - 3, 99, 26, 3, "W", 1);
    }
    rect(26, 105, 105, 3, "W", 1);
    for (let x = 30; x < 130; x += 9) rect(x, 106, 1, 1, "K");
    // デッキと手すり
    for (const [a, b] of [[12, 25], [132, 145]]) {
      for (const x of [a + 1, a + 7, b - 1]) stroke([[x, 84], [x, 111]], 2, "W", 1.5);
      stroke([[a, 83], [b, 83]], 3, "W", 1.5);
      rect(a, 111, b - a + 1, 6, 0.75, 2);
    }
    stroke([[14, 72], [14, 82]], 2, 0.3, 1.5);
    rect(11, 70, 8, 8, "W", 2);
    rect(13, 72, 4, 4, 0.6);
    rect(24, 110, 109, 7, 0.8, 2);
    rect(26, 111, 105, 1, "W");
  }
  function wheel(cx, cy, a) {
    ell(cx, cy, 11, 11, 0.85, 2);
    ell(cx, cy, 8, 8, "W", 0);
    ell(cx, cy, 6.6, 6.6, 0.7, 0);
    for (let i = 0; i < 4; i++) {
      const t = a + i * TAU / 4;
      stroke([[cx, cy], [cx + Math.cos(t) * 8, cy + Math.sin(t) * 8]], 2, "W");
    }
    ell(cx, cy, 2.6, 2.6, "W", 1.5);
    rect(cx - 1, cy - 1, 2, 2, "K");
  }
  function scene(f) {
    const bob = f % 12 < 6 ? 0 : 1;
    // レールと枕木
    for (let x = 14; x < 140; x += 14) rect((x + (f * 7 / 6 | 0) % 14), 140, 8, 4, 0.6, 1.5);
    rect(10, 137, 137, 3, "W", 1.5);
    bake("body", body, 0, bob);
    rect(30, 116 + bob, 37, 6, 0.6, 2);
    rect(90, 116 + bob, 37, 6, 0.6, 2);
    for (const x of [35, 61, 95, 121]) wheel(x, 125, f * TAU / 48);
    for (let i = 0; i < 3; i++) {
      const u = ((f / 24 + i / 3) % 1), r = 2.5 + 7 * Math.sin(u * Math.PI * 0.85);
      const x = 112 + u * 28, y = 24 - u * 9 + Math.sin(u * 7) * 2;
      group(() => {
        ell(x, y, r, r * 0.85, "W", 0);
        ell(x - r * 0.6, y + r * 0.3, r * 0.65, r * 0.6, "W", 0);
        ell(x + r * 0.55, y + r * 0.25, r * 0.6, r * 0.55, sph(x, y, r * 1.5, r, 0, 0.7), 0);
      }, 2);
    }
    twinkle(f, P, 14, 30, 58, 6);
    twinkle(f, P, 36, 119, 80, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return veh_rail_caboose_red_mono;
},
function(){
const bld_dutch_drawbridge_white_mono = (() => {
  // 白い木枠の跳ね上げ腕が優美な運河の跳ね橋　1bit 12fps 48コマ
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

  const P = 48, HX = 44;
  const bricks = (x, y) => {
    const row = Math.floor(y / 6);
    if (y % 6 === 0 || (x + row * 6) % 12 === 0) return "W";
    return hash((x + row * 6) / 12 | 0, row) > 0.5 ? 0.75 : 0.55;
  };
  function banks() {
    rect(13, 100, 31, 32, bricks, 2);
    rect(116, 100, 28, 32, bricks, 2);
    rect(11, 96, 36, 6, "W", 2);
    rect(113, 96, 33, 6, "W", 2);
    for (let x = 15; x < 145; x += 9) if (x < 44 || x > 116) rect(x, 97, 1, 5, 0.5);
    for (const x of [122, 132, 142]) stroke([[x, 82], [x, 95]], 3, "W", 1.5);
    stroke([[120, 84], [143, 84]], 2, "W", 1.5);
    // 奥の柱
    rect(55, 36, 6, 60, cyl(55, 60, 0.2, 0.8), 2);
  }
  function water(f) {
    area(14, 116, 143, 142, (x, y) => y <= 137 || Math.abs(x - 78) < 68 - (y - 137) * 4, (x, y) => {
      const s = Math.sin((x + Math.floor(y / 5) * 17) * TAU / 24 - f * TAU / 24 * (y % 10 < 5 ? 1 : -1));
      if (y % 5 === 2 && s > 0.35) return "W";
      if (y < 121) return 0.85;
      return 0.55 + 0.02 * ((y - 121) / 4);
    }, 2);
    // 橋の影
    for (let x = 52; x < 106; x += 2) rect(x + (f / 4 & 1), 121, 1, 1, "K");
  }
  function scene(f) {
    water(f);
    bake("banks", banks);
    const th = (0.5 - 0.5 * Math.cos(f / P * TAU)) * 0.27;
    const dx = Math.cos(th), dy = -Math.sin(th);
    // 路面
    const at = (s, o) => [HX + dx * s - dy * o, 98 + dy * s + dx * o];
    poly([at(0, -3), at(72, -3), at(72, 5), at(0, 5)], (x, y) => (x % 6 === 0 ? "K" : 0.12), 2);
    stroke([at(0, 7), at(72, 7)], 3, 0.8, 1.5);
    for (let s = 12; s <= 70; s += 11) stroke([at(s, -3), at(s, -14)], 2, "W", 1.5);
    stroke([at(8, -14), at(72, -14)], 2.5, "W", 1.5);
    // 天秤腕と鎖
    const arm = s => [HX + 4 + dx * s, 33 + dy * s];
    const tip = arm(66), end = at(70, -2);
    for (let i = 0; i <= 15; i++) {
      const x = tip[0] + (end[0] - tip[0]) * i / 15, y = tip[1] + (end[1] - tip[1]) * i / 15;
      if (i % 2) ell(x, y, 1.2, 2.2, "W", 1.2);
      else rect(x - 1, y - 2, 2, 5, "K");
    }
    // 手前の門柱
    rect(HX, 32, 9, 66, (x, y) => (x > HX + 5 ? 0.35 : y % 14 === 0 ? 0.5 : "W"), 2);
    stroke([[HX + 7, 60], [HX + 15, 36]], 3, "W", 1.5);
    stroke([[HX + 8, 34], [57, 34]], 5, "W", 1.5);
    // 天秤
    stroke([arm(-28), arm(68)], 6, "W", 2);
    stroke([arm(-22), arm(62)], 1.2, 0.4);
    const w = arm(-26);
    rect(w[0] - 8, w[1] - 2, 17, 17, (x, y) => ((x + y) % 6 === 0 ? "W" : 0.85), 2);
    rect(w[0] - 6, w[1], 13, 2, "W");
    ell(HX + 4, 33, 3.6, 3.6, 0.7, 2);
    rect(HX + 3, 32, 2, 2, "W");
    ell(tip[0], tip[1], 2.5, 2.5, "W", 1.5);
    twinkle(f, P, 10, 50, 22, 6);
    twinkle(f, P, 30, 128, 126, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return bld_dutch_drawbridge_white_mono;
},
function(){
const eq_hourglass_crystal_staff_mono = (() => {
  // 先端の砂時計が反転する時空導師の銀杖　1bit 12fps 48コマ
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

  const P = 48, CX = 78, CY = 48;
  function staff() {
    cap(CX, 84, CX, 136, 5, 4, (x, y) => ((y + (x - CX) * 1.4) % 13 < 3 ? "K" : cyl(CX - 5, CX + 5, 0, 0.8)(x, y)), 2);
    ell(CX, 87, 10, 4.5, lin(CX - 9, 84, CX + 9, 90, 0, 0.75), 2);
    ell(CX, 108, 7, 3, lin(CX - 7, 106, CX + 7, 110, 0, 0.75), 2);
    poly([[CX - 7, 132], [CX + 7, 132], [CX + 3, 140], [CX, 144], [CX - 3, 140]], cyl(CX - 7, CX + 7, 0.1, 0.9), 2);
    rect(CX - 8, 131, 17, 3, "W", 1.5);
    // 輪を支える翼飾り
    for (const s of [-1, 1]) {
      poly([[CX + s * 4, 82], [CX + s * 28, 76], [CX + s * 42, 62], [CX + s * 44, 44], [CX + s * 37, 58], [CX + s * 28, 66], [CX + s * 6, 74]],
        lin(CX - 40, 44, CX + 40, 80, 0.05, 0.6), 2);
      stroke(bez([CX + s * 10, 77], [CX + s * 34, 72], [CX + s * 41, 52], 10), 1.4, "K");
    }
    // 銀の輪
    area(CX - 35, CY - 35, CX + 35, CY + 35, (x, y) => {
      const d = Math.hypot(x - CX, y - CY);
      return d <= 35 && d >= 28;
    }, (x, y) => {
      const l = Math.cos(Math.atan2(y - CY, x - CX) + 2.3), d = Math.hypot(x - CX, y - CY);
      return d > 32.5 ? 0.6 - l * 0.4 : d < 30 ? 0.4 + l * 0.35 : l > 0.7 ? "W" : 0.18;
    }, 2);
    cap(CX, 79, CX, 85, 5, 7, 0.45, 2);
    for (const [x, y] of [[CX, CY - 33], [CX - 33, CY], [CX + 33, CY]]) {
      ell(x, y, 5, 5, sph(x, y, 5, 5, 0.1, 0.9), 2);
      rect(x - 2, y - 2, 2, 2, "W");
    }
  }
  function glass(a, k) {
    const at = rot(CX, CY, a);
    const map = p => p.map(v => at(v[0], v[1]));
    poly(map([[-12, -18], [12, -18], [11, -10], [3, -1], [3, 1], [11, 10], [12, 18], [-12, 18], [-11, 10], [-3, 1], [-3, -1], [-11, -10]]), "W", 2);
    const sand = (x, y) => (hash(x, y + 3) > 0.9 ? "W" : 0.7);
    const top = 1 - k;
    if (top > 0.04) {
      const h = 14 * Math.sqrt(top), w = Math.min(10, 2 + h * 0.75);
      poly(map([[-w, -1 - h], [w, -1 - h], [2, -1], [-2, -1]]), sand, 0);
    }
    if (k > 0.04) {
      const h = 13 * Math.sqrt(k);
      poly(map([[-10, 16], [-10 + h * 0.3, 16 - h * 0.45], [0, 16 - h], [10 - h * 0.3, 16 - h * 0.45], [10, 16]]), sand, 0);
    }
    stroke(map([[-8, -15], [-8, -11], [-4, -6]]), 1.6, "W");
    stroke(map([[-8, 13], [-6, 9]]), 1.6, "W");
    for (const s of [-1, 1]) {
      poly(map([[-15, s * 17], [15, s * 17], [15, s * 22], [-15, s * 22]]), lin(CX - 14, CY, CX + 14, CY, 0.15, 0.85), 2);
      stroke(map([[-12, s * 19], [-3, s * 19]]), 1.2, "W");
    }
  }
  function scene(f) {
    bake("staff", staff);
    const flow = cl(f / 34);
    const turn = f > 35 ? (f - 35) / 13 : 0;
    const e = turn * turn * (3 - 2 * turn);
    glass(e * Math.PI, flow);
    if (f < 34) {
      for (let y = -1; y < 15 - 12 * Math.sqrt(flow); y++) if ((y - f + 64) % 4) rect(CX - 1, CY + y, 2, 1, "K");
      dot(CX - 3 - (f % 3), CY + 14 - 12 * Math.sqrt(flow), 1);
      dot(CX + 3 + (f % 2), CY + 13 - 12 * Math.sqrt(flow), 1);
    }
    twinkle(f, P, 2, CX - 26, CY - 24, 7);
    twinkle(f, P, 18, CX + 28, CY + 20, 6);
    twinkle(f, P, 30, CX + 38, CY - 30, 6);
    twinkle(f, P, 40, CX - 42, CY + 16, 5);
    twinkle(f, P, 10, CX + 16, 110, 4);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return eq_hourglass_crystal_staff_mono;
},
function(){
const nat_corkscrew_rush_plant_mono = (() => {
  // 緑の茎がくるくる螺旋に巻くラセンイ草　1bit 12fps 48コマ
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
  const STEMS = [
    // 根元x, 高さ, 傾き, 巻き半径, 巻き数, 位相
    [52, 80, -24, 8, 3, 1.2], [104, 74, 24, 8, 3, 2.6], [78, 103, 2, 10, 4, 0],
    [64, 98, -13, 9, 3.6, 3.4], [93, 92, 14, 9, 3.4, 5]
  ];
  function stem(st, f, i) {
    const [bx, H0, lean, A, turns, ph] = st;
    const t = f / P * TAU;
    const H = H0 * (1 + 0.035 * Math.sin(t * 2 + ph)), sway = 5 * Math.sin(t + ph * 0.6);
    const pt = s => {
      const amp = A * Math.min(1, s * 5) * (1 - 0.25 * s);
      return [bx + lean * s + amp * Math.sin(s * turns * TAU + ph) + sway * s * s, 128 - H * s - 3 * Math.cos(s * turns * TAU + ph) * Math.min(1, s * 5)];
    };
    const n = 80;
    for (let pass = 0; pass < 2; pass++) {
      let run = [];
      for (let k = 0; k <= n; k++) {
        const s = k / n, front = Math.cos(s * turns * TAU + ph) >= -0.1;
        if (front === (pass === 1)) run.push(pt(s));
        if ((front !== (pass === 1) || k === n) && run.length) {
          if (run.length > 1) stroke(run, pass ? 5.4 : 4.2, pass ? (x, y) => ((x + y) % 9 === 0 ? 0.6 : 0.08) : 0.72, 1.6);
          run = [];
        }
      }
    }
    const e = pt(1);
    ell(e[0], e[1] - 3, 3.6, 5.5, sph(e[0], e[1] - 3, 4, 6, 0.4, 1), 1.8);
    rect(e[0] - 2, e[1] - 6, 1, 3, "W");
  }
  function soil() {
    poly([[38, 128], [54, 122], [80, 124], [103, 121], [119, 129], [122, 137], [110, 144], [80, 146], [50, 144], [34, 137]],
      (x, y) => (hash(x >> 1, y >> 1) > 0.82 ? "W" : hash(x >> 1, y >> 1) < 0.25 ? "K" : 0.65), 2);
    for (const [x, y, r] of [[46, 137, 5], [108, 136, 4], [72, 140, 3.5]]) ell(x, y, r, r * 0.7, sph(x, y, r, r, 0, 0.8), 1.5);
    for (const [x, y, a] of [[40, 126, -0.5], [116, 127, 0.5], [90, 131, 0.2], [62, 130, -0.2]]) {
      ell(x, y, 9, 3.5, 0.2, 1.5, a);
      stroke([[x - 6 * Math.cos(a), y - 6 * Math.sin(a)], [x + 6 * Math.cos(a), y + 6 * Math.sin(a)]], 1, "K");
    }
  }
  function scene(f) {
    STEMS.forEach((s, i) => stem(s, f, i));
    bake("soil", soil);
    twinkle(f, P, 6, 34, 56, 5);
    twinkle(f, P, 28, 122, 44, 6);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return nat_corkscrew_rush_plant_mono;
},
function(){
const mon_bottle_ship_mimic_mono = (() => {
  // ガラス瓶の中から触手を伸ばす小瓶海魔　1bit 12fps 48コマ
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
  const inBottle = (x, y) => {
    const dx = Math.max(41 - x, 0, x - 82), dy = y - 86;
    if (x <= 100 && dx * dx + dy * dy <= 34 * 34 && (x < 82 || (x - 82) * (x - 82) / 900 + dy * dy / 1156 <= 1)) return true;
    return x >= 82 && x <= 120 && Math.abs(dy) <= 34 - 20 * cl((x - 88) / 20);
  };
  function glass() {
    // 木の台
    for (const x of [30, 90]) poly([[x, 112], [x + 8, 122], [x + 12, 122], [x + 20, 112], [x + 22, 134], [x - 2, 134]], 0.55, 2);
    rect(16, 132, 108, 10, (x, y) => (y % 4 === 0 && hash(x >> 3, y) > 0.4 ? "K" : 0.3), 2);
    rect(18, 133, 104, 2, "W");
    area(2, 45, 124, 122, inBottle, (x, y) => {
      if (!inBottle(x - 3, y) || !inBottle(x + 3, y) || !inBottle(x, y - 3)) return "W";
      if (!inBottle(x, y + 6)) return 0.5;
      const e = Math.hypot((x - 62) / 52, (y - 80) / 36);
      return cl((e - 0.55) * 0.7);
    }, 2.6);
    // 中の帆船
    stroke([[34, 96], [34, 62]], 2.4, "K");
    poly([[36, 64], [54, 82], [36, 84]], lin(36, 64, 54, 84, 0, 0.45), 1.5);
    poly([[32, 68], [32, 86], [19, 84]], 0.2, 1.5);
    poly([[34, 58], [43, 61], [34, 65]], 0.75, 1.2);
    poly([[18, 92], [50, 92], [45, 101], [24, 101]], (x, y) => (y === 95 ? "W" : 0.8), 1.5);
    for (let x = 14; x < 108; x++) {
      const y = 107 + Math.round(2.4 * Math.sin(x / 5));
      rect(x, y, 1, 2, "K");
      if (x % 4 === 0) rect(x, y + 5, 2, 1, "K");
    }
  }
  function highlights() {
    stroke(bez([22, 76], [27, 58], [50, 55], 10), 3.4, "W", 0);
    stroke([[56, 55], [66, 55]], 2.4, "W");
    stroke(bez([100, 112], [90, 117], [70, 117], 8), 1.6, "W");
    rect(117, 69, 9, 35, cyl(117, 126, 0.05, 0.8), 2);
    rect(119, 72, 2, 28, "W");
  }
  function tentacle(p, w0, f) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w0 * (1 - i / n) + 2, w0 * (1 - (i + 1) / n) + 2, "K", 2);
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w0 * (1 - i / n) + 1.6, w0 * (1 - (i + 1) / n) + 1.6, (x, y) => ((x + y) % 2 === 0 || (x % 4 === 0) ? "K" : "W"), 0);
    for (let i = 1; i < n; i += 2) {
      ell(p[i][0], p[i][1] + 1, 1.8, 1.8, "W", 1);
    }
  }
  function curl(x0, y0, x1, y1, x2, y2, f, ph) {
    const t = f / 48 * TAU * 2 + ph;
    return bez([x0, y0], [x1 + Math.sin(t) * 4, y1 + Math.cos(t) * 3], [x2 + Math.cos(t) * 3, y2 + Math.sin(t) * 4], 12);
  }
  function scene(f) {
    bake("glass", glass);
    const bob = Math.round(2 * Math.sin(f / P * TAU));
    const hx = 76, hy = 82 + bob;
    // 足元の触手
    for (const [ex, ey, ph] of [[46, 104, 0], [62, 108, 2], [94, 107, 4]]) tentacle(curl(hx, hy + 14, (hx + ex) / 2, ey + 8, ex, ey, f, ph), 4, f);
    // 頭
    ell(hx, hy, 24, 23, sph(hx, hy, 24, 23, 0.25, 1), 2.4);
    ell(hx - 10, hy - 15, 5, 3, "W", 0, -0.5);
    for (const [x, y] of [[hx + 6, hy - 17], [hx + 13, hy - 12]]) ell(x, y, 1.6, 1.6, "W", 0);
    const t = f % 48, blink = t >= 30 && t < 33;
    for (const s of [-1, 1]) {
      const ex = hx + s * 11;
      if (blink) stroke([[ex - 6, hy], [ex, hy + 3], [ex + 6, hy]], 2.6, "W", 1.5);
      else {
        ell(ex, hy, 8.4, 9, "W", 2);
        ell(ex + Math.round(Math.sin(f / P * TAU)), hy + 1, 4.2, 5.4, "K", 0);
        rect(ex - 2, hy - 3, 3, 3, "W");
      }
    }
    stroke([[hx - 4, hy + 13], [hx, hy + 15], [hx + 4, hy + 13]], 2, "W");
    bake("hi", highlights);
    // 瓶口から出る触手
    tentacle(curl(122, 92, 136, 100, 132, 118, f, 1), 4.6, f);
    tentacle(curl(122, 86, 140, 88, 137, 68, f, 3), 4, f);
    const top = curl(122, 78, 138, 68, 130, 46, f, 5);
    tentacle(top, 4.6, f);
    const e = top[top.length - 1], a = 0.25 * Math.sin(f / P * TAU * 3);
    const at = rot(e[0] - 2, e[1] - 6, a);
    poly([at(-10, -7), at(10, -7), at(8, 8), at(-8, 8)], (x, y) => (hash(x, y) > 0.8 ? "K" : 0.25), 2);
    stroke([at(-8, -4), at(8, -4)], 1.6, "W");
    for (let i = 0; i < 3; i++) {
      const u = (f / 24 + i / 3) % 1;
      ell(26 + i * 5 + Math.sin(u * 9) * 2, 46 - u * 20, 2 + u * 2, 2 + u * 2, "W", 1.3);
    }
    twinkle(f, P, 12, 30, 66, 6);
    twinkle(f, P, 36, 104, 62, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return mon_bottle_ship_mimic_mono;
},
function(){
const char_windmill_miller_mono = (() => {
  // 白い粉まみれのエプロンで麦袋を担ぐ粉ひき職人　1bit 12fps 36コマ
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

  const P = 36;
  function legs() {
    for (const [x, s] of [[52, -1], [76, 1]]) {
      rect(x - 8, 114, 17, 22, cyl(x - 8, x + 8, 0.55, 0.95), 2);
      poly([[x - 9, 131], [x + 8, 131], [x + 9 + s * 4, 137], [x + 9 + s * 4, 144], [x - 9 + s * 4, 144], [x - 10 + s * 4, 137]], 0.85, 2);
      stroke([[x - 6 + s * 3, 137], [x + 4 + s * 3, 137]], 1.6, "W");
    }
  }
  function torso() {
    poly([[44, 70], [84, 70], [92, 84], [91, 120], [38, 120], [37, 84]], lin(40, 70, 92, 118, 0.02, 0.4), 2.4);
    // 前掛け
    poly([[50, 80], [78, 80], [79, 94], [86, 96], [89, 127], [41, 127], [44, 96], [49, 94]], (x, y) => (hash(x >> 1, y >> 1) > 0.94 ? "K" : x > 76 ? 0.18 : "W"), 2);
    stroke([[50, 80], [52, 70]], 3, "W", 1.5);
    stroke([[77, 80], [73, 70]], 3, "W", 1.5);
    stroke([[44, 96], [86, 96]], 2, 0.6);
    stroke(bez([54, 103], [64, 112], [75, 103], 10), 1.6, "K");
    stroke([[54, 103], [75, 103]], 1.6, "K");
    stroke([[60, 115], [59, 124]], 1, 0.6);
  }
  function head(f, dy) {
    const x = 60, y = 50 + dy;
    ell(x - 22, y + 2, 5, 6, 0.15, 2);
    ell(x, y, 23, 21, sph(x - 4, y - 4, 30, 28, 0, 0.32), 2.4);
    // もみあげと髪
    poly([[x - 23, y - 8], [x - 14, y - 10], [x - 17, y + 6], [x - 22, y + 4]], 0.8, 1.5);
    poly([[x + 17, y - 10], [x + 23, y - 6], [x + 21, y + 4], [x + 18, y]], 0.8, 1.5);
    // 帽子
    ell(x - 9, y - 24, 15, 11, sph(x - 9, y - 24, 16, 13, 0, 0.45), 2);
    ell(x + 10, y - 24, 14, 11, sph(x + 10, y - 24, 15, 13, 0, 0.55), 2);
    ell(x, y - 28, 14, 11, sph(x - 2, y - 30, 18, 14, 0, 0.35), 2);
    rr(x - 21, y - 19, 42, 9, 3, (px, py) => (px % 6 === 0 ? 0.6 : "W"), 2);
    const t = f % 36;
    for (const s of [-1, 1]) {
      const ex = x + s * 9;
      if (t >= 24 && t < 28) stroke([[ex - 3, y], [ex, y - 3], [ex + 3, y]], 2, "K");
      else { ell(ex, y - 1, 2.4, 3.4, "K", 0); rect(ex - 1, y - 3, 1, 2, "W"); }
      stroke([[ex - 4, y - 7], [ex + 3, y - 8]], 2, "K");
      ell(x + s * 15, y + 6, 4, 2.5, 0.28, 0);
    }
    for (const s of [-1, 1]) {
      poly([[x, y + 7], [x + s * 8, y + 6], [x + s * 15, y + 9], [x + s * 13, y + 13], [x + s * 6, y + 12], [x, y + 11]], 0.82, 1.5);
      stroke([[x + s * 3, y + 9], [x + s * 9, y + 9]], 1, "W");
    }
    ell(x, y + 5, 4, 3.4, "W", 1.6);
    stroke([[x - 4, y + 15], [x, y + 17], [x + 4, y + 15]], 1.8, "K");
  }
  function sack(dy) {
    const x = 106, y = 61 + dy;
    const weave = (px, py) => {
      const q = py - dy, d = sph(x, y, 33, 33, 0, 0.6)(px, py);
      if ((px + q) % 6 === 0 && (px - q + 600) % 6 === 0) return "K";
      if ((px + q) % 6 === 0 || (px - q + 600) % 6 === 0) return d > 0.25 ? "K" : "W";
      return d * 0.5;
    };
    poly([[x - 8, y - 24], [x + 9, y - 23], [x + 22, y - 12], [x + 29, y + 8], [x + 26, y + 24], [x + 10, y + 31], [x - 12, y + 30], [x - 27, y + 20], [x - 28, y + 4], [x - 20, y - 14]], weave, 2.4);
    poly([[x - 10, y - 24], [x - 17, y - 36], [x - 5, y - 32], [x + 1, y - 39], [x + 8, y - 32], [x + 18, y - 36], [x + 11, y - 23]], (px, py) => ((px + py) % 5 === 0 ? "K" : 0.15), 2);
    stroke([[x - 11, y - 25], [x + 12, y - 24]], 4, 0.85, 1.5);
    stroke([[x + 8, y - 24], [x + 17, y - 14], [x + 15, y - 6]], 1.6, "K");
    // 麦の印
    ell(x + 2, y + 6, 13, 13, "W", 1.5);
    stroke([[x + 2, y + 16], [x + 2, y - 2]], 1.6, "K");
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) ell(x + 2 + s * 4, y - 1 + i * 5, 3, 1.7, "K", 0, s * -0.7);
  }
  function scene(f) {
    const toss = f < 14 ? -Math.sin(f / 14 * Math.PI) * 8 : 0;
    const land = f >= 14 && f < 20 ? Math.round(2 * Math.sin((f - 14) / 6 * Math.PI)) : 0;
    const sy = Math.round(toss) + land;
    bake("legs", legs);
    bake("torso", torso, 0, land);
    // 左腕
    cap(43, 79 + land, 30, 98 + land, 8, 6.5, lin(24, 76, 46, 100, 0, 0.45), 2);
    cap(30, 98 + land, 34, 109 + land, 6, 4.5, "W", 2);
    ell(35, 112 + land, 5.5, 5.5, 0.18, 2);
    head(f, land);
    sack(sy);
    // 袋を支える腕
    cap(82, 80 + land, 101, 100 + land, 9, 7, lin(78, 76, 100, 106, 0, 0.5), 2);
    cap(101, 100 + land, 111, 92 + sy, 7, 5, 0.06, 2);
    ell(112, 89 + sy, 8, 6, 0.18, 2, -0.3);
    for (let i = 0; i < 3; i++) stroke([[108 + i * 5, 84 + sy], [110 + i * 5, 89 + sy]], 1.2, "K");
    // 舞う小麦粉
    if (f >= 14 && f < 32) {
      const u = (f - 14) / 18;
      for (const [x, y, vx, vy, r] of [[84, 44, -8, -22, 5], [128, 48, 12, -18, 6], [132, 78, 9, 8, 4.5], [96, 24, -6, -10, 4], [122, 28, 8, -14, 3.6]]) {
        const rr0 = r * Math.sin(Math.min(1, u * 1.15) * Math.PI);
        if (rr0 > 1) ell(x + vx * u, y + vy * u, rr0, rr0 * 0.85, sph(x + vx * u, y + vy * u, rr0 * 1.6, rr0 * 1.6, 0, 0.5), 1.4);
        dot(x + vx * u * 1.7 + 3, y + vy * u * 1.5, 1); dot(x + vx * u * 1.7 + 4, y + vy * u * 1.5, 1);
      }
    }
    twinkle(f, P, 4, 24, 40, 5);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return char_windmill_miller_mono;
},
function(){
const tool_metal_rivet_gun_mono = (() => {
  // 金属板をカシメ留めする黄色いハンドリベッター　1bit 12fps 36コマ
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

  const P = 36, CX = 78;
  function handle(s, a) {
    const at = (d, o) => [CX + s * (Math.sin(a) * d + Math.cos(a) * o), 68 + Math.cos(a) * d - Math.sin(a) * o];
    // 金属の腕
    poly([at(-6, -5), at(24, -4), at(24, 5), at(-6, 6)], 0.7, 2);
    stroke([at(0, -1), at(22, -1)], 1.6, "W");
    // 黄色いグリップ
    poly([at(20, -6), at(52, -6), at(52, 7), at(20, 7)], (x, y) => ((x % 4 === 0 && y % 4 === 0) ? "K" : "W"), 2);
    stroke([at(22, 4.6), at(50, 4.6)], 2.6, 0.5);
    stroke([at(23, -2.5), at(47, -2.5)], 2, "W");
    // 黒い握りゴム
    stroke([at(56, 0.5), at(69, 0.5)], 14, "K", 2);
    for (let d = 57; d < 70; d += 4) stroke([at(d, -6), at(d, 6)], 1.4, 0.35);
    stroke([at(55, -4), at(68, -4)], 1.4, "W");
  }
  function headBody() {
    // リベット軸とつば
    stroke([[CX, 13], [CX, 26]], 3, "W", 2);
    rect(CX - 1, 13, 2, 2, "K");
    ell(CX, 20, 6, 3, lin(CX - 6, 17, CX + 6, 23, 0, 0.6), 2);
    rect(CX - 4, 21, 9, 8, cyl(CX - 4, CX + 4, 0, 0.8), 2);
    // ノーズ
    rect(CX - 7, 28, 15, 6, cyl(CX - 7, CX + 7, 0, 0.9), 2);
    rect(CX - 10, 33, 21, 9, cyl(CX - 10, CX + 10, 0.05, 0.95), 2);
    for (let x = CX - 7; x < CX + 9; x += 5) rect(x, 35, 2, 5, "K");
    // 黒鋼の本体
    poly([[CX - 14, 42], [CX + 14, 42], [CX + 19, 50], [CX + 18, 72], [CX + 10, 82], [CX - 10, 82], [CX - 18, 72], [CX - 19, 50]], cyl(CX - 19, CX + 19, 0.6, 1), 2.4);
    stroke([[CX - 13, 46], [CX - 15, 52], [CX - 14, 70]], 2.4, "W");
    stroke([[CX - 11, 45], [CX + 9, 45]], 1.4, 0.3);
    rr(CX - 8, 49, 17, 11, 2, "W", 1.5);
    stroke([[CX - 5, 52], [CX + 6, 52]], 1.6, "K");
    stroke([[CX - 5, 56], [CX + 3, 56]], 1.6, "K");
  }
  function pivot() {
    ell(CX, 70, 8, 8, sph(CX, 70, 8, 8, 0, 0.8), 2);
    stroke([[CX - 4, 74], [CX + 4, 66]], 2.4, "K");
  }
  function scene(f) {
    const sq = f < 8 ? f / 8 : f < 14 ? 1 : f < 24 ? 1 - (f - 14) / 10 : 0;
    const e = sq * sq * (3 - 2 * sq);
    const a = 0.5 - 0.25 * e;
    // ばね
    const x = 70 * 0 + Math.sin(a) * 40, y = 68 + Math.cos(a) * 40;
    const zig = [];
    for (let i = 0; i <= 12; i++) zig.push([CX - x + 4 + (2 * x - 8) * i / 12, y - 2 + (i % 2 ? -5 : 5) * (i > 0 && i < 12 ? 1 : 0)]);
    stroke(zig, 2.2, "W", 1.5);
    handle(-1, a);
    handle(1, a);
    bake("head", headBody);
    pivot();
    if (f >= 9 && f < 18) {
      const u = (f - 9) / 9, r = Math.sin(u * Math.PI);
      for (const [dx, dy] of [[-1, -0.3], [1, -0.3], [-1, 0.5], [1, 0.5], [-1.2, -0.6], [1.2, -0.6]]) {
        stroke([[CX + dx * (10 + 8 * u), 20 + dy * (10 + 8 * u)], [CX + dx * (13 + 15 * u), 20 + dy * (13 + 15 * u)]], 1 + 2.6 * r, "W", 1.6);
      }
      spark(CX, 17, 8 * r);
    }
    twinkle(f, P, 24, 66, 46, 6);
    twinkle(f, P, 0, 93, 36, 5);
    // 予備のリベット
    for (const [rx, ry] of [[36, 48], [120, 52]]) {
      const b = Math.round(2 * Math.sin(f / P * TAU + rx));
      stroke([[rx, ry + b], [rx, ry + 16 + b]], 3, "W", 2);
      ell(rx, ry + 17 + b, 6, 3, sph(rx, ry + 17 + b, 6, 3, 0, 0.7), 2);
    }
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return tool_metal_rivet_gun_mono;
},
function(){
const med_dental_shade_guide_mono = (() => {
  // 歯の白さを比べる扇形のシェード見本　1bit 12fps 48コマ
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

  const P = 48, CX = 78, CY = 129;
  const SHADE = [0, 0.06, 0.12, 0.2, 0.26, 0.34, 0.4, 0.48, 0.56];
  function chip(i, pop, f) {
    const a = (-40 + i * 10) * Math.PI / 180;
    const at = rot(CX, CY, a);
    const q = (x, y) => at(x, -y);
    // 金属の柄
    stroke([q(0, 6), q(0, 62 + pop)], 3.6, (x, y) => ((x + y) % 7 < 3 ? "W" : 0.45), 1.6);
    poly([q(-4.5, 56 + pop), q(4.5, 56 + pop), q(5.5, 66 + pop), q(-5.5, 66 + pop)], i % 2 ? 0.5 : 0.15, 1.6);
    // 歯の形
    const tooth = [q(-5, 65 + pop), q(5, 65 + pop), q(7, 76 + pop), q(7.5, 88 + pop), q(5, 93 + pop), q(1.5, 90.5 + pop), q(-1.5, 90.5 + pop), q(-5, 93 + pop), q(-7.5, 88 + pop), q(-7, 76 + pop)];
    const d = SHADE[i];
    poly(tooth, (x, y) => {
      const u = (x - CX) * Math.cos(a) + (y - CY) * Math.sin(a);
      return u > 3 ? d + 0.22 : u < -2 ? d * 0.6 : d;
    }, 2);
    stroke([q(-4, 70 + pop), q(-4.5, 85 + pop)], 2, "W");
  }
  function scene(f) {
    const u = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 32 ? 1 : f < 40 ? 1 - (f - 32) / 8 : 0;
    const pop = 8 * u * u * (3 - 2 * u) + (f >= 16 && f < 22 ? 2 * Math.sin((f - 16) / 6 * Math.PI) : 0);
    for (let i = 8; i >= 1; i--) chip(i, 0, f);
    chip(0, pop, f);
    // 留め具
    poly([[CX - 24, 123], [CX - 10, 109], [CX + 10, 109], [CX + 24, 123], [CX + 14, 139], [CX - 14, 139]], lin(CX - 24, 112, CX + 20, 144, 0.02, 0.75), 2.4);
    stroke([[CX - 19, 123], [CX - 9, 113], [CX + 8, 113]], 2, "W");
    ell(CX, CY - 2, 10, 10, sph(CX, CY - 2, 10, 10, 0, 0.9), 2);
    ell(CX, CY - 2, 4.5, 4.5, "W", 1.5);
    stroke([[CX - 3, CY + 1], [CX + 3, CY - 5]], 2, "K");
    if (f >= 16 && f < 34) {
      const at = rot(CX, CY, -40 * Math.PI / 180);
      const s = at(-9, -(80 + pop)), t = at(10, -(98 + pop));
      spark(s[0], s[1], 6 * Math.sin((f - 16) / 18 * Math.PI));
      spark(t[0], t[1] + 4, 5 * Math.sin(cl((f - 20) / 14) * Math.PI));
    }
    twinkle(f, P, 40, CX + 4, 54, 6);
    twinkle(f, P, 0, 130, 100, 4);
  }

  return function(frame = 0) {
    return render(frame, P, scene);
  };
})();
return med_dental_shade_guide_mono;
}
]);
