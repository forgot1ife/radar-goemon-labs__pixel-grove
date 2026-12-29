window.pixelBatch("7541-mono",[
function(){
const animal_viscacha_nap_mono = (() => {
  // 長い垂れ耳で岩陰にまどろむ南米のビスカッチャ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  const fur = (base, k) => (x, y, l) => {
    const h = hash(x >> 1, (y + (x >> 2)) >> 1);
    return base + (l - 0.55) * k + (h > 0.82 ? -0.28 : h < 0.14 ? 0.22 : 0);
  };
  function rock() {
    poly([[12, 132], [24, 115], [54, 110], [104, 113], [134, 108], [146, 126], [138, 140], [90, 145], [30, 143]], (x, y) => (y < 122 - (x % 37) * 0.1 ? 0.82 : 0.38 - (x - 78) / 300) + (hash(x >> 1, y >> 1) > 0.87 ? -0.35 : 0), 2.5);
    path([[18, 126], [44, 122], [72, 127], [112, 121], [142, 126]], 1.6, "K");
    path([[62, 126], [68, 134], [64, 142]], 1.4, "K"); path([[118, 122], [112, 132], [116, 139]], 1.4, "K");
    path([[26, 116], [52, 112], [92, 114]], 1.6, "W");
  }
  function scene(f, ph) {
    bake("rock", rock);
    const b = Math.sin(ph) * 2.2, sw = Math.sin(ph - 0.8) * 3;
    // くるんと巻いた長い尾
    const tail = bez([42, 108], [8, 108], [8, 58], [30, 48], 18).concat(bez([30, 48], [48, 42], [54, 62 + b], [40, 66 + b], 12));
    path(tail, 17, "K", 0.5);
    path(tail, 12, 0.42);
    for (let i = 3; i < tail.length - 2; i += 2) {
      const p = tail[i], q = tail[i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + 2.2;
      seg(p[0], p[1], p[0] + Math.cos(a) * 7, p[1] + Math.sin(a) * 7, 1.4, "K");
    }
    path(tail.slice(2, 26).map(p => [p[0] - 2, p[1] - 2]), 2, "W");
    // 丸い体
    ell(70, 92 - b / 2, 40, 29 + b / 2, fur(0.58, 0.85), 2.5);
    ell(84, 103, 22, 13, fur(0.98, 0.4), 0);
    ell(52, 102, 21, 18, fur(0.55, 0.85), 1.6);
    // 後ろ足と前足
    cap(52, 118, 76, 119, 6, 4.5, lit(0.45, 1.2), 1.8);
    for (const x of [96, 110]) {
      cap(x - 3, 104, x, 116, 6, 5, fur(0.75, 0.6), 1.8);
      seg(x - 2, 118, x - 2, 121, 1.2, "K"); seg(x + 2, 118, x + 2, 120, 1.2, "K");
    }
    // 奥の耳（後ろへ垂れる）
    const hy = b * 0.7;
    const back = bez([118, 56 + hy], [134, 46 + hy], [146, 58 + hy], [144 + sw * 0.4, 82 + hy], 14).concat(bez([144 + sw * 0.4, 82 + hy], [134, 74 + hy], [130, 66 + hy], [122, 68 + hy], 10));
    poly(back, fur(0.3, 0.6), 2.2);
    path(bez([124, 58 + hy], [134, 55 + hy], [140, 62 + hy], [142 + sw * 0.4, 76 + hy], 10), 2.4, 0.85);
    // 頭
    ell(111, 74 + hy, 27, 23, fur(0.72, 0.8), 2.5, 0.12);
    ell(126, 83 + hy, 15, 11, fur(1.05, 0.3), 1.4);
    // 手前の長く垂れた耳（先の細い葉の形）
    const tx = 66 + sw, ty = 98 + hy;
    const front = bez([108, 57 + hy], [86, 40 + hy], [66, 62 + hy], [tx, ty], 18).concat(bez([tx, ty], [88 + sw * 0.6, 94 + hy], [98, 80 + hy], [103, 68 + hy], 14));
    poly(front, fur(0.4, 0.7), 2.5);
    const inner = bez([100, 61 + hy], [86, 52 + hy], [75, 68 + hy], [tx + 5, ty - 7], 14).concat(bez([tx + 5, ty - 7], [86 + sw * 0.5, 86 + hy], [94, 76 + hy], [100, 61 + hy], 12));
    poly(inner, (x, y, l) => 0.95 - clamp((y - 66 - hy) / 50) * 0.35, 1.2);
    path(bez([99, 62 + hy], [86, 62 + hy], [78, 76 + hy], [tx + 8, ty - 10], 12), 1.2, "K");
    // 閉じた目・鼻・口・ひげ
    path(bez([112, 70 + hy], [115, 75 + hy], [121, 75 + hy], [125, 69 + hy], 8), 2.8, "K");
    for (let k = 0; k < 3; k++) seg(114 + k * 4.5, 74 + hy, 113 + k * 5, 78 + hy, 1.2, "K");
    ell(137, 79 + hy, 4, 3.4, "K", 1); dot(136, 78 + hy, 2);
    path([[137, 82 + hy], [135, 87 + hy], [130, 88 + hy]], 1.4, "K");
    for (const [x, y, x2, y2] of [[127, 84, 146, 94], [125, 87, 138, 101], [126, 81, 147, 84]]) {
      path(bez([x, y + hy], [(x + x2) / 2, y + hy - 1], [x2 - 3, y2 - 4], [x2, y2 + Math.sin(ph * 2) * 1.5], 8), 1, "K");
    }
    for (let k = 0; k < 3; k++) seg(105 + k * 3.5, 85 + hy, 107 + k * 3.5, 81 + hy, 1, "K");
    // 寝息の泡
    const t = (f % 24) / 24;
    if (t < 0.85) bead(140 + Math.sin(t * TAU) * 2, 66 - t * 30, 1 + t * 3, 1.3);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_viscacha_nap_mono;
},
function(){
const food_cherry_clafoutis_mono = (() => {
  // さくらんぼが覗く焼き立てカスタードのクラフティ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function tart() {
    const rim = [];
    for (let i = 0; i < 96; i++) {
      const a = i / 96 * TAU, r = 1 + 0.035 * Math.abs(Math.sin(a * 12));
      rim.push([78 + Math.cos(a) * 64 * r, 94 + Math.sin(a) * 30 * r]);
    }
    // 皿の側面と縦じわ
    const side = [[14, 94], [142, 94]].concat(bez([142, 94], [138, 118], [126, 132], [110, 137], 10), bez([110, 137], [90, 143], [66, 143], [46, 137], 10), bez([46, 137], [30, 132], [18, 118], [14, 94], 10));
    poly(side, (x, y) => {
      const t = (x - 78) / 64, q = (Math.asin(Math.max(-1, Math.min(1, t))) * 12 + 60) % 2;
      return (q < 1 ? 1.1 : 0.8) - clamp(t * 0.7 + 0.1) * 0.55 - (y > 132 ? 0.2 : 0);
    }, 2.5);
    for (let k = -8; k <= 8; k++) {
      const t = Math.sin(k / 9 * 1.5), x = 78 + t * 62;
      path([[x, 94 + Math.sqrt(1 - t * t) * 31], [78 + t * 50, 133 + Math.sqrt(1 - t * t) * 7]], 1.2, "K");
    }
    poly(rim, lit(0.75, 1.3), 2.2);
    // 焼けた生地
    ell(78, 93, 55, 24, (x, y) => {
      const dx = (x - 78) / 55, dy = (y - 93) / 24, d = dx * dx + dy * dy;
      let v = 1.08 - d * d * 0.42 - clamp(dx + dy * 0.5) * 0.14;
      const h = hash(x >> 2, y >> 1);
      if (h > 0.9) v -= 0.26;
      return v;
    }, 2);
    path(arc(78, 93, 49, 20, 0.2, 2.9, 26), 1.4, "W");
  }
  function cherry(x, y, r, stem) {
    ell(x + 1, y + r * 0.6, r * 1.15, r * 0.45, (X, Y) => ((X + Y) % 2 ? 0.2 : 1), 0);
    ell(x, y, r, r * 0.92, (X, Y, l) => Math.max(0, l - 0.6) * 1.5 + 0.02, 2);
    path(arc(x, y, r * 0.64, r * 0.6, 3.4, 4.6, 6), 2, "W");
    dot(x + r * 0.4, y + r * 0.45, 2);
    ell(x + 1, y - r * 0.55, 2.4, 1.2, "W", 0);
    if (stem) { const p = bez([x + 1, y - r * 0.55], [x + 1, y - r - 5], [x + stem * 0.5, y - r - 9], [x + stem, y - r - 10], 10); path(p, 2.2, "K", 0.8); }
  }
  function scene(f, ph) {
    bake("tart", () => {
      tart();
      cherry(55, 80, 9, -7);
      cherry(90, 77, 9.5, 9);
      cherry(112, 91, 8.5, 7);
      cherry(72, 94, 10.5, 4);
      cherry(41, 96, 8, -5);
      cherry(95, 103, 8.5, 0);
      cherry(57, 108, 7, 0);
    });
    // 湯気
    steam(46, 58, 34, f, 0, 4);
    steam(74, 52, 36, f, 1.7, 4.5);
    steam(106, 58, 32, f, 3.4, 4);
    // 粉砂糖
    for (let i = 0; i < 44; i++) {
      const a = hash(i, 21) * TAU, r = Math.sqrt(hash(i, 22));
      const x = 78 + Math.cos(a) * r * 50, y = 93 + Math.sin(a) * r * 20;
      if ((f + i * 5) % 16 < 12) { dot(x, y, 2); if (i % 3 === 0) dot(x + 1, y, 2); }
    }
    twinkle(f, 2, 33, 88, 6);
    twinkle(f, 18, 104, 108, 7);
    twinkle(f, 34, 82, 67, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_cherry_clafoutis_mono;
},
function(){
const wooden_train_bridge_arch_mono = (() => {
  // 小さな木製線路と赤いアーチ橋おもちゃ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  const wood = (x, y, l) => ((y % 4 === 0 && hash(x >> 3, y) > 0.45) ? 0.4 : 0.98);
  const red = (x, y, l, u) => ((x + y) % 4 === 0 ? 0.55 : 0.18 - u * 0.1);
  const span = (r, ry, dy) => arc(78, 112 + dy, r, ry, Math.PI, TAU, 30);
  function back() {
    // 奥のアーチ（淡く）
    path(span(50, 76, -6), 6, "K", 0.5);
    path(span(50, 76, -6), 3.4, 0.8);
    // 曲がった木のレール台
    const bed = bez([11, 122], [44, 106], [112, 106], [145, 122], 24);
    poly(bed.concat(bez([145, 137], [112, 121], [44, 121], [11, 137], 24)), wood, 2.4);
    path(bed.map(p => [p[0], p[1] + 4]), 2.2, "K");
    path(bed.map(p => [p[0], p[1] + 9]), 2.2, "K");
    path(bed.map(p => [p[0], p[1] + 13]), 1.4, 0.4);
    for (let i = 1; i < 24; i += 2) seg(bed[i][0], bed[i][1] + 2, bed[i][0], bed[i][1] + 12, 1.2, 0.3);
    for (const x of [11, 145]) ell(x + (x < 78 ? 3 : -3), 129, 2.4, 2.4, "K", 1);
  }
  function front() {
    const outer = span(62, 88, 14), inner = span(52, 76, 14);
    poly(outer.concat(inner.slice().reverse()), red, 2.5);
    path(span(59.5, 85, 14).slice(1, 24), 1.8, "W");
    path(span(54.5, 79, 14), 1.4, "W");
    for (let i = 2; i < 30; i += 3) { const a = Math.PI + i / 30 * Math.PI; ell(78 + Math.cos(a) * 57, 126 + Math.sin(a) * 82, 1.6, 1.6, "W", 1); }
    for (const x of [24, 132]) {
      rect(x - 11, 122, 23, 18, red, 2.4);
      rect(x - 13, 118, 27, 7, wood, 2);
      rect(x - 8, 128, 17, 2, 1, 0);
    }
  }
  function wheel(x, y, a) {
    ell(x, y, 8, 8, "K", 1.6);
    ell(x, y, 5.2, 5.2, lit(0.55, 1.3), 0);
    seg(x - Math.cos(a) * 4, y - Math.sin(a) * 4, x + Math.cos(a) * 4, y + Math.sin(a) * 4, 1.4, "K");
    seg(x + Math.sin(a) * 4, y - Math.cos(a) * 4, x - Math.sin(a) * 4, y + Math.cos(a) * 4, 1.4, "K");
  }
  function scene(f, ph) {
    bake("back", back);
    const x = 78 + Math.sin(ph) * 15, y = 103;
    const dir = Math.cos(ph) >= 0 ? 1 : -1;
    // 青い汽車と客車
    rect(x - 30, y - 24, 21, 24, (X, Y, l) => ((X + Y) % 2 ? 0.8 : 0.45), 2.2);
    rect(x - 32, y - 28, 25, 5, "W", 2);
    for (const k of [-26, -18]) rect(x + k, y - 19, 6, 8, "K", 0);
    seg(x - 10, y - 5, x - 4, y - 5, 3, "K");
    rect(x - 5, y - 36, 19, 36, (X, Y, l, u) => (u < 0.2 ? 1 : 0.55 - u * 0.25), 2.4);
    rect(x - 8, y - 41, 25, 6, "K", 2); seg(x - 5, y - 39, x + 13, y - 39, 1.4, "W");
    rect(x - 1, y - 31, 11, 11, "W", 1.6); seg(x + 1, y - 22, x + 8, y - 29, 1.2, 0.4);
    cap(x + 14, y - 11, x + 30, y - 11, 11, 11, (X, Y, l, u, v) => (v > -0.65 && v < -0.3 ? 1 : 0.55 - v * 0.4), 2.2);
    for (const k of [19, 26]) seg(x + k, y - 21, x + k, y - 1, 1.6, "K");
    rect(x + 20, y - 29, 7, 9, 0.2, 1.8); rect(x + 18, y - 33, 11, 5, lit(0.3, 1.2), 1.6);
    ell(x + 31, y - 11, 3.5, 8, lit(0.6, 1.3), 1.6);
    wheel(x - 24, y + 4, x / 8); wheel(x - 13, y + 4, x / 8);
    wheel(x + 2, y + 4, x / 8); wheel(x + 22, y + 4, x / 8);
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      bead(x + 23 - dir * t * 20, y - 38 - t * 22, 2.4 + t * 3, 1.4);
    }
    bake("front", front);
    twinkle(f, 8, 36, 68, 6);
    twinkle(f, 30, 120, 60, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_train_bridge_arch_mono;
},
function(){
const padel_perforated_racket_mono = (() => {
  // 丸穴がたくさん空いた青いパデル競技ラケット　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function scene(f, ph) {
    const t = f % 24;
    const swing = t < 6 ? -Math.sin(t / 6 * Math.PI) * 0.16 : Math.sin((t - 6) / 18 * Math.PI) * 0.1;
    const a = 0.36 + swing; // 打面の傾き
    const R = p => rot(p, 52, 124, a, -16, 2);
    const pt = (x, y) => R([[52 + x, 124 + y]])[0];
    // グリップと首
    poly(R([[46, 98], [58, 98], [59, 130], [45, 130]]), (x, y) => (((x - y * 2 + 600) % 11) < 3 ? 1 : 0.08), 2.4);
    poly(R([[43, 131], [61, 129], [60, 135], [44, 135]]), lit(0.3, 1.2), 2.2);
    path(bez(pt(-2, 13), pt(-20, 24), pt(14, 30), pt(1, 14), 14), 2.2, "K");
    poly(R([[28, 66], [46, 92], [46, 101], [58, 101], [58, 92], [76, 66]]), lit(0.1, 0.8), 2.4);
    poly(R([[45, 78], [52, 90], [59, 78]]), "W", 1.8);
    // 涙型の打面
    const face = (rx, ry, cyo) => {
      const p = [];
      for (let i = 0; i < 48; i++) {
        const k = i / 48 * TAU, c = Math.cos(k), s = Math.sin(k);
        p.push([52 + s * rx * (c < 0 ? 1 - c * c * 0.28 : 1), cyo - c * ry]);
      }
      return R(p);
    };
    poly(face(39, 41, 50), lit(0, 0.62), 2.6);
    poly(face(33, 35, 50), lit(0.55, 1.15), 1.4);
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      const x = i * 7.6 + (j % 2 ? 3.8 : 0), y = j * 7.2;
      if ((x * x) / 780 + (y * y) / 1000 > 1) continue;
      const q = pt(x, y - 75);
      ell(q[0], q[1], 2.4, 2.4, "K", 0);
      dot(q[0] + 1, q[1] + 2, 2);
    }
    path(face(36, 38, 50).slice(33, 47), 2.2, "W");
    // 弾むボール
    const u = t / 24, bx = 118 + Math.sin(u * Math.PI) * 13, by = 62 - Math.sin(u * Math.PI) * 34 + u * 0;
    for (let k = 3; k >= 1; k--) {
      const v = u - k * 0.035;
      if (v > 0) bead(118 + Math.sin(v * Math.PI) * 13, 62 - Math.sin(v * Math.PI) * 34, 4.6 - k, 1);
    }
    const sq = t < 2 ? 0.8 : 1;
    ell(bx, by, 12 * sq, 12 / sq, lit(0.45, 1.35), 2.4);
    path(bez([bx - 9, by - 8], [bx + 2, by - 5], [bx + 2, by + 5], [bx - 9, by + 8], 10), 1.8, "K");
    path(bez([bx + 9, by - 8], [bx + 2, by - 4], [bx + 3, by + 4], [bx + 9, by + 8], 10), 1.4, "K");
    if (t < 6) {
      const d = t * 1.6;
      for (const [x0, y0, x1, y1] of [[97, 44, 100, 36], [108, 50, 116, 45], [102, 80, 107, 87], [113, 70, 121, 72]]) seg(x0 + d * 0.3, y0, x1 + d * 0.6, y1, 2.4, "W", 1.4);
    }
    // 床の影
    ell(112, 136, 17 - Math.sin(u * Math.PI) * 6, 4, (x, y) => ((x + y) % 2 ? 0 : 1), 0);
    twinkle(f, 14, 134, 100, 6);
    twinkle(f, 36, 120, 112, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return padel_perforated_racket_mono;
},
function(){
const mary_jane_strap_shoes_mono = (() => {
  // 丸いつま先と留め帯の赤いストラップ靴　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function shoe(ox, oy, a) {
    const R = p => rot(p, 24, 40, a, ox, oy);
    const P = p => R(p);
    const patent = (x, y, l, u, v) => (v > 0.86 ? 0.02 : 0.03 + Math.max(0, l - 0.6) * 0.75);
    // 中敷きと内側
    poly(P(bez([8, 22], [14, 6], [52, 8], [60, 24], 12).concat(bez([60, 24], [46, 36], [20, 34], [8, 22], 12))), (x, y) => (y % 3 === 0 ? 0.55 : 0.85), 2.2);
    poly(P(bez([10, 21], [16, 10], [46, 11], [56, 22], 12).concat(bez([56, 22], [44, 18], [20, 17], [10, 21], 10))), 0.2, 0);
    // 甲革
    const upper = bez([8, 22], [2, 30], [2, 44], [7, 50], 8).concat([[40, 52]], bez([40, 52], [66, 54], [94, 54], [101, 48], 10), bez([101, 48], [107, 34], [84, 24], [60, 25], 14), bez([60, 25], [50, 38], [20, 37], [8, 22], 14));
    poly(P(upper), patent, 2.5);
    path(P(bez([9, 25], [20, 38], [48, 39], [60, 27], 14)), 1.6, "W");
    path(P(bez([72, 31], [86, 30], [97, 35], [98, 42], 10)), 4.5, "W");
    path(P([[97, 46], [97, 47]]), 3, "W");
    path(P(bez([9, 33], [7, 38], [8, 42], [10, 45], 6)), 2.4, "W");
    path(P(bez([28, 43], [44, 46], [58, 45], [66, 42], 8)), 1.6, 0.6);
    // 靴底とヒール
    poly(P([[6, 49], [40, 51], [70, 53], [100, 48], [99, 55], [72, 60], [44, 58], [27, 57], [26, 62], [8, 61]]), (x, y) => ((x + y) % 3 === 0 ? 0.6 : 0.12), 2.2);
    path(P([[8, 52], [40, 54], [70, 56], [98, 51]]), 1.4, "W");
    // 甲の留め帯
    const strap = bez([36, 34], [36, 16], [52, 8], [66, 14], 12).concat(bez([66, 14], [70, 18], [68, 24], [66, 26], 6), bez([66, 26], [56, 20], [49, 24], [49, 36], 10));
    poly(P(strap), patent, 2.3);
    path(P(bez([39, 31], [40, 19], [51, 12], [63, 15], 10)), 2, "W");
    // 銀のバックル
    poly(P([[39, 25], [53, 25], [53, 38], [39, 38]]), lit(0.65, 1.35), 2);
    poly(P([[43, 29], [49, 29], [49, 34], [43, 34]]), "K", 0);
    path(P([[46, 31], [53, 31]]), 2, "W");
    const b = P([[45, 40]])[0];
    dot(b[0], b[1], 2);
  }
  function scene(f, ph) {
    const t = f % 48;
    const lift = s => (s < 20 ? Math.sin(s / 20 * Math.PI) : 0);
    const a = lift(t), b = lift((t + 24) % 48);
    // 床の影
    ell(72, 74, 46, 5, (x, y) => ((x + y) % 2 ? 0 : 1), 0);
    ell(84, 138, 48, 5.5, (x, y) => ((x + y) % 2 ? 0 : 1), 0);
    shoe(20, 14 - a * 3, -a * 0.2);
    shoe(34, 76 - b * 3, -b * 0.2);
    // 軽やかな弾みの印
    for (const [on, x, y] of [[a, 130, 40], [b, 142, 100]]) {
      if (on > 0.55) { seg(x, y, x + 5, y - 5, 2, "W", 1.4); seg(x + 2, y + 8, x + 9, y + 7, 2, "W", 1.4); }
    }
    twinkle(f, 6, 116, 53, 6);
    twinkle(f, 30, 128, 116, 7);
    twinkle(f, 40, 24, 100, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mary_jane_strap_shoes_mono;
},
function(){
const salted_sakura_soda_mono = (() => {
  // 塩漬け桜の花びらが舞う淡紅の炭酸杯　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  const cupR = y => 46 * Math.sqrt(Math.max(0.05, 1 - Math.pow(Math.max(0, y - 34) / 66, 2.4)));
  function cup(y0, y1) {
    const l = [], r = [];
    for (let i = 0; i <= 24; i++) {
      const y = y0 + (y1 - y0) * i / 24;
      l.push([78 - cupR(y), y]); r.push([78 + cupR(y), y]);
    }
    return l.concat(r.reverse());
  }
  function scene(f, ph) {
    bake("glass", () => {
      // 脚と台
      ell(78, 137, 31, 7.5, lit(0.5, 1.3), 2.3);
      ell(78, 135, 20, 3.6, (x, y) => ((x + y) % 2 ? 1 : 0.55), 1.2);
      cap(78, 94, 78, 132, 5, 4, lit(0.35, 1.35), 2.2);
      ell(78, 114, 7.5, 5, lit(0.4, 1.3), 1.8);
      poly(cup(18, 98), "W", 2.5);
    });
    // 炭酸水
    poly(cup(38, 95), (x, y) => {
      const t = (x - 78) / cupR(y);
      return 0.9 - clamp((y - 40) / 75) * 0.3 - clamp(t - 0.25) * 0.55 - clamp(-t - 0.8) * 1.4;
    }, 0);
    const sway = Math.sin(ph) * 1.5;
    ell(78, 39 + sway * 0.3, cupR(39) - 1, 6, (x, y, l, u, v) => (v < 0 ? 0.97 : 0.75), 1.6);
    // 泡
    for (let i = 0; i < 24; i++) {
      const sp = 1 + (i % 2);
      const u = (hash(i, 31) + f / 48 * sp) % 1;
      const y = 92 - u * 50;
      const x = 78 + (hash(i, 32) - 0.5) * 1.6 * cupR(y) + Math.sin(u * TAU * 3 + i) * 1.6;
      if (i % 4 === 0) { bead(x, y, 2.4, 1.1); dot(x + 1, y + 1, 1); }
      else bead(x, y, 0.8, 1.1);
    }
    // 八重桜
    const cx = 78 + Math.sin(ph) * 3, cy = 66 + Math.sin(ph * 2) * 2.2, spin = Math.sin(ph) * 0.16;
    const ring = (n, r, off, tone) => {
      for (let k = 0; k < n; k++) {
        const a = k * TAU / n + off + spin, c = Math.cos(a), s = Math.sin(a);
        const P = [[0, 0], [0.45, -0.42], [0.85, -0.45], [1.08, -0.24], [0.72, 0], [1.08, 0.24], [0.85, 0.45], [0.45, 0.42]]
          .map(q => [cx + (q[0] * c - q[1] * s) * r, cy + (q[0] * s + q[1] * c) * r * 0.86]);
        poly(P, (x, y) => {
          const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy) / r;
          return tone + clamp(d * 1.5 - 0.45) * 0.6;
        }, 1.8);
      }
    };
    ring(5, 27, -Math.PI / 2, 0.36);
    ring(5, 18, -Math.PI / 2 + 0.63, 0.62);
    ring(5, 11, -Math.PI / 2 + 0.1, 0.75);
    ell(cx, cy, 4.6, 4, "W", 1.6);
    for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + spin; dot(cx + Math.cos(a) * 3, cy + Math.sin(a) * 2.6, 1); }
    // ガラスの縁と反射
    path(arc(78, 19, cupR(19), 5.5, 0, TAU, 36), 4, "K");
    path(arc(78, 19, cupR(19), 5.5, 0, TAU, 36), 1.6, "W");
    path([[39, 27], [39, 48], [42, 64]], 3, "W", 1);
    path([[46, 77], [51, 84]], 2.4, "W", 1);
    path([[117, 30], [117, 44]], 1.8, "W", 0.8);
    twinkle(f, 3, 113, 24, 7);
    twinkle(f, 22, 38, 108, 6);
    twinkle(f, 35, 122, 104, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return salted_sakura_soda_mono;
},
function(){
const glass_bell_jar_rose_mono = (() => {
  // ガラスの鐘ドームに守られた一輪の紅薔薇　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  const dome = () => [[30, 118]].concat(bez([30, 118], [30, 46], [40, 24], [78, 24], 22), bez([78, 24], [116, 24], [126, 46], [126, 118], 22));
  function base() {
    ell(78, 132, 61, 12, lit(0, 0.5), 2.5);
    rect(18, 119, 121, 13, (x, y) => ((x + Math.round(Math.sin(y * 1.3) * 3)) % 13 === 0 || y === 126 ? 0.6 : 0.03 + Math.max(0, 0.6 - Math.abs(x - 46) / 26) * 0.6), 0);
    seg(17, 119, 17, 132, 2, "K"); seg(139, 119, 139, 132, 2, "K");
    ell(78, 119, 61, 11, (x, y, l, u, v) => (hash(x >> 3, y) > 0.7 ? 0.55 : 0.3 - u * 0.2), 2);
    path(arc(78, 119, 58, 9.5, 0.25, 2.9, 24), 1.4, "W");
    ell(78, 118, 49, 7.5, "W", 1.8);
  }
  function petalShape(p, tone) {
    poly(p, tone, 1.8);
  }
  function rose(cx, cy) {
    const red = (lo) => (x, y, l, u, v) => lo + Math.max(0, l - 0.5) * 0.9;
    // 外側の花弁
    petalShape(bez([cx - 6, cy + 18], [cx - 34, cy + 14], [cx - 30, cy - 12], [cx - 14, cy - 10], 12).concat([[cx - 4, cy + 8]]), red(0.2));
    petalShape(bez([cx + 6, cy + 18], [cx + 34, cy + 16], [cx + 31, cy - 12], [cx + 14, cy - 11], 12).concat([[cx + 4, cy + 8]]), red(0.08));
    petalShape(bez([cx - 20, cy - 4], [cx - 18, cy - 26], [cx + 18, cy - 28], [cx + 20, cy - 4], 14), red(0.14));
    path(bez([cx - 15, cy - 12], [cx - 10, cy - 21], [cx + 8, cy - 22], [cx + 15, cy - 12], 10), 1.8, "W");
    // 中心の巻き
    ell(cx, cy - 5, 14, 11, "K", 1.6);
    path(bez([cx - 11, cy - 6], [cx - 8, cy - 18], [cx + 11, cy - 17], [cx + 10, cy - 4], 12), 2, "W");
    path(bez([cx + 9, cy - 4], [cx + 5, cy + 3], [cx - 9, cy], [cx - 6, cy - 7], 10), 1.8, "W");
    path(bez([cx - 6, cy - 8], [cx - 2, cy - 13], [cx + 7, cy - 10], [cx + 3, cy - 5], 10), 1.6, "W");
    // 手前の花弁
    petalShape(bez([cx - 22, cy - 1], [cx - 14, cy + 2], [cx - 4, cy + 6], [cx + 6, cy + 4], 8).concat(bez([cx + 6, cy + 4], [cx + 14, cy + 22], [cx - 22, cy + 30], [cx - 22, cy - 1], 14)), red(0.25));
    petalShape(bez([cx - 2, cy + 6], [cx + 6, cy + 2], [cx + 16, cy - 2], [cx + 22, cy - 3], 8).concat(bez([cx + 22, cy - 3], [cx + 24, cy + 22], [cx + 4, cy + 28], [cx - 2, cy + 6], 14)), red(0.1));
    path(bez([cx - 20, cy + 1], [cx - 12, cy + 4], [cx - 3, cy + 8], [cx + 3, cy + 7], 8), 2, "W");
    path(bez([cx + 3, cy + 9], [cx + 9, cy + 5], [cx + 15, cy + 1], [cx + 20, cy], 8), 1.6, "W");
  }
  function scene(f, ph) {
    bake("base", base);
    bake("jar", () => {
      poly(dome(), "W", 2.6);
      // 茎と葉
      path(bez([78, 74], [74, 90], [84, 100], [79, 117], 14), 5, "K", 0.6);
      path(bez([77, 76], [73, 90], [83, 100], [78, 115], 14), 1.4, "W");
      for (const [p, q] of [[[78, 101], [48, 90]], [[81, 96], [108, 86]]]) {
        const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
        const leaf = bez(p, [mx, my - 14], [q[0], q[1] - 4], q, 10).concat(bez(q, [mx + 2, my + 14], [p[0], p[1] + 6], p, 10));
        poly(leaf, (x, y) => ((x + y) % 4 === 0 ? 0.85 : 0.35), 2);
        path([p, [mx, my + 0.5], q], 1.4, "W");
      }
      rose(78, 62);
      // 落ちた花びら
      ell(103, 118, 9, 4, lit(0.05, 0.7), 1.8, -0.2);
      path([[98, 117], [106, 115]], 1.4, "W");
    });
    // 金の光粉
    for (let i = 0; i < 15; i++) {
      const u = (f / 48 + hash(i, 41)) % 1;
      const x = 78 + (hash(i, 42) - 0.5) * 80 + Math.sin(u * TAU * 2 + i) * 3, y = 112 - u * 70;
      if (u > 0.06 && u < 0.92) {
        if (i % 4 === 0) spark(x, y, 2 + Math.sin(u * Math.PI) * 2);
        else bead(x, y, 0.8, 1.1);
      }
    }
    // ガラスの輪郭と艶
    const d = dome();
    path(d.slice(1), 1.4, "K");
    path(bez([37, 108], [36, 64], [41, 40], [62, 31], 18), 3, "W", 1);
    path([[43, 76], [43, 94]], 1.6, "K");
    path(bez([113, 46], [119, 56], [120, 68], [120, 82], 10), 2, "K");
    const sh = (f / 48) * 190 - 50;
    for (let k = 0; k < 2; k++) {
      for (let y = 34; y < 112; y++) {
        const x = Math.round(30 + sh + (112 - y) * 0.45 + k * 8);
        if (Math.abs(x - 78) < 44 && g[y * S + x] === 2 && (y & 1)) dot(x, y, 1);
      }
    }
    // つまみ
    ell(78, 18, 7.5, 7, lit(0.35, 1.3), 2.3);
    rect(72, 23, 13, 4, 0.5, 1.6);
    twinkle(f, 9, 52, 40, 6);
    twinkle(f, 33, 110, 100, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_bell_jar_rose_mono;
},
function(){
const selenite_satin_wand_mono = (() => {
  // 絹糸のように白く透き通る透石膏の柱石　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function scene(f, ph) {
    const ax = 0.36; // 右上へ傾く
    const sn = Math.sin(ax), cs = Math.cos(ax);
    const P = (w, h) => [59 + h * 0.93 * sn + w * cs, 129 - h * 0.93 * cs + w * sn];
    const U = (x, y) => (x - 59) * cs + (y - 128) * sn;
    const V = (x, y) => (x - 59) * sn - (y - 128) * cs;
    const shift = Math.sin(ph) * 13;
    const silk = base => (x, y) => {
      const u = U(x, y), v = V(x, y);
      const st = hash(Math.floor((u + 40) / 1.6), 5), seg_ = hash(Math.floor((u + 40) / 1.6), Math.floor(v / 17) + 9);
      const band = Math.abs(u - shift - Math.sin(v * 0.035) * 3);
      let t = base + (st - 0.5) * 0.6 + (seg_ - 0.5) * 0.24;
      if (band < 4) t = 1.2 - (st < 0.2 ? 0.5 : 0);
      else if (band < 9) t = t + 0.28;
      return t;
    };
    // 本体（三面の柱）
    poly([P(-20, 0), P(-21, 108), P(-9, 126), P(-6, 2)], silk(0.82), 2.6);
    poly([P(-6, 2), P(-9, 126), P(4, 134), P(10, 116), P(10, 3)], silk(0.64), 2);
    poly([P(10, 3), P(10, 116), P(21, 106), P(20, 0)], silk(0.34), 2);
    path([P(-7, 6), P(-9.5, 122)], 1.6, "W");
    path([P(10, 8), P(10, 112)], 1.4, "K");
    // 先端の割れ面
    poly([P(-21, 108), P(-9, 126), P(4, 134), P(10, 116), P(21, 106), P(6, 104), P(-8, 111)], lit(0.75, 1.3), 2);
    path([P(-18, 108), P(-8, 112), P(5, 106), P(19, 106)], 1.4, "K");
    path([P(-8, 112), P(-7, 123)], 1.2, "K"); path([P(5, 106), P(4, 130)], 1.2, "K");
    for (const [w, h, len] of [[-16, 20, 30], [-1, 50, 40], [15, 30, 26], [-12, 70, 22], [3, 10, 18]]) path([P(w, h), P(w - 0.6, h + len)], 1, "K");
    // 足元の母岩と小さな結晶
    for (const [x, y, x2, y2, r] of [[38, 134, 26, 107, 7], [88, 134, 102, 108, 8], [101, 137, 122, 122, 6], [33, 138, 17, 126, 5]]) {
      const dx = x2 - x, dy = y2 - y, d = Math.hypot(dx, dy), nx = -dy / d * r, ny = dx / d * r;
      poly([[x + nx, y + ny], [x + dx * 0.76 + nx, y + dy * 0.76 + ny], [x2, y2], [x, y]], lit(0.75, 1.3), 2);
      poly([[x, y], [x2, y2], [x + dx * 0.76 - nx, y + dy * 0.76 - ny], [x - nx, y - ny]], (X, Y) => ((X + Y) % 2 ? 0.55 : 0.35), 2);
      path([[x, y], [x2, y2]], 1.2, "W");
    }
    poly([[14, 138], [28, 126], [50, 130], [66, 124], [90, 129], [112, 126], [138, 134], [132, 143], [90, 146], [36, 145]], (x, y) => (hash(x >> 2, y >> 1) > 0.66 ? 0.55 : 0.12) + (y < 132 ? 0.2 : 0), 2.5);
    path([[29, 128], [48, 132]], 1.6, "W"); path([[68, 127], [88, 131]], 1.6, "W");
    const s1 = P(shift, 72);
    spark(s1[0], s1[1], 6 + Math.sin(ph * 4) * 2);
    twinkle(f, 8, 122, 58, 7);
    twinkle(f, 24, 36, 66, 6);
    twinkle(f, 38, 134, 104, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return selenite_satin_wand_mono;
},
function(){
const dan_bau_monochord_mono = (() => {
  // 一本の弦としなる竹竿で奏でるベトナムのダンバウ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function body() {
    // 脚
    for (const x of [24, 122]) poly([[x, 132], [x + 14, 132], [x + 11, 142], [x + 3, 142]], lit(0, 0.6), 2.2);
    // 共鳴箱（上面と側面）
    poly([[16, 106], [26, 95], [141, 95], [137, 106]], (x, y) => ((y % 4 === 0 && hash(x >> 4, y) > 0.3) ? 0.75 : 0.3), 2.3);
    poly([[16, 106], [137, 106], [141, 95], [141, 120], [137, 133], [18, 133], [14, 126]], (x, y) => 0.03 + Math.max(0, 0.5 - Math.abs(y - 111) / 9) * 0.3, 2.4);
    path([[18, 109], [137, 109]], 1.6, "W");
    path([[19, 129], [136, 129]], 1.6, "W");
    // 螺鈿の模様
    for (let i = 0; i < 6; i++) {
      const x = 28 + i * 19.6;
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.785; ell(x + Math.cos(a) * 4, 119 + Math.sin(a) * 4, 2.6, 2.6, "W", 0); }
      ell(x, 119, 2, 2, "K", 0); dot(x, 119, 2);
      if (i < 5) { path([[x + 6.5, 119], [x + 9.5, 115], [x + 12.5, 119], [x + 9.5, 123], [x + 6.5, 119]], 1.2, "W"); }
    }
    path([[28, 98], [137, 98]], 1.2, "W");
    // 右端の糸巻き
    rect(127, 84, 13, 15, lit(0.2, 1.1), 2.2);
    ell(133.5, 83, 7.5, 3.6, lit(0.5, 1.3), 1.8);
    cap(133, 113, 142, 113, 3, 3, lit(0.3, 1.2), 1.8);
  }
  function scene(f, ph) {
    bake("body", body);
    const env = f % 24 < 2 ? 1 : Math.exp(-(f % 24 - 2) / 11);
    const bend = Math.sin(ph * 2) * 4;
    // しなる竹竿
    const rod = bez([32, 101], [32, 70], [36 + bend * 0.5, 42], [30 + bend, 26], 20);
    path(rod, 8, "K", 0.8);
    path(rod, 3.4, 0.7);
    path(rod, 1.2, "W");
    for (const i of [6, 12, 17]) seg(rod[i][0] - 4, rod[i][1] + 1, rod[i][0] + 4, rod[i][1] - 1, 2.2, "K");
    const t = rod[20];
    path(bez(t, [t[0] - 4, t[1] - 8], [t[0] - 13, t[1] - 4], [t[0] - 9, t[1] + 5], 10), 5, "K", 0.8);
    path(bez(t, [t[0] - 4, t[1] - 8], [t[0] - 12, t[1] - 4], [t[0] - 9, t[1] + 4], 10), 1.4, "W");
    // ひょうたん
    const c = rod[5];
    ell(c[0], c[1] + 3, 14, 11, lit(0.05, 1.15), 2.4);
    ell(c[0], c[1] - 10, 8, 7, lit(0.1, 1.2), 2.2);
    rect(Math.round(c[0]) - 7, Math.round(c[1]) - 5, 15, 3, "W", 1.6);
    path(arc(c[0], c[1] + 3, 10, 8, 3.4, 4.5, 8), 1.8, "W");
    // 一本の弦
    const s0 = rod[8], s1 = [133, 82];
    const wave = sgn => {
      const p = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        p.push([s0[0] + (s1[0] - s0[0]) * u, s0[1] + (s1[1] - s0[1]) * u + sgn * Math.sin(u * Math.PI) * 11 * env]);
      }
      return p;
    };
    const k = Math.cos(f * TAU / 6);
    if (env > 0.25) { path(wave(1), 1, 0.5); path(wave(-1), 1, 0.5); }
    path(wave(k), 2.8, "K");
    path(wave(k).slice(3, 38), 0.6, "W");
    // 響きの音符
    for (const [o, x0, y0] of [[0, 70, 62], [16, 96, 55], [32, 119, 58]]) {
      const u = ((f + o) % 48) / 48;
      if (u < 0.75) {
        const x = x0 + Math.sin(u * TAU * 1.5) * 4, y = y0 - u * 34;
        ell(x, y, 4.2, 3.2, "K", 0, -0.4);
        seg(x + 3, y, x + 3, y - 12, 2, "K");
        path([[x + 3, y - 12], [x + 8, y - 8], [x + 7, y - 4]], 2, "K");
        dot(x - 1, y - 1, 2);
      }
    }
    // 弾く指先の光
    if (f % 24 < 8) spark(108, 86, 7 - (f % 24));
    twinkle(f, 20, 128, 74, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dan_bau_monochord_mono;
},
function(){
const shark_tooth_rows_mono = (() => {
  // 何列にも並ぶサメの鋭い歯列　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function scene(f, ph) {
    const c = (1 - Math.cos(ph * 2)) / 2; // 0 開 → 1 閉
    const up = c * 6, dn = -c * 8;
    // 外側の歯茎（顎の輪郭）
    const outer = bez([10, 74], [24, 34 + up], [50, 14 + up], [78, 14 + up], 18).concat(bez([78, 14 + up], [106, 14 + up], [132, 34 + up], [146, 74], 18), bez([146, 74], [136, 118 + dn], [112, 143 + dn], [78, 143 + dn], 18), bez([78, 143 + dn], [44, 143 + dn], [20, 118 + dn], [10, 74], 18));
    poly(outer, (x, y, l) => 0.45 + l * 0.6 + (hash(x >> 1, y >> 1) > 0.9 ? -0.3 : 0), 2.6);
    const mouth = bez([20, 75], [34, 46 + up], [54, 34 + up], [78, 34 + up], 16).concat(bez([78, 34 + up], [102, 34 + up], [122, 46 + up], [136, 75], 16), bez([136, 75], [122, 108 + dn], [104, 122 + dn], [78, 122 + dn], 16), bez([78, 122 + dn], [52, 122 + dn], [34, 108 + dn], [20, 75], 16));
    poly(mouth, (x, y) => {
      const dx = (x - 78) / 40, dy = (y - 80) / 30;
      return Math.max(0, 0.34 - Math.sqrt(dx * dx + dy * dy) * 0.34);
    }, 2.2);
    path(bez([24, 46 + up], [40, 24 + up], [56, 19 + up], [72, 19 + up], 12), 2.2, "W");
    path(bez([30, 112 + dn], [46, 132 + dn], [60, 136 + dn], [76, 137 + dn], 12), 1.8, "W");
    // 舌の影
    ell(78, 108 + dn, 26, 9, (x, y, l) => 0.1 + l * 0.45, 1.4);
    path([[78, 103 + dn], [78, 112 + dn]], 1.4, "K");
    // 歯列（奥から手前へ三列）
    const quadY = (x, edge, mid) => { const u = (x - 78) / 58; return mid + (edge - mid) * u * u; };
    const row = (n, half, edge, mid, len, wid, dir, tone) => {
      for (let i = 0; i < n; i++) {
        const x = 78 - half + i * (half * 2 / (n - 1)), y = quadY(x, edge, mid);
        const u = (x - 78) / 58, L = len * (1 - u * u * 0.35), lean = -u * 3;
        const tip = [x + lean, y + dir * L];
        poly([[x - wid, y - dir * 2], tip, [x + wid, y - dir * 2]], (X, Y) => {
          const s = X - (x + lean * clamp((Y - y) * dir / L));
          return s > 0.5 ? tone - 0.3 : tone + 0.15;
        }, 1.5);
      }
    };
    const ridge = (half, edge, mid, w, tone) => {
      const p = [];
      for (let i = 0; i <= 20; i++) { const x = 78 - half + i * half / 10; p.push([x, quadY(x, edge, mid)]); }
      path(p, w, tone, 1.2);
    };
    // 奥の列（歯茎の畝ごとに段を分ける）
    ridge(30, 68 + up, 57 + up, 5, 0.3); row(8, 28, 69 + up, 59 + up, 9, 3.6, 1, 0.72);
    ridge(30, 88 + dn, 100 + dn, 5, 0.3); row(8, 28, 87 + dn, 98 + dn, -9, 3.6, 1, 0.72);
    // 中の列
    ridge(42, 68 + up, 45 + up, 6, 0.55); row(9, 39, 70 + up, 47 + up, 11, 4.6, 1, 0.9);
    ridge(42, 86 + dn, 112 + dn, 6, 0.55); row(9, 39, 84 + dn, 110 + dn, -11, 4.6, 1, 0.9);
    // 手前の大きな歯
    row(11, 51, 70 + up, 33 + up, 13, 5, 1, 1.05);
    row(11, 51, 81 + dn, 123 + dn, -13, 5, 1, 1.05);
    // 口角
    for (const [x, d] of [[18, 1], [138, -1]]) {
      ell(x, 75, 6, 8, lit(0.3, 1.1), 2);
      path([[x + d, 70], [x + d * 4, 75], [x + d, 80]], 1.6, "K");
    }
    twinkle(f, 4, 57, 49, 7);
    twinkle(f, 19, 102, 106, 6);
    twinkle(f, 35, 118, 62, 6);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shark_tooth_rows_mono;
}
]);
