window.pixelBatch("8771-mono",[
function(){
const gui_auction_gavel_btn_mono = (() => {
  // 競売で入札する木槌と金貨の入札ボタンUI　1bit 12fps 48コマ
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

  // 丸角の入札ボタン枠に、こんと叩く木槌と弾む二枚の金貨
  function button() {
    rr(11, 17, 134, 128, 23, (x, y) => cl(0.18 + (x + y - 40) / 230), 3);
    rr(17, 22, 122, 116, 19, (x, y) => cl(0.92 - (x + y - 50) / 320), 2);
    rr(22, 27, 112, 106, 15, (x, y) => {
      const d = Math.hypot(x - 72, y - 70);
      return cl(0.3 + d / 120);
    }, 1.5);
    path(bez([20, 70], [18, 30], [28, 21], [66, 20], 16), 2.4, 0);
    for (const [x, y] of [[28, 34], [128, 34], [28, 126], [128, 126]]) { ell(x, y, 3, 3, 0, 1.5); dot(x + 1, y + 1, 1); }
    // 打ち台
    ell(58, 119, 30, 8, 0.85, 2.5);
    rr(31, 108, 54, 11, 2, tubeX(31, 85, 0.2, 0.7), 0);
    ell(58, 108, 27, 7, ball(50, 104, 34, 12, 0.05, 0.6), 2);
    ell(58, 108, 17, 4, 0.3, 1);
  }
  function gavel(ang) {
    const px = 126, py = 78, c = Math.cos(ang), s = Math.sin(ang);
    const R = (x, y) => [px + x * c - y * s, py + x * s + y * c];
    const bar = (x0, y0, x1, y1, r, tone, line) => { const a = R(x0, y0), b = R(x1, y1); cap(a[0], a[1], b[0], b[1], r, r, tone, line); };
    // 柄（支点は右手元）
    bar(0, 0, -56, 0, 5, hatch(7, 1, 2, 2, 0.28), 2.5);
    bar(-2, 0, 6, 0, 6.5, 0.7, 2);
    // 槌頭
    const hx = -68, q = (x, y) => R(hx + x, y);
    poly([q(-13, -22), q(13, -22), q(13, 22), q(-13, 22)], (x, y) => {
      const u = ((x - px) * c + (y - py) * s - hx) / 13;
      return cl(0.08 + Math.pow(cl(Math.abs(u + 0.4) * 0.75), 1.4));
    }, 2.5);
    for (const v of [-22, 22]) bar(hx - 14, v, hx + 14, v, 6, 0.3, 2.5);
    for (const v of [-11, 11]) { const a = q(-13, v), b = q(13, v); seg(a[0], a[1], b[0], b[1], 3, 1); seg(a[0] + 1, a[1] + 2, b[0] + 1, b[1] + 2, 1, 0); }
  }
  function coin(x, y, w) {
    ell(x + 3, y + 1, 15 * w, 15, hatch(3, 0, 1, 1, 0.3), 2.5);
    ell(x, y, 15 * w, 15, ball(x - 3, y - 4, 19 * w, 19, 0, 0.7), 2);
    ell(x, y, 10 * w, 10, 0.12, 1.2);
    rr(Math.round(x - 3 * w), y - 4, Math.max(2, Math.round(7 * w)), 9, 1, 1, 0);
  }
  function scene(f, t, p) {
    bake("btn", button);
    const k = f % 24;
    // 0で打つ、そのあと持ち上げて振り下ろす
    const lift = k < 3 ? 0 : k < 16 ? Math.sin((k - 3) / 13 * Math.PI / 2) : k < 20 ? 1 : 1 - Math.pow((k - 19) / 5, 2);
    gavel(0.1 + lift * 0.46);
    const hop = k < 14 ? Math.round(Math.sin(k / 14 * Math.PI) * 9) : 0;
    const hop2 = k >= 3 && k < 15 ? Math.round(Math.sin((k - 3) / 12 * Math.PI) * 7) : 0;
    coin(100, 116 - hop2, 1);
    coin(118, 108 - hop, k < 14 ? Math.max(0.3, Math.abs(Math.cos(k / 14 * Math.PI))) : 1);
    if (k < 5) {
      for (const [a, b, c, d] of [[30, 100, 24, 94], [28, 110, 22, 110], [86, 100, 91, 94], [40, 92, 37, 85]]) seg(a, b, c, d, 2.6, 0, 1.5);
    }
    twinkle(f, 6, 104, 108, 6);
    twinkle(f, 18, 126, 100, 6);
    twinkle(f, 32, 42, 42, 7);
    twinkle(f, 42, 100, 46, 5);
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
return gui_auction_gavel_btn_mono;
},
function(){
const veh_dutch_tjalk_sailboat_mono = (() => {
  // 茶色の大きな帆と側面の水板が付く運河帆船　1bit 12fps 48コマ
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

  // 赤茶の大帆と舷側の雫型リーボードを持つオランダ運河帆船
  function hull() {
    const shape = bez([15, 104], [30, 112], [54, 114], [80, 114], 12)
      .concat(bez([80, 114], [106, 114], [124, 110], [141, 96], 12))
      .concat(bez([141, 96], [145, 116], [134, 134], [112, 138], 10))
      .concat([[44, 138]])
      .concat(bez([44, 138], [24, 134], [16, 124], [15, 104], 10));
    poly(shape, (x, y) => cl(0.18 + (y - 110) / 50 + (y % 7 === 0 ? 0.6 : 0)), 3);
    path(bez([16, 108], [44, 122], [112, 122], [142, 101], 24), 5, 1);
    path(bez([16, 108], [44, 122], [112, 122], [142, 101], 24), 2, 0);
    path(bez([16, 103], [44, 115], [112, 115], [141, 95], 24), 3, 0.2, 1.5);
    // 船室
    rr(108, 97, 26, 15, 2, grad(108, 97, 134, 112, 0.05, 0.6), 2);
    ell(121, 97, 15, 4, 0.8, 1.5);
    for (const x of [112, 123]) rr(x, 102, 6, 6, 1, 1, 0);
    // リーボード
    const board = bez([72, 104], [80, 104], [96, 128], [84, 137], 14).concat(bez([84, 137], [72, 143], [60, 130], [72, 104], 14));
    poly(board, 0.95, 2.5);
    path(board.slice(2, 27).map(q => [q[0] + (q[0] < 77 ? 3 : -3), q[1] + (q[1] > 131 ? -3 : 1)]), 1.2, 0);
    ell(74, 109, 3, 3, 0, 1.2);
  }
  function scene(f, t, p) {
    const bob = Math.round(Math.sin(p) * 1.5), b = Math.sin(p * 2) * 3;
    // マストと索具
    seg(68, 16 + bob, 68, 112 + bob, 5, 0.3, 2);
    seg(68, 18 + bob, 138, 98 + bob, 1.4, 1);
    seg(68, 20 + bob, 14, 102 + bob, 1.4, 1);
    // 前帆
    const jib = [[63, 26 + bob]].concat(bez([63, 26 + bob], [38 - b, 52], [24 - b, 76], [20, 96 + bob], 14)).concat(bez([20, 96 + bob], [34, 90], [48, 92], [61, 94 + bob], 8));
    poly(jib, (x, y) => cl(0.04 + Math.max(0, x - 34) / 62), 2.5);
    path(bez([61, 30 + bob], [46 - b, 56], [38 - b, 74], [36, 90 + bob], 12), 1.2, 1);
    // 主帆
    const main = bez([71, 30 + bob], [86, 28], [102, 20], [112, 14 + bob], 10)
      .concat(bez([112, 14 + bob], [132 + b, 34], [138 + b, 68], [128, 90 + bob], 14))
      .concat(bez([128, 90 + bob], [110, 96 + b], [90, 95], [71, 92 + bob], 12));
    poly(main, (x, y) => {
      const u = (x - 71) / 64, panel = ((x - (y - 50) * (y - 50) * 0.006 * (b + 4) / 5) % 13 + 13) % 13;
      const d = 0.74 - Math.sin(cl(u) * Math.PI) * 0.34 + (y - 56) / 260;
      return panel < 1.5 ? 1 : panel < 2.8 ? d - 0.3 : d;
    }, 3);
    seg(70, 31 + bob, 114, 13 + bob, 5, 0.2, 2);
    seg(70, 93 + bob, 130, 91 + bob, 5, 0.3, 2);
    // 三色旗
    const flag = [];
    for (let i = 0; i <= 6; i++) flag.push([70 + i * 4, 10 + bob + Math.sin(p * 3 - i * 0.9) * i * 0.4]);
    for (let i = 6; i >= 0; i--) flag.push([70 + i * 4, 22 + bob + Math.sin(p * 3 - i * 0.9) * i * 0.4]);
    poly(flag, (x, y) => {
      const v = y - 10 - bob - Math.sin(p * 3 - (x - 70) / 4 * 0.9) * (x - 70) / 4 * 0.4;
      return v < 4 ? 0.95 : v < 8 ? 0 : 0.5;
    }, 2);
    bake("hull", hull, 0, bob);
    // 運河の波
    for (let k = 0; k < 2; k++) {
      const y = 134 + k * 8, ph = k ? -p : p, pts = [];
      for (let x = 18 + k * 6; x <= 138 - k * 6; x += 4) pts.push([x, y + Math.sin(x * 0.2 + ph) * 2.2]);
      if (!k) {
        path(pts, 5, 0.55, 1.5);
        path(pts.map(q => [q[0], q[1] - 1]), 1.6, 0);
      } else {
        for (let i = 0; i + 4 < pts.length; i += 7) path(pts.slice(i, i + 5), 2.4, 1);
      }
    }
    for (let i = 0; i < 4; i++) {
      const u = (t * 3 + i / 4) % 1;
      ell(22 + i * 2 - u * 6, 130 - Math.sin(u * Math.PI) * 9, 2.4 - u, 2.4 - u, 0, 1.3);
    }
    twinkle(f, 8, 36, 40, 7);
    twinkle(f, 30, 134, 130, 5);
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
return veh_dutch_tjalk_sailboat_mono;
},
function(){
const bld_swiss_salt_graduation_tower_mono = (() => {
  // 小枝の壁を塩水が伝い落ちる木造の製塩塔　1bit 12fps 48コマ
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

  // 木骨の塔に小枝を積んだ製塩塔と、伝い落ちる塩水と白い霧
  function twigs(x, y) {
    const row = y >> 2, n = hash((x + row * 3) >> 2, row), m = hash(x, y);
    const slash = (x + y * ((row & 1) * 2 - 1) + (n * 9 | 0)) % 6;
    if (((slash + 6) % 6) < 2) return n > 0.55 ? 0.15 : 0.5;
    return m > 0.9 ? 0.35 : 0.96;
  }
  const wood = base => (x, y) => (Math.sin((y * 1.6 + Math.sin(x * 0.2) * 2)) > 0.85 ? 1 : base);
  function tower() {
    // 屋根
    poly([[38, 13], [118, 13], [138, 36], [18, 36]], (x, y) => (y % 6 === 0 || (x + (Math.floor(y / 6) % 2) * 5) % 10 === 0 ? 1 : cl((x - 30) / 130 + 0.15)), 3);
    seg(40, 14, 116, 14, 2, 0);
    // 小枝の壁
    rr(28, 38, 100, 94, 1, twigs, 2.5);
    // 骨組み
    rr(20, 34, 116, 8, 2, wood(0.12), 2.5);
    for (const y of [70, 101]) rr(24, y, 108, 7, 1, wood(0.2), 2);
    for (const x of [25, 74, 123]) rr(x, 40, 9, 92, 1, tubeX(x, x + 8, 0.08, 0.6), 2);
    for (const [a, b, c, d] of [[34, 44, 44, 68], [122, 44, 112, 68]]) seg(a, b, c, d, 3.4, 0.2, 1.5);
    // 受け槽と土台
    rr(16, 129, 124, 16, 3, (x, y) => ((x % 14 === 0) ? 1 : y > 138 ? 0.6 : 0.28), 3);
    seg(19, 132, 137, 132, 2.4, 0);
    seg(17, 140, 139, 140, 1.6, 1);
  }
  function puff(x, y, r) {
    const q = [[-r * 0.8, 1, r * 0.65], [r * 0.85, 1, r * 0.6], [0, -r * 0.3, r]];
    for (const [a, b, s] of q) ell(x + a, y + b, s, s * 0.8, 0, 1.6);
    for (const [a, b, s] of q) ell(x + a, y + b, s - 1.2, s * 0.8 - 1.2, ball(x + a, y + b, s + 1, s, 0, 0.3), 0);
  }
  function scene(f, t, p) {
    bake("tower", tower);
    // 上の樋から伝い落ちる塩水
    for (let i = 0; i < 18; i++) {
      const x = [38, 46, 55, 63, 69, 88, 96, 105, 113, 42, 59, 92, 110, 50, 100, 66, 117, 84][i];
      const u = (t * (i % 2 ? 2 : 3) + hash(i, 9)) % 1;
      const y = Math.round(43 + u * 84);
      if ((y > 68 && y < 79) || (y > 99 && y < 110)) continue;
      seg(x, y - 5, x, y, 1.4, 0, 1);
      ell(x, y + 1, 1.6, 2, 0, 1);
    }
    for (const x of [40, 57, 91, 108]) if ((f + x) % 12 < 6) { dot(x - 3, 130, 2); dot(x + 3, 130, 2); dot(x, 128, 2); }
    const d = Math.sin(p) * 5;
    puff(28 + d, 119, 10);
    puff(126 - d, 112 + Math.cos(p) * 2, 11);
    puff(84 + d * 1.4, 127, 8.5);
    puff(130 + d * 0.6, 60 - Math.cos(p) * 2, 6.5);
    twinkle(f, 4, 20, 56, 5);
    twinkle(f, 18, 134, 20, 6);
    twinkle(f, 34, 64, 90, 5);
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
return bld_swiss_salt_graduation_tower_mono;
},
function(){
const eq_cloud_feather_boots_mono = (() => {
  // 踵に綿雲の羽飾りが浮かぶ空駆けの白靴　1bit 12fps 48コマ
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

  // 編み上げの白い短靴一足と、踵の銀翼と綿雲
  function wing(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    for (const [u, v, len] of [[36, -26, 1], [38, -11, 0.9], [33, 3, 0.8], [24, 13, 0.7]]) {
      const f = bez(P(0, 0), P(u * 0.3, v - 9 * len), P(u * 0.8, v - 6), P(u, v), 10)
        .concat(bez(P(u, v), P(u * 0.82, v + 9), P(u * 0.4, v + 13), P(0, 9), 10));
      poly(f, grad(x, y - 12, x + u, y + v + 8, 0, 0.55), 2);
      path(bez(P(3, 3), P(u * 0.35, v * 0.35), P(u * 0.6, v * 0.7), P(u * 0.84, v * 0.92), 8), 1.3, 1);
    }
    ell(x + 1, y + 3, 6, 6, ball(x + 1, y + 3, 6, 6, 0.1, 0.8), 2);
  }
  function cloud(x, y, k) {
    const q = [[-11, 3, 8], [11, 3, 8], [0, -3, 11], [2, 5, 9]];
    for (const [a, b, r] of q) ell(x + a * k, y + b * k, r * k, r * k * 0.85, 0, 2.2);
    for (const [a, b, r] of q) ell(x + a * k, y + b * k, r * k - 0.5, r * k * 0.85 - 0.5, ball(x + a * k - 1, y + b * k - 2, r * k + 2, r * k + 1, 0, 0.45), 0);
  }
  function boot(dx, dy, base) {
    const P = q => [q[0] + dx, q[1] + dy];
    const shape = bez([46, 8], [58, 4], [72, 4], [80, 8], 6)
      .concat(bez([80, 8], [78, 30], [84, 44], [82, 60], 10))
      .concat([[78, 68], [20, 68]])
      .concat(bez([20, 68], [4, 66], [4, 48], [22, 44], 10))
      .concat(bez([22, 44], [38, 40], [48, 34], [46, 8], 12)).map(P);
    poly(shape, (x, y) => {
      const u = x - dx, v = y - dy;
      return cl(base + Math.max(0, u - 58) / 40 + Math.max(0, v - 52) / 34);
    }, 3);
    // 靴底と踵
    path([P([10, 66]), P([30, 70]), P([80, 70])], 6, 0.72, 2);
    path([P([12, 65]), P([30, 68]), P([79, 68])], 1.4, 0);
    rr(64 + dx, 72 + dy, 17, 6, 2, 0.85, 2);
    // 編み上げ
    path(bez([48, 12], [50, 34], [40, 42], [24, 48], 12).map(P), 1.4, 1);
    path(bez([59, 12], [61, 36], [50, 47], [32, 52], 12).map(P), 1.4, 1);
    for (const [a, b, c, d] of [[49, 16, 60, 23], [49, 25, 60, 32], [46, 34, 56, 42], [38, 41, 45, 50]]) {
      seg(a + dx, b + dy, c + dx, d + dy, 2, 1);
      seg(c + 1 + dx, b + dy, a - 1 + dx, d + dy, 2, 1);
    }
    path([P([47, 11]), P([38, 8]), P([40, 18]), P([52, 13]), P([60, 6]), P([62, 17]), P([52, 14])], 2.2, 1);
    // 履き口の折り返し
    rr(43 + dx, 5 + dy, 40, 9, 4, hatch(4, 1, 0, 2), 2);
    path(bez([8, 56], [16, 50], [28, 56], [30, 68], 10).map(P), 1.6, 1);
  }
  function scene(f, t, p) {
    const a = Math.round(Math.sin(p) * 3), b = Math.round(Math.sin(p - 1.2) * 3), flap = Math.sin(p * 2) * 0.16;
    bake("boot1", () => boot(34, 13, 0.3), 0, a);
    wing(111, 48 + a, -0.2 + flap);
    cloud(114, 82 + Math.round(Math.sin(p * 2) * 2), 0.82);
    bake("boot2", () => boot(8, 55, 0), 0, b);
    wing(92, 96 + b, 0.02 + flap);
    cloud(101, 129 + Math.round(Math.sin(p * 2 + 2) * 2), 1);
    // 浮揚の線
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1, x = 24 + i * 19, l = 5 + Math.sin(u * Math.PI) * 6;
      if (u < 0.85) seg(x - l, 140 + (i % 2) * 4, x + l, 140 + (i % 2) * 4, 2, 1);
    }
    twinkle(f, 3, 30, 34, 8);
    twinkle(f, 19, 134, 70, 6);
    twinkle(f, 35, 22, 82, 6);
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
return eq_cloud_feather_boots_mono;
},
function(){
const nat_milkweed_pod_fluff_mono = (() => {
  // 割れた緑の鞘から絹糸の綿毛が溢れるトウワタ実　1bit 12fps 48コマ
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

  // 縦に裂けたトウワタの実と、溢れて飛び立つ絹の綿毛と種
  function seedShape(x, y, a) {
    ell(x, y, 6.5, 3.8, ball(x - 1, y - 1, 8, 5, 0.45, 0.5), 1.8, a);
    seg(x - Math.cos(a) * 3, y - Math.sin(a) * 3 - 1, x + Math.cos(a) * 2, y + Math.sin(a) * 2 - 1, 1, 0);
  }
  function tuft(x, y, a, len, spread) {
    const tips = [];
    for (let i = -3; i <= 3; i++) {
      const th = a + i * spread, l = len * (1 - Math.abs(i) * 0.07);
      tips.push(bez([x, y], [x + Math.cos(th) * l * 0.4, y + Math.sin(th) * l * 0.4],
        [x + Math.cos(th) * l * 0.75, y + Math.sin(th) * l * 0.75 - 1], [x + Math.cos(th + i * 0.06) * l, y + Math.sin(th + i * 0.06) * l], 8));
    }
    for (const q of tips) path(q, 1.2, 0, 1.3);
    for (const q of tips) path(q, 1, 0);
    seedShape(x, y, a);
  }
  function pod() {
    // 茎と葉
    path(bez([17, 142], [26, 136], [30, 128], [38, 124], 12), 7, 0.45, 2.5);
    const leaf = bez([32, 132], [52, 126], [76, 132], [88, 146], 12).concat(bez([88, 146], [68, 148], [44, 146], [32, 132], 12));
    poly(leaf, (x, y) => ((y - 132) - (x - 32) * 0.24 < 0 ? 0.28 : 0.68), 2.5);
    path(bez([34, 133], [52, 135], [68, 139], [84, 145], 10), 1.4, 0);
    // 奥の鞘
    const rear = bez([36, 124], [34, 78], [78, 34], [134, 16], 20).concat(bez([134, 16], [104, 52], [70, 90], [36, 124], 20));
    poly(rear, grad(50, 100, 120, 30, 0.95, 0.6), 2.5);
  }
  function front() {
    const shell = bez([34, 127], [68, 122], [128, 82], [137, 14], 24)
      .concat(bez([137, 14], [112, 62], [82, 106], [34, 127], 24));
    poly(shell, (x, y) => {
      const d = (x - 34) * 0.7 + (y - 127) * 0.71;
      return cl(0.1 + d / 34 + (hash(x >> 1, y >> 1) > 0.88 ? 0.35 : 0));
    }, 3);
    path(bez([38, 125], [80, 112], [118, 76], [135, 24], 22), 1.4, 0);
    for (let i = 0; i < 12; i++) {
      const q = bez([46, 123], [86, 113], [122, 84], [132, 44], 11)[i];
      ell(q[0], q[1], 1.6, 1.6, 0, 1);
    }
  }
  function scene(f, t, p) {
    bake("pod", pod);
    // 鞘からあふれる絹の綿毛
    const fluff = [[58, 92, 17], [72, 78, 20], [89, 64, 19], [104, 48, 16], [68, 92, 13], [115, 37, 11]];
    for (let i = 0; i < fluff.length; i++) {
      const [x, y, r] = fluff[i];
      ell(x + Math.sin(p + i) * 1.4 - 4, y - 5 + Math.cos(p + i * 2) * 1.2, r, r * 0.86, ball(x - 7, y - 10, r + 5, r + 3, 0, 0.42), 1.6);
    }
    for (let i = 0; i < 6; i++) {
      const [x, y, r] = fluff[i];
      for (let k = 0; k < 4; k++) {
        const a = 2.6 + k * 0.55 + Math.sin(p + i) * 0.08;
        path(bez([x + 2, y], [x - 5 + Math.cos(a) * 5, y - 6], [x - 4 + Math.cos(a) * r * 0.8, y - 5 + Math.sin(a) * r * 0.7], [x - 4 + Math.cos(a) * r, y - 5 + Math.sin(a) * r], 8), 1, hatch(3, 1, 0, 1), "in");
      }
    }
    for (const [x, y, a] of [[60, 98, 2.3], [74, 85, 2.1], [87, 70, 2.4], [99, 58, 2.0], [70, 72, 2.6], [91, 53, 2.2]]) seedShape(x, y, a);
    bake("front", front);
    // 鞘の外へなびく絹糸
    for (let i = 0; i < 7; i++) {
      const [x, y] = [[50, 96], [56, 80], [66, 66], [78, 55], [92, 45], [106, 36], [46, 110]][i], w = Math.sin(p + i * 1.3) * 4;
      path(bez([x, y], [x - 8, y - 6], [x - 16, y - 4 + w], [x - 24 - (i % 3) * 3, y - 12 + w], 10), 1.2, 0, 1.2);
    }
    // 一房ずつ風に飛び立つ
    for (const [sx, sy, ph, dx, dy] of [[72, 74, 0, -46, -44], [90, 56, 0.34, -30, -36], [58, 90, 0.67, -38, -18]]) {
      const u = (t + ph) % 1;
      const x = sx + dx * u + Math.sin(u * TAU) * 4, y = sy + dy * u - Math.sin(u * Math.PI) * 6;
      const grow = Math.min(1, u * 5, (1 - u) * 5);
      if (grow > 0.25) tuft(x, y + 7, -Math.PI / 2 - 0.25 + Math.sin(u * TAU) * 0.2, 23 * grow, 0.3);
    }
    twinkle(f, 6, 28, 82, 6);
    twinkle(f, 22, 66, 34, 7);
    twinkle(f, 38, 126, 110, 6);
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
return nat_milkweed_pod_fluff_mono;
},
function(){
const mon_mosaic_tile_gecko_mono = (() => {
  // 青白タイルの体を持つ壁這いのタイルヤモリ　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  // 花タイル。光る順番は体の上から下へ
  function tiles(f) {
    return (x, y) => {
      const u = x - 71, v = y - 8;
      const cx = Math.floor(u / 14), cy = Math.floor(v / 14);
      const i = mod(u, 14) - 7, j = mod(v, 14) - 7;
      if (i === -7 || j === -7) return K;
      const lit = mod(f - cy * 4 - cx * 2, 48) < 6;
      const ai = Math.abs(i), aj = Math.abs(j), r = Math.hypot(i, j);
      if (mod(cx + cy, 2)) {
        if (r < 1.6) return K;
        const petal = (ai < 2.5 && aj > 1.5 && aj < 5.5) || (aj < 2.5 && ai > 1.5 && ai < 5.5);
        if (petal) return lit ? W : K;
        return lit && bay(x, y) < 0.25 ? K : W;
      }
      if (r < 2.2) return W;
      if (ai + aj < 5.5) return K;
      if (ai + aj > 9.5) return lit ? W : K;
      return bay(x, y) < (lit ? 0.05 : 0.45) ? K : W;
    };
  }
  function foot(x, y, a) {
    for (let k = -2; k <= 2; k++) {
      const d = a + k * 0.55, ex = x + Math.cos(d) * 11, ey = y + Math.sin(d) * 11;
      line(x, y, ex, ey, W, 4);
      ell(ex, ey, 3, 3, W);
    }
    ell(x, y, 5, 5, W);
  }
  function art(f, ph) {
    const sw = Math.sin(ph * 3);
    const tile = tiles(f);
    // うずまきしっぽ
    part(() => {
      const pts = bez([73, 98], [68, 126], [84, 141], [105, 133]);
      for (let i = 0; i <= 64; i++) {
        const t = i / 64, a = 1.35 - t * 5.6, r = 21 * (1 - t * 0.74);
        pts.push([106 + Math.cos(a) * r, 113 + Math.sin(a) * r]);
      }
      for (let i = 1; i < pts.length; i++) {
        const t = i / pts.length, k = sw * 6 * t * t;
        const w = 17 * (1 - t) + 4;
        line(pts[i - 1][0] + k, pts[i - 1][1], pts[i][0] + k, pts[i][1], W, w);
      }
      recolor(tile);
    }, 2);
    // 四本の足
    for (const [sx, sy, mx, my, ex, ey, a] of [
      [62, 56, 39, 61, 31, 43, -2.0], [86, 56, 109, 61, 117, 43, -1.14],
      [62, 89, 40, 95, 33, 115, 2.3], [86, 89, 106, 86, 123, 78, -0.15]]) {
      part(() => {
        line(sx, sy, mx, my, W, 12);
        line(mx, my, ex, ey, W, 9);
        foot(ex, ey, a);
      }, 2);
      for (const t of [0.3, 0.75]) {
        const x = sx + (mx - sx) * t, y = sy + (my - sy) * t;
        poly([[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]], K); px(x, y, W);
      }
      line(mx, my, ex, ey, D(0.3), 3);
    }
    // 胴
    part(() => {
      ell(74, 73, 18, 33, W);
      recolor(tile);
    }, 3);
    arc(74, 73, 14, 29, 0.2, 1.5, D(0.5), 3);
    // 頭
    part(() => {
      ell(74, 34, 21, 18, W);
      ell(74, 22, 13, 11, W);
    }, 3);
    arc(74, 34, 17, 14, 0.3, 2.84, D(0.35), 3);
    const blink = f >= 38 && f < 41;
    for (const ex of [57, 91]) {
      part(() => ell(ex, 30, 9, 9, W), 3);
      if (blink) arc(ex, 27, 6, 5, 0.4, 2.74, K, 3);
      else { ell(ex, 31, 6, 6.5, K); rect(ex - 4, 26, 3, 3, W); px(ex + 2, 34, W); }
    }
    // 額の花タイル
    for (const [dx, dy] of [[0, -6], [0, 6], [-6, 0], [6, 0]]) ell(74 + dx, 27 + dy, 3, 3, D(0.55));
    ell(74, 27, 2.5, 2.5, K); px(74, 27, W);
    px(70, 16, K); px(71, 16, K); px(77, 16, K); px(78, 16, K);
    arc(74, 38, 9, 7, 0.55, 2.6, K, 2);
    ell(62, 41, 3, 2, D(0.5)); ell(86, 41, 3, 2, D(0.5));
    twinkle(f, 4, 64, 60, 7);
    twinkle(f, 18, 86, 84, 7);
    twinkle(f, 32, 118, 122, 8);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_mosaic_tile_gecko_mono;
},
function(){
const char_ice_harvester_saw_mono = (() => {
  // 長い氷のこぎりで凍湖から氷を切り出す氷切り職人　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  function art(f, ph) {
    const s = Math.sin(ph * 2), dx = Math.round(-6 * s), dy = Math.round(-9 * s);
    // 凍った湖面
    part(() => ell(78, 132, 63, 11, W), 2);
    for (const [x, y, w] of [[21, 134, 14], [40, 139, 22], [84, 136, 14], [112, 131, 20], [66, 128, 10]]) line(x, y, x + w, y, D(0.5));
    path([[52, 141], [58, 136], [68, 137], [72, 133]], K);
    // 脚と長靴
    for (const [hx, fx] of [[97, 87], [115, 124]]) {
      part(() => line(hx, 104, fx, 128, D(0.82), 14), 2);
      part(() => { ell(fx - 4, 132, 11, 6, K); rect(fx - 6, 124, 13, 8, K); }, 1, W);
      line(fx - 10, 130, fx - 3, 129, W);
      line(fx - 6, 124, fx + 6, 124, W, 3);
    }
    // 厚手の赤い防寒コート
    part(() => poly([[93, 58], [116, 55], [129, 70], [134, 112], [116, 116], [88, 113], [86, 82]], orb(104, 82, 34, 40, 0.3, 0.92)), 3);
    line(105, 62, 101, 112, K, 2);
    line(108, 62, 104, 112, W);
    for (let y = 68; y < 106; y += 12) ell(110 - (y - 68) / 9, y, 2.5, 2.5, W);
    part(() => poly([[87, 108], [134, 107], [135, 115], [87, 117]], (x, y) => (bay(x, y) < 0.15 || (x % 5 === 0 && y % 3) ? K : W)), 2);
    line(88, 94, 133, 93, K, 5);
    rect(96, 91, 8, 7, W); rect(98, 93, 4, 3, K);
    // 顔・ひげ・毛糸帽
    part(() => ell(104, 45, 14, 13, orb(100, 40, 22, 20, 0, 0.55)), 2);
    part(() => {
      poly([[90, 48], [97, 52], [106, 49], [118, 46], [116, 60], [106, 70], [97, 66], [91, 59]], W);
      for (const [x, y] of [[92, 58], [100, 66], [110, 65], [116, 54]]) ell(x, y, 4, 4, W);
    }, 2);
    for (const [x, y] of [[97, 57], [104, 60], [111, 55], [103, 66], [95, 62]]) arc(x, y, 3, 3, 0.2, 2.4, K);
    ell(98, 52, 6, 2.5, D(0.5));
    ell(94, 46, 4, 3.5, D(0.45));
    ell(99, 41, 1.8, 2.2, K); ell(109, 40, 1.8, 2.2, K);
    line(95, 37, 101, 36, K, 2); line(107, 35, 113, 36, K, 2);
    part(() => poly([[89, 31], [91, 19], [99, 12], [111, 11], [120, 18], [121, 30]], (x, y) => (mod(x + Math.floor(y / 3), 6) < 2 ? K : W)), 2);
    part(() => rr(87, 26, 36, 8, 3, hatch(4, 1, 0, 2)), 2);
    part(() => ell(107, 13, 7, 6, W), 2);
    for (const [x, y] of [[104, 10], [109, 14], [110, 9], [105, 15]]) px(x, y, K);
    // 角氷
    part(() => {
      poly([[16, 92], [30, 80], [70, 80], [56, 92]], W);
      poly([[16, 92], [56, 92], [56, 128], [16, 128]], (x, y) => (mod(x + y, 17) < 2 || (mod(x + y, 17) === 5) ? K : (bay(x, y) < 0.08 ? K : W)));
      poly([[56, 92], [70, 80], [70, 116], [56, 128]], D(0.5));
    }, 3);
    line(16, 92, 56, 92, K, 2); line(56, 92, 56, 128, K, 2); line(56, 92, 70, 80, K, 2);
    line(19, 96, 19, 123, W, 3); line(23, 95, 52, 95, W, 2);
    line(38, 82, 50, 90, K, 2);
    // 長柄の氷鋸（柄の向きに前後する）
    const hx = 82 + dx, hy = 83 + dy;
    part(() => {
      poly([[hx - 9, hy + 13], [36 + dx * 0.35, 101], [40 + dx * 0.35, 113], [hx - 1, hy + 19]], D(0.12));
      for (let t = 0.04; t < 0.96; t += 0.1) {
        const bx = 40 + dx * 0.35 + (hx - 41 - dx * 0.35) * t, by = 113 + (hy - 94) * t;
        poly([[bx, by - 1], [bx + 1, by + 6], [bx + 7, by - 4]], W);
      }
    }, 2);
    line(hx - 8, hy + 16, 39 + dx * 0.35, 107, D(0.5), 2);
    part(() => line(hx - 6, hy + 15, hx + 8, hy - 2, D(0.25), 6), 2);
    part(() => line(hx + 1, hy - 10, hx + 17, hy + 4, D(0.6), 6), 2);
    // 腕と手袋
    part(() => {
      line(115, 68, 108, 87, D(0.72), 13);
      line(108, 90, hx + 10, hy + 3, D(0.72), 11);
    }, 2);
    line(115, 66, 111, 80, W);
    part(() => ell(hx + 9, hy + 2, 7, 6, orb(hx + 6, hy - 1, 9, 8, 0.05, 0.7)), 2);
    part(() => ell(hx + 3, hy - 5, 6, 5.5, orb(hx + 1, hy - 8, 8, 7, 0.05, 0.6)), 2);
    // 舞う氷粉
    for (let i = 0; i < 7; i++) {
      const t = mod(f * 2 + i * 7, 48) / 48;
      const x = 44 - t * (10 + i * 4) + (i % 3) * 8, y = 88 - Math.sin(t * Math.PI) * (12 + i * 3) + t * 8;
      if (t < 0.85) part(() => ell(x, y, t < 0.4 ? 2 : 1, t < 0.4 ? 2 : 1, W), 1);
    }
    twinkle(f, 10, 30, 106, 7);
    twinkle(f, 34, 62, 88, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_ice_harvester_saw_mono;
},
function(){
const tool_leather_edge_creaser_mono = (() => {
  // 革の縁へ美しい飾り溝を引く熱した真鍮念引き　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  function art(f, ph) {
    const m = Math.round(7 * Math.sin(ph)), n = Math.round(-2 * Math.sin(ph));
    // 革の帯
    part(() => {
      poly([[12, 108], [34, 92], [146, 92], [124, 108]], (x, y) => (bay(x, y) < 0.2 || (x * 7 + y * 13) % 19 === 0 ? K : W));
      poly([[12, 108], [124, 108], [124, 134], [12, 134]], D(0.68));
      poly([[124, 108], [146, 92], [146, 117], [124, 134]], D(0.88));
    }, 3);
    line(13, 108, 123, 108, K, 2); line(14, 110, 122, 110, W);
    line(125, 108, 145, 93, K, 2);
    // 縁の飾り溝と縫い目
    line(22, 104, 126, 104, K, 2); line(22, 106, 126, 106, W);
    line(30, 98, 134, 98, K);
    for (let x = 20; x < 118; x += 10) line(x, 122, x + 5, 120, W, 2);
    for (let x = 16; x < 122; x += 3) px(x, 130 + (x % 2), W);
    // 加熱した真鍮の頭と軸
    part(() => poly([[34 + m, 89], [47 + m, 79], [57 + m, 88], [52 + m, 93], [47 + m, 88], [39 + m, 100], [33 + m, 99], [37 + m, 92], [30 + m, 98], [26 + m, 95]], (x, y) => (bay(x, y) < 0.22 ? K : W)), 2);
    line(31 + m, 95, 40 + m, 88, K); line(37 + m, 98, 45 + m, 88, K);
    line(38 + m, 88, 46 + m, 82, W, 2);
    part(() => line(50 + m, 84, 75 + m, 63 + n, cyl(52 + m, 80 + m, 0.05, 0.6), 8), 2);
    line(51 + m, 82, 73 + m, 63 + n, W, 2);
    line(54 + m, 85, 76 + m, 66 + n, D(0.55), 2);
    // 口金
    part(() => line(75 + m, 63 + n, 87 + m, 52 + n, W, 15), 2);
    for (const k of [0, 5, 10]) line(72 + m + k, 56 + n - k * 0.85, 83 + m + k, 68 + n - k * 0.85, K);
    line(75 + m, 67 + n, 88 + m, 56 + n, D(0.5), 3);
    // 濃い木の柄
    part(() => {
      line(89 + m, 50 + n, 102 + m, 40 + n, K, 16);
      line(100 + m, 41 + n, 122 + m, 22 + n, K, 25);
      ell(122 + m, 23 + n, 13, 13, K);
    }, 2);
    for (const k of [-5, 2, 8]) path(bez([91 + m + k * 0.5, 49 + n + k], [104 + m + k, 40 + n + k * 0.6], [112 + m + k * 0.5, 28 + n + k], [126 + m + k * 0.4, 18 + n + k * 0.7]), k === -5 ? W : D(0.3), k === -5 ? 3 : 1);
    ell(120 + m, 15 + n, 3, 2, W);
    line(91 + m, 46 + n, 97 + m, 55 + n, W);
    // 温熱のゆらめき
    for (let i = 0; i < 3; i++) {
      const t = mod(f + i * 16, 48) / 48;
      const x = 22 + i * 13 + m, y = 84 - t * 26 - i * 5;
      if (t < 0.7) part(() => path([[x, y + 8], [x - 3, y + 4], [x + 2, y], [x - 1, y - 4]], W, t < 0.45 ? 3 : 2), 1);
    }
    twinkle(f, 2, 30 + m, 92, 8);
    twinkle(f, 20, 62 + m, 72, 6);
    twinkle(f, 34, 110 + m, 30, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_leather_edge_creaser_mono;
},
function(){
const ui_sticky_drawer_slide_mono = (() => {
  // 画面の右端からすっと引き出すドロワーUI　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  function art(f, ph) {
    const ease = t => t * t * (3 - 2 * t);
    const g = mod(f + 18, 48);
    const o = g < 12 ? ease(g / 12) : g < 28 ? 1 : g < 40 ? ease((40 - g) / 12) : 0;
    const left = Math.round(127 - 57 * o);
    part(() => rr(15, 22, 126, 112, 10, W), 3);
    // 上部バー
    rect(15, 38, 127, 2, K);
    ell(22, 29, 3.5, 3.5, K);
    ell(33, 29, 3.5, 3.5, D(0.5)); arc(33, 29, 4, 4, 0, 6.3, K);
    arc(44, 29, 3.5, 3.5, 0, 6.3, K);
    rr(58, 24, 72, 10, 5, D(0.18));
    arc(65, 29, 2.5, 2.5, 0, 6.3, K); line(67, 31, 69, 33, K);
    // 本文の仮置き（開くと少し暗くなる）
    rr(20, 46, 62, 16, 4, D(0.25));
    ell(29, 54, 5, 5, K); line(38, 51, 74, 51, K, 3); line(38, 57, 62, 57, K);
    for (const x of [20, 72]) {
      rr(x, 70, 44, 34, 4, D(0.14));
      poly([[x + 6, 98], [x + 18, 82], [x + 26, 91], [x + 31, 86], [x + 39, 98]], D(0.6));
      ell(x + 33, 78, 4, 4, K);
      line(x + 3, 110, x + 40, 110, K, 3); line(x + 3, 117, x + 28, 117, D(0.5), 3);
    }
    line(20, 126, 96, 126, D(0.4), 2);
    if (o > 0.05) for (let y = 39; y < 135; y++) for (let x = 14; x < left - 3; x++) if (bay(x, y) < 0.3 * o && cur[y * S + x] === W) px(x, y, K);
    // 引き出しパネル
    part(() => rr(left, 19, 143 - left, 118, 6, (x, y) => (bay(x, y) < 0.82 - 0.25 * clamp((143 - x) / 80) ? K : W)), 3);
    rect(left + 2, 22, 2, 112, W);
    if (143 - left > 30) {
      const w = 143 - left;
      for (let i = 0; i < 3; i++) {
        const y = 48 + i * 26, x = left + 10 + Math.round((1 - o) * i * 10);
        const lim = 136;
        part(() => rr(x, y, 12, 12, 3, W), 1);
        if (x + 40 < lim + 6) {
          part(() => rr(x + 17, y + 1, Math.min(w - 36, 30 - i * 4), 4, 2, W), 1);
          part(() => rr(x + 17, y + 9, Math.min(w - 40, 20 + i * 3), 2, 1, W), 1);
        }
        if (i === 0) ell(x + 6, y + 6, 2.5, 2.5, K);
        if (i === 1) rect(x + 3, y + 3, 6, 6, K);
        if (i === 2) poly([[x + 6, y + 2], [x + 10, y + 9], [x + 2, y + 9]], K);
      }
      part(() => { line(128, 26, 136, 34, W, 2); line(136, 26, 128, 34, W, 2); }, 1);
    }
    // つまみと向きの矢印
    part(() => rr(left - 8, 66, 12, 30, 5, W), 2);
    const dir = g < 28 ? -1 : 1;
    path([[left - 2 - dir * 2, 75], [left - 2 + dir * 3, 81], [left - 2 - dir * 2, 87]], K, 2);
    for (let i = 0; i < 3; i++) {
      const t = mod(g, 12);
      const moving = g < 12 || (g >= 28 && g < 40);
      if (moving) part(() => line(left - 18 - t / 2 + (g < 12 ? 0 : -4), 72 + i * 9, left - 13 - t / 2 + (g < 12 ? i % 2 * 3 : -4), 72 + i * 9, W, 2), 1);
    }
    twinkle(f, 40, left + 2, 24, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_sticky_drawer_slide_mono;
},
function(){
const ani_rosy_maple_moth_mono = (() => {
  // 苺ピンクとレモン黄のふわふわモモイロヤママユ　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  function fur(cx, cy, rx, ry, c, spikes, len) {
    const p = [];
    for (let i = 0; i < spikes * 2; i++) {
      const a = i / (spikes * 2) * Math.PI * 2, k = i % 2 ? len : 0;
      p.push([cx + Math.cos(a) * (rx + k), cy + Math.sin(a) * (ry + k)]);
    }
    poly(p, c);
  }
  function art(f, ph) {
    const flap = 0.5 - 0.5 * Math.cos(ph * 4), sx = 1 - 0.3 * flap;
    const bob = Math.round(2 * Math.sin(ph * 4));
    const pink = (x, y) => (bay(x, y) < 0.5 ? K : W);
    for (const s of [-1, 1]) {
      const X = (dx, y) => [78 + s * dx * sx * 0.93, y + bob];
      const lift = -9 * flap;
      // 後ろ羽
      part(() => poly([X(10, 86), X(40, 90), X(52, 108 + lift / 2), X(46, 126 + lift / 2), X(30, 130), X(14, 114)], W), 3);
      poly([X(34, 93), X(49, 108 + lift / 2), X(44, 123 + lift / 2), X(31, 127), X(33, 112)], pink);
      line(...X(14, 92), ...X(30, 112), K);
      // 前羽
      const top = bez(X(8, 66), X(22, 40 + lift), X(52, 22 + lift), X(68, 30 + lift));
      const side = bez(X(68, 30 + lift), X(70, 52 + lift), X(52, 86), X(34, 92));
      part(() => poly(top.concat(side, [X(10, 86)]), pink), 3);
      // レモン色の帯
      part(() => poly([X(12, 70), X(30, 55 + lift * 0.6), X(50, 44 + lift), X(56, 52 + lift), X(46, 70 + lift / 2), X(30, 83), X(12, 82)], (x, y) => (bay(x, y) < 0.08 ? K : W)), 1);
      for (const [a, b] of [[62, 33 + lift], [52, 52 + lift], [36, 72]]) line(...X(10, 75), ...X(a, b), D(0.5));
      for (const [a, b] of [[60, 35], [63, 47], [55, 64], [45, 79]]) ell(...X(a, b + lift * (b < 70 ? 1 : 0.4)), 2.5, 2.5, W);
    }
    // 羽状の触角
    for (const s of [-1, 1]) {
      const sway = Math.sin(ph * 2) * 2;
      const p = bez([78 + s * 7, 52 + bob], [78 + s * 10, 36 + bob], [78 + s * 20 + sway, 24 + bob], [78 + s * 32 + sway, 18 + bob]);
      part(() => {
        path(p, W, 3);
        for (let i = 3; i < 18; i += 2) {
          const q = p[i], w = i > 14 ? 4 : 6;
          line(q[0], q[1], q[0] - s * 2, q[1] - w, W, 2);
          line(q[0], q[1], q[0] + s * w, q[1] + 2, W, 2);
        }
      }, 1);
    }
    // ふわふわの胴と頭
    part(() => fur(78, 104 + bob, 14, 24, W, 18, 4), 2);
    for (let k = 0; k < 3; k++) arc(78, 98 + k * 9 + bob, 12 - k * 2, 5, 0.25, 2.89, D(0.6), 3);
    part(() => fur(78, 80 + bob, 19, 14, orb(74, 76 + bob, 26, 22, 0, 0.6), 20, 4), 2);
    part(() => fur(78, 63 + bob, 18, 14, W, 18, 3), 2);
    for (const [x, y] of [[70, 55], [78, 52], [86, 55], [66, 78], [88, 82], [74, 86]]) path([[x - 2, y + 2 + bob], [x, y - 1 + bob], [x + 2, y + 2 + bob]], K);
    const blink = f >= 30 && f < 33;
    for (const ex of [69, 87]) {
      if (blink) arc(ex, 62 + bob, 5, 4, 0.3, 2.84, K, 2);
      else { ell(ex, 64 + bob, 5.5, 6.5, K); rect(ex - 3, 60 + bob, 3, 3, W); px(ex + 2, 67 + bob, W); }
    }
    ell(61, 71 + bob, 3.5, 2, D(0.55)); ell(95, 71 + bob, 3.5, 2, D(0.55));
    path([[75, 72 + bob], [78, 74 + bob], [81, 72 + bob]], K, 2);
    // 小さな足
    for (const s of [-1, 1]) {
      part(() => line(78 + s * 14, 90 + bob, 78 + s * 21, 99 + bob, W, 3), 2);
      part(() => line(78 + s * 11, 110 + bob, 78 + s * 18, 119 + bob, W, 3), 2);
    }
    twinkle(f, 6, 24, 120, 6);
    twinkle(f, 28, 134, 114, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_rosy_maple_moth_mono;
}
]);
