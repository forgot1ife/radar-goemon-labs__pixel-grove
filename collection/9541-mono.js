window.pixelBatch("9541-mono",[
function(){
const veh_bullet_train_white_mono = (() => {
  // 白い新幹線　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 太さ w の折れ線（面として塗り、輪郭も付けられる）
  function stroke(p, w, t = 1, edge = 0) {
    const h = w / 2;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    area(x0 - h, y0 - h, x1 + h, y1 + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], ax = p[i][0] - a[0], ay = p[i][1] - a[1];
        const k = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - a[0] - k * ax, ey = y - a[1] - k * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) return tone(t, x, y);
      }
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  const nose = bez([11, 104], [15, 91], [40, 80], [57, 64], 18).concat(bez([57, 64], [69, 52], [82, 49], [98, 47], 12));
  const hull = nose.concat([[140, 41], [145, 47], [145, 82], [140, 88], [60, 112]], bez([60, 112], [40, 118], [17, 117], [11, 104], 12));
  const botY = x => 112 - (x - 60) * 0.29;
  const paneY = x => 66 - (x - 66) * 0.2;
  const stripeY = x => (x > 52 ? 89 - (x - 52) * 0.25 : 89 + Math.pow((52 - x) / 41, 1.6) * 13);
  const railY = x => 124 - (x - 58) * 0.29;

  const train = bake(() => {
    // パンタグラフと屋根上の機器
    stroke([[113, 45], [124, 35], [115, 28]], 2.6, 1);
    stroke([[126, 43], [124, 35]], 2.6, 1);
    stroke([[104, 28], [128, 25]], 2, 0, 1.5);
    poly([[82, 49], [88, 44], [108, 40], [112, 45]], 0.3, 2);
    // 後ろの連結ほろ
    poly([[143, 49], [148, 52], [148, 79], [143, 82]], 1, 1.5);
    for (let y = 56; y < 80; y += 5) line(145, y, 147, y, 2);

    poly(hull, (x, y) => {
      const s = stripeY(x), w = x > 52 ? 7 : 2 + (x - 11) * 0.12;
      if (y >= s && y < s + w) return x > 34 && Math.floor(y - s) === Math.floor(w) - 2 ? 0 : 1;
      if (x > 40 && y >= s + w + 2.4 && y < s + w + 4.4) return 1;
      if (y > botY(x) - 8) return 0.68;
      if (y > s + w) return 0.2 + (y - s - w) * 0.012;
      if (y < paneY(x) - 5) return x > 60 ? clamp(0.2 - (y - 40) * 0.012) : 0;
      return 0.05 + clamp((y - paneY(x)) / 30) * 0.14 + clamp((28 - x) / 30) * 0.1;
    }, 2.3);
    // 屋根の肩の線と裾の白ふち
    path(bez([52, 71], [66, 58], [84, 57], [144, 45], 20), 1);
    line(60, botY(60) - 9, 143, botY(143) - 9, 2);
    path(bez([15, 106], [22, 111], [40, 111], [60, botY(60) - 9], 14), 1);
    // 運転席の風防
    poly([[37, 82], [49, 70], [62, 60], [74, 58], [71, 67], [59, 74], [45, 81]], 1, 1.6);
    line(45, 77, 55, 68, 2); line(48, 78, 56, 71, 2); line(61, 66, 68, 61, 2);
    line(54, 77, 72, 66, 2);
    // 乗降扉
    path([[71, paneY(71) - 2], [71, botY(71) - 11]], 1);
    path([[81, paneY(81) - 2], [81, botY(81) - 11]], 1);
    poly([[73, paneY(73) + 1], [79, paneY(79) + 1], [79, paneY(79) + 10], [73, paneY(73) + 10]], 1, 1);
    line(74, paneY(74) + 7, 77, paneY(77) + 3, 2);
    // 客席の窓
    for (let k = 0; k < 6; k++) {
      const x = 85 + k * 9.6, r = x + 6;
      poly([[x, paneY(x)], [r, paneY(r)], [r, paneY(r) + 9], [x, paneY(x) + 9]], 1, 1.3);
      line(x + 1, paneY(x) + 5, x + 4, paneY(x) + 2, 2);
      dot(x + 4, paneY(x) + 6, 2);
    }
    // 前照灯と先端の継ぎ目
    ell(25, 99, 5.5, 2.8, 0, 1.8, -0.55);
    line(23, 100, 26, 98, 1);
    path(bez([13, 103], [20, 101], [28, 104], [34, 111], 10), 1);
  });

  // 光の帯が乗る車体側面
  const side = [];
  for (let y = 46; y < 108; y++) {
    for (let x = 30; x < 144; x++) {
      if (inside_hull(x, y)) side.push(y * S + x);
    }
  }
  function inside_hull(x, y) {
    return y > paneY(x) - 4 && y < botY(x) - 10 && y > 49 - (x - 96) * 0.14 && x > 34 && (x > 62 || y > 80);
  }

  function wheel(cx, cy, r, a) {
    for (let y = -r - 2; y <= r + 2; y++) {
      for (let x = -r - 2; x <= r + 2; x++) {
        const d = Math.hypot(x, y);
        if (d > r + 1.4) continue;
        let c = 1;
        if (d <= r - 1 && d > r - 3) c = 2;
        else if (d <= r - 3) {
          const s = (((Math.atan2(y, x) - a) % (TAU / 3)) + TAU / 3) % (TAU / 3);
          c = d < 1.6 || s < 0.75 ? 2 : 1;
        }
        dot(cx + x, cy + y, c);
      }
    }
  }

  function scene(f) {
    // 線路と流れる枕木
    for (let x = 16 + (f * 3) % 12; x < 137; x += 12) line(x, railY(x) + 3, x + 5, railY(x + 5) + 7, 1, 2);
    line(14, railY(14) + 2, 143, railY(143) + 2, 1, 3);
    line(14, railY(14), 143, railY(143), 2);
    line(14, railY(14) - 1, 143, railY(143) - 1, 1);
    // 速度線
    for (const [y, a, len, p] of [[35, 14, 26, 0], [46, 8, 20, 37], [27, 46, 18, 61], [125, 94, 22, 14], [137, 62, 24, 48], [113, 118, 14, 70]]) {
      const x = a + ((p + f * 4) % 48) - 8;
      const x0 = Math.max(13, x), x1 = Math.min(143, x + len);
      if (x1 > x0 + 2) line(x0, y, x1, y - (x1 - x0) * 0.22, 1, 2);
    }
    const dy = [0, 0, 0, 1, 1, 1, 0, 0, 0, -1, -1, -1][f % 12];
    // 台車
    poly([[42, 111], [76, 105], [76, 116], [42, 120]], 1, 1);
    poly([[110, 93], [140, 85], [140, 97], [110, 103]], 1, 1);
    const a = -f * TAU / 18;
    wheel(50, 117, 6, a); wheel(67, 114, 6, a + 1);
    wheel(118, 99, 5, a + 2); wheel(132, 95, 5, a);
    put(train, 0, dy);
    // 側面を走る光の帯
    const pos = -10 + (f * 5) % 240;
    for (const i of side) {
      const x = i % S, y = (i / S) | 0, u = x + (y - 70) * 0.7 - pos;
      const j = i + dy * S;
      if (Math.abs(u) < 6) { if (g[j] === 1 && (Math.abs(u) < 1.2 || (g[j - 1] === 2 && g[j + 1] === 2))) g[j] = 2; }
      else if (u > 6 && u < 9 && g[j] === 2 && ((x + y) & 1)) g[j] = 1;
    }
    twinkle(f, 4, 27, 97 + dy, 7);
    twinkle(f, 20, 66, 62 + dy, 5);
    twinkle(f, 34, 126, 27 + dy, 4);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_bullet_train_white_mono;
},
function(){
const veh_cruise_ship_mini_mono = (() => {
  // 白い大型客船　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  // 黒ふち付きの白いかたまり（煙・しぶき・砂ぼこり） list: [x, y, 半径]
  function cloud(list, shade = 0.3) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]), r = q[2] + (pass ? 0 : 1.5), n = Math.ceil(r);
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > r * r + 0.3) continue;
            dot(x + a, y + b, !pass ? 1 : a + b > r * 0.6 ? ink(shade, x + a, y + b) : 2);
          }
        }
      }
    }
  }
  function box(x0, y0, x1, y1, t, edge = 1) { poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], t, edge); }

  const ship = bake(() => {
    // 煙突
    poly([[86, 66], [93, 36], [108, 36], [103, 66]], (x, y) => (x + (y - 36) * 0.2 < 97 ? 0.5 : x + (y - 36) * 0.2 < 100 ? 0.25 : 0.85), 2);
    poly([[92.5, 40], [94.5, 32], [110, 32], [108, 40]], 1, 2);
    poly([[90.5, 47], [106, 47], [105, 52], [89.5, 52]], 0, 1);
    poly([[108, 76], [113, 50], [124, 50], [120, 76]], (x, y) => (x + (y - 50) * 0.2 < 117 ? 0.45 : 0.85), 2);
    poly([[112.5, 54], [114, 47], [126, 47], [124.5, 54]], 1, 2);
    line(112, 60, 123, 60, 2, 2);
    // マストと支え綱
    line(60, 52, 60, 23, 1, 3);
    line(52, 33, 69, 33, 1, 2);
    line(60, 26, 33, 74, 1); line(60, 26, 90, 50, 1);
    ell(60, 41, 3.5, 2.5, 0, 1.5);
    // 三段の客室
    poly([[49, 63], [55, 50], [86, 50], [92, 63]], (x, y) => (x > 82 ? 0.25 : 0), 1.8);
    poly([[56, 53], [82, 53], [85, 59], [53, 59]], 1, 0);
    for (let x = 60; x < 84; x += 6) line(x, 54, x, 58, 2);
    line(56, 54, 58, 54, 2);
    poly([[40, 76], [47, 63], [110, 63], [117, 76]], (x, y) => (y > 73 ? 0.3 : x > 104 ? 0.2 : 0), 1.8);
    for (let x = 51; x < 106; x += 7) { box(x, 66, x + 3.6, 71, 1); dot(x + 1, 67, 2); }
    poly([[25, 90], [33, 76], [129, 76], [137, 90]], (x, y) => (y > 86 ? 0.3 : x > 122 ? 0.22 : 0), 1.8);
    for (let x = 38; x < 124; x += 7) { box(x, 79, x + 3.6, 84, 1); dot(x + 1, 80, 2); }
    // 手すり
    line(29, 72, 40, 72, 1); line(118, 72, 134, 72, 1);
    for (let x = 30; x <= 134; x += 6) if (x < 40 || x > 118) line(x, 72, x, 76, 1);
    line(47, 59, 53, 59, 1); line(92, 59, 108, 59, 1);
    for (let x = 48; x <= 108; x += 6) if (x < 53 || x > 92) line(x, 59, x, 63, 1);
    // 船体
    const hull = [[10, 84], [30, 88], [146, 86], [139, 110], [36, 113]].concat(bez([36, 113], [24, 108], [14, 96], [10, 84], 10));
    poly(hull, (x, y) => {
      if (y >= 103) return y === 105 || y === 106 ? 0 : 1;
      if (y > 99) return 0.4;
      return clamp((y - 88) / 18) * 0.22 + clamp((x - 122) / 30) * 0.25;
    }, 2.3);
    line(14, 87, 30, 90, 1); line(30, 91, 143, 89, 1);
    for (let x = 35; x <= 127; x += 11.5) {
      ell(x, 96, 3, 3, 1, 1);
      dot(x - 1, 95, 2); dot(x, 95, 2); dot(x - 1, 96, 2);
    }
    path([[17, 93], [23, 94], [27, 99]], 1);
  });

  function sea(f) {
    for (let x = 8; x <= 147; x++) {
      const top = Math.round(108 + 3 * Math.sin((x - f) * TAU / 24) + Math.sin((x - f) * TAU / 12));
      const bot = Math.round(137 - Math.pow(Math.abs(x - 77.5) / 70, 4) * 24);
      dot(x, top - 2, 1); dot(x, top - 1, 1);
      for (let y = top; y <= bot; y++) {
        let c = y < top + 3 ? 2 : ink(0.5 + (y - top) * 0.012, x, y);
        if (y === top + 3) c = 1;
        for (const [base, k, p] of [[119, 2, 0], [128, 3, 11]]) {
          const w = Math.round(base + 2.5 * Math.sin((x - f * k / 2) * TAU / 24 + p));
          if ((y === w || y === w + 1) && (((x - f * k + p * 3) % 24) + 24) % 24 < 14) c = 2;
          if (y === w + 2 && (((x - f * k + p * 3) % 24) + 24) % 24 < 14) c = 1;
        }
        dot(x, y, c);
      }
      dot(x, bot + 1, 1); dot(x, bot + 2, 1);
    }
  }

  function scene(f) {
    const dy = Math.round(1.5 * Math.sin(f * TAU / 24));
    put(ship, 0, dy);
    // 煙突の丸い煙
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16 + 8) % 48;
      const x = 104 + t * 0.6, y = 27 - t * 0.36 + dy * (t < 8);
      const r = t < 8 ? 2.5 + t * 0.55 : t < 34 ? 7 + (t - 8) * 0.07 : 8.8 - (t - 34) * 0.5;
      cloud([[x, y, r * 0.85], [x - r * 0.75, y + 2, r * 0.55], [x + r * 0.7, y + 1, r * 0.6], [x + 1, y - r * 0.45, r * 0.55]], 0.35);
    }
    // はためく旗
    const w = x => Math.round(2.2 * Math.sin(x * 0.45 - f * TAU / 12) * (x - 61) / 16);
    const flag = [];
    for (let x = 61; x <= 77; x += 4) flag.push([x, 23 + w(x)]);
    for (let x = 77; x >= 61; x -= 4) flag.push([x, 31 + w(x)]);
    poly(flag, (x, y) => (Math.abs(y - 27 - w(x)) < 1.5 ? 0 : 0.8), 1.5);
    sea(f);
    // 舳先のしぶき
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 6) % 24;
      if (t < 16) cloud([[20 + t * 0.4 + k * 2, 108 - Math.sin(t / 16 * Math.PI) * (8 + k * 2), 2.6 - t * 0.1]], 0.2);
    }
    twinkle(f, 6, 96, 96 + dy, 4);
    twinkle(f, 22, 57, 67 + dy, 5);
    twinkle(f, 36, 123, 122, 5);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_cruise_ship_mini_mono;
},
function(){
const veh_yellow_submarine_mono = (() => {
  // 黄色い小型潜水艦　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 先細りできる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, edge = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1) + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w ? tone(t, x, y) : 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  const hull = bez([15, 92], [15, 66], [42, 56], [70, 56], 14).concat(
    bez([70, 56], [98, 56], [114, 70], [128, 82], 10), [[131, 86], [131, 99]],
    bez([128, 101], [113, 113], [96, 127], [70, 127], 12), bez([70, 127], [42, 127], [15, 118], [15, 92], 14));
  const ports = [[40, 91], [68, 91], [96, 91]];

  const sub = bake(() => {
    // 尾びれ
    poly([[104, 74], [118, 54], [132, 56], [128, 84]], (x, y) => (y < 63 ? 0.15 : 0.45), 2);
    poly([[104, 108], [118, 129], [132, 127], [128, 100]], 0.7, 2);
    line(112, 70, 124, 60, 1); line(118, 76, 127, 64, 1);
    // 潜望鏡
    cap(76, 40, 76, 23, 3.5, 3.5, (x, y) => (x < 75 ? 0 : x < 78 ? 0.3 : 0.75), 2);
    cap(76, 23, 63, 23, 3.5, 3.5, (x, y) => (y < 22 ? 0 : y < 25 ? 0.3 : 0.75), 2);
    poly([[57, 17], [65, 17], [65, 29], [57, 29]], 1, 1.6);
    line(59, 19, 59, 23, 2, 2);
    line(63, 18, 63, 28, 2);
    line(72, 33, 80, 33, 1, 2);
    // 司令塔
    poly([[52, 60], [56, 43], [61, 39], [84, 39], [90, 43], [95, 60]], ball(68, 46, 30, 22, 0, 0.75), 2.3);
    cap(58, 39, 87, 39, 2.6, 2.6, (x, y) => (y < 39 ? 0.05 : 0.55), 1.6);
    ell(73, 49, 6, 5.5, 0.35, 1.3);
    ell(73, 49, 3.6, 3.3, 1, 0);
    line(71, 48, 72, 47, 2);
    // 船体
    poly(hull, (x, y) => {
      const keel = 113 - Math.pow((x - 70) / 56, 2) * 9;
      if (y > keel + 2) return y > 122 - Math.pow((x - 70) / 56, 2) * 9 ? 0.95 : 0.78;
      if (y > keel) return 0;
      if (y > keel - 2) return 1;
      return ball(62, 84, 70, 46, 0, 0.72)(x, y);
    }, 2.6);
    path(bez([20, 78], [45, 62], [95, 62], [125, 84], 24), 1);
    for (const p of bez([22, 81], [46, 66], [94, 66], [121, 86], 11)) { dot(p[0], p[1], 1); dot(p[0] + 1, p[1], 1); dot(p[0], p[1] - 1, 2); }
    for (let x = 30; x <= 110; x += 10) {
      const y = 117 - Math.pow((x - 70) / 56, 2) * 9;
      dot(x, y, 2); dot(x + 1, y, 2);
    }
    path(bez([23, 78], [30, 66], [44, 60], [58, 59], 10), 2, 2);
    // 後ろの軸受け
    cap(129, 92, 138, 92, 6.5, 3.5, (x, y) => (y < 90 ? 0.15 : 0.7), 2);
    // 丸窓
    for (const [cx, cy] of ports) {
      ell(cx, cy, 12.5, 12.5, ball(cx, cy, 12.5, 12.5, 0.05, 0.85), 2);
      ell(cx, cy, 8.3, 8.3, 1, 0);
      path([[cx - 5, cy + 1], [cx - 4, cy - 3], [cx - 1, cy - 5], [cx + 2, cy - 5]], 2);
      dot(cx + 4, cy + 3, 2); dot(cx + 3, cy + 4, 2);
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + 0.4, x = cx + Math.cos(a) * 10.4, y = cy + Math.sin(a) * 10.4;
        dot(x, y, 1); dot(x + 1, y, 1); dot(x, y + 1, 1); dot(x + 1, y + 1, 1); dot(x, y - 1, 2);
      }
    }
  });

  function blade(a, dy, shade) {
    const s = Math.sin(a);
    ell(141, 92 + dy + s * 11, 4.6 + (1 - Math.abs(s)), 3 + Math.abs(s) * 9, shade, 1.5, -0.25);
  }

  function bubble(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    for (let b = -6; b <= 6; b++) {
      for (let a = -6; a <= 6; a++) {
        const d = Math.hypot(a, b);
        if (d <= r + 1.3) dot(x + a, y + b, d > r - 0.4 ? 1 : 2);
      }
    }
    if (r > 2.4) { dot(x + Math.round(r * 0.4), y + Math.round(r * 0.3), 1); dot(x + Math.round(r * 0.15), y + Math.round(r * 0.5), 1); }
  }

  function scene(f) {
    const dy = Math.round(2.4 * Math.sin(f * TAU / 48));
    const turn = [0, 1, 2].map(k => f * TAU / 16 + k * TAU / 3);
    for (const a of turn) if (Math.cos(a) < 0) blade(a, dy, 0.7);
    put(sub, 0, dy);
    for (const a of turn) if (Math.cos(a) >= 0) blade(a, dy, 0.15);
    ell(140, 92 + dy, 3.4, 3.4, 0.2, 1.5);
    // 丸窓を走る光
    ports.forEach(([cx, cy], k) => {
      const t = (f - k * 7 + 48) % 48;
      if (t >= 10) return;
      const s = -9 + t * 2;
      for (let y = -7; y <= 7; y++) {
        for (let x = -7; x <= 7; x++) {
          const u = x + y - s;
          if (x * x + y * y < 50 && u >= 0 && u < 3) dot(cx + x, cy + y + dy, 2);
        }
      }
    });
    // 立ちのぼる気泡
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 48;
      bubble(141 - t * 0.12 + Math.sin(t * 0.35 + k * 2) * 3, 74 + dy * (t < 6) - t * 1.3, 1.8 + (k % 3) * 0.7 + t * 0.025);
    }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16 + 5) % 48;
      bubble(30 - t * 0.2 + Math.sin(t * 0.4 + k) * 2.5, 58 - t * 0.85, 1.6 + k * 0.6 + t * 0.02);
    }
    twinkle(f, 14, 25, 78 + dy, 6);
    twinkle(f, 36, 84, 66 + dy, 5);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_yellow_submarine_mono;
},
function(){
const veh_camping_van_mono = (() => {
  // キャンピングバン　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 先細りできる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, edge = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1) + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w ? tone(t, x, y) : 0;
    }, edge);
  }
  // 太さ w の折れ線（面として塗り、輪郭も付けられる）
  function stroke(p, w, t = 1, edge = 0) {
    const h = w / 2;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    area(x0 - h, y0 - h, x1 + h, y1 + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], ax = p[i][0] - a[0], ay = p[i][1] - a[1];
        const k = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - a[0] - k * ax, ey = y - a[1] - k * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) return tone(t, x, y);
      }
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  // 黒ふち付きの白いかたまり（煙・しぶき・砂ぼこり） list: [x, y, 半径]
  function cloud(list, shade = 0.3) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]), r = q[2] + (pass ? 0 : 1.5), n = Math.ceil(r);
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > r * r + 0.3) continue;
            dot(x + a, y + b, !pass ? 1 : a + b > r * 0.6 ? ink(shade, x + a, y + b) : 2);
          }
        }
      }
    }
  }
  const shell = [[18, 108], [16, 92]].concat(bez([16, 92], [17, 76], [22, 55], [37, 51], 14), [[124, 51]],
    bez([124, 51], [139, 51], [143, 58], [143, 72], 8), [[143, 107], [138, 112], [23, 112]]);
  const belt = x => (x > 52 ? 85 : 85 + Math.pow((52 - x) / 36, 1.7) * 15);
  const WX = [41, 116];

  function box(p, t, edge = 1.6) { poly(p, t, edge); }

  const van = bake(() => {
    // 屋根の荷台と荷物
    box([[36, 30], [60, 29], [62, 46], [35, 46]], (x, y) => (y < 34 ? 0.2 : 0.5), 2);
    line(42, 30, 42, 45, 1, 2); line(54, 30, 54, 45, 1, 2);
    line(44, 31, 44, 44, 2); line(56, 31, 56, 44, 2);
    path([[44, 29], [45, 25], [52, 25], [53, 29]], 1, 2);
    cap(72, 38, 95, 38, 8, 8, (x, y) => ((x % 7) < 2 ? 0.75 : y < 35 ? 0 : y > 42 ? 0.45 : 0.1), 2);
    ell(95, 38, 4.5, 8, 0.25, 1.4);
    path([[95, 34], [97, 36], [97, 40], [95, 42], [93, 40], [93, 37], [95, 37]], 1);
    line(78, 30, 78, 46, 1, 2); line(87, 30, 87, 46, 1, 2);
    box([[105, 29], [124, 28], [126, 46], [103, 46]], (x, y) => ((x + y) % 6 === 0 || (x - y + 240) % 6 === 0 ? 1 : 0.08), 2);
    box([[111, 34], [119, 34], [119, 39], [111, 39]], 0, 1);
    cap(29, 48, 131, 48, 1.6, 1.6, 0.05, 1.5);
    for (const x of [33, 66, 99, 129]) line(x, 46, x, 52, 1, 3);
    // 車体（上はクリーム、下は水色）
    poly(shell, (x, y) => {
      const b = belt(x);
      if (y < b) return clamp((x - 128) / 24) * 0.35 + (y > b - 5 ? 0.12 : 0) + (y < 55 && x > 60 ? 0.14 : 0);
      if (y > 105) return 0.75;
      if (y > 90 && y < 94) return 0.14;
      return 0.42 + clamp((x - 110) / 40) * 0.2;
    }, 2.4);
    const trim = [];
    for (let x = 17; x <= 142; x += 3) trim.push([x, belt(x)]);
    stroke(trim, 3, 0, 1);
    // 窓
    const panes = [
      [[24, 80], [27, 67], [34, 57], [43, 57], [43, 80]],
      [[49, 59], [51, 57], [70, 57], [72, 59], [72, 80], [49, 80]],
      [[78, 59], [80, 57], [100, 57], [102, 59], [102, 80], [78, 80]],
      [[108, 59], [110, 57], [128, 57], [130, 59], [130, 80], [108, 80]],
      [[135, 60], [140, 63], [140, 80], [135, 80]]
    ];
    for (const p of panes) box(p, 1, 1.8);
    line(27, 75, 40, 61, 2, 2); line(33, 76, 41, 68, 2);
    for (const x of [50, 79, 109]) {
      box([[x, 58], [x + 9, 58], [x + 7, 65], [x + 3, 70], [x + 2, 79], [x, 79]], (u, v) => ((u - x) % 3 === 0 ? 0.6 : 0.05), 1);
      box([[x + 21, 58], [x + 15, 58], [x + 17, 63], [x + 19, 67], [x + 19.5, 79], [x + 21, 79]], (u, v) => ((u - x) % 3 === 0 ? 0.6 : 0.05), 1);
      line(x + 9, 76, x + 17, 66, 2); line(x + 13, 77, x + 17, 72, 2);
    }
    // 扉の継ぎ目と取っ手
    path([[46, 56], [46, 108]], 1);
    path([[75, 54], [75, 108]], 1);
    path([[105, 54], [105, 108]], 1);
    box([[65, 89], [72, 89], [72, 92], [65, 92]], 0, 1);
    box([[96, 89], [102, 89], [102, 92], [96, 92]], 0, 1);
    for (let y = 62; y <= 78; y += 4) line(133, y + 26, 139, y + 26, 1);
    path(bez([39, 53], [70, 54], [100, 54], [123, 53], 8), 2, 1);
    // 丸い前照灯
    ell(23, 97, 6.8, 7, 0.1, 2);
    ell(23, 97, 4.2, 4.4, (x, y) => (x + y > 122 ? 0.45 : 0), 1);
    dot(21, 95, 1); dot(22, 95, 2); dot(21, 94, 2);
    ell(139, 94, 2.6, 4.5, 0.8, 1.5);
    dot(138, 92, 2);
    // タイヤの覆い
    for (const x of WX) {
      area(x - 20, 93, x + 20, 113, (u, v) => {
        const d = Math.hypot(u - x, v - 113);
        return d > 19 ? 0 : d > 17 ? 2 : 1;
      }, 1.5);
    }
    // バンパーと鏡
    cap(14, 109, 25, 110, 3.6, 3.6, (x, y) => (y < 108 ? 0 : 0.45), 2);
    cap(136, 109, 144, 109, 3.6, 3.6, (x, y) => (y < 108 ? 0 : 0.45), 2);
    line(19, 68, 25, 76, 1, 3);
    ell(17, 65, 3.6, 5, 0.25, 1.6, -0.3);
    dot(15, 63, 2); dot(16, 62, 2);
  });

  function wheel(cx, cy, f) {
    const turn = f * TAU / 30;
    for (let y = -16; y <= 16; y++) {
      for (let x = -16; x <= 16; x++) {
        const d = Math.hypot(x, y);
        if (d > 15.6) continue;
        const a = Math.atan2(y, x) + turn;
        const m = (((a % (TAU / 5)) + TAU / 5) % (TAU / 5));
        let c = 1;
        if (d > 14.6 || (d > 9 && d <= 10.6)) c = 1;
        else if (d > 10.6) c = d > 12 && d < 13.4 && m < 0.5 ? 2 : 1;
        else if (d > 7.6) c = 2;
        else if (d > 3.4) c = m < 0.55 ? 2 : ink(0.8, cx + x, cy + y);
        else if (d > 2) c = 1;
        else c = 2;
        dot(cx + x, cy + y, c);
      }
    }
  }

  function scene(f) {
    // 流れる路面
    for (let x = 12 + (f * 4) % 16; x < 138; x += 16) line(x, 131, x + 8, 131, 1, 2);
    for (let x = 16 + (f * 4) % 24; x < 144; x += 24) line(x, 137, x + 3, 137, 1, 2);
    line(14, 128, 143, 128, 1);
    // 排気のけむり
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 12) % 24;
      if (t < 18) cloud([[140 + t * 0.22, 119 - t * 0.5, 2 + Math.sin(t / 18 * Math.PI) * 2.4]], 0.4);
    }
    const dy = [0, -1, -2, -2, -1, 0, 1, 0][f % 8];
    put(van, 0, dy);
    const hop = f % 8 === 6 ? 1 : 0;
    for (const x of WX) wheel(x, 113 - hop, f);
    twinkle(f, 3, 22, 95 + dy, 7);
    twinkle(f, 19, 95, 63 + dy, 5);
    twinkle(f, 33, 56, 34 + dy, 5);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_camping_van_mono;
},
function(){
const veh_wooden_wagon_mono = (() => {
  // 木の荷馬車　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 先細りできる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, edge = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1) + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w ? tone(t, x, y) : 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  const top = bez([42, 82], [35, 50], [42, 29], [61, 28], 12).concat(
    bez([61, 28], [82, 36], [99, 26], [119, 29], 12), bez([119, 29], [138, 31], [147, 55], [139, 82], 12));
  const ribs = [64, 83, 102, 121];
  const ribX = (x, y) => x - 8 * Math.sin(clamp((y - 28) / 56) * Math.PI * 0.85);

  const hood = bake(() => {
    poly(top, (x, y) => {
      let prev = 44;
      for (const r of ribs) if (x > ribX(r, y)) prev = r;
      const t = clamp((x - ribX(prev, y)) / 19);
      return 0.02 + 0.34 * Math.pow(1 - t, 2.2) + 0.12 * Math.pow(t, 5) + clamp((y - 62) / 34) * 0.34;
    }, 2.4);
    for (const r of ribs) {
      const p = [];
      for (let y = 31; y <= 80; y += 4) p.push([ribX(r, y), y]);
      path(p, 1);
      path(p.map(q => [q[0] - 2, q[1]]), 2);
    }
    path(bez([62, 40], [72, 46], [76, 44], [80, 40], 8), 1);
    path(bez([102, 38], [110, 44], [116, 42], [119, 38], 8), 1);
    line(136, 62, 142, 58, 1);
    // 前の開口部
    ell(49, 60, 11, 24, (x, y) => (x > 52 ? 0.45 : 0.05), 2, 0.08);
    ell(50, 61, 7, 19, 1, 0, 0.08);
    ell(50, 72, 4.5, 6, 0.55, 1);
    line(46, 70, 54, 70, 2); line(46, 75, 54, 75, 2);
    // 締め綱
    for (const x of [70, 92, 114]) { line(x, 72, x + 5, 82, 1, 2); line(x + 8, 72, x + 5, 82, 1); }
  });

  const bed = bake(() => {
    poly([[29, 82], [145, 82], [138, 109], [39, 109]], (x, y) => {
      const k = Math.floor((y - 82) / 9), m = (y - 82) % 9;
      if (m === 0) return 1;
      if (m === 1) return 0.05;
      const n = Math.sin(x * 0.19 + k * 2.3) * 2 + Math.sin(x * 0.07 + k);
      if (Math.abs(m - 5 - n) < 0.55 && (x + k * 13) % 31 < 22) return 1;
      return 0.34 + k * 0.09;
    }, 2.4);
    cap(28, 81, 146, 81, 3.2, 3.2, (x, y) => (y < 80 ? 0 : 0.35), 2);
    for (const x of [55, 87, 128]) {
      poly([[x, 83], [x + 5, 83], [x + 5, 109], [x, 109]], 1, 1);
      for (let y = 87; y < 108; y += 9) { dot(x + 2, y, 2); dot(x + 3, y, 2); dot(x + 2, y + 1, 2); }
    }
    // 御者台（背もたれと足置き）
    cap(37, 80, 39, 62, 2.2, 2.2, 0.3, 1.8);
    poly([[23, 72], [39, 70], [39, 76], [23, 77]], (x, y) => (y < 73 ? 0.05 : 0.5), 2);
    line(28, 77, 31, 84, 1, 3); line(37, 76, 37, 84, 1, 3);
    cap(24, 90, 37, 92, 2, 2, 0.25, 1.8);
    // かじ棒とくびき
    cap(42, 103, 20, 122, 2.8, 2.4, (x, y) => ((x + y) % 9 === 0 ? 1 : 0.4), 2);
    cap(17, 115, 23, 130, 2.4, 2.4, 0.2, 2);
    dot(19, 120, 1); dot(21, 125, 1);
  });

  function wheel(cx, cy, R, n, rot) {
    const step = TAU / n;
    for (let y = -R - 2; y <= R + 2; y++) {
      for (let x = -R - 2; x <= R + 2; x++) {
        const d = Math.hypot(x, y);
        if (d > R + 1.3) continue;
        let c = 0;
        const a = Math.atan2(y, x) - rot;
        if (d > R - 2.4) c = d > R - 1.3 && d < R - 0.4 && x + y < -R * 0.6 ? 2 : 1;
        else if (d > R - 6.4) {
          const joint = (((a % (step * 2)) + step * 2) % (step * 2)) * d;
          c = d > R - 3.4 ? 2 : joint < 1.6 ? 1 : ink(x + y > 0 ? 0.55 : 0.25, cx + x, cy + y);
        } else if (d > R - 7.6) c = 1;
        else if (d < 3) c = d < 1.4 ? 2 : 1;
        else if (d < 6.4) c = d > 5.2 ? 1 : ink(x + y > 0 ? 0.5 : 0.1, cx + x, cy + y);
        else {
          const s = (((a % step) + step) % step);
          const off = Math.min(s, step - s) * d;
          if (off < 1.5) c = 2;
          else if (off < 3) c = 1;
        }
        if (c) dot(cx + x, cy + y, c);
      }
    }
  }

  function lantern(f) {
    const sw = Math.sin(f * TAU / 24) * 3.5;
    line(26, 78, 23, 85, 1, 2);
    line(23, 85, 27 + sw, 92, 1);
    poly([[22 + sw, 94], [27 + sw, 90], [32 + sw, 94]], 0.8, 1.5);
    ell(27 + sw, 99, 4.6, 5.4, (x, y) => (Math.abs(x - 27 - sw) < 2 && y < 101 ? 0 : 0.3), 1.8);
    line(23 + sw, 105, 31 + sw, 105, 1, 2);
    if (f % 16 < 9) for (const [a, b] of [[-9, 0], [-8, -6], [-8, 6]]) line(27 + sw + a, 99 + b, 27 + sw + a * 1.3, 99 + b * 1.3, 1, 2);
  }

  function scene(f) {
    // 流れる道の小石と草
    line(18, 138, 142, 138, 1);
    for (let k = 0; k < 6; k++) {
      const x = (k * 24 + f * 3) % 144;
      if (x > 122) continue;
      if (k % 2) { line(18 + x, 143, 21 + x, 143, 1, 2); dot(23 + x, 141, 1); }
      else { line(18 + x, 142, 16 + x, 139, 1); line(20 + x, 143, 20 + x, 139, 1); line(22 + x, 142, 25 + x, 140, 1); }
    }
    const dy = f % 12 < 6 ? 0 : 1;
    warp(hood, y => 2 * Math.sin(f * TAU / 24) * clamp((82 - y) / 54), () => dy);
    // 奥の車輪
    wheel(126, 108, 19, 10, -f * TAU / 80);
    put(bed, 0, dy);
    const rot = -f * TAU / 96;
    wheel(58, 116, 19, 10, rot * 1.2);
    wheel(111, 110, 27, 12, rot);
    lantern(f);
    twinkle(f, 5, 70, 36, 5);
    twinkle(f, 21, 100, 94, 5);
    twinkle(f, 37, 126, 40, 4);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_wooden_wagon_mono;
},
function(){
const veh_magic_broom_mono = (() => {
  // 空飛ぶ魔法ほうき　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 太さ w の折れ線（面として塗り、輪郭も付けられる）
  function stroke(p, w, t = 1, edge = 0) {
    const h = w / 2;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    area(x0 - h, y0 - h, x1 + h, y1 + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], ax = p[i][0] - a[0], ay = p[i][1] - a[1];
        const k = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - a[0] - k * ax, ey = y - a[1] - k * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) return tone(t, x, y);
      }
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 根元から角度 ang へ伸びる花びら・葉の外形。mid は中心の筋
  function petal(cx, cy, ang, len, wid, bend = 0, jag = 0, n = 20) {
    const ca = Math.cos(ang), sa = Math.sin(ang), left = [], right = [], mid = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = len * t, o = bend * t * t;
      const w = wid * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.85))), 0.75) * (1 + (i % 2 ? jag : -jag));
      const x = cx + ca * u - sa * o, y = cy + sa * u + ca * o;
      left.push([x - sa * w, y + ca * w]); right.push([x + sa * w, y - ca * w]); mid.push([x, y]);
    }
    return { out: left.concat(right.reverse()), mid };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  const shaft = bez([23, 27], [42, 34], [58, 70], [95, 91], 20);
  const tips = [[145, 108], [134, 110], [148, 120], [137, 124], [143, 133], [130, 130], [134, 143], [122, 133], [120, 146], [110, 128]];

  const straw = bake(() => {
    const fan = [[88, 86], [106, 82], [128, 90]].concat(tips, [[96, 112], [86, 98]]);
    poly(fan, (x, y) => {
      const u = ((x - 92) * 0.7 + (y - 92) * 0.7), v = ((y - 92) * 0.7 - (x - 92) * 0.7);
      return clamp(0.16 + v * 0.016 + Math.max(0, u - 56) * 0.006);
    }, 2.4);
    // 一本ずつの穂（黒い溝と白い光の筋を交互に）
    for (let k = 0; k < 25; k++) {
      const i = (k / 24) * (tips.length - 1), a = tips[Math.floor(i)], b = tips[Math.min(tips.length - 1, Math.floor(i) + 1)];
      const t = i - Math.floor(i);
      const e = [a[0] + (b[0] - a[0]) * t - 2, a[1] + (b[1] - a[1]) * t - 2];
      const bulge = (k - 12) * 1.15;
      const p = bez([95, 93], [105 - bulge, 93 + bulge], [(e[0] + 102) / 2 - bulge * 0.4, (e[1] + 98) / 2 + bulge * 0.4], e, 16);
      if (k % 2 === 0) path(p.slice(k % 6), 1);
      else path(p.slice(3 + k % 5, 14), 2);
    }
  });

  const stick = bake(() => {
    stroke(shaft, 8.5, (x, y) => {
      const s = x * 0.62 - y * 0.78;
      return clamp(0.42 - (s + 7) * 0.05);
    }, 2.3);
    path(shaft.slice(1, 9).map(q => [q[0] + 2, q[1] - 2]), 2);
    path(shaft.slice(11, 19).map(q => [q[0] + 2, q[1] - 2]), 2);
    path(shaft.slice(3, 13).map(q => [q[0], q[1] + 1]), 1);
    path(shaft.slice(14, 20).map(q => [q[0] - 1, q[1] + 1]), 1);
    ell(47, 47, 3.4, 2.4, 1, 0, 0.8);
    dot(46, 46, 2);
    ell(22, 27, 6.5, 6.5, ball(22, 27, 6.5, 6.5, 0, 0.85), 2.2);
    path([[20, 27], [21, 25], [24, 25], [25, 28], [23, 30]], 1);
  });

  const binding = bake(() => {
    // 根元の結束と穂の中ほどの帯
    stroke([[101, 85], [87, 101]], 9, (x, y) => ((x * 7 + y * 6 + 800) % 36 < 10 ? 0 : 1), 2);
    stroke([[117, 92], [97, 116]], 5, (x, y) => ((x * 7 + y * 6 + 800) % 40 < 12 ? 0.1 : 0.9), 2);
  });

  const bow = bake(() => {
    // 柄と直角に開く二つの輪
    for (const [ang, bend] of [[-0.72, -3], [2.36, 3]]) {
      const p = petal(87, 85, ang, 25, 9.5, bend);
      poly(p.out, (x, y) => ((x + y) > 174 + (ang < 0 ? -12 : 14) ? 0.7 : 0.42), 2.3);
      const hole = petal(87 + Math.cos(ang) * 9, 85 + Math.sin(ang) * 9, ang, 11, 3.6, bend * 0.3);
      poly(hole.out, 1, 0);
      path(p.out.slice(6, 15).map(q => [q[0] + (87 + Math.cos(ang) * 12 - q[0]) * 0.22, q[1] + (85 + Math.sin(ang) * 12 - q[1]) * 0.22]), 2);
    }
    ell(87, 85, 5.2, 5.2, ball(87, 85, 5.2, 5.2, 0.1, 0.9), 2);
    dot(85, 83, 2); dot(84, 84, 2);
  });

  function tail(f, x0, y0, dx, dy, phase) {
    const p = [], nx = -dy, ny = dx, L = Math.hypot(dx, dy);
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, w = Math.sin(t * 5 - f * TAU / 16 + phase) * 4.5 * t / L;
      p.push([x0 + dx * t + nx * w, y0 + dy * t + ny * w]);
    }
    stroke(p, 6, 0.55, 2);
    path(p.slice(1, 8).map(q => [q[0] - 1, q[1] - 1]), 2);
    const e = p[8];
    line(e[0] - 2, e[1] - 2, e[0] + 2, e[1] + 2, 1, 2);
  }

  function scene(f) {
    const dy = Math.round(3.2 * Math.sin(f * TAU / 48));
    const sway = y => 2 * Math.sin(f * TAU / 24 - 1) * clamp((y - 92) / 50);
    tail(f, 86, 87 + dy, -18, 27, 0);
    tail(f, 85, 86 + dy, -31, 14, 2);
    warp(straw, y => sway(y - dy), x => dy + 1.6 * Math.sin(f * TAU / 24) * clamp((x - 96) / 50));
    put(stick, 0, dy);
    put(binding, 0, dy);
    put(bow, 0, dy);
    // 星くず
    twinkle(f, 0, 130, 66, 7);
    twinkle(f, 8, 76, 124, 6);
    twinkle(f, 16, 104, 46, 5);
    twinkle(f, 24, 144, 92, 6);
    twinkle(f, 32, 45, 84, 5);
    twinkle(f, 40, 70, 28, 6);
    twinkle(f, 28, 98, 140, 4);
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 48;
      const x = 142 - t * 0.85 - (k % 3) * 4, y = 104 - t * 1.25 + (k % 2) * 8 + Math.sin(t * 0.3 + k) * 3;
      const r = t < 36 ? 2 : 1;
      for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
      dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1);
      for (let i = 1 - r; i < r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    }
    for (let k = 0; k < 5; k++) {
      const t = (f * 2 + k * 19) % 48;
      const x = 58 + k * 6 - t * 0.5, y = 100 + k * 9 + t * 0.2;
      if (t < 32) line(x, y, x - 4, y + 3, 1);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_magic_broom_mono;
},
function(){
const nat_blue_bellflower_mono = (() => {
  // 青いキキョウ　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 太さ w の折れ線（面として塗り、輪郭も付けられる）
  function stroke(p, w, t = 1, edge = 0) {
    const h = w / 2;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    area(x0 - h, y0 - h, x1 + h, y1 + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], ax = p[i][0] - a[0], ay = p[i][1] - a[1];
        const k = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - a[0] - k * ax, ey = y - a[1] - k * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) return tone(t, x, y);
      }
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 根元から角度 ang へ伸びる花びら・葉の外形。mid は中心の筋
  function petal(cx, cy, ang, len, wid, bend = 0, jag = 0, n = 20) {
    const ca = Math.cos(ang), sa = Math.sin(ang), left = [], right = [], mid = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = len * t, o = bend * t * t;
      const w = wid * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.85))), 0.75) * (1 + (i % 2 ? jag : -jag));
      const x = cx + ca * u - sa * o, y = cy + sa * u + ca * o;
      left.push([x - sa * w, y + ca * w]); right.push([x + sa * w, y - ca * w]); mid.push([x, y]);
    }
    return { out: left.concat(right.reverse()), mid };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  function leaf(x, y, ang, len, wid, bend) {
    const p = petal(x, y, ang, len, wid, bend, 0.09, 22);
    const side = p.out.length >> 1;
    poly(p.out, (u, v) => {
      const i = Math.min(20, Math.floor(Math.hypot(u - x, v - y) / len * 20));
      const m = p.mid[i], upper = (u - m[0]) * Math.sin(ang) - (v - m[1]) * Math.cos(ang) > 0;
      return upper ? 0.42 : 0.72;
    }, 2.2);
    path(p.mid.slice(1, 18), 2);
    path(p.mid.slice(2, 18).map(q => [q[0], q[1] + 1]), 1);
    for (let i = 4; i < 16; i += 3) {
      line(p.mid[i][0], p.mid[i][1], (p.mid[i + 3][0] + p.out[i + 3][0]) / 2, (p.mid[i + 3][1] + p.out[i + 3][1]) / 2, 2);
      const q = p.out[side + 17 - i];
      line(p.mid[i][0], p.mid[i][1] + 1, (p.mid[i + 3][0] + q[0]) / 2, (p.mid[i + 3][1] + q[1]) / 2, 1);
    }
  }

  // 先の尖った星形の五弁花
  function bloom(cx, cy, R, rot) {
    const at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    for (let k = 0; k < 5; k++) {
      const a = rot + k * TAU / 5, v = TAU / 10;
      const lobe = [[cx, cy]].concat(
        bez(at(a - v, R * 0.56), at(a - v * 0.84, R * 0.86), at(a - v * 0.34, R * 0.84), at(a, R * 1.04), 12),
        bez(at(a, R * 1.04), at(a + v * 0.34, R * 0.84), at(a + v * 0.84, R * 0.86), at(a + v, R * 0.56), 12));
      poly(lobe, (x, y) => {
        const d = Math.hypot(x - cx, y - cy) / R;
        const s = (x - cx) * -Math.sin(a) + (y - cy) * Math.cos(a);
        return 0.92 - 0.74 * d + (s > 0 ? 0.16 : -0.06);
      }, 2);
      path([at(a, R * 0.3), at(a, R * 0.9)], 1);
      path([at(a - 0.07, R * 0.34), at(a - 0.035, R * 0.76)], 2);
      for (const s of [-1, 1]) path(bez(at(a + s * 0.12, R * 0.26), at(a + s * 0.36, R * 0.45), at(a + s * 0.34, R * 0.62), at(a + s * 0.14, R * 0.8), 8), 1);
    }
    for (let k = 0; k < 5; k++) {
      const a = rot + TAU / 10 + k * TAU / 5;
      poly(petal(cx, cy, a, R * 0.36, R * 0.07).out, 0, 1.3);
    }
    ell(cx, cy, R * 0.12, R * 0.12, 0.35, 1.5);
    for (let k = 0; k < 5; k++) {
      const p = at(rot + k * TAU / 5, R * 0.18);
      dot(p[0], p[1], 2); dot(p[0] + 1, p[1], 1); dot(p[0], p[1] + 1, 1);
    }
  }

  const greens = bake(() => {
    const stem = (p, w) => {
      stroke(p, w, 0.6, 1.8);
      path(p.map(q => [q[0] - 1, q[1]]), 2);
    };
    stem(bez([79, 143], [78, 116], [70, 96], [62, 66], 14), 4.5);
    stem(bez([79, 138], [86, 118], [100, 112], [108, 94], 12), 4);
    stem(bez([77, 112], [86, 92], [108, 82], [113, 52], 14), 3.5);
    leaf(80, 140, -2.72, 56, 14, -8);
    leaf(79, 141, -0.36, 56, 13.5, 8);
    leaf(78, 124, -2.36, 36, 9, -5);
    leaf(82, 143, -0.02, 40, 7.5, -4);
  });

  const main = bake(() => bloom(59, 61, 40, -1.46));
  const second = bake(() => bloom(109, 93, 28, -1.2));
  const bud = bake(() => {
    const shape = bez([113, 21], [129, 28], [132, 44], [119, 55], 12).concat(
      bez([108, 55], [95, 45], [97, 29], [113, 21], 12));
    poly(shape, ball(113, 39, 19, 19, 0.06, 0.9), 2.3);
    path(bez([113, 22], [112, 34], [112, 44], [113, 54], 8), 1);
    path(bez([113, 22], [123, 33], [123, 45], [117, 54], 8), 1);
    path(bez([113, 22], [103, 33], [103, 45], [110, 54], 8), 1);
    path(bez([110, 27], [101, 35], [101, 42], [104, 46], 8), 2);
    for (const a of [-2.5, -1.57, -0.6]) poly(petal(113, 58, a, 13, 3).out, 0.6, 1.5);
  });

  function scene(f) {
    const s = y => 3.6 * Math.sin(f * TAU / 48) * Math.pow(clamp((143 - y) / 100), 1.4);
    const t = 1.6 * Math.sin(f * TAU / 24 - 1.2);
    warp(greens, s);
    put(bud, s(52) + t * 0.6, 0);
    put(second, s(93) - t * 0.4, 0);
    put(main, s(62) + t * 0.3, Math.round(Math.sin(f * TAU / 24)));
    twinkle(f, 2, 37 + s(48), 47, 6);
    twinkle(f, 14, 120 + s(84), 86, 5);
    twinkle(f, 26, 79 + s(40), 38, 5);
    twinkle(f, 38, 117 + s(35), 32, 4);

  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_blue_bellflower_mono;
},
function(){
const nat_orange_marigold_mono = (() => {
  // 橙のマリーゴールド　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 先細りできる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, edge = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1) + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w ? tone(t, x, y) : 0;
    }, edge);
  }
  // 太さ w の折れ線（面として塗り、輪郭も付けられる）
  function stroke(p, w, t = 1, edge = 0) {
    const h = w / 2;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    area(x0 - h, y0 - h, x1 + h, y1 + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], ax = p[i][0] - a[0], ay = p[i][1] - a[1];
        const k = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - a[0] - k * ax, ey = y - a[1] - k * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) return tone(t, x, y);
      }
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 根元から角度 ang へ伸びる花びら・葉の外形。mid は中心の筋
  function petal(cx, cy, ang, len, wid, bend = 0, jag = 0, n = 20) {
    const ca = Math.cos(ang), sa = Math.sin(ang), left = [], right = [], mid = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = len * t, o = bend * t * t;
      const w = wid * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.85))), 0.75) * (1 + (i % 2 ? jag : -jag));
      const x = cx + ca * u - sa * o, y = cy + sa * u + ca * o;
      left.push([x - sa * w, y + ca * w]); right.push([x + sa * w, y - ca * w]); mid.push([x, y]);
    }
    return { out: left.concat(right.reverse()), mid };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  const CX = 78, CY = 62;

  // 縁が波打つ一枚の花びら
  function frill(x, y, a, len, wid, k) {
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < 26; i++) {
      const t = i * TAU / 26, c = Math.cos(t);
      const u = len * c + (c > 0.2 ? 1.5 * Math.cos(t * 7 + k) : 0);
      const v = wid * Math.sin(t) * (0.82 + 0.18 * c) + (c > 0.2 ? 0.8 * Math.sin(t * 6 + k) : 0);
      p.push([x + ca * u - sa * v, y + sa * u + ca * v]);
    }
    poly(p, (px, py) => {
      const u = ((px - x) * ca + (py - y) * sa) / len;
      const v = (-(px - x) * sa + (py - y) * ca) / wid;
      const low = clamp(((px - CX) * 0.6 + (py - CY)) / 62 + 0.25);
      if (u > 0.55 && Math.abs(v) < 0.75) return Math.max(0, low - 0.3) * 0.7;
      return clamp(0.54 - u * 0.58 + low * 0.52 + (v > 0.45 ? 0.18 : 0));
    }, 1.6);
    if (k % 2 === 0) line(x - ca * len * 0.3, y - sa * len * 0.3, x + ca * len * 0.35, y + sa * len * 0.35, 1);
    else line(x - ca * len * 0.1 + sa, y - sa * len * 0.1 - ca, x + ca * len * 0.3 + sa * 2, y + sa * len * 0.3 - ca * 2, 1);
  }

  const head = bake(() => {
    ell(CX, CY + 4, 41, 36, 0.8, 2.3);
    for (const [r, n, len, wid, lift, off] of [[34, 15, 12.5, 9.5, 4, 0], [25, 12, 11.5, 8.8, 0, 0.3], [16, 9, 10.5, 8, -4, 0.1], [8, 6, 8.5, 6.5, -7, 0.5]]) {
      const list = [];
      for (let i = 0; i < n; i++) list.push(off + i * TAU / n);
      list.sort((a, b) => Math.sin(a) - Math.sin(b));
      list.forEach((a, i) => frill(CX + Math.cos(a) * r, CY + lift + Math.sin(a) * r * 0.82, a, len, wid, i + n));
    }
    for (const [x, y, a] of [[74, 53, -2.4], [83, 53, -0.8], [73, 59, 2.4], [83, 60, 0.8], [78, 51, -1.6], [78, 57, 1.6]]) {
      frill(x, y, a, 6, 4.2, 2);
    }
    ell(78, 55, 2.5, 2.5, 0, 1.2);
  });

  function leaflet(x, y, a, len, wid) {
    const p = petal(x, y, a, len, wid, 0, 0.12, 12);
    poly(p.out, (u, v) => ((u - x) * Math.sin(a) - (v - y) * Math.cos(a) > 0 ? 0.3 : 0.68), 1.7);
    path(p.mid.slice(1, 10), 1);
  }

  const stem = bake(() => {
    cap(78, 102, 79, 144, 3.6, 3.6, (x, y) => (x < 77 ? 0.05 : x < 80 ? 0.45 : 0.85), 2);
    for (const [a, b, c, d] of [[[78, 137], [66, 135], [52, 128], [33, 112]], [[80, 131], [94, 130], [108, 122], [124, 108]]]) {
      const r = bez(a, b, c, d, 20);
      stroke(r, 2.4, 0.7, 1.5);
      for (const i of [4, 8, 12, 16]) {
        const dir = Math.atan2(r[i + 1][1] - r[i - 1][1], r[i + 1][0] - r[i - 1][0]);
        const len = 19 - i * 0.45;
        leaflet(r[i][0], r[i][1], dir - 1.05, len, 4.6);
        leaflet(r[i][0], r[i][1], dir + 1.05, len * 0.8, 4);
      }
      leaflet(r[19][0], r[19][1], Math.atan2(d[1] - c[1], d[0] - c[0]), 13, 4);
    }
    poly([[61, 101], [95, 101], [90, 113], [83, 119], [73, 119], [66, 113]], ball(78, 108, 19, 14, 0.2, 0.9), 2);
    for (const x of [68, 75, 82, 89]) line(x, 104, 78 + (x - 78) * 0.5, 117, 1);
  });

  function scene(f) {
    const w = Math.sin(f * TAU / 48);
    const sway = y => 3.8 * w * clamp((144 - y) / 38);
    warp(stem, sway, x => Math.sin(f * TAU / 24) * 1.8 * clamp((Math.abs(x - 79) - 8) / 40));
    put(head, sway(100), Math.round(Math.abs(w) * 1.5));
    const dx = sway(100);
    twinkle(f, 3, 55 + dx, 37, 7);
    twinkle(f, 19, 105 + dx, 54, 5);
    twinkle(f, 33, 66 + dx, 82, 5);

  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_orange_marigold_mono;
},
function(){
const nat_white_lily_mono = (() => {
  // 白いユリの花　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 先細りできる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, edge = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1) + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w ? tone(t, x, y) : 0;
    }, edge);
  }
  // 太さ w の折れ線（面として塗り、輪郭も付けられる）
  function stroke(p, w, t = 1, edge = 0) {
    const h = w / 2;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    area(x0 - h, y0 - h, x1 + h, y1 + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], ax = p[i][0] - a[0], ay = p[i][1] - a[1];
        const k = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - a[0] - k * ax, ey = y - a[1] - k * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) return tone(t, x, y);
      }
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 根元から角度 ang へ伸びる花びら・葉の外形。mid は中心の筋
  function petal(cx, cy, ang, len, wid, bend = 0, jag = 0, n = 20) {
    const ca = Math.cos(ang), sa = Math.sin(ang), left = [], right = [], mid = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = len * t, o = bend * t * t;
      const w = wid * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.85))), 0.75) * (1 + (i % 2 ? jag : -jag));
      const x = cx + ca * u - sa * o, y = cy + sa * u + ca * o;
      left.push([x - sa * w, y + ca * w]); right.push([x + sa * w, y - ca * w]); mid.push([x, y]);
    }
    return { out: left.concat(right.reverse()), mid };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  const CX = 78, CY = 66;

  function lance(a, len, wid, bend) {
    const ca = Math.cos(a), sa = Math.sin(a), left = [], right = [], mid = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20, u = len * t, o = bend * t * t * t;
      const w = wid * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.82))), 1.05) + 3.4 * (1 - t);
      const x = CX + ca * u - sa * o, y = CY + sa * u + ca * o;
      left.push([x - sa * w, y + ca * w]); right.push([x + sa * w, y - ca * w]); mid.push([x, y]);
    }
    return { out: left.concat(right.reverse()), mid };
  }

  function tepal(deg, len, wid, bend, back) {
    const a = deg * Math.PI / 180;
    const p = lance(a, len, wid, bend);
    poly(p.out, (x, y) => {
      const d = Math.hypot(x - CX, y - CY) / len;
      const s = (x - CX) * -Math.sin(a) + (y - CY) * Math.cos(a) - bend * d * d * d;
      let t = (back ? 0.34 : 0.0) + Math.max(0, 0.52 - d) * (back ? 0.95 : 0.75);
      if (s > wid * 0.3) t += back ? 0.22 : 0.15;
      return t;
    }, 2.2);
    // 中央の筋と脈
    path(p.mid.slice(2, 17), 1);
    path(p.mid.slice(3, 15).map(q => [q[0] - Math.sin(a) * 2, q[1] + Math.cos(a) * 2]), 2);
    for (const s of [-1, 1]) {
      path([4, 8, 12, 15].map((i, n) => {
        const off = s * wid * [0.28, 0.48, 0.42, 0.22][n];
        return [p.mid[i][0] - Math.sin(a) * off, p.mid[i][1] + Math.cos(a) * off];
      }), 1);
    }
    // 根元の斑点
    for (const [i, off] of [[5, -3], [6, 4], [7, -5], [8, 2], [9, -2]]) {
      const x = p.mid[i][0] - Math.sin(a) * off, y = p.mid[i][1] + Math.cos(a) * off;
      dot(x, y, 1); dot(x + 1, y, 1); dot(x, y + 1, 1);
    }
  }

  const bloom = bake(() => {
    tepal(-90, 53, 17, 7, true);
    tepal(30, 55, 16, 11, true);
    tepal(150, 55, 16, -11, true);
    tepal(-148, 57, 17.5, 10, false);
    tepal(-32, 57, 17.5, -10, false);
    tepal(94, 49, 18, 8, false);
    ell(CX, CY + 1, 7, 6, 0.55, 1.5);
  });

  const stamens = bake(() => {
    for (const [c, d, tilt] of [
      [[72, 52], [58, 43], -0.7], [[76, 48], [72, 34], -0.2], [[84, 48], [93, 37], 0.6],
      [[88, 58], [103, 55], 1.2], [[66, 66], [55, 70], -1.3], [[90, 76], [97, 86], 2.3]
    ]) {
      const p = bez([CX, CY], [CX, CY - 4], c, d, 12);
      stroke(p, 2.2, 0, 1.2);
      ell(d[0], d[1], 5, 2.1, 0.75, 1.3, tilt);
      dot(d[0] - 1, d[1], 2);
    }
    const p = bez([CX, CY + 2], [78, 82], [70, 86], [66, 92], 12);
    stroke(p, 3.2, 0.1, 1.3);
    for (const [dx, dy] of [[-3, 2], [2, 3], [-1, -2]]) ell(66 + dx, 93 + dy, 3, 3, ball(66 + dx, 93 + dy, 3, 3, 0, 0.6), 1.3);
  });

  function blade(x, y, deg, len, wid, bend) {
    const a = deg * Math.PI / 180, p = petal(x, y, a, len, wid, bend);
    poly(p.out, (u, v) => ((u - x) * -Math.sin(a) + (v - y) * Math.cos(a) - bend * 0.4 > 0 ? 0.72 : 0.4), 2.2);
    path(p.mid.slice(1, 18), 2);
    for (const s of [-1, 1]) {
      path(p.mid.slice(3, 15).map(q => [q[0] - Math.sin(a) * s * wid * 0.5, q[1] + Math.cos(a) * s * wid * 0.5]), s < 0 ? 1 : 2);
    }
  }

  const greens = bake(() => {
    cap(78, 92, 80, 141, 4, 4.2, (x, y) => (x < 77 ? 0 : x < 80 ? 0.4 : 0.82), 2);
    blade(79, 139, -148, 57, 9.5, -11);
    blade(81, 134, -34, 56, 9.5, 11);
  });

  function scene(f) {
    const w = Math.sin(f * TAU / 48);
    const sway = y => 3 * w * Math.pow(clamp((145 - y) / 70), 1.3);
    warp(greens, sway, x => 1.6 * Math.sin(f * TAU / 24) * clamp((Math.abs(x - 80) - 6) / 45));
    const dx = Math.round(sway(75)), dy = Math.round(Math.sin(f * TAU / 24));
    put(bloom, dx, dy);
    put(stamens, dx + Math.round(Math.sin(f * TAU / 24 - 1)), dy);
    twinkle(f, 2, 70 + dx, 21 + dy, 6);
    twinkle(f, 13, 116 + dx, 45 + dy, 7);
    twinkle(f, 25, 40 + dx, 46 + dy, 6);
    twinkle(f, 37, 88 + dx, 100 + dy, 6);
    twinkle(f, 31, 130, 86, 4);
    twinkle(f, 7, 27, 86, 4);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_white_lily_mono;
},
function(){
const nat_red_camellia_mono = (() => {
  // 赤い椿の花　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 太さ w の折れ線（面として塗り、輪郭も付けられる）
  function stroke(p, w, t = 1, edge = 0) {
    const h = w / 2;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    area(x0 - h, y0 - h, x1 + h, y1 + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], ax = p[i][0] - a[0], ay = p[i][1] - a[1];
        const k = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - a[0] - k * ax, ey = y - a[1] - k * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) return tone(t, x, y);
      }
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 根元から角度 ang へ伸びる花びら・葉の外形。mid は中心の筋
  function petal(cx, cy, ang, len, wid, bend = 0, jag = 0, n = 20) {
    const ca = Math.cos(ang), sa = Math.sin(ang), left = [], right = [], mid = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = len * t, o = bend * t * t;
      const w = wid * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.85))), 0.75) * (1 + (i % 2 ? jag : -jag));
      const x = cx + ca * u - sa * o, y = cy + sa * u + ca * o;
      left.push([x - sa * w, y + ca * w]); right.push([x + sa * w, y - ca * w]); mid.push([x, y]);
    }
    return { out: left.concat(right.reverse()), mid };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  // 黒ふち付きの白いかたまり（煙・しぶき・砂ぼこり） list: [x, y, 半径]
  function cloud(list, shade = 0.3) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]), r = q[2] + (pass ? 0 : 1.5), n = Math.ceil(r);
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > r * r + 0.3) continue;
            dot(x + a, y + b, !pass ? 1 : a + b > r * 0.6 ? ink(shade, x + a, y + b) : 2);
          }
        }
      }
    }
  }
  const CX = 76, CY = 76;

  // つやのある濃い葉
  function leaf(x, y, deg, len, wid) {
    const a = deg * Math.PI / 180, p = petal(x, y, a, len, wid, 0, 0.045, 24);
    poly(p.out, (u, v) => {
      const along = (u - x) * Math.cos(a) + (v - y) * Math.sin(a);
      const side = (u - x) * -Math.sin(a) + (v - y) * Math.cos(a);
      if (side < -wid * 0.3 && side > -wid * 0.62 && along > len * 0.45 && along < len * 0.78) return 0.35;
      return side < 0 ? 0.8 : 0.96;
    }, 2.4);
    path(p.mid.slice(2, 22), 2);
    for (let i = 8; i < 19; i += 3) {
      for (const s of [-1, 1]) {
        const q = p.mid[i + 3], off = s * wid * 0.62 * Math.sin(Math.PI * (i + 3) / 25);
        line(p.mid[i][0], p.mid[i][1], q[0] - Math.sin(a) * off, q[1] + Math.cos(a) * off, 2);
      }
    }
  }

  // 先が少しくぼむ丸い花びら
  function petalRound(deg, dist, a, b, lift) {
    const t = deg * Math.PI / 180, ca = Math.cos(t), sa = Math.sin(t);
    const x = CX + ca * dist, y = CY + sa * dist, p = [];
    for (let i = 0; i < 36; i++) {
      const q = i * TAU / 36, near = Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) / 0.36);
      const u = a * Math.cos(q) - near * 4, v = b * Math.sin(q);
      p.push([x + ca * u - sa * v, y + sa * u + ca * v]);
    }
    poly(p, (px, py) => {
      const d = Math.hypot(px - CX, py - CY) / (dist + a);
      const light = clamp(-((px - x) + (py - y)) / 40 + 0.4);
      return clamp(1.04 - d * 0.55 - light * 0.34 + lift);
    }, 2.3);
    const rim = [];
    for (let i = -8; i <= 8; i++) {
      const q = i * 0.085, u = (a - 3.4) * Math.cos(q) - Math.max(0, 1 - Math.abs(q) / 0.36) * 3.4, v = (b - 3.4) * Math.sin(q);
      rim.push([x + ca * u - sa * v, y + sa * u + ca * v]);
    }
    path(rim, 2, 2);
    for (const k of [-0.32, 0, 0.32]) {
      path(bez([CX + ca * 15 - sa * k * 14, CY + sa * 15 + ca * k * 14], [x - sa * k * 14, y + ca * k * 14],
        [x + ca * 4 - sa * k * 22, y + sa * 4 + ca * k * 22], [x + ca * a * 0.55 - sa * k * 26, y + sa * a * 0.55 + ca * k * 26], 8), 1);
    }
  }

  const leaves = bake(() => {
    stroke(bez([99, 62], [108, 58], [112, 50], [111, 40], 8), 3.5, 0.7, 1.8);
    leaf(56, 66, -148, 47, 19);
    leaf(62, 54, -108, 38, 14);
    leaf(96, 82, 8, 49, 18);
    leaf(58, 100, 140, 46, 17);
    leaf(92, 98, 50, 46, 16);
  });

  const bud = bake(() => {
    ell(112, 34, 10.5, 12.5, ball(112, 34, 10.5, 12.5, 0.3, 1), 2.3, 0.2);
    path(bez([108, 25], [118, 28], [119, 36], [115, 44], 8), 2);
    path(bez([111, 24], [104, 30], [104, 36], [108, 42], 8), 1);
    path([[106, 29], [108, 26], [110, 25]], 2);
    for (const d of [-150, -95, -35]) poly(petal(111, 48, d * Math.PI / 180, 13, 4.5).out, 0.3, 1.6);
  });

  const flower = bake(() => {
    petalRound(-90, 20, 21, 21, 0.06);
    petalRound(-164, 20, 21, 19.5, 0);
    petalRound(-16, 20, 21, 19.5, 0.05);
    petalRound(132, 19, 21, 21, -0.05);
    petalRound(48, 19, 21, 21, 0);
    ell(CX, CY, 17, 14, 0.92, 1.5);
    petalRound(90, 17, 16, 22, -0.12);
  });

  const stamen = bake(() => {
    // 筒状の雄しべ
    poly([[64, 66], [88, 66], [86, 80], [82, 86], [70, 86], [66, 80]], (x, y) => ((x % 4) === 0 ? 0.9 : y > 80 ? 0.4 : x > 80 ? 0.3 : 0), 2);
    const spots = [];
    for (let k = 0; k < 11; k++) spots.push([76 + Math.cos(k * TAU / 11) * 12, 66 + Math.sin(k * TAU / 11) * 6]);
    for (let k = 0; k < 5; k++) spots.push([76 + Math.cos(k * TAU / 5 + 0.4) * 5.5, 64 + Math.sin(k * TAU / 5 + 0.4) * 3]);
    spots.sort((a, b) => a[1] - b[1]);
    for (const [x, y] of spots) {
      ell(x, y, 2.4, 2.4, 0, 1.4);
      dot(x + 1, y + 1, 1);
    }
  });

  function dew(x, y, r) {
    cloud([[x, y, r]], 0.45);
    dot(x - 1, y - 1, 2); dot(x + Math.round(r * 0.4), y + Math.round(r * 0.4), 1);
  }

  function scene(f) {
    warp(leaves, null, x => Math.sin(f * TAU / 48) * 1.6 * clamp((Math.abs(x - 76) - 30) / 30));
    put(bud, Math.round(1.6 * Math.sin(f * TAU / 48 + 1)), 0);
    const dx = Math.round(1.8 * Math.sin(f * TAU / 48)), dy = Math.round(Math.sin(f * TAU / 24));
    put(flower, dx, dy);
    put(stamen, dx + Math.round(Math.sin(f * TAU / 24 - 1)), dy);
    dew(31, 53, 3.6);
    dew(125, 90, 3.2);
    dew(46, 119, 2.8);
    twinkle(f, 2, 30, 51, 7);
    twinkle(f, 14, 124, 88, 7);
    twinkle(f, 26, 45, 118, 6);
    twinkle(f, 36, 62 + dx, 46 + dy, 5);
    twinkle(f, 42, 137, 74, 4);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_red_camellia_mono;
}
]);
