window.pixelBatch("6141-iso",[
function(){
const brass_flugelhorn_iso = (() => {
  // 丸音色のフリューゲルホルン　12fps・36コマ
  const S = 80, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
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
  function cyl(x, y, rx, h, top, cols) {
    const side = px => { const u = (px - x) / rx; return cols[u < -0.55 ? 1 : u < -0.15 ? 2 : u < 0.45 ? 1 : 0]; };
    ell(x, y, rx, rx / 2, side);
    rect(Math.ceil(x - rx - 0.35), y - h, Math.floor(x + rx + 0.35) - Math.ceil(x - rx - 0.35) + 1, h, side);
    ell(x, y - h, rx, rx / 2, top);
  }

  const scene = (() => {
  const OL = C("#4a220c"), OL2 = C("#251728"), W = C("#ffffff");
  const G0 = C("#fff6bc"), G1 = C("#ffd04a"), G2 = C("#dc9420"), G3 = C("#9a5a14"), IN = C("#6e3a14");
  const S0 = C("#f4f6ff"), S1 = C("#b4bdd6"), S2 = C("#76809e");
  const Q = (a, b) => [37 + a, 38 + a * 0.5 - b];
  return f => {
    const step = Math.floor(f / 6) % 3;
    ell(40, 69, 28, 7, C("#c6cade"));
    const tubing = (pts, w) => {
      path(pts, w, G2);
      path(pts.map(p => [p[0], p[1] - 1]), w - 2, G1);
      path(pts.map(p => [p[0] - 1, p[1] - 1]), 1, G0);
    };
    const loop = bez([10, 2], [-6, 2], [-22, 6], [-22, -5], 16).concat(bez([-22, -5], [-22, -15], [-8, -14], [2, -14], 16)).concat(bez([2, -14], [15, -14], [17, -4], [8, -1], 16));
    part(OL, 1, () => path(loop.map(p => Q(p[0] + 4, p[1] + 3)), 3, G3));
    part(OL, 1, () => tubing(loop.map(p => Q(p[0], p[1])), 5));
    for (let i = 0; i < 3; i++) {
      const a = -13 + i * 8, d = step === i && f % 6 < 4 ? 3 : 0;
      const [x, y] = Q(a, 0);
      part(OL, 1, () => { rect(x - 1, y - 16 + d, 3, 8 - d, S1); rect(x - 1, y - 16 + d, 1, 8 - d, S0); cyl(x, y - 16 + d, 4, 2, S0, [S2, S1, S0]); });
      part(OL, 1, () => cyl(x, y + 8, 3, 17, G1, [G3, G2, G0]));
      ell(x, y - 9, 3, 1.5, G0); ell(x, y - 2, 4, 1, G3);
    }
    part(OL, 1, () => tubing([Q(-24, 5), Q(-12, 4), Q(12, 3)], 4));
    part(OL, 1, () => { tube(...Q(-29, 6), ...Q(-24, 5), 6, [S2, S1, S0, S0]); });
    part(OL, 1, () => {
      for (let k = 0; k <= 22; k++) {
        const q = k / 22, r = 3 + 12 * q * q * q, [x, y] = Q(6 + k, 2);
        for (let w = -r; w <= r; w++) {
          const s = w / r;
          const col = s < -0.7 ? G1 : s < -0.35 ? G0 : s < 0.3 ? G1 : s < 0.7 ? G2 : G3;
          put(x - Math.round((1 - s * s) * 0), y + w, col); put(x + 1, y + w, col);
        }
      }
    });
    const [bx, by] = Q(29, 2);
    const mouth = (rx, c) => { for (let y = -18; y <= 18; y++) for (let x = -8; x <= 8; x++) { const a = x / rx, b = (y + x * 0.5) / (rx * 2.4); if (a * a + b * b <= 1) put(bx + x, by + y, c); } };
    part(OL, 1, () => mouth(6.4, G1));
    mouth(4.8, G3); mouth(3, IN);
    line(bx - 5, by - 8, bx - 2, by - 13, 1, G0);
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 7) % 36;
      if (t >= 18) continue;
      const x = 48 + i * 4 - t * 0.3 * (i % 2), y = 22 - (i % 3) * 2 - t * 0.6;
      if (y < 6) continue;
      spark(x, y, t < 4 || t > 13 ? 1 : 2, G2, G0);
    }
    spark(bx - 10, by - 2, f % 18 < 6 ? 2 + (f % 2) : 1, W);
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
return brass_flugelhorn_iso;
},
function(){
const copper_ingot_bar_iso = (() => {
  // 赤銅のインゴット　12fps・36コマ
  const S = 84, N = S * S, L = 36;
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
    x += 4; y += -2;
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
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#3a1016"), W = C("#fff8ee");
  const T0 = C("#ffdcb0"), T1 = C("#ffae74"), T2 = C("#f48c54"), F1 = C("#d8663c"), F2 = C("#b84a30"), S1 = C("#933428"), S2 = C("#6c2224");
  const P = iso(29, 29);
  return f => {
    layer("bar", () => {
      part(C("#b49ca8"), 1, () => poly([P(0, 0, -7), P(42, 0, -7), P(42, 24, -7), P(0, 24, -7)], C("#c8b4bc")));
      part(OL, 1, () => {
        poly([P(0, 24, 0), P(42, 24, 0), P(36, 19, 16), P(6, 19, 16)], F1);
        poly([P(42, 0, 0), P(42, 24, 0), P(36, 19, 16), P(36, 5, 16)], S1);
        poly([P(6, 5, 16), P(36, 5, 16), P(36, 19, 16), P(6, 19, 16)], T2);
      });
      poly([P(9, 7, 16), P(33, 7, 16), P(33, 17, 16), P(9, 17, 16)], T1);
      poly([P(10, 8, 16), P(22, 8, 16), P(14, 16, 16), P(10, 16, 16)], T0);
      line(...P(6, 19, 16), ...P(36, 19, 16), 1, T0); line(...P(36, 5, 16), ...P(36, 19, 16), 1, T1); line(...P(36, 19, 16), ...P(42, 24, 0), 1, T1); line(...P(6, 19, 16), ...P(0, 24, 0), 1, T1);
      poly([P(1, 24, 1), P(41, 24, 1), P(40, 23, 4), P(2, 23, 4)], F2);
      const Qf = (u, w) => P(u, 24 - w * 5 / 16, w);
      poly([Qf(13, 5), Qf(30, 5), Qf(30, 11), Qf(13, 11)], F2);
      poly([Qf(14, 6), Qf(29, 6), Qf(29, 10), Qf(14, 10)], F1);
      const c = Qf(21.5, 8); ell(c[0], c[1], 3, 2, F2); put(c[0], c[1], T2);
      for (let i = 0; i < 26; i++) { const q = Qf(3 + hash(i, 1) * 34, 2 + hash(i, 2) * 12); put(q[0], q[1], i % 2 ? F2 : T2); }
    });
    const pos = -16 + f * 3;
    for (let y = 16; y <= 70; y++) for (let x = 3; x <= 76; x++) {
      const c = cur[(y - 2) * S + x + 4];
      const to = c === T2 ? T0 : c === T1 || c === T0 ? W : c === F1 ? T1 : c === F2 ? T2 : c === S1 ? F1 : 0;
      if (!to) continue;
      const d = x + (y - 20) * 0.7 - pos;
      if (d >= 0 && d < 5) put(x, y, to);
      else if (d >= 7 && d < 9) put(x, y, c === F1 ? T2 : c === S1 ? F2 : to);
    }
    const spots = [P(6, 19, 16), P(36, 5, 16), P(36, 19, 16), P(1, 23, 1)];
    for (let i = 0; i < 4; i++) {
      const t = (f + 36 - i * 9) % 36;
      if (t < 8) spark(spots[i][0], spots[i][1], [2, 3, 4, 5, 5, 4, 2, 1][t], C("#ffd490"), W);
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
return copper_ingot_bar_iso;
},
function(){
const ceramic_sponge_holder_iso = (() => {
  // 猫形のスポンジ置き　12fps・36コマ
  const S = 84, N = S * S, L = 36;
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
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#2c1c3c"), W = C("#fffefd"), W2 = C("#e2def0"), W3 = C("#b4aacc"), PK = C("#ff8fa4");
  const Y0 = C("#fff29a"), Y1 = C("#ffd93c"), Y2 = C("#e0a020"), Y3 = C("#b47814"), G0 = C("#78d890"), G1 = C("#46b06a"), G2 = C("#2a7c50");
  const B = C("#94dcff"), B2 = C("#3c8cd0"), Or = C("#ffac50");
  const P = iso(28, 33);
  return f => {
    layer("tray", () => {
      ell(42, 65, 31, 8, C("#c4c8dc"));
      part(OL, 1, () => path(bez([59, 46], [76, 46], [72, 28], [62, 32], 20), 5, W2));
      path(bez([60, 44], [72, 43], [71, 31], [63, 31], 16), 1, W);
      part(OL, 1, () => box(P, 0, 0, 0, 40, 24, 9, W3, W, W2));
      poly([P(3, 3, 9), P(37, 3, 9), P(37, 21, 9), P(3, 21, 9)], W2);
      part(OL, 1, () => box(P, 8, 5, 8, 28, 14, 10, Y1, Y1, Y2));
      part(OL, 1, () => box(P, 8, 5, 18, 28, 14, 4, G0, G1, G2));
      for (const [u, w] of [[12, 13], [18, 16], [23, 12], [29, 15], [32, 11]]) { const p = P(u, 19, w); ell(p[0], p[1], 1, 1, Y2); put(p[0], p[1] - 1, Y0); }
      for (const [v, w] of [[9, 14], [15, 12]]) { const p = P(36, v, w); ell(p[0], p[1], 1, 1, Y3); }
      for (let i = 0; i < 14; i++) { const p = P(10 + hash(i, 1) * 24, 7 + hash(i, 2) * 10, 22); put(p[0], p[1], G1); }
      line(...P(1, 24, 7), ...P(39, 24, 7), 1, W);
      line(...P(10, 24, 3), ...P(32, 24, 3), 1, C("#5a8ad8"));
    });
    const src = [P(14, 10, 24), P(24, 8, 24), P(33, 10, 24), P(20, 14, 24), P(30, 15, 23)];
    for (let i = 0; i < src.length; i++) {
      const t = (f + i * 8) % 36, [x0, y0] = src[i], x = x0 + Math.round(Math.sin(t * 0.3 + i) * 1.5), y = y0 - t * 0.42;
      if (t < 26) {
        const r = 1.6 + t * 0.09 + (i % 2) * 0.6;
        part(B2, 1, () => ell(x, y, r, r, B));
        ell(x, y, r - 1.4, r - 1.4, W2); put(x - r * 0.45, y - r * 0.45, W);
      } else if (t < 30) {
        const d = t - 23;
        for (let k = 0; k < 6; k++) put(x + Math.cos(k * TAU / 6) * d, y + Math.sin(k * TAU / 6) * d, B2);
      }
    }
    layer("cat", () => {
      part(OL, 1, () => {
        poly([[9, 38], [11, 25], [21, 32]], W); poly([[24, 33], [34, 29], [33, 40]], W2);
        ell(21, 43, 13, 11, (x, y) => { const v = lit(16, 39, 18, 16)(x, y); return v > 0.4 ? W : v > 0.2 ? W2 : W3; });
        ell(16, 55, 4, 3, W); ell(29, 59, 4, 3, W);
      });
      poly([[12, 33], [12, 29], [17, 32]], PK); poly([[27, 34], [31, 32], [31, 37]], PK);
      ell(21, 35, 5, 2, Or); ell(28, 38, 3, 2, C("#8c7a98"));
      line(13, 42, 15, 41, 1, OL); line(15, 41, 17, 43, 1, OL);
      line(22, 46, 24, 45, 1, OL); line(24, 45, 26, 47, 1, OL);
      rect(17, 48, 2, 1, PK); put(16, 49, OL); put(17, 50, OL); put(19, 50, OL); put(20, 51, OL);
      ell(12, 47, 2, 1, PK); ell(26, 52, 2, 1, PK);
      line(6, 45, 11, 47, 1, W3); line(6, 50, 11, 49, 1, W3); line(28, 49, 33, 49, 1, W3);
    });
    const foam = [P(8, 16, 23), P(12, 19, 23), P(34, 6, 23)];
    foam.forEach(([x, y], i) => part(B2, 1, () => ell(x, y, 2 + ((f + i * 4) % 12 < 6 ? 0 : 0.6), 2, W)));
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
return ceramic_sponge_holder_iso;
},
function(){
const frost_crystal_bloom_iso = (() => {
  // 広がる氷結の結晶紋　12fps・48コマ
  const S = 84, N = S * S, L = 48;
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
    if (typeof c === "function") c = c(x, y);
    x += 1; y += 7;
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#10285e"), W = C("#ffffff"), I0 = C("#e4fbff"), I1 = C("#98e0ff"), I2 = C("#4fabec"), I3 = C("#2a70c0"), I4 = C("#1c4c90");
  const P = iso(40, 40);
  return f0 => {
    const f = (f0 + 26) % 48;
    const g = f < 24 ? 0.32 + 0.68 * ease(seg(f, 0, 22)) : 1 - 0.68 * ease(seg(f, 36, 48));
    const L2 = 25 * g;
    ell(40, 49, 8 + 25 * g, 4 + 11 * g, C("#c4d8f0"));
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + TAU / 12 + f * TAU / 48 / 6, p = P(Math.cos(a) * 22, Math.sin(a) * 22, 4);
      const r = 1.5 + g * 3 + Math.sin(f * TAU / 16 + i) * 0.8;
      for (let y = -5; y <= 5; y++) for (let x = -6; x <= 6; x++) if (x * x / 1.6 + y * y <= r * r && (x + y + 40) % 2 === 0) put(p[0] + x, p[1] + y, I1);
    }
    const Q = (u, v, w) => P(u * 0.92 + v * 0.38, v * 0.92 - u * 0.38, w);
    const shape = (w, col, core) => {
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6, dx = Math.cos(a), dy = Math.sin(a);
        poly([Q(-dy * 3, dx * 3, w), Q(dx * L2, dy * L2, w), Q(dy * 3, -dx * 3, w)], col);
        for (const [q, s] of [[0.4, 9], [0.68, 6]]) {
          const len = s * clamp((g - q) * 2.6);
          if (len < 1) continue;
          for (const side of [-1, 1]) {
            const b = a + side * TAU / 7;
            const s0 = Q(dx * L2 * q, dy * L2 * q, w), s1 = Q(dx * L2 * q + Math.cos(b) * len, dy * L2 * q + Math.sin(b) * len, w);
            line(s0[0], s0[1], s1[0], s1[1], 2.6, col);
          }
        }
        if (core) line(...Q(0, 0, w), ...Q(dx * L2 * 0.9, dy * L2 * 0.9, w), 1, core);
      }
    };
    part(OL, 1, () => {
      for (let w = 0; w <= 4; w++) shape(w, w < 2 ? I4 : I3);
      shape(5, I1, W);
    });
    const hex = (r, w) => { const p = []; for (let i = 0; i < 6; i++) p.push(Q(Math.cos(i * TAU / 6 + 0.5) * r, Math.sin(i * TAU / 6 + 0.5) * r, w)); return p; };
    const hr = 6 + 4 * g, top = 9 + Math.round(4 * g);
    part(OL, 1, () => {
      const lo = hex(hr, 5), hi = hex(hr * 0.65, top);
      for (let i = 0; i < 6; i++) poly([lo[i], lo[(i + 1) % 6], hi[(i + 1) % 6], hi[i]], [I2, I3, I3, I2, I1, I1][i]);
      poly(hi, I0);
    });
    const c = Q(0, 0, top); ell(c[0], c[1], 2, 1, W);
    spark(c[0], c[1] - 3, 2 + Math.round(Math.sin(f * TAU / 12)), I1, W);
    if (f >= 18 && f < 40) for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6, t = (f + i * 4) % 12, p = Q(Math.cos(a) * L2, Math.sin(a) * L2, 6);
      if (t < 6) spark(p[0], p[1], [1, 2, 3, 3, 2, 1][t], I2, W);
    }
    for (let i = 0; i < 14; i++) {
      const t = (f + i * 4) % 24, a = i * 2.4, r = 10 + t * 0.7, p = P(Math.cos(a) * r, Math.sin(a) * r, 8 + t * 0.6);
      if (t > 4 && t < 20 && Math.abs(p[0] - 40) < 34) { put(p[0], p[1], i % 2 ? I2 : I1); put(p[0], p[1] - 1, W); }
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
return frost_crystal_bloom_iso;
},
function(){
const mini_electric_tuk_iso = (() => {
  // 街乗り電動三輪モビリティ　12fps・24コマ
  const S = 84, N = S * S, L = 24;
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
    x += 4; y += 5;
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
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#14282e"), W = C("#ffffff");
  const M0 = C("#c4ffec"), M1 = C("#7fe6c8"), M2 = C("#43bc9c"), M3 = C("#26806e"), CR = C("#fff4d6"), CR2 = C("#e0c89c");
  const Gl = C("#bfe9ff"), Gl2 = C("#78b8e8"), Lt = C("#a8604a"), Lt2 = C("#6e3830"), T1 = C("#423a58"), T2 = C("#241e38"), H1 = C("#dfe4f0"), H2 = C("#8f99b4");
  const Y0 = C("#fff7b8"), Y1 = C("#ffd93c"), Rd = C("#f2565f");
  const P = iso(27, 36);
  function wheel(x, y, a) {
    const el = (ox, rx, c) => { for (let dy = -13; dy <= 13; dy++) for (let dx = -rx; dx <= rx; dx++) { const b = dy - dx * 0.5; if ((dx / rx) ** 2 + (b / rx) ** 2 <= 1.05) put(x + ox + dx, y + dy, c); } };
    part(OL, 1, () => { for (let k = 3; k >= 1; k--) el(k, 8, T2); el(0, 8, T1); });
    el(0, 5, H2); el(0, 4, H1);
    for (let i = 0; i < 4; i++) { const b = a + i * TAU / 4, ex = Math.cos(b) * 4; line(x, y, x + ex, y + Math.sin(b) * 4 + ex * 0.5, 1, i === 0 ? M3 : H2); }
    ell(x, y, 1, 1, OL);
  }
  return f => {
    const b = f % 8 < 4 ? 0 : 1;
    ell(40, 66, 32, 8, C("#c4c8dc"));
    const z = 6 - b;
    part(OL, 1, () => box(P, 1, 1, z + 9, 3, 3, 17, M2, M2, M3));
    part(OL, 1, () => box(P, 30, 1, z + 9, 3, 3, 17, M2, M2, M3));
    part(OL, 1, () => box(P, 0, 0, z, 34, 20, 10, M1, M2, M3));
    for (const u of [5, 19]) {
      part(OL, 1, () => box(P, u, 4, z + 10, 8, 13, 3, Lt, Lt, Lt2));
      part(OL, 1, () => box(P, u, 4, z + 13, 3, 13, 8, Lt, Lt, Lt2));
    }
    part(OL, 1, () => box(P, 34, 2, z, 9, 16, 8, M0, M1, M2));
    part(OL, 1, () => { poly([P(34, 2, z + 8), P(34, 18, z + 8), P(32, 18, z + 23), P(32, 2, z + 23)], Gl); });
    line(...P(34, 5, z + 12), ...P(33, 10, z + 21), 2, W); line(...P(34, 12, z + 11), ...P(33.5, 14, z + 17), 1, Gl2);
    for (const u of [1, 30]) part(OL, 1, () => box(P, u, 17, z + 9, 3, 3, 17, M2, M2, M3));
    part(OL, 1, () => box(P, -2, -1, z + 25, 37, 23, 3, M0, CR, CR2));
    poly([P(2, 2, z + 28), P(31, 2, z + 28), P(31, 19, z + 28), P(2, 19, z + 28)], M1);
    line(...P(4, 4, z + 29), ...P(26, 4, z + 29), 1, M0);
    poly([P(0, 20, z + 4), P(34, 20, z + 4), P(34, 20, z + 7), P(0, 20, z + 7)], CR);
    poly([P(43, 2, z + 4), P(43, 18, z + 4), P(43, 18, z + 6), P(43, 2, z + 6)], CR);
    line(...P(16, 20, z), ...P(16, 20, z + 9), 1, M3);
    const w1 = P(8, 21, 3), w2 = P(32, 21, 3);
    wheel(w1[0], w1[1], f * TAU / 24);
    wheel(w2[0], w2[1], f * TAU / 24 + 0.5);
    const fw = P(42, 3, 2); part(OL, 1, () => ell(fw[0] + 1, fw[1] + 2, 3, 5, T1));
    const hl = P(43, 10, z + 4), on = f % 12 < 8;
    part(OL, 1, () => ell(hl[0], hl[1], 2.5, 3, on ? Y0 : Y1));
    const tl = P(0, 20, z + 3); rect(tl[0], tl[1] - 2, 2, 3, Rd);
    if (on) for (let k = 0; k < 3; k++) line(hl[0] + 3 + k * 0, hl[1] - 3 + k * 3, hl[0] + 6, hl[1] - 3 + k * 4, 1, Y1);
    for (let i = 0; i < 3; i++) { const t = (f * 2 + i * 8) % 24; const a = P(36 - t - i * 3, 30, 0); line(a[0], a[1], a[0] + 5, a[1] + 2.5, 1, H2); }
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
return mini_electric_tuk_iso;
},
function(){
const craft_anvil_progress_iso = (() => {
  // 鍛冶製作の進捗ゲージ　12fps・48コマ
  const S = 84, N = S * S, L = 48;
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
    x += 2; y += 5;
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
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
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#201a30"), W = C("#ffffff");
  const I0 = C("#d5dbea"), I1 = C("#98a2bc"), I2 = C("#646c88"), I3 = C("#444a64"), DK = C("#332638");
  const WD = C("#c08248"), WD2 = C("#80482a"), O0 = C("#fff2a0"), O1 = C("#ffb02e"), O2 = C("#f2641d"), O3 = C("#b43a18");
  const hits = [6, 14, 22, 30];
  return f => {
    let level = 0, since = 99, raise = 1;
    for (const h of hits) {
      if (f >= h) { level++; since = f - h; }
      if (f >= h - 4 && f < h) raise = 1 - (f - h + 4) / 4;
      if (f >= h && f < h + 3) raise = (f - h) / 3;
    }
    if (f >= 33) raise = 1;
    layer("base", () => {
      ell(40, 65, 34, 9, C("#c4c8dc"));
      part(OL, 1, () => box(iso(18, 45), 0, 0, 0, 18, 14, 6, I1, I2, I3));
      part(OL, 1, () => box(iso(19, 42), 0, 0, 0, 12, 9, 7, I2, I2, I3));
      part(OL, 1, () => box(iso(16, 30), 0, 0, 0, 24, 11, 7, I0, I1, I2));
      part(OL, 1, () => { poly([[5, 33], [16, 30], [16, 38], [11, 36]], I1); });
    });
    const heat = since < 3 ? O0 : since < 6 ? O1 : O2;
    part(O3, 1, () => box(iso(23, 30), 0, 0, 0, 12, 5, 3, heat, since < 3 ? O1 : O2, O3));
    const ang = -0.1 - raise * 0.95, px = 49, py = 23 + 5 * (1 - raise);
    const hx = px - Math.cos(ang) * 18, hy = py + Math.sin(ang) * 18 + 2 * (1 - raise);
    part(OL, 1, () => tube(px, py, hx, hy, 4, [WD2, WD2, WD, WD]));
    part(OL, 1, () => {
      const dx = (px - hx) / 18, dy = (py - hy) / 18;
      tube(hx + dy * 6, hy - dx * 6, hx - dy * 6, hy + dx * 6, 9, [I3, I2, I1, I0]);
    });
    if (since < 6 && f < 40) for (let i = 0; i < 10; i++) {
      const a = -0.15 - i * 0.31, r = 6 + since * 2.4 + (i % 3) * 2;
      const x = 29 + Math.cos(a) * r, y = 30 + Math.sin(a) * r * 0.8 + since * since * 0.25;
      if (x > 5 && y > 5) { line(x, y, x - Math.cos(a) * 2, y - Math.sin(a) * 2, 1, since < 3 ? O1 : O2); put(x, y, O0); }
    }
    const P = iso(44, 36);
    part(OL, 1, () => box(P, 0, 0, 0, 31, 12, 9, I1, I2, I3));
    line(...P(0, 0, 9), ...P(31, 0, 9), 1, I0);
    poly([P(2, 2, 9), P(29, 2, 9), P(29, 10, 9), P(2, 10, 9)], DK);
    for (let i = 0; i < 4; i++) {
      const u = 2.5 + i * 6.7;
      if (i < level) {
        const grow = i === level - 1 ? clamp((since + 1) / 3) : 1;
        box(P, u, 2.5, 9, 5.6 * grow, 7, 3, O1, O2, O3);
        line(...P(u + 1, 3.5, 12), ...P(u + 4.5 * grow, 3.5, 12), 1, O0);
      }
      const p = P(u + 2, 12, 4); rect(p[0], p[1] - 1, 3, 3, i < level ? O1 : DK);
    }
    if (f >= 33 && f < 45) {
      const u = 1 + (f - 33) * 2.8;
      if (u < 28) { line(...P(u, 2, 13), ...P(u, 10, 13), 2, W); line(...P(u - 2, 2, 13), ...P(u - 2, 10, 13), 1, O0); }
    }
    if (f >= 34 && f < 46) { const p = P(29, 6, 18); spark(p[0], p[1], [2, 3, 4, 5, 6, 5, 4, 5, 4, 3, 2, 1][f - 34], O1, W); }
    if (f >= 37 && f < 45) { const p = P(10, 6, 19); spark(p[0], p[1], [1, 2, 3, 4, 3, 3, 2, 1][f - 37], O1, W); }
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
return craft_anvil_progress_iso;
},
function(){
const treehouse_library_iso = (() => {
  // 大樹の枝の図書小屋　12fps・36コマ
  const S = 84, N = S * S, L = 36;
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
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];
  function cyl(x, y, rx, h, top, cols) {
    const side = px => { const u = (px - x) / rx; return cols[u < -0.55 ? 1 : u < -0.15 ? 2 : u < 0.45 ? 1 : 0]; };
    ell(x, y, rx, rx / 2, side);
    rect(Math.ceil(x - rx - 0.35), y - h, Math.floor(x + rx + 0.35) - Math.ceil(x - rx - 0.35) + 1, h, side);
    ell(x, y - h, rx, rx / 2, top);
  }

  const scene = (() => {
  const OL = C("#2a1a24"), W = C("#ffffff");
  const T0 = C("#c28a58"), T1 = C("#96603a"), T2 = C("#6c3e2c"), L0 = C("#a8e86a"), L1 = C("#56b856"), L2 = C("#2e8a4a"), L3 = C("#1e6040");
  const Wa = C("#f0b878"), Wb = C("#c88a52"), Wc = C("#94603a"), R0 = C("#f07860"), R1 = C("#d05248"), R2 = C("#96303c"), Y0 = C("#fff6b8"), Y1 = C("#ffd24a"), Y2 = C("#f0952c"), Rp = C("#ecd49c");
  function clump(x, y, r) {
    part(OL, 1, () => { ell(x, y, r, r * 0.8, L2); ell(x - r * 0.5, y + r * 0.25, r * 0.6, r * 0.5, L2); ell(x + r * 0.55, y + r * 0.2, r * 0.6, r * 0.5, L3); });
    ell(x - r * 0.2, y - r * 0.2, r * 0.68, r * 0.5, L1); ell(x - r * 0.38, y - r * 0.38, r * 0.34, r * 0.22, L0);
    for (let i = 0; i < 7; i++) put(x + (hash(i, x) - 0.5) * r * 1.6, y + (hash(i, y) - 0.4) * r, i % 2 ? L0 : L3);
  }
  const P = iso(36, 32);
  return f => {
    const sw = Math.round(Math.sin(f * TAU / 36) * 1.2), sw2 = Math.round(Math.sin(f * TAU / 36 + 2) * 1.2);
    clump(20 + sw, 24, 12); clump(58 + sw2, 22, 12); clump(38 + sw, 14, 10);
    layer("house", () => {
      ell(40, 69, 24, 7, C("#c4cade"));
      part(OL, 1, () => { line(36, 58, 13, 49, 4, T1); line(44, 58, 66, 46, 4, T2); cyl(40, 68, 7, 22, T1, [T2, T1, T0]); ell(33, 70, 4, 2, T1); ell(47, 71, 4, 2, T2); });
      line(37, 54, 37, 68, 1, T2); line(43, 58, 42, 70, 1, T2);
      part(OL, 1, () => box(P, -3, -3, 0, 30, 30, 4, T0, T1, T2));
      part(OL, 1, () => box(P, 1, 1, 4, 21, 21, 18, Wa, Wb, Wc));
      for (let u = 6; u < 22; u += 5) { line(...P(u, 22, 4), ...P(u, 22, 21), 1, Wc); line(...P(22, u, 4), ...P(22, u, 21), 1, T2); }
      part(OL, 1, () => {
        const apex = P(11.5, 11.5, 39);
        poly([P(-2, -2, 22), P(25, -2, 22), apex], R2);
        poly([P(-2, -2, 22), P(-2, 25, 22), apex], R1);
        poly([P(-2, 25, 22), P(25, 25, 22), apex], R0);
        poly([P(25, -2, 22), P(25, 25, 22), apex], R1);
      });
      const apex = P(11.5, 11.5, 39);
      for (const q of [0.3, 0.55, 0.8]) {
        const lerp = p => [apex[0] + (p[0] - apex[0]) * q, apex[1] + (p[1] - apex[1]) * q];
        path([lerp(P(-2, 25, 22)), lerp(P(25, 25, 22))], 1, R1); path([lerp(P(25, 25, 22)), lerp(P(25, -2, 22))], 1, R2);
      }
      ell(apex[0], apex[1], 1, 1, Y1);
      poly([P(22, 6, 4), P(22, 15, 4), P(22, 15, 17), P(22, 6, 17)], T2);
      poly([P(22, 7, 4), P(22, 14, 4), P(22, 14, 16), P(22, 7, 16)], T1);
      const k = P(22, 8, 10); put(k[0], k[1], Y1);
      for (const [u, v] of [[26, 0], [26, 9], [26, 26], [15, 26], [3, 26]]) { const a = P(u, v, 4), b = P(u, v, 10); line(a[0], a[1], b[0], b[1], 1, T2); }
      path([P(26, 0, 10), P(26, 9, 10)], 1, T0); path([P(3, 26, 10), P(15, 26, 10)], 1, T0);
    });
    const glow = f % 36 < 18, g = P(12, 22, 13);
    part(OL, 1, () => ell(g[0], g[1], 6, 6, T2));
    ell(g[0], g[1], 4, 4, glow ? Y1 : Y2); ell(g[0] - 1, g[1] - 1, 2, 2, glow ? Y0 : Y1);
    line(g[0], g[1] - 4, g[0], g[1] + 4, 1, T2); line(g[0] - 4, g[1] - 2, g[0] + 4, g[1] + 2, 1, T2);
    put(g[0] - 3, g[1] + 2, R1); put(g[0] - 2, g[1] + 3, L1);
    const s = Math.sin(f * TAU / 36) * 2.4, top = P(27, 19, 4), top2 = P(27, 25, 4);
    part(OL, 1, () => {
      line(top[0], top[1], top[0] + s, 72, 1, Rp); line(top2[0], top2[1], top2[0] + s, 74, 1, Rp);
      for (let k = 1; k <= 4; k++) { const q = k / 4.4; line(top[0] + s * q, top[1] + (72 - top[1]) * q, top2[0] + s * q, top2[1] + (74 - top2[1]) * q, 2, Wb); }
    });
    clump(12 + sw2, 41, 6); clump(68 + sw, 38, 6);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 12) % 36, x = [12, 68, 22][i] + Math.sin(t * 0.4) * 2, y = [46, 45, 56][i] + t * 0.5;
      if (y < 74) { put(x, y, L1); put(x + 1, y, L2); }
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
return treehouse_library_iso;
},
function(){
const frost_gauntlets_iso = (() => {
  // 氷結晶の鋼こて　12fps・36コマ
  const S = 84, N = S * S, L = 36;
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
    x += 5; y += 1;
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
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
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];
  function cyl(x, y, rx, h, top, cols) {
    const side = px => { const u = (px - x) / rx; return cols[u < -0.55 ? 1 : u < -0.15 ? 2 : u < 0.45 ? 1 : 0]; };
    ell(x, y, rx, rx / 2, side);
    rect(Math.ceil(x - rx - 0.35), y - h, Math.floor(x + rx + 0.35) - Math.ceil(x - rx - 0.35) + 1, h, side);
    ell(x, y - h, rx, rx / 2, top);
  }

  const scene = (() => {
  const OL = C("#1a1c38"), W = C("#ffffff");
  const S0 = C("#f4f8ff"), S1 = C("#c4cee6"), S2 = C("#8e9aba"), S3 = C("#5a648a"), G0 = C("#ffe084"), G1 = C("#e0a830"), G2 = C("#a06c18");
  const I0 = C("#d8fbff"), I1 = C("#7fdcff"), I2 = C("#349fe0"), IK = C("#1d4a86");
  function spike(x, y, h, r) {
    part(IK, 1, () => {
      poly([[x - r, y], [x, y - h], [x, y + r * 0.6]], I1);
      poly([[x, y + r * 0.6], [x, y - h], [x + r, y]], I2);
    });
    line(x - 1, y - h + 3, x - r + 2, y - 1, 1, I0);
  }
  const P = iso(29, 30);
  return f => {
    layer("glove", () => {
      ell(42, 70, 25, 7, C("#c4c8dc"));
      part(OL, 1, () => cyl(42, 61, 18, 9, S1, [S3, S2, S1]));
      part(OL, 1, () => cyl(42, 57, 16, 3, G0, [G2, G1, G0]));
      part(OL, 1, () => cyl(42, 67, 18, 3, G0, [G2, G1, G0]));
      part(OL, 1, () => box(P, 0, 0, -12, 31, 13, 20, S1, S0, S2));
      for (let i = 0; i < 4; i++) {
        const u = i * 8, h = [13, 18, 17, 12][i], lo = P(u + 3.5, 6, 6), hi = P(u + 3.5, 6, 8 + h);
        part(OL, 1, () => tube(lo[0], lo[1], hi[0], hi[1], 8, [S3, S2, S1, S0, S0]));
        for (let w = 14; w < 8 + h - 2; w += 6) {
          const q = P(u + 3.5, 6, w);
          line(q[0] - 3, q[1] - 1, q[0], q[1] + 1, 1, S3); line(q[0], q[1] + 1, q[0] + 3, q[1] - 1, 1, S3);
          put(q[0] - 1, q[1], W); put(q[0] - 2, q[1] - 1, W);
        }
      }
      part(OL, 1, () => { tube(29, 50, 17, 43, 9, [S3, S2, S1, S0]); tube(17, 43, 13, 30, 8, [S3, S2, S1, S0]); });
      line(14, 45, 21, 40, 1, S3); line(10, 36, 17, 35, 1, S3);
      poly([P(2, 13, -8), P(29, 13, -8), P(29, 13, -5), P(2, 13, -5)], G1);
      line(...P(1, 13, 7), ...P(30, 13, 7), 1, W);
    });
    for (let i = 0; i < 4; i++) { const p = P(4 + i * 8, 13, 7); spike(p[0], p[1], [8, 11, 11, 8][i], 3); }
    const c = P(15, 13, -1);
    part(IK, 1, () => { poly([[c[0], c[1] - 5], [c[0] + 4, c[1] + 2], [c[0], c[1] + 6], [c[0] - 4, c[1] - 2]], I1); poly([[c[0], c[1] - 5], [c[0] + 4, c[1] + 2], [c[0], c[1] + 6]], I2); });
    put(c[0] - 1, c[1] - 2, W); put(c[0] - 2, c[1] - 1, W);
    const gl = f % 18;
    if (gl < 8) spark(f < 18 ? 33 : 49, f < 18 ? 34 : 41, [1, 2, 3, 4, 3, 2, 1, 1][gl], W);
    const tips = [P(3.5, 6, 23), P(11.5, 6, 28), P(19.5, 6, 27), P(27.5, 6, 22), [13, 29]];
    for (let i = 0; i < 14; i++) {
      const t = (f + i * 3) % 18, p = tips[i % 5];
      const x = p[0] + Math.sin(t * 0.5 + i) * 2 + (hash(i, 2) - 0.6) * t, y = p[1] - 2 - t * 0.42 + Math.max(0, t - 12) * 0.3;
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
return frost_gauntlets_iso;
},
function(){
const crystal_geode_slice_iso = (() => {
  // 瑪瑙の輪切り晶洞石　12fps・36コマ
  const S = 84, N = S * S, L = 36;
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
    x += 1; y += 3;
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
  const OL = C("#2a1620"), W = C("#f8fcff"), W2 = C("#cfdcf0");
  const R0 = C("#cc9668"), R1 = C("#96603e"), R2 = C("#6c4030"), R3 = C("#4a2a26");
  const B1 = C("#4f83d8"), B2 = C("#8fc2f6"), B3 = C("#c4e2ff"), D = C("#2a3166"), D2 = C("#43509a"), Vi = C("#a8a0e8");
  const cx = 35, cy = 37;
  const Q = (a, b) => [cx + a, cy + a * 0.5 - b];
  const rad = t => 1 + 0.07 * Math.sin(3 * t + 1) + 0.035 * Math.sin(7 * t) + 0.02 * Math.sin(13 * t);
  const slab = (ox, oy, fn) => {
    for (let y = -40; y <= 40; y++) for (let x = -28; x <= 28; x++) {
      const b = x * 0.5 - y, t = Math.atan2(b, x), v = Math.hypot(x, b) / (25 * rad(t));
      if (v <= 1) put(cx + ox + x, cy + oy + y, fn(x, y, v, t));
    }
  };
  return f => {
    layer("slice", () => {
      ell(42, 70, 27, 6, C("#c4c2d6"));
      part(OL, 1, () => {
        for (let k = 9; k >= 1; k--) slab(k, -Math.round(k / 2), (x, y) => (hash(x + k, y) < 0.25 ? R3 : y < -6 ? R1 : R2));
        slab(0, 0, (x, y, v, t) => {
          const w = v + Math.sin(t * 5 + v * 9) * 0.025;
          if (w > 0.87) return hash(x, y) < 0.22 ? R0 : hash(y, x) < 0.2 ? R2 : R1;
          if (w > 0.79) return W;
          if (w > 0.68) return B1;
          if (w > 0.61) return B2;
          if (w > 0.54) return W2;
          if (w > 0.47) return B3;
          if (w > 0.42) return B1;
          return hash(x >> 2, y >> 2) < 0.4 ? D2 : D;
        });
      });
      for (const [a, b, w, h, c] of [[-6, 5, 4, 8, B2], [1, 8, 3, 7, Vi], [7, 3, 4, 8, B3], [-4, -4, 3, 7, Vi], [3, -4, 4, 9, B2], [-9, -1, 3, 5, B3], [9, -4, 3, 5, B2], [0, 1, 4, 7, B3]]) {
        const [x, y] = Q(a, b);
        part(D, 1, () => poly([[x, y - h / 2], [x + w / 2, y - 1], [x + w / 2 - 1, y + h / 2], [x - w / 2 + 1, y + h / 2], [x - w / 2, y - 1]], c));
        line(x - 1, y - h / 2 + 2, x - 1, y + h / 2 - 1, 1, W);
      }
      for (let t = 1.9; t < 3.2; t += 0.04) { const p = Q(Math.cos(t) * 23, Math.sin(t) * 23); put(p[0], p[1], R0); }
    });
    const tw = [Q(-6, 8), Q(7, 6), Q(1, 11), Q(3, -1), Q(-4, -2), Q(10, -2), Q(-10, 1), Q(0, 4), Q(-17, 3), Q(15, -3), Q(2, -19)];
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
return crystal_geode_slice_iso;
},
function(){
const glassblower_pipe_iso = (() => {
  // ガラス職人の吹き竿　12fps・36コマ
  const S = 84, N = S * S, L = 36;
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
    x += 3; y += 2;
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
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#221a2e"), W = C("#ffffff");
  const M0 = C("#f2f5ff"), M1 = C("#b4bdd6"), M2 = C("#737d9e"), M3 = C("#4a5274"), WD = C("#c4854a"), WD2 = C("#84502c"), WD0 = C("#f0ba7c");
  const H0 = C("#fffbe0"), H1 = C("#ffe169"), H2 = C("#ffac2a"), H3 = C("#f4641c"), H4 = C("#bc2c24"), H5 = C("#72141c");
  const Br0 = C("#d09a60"), Br1 = C("#9c6a40"), Br2 = C("#6c442c");
  return f => {
    const pulse = (1 - Math.cos(f * TAU / 36)) / 2, r = 11 + pulse * 3.5, cx = 56, cy = 22;
    layer("bench", () => {
      ell(38, 68, 32, 8, C("#c4c8dc"));
      part(OL, 1, () => box(iso(24, 46), 0, 0, 0, 14, 22, 5, Br0, Br1, Br2));
      part(OL, 1, () => box(iso(29, 39), 0, 0, 0, 4, 4, 9, M1, M2, M3));
      part(OL, 1, () => box(iso(39, 44), 0, 0, 0, 4, 4, 14, M1, M2, M3));
      part(OL, 1, () => box(iso(40, 29), 0, 0, 0, 4, 4, 2, M0, M1, M2));
    });
    for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) {
      const d = Math.hypot(x, y);
      if (d > r + 2 && d < r + 6 && (x + y + f + 80) % 3 === 0) put(cx + x, cy + y, pulse > 0.5 ? H2 : H3);
    }
    part(OL, 1, () => tube(10, 52, 48, 27, 5, [M3, M2, M1, M0]));
    part(OL, 1, () => tube(16, 48, 30, 39, 7, [WD2, WD, WD, WD0]));
    for (let i = 0; i < 4; i++) {
      const t = ((i + f / 6) % 4) / 4, x = 16 + t * 13, y = 48 - t * 8.5;
      line(x - 1, y - 3, x + 2, y + 2, 1, WD2);
    }
    part(OL, 1, () => tube(7, 54, 11, 51, 7, [M3, M2, M1, M0]));
    part(H5, 1, () => {
      for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) {
        const d = Math.hypot(x, y) / r;
        if (d > 1) continue;
        const a = Math.atan2(y, x), swirl = Math.sin(a * 2 + d * 5 - f * TAU / 18);
        const v = Math.hypot(x + r * 0.22, y + r * 0.26) / r + swirl * 0.1;
        put(cx + x, cy + y, v < 0.24 ? H0 : v < 0.5 ? H1 : v < 0.8 ? H2 : v < 1.08 ? H3 : H4);
      }
    });
    part(OL, 1, () => tube(44, 30, 49, 26, 8, [M3, M2, M1, M0]));
    line(cx - r * 0.6, cy - r * 0.2, cx - r * 0.25, cy - r * 0.62, 2, W);
    for (let i = 0; i < 7; i++) {
      const t = (f + i * 5) % 18, x = cx - 15 + hash(i, 4) * 32 + Math.sin(t * 0.4 + i) * 2, y = cy + 4 - t * 1.1 - hash(i, 5) * 6;
      if (y > 4 && x < 75 && Math.hypot(x - cx, y - cy) > r + 3) { put(x, y, t < 7 ? H1 : H3); if (t < 5) put(x, y + 1, H2); }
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
return glassblower_pipe_iso;
}
]);
