window.pixelBatch("8641-mono",[
function(){
const gui_dungeon_key_ring_mono = (() => {
  // 集めた色違い鍵を束ねる鉄の鍵束スロットUI　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  function bg() {
    // 石と鉄の枠
    const frame = [[20, 12], [136, 12], [144, 20], [144, 136], [136, 144], [20, 144], [12, 136], [12, 20]];
    poly(frame, (x, y) => (x + y < 156 ? 0.72 : 0.3), 3);
    box(21, 21, 114, 114, K, 0);
    box(24, 24, 108, 108, W, 0);
    for (let y = 30; y < 130; y += 6) for (let x = 30 + (y % 12 ? 3 : 0); x < 130; x += 6) dot(x, y, K);
    for (const [x, y] of [[20, 20], [136, 20], [20, 136], [136, 136]]) {
      ell(x, y, 5, 5, ball(x, y, 5, 5, 0.3, 1.3), 2); seg(x - 2, y + 2, x + 2, y - 2, K);
    }
    // 掛け釘
    box(72, 19, 13, 7, hatch(3, 1, 0, 0.3, W), 2);
  }
  function key(ang, len, tone, rim) {
    const ax = 78 + Math.sin(ang) * 24, ay = 44 + Math.cos(ang) * 24;
    const X = (u, v) => [ax + Math.sin(ang) * v + Math.cos(ang) * u, ay + Math.cos(ang) * v - Math.sin(ang) * u];
    // 持ち手の輪
    tube([X(0, -3), X(0, 8)], 3, 3, tone, 2);
    const c = X(0, 17), loop = arc(c[0], c[1], 9, 9, 0, TAU, 0, 30);
    tube(loop, 4.5, 4.5, tone, 2.5);
    path(arc(c[0], c[1], 10, 10, 2.8, 4.6, 0, 12), rim, 1);
    // 軸と歯
    tube([X(0, 28), X(0, len)], 3.5, 3.5, tone, 2.5);
    poly([X(2, len - 17), X(12, len - 17), X(12, len - 11), X(8, len - 11), X(8, len - 7), X(12, len - 7), X(12, len), X(2, len)], tone, 2.5);
    tube([X(-5, 29), X(5, 29)], 2, 2, tone, 2);
    path([X(-1, 33), X(-1, len - 3)], rim, 1);
  }
  function fg(t) {
    const s = i => wave(t, 24, i * 1.4) * 0.07;
    // 鉄の丸輪（奥）
    tube(arc(78, 44, 22, 22, Math.PI, TAU, 0, 24), 4.5, 4.5, hatch(3, 1, -1, 0.75), 2.5);
    key(-0.7 + s(0), 62, 0.12, W);
    key(0.7 + s(2), 62, 0.5, W);
    key(s(1), 63, (x, y) => ((x + y) % 13 < 2 ? 0.55 : 0.97), W);
    // 鉄の丸輪（手前）
    tube(arc(78, 44, 22, 22, 0, Math.PI, 0, 24), 4.5, 4.5, hatch(3, 1, -1, 0.5), 2.5);
    path(arc(78, 44, 23, 23, 0.3, 1.5, 0, 12), W, 1);
    path(arc(78, 44, 23, 23, 3.5, 4.5, 0, 12), W, 2);
    star(78 + Math.sin(s(1)) * 40 - 8, 84, 11 * pulse(t, 10, 9));
    star(82 + Math.sin(s(1)) * 80, 122, 8 * pulse(t, 30, 9));
    star(62, 34, 7 * pulse(t, 42, 8));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_dungeon_key_ring_mono;
},
function(){
const veh_amphibious_duck_car_mono = (() => {
  // 水上も陸も走る水色の水陸両用クラシック車　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  function bg() {}
  function fg(t) {
    const bob = Math.round(wave(t, 24) * 2), Y = y => y + bob;
    // 後部スクリュー
    tube([[35, Y(102)], [24, Y(106)]], 3, 3, 0.3, 2);
    const q = t / 48 * TAU * 4;
    for (let i = 0; i < 3; i++) {
      const a = q + i * TAU / 3, x = 24 + Math.cos(a) * 5, y = Y(106) + Math.sin(a) * 11;
      ell(x, y, 4, 8, i ? 0.7 : W, 2, Math.atan2(Math.cos(a) * 5, -Math.sin(a) * 11));
    }
    ell(24, Y(106), 3, 3, 0.2, 1.5);
    // 座席
    for (const x of [48, 72]) {
      poly([[x, Y(78)], [x - 4, Y(54)], [x + 4, Y(50)], [x + 11, Y(54)], [x + 14, Y(78)]], hatch(4, 1, 0, 0.2, W), 2);
    }
    // 風防とハンドル
    poly([[93, Y(76)], [101, Y(46)], [110, Y(46)], [108, Y(76)]], (x, y) => ((x + y) % 17 < 3 ? W : 0.75), 2);
    seg(101, Y(47), 110, Y(47), K, 2);
    path(arc(90, Y(70), 4, 9, 0, TAU, -0.4, 16), K, 2);
    // 船型の車体
    const hull = [[24, Y(76)], [34, Y(73)], [90, Y(76)], [108, Y(73)], [128, Y(75)], [143, Y(78)], [138, Y(94)], [128, Y(108)], [112, Y(118)], [42, Y(118)], [26, Y(104)]];
    poly(hull, (x, y) => {
      const v = y - bob;
      if (v < 84) return 0.95;
      if (v > 103) return 0.3;
      return 0.66 - (v - 84) / 90;
    }, 3);
    seg(27, Y(84), 136, Y(84), K, 2); seg(29, Y(103), 133, Y(103), W, 2);
    seg(61, Y(85), 61, Y(101), K); seg(86, Y(85), 86, Y(101), K); box(65, Y(90), 9, 3, W, 1);
    // 丸目ライト
    ell(129, Y(87), 8, 8, W, 2); ell(129, Y(87), 5, 5, ball(129, Y(87), 5, 5, 0.3, 1.4), 1);
    box(137, Y(96), 5, 8, W, 1.5);
    // タイヤと泥よけ
    for (const x of [50, 108]) {
      tube(arc(x, Y(116), 15, 15, Math.PI + 0.1, TAU - 0.1, 0, 20), 2.5, 2.5, W, 2);
      ell(x, Y(117), 12, 12, 0.08, 3);
      ell(x, Y(117), 8, 8, W, 0);
      ell(x, Y(117), 4, 4, ball(x, Y(117), 4, 4, 0.25, 1), 1);
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * TAU + t / 48 * TAU;
        dot(x + Math.cos(a) * 6, Y(117) + Math.sin(a) * 6, K);
      }
    }
    // 水面
    const surf = x => 126 + Math.sin(x / 9 - t / 24 * TAU) * 3;
    const water = [];
    for (let x = 14; x <= 142; x += 4) water.push([x, surf(x)]);
    water.push([130, 141], [108, 146], [48, 146], [26, 141]);
    poly(water, (x, y) => (y - surf(x) < 4 ? W : clamp(0.62 - (y - 126) / 40)), 2.5);
    for (let i = 0; i < 6; i++) {
      const x = ((i * 27 - t * 27 / 24) % 108 + 108) % 108 + 22, y = 137 + (i % 2) * 5;
      path([[x, y], [x + 5, y - 2], [x + 10, y]], W, 1);
    }
    // 水しぶき
    for (let i = 0; i < 8; i++) {
      const k = (t + i * 3) % 24, u = k / 24;
      const x = 29 - u * (5 + (i % 3) * 4), y = 122 - Math.sin(u * Math.PI) * (14 + (i % 4) * 8);
      ell(x + (i % 2) * 6, y, 2.6 - u, 3 - u, W, 1.5);
    }
    star(122, 62, 9 * pulse(t, 18, 9));
    star(34, 44, 8 * pulse(t, 40, 9));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_amphibious_duck_car_mono;
},
function(){
const tool_brass_level_bubble_mono = (() => {
  // 緑の気泡で傾きを確かめる木と真鍮の水平器　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  function bg() {
    // マホガニーの木枠
    const wood = (dark) => (x, y) => {
      const w = Math.sin(y * 0.9 + 2.6 * Math.sin(x / 19) + Math.sin(x / 7));
      return w > 0.86 ? 0.75 : w < -0.7 ? 0 : dark;
    };
    poly([[13, 62], [31, 42], [142, 42], [124, 62]], wood(0.42), 3);
    poly([[124, 62], [142, 42], [142, 93], [124, 114]], wood(0.08), 3);
    box(13, 62, 112, 53, wood(0.24), 3);
    path([[15, 63], [123, 63], [141, 44]], W, 1);
    // 真鍮の端金具
    const brass = (x, y) => ((x + y) % 11 < 2 ? W : 0.72 - (y - 62) / 130);
    for (const x of [13, 103]) {
      box(x, 62, 22, 53, brass, 2);
      poly([[x, 62], [x + 18, 42], [x + 39, 42], [x + 21, 62]], 0.9, 2);
      for (const y of [71, 105]) { ell(x + 11, y, 4, 4, W, 2); seg(x + 9, y + 2, x + 13, y - 2, K); }
    }
    // 正面の小窓
    box(40, 75, 59, 27, brass, 2);
    box(45, 80, 49, 17, K, 1);
    // 上面の真鍮板
    poly([[50, 58], [62, 45], [108, 45], [96, 58]], 0.88, 2);
    ell(79, 51, 20, 5, 0.2, 1.5); ell(79, 50, 16, 3, W, 0); ell(79, 50, 4, 2, K, 0);
  }
  function fg(t) {
    // 揺れてぴたりと収まる気泡
    const k = t < 36 ? Math.exp(-t / 13) * Math.cos(t / 36 * TAU * 2.5) : (t - 36) / 12;
    const off = t < 36 ? k * 13 : k * k * (3 - 2 * k) * 13;
    const bx = Math.round(69.5 + off);
    box(47, 82, 45, 13, (x, y) => (y < 85 ? 0.9 : 0.55 - (y - 85) / 40), 0);
    ell(bx, 88, 10, 5.5, W, 1);
    seg(bx - 6, 86, bx - 1, 85, 0.5);
    for (const x of [58, 81]) { seg(x, 80, x, 96, K, 2); seg(x + 2, 81, x + 2, 95, W, 1); }
    seg(48, 83, 90, 83, W);
    // ぴたりと合った合図
    const p = pulse(t, 36, 12);
    if (p > 0.1) {
      for (const [dx, dy] of [[-1, -1], [0, -1.3], [1, -1]]) {
        const x = 69 + dx * 17, y = 33 + (dy + 1) * 14;
        seg(x, y, x + dx * 7 * p, y - 9 * p, K, 3);
      }
    }
    // 真鍮のきらめき
    star(24, 80, 9 * pulse(t, 8, 9));
    star(124, 50, 10 * pulse(t, 22, 9));
    star(116, 98, 8 * pulse(t, 44, 9));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_brass_level_bubble_mono;
},
function(){
const med_finger_splint_frog_mono = (() => {
  // 四本脚で指先を包む蛙型の指副木　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  // 縦円柱の明るさ
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return lo + (hi - lo) * clamp(1 - Math.abs(u - 0.3) * 1.7);
  };
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  function bg() {
    // アルミ板と青いスポンジ
    tube([[78, 40], [78, 108]], 25, 25, (x, y) => ((x * 2 + y) % 23 < 4 ? W : clamp(0.6 - (x - 53) / 90)), 3);
    tube([[78, 41], [78, 107]], 20, 20, (x, y) => (hash(x >> 1, y >> 1) > 0.8 ? 0.8 : 0.2), 1);
    // 指
    tube([[78, 122], [78, 46]], 14, 13, cyl(64, 92, 0.65, 1.3), 3);
    ell(78, 44, 8, 11, ball(78, 44, 11, 14, 0.7, 1.3), 1.5);
    path(arc(78, 42, 5, 7, 3.6, 5.0), W, 2);
    for (const y of [74, 78, 108, 112]) path(arc(78, y - 4, 10, 4, 0.5, 2.64), K);
    // 手の付け根
    poly([[64, 116], [92, 116], [103, 130], [101, 145], [55, 145], [53, 130]], cyl(53, 103, 0.55, 1.25), 3);
    path([[66, 145], [68, 132]], K); path([[90, 145], [88, 132]], K);
    path(arc(78, 120, 12, 4, 0.4, 2.74), K);
  }
  function fg(t) {
    // 四枚の銀の翼がふわっと開閉する
    const open = 0.5 - 0.5 * Math.cos(t / 48 * TAU);
    const metal = (x, y) => ((x + y * 2) % 17 < 3 ? W : clamp(0.92 - Math.abs(x - 62) / 150 - (y % 40) / 200));
    for (const [y, lag] of [[60, 0], [92, 1]]) {
      for (const d of [-1, 1]) {
        const tip = [78 + d * (3 + open * 54), y + 12 - open * (lag ? -6 : 20)];
        const mid = [78 + d * (32 + open * 8), y - 3 - open * 4];
        const q = bez([78 + d * 22, y], mid, mid, tip, 18);
        tube(q, 8.5, 7.5, metal, 2.5);
        tube(q.slice(3), 4, 4, (x, yy) => (hash(x >> 1, yy >> 1) > 0.8 ? 0.95 : 0.45), 1);
        ell(tip[0], tip[1], 3, 3, W, 1.5);
        dot(tip[0], tip[1], K);
      }
    }
    for (const y of [60, 92]) for (const d of [-1, 1]) { ell(78 + d * 23, y, 3.5, 3.5, W, 2); dot(78 + d * 23, y, K); }
    // 支えの合図
    const p = pulse(t, 0, 10);
    if (p > 0.15) for (const d of [-1, 1]) for (let i = -1; i <= 1; i++) {
      seg(78 + d * 36, 80 + i * 7, 78 + d * (36 + p * 10), 80 + i * 11, K, 2);
    }
    star(28, 30, 9 * pulse(t, 18, 9));
    star(128, 40, 10 * pulse(t, 28, 9));
    star(126, 130, 8 * pulse(t, 38, 9));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_finger_splint_frog_mono;
},
function(){
const body_peacock_tail_eye_mono = (() => {
  // 翠と金が輝くクジャクの目玉飾り羽　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  function bg() {}
  const memo = []; // 一度描いたコマは再利用する
  function fg(t) {
    if (memo[t]) { g.set(memo[t]); return; }
    const s = wave(t, 48) * 6;
    const stem = bez([66, 140], [76, 116], [84 + s * 0.4, 96], [78 + s, 56], 40);
    const at = y => {
      let best = stem[0];
      for (const p of stem) if (Math.abs(p[1] - y) < Math.abs(best[1] - y)) best = p;
      return best[0];
    };
    const sheen = t * 6 - 40;
    // 羽枝
    for (let i = 0; i < 15; i++) {
      for (const d of [-1, 1]) {
        const u = i / 14, y = 120 - u * 76, x = at(y), L = 18 + Math.sin(u * Math.PI * 0.8 + 0.25) * 34 + (hash(i, d + 3) - 0.5) * 8;
        const end = [x + d * L + s * u * 0.6 + wave(t, 24, i * 0.5) * 2, y - 12 - u * 17];
        const q = bez([x, y], [x + d * L * 0.35, y - 3], [end[0] - d * 6, end[1] + 14], end, 10);
        const light = Math.abs(q[7][0] + q[7][1] * 0.6 - sheen - 50) < 13;
        tube(q, 2, 1, light ? W : i % 2 ? 0.55 : 0.3, 1.2);
      }
    }
    // 目玉模様
    const ex = 78 + s * 0.9, ey = 54;
    ell(ex, ey + 2, 32, 37, (x, y) => ((Math.atan2(y - ey - 14, x - ex) * 16 + 99 | 0) % 3 === 0 ? K : 0.62), 3);
    ell(ex, ey + 1, 26, 30, ball(ex, ey, 30, 34, 0.7, 1.35), 2);
    ell(ex, ey + 3, 20, 23, hatch(4, 1, 1, 0.3, W), 2);
    ell(ex, ey + 5, 15, 16, ball(ex - 4, ey, 18, 18, 0.45, 0.95), 1.5);
    const notch = arc(ex, ey + 6, 11, 11, 0, TAU, 0, 30);
    poly(notch, 0.04, 1.5);
    poly([[ex - 4, ey + 19], [ex, ey + 10], [ex + 4, ey + 19]], 0.8, 0);
    ell(ex - 4, ey + 2, 3.5, 3, W, 0);
    path(arc(ex, ey + 1, 23, 27, 3.4, 4.5), W, 2);
    // 光沢の帯
    for (let y = 18; y < 92; y++) for (let x = 50; x < 110; x++) {
      const u = x + y * 0.6 - sheen - 50;
      if (u > 0 && u < 5 && ((x - ex) / 30) ** 2 + ((y - ey - 2) / 35) ** 2 < 1 && ((x + y) & 1)) dot(x, y, W);
    }
    // 羽軸
    tube(stem.slice(0, 30), 3.5, 1.5, W, 2);
    path(stem.slice(0, 24).map(p => [p[0] + 1, p[1]]), 0.5);
    star(ex + 12, ey - 14, 10 * pulse(t, 14, 9));
    star(28, 34, 8 * pulse(t, 30, 9));
    star(130, 104, 8 * pulse(t, 44, 9));
    memo[t] = g.slice();
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_peacock_tail_eye_mono;
},
function(){
const play_fair_duck_pond_mono = (() => {
  // 水路を黄色いアヒルが巡る縁日すくい池　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  // 縦円柱の明るさ
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return lo + (hi - lo) * clamp(1 - Math.abs(u - 0.3) * 1.7);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  const CX = 78, CY = 86;
  function bg() {
    // 青い楕円の水槽
    ell(CX, CY + 20, 67, 40, (x, y) => {
      if (y > 126 + 0 * x) return clamp(0.28 - (x - 78) / 300);
      return clamp(0.5 - (x - 40) / 260);
    }, 3);
    box(11, CY, 135, 20, cyl(11, 145, 0.15, 0.85), 0);
    for (let i = 1; i < 10; i++) {
      const a = i / 10 * Math.PI, x = CX + Math.cos(a) * 62, y = CY + 14 + Math.sin(a) * 37;
      ell(x, y, 3, 3, W, 1.5);
    }
    ell(CX, CY, 67, 40, W, 3);
    path(arc(CX, CY, 64, 37, 0, TAU, 0, 80), 0.5);
    ell(CX, CY, 59, 33, 0.4, 2);
    ell(CX, CY + 3, 58, 30, (x, y) => (y < CY - 16 ? 0.25 : 0.42), 0);
  }
  function duck(x, y, d) {
    const X = u => x + u * d;
    ell(x, y + 3, 14, 4, W, 0);
    ell(x, y + 3, 11, 2.5, 0.3, 0);
    poly([[X(-13), y - 11], [X(-7), y - 6], [X(-5), y - 1], [X(-12), y - 2]], W, 2);
    ell(x, y - 3, 11, 7, ball(x, y - 6, 13, 10, 0.65, 1.3), 2);
    ell(X(7), y - 13, 7, 7, ball(X(7), y - 13, 9, 9, 0.75, 1.35), 2);
    poly([[X(13), y - 14], [X(20), y - 11], [X(13), y - 9]], hatch(2, 1, 1, 0.3), 1.5);
    box(X(8) - 1, y - 16, 2, 3, K, 0);
    path([[X(-6), y - 3], [X(-1), y], [X(4), y - 3]], K);
  }
  function fg(t) {
    // 水の輪
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48;
      path(arc(CX, CY + 2, 12 + k * 0.9, 6 + k * 0.45, 0, TAU, 0, 60), k < 30 ? 0.85 : 0.65);
    }
    const list = [];
    for (let i = 0; i < 6; i++) {
      const a = (i + t / 48) * TAU / 6;
      list.push([CX + Math.cos(a) * 44, CY + 2 + Math.sin(a) * 24, -Math.sin(a) >= 0 ? 1 : -1, i]);
    }
    list.push([CX, CY, 0, -1]);
    list.sort((a, b) => a[1] - b[1]);
    for (const [x, y, d, i] of list) {
      if (i < 0) {
        // 中央の旗
        ell(CX, CY + 2, 13, 7, W, 2);
        tube([[CX, CY], [CX, 30]], 1.5, 1.5, W, 2);
        const q = [];
        for (let k = 0; k <= 8; k++) q.push([CX + 2 + k * 3.5, 31 + k * 1.3 + Math.sin(k / 2 - t / 24 * TAU) * k * 0.3]);
        for (let k = 8; k >= 0; k--) q.push([CX + 2 + k * 3.5, 51 - k * 1.2 + Math.sin(k / 2 - t / 24 * TAU) * k * 0.3]);
        poly(q, hatch(5, 1, 1, 0.3, W), 2);
        ell(CX + 11, 41, 4, 4, W, 1);
        ell(CX, 27, 4, 4, ball(CX, 27, 4, 4, 0.3, 1.3), 2);
        continue;
      }
      const yy = Math.round(y + wave(t, 12, i * 2) * 1.2);
      duck(Math.round(x), yy, d);
    }
    // 手前の縁
    tube(arc(CX, CY, 63, 36, 0.35, Math.PI - 0.35, 0, 50), 3, 3, W, 1.5);
    star(28, 68, 8 * pulse(t, 6, 9));
    star(124, 110, 8 * pulse(t, 30, 9));
    star(120, 40, 9 * pulse(t, 18, 9));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_fair_duck_pond_mono;
},
function(){
const appl_electric_garlic_fermenter_mono = (() => {
  // 黒にんにくを熟成させる丸い電気熟成器　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  const gloss = (x, y) => (x > 40 && x < 47 ? 0.9 : x > 49 && x < 52 ? 0.5 : x > 110 && x < 114 ? 0.35 : 0.06);
  function bg() {
    // 脚と持ち手
    for (const x of [44, 100]) box(x, 134, 13, 10, 0.12, 2);
    for (const d of [-1, 1]) {
      tube([[78 + d * 46, 74], [78 + d * 59, 76], [78 + d * 59, 94], [78 + d * 46, 96]], 4.5, 4.5, d < 0 ? 0.35 : 0.15, 2.5);
    }
    // 漆黒の胴
    poly([[28, 60], [128, 60], [130, 112], [124, 128], [112, 137], [44, 137], [32, 128], [26, 112]], gloss, 3);
    // 赤い天蓋
    const dome = arc(78, 62, 51, 30, Math.PI, TAU, 0, 30);
    poly(dome, ball(70, 58, 56, 36, 0.18, 0.85), 3);
    path(arc(78, 61, 44, 24, 3.45, 4.35), W, 3);
    box(26, 60, 105, 7, W, 2);
    seg(28, 65, 128, 65, 0.5);
    // 通気口
    ell(78, 33, 17, 6, 0.75, 2);
    for (let i = -2; i <= 2; i++) seg(78 + i * 6, 30, 78 + i * 6, 36, K, 2);
    // 赤い操作帯
    box(30, 113, 97, 15, hatch(6, 1, -1, 0.28, W), 2);
    box(41, 117, 17, 7, W, 1); box(98, 117, 17, 7, W, 1);
    seg(44, 120, 54, 120, K); seg(101, 120, 111, 120, K);
    // 小窓
    box(42, 71, 73, 39, W, 2);
    box(46, 75, 65, 31, (x, y) => (y < 80 ? 0.3 : 0.55), 1);
    // 二段の網かごと黒にんにく
    for (const base of [89, 105]) {
      for (let i = 0; i < 4; i++) {
        const x = 55 + i * 15, y = base - 7;
        ell(x, y, 7, 6, ball(x, y, 8, 7, 0.02, 0.55), 1.5);
        poly([[x - 3, y - 4], [x, y - 9], [x + 3, y - 4]], W, 1);
        path([[x, y - 5], [x - 2, y], [x - 1, y + 4]], 0.7);
        box(x - 4, y - 2, 2, 2, W, 0);
      }
      seg(46, base, 110, base, K, 3);
      seg(46, base - 1, 110, base - 1, W);
      for (let x = 48; x < 110; x += 5) seg(x, base - 4, x + 3, base, K);
    }
  }
  function fg(t) {
    // 窓の反射
    const sw = 30 + t * 3;
    for (let y = 75; y < 106; y++) for (let x = 46; x < 111; x++) {
      const u = x + y * 0.6 - sw - 40;
      if (u > 0 && u < 5 && ((x + y) & 1)) dot(x, y, W);
    }
    // 進行灯
    const on = (t % 16) < 10;
    ell(78, 120, 6, 6, W, 2);
    ell(78, 120, 3.5, 3.5, on ? W : 0.15, 1);
    if (on) for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.5;
      seg(78 + Math.cos(a) * 9, 120 + Math.sin(a) * 8, 78 + Math.cos(a) * 12, 120 + Math.sin(a) * 9, W);
    }
    // 温かな湯気
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48, len = 4 + 10 * Math.sin(k / 48 * Math.PI);
      const y = 28 - k * 0.15, x = 66 + i * 12 + (i - 1) * k * 0.2, q = [];
      for (let j = 0; j <= 8; j++) q.push([x + Math.sin(j / 1.7 - t / 24 * TAU) * 3, y - j / 8 * len]);
      tube(q, 2, 1, W, 1.5);
    }
    star(36, 40, 8 * pulse(t, 12, 9));
    star(124, 36, 9 * pulse(t, 36, 9));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return appl_electric_garlic_fermenter_mono;
},
function(){
const stat_quill_sand_shaker_mono = (() => {
  // インクを乾かす金砂を振る古典の砂振り壺　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  function bg() {
    // 書きかけの紙と金砂の山
    poly([[14, 128], [48, 116], [142, 122], [110, 141]], W, 3);
    for (let i = 0; i < 4; i++) {
      for (let x = 0; x < 62; x += 2) {
        const u = x + 63 - i * 9, v = 123 + i * 5 + x * 0.06 + Math.sin(x / 2.3 + i) * 1.5;
        if (hash(x >> 3, i) > 0.2) seg(u, v, u + 2, v + Math.cos(x) * 1.5, K);
      }
    }
    poly([[22, 132], [32, 124], [42, 117], [52, 122], [64, 131], [44, 136]], (x, y) => (hash(x, y) > 0.62 ? K : x < 42 ? W : 0.6), 2);
  }
  function fg(t) {
    const tilt = -2.3 + wave(t, 24) * 0.09;
    const c = Math.cos(tilt), s = Math.sin(tilt), OX = 94, OY = 60;
    // 壺の座標（vは底から蓋へ向かう向き）
    const P = (u, v) => [OX + u * c + v * s, OY + u * s - v * c];
    const brass = (x, y) => {
      const u = (x - OX) * c + (y - OY) * s;
      if (u > -15 && u < -9) return W;
      return clamp(0.78 - Math.abs(u + 8) / 42);
    };
    const side = [[26, -38], [28, -30], [20, -22], [11, -6], [10, 2], [14, 10], [22, 20], [24, 27], [31, 30], [31, 38]];
    const p = [];
    for (const [u, v] of side) p.push(P(-u, v));
    for (let i = side.length - 1; i >= 0; i--) p.push(P(side[i][0], side[i][1]));
    poly(p, brass, 3);
    for (const [u, v] of [[27, -32], [11, -5], [11, 3], [23, 25]]) {
      path([P(-u, v), P(0, v + 2), P(u, v)], K, 2);
      path([P(-u + 2, v + 3), P(0, v + 5), P(u - 2, v + 3)], W, 1);
    }
    // 上の皿状の蓋と細かな穴
    const lid = (rx, ry, v) => {
      const q = [];
      for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; q.push(P(Math.cos(a) * rx, v + Math.sin(a) * ry)); }
      return q;
    };
    poly(lid(32, 12, 38), W, 2.5);
    poly(lid(26, 9, 39), hatch(5, 1, 1, 0.8), 1);
    for (const [u, v] of [[0, 0], [-9, 0], [9, 0], [-18, 0], [18, 0], [-5, 5], [5, 5], [-5, -5], [5, -5], [-13, 4], [13, -4], [13, 4], [-13, -4]]) {
      const q = P(u, 39 + v);
      ell(q[0], q[1], 1.7, 1.7, K, 0);
    }
    // さらさら降る金砂
    const mouth = P(0, 42);
    for (let i = 0; i < 90; i++) {
      const k = (t * 2 + i * 7 + hash(i, 1) * 48) % 48, u = k / 48;
      const x0 = mouth[0] + (hash(i, 2) - 0.5) * 30, y0 = mouth[1] + (hash(i, 2) - 0.5) * 16;
      const x = x0 + (42 + (hash(i, 3) - 0.5) * 22 - x0) * u - 8 * u * (1 - u);
      const y = y0 + (120 - y0) * u * (0.45 + 0.55 * u);
      const big = i % 4 === 0;
      box(Math.round(x), Math.round(y), big ? 3 : 2, big ? 3 : 2, big ? W : K, big ? 1 : 0);
    }
    star(40, 108, 8 * pulse(t, 10, 8));
    star(52, 50, 10 * pulse(t, 24, 9));
    star(58, 130, 7 * pulse(t, 38, 8));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_quill_sand_shaker_mono;
},
function(){
const furn_wicker_bassinet_wheels_mono = (() => {
  // 小さな車輪が付いた籐編みの乳児ゆりかご　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  function bg() {}
  function fg(t) {
    const dx = Math.round(wave(t, 48) * 4), X = x => x + dx - 2;
    // 籐の編み目
    const weave = (x, y) => {
      const u = x - dx, row = (y / 5) | 0, col = ((u + (row & 1) * 4) / 8) | 0;
      if (y % 5 === 0) return K;
      const m = (u + (row & 1) * 4) % 8;
      if (m === 0) return K;
      return clamp((m < 4 ? 0.95 : 0.62) - (u - 30) / 320 - (y - 80) / 260 + (col & 1) * 0.04);
    };
    // 車輪
    const spin = dx / 12;
    const wheel = (x, y, r) => {
      ell(x, y, r, r, hatch(4, 1, 1, 0.35), 2.5);
      ell(x, y, r - 4, r - 4, W, 1);
      for (let i = 0; i < 3; i++) {
        const a = spin + i * Math.PI / 3;
        seg(x - Math.cos(a) * (r - 4), y - Math.sin(a) * (r - 4), x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4), 0.3, 2);
      }
      ell(x, y, 3, 3, W, 1.5);
    };
    wheel(X(56), 125, 12); wheel(X(120), 122, 12);
    // ほろ
    const hood = [[X(18), 82]];
    for (const p of arc(X(48), 66, 31, 43, Math.PI, TAU - 0.35, 0, 24)) hood.push(p);
    hood.push([X(66), 82]);
    poly(hood, weave, 3);
    for (const k of [0.82, 0.62]) path(arc(X(48), 72, 31 * k, 45 * k, Math.PI + 0.1, TAU - 0.4), W, 1);
    ell(X(55), 70, 19, 26, 0.18, 2, 0.35);
    // 枕と掛け布
    ell(X(62), 76, 19, 11, ball(X(62), 76, 22, 14, 0.7, 1.3), 2, -0.15);
    poly([[X(64), 84], [X(84), 66], [X(108), 66], [X(128), 76], [X(136), 85]], (x, y) => (((x - dx) % 12 < 2 || y % 10 < 1) ? 0.45 : 0.92), 2);
    poly([[X(76), 74], [X(86), 68], [X(98), 85], [X(88), 85]], W, 1.5);
    // かご本体
    const body = [[X(20), 82], [X(140), 84]];
    for (const p of arc(X(80), 83, 60, 37, 0.02, Math.PI - 0.02, 0, 30)) body.push(p);
    poly(body, weave, 3);
    tube([[X(22), 83], [X(138), 85]], 4.5, 4.5, hatch(5, 1, 1, 0.9), 2.5);
    // 白いレース縁
    for (let i = 0; i < 13; i++) {
      const x = X(26 + i * 9);
      ell(x, 91 + (i % 2), 5, 5, W, 1.5);
      ell(x, 92 + (i % 2), 1.5, 1.5, K, 0);
    }
    box(X(22), 87, 117, 4, W, 0);
    wheel(X(42), 129, 14); wheel(X(108), 129, 14);
    // すやすや
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48, x = 104 + k * 0.6 + wave(k, 24) * 2, y = 54 - k * 0.8, r = 3 + Math.round(k / 14);
      if (k < 42) {
        const z = [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]];
        tube(z, 1.3, 1.3, W, 1.5);
      }
    }
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_wicker_bassinet_wheels_mono;
},
function(){
const dev_radio_direction_finder_mono = (() => {
  // 上部に輪っかアンテナが回る方向探知機　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  // 縦円柱の明るさ
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return lo + (hi - lo) * clamp(1 - Math.abs(u - 0.3) * 1.7);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  function bg() {
    // 脚と金属箱
    for (const x of [30, 112]) box(x, 136, 14, 7, 0.12, 2);
    poly([[22, 90], [34, 80], [134, 80], [122, 90]], 0.6, 3);
    poly([[122, 90], [134, 80], [134, 128], [122, 138]], hatch(3, 0, 1, 0.12), 3);
    box(22, 90, 101, 49, (x, y) => (y < 93 ? 0.7 : clamp(0.36 - (x - 30) / 420 + (hash(x, y) > 0.9 ? 0.3 : 0))), 3);
    for (const [x, y] of [[27, 95], [117, 95], [27, 134], [117, 134]]) { ell(x, y, 2.5, 2.5, W, 1); seg(x - 1, y + 1, x + 1, y - 1, K); }
    // 方位目盛り盤
    ell(52, 115, 21, 21, ball(52, 115, 21, 21, 0.3, 1.1), 2);
    ell(52, 115, 17, 17, W, 2);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, r = i % 6 ? 14 : 11;
      seg(52 + Math.cos(a) * r, 115 + Math.sin(a) * r, 52 + Math.cos(a) * 16, 115 + Math.sin(a) * 16, K);
    }
    // 計器とつまみ
    box(80, 97, 36, 18, W, 2);
    for (let i = 0; i < 9; i++) seg(83 + i * 4, 100, 83 + i * 4, i % 4 ? 102 : 104, K);
    for (const x of [88, 108]) { ell(x, 127, 7, 7, ball(x, 127, 7, 7, 0.2, 1.2), 2); seg(x, 127, x - 3, 121, K, 2); }
    // 支柱と軸受け
    box(73, 72, 11, 14, cyl(73, 84, 0.2, 1), 2);
    ell(78, 84, 13, 4, 0.85, 2);
  }
  function fg(t) {
    const th = wave(t, 48) * 1.15, rx = Math.max(5, Math.abs(Math.cos(th)) * 32);
    const lit = (x, y) => ((x * 2 - y + 200) % 29 < 6 ? W : clamp(0.9 - (x - 46) / 110 - (y - 20) / 200));
    // 輪っかアンテナ
    seg(78, 15, 78, 72, K, 3);
    tube(arc(78 + Math.sin(th) * 4, 43, rx, 31, 0, TAU, 0, 60), 2.5, 2.5, 0.35, 2);
    tube(arc(78 - Math.sin(th) * 4, 43, rx, 31, 0, TAU, 0, 60), 4, 4, lit, 2);
    ell(78, 13, 4, 4, ball(78, 13, 4, 4, 0.2, 1.2), 2);
    box(71, 70, 15, 7, W, 2);
    // 方位針
    const a = -Math.PI / 2 + th * 0.9;
    const tip = [52 + Math.cos(a) * 13, 115 + Math.sin(a) * 13], tail = [52 - Math.cos(a) * 9, 115 - Math.sin(a) * 9];
    const n = [-Math.sin(a) * 3.5, Math.cos(a) * 3.5];
    poly([tip, [52 + n[0], 115 + n[1]], [52 - n[0], 115 - n[1]]], K, 0);
    path([tail, [52 + n[0], 115 + n[1]], [52 - n[0], 115 - n[1]], tail], K);
    ell(52, 115, 2, 2, W, 1);
    // 信号の強さ
    const lock = Math.max(0, 1 - Math.abs(th) / 1.0);
    for (let i = 0; i < 7; i++) {
      const on = i < 1 + lock * 6.5;
      box(83 + i * 4, 112 - i, 3, 1 + i, on ? K : 0.75, 0);
    }
    // 受信の波
    for (let j = 0; j < 2; j++) {
      const k = (t + j * 12) % 24, r = 39 + k * 0.6;
      for (const d of [-1, 1]) {
        const mid = d > 0 ? 0 : Math.PI;
        tube(arc(78, 43, r, r, mid - 0.45, mid + 0.45, 0, 12), k < 14 ? 1.5 : 0.7, k < 14 ? 1.5 : 0.7, W, 1.5);
      }
    }
    star(120, 16, 9 * pulse(t, 0, 8));
    star(36, 16, 8 * pulse(t, 24, 8));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_radio_direction_finder_mono;
}
]);
