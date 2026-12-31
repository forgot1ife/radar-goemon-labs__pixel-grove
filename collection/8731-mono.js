window.pixelBatch("8731-mono",[
function(){
const gui_magic_scroll_slot_mono = (() => {
  // 巻物を装備して構える紫枠の呪文スロットUI　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const GOLD = (x, y, l) => 0.35 + l * 0.75;
  const R2 = Math.SQRT1_2;
  // 巻物の軸方向 s と幅方向 d の座標
  const at = (s, d) => [78 + R2 * s + R2 * d, 78 - R2 * s + R2 * d];
  function frame() {
    poly([[20, 13], [136, 13], [143, 20], [143, 136], [136, 143], [20, 143], [13, 136], [13, 20]], (x, y) => {
      const e = Math.min(x - 13, y - 13, 143 - x, 143 - y);
      const lit = e === y - 13 || e === x - 13;
      if (e < 2) return lit ? 1 : 0.55;
      if (e < 4) return lit ? 0.85 : 0.3;
      if (e < 9) return 0.92 - (x + y - 40) / 330 + (((x + y) % 14 < 3 || (x - y + 156) % 14 < 3) ? -0.45 : 0.05);
      if (e < 11) return lit ? 0.1 : 0.95;
      return 0;
    }, 2);
    rect(27, 27, 103, 103, (x, y) => {
      const d = Math.hypot(x - 78, y - 78) / 72;
      return 0.5 - d * 0.62;
    }, 2);
    for (const [x, y] of [[21, 21], [135, 21], [21, 135], [135, 135]]) {
      poly([[x, y - 11], [x + 11, y], [x, y + 11], [x - 11, y]], GOLD, 2);
      ell(x, y, 4.5, 4.5, [0.05, 0.6], 1);
      dot(x - 2, y - 2, 2); dot(x - 1, y - 2, 2);
    }
  }
  function scroll(dy) {
    const P = (s, d) => { const p = at(s, d); return [p[0], p[1] + dy]; };
    for (const s of [-1, 1]) {
      const a = P(s * 34, 0), b = P(s * 47, 0);
      cap(a[0], a[1], b[0], b[1], 4, 4, [0.1, 0.75], 2);
      ell(b[0], b[1], 6, 6, GOLD, 2);
    }
    const uv = (x, y) => [(x - 78) * R2 - (y - 78 - dy) * R2, (x - 78) * R2 + (y - 78 - dy) * R2];
    // 紙の胴
    shape(22, 22, 134, 134, (x, y) => {
      const [s, d] = uv(x, y);
      return Math.abs(s) <= 36 && Math.abs(d) <= 18 ? clamp(Math.cos((d / 18 + 0.4) * 1.2)) : -1;
    }, (x, y, l) => {
      const s = Math.abs(uv(x, y)[0]);
      if (s > 30) return l * 0.9;
      if (s > 28) return 0.05;
      return 0.35 + l * 0.8;
    }, 2);
    // 封帯と封印
    shape(40, 40, 116, 116, (x, y) => {
      const [s, d] = uv(x, y);
      return Math.abs(s) <= 10 && Math.abs(d) <= 20 ? clamp(Math.cos((d / 20 + 0.4) * 1.2)) : -1;
    }, (x, y, l) => (Math.abs(uv(x, y)[0]) > 7 ? 0.9 : l * 0.5), 2);
    ell(78, 78 + dy, 7.5, 7.5, [0.4, 1.2], 2);
    path([[74, 78 + dy], [78, 74 + dy], [82, 78 + dy], [78, 82 + dy], [74, 78 + dy]], 0, 1);
  }
  // 枠の外周を一周する座標
  function rim(u) {
    u = ((u % 432) + 432) % 432;
    if (u < 108) return [24 + u, 19, 1, 0];
    if (u < 216) return [137, 24 + u - 108, 0, 1];
    if (u < 324) return [132 - (u - 216), 137, -1, 0];
    return [19, 132 - (u - 324), 0, -1];
  }
  Z = 0.96;
  function scene(f) {
    bake("frame", frame);
    // 魔力の輪
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + f * TAU / 384;
      const x = 78 + Math.cos(a) * 44, y = 78 + Math.sin(a) * 44;
      if (i % 2) { dot(x, y, 2); dot(x + 1, y, 2); }
      else ell(x, y, 1.8, 1.8, 1, 0);
    }
    scroll(Math.round(wave(f, 48) * 3));
    // 金縁を巡る魔力光
    for (const off of [0, 216]) {
      const pts = [];
      for (let k = 0; k < 56; k++) {
        const [x, y] = rim(f * 9 + off - k);
        ell(x, y, k < 8 ? 4 : k < 24 ? 3 : 2, k < 8 ? 4 : k < 24 ? 3 : 2, k < 30 || k % 4 < 2 ? 1 : 0, 0);
        if (!k) pts.push([x, y]);
      }
      spark(pts[0][0], pts[0][1], 6);
    }
    twinkle(f, 4, 104, 48, 9);
    twinkle(f, 24, 48, 108, 7);
    twinkle(f, 36, 50, 50, 5);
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
return gui_magic_scroll_slot_mono;
},
function(){
const veh_kayak_sail_trimaran_mono = (() => {
  // 左右に細い浮き胴と三角帆が付く三胴カヤック　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  function farHull(b) {
    seg(52, 101 + b, 56, 108 + b, 0.4, 4, 1);
    seg(108, 101 + b, 103, 108 + b, 0.4, 4, 1);
    poly([[29, 93 + b], [46, 89 + b], [105, 89 + b], [131, 93 + b], [112, 100 + b], [40, 100 + b]], [0.35, 0.95], 2);
  }
  Z = 0.92;
  function scene(f) {
    const b = Math.round(wave(f, 24) * 2);
    const puff = wave(f, 48) * 5;
    farHull(b);
    cap(72, 15 + b, 72, 108 + b, 2.4, 3, [0.1, 1], 1);
    // 主帆（赤白の縞）
    const lee = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      lee.push([75 + u * 48 + Math.sin(u * Math.PI) * (11 + puff), 19 + u * 69 + b]);
    }
    poly([[75, 19 + b]].concat(lee, [[75, 90 + b]]), (x, y) => {
      const band = Math.floor((y - b - 19 - (x - 75) * 0.14) / 13);
      const shade = Math.sin((x - 75) / (19 + puff)) * 0.16 - (x - 75) / 260;
      return band & 1 ? 0.98 + shade * 0.9 : 0.3 + shade;
    }, 2);
    path(curve([75, 21 + b], [93 + puff * 2, 50 + b], [117, 85 + b], 14), 0, 1);
    // 前帆
    poly([[68, 29 + b], [68, 90 + b], [27, 90 + b], [39 - puff, 68 + b], [52 - puff * 0.7, 50 + b]], (x, y) => {
      if (y - b > 77) return 0.3 + (x - 27) / 200;
      return 0.68 + (x - 27) / 110;
    }, 2);
    path(curve([66, 33 + b], [53 - puff, 62 + b], [32, 88 + b], 12), 0, 1);
    cap(71, 93 + b, 128, 93 + b, 2.2, 2.2, [0.1, 1], 1);
    // 旗
    const fl = wave(f, 12) * 3;
    poly([[71, 8 + b], [58, 9 + b + fl], [49, 13 + b - fl], [59, 16 + b + fl], [71, 18 + b]], [0.15, 0.55], 2);
    // こぎ手
    poly([[46, 88 + b], [62, 88 + b], [65, 111 + b], [43, 111 + b]], (x, y, l) => ((y - b) % 7 < 3 ? 0.1 : 0.4 + l * 0.6), 2);
    ell(54, 77 + b, 10, 10, [0.45, 1.15], 2);
    poly([[43, 74 + b], [46, 67 + b], [54, 63 + b], [63, 67 + b], [65, 72 + b], [43, 77 + b]], [0.05, 0.5], 1);
    seg(59, 76 + b, 59, 79 + b, 0, 2);
    seg(58, 83 + b, 62, 83 + b, 0, 1);
    cap(55, 93 + b, 70, 100 + b, 4.5, 3.5, [0.35, 1], 1);
    // 黄色の本体（明るい網点）
    poly([[13, 99 + b], [29, 106 + b], [103, 106 + b], [128, 103 + b], [145, 97 + b], [134, 112 + b], [115, 121 + b], [39, 121 + b], [21, 115 + b]], (x, y) => {
      const v = y - b;
      if (v < 109) return 1;
      if (v < 112) return 0.1;
      return 0.9 - (v - 112) * 0.065;
    }, 2);
    ell(60, 107 + b, 16, 2.4, 0.05, 0);
    seg(84, 107 + b, 99, 107 + b, 0, 3);
    for (const x of [36, 44]) ell(x, 116 + b, 2, 2, 1, 1);
    // 手前の腕木と浮き胴
    cap(45, 112 + b, 39, 126 + b, 2.6, 2.6, [0.1, 1], 1);
    cap(100, 112 + b, 107, 126 + b, 2.6, 2.6, [0.1, 1], 1);
    poly([[21, 126 + b], [34, 122 + b], [107, 122 + b], [136, 124 + b], [118, 134 + b], [36, 134 + b]], (x, y) => (y - b < 128 ? 1 : y - b < 131 ? 0.15 : 0.6), 2);
    // 水面
    const top = x => 137 + wave(x + f * 3.25, 13 * 3) * 2;
    shape(10, 133, 146, 147, (x, y) => (x >= 10 && x <= 146 && y >= top(x) ? 0.5 : -1), (x, y) => {
      if (y - top(x) < 2) return 1;
      return y % 4 < 2 && (x + f + (y >> 2) * 5) % 12 < 6 ? 1 : 0.1;
    }, 2);
    // 船首の白波
    for (let k = 0; k < 3; k++) {
      const a = (f + k * 8) % 24;
      const x = 141 - a * 1.6;
      if (a < 18) path(curve([x - 9 - a * 0.5, 137], [x, 126 + a * 0.4], [x + 5, 135], 8), 1, 3, 1);
    }
    twinkle(f, 10, 128, 33, 8);
    twinkle(f, 34, 27, 40, 6);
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
return veh_kayak_sail_trimaran_mono;
},
function(){
const med_ophthalmic_prism_bar_mono = (() => {
  // 斜視を測る階段状の透明プリズム棒　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const BX = i => 25 + i * 15, TOP = i => 78 - i * 9;
  function handle() {
    poly([[23, 105], [42, 105], [41, 130], [37, 138], [29, 138], [24, 130]], (x, y) => {
      const u = (x - 23) / 19;
      return u < 0.15 ? 0.45 : u < 0.35 ? 1 : u < 0.7 ? 0.55 : 0.15;
    }, 2);
    ell(32.5, 128, 4, 4, 0, 0);
    dot(31, 126, 2); dot(32, 126, 2);
    for (const y of [110, 114, 118]) seg(27, y, 38, y, 0, 1);
  }
  // 手前に厚みを持つ一段分
  function prism(i, on) {
    const x = BX(i), t = TOP(i), d = 8 + i;
    poly([[x, t], [x + d, t - d], [x + 15 + d, t - d], [x + 15, t]], on ? 1 : 0.82, 1);
    poly([[x + 15, t], [x + 15 + d, t - d], [x + 15 + d, 105 - d], [x + 15, 105]], on ? 0.6 : 0.28, 1);
    rect(x, t, 15, 106 - t, (px, py) => {
      const u = px - x, v = py - t;
      if (u < 2) return 1;
      const streak = (u * 2 + v + 200) % 46;
      if (streak < 4) return 1;
      if (on) return 0.92;
      return 0.86 - u * 0.022 - v * 0.0025;
    }, 1);
    seg(x + 3, 102, x + 12, t + 14, 1, 1);
    for (let k = 0; k <= i % 3; k++) ell(x + 4 + k * 3.6, 99, 1.2, 1.2, 0, 0);
  }
  Z = 0.94;
  function scene(f) {
    const lit = Math.floor(f / 8) % 6;
    // 入射する白い光
    seg(8, 119, 30, 97, 1, 7, 2);
    for (let i = 0; i < 4; i++) {
      const u = ((f * 1.5 + i * 8) % 32) / 32;
      ell(9 + u * 20, 118 - u * 20, 2, 2, 0, 0);
    }
    bake("handle", handle);
    for (let i = 0; i < 6; i++) prism(i, i === lit);
    seg(23, 106, 127, 106, 1, 4, 2);
    // 階段を抜ける虹色光線（線種の違う束）
    const reach = 26 + Math.min(100, ((f + 26) % 48) * 6);
    for (let c = 0; c < 5; c++) {
      const y = x => 96 - (x - 25) * 0.42 + c * (2.5 + (x - 25) * 0.085);
      const end = Math.min(reach, 120);
      for (let x = 25; x <= end; x++) {
        const Y = y(x), flow = (x - f * 2 + c * 5 + 192) % 24;
        const on = c % 3 === 0 ? 1 : c % 3 === 1 ? (flow % 6 < 3 ? 1 : 0) : (flow % 3 < 2 ? 1 : 0);
        dot(x, Y - 1, 1); dot(x, Y + 2, 1);
        dot(x, Y, on ? 2 : 1); dot(x, Y + 1, on ? 2 : 1);
        if (flow < 3) dot(x, Y - 1, 2);
      }
      if (reach > 122) {
        for (let x = 124; x <= Math.min(reach + 20, 147); x++) {
          if ((x - f * 2 + c * 3 + 96) % 8 < 5) seg(x, y(x) - 1, x, y(x), 1, 2, 1);
        }
      }
    }
    spark(BX(lit) + 9, TOP(lit) - 7, f % 8 < 2 || f % 8 > 5 ? 3 : 6);
    twinkle(f, 16, 40, 36, 9);
    twinkle(f, 32, 126, 126, 8);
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
return med_ophthalmic_prism_bar_mono;
},
function(){
const body_bird_hollow_bone_mono = (() => {
  // 格子柱が組まれた鳥の軽い中空骨　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const U = Math.SQRT1_2;
  // 骨の軸方向 s と幅方向 d（左下の関節から右上の切り口へ）
  const P = (s, d, b) => [30 + U * s + U * d, 122 - U * s + U * d + (b || 0)];
  const AS = (x, y, b) => (x - 30) * U - (y - 122 - b) * U;
  const AD = (x, y, b) => (x - 30) * U + (y - 122 - b) * U;
  Z = 0.95;
  // 光の強さごとに骨全体を描く
  function bone(add) {
    const b = 0, shine = v => v + add;
    // 下端の関節
    for (const [s, d, r] of [[0, -12, 16], [-2, 12, 14]]) {
      const [cx, cy] = P(s, d, b);
      ell(cx, cy, r, r, (x, y, l) => shine(0.2 + l * 0.9), 2);
    }
    // 骨幹
    const half = s => 22 + Math.max(0, 20 - s) * 0.45 + Math.max(0, s - 90) * 0.2;
    shape(8, 4, 150, 148, (x, y) => {
      const s = AS(x, y, b), d = AD(x, y, b);
      if (s < 2 || s > 112) return -1;
      const r = half(s);
      return Math.abs(d) <= r ? clamp(Math.cos((d / r + 0.45) * 1.25)) : -1;
    }, (x, y, l) => shine(0.18 + l * 0.9), 2);
    for (let i = 0; i < 26; i++) {
      const [x, y] = P(4 + hash(i, 1) * 24, -10 + hash(i, 2) * 26, b);
      dot(x, y, 1);
    }
    // 切り開いた内部と網目の支柱
    const wid = s => 15.5 - Math.max(0, 30 - s, s - 103) * 0.85;
    shape(30, 14, 132, 124, (x, y) => {
      const s = AS(x, y, b);
      return s >= 22 && s <= 112 && Math.abs(AD(x, y, b)) <= wid(s) ? 0.5 : -1;
    }, (x, y) => {
      const s = AS(x, y, b), d = AD(x, y, b), w = wid(s);
      // 支柱: 奥の細い格子と手前の太いジグザグ
      const zig = Math.abs((((s - 30) % 26) + 26) % 26 - 13) / 13 * 28 - 14;
      const df = d - zig;
      if (Math.abs(df) < 3.2) return shine(df < 0 ? 1 : 0.62);
      const post = Math.abs((((s - 30) % 13) + 13) % 13 - 6.5);
      if (post > 4.9) return shine(d < 0 ? 0.95 : 0.55);
      if (Math.abs(d) > w - 2) return 1;
      const k1 = (((s + d) % 9) + 9) % 9, k2 = (((s - d) % 9) + 9) % 9;
      if (k1 < 1.5 || k2 < 1.5) return 0.55;
      return d > 8 ? 0.15 : 0;
    }, 2);
    // 斜めの切り口
    const [ex, ey] = P(112, 0, b);
    const ES = (x, y) => (x - ex) * U - (y - ey) * U, ED = (x, y) => (x - ex) * U + (y - ey) * U;
    const rad = (s, d) => Math.sqrt(d * d / 702 + s * s / 169);
    shape(ex - 30, ey - 30, ex + 30, ey + 30, (x, y) => (rad(ES(x, y), ED(x, y)) <= 1 ? 0.5 : -1), (x, y) => {
      const s = ES(x, y), d = ED(x, y), q = rad(s, d);
      if (q > 0.7) {
        if (q < 0.76) return 0;
        return shine(d + s * 1.6 < 0 ? 1 : q > 0.9 ? 0.45 : 0.8);
      }
      const k1 = (((d + s * 2) % 10) + 10) % 10, k2 = (((d - s * 2) % 10) + 10) % 10;
      if (k1 < 2.4 || k2 < 2.4) return s < 0 ? 0.95 : 0.55;
      return 0;
    }, 2);
  }
  let bones;
  function scene(f) {
    if (!bones) {
      const prev = g;
      const layer = [0, 0.18, 0.45].map(add => { g = new Uint8Array(N); bone(add); return g; });
      g = prev;
      const at = [], s = [];
      for (let i = 0; i < N; i++) {
        if (!layer[0][i]) continue;
        at.push(i); s.push(AS(des(i % S), des((i / S) | 0), 0));
      }
      bones = { layer, at: Int32Array.from(at), s: Float32Array.from(s) };
    }
    const sweep = -40 + f * 5.2, dy = Math.round(wave(f, 48) * 2 * Z) * S;
    const { layer, at, s } = bones;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], q = Math.abs(s[k] - sweep);
      g[i + dy] = layer[q < 4 ? 2 : q < 9 ? 1 : 0][i];
    }
    twinkle(f, 6, 40, 38, 9);
    twinkle(f, 26, 118, 112, 8);
    twinkle(f, 38, 57, 23, 5);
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
return body_bird_hollow_bone_mono;
},
function(){
const play_alquerque_board_mono = (() => {
  // 斜め線と格子が並ぶ古盤アルケルク　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  // 盤上の格子点。奥を少し狭くする
  const node = (i, j) => {
    const y = 37 + j * 22 + j * j * 0.5;
    const w = 41 + j * 3;
    return [78 + (i - 2) * w / 2, y];
  };
  function board() {
    poly([[24, 20], [132, 20], [147, 134], [9, 134]], (x, y) => ((y + Math.round(Math.sin(x / 9) * 2)) % 6 === 0 ? 0.08 : 0.55 - (x + y) / 700), 2);
    poly([[9, 134], [147, 134], [147, 145], [9, 145]], (x, y) => (y < 136 ? 0.85 : x % 23 < 1 ? 0 : 0.22), 2);
    poly([[30, 26], [126, 26], [139, 128], [17, 128]], (x, y) => {
      const n = hash(x >> 1, y >> 1);
      return n > 0.985 ? 0.4 : 1.02 - ((x - 17) + (y - 26)) / 900;
    }, 2);
    const link = (a, b, c, d) => { const p = node(a, b), q = node(c, d); seg(p[0], p[1], q[0], q[1], 0, 1); };
    for (let k = 0; k < 5; k++) {
      const p = node(0, k), q = node(4, k);
      seg(p[0], p[1], q[0], q[1], 0, 2);
      link(k, 0, k, 4);
    }
    link(0, 0, 4, 4); link(4, 0, 0, 4);
    link(2, 0, 4, 2); link(4, 2, 2, 4); link(2, 4, 0, 2); link(0, 2, 2, 0);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const p = node(i, j); ell(p[0], p[1], 2, 2, 0, 0); }
    for (const [x, y] of [[13, 139], [143, 139]]) ell(x, y, 2, 2, 1, 1);
  }
  // 木駒。dark が真なら黒駒
  function piece(x, y, dark, lift, k) {
    const s = k === undefined ? 1 : k;
    if (lift > 1) ell(x, y + 2, 9 * s, 4 * s, (X, Y) => ((X + Y) & 1 ? 0 : null), 0);
    const Y = y - lift - 3;
    ell(x, Y + 4, 10.5 * s, 7 * s, dark ? [0.02, 0.35] : [0.3, 0.8], 2);
    ell(x, Y, 10.5 * s, 7 * s, dark ? [0.0, 0.3] : [0.75, 1.2], 1);
    ell(x, Y, 6.5 * s, 4 * s, dark ? 0.02 : 1, 0);
    path(curve([x - 6 * s, Y], [x, Y - 7 * s], [x + 6 * s, Y], 8), dark ? 0.9 : 0.35, 1);
  }
  const BLK = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1], [2, 1], [4, 1], [0, 2]];
  const WHT = [[4, 2], [0, 3], [2, 3], [4, 3], [0, 4], [1, 4], [2, 4], [3, 4], [4, 4]];
  Z = 0.96;
  function scene(f) {
    bake("board", board);
    const from = node(1, 3), mid = node(2, 2), to = node(3, 1);
    let u = 0, lift = 0;
    if (f >= 8 && f < 22) { u = (f - 8) / 14; lift = Math.sin(u * Math.PI) * 28; }
    else if (f >= 22 && f < 34) u = 1;
    else if (f >= 34 && f < 46) { u = 1 - (f - 34) / 12; lift = Math.sin(u * Math.PI) * 18; }
    for (let j = 0; j < 5; j++) {
      for (const [i, y] of BLK) if (y === j) { const p = node(i, j); piece(p[0], p[1], true, 0); }
      for (const [i, y] of WHT) if (y === j) { const p = node(i, j); piece(p[0], p[1], false, 0); }
      if (j === 2 && !(f >= 20 && f < 40)) piece(mid[0], mid[1], true, 0, f >= 40 && f < 45 ? (f - 39) / 6 : 1);
    }
    if (f >= 20 && f < 30) piece(mid[0] + (f - 20) * 3.5, mid[1] - (f - 20), true, Math.sin((f - 20) / 10 * Math.PI) * 22, 1 - (f - 20) / 13);
    piece(from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, false, lift);
    if (f >= 20 && f < 28) {
      const d = f - 20;
      for (const [a, b] of [[1, 0], [-1, 0], [0.7, 0.7], [-0.7, 0.7], [-0.7, -0.7]]) {
        seg(mid[0] + a * (7 + d * 2), mid[1] + b * (7 + d * 2), mid[0] + a * (11 + d * 2), mid[1] + b * (11 + d * 2), 1, 2, 1);
      }
    }
    twinkle(f, 21, to[0] + 14, to[1] - 14, 8);
    twinkle(f, 46, from[0] - 12, from[1] - 14, 7);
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
return play_alquerque_board_mono;
},
function(){
const appl_electric_bath_heater_bar_mono = (() => {
  // 浴槽の水を温め直す投げ込み湯沸かし棒　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const steel = (x0, w) => (x, y) => {
    const u = (x - x0) / w;
    return u < 0.25 ? 1 : u < 0.45 ? 0.6 : u < 0.62 ? 0.15 : u < 0.85 ? 0.8 : 0.3;
  };
  function cord(sw) {
    const p = curve([78, 25], [70, -2], [47, 14], 12).concat(curve([47, 14], [28 + sw, 28], [24 + sw, 50], 10), curve([24 + sw, 50], [22, 62], [21, 68], 5));
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 3, 3, [0, 0.4], 1);
  }
  function plug() {
    seg(17, 80, 17, 92, 0.9, 3, 2); seg(25, 80, 25, 92, 0.9, 3, 2);
    poly([[13, 67], [29, 67], [28, 82], [14, 82]], [0.5, 1.15], 2);
    seg(15, 76, 27, 76, 0, 1);
  }
  function grip() {
    poly([[64, 22], [96, 22], [104, 29], [101, 47], [108, 56], [103, 64], [57, 64], [52, 56], [59, 47], [56, 29]], (x, y) => {
      const u = (x - 52) / 56;
      return u < 0.14 ? 0.8 : u < 0.5 ? 1 : u < 0.68 ? 0.88 : u < 0.85 ? 0.6 : 0.35;
    }, 2);
    cap(71, 22, 89, 22, 3, 3, [0, 0.35], 2);
    seg(57, 56, 103, 56, 0, 2);
    seg(58, 60, 102, 60, 0.3, 3);
    for (const y of [31, 36, 41]) { seg(62, y, 69, y, 0, 2); seg(62, y + 2, 69, y + 2, 1, 1); }
    poly([[68, 63], [92, 63], [89, 72], [71, 72]], steel(68, 24), 2);
  }
  function tube() {
    const p = [[72, 72], [72, 122]].concat(curve([72, 122], [72, 134], [80, 134], 6), curve([80, 134], [88, 134], [88, 122], 6), [[88, 72]]);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 4.2, 4.2, [0.05, 0.55], i === 1 ? 2 : 1);
  }
  function cage() {
    for (const x of [59, 69, 80, 91, 101]) {
      const n = x === 59 || x === 101 ? 6 : 0;
      cap(x, 74 + n, x, 134 - n, 2, 2, [0.35, 1.25], 1);
    }
    for (const [y, w] of [[73, 21], [99, 27], [134, 23]]) {
      const p = curve([80 - w, y], [80, y + 11], [80 + w, y], 12);
      for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 2.8, 2.8, steel(80 - w, w * 2), 1);
    }
    ell(80, 143, 9, 3.4, [0.2, 0.9], 2);
  }
  function bubble(x, y, r) {
    ell(x, y, r, r, (X, Y) => (Math.hypot(X - x, Y - y) > r - 1.6 && X + Y > x + y + 1 ? 0.45 : 1), 1);
    if (r > 3) { dot(x - 2, y - 1, 1); dot(x - 1, y - 2, 1); }
  }
  Z = 0.93;
  function scene(f) {
    const sw = Math.round(wave(f, 48) * 2);
    for (let i = 0; i < 6; i++) {
      const a = (f + i * 8) % 48;
      bubble((i % 2 ? 108 : 53) + Math.sin(a / 5 + i) * 4, 134 - a * 2.1, 2.5 + (i % 3));
    }
    cord(sw);
    bake("plug", plug);
    tube();
    // 発熱管を上がる熱の筋
    for (let y = 74; y < 123; y++) if ((y + f * 2) % 12 < 4) { seg(70, y, 74, y, 1, 1); seg(86, y, 90, y, 1, 1); }
    bake("cage", cage);
    bake("grip", grip);
    // 赤い電源灯の明滅
    const on = wave(f, 24) > -0.3;
    ell(83, 38, 8, 8, 0.9, 2);
    ell(83, 38, 5.5, 5.5, on ? [0.35, 0.75] : [0, 0.3], 1);
    ell(81, 36, 1.8, 1.8, 1, 0);
    if (on) for (let i = 0; i < 6; i++) {
      const t = i * TAU / 6;
      seg(83 + Math.cos(t) * 11, 38 + Math.sin(t) * 11, 83 + Math.cos(t) * 14, 38 + Math.sin(t) * 14, 0, 2);
    }
    for (let i = 0; i < 9; i++) {
      const a = (f + i * 16 / 3) % 48;
      const side = i % 2 ? 1 : -1;
      const x = 80 + side * (30 + (i % 3) * 7 + a * 0.12) + Math.sin(a / 4 + i) * 3;
      bubble(x, 138 - a * 1.8, (a < 10 ? 2.5 : 3.5) + (i % 3));
    }
    twinkle(f, 14, 124, 30, 8);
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
return appl_electric_bath_heater_bar_mono;
},
function(){
const stat_arch_lever_binder_mono = (() => {
  // 金属のアーチ金具が開く厚手レバーファイル　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const cover = (x, y) => (hash(x, y) > 0.86 ? 0.55 : 0.14 + (hash(x >> 1, y >> 1) > 0.7 ? 0.08 : 0));
  function binder() {
    // 立ち上がる背表紙
    poly([[20, 34], [60, 14], [60, 93], [20, 122]], cover, 2);
    poly([[60, 14], [71, 19], [71, 95], [60, 93]], [0.02, 0.3], 2);
    path([[24, 37], [56, 21], [56, 90], [24, 114], [24, 37]], 0.75, 1);
    poly([[29, 48], [50, 38], [50, 62], [29, 74]], 1, 2);
    for (const k of [0, 6, 12]) seg(33, 54 + k, 46, 47.6 + k, 0.1, 2);
    ell(39, 98, 7, 8, [0.4, 1.1], 2);
    ell(39, 98, 3.6, 4.2, 0, 0);
    // 手前に開いた表紙
    poly([[20, 122], [71, 95], [142, 113], [91, 145]], cover, 2);
    poly([[20, 122], [91, 145], [91, 149], [20, 127]], [0.05, 0.35], 1);
    poly([[91, 145], [142, 113], [142, 118], [91, 149]], [0.3, 0.6], 1);
    path([[29, 121], [72, 99], [133, 114], [90, 140], [29, 121]], 0.75, 1);
    // 金具の台座
    poly([[55, 112], [87, 97], [116, 106], [84, 123]], [0.45, 1.05], 2);
    for (const [x, y] of [[62, 112], [109, 106]]) { ell(x, y, 3, 2.2, 0.9, 1); dot(x, y, 1); }
  }
  // 銀色のアーチ。開くほど上が右へ逃げる
  function arch(x, y, dx, dy, h, open) {
    const p = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, a = Math.PI * (1 - u);
      const top = Math.pow(Math.sin(a), 0.55);
      p.push([x + (1 + Math.cos(a)) / 2 * dx + top * open, y + (1 + Math.cos(a)) / 2 * dy - top * h]);
    }
    const gap = open > 1;
    for (let i = 1; i < p.length; i++) {
      if (gap && i === 13) continue;
      cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 3.6, 3.6, (X, Y, l) => (l > 0.62 ? 1 : l > 0.38 ? 0.55 : 0.12), 1);
    }
  }
  Z = 0.96;
  function scene(f) {
    bake("binder", binder);
    let k = 0;
    if (f >= 8 && f < 20) k = (f - 8) / 12;
    else if (f >= 20 && f < 32) k = 1;
    else if (f >= 32 && f < 40) k = 1 - (f - 32) / 8;
    const open = k * k * (3 - 2 * k) * 13;
    arch(63, 111, 27, -13, 52, open);
    arch(80, 117, 27, -13, 52, open);
    // 赤い押さえレバー
    const a = -1.45 + k * 1.05;
    const bx = 112, by = 108, tx = bx + Math.cos(a) * 29, ty = by + Math.sin(a) * 29;
    ell(bx, by, 7, 5, [0.4, 1.1], 2);
    cap(bx, by - 2, tx, ty, 3.6, 4.2, [0.05, 0.7], 2);
    cap(tx - Math.sin(a) * 6, ty + Math.cos(a) * 6, tx + Math.sin(a) * 6, ty - Math.cos(a) * 6, 4, 4, [0.1, 0.8], 2);
    seg(bx + Math.cos(a) * 8 - 1, by - 3 + Math.sin(a) * 8, tx - 2, ty - 1, 1, 1);
    ell(bx, by, 2.2, 2.2, 0, 0);
    if (f >= 19 && f < 26) {
      const d = f - 19;
      for (const [u, v] of [[-1, -0.5], [0.3, -1], [1, -0.7]]) seg(100 + u * (10 + d), 55 + v * (10 + d), 100 + u * (15 + d), 55 + v * (15 + d), 1, 2, 1);
    }
    twinkle(f, 0, 83, 55, 8);
    twinkle(f, 26, 124, 62, 6);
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
return stat_arch_lever_binder_mono;
},
function(){
const furn_milk_glass_pendant_lamp_mono = (() => {
  // ひだ模様の乳白硝子が灯る吊り下げ照明　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  function lamp(f) {
    const sw = wave(f, 48) * 0.075;
    const R = (x, y) => [78 + x * Math.cos(sw) + y * Math.sin(sw), 9 - x * Math.sin(sw) + y * Math.cos(sw)];
    const L = (x, y, x2, y2, tone, w, edge) => { const p = R(x, y), q = R(x2, y2); seg(p[0], p[1], q[0], q[1], tone, w, edge); };
    const P = (pts, tone, line) => poly(pts.map(p => R(p[0], p[1])), tone, line);
    // 真鍮のコード
    for (let y = 2; y < 40; y += 6) {
      const p = R(0, y + 1);
      ell(p[0], p[1], 2.4, 4, [0.2, 1.1], 1);
    }
    // 電球の光
    const glow = 1 + wave(f, 16) * 0.08;
    const c = R(0, 101);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.02 + i * 0.12) - sw;
      const r0 = 21 * glow, r1 = (i % 2 ? 30 : 37) * glow;
      seg(c[0] + Math.cos(a) * r0, c[1] + Math.sin(a) * r0, c[0] + Math.cos(a) * r1, c[1] + Math.sin(a) * r1, 1, 3, 1);
    }
    ell(c[0], c[1], 14, 15, (x, y) => {
      const d = Math.hypot(x - c[0], y - c[1]) / 15;
      return d < 0.55 ? 1 : 1.25 - d * 0.62;
    }, 2);
    path([R(-5, 96), R(-2, 104), R(0, 99), R(2, 104), R(5, 96)], 0, 1);
    // 口金
    P([[-7, 38], [7, 38], [10, 50], [-10, 50]], (x, y) => ((x - y * -sw) % 8 < 3 ? 1 : 0.35), 2);
    // ひだのある乳白笠
    const shade = [[-11, 49], [11, 49], [27, 54], [43, 66], [54, 80], [60, 93]];
    for (let i = 0; i < 6; i++) {
      const x = 50 - i * 20;
      shade.push([x + 4, 90], [x, 89], [x - 10, 99]);
    }
    shade.push([-60, 93], [-54, 80], [-43, 66], [-27, 54]);
    const cs = Math.cos(sw), sn = Math.sin(sw);
    P(shade, (x, y) => {
      const dx = (x - 78) * cs - (y - 9) * sn, dy = (x - 78) * sn + (y - 9) * cs;
      const half = 11 + Math.pow(clamp((dy - 49) / 46), 0.6) * 49;
      const u = dx / half;
      const rib = Math.abs(((Math.asin(clamp((u + 1) / 2) * 2 - 1) * 4.6 + 20) % 1) - 0.5);
      let t = 1.08 - Math.abs(u + 0.35) * 0.42;
      if (rib > 0.41) t -= 0.55;
      else if (rib < 0.1) t += 0.25;
      if (dy > 86) t += 0.12;
      return t;
    }, 2);
    L(-11, 52, 11, 52, 0, 2);
    path(curve(R(-47, 82), R(-36, 62), R(-13, 55), 10), 1, 3);
    for (let i = 0; i < 6; i++) { const x = 50 - i * 20; L(x + 1, 86, x - 7, 93, 0.3, 1); }
    // 引き紐の玉
    const q = R(31, 93);
    const t = [q[0] - wave(f, 24) * 3, q[1] + 30];
    for (let y = 3; y < 30; y += 4) ell(q[0] + (t[0] - q[0]) * y / 30, q[1] + y, 1.4, 1.4, 1, 1);
    ell(t[0], t[1], 4.5, 5.5, [0.15, 1.15], 2);
  }
  Z = 0.95;
  function scene(f) {
    lamp(f);
    twinkle(f, 4, 39, 56, 8);
    twinkle(f, 22, 122, 46, 6);
    twinkle(f, 35, 42, 128, 5);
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
return furn_milk_glass_pendant_lamp_mono;
},
function(){
const dev_digital_torque_wrench_mono = (() => {
  // 締め付け力を光で知らせる電子トルクレンチ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const U = Math.SQRT1_2;
  const AS = (x, y, a) => (x - 33) * Math.cos(a) + (y - 123) * Math.sin(a);
  const AD = (x, y, a) => -(x - 33) * Math.sin(a) + (y - 123) * Math.cos(a);
  function wrench(f) {
    const a = -Math.PI / 4 + (f < 30 ? Math.sin(Math.min(1, f / 24) * Math.PI / 2) * 0.09 : 0.09 * (1 - (f - 30) / 18));
    const c = Math.cos(a), n = Math.sin(a);
    const P = (s, d) => [33 + c * s - n * d, 123 + n * s + c * d];
    const bar = (s0, s1, r0, r1, tone, line) => {
      const p = P(s0, 0), q = P(s1, 0);
      cap(p[0], p[1], q[0], q[1], r0, r1, tone, line);
    };
    // 握り（滑り止め）
    bar(0, 34, 11, 11, (x, y, l) => {
      const s = AS(x, y, a), d = AD(x, y, a);
      return ((s + d + 200) % 6 < 2 || (s - d + 200) % 6 < 2) ? 0.05 + l * 0.2 : 0.2 + l * 0.6;
    }, 2);
    bar(36, 40, 11, 11, [0.3, 1.2], 2);
    bar(42, 106, 6.5, 6.5, (x, y) => {
      const d = AD(x, y, a);
      return d < -3 ? 0.85 : d < -0.5 ? 1 : d < 3 ? 0.55 : 0.2;
    }, 2);
    // 表示部
    const box = (s0, s1, w, tone, line) => poly([P(s0, -w), P(s1, -w), P(s1 + 3, -w + 3), P(s1 + 3, w - 3), P(s1, w), P(s0, w), P(s0 - 3, w - 3), P(s0 - 3, -w + 3)], tone, line);
    box(48, 92, 13, [0.15, 0.75], 2);
    const sq = (s0, s1, d0, d1, tone, line) => poly([P(s0, d0), P(s1, d0), P(s1, d1), P(s0, d1)], tone, line);
    sq(52, 74, -9, 2, 1, 2);
    // 波形と目盛り
    const lv = Math.min(1, f / 26);
    for (let i = 0; i < 9; i++) {
      const h = 1 + Math.min(7, i * lv);
      const p = P(55 + i * 2.1, 0), q = P(55 + i * 2.1, -h);
      seg(p[0], p[1], q[0], q[1], 0, 1);
    }
    // 順に点灯する LED
    const on = f < 4 ? 0 : f < 40 ? Math.min(5, Math.floor((f - 4) / 5) + 1) : (f % 4 < 2 ? 5 : 0);
    for (let i = 0; i < 5; i++) {
      const p = P(54 + i * 7.6, 7.5);
      ell(p[0], p[1], 3, 3, 0, 1);
      if (i < on) {
        ell(p[0], p[1], 2.4, 2.4, 1, 0);
        const q = P(54 + i * 7.6, 17), r = P(54 + i * 7.6, 21);
        seg(q[0], q[1], r[0], r[1], 1, 2, 1);
      } else dot(p[0] - 1, p[1] - 1, 2);
    }
    for (const s of [79, 84]) { const p = P(s, -3); ell(p[0], p[1], 2.2, 2.2, [0.5, 1.2], 1); }
    // ラチェット頭
    const h = P(120, 0);
    bar(100, 112, 7, 10, [0.15, 1], 2);
    ell(h[0], h[1], 20, 20, (x, y, l) => 0.12 + l * 1.05, 2);
    ell(h[0], h[1], 13.5, 13.5, 0.05, 0);
    ell(h[0], h[1], 11.5, 11.5, [0.25, 1], 0);
    const sa = a + 0.2 + (f < 30 ? f * 0.012 : 0.36 - (f - 30) * 0.02);
    const tri = [];
    for (let i = 0; i < 4; i++) tri.push([h[0] + Math.cos(sa + i * TAU / 4) * 8, h[1] + Math.sin(sa + i * TAU / 4) * 8]);
    poly(tri, 0.1, 1);
    seg(tri[2][0], tri[2][1], tri[3][0], tri[3][1], 1, 2);
    const e = P(2, 0);
    ell(e[0], e[1], 3, 3, 0, 1);
    return h;
  }
  Z = 0.93;
  function scene(f) {
    const h = wrench(f);
    if (f >= 26 && f < 38) {
      const d = (f - 26) % 6;
      for (const r of [27 + d * 1.5]) {
        for (let i = -3; i <= 3; i++) {
          const t = -2.35 + i * 0.16;
          const t2 = t + 0.11;
          seg(h[0] + Math.cos(t) * r, h[1] + Math.sin(t) * r, h[0] + Math.cos(t2) * r, h[1] + Math.sin(t2) * r, 1, 3, 1);
        }
      }
    }
    twinkle(f, 8, 104, 30, 7);
    twinkle(f, 28, 139, 57, 8);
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
return dev_digital_torque_wrench_mono;
},
function(){
const street_city_bottle_reverse_kiosk_mono = (() => {
  // 空き瓶を入れると音が鳴る街角の回収機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  function kiosk() {
    // 側面と天面
    poly([[96, 27], [114, 17], [114, 130], [96, 141]], [0.08, 0.45], 2);
    poly([[24, 27], [42, 17], [114, 17], [96, 27]], 0.85, 2);
    for (let y = 100; y < 122; y += 5) seg(100, y, 110, y - 6, 0, 2);
    poly([[24, 27], [96, 27], [96, 141], [24, 141]], (x, y) => 1.05 - (x - 24) / 420 - (y - 27) / 900, 2);
    rect(29, 32, 63, 27, 0.25, 2);
    // 循環マーク
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3 - 0.5;
      const p = [];
      for (let k = 0; k <= 7; k++) p.push([46 + Math.cos(a + k * 0.22) * 9, 45 + Math.sin(a + k * 0.22) * 9]);
      path(p, 1, 4, 1);
      const t = a + 1.58;
      poly([[46 + Math.cos(t) * 14, 45 + Math.sin(t) * 14], [46 + Math.cos(t) * 4, 45 + Math.sin(t) * 4], [46 + Math.cos(t + 0.55) * 9, 45 + Math.sin(t + 0.55) * 9]], 1, 1);
    }
    // 投入口
    ell(58, 86, 23, 23, [0.2, 1.15], 2);
    ell(58, 86, 17.5, 17.5, 0.55, 2);
    ell(58, 86, 14, 14, (x, y) => (Math.hypot(x - 62, y - 90) < 11 ? 0 : 0.12), 1);
    // 受取口
    rect(33, 117, 52, 17, 0.12, 2);
    rect(38, 121, 42, 5, 0, 1);
    for (let x = 42; x < 78; x += 6) seg(x, 129, x, 132, 1, 2);
    poly([[28, 141], [37, 141], [36, 147], [29, 147]], 0.2, 2);
    poly([[84, 141], [93, 141], [92, 147], [85, 147]], 0.2, 2);
  }
  function bottle(x, y, s) {
    const P = (u, v) => [x + u * s, y + v * s];
    // u が首の方向（左向きに差し込む）
    const p = P(-22, 0), q = P(-13, 0), r = P(-3, 0), t = P(20, 0);
    cap(p[0], p[1], q[0], q[1], 4 * s, 4 * s, [0.25, 0.9], 2);
    cap(q[0], q[1], r[0], r[1], 4.5 * s, 10 * s, [0.1, 0.8], 2);
    cap(r[0], r[1], t[0], t[1], 10 * s, 10 * s, [0.1, 0.8], 2);
    const c0 = P(-27, -5), c1 = P(-22, 5);
    rect(c0[0], c0[1], c1[0] - c0[0], c1[1] - c0[1], 1, 2);
    const l0 = P(0, -9), l1 = P(13, 10);
    rect(l0[0], l0[1], l1[0] - l0[0], l1[1] - l0[1], 0.92, 1);
    const a = P(-5, -6), b = P(18, -6);
    seg(a[0], a[1], b[0], b[1], 1, 2 * s);
    const m = P(6, 1);
    ell(m[0], m[1], 3.6 * s, 3.6 * s, 0.25, 1);
  }
  Z = 0.95;
  function scene(f) {
    bake("kiosk", kiosk);
    // 瓶が穴へ吸い込まれる
    if (f < 26) {
      const u = f < 8 ? 0 : Math.pow((f - 8) / 18, 2);
      const x = 121 - u * 58, s = 1 - u * 0.6;
      bottle(x, 86 + Math.round(wave(f, 16)) * (f < 8 ? 1 : 0), s);
    } else if (f >= 38) {
      bottle(121 + (47 - f) * 3, 86, 1);
    }
    // 吸い込みの輪
    if (f >= 24 && f < 34) {
      const r = 4 + (f - 24) * 2.4;
      for (let i = 0; i < 24; i += 2) {
        const a = i * TAU / 24, b = (i + 1) * TAU / 24;
        seg(58 + Math.cos(a) * r, 86 + Math.sin(a) * r, 58 + Math.cos(b) * r, 86 + Math.sin(b) * r, 1, 2);
      }
    }
    // 完了ランプ
    const lit = f >= 26 && f < 42;
    ell(78, 45, 10, 10, [0.3, 1], 2);
    ell(78, 45, 7, 7, lit ? 1 : [0, 0.35], 1);
    if (lit) {
      path([[74, 45], [77, 48], [83, 42]], 0, 2);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + (f % 8 < 4 ? 0 : 0.39);
        seg(78 + Math.cos(a) * 13, 45 + Math.sin(a) * 13, 78 + Math.cos(a) * 17, 45 + Math.sin(a) * 17, 1, 2, 1);
      }
    } else ell(75, 42, 2, 2, 1, 0);
    // 音の印
    if (f >= 28 && f < 40) {
      const y = 45 - (f - 28) * 1.6;
      ell(128, y, 4.5, 3.4, 0, 2);
      seg(132, y, 132, y - 14, 0, 2);
      seg(132, y - 14, 138, y - 9, 0, 3);
    }
    twinkle(f, 30, 92, 62, 7);
    twinkle(f, 4, 34, 68, 5);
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
return street_city_bottle_reverse_kiosk_mono;
}
]);
