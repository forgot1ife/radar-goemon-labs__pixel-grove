window.pixelBatch("6141-16bit",[
function(){
const brass_flugelhorn_16bit = (() => {
  // 丸音色のフリューゲルホルン　12fps・36コマ
  const S = 72, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 1; y += 1;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function bez(a, b, c, d, n = 16) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t;
      o.push([p * a[0] + q * b[0] + r * c[0] + s * d[0], p * a[1] + q * b[1] + r * c[1] + s * d[1]]);
    }
    return o;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) {
      const dx = Math.max(x + r - i - 0.5, i + 0.5 - (x + w - r), 0), dy = Math.max(y + r - j - 0.5, j + 0.5 - (y + h - r), 0);
      if (dx * dx + dy * dy <= r * r + 0.2) put(i, j, c);
    }
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }

  const scene = (() => {
  const K = C("#3a1d14"), K2 = C("#251728"), G0 = C("#fff6bc"), G1 = C("#ffd04a"), G2 = C("#dc9420"), G3 = C("#9a5a14");
  const S0 = C("#f4f6ff"), S1 = C("#b6bfd8"), IN = C("#6e3a14"), W = C("#ffffff");
  const tubeC = (pts, w) => {
    path(pts, w, G2);
    path(pts.map(p => [p[0] - 0.5, p[1] - 1]), w - 2, G1);
    path(pts.map(p => [p[0] - 1, p[1] - 1]), 1, G0);
  };
  return f => {
    const step = Math.floor(f / 6) % 3;
    part(K, 2, () => {
      tubeC(bez([44, 34], [30, 34], [12, 30], [12, 40]).concat(bez([12, 40], [11, 52], [24, 53], [34, 52])).concat(bez([34, 52], [48, 52], [50, 44], [45, 38])), 5);
    });
    part(K, 2, () => {
      for (let x = 40; x <= 61; x++) {
        const q = (x - 40) / 21, top = 31 - 14 * q * q * q, bot = 39 + 11 * q * q * q;
        for (let y = Math.round(top); y <= Math.round(bot); y++) {
          const v = (y - top) / (bot - top);
          put(x, y, v < 0.14 ? G1 : v < 0.3 ? G0 : v < 0.62 ? G1 : v < 0.82 ? G2 : G3);
        }
      }
    });
    part(K, 2, () => { ell(61, 33.5, 4, 17, G1); ell(61, 33.5, 2, 14, G3); ell(62, 35, 1, 10, IN); });
    for (let i = 0; i < 3; i++) {
      const x = 20 + i * 7, d = step === i && f % 6 < 4 ? 4 : 0;
      part(K, 1, () => { rect(x + 1, 17 + d, 3, 10 - d, S1); rect(x + 1, 17 + d, 1, 10 - d, S0); rrect(x - 1, 14 + d, 7, 4, 1, S0); rect(x, 16 + d, 5, 1, S1); });
      part(K, 1, () => { rect(x, 27, 5, 20, G1); rect(x + 1, 27, 1, 20, G0); rect(x + 3, 27, 2, 20, G2); rect(x - 1, 25, 7, 3, G2); rect(x - 1, 46, 7, 2, G3); });
    }
    part(K, 2, () => { tubeC([[10, 29], [20, 30], [44, 32]], 3); });
    part(K, 1, () => { rect(5, 27, 3, 6, S0); rect(8, 28, 4, 4, S1); });
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 7) % 36;
      if (t >= 18) continue;
      const x = 49 + i * 3.4 - t * 0.35 * (i % 2), y = 13 - (i % 3) - t * 0.4;
      if (y > 5) spark(Math.min(63, x), y, t < 4 || t > 13 ? 1 : 2, G2, G0);
      else put(x, 6, G1);
    }
    spark(55, 24, f % 18 < 6 ? 2 + (f % 2) : 1, W);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_flugelhorn_16bit;
},
function(){
const copper_ingot_bar_16bit = (() => {
  // 赤銅のインゴット　12fps・36コマ
  const S = 76, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 3; y += 3;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }

  const scene = (() => {
  const K = C("#3a1620"), T0 = C("#ffd9ac"), T1 = C("#ffab70"), T2 = C("#f08a52"), F1 = C("#d9663c"), F2 = C("#b94e32"), S1 = C("#933528"), S2 = C("#6f2424");
  const W = C("#fffaf0"), Y = C("#ffdc9a"), SH = C("#c79a86");
  return f => {
    layer("bar", () => {
      part(K, 2, () => {
        poly([[14, 29], [46, 29], [59, 20], [27, 20]], T2);
        poly([[14, 29], [46, 29], [52, 52], [6, 52]], F1);
        poly([[46, 29], [59, 20], [65, 42], [52, 52]], S1);
      });
      poly([[18, 27], [44, 27], [54, 22], [29, 22]], T1);
      poly([[21, 25], [32, 25], [39, 22], [30, 22]], T0);
      poly([[8, 50], [50, 50], [51, 51], [7, 51]], F2);
      poly([[8, 47], [50, 47], [51, 50], [8, 50]], F2);
      line(14, 29, 46, 29, 1, T0); line(46, 29, 59, 20, 1, T1); line(27, 20, 59, 20, 1, T1);
      line(14, 29, 7, 52, 1, T1); line(46, 29, 52, 52, 1, T1); line(48, 32, 52, 49, 1, S2); line(62, 40, 53, 50, 1, S2);
      // 刻印の枠
      poly([[19, 34], [41, 34], [43, 45], [17, 45]], F2);
      poly([[20, 35], [40, 35], [42, 44], [18, 44]], F1);
      line(18, 44, 42, 44, 1, T2);
      ell(30, 39.5, 4, 3, F2); ell(30, 39.5, 2, 1, T2);
      line(16, 56, 56, 56, 2, SH); line(24, 59, 48, 59, 1, SH);
    });
    const pos = -14 + f * 2.8;
    for (let y = 20; y <= 52; y++) for (let x = 6; x <= 65; x++) {
      const c = cur[(y + 3) * S + x + 3];
      if (!c || c === K || c === SH) continue;
      const d = x + (y - 20) * 0.7 - pos;
      if (d >= 0 && d < 5) put(x, y, c === T0 || c === T1 || c === T2 ? W : c === F1 ? T1 : c === F2 ? T2 : c === S1 ? F1 : W);
      else if (d >= 7 && d < 9) put(x, y, c === F1 ? T2 : c === S1 ? F2 : c === T2 ? T0 : c);
    }
    const spots = [[14, 29], [59, 20], [46, 29], [7, 51]];
    for (let i = 0; i < 4; i++) {
      const t = (f + 36 - i * 9) % 36;
      if (t < 8) spark(spots[i][0], spots[i][1], [2, 3, 5, 6, 5, 4, 2, 1][t], Y, W);
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return copper_ingot_bar_16bit;
},
function(){
const ceramic_sponge_holder_16bit = (() => {
  // 猫形のスポンジ置き　12fps・36コマ
  const S = 74, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  function bez(a, b, c, d, n = 16) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t;
      o.push([p * a[0] + q * b[0] + r * c[0] + s * d[0], p * a[1] + q * b[1] + r * c[1] + s * d[1]]);
    }
    return o;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) {
      const dx = Math.max(x + r - i - 0.5, i + 0.5 - (x + w - r), 0), dy = Math.max(y + r - j - 0.5, j + 0.5 - (y + h - r), 0);
      if (dx * dx + dy * dy <= r * r + 0.2) put(i, j, c);
    }
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }

  const scene = (() => {
  const K = C("#251728"), W = C("#fffefd"), W2 = C("#e3e0f0"), W3 = C("#b3abc9"), PK = C("#ff8fa4"), D = C("#3a2c44");
  const Y0 = C("#fff29a"), Y1 = C("#ffd93c"), Y2 = C("#e3a51f"), G1 = C("#4fbf74"), G2 = C("#2c8254"), B = C("#8fd8ff"), B2 = C("#4a9ad8");
  return f => {
    layer("back", () => {
      part(K, 2, () => { path(bez([56, 52], [68, 52], [66, 36], [57, 38]), 5, W2); path(bez([57, 50], [65, 49], [64, 39], [58, 37]), 1, W); });
      part(K, 2, () => { rrect(22, 43, 38, 10, 4, W3); });
      // スポンジ
      part(K, 2, () => {
        rrect(27, 32, 29, 17, 3, Y1); rect(29, 33, 25, 3, Y0); rect(51, 35, 4, 12, Y2);
        rect(27, 30, 29, 4, G1); rect(29, 30, 25, 1, C("#8be0a0")); rect(27, 33, 29, 1, G2);
      });
      for (const [x, y] of [[32, 39], [39, 42], [46, 38], [50, 43], [34, 45], [43, 36]]) { ell(x, y, 1, 1, Y2); put(x, y - 1, Y0); }
      part(K, 2, () => {
        poly([[20, 46], [62, 46], [58, 59], [50, 62], [28, 62], [20, 57]], W);
        poly([[52, 46], [62, 46], [58, 59], [50, 62]], W2);
        rect(22, 58, 34, 2, W3);
      });
      line(22, 48, 60, 48, 1, W2);
      for (const x of [33, 49]) part(K, 1, () => { ell(x, 61, 4, 2, W); });
      // 猫の顔
      part(K, 2, () => {
        poly([[8, 37], [9, 24], [18, 31]], W); poly([[20, 31], [29, 24], [30, 37]], W);
        ell(19, 44, 13, 11, W); ell(24, 47, 7, 6, W);
      });
      poly([[10, 32], [11, 28], [15, 31]], PK); poly([[23, 31], [27, 28], [28, 33]], PK);
      ell(19, 36, 5, 2, C("#ffb35c")); ell(25, 37, 3, 2, C("#8a7a96"));
      line(12, 44, 14, 42, 1, D); line(14, 42, 16, 44, 1, D);
      line(23, 44, 25, 42, 1, D); line(25, 42, 27, 44, 1, D);
      rect(19, 47, 2, 1, PK); put(18, 49, D); put(19, 48, D); put(20, 48, D); put(21, 49, D);
      ell(11, 48, 2, 1, PK); ell(28, 48, 2, 1, PK);
      line(6, 46, 10, 47, 1, W3); line(6, 51, 10, 50, 1, W3);
    });
    const src = [[31, 29], [40, 28], [49, 29], [36, 29], [53, 28]];
    for (let i = 0; i < src.length; i++) {
      const t = (f + i * 8) % 36, [x0, y0] = src[i], x = x0 + Math.round(Math.sin(t * 0.3 + i) * 1.5), y = y0 - t * 0.6;
      if (t < 26) {
        const r = 1.6 + t * 0.1 + (i % 2) * 0.6;
        part(B2, 1, () => ell(x, y, r, r, B));
        ell(x, y, r - 1.4, r - 1.4, W2); put(x - r * 0.45, y - r * 0.45, W);
      } else if (t < 30) {
        const d = t - 23;
        for (let k = 0; k < 6; k++) put(x + Math.cos(k * TAU / 6) * d, y + Math.sin(k * TAU / 6) * d, B2);
      }
    }
    for (const [x, y, r] of [[30, 30, 3], [34, 31, 2], [50, 30, 2]]) part(B2, 1, () => ell(x, y, r + (f % 12 < 6 ? 0 : 0.5), r * 0.8, W));
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_sponge_holder_16bit;
},
function(){
const frost_crystal_bloom_16bit = (() => {
  // 広がる氷結の結晶紋　12fps・48コマ
  const S = 70, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }

  const scene = (() => {
  const K = C("#1f3a70"), W = C("#ffffff"), I0 = C("#e4fbff"), I1 = C("#98e0ff"), I2 = C("#4fabec"), I3 = C("#2a6cc0");
  return f0 => {
    const f = (f0 + 26) % 48;
    const g = f < 24 ? 0.32 + 0.68 * ease(seg(f, 0, 22)) : 1 - 0.68 * ease(seg(f, 36, 48));
    const cx = 35, cy = 35, L2 = 27 * g;
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + TAU / 12 + f * TAU / 48 / 6, x = cx + Math.cos(a) * 24, y = cy + Math.sin(a) * 24;
      const r = 1.5 + g * 3.2 + Math.sin(f * TAU / 16 + i) * 0.8;
      for (let yy = -6; yy <= 6; yy++) for (let xx = -6; xx <= 6; xx++) {
        if (xx * xx + yy * yy <= r * r && (Math.round(x) + xx + Math.round(y) + yy) % 2 === 0) put(x + xx, y + yy, I1);
      }
    }
    part(K, 1.5, () => {
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 - TAU / 4, dx = Math.cos(a), dy = Math.sin(a);
        poly([[cx - dy * 2.4, cy + dx * 2.4], [cx + dx * L2, cy + dy * L2], [cx + dy * 2.4, cy - dx * 2.4]], I1);
        for (const [q, s] of [[0.42, 9], [0.68, 7]]) {
          const len = s * clamp((g - q) * 2.6);
          if (len < 1) continue;
          const bx = cx + dx * L2 * q, by = cy + dy * L2 * q;
          for (const side of [-1, 1]) {
            const b = a + side * TAU / 7;
            line(bx, by, bx + Math.cos(b) * len, by + Math.sin(b) * len, 2.4, I2);
          }
        }
        line(cx, cy, cx + dx * L2 * 0.9, cy + dy * L2 * 0.9, 1, W);
      }
      const h = [], hr = 5 + 4 * g;
      for (let i = 0; i < 6; i++) h.push([cx + Math.cos(i * TAU / 6) * hr, cy + Math.sin(i * TAU / 6) * hr]);
      poly(h, I2);
    });
    const h2 = [], r2 = 3 + 3 * g;
    for (let i = 0; i < 6; i++) h2.push([cx + Math.cos(i * TAU / 6 - TAU / 4) * r2, cy + Math.sin(i * TAU / 6 - TAU / 4) * r2]);
    poly(h2, I0);
    for (let i = 0; i < 6; i++) line(cx, cy, h2[i][0], h2[i][1], 1, i % 2 ? I1 : I3);
    ell(cx, cy, 2, 2, W);
    if (f >= 18 && f < 40) for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 - TAU / 4, t = (f + i * 4) % 12;
      if (t < 6) spark(cx + Math.cos(a) * L2, cy + Math.sin(a) * L2, [1, 2, 3, 3, 2, 1][t], W);
    }
    for (let i = 0; i < 12; i++) {
      const t = (f + i * 4) % 24, a = i * 2.4, r = 10 + t * 0.75;
      if (t > 4 && t < 20) put(cx + Math.cos(a) * r, cy + Math.sin(a) * r, i % 2 ? I2 : I1);
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_crystal_bloom_16bit;
},
function(){
const mini_electric_tuk_16bit = (() => {
  // 街乗り電動三輪モビリティ　12fps・24コマ
  const S = 74, N = S * S, L = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 1; y += 2;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) {
      const dx = Math.max(x + r - i - 0.5, i + 0.5 - (x + w - r), 0), dy = Math.max(y + r - j - 0.5, j + 0.5 - (y + h - r), 0);
      if (dx * dx + dy * dy <= r * r + 0.2) put(i, j, c);
    }
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }

  const scene = (() => {
  const K = C("#251728"), M0 = C("#c9fff0"), M1 = C("#7fe6c8"), M2 = C("#43bd9e"), M3 = C("#27806f");
  const CR = C("#fff4d6"), S1 = C("#8a5a46"), S2 = C("#5e382f"), GL = C("#bfe9ff"), GL2 = C("#7fc0ee"), W = C("#ffffff");
  const T1 = C("#4a4260"), T2 = C("#2c2640"), H1 = C("#dfe4f0"), H2 = C("#8f99b4"), Y0 = C("#fff7b8"), Y1 = C("#ffd93c"), R = C("#f2565f");
  function wheel(x, y, r, a) {
    part(K, 2, () => { ell(x, y, r, r, T1); ell(x, y, r - 2, r - 2, T2); ell(x, y, r - 3, r - 3, H2); });
    for (let i = 0; i < 4; i++) {
      const b = a + i * TAU / 4;
      line(x, y, x + Math.cos(b) * (r - 3), y + Math.sin(b) * (r - 3), 1, i === 0 ? W : H1);
    }
    ell(x, y, 1.5, 1.5, K);
  }
  return f => {
    const b = f % 8 < 4 ? 0 : 1;
    part(K, 2, () => {
      for (const x of [9, 28, 45]) rect(x, 20 + b, 3, 22, M3);
      rect(47, 22 + b, 3, 8, M3);
    });
    part(K, 1, () => { poly([[47, 23 + b], [54, 23 + b], [60, 38 + b], [47, 38 + b]], GL); });
    line(50, 26 + b, 55, 36 + b, 2, W); line(49, 31 + b, 51, 36 + b, 1, GL2);
    for (const x of [13, 32]) part(K, 1, () => { rrect(x, 27 + b, 6, 14, 2, S1); rect(x + 4, 29 + b, 2, 11, S2); rrect(x, 38 + b, 13, 5, 2, S1); });
    part(K, 2, () => {
      poly([[6, 14 + b], [12, 9 + b], [48, 9 + b], [58, 17 + b], [58, 22 + b], [6, 22 + b]], M1);
      rect(14, 10 + b, 30, 3, M0); rect(6, 19 + b, 53, 3, CR);
    });
    part(K, 2, () => {
      poly([[5, 39 + b], [44, 39 + b], [47, 34 + b], [59, 37 + b], [65, 46 + b], [63, 51 + b], [50, 52 + b], [5, 52 + b]], M1);
      rect(6, 40 + b, 36, 2, M0); rect(5, 49 + b, 45, 3, M2); poly([[47, 36 + b], [58, 38 + b], [62, 43 + b], [48, 42 + b]], M0);
    });
    line(8, 45 + b, 44, 45 + b, 2, CR); line(30, 40 + b, 30, 50 + b, 1, M3);
    ell(8, 43 + b, 1.5, 2, R);
    wheel(17, 53, 8, f * TAU / 24);
    wheel(54, 53, 8, f * TAU / 24 + 0.5);
    part(K, 1, () => { rect(13, 43, 9, 2, M3); rect(50, 43, 9, 2, M3); });
    part(K, 1, () => { ell(62, 43 + b, 2.5, 3, f % 12 < 8 ? Y0 : Y1); });
    if (f % 12 < 8) { line(65, 39 + b, 66, 37 + b, 1, Y1); line(65, 47 + b, 66, 49 + b, 1, Y1); put(66, 43 + b, Y1); }
    for (let i = 0; i < 3; i++) {
      const t = (f * 2 + i * 8) % 24;
      line(20 + i * 14 - t / 2, 64, 25 + i * 14 - t / 2, 64, 1, H2);
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_electric_tuk_16bit;
},
function(){
const craft_anvil_progress_16bit = (() => {
  // 鍛冶製作の進捗ゲージ　12fps・48コマ
  const S = 72, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 1; y += 1;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) {
      const dx = Math.max(x + r - i - 0.5, i + 0.5 - (x + w - r), 0), dy = Math.max(y + r - j - 0.5, j + 0.5 - (y + h - r), 0);
      if (dx * dx + dy * dy <= r * r + 0.2) put(i, j, c);
    }
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }

  const scene = (() => {
  const K = C("#251728"), I0 = C("#d5dbea"), I1 = C("#98a2bc"), I2 = C("#646c88"), I3 = C("#454a64");
  const WD = C("#b9783f"), WD2 = C("#80492c"), O0 = C("#fff2a0"), O1 = C("#ffb02e"), O2 = C("#f2641d"), W = C("#ffffff"), DK = C("#3a2c3e");
  const hits = [6, 14, 22, 30];
  return f => {
    let level = 0, since = 99, raise = 1;
    for (const h of hits) {
      if (f >= h) { level++; since = f - h; }
      if (f >= h - 4 && f < h) raise = 1 - (f - h + 4) / 4;
      if (f >= h && f < h + 3) raise = (f - h) / 3;
    }
    if (f >= 33) raise = 1;
    // 金床
    part(K, 2, () => {
      poly([[5, 42], [13, 39], [29, 39], [29, 45], [13, 46]], I1);
      poly([[14, 45], [26, 45], [23, 49], [24, 53], [16, 53], [17, 49]], I2);
      poly([[11, 53], [29, 53], [31, 59], [9, 59]], I1);
      rect(13, 39, 16, 2, I0); rect(10, 57, 21, 2, I3); line(7, 42, 13, 41, 1, I0); line(16, 54, 25, 54, 1, I0);
    });
    if (since < 6) part(K, 1, () => { rect(17, 36, 9, 3, since < 3 ? O0 : O1); });
    else part(K, 1, () => { rect(17, 36, 9, 3, O2); });
    const ang = -0.12 - raise * 0.95, px = 36, py = 27 + 6 * (1 - raise);
    const hx = px - Math.cos(ang) * 14, hy = py + Math.sin(ang) * 14 + 2 * (1 - raise);
    part(K, 1.5, () => { line(px, py, hx, hy, 3, WD); line(px, py + 1, hx + 4, hy + 1, 1, WD2); });
    part(K, 2, () => {
      const dx = (px - hx) / 14, dy = (py - hy) / 14;
      line(hx + dy * 5, hy - dx * 5, hx - dy * 5, hy + dx * 5, 7, I2);
      line(hx + dy * 4 - dx, hy - dx * 4 - dy, hx - dy * 4 - dx, hy + dx * 4 - dy, 2, I0);
    });
    if (since < 6 && f < 40) for (let i = 0; i < 9; i++) {
      const a = -0.2 - i * 0.34, r = 5 + since * 2.4 + (i % 3) * 2;
      const x = 21 + Math.cos(a) * r, y = 36 + Math.sin(a) * r * 0.8 + since * since * 0.25;
      if (x > 4 && y > 5) { line(x, y, x - Math.cos(a) * 2, y - Math.sin(a) * 2, 1, since < 3 ? O1 : O2); put(x, y, O0); }
    }
    part(K, 2, () => { rrect(34, 43, 31, 13, 2, I1); rect(36, 44, 27, 1, I0); rect(35, 54, 29, 1, I2); });
    rect(36, 46, 27, 7, DK);
    for (let i = 0; i < 4; i++) {
      const x = 37 + i * 6.5, lit2 = i < level;
      if (!lit2) continue;
      const grow = i === level - 1 ? clamp((since + 1) / 3) : 1;
      rect(x, 47, 6 * grow, 5, O1); rect(x, 47, 6 * grow, 1, O0); rect(x, 51, 6 * grow, 1, O2);
    }
    if (f >= 33 && f < 45) {
      const x = 36 + (f - 33) * 3;
      for (let y = 47; y <= 51; y++) { const xx = x - (y - 47); if (xx >= 37 && xx < 62) { put(xx, y, W); put(xx - 1, y, W); put(xx - 3, y, O0); } }
    }
    if (f >= 34 && f < 46) spark(58, 36, [2, 3, 5, 6, 7, 6, 5, 6, 5, 4, 3, 1][f - 34], O1, W);
    if (f >= 37 && f < 45) spark(43, 37, [1, 2, 3, 4, 3, 3, 2, 1][f - 37], O1, W);
    for (let i = 0; i < 4; i++) rect(39 + i * 6, 59, 3, 3, i < level ? O1 : I2);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return craft_anvil_progress_16bit;
},
function(){
const treehouse_library_16bit = (() => {
  // 大樹の枝の図書小屋　12fps・36コマ
  const S = 76, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 3; y += 3;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }

  const scene = (() => {
  const K = C("#251728"), T0 = C("#c28756"), T1 = C("#97603a"), T2 = C("#6c3f2c"), L0 = C("#a8e86a"), L1 = C("#5cbf58"), L2 = C("#2f8a4c"), L3 = C("#1f5e44");
  const WL = C("#e2a86a"), WL2 = C("#b97b4a"), RF = C("#d8584a"), RF2 = C("#9c3440"), Y0 = C("#fff6b8"), Y1 = C("#ffd24a"), Y2 = C("#f0952c"), RP = C("#e7cf9a");
  function clump(x, y, r) {
    part(K, 2, () => { ell(x, y, r, r * 0.82, L2); ell(x - r * 0.45, y + r * 0.2, r * 0.6, r * 0.55, L2); ell(x + r * 0.5, y + r * 0.15, r * 0.6, r * 0.5, L3); });
    ell(x - r * 0.2, y - r * 0.2, r * 0.68, r * 0.52, L1); ell(x - r * 0.36, y - r * 0.38, r * 0.34, r * 0.24, L0);
    for (let i = 0; i < 6; i++) put(x + (hash(i, x) - 0.5) * r * 1.6, y + (hash(i, y) - 0.4) * r, i % 2 ? L0 : L3);
  }
  return f => {
    const sw = Math.round(Math.sin(f * TAU / 36) * 1.2), sw2 = Math.round(Math.sin(f * TAU / 36 + 2) * 1.2);
    clump(17 + sw, 21, 11); clump(53 + sw2, 20, 11); clump(36 + sw, 13, 9);
    part(K, 2, () => {
      poly([[29, 40], [42, 40], [41, 55], [48, 62], [40, 60], [35, 63], [31, 60], [22, 62], [30, 54]], T1);
      line(31, 43, 31, 54, 2, T0); line(39, 42, 38, 56, 2, T2); line(34, 46, 35, 58, 1, T2);
      line(31, 47, 12, 40, 4, T1); line(31, 46, 13, 39, 1, T0); line(40, 49, 58, 42, 4, T1);
    });
    part(K, 2, () => { rect(20, 24, 33, 17, WL); for (let x = 25; x < 52; x += 6) line(x, 25, x, 40, 1, WL2); rect(48, 25, 5, 16, WL2); });
    part(K, 2, () => {
      poly([[15, 26], [32, 11], [41, 11], [58, 26]], RF);
      for (let y = 15; y < 26; y += 4) line(32 - (y - 11) * 1.1, y, 41 + (y - 11) * 1.1, y, 1, RF2);
      rect(16, 24, 42, 2, RF2); line(32, 12, 40, 12, 1, C("#ff8a6a"));
    });
    const glow = f % 36 < 18;
    part(K, 1, () => { ell(31, 32, 7, 7, T2); });
    ell(31, 32, 5, 5, glow ? Y1 : Y2); ell(30, 31, 3, 3, glow ? Y0 : Y1);
    line(31, 27, 31, 37, 1, T2); line(26, 32, 36, 32, 1, T2);
    part(K, 1, () => { rect(42, 30, 7, 11, T2); rect(43, 31, 5, 10, T1); });
    put(46, 36, Y1);
    for (const [x, c] of [[43, RF], [45, L1], [47, C("#5a9ae0")]]) rect(x, 26, 2, 3, c);
    part(K, 2, () => { rect(13, 41, 46, 3, T0); rect(13, 43, 46, 1, T2); });
    for (const x of [14, 22, 29]) { rect(x, 36, 2, 5, T2); }
    line(14, 36, 29, 36, 1, T0);
    const s = Math.sin(f * TAU / 36) * 2.4;
    part(K, 1, () => {
      line(49, 44, 50 + s, 62, 1, RP); line(56, 44, 57 + s, 62, 1, RP);
      for (let y = 48; y <= 62; y += 4) { const q = s * (y - 44) / 18; line(49 + q, y, 57 + q, y, 2, WL); }
    });
    clump(9 + sw2, 32, 5); clump(60 + sw, 33, 5);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 12) % 36, x = [12, 62, 20][i] + Math.sin(t * 0.4) * 2, y = [38, 40, 45][i] + t * 0.55;
      if (y < 64) { put(x, y, L1); put(x + 1, y, L2); }
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return treehouse_library_16bit;
},
function(){
const frost_gauntlets_16bit = (() => {
  // 氷結晶の鋼こて　12fps・36コマ
  const S = 70, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) {
      const dx = Math.max(x + r - i - 0.5, i + 0.5 - (x + w - r), 0), dy = Math.max(y + r - j - 0.5, j + 0.5 - (y + h - r), 0);
      if (dx * dx + dy * dy <= r * r + 0.2) put(i, j, c);
    }
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }

  const scene = (() => {
  const K = C("#251728"), S0 = C("#f4f8ff"), S1 = C("#c2cde4"), S2 = C("#8d99ba"), S3 = C("#5a6488");
  const W = C("#ffffff"), I0 = C("#d8fbff"), I1 = C("#7fdcff"), I2 = C("#349fe0"), IK = C("#1d4a86"), G = C("#ffcf58");
  function spike(x0, y0, x1, y1, w) {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w;
    part(IK, 1.5, () => {
      poly([[x0 + nx, y0 + ny], [x1, y1], [x0, y0]], I1);
      poly([[x0 - nx, y0 - ny], [x1, y1], [x0, y0]], I2);
    });
    line(x0 + nx * 0.4, y0 + ny * 0.4, x1, y1, 1, I0);
  }
  return f => {
    layer("hand", () => {
      const fingers = [[17, 19, 7], [26, 13, 8], [36, 12, 8], [46, 17, 7]];
      for (const [x, top, w] of fingers) {
        part(K, 2, () => {
          rrect(x, top, w, 35 - top, 3, S1); rect(x + 1, top + 2, 2, 30 - top, S0); rect(x + w - 2, top + 2, 2, 32 - top, S2);
        });
        for (let y = top + 5; y < 32; y += 6) { line(x, y, x + w - 1, y, 1, S3); line(x + 1, y + 1, x + w - 2, y + 1, 1, S0); }
      }
      part(K, 2, () => {
        poly([[17, 40], [8, 30], [9, 25], [14, 25], [23, 34], [23, 46]], S1);
        line(10, 27, 18, 37, 2, S0); line(11, 33, 16, 29, 1, S3);
      });
      part(K, 2, () => {
        poly([[16, 32], [54, 32], [52, 46], [47, 51], [23, 51], [17, 44]], S1);
        poly([[44, 34], [54, 32], [52, 46], [47, 51], [42, 49]], S2);
        line(19, 34, 42, 34, 2, S0);
      });
      part(K, 2, () => {
        poly([[22, 50], [48, 50], [54, 63], [16, 63]], S2);
        poly([[23, 50], [34, 50], [30, 63], [19, 63]], S1);
        rect(21, 50, 29, 3, G); rect(17, 60, 36, 2, G);
      });
      for (const x of [25, 34, 43]) { ell(x, 56, 1.5, 1.5, S0); put(x + 1, 57, S3); }
    });
    spike(21, 34, 17, 24, 3);
    spike(30, 33, 28, 20, 3.5);
    spike(40, 33, 42, 20, 3.5);
    spike(49, 34, 56, 24, 3);
    part(IK, 1.5, () => { poly([[35, 34], [41, 42], [35, 49], [29, 42]], I1); poly([[35, 34], [41, 42], [35, 49]], I2); });
    line(31, 41, 35, 36, 1, W); put(34, 40, I0);
    const gl = f % 18;
    if (gl < 8) spark(f < 18 ? 28 : 42, 21, [1, 2, 3, 4, 3, 2, 1, 1][gl], W);
    const tips = [[20, 17], [30, 11], [40, 10], [49, 15], [10, 24]];
    for (let i = 0; i < 12; i++) {
      const t = (f + i * 3) % 18, p = tips[i % 5];
      const x = p[0] + Math.sin(t * 0.5 + i) * 2 + (hash(i, 2) - 0.6) * t, y = p[1] - 1 - t * 0.42 + Math.max(0, t - 12) * 0.3;
      if (x < 4 || y < 4) continue;
      if (t < 7 && i % 3 === 0) spark(x, y, 1, I2, W); else { put(x, y, i % 2 ? I2 : I1); if (t < 9) put(x + 1, y, I1); }
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_gauntlets_16bit;
},
function(){
const crystal_geode_slice_16bit = (() => {
  // 瑪瑙の輪切り晶洞石　12fps・36コマ
  const S = 72, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 1; y += 1;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }

  const scene = (() => {
  const K = C("#251728"), R0 = C("#c28a5e"), R1 = C("#8d5a3e"), R2 = C("#643c30"), W = C("#f6fbff"), W2 = C("#cfdcf0");
  const B1 = C("#4f83d8"), B2 = C("#8fc2f6"), B3 = C("#c2e2ff"), D = C("#2a3166"), D2 = C("#43509a"), P = C("#a8a0e8");
  const rad = a => 1 + 0.07 * Math.sin(3 * a + 1) + 0.035 * Math.sin(7 * a) + 0.02 * Math.sin(13 * a);
  return f => {
    layer("slice", () => {
      const q = (x, y, cx, cy) => { const a = Math.atan2(y - cy, x - cx); return Math.hypot((x - cx) / 28, (y - cy) / 25) / rad(a); };
      part(K, 2, () => {
        for (let y = 5; y < 67; y++) for (let x = 3; x < 67; x++) if (q(x, y, 36, 37) <= 1) put(x, y, R2);
        for (let y = 5; y < 67; y++) for (let x = 3; x < 67; x++) {
          const a = Math.atan2(y - 34, x - 34), v = q(x, y, 34, 34);
          if (v > 1) continue;
          const w = v + Math.sin(a * 5 + v * 9) * 0.022;
          let c = w > 0.88 ? (hash(x, y) < 0.22 ? R0 : hash(y, x) < 0.2 ? R2 : R1) : w > 0.8 ? W : w > 0.69 ? B1 : w > 0.62 ? B2 : w > 0.55 ? W2 : w > 0.48 ? B3 : w > 0.43 ? B1 : hash(x >> 2, y >> 2) < 0.4 ? D2 : D;
          put(x, y, c);
        }
      });
      for (const [x, y, w, h, c] of [[27, 29, 4, 8, B2], [34, 26, 3, 7, P], [41, 31, 4, 7, B3], [30, 40, 3, 6, P], [38, 41, 4, 8, B2], [24, 36, 3, 5, B3], [44, 38, 3, 5, B2], [34, 35, 4, 6, B3]]) {
        part(D, 1, () => {
          poly([[x, y - h / 2], [x + w / 2, y - 1], [x + w / 2 - 1, y + h / 2], [x - w / 2 + 1, y + h / 2], [x - w / 2, y - 1]], c);
        });
        line(x - 1, y - h / 2 + 2, x - 1, y + h / 2 - 1, 1, W);
      }
      line(12, 24, 20, 14, 1, R0);
    });
    const tw = [[27, 27], [41, 29], [34, 23], [38, 39], [30, 38], [45, 37], [23, 35], [34, 34], [16, 34], [52, 24], [46, 52]];
    for (let i = 0; i < tw.length; i++) {
      const t = (f + (i % 3) * 12 + i) % 36;
      if (t < 9) spark(tw[i][0], tw[i][1], [1, 2, 3, 4, 4, 3, 2, 1, 1][t], C("#ffffff"));
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_geode_slice_16bit;
},
function(){
const glassblower_pipe_16bit = (() => {
  // ガラス職人の吹き竿　12fps・36コマ
  const S = 74, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  function tube(x0, y0, x1, y1, w, cols) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (0.5 * nx + 0.7 * ny > 0) { nx = -nx; ny = -ny; }
    line(x0, y0, x1, y1, w, (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / (w / 2)));
      const v = 0.36 + 0.42 * s + 0.26 * Math.sqrt(1 - s * s);
      return cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v * cols.length)))];
    });
  }

  const scene = (() => {
  const K = C("#251728"), M0 = C("#f2f5ff"), M1 = C("#b4bdd6"), M2 = C("#737d9e"), WD = C("#c4854a"), WD2 = C("#84502c"), WD0 = C("#edb678");
  const H0 = C("#fffbe0"), H1 = C("#ffe169"), H2 = C("#ffac2a"), H3 = C("#f4641c"), H4 = C("#bc2c24"), W = C("#ffffff");
  return f => {
    const pulse = (1 - Math.cos(f * TAU / 36)) / 2, r = 11.5 + pulse * 3.5, cx = 46, cy = 23;
    part(K, 2, () => { tube(9, 60, 40, 29, 5, [M2, M1, M1, M0]); });
    part(K, 2, () => {
      tube(14, 55, 26, 43, 7, [WD2, WD, WD, WD0]);
      for (let i = 0; i < 4; i++) {
        const t = ((i + f / 6) % 4) / 4, x = 14 + t * 11, y = 55 - t * 11;
        line(x - 2, y - 2, x + 2, y + 2, 1, WD2);
      }
    });
    part(K, 2, () => { line(7, 62, 10, 59, 6, M1); });
    part(K, 2, () => { tube(36, 33, 40, 29, 8, [M2, M1, M0]); });
    for (let i = 0; i < 36; i++) {
      const a = i * TAU / 36, d = r + 4 + Math.sin(a * 5 + f * TAU / 12) * 1.2;
      if ((i + f) % 3 === 0) put(cx + Math.cos(a) * d, cy + Math.sin(a) * d, pulse > 0.5 ? H2 : H3);
    }
    part(C("#6e1a24"), 2, () => {
      for (let y = -17; y <= 17; y++) for (let x = -17; x <= 17; x++) {
        const d = Math.hypot(x, y) / r;
        if (d > 1) continue;
        const a = Math.atan2(y, x), swirl = Math.sin(a * 2 + d * 5 - f * TAU / 18);
        const v = Math.hypot(x + r * 0.22, y + r * 0.25) / r + swirl * 0.1;
        put(cx + x, cy + y, v < 0.24 ? H0 : v < 0.5 ? H1 : v < 0.8 ? H2 : v < 1.08 ? H3 : H4);
      }
    });
    part(K, 1, () => { tube(37, 32, 41, 28, 6, [M2, M1, M0]); });
    line(cx - r * 0.6, cy - r * 0.2, cx - r * 0.25, cy - r * 0.62, 2, W); put(cx - r * 0.62, cy + r * 0.1, W);
    for (let i = 0; i < 7; i++) {
      const t = (f + i * 5) % 18, x = cx - 14 + hash(i, 4) * 30 + Math.sin(t * 0.4 + i) * 2, y = cy + 4 - t * 1.1 - hash(i, 5) * 6;
      if (y > 4 && x < 66 && Math.hypot(x - cx, y - cy) > r + 3) { put(x, y, t < 7 ? H1 : H3); if (t < 5) put(x, y + 1, H2); }
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glassblower_pipe_16bit;
}
]);
