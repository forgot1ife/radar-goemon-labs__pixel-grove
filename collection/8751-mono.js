window.pixelBatch("8751-mono",[
function(){
const med_moxa_roller_rod_mono = (() => {
  // 温灸を転がして当てる真鍮の棒灸器　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tone は黒の濃さ 0(白)〜1(黒)、または (x, y) => 濃さ
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗る画素に黒い輪郭（太さ lw）を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 形を塗り、外側に太さ line の黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function area(x0, y0, x1, y1, test, tone, line) {
    const clip = line === "in", lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    const clip = line === "in", idx = [], val = [];
    let b = 999, d = -999;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x < xs[k + 1] && x < S - 1; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line);
  }
  // 太さ w の折れ線
  function path(p, w, tone, line) {
    const h = w / 2, clip = line === "in", idx = [], val = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          const t = cl(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
          const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
          if (ex * ex + ey * ey <= h * h + 0.15) { idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1; }
        }
      }
    }
    commit(idx, val, clip || line === undefined ? 0 : line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line) => path([[x0, y0], [x1, y1]], w, tone, line);
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - x1 + r), dy = Math.max(y + r - py, 0, py - y1 + r);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, tone, line);
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 球の陰影（左上から光）。base=明部の濃さ、k=影の強さ
  const ball = (cx, cy, rx, ry, base, k) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return cl(base + k * (1 - cl(-0.45 * u - 0.55 * v + 0.75 * z)) - 0.06);
  };
  // 円筒の陰影。tubeX は縦向き円筒（左右で変化）、tubeY は横向き円筒（上下で変化）
  const tubeX = (x0, x1, base, k) => x => {
    const u = (x - x0) / (x1 - x0);
    return u > 0.14 && u < 0.32 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.26) * 1.4), 1.5));
  };
  const tubeY = (y0, y1, base, k) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return u > 0.14 && u < 0.3 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.24) * 1.35), 1.5));
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 斜線などのハッチング。(x*a + y*b) を gap で割った余りが w 未満なら黒
  const hatch = (gap, a, b, w, under) => (x, y) =>
    ((((x * a + y * b) % gap) + gap) % gap < w ? 1 : typeof under === "function" ? under(x, y) : under || 0);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { dot(x + a, y - 1, 2); dot(x + a, y + 1, 2); }
  }
  // 周期 48 の中で at から 12 コマだけ光る
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  // 木柄（右上）＋二股の金具＋通気穴の回る真鍮円筒＋白煙
  function handle() {
    cap(110, 72, 138, 24, 8, 9.5, (x, y) => cl(0.5 + ((x - 124) * 0.86 + (y - 48) * 0.5) * 0.055), 2);
    path([[111, 66], [131, 31]], 2, hatch(9, 1, 2, 6));
    path([[107, 68], [127, 33]], 2, 0);
    ell(138.5, 23.5, 7, 4.5, 0.2, 2, 0.52);
    path([[92, 76], [108, 73], [113, 70]], 6, 0.25, 2);
    path([[108, 74], [109, 101], [94, 105]], 6, 0.3, 2);
    cap(107, 74, 114, 64, 6.5, 6.5, hatch(4, 1, 2, 2), 2);
  }
  function body() {
    rr(20, 72, 76, 58, 7, tubeY(72, 129, 0.12, 0.72), 3);
    ell(96, 101, 9, 29, grad(90, 75, 104, 128, 0.15, 0.75), 2);
    ell(96, 101, 5, 19, 0, 1.5);
    ell(96, 101, 2.5, 7, 1, 0);
    for (const x of [25, 87]) {
      seg(x, 73, x, 129, 5, tubeY(72, 129, 0.5, 0.5), 1.5);
      seg(x - 1, 79, x - 1, 89, 1, 0);
    }
  }
  function scene(f, t, p) {
    bake("handle", handle);
    bake("body", body);
    // 円筒の回転：穴の列が下へ流れる
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + t * Math.PI / 2, c = Math.cos(a);
      if (c < 0.22) continue;
      const y = 101 + Math.sin(a) * 26;
      const shift = k % 2 ? 0 : 0;
      for (let i = 0; i < 4; i++) {
        const x = 36 + i * 13 + shift;
        ell(x, y, 3.6, 3.6 * c, 1, 0);
        seg(x - 2, y + 3.6 * c + 1, x + 2, y + 3.6 * c + 1, 1, 0);
      }
    }
    seg(31, 83, 80, 83, 2, 0, "in");
    // 白煙二筋
    for (const [x0, len, ph, w] of [[46, 54, 0, 5], [68, 40, 2.4, 3.6]]) {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        pts.push([x0 + Math.sin(u * 7 - p * 2 + ph) * (2 + u * 9) + u * 3, 66 - u * len]);
      }
      for (let i = 0; i < 18; i += 6) {
        const sub = pts.slice(i, i + 6);
        path(sub, w * (1 - i / 30), 0, 2);
      }
    }
    twinkle(f, 4, 33, 92, 6);
    twinkle(f, 28, 137, 46, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_moxa_roller_rod_mono;
},
function(){
const body_snake_heat_pit_mono = (() => {
  // 熱を感じ取る蛇の頬の赤外感知孔　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tone は黒の濃さ 0(白)〜1(黒)、または (x, y) => 濃さ
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗る画素に黒い輪郭（太さ lw）を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 形を塗り、外側に太さ line の黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function area(x0, y0, x1, y1, test, tone, line) {
    const clip = line === "in", lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    const clip = line === "in", idx = [], val = [];
    let b = 999, d = -999;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x < xs[k + 1] && x < S - 1; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line);
  }
  // 太さ w の折れ線
  function path(p, w, tone, line) {
    const h = w / 2, clip = line === "in", idx = [], val = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          const t = cl(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
          const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
          if (ex * ex + ey * ey <= h * h + 0.15) { idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1; }
        }
      }
    }
    commit(idx, val, clip || line === undefined ? 0 : line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line) => path([[x0, y0], [x1, y1]], w, tone, line);
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - x1 + r), dy = Math.max(y + r - py, 0, py - y1 + r);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, tone, line);
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 球の陰影（左上から光）。base=明部の濃さ、k=影の強さ
  const ball = (cx, cy, rx, ry, base, k) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return cl(base + k * (1 - cl(-0.45 * u - 0.55 * v + 0.75 * z)) - 0.06);
  };
  // 円筒の陰影。tubeX は縦向き円筒（左右で変化）、tubeY は横向き円筒（上下で変化）
  const tubeX = (x0, x1, base, k) => x => {
    const u = (x - x0) / (x1 - x0);
    return u > 0.14 && u < 0.32 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.26) * 1.4), 1.5));
  };
  const tubeY = (y0, y1, base, k) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return u > 0.14 && u < 0.3 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.24) * 1.35), 1.5));
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 斜線などのハッチング。(x*a + y*b) を gap で割った余りが w 未満なら黒
  const hatch = (gap, a, b, w, under) => (x, y) =>
    ((((x * a + y * b) % gap) + gap) % gap < w ? 1 : typeof under === "function" ? under(x, y) : under || 0);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { dot(x + a, y - 1, 2); dot(x + a, y + 1, 2); }
  }
  // 周期 48 の中で at から 12 コマだけ光る
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  // 左向きの蛇の横顔。鱗、縦長の瞳、赤外感知の窪みと熱の波
  const HEAD = bez([37, 71], [40, 48], [62, 40], [78, 34], 8)
    .concat(bez([78, 34], [100, 22], [130, 34], [137, 56], 10))
    .concat(bez([137, 56], [145, 82], [138, 112], [147, 146], 10))
    .concat([[92, 146]])
    .concat(bez([92, 146], [96, 126], [88, 114], [70, 108], 8))
    .concat(bez([70, 108], [52, 103], [36, 94], [37, 71], 8));
  function scales(x, y) {
    const row = Math.floor(y / 8), ox = (row & 1) * 5;
    const u = ((x + ox) % 10 + 10) % 10 - 4.5, v = y - row * 8;
    const edge = v > 7 - u * u * 0.22;
    const light = cl(((x - 58) * 0.55 + (y - 40) * 0.8) / 105);
    if (edge) return 1;
    if (v < 2.5 && Math.abs(u) < 3) return Math.max(0, light - 0.3);
    return 0.18 + light * 0.68;
  }
  function snake() {
    poly(HEAD, scales, 3);
    // 下あごと腹の明るい鱗板
    const jaw = bez([38, 82], [58, 92], [80, 90], [106, 84], 10)
      .concat(bez([106, 84], [96, 98], [112, 116], [111, 145], 8))
      .concat([[93, 145]])
      .concat(bez([93, 145], [96, 126], [88, 114], [70, 108], 8))
      .concat(bez([70, 108], [52, 103], [41, 95], [38, 82], 8));
    poly(jaw, (x, y) => cl((y - 94) / 90 + (x - 80) / 260), 2);
    for (const [a, b, c, d] of [[72, 109, 97, 100], [85, 114, 105, 107], [91, 123, 108, 118], [95, 133, 111, 130]]) {
      seg(a, b, c, d, 1.6, 1);
    }
    // 口の線と唇板
    path(bez([37, 77], [58, 89], [84, 88], [110, 79], 20), 3.4, 1);
    path(bez([40, 73], [60, 84], [84, 83], [106, 74], 20), 1.4, 0);
    // 鼻孔
    ell(46, 64, 3.6, 2.8, 1, 1.5, -0.4);
    dot(45, 62, 2); dot(46, 62, 2);
    // 目の上の大きな鱗
    path(bez([64, 46], [78, 36], [94, 37], [104, 47], 14), 4, 0.2, 2);
  }
  function scene(f, t, p) {
    bake("snake", snake);
    const beat = 0.5 + 0.5 * Math.sin(p * 2);
    // 目
    ell(83, 56, 14, 12, 0, 3);
    ell(83, 56, 11.5, 10, ball(83, 56, 12, 10, 0.05, 0.6), 1);
    ell(83, 56, 2.6 + Math.sin(p) * 0.8, 10, 1, 0);
    ell(79, 51, 3, 2.6, 0, 0);
    // 熱感知の窪み（脈打つ）
    ell(59, 70, 9 + beat, 7.5 + beat, 0, 2, -0.3);
    ell(59.5, 70.5, 6 + beat * 1.5, 4.5 + beat * 1.3, 1, 0, -0.3);
    ell(59.5, 70.5, 1 + beat * 2.4, 1 + beat * 1.6, ball(59, 70, 4, 3, 0.1, 0.5), 0, -0.3);
    // 唇に並ぶ小さな窪み
    for (let i = 0; i < 4; i++) {
      const on = (f + i * 4) % 24 < 8;
      ell(54 + i * 11, 77 + [1, 3, 3, 1][i], on ? 3.4 : 2.6, on ? 3 : 2.4, 1, 1.5);
      if (on) dot(54 + i * 11, 77 + [1, 3, 3, 1][i], 2);
    }
    // 舌
    const flick = Math.max(0, Math.sin(p - 0.4));
    if (flick > 0.1) {
      const x = 38 - 17 * flick, y = 88 + Math.sin(p * 4) * 3;
      path([[42, 82], [34, 88], [x, y]], 3, 1, 1);
      path([[x, y], [x - 7, y - 5]], 2.4, 1, 1);
      path([[x, y], [x - 6, y + 6]], 2.4, 1, 1);
    }
    // 窪みへ寄ってくる熱の波
    for (let i = 0; i < 2; i++) {
      const u = (t * 2 + i / 2) % 1, r = 43 - u * 19, a = [];
      for (let k = -5; k <= 5; k++) {
        const th = Math.PI + 0.12 + k * 0.085;
        const rr2 = r + (k & 1 ? 2 : -1);
        a.push([59 + Math.cos(th) * rr2, 70 + Math.sin(th) * rr2]);
      }
      if (u > 0.04 && u < 0.92) path(a, 1.6 + u * 1.8, 1);
    }
    twinkle(f, 16, 118, 46, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_snake_heat_pit_mono;
},
function(){
const play_pentomino_frame_mono = (() => {
  // 十二色の五連マス片を詰めるパズル枠　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tone は黒の濃さ 0(白)〜1(黒)、または (x, y) => 濃さ
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗る画素に黒い輪郭（太さ lw）を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 形を塗り、外側に太さ line の黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function area(x0, y0, x1, y1, test, tone, line) {
    const clip = line === "in", lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    const clip = line === "in", idx = [], val = [];
    let b = 999, d = -999;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x < xs[k + 1] && x < S - 1; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line);
  }
  // 太さ w の折れ線
  function path(p, w, tone, line) {
    const h = w / 2, clip = line === "in", idx = [], val = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          const t = cl(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
          const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
          if (ex * ex + ey * ey <= h * h + 0.15) { idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1; }
        }
      }
    }
    commit(idx, val, clip || line === undefined ? 0 : line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line) => path([[x0, y0], [x1, y1]], w, tone, line);
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - x1 + r), dy = Math.max(y + r - py, 0, py - y1 + r);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, tone, line);
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 球の陰影（左上から光）。base=明部の濃さ、k=影の強さ
  const ball = (cx, cy, rx, ry, base, k) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return cl(base + k * (1 - cl(-0.45 * u - 0.55 * v + 0.75 * z)) - 0.06);
  };
  // 円筒の陰影。tubeX は縦向き円筒（左右で変化）、tubeY は横向き円筒（上下で変化）
  const tubeX = (x0, x1, base, k) => x => {
    const u = (x - x0) / (x1 - x0);
    return u > 0.14 && u < 0.32 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.26) * 1.4), 1.5));
  };
  const tubeY = (y0, y1, base, k) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return u > 0.14 && u < 0.3 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.24) * 1.35), 1.5));
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 斜線などのハッチング。(x*a + y*b) を gap で割った余りが w 未満なら黒
  const hatch = (gap, a, b, w, under) => (x, y) =>
    ((((x * a + y * b) % gap) + gap) % gap < w ? 1 : typeof under === "function" ? under(x, y) : under || 0);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { dot(x + a, y - 1, 2); dot(x + a, y + 1, 2); }
  }
  // 周期 48 の中で at から 12 コマだけ光る
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  // 12種の五連マス片（6×10の完全敷き詰め）と、降りてくるL字片
  const GRID = ["FIIIIILVVV","FFFLLLLZZV","YFNNNUUUZV","YNNWTUXUZZ","YYWWTXXXPP","YWWTTTXPPP"];
  const PX = 18, PY = 56, C = 12;
  const TEX = {
    F: hatch(5, 1, 1, 2), I: 0, L: (x, y) => (x % 4 === 1 && y % 4 === 1 ? 1 : 0), N: (x, y) => ((x % 4 < 2) === (y % 4 < 2) ? 1 : 0),
    P: hatch(5, 0, 1, 2), T: 1, U: 0.25, V: hatch(5, 1, -1, 2), W: 0.62,
    X: (x, y) => (x % 6 < 3 && y % 6 < 3 ? 1 : 0), Y: hatch(4, 1, 0, 2), Z: 0.82
  };
  function piece(ch, ox, oy) {
    const cells = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) if (GRID[r][c] === ch) cells.push([c, r]);
    const has = (c, r) => GRID[r] && GRID[r][c] === ch;
    for (const [c, r] of cells) rr(ox + c * C, oy + r * C, C, C, 0, TEX[ch], 0);
    for (const [c, r] of cells) {
      const x = ox + c * C, y = oy + r * C;
      const u = !has(c, r - 1), d = !has(c, r + 1), l = !has(c - 1, r), rt = !has(c + 1, r);
      if (u) { seg(x, y, x + 11, y, 1, 1); seg(x + 1, y + 1, x + 10, y + 1, 1, 0); seg(x + 1, y + 2, x + 10, y + 2, 1, 0); }
      if (l) { seg(x, y, x, y + 11, 1, 1); seg(x + 1, y + 1, x + 1, y + 10, 1, 0); }
      if (d) { seg(x, y + 11, x + 11, y + 11, 1.6, 1); }
      if (rt) { seg(x + 11, y, x + 11, y + 11, 1.6, 1); }
    }
  }
  function tray() {
    const wood = (x, y) => (Math.sin((y + Math.sin(x * 0.07) * 4) * 1.15) > 0.72 ? 1 : 0.42);
    rr(11, 50, 134, 94, 7, hatch(5, 1, 0, 1, 0.78), 3);
    rr(11, 47, 134, 89, 7, wood, 2);
    rr(14, 51, 128, 82, 3, 0.12, 1);
    rr(PX - 1, PY - 1, 122, 74, 1, 0.88, 1.5);
    for (const ch of "FINPTUVWXYZ") piece(ch, PX, PY);
    seg(16, 49, 138, 49, 1.6, 0);
  }
  function lpiece() {
    piece("L", PX, PY);
  }
  function scene(f) {
    bake("tray", tray);
    const e = v => v * v * (3 - 2 * v);
    const lift = f < 20 ? 1 - e(f / 20) : f < 34 ? 0 : e((f - 34) / 14);
    const h = Math.round(lift * 40);
    if (h > 2) {
      // 降りる位置の窪みに落ちる影
      for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) if (GRID[r][c] === "L") rr(PX + c * C + 2, PY + r * C + 2, 9, 9, 2, 1, 0);
      bake("lp", lpiece, Math.round(lift * -6), -h);
    } else {
      bake("lp", lpiece, 0, -h);
    }
    if (f >= 20 && f < 30) {
      const r = 7 - Math.abs(f - 24);
      for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) {
        if (GRID[y][x] === "L" && (x + y) % 2 === 0) spark(PX + x * C + 6, PY + y * C + 6, r);
      }
    }
    twinkle(f, 2, 24, 26, 8);
    twinkle(f, 26, 130, 34, 6);
    twinkle(f, 38, 46, 36, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_pentomino_frame_mono;
},
function(){
const appl_electric_baby_swing_mono = (() => {
  // 赤ちゃんの揺りかごを自動で揺らす電動バウンサー　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tone は黒の濃さ 0(白)〜1(黒)、または (x, y) => 濃さ
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗る画素に黒い輪郭（太さ lw）を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 形を塗り、外側に太さ line の黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function area(x0, y0, x1, y1, test, tone, line) {
    const clip = line === "in", lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    const clip = line === "in", idx = [], val = [];
    let b = 999, d = -999;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x < xs[k + 1] && x < S - 1; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line);
  }
  // 太さ w の折れ線
  function path(p, w, tone, line) {
    const h = w / 2, clip = line === "in", idx = [], val = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          const t = cl(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
          const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
          if (ex * ex + ey * ey <= h * h + 0.15) { idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1; }
        }
      }
    }
    commit(idx, val, clip || line === undefined ? 0 : line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line) => path([[x0, y0], [x1, y1]], w, tone, line);
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - x1 + r), dy = Math.max(y + r - py, 0, py - y1 + r);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, tone, line);
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 球の陰影（左上から光）。base=明部の濃さ、k=影の強さ
  const ball = (cx, cy, rx, ry, base, k) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return cl(base + k * (1 - cl(-0.45 * u - 0.55 * v + 0.75 * z)) - 0.06);
  };
  // 円筒の陰影。tubeX は縦向き円筒（左右で変化）、tubeY は横向き円筒（上下で変化）
  const tubeX = (x0, x1, base, k) => x => {
    const u = (x - x0) / (x1 - x0);
    return u > 0.14 && u < 0.32 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.26) * 1.4), 1.5));
  };
  const tubeY = (y0, y1, base, k) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return u > 0.14 && u < 0.3 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.24) * 1.35), 1.5));
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 斜線などのハッチング。(x*a + y*b) を gap で割った余りが w 未満なら黒
  const hatch = (gap, a, b, w, under) => (x, y) =>
    ((((x * a + y * b) % gap) + gap) % gap < w ? 1 : typeof under === "function" ? under(x, y) : under || 0);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { dot(x + a, y - 1, 2); dot(x + a, y + 1, 2); }
  }
  // 周期 48 の中で at から 12 コマだけ光る
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  // 白い弧フレーム＋吊り下げた布シート＋操作ダイヤル付き土台
  function frameArc() {
    const a = bez([21, 134], [10, 11], [62, 15], [78, 15], 20).concat(bez([78, 12], [94, 15], [146, 11], [135, 134], 20));
    path(a, 9, 0, 2.5);
    path(a.map(q => [q[0] + (q[0] < 78 ? 2 : -2), q[1] + 1.5]), 2.4, 0.5, "in");
  }
  function baseUnit() {
    poly(bez([16, 144], [20, 126], [40, 124], [78, 124], 12).concat(bez([78, 124], [116, 124], [136, 126], [140, 144], 12)), (x, y) => cl((y - 130) / 26 + (x - 70) / 260), 3);
    seg(20, 139, 136, 139, 2, 1);
    ell(78, 133, 12, 10, 0, 2);
    ell(78, 133, 9, 7.5, ball(78, 133, 9, 8, 0.15, 0.75), 1);
    for (const x of [46, 57, 99, 110]) ell(x, 134, 3, 2.4, x < 60 ? 0.6 : 0, 1.5);
  }
  function scene(f, t, p) {
    bake("arc", frameArc);
    bake("base", baseUnit);
    const a = Math.sin(p) * 0.19, ca = Math.cos(a), sa = Math.sin(a);
    const R = (x, y) => [78 + (x - 78) * ca - (y - 20) * sa, 20 + (x - 78) * sa + (y - 20) * ca];
    const Rs = l => l.map(q => R(q[0], q[1]));
    // 吊り紐
    for (const x of [46, 110]) {
      path([R(78, 22), R(x, 76)], 4, 0.55, 1.5);
    }
    // おもちゃの星
    const m = R(78 + Math.sin(p - 1) * 4, 48);
    path([R(78, 22), m], 1.6, 1);
    const star = [];
    for (let i = 0; i < 10; i++) {
      const th = -Math.PI / 2 + i * Math.PI / 5 + Math.sin(p) * 0.3, r = i % 2 ? 5 : 11;
      star.push([m[0] + Math.cos(th) * r, m[1] + Math.sin(th) * r]);
    }
    poly(star, 0.12, 2);
    // 布シート
    const seat = bez([34, 66], [38, 96], [56, 112], [82, 112], 12)
      .concat(bez([82, 112], [106, 112], [122, 98], [126, 72], 10))
      .concat(bez([126, 72], [118, 68], [112, 76], [106, 84], 6))
      .concat(bez([106, 84], [88, 96], [62, 92], [46, 68], 10));
    const c = R(80, 100);
    poly(Rs(seat), ball(c[0] - 8, c[1] - 24, 58, 40, 0.12, 0.85), 3);
    path(Rs(bez([40, 70], [58, 98], [96, 106], [121, 77], 18)), 1.6, 1);
    path(Rs(bez([39, 76], [56, 106], [98, 114], [121, 84], 18)), 1.2, hatch(5, 1, 0, 3));
    // 頭あてのまくら
    const q = R(48, 76);
    ell(q[0], q[1], 13, 10, ball(q[0], q[1], 13, 10, 0, 0.6), 2, a + 0.6);
    // 吊り元
    ell(78, 20, 7, 7, ball(78, 20, 7, 7, 0.05, 0.8), 2);
    dot(78, 20, 1);
    // ゆれの線
    const s = Math.sin(p), off = Math.abs(s) > 0.55;
    if (off) {
      const x = s > 0 ? 26 : 128;
      for (let i = 0; i < 3; i++) path([[x - 2, 82 + i * 10], [x + 3, 85 + i * 10]], 2, 1, 1);
    }
    twinkle(f, 6, 112, 46, 6);
    twinkle(f, 30, 40, 40, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return appl_electric_baby_swing_mono;
},
function(){
const stat_paper_clips_chain_mono = (() => {
  // 色とりどりのゼムクリップが連なる鎖　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tone は黒の濃さ 0(白)〜1(黒)、または (x, y) => 濃さ
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗る画素に黒い輪郭（太さ lw）を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 形を塗り、外側に太さ line の黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function area(x0, y0, x1, y1, test, tone, line) {
    const clip = line === "in", lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    const clip = line === "in", idx = [], val = [];
    let b = 999, d = -999;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x < xs[k + 1] && x < S - 1; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line);
  }
  // 太さ w の折れ線
  function path(p, w, tone, line) {
    const h = w / 2, clip = line === "in", idx = [], val = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          const t = cl(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
          const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
          if (ex * ex + ey * ey <= h * h + 0.15) { idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1; }
        }
      }
    }
    commit(idx, val, clip || line === undefined ? 0 : line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line) => path([[x0, y0], [x1, y1]], w, tone, line);
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - x1 + r), dy = Math.max(y + r - py, 0, py - y1 + r);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, tone, line);
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 球の陰影（左上から光）。base=明部の濃さ、k=影の強さ
  const ball = (cx, cy, rx, ry, base, k) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return cl(base + k * (1 - cl(-0.45 * u - 0.55 * v + 0.75 * z)) - 0.06);
  };
  // 円筒の陰影。tubeX は縦向き円筒（左右で変化）、tubeY は横向き円筒（上下で変化）
  const tubeX = (x0, x1, base, k) => x => {
    const u = (x - x0) / (x1 - x0);
    return u > 0.14 && u < 0.32 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.26) * 1.4), 1.5));
  };
  const tubeY = (y0, y1, base, k) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return u > 0.14 && u < 0.3 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.24) * 1.35), 1.5));
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 斜線などのハッチング。(x*a + y*b) を gap で割った余りが w 未満なら黒
  const hatch = (gap, a, b, w, under) => (x, y) =>
    ((((x * a + y * b) % gap) + gap) % gap < w ? 1 : typeof under === "function" ? under(x, y) : under || 0);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { dot(x + a, y - 1, 2); dot(x + a, y + 1, 2); }
  }
  // 周期 48 の中で at から 12 コマだけ光る
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  // 五色のクリップ（模様で色分け）が振り子のように揺れる鎖
  const WIRE = [[-4, 12], [-4, 26]]
    .concat(bez([-4, 26], [-4, 33], [6, 33], [6, 26], 8))
    .concat([[6, 8]])
    .concat(bez([6, 8], [6, -1], [-10, -1], [-10, 8], 10))
    .concat([[-10, 30]])
    .concat(bez([-10, 30], [-10, 43], [13, 43], [13, 30], 12))
    .concat([[13, 12]]);
  const COAT = [0, 0.5, 0.2, 1, 0.75];
  function scene(f, t, p) {
    // 画びょう
    let x = 78, y = 20;
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = Math.sin(p - i * 0.55) * (0.07 + i * 0.035) + (i % 2 ? -0.42 : 0.42);
      const ca = Math.cos(a), sa = Math.sin(a), wx = i % 2 ? 1.4 : 1.55, sy = 0.68;
      const sx = i % 2 ? -wx : wx;
      const R = q => [x + q[0] * sx * ca - q[1] * sy * sa, y + q[0] * sx * sa + q[1] * sy * ca];
      pts.push({ w: WIRE.map(R), i });
      const n = R([1, 36]);
      x = n[0]; y = n[1];
    }
    for (const c of pts) {
      path(c.w, 5, COAT[c.i], 1.8);
      path(c.w.map(q => [q[0] - 1, q[1] - 1]), 1.2, c.i > 2 ? 0 : c.i ? 0 : 0.5, "in");
    }
    ell(78, 17, 8, 7, ball(78, 17, 8, 7, 0.1, 0.9), 2);
    ell(75.5, 14.5, 2, 1.6, 0, 0);
    twinkle(f, 0, 44, 40, 7);
    twinkle(f, 16, 114, 70, 6);
    twinkle(f, 32, 46, 112, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_paper_clips_chain_mono;
},
function(){
const furn_cobbler_bench_table_mono = (() => {
  // 道具窪みが付いた古風な靴職人のベンチ机　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tone は黒の濃さ 0(白)〜1(黒)、または (x, y) => 濃さ
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗る画素に黒い輪郭（太さ lw）を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 形を塗り、外側に太さ line の黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function area(x0, y0, x1, y1, test, tone, line) {
    const clip = line === "in", lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    const clip = line === "in", idx = [], val = [];
    let b = 999, d = -999;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x < xs[k + 1] && x < S - 1; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line);
  }
  // 太さ w の折れ線
  function path(p, w, tone, line) {
    const h = w / 2, clip = line === "in", idx = [], val = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          const t = cl(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
          const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
          if (ex * ex + ey * ey <= h * h + 0.15) { idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1; }
        }
      }
    }
    commit(idx, val, clip || line === undefined ? 0 : line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line) => path([[x0, y0], [x1, y1]], w, tone, line);
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - x1 + r), dy = Math.max(y + r - py, 0, py - y1 + r);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, tone, line);
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 球の陰影（左上から光）。base=明部の濃さ、k=影の強さ
  const ball = (cx, cy, rx, ry, base, k) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return cl(base + k * (1 - cl(-0.45 * u - 0.55 * v + 0.75 * z)) - 0.06);
  };
  // 円筒の陰影。tubeX は縦向き円筒（左右で変化）、tubeY は横向き円筒（上下で変化）
  const tubeX = (x0, x1, base, k) => x => {
    const u = (x - x0) / (x1 - x0);
    return u > 0.14 && u < 0.32 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.26) * 1.4), 1.5));
  };
  const tubeY = (y0, y1, base, k) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return u > 0.14 && u < 0.3 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.24) * 1.35), 1.5));
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 斜線などのハッチング。(x*a + y*b) を gap で割った余りが w 未満なら黒
  const hatch = (gap, a, b, w, under) => (x, y) =>
    ((((x * a + y * b) % gap) + gap) % gap < w ? 1 : typeof under === "function" ? under(x, y) : under || 0);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { dot(x + a, y - 1, 2); dot(x + a, y + 1, 2); }
  }
  // 周期 48 の中で at から 12 コマだけ光る
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  // 革座面と道具仕切り箱が一体の靴職人ベンチ（小引き出しが少し動く）
  function woodTone(base) {
    return (x, y) => (Math.sin((y + Math.sin(x * 0.055) * 5 + Math.sin(x * 0.19)) * 1.25) > 0.82 ? 1 : base);
  }
  function bench() {
    // 奥の脚
    poly([[34, 98], [44, 98], [40, 130], [32, 130]], 0.75, 2);
    poly([[112, 98], [122, 98], [126, 130], [118, 130]], 0.75, 2);
    // 手前の脚と貫
    rr(30, 119, 98, 8, 2, woodTone(0.55), 2);
    poly([[22, 98], [36, 98], [29, 144], [16, 144]], grad(14, 0, 34, 0, 0.1, 0.65), 2.5);
    poly([[121, 98], [135, 98], [141, 144], [128, 144]], grad(125, 0, 146, 0, 0.2, 0.8), 2.5);
    seg(24, 102, 20, 139, 1.4, 0, "in");
    // 天板（上面と木口）
    poly([[20, 73], [139, 73], [144, 90], [12, 90]], woodTone(0.1), 2.5);
    rr(12, 90, 133, 13, 2, woodTone(0.52), 2.5);
    seg(14, 92, 142, 92, 1.4, 0);
    for (const x of [18, 70, 139]) { ell(x, 97, 2.4, 2.4, 1, 0); dot(x - 1, 96, 2); }
    // 革張りの座面
    ell(39, 80, 27, 9, hatch(5, 1, 1, 2, 0.45), 2.5);
    ell(39, 76, 25, 8, ball(34, 74, 30, 12, 0.3, 0.7), 2);
    for (let x = 20; x <= 58; x += 6) dot(x, 82 - Math.round(Math.pow((x - 39) / 14, 2)), 2);
    seg(24, 72, 38, 70, 2, 0);
    // 丸穴
    for (const [x, y] of [[72, 80], [83, 84]]) { ell(x, y, 4.5, 2.8, 1, 1); seg(x - 3, y + 3, x + 3, y + 3, 1, 0); }
    // 道具の仕切り箱
    poly([[94, 48], [138, 48], [142, 56], [90, 56]], 0.92, 2);
    // 金槌
    cap(112, 64, 101, 32, 3.2, 3, grad(100, 40, 114, 46, 0.05, 0.6), 2);
    poly([[89, 30], [106, 22], [111, 31], [94, 39]], grad(94, 24, 104, 40, 0.15, 0.85), 2);
    seg(93, 30, 104, 25, 1.6, 0);
    // 目打ちと鋏
    seg(123, 62, 128, 30, 3, 0.1, 1.5);
    cap(128, 31, 130, 21, 4, 5, ball(130, 25, 7, 9, 0.2, 0.7), 2);
    seg(131, 62, 138, 40, 3, 0.35, 1.5);
    ell(139, 36, 5, 6, 0.2, 2, 0.3); ell(139, 36, 2, 3, 0, 1.5, 0.3);
    rr(90, 55, 53, 27, 2, woodTone(0.32), 2.5);
    seg(92, 58, 140, 58, 1.6, 0);
    for (const x of [108, 125]) seg(x, 59, x, 80, 2, 1);
    for (const x of [99, 116, 134]) { rr(x - 4, 64, 9, 5, 2, 1, 0); seg(x - 2, 70, x + 2, 70, 1, 0); }
  }
  function scene(f, t, p) {
    bake("bench", bench);
    const d = Math.round((1 - Math.cos(p)) * 3.5);
    rr(55, 103, 46, 8, 1, 1, 1.5);
    rr(56, 103 + d, 44, 15, 2, woodTone(0.22), 2);
    seg(58, 105 + d, 97, 105 + d, 1.2, 0);
    rr(72, 109 + d, 13, 5, 2, ball(76, 110 + d, 8, 4, 0.2, 0.7), 1.5);
    twinkle(f, 5, 100, 30, 6);
    twinkle(f, 24, 128, 24, 5);
    twinkle(f, 36, 79, 112 + d, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_cobbler_bench_table_mono;
},
function(){
const dev_cable_reel_extension_mono = (() => {
  // 橙の電線が巻かれた工事用ドラムコード輪　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tone は黒の濃さ 0(白)〜1(黒)、または (x, y) => 濃さ
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗る画素に黒い輪郭（太さ lw）を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 形を塗り、外側に太さ line の黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function area(x0, y0, x1, y1, test, tone, line) {
    const clip = line === "in", lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    const clip = line === "in", idx = [], val = [];
    let b = 999, d = -999;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x < xs[k + 1] && x < S - 1; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line);
  }
  // 太さ w の折れ線
  function path(p, w, tone, line) {
    const h = w / 2, clip = line === "in", idx = [], val = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          const t = cl(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
          const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
          if (ex * ex + ey * ey <= h * h + 0.15) { idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1; }
        }
      }
    }
    commit(idx, val, clip || line === undefined ? 0 : line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line) => path([[x0, y0], [x1, y1]], w, tone, line);
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - x1 + r), dy = Math.max(y + r - py, 0, py - y1 + r);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, tone, line);
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 球の陰影（左上から光）。base=明部の濃さ、k=影の強さ
  const ball = (cx, cy, rx, ry, base, k) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return cl(base + k * (1 - cl(-0.45 * u - 0.55 * v + 0.75 * z)) - 0.06);
  };
  // 円筒の陰影。tubeX は縦向き円筒（左右で変化）、tubeY は横向き円筒（上下で変化）
  const tubeX = (x0, x1, base, k) => x => {
    const u = (x - x0) / (x1 - x0);
    return u > 0.14 && u < 0.32 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.26) * 1.4), 1.5));
  };
  const tubeY = (y0, y1, base, k) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return u > 0.14 && u < 0.3 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.24) * 1.35), 1.5));
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 斜線などのハッチング。(x*a + y*b) を gap で割った余りが w 未満なら黒
  const hatch = (gap, a, b, w, under) => (x, y) =>
    ((((x * a + y * b) % gap) + gap) % gap < w ? 1 : typeof under === "function" ? under(x, y) : under || 0);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { dot(x + a, y - 1, 2); dot(x + a, y + 1, 2); }
  }
  // 周期 48 の中で at から 12 コマだけ光る
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  // 黒い鉄脚の電工ドラム。穴あき円盤が少し回り、通電灯が光る
  function stand() {
    path(bez([58, 26], [56, 7], [98, 7], [96, 26], 16), 7, 0.85, 2);
    path(bez([60, 21], [62, 11], [92, 11], [94, 21], 16), 1.4, 0);
    for (const s of [-1, 1]) {
      path([[76 + s * 16, 96], [76 + s * 48, 138]], 9, 0.8, 2);
      path([[76 + s * 16 - 1, 93], [76 + s * 48 - 2, 134]], 1.4, 0, "in");
      rr(76 + s * 48 - 15, 134, 30, 10, 3, tubeY(134, 144, 0.45, 0.55), 2.5);
    }
    path([[34, 140], [118, 140]], 6, 0.9, 1.5);
    ell(81, 73, 58, 57, 0.95, 2.5);
  }
  function drum() {
    ell(76, 72, 58, 57, ball(68, 62, 66, 66, 0.14, 0.75), 3);
    ell(76, 72, 51, 50, ball(70, 66, 56, 56, 0.34, 0.6), 1.5);
    path(bez([31, 62], [36, 36], [54, 26], [72, 26], 14), 2.4, 0);
  }
  function scene(f, t, p) {
    bake("stand", stand);
    bake("drum", drum);
    const rot = Math.sin(p) * 0.52;
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3 + 0.2;
      const x = 76 + Math.cos(a) * 37, y = 72 + Math.sin(a) * 36;
      ell(x, y, 8.5, 13.5, (px, py) => {
        const d = (px - 76) * (px - 76) + (py - 72) * (py - 72);
        return Math.sin(Math.sqrt(d) * 1.45) > 0.55 ? 0.25 : 1;
      }, 2, a);
      path([[x + Math.cos(a) * 9 - Math.sin(a) * 6, y + Math.sin(a) * 9 + Math.cos(a) * 6],
        [x + Math.cos(a) * 9 + Math.sin(a) * 6, y + Math.sin(a) * 9 - Math.cos(a) * 6]], 1.4, 0);
    }
    // 中央の四口コンセント
    rr(55, 51, 43, 43, 8, 0.9, 2);
    rr(53, 49, 43, 43, 8, ball(66, 60, 40, 40, 0, 0.6), 2);
    for (const [x, y] of [[64, 62], [84, 62], [64, 79], [84, 79]]) {
      ell(x, y, 8, 7, 0, 1.5);
      rr(x - 4, y - 3, 3, 7, 1, 1, 0);
      rr(x + 2, y - 3, 3, 7, 1, 1, 0);
    }
    // 通電灯
    const on = f % 24 < 16;
    ell(76, 40, 6.5, 6.5, on ? ball(76, 40, 6, 6, 0, 0.4) : 0.8, 2.5);
    if (on) {
      ell(74, 38, 2, 2, 0, 0);
      const r = 10 + (f % 8 < 4 ? 1 : 0);
      for (const a of [-2.5, -Math.PI / 2, -0.65]) {
        seg(76 + Math.cos(a) * r, 40 + Math.sin(a) * r, 76 + Math.cos(a) * (r + 4), 40 + Math.sin(a) * (r + 4), 2, 0, 1);
      }
    }
    // 垂れたコードと差し込みプラグ
    path(bez([118, 104], [142, 112], [150, 126], [132, 128], 18), 5, 1, 1);
    path(bez([120, 104], [141, 111], [148, 122], [136, 126], 18), 1.2, 0, "in");
    rr(114, 122, 18, 13, 4, ball(120, 125, 12, 10, 0.2, 0.7), 2);
    seg(108, 126, 113, 126, 2.4, 0, 1.2); seg(108, 132, 113, 132, 2.4, 0, 1.2);
    twinkle(f, 10, 36, 44, 7);
    twinkle(f, 34, 112, 96, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_cable_reel_extension_mono;
},
function(){
const street_venice_water_gate_post_mono = (() => {
  // 赤白の螺旋縞が並ぶ運河の船繋ぎ杭群　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tone は黒の濃さ 0(白)〜1(黒)、または (x, y) => 濃さ
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗る画素に黒い輪郭（太さ lw）を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 形を塗り、外側に太さ line の黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function area(x0, y0, x1, y1, test, tone, line) {
    const clip = line === "in", lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    const clip = line === "in", idx = [], val = [];
    let b = 999, d = -999;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x < xs[k + 1] && x < S - 1; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line);
  }
  // 太さ w の折れ線
  function path(p, w, tone, line) {
    const h = w / 2, clip = line === "in", idx = [], val = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          const t = cl(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
          const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
          if (ex * ex + ey * ey <= h * h + 0.15) { idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1; }
        }
      }
    }
    commit(idx, val, clip || line === undefined ? 0 : line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line) => path([[x0, y0], [x1, y1]], w, tone, line);
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - x1 + r), dy = Math.max(y + r - py, 0, py - y1 + r);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, tone, line);
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 球の陰影（左上から光）。base=明部の濃さ、k=影の強さ
  const ball = (cx, cy, rx, ry, base, k) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return cl(base + k * (1 - cl(-0.45 * u - 0.55 * v + 0.75 * z)) - 0.06);
  };
  // 円筒の陰影。tubeX は縦向き円筒（左右で変化）、tubeY は横向き円筒（上下で変化）
  const tubeX = (x0, x1, base, k) => x => {
    const u = (x - x0) / (x1 - x0);
    return u > 0.14 && u < 0.32 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.26) * 1.4), 1.5));
  };
  const tubeY = (y0, y1, base, k) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return u > 0.14 && u < 0.3 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.24) * 1.35), 1.5));
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 斜線などのハッチング。(x*a + y*b) を gap で割った余りが w 未満なら黒
  const hatch = (gap, a, b, w, under) => (x, y) =>
    ((((x * a + y * b) % gap) + gap) % gap < w ? 1 : typeof under === "function" ? under(x, y) : under || 0);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { dot(x + a, y - 1, 2); dot(x + a, y + 1, 2); }
  }
  // 周期 48 の中で at から 12 コマだけ光る
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  // 運河に立つ三本の螺旋縞の繋ぎ杭と波紋
  function post(cx, top, bot, w, kind) {
    const x0 = cx - w / 2, x1 = cx + w / 2;
    const shade = tubeX(x0, x1, 0, 0.62);
    rr(x0, top + 12, w, bot - top - 12, 3, (x, y) => {
      const u = (x - cx) / (w / 2), band = ((y + Math.asin(Math.max(-1, Math.min(1, u))) * 9 * kind) % 22 + 22) % 22;
      const s = shade(x, y);
      return band < 10 ? Math.min(1, (kind > 0 ? 0.78 : 0.62) + s * 0.55) : s;
    }, 2.5);
    // 杭頭の飾り
    rr(x0 - 2, top + 8, w + 4, 8, 2, tubeX(x0 - 2, x1 + 2, 0.15, 0.75), 2);
    ell(cx, top + 5, w * 0.3, 5, ball(cx, top + 5, w * 0.3, 5, 0.2, 0.7), 2);
    ell(cx, top - 1, 3, 3, ball(cx, top - 1, 3, 3, 0, 0.8), 1.5);
  }
  function water() {
    ell(78, 122, 68, 24, (x, y) => cl(0.3 + (y - 104) / 70 + Math.abs(x - 78) / 260), 2.5);
  }
  function posts() {
    post(42, 32, 119, 22, -1);
    post(116, 42, 119, 22, -1);
    post(79, 13, 127, 25, 1);
    // 束ねる綱
    for (const dy of [0, 7]) {
      const rope = bez([30, 80 + dy], [52, 96 + dy], [104, 96 + dy], [128, 80 + dy], 24);
      path(rope, 6, hatch(5, 1, 1, 2, 0.1), 2);
    }
    ell(79, 99, 7, 6, ball(79, 99, 7, 6, 0.15, 0.7), 2);
    path([[76, 104], [72, 114]], 3, 0.2, 1.5);
    path([[82, 104], [86, 113]], 3, 0.4, 1.5);
  }
  function scene(f, t, p) {
    bake("water", water);
    // 水面に揺れる映り込み
    for (const [cx, bot, w] of [[42, 119, 20], [79, 127, 23], [116, 119, 20]]) {
      for (let y = bot + 2; y < bot + 15 && y < 141; y++) {
        const off = Math.round(Math.sin(y * 0.8 - p * 2 + cx) * 3);
        if (y % 4 < 2) seg(cx - w / 2 + 2 + off, y, cx + w / 2 - 2 + off, y, 1, (y - bot) % 8 < 4 ? 1 : 0, "in");
      }
    }
    bake("posts", posts);
    // 根元の波紋
    for (const [cx, cy, ph] of [[42, 119, 0], [79, 127, 0.33], [116, 119, 0.66]]) {
      for (let k = 0; k < 2; k++) {
        const u = (t * 2 + ph + k / 2) % 1, rx = 13 + u * 14, a = [], b = [];
        for (let i = 0; i <= 16; i++) {
          const th = 0.15 + i / 16 * (Math.PI - 0.3);
          a.push([cx + Math.cos(th) * rx, cy + Math.sin(th) * rx * 0.34]);
        }
        if (u < 0.85) { path(a, 3.4 - u * 1.6, 1, "in"); path(a, 1.6, 0, "in"); }
      }
    }
    for (let i = 0; i < 6; i++) {
      const x = [20, 30, 56, 101, 134, 138][i], y = [120, 133, 138, 137, 131, 117][i];
      const l = 3 + Math.sin(p * 2 + i * 1.7) * 3;
      if (l > 1) seg(x - l, y, x + l, y, 1.6, 0, "in");
    }
    twinkle(f, 3, 73, 30, 6);
    twinkle(f, 22, 136, 110, 6);
    twinkle(f, 34, 36, 50, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_venice_water_gate_post_mono;
},
function(){
const sci_drosophila_genetics_vial_mono = (() => {
  // 綿栓のガラス管で観察する小さな遺伝標本瓶　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tone は黒の濃さ 0(白)〜1(黒)、または (x, y) => 濃さ
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗る画素に黒い輪郭（太さ lw）を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 形を塗り、外側に太さ line の黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function area(x0, y0, x1, y1, test, tone, line) {
    const clip = line === "in", lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    const clip = line === "in", idx = [], val = [];
    let b = 999, d = -999;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x < xs[k + 1] && x < S - 1; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line);
  }
  // 太さ w の折れ線
  function path(p, w, tone, line) {
    const h = w / 2, clip = line === "in", idx = [], val = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          const t = cl(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
          const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
          if (ex * ex + ey * ey <= h * h + 0.15) { idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1; }
        }
      }
    }
    commit(idx, val, clip || line === undefined ? 0 : line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line) => path([[x0, y0], [x1, y1]], w, tone, line);
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - x1 + r), dy = Math.max(y + r - py, 0, py - y1 + r);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, tone, line);
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 球の陰影（左上から光）。base=明部の濃さ、k=影の強さ
  const ball = (cx, cy, rx, ry, base, k) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return cl(base + k * (1 - cl(-0.45 * u - 0.55 * v + 0.75 * z)) - 0.06);
  };
  // 円筒の陰影。tubeX は縦向き円筒（左右で変化）、tubeY は横向き円筒（上下で変化）
  const tubeX = (x0, x1, base, k) => x => {
    const u = (x - x0) / (x1 - x0);
    return u > 0.14 && u < 0.32 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.26) * 1.4), 1.5));
  };
  const tubeY = (y0, y1, base, k) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return u > 0.14 && u < 0.3 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.24) * 1.35), 1.5));
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 斜線などのハッチング。(x*a + y*b) を gap で割った余りが w 未満なら黒
  const hatch = (gap, a, b, w, under) => (x, y) =>
    ((((x * a + y * b) % gap) + gap) % gap < w ? 1 : typeof under === "function" ? under(x, y) : under || 0);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { dot(x + a, y - 1, 2); dot(x + a, y + 1, 2); }
  }
  // 周期 48 の中で at から 12 コマだけ光る
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  // 綿栓付き飼育管と寒天培地、飛び回る赤目の小さな羽虫
  function vial() {
    rr(45, 30, 66, 114, 16, (x, y) => (x > 98 ? 0.3 : x > 103 ? 0.5 : 0), 3);
    // 寒天培地
    area(49, 108, 107, 140, (x, y) => {
      const dx = Math.max(61 - x, 0, x - 95), dy = Math.max(y - 128, 0);
      return y > 111 + Math.sin(x * 0.14) * 2 && dx * dx + dy * dy <= 144;
    }, grad(52, 116, 104, 140, 0.14, 0.72), 1.5);
    for (const [x, y, r] of [[62, 123, 2.5], [78, 133, 3], [93, 121, 2], [86, 134, 1.6], [56, 133, 1.6], [72, 119, 1.4]]) {
      ell(x, y, r, r, 1, 0); dot(x - 1, y - 1, 2);
    }
    // ガラスの反射と目盛り
    seg(51, 38, 51, 104, 1.4, 1); seg(55, 36, 55, 92, 2.4, hatch(4, 0, 1, 2));
    seg(105, 40, 105, 108, 1.6, 0);
    for (let y = 50; y <= 104; y += 9) seg(y % 2 ? 100 : 96, y, 108, y, 1.6, 1);
    // 口の縁
    rr(41, 34, 74, 10, 4, tubeX(41, 115, 0.04, 0.55), 2.5);
    // 綿栓
    for (const [x, y, r] of [[58, 24, 13], [96, 24, 13], [68, 17, 13], [87, 17, 13], [77, 25, 15], [78, 13, 11]]) {
      ell(x, y + 4, r, r * 0.82, ball(x, y + 4, r, r * 0.82, 0, 0.45), 1.5);
    }
    for (const [x, y] of [[55, 22], [70, 14], [84, 24], [97, 21], [66, 28], [88, 13]]) path([[x, y + 4], [x + 3, y + 6], [x + 6, y + 5]], 1.2, 0.8);
  }
  function fly(x, y, dir, flap) {
    const up = flap ? -1 : 1;
    for (const s of [-1, 1]) {
      ell(x - dir * 3 + s * 5, y - 7 + (flap ? s : -s), 4.2, 7.5, hatch(4, 1, 1, 1), 1.5, s * 0.75 * up);
    }
    for (const s of [-4, 0, 4]) path([[x + s, y + 2], [x + s - 2, y + 8], [x + s - 4, y + 9]], 1.3, 1);
    ell(x - dir * 4, y + 1, 8, 5.4, (px) => (Math.floor(px / 3) % 2 ? 0.9 : 0.25), 1.8, dir * -0.15);
    ell(x + dir * 4, y - 1, 5.4, 5, 1, 1.5);
    ell(x + dir * 7, y - 2, 3.4, 3.4, 0.5, 1.2);
    dot(x + dir * 6, y - 3, 2); dot(x + dir * 7, y - 3, 2);
  }
  function scene(f, t, p) {
    bake("vial", vial);
    fly(73 + Math.sin(p) * 12, 56 + Math.sin(p * 2) * 8, Math.cos(p) >= 0 ? 1 : -1, f % 4 < 2);
    fly(84 - Math.sin(p + 1.3) * 10, 82 + Math.cos(p + 1.3) * 7, Math.cos(p + 1.3) >= 0 ? -1 : 1, f % 4 >= 2);
    const hop = Math.abs(Math.sin(p * 2));
    fly(68 + Math.sin(p) * 5, 106 - hop * 9, 1, hop > 0.35 && f % 4 < 2);
    twinkle(f, 2, 118, 52, 7);
    twinkle(f, 18, 36, 80, 6);
    twinkle(f, 34, 121, 100, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_drosophila_genetics_vial_mono;
},
function(){
const terr_beaver_dam_pond_mono = (() => {
  // 枝と泥を積んで川を堰き止めたビーバーの堰　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tone は黒の濃さ 0(白)〜1(黒)、または (x, y) => 濃さ
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗る画素に黒い輪郭（太さ lw）を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 形を塗り、外側に太さ line の黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function area(x0, y0, x1, y1, test, tone, line) {
    const clip = line === "in", lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if ((clip && !g[i]) || !test(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    const clip = line === "in", idx = [], val = [];
    let b = 999, d = -999;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x < xs[k + 1] && x < S - 1; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line);
  }
  // 太さ w の折れ線
  function path(p, w, tone, line) {
    const h = w / 2, clip = line === "in", idx = [], val = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] || (clip && !g[i])) continue;
          const t = cl(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
          const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
          if (ex * ex + ey * ey <= h * h + 0.15) { idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1; }
        }
      }
    }
    commit(idx, val, clip || line === undefined ? 0 : line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line) => path([[x0, y0], [x1, y1]], w, tone, line);
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - x1 + r), dy = Math.max(y + r - py, 0, py - y1 + r);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, tone, line);
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 球の陰影（左上から光）。base=明部の濃さ、k=影の強さ
  const ball = (cx, cy, rx, ry, base, k) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return cl(base + k * (1 - cl(-0.45 * u - 0.55 * v + 0.75 * z)) - 0.06);
  };
  // 円筒の陰影。tubeX は縦向き円筒（左右で変化）、tubeY は横向き円筒（上下で変化）
  const tubeX = (x0, x1, base, k) => x => {
    const u = (x - x0) / (x1 - x0);
    return u > 0.14 && u < 0.32 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.26) * 1.4), 1.5));
  };
  const tubeY = (y0, y1, base, k) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return u > 0.14 && u < 0.3 ? 0 : cl(base + k * Math.pow(cl(Math.abs(u - 0.24) * 1.35), 1.5));
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 斜線などのハッチング。(x*a + y*b) を gap で割った余りが w 未満なら黒
  const hatch = (gap, a, b, w, under) => (x, y) =>
    ((((x * a + y * b) % gap) + gap) % gap < w ? 1 : typeof under === "function" ? under(x, y) : under || 0);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { dot(x + a, y - 1, 2); dot(x + a, y + 1, 2); }
  }
  // 周期 48 の中で at から 12 コマだけ光る
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  // 針葉樹の下の青い池を丸太の堰が塞ぎ、隙間から小滝が落ちる地形
  function pine(x, y, h) {
    rr(x - 2, y - 7, 5, 9, 1, 0.8, 1.5);
    for (let i = 2; i >= 0; i--) {
      const top = y - h + i * h * 0.24, w = h * (0.2 + i * 0.07);
      poly([[x, top], [x + w, top + h * 0.4], [x + 2, top + h * 0.34], [x - w, top + h * 0.4]],
        (px, py) => (px < x ? ((px + py * 2) % 5 < 2 ? 1 : 0.15) : 0.82), 2);
    }
  }
  function log(x0, y0, x1, y1, r) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    cap(x0, y0, x1, y1, r, r, (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      const s = cl(0.22 + u * 0.55);
      return Math.sin((x - x0) * 0.55 + u * 4) > 0.9 ? 1 : s;
    }, 2);
    ell(x1, y1, r * 0.75, r, 0.1, 1.5, Math.atan2(y1 - y0, x1 - x0));
    ell(x1, y1, r * 0.35, r * 0.5, 0.75, 0, Math.atan2(y1 - y0, x1 - x0));
    dot(x1, y1, 2);
  }
  function land() {
    // 土の断面
    poly([[12, 66], [144, 66], [144, 122], [130, 141], [28, 144], [12, 128]], (x, y) => cl((y - 80) / 90 + 0.5 + (hash(x >> 2, y >> 2) - 0.5) * 0.7), 2.5);
    // 岸と上流の池
    ell(78, 68, 66, 30, (x, y) => (hash(x, y) > 0.86 ? 0.9 : 0.2), 2.5);
    ell(78, 71, 60, 23, grad(0, 50, 0, 92, 0.75, 0.3), 2);
    pine(24, 60, 36); pine(44, 50, 34); pine(111, 49, 30); pine(132, 61, 38);
    // 下流の小川
    poly([[46, 108], [110, 108], [124, 144], [36, 145]], grad(0, 108, 0, 145, 0.62, 0.3), 2);
  }
  function dam() {
    log(21, 92, 80, 102, 7);
    log(136, 88, 82, 103, 7);
    log(24, 108, 60, 105, 6.5);
    log(134, 105, 98, 107, 6.5);
    log(19, 83, 52, 96, 5);
    log(138, 80, 106, 96, 5);
    log(58, 112, 40, 120, 5);
    log(100, 110, 122, 118, 5);
    log(46, 89, 112, 88, 6);
    for (const [a, b, c, d] of [[30, 98, 20, 78], [118, 94, 132, 74], [128, 112, 139, 102]]) {
      path([[a, b], [c, d]], 3, 0.45, 1.5);
      path([[(a + c) / 2, (b + d) / 2], [c + 5, d + 5]], 2, 0.6, 1);
    }
  }
  function beaver(y) {
    ell(63, 74 + y, 4.5, 4.5, 0.7, 2); ell(87, 74 + y, 4.5, 4.5, 0.7, 2);
    ell(75, 83 + y, 15, 12, ball(72, 80 + y, 17, 14, 0.25, 0.7), 2.5);
    ell(75, 88 + y, 9, 6, ball(73, 86 + y, 10, 8, 0, 0.3), 1);
    ell(68, 80 + y, 2.2, 2.6, 1, 1); ell(82, 80 + y, 2.2, 2.6, 1, 1);
    dot(67, 79 + y, 2); dot(81, 79 + y, 2);
    ell(75, 85 + y, 3.6, 2.4, 1, 0);
    rr(72, 90 + y, 7, 6, 1, 0, 1.2); seg(75, 91 + y, 75, 95 + y, 1, 1);
    cap(62, 96 + y, 66, 98 + y, 3.6, 3.6, 0.6, 2); cap(84, 98 + y, 88, 96 + y, 3.6, 3.6, 0.6, 2);
  }
  function scene(f, t, p) {
    bake("land", land);
    // 池のさざ波
    for (let i = 0; i < 6; i++) {
      const x = [34, 52, 100, 120, 68, 90][i], y = [72, 62, 63, 76, 57, 72][i];
      const l = 3 + Math.sin(p + i * 2.1) * 4;
      if (l > 1) seg(x - l, y, x + l, y, 1.4, 0, "in");
    }
    bake("dam", dam);
    beaver(Math.round(Math.sin(p) * 2) - 15);
    // 小滝
    for (const [x, top, w] of [[66, 106, 9], [90, 108, 13], [34, 114, 6]]) {
      const bot = 133;
      poly([[x - w / 2, top], [x + w / 2, top], [x + w / 2 + 3, bot], [x - w / 2 - 3, bot]],
        (px, py) => (((py - f * 2 + Math.floor((px - x) / 3) * 5) % 12 + 12) % 12 < 4 && (px - x + 30) % 3 === 0 ? 1 : 0), 1.8);
      for (let i = 0; i < 4; i++) {
        const u = (t * 3 + i / 4 + x * 0.01) % 1, s = i % 2 ? 1 : -1;
        const bx = x + s * (3 + u * 9 + i), by = bot - Math.sin(u * Math.PI) * 7;
        ell(bx, by, 2.8 - u * 1.4, 2.8 - u * 1.4, 0, 1.5);
      }
      for (let i = -1; i <= 1; i++) ell(x + i * w / 2.4, bot + 1 + Math.sin(p * 4 + i * 2) , 4, 3, 0, 1.5);
    }
    twinkle(f, 8, 36, 74, 5);
    twinkle(f, 30, 120, 66, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_beaver_dam_pond_mono;
}
]);
