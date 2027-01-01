window.pixelBatch("9761-mono",[
function(){
const mon_baby_dragon_gold_mono = (() => {
  // 黄金の子竜　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 明るさ 0(黒)〜1(白) を網点に変える
  function ink(t, x, y) {
    if (t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 指定した画素の中だけを塗り直す（負の値は塗らない）
  function paint(idx, tone) {
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const t = typeof tone === "function" ? tone(x, y) : tone;
      if (t >= 0) g[i] = ink(t, x, y);
    }
    return idx;
  }
  // 形を塗り、外側に黒い輪郭 lw(px) を付ける
  function shape(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    const w = lw === undefined ? 2 : lw;
    if (w > 0) {
      const ring = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of ring) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) msk[i] = 0;
    return paint(idx, tone);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x + 0.007 < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  // 太さが変わる曲線の筒。r は半径（数値か点ごとの配列）
  function tube(p, r, tone, lw) {
    const rad = k => (typeof r === "number" ? r : r[k]);
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < p.length; k++) {
      const q = p[k], w = rad(k);
      a = Math.min(a, q[0] - w); b = Math.min(b, q[1] - w); c = Math.max(c, q[0] + w); d = Math.max(d, q[1] + w);
    }
    return shape(a, b, c, d, (x, y) => {
      for (let k = 1; k < p.length; k++) {
        const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0;
        const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1)));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = rad(k - 1) + (rad(k) - rad(k - 1)) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, tone, lw);
  }
  // 線（c: 1=黒 2=白, w: 太さpx）
  function line(p, c, w) {
    const size = w || 1;
    const brush = size === 1 ? [[0, 0]] : size === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : disc(size / 2);
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        for (const o of brush) dot(x + o[0], y + o[1], c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 16;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      p.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return p;
  }
  // 左上から光が当たる球の明るさ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.25);
    };
  }
  // 黒ふち付きの四方向のきらめき
  function star(x, y, r) {
    const X = Math.round(x), Y = Math.round(y), R = Math.round(r);
    if (R < 1) return;
    const k = R > 5 ? 2 : R > 2 ? 1 : 0;
    const arm = (i, c, pad) => {
      const h = Math.max(0, Math.round(k * (1 - Math.abs(i) / R))) + pad;
      for (let j = -h; j <= h; j++) { dot(X + i, Y + j, c); dot(X + j, Y + i, c); }
    };
    for (let i = -R - 1; i <= R + 1; i++) arm(i, 1, 1);
    for (let i = -R; i <= R; i++) arm(i, 2, 0);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      const extra = fn();
      const at = [], col = [];
      for (let i = 0; i < N; i++) if (g[i]) { at.push(i); col.push(g[i]); }
      L = cache[key] = { i: Int32Array.from(at), c: Uint8Array.from(col), extra };
      g = prev;
    }
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
    return L.extra;
  }

  const gold = (cx, cy, rx, ry) => sph(cx, cy, rx, ry, 0.2, 1.3);

  // 翼: 赤い翼膜は濃い網点、骨は明るい黄金
  function wing(a, rx, ry, sc, far) {
    const c = Math.cos(a), s = Math.sin(a);
    const R = (x, y) => [rx + (x * c - y * s) * sc, ry + (x * s + y * c) * sc];
    const el = R(-15, -31), t1 = R(-40, -47), t2 = R(-51, -21), t3 = R(-43, 6);
    const mem = [R(3, -7), el, t1, R(-37, -32), t2, R(-37, -8), t3, R(-25, 2), R(-16, 17), R(1, 12)];
    poly(mem, (x, y) => (far ? 0.04 : 0.2) + Math.hypot(x - el[0], y - el[1]) * (far ? 0.003 : 0.0068), 2);
    for (const t of [R(-45, -27), R(-44, -3), R(-26, 0), R(-13, 9)]) {
      line(bez(el, R(-19, -22), R(-25, -14), t, 10).slice(3, 10), far ? 1 : 2, 1);
    }
    for (const [tip, mid] of [[t2, R(-34, -30)], [t3, R(-32, -13)]]) {
      tube([el, mid, tip], [3.4, 2.4, 1], far ? 0.45 : 0.9, 1.5);
    }
    tube([R(1, 2), el, t1], [7 * sc, 4.6 * sc, 1.2], far ? 0.42 : gold(el[0], el[1], 30, 30), 2);
    poly([R(-18, -32), R(-13, -42), R(-10, -31)], 0.95, 1.5);
  }

  function headArt(blink) {
    // 角
    for (const [p, q] of [[[[70, 44], [61, 27], [58, 15], [72, 25], [86, 37]], [[64, 28], [73, 34]]],
      [[[96, 37], [101, 22], [113, 13], [112, 27], [112, 44]], [[101, 26], [112, 30]]]]) {
      poly(p, (x, y) => (x + y) % 7 < 2 ? 0.45 : 1, 2);
      line(q, 1, 1);
    }
    // 耳びれ
    poly([[68, 58], [52, 56], [58, 65], [50, 72], [59, 73], [56, 83], [70, 78]], 0.8, 2);
    line([[55, 59], [66, 66]], 1, 1);
    line([[54, 72], [65, 72]], 1, 1);
    const E = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    shape(60, 34, 138, 90, (x, y) => E(x, y, 91, 62, 31, 27) || E(x, y, 116, 72, 21, 15), gold(90, 62, 44, 36), 2);
    // ウロコ
    for (const [x, y] of [[72, 45], [79, 40], [87, 39], [68, 53], [76, 50], [66, 62], [73, 59], [84, 47], [70, 70]]) {
      line([[x - 3, y], [x - 1, y + 2], [x + 1, y + 2], [x + 3, y]], 1, 1);
    }
    // 鼻すじ・鼻の穴
    line(bez([113, 61], [121, 56], [130, 60], [134, 66], 10), 2, 2);
    ell(129, 66, 2.4, 1.8, 0, 0);
    // 目
    if (blink) {
      line(bez([93, 59], [98, 66], [108, 66], [112, 57], 10), 1, 3);
    } else {
      ell(102, 57, 8.6, 10.5, 0, 2);
      ell(99, 52.5, 3.6, 3.8, 1, 0);
      ell(105.5, 62, 1.6, 1.6, 1, 0);
      line([[96, 63], [99, 66], [104, 67]], 2, 1);
    }
    line(bez([89, 46], [96, 40], [107, 40], [114, 47], 10), 1, 2);
    // 口と牙
    line(bez([101, 79], [110, 86], [126, 85], [135, 75], 14), 1, 2);
    poly([[117, 83], [120, 90], [123, 83]], 1, 1);
    for (const x of [86, 91, 96]) line([[x + 3, 69], [x, 76]], 1, 1);
  }

  function bodyArt() {
    // しっぽ
    const tail = bez([68, 122], [46, 147], [13, 138], [21, 104], 14);
    tube(tail, tail.map((_, i) => 12.5 - i * 0.66), gold(36, 122, 34, 28), 2);
    for (let i = 3; i < 13; i += 2) {
      const [x, y] = tail[i];
      line([[x - 2, y - 3], [x + 1, y], [x + 4, y - 2]], 1, 1);
    }
    poly([[21, 87], [11, 105], [19, 102], [22, 111], [26, 102], [35, 104]], 0.3, 2);
    line([[21, 92], [22, 104]], 2, 1);
    // 背のとげ
    for (const [x, y] of [[58, 92], [50, 103], [46, 116]]) {
      poly([[x + 6, y - 6], [x - 7, y - 5], [x + 2, y + 7]], 0.35, 2);
    }
    ell(75, 106, 27, 29, gold(72, 100, 30, 34), 2);
    // 腹の段
    const belly = ell(87, 108, 15.5, 25, sph(84, 102, 22, 30, 0.55, 1.35), 1.5);
    for (let y = 90; y <= 130; y += 7) {
      const c = bez([70, y - 2], [80, y + 4], [94, y + 4], [104, y - 2], 14);
      for (const [px, py] of c) {
        const i = Math.round(py) * S + Math.round(px);
        if (belly.includes(i)) { g[i] = 1; g[i + S] = 2; }
      }
    }
    // 後ろ足
    ell(62, 119, 21, 18, gold(58, 114, 22, 20), 2);
    line(bez([48, 110], [57, 101], [74, 104], [80, 118], 12), 1, 2);
    for (const [x, y] of [[54, 114], [61, 111], [58, 121], [66, 118]]) line([[x - 3, y], [x, y + 2], [x + 3, y]], 1, 1);
    ell(77, 135, 16, 7.5, gold(74, 132, 18, 9), 2);
    for (const x of [80, 86, 91]) line([[x, 137], [x + 1, 141]], 1, 1);
    // 前足
    tube([[96, 92], [103, 110], [102, 131]], [8.5, 7, 6.5], gold(98, 108, 12, 26), 2);
    ell(106, 135, 12, 7, gold(102, 132, 14, 9), 2);
    for (const x of [107, 112]) line([[x, 137], [x + 1, 141]], 1, 1);
  }

  function scene(f) {
    const flap = Math.sin(f * Math.PI / 12);
    const p = Math.round((flap + 1) * 3.5);
    const a = (p / 7 - 0.5) * 0.42;
    const bob = flap > 0.5 ? -1 : 0;
    put(bake("far" + p, () => wing(a * 0.8 + 0.86, 70, 80, 0.8, true)), -3, bob);
    put(bake("body", bodyArt), -3, 0);
    put(bake("wing" + p, () => wing(a, 61, 94, 0.91, false)), -3, bob);
    const blink = f >= 33 && f < 36;
    put(bake("head" + blink, () => headArt(blink)), -3, bob);
    // 金色の光粒
    for (let j = 0; j < 4; j++) {
      const t = ((f + j * 12) % 48) / 48;
      const x = 133 + Math.sin(t * 7 + j) * 3 + t * 4;
      const y = 84 - t * 66;
      const r = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 6;
      if (r >= 1.5) star(x, y, r);
    }
    twinkle(f, 14, 24, 126, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_baby_dragon_gold_mono;
},
function(){
const mon_plant_chomp_mono = (() => {
  // パックン草　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 明るさ 0(黒)〜1(白) を網点に変える
  function ink(t, x, y) {
    if (t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 指定した画素の中だけを塗り直す（負の値は塗らない）
  function paint(idx, tone) {
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const t = typeof tone === "function" ? tone(x, y) : tone;
      if (t >= 0) g[i] = ink(t, x, y);
    }
    return idx;
  }
  // 形を塗り、外側に黒い輪郭 lw(px) を付ける
  function shape(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    const w = lw === undefined ? 2 : lw;
    if (w > 0) {
      const ring = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of ring) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) msk[i] = 0;
    return paint(idx, tone);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x + 0.007 < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  // 太さが変わる曲線の筒。r は半径（数値か点ごとの配列）
  function tube(p, r, tone, lw) {
    const rad = k => (typeof r === "number" ? r : r[k]);
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < p.length; k++) {
      const q = p[k], w = rad(k);
      a = Math.min(a, q[0] - w); b = Math.min(b, q[1] - w); c = Math.max(c, q[0] + w); d = Math.max(d, q[1] + w);
    }
    return shape(a, b, c, d, (x, y) => {
      for (let k = 1; k < p.length; k++) {
        const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0;
        const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1)));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = rad(k - 1) + (rad(k) - rad(k - 1)) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, tone, lw);
  }
  // 線（c: 1=黒 2=白, w: 太さpx）
  function line(p, c, w) {
    const size = w || 1;
    const brush = size === 1 ? [[0, 0]] : size === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : disc(size / 2);
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        for (const o of brush) dot(x + o[0], y + o[1], c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 16;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      p.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return p;
  }
  // 左上から光が当たる球の明るさ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.25);
    };
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      const extra = fn();
      const at = [], col = [];
      for (let i = 0; i < N; i++) if (g[i]) { at.push(i); col.push(g[i]); }
      L = cache[key] = { i: Int32Array.from(at), c: Uint8Array.from(col), extra };
      g = prev;
    }
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
    return L.extra;
  }

  // 葉: 付け根a→先b、ふくらみw。中央脈と側脈
  function leaf(a, b, w, bend) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const at = (t, k) => [a[0] + dx * t + nx * (k + bend * Math.sin(t * Math.PI)), a[1] + dy * t + ny * (k + bend * Math.sin(t * Math.PI))];
    const top = [], bot = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, h = w * Math.pow(Math.sin(t * Math.PI), 0.75) * (1.12 - t * 0.35);
      top.push(at(t, h)); bot.push(at(t, -h));
    }
    poly(top.concat(bot.reverse()), (x, y) => {
      const k = (x - a[0]) * nx + (y - a[1]) * ny - bend * Math.sin(clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (L * L)) * Math.PI);
      return (k * (ny > 0 ? -1 : 1) > 0 ? 0.82 : 0.42) - 0.1 * clamp(((y - a[1]) / 40));
    }, 2);
    const rib = [];
    for (let i = 0; i <= 12; i++) rib.push(at(i / 14, 0));
    line(rib, 1, 2);
    for (let i = 2; i <= 9; i += 3) {
      line([at(i / 14, 0), at((i + 2) / 14, w * 0.62)], 1, 1);
      line([at(i / 14, 0), at((i + 2) / 14, -w * 0.62)], 1, 1);
    }
  }

  function rootArt() {
    leaf([73, 132], [18, 116], 13, 5);
    leaf([87, 133], [141, 119], 13, -6);
    ell(80, 137, 24, 6, (x, y) => hash(x >> 1, y >> 1) < 0.45 ? 0 : 0.6, 2);
  }

  function stemArt(sx) {
    const stem = bez([80, 135], [56, 116], [102 + sx, 106], [80 + sx, 78], 18);
    tube(stem, 7, (x, y) => ((y + x * 0.4) % 9 < 2 ? 0.3 : 0.75), 2);
    line(stem.map(q => [q[0] - 3, q[1]]), 2, 2);
    for (const [x, y] of [[70, 114], [90, 106], [72, 126]]) poly([[x, y], [x - 7, y - 4], [x + 1, y - 7]], 1, 1.5);
  }

  function headArt(o) {
    const lift = o * 0.66, drop = o * 0.6;
    const up = x => { const u = (x - 80) / 45; return 59 - lift * (1 - u * u) - 1.5; };
    const low = x => { const u = (x - 80) / 45; return 59 + drop * (1 - u * u) + 1.5; };
    // がく
    for (const [bx, by, tx, ty] of [[66, 84, 33, 90], [74, 86, 55, 102], [86, 86, 105, 102], [94, 84, 127, 90]]) {
      leaf([bx, by + drop * 0.4], [tx, ty + drop * 0.5], 6, tx < 80 ? 3 : -3);
    }
    // 口の中
    shape(34, 20, 126, 100, (x, y) => Math.abs(x - 80) < 43 && y >= up(x) && y <= low(x), 0, 2);
    shape(58, 60, 102, 96, (x, y) => ((x - 80) / 22) ** 2 + ((y - (low(80) - 2)) / (o * 0.24 + 1)) ** 2 <= 1 && y < low(x), (x, y) => (Math.abs(x - 80) < 1 ? 0 : 0.55 - (y - 60) * 0.006), 0);
    // 下あご
    const cy2 = 60 + drop * 0.6;
    shape(34, 56, 126, 110, (x, y) => ((x - 80) / 45) ** 2 + ((y - cy2) / 29) ** 2 <= 1 && y >= low(x), sph(70, cy2 - 8, 56, 40, 0.06, 0.75), 2);
    // 上あご
    const cy1 = 60 - lift * 0.7;
    const dome = shape(32, 8, 128, 70, (x, y) => ((x - 80) / 47) ** 2 + ((y - cy1) / 39) ** 2 <= 1 && y <= up(x), sph(72, cy1 - 16, 54, 46, 0.06, 0.78), 2);
    // 白い斑点
    const spots = [[48, -17, 8, 6.5], [72, -31, 8.5, 5.5], [104, -25, 7, 6], [115, -8, 6, 6.5], [81, -12, 3.5, 3], [56, -30, 3.5, 3]];
    for (const [x, dy, rx, ry] of spots) ell(x, cy1 + dy, rx, ry, sph(x - 2, cy1 + dy - 2, rx * 1.7, ry * 1.7, 0.55, 1.4), 1.5);
    ell(50, 76 + drop * 0.7, 5.5, 4, 0.95, 1.5);
    ell(109, 74 + drop * 0.7, 5, 4, 0.8, 1.5);
    // 目
    for (const [x, dir] of [[66, 1], [94, -1]]) {
      const y = cy1 - 15;
      ell(x, y, 8, 7.5, 1, 2);
      ell(x + dir * 2.5, y + 1.5, 3.6, 4.2, 0, 0);
      ell(x + dir * 1.5, y, 1.4, 1.4, 1, 0);
      line([[x - dir * 10, y - 11], [x + dir * 10, y - 4]], 1, 4);
    }
    // くちびる
    const lipU = [], lipL = [];
    for (let x = 36; x <= 124; x += 4) { lipU.push([x, up(x)]); lipL.push([x, low(x)]); }
    tube(lipU, 3.6, (x, y) => (y > up(x) + 1 ? 0.45 : 0.95), 1.5);
    tube(lipL, 3.6, (x, y) => (y > low(x) + 1 ? 0.4 : 0.9), 1.5);
    // 牙
    for (let x = 46; x <= 110; x += 16) {
      const h = 12 - Math.abs(x - 80) * 0.07;
      poly([[x - 5.5, up(x - 5.5) + 3], [x + 5.5, up(x + 5.5) + 3], [x + 1, up(x) + 3 + h]], (px) => (px > x + 1 ? 0.6 : 1), 1.5);
    }
    for (let x = 54; x <= 106; x += 16) {
      const h = 11 - Math.abs(x - 80) * 0.07;
      poly([[x - 5, low(x - 5) - 3], [x + 5, low(x + 5) - 3], [x - 0.5, low(x) - 3 - h]], (px) => (px > x ? 0.6 : 1), 1.5);
    }
  }

  function scene(f) {
    const sway = Math.round(3 * Math.sin(f * Math.PI / 24));
    const k = f % 24;
    const o = [2, 5, 8, 12, 16, 20, 23, 26, 26, 26, 26, 26, 27, 27, 24, 14, 2, 0, 2, 3, 2, 1, 1, 2][k];
    put(bake("stem" + sway, () => stemArt(sway)), 0, 0);
    put(bake("root", rootArt), 0, 0);
    const chomp = k === 17 ? 2 : 0;
    put(bake("head" + o, () => headArt(o)), sway, chomp);
    if (k >= 16 && k < 20) {
      const d = (k - 16) * 2;
      for (const s of [-1, 1]) {
        line([[80 + s * (52 + d), 50], [80 + s * (56 + d), 46]], 1, 3);
        line([[80 + s * (53 + d), 62], [80 + s * (59 + d), 62]], 1, 3);
        line([[80 + s * (52 + d), 74], [80 + s * (56 + d), 78]], 1, 3);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_plant_chomp_mono;
},
function(){
const mon_snow_slime_mono = (() => {
  // 雪だるまスライム　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 明るさ 0(黒)〜1(白) を網点に変える
  function ink(t, x, y) {
    if (t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 指定した画素の中だけを塗り直す（負の値は塗らない）
  function paint(idx, tone) {
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const t = typeof tone === "function" ? tone(x, y) : tone;
      if (t >= 0) g[i] = ink(t, x, y);
    }
    return idx;
  }
  // 形を塗り、外側に黒い輪郭 lw(px) を付ける
  function shape(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    const w = lw === undefined ? 2 : lw;
    if (w > 0) {
      const ring = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of ring) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) msk[i] = 0;
    return paint(idx, tone);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x + 0.007 < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  // 太さが変わる曲線の筒。r は半径（数値か点ごとの配列）
  function tube(p, r, tone, lw) {
    const rad = k => (typeof r === "number" ? r : r[k]);
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < p.length; k++) {
      const q = p[k], w = rad(k);
      a = Math.min(a, q[0] - w); b = Math.min(b, q[1] - w); c = Math.max(c, q[0] + w); d = Math.max(d, q[1] + w);
    }
    return shape(a, b, c, d, (x, y) => {
      for (let k = 1; k < p.length; k++) {
        const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0;
        const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1)));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = rad(k - 1) + (rad(k) - rad(k - 1)) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, tone, lw);
  }
  // 線（c: 1=黒 2=白, w: 太さpx）
  function line(p, c, w) {
    const size = w || 1;
    const brush = size === 1 ? [[0, 0]] : size === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : disc(size / 2);
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        for (const o of brush) dot(x + o[0], y + o[1], c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 16;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      p.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return p;
  }
  // 左上から光が当たる球の明るさ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.25);
    };
  }
  // 軸 (x0,y0)-(x1,y1)、半径 r の円柱の明るさ
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(1 - (s - 0.45) * (s - 0.45) * 0.62);
    };
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    const X = Math.round(x), Y = Math.round(y);
    for (const o of disc(r + 1.5)) dot(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) dot(X + o[0], Y + o[1], 2);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      const extra = fn();
      const at = [], col = [];
      for (let i = 0; i < N; i++) if (g[i]) { at.push(i); col.push(g[i]); }
      L = cache[key] = { i: Int32Array.from(at), c: Uint8Array.from(col), extra };
      g = prev;
    }
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
    return L.extra;
  }

  const FLOOR = 139;
  // q: -2(伸び)〜2(つぶれ)
  const dims = q => ({ w: 53 + q * 2.8, h: 81 - q * 5 });

  function bodyArt(q) {
    const { w, h } = dims(q);
    const mid = FLOOR - h * 0.34;
    const test = (x, y) => {
      const u = Math.abs(x - 78) / w;
      if (y <= mid) return u * u + Math.pow((mid - y) / (h * 0.66), 2) <= 1;
      return Math.pow(u, 3.2) + Math.pow((y - mid) / (h * 0.34), 3.2) <= 1;
    };
    const body = shape(12, FLOOR - h - 2, 144, FLOOR, test, (x, y) => {
      const u = (x - 78) / w, v = (y - (FLOOR - h * 0.5)) / (h * 0.5);
      const d = u * 0.62 + v * 0.72, r = u * u + v * v;
      return 1.22 - Math.max(0, d - 0.12) * 0.82 - Math.max(0, r - 0.6) * 0.3;
    }, 3);
    // 雪の粒感
    for (let k = 0; k < 90; k++) {
      const x = 78 + Math.round((hash(k, 3) - 0.5) * w * 1.7), y = FLOOR - Math.round(hash(k, 9) * h * 0.9) - 3;
      if (test(x, y) && test(x - 4, y) && test(x + 4, y)) { dot(x, y, 1); if (k % 3 === 0) dot(x + 1, y - 1, 1); }
    }
    // つや
    line(bez([78 - w * 0.78, FLOOR - h * 0.45], [78 - w * 0.74, FLOOR - h * 0.72], [78 - w * 0.5, FLOOR - h * 0.88], [78 - w * 0.3, FLOOR - h * 0.93], 12), 2, 3);
    // 顔
    const ey = FLOOR - h * 0.64;
    for (const x of [61, 95]) {
      ell(x, ey, 5.6, 7.6 - q * 0.6, 0, 1);
      ell(x - 1.8, ey - 3, 2.2, 2.4, 1, 0);
      ell(x + 2, ey + 3, 1.1, 1.1, 1, 0);
    }
    line(bez([70, ey + 6], [71, ey + 12], [77, ey + 12], [78, ey + 7], 8), 1, 2);
    line(bez([78, ey + 7], [79, ey + 12], [85, ey + 12], [86, ey + 6], 8), 1, 2);
    for (const x of [45, 104]) for (let i = 0; i < 4; i++) line([[x + i * 4 + 2, ey + 7], [x + i * 4 - 1, ey + 12]], 1, 1);
    // マフラー
    const sy = FLOOR - h * 0.41;
    const sag = x => 9 * (1 - ((x - 78) / w) ** 2);
    const band = [];
    for (let i = 0; i <= 20; i++) { const x = 78 - w + 5 + i * (w * 2 - 10) / 20; band.push([x, sy + sag(x)]); }
    tube(band, 7.6, (x, y) => {
      const v = y - sy - sag(x);
      if (((x + v * 0.8) % 15 + 15) % 15 < 4) return v > 3 ? 0.55 : 0.95;
      return (v < -3 ? 0.5 : v > 3 ? 0.05 : 0.2);
    }, 2);
    return body;
  }

  function tailArt(q, s) {
    const { w, h } = dims(q);
    const x = 78 + w * 0.56, y = FLOOR - h * 0.41 + 6;
    const p = [[x - 8, y - 2], [x + 8, y - 4], [x + 13 + s, y + 20], [x - 5 + s, y + 23]];
    poly(p, (px, py) => (((py + (px - x) * 0.3) % 9 + 9) % 9 < 3 ? 0.95 : 0.18), 2);
    for (let i = 0; i < 4; i++) {
      const fx = x - 3 + s + i * 5, fy = y + 23 - i;
      line([[fx, fy], [fx + s * 0.3, fy + 6]], 1, 3);
    }
    ell(x, y, 8.5, 7, sph(x - 2, y - 2, 11, 9, 0.05, 0.6), 2);
  }

  function hatArt() {
    const bucket = [[58, 33], [95, 27], [105, 55], [62, 62]];
    poly(bucket, cyl(78, 58, 74, 28, 22, 0.12, 0.95), 2);
    // 帯
    poly([[60, 44], [99, 37], [102, 46], [62, 53]], (x) => (x < 74 ? 0.25 : 0.05), 1);
    line([[61, 45], [99, 38]], 2, 1);
    ell(76.5, 30, 19, 6, (x, y) => (y < 30 ? 0.35 : 0.8), 2, -0.16);
    ell(76.5, 30, 13, 3, 0.55, 1, -0.16);
    ell(84, 58, 29, 6.5, (x, y) => (x < 76 ? 0.95 : x < 95 ? 0.6 : 0.3), 2, -0.16);
    for (const [x, y] of [[62, 37], [92, 33]]) ell(x, y, 2.2, 2.2, 1, 1);
    line(bez([62, 37], [46, 42], [47, 58], [57, 66], 14), 1, 4);
    line(bez([62, 37], [46, 42], [47, 58], [57, 66], 14), 2, 1);
  }

  function flake(x, y, r) {
    if (r < 2) { if (r >= 1) bead(x, y, 1); return; }
    const arms = [[1, 0], [0.5, 0.87], [-0.5, 0.87]];
    for (const pass of [0, 1]) {
      for (const [ax, ay] of arms) {
        const seg = [[x - ax * r, y - ay * r], [x + ax * r, y + ay * r]];
        line(seg, pass ? 2 : 1, pass ? 1 : 4);
      }
    }
  }

  function scene(f) {
    const k = f % 24;
    const q = [2, 2, 1, -1, -2, -1, -1, 0, 0, 0, 0, 0, 0, -1, -1, -2, -1, 1, 2, 2, 1, 0, 0, 1][k];
    const hop = [0, 0, 0, 1, 3, 5, 6, 7, 8, 8, 7, 6, 5, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0][k];
    const { h } = dims(q);
    put(bake("body" + q, () => bodyArt(q)), 0, -hop);
    const s = Math.round(3 * Math.sin((f - 3) * Math.PI / 12));
    put(bake("tail" + q + ":" + s, () => tailArt(q, s)), 0, -hop);
    const hatY = (78 - h) - hop - (k >= 9 && k < 17 ? 2 : 0);
    put(bake("hat", hatArt), -1, Math.round(hatY) + 2);
    // はねる雪粒
    if (k >= 17) {
      const t = k - 17;
      for (const [sx, vx, vy] of [[24, -2.0, -5], [30, -0.9, -7], [130, 1.9, -5], [124, 0.9, -7]]) {
        const x = sx + vx * t, y = 132 + vy * t + 0.62 * t * t;
        if (y < 143) bead(clampX(x), y, t < 4 ? 2.5 : 1.5);
      }
    }
    // 舞う雪
    for (const [x, y0, lag, r] of [[22, 20, 0, 6], [134, 30, 18, 6], [40, 30, 30, 4], [120, 14, 8, 4], [16, 62, 40, 3]]) {
      const t = (f + lag) % 48;
      flake(x + Math.round(3 * Math.sin(t * Math.PI / 12)), y0 + Math.round(t * 0.55), r * Math.min(1, t / 6, (47 - t) / 8));
    }
  }
  const clampX = x => Math.max(10, Math.min(146, x));

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_snow_slime_mono;
},
function(){
const mon_mini_griffin_mono = (() => {
  // 子グリフォン　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 明るさ 0(黒)〜1(白) を網点に変える
  function ink(t, x, y) {
    if (t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 指定した画素の中だけを塗り直す（負の値は塗らない）
  function paint(idx, tone) {
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const t = typeof tone === "function" ? tone(x, y) : tone;
      if (t >= 0) g[i] = ink(t, x, y);
    }
    return idx;
  }
  // 形を塗り、外側に黒い輪郭 lw(px) を付ける
  function shape(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    const w = lw === undefined ? 2 : lw;
    if (w > 0) {
      const ring = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of ring) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) msk[i] = 0;
    return paint(idx, tone);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x + 0.007 < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  // 太さが変わる曲線の筒。r は半径（数値か点ごとの配列）
  function tube(p, r, tone, lw) {
    const rad = k => (typeof r === "number" ? r : r[k]);
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < p.length; k++) {
      const q = p[k], w = rad(k);
      a = Math.min(a, q[0] - w); b = Math.min(b, q[1] - w); c = Math.max(c, q[0] + w); d = Math.max(d, q[1] + w);
    }
    return shape(a, b, c, d, (x, y) => {
      for (let k = 1; k < p.length; k++) {
        const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0;
        const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1)));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = rad(k - 1) + (rad(k) - rad(k - 1)) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, tone, lw);
  }
  // 線（c: 1=黒 2=白, w: 太さpx）
  function line(p, c, w) {
    const size = w || 1;
    const brush = size === 1 ? [[0, 0]] : size === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : disc(size / 2);
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        for (const o of brush) dot(x + o[0], y + o[1], c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 16;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      p.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return p;
  }
  // 左上から光が当たる球の明るさ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.25);
    };
  }
  // 軸 (x0,y0)-(x1,y1)、半径 r の円柱の明るさ
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(1 - (s - 0.45) * (s - 0.45) * 0.62);
    };
  }
  // 黒ふち付きの四方向のきらめき
  function star(x, y, r) {
    const X = Math.round(x), Y = Math.round(y), R = Math.round(r);
    if (R < 1) return;
    const k = R > 5 ? 2 : R > 2 ? 1 : 0;
    const arm = (i, c, pad) => {
      const h = Math.max(0, Math.round(k * (1 - Math.abs(i) / R))) + pad;
      for (let j = -h; j <= h; j++) { dot(X + i, Y + j, c); dot(X + j, Y + i, c); }
    };
    for (let i = -R - 1; i <= R + 1; i++) arm(i, 1, 1);
    for (let i = -R; i <= R; i++) arm(i, 2, 0);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      const extra = fn();
      const at = [], col = [];
      for (let i = 0; i < N; i++) if (g[i]) { at.push(i); col.push(g[i]); }
      L = cache[key] = { i: Int32Array.from(at), c: Uint8Array.from(col), extra };
      g = prev;
    }
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
    return L.extra;
  }

  // 翼: 風切羽を1枚ずつ重ねる
  function wing(a, rx, ry, sc, far) {
    const c = Math.cos(a), s = Math.sin(a);
    const R = (x, y) => [rx + (x * c - y * s) * sc, ry + (x * s + y * c) * sc];
    const feather = (from, mid, tip, w, tone) => {
      const p = bez(from, mid, mid, tip, 8);
      tube(p, p.map((_, i) => (w * (i < 6 ? 1 - i * 0.03 : 1 - (i - 5) * 0.27)) * sc), tone, 1.5);
      line(p.slice(1, 7), 1, 1);
    };
    const t = far ? 0.55 : 1;
    const shade = (p) => (x, y) => t - clamp((Math.hypot(x - p[0], y - p[1]) - 6) / 26) * (far ? 0.2 : 0.42);
    const list = [
      [[-4, -2], [-20, 4], [-33, 4], 6.5], [[-8, -10], [-27, -5], [-45, -9], 6.5], [[-13, -20], [-33, -17], [-52, -24], 6.5],
      [[-18, -30], [-38, -30], [-55, -40], 6.2], [[-21, -40], [-39, -45], [-52, -55], 5.8], [[-19, -44], [-32, -56], [-40, -68], 5.4]
    ];
    for (const [p, m, q, w] of list) feather(R(...p), R(...m), R(...q), w, shade(R(...p)));
    // 雨覆い
    for (const [p, m, q] of [[[-1, -6], [-13, -7], [-21, -5]], [[-4, -14], [-18, -16], [-29, -16]], [[-9, -23], [-23, -27], [-35, -28]], [[-14, -32], [-27, -37], [-36, -41]], [[-18, -40], [-26, -47], [-31, -53]]]) {
      feather(R(...p), R(...m), R(...q), 5.6, far ? 0.5 : 0.96);
    }
    tube([R(4, 2), R(-8, -18), R(-19, -41), R(-28, -51)], [8 * sc, 6.5 * sc, 4.5 * sc, 2 * sc], far ? 0.45 : sph(rx - 14, ry - 24, 26, 34, 0.45, 1.3), 1.5);
  }

  const lion = (cx, cy, rx, ry) => sph(cx, cy, rx, ry, 0.18, 1.08);
  function fur(list) {
    for (const [x, y] of list) line([[x, y], [x + 2, y + 3], [x + 5, y + 4]], 1, 1);
  }

  function tailArt(s) {
    const p = bez([50, 128], [14, 146], [7, 112 + s], [24 + s, 105], 16);
    tube(p, 5, lion(30, 112, 30, 30), 2);
    const x = 26 + s, y = 102;
    poly([[x - 6, y + 9], [x - 12, y - 4], [x - 6, y - 3], [x - 6, y - 16], [x + 2, y - 7], [x + 9, y - 14], [x + 8, y - 1], [x + 13, y + 2], [x + 3, y + 9]], (px, py) => ((px * 2 + py) % 8 < 2 ? 0.05 : 0.45), 2);
    line([[x - 3, y + 4], [x - 6, y - 8]], 2, 1);
    line([[x + 2, y + 4], [x + 6, y - 7]], 2, 1);
  }

  function bodyArt() {
    // 奥の前足
    tube([[84, 100], [80, 120], [81, 133]], [8, 5, 4.5], 0.28, 2);
    for (const d of [-6, 1, 7]) poly([[79 + d * 0.5, 132], [78 + d, 141], [84 + d * 0.6, 135]], 0.8, 1.5);
    ell(64, 109, 29, 26, lion(56, 100, 34, 32), 2);
    fur([[44, 100], [52, 94], [60, 100], [70, 96], [74, 108], [42, 112]]);
    // 後ろ足
    ell(61, 122, 21, 17, lion(54, 114, 25, 21), 2);
    line(bez([44, 114], [54, 102], [76, 106], [80, 124], 14), 1, 2);
    fur([[50, 116], [58, 122], [66, 115], [52, 128]]);
    ell(77, 136, 15, 7, lion(72, 132, 17, 9), 2);
    for (const x of [80, 85]) line([[x, 135], [x + 1, 142]], 1, 1);
    // 手前の前足（鱗のあるあし）
    tube([[98, 98], [101, 118], [102, 132]], [9, 5.5, 5], cyl(102, 134, 98, 100, 8, 0.35, 1.2), 2);
    for (let y = 114; y <= 130; y += 4) line([[97, y], [102, y + 1], [107, y - 1]], 1, 1);
    for (const [dx, tx] of [[-6, 90], [2, 105], [8, 117]]) {
      tube([[101, 133], [101 + dx, 137]], [4.5, 3], 0.85, 1.5);
      poly([[100 + dx, 135], [tx, 142], [105 + dx, 139]], 0.1, 1);
    }
  }

  function headArt(blink, open) {
    // 胸の羽毛
    const E = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    poly([[76, 62], [70, 84], [79, 83], [76, 100], [87, 96], [89, 111], [97, 101], [104, 109], [108, 96], [117, 96], [113, 84], [120, 76], [112, 62]], sph(88, 80, 34, 36, 0.42, 1.3), 2);
    for (const [x, y] of [[82, 79], [93, 84], [104, 81], [88, 93], [100, 95], [110, 89]]) line([[x - 4, y - 3], [x, y + 3], [x + 3, y - 3]], 1, 1);
    // 頭の冠羽
    for (const [p, q] of [[[[78, 48], [61, 35], [71, 37], [66, 27], [86, 35]], [[68, 34], [80, 40]]], [[[87, 38], [83, 22], [91, 27], [93, 17], [103, 32]], [[88, 27], [94, 33]]]]) {
      poly(p, 0.85, 2);
      line(q, 1, 1);
    }
    shape(70, 30, 126, 84, (x, y) => E(x, y, 97, 56, 27, 25), sph(92, 50, 34, 31, 0.38, 1.35), 2);
    // くちばし
    if (open) poly([[115, 66], [134, 69], [129, 78], [118, 76]], 0.45, 2);
    poly([[113, 49], [124, 47], [135, 51], [142, 59], [143, 70], [138, 77], [134, 68], [125, 67], [114, 68]], (x, y) => {
      const v = y - (49 + (x - 113) * 0.35);
      return v < 6 ? 0.95 : v < 11 ? 0.62 : 0.3;
    }, 2);
    line(bez([114, 62], [124, 60], [134, 62], [138, 74], 12), 1, 2);
    line([[121, 53], [126, 54]], 1, 2);
    // 目
    if (blink) {
      line(bez([98, 54], [101, 60], [109, 60], [112, 52], 10), 1, 3);
    } else {
      ell(105, 53, 7.5, 8.5, 0, 2);
      ell(102.5, 49.5, 3, 3.2, 1, 0);
      ell(108, 57, 1.3, 1.3, 1, 0);
    }
    line(bez([93, 43], [102, 37], [112, 40], [118, 49], 12), 1, 3);
    line(bez([95, 64], [90, 68], [82, 68], [76, 62], 10), 1, 1);
    line(bez([97, 69], [92, 75], [84, 76], [78, 72], 10), 1, 1);
    for (const x of [88, 93, 98]) line([[x, 67], [x - 3, 63]], 1, 1);
  }

  function scene(f) {
    const flap = Math.sin(f * Math.PI / 12);
    const p = Math.round((flap + 1) * 3);
    const a = (p / 6 - 0.5) * 0.3;
    const bob = flap > 0.4 ? -1 : 0;
    put(bake("far" + p, () => wing(a + 1.02, 78, 88, 0.72, true)), 0, bob);
    const s = Math.round(4 * Math.sin(f * Math.PI / 12 + 1.4));
    put(bake("tail" + s, () => tailArt(s)), 0, 0);
    put(bake("body", bodyArt), 0, 0);
    put(bake("wing" + p, () => wing(a, 74, 93, 0.85, false)), 0, bob);
    const blink = f >= 38 && f < 41, open = f >= 14 && f < 22;
    put(bake("head" + blink + open, () => headArt(blink, open)), 0, bob);
    twinkle(f, 2, 134, 28, 6);
    twinkle(f, 22, 128, 106, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_mini_griffin_mono;
},
function(){
const equip_wooden_sword_mono = (() => {
  // 木の訓練剣　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 明るさ 0(黒)〜1(白) を網点に変える
  function ink(t, x, y) {
    if (t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 指定した画素の中だけを塗り直す（負の値は塗らない）
  function paint(idx, tone) {
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const t = typeof tone === "function" ? tone(x, y) : tone;
      if (t >= 0) g[i] = ink(t, x, y);
    }
    return idx;
  }
  // 形を塗り、外側に黒い輪郭 lw(px) を付ける
  function shape(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    const w = lw === undefined ? 2 : lw;
    if (w > 0) {
      const ring = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of ring) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) msk[i] = 0;
    return paint(idx, tone);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x + 0.007 < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  // 太さが変わる曲線の筒。r は半径（数値か点ごとの配列）
  function tube(p, r, tone, lw) {
    const rad = k => (typeof r === "number" ? r : r[k]);
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < p.length; k++) {
      const q = p[k], w = rad(k);
      a = Math.min(a, q[0] - w); b = Math.min(b, q[1] - w); c = Math.max(c, q[0] + w); d = Math.max(d, q[1] + w);
    }
    return shape(a, b, c, d, (x, y) => {
      for (let k = 1; k < p.length; k++) {
        const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0;
        const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1)));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = rad(k - 1) + (rad(k) - rad(k - 1)) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, tone, lw);
  }
  // 線（c: 1=黒 2=白, w: 太さpx）
  function line(p, c, w) {
    const size = w || 1;
    const brush = size === 1 ? [[0, 0]] : size === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : disc(size / 2);
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        for (const o of brush) dot(x + o[0], y + o[1], c);
      }
    }
  }
  // 左上から光が当たる球の明るさ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.25);
    };
  }
  // 黒ふち付きの四方向のきらめき
  function star(x, y, r) {
    const X = Math.round(x), Y = Math.round(y), R = Math.round(r);
    if (R < 1) return;
    const k = R > 5 ? 2 : R > 2 ? 1 : 0;
    const arm = (i, c, pad) => {
      const h = Math.max(0, Math.round(k * (1 - Math.abs(i) / R))) + pad;
      for (let j = -h; j <= h; j++) { dot(X + i, Y + j, c); dot(X + j, Y + i, c); }
    };
    for (let i = -R - 1; i <= R + 1; i++) arm(i, 1, 1);
    for (let i = -R; i <= R; i++) arm(i, 2, 0);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 面の上を斜めの光が滑る。網点だけを白くして線は残す
  function gleam(idx, pos, w, dx, dy) {
    const kx = dx === undefined ? 1 : dx, ky = dy === undefined ? 1 : dy;
    const hit = [];
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0, d = x * kx + y * ky - pos;
      if ((d >= 0 && d < w) || (d >= w + 3 && d < w + 6)) {
        if (g[i] !== 1) continue;
        const white = (g[i - 1] === 2) + (g[i + 1] === 2) + (g[i - S] === 2) + (g[i + S] === 2);
        if (white >= 2) hit.push(i);
      }
    }
    for (const i of hit) g[i] = 2;
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      const extra = fn();
      const at = [], col = [];
      for (let i = 0; i < N; i++) if (g[i]) { at.push(i); col.push(g[i]); }
      L = cache[key] = { i: Int32Array.from(at), c: Uint8Array.from(col), extra };
      g = prev;
    }
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
    return L.extra;
  }

  // 剣の軸座標: t=柄頭から切っ先へ、k=右下(影)側が正
  function frameAt(a) {
    const dx = Math.cos(a), dy = Math.sin(a);
    const gx = 44, gy = 112, ox = gx - dx * 24, oy = gy - dy * 24;
    const T = (t, k) => [ox + dx * t - dy * k, oy + dy * t + dx * k];
    const tk = (x, y) => [(x - ox) * dx + (y - oy) * dy, -(x - ox) * dy + (y - oy) * dx];
    return { T, tk };
  }

  function swordArt(a) {
    const { T, tk } = frameAt(a);
    // 刀身（木目）
    const blade = poly([T(44, -12.5), T(136, -12), T(146, -10), T(151, -5), T(152, 0), T(151, 5), T(146, 10), T(136, 12), T(44, 12.5)], (x, y) => {
      const [t, k] = tk(x, y);
      return k < 0 ? 0.96 - (hash(t >> 2, k >> 1) < 0.1 ? 0.3 : 0) : 0.6 - k * 0.012;
    }, 2.5);
    const seg = (t0, t1, k, amp, ph) => {
      const p = [];
      for (let t = t0; t <= t1; t += 5) p.push(T(t, k + Math.sin(t / 13 + ph) * amp));
      return p;
    };
    line(seg(52, 137, 0, 0.3, 0), 1, 1);
    line(seg(56, 112, -6, 1.6, 0), 1, 1);
    line(seg(98, 134, -5, 1.2, 2), 1, 1);
    line(seg(50, 76, 5.5, 1.4, 1), 1, 1);
    line(seg(104, 140, 5, 1.3, 4), 1, 1);
    line(seg(54, 122, -9.5, 0.4, 0), 2, 1);
    for (const t of [66, 112, 126]) {
      line([T(t, -11), T(t + 9, -5), T(t + 15, 0), T(t + 9, 5), T(t, 11)], 1, 1);
      line([T(t - 6, -11), T(t + 2, -5), T(t + 6, 0), T(t + 2, 5), T(t - 6, 11)], 1, 1);
    }
    const knot = [];
    for (let i = 0; i <= 16; i++) { const q = i * Math.PI / 8; knot.push(T(90 + Math.cos(q) * 7, 5.5 + Math.sin(q) * 3)); }
    line(knot, 1, 1);
    line([T(87, 5.5), T(92, 5.5)], 1, 2);
    // 鍔
    tube([T(43, -27), T(43, 27)], 7, (x, y) => {
      const [t] = tk(x, y);
      return t > 43 ? 0.9 : 0.45;
    }, 2.5);
    for (const k of [-19, 19]) line([T(40, k - 4), T(42, k + 4)], 1, 1);
    // 鍔の革巻き
    poly([T(35, -9), T(52, -9), T(52, 9), T(35, 9)], (x, y) => ((x * 3 + y) % 9 < 3 ? 0.05 : 0.45), 2);
    line([T(36, -8), T(51, 8)], 2, 1);
    line([T(36, 8), T(51, -8)], 2, 1);
    // 握り
    tube([T(12, 0), T(34, 0)], 7.5, (x, y) => {
      const [t, k] = tk(x, y);
      const m = ((t + k * 0.8) % 6.5 + 6.5) % 6.5;
      return m < 1.6 ? 0 : k < -2 ? 0.75 : k < 3 ? 0.4 : 0.15;
    }, 2);
    // 柄頭
    const [px, py] = T(5, 0);
    ell(px, py, 10.5, 10.5, sph(px, py, 11, 11, 0.1, 1.25), 2.5);
    line([T(10, -7), T(12, 0), T(10, 7)], 1, 2);
    return blade;
  }

  function scene(f) {
    const step = Math.round(3 * Math.sin(f * Math.PI / 24));
    const a = -Math.PI / 4 + step * 0.014;
    const L = bake("s" + step, () => swordArt(a));
    put(L, 0, 0);
    if (f < 30) gleam(L.extra, -90 + f * 8, 6, 1, -1);
    const { T } = frameAt(a);
    twinkle(f, 24, ...T(145, -6), 9);
    twinkle(f, 40, ...T(100, -17), 5);
    twinkle(f, 10, 112, 106, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_wooden_sword_mono;
},
function(){
const equip_iron_broad_mono = (() => {
  // 鉄のブロード剣　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 明るさ 0(黒)〜1(白) を網点に変える
  function ink(t, x, y) {
    if (t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 指定した画素の中だけを塗り直す（負の値は塗らない）
  function paint(idx, tone) {
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const t = typeof tone === "function" ? tone(x, y) : tone;
      if (t >= 0) g[i] = ink(t, x, y);
    }
    return idx;
  }
  // 形を塗り、外側に黒い輪郭 lw(px) を付ける
  function shape(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    const w = lw === undefined ? 2 : lw;
    if (w > 0) {
      const ring = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of ring) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) msk[i] = 0;
    return paint(idx, tone);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x + 0.007 < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  // 太さが変わる曲線の筒。r は半径（数値か点ごとの配列）
  function tube(p, r, tone, lw) {
    const rad = k => (typeof r === "number" ? r : r[k]);
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < p.length; k++) {
      const q = p[k], w = rad(k);
      a = Math.min(a, q[0] - w); b = Math.min(b, q[1] - w); c = Math.max(c, q[0] + w); d = Math.max(d, q[1] + w);
    }
    return shape(a, b, c, d, (x, y) => {
      for (let k = 1; k < p.length; k++) {
        const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0;
        const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1)));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = rad(k - 1) + (rad(k) - rad(k - 1)) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, tone, lw);
  }
  // 線（c: 1=黒 2=白, w: 太さpx）
  function line(p, c, w) {
    const size = w || 1;
    const brush = size === 1 ? [[0, 0]] : size === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : disc(size / 2);
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        for (const o of brush) dot(x + o[0], y + o[1], c);
      }
    }
  }
  // 左上から光が当たる球の明るさ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.25);
    };
  }
  // 黒ふち付きの四方向のきらめき
  function star(x, y, r) {
    const X = Math.round(x), Y = Math.round(y), R = Math.round(r);
    if (R < 1) return;
    const k = R > 5 ? 2 : R > 2 ? 1 : 0;
    const arm = (i, c, pad) => {
      const h = Math.max(0, Math.round(k * (1 - Math.abs(i) / R))) + pad;
      for (let j = -h; j <= h; j++) { dot(X + i, Y + j, c); dot(X + j, Y + i, c); }
    };
    for (let i = -R - 1; i <= R + 1; i++) arm(i, 1, 1);
    for (let i = -R; i <= R; i++) arm(i, 2, 0);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      const extra = fn();
      const at = [], col = [];
      for (let i = 0; i < N; i++) if (g[i]) { at.push(i); col.push(g[i]); }
      L = cache[key] = { i: Int32Array.from(at), c: Uint8Array.from(col), extra };
      g = prev;
    }
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
    return L.extra;
  }
  function shift(idx, dx, dy) {
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    return d ? idx.map(i => i + d) : idx;
  }

  const OX = 27, OY = 129, R2 = Math.SQRT1_2;
  const T = (t, k) => [OX + (t + k) * R2, OY + (k - t) * R2];
  const tk = (x, y) => [((x - OX) - (y - OY)) * R2, ((x - OX) + (y - OY)) * R2];

  function swordArt() {
    // 幅広の刀身: 左上が明るい面、右下が影の面
    const blade = poly([T(46, -17.5), T(124, -17), T(154, 0), T(124, 17), T(46, 17.5)], (x, y) => {
      const [t, k] = tk(x, y);
      if (k < -10) return 0.93;
      if (k < 0) return 0.72 - t * 0.0006;
      if (k < 10) return 0.45;
      return 0.27;
    }, 2.5);
    line([T(48, -13.5), T(124, -13), T(147, -1.5)], 2, 1);
    line([T(48, 13), T(122, 12.5), T(146, 2)], 2, 1);
    line([T(48, -10), T(124, -9.5), T(150, 0)], 1, 1);
    line([T(48, 10), T(124, 9.5), T(150, 0)], 1, 1);
    // 樋（中央の溝）
    poly([T(52, -4.5), T(112, -4.5), T(122, 0), T(112, 4.5), T(52, 4.5)], (x, y) => (tk(x, y)[1] < 0 ? 0.12 : 0.6), 1);
    line([T(54, 0), T(116, 0)], 1, 1);
    line([T(54, 2), T(112, 2)], 2, 1);
    // 刃こぼれと研ぎ跡
    for (const [t, k] of [[70, 15], [101, -15], [128, 9]]) line([T(t, k), T(t + 3, k - Math.sign(k) * 3)], 1, 1);
    // 十字鍔
    const iron = (x, y) => { const [t, k] = tk(x, y); return (t > 42 ? 0.85 : 0.3) - (k > 0 ? 0.15 : 0); };
    poly([T(34, -36), T(49, -36), T(47, -26), T(46, -12), T(52, 0), T(46, 12), T(47, 26), T(49, 36), T(34, 36), T(37, 25), T(37, -25)], iron, 2.5);
    line([T(45, -33), T(44, -13)], 2, 1);
    line([T(44, 13), T(45, 33)], 1, 1);
    for (const k of [-30.5, 30.5]) { const [x, y] = T(42, k); ell(x, y, 3.2, 3.2, sph(x, y, 4, 4, 0.2, 1.4), 1.5); }
    // 宝石
    const [gx, gy] = T(43, 0);
    ell(gx, gy, 8, 8, 0.95, 2);
    ell(gx, gy, 5.6, 5.6, sph(gx + 2, gy + 2, 9, 9, -0.1, 0.55), 1);
    ell(gx - 2, gy - 2, 1.8, 1.8, 1, 0);
    // 握り（黒革に白い糸巻き）
    tube([T(12, 0), T(33, 0)], 7.5, (x, y) => (tk(x, y)[1] < -3 ? 0.35 : 0.05), 2.5);
    for (let t = 14; t <= 31; t += 6) line([T(t + 3, -7), T(t - 2, 7)], 2, 2);
    // 柄頭
    const [px, py] = T(3, 0);
    ell(px, py, 11.5, 11.5, sph(px, py, 12, 12, 0.08, 1.2), 2.5);
    ell(px, py, 5.5, 5.5, sph(px + 3, py + 3, 9, 9, 0, 1), 1.5);
    ell(px - 1.5, py - 1.5, 1.5, 1.5, 1, 0);
    return blade;
  }

  function scene(f) {
    const dy = Math.round(2 * Math.sin(f * Math.PI / 24));
    const L = bake("sword", swordArt);
    put(L, 0, dy);
    // 斜めに滑る鋭い光沢
    if (f >= 6 && f < 30) {
      const pos = -42 + (f - 6) * 9;
      for (const i of shift(L.extra, 0, dy)) {
        const x = i % S, y = (i / S | 0) - dy, d = x * 0.45 + y - pos * 0.55 - 40;
        const e = x - y * 0.35 - pos;
        if ((e >= 0 && e < 8) || (e >= 12 && e < 15)) g[i] = 2;
      }
    }
    twinkle(f, 30, ...T(148, -4), 9);
    twinkle(f, 2, ...T(92, -26), 5);
    twinkle(f, 18, 116, 100, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_iron_broad_mono;
},
function(){
const equip_crystal_sword_mono = (() => {
  // 水晶の魔剣　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 明るさ 0(黒)〜1(白) を網点に変える
  function ink(t, x, y) {
    if (t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 指定した画素の中だけを塗り直す（負の値は塗らない）
  function paint(idx, tone) {
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const t = typeof tone === "function" ? tone(x, y) : tone;
      if (t >= 0) g[i] = ink(t, x, y);
    }
    return idx;
  }
  // 形を塗り、外側に黒い輪郭 lw(px) を付ける
  function shape(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    const w = lw === undefined ? 2 : lw;
    if (w > 0) {
      const ring = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of ring) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) msk[i] = 0;
    return paint(idx, tone);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x + 0.007 < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  // 太さが変わる曲線の筒。r は半径（数値か点ごとの配列）
  function tube(p, r, tone, lw) {
    const rad = k => (typeof r === "number" ? r : r[k]);
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < p.length; k++) {
      const q = p[k], w = rad(k);
      a = Math.min(a, q[0] - w); b = Math.min(b, q[1] - w); c = Math.max(c, q[0] + w); d = Math.max(d, q[1] + w);
    }
    return shape(a, b, c, d, (x, y) => {
      for (let k = 1; k < p.length; k++) {
        const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0;
        const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1)));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = rad(k - 1) + (rad(k) - rad(k - 1)) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, tone, lw);
  }
  // 線（c: 1=黒 2=白, w: 太さpx）
  function line(p, c, w) {
    const size = w || 1;
    const brush = size === 1 ? [[0, 0]] : size === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : disc(size / 2);
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        for (const o of brush) dot(x + o[0], y + o[1], c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 16;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      p.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return p;
  }
  // 左上から光が当たる球の明るさ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.25);
    };
  }
  // 黒ふち付きの四方向のきらめき
  function star(x, y, r) {
    const X = Math.round(x), Y = Math.round(y), R = Math.round(r);
    if (R < 1) return;
    const k = R > 5 ? 2 : R > 2 ? 1 : 0;
    const arm = (i, c, pad) => {
      const h = Math.max(0, Math.round(k * (1 - Math.abs(i) / R))) + pad;
      for (let j = -h; j <= h; j++) { dot(X + i, Y + j, c); dot(X + j, Y + i, c); }
    };
    for (let i = -R - 1; i <= R + 1; i++) arm(i, 1, 1);
    for (let i = -R; i <= R; i++) arm(i, 2, 0);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      const extra = fn();
      const at = [], col = [];
      for (let i = 0; i < N; i++) if (g[i]) { at.push(i); col.push(g[i]); }
      L = cache[key] = { i: Int32Array.from(at), c: Uint8Array.from(col), extra };
      g = prev;
    }
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
    return L.extra;
  }

  const BLADE = [[78, 15], [96, 40], [94, 99], [62, 99], [60, 40]];
  const rowOf = (x, y) => Math.floor((y - Math.abs(x - 78) * 1.1 + 40) / 23);
  const colOf = x => (x < 70 ? 0 : x < 78 ? 1 : x < 86 ? 2 : 3);

  function facetArt() {
    return { idx: poly(BLADE, 1, 2.5) };
  }

  function edgeArt() {
    // 結晶の稜線
    for (const x of [70, 86]) line([[x, 30], [x, 97]], 1, 1);
    line([[78, 19], [78, 97]], 1, 1);
    line([[79, 20], [79, 97]], 2, 1);
    for (let r = 3; r <= 5; r++) {
      const y = r * 23 - 40;
      for (const [x0, x1] of [[61, 70], [70, 78], [78, 86], [86, 95]]) {
        const y0 = y + Math.abs(x0 - 78) * 1.1, y1 = y + Math.abs(x1 - 78) * 1.1;
        if (Math.max(y0, y1) > 97) continue;
        line([[x0, y0], [x1, y1]], 1, 1);
        line([[x0, y0 + 1], [x1, y1 + 1]], 2, 1);
      }
    }
    line([[78, 19], [70, 30], [78, 40], [86, 30], [78, 19]], 1, 1);
    line([[64, 42], [65, 94]], 2, 2);
  }

  function hiltArt() {
    const silver = (cx, cy) => sph(cx, cy, 30, 20, 0.2, 1.25);
    for (const m of [1, -1]) {
      const X = x => 78 + (x - 78) * m;
      const arm = bez([78, 104], [98, 103], [114, 88], [116, 107], 14).map(q => [X(q[0]), q[1]]);
      tube(arm, arm.map((_, i) => 7.2 - i * 0.28), silver(X(96), 96), 2.5);
      line(arm.slice(2, 12).map(q => [q[0], q[1] - 2]), 2, 1);
      line(bez([84, 108], [96, 109], [104, 102], [108, 100], 10).map(q => [X(q[0]), q[1]]), 1, 1);
      ell(X(114), 110, 4.5, 4.5, sph(X(114), 110, 5, 5, 0.1, 1.35), 2);
    }
    // 握り
    tube([[78, 112], [78, 129]], 6.5, (x, y) => {
      const m = ((y + (x - 78) * 0.8) % 6 + 6) % 6;
      return m < 1.6 ? 0.05 : x < 76 ? 0.95 : x < 81 ? 0.6 : 0.3;
    }, 2.5);
    // 中央の菱形宝石
    poly([[78, 90], [91, 104], [78, 118], [65, 104]], silver(78, 104), 2.5);
    poly([[78, 95], [86, 104], [78, 113], [70, 104]], (x, y) => (x < 78 ? (y < 104 ? 0.95 : 0.55) : y < 104 ? 0.4 : 0.12), 1);
    line([[78, 95], [78, 113]], 1, 1);
    line([[70, 104], [86, 104]], 1, 1);
    ell(74.5, 100.5, 1.6, 1.6, 1, 0);
    // 柄頭
    ell(78, 134, 10, 9, silver(78, 134), 2.5);
    poly([[78, 129], [83, 135], [78, 144], [73, 135]], (x) => (x < 78 ? 0.85 : 0.3), 1.5);
  }

  function scene(f) {
    const dy = Math.round(2 * Math.sin(f * Math.PI / 24));
    const facets = bake("facet", facetArt).extra.idx;
    const tone = [0.68, 0.9, 0.48, 0.28];
    const phase = f * Math.PI / 12;
    const F = bake("facet", facetArt);
    put(F, 0, dy);
    // 面ごとに反射が移り変わる
    for (const i of facets) {
      const x = i % S, y = i / S | 0;
      const r = rowOf(x, y), c = colOf(x);
      const flash = Math.pow(Math.max(0, Math.cos(phase - r * 1.4 - c * 1.1)), 6);
      g[i + dy * S] = ink(tone[c] + ((r + c) % 2 ? 0.12 : -0.1) + flash * 0.5, x, y - dy);
    }
    put(bake("edge", edgeArt), 0, dy);
    put(bake("hilt", hiltArt), 0, dy);
    for (const [x, y, at, r] of [[40, 34, 0, 8], [118, 52, 12, 7], [42, 76, 24, 6], [112, 24, 36, 7], [116, 132, 20, 5], [38, 126, 42, 5]]) twinkle(f, at, x, y, r);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_crystal_sword_mono;
},
function(){
const equip_wooden_buckler_mono = (() => {
  // 小さな革盾　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 明るさ 0(黒)〜1(白) を網点に変える
  function ink(t, x, y) {
    if (t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 指定した画素の中だけを塗り直す（負の値は塗らない）
  function paint(idx, tone) {
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const t = typeof tone === "function" ? tone(x, y) : tone;
      if (t >= 0) g[i] = ink(t, x, y);
    }
    return idx;
  }
  // 形を塗り、外側に黒い輪郭 lw(px) を付ける
  function shape(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    const w = lw === undefined ? 2 : lw;
    if (w > 0) {
      const ring = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of ring) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) msk[i] = 0;
    return paint(idx, tone);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, lw);
  }
  // 線（c: 1=黒 2=白, w: 太さpx）
  function line(p, c, w) {
    const size = w || 1;
    const brush = size === 1 ? [[0, 0]] : size === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : disc(size / 2);
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        for (const o of brush) dot(x + o[0], y + o[1], c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 16;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      p.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return p;
  }
  // 左上から光が当たる球の明るさ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.25);
    };
  }
  // 黒ふち付きの四方向のきらめき
  function star(x, y, r) {
    const X = Math.round(x), Y = Math.round(y), R = Math.round(r);
    if (R < 1) return;
    const k = R > 5 ? 2 : R > 2 ? 1 : 0;
    const arm = (i, c, pad) => {
      const h = Math.max(0, Math.round(k * (1 - Math.abs(i) / R))) + pad;
      for (let j = -h; j <= h; j++) { dot(X + i, Y + j, c); dot(X + j, Y + i, c); }
    };
    for (let i = -R - 1; i <= R + 1; i++) arm(i, 1, 1);
    for (let i = -R; i <= R; i++) arm(i, 2, 0);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 面の上を斜めの光が滑る。網点だけを白くして線は残す
  function gleam(idx, pos, w, dx, dy) {
    const kx = dx === undefined ? 1 : dx, ky = dy === undefined ? 1 : dy;
    const hit = [];
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0, d = x * kx + y * ky - pos;
      if ((d >= 0 && d < w) || (d >= w + 3 && d < w + 6)) {
        if (g[i] !== 1) continue;
        const white = (g[i - 1] === 2) + (g[i + 1] === 2) + (g[i - S] === 2) + (g[i + S] === 2);
        if (white >= 2) hit.push(i);
      }
    }
    for (const i of hit) g[i] = 2;
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      const extra = fn();
      const at = [], col = [];
      for (let i = 0; i < N; i++) if (g[i]) { at.push(i); col.push(g[i]); }
      L = cache[key] = { i: Int32Array.from(at), c: Uint8Array.from(col), extra };
      g = prev;
    }
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
    return L.extra;
  }
  function shift(idx, dx, dy) {
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    return d ? idx.map(i => i + d) : idx;
  }

  const polar = (r, a) => [78 + Math.cos(a) * r, 78 + Math.sin(a) * r];
  const radius = (x, y) => Math.hypot(x - 78, y - 78);
  const light = (x, y) => (-(x - 78) * 0.55 - (y - 78) * 0.75) / (radius(x, y) || 1);

  function shieldArt() {
    // 木の外枠
    ell(78, 78, 63, 63, (x, y) => {
      const r = radius(x, y);
      return 0.62 + light(x, y) * 0.34 + (r > 59 ? -0.18 : r < 53 ? -0.24 : 0);
    }, 2.5);
    for (let k = 0; k < 46; k++) {
      const a = hash(k, 1) * Math.PI * 2, r = 51.5 + hash(k, 2) * 9, len = 0.12 + hash(k, 3) * 0.2;
      const p = [];
      for (let i = 0; i <= 5; i++) p.push(polar(r + Math.sin(i + k) * 0.7, a + len * i / 5));
      line(p, 1, 1);
    }
    for (const a of [0.5, 2.6, 4.2]) line([polar(50, a), polar(56, a + 0.04), polar(62, a - 0.01)], 1, 1);
    // 革張りの面
    const leather = ell(78, 78, 49, 49, (x, y) => {
      const n = hash(x >> 1, y >> 1);
      return 0.4 + light(x, y) * radius(x, y) / 150 + (n < 0.14 ? -0.22 : n > 0.88 ? 0.2 : 0);
    }, 3);
    // 縫い目
    for (let i = 0; i < 40; i++) {
      const a = i * Math.PI / 20;
      line([polar(44, a), polar(44, a + 0.085)], 2, 2);
    }
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      line([polar(26, a), polar(42, a)], 1, 3);
      for (let r = 29; r <= 39; r += 5) line([polar(r, a - 3.4 / r), polar(r, a + 3.4 / r)], 2, 1);
    }
    // 枠の鋲
    for (let i = 0; i < 10; i++) {
      const [x, y] = polar(56, i * Math.PI / 5 - 0.3);
      ell(x, y, 3.8, 3.8, sph(x, y, 4.5, 4.5, 0.15, 1.5), 1.5);
    }
    // 中央の真鍮金具
    ell(78, 78, 25, 25, (x, y) => 0.62 + light(x, y) * (radius(x, y) > 20 ? 0.42 : -0.3), 3);
    for (let i = 0; i < 6; i++) {
      const [x, y] = polar(21.5, i * Math.PI / 3 + 0.5);
      ell(x, y, 1.6, 1.6, 1, 1.5);
    }
    const boss = ell(78, 78, 16.5, 16.5, sph(78, 78, 17.5, 17.5, -0.05, 1.35), 2.5);
    ell(72, 71.5, 4, 3, 1, 0, -0.7);
    line(bez([83, 91], [89, 89], [92, 85], [93, 80], 8), 2, 1);
    return { boss, leather };
  }

  function scene(f) {
    const dy = Math.round(2 * Math.sin(f * Math.PI / 24));
    const L = bake("shield", shieldArt);
    put(L, 0, dy);
    if (f >= 4 && f < 22) gleam(shift(L.extra.boss, 0, dy), 122 + (f - 4) * 4, 7);
    if (f >= 24 && f < 44) gleam(shift(L.extra.leather, 0, dy), 70 + (f - 24) * 9, 8);
    twinkle(f, 12, 72, 71 + dy, 12);
    twinkle(f, 34, ...polar(56, -1.56), 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_wooden_buckler_mono;
},
function(){
const equip_magic_shield_mono = (() => {
  // 蒼光の魔法盾　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 明るさ 0(黒)〜1(白) を網点に変える
  function ink(t, x, y) {
    if (t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 指定した画素の中だけを塗り直す（負の値は塗らない）
  function paint(idx, tone) {
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const t = typeof tone === "function" ? tone(x, y) : tone;
      if (t >= 0) g[i] = ink(t, x, y);
    }
    return idx;
  }
  // 形を塗り、外側に黒い輪郭 lw(px) を付ける
  function shape(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    const w = lw === undefined ? 2 : lw;
    if (w > 0) {
      const ring = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of ring) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) msk[i] = 0;
    return paint(idx, tone);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x + 0.007 < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  // 線（c: 1=黒 2=白, w: 太さpx）
  function line(p, c, w) {
    const size = w || 1;
    const brush = size === 1 ? [[0, 0]] : size === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : disc(size / 2);
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        for (const o of brush) dot(x + o[0], y + o[1], c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 16;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      p.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return p;
  }
  // 左上から光が当たる球の明るさ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.25);
    };
  }
  // 黒ふち付きの四方向のきらめき
  function star(x, y, r) {
    const X = Math.round(x), Y = Math.round(y), R = Math.round(r);
    if (R < 1) return;
    const k = R > 5 ? 2 : R > 2 ? 1 : 0;
    const arm = (i, c, pad) => {
      const h = Math.max(0, Math.round(k * (1 - Math.abs(i) / R))) + pad;
      for (let j = -h; j <= h; j++) { dot(X + i, Y + j, c); dot(X + j, Y + i, c); }
    };
    for (let i = -R - 1; i <= R + 1; i++) arm(i, 1, 1);
    for (let i = -R; i <= R; i++) arm(i, 2, 0);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      const extra = fn();
      const at = [], col = [];
      for (let i = 0; i < N; i++) if (g[i]) { at.push(i); col.push(g[i]); }
      L = cache[key] = { i: Int32Array.from(at), c: Uint8Array.from(col), extra };
      g = prev;
    }
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
    return L.extra;
  }

  const CX = 78, CY = 70;
  function outline(k) {
    const right = bez([128, 26], [132, 88], [112, 122], [78, 145], 20);
    const p = bez([28, 26], [50, 29], [64, 22], [78, 11], 10).concat(bez([78, 11], [92, 22], [106, 29], [128, 26], 10), right.slice(1));
    for (let i = right.length - 2; i > 0; i--) p.push([156 - right[i][0], right[i][1]]);
    return p.map(q => [CX + (q[0] - CX) * k, CY + (q[1] - CY) * (k < 1 ? k * 1.02 : 1)]);
  }

  function frameArt() {
    poly(outline(1), (x, y) => {
      const u = (x - CX) / 52, v = (y - CY) / 70;
      return 0.86 - u * 0.3 - v * 0.2 - (hash(x >> 2, y) < 0.05 ? 0.2 : 0);
    }, 3);
    const mid = outline(0.89);
    mid.push(mid[0]);
    line(mid, 1, 1);
    line(mid.map(q => [q[0] + 1, q[1] + 1]), 2, 1);
    const field = poly(outline(0.73), 0.2, 3);
    return { field };
  }

  function trimArt() {
    // 枠の装飾と宝石
    for (const [x, y, r] of [[78, 21, 6.5], [39, 36, 5.5], [117, 36, 5.5], [78, 133, 5.5], [33, 76, 3], [123, 76, 3], [47, 112, 3], [109, 112, 3]]) {
      ell(x, y, r, r, 0.95, 2);
      if (r > 4) {
        ell(x, y, r - 2.4, r - 2.4, sph(x + 2, y + 2, r, r, -0.1, 0.7), 1);
        ell(x - 1.5, y - 1.5, 1.3, 1.3, 1, 0);
      }
    }
    for (const [a, b] of [[[50, 23], [66, 19]], [[90, 19], [106, 23]], [[34, 52], [35, 66]], [[122, 52], [121, 66]]]) line([a, b], 1, 2);
  }

  function runeArt() {
    // 中央の紋章
    for (let i = 0; i < 48; i++) {
      if (i % 6 === 0) continue;
      const a = i * Math.PI / 24, b = a + 0.1;
      line([[CX + Math.cos(a) * 24, CY + Math.sin(a) * 24], [CX + Math.cos(b) * 24, CY + Math.sin(b) * 24]], 2, 2);
    }
    poly([[78, 40], [83, 64], [102, 70], [83, 76], [78, 100], [73, 76], [54, 70], [73, 64]], (x, y) => ((x < 78) === (y < 70) ? 1 : 0.55), 2);
    poly([[92, 56], [83, 70], [92, 84], [78, 75], [64, 84], [73, 70], [64, 56], [78, 65]], 0.9, 1);
    ell(78, 70, 6.5, 6.5, 0.1, 2);
    ell(78, 70, 2.8, 2.8, 1, 0);
  }

  function scene(f) {
    const L = bake("frame", frameArt);
    put(L, 0, 0);
    // 青い障壁に広がる波紋
    const field = L.extra.field;
    for (const i of field) {
      const x = i % S, y = i / S | 0;
      const r = Math.hypot(x - CX, (y - CY) * 0.9);
      const w = Math.max(0, Math.cos((r - f * 1.5) * Math.PI / 12));
      const haze = Math.sin(x * 0.11 + y * 0.07 + f * Math.PI / 24) * 0.05;
      g[i] = ink(0.14 + (y < CY ? 0.1 : 0.02) + haze + Math.pow(w, 8) * 0.78 + Math.pow(w, 2) * 0.14, x, y);
    }
    put(bake("rune", runeArt), 0, 0);
    // 左上の映り込み
    line(bez([45, 44], [44, 60], [46, 74], [52, 88], 10), 2, 2);
    line([[45, 37], [45, 39]], 2, 2);
    line(bez([50, 39], [58, 38], [64, 36], [70, 32], 8), 2, 1);
    put(bake("trim", trimArt), 0, 0);
    twinkle(f, 6, 30, 28, 8);
    twinkle(f, 22, 106, 106, 6);
    twinkle(f, 36, 116, 34, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_magic_shield_mono;
},
function(){
const equip_steel_spear_mono = (() => {
  // 鋼の騎士槍　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 明るさ 0(黒)〜1(白) を網点に変える
  function ink(t, x, y) {
    if (t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 指定した画素の中だけを塗り直す（負の値は塗らない）
  function paint(idx, tone) {
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const t = typeof tone === "function" ? tone(x, y) : tone;
      if (t >= 0) g[i] = ink(t, x, y);
    }
    return idx;
  }
  // 形を塗り、外側に黒い輪郭 lw(px) を付ける
  function shape(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    const w = lw === undefined ? 2 : lw;
    if (w > 0) {
      const ring = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of ring) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) msk[i] = 0;
    return paint(idx, tone);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x + 0.007 < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  // 太さが変わる曲線の筒。r は半径（数値か点ごとの配列）
  function tube(p, r, tone, lw) {
    const rad = k => (typeof r === "number" ? r : r[k]);
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < p.length; k++) {
      const q = p[k], w = rad(k);
      a = Math.min(a, q[0] - w); b = Math.min(b, q[1] - w); c = Math.max(c, q[0] + w); d = Math.max(d, q[1] + w);
    }
    return shape(a, b, c, d, (x, y) => {
      for (let k = 1; k < p.length; k++) {
        const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0;
        const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1)));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = rad(k - 1) + (rad(k) - rad(k - 1)) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, tone, lw);
  }
  // 線（c: 1=黒 2=白, w: 太さpx）
  function line(p, c, w) {
    const size = w || 1;
    const brush = size === 1 ? [[0, 0]] : size === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : disc(size / 2);
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        for (const o of brush) dot(x + o[0], y + o[1], c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 16;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      p.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return p;
  }
  // 左上から光が当たる球の明るさ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.25);
    };
  }
  // 黒ふち付きの四方向のきらめき
  function star(x, y, r) {
    const X = Math.round(x), Y = Math.round(y), R = Math.round(r);
    if (R < 1) return;
    const k = R > 5 ? 2 : R > 2 ? 1 : 0;
    const arm = (i, c, pad) => {
      const h = Math.max(0, Math.round(k * (1 - Math.abs(i) / R))) + pad;
      for (let j = -h; j <= h; j++) { dot(X + i, Y + j, c); dot(X + j, Y + i, c); }
    };
    for (let i = -R - 1; i <= R + 1; i++) arm(i, 1, 1);
    for (let i = -R; i <= R; i++) arm(i, 2, 0);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 面の上を斜めの光が滑る。網点だけを白くして線は残す
  function gleam(idx, pos, w, dx, dy) {
    const kx = dx === undefined ? 1 : dx, ky = dy === undefined ? 1 : dy;
    const hit = [];
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0, d = x * kx + y * ky - pos;
      if ((d >= 0 && d < w) || (d >= w + 3 && d < w + 6)) {
        if (g[i] !== 1) continue;
        const white = (g[i - 1] === 2) + (g[i + 1] === 2) + (g[i - S] === 2) + (g[i + S] === 2);
        if (white >= 2) hit.push(i);
      }
    }
    for (const i of hit) g[i] = 2;
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      const extra = fn();
      const at = [], col = [];
      for (let i = 0; i < N; i++) if (g[i]) { at.push(i); col.push(g[i]); }
      L = cache[key] = { i: Int32Array.from(at), c: Uint8Array.from(col), extra };
      g = prev;
    }
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
    return L.extra;
  }

  const OX = 20, OY = 136, R2 = Math.SQRT1_2;
  const T = (t, k) => [OX + (t + k) * R2, OY + (k - t) * R2];
  const tk = (x, y) => [((x - OX) - (y - OY)) * R2, ((x - OX) + (y - OY)) * R2];
  const steel = (x, y) => { const k = tk(x, y)[1]; return k < -2 ? 0.95 : k < 2 ? 0.6 : 0.25; };

  function shaftArt() {
    tube([T(5, 0), T(106, 0)], 5, (x, y) => {
      const [t, k] = tk(x, y);
      return k < -1.5 ? 0.92 : k < 1.5 ? 0.55 : 0.22 + (t % 9 < 1 ? 0.2 : 0);
    }, 2);
    // 握りの革巻き
    tube([T(34, 0), T(64, 0)], 6.5, (x, y) => {
      const [t, k] = tk(x, y);
      return ((t - k) % 7 + 7) % 7 < 2 ? 0 : k < -2 ? 0.65 : k < 2 ? 0.35 : 0.14;
    }, 2);
    for (const t of [33, 65]) tube([T(t, -5.5), T(t, 5.5)], 2.6, steel, 1.5);
    // 石突き
    tube([T(2, 0), T(10, 0)], 7, steel, 2);
    line([T(10, -6), T(10, 6)], 1, 2);
  }

  function headArt() {
    poly([T(111, -6), T(113, -17), T(119, -12), T(122, -6)], steel, 2);
    poly([T(111, 6), T(113, 17), T(119, 12), T(122, 6)], steel, 2);
    const blade = poly([T(116, -6), T(127, -15), T(139, -15), T(166, 0), T(139, 15), T(127, 15), T(116, 6)], (x, y) => {
      const [t, k] = tk(x, y);
      if (k < 0) return k < -8 ? 0.97 : 0.76 - (t - 116) * 0.001;
      return k < 8 ? 0.22 : 0.46;
    }, 2.5);
    line([T(118, 0), T(162, 0)], 1, 1);
    line([T(118, -1.5), T(159, -1.5)], 2, 1);
    line([T(123, -7), T(137, -10.5), T(154, -4)], 1, 1);
    // 口金
    tube([T(101, 0), T(115, 0)], 7, steel, 2);
    for (const t of [105, 111]) line([T(t, -7), T(t, 7)], 1, 1);
    return blade;
  }

  function tasselArt(s) {
    const root = [93, 66];
    poly([[87, 62], [98, 70], [106 + s * 0.5, 82], [121 + s * 1.3, 95], [127 + s * 1.6, 108], [116 + s * 1.3, 103], [116 + s * 1.6, 119], [106 + s, 105], [101 + s * 1.2, 116], [95 + s * 0.6, 100], [88 + s * 0.6, 106], [87 + s * 0.3, 86], [84, 70]],
      (x, y) => 0.34 - (y - 66) * 0.003 + (x < 96 + s * 0.4 ? 0.14 : 0), 2.5);
    for (const [mx, my, ex, ey, c] of [[104, 80, 122, 103, 2], [99, 82, 113, 113, 2], [93, 84, 101, 110, 2], [89, 86, 90, 101, 2], [101, 82, 108, 101, 1], [95, 86, 96, 101, 1]]) {
      line(bez(root, [mx + s * 0.4, my], [mx + s * 0.8, my + 10], [ex + s * 1.3, ey], 14), c, 1);
    }
    ell(92, 65, 8, 8, sph(92, 65, 9, 9, 0.05, 1.05), 2);
    line([[86, 67], [94, 59]], 1, 2);
    line([[90, 71], [98, 63]], 1, 1);
  }

  function scene(f) {
    const s = Math.round(4 * Math.sin(f * Math.PI / 12));
    put(bake("shaft", shaftArt), 0, 0);
    const H = bake("head", headArt);
    put(H, 0, 0);
    put(bake("t" + s, () => tasselArt(s)), 0, 0);
    if (f >= 20 && f < 40) gleam(H.extra, 60 + (f - 20) * 7, 6, 1, -1);
    twinkle(f, 8, 135, 21, 9);
    twinkle(f, 28, ...T(130, -13), 6);
    twinkle(f, 40, 126, 122, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_steel_spear_mono;
}
]);
