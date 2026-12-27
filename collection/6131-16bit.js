window.pixelBatch("6131-16bit",[
function(){
const soil_layers_jar_16bit = (() => {
  // 土の粒の沈降びん　12fps・48コマ
  const S = 70, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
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
  const K = C("#251728"), W = C("#ffffff"), G = C("#e4f7ff");
  const A1 = C("#bfe6f6"), A2 = C("#8ccbe6"), M1 = C("#7a4a32"), M2 = C("#5a3224"), M3 = C("#96603c");
  const S1 = C("#f2cf84"), S2 = C("#d9a455"), P1 = C("#c9c4d4"), P2 = C("#8d87a0"), P3 = C("#a3784f");
  const R1 = C("#ff8a6a"), R2 = C("#c84a3c");
  return f => {
    layer("jar", () => {
      part(K, 2, () => {
        rrect(15, 14, 40, 49, 7, G);
        rect(16, 22, 38, 17, A1); rect(44, 22, 10, 17, A2);
        for (let x = 16; x <= 53; x++) {
          const a = 39 + Math.round(Math.sin(x * 0.35)), b = 47 + Math.round(Math.sin(x * 0.22 + 2));
          for (let y = a; y < b; y++) put(x, y, hash(x, y) < 0.18 ? M3 : x > 45 ? M2 : M1);
          for (let y = b; y < 53; y++) put(x, y, hash(x, y) < 0.3 || x > 45 ? S2 : S1);
          rect(x, 53, 1, 8, M2);
        }
        rrect(17, 58, 36, 4, 2, M2);
      });
      const st = [[20, 58, 3], [27, 59, 3], [34, 57, 4], [42, 59, 3], [49, 57, 3], [23, 54, 2], [30, 54, 2], [40, 54, 2], [46, 54, 2], [52, 60, 2]];
      st.forEach(([x, y, r], i) => part(K, 1, () => { ell(x, y, r, r - 1, [P1, P2, P3][i % 3]); put(x - 1, y - 1, W); }));
      part(K, 2, () => {
        rrect(19, 7, 32, 8, 2, R1); rect(19, 12, 32, 3, R2);
        for (let x = 23; x < 50; x += 5) rect(x, 8, 1, 6, R2);
      });
    });
    for (let x = 16; x <= 53; x++) put(x, 22 + Math.round(Math.sin(x * 0.4 + f * TAU / 16)), W);
    const calm = 1 - ease(seg(f, 30, 44)) * 0.6 * (1 - seg(f, 44, 48));
    for (let i = 0; i < 26; i++) {
      const y = 24 + ((hash(i, 3) * 15 + f * 15 * (1 + (i % 2)) / 48) % 15);
      const x = 19 + hash(i, 7) * 32 + Math.sin(f * TAU / 24 + i) * 2.5 * calm;
      if (hash(i, 11) > calm + 0.1) continue;
      const c = [M1, S2, P2][i % 3];
      put(x, y, c); if (i % 4 === 0) { put(x + 1, y, c); put(x, y + 1, c); }
    }
    line(19, 24, 19, 50, 2, W); line(19, 54, 19, 55, 2, W); line(23, 18, 30, 18, 1, W);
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
return soil_layers_jar_16bit;
},
function(){
const document_camera_16bit = (() => {
  // 書画カメラスタンド　12fps・36コマ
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }

  const scene = (() => {
  const K = C("#251728"), W = C("#fffefd"), W2 = C("#dde3f0"), W3 = C("#9aa4bf"), D = C("#454a68");
  const Y1 = C("#fff6b0"), Y2 = C("#ffd95a"), B = C("#3f86e8"), B2 = C("#9fe0ff"), R = C("#ef5b5b"), G = C("#4cba72");
  return f => {
    part(K, 2, () => {
      poly([[27, 49], [62, 49], [66, 61], [22, 61]], W);
    });
    // 下の図面
    ell(52, 53, 3, 2, Y2); line(31, 58, 37, 52, 1, B); line(37, 52, 43, 58, 1, B); line(31, 58, 43, 58, 1, B);
    line(46, 57, 58, 57, 1, R); line(46, 59, 54, 59, 1, G);
    const scan = (f % 18);
    for (let y = 29; y < 58; y++) {
      const q = (y - 29) / 28, a = 41 - q * 12, b = 51 + q * 9;
      for (let x = Math.ceil(a); x <= b; x++) {
        const edge = x < a + 1 || x > b - 1;
        if (edge ? y % 2 === 0 : (x + y * 2) % 6 === 0 && (y + 36 - f) % 9 < 5) put(x, y, edge ? Y2 : Y1);
      }
    }
    line(31 + 0, 52 + scan / 3, 60, 52 + scan / 3, 1, Y1);
    part(K, 2, () => {
      rrect(5, 52, 19, 10, 3, W); rect(6, 59, 17, 2, W3);
    });
    put(10, 55, B); put(11, 55, B); put(15, 55, f % 12 < 6 ? G : D); put(16, 55, f % 12 < 6 ? G : D);
    const neck = bez([14, 52], [8, 28], [14, 4], [40, 13], 28);
    part(K, 2, () => {
      path(neck, 5, W3);
      path(neck.map(p => [p[0] - 1, p[1] - 1]), 1, W);
    });
    for (let i = 3; i < 26; i += 3) ell(neck[i][0], neck[i][1], 2, 1, D);
    part(K, 2, () => {
      rrect(34, 9, 24, 15, 4, W2); rect(36, 10, 20, 3, W); rect(36, 20, 20, 3, W3);
      rect(39, 24, 14, 3, D);
    });
    part(K, 1, () => { ell(46, 28, 6, 2, D); ell(46, 28, 4, 1, B); });
    const a = f * TAU / 36;
    spark(46 + Math.round(Math.cos(a) * 5), 28 + Math.round(Math.sin(a) * 2), 2, B2, W);
    put(52, 16, f % 36 < 18 ? R : D); put(53, 16, f % 36 < 18 ? R : D);
    if (f % 36 >= 20 && f % 36 < 30) spark(55, 8, 3, Y2, W);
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
return document_camera_16bit;
},
function(){
const tactile_map_board_16bit = (() => {
  // 触れる点字案内板　12fps・48コマ
  const S = 70, N = S * S, L = 48;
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
  const K = C("#251728"), M0 = C("#eef2f7"), M1 = C("#c3ccdc"), M2 = C("#8e9ab4"), M3 = C("#5d6783");
  const Br = C("#d9a455"), Br2 = C("#9c6b34"), G = C("#5fae74"), B = C("#5aa0d8"), Y = C("#ffd93c"), Y2 = C("#ff9a2e"), W = C("#ffffff");
  const route = [[16, 40], [24, 40], [27, 31], [38, 31], [38, 22], [50, 22], [50, 34], [55, 40]];
  const len = [], total = route.reduce((s, p, i) => { if (!i) return 0; const d = Math.hypot(p[0] - route[i - 1][0], p[1] - route[i - 1][1]); len.push(d); return s + d; }, 0);
  function at(d) {
    d = ((d % total) + total) % total;
    for (let i = 0; i < len.length; i++) {
      if (d <= len[i]) { const t = d / len[i]; return [route[i][0] + (route[i + 1][0] - route[i][0]) * t, route[i][1] + (route[i + 1][1] - route[i][1]) * t]; }
      d -= len[i];
    }
    return route[0];
  }
  return f => {
    layer("board", () => {
      part(K, 2, () => {
        rect(19, 48, 6, 13, M2); rect(45, 48, 6, 13, M2); rect(20, 48, 2, 13, M1); rect(46, 48, 2, 13, M1);
        rrect(14, 59, 16, 4, 1, M3); rrect(40, 59, 16, 4, 1, M3);
      });
      part(K, 2, () => {
        poly([[14, 11], [56, 11], [64, 48], [6, 48]], Br);
        poly([[6, 48], [64, 48], [64, 52], [6, 52]], Br2);
      });
      poly([[16, 14], [54, 14], [60, 45], [10, 45]], M1);
      line(16, 14, 54, 14, 1, M0); line(16, 14, 10, 45, 1, M0);
      for (const [a, b, w, h, c] of [[18, 17, 12, 6, M2], [17, 26, 6, 9, G], [28, 35, 12, 6, M2], [42, 26, 5, 9, M2], [42, 16, 6, 3, B], [54, 25, 3, 6, G], [43, 38, 8, 4, B], [14, 43, 8, 2, M2]]) {
        rect(a, b + 1, w + 1, h, M3); rect(a, b, w, h, c); rect(a, b, w, 1, M0);
      }
      path(route.map(p => [p[0], p[1] + 1]), 3, M3);
      path(route, 2, W);
      for (const [x, y] of [[33, 17], [36, 17], [33, 20], [31, 26], [34, 26], [54, 18], [54, 15], [19, 37], [23, 37]]) { put(x + 1, y + 1, M3); put(x, y, W); }
    });
    for (let i = 7; i >= 1; i--) {
      const p = at(f * total / 48 - i * 2.2);
      if (i < 4) ell(p[0], p[1], 1, 1, Y2); else put(p[0], p[1], Y2);
    }
    const p = at(f * total / 48);
    part(Y2, 1, () => ell(p[0], p[1], 3, 3, Y));
    ell(p[0], p[1], 1, 1, W);
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + f * TAU / 24;
      put(p[0] + Math.cos(a) * 6, p[1] + Math.sin(a) * 6, Y);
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
return tactile_map_board_16bit;
},
function(){
const lantern_river_night_16bit = (() => {
  // 灯籠流しの川夜景　12fps・48コマ
  const S = 72, N = S * S, L = 48;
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
  const K = C("#251728"), S1 = C("#1b1c48"), S2 = C("#2b2b66"), S3 = C("#463a7c"), H = C("#121636"), H2 = C("#1c2450");
  const R1 = C("#1a2a66"), R2 = C("#243c86"), R3 = C("#3d62ac");
  const O1 = C("#ffe9a0"), O2 = C("#ffb347"), O3 = C("#e86a2a"), WD = C("#5a2420"), M = C("#fff3c4");
  const inside = (x, y) => {
    const dx = Math.max(12 - x, x - 57, 0), dy = Math.max(14 - y, y - 55, 0);
    return dx * dx + dy * dy <= 49;
  };
  const clip = c => (x, y) => (inside(x, y) ? c : 0);
  function lantern(x, y, w, h, f, i) {
    const bob = Math.round(Math.sin(f * TAU / 24 + i) * 0.8), lx = Math.round(x - w / 2), ty = y - h + bob;
    for (let k = 0; k < 5; k++) {
      const yy = y + 2 + bob + k * 2, ww = Math.max(1, w - k * 2 + Math.round(Math.sin(f * TAU / 12 + k * 1.7 + i) * 2));
      rect(x - ww / 2, yy, ww, 1, clip(k < 2 ? O2 : O3));
    }
    rect(lx - 1, ty - 1, w + 2, h + 2, clip(K));
    rect(lx, ty, w, h, clip(O2));
    rect(lx + 1, ty + 1, w - 2, h - 2, clip(O1));
    rect(lx + w - 2, ty + 1, 1, h - 2, clip(O3));
    if (w > 7) rect(lx + (w >> 1), ty + 1, 1, h - 2, clip(O2));
    rect(lx - 1, y + bob, w + 2, 2, clip(WD));
    rect(lx, ty, w, 1, clip(WD));
  }
  return f => {
    layer("bg", () => {
      part(K, 2, () => {
        for (let y = 7; y <= 62; y++) for (let x = 5; x <= 64; x++) {
          if (!inside(x, y)) continue;
          let c = y < 16 ? S1 : y < 23 ? S2 : S3;
          const hill = 27 - Math.round(5 * Math.sin(x * 0.13 + 1) + 2 * Math.sin(x * 0.37));
          if (y >= hill) c = H;
          if (y >= 30) c = y < 40 ? R1 : y < 50 ? R2 : R1;
          if (y === 30 || y === 31) c = H2;
          put(x, y, c);
        }
      });
      ell(51, 15, 4, 4, M); ell(53, 14, 3, 3, S1);
      for (let i = 0; i < 16; i++) { const x = 9 + Math.floor(hash(i, 1) * 52), y = 9 + Math.floor(hash(i, 2) * 12); if (Math.abs(x - 51) > 6 || y > 20) put(x, y, clip(i % 3 ? R3 : M)); }
    });
    for (let i = 0; i < 18; i++) {
      const x = 6 + ((hash(i, 5) * 58 + f * 58 / 48) % 58), y = 33 + Math.floor(hash(i, 6) * 28);
      rect(x, y, 3 + (i % 3), 1, clip(R3));
    }
    const span = 60;
    for (let k = -1; k < 2; k++) {
      const s = f * 30 / 48;
      lantern(8 + ((14 + s) % 30) + k * 30, 34, 4, 5, f, 1);
      lantern(8 + ((28 + s) % 30) + k * 30, 43, 7, 8, f, 3);
    }
    lantern(5 + ((12 + f * span / 48) % span), 55, 11, 11, f, 5);
    lantern(5 + ((42 + f * span / 48) % span), 55, 11, 11, f, 8);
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
return lantern_river_night_16bit;
},
function(){
const geyser_vent_tile_16bit = (() => {
  // 湯気の噴出岩床　12fps・48コマ
  const S = 76, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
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
  const K = C("#251728"), R0 = C("#c6c3d2"), R1 = C("#9b96ab"), R2 = C("#716b86"), R3 = C("#4d4762");
  const W = C("#ffffff"), V1 = C("#e3eefc"), V2 = C("#b7cbec"), EDGE = C("#5a6c9e"), B = C("#63b7f0");
  return f0 => {
    const f = (f0 + 20) % 48;
    layer("rock", () => {
      part(K, 2, () => {
        poly([[7, 52], [14, 45], [24, 43], [31, 47], [39, 47], [47, 42], [57, 46], [63, 53], [60, 61], [46, 64], [22, 64], [10, 60]], R1);
        poly([[7, 52], [14, 45], [24, 43], [31, 47], [26, 52], [15, 54]], R0);
        poly([[39, 47], [47, 42], [57, 46], [55, 52], [45, 52]], R0);
        poly([[15, 54], [26, 52], [31, 57], [22, 64], [10, 60]], R2);
        poly([[55, 52], [63, 53], [60, 61], [46, 64], [44, 57]], R2);
        poly([[22, 64], [31, 57], [44, 57], [46, 64]], R3);
      });
      path([[28, 47], [35, 49], [42, 47]], 4, K); path([[35, 49], [32, 54], [36, 58]], 2, K); path([[42, 47], [46, 52]], 1, K);
      for (const [x, y] of [[18, 49], [23, 58], [50, 57], [55, 48], [39, 61], [13, 56]]) { rect(x, y, 3, 1, R3); put(x, y - 1, R0); }
    });
    const grow = ease(seg(f, 6, 18)) * (1 - ease(seg(f, 32, 45)));
    const H = 6 + grow * 31;
    part(EDGE, 1, () => {
      const n = 3 + Math.floor(grow * 7);
      for (let i = 0; i < n; i++) {
        const q = i / Math.max(1, n - 1), t = (f * 1.6 + i * 5) % 6;
        const y = 46 - q * H + Math.sin(f * 0.8 + i * 2) * 1;
        const x = 35 + Math.sin(i * 2.3 + f * 0.55) * (1 + q * 3);
        const r = 2.5 + q * (2 + grow * 4) + (t < 3 ? 0.6 : 0);
        ell(x, y, r, r * 0.85, V2); ell(x - 1, y - 1, r * 0.72, r * 0.6, V1); ell(x - 1.5, y - 1.5, r * 0.34, r * 0.3, W);
      }
      if (grow > 0.55) {
        const y = 46 - H, s = grow;
        for (const [dx, dy, r] of [[-9, 3, 5], [9, 2, 6], [0, -1, 7], [-4, -3, 5], [5, -3, 4]]) {
          ell(35 + dx * s, y + dy, r * s, r * s * 0.8, V1); ell(34 + dx * s, y + dy - 1, r * s * 0.6, r * s * 0.45, W);
        }
      }
    });
    if (f >= 14 && f < 38) for (let i = 0; i < 10; i++) {
      const t = (f - 14 - (i % 4) * 2) / 18;
      if (t < 0 || t > 1) continue;
      const dir = i % 2 ? 1 : -1, x = 35 + dir * (6 + hash(i, 1) * 20) * t;
      const y = 46 - H * 0.85 - 10 * t * (1 - t) * 2 + t * t * (20 + hash(i, 2) * 14);
      put(x, y, B); put(x, y + 1, B); if (i % 3 === 0) put(x + 1, y + 1, V1);
    }
    part(K, 1, () => { poly([[24, 48], [30, 47], [34, 50], [27, 52]], R1); poly([[38, 50], [43, 47], [49, 49], [44, 52]], R1); });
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
return geyser_vent_tile_16bit;
},
function(){
const rain_poncho_duck_16bit = (() => {
  // 黄色い雨ガッパポンチョ　12fps・36コマ
  const S = 74, N = S * S, L = 36;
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
    x += 2; y += 3;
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
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }

  const scene = (() => {
  const K = C("#251728"), Y0 = C("#fff7a8"), Y1 = C("#ffe034"), Y2 = C("#f2b21c"), Y3 = C("#c47d14");
  const O1 = C("#ffa23c"), O2 = C("#d96420"), IN = C("#6b4a2e"), IN2 = C("#4c3222"), W = C("#ffffff"), B = C("#3aa8ff"), B2 = C("#1d66c4");
  return f => {
    layer("poncho", () => {
      part(K, 2, () => {
        poly([[24, 29], [46, 29], [55, 39], [63, 56], [55, 62], [46, 58], [35, 62], [24, 58], [15, 62], [7, 56], [15, 39]], Y1);
        poly([[46, 29], [55, 39], [63, 56], [55, 62], [50, 46]], Y2);
        poly([[24, 29], [15, 39], [7, 56], [11, 58], [20, 42], [28, 32]], Y0);
        line(22, 45, 16, 60, 2, Y2); line(46, 45, 50, 59, 2, Y3); line(29, 50, 26, 58, 1, Y2); line(42, 48, 43, 58, 1, Y2);
        line(35, 36, 35, 60, 1, Y3);
      });
      part(K, 2, () => {
        ell(35, 21, 17, 15, Y1); ell(30, 17, 9, 8, Y0); ell(33, 19, 10, 9, Y1);
        ell(46, 24, 5, 9, Y2);
      });
      part(K, 1, () => { ell(35, 27, 9, 8, IN); ell(35, 29, 7, 6, IN2); });
      part(K, 1, () => { ell(35, 18, 8, 3, O1); rect(30, 19, 11, 1, O2); });
      put(32, 17, O2); put(38, 17, O2);
      for (const x of [27, 43]) part(Y3, 1, () => { ell(x, 13, 2, 2, K); });
      put(26, 12, W); put(42, 12, W);
      for (const y of [40, 47, 54]) part(K, 1, () => { ell(33, y, 1.4, 1.4, W); });
      part(K, 1, () => { ell(35, 36, 3, 2, Y2); });
    });
    const drops = [[[26, 9], [17, 22]], [[46, 10], [53, 26]], [[20, 36], [10, 55]], [[50, 36], [60, 55]], [[41, 32], [45, 56]]];
    drops.forEach(([a, b], i) => {
      const t = (f + i * 7) % 36;
      if (t < 7) { line(a[0], a[1] - (7 - t), a[0], a[1] - (7 - t) - 2, 1, B); put(a[0], a[1] - (7 - t), B2); }
      else if (t < 27) {
        const q = (t - 7) / 20, x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q * q;
        part(B2, 1, () => { ell(x, y, 1.4, 1.6, B); put(x, y - 2, B); });
        put(x - 1, y - 1, W);
      } else if (t < 33) {
        const r = t - 26;
        for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1.6], [-1.6, 0], [1.6, 0]]) {
          const x = b[0] + dx * r * 0.9, y = b[1] + dy * r * 0.9;
          if (x > 4 && x < 66 && y < 66) { put(x, y, B); put(x, y + 1, B2); }
        }
      }
    });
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
return rain_poncho_duck_16bit;
},
function(){
const black_sesame_latte_16bit = (() => {
  // 黒ごまラテのマグ　12fps・48コマ
  const S = 70, N = S * S, L = 48;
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
  const K = C("#251728"), C1 = C("#f7a27c"), C2 = C("#da6f54"), C3 = C("#a3473f"), C0 = C("#ffd0ab");
  const G1 = C("#a7a2ac"), G2 = C("#847e8c"), G3 = C("#5f596a"), F = C("#fffaf2"), F2 = C("#d8d2dd"), D = C("#2c2634");
  return f => {
    part(K, 2, () => {
      path(bez([52, 34], [68, 31], [68, 53], [50, 52]), 5, C2);
      path(bez([52, 33], [65, 31], [66, 45], [62, 48]), 1, C1);
    });
    part(K, 2, () => {
      for (let y = 32; y <= 63; y++) {
        const s = y < 54 ? 23 - (y - 32) * 0.09 : 21 * Math.sqrt(Math.max(0, 1 - ((y - 54) / 10) ** 2));
        for (let x = Math.round(32 - s); x <= Math.round(32 + s); x++) {
          const u = (x - 32) / 23;
          put(x, y, u < -0.72 ? C1 : u < -0.55 ? C0 : u < -0.2 ? C1 : u < 0.5 ? C2 : C3);
        }
      }
      ell(32, 32, 23, 8, C0);
    });
    ell(32, 46, 1, 1, F); ell(32, 49, 5, 3, F2); ell(27, 43, 2, 2, F2); ell(37, 43, 2, 2, F2); ell(32, 40, 2, 2, F2);
    part(K, 1, () => { ell(32, 32, 20, 6, G2); });
    ell(29, 33, 14, 4, G1); ell(42, 34, 6, 2, G3);
    const a0 = f * TAU / 48;
    for (let i = 0; i < 40; i++) {
      const s = i / 40, a = a0 + s * 9, r = 2 + s * 13;
      const x = 32 + Math.cos(a) * r, y = 32 + Math.sin(a) * r * 0.3;
      if (i < 26) ell(x, y, 1.6, 0.8, F); else put(x, y, F2);
      if (i % 2 === 0) put(32 - Math.cos(a) * r, 32 - Math.sin(a) * r * 0.3, F2);
    }
    for (let i = 0; i < 9; i++) {
      const a = a0 + i * 2.4, r = 4 + (i % 4) * 3.6;
      const x = Math.round(32 + Math.cos(a) * r), y = Math.round(32 + Math.sin(a) * r * 0.3);
      put(x, y, D); put(x + 1, y, D);
    }
    for (let i = 0; i < 3; i++) {
      const x0 = 22 + i * 10, pts = [];
      const top = 6 + (i === 1 ? 0 : 3);
      for (let y = 23; y >= top; y--) pts.push([x0 + Math.sin(y * 0.38 + f * TAU / 24 + i * 2) * 2.4, y]);
      const vis = pts.filter((p, k) => (k + 48 - f + i * 5) % 16 < 12);
      for (const p of vis) { rect(p[0] - 1, p[1], 3, 1, G2); put(p[0], p[1], F); }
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
return black_sesame_latte_16bit;
},
function(){
const magnetic_drawing_pen_16bit = (() => {
  // 砂鉄のお絵かき顔盤　12fps・60コマ
  const S = 72, N = S * S, L = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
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
  function bez(a, b, c, d, n = 16) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t;
      o.push([p * a[0] + q * b[0] + r * c[0] + s * d[0], p * a[1] + q * b[1] + r * c[1] + s * d[1]]);
    }
    return o;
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
  const K = C("#251728"), R0 = C("#ffa08a"), R1 = C("#ee4f50"), R2 = C("#a82640"), P0 = C("#fffaea"), P1 = C("#ecdfc4");
  const SK = C("#ffd2a8"), SK2 = C("#e6a67e"), D = C("#33303f"), D2 = C("#6a6678"), PK = C("#ff8f9c");
  const B1 = C("#66c4ff"), B2 = C("#2b72d0"), M = C("#cfd6e6"), W = C("#ffffff");
  const strokes = [
    [2, 11, bez([20, 27], [23, 22], [28, 22], [31, 26], 14)],
    [13, 22, bez([39, 26], [42, 22], [47, 22], [50, 27], 14)],
    [24, 35, bez([34, 42], [28, 50], [20, 49], [18, 40], 20)],
    [36, 47, bez([36, 42], [42, 50], [50, 49], [52, 40], 20)]
  ];
  return f => {
    layer("face", () => {
      part(K, 2, () => { ell(35, 35, 29, 29, R1); });
      for (let a = 3.3; a < 4.6; a += 0.04) ell(35 + Math.cos(a) * 26, 35 + Math.sin(a) * 26, 1, 1, R0);
      for (let a = 0.2; a < 1.5; a += 0.04) ell(35 + Math.cos(a) * 27, 35 + Math.sin(a) * 27, 1, 1, R2);
      part(K, 1, () => { ell(35, 35, 23, 23, P0); });
      ell(14, 37, 3, 4, SK); ell(56, 37, 3, 4, SK);
      part(SK2, 1, () => { ell(35, 36, 19, 20, SK); });
      for (const x of [27, 43]) { ell(x, 31, 2, 3, D); put(x - 1, 30, W); }
      ell(35, 37, 3, 3, SK2); ell(34, 36, 2, 2, SK);
      line(31, 49, 33, 51, 1, R2); line(33, 51, 37, 51, 1, R2); line(37, 51, 39, 49, 1, R2);
      ell(22, 36, 2, 1, PK); ell(48, 36, 2, 1, PK);
    });
    const fade = seg(f, 52, 59);
    let pen = [52, 52], placed = 0;
    for (let s = 0; s < strokes.length; s++) {
      const [a, b, pts] = strokes[s], p = seg(f, a, b), n = Math.floor(p * (pts.length - 1));
      placed += p;
      if (f >= a && f < b) pen = pts[n];
      if (f >= b && (s === 3 || f < strokes[s + 1][0])) {
        const nx = s === 3 ? [52, 52] : strokes[s + 1][2][0], q = ease(seg(f, b, s === 3 ? b + 5 : strokes[s + 1][0]));
        pen = [pts[pts.length - 1][0] + (nx[0] - pts[pts.length - 1][0]) * q, pts[pts.length - 1][1] + (nx[1] - pts[pts.length - 1][1]) * q];
      }
      if (p <= 0) continue;
      for (let i = 0; i <= n; i++) {
        const t = i / (pts.length - 1), r = s < 2 ? 1.2 + Math.sin(t * Math.PI) * 0.8 : 2.8 - t * 2;
        const drop = fade * fade * (50 - pts[i][1] + hash(i, s) * 8), x = pts[i][0] + fade * (hash(i, s + 9) - 0.5) * 6;
        const y = pts[i][1] + drop;
        if (hash(i, s + 4) < fade * 0.5) continue;
        ell(x, y, r * (1 - fade * 0.6), r * (1 - fade * 0.6), D);
        if (i % 2 === 0) { put(x + Math.round(hash(i, s) * 4) - 2, y - Math.ceil(r), D); put(x, y + 1, D2); }
      }
    }
    const left = Math.round(46 * (1 - placed / 4) + 12 * (placed / 4) + 34 * fade * (placed / 4));
    for (let i = 0; i < left; i++) {
      const x = 23 + hash(i, 21) * 24, y = 57 - hash(i, 22) * 4 - (1 - Math.abs(x - 35) / 14) * -1;
      put(x, y, i % 3 ? D : D2); if (i % 4 === 0) put(x + 1, y, D);
    }
    const px = Math.round(pen[0]), py = Math.round(pen[1]);
    part(K, 1, () => {
      line(px + 3, py + 3, px + 12, py + 12, 5, B2);
      line(px + 3, py + 2, px + 11, py + 10, 1, B1);
      line(px + 1, py + 1, px + 3, py + 3, 3, M);
    });
    put(px, py, K);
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
return magnetic_drawing_pen_16bit;
},
function(){
const rhythmic_ribbon_twirl_16bit = (() => {
  // 新体操のリボン演技　12fps・24コマ
  const S = 70, N = S * S, L = 24;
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
  const K = C("#4a1740"), K2 = C("#251728"), P0 = C("#ffe0ee"), P1 = C("#ff8cc0"), P2 = C("#f0569c"), P3 = C("#b8307a");
  const W = C("#fffefd"), Y = C("#ffd93c"), ST = C("#e8eefb"), ST2 = C("#9aa5c4");
  return f => {
    const pts = [];
    for (let i = 0; i <= 90; i++) {
      const s = i / 90, th = TAU * (2.15 * s - f / 24), R = 2.5 + 11 * s;
      pts.push([22 + s * 29 + Math.cos(th) * R * 0.75 * Math.min(1, s * 5), 45 - s * 22 + Math.sin(th) * R * Math.min(1, s * 5), Math.cos(th), s]);
    }
    part(K, 1, () => {
      for (let i = 1; i < pts.length; i++) {
        const [x, y, c, s] = pts[i], w = 2 + 3.6 * Math.abs(c) * (0.5 + s * 0.5);
        line(pts[i - 1][0], pts[i - 1][1], x, y, w, c > 0.45 ? P1 : c > -0.3 ? P2 : P3);
      }
    });
    for (let i = 6; i < pts.length; i++) if (pts[i][2] > 0.7) put(pts[i][0] - 1, pts[i][1] - 1, P0);
    part(K2, 1, () => {
      line(9, 61, 22, 45, 3, ST);
      line(11, 60, 22, 46, 1, ST2);
      line(8, 62, 13, 56, 4, P2);
      ell(22, 45, 2, 2, Y);
    });
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 6) % 24;
      if (t < 8) spark([52, 14, 56, 36][i], [52, 18, 10, 58][i], [1, 2, 3, 3, 3, 2, 1, 1][t], P2, Y);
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
return rhythmic_ribbon_twirl_16bit;
},
function(){
const origami_star_jar_16bit = (() => {
  // 願い星の小瓶飾り　12fps・36コマ
  const S = 70, N = S * S, L = 36;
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
  const K = C("#251728"), W = C("#ffffff"), G0 = C("#eefaff"), G1 = C("#cdebfa"), G2 = C("#94c6e6");
  const CK = C("#d49a5e"), CK2 = C("#a46a3c"), CK3 = C("#f0c088"), Y = C("#ffd93c"), RIB = C("#ff6f8f"), RIB2 = C("#c23b62");
  const cols = [[C("#ff86ac"), C("#d94b7c")], [C("#ffe35a"), C("#e6a21e")], [C("#6ec2ff"), C("#3478cc")], [C("#7ee08c"), C("#35a05e")], [C("#c29aff"), C("#8058cc")]];
  const stars = [[23, 56], [33, 57], [43, 56], [50, 54], [27, 49], [38, 49], [47, 46], [22, 44], [32, 41], [42, 39], [50, 36], [25, 34], [36, 31], [45, 29]];
  function star(x, y, r, rot, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - TAU / 4 + rot, rr = i % 2 ? r * 0.58 : r;
      p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    poly(p, c);
  }
  return f => {
    layer("jar", () => {
      part(K, 2, () => { rrect(15, 23, 41, 40, 11, G1); rect(26, 17, 19, 8, G1); rect(17, 30, 3, 26, G0); rect(52, 30, 3, 26, G2); });
      stars.forEach(([x, y], i) => {
        const c = cols[(i * 2 + (i > 7 ? 1 : 0)) % 5];
        part(c[1], 1, () => star(x, y, 6, hash(i, 2) * 1.2 - 0.6, c[0]));
        star(x + 1, y + 1, 2.6, hash(i, 2) * 1.2 - 0.6, c[1]);
        put(x - 1, y - 2, W);
      });
      line(19, 31, 19, 50, 2, W); line(19, 54, 20, 56, 1, W); line(50, 27, 52, 30, 1, W);
      part(K, 2, () => { rrect(27, 8, 17, 11, 2, CK); rect(28, 9, 15, 2, CK3); rect(38, 11, 5, 7, CK2); });
      for (const [x, y] of [[30, 13], [34, 15], [32, 17], [40, 14]]) put(x, y, CK2);
      part(K, 1, () => { rect(25, 19, 21, 3, RIB); poly([[44, 21], [50, 27], [46, 28]], RIB2); poly([[44, 21], [55, 23], [52, 26]], RIB); ell(44, 21, 2, 2, RIB); });
    });
    for (let i = 0; i < stars.length; i++) {
      const t = (f + Math.floor(hash(i, 9) * 36)) % 36;
      if (t < 9) spark(stars[i][0] - 1, stars[i][1] - 1, [1, 2, 3, 3, 3, 2, 2, 1, 1][t], W);
    }
    const pulse = Math.sin(f * TAU / 36);
    for (let i = 0; i < 22; i++) {
      const a = i * TAU / 22 + f * TAU / 36 / 4, r = 26 + pulse * 2;
      const x = 35.5 + Math.cos(a) * (r - 2), y = 42 + Math.sin(a) * r * 0.95;
      if (x > 4 && x < 66 && y > 6 && y < 66 && (x < 13 || x > 58 || y < 20)) put(x, y, Y);
    }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 9) % 36;
      if (t < 8) spark([11, 59, 10, 57][i], [20, 16, 46, 48][i], [1, 2, 3, 4, 3, 2, 1, 1][t], Y, W);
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
return origami_star_jar_16bit;
}
]);
