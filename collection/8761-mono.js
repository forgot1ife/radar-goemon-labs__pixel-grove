window.pixelBatch("8761-mono",[
function(){
const bg_aurora_icebreaker_sea_mono = (() => {
  // 緑の極光の下を砕氷船が進む夜の流氷海景　1bit 12fps 48コマ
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

  // 漆黒の夜空のオーロラ、サーチライトを灯す砕氷船と流氷の海
  const PANEL = [11, 15, 134, 127];
  function panel() {
    rr(PANEL[0], PANEL[1], PANEL[2], PANEL[3], 10, 1, 3);
    for (let i = 0; i < 38; i++) {
      const x = 16 + (i * 47) % 124, y = 20 + (i * 29) % 58;
      dot(x, y, 2);
    }
    // 遠くの氷山
    poly([[13, 86], [26, 70], [34, 80], [40, 76], [52, 86]], grad(20, 70, 44, 90, 0.05, 0.75), 1);
    poly([[104, 86], [118, 74], [126, 80], [134, 68], [143, 86]], grad(110, 68, 143, 86, 0.1, 0.8), 1);
    // 海面
    area(13, 86, 142, 139, () => true, (x, y) => ((y % 5 === 0 && hash(x >> 3, y) > 0.55) ? 0 : 1), "in");
    seg(13, 86, 143, 86, 1.4, hatch(4, 1, 0, 2), "in");
  }
  function floe(cx, cy, rx, ry) {
    poly([[cx - rx, cy], [cx - rx * 0.5, cy - ry], [cx + rx * 0.4, cy - ry * 0.8], [cx + rx, cy], [cx + rx * 0.5, cy + ry * 0.4], [cx - rx * 0.6, cy + ry * 0.3]],
      (x, y) => (y > cy - 1 ? 0.55 : x > cx + rx * 0.3 ? 0.2 : 0), 1.5);
    seg(cx - rx + 3, cy + 1, cx + rx - 3, cy + 1, 1, 1);
  }
  function ship() {
    // 上部構造と煙突
    rr(72, 56, 14, 18, 1, hatch(6, 0, 1, 3), 1.5);
    rr(70, 52, 18, 6, 1, 1, 1.5); seg(70, 57, 87, 57, 1.4, 0);
    rr(52, 68, 56, 14, 2, grad(52, 68, 110, 84, 0, 0.3), 2);
    rr(58, 60, 16, 10, 1, 0, 1.5);
    rr(90, 63, 14, 8, 1, 0.12, 1.5);
    for (let x = 56; x <= 100; x += 9) rr(x, 72, 6, 6, 1, 1, 0);
    seg(100, 62, 100, 36, 2, 0, 1); seg(92, 44, 108, 44, 1.6, 0, 1); dot(100, 34, 2);
    // 船体
    poly([[34, 82], [120, 82], [132, 76], [126, 104], [116, 114], [50, 114], [40, 100]], grad(50, 82, 70, 116, 0.18, 0.75), 2.5);
    seg(36, 84, 129, 81, 2, 0);
    path([[40, 96], [68, 100], [128, 96]], 3.4, 0);
    path([[40, 99], [68, 103], [127, 99]], 1.4, 1);
    for (let x = 58; x <= 106; x += 12) ell(x, 90, 2.4, 2.4, 0, 1.2);
  }
  function scene(f, t, p) {
    bake("panel", panel);
    // オーロラの帯
    for (let x = 13; x <= 142; x++) {
      const a = x * 0.052, top = 27 + Math.sin(a + p) * 7 + Math.sin(a * 2.3 - p) * 3;
      const len = 13 + Math.sin(x * 0.13 + p * 2) * 5 + Math.sin(x * 0.41) * 3;
      for (let k = -1; k < len; k++) {
        const y = Math.round(top + k), u = k / len;
        if (g[y * S + x] === 0) continue;
        const d = u < 0.12 ? 0 : 0.2 + u * 0.78 + ((x + Math.round(Math.sin(p) * 4)) % 7 < 2 ? -0.28 : 0.1);
        dot(x, y, k < 0 ? 1 : ink(d, x, y));
      }
    }
    const bob = Math.round(Math.sin(p) * 1.4);
    // サーチライト
    const sw = Math.sin(p) * 5;
    poly([[55, 64 + bob], [14, 50 + sw], [14, 74 + sw]], (x, y) => (ink(cl(0.35 + (x - 14) * -0.004 + 0.3 * ((x - 14) / 41 < 0.5 ? 1 : 0)), x, y) === 1 ? 1 : 0), 0);
    bake("ship", ship, 0, bob);
    ell(55, 64 + bob, 4.5, 4.5, 0, 2);
    // 窓灯りのきらめき
    for (let i = 0; i < 4; i++) if ((f + i * 12) % 48 < 8) spark(59 + i * 12, 75 + bob, 3);
    // 煙
    for (let i = 0; i < 4; i++) {
      const u = (t * 2 + i / 4) % 1;
      ell(84 + u * 26, 48 - u * 8 + bob, 2.5 + u * 3.5, 2 + u * 3, u * 0.85, 1.2);
    }
    // 船首の白波
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1, w = 8 + u * 22;
      path(bez([46, 112 + bob], [46 - w, 112 + u * 8], [38 - w, 124], [40 - w, 128], 10), 2.6 - u * 1.4, 0, "in");
      path([[50, 116 + u * 12], [70 + u * 34, 116 + u * 12]], 2.2 - u * 1.2, 0, "in");
    }
    seg(44, 114 + bob, 122, 115 + bob, 3, hatch(6, 1, 0, 3));
    const d = Math.round(Math.sin(p) * 2);
    floe(29 - d, 128, 17, 10);
    floe(122 + d, 127, 19, 11);
    floe(75, 136 + Math.round(Math.cos(p)), 16, 5);
    floe(23 + d, 104, 9, 5);
    floe(136 - d, 100, 7, 4);
    twinkle(f, 6, 126, 56, 5);
    twinkle(f, 28, 30, 58, 4);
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
return bg_aurora_icebreaker_sea_mono;
},
function(){
const sport_kyudo_yugake_glove_mono = (() => {
  // 和弓を引く茶色い鹿革の三つ弽ゆがけ手袋　1bit 12fps 48コマ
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

  // 親指・人差し指・中指の鹿革弽と紫の組み紐
  function leather(cx, cy, rx, ry) {
    const b = ball(cx, cy, rx, ry, 0.08, 0.72);
    return (x, y) => cl(b(x, y) + (hash(x, y) > 0.9 ? 0.3 : 0));
  }
  function stitch(p) {
    for (let i = 0; i < p.length; i += 2) seg(p[i][0], p[i][1], p[i + 1 < p.length ? i + 1 : i][0], p[i + 1 < p.length ? i + 1 : i][1], 1.4, 1);
  }
  function glove() {
    // 中指・人差し指
    cap(92, 72, 99, 28, 12, 10, leather(88, 40, 22, 52), 3);
    cap(68, 72, 66, 23, 12.5, 10, leather(62, 38, 22, 54), 3);
    // 薬指と小指は折り曲げ
    cap(104, 82, 118, 74, 11, 9, leather(104, 74, 22, 20), 2.5);
    cap(106, 100, 122, 92, 11, 9, leather(108, 92, 22, 20), 2.5);
    // 掌と手首
    poly([[55, 62], [104, 64], [116, 84], [114, 110], [105, 141], [51, 141], [46, 104]], leather(70, 84, 54, 70), 3);
    stitch(bez([98, 31], [99, 48], [96, 62], [98, 78], 11));
    stitch(bez([68, 29], [72, 46], [72, 56], [78, 72], 11));
    stitch(bez([92, 82], [104, 94], [104, 110], [98, 118], 9));
    path([[58, 39], [73, 41]], 1.8, 1); path([[88, 44], [103, 47]], 1.8, 1);
    // 固い帽子付きの親指
    cap(56, 104, 32, 66, 17, 11, leather(36, 76, 32, 36), 3);
    cap(36, 72, 27, 54, 12, 9.5, ball(27, 56, 20, 22, 0.28, 0.65), 2);
    path([[26, 75], [45, 63]], 3, 1); path([[27, 73], [44, 62]], 1.2, 0);
    stitch(bez([38, 80], [50, 96], [62, 106], [80, 104], 11));
    path(bez([80, 66], [72, 84], [62, 90], [50, 88], 14), 2, 1);
  }
  function cord(p, w) {
    path(p, w, (x, y) => (((x + y) % 6 < 2) ? 0.1 : (x - y + 600) % 6 < 2 ? 0.45 : 0.92), 2);
  }
  function scene(f, t, p) {
    bake("glove", glove);
    // 手首の組み紐
    bake("wrap", () => {
      cord(bez([49, 112], [66, 124], [92, 122], [112, 108], 20), 8);
      cord(bez([50, 124], [68, 136], [90, 134], [109, 122], 20), 8);
      cord(bez([52, 134], [68, 141], [88, 139], [105, 132], 20), 7);
    });
    const s = Math.sin(p) * 6, s2 = Math.sin(p - 0.9) * 6;
    cord(bez([60, 122], [42, 130], [34 + s * 0.5, 132], [28 + s, 136], 16), 5);
    cord(bez([60, 122], [52, 134], [46 + s2 * 0.5, 135], [45 + s2, 139], 14), 5);
    for (const [x, y] of [[28 + s, 136], [45 + s2, 139]]) {
      seg(x - 1, y, x - 5, y + 4, 2, 1, 1); seg(x, y, x - 1, y + 5, 2, 1, 1);
    }
    ell(62, 121, 9, 8, ball(62, 121, 9, 8, 0.3, 0.65), 2.5);
    path([[57, 118], [66, 125]], 2, 0);
    // 鹿革の艶が走る
    const sh = (f % 48) * 4 - 40;
    if (sh > 0 && sh < 100) path([[52 + sh * 0.55, 30 + sh * 0.9], [62 + sh * 0.55, 22 + sh * 0.9]], 3.5, 0, "in");
    twinkle(f, 14, 122, 36, 7);
    twinkle(f, 32, 36, 30, 6);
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
return sport_kyudo_yugake_glove_mono;
},
function(){
const cloth_medieval_turnshoe_poulaine_mono = (() => {
  // つま先が長く尖った中世の深緑とがり靴　1bit 12fps 48コマ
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

  // つま先が長く反り返った深緑の革靴一足と金の小鈴
  function shoe(dx, dy, shade) {
    const P = q => [q[0] + dx, q[1] + dy];
    const tone = (x, y) => {
      const u = x - dx, v = y - dy;
      const lit = Math.max(0, 1 - Math.hypot((u - 72) / 40, (v - 50) / 13));
      return cl(shade - lit * 0.6 + (v - 50) / 90 + (hash(x, y) > 0.93 ? -0.3 : 0));
    };
    const toe = bez([54, 61], [8, 72], [-2, 30], [30, 27], 24).map(P);
    for (let i = 0; i < 24; i += 2) cap(toe[i][0], toe[i][1], toe[i + 2][0], toe[i + 2][1], 9.5 - i * 0.33, 8.8 - i * 0.33, tone, 2.5);
    const body = [[46, 53]].concat(bez([58, 52], [68, 49], [78, 40], [90, 38], 8))
      .concat(bez([90, 38], [92, 24], [100, 20], [112, 22], 6))
      .concat(bez([112, 22], [128, 26], [130, 44], [126, 68], 10))
      .concat(bez([126, 68], [100, 74], [70, 74], [46, 69], 10)).map(P);
    poly(body, tone, 2.5);
    for (let i = 0; i < 24; i += 2) cap(toe[i][0], toe[i][1], toe[i + 2][0], toe[i + 2][1], 9 - i * 0.33, 8.3 - i * 0.33, tone, 0);
    // 底革
    path(bez([48, 68], [76, 73], [104, 73], [125, 66], 12).map(P), 4, 0.3, 1.5);
    path(bez([50, 62], [14, 70], [6, 36], [26, 30], 16).map(P), 1.6, 0);
    // 履き口
    ell(108 + dx, 26 + dy, 16, 7, 0, 1.5, 0.14);
    ell(108 + dx, 27 + dy, 12.5, 4.6, 1, 0, 0.14);
    // 縫い目と革帯
    for (let i = 0; i < 6; i++) seg(36 + i * 9 + dx, 57 + dy - i * 2.4, 40 + i * 9 + dx, 56 + dy - i * 2.4, 1.6, 0);
    path([P([90, 40]), P([98, 56]), P([96, 70])], 7, 0.35, 1.5);
    path([P([90, 40]), P([98, 56]), P([96, 70])], 1.2, 0);
    rr(91 + dx, 48 + dy, 13, 12, 2, ball(95 + dx, 52 + dy, 9, 9, 0, 0.55), 2);
    rr(95 + dx, 52 + dy, 5, 4, 0, 1, 0);
  }
  function bell(x, y, a) {
    const bx = x + Math.sin(a) * 11, by = y + Math.cos(a) * 11;
    seg(x, y, bx, by - 4, 1.6, 1, 0.8);
    ell(bx, by, 6.5, 6.5, ball(bx - 1, by - 1, 8, 8, 0, 0.85), 2);
    seg(bx - 5, by + 1, bx + 5, by + 1, 1.6, 1);
    ell(bx, by + 4, 1.8, 1.8, 1, 0);
    dot(bx - 3, by - 3, 2); dot(bx - 2, by - 4, 2);
  }
  function scene(f, t, p) {
    bake("back", () => shoe(14, 11, 0.9));
    bell(44, 39, Math.sin(p * 2 + 1) * 0.55);
    bake("front", () => shoe(10, 70, 0.66));
    bell(40, 97, Math.sin(p * 2) * 0.6);
    twinkle(f, 4, 56, 40, 7);
    twinkle(f, 20, 130, 98, 6);
    twinkle(f, 34, 70, 116, 6);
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
return cloth_medieval_turnshoe_poulaine_mono;
},
function(){
const drink_french_diabolo_menthe_mono = (() => {
  // 深い翠のミントと白レモネードの仏炭酸杯　1bit 12fps 48コマ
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

  // 底のミントシロップから炭酸へ広がる濃淡と立ち昇る泡のグラス
  const GL = [[42, 30], [112, 30], [105, 138], [98, 143], [56, 143], [49, 138]];
  function glass() {
    poly(GL, (x) => (x > 100 ? 0.22 : 0), 3);
    poly([[47, 46], [107, 46], [102, 134], [95, 137], [59, 137], [52, 134]], (x, y) => {
      const v = cl((y - 50) / 80), wave = Math.sin(x * 0.17 + y * 0.09) * 0.05;
      const side = Math.pow(Math.abs(x - 73) / 34, 2) * 0.22;
      return cl(0.06 + v * v * 0.98 + wave + side);
    }, 1);
    seg(48, 47, 106, 47, 1.4, 1);
  }
  function cube(cx, cy, r, a) {
    const q = [0, 1, 2, 3].map(i => [cx + Math.cos(a + i * Math.PI / 2) * r, cy + Math.sin(a + i * Math.PI / 2) * r]);
    poly(q, grad(cx - r, cy - r, cx + r, cy + r, 0, 0.42), 1.5);
    path([q[2], q[3], q[0]], 1.4, 0, "in");
    path([[q[2][0] + 3, q[2][1] + 3], [q[3][0], q[3][1] + 4]], 1.6, 0, "in");
  }
  function leaf(x, y, a, len) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const pts = [];
    for (let i = 0; i <= 10; i++) pts.push(P(len * i / 10, -Math.sin(i / 10 * Math.PI) * len * 0.36 - (i % 2)));
    for (let i = 10; i >= 0; i--) pts.push(P(len * i / 10, Math.sin(i / 10 * Math.PI) * len * 0.36 + (i % 2)));
    poly(pts, (px, py) => ((px - x) * -s + (py - y) * c < 0 ? 0.22 : 0.72), 2.5);
    path([P(2, 0), P(len - 3, 0)], 1.4, 0);
    for (const u of [0.3, 0.55]) { path([P(len * u, 0), P(len * (u + 0.18), -len * 0.2)], 1, 0); path([P(len * u, 0), P(len * (u + 0.18), len * 0.2)], 1, 1); }
  }
  function scene(f, t, p) {
    // ストロー
    cap(83, 70, 110, 12, 4, 4, (x, y) => (((x * 0.4 - y) % 12 + 12) % 12 < 5 ? 0.95 : 0), 2);
    bake("glass", glass);
    cube(64, 57 + Math.sin(p) * 1.5, 13, 0.4 + Math.sin(p) * 0.08);
    cube(90, 61 + Math.sin(p + 2) * 1.5, 12, 1.0 + Math.sin(p + 2) * 0.08);
    cube(76, 77 + Math.sin(p + 4) * 1.5, 11, 0.1);
    // ストローの水中部分
    seg(82, 76, 70, 126, 5, hatch(8, 1, 1, 3, 0.5), "in");
    for (let i = 0; i < 17; i++) {
      const u = (t * (i % 3 ? 1 : 2) + hash(i, 3)) % 1;
      const x = 57 + (i * 23) % 41 + Math.sin(u * 9 + i) * 2, y = 132 - u * 82;
      const r = 1.2 + (i % 4) * 0.55;
      if (r > 2) { ell(x, y, r, r, 0, 1); dot(x + 1, y + 1, 1); }
      else { ell(x, y, r, r, 0, u > 0.55 ? 1 : 0); }
    }
    // 口縁とガラスの反射
    seg(43, 31, 111, 31, 4.4, 0, 2);
    seg(49, 41, 55, 128, 3, 0, "in"); seg(55, 40, 57, 72, 1.4, 0, "in");
    seg(103, 48, 98, 122, 1.4, 0, "in");
    seg(58, 140, 96, 140, 2, hatch(5, 1, 0, 2));
    leaf(46, 30, -2.75, 29);
    leaf(46, 30, -1.85, 24);
    leaf(46, 32, 2.8, 20);
    twinkle(f, 7, 124, 58, 7);
    twinkle(f, 25, 32, 80, 6);
    twinkle(f, 37, 126, 108, 5);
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
return drink_french_diabolo_menthe_mono;
},
function(){
const toy_felt_finger_theater_box_mono = (() => {
  // 小さな舞台箱から動物指人形が覗く劇場玩具　1bit 12fps 48コマ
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

  // 赤い幕の小さな木箱劇場から、くまとうさぎの指人形が交互に顔を出す
  const wood = base => (x, y) => (Math.sin((y + Math.sin(x * 0.06) * 4) * 1.3) > 0.8 ? 1 : base);
  function back() {
    rr(20, 22, 116, 110, 4, wood(0.42), 3);
    rr(34, 45, 88, 67, 2, (x, y) => (hash(x, y) > 0.985 ? 0 : 1), 2);
  }
  function bear(x, y) {
    cap(x, y + 18, x, y + 40, 11, 13, 0.55, 2);
    ell(x - 13, y - 12, 7, 7, 0.55, 2); ell(x + 13, y - 12, 7, 7, 0.55, 2);
    ell(x - 13, y - 12, 3, 3, 0.1, 1); ell(x + 13, y - 12, 3, 3, 0.1, 1);
    ell(x, y, 18, 16, ball(x - 3, y - 3, 22, 20, 0.22, 0.65), 2.5);
    ell(x, y + 6, 9, 7, ball(x - 2, y + 4, 10, 8, 0, 0.3), 1.5);
    ell(x, y + 3, 3.6, 2.6, 1, 0);
    path([[x - 3, y + 9], [x, y + 7], [x + 3, y + 9]], 1.3, 1);
    for (const s of [-8, 8]) { ell(x + s, y - 3, 2.6, 3, 1, 1); dot(x + s - 1, y - 4, 2); }
  }
  function rabbit(x, y) {
    cap(x, y + 18, x, y + 40, 10, 12, 0.12, 2);
    for (const s of [-1, 1]) {
      cap(x + s * 7, y - 10, x + s * 11, y - 29, 5.5, 5, 0.06, 2);
      cap(x + s * 7.5, y - 14, x + s * 10.5, y - 28, 2, 1.8, 0.55, 0);
    }
    ell(x, y, 16, 15, ball(x - 3, y - 3, 22, 20, 0, 0.5), 2.5);
    for (const s of [-7, 7]) { ell(x + s, y - 2, 2.6, 3.2, 1, 1); dot(x + s - 1, y - 3, 2); ell(x + s * 1.5, y + 5, 3, 2, 0.5, 0); }
    ell(x, y + 4, 2.4, 1.8, 0.8, 1);
    path([[x - 4, y + 9], [x, y + 6], [x + 4, y + 9]], 1.3, 1);
  }
  function curtain(side) {
    const X = q => 78 + side * q;
    const shape = [[X(45), 42], [X(22), 42]]
      .concat(bez([X(22), 42], [X(30), 62], [X(36), 76], [X(40), 82], 8))
      .concat(bez([X(40), 82], [X(33), 92], [X(30), 104], [X(30), 114], 8))
      .concat([[X(45), 114]]);
    poly(shape, x => 0.5 + 0.48 * Math.sin((x - 78) * side * 0.72), 2.5);
    path([[X(45), 80], [X(38), 84]], 4, 0, 1.5);
  }
  function front() {
    curtain(-1); curtain(1);
    // 上の飾り幕
    const v = [[27, 30], [129, 30], [129, 44]];
    for (let i = 0; i < 6; i++) {
      const x = 129 - i * 17;
      for (let k = 1; k <= 6; k++) v.push([x - k * 17 / 6, 44 + Math.sin(k / 6 * Math.PI) * 9]);
    }
    poly(v, x => 0.5 + 0.48 * Math.sin(x * 0.74), 2.5);
    seg(28, 32, 128, 32, 2, 0);
    // 屋根の冠木と舞台の台
    rr(16, 14, 124, 16, 4, wood(0.18), 3);
    seg(20, 26, 136, 26, 1.6, 1);
    for (const x of [24, 132]) ell(x, 21, 3, 3, 1, 0);
    ell(78, 16, 7, 7, ball(78, 16, 7, 7, 0, 0.85), 2.5);
    rr(14, 112, 128, 9, 3, wood(0.08), 3);
    rr(18, 121, 120, 22, 3, wood(0.5), 3);
    rr(25, 125, 106, 14, 2, 0.3, 1.5);
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.6 : 10;
      star.push([78 + Math.cos(a) * r, 132 + Math.sin(a) * r]);
    }
    poly(star, 0.04, 2);
    for (const x of [40, 116]) { ell(x, 131, 3, 3, 0, 1.5); dot(x + 1, 132, 1); }
  }
  function scene(f, t, p) {
    bake("back", back);
    const s = Math.sin(p);
    const up = v => Math.round(Math.max(0, v) * 13);
    bear(60 + Math.round(Math.sin(p * 2) * 1.5), 91 - up(s));
    rabbit(97 - Math.round(Math.sin(p * 2) * 1.5), 93 - up(-s));
    bake("front", front);
    twinkle(f, 8, 66, 62, 4);
    twinkle(f, 20, 92, 58, 5);
    twinkle(f, 34, 134, 38, 6);
    twinkle(f, 44, 22, 100, 4);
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
return toy_felt_finger_theater_box_mono;
},
function(){
const deco_portuguese_rooster_statue_mono = (() => {
  // 漆黒の体に赤青の花模様が映える幸運の雄鶏像　1bit 12fps 48コマ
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

  // 漆黒の陶器の雄鶏に白抜きの花とハート、市松の鶏冠、丸い台座
  function heart(x, y, r, tone) {
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, s = Math.sin(a);
      pts.push([x + s * s * s * r, y - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * r / 16]);
    }
    poly(pts, 1, 1);
    poly(pts.map(q => [x + (q[0] - x) * 0.86, y + (q[1] - y) * 0.86]), tone, 0);
  }
  function flower(x, y, r, n) {
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU - 0.4;
      ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.62, r * 0.45, 0, 0.8, a);
    }
    ell(x, y, r * 0.55, r * 0.55, 0.5, 1);
    dot(x, y, 1);
  }
  function tail() {
    const plume = (a, b, c, d, w, tone) => {
      const p = bez(a, b, c, d, 18);
      for (let i = 0; i < 18; i += 2) {
        const k = Math.sin((i + 3) / 22 * Math.PI) * w;
        cap(p[i][0], p[i][1], p[i + 2][0], p[i + 2][1], k, k, tone, 2);
      }
      for (let i = 0; i < 18; i += 2) {
        const k = Math.sin((i + 3) / 22 * Math.PI) * w;
        cap(p[i][0], p[i][1], p[i + 2][0], p[i + 2][1], k, k, tone, 0);
      }
      path(p.slice(2, 17), 1.2, 0);
    };
    plume([94, 88], [92, 38], [112, 12], [136, 20], 9, 0.9);
    plume([102, 90], [108, 56], [128, 36], [144, 52], 9, hatch(5, 1, 1, 2, 0.1));
    plume([106, 94], [118, 70], [142, 68], [142, 92], 8.5, 0.75);
    plume([104, 100], [118, 86], [134, 94], [132, 112], 7.5, hatch(5, 1, -1, 3, 0.2));
  }
  function body() {
    // 脚と台座
    for (const x of [68, 92]) { seg(x, 112, x, 130, 6, 0.3, 2); seg(x, 128, x - 8, 131, 3, 0.2, 1.5); }
    ell(80, 136, 42, 8, hatch(4, 1, 0, 2, 0.15), 2.5);
    rr(38, 128, 85, 8, 1, (x, y) => (Math.floor(x / 6) % 2 ? 0.75 : 0.15), 0);
    ell(80, 129, 42, 7, ball(68, 126, 52, 12, 0.08, 0.6), 2);
    // 胴・首・頭
    const shape = bez([42, 40], [50, 24], [72, 26], [72, 44], 10)
      .concat(bez([72, 44], [72, 62], [78, 74], [92, 76], 8))
      .concat(bez([92, 76], [104, 78], [112, 74], [114, 86], 8))
      .concat(bez([114, 86], [118, 112], [98, 124], [78, 124], 10))
      .concat(bez([78, 124], [50, 124], [34, 104], [38, 84], 10))
      .concat(bez([38, 84], [42, 68], [50, 62], [42, 40], 10));
    poly(shape, 1, 3);
    path(bez([66, 36], [65, 62], [76, 82], [94, 82], 14), 1.4, 0);
    path(bez([44, 86], [42, 108], [60, 119], [80, 119], 14), 1.4, 0);
    path(bez([46, 72], [50, 66], [52, 58], [50, 48], 8), 2, hatch(3, 0, 1, 1));
    // 首の点飾り
    for (const [x, y] of [[55, 56], [61, 64], [54, 70], [66, 74], [60, 80]]) { ell(x, y, 2.2, 2.2, 0, 0); }
    // 翼の扇模様
    for (let i = 0; i < 4; i++) {
      path(bez([78 + i * 2, 90 + i * 6], [90, 82 + i * 7], [102, 86 + i * 6], [110 - i * 3, 90 + i * 7], 12), 2, i % 2 ? hatch(4, 1, 0, 2) : 0);
    }
    heart(62, 100, 13, hatch(4, 1, 1, 2));
    heart(62, 99, 6.5, 0);
    flower(90, 111, 6, 6);
    flower(49, 86, 4.5, 5);
    flower(77, 85, 4, 5);
    for (const [x, y] of [[76, 104], [80, 118], [46, 101], [104, 108], [66, 116]]) { dot(x, y, 2); dot(x + 1, y, 2); dot(x, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function head() {
    // 鶏冠
    const comb = (x, y) => (((x >> 1) + (y >> 1)) % 2 ? 0.95 : 0.2);
    for (const [x, y, r] of [[45, 25, 7.5], [55, 18, 9], [66, 23, 8]]) ell(x, y, r, r + 1, comb, 2.5);
    ell(57, 29, 14, 6, comb, 0);
    // くちばしと肉垂れ
    poly([[46, 38], [20, 46], [45, 49]], grad(30, 40, 36, 52, 0, 0.55), 2.5);
    seg(24, 46, 44, 44, 1.4, 1);
    ell(44, 58, 6, 10, comb, 2.5, 0.18);
    // 目
    ell(55, 40, 7, 7, 0, 1.5);
    ell(54, 41, 3.8, 3.8, 1, 0);
    dot(52, 39, 2); dot(53, 39, 2);
  }
  function scene(f, t, p) {
    bake("tail", tail);
    bake("body", body);
    bake("head", head, 0, 0);
    // 陶器の艶が斜めに走る
    const sh = (f % 48) * 6 - 40;
    if (sh > 20 && sh < 190) {
      for (let y = 40; y < 124; y++) {
        for (let w = 0; w < 5; w++) {
          const x = sh - Math.round(y * 0.45) + w + (w > 2 ? 3 : 0);
          if (x > 36 && x < 116 && g[y * S + x] === 1 && y > 62) dot(x, y, ink(0.5, x, y) === 1 ? 1 : 2);
        }
      }
    }
    twinkle(f, 2, 55, 14, 6);
    twinkle(f, 14, 128, 26, 7);
    twinkle(f, 26, 44, 96, 6);
    twinkle(f, 38, 106, 118, 5);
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
return deco_portuguese_rooster_statue_mono;
},
function(){
const mat_raw_copper_foil_tape_mono = (() => {
  // ステンドグラスを巻く赤銅色の細い銅箔巻　1bit 12fps 48コマ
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

  // 赤銅色の細い銅箔テープの巻きと白い紙芯、めくれた先端
  function side() {
    // 巻きの厚み（側面）
    cap(84, 71, 66, 71, 56, 56, (x, y) => {
      const v = cl((y - 16) / 112);
      return ((x + Math.round(v * 6)) % 7 < 2 ? 0.2 : 0) + 0.2 + v * 0.75;
    }, 3);
  }
  let polar;
  function core() {
    ell(66, 71, 27, 27, grad(48, 52, 90, 96, 0, 0.3), 2.5);
    ell(66, 71, 22, 22, 0.08, 1);
    ell(66, 71, 17, 17, 1, 1);
    ell(70, 74, 12, 12, (x, y) => (x + y > 148 ? 0.55 : 0.9), 0);
  }
  function scene(f, t, p) {
    if (!polar) {
      polar = [new Float32Array(N), new Float32Array(N)];
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        polar[0][y * S + x] = Math.hypot(x - 66, y - 71);
        polar[1][y * S + x] = Math.atan2(y - 71, x - 66);
      }
    }
    bake("side", side);
    const rot = t * Math.PI;
    const metal = (x, y) => {
      const d = polar[0][y * S + x], a = polar[1][y * S + x] - rot;
      const shine = Math.pow(Math.cos(a + 2.2), 2);
      let v = 0.88 - shine * 0.86;
      if (Math.floor(d / 4.5) % 2) v += 0.14;
      if (d % 9 < 1.1) v = 0.95;
      return cl(v);
    };
    ell(66, 71, 56, 56, metal, 3);
    // 紙芯
    bake("core", core);
    for (let i = 0; i < 3; i++) {
      const a = rot * 2 + i * TAU / 3;
      seg(66 + Math.cos(a) * 19, 71 + Math.sin(a) * 19, 66 + Math.cos(a) * 25, 71 + Math.sin(a) * 25, 2.4, 0.9);
    }
    // めくれた先端
    const lift = Math.sin(p) * 4;
    const tape = bez([68, 127], [100, 132], [118, 128], [128, 118 - lift * 0.4], 14)
      .concat(bez([128, 118 - lift * 0.4], [138, 108 - lift], [148, 118 - lift], [142, 126 - lift], 8))
      .concat(bez([142, 126 - lift], [126, 146], [100, 147], [70, 142], 14));
    poly(tape, (x, y) => {
      const s = Math.sin(x * 0.09 - p + (y - 130) * 0.03);
      return s > 0.6 ? 0.02 : s > 0 ? 0.32 : s > -0.6 ? 0.6 : 0.85;
    }, 3);
    path(bez([72, 130], [100, 135], [120, 130], [131, 118 - lift * 0.6], 14), 1.6, 0);
    path(bez([130, 117 - lift], [136, 112 - lift], [144, 116 - lift], [141, 123 - lift], 8), 2.6, 1);
    // 走る光
    const a = -2.6 + Math.sin(p) * 0.7, arc = [];
    for (let k = 0; k <= 8; k++) arc.push([66 + Math.cos(a + k * 0.09) * 45, 71 + Math.sin(a + k * 0.09) * 45]);
    path(arc, 4, 0);
    twinkle(f, 4, 34, 36, 8);
    twinkle(f, 22, 112, 58, 6);
    twinkle(f, 34, 136, 114, 6);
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
return mat_raw_copper_foil_tape_mono;
},
function(){
const inst_orchestra_wind_machine_mono = (() => {
  // 布と木車輪を擦って嵐音を出す風音発生器　1bit 12fps 48コマ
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

  // 木架台の羽根車に帆布を掛け、ハンドルを回して風音を出す効果楽器
  const grain = base => (x, y) => (Math.sin((y + Math.sin(x * 0.08) * 3) * 1.4) > 0.8 ? 1 : base);
  function legs() {
    for (const x of [24, 104]) {
      poly([[x + 7, 82], [x + 17, 82], [x + 2, 142], [x - 8, 142]], 0.55, 2.5);
      poly([[x + 9, 82], [x + 19, 82], [x + 34, 142], [x + 24, 142]], 0.72, 2.5);
      rr(x - 10, 139, 46, 8, 3, grain(0.25), 2.5);
    }
    rr(26, 122, 102, 8, 2, grain(0.5), 2.5);
    for (const x of [38, 118]) ell(x, 126, 2.6, 2.6, 1, 0);
  }
  function ends() {
    for (const x of [30, 124]) {
      ell(x, 83, 10, 36, grain(0.34), 3);
      ell(x, 83, 5.5, 27, grain(0.12), 1.5);
      ell(x, 83, 3, 6, 1, 0);
    }
  }
  function scene(f, t, p) {
    bake("legs", legs);
    // 回る羽根車の胴
    const off = t * 44;
    const rows = [];
    for (let y = 50; y <= 115; y++) {
      const v = (y - 83) / 33, slat = ((Math.asin(Math.max(-1, Math.min(1, v))) * 30 + off) % 11 + 11) % 11;
      rows[y] = slat < 3 ? 1 : slat < 4.2 ? 0 : cl(0.12 + Math.pow(Math.abs(v + 0.35), 1.6) * 0.62);
    }
    rr(30, 50, 94, 66, 6, (x, y) => rows[y], 3);
    bake("ends", ends);
    // 帆布
    const flap = x => Math.sin(x * 0.11 - p * 3) * 3;
    const cloth = [];
    for (let x = 36; x <= 118; x += 6) cloth.push([x, 42 + Math.pow((x - 77) / 24, 2) * 1.6 + Math.sin(x * 0.09 - p * 2) * 1.6]);
    for (let x = 118; x >= 36; x -= 6) cloth.push([x, 82 + flap(x) + (x % 12 ? 3 : 0)]);
    poly(cloth, (x, y) => {
      const fold = Math.sin(x * 0.2 + Math.sin(y * 0.08 - p * 2) * 1.4);
      return cl((fold > 0.45 ? 0.36 : fold < -0.75 ? 0.02 : 0.1) + Math.max(0, y - 66) / 45 + (hash(x, y) > 0.94 ? 0.3 : 0));
    }, 3);
    path(cloth.slice(0, 14).map(q => [q[0], q[1] + 5]), 1.2, hatch(5, 1, 0, 3));
    // 帆布を押さえる紐
    for (const x of [38, 116]) { seg(x, 78 + flap(x), x + (x < 70 ? -4 : 4), 124, 2.4, 0.2, 1.2); }
    // ハンドル
    const a = p * 2, hx = 133 + Math.cos(a) * 4, hy = 83 + Math.sin(a) * 19;
    seg(124, 83, 134, 83, 6, 0.2, 2);
    seg(134, 83, hx, hy, 6, 0.3, 2);
    cap(hx, hy, hx + 8, hy, 4.5, 4.5, tubeY(hy - 5, hy + 5, 0.15, 0.7), 2.5);
    ell(134, 83, 3.5, 3.5, 0, 1.5);
    // 風の線
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1, x = 30 + u * 66, y = 32 - i * 5 + Math.sin(u * TAU) * 2;
      const line = bez([x - 14, y + 5], [x + 4, y + 8], [x + 24, y + 1], [x + 27, y - 5], 10)
        .concat(bez([x + 27, y - 5], [x + 28, y - 12], [x + 18, y - 10], [x + 20, y - 4], 8));
      path(u < 0.14 || u > 0.86 ? line.slice(6, 14) : line, 2.6, 0, 1.8);
    }
    twinkle(f, 10, 140, 46, 6);
    twinkle(f, 32, 20, 60, 5);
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
return inst_orchestra_wind_machine_mono;
},
function(){
const daily_enamel_compost_caddy_mono = (() => {
  // 取っ手と蓋が付いたミント色の卓上生ごみ缶　1bit 12fps 48コマ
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

  // 通気穴の丸蓋と木握りの持ち手が付くホーロー缶
  function can() {
    const shade = tubeX(30, 126, 0, 0.66);
    const body = [[30, 62], [126, 62], [122, 134]].concat(bez([122, 134], [112, 148], [44, 148], [34, 134], 16));
    poly(body, (x, y) => cl(shade(x, y) + 0.04), 3);
    path(bez([33, 128], [50, 140], [106, 140], [123, 128], 18), 5, (x, y) => (x > 96 ? 0.9 : x > 62 ? 0.5 : 0.25), 1.5);
    seg(46, 74, 48, 120, 4, 0); seg(53, 76, 54, 90, 1.6, 0);
    // 葉の紋章
    ell(80, 100, 19, 19, 0, 2.5);
    ell(80, 100, 16, 16, 0.12, 1);
    const leafShape = bez([69, 111], [66, 92], [80, 86], [93, 88], 10).concat(bez([93, 88], [94, 104], [84, 114], [69, 111], 10));
    poly(leafShape, (x, y) => ((x - 80) + (y - 100) < 0 ? 0.55 : 0.92), 1.5);
    path([[68, 113], [78, 102], [90, 91]], 1.6, 0);
    for (const [a, b, c, d] of [[75, 105, 74, 97], [75, 105, 83, 106], [81, 99, 80, 92], [81, 99, 90, 99]]) seg(a, b, c, d, 1, 0);
  }
  function scene(f, t, p) {
    // 持ち手（缶の後ろ側）
    const sw = Math.sin(p) * 2.5;
    const handle = bez([27, 68], [18, 10 + sw], [138, 10 + sw], [129, 68], 30);
    path(handle, 4.6, 0.15, 2.5);
    path(handle.map(q => [q[0], q[1] + 1.5]), 1.4, 1, "in");
    bake("can", can);
    for (const x of [29, 127]) { ell(x, 70, 6, 6, ball(x, 70, 6, 6, 0.1, 0.8), 2.5); dot(x, 70, 1); dot(x + 1, 70, 1); }
    const gy = 25 + sw * 0.75;
    cap(62, gy, 94, gy, 7, 7, (x, y) => (Math.sin(y * 1.7 + x * 0.12) > 0.75 ? 1 : cl((y - gy + 6) / 14)), 2.5);
    for (const x of [63, 93]) seg(x, gy - 6, x, gy + 6, 2.4, 0.9);
    // ぱかっと揺れる蓋
    const open = Math.max(0, Math.sin(p * 2)) * (f < 24 ? 1 : 0.4);
    const lift = Math.round(open * 7), tilt = -open * 0.09;
    if (lift > 1) ell(78, 61, 45, 6, 1, 1);
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const R = (x, y) => [78 + (x - 78) * c - (y - 58) * s, 58 - lift + (x - 78) * s + (y - 58) * c];
    const M = l => l.map(q => R(q[0], q[1]));
    poly(M(bez([28, 58], [32, 34], [124, 34], [128, 58], 20).concat(bez([128, 58], [118, 70], [38, 70], [28, 58], 16))),
      ball(68, 48 - lift, 60, 28, 0.02, 0.72), 3);
    path(M(bez([29, 58], [42, 68], [114, 68], [127, 58], 20)), 3, tubeX(30, 126, 0.3, 0.6), 1.2);
    for (const [x, y] of [[62, 49], [73, 47], [84, 47], [95, 49], [68, 55], [79, 54], [90, 55]]) {
      const q = R(x, y);
      ell(q[0], q[1], 3, 2.2, 1, 0); seg(q[0] - 2, q[1] + 3, q[0] + 2, q[1] + 3, 1, 0);
    }
    const k = R(78, 40);
    ell(k[0], k[1], 9, 4.5, ball(k[0], k[1], 9, 5, 0.1, 0.75), 2);
    path(M(bez([38, 54], [42, 46], [50, 43], [56, 42], 8)), 2.4, 0);
    twinkle(f, 6, 44, 82, 7);
    twinkle(f, 24, 116, 112, 6);
    twinkle(f, 38, 112, 44, 5);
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
return daily_enamel_compost_caddy_mono;
},
function(){
const fx_golden_wheat_wind_mono = (() => {
  // 黄金色の稲穂粒と光の帯が波打つ豊穣風効果　1bit 12fps 48コマ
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

  // S字にうねる黄金の風帯と舞う稲穂粒・きらめき
  function ribbon(pts, w, p, tone) {
    const n = pts.length - 1, top = [], bot = [], mid = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
      const wav = Math.sin(u * 9 - p * 2) * 4.5 * Math.sin(u * Math.PI);
      const x = pts[i][0] + nx * wav, y = pts[i][1] + ny * wav;
      const h = Math.pow(Math.sin(u * Math.PI), 0.7) * w + 0.6;
      top.push([x + nx * h, y + ny * h]); bot.unshift([x - nx * h, y - ny * h]); mid.push([x, y]);
    }
    poly(top.concat(bot), tone, 2.5);
    path(mid.slice(2, -3), 2, 1);
    path(mid.slice(3, -4).map(q => [q[0] - 2, q[1] - 3]), 1.4, 0, "in");
  }
  function ear(x, y, a, s) {
    const c = Math.cos(a), sn = Math.sin(a);
    const P = (u, v) => [x + (u * c - v * sn) * s, y + (u * sn + v * c) * s];
    path([P(-14, 2), P(-6, 0), P(12, 0)], 2.6, 0.2, 1.5);
    for (let i = 0; i < 3; i++) {
      for (const d of [-1, 1]) {
        const q = P(i * 6 - 3, d * 4.2), tip = P(i * 6 + 9, d * 8.5);
        seg(q[0], q[1], tip[0], tip[1], 1.2, 1);
        ell(q[0], q[1], 5 * s, 2.7 * s, ball(q[0] - 1, q[1] - 1, 6 * s, 4 * s, 0, 0.75), 1.8, a + d * 0.55);
      }
    }
    const q = P(16, 0), tip = P(25, 0);
    seg(q[0], q[1], tip[0], tip[1], 1.2, 1);
    ell(q[0], q[1], 5 * s, 2.7 * s, ball(q[0] - 1, q[1] - 1, 6 * s, 4 * s, 0, 0.6), 1.8, a);
  }
  function seed(x, y, a) {
    ell(x, y, 5, 2.8, ball(x - 1, y - 1, 6, 4, 0, 0.7), 2, a);
  }
  function scene(f, t, p) {
    ribbon(bez([18, 62], [44, 18], [88, 36], [104, 24], 30), 7, p + 1.6, hatch(5, 1, 1, 2));
    ribbon(bez([18, 112], [60, 138], [66, 36], [134, 52], 32), 13, p, (x, y) => cl(0.02 + Math.max(0, Math.sin((x + y) * 0.07 - p)) * 0.42));
    ribbon(bez([42, 137], [86, 145], [100, 92], [138, 92], 26), 8, p + 3, (x, y) => cl((x - 60) / 150 + 0.1));
    const b = i => Math.sin(p + i * 2) * 3;
    ear(108, 35 + b(0), -0.55 + Math.sin(p) * 0.1, 1.05);
    ear(112, 118 + b(1), -0.3 + Math.sin(p + 2) * 0.1, 1);
    ear(38, 94 + b(2), -0.9 + Math.sin(p + 4) * 0.1, 0.95);
    for (let i = 0; i < 8; i++) {
      const u = (t + i / 8) % 1;
      const x = 24 + u * 106 + Math.sin(u * TAU + i) * 5;
      const y = [32, 122, 52, 134, 76, 24, 106, 68][i] - u * 8 + Math.sin(u * TAU * 2 + i) * 5;
      if (x > 18 && x < 136) seed(x, y, u * TAU + i);
    }
    twinkle(f, 0, 62, 24, 8);
    twinkle(f, 12, 130, 72, 8);
    twinkle(f, 24, 74, 118, 7);
    twinkle(f, 36, 28, 40, 7);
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
return fx_golden_wheat_wind_mono;
}
]);
