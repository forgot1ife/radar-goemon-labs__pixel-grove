window.pixelBatch("9771-mono",[
function(){
const equip_short_bow_mono = (() => {
  // 小さな短弓　1bit 12fps 48コマ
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

  const A = [132, 17], B = [19, 130];
  const LEN = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const D = [(B[0] - A[0]) / LEN, (B[1] - A[1]) / LEN], Nx = [D[1], -D[0]];
  const MID = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  // v=-1..1 が弓の上端〜下端、d が弓の腹側への張り出し
  const P = (v, d, h) => [MID[0] + D[0] * v * h + Nx[0] * d, MID[1] + D[1] * v * h + Nx[1] * d];

  function bowArt(pull) {
    const h = LEN / 2 - Math.abs(pull) * 0.22;
    const depth = v => (41 + pull * 0.35) * Math.pow(Math.max(0, Math.cos(v * Math.PI / 2)), 0.85);
    const limb = [], rad = [];
    for (let i = 0; i <= 20; i++) {
      const v = i / 10 - 1;
      limb.push(P(v, depth(v), h));
      rad.push(3.4 + 4.2 * Math.pow(1 - Math.abs(v), 0.7));
    }
    // 弦（黒ふち付きの白）
    const string = [P(-1, 0, h), P(0, -pull, h), P(1, 0, h)];
    line(string, 1, 5);
    line(string, 2, 2);
    // 反り返った弓の先
    for (const m of [-1, 1]) {
      const tip = [P(m, 0, h), P(m * 1.05, 2, h), P(m * 1.06, 10, h)];
      tube(tip, [4.2, 3.6, 2.2], 0.25, 2);
    }
    tube(limb, rad, (x, y) => (hash((x - y) >> 3, (x + y) >> 1) < 0.16 ? 0.22 : 0.52), 2.5);
    const shade = [], glow = [], grain = [];
    for (let i = 1; i <= 19; i++) {
      const v = i / 10 - 1, d = depth(v), w = rad[i];
      glow.push(P(v, d - w * 0.5, h));
      grain.push(P(v, d + w * 0.05 + Math.sin(i * 0.9) * 0.8, h));
      shade.push(P(v, d + w * 0.55, h));
    }
    line(glow, 2, 2);
    line(grain, 1, 1);
    line(shade, 1, 2);
    // 先端の巻き
    for (const i of [2, 4, 16, 18]) {
      const v = i / 10 - 1, d = depth(v);
      line([P(v, d - rad[i], h), P(v, d + rad[i], h)], 1, 3);
      line([P(v + 0.035, d - rad[i] + 1, h), P(v + 0.035, d + rad[i] - 1, h)], 2, 1);
    }
    // 握り
    const grip = [], gr = [];
    for (let i = -4; i <= 4; i++) { const v = i * 0.05; grip.push(P(v, depth(v), h)); gr.push(9.2); }
    tube(grip, gr, (x, y) => {
      const u = (x - y) * Math.SQRT1_2, k = (x + y) * Math.SQRT1_2;
      const m = ((u + k * 0.25) % 7 + 7) % 7;
      return m < 2 ? 0 : (x - y < 2 ? 0.55 : 0.25) + (m < 4 ? 0.2 : 0);
    }, 2.5);
    for (const v of [-0.23, 0.23]) {
      const d = depth(v);
      line([P(v, d - 9.5, h), P(v, d + 9.5, h)], 1, 4);
      line([P(v, d - 7.5, h), P(v, d + 7.5, h)], 2, 1);
    }
    return { mid: P(0, -pull, h) };
  }

  function scene(f) {
    let pull = 0;
    if (f < 14) pull = 18 * Math.sin(f / 14 * Math.PI / 2);
    else if (f < 22) pull = 18 + (f % 4 < 2 ? 0 : 1);
    else if (f < 38) pull = 14 * Math.cos((f - 22) * Math.PI * 0.82 + Math.PI * 0.82) * Math.exp(-(f - 22) / 7);
    pull = Math.round(pull / 3) * 3;
    const L = bake("p" + pull, () => bowArt(pull));
    put(L, 0, 0);
    // 弦の震え
    if (f >= 22 && f < 32) {
      const [mx, my] = L.extra.mid, r = 8 + (f - 22);
      for (const s of [-1, 1]) line(bez([mx - 9 + s * r * 0.7, my + 5 + s * r * 0.7], [mx - 3 + s * r, my - 1 + s * r], [mx + 1 + s * r, my - 3 + s * r], [mx + 7 + s * r * 0.7, my - 9 + s * r * 0.7], 8), 1, 2);
    }
    twinkle(f, 12, 126, 26, 8);
    twinkle(f, 34, 96, 92, 6);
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
return equip_short_bow_mono;
},
function(){
const equip_iron_mace_mono = (() => {
  // 鉄のメイス　1bit 12fps 48コマ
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

  const OX = 24, OY = 133, R2 = Math.SQRT1_2;
  const T = (t, k) => [OX + (t + k) * R2, OY + (k - t) * R2];
  const tk = (x, y) => [((x - OX) - (y - OY)) * R2, ((x - OX) + (y - OY)) * R2];
  const HX = 95, HY = 61;
  const iron = (x, y) => { const k = tk(x, y)[1]; return k < -2.5 ? 0.9 : k < 2.5 ? 0.45 : 0.12; };
  const ANG = [0, 45, 90, 180, 225, 270, 315];
  const tipOf = d => [HX + Math.cos(d * Math.PI / 180) * 43, HY + Math.sin(d * Math.PI / 180) * 43];
  const STUDS = [[92, 58, 11]];

  function handleArt() {
    tube([T(8, 0), T(78, 0)], 6.5, (x, y) => {
      const [t, k] = tk(x, y);
      const grain = Math.abs(k - 1.5 - Math.sin(t / 7) * 1.4) < 0.8;
      return grain ? 0.05 : k < -2 ? 0.9 : k < 2 ? 0.55 : 0.28;
    }, 2.5);
    tube([T(12, 0), T(42, 0)], 8, (x, y) => {
      const [t, k] = tk(x, y);
      return ((t + k * 0.9) % 7 + 7) % 7 < 2 ? 0 : k < -2 ? 0.62 : k < 3 ? 0.3 : 0.12;
    }, 2.5);
    for (const t of [12, 43]) tube([T(t, -7.5), T(t, 7.5)], 2.8, iron, 1.5);
    const [px, py] = T(4, 0);
    ell(px, py, 10, 10, sph(px, py, 11, 11, 0, 1.2), 2.5);
    ell(px - 3, py - 3, 2, 2, 1, 0);
    for (const t of [66, 76]) tube([T(t, -9), T(t, 9)], 4, iron, 2);
  }

  function headArt() {
    // 外周のトゲ（左右で明暗を分ける）
    for (const d of ANG) {
      const a = d * Math.PI / 180, at = (r, o) => [HX + Math.cos(a + o) * r, HY + Math.sin(a + o) * r];
      const tip = tipOf(d);
      poly([at(24, -0.36), tip, at(24, 0.36)], 0.5, 2.5);
      const lit = -0.55 * -Math.sin(a) - 0.8 * Math.cos(a) > 0 ? 1 : -1;
      poly([at(25, lit * 0.3), tip, at(25, 0)], 0.96, 0);
      poly([at(25, -lit * 0.3), tip, at(25, 0)], 0.2, 0);
      line([at(27, 0), tip], 1, 1);
    }
    ell(HX, HY, 28, 28, sph(HX, HY, 29, 29, -0.12, 0.98), 2.5);
    // 鉄の帯と鋲
    line(bez([69, 70], [83, 78], [109, 70], [119, 50], 20), 1, 3);
    line(bez([69, 68], [83, 76], [108, 68], [118, 48], 20), 2, 1);
    for (const [x, y, r] of STUDS) {
      const p = [[x - r * 0.3, y - r], [x + r, y - r * 0.3], [x + r * 0.3, y + r], [x - r, y + r * 0.3]];
      const top = [x - r * 0.25, y - r * 0.25];
      poly(p, 0.5, 2);
      [0.8, 0.22, 0.06, 0.98].forEach((t, i) => poly([p[i], p[(i + 1) % 4], top], t, 0));
      for (const q of p) line([top, q], 1, 1);
    }
    for (const [x, y] of [[84, 43], [106, 45], [112, 63], [77, 64], [88, 79]]) {
      ell(x, y, 3.2, 3.2, sph(x, y, 3.6, 3.6, 0.05, 1.6), 1.5);
    }
    line(bez([72, 58], [73, 49], [77, 43], [82, 40], 8), 2, 2);
  }

  function scene(f) {
    const dy = Math.round(1.5 * Math.sin(f * Math.PI / 24));
    put(bake("handle", handleArt), 0, dy);
    put(bake("head", headArt), 0, dy);
    // トゲ先が順番に光る
    const order = [270, 315, 0, 45, 90, 180, 225];
    const k = Math.floor(f / 48 * 7), t = f - Math.ceil(k * 48 / 7);
    const [x, y] = tipOf(order[k]);
    star(x, y + dy, [4, 6, 8, 7, 5, 3, 2][t] || 0);
    twinkle(f, 20, 83, 49 + dy, 6);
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
return equip_iron_mace_mono;
},
function(){
const equip_leather_helmet_mono = (() => {
  // 革の冒険帽　1bit 12fps 48コマ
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

  const dome = bez([30, 84], [27, 46], [50, 24], [78, 24], 18).concat(bez([78, 24], [106, 24], [129, 46], [126, 84], 18).slice(1), bez([126, 84], [104, 96], [52, 96], [30, 84], 14).slice(1));
  const leather = base => (x, y) => {
    const n = hash(x >> 1, y >> 1);
    return base(x, y) + (n < 0.1 ? -0.16 : n > 0.92 ? 0.14 : 0);
  };
  function stitches(p, dx, dy) {
    for (let i = 1; i < p.length; i += 2) line([[p[i - 1][0] + dx, p[i - 1][1] + dy], [p[i][0] + dx, p[i][1] + dy]], 2, 1);
  }

  function domeArt() {
    const top = poly(dome, leather(sph(72, 62, 60, 46, 0.08, 0.92)), 3);
    for (const [a, b, c, d] of [[[78, 26], [72, 44], [73, 66], [77, 90]], [[76, 26], [56, 34], [45, 56], [46, 86]], [[80, 26], [100, 34], [112, 56], [110, 86]]]) {
      const p = bez(a, b, c, d, 28);
      line(p, 1, 2);
      stitches(p, -3, 0);
      stitches(p, 4, 1);
    }
    // 艶
    line(bez([39, 66], [40, 48], [50, 36], [64, 31], 12), 2, 3);
    line(bez([43, 74], [42, 72], [42, 71], [42, 70], 2), 2, 3);
    // 頭頂の真鍮鋲
    ell(78, 24, 10, 7, sph(76, 23, 11, 8, 0.15, 1.35), 2.5);
    ell(78, 21, 4.5, 3.5, sph(77, 20, 5, 4, 0.3, 1.5), 1.5);
    return top;
  }

  function bandArt() {
    const up = bez([27, 76], [52, 89], [104, 89], [129, 76], 24), down = bez([27, 91], [52, 107], [104, 107], [129, 91], 24);
    poly(up.concat(down.slice().reverse()), leather((x) => 0.5 - (x - 40) * 0.0032), 2.5);
    stitches(up, 0, 3);
    stitches(down, 0, -3);
    for (const [x, y] of [[37, 88], [52, 95], [104, 95], [119, 88]]) ell(x, y, 3.2, 3.2, sph(x, y, 4, 4, 0.2, 1.5), 1.5);
    // 真鍮バックル
    poly([[62, 86], [94, 86], [96, 90], [96, 107], [93, 110], [63, 110], [60, 107], [60, 90]], (x, y) => (x + y < 168 ? 0.98 : x + y < 188 ? 0.72 : 0.42), 2.5);
    poly([[68, 92], [88, 92], [88, 104], [68, 104]], 0.18, 1.5);
    line([[69, 98], [91, 98]], 1, 5);
    line([[70, 97], [90, 97]], 2, 2);
    line([[63, 89], [80, 89]], 2, 1);
  }

  function flapArt(s) {
    for (const m of [1, -1]) {
      const X = (x, y) => 78 + (x - 78) * m + s * clamp((y - 90) / 45);
      const curve = bez([30, 90], [20, 108], [19, 132], [34, 137], 16).concat(bez([34, 137], [50, 142], [57, 122], [59, 100], 16).slice(1));
      const p = curve.map(q => [X(q[0], q[1]), q[1]]);
      // あご紐
      const cord = bez([36, 135], [36, 140], [40, 142], [44, 145], 8).map(q => [X(q[0], q[1]) + s * 0.5 * m, q[1]]);
      tube(cord, 2.4, 0.4, 2);
      poly(p, leather((x, y) => (m > 0 ? 0.68 : 0.36) - (y - 90) * 0.0028), 2.5);
      const cx = 78 + (39 - 78) * m + s * 0.5, cy = 113;
      const inner = p.map(q => [cx + (q[0] - cx) * 0.74, cy + (q[1] - cy) * 0.8]);
      stitches(inner, 0, 0);
      line(inner.map(q => [q[0] + 1, q[1] + 1]), 1, 1);
      ell(X(40, 108), 108, 5, 5, sph(X(40, 108), 108, 6, 6, 0.1, 1.45), 2);
      ell(X(40, 108), 108, 1.8, 1.8, 0.15, 0);
      ell(X(45, 145), 145, 3.2, 3.2, sph(X(45, 145), 145, 4, 4, 0.2, 1.4), 1.5);
    }
  }

  function scene(f) {
    const s = Math.round(3 * Math.sin(f * Math.PI / 24 - 0.7));
    const dy = Math.round(1.2 * Math.sin(f * Math.PI / 24)) - 1;
    put(bake("flap" + s, () => flapArt(s)), 0, dy);
    const D = bake("dome", domeArt);
    put(D, 0, dy);
    if (f >= 6 && f < 28) gleam(shift(D.extra, 0, dy), 40 + (f - 6) * 7, 9);
    put(bake("band", bandArt), 0, dy);
    twinkle(f, 28, 66, 90 + dy, 8);
    twinkle(f, 8, 48, 38 + dy, 7);
    twinkle(f, 40, 118, 36, 5);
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
return equip_leather_helmet_mono;
},
function(){
const equip_gold_armor_mono = (() => {
  // 黄金の騎士鎧　1bit 12fps 48コマ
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

  const gold = (cx, cy, rx, ry) => sph(cx, cy, rx, ry, 0.36, 1.5);

  function capeArt(s) {
    poly([[50, 34], [106, 34], [120, 62], [126 + s * 0.4, 98], [139 + s, 134], [125 + s, 130], [113 + s, 143], [97 + s * 0.6, 133], [78 + s * 0.3, 143], [59 + s * 0.6, 133], [43 + s, 143], [31 + s, 130], [17 + s, 134], [30 + s * 0.4, 98], [36, 62]],
      (x, y) => {
        const fold = Math.sin((x - s * (y - 40) / 90) * 0.24 + (y - 34) * 0.02 * (x < 78 ? 1 : -1));
        return 0.19 + fold * 0.16;
      }, 3);
    for (const [x0, x1] of [[40, 28], [46, 43], [110, 113], [116, 128]]) {
      line(bez([x0, 66], [x0 - 2, 90], [x1 + s * 0.5, 104], [x1 + s, 130], 14), 1, 2);
      line(bez([x0 + 3, 70], [x0 + 1, 92], [x1 + 3 + s * 0.5, 106], [x1 + 4 + s, 126], 14).slice(2, 12), 2, 1);
    }
  }

  function plateArt() {
    // 腰当て
    for (const [p, c] of [[[[52, 108], [68, 110], [66, 134], [56, 136], [47, 128]], 58], [[[104, 108], [88, 110], [90, 134], [100, 136], [109, 128]], 98], [[[68, 109], [88, 109], [90, 132], [78, 140], [66, 132]], 78]]) {
      poly(p, gold(c - 3, 116, 17, 24), 2.5);
      line([[c - 9, 121], [c, 124], [c + 9, 121]], 1, 2);
      line([[c - 9, 123], [c, 126], [c + 9, 123]], 2, 1);
    }
    // 胸甲
    const chest = poly([[55, 34], [65, 44], [78, 47], [91, 44], [101, 34], [110, 45], [115, 62], [110, 82], [102, 94], [101, 104], [55, 104], [54, 94], [46, 82], [41, 62], [46, 45]], (x, y) => {
      const u = (x - 78) / 37;
      const l = u < 0 ? 1.28 - Math.abs(u + 0.45) * 1.05 : 0.86 - Math.abs(u - 0.38) * 0.9;
      return l + (y < 62 ? 0.12 : y > 92 ? -0.18 : 0);
    }, 3);
    line(bez([50, 48], [54, 66], [66, 66], [78, 60], 14), 1, 2);
    line(bez([106, 48], [102, 66], [90, 66], [78, 60], 14), 1, 2);
    line(bez([50, 50], [54, 68], [66, 68], [78, 62], 14), 2, 1);
    line(bez([106, 50], [102, 68], [90, 68], [78, 62], 14), 2, 1);
    line([[78, 49], [78, 58]], 2, 2);
    for (const y of [86, 95]) {
      line(bez([52, y - 3], [66, y + 4], [90, y + 4], [104, y - 3], 14), 1, 2);
      line(bez([52, y - 1], [66, y + 6], [90, y + 6], [104, y - 1], 14), 2, 1);
    }
    // 襟当て
    tube(bez([56, 33], [62, 48], [94, 48], [100, 33], 16), 5.5, (x, y) => (x < 70 ? 1 : x < 90 ? 0.7 : 0.38), 2.5);
    // 中央の宝石と翼の彫金
    for (const m of [1, -1]) {
      const X = x => 78 + (x - 78) * m;
      poly([[X(70), 68], [X(52), 62], [X(58), 70], [X(53), 74], [X(62), 76], [X(60), 82], [X(71), 79]], m > 0 ? 0.98 : 0.75, 1.5);
    }
    poly([[78, 60], [90, 74], [78, 89], [66, 74]], 0.95, 2);
    poly([[78, 64], [86, 74], [78, 84], [70, 74]], (x, y) => (x < 78 ? (y < 74 ? 0.55 : 0.28) : y < 74 ? 0.2 : 0.06), 1.5);
    line([[70, 74], [86, 74]], 1, 1);
    ell(74.5, 70.5, 1.8, 1.8, 1, 0);
    // ベルト
    poly([[53, 102], [103, 102], [105, 112], [51, 112]], (x, y) => ((x % 7) < 1 ? 0.5 : 0.1), 2.5);
    poly([[70, 99], [86, 99], [87, 115], [69, 115]], (x, y) => (x + y < 184 ? 1 : 0.55), 2);
    poly([[74, 103], [82, 103], [82, 111], [74, 111]], 0.1, 1);
    line([[78, 103], [78, 109]], 2, 2);
    return chest;
  }

  function pauldronArt() {
    for (const m of [1, -1]) {
      const X = x => 78 + (x - 78) * m;
      // 下の重ね板
      ell(X(33), 69, 16, 10, gold(X(33) - 3, 66, 20, 14), 2.5, -0.55 * m);
      ell(X(34), 61, 20, 13, gold(X(34) - 3, 57, 24, 17), 2.5, -0.4 * m);
      ell(X(37), 48, 23, 17, gold(X(37) - 4, 44, 26, 20), 3, -0.3 * m);
      const rim = bez([18, 56], [28, 62], [46, 60], [58, 46], 14).map(q => [X(q[0]), q[1]]);
      line(rim, 1, 2);
      line(rim.map(q => [q[0], q[1] - 2]), 2, 1);
      for (const [x, y] of [[23, 52], [34, 56], [46, 53]]) ell(X(x), y, 2, 2, 1, 1.5);
      line(bez([22, 44], [26, 36], [34, 33], [42, 33], 10).map(q => [X(q[0]), q[1]]), 2, 2);
      // 赤い肩マント留め
      ell(X(56), 37, 7, 7, gold(X(56) - 2, 35, 9, 9), 2.5);
      ell(X(56), 37, 4, 4, sph(X(56) + 2, 39, 7, 7, -0.1, 0.5), 1.5);
      ell(X(56) - 1.5, 35.5, 1.3, 1.3, 1, 0);
    }
  }

  function scene(f) {
    const s = Math.round(3 * Math.sin(f * Math.PI / 24));
    put(bake("cape" + s, () => capeArt(s)), 0, 0);
    const P = bake("plate", plateArt);
    put(P, 0, 0);
    if (f >= 26 && f < 46) gleam(P.extra, 80 + (f - 26) * 6, 8);
    put(bake("pauldron", pauldronArt), 0, 0);
    twinkle(f, 0, 60, 56, 10);
    twinkle(f, 16, 124, 40, 9);
    twinkle(f, 30, 24, 42, 7);
    twinkle(f, 22, 98, 92, 5);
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
return equip_gold_armor_mono;
},
function(){
const equip_magic_ring_red_mono = (() => {
  // 炎のルビー指輪　1bit 12fps 48コマ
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
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    const X = Math.round(x), Y = Math.round(y);
    for (const o of disc(r + 1.5)) dot(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) dot(X + o[0], Y + o[1], 2);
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

  const E = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;

  function bandArt() {
    shape(28, 54, 128, 144, (x, y) => E(x, y, 78, 100, 49, 43) <= 1 && E(x, y, 78, 103, 33, 27) > 1, (x, y) => {
      const a = Math.atan2((y - 101) / 40, (x - 78) / 48);
      const inner = E(x, y, 78, 102, 41, 35) < 1;
      let l = 0.64 + 0.36 * Math.cos(2 * a - 2.3) + 0.12 * Math.cos(6 * a);
      if (inner) l = 0.92 - l * 0.72;
      return l;
    }, 3);
    // 内側の縁と外周の彫り
    const oval = (rx, ry, cy, a0, a1) => {
      const p = [];
      for (let i = 0; i <= 40; i++) { const a = a0 + (a1 - a0) * i / 40; p.push([78 + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      return p;
    };
    line(oval(41.5, 35.5, 102, 0, Math.PI * 2), 1, 1);
    line(oval(45.5, 39.5, 100.5, 0.2, 2.6), 2, 1);
    line(oval(37, 31, 102.5, 3.6, 5.2), 2, 2);
    for (let i = 0; i < 13; i++) {
      const a = -0.35 + i * 0.32;
      const x = 78 + Math.cos(a) * 45, y = 101 + Math.sin(a) * 39;
      ell(x, y, 2.3, 2.3, sph(x, y, 3, 3, 0.3, 1.5), 1.5);
    }
    for (const m of [1, -1]) {
      const X = x => 78 + (x - 78) * m;
      line(bez([X(40), 84], [X(36), 72], [X(48), 66], [X(52), 74], 12), 1, 2);
      line(bez([X(52), 74], [X(54), 80], [X(46), 82], [X(46), 76], 10), 1, 1);
    }
  }

  // 舌のようにうねる炎。[左の谷, 炎先, 右の谷] を順につなぐ
  function fireShape(ph, k) {
    const valleys = [[-27, 17], [-30, -2], [-23, -20], [-7, -26], [11, -25], [25, -17], [30, -1], [27, 17]];
    const tips = [[-45, -5], [-39, -31], [-19, -42], [5, -43], [27, -40], [42, -24], [45, 1]];
    const at = (x, y) => [78 + x * k, 52 + y * k];
    let pts = [];
    tips.forEach(([tx, ty], i) => {
      const sx = Math.sin(ph + i * 2.1) * 4, sy = Math.cos(ph * 1 + i * 1.7) * 3;
      const v0 = valleys[i], v1 = valleys[i + 1], x = tx + sx, y = ty + sy;
      const side = tx < 0 ? -1 : 1;
      pts = pts.concat(
        bez(at(v0[0], v0[1]), at(v0[0] + side * 9, v0[1] - 7), at(x - side * 7 - sx, y + 13), at(x, y), 10),
        bez(at(x, y), at(x - side * 2 - sx * 1.5, y + 9), at(v1[0] + side * 5, v1[1] - 9), at(v1[0], v1[1]), 10).slice(1));
    });
    return pts;
  }

  function flameArt(k) {
    const ph = k * Math.PI / 4;
    poly(fireShape(ph, 0.94), 1, 2.5);
    poly(fireShape(ph + 0.9, 0.72), (x, y) => 0.22 + (y - 14) * 0.012, 1);
  }

  const GEM = [[66, 33], [90, 33], [101, 43], [101, 54], [89, 67], [67, 67], [55, 54], [55, 43]];
  function gemArt() {
    // 台座
    poly([[50, 52], [106, 52], [100, 64], [90, 72], [66, 72], [56, 64]], (x, y) => (x < 68 ? 0.95 : x < 90 ? 0.66 : 0.34), 3);
    line([[57, 62], [99, 62]], 1, 2);
    for (const x of [66, 78, 90]) ell(x, 67, 2, 2, 1, 1.5);
    const inner = GEM.map(q => [78 + (q[0] - 78) * 0.54, 49 + (q[1] - 49) * 0.54]);
    poly(GEM, 0.3, 3);
    const tone = [0.78, 0.4, 0.14, 0.04, 0.22, 0.1, 0.5, 0.96];
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      poly([GEM[i], GEM[j], inner[j], inner[i]], tone[i], 0);
    }
    for (let i = 0; i < 8; i++) line([GEM[i], inner[i]], i < 2 || i > 5 ? 2 : 1, 1);
    const table = poly(inner, (x, y) => 0.5 - (x - 68) * 0.012 - (y - 40) * 0.008, 1);
    line(inner.concat([inner[0]]), 1, 1);
    line([inner[6], inner[7], inner[0], inner[1]], 2, 1);
    poly([[69, 43], [77, 41], [73, 46], [69, 50]], 1, 0);
    ell(86, 54, 2, 2, 1, 0);
    // 爪
    for (const [a, b, c] of [[[56, 58], [46, 48], [55, 37]], [[100, 58], [110, 48], [101, 37]], [[68, 70], [66, 66], [68, 61]], [[88, 70], [90, 66], [88, 61]]]) {
      tube([a, b, c], [4.5, 3.8, 2.6], sph(b[0] - 2, b[1] - 3, 10, 12, 0.35, 1.45), 2);
    }
    return table;
  }

  function scene(f) {
    const k = Math.floor(f / 2) % 8;
    put(bake("flame" + k, () => flameArt(k)), 0, 0);
    put(bake("band", bandArt), 0, 0);
    const G = bake("gem", gemArt);
    put(G, 0, 0);
    if (f % 24 < 10) gleam(G.extra, 92 + (f % 24) * 6, 4);
    // 舞い上がる火の粉
    for (const [x, lag] of [[26, 0], [128, 16], [46, 30], [108, 40]]) {
      const t = ((f + lag) % 24) / 24;
      if (t < 0.85) bead(x + Math.sin(t * 6 + lag) * 3, 52 - t * 36, t < 0.5 ? 2 : 1);
    }
    twinkle(f, 6, 70, 42, 11);
    twinkle(f, 28, 112, 90, 7);
    twinkle(f, 40, 45, 122, 6);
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
return equip_magic_ring_red_mono;
},
function(){
const equip_silver_bracelet_mono = (() => {
  // 白銀の腕輪　1bit 12fps 48コマ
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

  const CY = 62, RX = 64, RY = 31, H = 34;
  const E = (x, y, cy, rx, ry) => ((x - 78) / rx) ** 2 + ((y - cy) / ry) ** 2;
  const arc = x => Math.asin(Math.max(-1, Math.min(1, (x - 78) / RX)));

  function ringArt() {
    // 正面の外壁
    const wall = shape(13, CY, 143, CY + RY + H + 1, (x, y) => {
      if (Math.abs(x - 78) > RX) return false;
      const top = CY + RY * Math.sqrt(Math.max(0, 1 - ((x - 78) / RX) ** 2));
      return y >= top && y <= top + H;
    }, 0.5, 3);
    // 輪の上面
    const rim = shape(13, CY - RY, 143, CY + RY + 1, (x, y) => E(x, y, CY, RX, RY) <= 1 && E(x, y, CY + 1, RX - 11, RY - 8) > 1, 0.9, 3);
    // 奥の内壁
    const back = shape(24, CY - RY, 132, CY + H, (x, y) => E(x, y, CY + 1, RX - 11, RY - 8) <= 1 && E(x, y, CY + 1 + H - 4, RX - 11, RY - 8) > 1, 0.3, 2);
    const list = [];
    for (const i of wall) {
      const x = i % S, y = i / S | 0, a = arc(x);
      const v = (y - CY - RY * Math.cos(a)) / H;
      let l = 0.74 + 0.24 * Math.cos(2.3 * a + 1.1) - (v > 0.82 ? 0.22 : 0);
      if (Math.abs(x - 78) > RX - 3) l = 0.2;
      list.push([i, a, l]);
    }
    for (const i of rim) {
      const x = i % S, y = i / S | 0;
      const a = Math.atan2((x - 78) / RX, (y - CY) / RY);
      list.push([i, a, 0.82 + 0.2 * Math.cos(a + 2.3)]);
    }
    for (const i of back) {
      const x = i % S, y = i / S | 0;
      const a = Math.PI - Math.asin(Math.max(-1, Math.min(1, (x - 78) / (RX - 11))));
      list.push([i, a, 0.3 - (x - 78) * 0.004 - (y < CY - 8 ? 0.14 : 0)]);
    }
    return list;
  }

  // 唐草の彫り。s=周方向の長さ、h=高さ
  function engraved(s, h) {
    const P = 26;
    const u = ((s % P) + P) % P;
    const vine = 17 + 7 * Math.sin(s * Math.PI * 2 / P);
    if (Math.abs(h - vine) < 1.15) return true;
    for (const [cu, ch, dir] of [[P * 0.25, 14.5, 1], [P * 0.75, 19.5, -1]]) {
      const dx = u - cu, dy = h - ch, r = Math.hypot(dx, dy), a = Math.atan2(dy * dir, dx);
      const want = 1.5 + ((a + Math.PI) / (Math.PI * 2)) * 4;
      if (Math.abs(r - want) < 0.95 && r < 5.8) return true;
    }
    return Math.hypot(u - P * 0.25, h - 27) < 2.2 || Math.hypot(u - P * 0.75, h - 7) < 2.2;
  }

  function carveArt() {
    for (let x = 15; x <= 141; x++) {
      const a = arc(x), top = Math.round(CY + RY * Math.cos(a));
      const before = arc(x - 1) * 52;
      for (let h = 2; h <= H - 2; h++) {
        const y = top + h, s = a * 52;
        if (h === 4 || h === H - 5) { dot(x, y, 1); dot(x, y + 1, 2); }
        else if (h > 5 && h < H - 6 && Math.abs(a) < 1.3) {
          if (engraved(s, h)) dot(x, y, 1);
          else if (engraved(s, h - 1) || engraved(before, h)) dot(x, y, 2);
        }
      }
    }
    const rim = [];
    for (let i = 0; i <= 80; i++) { const a = i * Math.PI / 40; rim.push([78 + Math.cos(a) * (RX - 5.5), CY + 0.5 + Math.sin(a) * (RY - 4)]); }
    line(rim, 1, 1);
    // 正面の石座
    const gy = CY + RY + H / 2;
    ell(78, gy, 11, 12, sph(75, gy - 3, 13, 14, 0.2, 1.4), 2.5);
    ell(78, gy, 6.5, 7.5, sph(80, gy + 3, 10, 11, -0.1, 0.6), 1.5);
    ell(75.5, gy - 3, 2, 2, 1, 0);
    for (const [dx, dy] of [[-9, 0], [9, 0], [0, -10], [0, 10]]) ell(78 + dx, gy + dy, 1.6, 1.6, 1, 1);
  }

  function scene(f) {
    const R = bake("ring", ringArt);
    put(R, 0, 0);
    // ぐるりと滑る白い光沢
    const at = -Math.PI + (f + 18) % 48 * Math.PI / 24;
    for (const [i, a, l] of R.extra) {
      let d = a - at;
      d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2;
      const glow = Math.exp(-d * d / 0.05) * 0.75 + Math.exp(-((d + 0.55) ** 2) / 0.006) * 0.55;
      g[i] = ink(l + glow, i % S, i / S | 0);
    }
    put(bake("carve", carveArt), 0, 0);
    twinkle(f, 0, 28, 46, 9);
    twinkle(f, 18, 121, 100, 8);
    twinkle(f, 32, 104, 36, 7);
    twinkle(f, 24, 44, 118, 5);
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
return equip_silver_bracelet_mono;
},
function(){
const tool_herb_bundle_mono = (() => {
  // 緑の薬草束　1bit 12fps 48コマ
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

  const BX = 78, BY = 104;
  // 葉: 付け根から角度 a（度、真上が0）、長さ len、幅 w
  function leaf(deg, len, w, lit, bow) {
    const a = deg * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), nx = -dy, ny = dx;
    const at = (t, k) => {
      const b = bow * Math.sin(t * Math.PI);
      return [BX + dx * len * t + nx * (k + b), BY + dy * len * t + ny * (k + b)];
    };
    const l = [], r = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, q = clamp((t - 0.18) / 0.82);
      const h = 2.2 + w * Math.pow(Math.sin(q * Math.PI), 0.7) * (1.15 - q * 0.4) - (q > 0.96 ? 2 : 0);
      l.push(at(t, -h)); r.push(at(t, h));
    }
    poly(l.concat(r.reverse()), (x, y) => {
      const k = (x - BX) * nx + (y - BY) * ny - bow * Math.sin(clamp(((x - BX) * dx + (y - BY) * dy) / len) * Math.PI);
      const litSide = k * (-0.55 * nx - 0.8 * ny) > 0;
      const far = ((x - BX) * dx + (y - BY) * dy) / len;
      return (litSide ? lit : lit - 0.34) + far * 0.14 - 0.06;
    }, 2.5);
    const rib = [];
    for (let i = 1; i <= 13; i++) rib.push(at(i / 15, 0));
    line(rib, 1, 2);
    line(rib.slice(4).map(q => [q[0] - nx, q[1] - ny]), 2, 1);
    for (let i = 5; i <= 11; i += 3) {
      for (const m of [-1, 1]) line([at(i / 16, 0), at((i + 1.4) / 16, m * w * 0.4), at((i + 2.8) / 16, m * w * 0.66)], 1, 1);
    }
  }

  const LEAVES = [[-56, 70, 14, 0.62, -6], [57, 72, 14, 0.6, 6], [-31, 86, 16, 0.98, -4], [32, 88, 16, 0.72, 5], [-7, 98, 17, 0.7, -2], [-71, 49, 10, 0.95, -5], [71, 50, 10, 0.86, 5], [13, 76, 15, 1.02, 3], [-19, 62, 13, 0.82, -3]];

  function leavesArt(p) {
    LEAVES.forEach(([deg, len, w, lit, bow], i) => {
      leaf(deg + Math.sin(p * Math.PI / 6 + i * 0.8) * 2.2, len * 0.95, w, lit, bow);
    });
  }

  function flower(x, y) {
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 - 1.57;
      ell(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3, 3, 1, 1.5);
    }
    ell(x, y, 2.4, 2.4, 0.4, 1);
  }

  function tieArt() {
    // 茎
    [[-19, 66], [-11, 58], [-4, 74], [3, 63], [9, 81], [15, 92], [19, 85]].forEach(([top, end], i) => {
      const x = 66 + i * 4;
      const p = bez([x, 114], [x, 124], [end + i, 129], [end + (i - 3) * 3 + top * 0.2, 140 - (i % 3) * 2], 10);
      tube(p, 3.4, (px, py) => (px < p[Math.min(10, Math.max(0, Math.round((py - 114) / 2.7)))][0] ? 0.9 : 0.4), 2);
    });
    // 麻ひも
    poly([[60, 101], [78, 104], [96, 101], [93, 121], [78, 124], [63, 121]], (x, y) => {
      const band = ((y - 102 + Math.abs(x - 78) * 0.16) % 6 + 6) % 6;
      if (band < 1.2) return 0;
      return ((x + y * 2) % 7 < 2 ? 0.45 : 0.98) - (x > 84 ? 0.22 : 0);
    }, 2.5);
    // 結び目
    tube(bez([68, 113], [48, 94], [42, 116], [65, 116], 16), 2.8, 0.92, 2);
    tube(bez([68, 114], [56, 118], [44, 130], [62, 120], 16), 2.8, 0.8, 2);
    tube(bez([67, 117], [62, 124], [58, 128], [50, 137], 8), 2.8, 0.86, 2);
    tube(bez([70, 118], [70, 126], [66, 132], [64, 138], 8), 2.8, 0.75, 2);
    ell(68, 115, 5.5, 5.5, sph(66, 113, 7, 7, 0.4, 1.4), 2);
    line([[65, 112], [72, 118]], 1, 1);
    flower(45, 96);
    flower(108, 90);
    flower(92, 61);
  }

  function plus(x, y, r) {
    if (r < 1) return;
    for (const [c, w] of [[1, 5], [2, 2]]) {
      line([[x - r, y], [x + r, y]], c, w);
      line([[x, y - r], [x, y + r]], c, w);
    }
  }

  function scene(f) {
    const p = Math.floor(f / 4);
    put(bake("l" + p, () => leavesArt(p)), 0, 0);
    put(bake("tie", tieArt), 0, 0);
    // 癒やしの光
    for (const [x, y, lag, r] of [[24, 112, 0, 6], [134, 108, 12, 6], [124, 34, 24, 5], [30, 38, 36, 5]]) {
      const t = (f + lag) % 48;
      if (t < 24) plus(x, y - Math.round(t * 0.6), Math.round(Math.sin(t / 24 * Math.PI) * r));
    }
    twinkle(f, 10, 62, 46, 8);
    twinkle(f, 34, 104, 66, 6);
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
return tool_herb_bundle_mono;
},
function(){
const tool_antidote_leaf_mono = (() => {
  // 解毒の青い実　1bit 12fps 48コマ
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

  // 葉: 付け根a→先b、幅w
  function leaf(a, b, w, bend) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const at = (t, k) => {
      const o = k + bend * Math.sin(t * Math.PI);
      return [a[0] + dx * t + nx * o, a[1] + dy * t + ny * o];
    };
    const l = [], r = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const h = w * Math.pow(Math.sin(t * Math.PI), 0.72) * (1.18 - t * 0.45) * (i % 3 === 0 && i > 2 && i < 16 ? 0.87 : 1);
      l.push(at(t, -h)); r.push(at(t, h));
    }
    poly(l.concat(r.reverse()), (x, y) => {
      const s = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (L * L));
      const k = (x - a[0]) * nx + (y - a[1]) * ny - bend * Math.sin(s * Math.PI);
      return (k * (-0.55 * nx - 0.8 * ny) > 0 ? 0.9 : 0.5) - (1 - s) * 0.18;
    }, 2.5);
    const rib = [];
    for (let i = 0; i <= 14; i++) rib.push(at(i / 16, 0));
    line(rib, 1, 2);
    for (let i = 3; i <= 11; i += 3) {
      for (const m of [-1, 1]) line([at(i / 16, 0), at((i + 2) / 16, m * w * 0.4), at((i + 3.6) / 16, m * w * 0.68)], 1, 1);
    }
  }

  const swing = (a, b, q) => {
    const c = Math.cos(q), s = Math.sin(q), x = b[0] - a[0], y = b[1] - a[1];
    return [a[0] + x * c - y * s, a[1] + x * s + y * c];
  };

  function leavesArt(p) {
    const q = Math.sin(p * Math.PI / 6) * 0.05;
    leaf([78, 66], swing([78, 66], [80, 11], q * 0.6), 17, 2);
    leaf([76, 70], swing([76, 70], [13, 40], q), 22, -5);
    leaf([82, 70], swing([82, 70], [143, 37], -q), 22, 5);
    leaf([60, 100], swing([60, 100], [13, 104], -q), 12, -3);
    leaf([98, 100], swing([98, 100], [144, 108], q), 12, 3);
  }

  function stemArt() {
    tube(bez([86, 46], [79, 52], [78, 58], [79, 72], 10), 4.2, (x) => (x < 79 ? 0.85 : 0.35), 2);
    for (const [x, y] of [[54, 82], [104, 80], [80, 98]]) {
      tube(bez([79, 66], [79, 76], [x, y - 18], [x, y], 10), 3.4, 0.6, 2);
    }
    ell(79, 67, 6, 5, sph(77, 65, 7, 6, 0.3, 1.3), 2);
  }

  function berry(x, y, r) {
    ell(x, y, r, r, (px, py) => {
      const u = (px - x) / r, v = (py - y) / r, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.5 * u - 0.6 * v + 0.62 * z;
      const rim = u * 0.55 + v * 0.75;
      if (rim > 0.78 && u * u + v * v < 0.8) return 0.36;
      return 0.04 + clamp(l) * 0.74;
    }, 3);
    // へた
    const cx = x + r * 0.12, cy = y + r * 0.56;
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 + 0.3;
      line([[cx, cy], [cx + Math.cos(a) * 5.5, cy + Math.sin(a) * 4]], 1, 2);
    }
    ell(cx, cy, 2, 1.6, 0.9, 1);
  }

  function berriesArt() {
    berry(53, 92, 25);
    berry(105, 90, 25);
  }

  function glint(x, y, r, dx) {
    ell(x - r * 0.38 + dx, y - r * 0.42, r * 0.24, r * 0.17, 1, 0, -0.7);
    ell(x - r * 0.62 + dx * 0.5, y - r * 0.08, r * 0.07, r * 0.09, 1, 0);
  }

  function scene(f) {
    const p = Math.floor(f / 4);
    put(bake("l" + p, () => leavesArt(p)), 0, 0);
    put(bake("stem", stemArt), 0, 0);
    const d1 = Math.round(Math.sin(f * Math.PI / 24)), d2 = Math.round(Math.sin(f * Math.PI / 24 + 2.1));
    put(bake("back", berriesArt), 0, d1);
    const move = Math.round(2 * Math.sin(f * Math.PI / 24));
    glint(53, 92 + d1, 25, move);
    glint(105, 90 + d1, 25, move);
    put(bake("front", () => berry(79, 114, 28)), 0, d2);
    glint(79, 114 + d2, 28, move);
    twinkle(f, 4, 67, 100, 10);
    twinkle(f, 20, 40, 80, 8);
    twinkle(f, 33, 116, 80, 8);
    twinkle(f, 40, 24, 126, 5);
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
return tool_antidote_leaf_mono;
},
function(){
const tool_golden_chest_mono = (() => {
  // 黄金の宝箱　1bit 12fps 48コマ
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

  const trimTone = (x, y) => 0.98 - ((x + y * 2) % 23 < 3 ? 0.45 : 0);
  const rivet = (x, y) => { ell(x, y, 2.6, 2.6, sph(x, y, 3.2, 3.2, 0.25, 1.6), 1.5); };
  const shade = (p, t) => poly(p, t, 2);

  function boxArt() {
    // 正面の金板
    const front = poly([[21, 82], [109, 82], [109, 137], [21, 137]], (x, y) => 0.74 - (x - 21) * 0.0022 - (y - 82) * 0.0046, 2.5);
    // 側面
    poly([[109, 82], [139, 65], [139, 119], [109, 137]], (x, y) => 0.4 - (x - 109) * 0.0035 - (y - 70) * 0.001, 2.5);
    // 彫りの菱格子
    for (const [x0, x1] of [[42, 88]]) {
      for (let y = 98; y <= 126; y += 14) {
        for (let x = x0 + 4; x <= x1; x += 14) {
          line([[x, y - 5], [x + 5, y], [x, y + 5], [x - 5, y], [x, y - 5]], 1, 1);
          line([[x, y - 2], [x + 2, y]], 2, 2);
        }
      }
    }
    line([[115, 90], [132, 80], [132, 111], [115, 121], [115, 90]], 1, 2);
    line([[117, 92], [130, 84]], 2, 1);
    // 縁取り
    shade([[21, 82], [109, 82], [109, 91], [21, 91]], trimTone);
    shade([[21, 128], [109, 128], [109, 137], [21, 137]], (x, y) => trimTone(x, y) - 0.2);
    for (const x of [28, 93]) shade([[x, 82], [x + 10, 82], [x + 10, 137], [x, 137]], (px, py) => (px < x + 3 ? 1 : px < x + 7 ? 0.72 : 0.45));
    shade([[109, 82], [139, 65], [139, 73], [109, 91]], 0.72);
    shade([[109, 128], [139, 110], [139, 119], [109, 137]], 0.55);
    shade([[132, 69], [139, 65], [139, 119], [132, 123]], 0.66);
    for (const x of [33, 98]) for (const y of [86.5, 102, 117, 132.5]) rivet(x, y);
    for (const x of [52, 80]) { rivet(x, 86.5); rivet(x, 132.5); }
    rivet(124, 77);
    rivet(124, 123);
    // 取っ手
    line(bez([118, 95], [119, 110], [129, 104], [128, 89], 12), 1, 5);
    line(bez([118, 95], [119, 110], [129, 104], [128, 89], 12), 2, 2);
    rivet(118, 94);
    rivet(128, 88);
    // 猫足
    for (const x of [28, 103, 134]) ell(x, x > 130 ? 122 : 139, 7, 4.5, sph(x - 2, x > 130 ? 120 : 137, 8, 6, 0.1, 1.3), 2);
    return front;
  }

  function lidArt() {
    // 丸い上面
    const arch = [[22, 53], [27, 46], [37, 41], [52, 39], [78, 39], [93, 41], [103, 46], [108, 53]];
    poly(arch.concat(arch.slice().reverse().map(q => [q[0] + 29, q[1] - 17])), (x, y) => {
      const v = clamp((y - 22) / 26 + (x - 65) * 0.002);
      return 0.6 + Math.sin(v * Math.PI) * 0.45 - (v > 0.7 ? 0.08 : 0);
    }, 2.5);
    // 右の小口（かまぼこ形の端）
    poly([[109, 73], [108, 53], [113, 44], [122, 35], [130, 31], [136, 35], [139, 44], [139, 56]], (x, y) => 0.42 - (x - 109) * 0.004, 2.5);
    line(bez([114, 66], [113, 48], [123, 37], [131, 37], 12), 2, 2);
    line(bez([131, 37], [135, 40], [135, 48], [134, 56], 8), 2, 1);
    // 正面
    const front = poly([[21, 73], [21, 55], [27, 46], [37, 41], [52, 39], [78, 39], [93, 41], [103, 46], [109, 55], [109, 73]], (x, y) => {
      const v = (y - 39) / 34;
      return v < 0.3 ? 0.96 - v : 0.78 - Math.abs(v - 0.5) * 0.45 - (x - 21) * 0.0018;
    }, 2.5);
    for (const x of [48, 80]) for (const y of [56]) {
      line([[x - 6, y], [x, y - 6], [x + 6, y], [x, y + 6], [x - 6, y]], 1, 1);
      ell(x, y, 1.6, 1.6, 0.95, 1);
    }
    // 縁取り
    for (const x of [30, 91]) {
      const y0 = x < 50 ? 45 : 41, y1 = x < 50 ? 41 : 45;
      poly([[x, y0], [x + 29, y0 - 17], [x + 39, y1 - 17], [x + 10, y1]], 0.98, 2);
      poly([[x, y0], [x + 10, y1], [x + 10, 73], [x, 73]], (px) => (px < x + 3 ? 1 : px < x + 7 ? 0.72 : 0.45), 2);
      for (const y of [49, 58]) rivet(x + 5, y);
    }
    // 留め金
    poly([[58, 63], [72, 63], [72, 79], [65, 82], [58, 79]], trimTone, 2);
    rivet(65, 74);
    poly([[21, 65], [109, 65], [109, 73], [21, 73]], trimTone, 2);
    for (const x of [33, 52, 80, 98]) rivet(x, 69);
    return front;
  }

  // 宝石の錠前
  function lockArt() {
    poly([[52, 84], [65, 80], [78, 84], [78, 110], [72, 119], [65, 124], [58, 119], [52, 110]], (x, y) => (x + y < 165 ? 1 : x + y < 183 ? 0.75 : 0.45), 3);
    const ring = [[60, 87], [70, 87], [75, 93], [75, 100], [70, 106], [60, 106], [55, 100], [55, 93]];
    poly(ring, 0.1, 1.5);
    [0.7, 0.35, 0.12, 0.05, 0.18, 0.3, 0.55, 0.95].forEach((t, i) => poly([ring[i], ring[(i + 1) % 8], [65, 96.5]], t, 0));
    poly([[62, 92], [68, 92], [71, 96], [68, 101], [62, 101], [59, 96]], (x, y) => 0.4 - (x - 59) * 0.02, 1);
    poly([[60, 90], [66, 89], [61, 95]], 1, 0);
    ell(65, 113, 2.6, 2.6, 0, 0);
    line([[65, 114], [65, 118]], 1, 3);
  }

  function gapArt(lift) {
    // 隙間の中の光
    poly([[23, 73 - lift], [109, 73 - lift], [138, 56 - lift], [139, 65], [109, 82], [21, 82]], (x, y) => {
      const d = (x > 109 ? 79 - (x - 109) * 0.57 : 79) - y;
      const k = Math.max(0, d) / (6 + lift);
      const beam = Math.abs((x - 65) / (1 + d * 0.035) % 21);
      if (d < 2 || (beam < 2.6 && k < 0.8)) return 1;
      return 0.98 - k * 1.15 - (x > 109 ? 0.12 : 0);
    }, 2);
  }

  function scene(f) {
    const lift = Math.round(5.5 - 3.5 * Math.cos(f * Math.PI / 24));
    const B = bake("box", boxArt);
    put(bake("gap" + lift, () => gapArt(lift)), 0, 0);
    put(B, 0, 0);
    const L = bake("lid", lidArt);
    put(L, 0, -lift);
    if (f >= 28 && f < 46) {
      gleam(shift(L.extra, 0, -lift), 50 + (f - 28) * 8, 7);
      gleam(B.extra, 50 + (f - 28) * 8, 7);
    }
    put(bake("lock", lockArt), 0, 0);
    // 隙間から伸びる光の筋
    const len = lift - 3 + (f % 4 < 2 ? 0 : 1);
    for (const [x, y, vx, vy] of [[18, 77, -1, 0], [18, 71, -0.8, -0.6], [18, 83, -0.8, 0.6], [141, 61, 0.7, -0.2], [140, 54, 0.5, -0.8]]) {
      line([[x, y - lift / 2], [x + vx * len, y - lift / 2 + vy * len]], 1, 4);
      line([[x, y - lift / 2], [x + vx * len, y - lift / 2 + vy * len]], 2, 2);
    }
    // 漏れ出す星
    for (const [x, y, vx, vy, lag] of [[30, 77, -0.75, -1.0, 0], [96, 75, 0.3, -1.6, 12], [44, 76, -0.2, -1.8, 24], [128, 64, 0.4, -0.9, 36], [84, 77, 0.3, -1.5, 30]]) {
      const t = (f + lag) % 48;
      if (t < 24) star(x + vx * t * 0.6, y - lift + vy * t * 1.15, Math.sin(t / 24 * Math.PI) * 6);
    }
    twinkle(f, 6, 59, 90, 9);
    twinkle(f, 12, 37, 77 - lift / 2, 6);
    twinkle(f, 36, 96, 77 - lift / 2, 6);
    twinkle(f, 22, 36, 34, 7);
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
return tool_golden_chest_mono;
},
function(){
const tool_copper_key_mono = (() => {
  // 銅の古い鍵　1bit 12fps 48コマ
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

  const HX = 45, HY = 45;
  function frameAt(a) {
    const dx = Math.cos(a), dy = Math.sin(a);
    const T = (t, k) => [HX + dx * t - dy * k, HY + dy * t + dx * k];
    const tk = (x, y) => [(x - HX) * dx + (y - HY) * dy, -(x - HX) * dy + (y - HY) * dx];
    return { T, tk };
  }
  const patina = (x, y) => { const n = hash(x >> 1, y >> 1); return n < 0.1 ? -0.24 : n > 0.93 ? 0.2 : 0; };

  function keyArt(a) {
    const { T, tk } = frameAt(a);
    const metal = (x, y) => {
      const k = tk(x, y)[1];
      return (k < -3.5 ? 0.62 : k < -1 ? 1 : k < 3 ? 0.55 : 0.24) + patina(x, y) * 0.6;
    };
    // 鍵の歯
    const bit = poly([T(84, 5), T(84, 28), T(93, 28), T(93, 19), T(100, 19), T(100, 30), T(111, 30), T(111, 22), T(116, 22), T(116, 5)], (x, y) => {
      const [t, k] = tk(x, y);
      return 0.66 - (k - 5) * 0.012 - (t > 105 ? 0.14 : 0) + patina(x, y);
    }, 2.5);
    line([T(87, 9), T(87, 25)], 2, 2);
    line([T(89, 10), T(113, 10)], 1, 2);
    // 軸
    const shaft = tube([T(28, 0), T(119, 0)], 7.5, metal, 2.5);
    // 軸先
    tube([T(119, 0), T(123, 0)], 5.5, metal, 2.5);
    // 飾り輪
    for (const [t, r] of [[36, 12], [47, 10.5], [78, 9.5]]) {
      tube([T(t, -r + 3), T(t, r - 3)], 3.6, metal, 2);
    }
    // 頭の輪（丸い飾り3つ付き）
    const lobes = [T(-28, 0), T(0, -28), T(0, 28)];
    for (const [x, y] of lobes) ell(x, y, 8.5, 8.5, (px, py) => sph(x - 1, y - 1, 11, 11, 0.12, 1.3)(px, py) + patina(px, py) * 0.6, 2.5);
    const head = shape(HX - 30, HY - 30, HX + 30, HY + 30, (x, y) => {
      const r = Math.hypot(x - HX, y - HY);
      return r <= 25 && r >= 12;
    }, (x, y) => {
      const r = Math.hypot(x - HX, y - HY), lit = (-(x - HX) * 0.6 - (y - HY) * 0.8) / r;
      const bevel = r > 20 ? lit : r < 16 ? -lit : 0.1;
      return 0.56 + bevel * 0.46 + patina(x, y);
    }, 2.5);
    const circle = r => {
      const p = [];
      for (let i = 0; i <= 48; i++) p.push([HX + Math.cos(i * Math.PI / 24) * r, HY + Math.sin(i * Math.PI / 24) * r]);
      return p;
    };
    line(circle(20.5), 1, 1);
    line(circle(16), 1, 1);
    for (let i = 0; i < 12; i++) {
      const q = i * Math.PI / 6 + a;
      dot(Math.round(HX + Math.cos(q) * 18.3), Math.round(HY + Math.sin(q) * 18.3), 1);
      dot(Math.round(HX + Math.cos(q) * 18.3) + 1, Math.round(HY + Math.sin(q) * 18.3), 1);
    }
    for (const [x, y] of lobes) ell(x, y, 3, 3, 0.1, 1);
    line(bez([26, 41], [28, 31], [35, 26], [43, 24], 10), 2, 2);
    return head.concat(shaft, bit);
  }

  function scene(f) {
    const step = Math.round(3 * Math.sin(f * Math.PI / 24));
    const a = Math.PI / 4 + step * 0.016;
    const L = bake("k" + step, () => keyArt(a));
    put(L, 0, 0);
    if (f >= 8 && f < 34) gleam(L.extra, 20 + (f - 8) * 10, 9);
    const { T } = frameAt(a);
    twinkle(f, 14, 32, 29, 10);
    twinkle(f, 28, ...T(76, -9), 8);
    twinkle(f, 40, ...T(108, 30), 6);
    twinkle(f, 2, 118, 46, 5);
    twinkle(f, 24, 34, 112, 5);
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
return tool_copper_key_mono;
}
]);
