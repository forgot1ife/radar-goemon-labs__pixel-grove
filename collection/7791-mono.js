window.pixelBatch("7791-mono",[
function(){
const bird_nest_fungus_cup_mono = (() => {
  // 鳥の巣の中に卵粒が並ぶチャダイゴケ　1-bit 12fps 48コマ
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

  function ground() {
    poly([[14, 122], [32, 116], [62, 119], [92, 115], [124, 118], [142, 124], [137, 138], [104, 142], [52, 141], [19, 136]], (x, y) => (hash(x >> 1, y >> 1) > 0.62 ? K : bay(x, y) < 0.3 ? K : W), 2);
    for (let i = 0; i < 26; i++) {
      const x = 20 + hash(i, 4) * 112, y = 122 + hash(i, 8) * 15, a = (hash(i, 6) - 0.5) * 1.2;
      line(x, y, x + Math.cos(a) * 9, y + Math.sin(a) * 9, K, 3);
      line(x + 1, y - 1, x + Math.cos(a) * 7, y + Math.sin(a) * 7 - 1, W, 1);
    }
  }
  function cupBack(cx, top, rx) {
    ell(cx, top, rx, rx * 0.36, (x, y) => (bay(x, y) < 0.9 - clamp((y - top) / rx) * 0.8 ? K : W), 2);
  }
  function cupFront(cx, top, rx, bottom) {
    const lip = [];
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI - i / 20 * Math.PI;
      lip.push([cx + Math.cos(a) * rx, top + Math.sin(a) * rx * 0.36]);
    }
    const right = bez([cx + rx, top], [cx + rx * 0.82, top + 20], [cx + rx * 0.7, bottom - 8], [cx + rx * 0.48, bottom], 10);
    const left = bez([cx - rx * 0.48, bottom], [cx - rx * 0.7, bottom - 8], [cx - rx * 0.82, top + 20], [cx - rx, top], 10);
    poly(lip.concat(right.slice(1), left), tube(cx - rx, 0, cx + rx, 0, 0.2, 0.88), 3);
    for (let i = 0; i < rx * 3; i++) {
      const u = hash(i, rx) * 1.7 - 0.85, v = hash(i, cx) * 0.8 + 0.18;
      const x = cx + u * rx * (1 - v * 0.42), y = top + v * (bottom - top) + rx * 0.2 * (1 - u * u);
      if (y > bottom - 2) continue;
      line(x, y, x + u * 2, y - 4, K, 1);
      line(x + 1, y, x + 1 + u * 2, y - 3, W, 1);
    }
    path(lip, K, 4);
    path(lip, W, 2);
  }
  function egg(x, y, rx, tilt) {
    ell(x, y, rx, rx * 0.68, ball(x, y, rx + 2, rx * 0.68 + 2, 0, 0.55), 2, tilt);
    put(x - 3, y - 2, W); put(x - 2, y - 3, W); put(x - 3, y - 3, W);
    line(x + rx - 5, y + 2, x + rx - 3, y, K, 1);
  }
  function scene(f) {
    bake("ground", ground);
    const hop = f >= 14 && f < 32 ? Math.sin((f - 14) / 18 * Math.PI) : 0;
    const bounce = f >= 32 && f < 40 ? Math.sin((f - 32) / 8 * Math.PI) * 0.18 : 0;
    const jig = f >= 14 && f < 22 ? [1, -1, 1, -1, 1, 0, 0, 0][f - 14] : 0;
    cupBack(34, 87, 21);
    egg(27, 83, 9, -0.25); egg(42, 82, 8, 0.3); egg(34, 88, 9, 0.05);
    cupFront(34, 87, 21, 127);
    cupBack(122, 93, 20);
    egg(115, 89, 8, -0.2); egg(130, 88, 8, 0.35); egg(123, 94, 9, -0.05);
    cupFront(122, 93, 20, 129);
    cupBack(78 + jig, 74, 26);
    egg(67 + jig, 69, 10, -0.3); egg(90 + jig, 68, 9, 0.35);
    const h = Math.max(hop, bounce);
    egg(78 + jig + Math.round(hop * 5), 70 - Math.round(h * 34), 11, hop * 1.4);
    if (h < 0.3) { egg(70 + jig, 77, 10, 0.2); egg(87 + jig, 76, 10, -0.2); }
    else { egg(70 + jig, 75, 10, 0.2); egg(87 + jig, 74, 10, -0.2); }
    cupFront(78 + jig, 74, 26, 132);
    const drop = (x, y, s) => {
      poly([[x, y - 11 * s], [x + 3 * s, y - 4 * s], [x + 6 * s, y + 1], [x + 4 * s, y + 5 * s], [x, y + 7 * s], [x - 4 * s, y + 5 * s], [x - 6 * s, y + 1], [x - 3 * s, y - 4 * s]], ball(x, y, 7 * s, 9 * s, 0, 0.55), 2);
      line(x - 3 * s, y, x - 2 * s, y + 3 * s, W, 2);
    };
    if (f < 13) drop(78, Math.round(24 + f * f * 0.34), 1);
    else if (f < 23) {
      const k = f - 13;
      const list = [];
      for (const [dx, vy] of [[-4, 4], [-2.2, 5.4], [2.4, 5], [4.2, 3.6]]) list.push([78 + dx * k * 1.2, 72 - vy * k + k * k * 0.55, Math.max(0.8, 3 - k * 0.22)]);
      puffs(list, 1.6);
    } else if (f >= 36) drop(78, Math.round(24 - (47 - f) * 0.5), 0.4 + (f - 36) / 20);
    const a = (f + 24) % 48;
    if (a < 24) drop(34, Math.round(22 + a * a * 0.05 + a), 0.7);
    const b = (f + 6) % 48;
    if (b < 24) drop(124, Math.round(30 + b * b * 0.05 + b), 0.7);
    twinkle(f, 22, 56, 66, 6);
    twinkle(f, 40, 108, 90, 5);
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
return bird_nest_fungus_cup_mono;
},
function(){
const cheese_wire_harp_mono = (() => {
  // 細鋼線でチーズを滑らかに切る弓形カッター　1-bit 12fps 48コマ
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

  function board() {
    poly([[24, 111], [134, 111], [144, 130], [12, 130]], (x, y) => {
      const w = y + Math.round(2 * Math.sin(x * 0.06) + Math.sin(x * 0.17 + y * 0.2));
      return w % 5 === 0 ? K : bay(x, y) < 0.18 ? K : W;
    }, 2);
    poly([[12, 130], [144, 130], [141, 141], [15, 141]], (x, y) => (bay(x, y) < 0.6 ? K : W), 2);
    line(14, 131, 142, 131, W, 1);
    ell(132, 121, 4, 3, den(0.9), 1);
  }
  function cheese() {
    const hole = (x, y, rx, ry) => {
      ell(x, y, rx, ry, den(0.55), 1);
      arc(x, y, rx - 1, ry - 1, 0.3, 2.6, W, 1);
      arc(x, y, rx - 1, ry - 1, 3.6, 5.4, K, 2);
    };
    poly([[30, 90], [48, 74], [130, 74], [112, 90]], den(0.05), 2);
    poly([[112, 90], [130, 74], [130, 106], [112, 124]], den(0.42), 2);
    poly([[30, 90], [112, 90], [112, 124], [30, 124]], grad(30, 90, 112, 124, 0.06, 0.26), 2);
    hole(45, 104, 8, 7); hole(68, 116, 6, 4); hole(92, 101, 7, 6); hole(102, 116, 4, 4); hole(61, 96, 3, 3);
    hole(120, 99, 3, 6); hole(123, 87, 2.5, 4);
    hole(56, 82, 7, 3); hole(100, 80, 5, 2.5);
    line(32, 92, 110, 92, W, 1);
  }
  function scene(f) {
    bake("board", board);
    bake("cheese", cheese);
    const cut = 0.5 - 0.5 * Math.cos(f / 48 * TAU);
    const wy = Math.round(68 + cut * 54);
    if (wy > 76) {
      const top = Math.min(wy, 90);
      line(74, Math.max(75, 90 - (wy - 76)), 92 - 0, 74, K, 2);
      if (wy > 90) {
        line(74, 90, 74, Math.min(wy, 123), K, 3);
        line(76, 92, 76, Math.min(wy, 122), W, 1);
      }
      line(73, top - 1, 75, top - 1, K, 2);
    }
    const oy = wy - 76;
    const metal = tube(0, 0, 0, 1, 0, 0);
    const armL = bez([72, 45 + oy], [34, 44 + oy], [18, 52 + oy], [20, 76 + oy], 18);
    const armR = bez([84, 45 + oy], [122, 44 + oy], [138, 52 + oy], [136, 76 + oy], 18);
    for (const arm of [armL, armR]) {
      path(arm, K, 9);
      path(arm, W, 5);
      path(arm.map(q => [q[0] + 1, q[1] + 2]), den(0.55), 3);
    }
    path([[21, 76 + oy], [135, 76 + oy]], K, 3);
    const gx = 22 + ((f % 24) * 5);
    line(Math.min(132, gx), 76 + oy, Math.min(134, gx + 9), 76 + oy, W, 1);
    for (const x of [20, 136]) {
      ell(x, 76 + oy, 6, 6, ball(x, 76 + oy, 7, 7, 0, 0.8), 2);
      put(x, 76 + oy, K); put(x - 1, 76 + oy, K);
    }
    ell(78, 47 + oy, 11, 8, ball(78, 47 + oy, 13, 10, 0, 0.75), 2);
    const hy = Math.max(14, 14 + oy);
    rrect(68, hy, 20, 41 + oy - hy, 9, (x, y) => {
      if (x % 5 === 1 && hash(x, y >> 3) > 0.3) return K;
      return bay(x, y) < 0.1 + clamp((x - 70) / 18) * 0.65 ? K : W;
    }, 2);
    line(72, hy + 4, 72, 36 + oy, W, 2);
    rrect(69, 38 + oy, 18, 5, 1, W, 2);
    line(70, 40 + oy, 85, 40 + oy, den(0.5), 2);
    if (f >= 22 && f < 34) for (const [x, d] of [[26, -1], [128, 1]]) { puffs([[x + d * (f - 22), 116 - (f - 22) * 0.8, 2.4 - (f - 22) * 0.15]], 1.6); }
    twinkle(f, 2, 46, 76 + oy, 7);
    twinkle(f, 30, 108, 76 + oy, 6);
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
return cheese_wire_harp_mono;
},
function(){
const mon_bubble_teapot_turtle_mono = (() => {
  // 湯気を吹く鉄瓶を甲羅にした茶釜の小ガメ妖怪　1-bit 12fps 48コマ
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

  const shellTone = (x, y) => {
    const u = (x - 74) / 48, v = (y - 82) / 36;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < 1.04 - l * 0.6 ? K : W;
  };
  function kettle() {
    // 持ち手（藤巻き）
    const h = bez([42, 58], [32, 6], [116, 6], [106, 58], 30);
    path(h, K, 11); path(h, W, 7);
    for (let i = 6; i <= 24; i += 2) line(h[i][0] - 2, h[i][1] - 3, h[i][0] + 2, h[i][1] + 3, K, 3);
    for (const x of [42, 106]) { ell(x, 57, 6, 6, den(0.8), 2); put(x - 1, 55, W); put(x - 2, 56, W); }
    // 注ぎ口
    poly([[40, 72], [30, 62], [21, 48], [14, 50], [20, 68], [28, 84], [38, 94]], tube(36, 62, 24, 78, 0.45, 0.98), 3);
    ell(17, 49, 5, 3, den(0.9), 2, -0.35);
    line(22, 56, 32, 74, W, 2);
    // 胴
    const p = [];
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * TAU, c = Math.cos(a), s = Math.sin(a);
      p.push([74 + 47 * Math.sign(c) * Math.pow(Math.abs(c), 0.82), 84 + (s < 0 ? 33 : 30) * Math.sign(s) * Math.pow(Math.abs(s), 0.82)]);
    }
    poly(p, shellTone, 3);
    // あられ
    for (let row = 0; row < 6; row++) {
      const y = 66 + row * 7.5;
      for (let i = 0; i < 13; i++) {
        const u = (i + (row % 2) * 0.5) / 12.5 * 2 - 1;
        const x = Math.round(74 + Math.sin(u * 1.35) * (row === 0 ? 34 : row === 5 ? 36 : 44));
        const yy = Math.round(y + Math.cos(u * 1.4) * 4);
        if (row === 3) continue;
        ell(x, yy, 2, 2, K, 0);
        put(x, yy - 1, W); put(x - 1, yy - 1, W); put(x - 1, yy, W);
      }
    }
    path(bez([28, 86], [46, 94], [102, 94], [120, 86]), W, 3);
    path(bez([28, 90], [46, 98], [102, 98], [120, 90]), K, 2);
    ell(74, 53, 30, 8, ball(74, 51, 32, 10, 0.3, 0.95), 2);
    arc(74, 53, 27, 6, 0.2, 2.9, W, 1);
    ell(74, 46, 9, 4, den(0.75), 2);
    ell(74, 40, 7, 6, ball(74, 40, 8, 7, 0, 0.9), 2);
  }
  const skin = (cx, cy, r) => ball(cx, cy, r, r, 0.04, 0.68);
  function foot(x, y, lift) {
    const t = y - lift;
    poly([[x - 8, t - 12], [x + 8, t - 12], [x + 11, t + 4], [x + 8, t + 8], [x - 9, t + 8], [x - 12, t + 4]], skin(x, t - 2, 15), 2);
    for (const d of [-6, 0, 6]) line(x + d, t + 4, x + d, t + 7, K, 2);
    ell(x - 2, t - 4, 3, 2, den(0.7), 0);
  }
  function scene(f) {
    const step = wave(f, 24);
    const bob = Math.round(Math.abs(step) * 2);
    const la = Math.round(Math.max(0, step) * 7), lb = Math.round(Math.max(0, -step) * 7);
    foot(56, 130, lb); foot(108, 130, la);
    poly([[28, 104], [14, 112], [30, 116]], skin(22, 108, 10), 2);
    poly([[30, 102 - bob], [118, 102 - bob], [108, 122 - bob], [44, 122 - bob]], (x, y) => ((x + 4) % 16 < 2 || y === 112 - bob ? K : bay(x, y) < 0.14 + (y - 106) * 0.012 ? K : W), 2);
    foot(38, 132, la); foot(91, 133, lb);
    bake("kettle", kettle, 0, -bob);
    const hx = 119, hy = 82 - Math.round(wave(f, 24, -1) * 2);
    cap(104, 108 - bob, hx - 4, hy + 10, 11, 10, skin(108, 96, 18), 2);
    ell(hx, hy, 22, 20, skin(hx - 1, hy - 2, 25), 3);
    ell(hx - 2, hy - 13, 7, 4, den(0.65), 0);
    const blink = f >= 30 && f < 33;
    for (const [ex, r] of [[hx - 6, 7], [hx + 12, 5.5]]) {
      if (blink) { path([[ex - r + 1, hy - 3], [ex, hy], [ex + r - 1, hy - 3]], K, 3); continue; }
      ell(ex, hy - 3, r, r + 1, W, 2);
      ell(ex + 1, hy - 2, r - 2, r - 1, K, 0);
      ell(ex - 1, hy - 5, 2, 2, W, 0);
      put(ex + 2, hy + 1, W);
    }
    for (const ex of [hx - 11, hx + 15]) for (let i = 0; i < 3; i++) line(ex + i * 3 - 2, hy + 9, ex + i * 3 - 3, hy + 11, K, 1);
    path([[hx - 1, hy + 10], [hx + 3, hy + 13], [hx + 7, hy + 10]], K, 2);
    const list = [];
    for (let i = 0; i < 4; i++) {
      const k = (f + i * 6) % 24;
      list.push([17 + Math.sin(k / 4 + i) * 2 + k * 0.25, 40 - bob - k * 1.15, 1.5 + Math.sin(k / 24 * Math.PI) * 5]);
    }
    puffs(list.filter(q => q[1] - q[2] > 10), 2);
    twinkle(f, 14, 52, 70 - bob, 7);
    twinkle(f, 38, 100, 42, 6);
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
return mon_bubble_teapot_turtle_mono;
},
function(){
const toy_water_wheel_bath_mono = (() => {
  // 吸盤で壁に貼るお風呂の虹色水車玩具　1-bit 12fps 48コマ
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

  function backing() {
    rrect(30, 46, 96, 96, 20, (x, y) => (bay(x, y) < clamp((x + y - 180) / 100) * 0.22 ? K : W), 3);
    rrect(35, 51, 86, 86, 16, (x, y) => (x === 36 || x === 119 || y === 52 || y === 135 ? K : null), 0);
    for (const [x, y] of [[42, 128], [115, 62]]) {
      ell(x, y, 9, 9, ball(x, y, 10, 10, 0, 0.55), 2);
      ell(x, y, 3.5, 3.5, den(0.55), 1);
      put(x - 4, y - 3, W); put(x - 3, y - 4, W);
    }
  }
  function funnel() {
    poly([[34, 22], [122, 22], [106, 43], [91, 49], [88, 58], [68, 58], [65, 49], [50, 43]], tube(34, 0, 122, 0, 0.04, 0.6), 3);
    rrect(31, 15, 94, 10, 4, tube(0, 15, 0, 25, 0.1, 0.7), 2);
    for (const x of [62, 94]) {
      ell(x, 33, 3.5, 4.5, K, 0);
      put(x - 1, 31, W); put(x - 2, 31, W); put(x - 1, 30, W);
    }
    for (const x of [52, 104]) for (let i = 0; i < 3; i++) line(x + i * 3 - 3, 39, x + i * 3 - 4, 41, K, 1);
    path(bez([72, 37], [74, 43], [82, 43], [84, 37]), K, 2);
    rrect(66, 55, 24, 6, 2, den(0.4), 2);
  }
  // 外輪・腕・板羽根のある水車
  const TONES = [W, den(0.4), den(0.85)];
  function wheel(cx, cy, a0) {
    for (let i = 0; i < 6; i++) {
      const a = a0 + i * TAU / 6, c = Math.cos(a), s = Math.sin(a);
      const P = (r, v) => [cx + c * r - s * v, cy + s * r + c * v];
      poly([P(14, -5), P(27, -6), P(27, 6), P(14, 5)], TONES[i % 3], 2);
    }
    ell(cx, cy, 18, 18, W, 2);
    ell(cx, cy, 13, 13, den(0.65), 1);
    for (let i = 0; i < 6; i++) {
      const a = a0 + i * TAU / 6 + TAU / 12;
      line(cx, cy, cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, K, 5);
      line(cx, cy, cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, W, 2);
    }
    ell(cx, cy, 6, 6, ball(cx, cy, 7, 7, 0, 0.7), 2);
    ell(cx, cy, 2, 2, K, 0);
  }
  function stream(p, w, f) {
    path(p, K, w + 4);
    path(p, W, w);
    let total = -f * 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i], len = Math.hypot(x1 - x0, y1 - y0);
      for (let d = 0; d < len; d += 1) {
        if ((((Math.floor(total + d) % 12) + 12) % 12) < 4) {
          const x = x0 + (x1 - x0) * d / len, y = y0 + (y1 - y0) * d / len;
          line(x - 1, y, x + 1, y + 1, den(0.45), 1);
        }
      }
      total += len;
    }
  }
  function scene(f) {
    bake("backing", backing);
    const turn = f / 48 * Math.PI;
    stream(bez([72, 130], [70, 134], [62, 136], [62, 143], 10), 3, f);
    wheel(57, 85, turn);
    wheel(99, 114, -turn + 0.4);
    stream(bez([75, 59], [74, 66], [68, 66], [66, 70], 10), 5, f);
    stream(bez([78, 92], [88, 90], [96, 90], [99, 96], 12), 3, f);
    bake("funnel", funnel);
    const list = [];
    for (let i = 0; i < 8; i++) {
      const k = (f + i * 9) % 24;
      const [x, y, d] = [[66, 70, -1], [99, 95, 1], [120, 126, 1], [63, 139, -1]][i % 4];
      list.push([x + d * k * 0.75, y - Math.sin(k / 24 * Math.PI) * 11 + k * 0.2, Math.max(0.6, 2.6 - k * 0.09)]);
    }
    puffs(list, 1.6);
    for (const [x, y, r, ph] of [[16, 98, 6, 0], [141, 84, 5, 2], [137, 40, 7, 4], [17, 46, 5, 1]]) {
      const oy = Math.round(3 * wave(f, 48, ph));
      ell(x, y + oy, r, r, (X, Y) => (Math.hypot(X - x, Y - y - oy) > r - 2 && X + Y > x + y + oy ? den(0.5)(X, Y) : W), 2);
      put(x - 2, y + oy - 2, K);
    }
    twinkle(f, 9, 108, 20, 7);
    twinkle(f, 33, 110, 66, 6);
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
return toy_water_wheel_bath_mono;
},
function(){
const battle_ropes_wave_mono = (() => {
  // 波打つ太い黒ロープを振る全身運動具　1-bit 12fps 48コマ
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

  function floor_() {
    poly([[48, 30], [108, 30], [140, 137], [16, 137]], (x, y) => {
      if ((y - 30) % 22 === 0) return K;
      return bay(x, y) < 0.06 + (y - 30) * 0.0007 ? K : W;
    }, 2);
    for (let i = 0; i < 130; i++) {
      const y = 34 + hash(i, 1) * 98, half = 28 + (y - 30) * 0.31;
      const x = 78 + (hash(i, 2) - 0.5) * 2 * half;
      put(Math.round(x), Math.round(y), K); put(Math.round(x) + 1, Math.round(y), K);
    }
  }
  function anchor() {
    rrect(58, 17, 40, 16, 4, tube(0, 17, 0, 33, 0.15, 0.85), 2);
    for (const x of [64, 92]) { ell(x, 25, 3, 3, W, 1); line(x - 2, 25, x + 2, 25, K, 1); }
    ell(78, 29, 11, 9, ball(78, 29, 12, 10, 0.1, 0.9), 2);
    ell(78, 30, 5, 4, K, 0);
  }
  function rope(side, f) {
    const pts = [];
    for (let i = 0; i <= 70; i++) {
      const t = i / 70;
      const amp = 14 * Math.sin(Math.min(1, t * 1.5) * Math.PI / 2) * (1 - t * 0.3);
      const w = Math.sin(t * TAU * 1.55 - f / 24 * TAU + (side > 0 ? Math.PI : 0));
      pts.push([78 + side * (3 + t * 31) + w * amp, 32 + t * 83, 3 + t * 5.2]);
    }
    for (const p of pts) ell(p[0] + 4, p[1] + 7, p[2], p[2] * 0.6, den(0.55), 0);
    group(() => {
      for (const p of pts) ell(p[0], p[1], p[2], p[2], K, 0);
    }, 0);
    for (let i = 0; i <= 70; i++) {
      const [x, y, r] = pts[i];
      put(Math.round(x - r - 1), Math.round(y), W); put(Math.round(x + r + 1), Math.round(y), W);
      put(Math.round(x - r - 2), Math.round(y), K); put(Math.round(x + r + 2), Math.round(y), K);
    }
    let run = 0;
    for (let i = 1; i < 70; i++) {
      const [x, y, r] = pts[i], [px, py] = pts[i - 1];
      run += Math.hypot(x - px, y - py);
      if (run < 3 + r * 0.55) continue;
      run = 0;
      const tx = pts[i + 1][0] - px, ty = pts[i + 1][1] - py, L = Math.hypot(tx, ty) || 1;
      const nx = -ty / L, ny = tx / L, ux = tx / L, uy = ty / L, a = r * 0.85;
      line(x - nx * a - ux * r * 0.45, y - ny * a - uy * r * 0.45, x + nx * a + ux * r * 0.45, y + ny * a + uy * r * 0.45, W, 1);
      if (r > 5) line(x - nx * a - ux * r * 0.45, y - ny * a - uy * r * 0.45 + 2, x, y + 2, den(0.5), 1);
    }
    const [ex, ey] = pts[70], [bx, by] = pts[62];
    const dx = ex - bx, dy = ey - by, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    cap(ex, ey, ex + ux * 15, ey + uy * 15, 8.5, 8.5, tube(ex - uy * 8, ey + ux * 8, ex + uy * 8, ey - ux * 8, 0.08, 0.7), 3);
    for (const k of [4, 9]) line(ex + ux * k - uy * 8, ey + uy * k + ux * 8, ex + ux * k + uy * 8, ey + uy * k - ux * 8, K, 2);
    ell(ex + ux * 16, ey + uy * 16, 4.5, 4.5, K, 1);
  }
  function scene(f) {
    bake("floor", floor_);
    rope(-1, f);
    rope(1, f);
    bake("anchor", anchor);
    const k = f % 12;
    if (k < 7) {
      const side = Math.floor(f / 12) % 2 ? 1 : -1;
      const x = 78 + side * 52, y = 100;
      for (const [dy, len] of [[-9, 6], [0, 9], [9, 6]]) {
        line(x + side * (k * 0.7), y + dy, x + side * (k * 0.7 + len), y + dy * 1.4, K, 4);
        line(x + side * (k * 0.7), y + dy, x + side * (k * 0.7 + len), y + dy * 1.4, W, 2);
      }
    }
    twinkle(f, 6, 94, 20, 6);
    twinkle(f, 30, 61, 19, 5);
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
return battle_ropes_wave_mono;
},
function(){
const ballet_wrap_cardigan_mono = (() => {
  // 腰でリボンを結ぶ淡紅のバレエ巻き上着　1-bit 12fps 48コマ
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

  // 縦うねの編み地。端に向かうほど網点を濃くする
  const knit = (cx, half, base) => (x, y) => {
    const shade = clamp((Math.abs(x - cx) / half - 0.45) * 1.6 + (x - cx) * 0.006);
    const rib = ((x % 5) + 5) % 5;
    if (rib === 0) return (y + (x >> 2)) % 3 ? K : W;
    if (rib === 1) return W;
    return bay(x, y) < base + shade * 0.5 ? K : W;
  };
  function sleeve(side) {
    const X = v => 78 + side * v;
    const p = [[X(19), 29], [X(34), 33], [X(43), 46], [X(52), 74], [X(62), 101], [X(47), 108], [X(38), 85], [X(30), 66], [X(24), 46]];
    poly(p, (x, y) => {
      const axis = 29 + Math.max(0, y - 40) * 0.42;
      const off = (x - 78) * side - axis;
      const rib = (((Math.round(off)) % 5) + 5) % 5;
      if (rib === 0) return K;
      return bay(x, y) < 0.12 + clamp(off / 14) * 0.45 ? K : W;
    }, 3);
    poly([[X(47), 108], [X(62), 101], [X(66), 112], [X(51), 119]], (x, y) => ((x + (side > 0 ? y : -y) + 200) % 4 < 2 ? K : W), 2);
    path([[X(34), 50], [X(41), 56], [X(44), 66]], K, 1);
    path([[X(40), 82], [X(46), 80], [X(52), 83]], K, 2);
    line(X(21), 33, X(29), 60, K, 2);
  }
  function top() {
    sleeve(-1); sleeve(1);
    poly([[58, 26], [78, 30], [98, 26], [108, 34], [104, 62], [101, 98], [55, 98], [52, 62], [48, 34]], knit(78, 28, 0.18), 3);
    // 首まわりの内側
    poly([[63, 27], [93, 27], [78, 62]], (x, y) => (y < 35 ? (bay(x, y) < 0.75 ? K : W) : bay(x, y) < 0.45 ? K : W), 2);
    // 打ち合わせ（下の身頃、上の身頃の順）
    const band = (p, w) => {
      path(p, K, w + 4);
      path(p, W, w);
      for (let i = 1; i < p.length; i++) {
        const [a, b] = [p[i - 1], p[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
        for (let d = 1; d < len; d += 4) {
          const x = a[0] + (b[0] - a[0]) * d / len, y = a[1] + (b[1] - a[1]) * d / len;
          line(x - nx * w * 0.3, y - ny * w * 0.3, x + nx * w * 0.3, y + ny * w * 0.3, K, 1);
        }
      }
    };
    band(bez([93, 27], [88, 48], [74, 74], [56, 92], 16), 6);
    band(bez([63, 27], [68, 48], [82, 76], [101, 93], 16), 8);
    path(bez([60, 70], [66, 80], [68, 88], [66, 96]), K, 1);
    path(bez([96, 56], [94, 70], [92, 80], [95, 88]), K, 1);
    // すそとウエスト
    poly([[55, 108], [101, 108], [108, 128], [92, 132], [78, 127], [62, 132], [48, 128]], knit(78, 29, 0.24), 3);
    line(78, 110, 72, 128, K, 2);
    rrect(53, 96, 51, 14, 4, (x, y) => (y === 100 || y === 105 ? K : bay(x, y) < 0.34 + clamp((x - 84) / 30) * 0.4 ? K : W), 3);
  }
  function tail(f, x0, y0, x1, y1, ph) {
    const s = wave(f, 48, ph), s2 = wave(f, 24, ph);
    const p = bez([x0, y0], [x0 + 16 + s * 4, y0 + 12], [x1 - 14 + s2 * 6, y1 - 16], [x1 + s * 7, y1 + s2 * 2], 22);
    const left = [], right = [];
    for (let i = 0; i < p.length; i++) {
      const w = 2.6 + (i / p.length) * 3.4 * Math.abs(Math.cos(i / 6 - f / 48 * TAU + ph));
      left.push([p[i][0] - w, p[i][1]]); right.push([p[i][0] + w, p[i][1]]);
    }
    const end = p[p.length - 1];
    poly(left.concat([[end[0], end[1] - 5]], right.reverse()), (x, y) => (bay(x, y) < 0.08 + clamp((y - y0) / 50) * 0.2 ? K : W), 2);
    path(p.slice(1, -3), den(0.6), 1);
  }
  function scene(f) {
    bake("top", top);
    tail(f, 98, 105, 111, 140, 0);
    tail(f, 96, 107, 89, 136, 2.3);
    const s = Math.round(wave(f, 24));
    for (const [d, dx, dy] of [[-1, 17, 6 + s], [1, 18, -7 - s]]) {
      const x = 98, y = 103;
      const loop = bez([x, y - 3], [x + d * dx * 0.6, y + dy - 14], [x + d * dx * 1.6, y + dy + 4], [x, y + 4], 20);
      poly(loop, grad(x, y - 8, x, y + 8, 0.04, 0.4), 3);
      path(bez([x + d * 3, y], [x + d * 7, y + dy * 0.3], [x + d * 10, y + dy * 0.6], [x + d * 13, y + dy * 0.6]), K, 2);
    }
    rrect(93, 98, 11, 11, 4, ball(98, 102, 8, 8, 0, 0.7), 2);
    line(96, 100, 101, 106, K, 1);
    twinkle(f, 8, 34, 24, 7);
    twinkle(f, 22, 128, 36, 6);
    twinkle(f, 37, 26, 132, 7);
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
return ballet_wrap_cardigan_mono;
},
function(){
const pistachio_cream_latte_mono = (() => {
  // 若草色の泡が美しいピスタチオラテ杯　1-bit 12fps 48コマ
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

  const half = y => 36 - (y - 58) * 0.1;
  function coaster() {
    ell(74, 134, 52, 8, den(0.8), 2);
    ell(74, 130, 52, 9, (x, y) => (((Math.round(Math.hypot((x - 74) / 1.4, (y - 130) * 4)) % 8) === 0) ? K : bay(x, y) < 0.3 ? K : W), 2);
    for (const [x, y, a] of [[125, 127, 0.5], [137, 134, -0.3], [22, 132, 0.9]]) {
      ell(x, y, 6, 4, ball(x, y, 7, 5, 0.1, 0.8), 2, a);
      line(x - 3, y - 1, x + 3, y + 1, K, 1);
    }
  }
  function handle() {
    const h = bez([105, 66], [146, 58], [146, 114], [103, 112], 24);
    path(h, K, 13); path(h, W, 9);
    path(h.map(q => [q[0] - 2, q[1] + 1]), den(0.35), 3);
    path(h.slice(3, 12).map(q => [q[0] + 1, q[1] - 2]), W, 2);
  }
  function glass(f) {
    const p = [[38, 58], [110, 58], [105, 120], [99, 129], [86, 131], [62, 131], [49, 129], [43, 120]];
    const slosh = f / 48 * TAU;
    poly(p, (x, y) => {
      if (y > 122) return bay(x, y) < 0.2 + Math.abs(x - 66) * 0.008 ? K : W;
      const top = 86 + 3 * Math.sin(x * 0.11 + slosh) + 2 * Math.sin(x * 0.23 - slosh);
      const edge = clamp((Math.abs(x - 68) / half(y) - 0.55) * 2);
      if (y < top) return bay(x, y) < 0.5 + edge * 0.3 ? K : W;
      if (y < top + 2) return K;
      if (y < top + 14) return bay(x, y) < 0.36 * (1 - (y - top) / 14) + edge * 0.3 ? K : W;
      return bay(x, y) < edge * 0.3 ? K : W;
    }, 3);
    path([[43, 121], [52, 123], [96, 123], [105, 121]], K, 2);
    for (const [x, y0, y1] of [[46, 66, 112], [51, 68, 90], [100, 72, 104]]) { line(x, y0, x + 2, y1, W, 3); line(x + 2, y0, x + 4, y1, K, 1); }
  }
  const NUTS = [[52, 49], [64, 39], [78, 36], [92, 41], [70, 49], [87, 51], [99, 51], [58, 54], [81, 45]];
  function scene(f) {
    bake("coaster", coaster);
    bake("handle", handle);
    glass(f);
    const a = wave(f, 24), b = wave(f, 24, 2.1);
    group(() => {
      ell(56, 54 - b, 18, 11 + b, W, 0);
      ell(75, 47 - a, 23, 15 + a, W, 0);
      ell(94, 54 - b, 17, 11 - b, W, 0);
      ell(74, 58, 37, 8, W, 0);
    }, 3);
    ell(75, 47 - a, 21, 13 + a, (x, y) => (bay(x, y) < clamp((x - 75) / 34 + (y - 47) / 22) * 0.6 + 0.06 ? K : null), 0);
    ell(56, 54 - b, 16, 9, (x, y) => (bay(x, y) < clamp((y - 52) / 14) * 0.5 ? K : null), 0);
    ell(94, 54 - b, 15, 9, (x, y) => (bay(x, y) < 0.1 + clamp((x - 90) / 20) * 0.45 ? K : null), 0);
    arc(74, 56, 36, 8, 0.15, 3.0, K, 2);
    arc(62, 50 - b, 9, 6, 3.6, 5.0, K, 1);
    NUTS.forEach(([x, y], i) => {
      const dy = Math.round(i % 3 === 0 ? -a : i % 3 === 1 ? -b : -(a + b) / 2);
      poly([[x - 4, y + dy], [x - 1, y - 4 + dy], [x + 4, y - 2 + dy], [x + 3, y + 3 + dy], [x - 2, y + 3 + dy]], i % 3 === 1 ? den(0.4) : den(0.75), 1);
      line(x - 2, y - 1 + dy, x, y - 2 + dy, W, 1);
    });
    ell(74, 59, 36, 5, (x, y) => (y > 60 && bay(x, y) < 0.25 ? K : null), 0);
    steam(54, 34, 20, f, 0.3);
    steam(75, 26, 17, f, 2.4);
    steam(97, 35, 21, f, 4.4);
    twinkle(f, 5, 47, 76, 7);
    twinkle(f, 29, 98, 114, 6);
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
return pistachio_cream_latte_mono;
},
function(){
const enamel_peacock_brooch_mono = (() => {
  // 青緑の七宝羽根が広がる華麗な孔雀ブローチ　1-bit 12fps 48コマ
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

  const CX = 78, CY = 94;
  const at = (a, r) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
  const ANG = i => Math.PI * (0.95 + i * 1.1 / 6);
  function feather(i) {
    const a = ANG(i), c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [CX + c * u - s * v, CY + s * u + c * v];
    const p = [P(12, -4), P(30, -8), P(42, -14), P(55, -15), P(63, -9), P(67, 0), P(63, 9), P(55, 15), P(42, 14), P(30, 8), P(12, 4)];
    poly(p, (x, y) => {
      const u = (x - CX) * c + (y - CY) * s, v = -(x - CX) * s + (y - CY) * c;
      if (u < 40) return (((u - Math.abs(v) * 1.1) % 6) + 6) % 6 < 2 ? K : W;
      return bay(x, y) < 0.45 + (i % 2) * 0.2 ? K : W;
    }, 3);
    path([...p.slice(2, 9)].map(q => [CX + (q[0] - CX) * 0.965, CY + (q[1] - CY) * 0.965]), W, 1);
    path([P(14, 0), P(44, 0)], K, 3);
    path([P(14, 0), P(44, 0)], W, 1);
  }
  function eye(i, lit) {
    const a = ANG(i), [x, y] = at(a, 53);
    ell(x, y, 10, 9, W, 2, a);
    ell(x, y, 7, 6.5, lit ? W : den(0.55), 1, a);
    const [px, py] = at(a, 52);
    ell(px, py, 4.5, 4.5, K, 0);
    put(Math.round(px) - 1, Math.round(py) - 2, W); put(Math.round(px) - 2, Math.round(py) - 1, W);
    if (lit) { ell(x, y, 2, 2, W, 0); }
  }
  function fan() {
    // 外周の金線細工
    for (let i = 0; i < 6; i++) {
      const a = (ANG(i) + ANG(i + 1)) / 2, [x, y] = at(a, 56);
      const [ix, iy] = at(a, 30);
      line(ix, iy, x, y, K, 4); line(ix, iy, x, y, W, 2);
      ell(x, y, 5, 5, ball(x, y, 6, 6, 0, 0.6), 2);
    }
    for (const i of [0, 6, 1, 5, 2, 4, 3]) feather(i);
  }
  function bird() {
    // 下の金の三日月台座
    const low = bez([28, 110], [42, 148], [114, 148], [128, 110], 30);
    const up = bez([128, 110], [108, 128], [48, 128], [28, 110], 30);
    poly(low.concat(up.slice(1)), tube(0, 118, 0, 140, 0.05, 0.7), 3);
    for (let i = 4; i <= 26; i += 4) {
      const x = (low[i][0] + up[30 - i][0]) / 2, y = (low[i][1] + up[30 - i][1]) / 2;
      ell(x, y, 3.2, 3.2, i % 8 ? den(0.75) : W, 2);
      put(Math.round(x) - 1, Math.round(y) - 1, W);
    }
    // 胴と首
    const body = [[72, 70], [84, 70], [83, 84], [91, 96], [94, 110], [89, 122], [78, 128], [67, 122], [62, 110], [65, 96], [73, 84]];
    poly(body, ball(78, 104, 20, 34, 0.25, 0.95), 3);
    for (let row = 0; row < 4; row++) for (let i = -2; i <= 2; i++) {
      const x = 78 + i * 7 + (row % 2) * 3, y = 96 + row * 7;
      if (Math.abs(x - 78) < 14 - row) arc(x, y, 3.5, 3.5, 0.3, 2.8, W, 1);
    }
    for (const d of [-1, 1]) {
      const wing = bez([78 + d * 12, 92], [78 + d * 26, 98], [78 + d * 22, 116], [78 + d * 6, 122], 14);
      path(wing, K, 5); path(wing, W, 2);
    }
    ell(78, 66, 10, 10, ball(77, 64, 12, 12, 0.05, 0.9), 3);
    for (const d of [-9, 0, 9]) {
      line(78 + d * 0.3, 57, 78 + d, 46, K, 3);
      ell(78 + d, 45 - (d ? 0 : 3), 3.5, 3.5, W, 2);
      put(78 + d, 45 - (d ? 0 : 3), K);
    }
    for (const d of [-4, 4]) { ell(78 + d, 64, 2.5, 2.5, W, 1); put(78 + d, 64, K); put(78 + d, 65, K); }
    poly([[74, 69], [82, 69], [78, 77]], W, 2);
    line(78, 70, 78, 74, K, 1);
    poly([[78, 126], [85, 133], [78, 141], [71, 133]], den(0.45), 2);
    line(75, 132, 78, 129, W, 2);
  }
  function scene(f) {
    const on = Math.floor(f / 6);
    bake("fan", fan);
    for (let i = 0; i < 7; i++) eye(i, i === on);
    bake("bird", bird);
    if (on < 7) {
      const [x, y] = at(ANG(on), 53);
      spark(x, y - 1, [3, 6, 9, 9, 6, 3][f % 6]);
    } else {
      spark(78, 133, [3, 5, 8, 8, 5, 3][f % 6]);
    }
    twinkle(f, 14, 46, 127, 5);
    twinkle(f, 38, 112, 127, 5);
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
return enamel_peacock_brooch_mono;
},
function(){
const shellac_amber_flakes_mono = (() => {
  // 琥珀色に輝く天然ラック貝のシェラック片　1-bit 12fps 48コマ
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

  // [中心x, 中心y, 幅, 高さ, 傾き, 濃さ] 奥の片から順に重ねる
  const FLAKES = [
    [76, 58, 17, 12, -0.2, 0.3], [60, 71, 19, 13, 0.5, 0.55], [94, 70, 20, 12, -0.6, 0.18], [78, 76, 22, 14, 0.15, 0.68],
    [45, 87, 20, 13, -0.4, 0.22], [110, 86, 19, 14, 0.45, 0.58], [66, 90, 23, 14, -0.15, 0.1], [93, 91, 21, 15, 0.7, 0.42],
    [32, 105, 18, 12, 0.35, 0.6], [125, 104, 17, 13, -0.3, 0.2], [53, 106, 23, 15, 0.1, 0.45], [106, 108, 22, 14, -0.55, 0.7],
    [79, 107, 24, 16, -0.05, 0.2], [24, 123, 13, 9, -0.2, 0.25], [134, 122, 12, 10, 0.3, 0.5], [44, 122, 22, 13, -0.35, 0.14],
    [68, 124, 21, 13, 0.4, 0.64], [95, 124, 23, 13, -0.2, 0.36], [117, 125, 18, 11, 0.2, 0.12]
  ];
  function flake(i, f) {
    const [x0, cy, w, h, a, d0] = FLAKES[i];
    const cx = 78 + (x0 - 78) * 0.92;
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    const m = 5 + (i % 3);
    for (let k = 0; k < m; k++) {
      const t = k / m * TAU + hash(i, k) * 0.7, r = 0.78 + hash(k + 20, i) * 0.45;
      const u = Math.cos(t) * w * r, v = Math.sin(t) * h * r;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    const glow = Math.max(0, wave(f, 48, -cx * 0.05 - cy * 0.03));
    const d = d0 - glow * 0.16;
    poly(p, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / w, v = ((y - cy) * ca - (x - cx) * sa) / h;
      return bay(x, y) < d + u * 0.2 + v * 0.3 ? K : W;
    }, 2);
    // ガラス質の割れ面
    const j = i % m, q = p[j], s = p[(j + 2) % m], c = [cx + (hash(i, 71) - 0.5) * w * 0.5, cy + (hash(i, 72) - 0.5) * h * 0.5];
    poly([q, p[(j + 1) % m], s, c], (x, y) => (bay(x, y) < d * 0.45 - 0.02 ? K : W), 0);
    path([q, c, s], d0 > 0.4 ? W : K, 1);
    path([c, p[(j + 3) % m]], den(0.7), 1);
    let best = 0;
    for (let k = 1; k < m; k++) if (p[k][0] + p[k][1] < p[best][0] + p[best][1]) best = k;
    const tip = p[best], nx = p[(best + 1) % m];
    line(tip[0] * 0.82 + cx * 0.18, tip[1] * 0.82 + cy * 0.18, (tip[0] + nx[0]) / 2 * 0.82 + cx * 0.18, (tip[1] + nx[1]) / 2 * 0.82 + cy * 0.18, W, 2);
  }
  function base() {
    ell(78, 132, 64, 9, den(0.55), 2);
    for (let i = 0; i < 36; i++) {
      const x = 17 + hash(i, 90) * 122, y = 132 + hash(i, 91) * 7;
      put(Math.round(x), Math.round(y), W); put(Math.round(x) + 1, Math.round(y), W);
    }
  }
  function scene(f) {
    bake("base", base);
    // 背後からの透過光
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i + 0.5) / 9 * Math.PI, k = 0.5 + 0.5 * wave(f, 24, i * 2.1);
      const r0 = 56, r1 = 60 + k * 6;
      line(78 + Math.cos(a) * r0, 106 + Math.sin(a) * r0, 78 + Math.cos(a) * r1, 106 + Math.sin(a) * r1 * 1.02, K, 2);
    }
    for (let i = 0; i < FLAKES.length; i++) flake(i, f);
    const t = f / 48;
    for (const [x0, ph, s] of [[50, 0, 8], [112, 0.55, 7]]) {
      const k = (t + ph) % 1, x = x0 + Math.sin(k * TAU) * 5, y = 26 + k * k * 46, r = k * TAU;
      if (k > 0.86) continue;
      const sq = 0.35 + 0.65 * Math.abs(Math.cos(r));
      poly([[x - s, y], [x - s * 0.2, y - s * sq], [x + s, y - s * 0.3 * sq], [x + s * 0.4, y + s * sq]], grad(x - s, y - s, x + s, y + s, 0.05, 0.6), 2);
      line(x - s * 0.4, y - 1, x + s * 0.2, y - s * 0.4 * sq, W, 1);
    }
    twinkle(f, 1, 70, 68, 8);
    twinkle(f, 13, 112, 99, 7);
    twinkle(f, 25, 42, 100, 8);
    twinkle(f, 37, 88, 118, 7);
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
return shellac_amber_flakes_mono;
},
function(){
const bombo_leguero_drum_mono = (() => {
  // 毛皮縁と紐締めの南米大太鼓ボンボレグエロ　1-bit 12fps 48コマ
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

  // 打面は中心(78,67)、胴の下端は y=115
  function spots(x, y) {
    const v = Math.sin(x * 0.17 + 2.4 * Math.sin(y * 0.13)) + Math.sin(y * 0.21 + 1.9 * Math.sin(x * 0.09 + 2));
    return v > 1.02 ? K : v > 0.78 && bay(x, y) < 0.5 ? K : null;
  }
  function fur(cx, cy, rx, ry, from, to) {
    const p = [];
    for (let i = 0; i <= 40; i++) {
      const a = from + (to - from) * i / 40;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, K, 13);
    path(p, W, 9);
    for (let i = 1; i < 40; i++) {
      const [x, y] = p[i];
      if (hash(i, Math.round(cy)) > 0.62) ell(x, y, 3.5, 3, den(0.8), 0);
      line(x - 1, y + 2, x - 2 + (i % 3), y + 8, i % 2 ? K : W, 1);
    }
  }
  function drum() {
    const side = [[18, 67], [138, 67], [141, 92], [137, 117], [124, 126], [102, 132], [78, 134], [54, 132], [32, 126], [19, 117], [15, 92]];
    poly(side, (x, y) => {
      const u = (x - 78) / 62;
      const grain = (x + Math.round(2.5 * Math.sin(y * 0.08 + (x >> 4)))) % 9;
      if (grain === 0 && hash(x, y >> 3) > 0.25) return K;
      return bay(x, y) < 0.18 + Math.min(1, Math.abs(u + 0.3)) * 0.62 ? K : W;
    }, 3);
    // 革紐のジグザグ締め
    const top = [], bot = [];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI - i / 8 * Math.PI;
      top.push([78 + Math.cos(a) * 58, 70 + Math.sin(a) * 24]);
    }
    for (let i = 0; i < 8; i++) {
      const a = Math.PI - (i + 0.5) / 8 * Math.PI;
      bot.push([78 + Math.cos(a) * 58, 112 + Math.sin(a) * 19]);
    }
    for (let i = 0; i < 8; i++) {
      for (const q of [top[i], top[i + 1]]) { line(q[0], q[1], bot[i][0], bot[i][1], K, 5); line(q[0], q[1], bot[i][0], bot[i][1], W, 2); }
      ell((top[i][0] + bot[i][0]) / 2, (top[i][1] + bot[i][1]) / 2, 2.6, 3.4, den(0.6), 2);
    }
    fur(78, 113, 59, 19, 0.06, Math.PI - 0.06);
    ell(78, 67, 63, 27, W, 3);
    ell(78, 67, 63, 27, (x, y) => (hash(x, y) > 0.7 ? K : null), 0);
    ell(78, 67, 54, 21, (x, y) => spots(x, y) || (hash(x, y) > 0.985 ? K : bay(x, y) < clamp((x - 78) / 90 + (y - 67) / 50) * 0.4 ? K : W), 2);
    for (let i = 0; i < 46; i++) {
      const a = i / 46 * TAU, x = 78 + Math.cos(a) * 58.5, y = 67 + Math.sin(a) * 24;
      if (hash(i, 7) > 0.66) ell(x, y, 4, 3, den(0.8), 0);
      line(x, y, x + Math.cos(a + 0.6) * 4, y + Math.sin(a + 0.6) * 3, K, 1);
    }
  }
  function stick(side, f) {
    const t = ((f + (side > 0 ? 12 : 0)) % 24);
    // 0で打面に当たり、大きく振り上げて戻る
    const lift = t < 3 ? t * 0.1 : t < 14 ? 0.3 + 0.7 * Math.sin((t - 3) / 11 * Math.PI / 2) : t < 20 ? 1 : 1 - Math.pow((t - 20) / 4, 2);
    const hx = 78 + side * (19 + lift * 6), hy = 66 - lift * 33;
    const bx = 78 + side * (60 + lift * 2), by = 46 - lift * 27;
    cap(hx, hy, bx, by, 3.6, 4.4, tube(hx, hy - 6, hx, hy + 6, 0.1, 0.8), 2);
    cap(bx - side * 9, by + (hy - by) * 0.2, bx - side * 2, by + 1, 5, 5, den(0.75), 1);
    ell(hx, hy, 8.5, 8, ball(hx, hy, 10, 9, 0, 0.75), 2);
    return [t, 78 + side * 19, 67];
  }
  function scene(f) {
    bake("drum", drum);
    for (const side of [-1, 1]) {
      const t = (f + (side > 0 ? 12 : 0)) % 24, x = 78 + side * 19;
      if (t < 9) {
        const rx = 9 + t * 3.2, ry = rx * 0.4;
        for (let i = 0; i < 72; i++) {
          const a = i / 72 * TAU, px = Math.round(x + Math.cos(a) * rx), py = Math.round(70 + Math.sin(a) * ry);
          if (((px - 78) / 53) ** 2 + ((py - 67) / 20) ** 2 > 1 || (t > 5 && i % 4 < 2)) continue;
          put(px, py, K); put(px, py + 1, K); put(px, py - 1, W);
        }
      }
    }
    for (const side of [-1, 1]) stick(side, f);
    const k = f % 12;
    if (k < 8) {
      for (const d of [-1, 1]) {
        const r = 62 + k * 0.8;
        arc(78, 90, r, r * 0.6, d < 0 ? Math.PI - 0.22 : -0.22, d < 0 ? Math.PI + 0.22 : 0.22, K, k < 4 ? 3 : 2);
      }
    }
    twinkle(f, 2, 61, 55, 7);
    twinkle(f, 14, 95, 55, 7);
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
return bombo_leguero_drum_mono;
}
]);
