window.pixelBatch("6141-mono",[
function(){
const brass_flugelhorn_mono = (() => {
  // 丸音色のフリューゲルホルン　12fps・36コマ
  const S = 156, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function cylv(cx, r) {
    return x => {
      const u = Math.max(-1, Math.min(1, (x - cx) / r));
      return Math.max(0, Math.min(0.999, 0.12 - 0.42 * u + 0.72 * Math.sqrt(1 - u * u)));
    };
  }
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }
  function rod(x0, y0, x1, y1, w, k = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (0.5 * nx + 0.7 * ny > 0) { nx = -nx; ny = -ny; }
    line(x0, y0, x1, y1, w, tone((x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / (w / 2)));
      return (0.42 + 0.5 * s + 0.3 * Math.sqrt(1 - s * s)) * k;
    }));
  }

  const scene = (() => {
  return f => {
    const step = Math.floor(f / 6) % 3;
    layer("horn", () => {
      const loop = bez([96, 74], [66, 74], [28, 66], [28, 92], 24).concat(bez([28, 92], [28, 118], [52, 117], [76, 116], 24)).concat(bez([76, 116], [108, 116], [114, 96], [98, 86], 24));
      part(INK, 3, () => {
        path(loop, 12, tone(0.55));
        path(loop.map(p => [p[0] - 1, p[1] - 2]), 6, tone(0.9));
        path(loop.map(p => [p[0] - 1.5, p[1] - 3]), 2, PAPER);
      });
      part(INK, 3.5, () => {
        for (let x = 90; x <= 136; x++) {
          const q = (x - 90) / 46, top = 68 - 34 * q * q * q, bot = 86 + 27 * q * q * q;
          for (let y = Math.round(top); y <= Math.round(bot); y++) {
            const v = (y - top) / (bot - top);
            put(x, y, tone(v < 0.14 ? 0.75 : v < 0.3 ? 1.05 : v < 0.62 ? 0.8 : v < 0.82 ? 0.5 : 0.22)(x, y));
          }
        }
      });
      part(INK, 3.5, () => { ell(135, 73.5, 9, 39, PAPER); });
      ell(135, 73.5, 5.5, 33, tone(0.4)); ell(136, 77, 3, 24, INK);
      line(104, 66, 104, 88, 2, INK); line(108, 65, 108, 89, 1, INK);
    });
    for (let i = 0; i < 3; i++) {
      const x = 44 + i * 16, d = step === i && f % 6 < 4 ? 8 : 0;
      part(INK, 3, () => { rod(x + 5, 37 + d, x + 5, 58, 5); rrect(x - 2, 29 + d, 15, 9, 3, PAPER); });
      line(x + 1, 33 + d, x + 9, 33 + d, 2, tone(0.4));
      part(INK, 3, () => {
        rect(x, 59, 12, 47, tone(cylv(x + 5, 7)));
        rect(x - 2, 54, 16, 7, tone(cylv(x + 4, 10))); rect(x - 2, 104, 16, 6, tone(0.35));
      });
      line(x + 3, 64, x + 3, 99, 1, PAPER);
      line(x, 82, x + 11, 82, 2, INK);
    }
    part(INK, 3, () => { rod(22, 62, 46, 64, 7); rod(46, 64, 96, 72, 8); });
    part(INK, 3, () => { rrect(10, 55, 8, 15, 2, PAPER); rod(17, 62, 27, 62, 10, 0.85); });
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 7) % 36;
      if (t >= 20) continue;
      const x = 104 + i * 8 - t * 0.8 * (i % 2), y = 32 - (i % 3) * 3 - t * 0.9;
      if (y < 10) continue;
      if (i % 2) { ell(x, y, 3, 2.4, INK); line(x + 2.5, y, x + 2.5, y - 10, 2, INK); line(x + 2.5, y - 10, x + 7, y - 7, 2, INK); }
      else spark(Math.min(140, x), Math.max(12, y), t < 6 || t > 14 ? 3 : 6, INK, PAPER);
    }
    spark(123, 56, f % 18 < 8 ? 3 + (f % 4) : 2, PAPER);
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
return brass_flugelhorn_mono;
},
function(){
const copper_ingot_bar_mono = (() => {
  // 赤銅のインゴット　12fps・36コマ
  const S = 160, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 3;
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }

  const scene = (() => {
  return f => {
    layer("bar", () => {
      const front = (x, y) => tone(0.62 - (y - 66) / 260 - (x - 14) / 600)(x, y);
      part(INK, 3.5, () => {
        poly([[32, 64], [102, 64], [132, 44], [62, 44]], tone(0.92));
        poly([[32, 64], [102, 64], [116, 116], [14, 116]], front);
        poly([[102, 64], [132, 44], [146, 94], [116, 116]], tone(0.24));
      });
      for (let i = 0; i < 180; i++) {
        const x = 36 + Math.floor(hash(i, 1) * 92), y = 47 + Math.floor(hash(i, 2) * 15);
        if (x > 32 + (64 - y) * 1.5 && x < 100 + (64 - y) * 1.5) put(x, y, INK);
      }
      line(32, 64, 102, 64, 3, INK); line(102, 64, 132, 44, 3, INK); line(102, 64, 116, 116, 3, INK);
      line(35, 68, 100, 68, 2, PAPER); line(34, 68, 20, 112, 2, PAPER); line(106, 66, 130, 50, 1, PAPER);
      for (let k = 0; k < 4; k++) line(112 + k * 8, 70 - k * 4, 122 + k * 7, 104 - k * 5, 1, PAPER);
      part(INK, 2, () => { poly([[42, 78], [92, 78], [97, 102], [37, 102]], tone(0.8)); });
      poly([[47, 82], [87, 82], [91, 98], [43, 98]], front);
      path([[47, 82], [87, 82], [91, 98], [43, 98], [47, 82]], 2, INK);
      part(INK, 2, () => ell(67, 90, 9, 6, tone(lit(67, 90, 11, 8)))); ell(67, 90, 3, 2, INK);
      for (let y = 126; y <= 136; y += 5) line(26 + (y - 126) * 2, y, 132 - (y - 126) * 2, y, 2, y > 130 ? tone(0.5) : INK);
    });
    const pos = -30 + f * 6;
    for (let y = 46; y <= 113; y++) for (let x = 16; x <= 143; x++) {
      if (!cur[(y + 3) * S + x + 2]) continue;
      const d = x + (y - 44) * 0.75 - pos;
      if (d >= 0 && d < 13) { if (cur[(y + 3) * S + x + 2] === INK && (BM[(y & 3) * 4 + (x & 3)] < 12)) put(x, y, PAPER); }
      else if (d >= 18 && d < 23 && BM[(y & 3) * 4 + (x & 3)] < 6) put(x, y, PAPER);
    }
    const spots = [[32, 64], [132, 44], [102, 64], [18, 113]];
    for (let i = 0; i < 4; i++) {
      const t = (f + 36 - i * 9) % 36;
      if (t < 9) spark(spots[i][0], spots[i][1], [3, 6, 9, 12, 11, 9, 6, 4, 2][t], INK, PAPER);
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
return copper_ingot_bar_mono;
},
function(){
const ceramic_sponge_holder_mono = (() => {
  // 猫形のスポンジ置き　12fps・36コマ
  const S = 164, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 4; y += 4;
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
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }

  const scene = (() => {
  return f => {
    layer("back", () => {
      const tail = bez([122, 116], [156, 116], [148, 74], [124, 86], 30);
      part(INK, 3.5, () => { path(tail, 13, tone(0.82)); });
      path(tail.map(p => [p[0] - 2, p[1] - 3]), 3, PAPER);
      part(INK, 3.5, () => { rrect(50, 94, 84, 24, 9, tone(0.45)); });
      part(INK, 3.5, () => {
        rrect(60, 71, 66, 40, 7, tone((x, y) => 0.96 - (x - 60) / 240));
        rect(60, 64, 66, 10, tone(0.25));
      });
      line(63, 66, 122, 66, 2, PAPER); line(60, 74, 125, 74, 3, INK);
      for (const [x, y, r] of [[72, 86, 3.5], [87, 94, 2.5], [101, 82, 3], [113, 96, 4], [76, 102, 2], [94, 104, 2.5], [115, 82, 2], [105, 105, 1.5]]) { ell(x, y, r, r * 0.8, INK); ell(x + 1, y + 1, r - 2, r - 2, PAPER); }
      part(INK, 3.5, () => {
        poly([[44, 102], [140, 102], [132, 132], [114, 140], [62, 140], [46, 128]], PAPER);
      });
      poly([[118, 102], [140, 102], [132, 132], [114, 140]], tone(0.62));
      poly([[50, 130], [130, 130], [114, 140], [62, 140]], tone(0.75));
      line(48, 107, 137, 107, 2, INK);
      for (const x of [72, 108]) part(INK, 3, () => { ell(x, 138, 11, 6, PAPER); });
      for (const x of [68, 72, 76, 104, 108, 112]) line(x, 140, x, 143, 1, INK);
      part(INK, 3.5, () => {
        poly([[15, 80], [18, 49], [40, 68]], PAPER); poly([[46, 68], [68, 49], [69, 80]], PAPER);
        ell(42, 96, 30, 26, PAPER); ell(54, 102, 16, 14, PAPER);
      });
      poly([[20, 68], [22, 56], [33, 66]], tone(0.45)); poly([[53, 66], [64, 56], [64, 72]], tone(0.45));
      ell(43, 76, 11, 5, tone(0.3)); ell(58, 80, 6, 4, tone(0.55));
      path(bez([26, 94], [30, 88], [34, 88], [38, 94], 10), 3, INK);
      path(bez([52, 94], [56, 88], [60, 88], [64, 94], 10), 3, INK);
      poly([[41, 101], [49, 101], [45, 105]], INK);
      path(bez([37, 109], [40, 113], [44, 112], [45, 106], 8), 2, INK);
      path(bez([45, 106], [46, 112], [50, 113], [53, 109], 8), 2, INK);
      for (const [a, b, c, d] of [[8, 98, 24, 101], [9, 110, 24, 107], [66, 101, 78, 98], [66, 107, 77, 110]]) line(a, b, c, d, 1, INK);
      ell(26, 105, 6, 3, (x, y) => ((x + y) % 3 === 0 ? INK : PAPER)); ell(64, 104, 5, 3, (x, y) => ((x + y) % 3 === 0 ? INK : PAPER));
    });
    const src = [[70, 63], [90, 60], [110, 63], [82, 62], [119, 61]];
    for (let i = 0; i < src.length; i++) {
      const t = (f + i * 8) % 36, [x0, y0] = src[i], x = x0 + Math.sin(t * 0.3 + i) * 3, y = y0 - t * 1.35;
      const r = 3.5 + t * 0.24 + (i % 2) * 1.5;
      if (t < 26) {
        part(INK, 2, () => ell(x, y, r, r, PAPER));
        ell(x + r * 0.25, y + r * 0.25, r * 0.45, r * 0.45, tone(0.62)); ell(x - r * 0.4, y - r * 0.4, r * 0.2, r * 0.2, INK);
      } else if (t < 30) {
        const d = r + (t - 26) * 2;
        for (let k = 0; k < 8; k++) { const a = k * TAU / 8; line(x + Math.cos(a) * (d - 3), y + Math.sin(a) * (d - 3), x + Math.cos(a) * d, y + Math.sin(a) * d, 2, INK); }
      }
    }
    for (const [x, y, r] of [[68, 66, 7], [78, 68, 5], [112, 65, 6]]) part(INK, 2, () => ell(x, y, r + (f % 12 < 6 ? 0 : 1), r * 0.8, PAPER));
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
return ceramic_sponge_holder_mono;
},
function(){
const frost_crystal_bloom_mono = (() => {
  // 広がる氷結の結晶紋　12fps・48コマ
  const S = 156, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }

  const scene = (() => {
  return f0 => {
    const f = (f0 + 26) % 48;
    const g = f < 24 ? 0.32 + 0.68 * ease(seg(f, 0, 22)) : 1 - 0.68 * ease(seg(f, 36, 48));
    const cx = 78, cy = 78, L2 = 62 * g;
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + TAU / 12 + f * TAU / 48 / 6, x = cx + Math.cos(a) * 52, y = cy + Math.sin(a) * 52;
      const r = 3 + g * 9 + Math.sin(f * TAU / 16 + i) * 2;
      for (let yy = -15; yy <= 15; yy++) for (let xx = -15; xx <= 15; xx++) {
        const d = Math.hypot(xx, yy) / r;
        if (d < 1 && (1 - d) * 0.7 > (BM[((Math.round(y) + yy) & 3) * 4 + ((Math.round(x) + xx) & 3)] + 0.5) / 16) put(x + xx, y + yy, INK);
      }
    }
    part(INK, 2.5, () => {
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 - TAU / 4, dx = Math.cos(a), dy = Math.sin(a);
        poly([[cx - dy * 6, cy + dx * 6], [cx + dx * L2 * 0.8 - dy * 3, cy + dy * L2 * 0.8 + dx * 3], [cx + dx * L2, cy + dy * L2], [cx + dx * L2 * 0.8 + dy * 3, cy + dy * L2 * 0.8 - dx * 3], [cx + dy * 6, cy - dx * 6]], PAPER);
        for (const [q, s] of [[0.36, 21], [0.6, 17], [0.8, 9]]) {
          const len = s * clamp((g - q) * 2.6);
          if (len < 2) continue;
          const bx = cx + dx * L2 * q, by = cy + dy * L2 * q;
          for (const side of [-1, 1]) {
            const b = a + side * TAU / 7, ex = bx + Math.cos(b) * len, ey = by + Math.sin(b) * len;
            poly([[bx - dx * 4, by - dy * 4], [ex, ey], [bx + dx * 4, by + dy * 4]], PAPER);
            line(bx, by, ex, ey, 1, tone(0.3));
          }
        }
        poly([[cx, cy], [cx + dx * L2 * 0.95, cy + dy * L2 * 0.95], [cx + dy * 5, cy - dx * 5]], tone(0.55));
        line(cx, cy, cx + dx * L2 * 0.95, cy + dy * L2 * 0.95, 1, INK);
      }
    });
    const hexa = (r, rot) => { const p = []; for (let i = 0; i < 6; i++) p.push([cx + Math.cos(i * TAU / 6 + rot) * r, cy + Math.sin(i * TAU / 6 + rot) * r]); return p; };
    part(INK, 2.5, () => poly(hexa(12 + 10 * g, 0), PAPER));
    const h2 = hexa(8 + 8 * g, -TAU / 4);
    poly(h2, tone(0.7));
    path([...h2, h2[0]], 2, INK);
    for (let i = 0; i < 6; i++) { line(cx, cy, h2[i][0], h2[i][1], 1, INK); if (i % 2) poly([[cx, cy], h2[i], h2[(i + 1) % 6]], tone(0.35)); }
    part(INK, 1.5, () => ell(cx, cy, 4, 4, PAPER));
    if (f >= 18 && f < 40) for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 - TAU / 4, t = (f + i * 4) % 12;
      if (t < 6) spark(cx + Math.cos(a) * L2, cy + Math.sin(a) * L2, [3, 5, 8, 8, 5, 3][t], INK, PAPER);
    }
    for (let i = 0; i < 18; i++) {
      const t = (f + i * 4) % 24, a = i * 2.4, r = 24 + t * 1.6;
      if (t > 4 && t < 20) { const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; put(x, y, INK); put(x + 1, y, INK); put(x, y + 1, INK); put(x - 1, y, INK); put(x, y - 1, INK); }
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
return frost_crystal_bloom_mono;
},
function(){
const mini_electric_tuk_mono = (() => {
  // 街乗り電動三輪モビリティ　12fps・24コマ
  const S = 160, N = S * S, L = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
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
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }
  function cylv(cx, r) {
    return x => {
      const u = Math.max(-1, Math.min(1, (x - cx) / r));
      return Math.max(0, Math.min(0.999, 0.12 - 0.42 * u + 0.72 * Math.sqrt(1 - u * u)));
    };
  }
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }
  function rod(x0, y0, x1, y1, w, k = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (0.5 * nx + 0.7 * ny > 0) { nx = -nx; ny = -ny; }
    line(x0, y0, x1, y1, w, tone((x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / (w / 2)));
      return (0.42 + 0.5 * s + 0.3 * Math.sqrt(1 - s * s)) * k;
    }));
  }

  const scene = (() => {
  function wheel(x, y, a) {
    part(INK, 3, () => { ell(x, y, 19, 19, tone(0.14)); });
    for (let k = 0; k < 28; k++) { const b = k * TAU / 28 + a; put(x + Math.cos(b) * 17, y + Math.sin(b) * 17, PAPER); }
    ell(x, y, 13, 13, INK); ell(x, y, 12, 12, PAPER);
    for (let i = 0; i < 6; i++) { const b = a + i * TAU / 6; line(x, y, x + Math.cos(b) * 12, y + Math.sin(b) * 12, i % 3 === 0 ? 3 : 1, INK); }
    part(INK, 2, () => ell(x, y, 4, 4, tone(lit(x, y, 5, 5))));
  }
  return f => {
    const b = f % 8 < 4 ? 0 : 1;
    part(INK, 3, () => {
      for (const x of [20, 62, 101]) rod(x + 2, 38 + b, x + 2, 94 + b, 6, 0.8);
      line(108, 40 + b, 108, 60 + b, 5, tone(0.5));
    });
    part(INK, 3, () => { poly([[106, 44 + b], [120, 44 + b], [134, 82 + b], [106, 82 + b]], PAPER); });
    line(112, 50 + b, 125, 76 + b, 4, tone(0.65)); line(109, 62 + b, 116, 76 + b, 2, tone(0.65));
    for (const x of [30, 70]) part(INK, 3, () => {
      rrect(x, 57 + b, 13, 30, 5, tone(cylv(x + 4, 8)));
      rrect(x, 80 + b, 27, 11, 4, tone(0.3));
    });
    part(INK, 3.5, () => {
      poly([[13, 30 + b], [26, 17 + b], [107, 17 + b], [130, 35 + b], [130, 45 + b], [13, 45 + b]], PAPER);
    });
    poly([[20, 27 + b], [28, 20 + b], [105, 20 + b], [116, 29 + b]], tone(0.78));
    line(14, 38 + b, 129, 38 + b, 2, INK);
    for (let x = 18; x < 128; x += 11) ell(x, 44 + b, 5, 4, (xx, y) => (y >= 43 + b ? tone(0.5)(xx, y) : 0));
    line(24, 24 + b, 90, 24 + b, 2, PAPER);
    part(INK, 3.5, () => {
      poly([[11, 82 + b], [98, 82 + b], [105, 71 + b], [132, 77 + b], [145, 97 + b], [141, 108 + b], [112, 111 + b], [11, 111 + b]], PAPER);
    });
    poly([[11, 98 + b], [142, 103 + b], [141, 108 + b], [112, 111 + b], [11, 111 + b]], tone(0.42));
    poly([[108, 75 + b], [131, 80 + b], [139, 92 + b], [108, 89 + b]], tone(0.8));
    line(13, 89 + b, 98, 89 + b, 3, INK); line(13, 94 + b, 98, 94 + b, 1, INK);
    line(67, 84 + b, 67, 109 + b, 2, INK); line(72, 100 + b, 80, 100 + b, 2, INK);
    part(INK, 2, () => ell(17, 92 + b, 3, 6, tone(0.3)));
    wheel(38, 118, f * TAU / 48);
    wheel(119, 118, f * TAU / 48 + 0.5);
    path(bez([17, 112], [20, 90], [56, 90], [59, 112], 20), 5, INK);
    path(bez([98, 112], [101, 90], [137, 90], [140, 112], 20), 5, INK);
    part(INK, 2.5, () => { ell(137, 94 + b, 6, 7, PAPER); });
    ell(138, 94 + b, 2, 3, tone(0.4));
    if (f % 12 < 8) for (const dy of [-13, 0, 13]) line(145, 94 + b + dy * 0.45, 149, 94 + b + dy, 2, INK);
    for (let i = 0; i < 4; i++) {
      const t = (f * 5 + i * 30) % 120;
      line(136 - t, 142, 136 - t + 11, 142, 2, INK);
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
return mini_electric_tuk_mono;
},
function(){
const craft_anvil_progress_mono = (() => {
  // 鍛冶製作の進捗ゲージ　12fps・48コマ
  const S = 156, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }
  function rod(x0, y0, x1, y1, w, k = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (0.5 * nx + 0.7 * ny > 0) { nx = -nx; ny = -ny; }
    line(x0, y0, x1, y1, w, tone((x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / (w / 2)));
      return (0.42 + 0.5 * s + 0.3 * Math.sqrt(1 - s * s)) * k;
    }));
  }

  const scene = (() => {
  const hits = [6, 14, 22, 30];
  return f => {
    let level = 0, since = 99, raise = 1;
    for (const h of hits) {
      if (f >= h) { level++; since = f - h; }
      if (f >= h - 4 && f < h) raise = 1 - (f - h + 4) / 4;
      if (f >= h && f < h + 3) raise = (f - h) / 3;
    }
    if (f >= 33) raise = 1;
    layer("anvil", () => {
      part(INK, 3.5, () => {
        poly([[10, 93], [29, 87], [65, 87], [65, 100], [30, 102]], tone(0.6));
        poly([[30, 101], [58, 101], [51, 110], [53, 119], [35, 119], [37, 110]], tone(0.3));
        poly([[24, 119], [65, 119], [69, 133], [20, 133]], tone(0.55));
      });
      poly([[29, 87], [65, 87], [65, 92], [29, 92]], PAPER);
      line(12, 93, 29, 92, 2, PAPER); line(29, 93, 64, 93, 2, INK); line(25, 123, 63, 123, 2, PAPER); line(22, 129, 67, 129, 2, INK);
    });
    part(INK, 2.5, () => { rect(37, 80, 20, 7, since < 3 ? PAPER : since < 7 ? tone(0.7) : tone(0.4)); });
    const ang = -0.12 - raise * 0.95, px = 80, py = 60 + 13 * (1 - raise);
    const hx = px - Math.cos(ang) * 32, hy = py + Math.sin(ang) * 32 + 5 * (1 - raise);
    const ux = (px - hx) / Math.hypot(px - hx, py - hy), uy = (py - hy) / Math.hypot(px - hx, py - hy);
    part(INK, 3, () => { rod(px, py, hx, hy, 7); });
    line(px - ux * 4, py - uy * 4, px - ux * 14, py - uy * 14, 2, INK);
    part(INK, 3.5, () => {
      rod(hx + uy * 11, hy - ux * 11, hx - uy * 11, hy + ux * 11, 15, 0.7);
    });
    line(hx + uy * 8 - ux * 4, hy - ux * 8 - uy * 4, hx - uy * 8 - ux * 4, hy + ux * 8 - uy * 4, 2, PAPER);
    if (since < 6 && f < 40) for (let i = 0; i < 12; i++) {
      const a = -0.15 - i * 0.26, r = 12 + since * 5 + (i % 3) * 5;
      const x = 47 + Math.cos(a) * r, y = 80 + Math.sin(a) * r * 0.8 + since * since * 0.5;
      if (x > 12 && y > 12) { line(x, y, x - Math.cos(a) * 6, y - Math.sin(a) * 6, 2, INK); ell(x, y, 1.5, 1.5, INK); }
    }
    part(INK, 3.5, () => { rrect(74, 97, 70, 30, 5, tone((x, y) => 1.1 - (y - 97) / 42)); });
    rrect(79, 102, 60, 18, 2, INK);
    for (let i = 0; i < 4; i++) {
      const x = 81 + i * 14.5;
      if (i < level) {
        const grow = i === level - 1 ? clamp((since + 1) / 3) : 1;
        rect(x, 104, 13 * grow, 14, PAPER);
        rect(x, 111, 13 * grow, 7, (a, c) => ((a + c) % 4 < 2 ? INK : PAPER));
      } else for (let y = 105; y < 117; y += 4) for (let xx = x + 2; xx < x + 12; xx += 4) put(xx, y, PAPER);
    }
    for (const x of [77, 141]) { ell(x, 100, 1.5, 1.5, INK); ell(x, 124, 1.5, 1.5, INK); }
    if (f >= 33 && f < 45) {
      const x = 80 + (f - 33) * 6;
      for (let y = 104; y < 118; y++) { const xx = x - (y - 104) * 0.6; if (xx >= 80 && xx < 137) { rect(xx, y, 4, 1, PAPER); put(xx - 2, y, INK); put(xx + 5, y, INK); } }
    }
    if (f >= 34 && f < 46) spark(128, 80, [4, 7, 10, 12, 14, 12, 10, 12, 10, 8, 6, 3][f - 34], INK, PAPER);
    if (f >= 37 && f < 45) spark(96, 82, [2, 4, 6, 8, 7, 6, 4, 2][f - 37], INK, PAPER);
    for (let i = 0; i < 4; i++) part(INK, 2, () => ell(86 + i * 15, 137, 3.5, 3.5, i < level ? tone(0.3) : PAPER));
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
return craft_anvil_progress_mono;
},
function(){
const treehouse_library_mono = (() => {
  // 大樹の枝の図書小屋　12fps・36コマ
  const S = 164, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const TAU = Math.PI * 2;
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 4; y += 4;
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
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }

  const scene = (() => {
  function clump(x, y, r) {
    part(INK, 2.5, () => {
      for (const [dx, dy, k] of [[0, 0, 1], [-0.6, 0.25, 0.62], [0.62, 0.2, 0.6], [-0.25, -0.45, 0.6], [0.35, -0.4, 0.55]]) {
        ell(x + dx * r, y + dy * r, r * k, r * k * 0.86, tone(lit(x - r * 0.2, y - r * 0.3, r * 1.4, r * 1.3)));
      }
    });
    for (let i = 0; i < r * 2; i++) {
      const lx = x + (hash(i, x) - 0.5) * r * 2, ly = y + (hash(i, y + 7) - 0.55) * r * 1.3;
      const c = ly < y - r * 0.1 ? INK : PAPER;
      line(lx - 2, ly, lx, ly + 2, 1, c); line(lx, ly + 2, lx + 2, ly, 1, c);
    }
  }
  return f => {
    const sw = Math.round(Math.sin(f * TAU / 36) * 2.4), sw2 = Math.round(Math.sin(f * TAU / 36 + 2) * 2.4);
    clump(40 + sw, 46, 25); clump(116 + sw2, 44, 25); clump(78 + sw, 31, 21);
    layer("tree", () => {
      part(INK, 3.5, () => {
        poly([[65, 89], [93, 89], [91, 122], [108, 138], [90, 134], [78, 141], [68, 134], [48, 138], [66, 120]], tone((x, y) => 0.75 - (x - 65) / 70));
        line(70, 105, 26, 89, 8, tone(0.6)); line(89, 110, 130, 93, 8, tone(0.35));
      });
      path(bez([72, 92], [68, 108], [74, 120], [66, 134], 20), 2, INK);
      path(bez([83, 94], [86, 110], [80, 122], [88, 134], 20), 2, INK);
      path(bez([77, 102], [75, 112], [80, 118], [77, 130], 16), 1, INK);
      part(INK, 3, () => { rect(45, 54, 74, 37, PAPER); rect(107, 55, 12, 36, tone(0.55)); });
      for (let x = 55; x < 108; x += 11) line(x, 55, x, 90, 1, INK);
      for (let i = 0; i < 8; i++) put(50 + i * 8, 62 + (i % 3) * 9, INK);
      part(INK, 3.5, () => { poly([[33, 58], [70, 25], [90, 25], [128, 58]], tone(0.45)); });
      for (let y = 32; y < 57; y += 7) {
        const a = 70 - (y - 25) * 1.12, b = 90 + (y - 25) * 1.15;
        line(a, y, b, y, 2, INK);
        for (let x = a + ((y / 7) % 2) * 4 + 3; x < b - 2; x += 9) line(x, y + 1, x, y + 6, 1, INK);
      }
      line(70, 28, 90, 28, 2, PAPER); line(34, 58, 127, 58, 4, INK);
      part(INK, 3, () => { rect(94, 67, 16, 24, tone(0.4)); });
      line(102, 68, 102, 90, 1, INK); ell(106, 80, 1.5, 1.5, PAPER);
      part(INK, 3, () => { rect(29, 91, 103, 7, tone(0.7)); });
      line(30, 96, 131, 96, 2, INK);
      for (const x of [33, 50, 64]) line(x, 80, x, 91, 3, INK);
      line(32, 80, 65, 80, 3, INK);
    });
    part(INK, 3, () => ell(69, 72, 14, 14, tone(0.5)));
    ell(69, 72, 11, 11, INK); ell(69, 72, 10, 10, f % 36 < 18 ? PAPER : tone(0.82));
    line(69, 61, 69, 83, 2, INK); line(58, 72, 80, 72, 2, INK);
    rect(62, 74, 5, 7, INK); rect(72, 76, 7, 2, INK); rect(73, 73, 6, 2, INK);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + 0.5, r = 18 + (f % 12 < 6 ? 0 : 2);
      const x = 69 + Math.cos(a) * r, y = 72 + Math.sin(a) * r;
      if (x > 49) put(x, y, INK);
    }
    const s = Math.sin(f * TAU / 36) * 5;
    part(INK, 2, () => {
      line(108, 98, 110 + s, 141, 3, tone(0.8)); line(124, 98, 126 + s, 141, 3, tone(0.8));
      for (let y = 107; y <= 140; y += 8) { const q = s * (y - 98) / 43; line(109 + q, y, 125 + q, y, 4, PAPER); }
    });
    clump(22 + sw2, 72, 11); clump(134 + sw, 74, 11);
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 9) % 36, x = [24, 136, 44, 144][i] + Math.sin(t * 0.4) * 4, y = [88, 90, 102, 108][i] + t * 1.1;
      if (y < 143) { ell(x, y, 3, 1.6, INK); line(x - 4, y + 1, x + 2, y - 1, 1, INK); }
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
return treehouse_library_mono;
},
function(){
const frost_gauntlets_mono = (() => {
  // 氷結晶の鋼こて　12fps・36コマ
  const S = 156, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }
  function cylv(cx, r) {
    return x => {
      const u = Math.max(-1, Math.min(1, (x - cx) / r));
      return Math.max(0, Math.min(0.999, 0.12 - 0.42 * u + 0.72 * Math.sqrt(1 - u * u)));
    };
  }
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }

  const scene = (() => {
  function spike(x0, y0, x1, y1, w) {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w;
    part(INK, 2.5, () => {
      poly([[x0 + nx, y0 + ny], [x1, y1], [x0, y0]], PAPER);
      poly([[x0 - nx, y0 - ny], [x1, y1], [x0, y0]], (x, y) => ((x * 2 + y) % 7 < 2 ? INK : tone(0.85)(x, y)));
    });
    line(x0, y0, x1, y1, 1, INK);
    line(x0 + nx * 0.45, y0 + ny * 0.45, x1 + nx * 0.06, y1 + ny * 0.06, 1, PAPER);
  }
  return f => {
    layer("hand", () => {
      for (const [x, top, w] of [[38, 42, 16], [58, 29, 18], [80, 27, 18], [102, 38, 16]]) {
        part(INK, 3.5, () => { rrect(x, top, w, 80 - top, 7, tone(cylv(x + w * 0.4, w * 0.62))); });
        for (let y = top + 12; y < 74; y += 12) {
          path([[x, y], [x + w / 2, y + 3], [x + w - 1, y]], 3, INK);
          path([[x + 2, y + 3], [x + w / 2, y + 6], [x + w - 3, y + 3]], 1, PAPER);
        }
      }
      part(INK, 3.5, () => {
        poly([[38, 90], [18, 68], [20, 56], [31, 56], [51, 76], [51, 103]], tone((x, y) => 1.05 - (x - 18) / 48));
      });
      line(23, 64, 40, 83, 3, PAPER); line(25, 74, 36, 64, 3, INK); line(34, 85, 46, 72, 3, INK);
      part(INK, 3.5, () => {
        poly([[36, 72], [120, 72], [116, 102], [106, 113], [52, 113], [38, 98]], tone((x, y) => 1.12 - (x - 36) / 100 - (y - 72) / 130));
      });
      path(bez([42, 77], [62, 73], [86, 73], [100, 77], 20), 3, PAPER);
      part(INK, 3.5, () => {
        poly([[50, 111], [108, 111], [121, 141], [37, 141]], tone(cylv(68, 48)));
      });
      for (const y of [112, 133]) { const w = (y - 111) * 0.43; line(50 - w, y, 108 + w, y, 7, INK); line(51 - w, y, 107 + w, y, 3, tone(0.8)); }
      for (const x of [58, 78, 98]) { part(INK, 2, () => ell(x, 123, 3.5, 3.5, tone(lit(x, 123, 4, 4)))); }
    });
    spike(47, 76, 37, 52, 7);
    spike(67, 73, 62, 43, 8);
    spike(89, 73, 94, 43, 8);
    spike(109, 76, 124, 52, 7);
    part(INK, 2.5, () => { poly([[78, 76], [92, 93], [78, 108], [64, 93]], PAPER); });
    poly([[78, 76], [92, 93], [78, 93]], tone(0.6)); poly([[78, 93], [92, 93], [78, 108]], tone(0.35)); poly([[64, 93], [78, 93], [78, 108]], tone(0.75));
    path([[78, 76], [78, 108]], 1, INK); line(64, 93, 92, 93, 1, INK);
    const gl = f % 18;
    if (gl < 8) spark(f < 18 ? 63 : 94, 46, [2, 4, 7, 10, 9, 6, 4, 2][gl], INK, PAPER);
    const tips = [[46, 38], [67, 25], [89, 23], [110, 34], [22, 54]];
    for (let i = 0; i < 16; i++) {
      const t = (f + i * 3) % 18, p = tips[i % 5];
      const x = p[0] + Math.sin(t * 0.5 + i) * 4 + (hash(i, 2) - 0.6) * t * 2.4, y = p[1] - 2 - t * 0.9 + Math.max(0, t - 12) * 0.6;
      if (x < 12 || y < 10) continue;
      if (t < 9 && i % 3 === 0) { line(x - 3, y, x + 3, y, 1, INK); line(x - 2, y - 3, x + 2, y + 3, 1, INK); line(x + 2, y - 3, x - 2, y + 3, 1, INK); }
      else { put(x, y, INK); put(x + 1, y, INK); if (t < 9) { put(x, y + 1, INK); put(x + 1, y + 1, INK); } }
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
return frost_gauntlets_mono;
},
function(){
const crystal_geode_slice_mono = (() => {
  // 瑪瑙の輪切り晶洞石　12fps・36コマ
  const S = 156, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }

  const scene = (() => {
  const rad = a => 1 + 0.07 * Math.sin(3 * a + 1) + 0.035 * Math.sin(7 * a) + 0.02 * Math.sin(13 * a);
  return f => {
    layer("slice", () => {
      const q = (x, y, cx, cy) => { const a = Math.atan2(y - cy, x - cx); return Math.hypot((x - cx) / 62, (y - cy) / 56) / rad(a); };
      part(INK, 3.5, () => {
        for (let y = 8; y < 148; y++) for (let x = 6; x < 150; x++) if (q(x, y, 80, 82) <= 1) put(x, y, tone(0.16)(x, y));
        for (let y = 8; y < 148; y++) for (let x = 6; x < 150; x++) {
          const a = Math.atan2(y - 76, x - 76), v = q(x, y, 76, 76);
          if (v > 1) continue;
          const w = v + Math.sin(a * 5 + v * 9) * 0.022;
          let c;
          if (w > 0.87) c = hash(x >> 1, y >> 1) < 0.45 ? INK : hash(y, x) < 0.3 ? PAPER : tone(0.4)(x, y);
          else if (w > 0.85) c = INK;
          else if (w > 0.78) c = PAPER;
          else if (w > 0.68) c = tone(0.35)(x, y);
          else if (w > 0.66) c = INK;
          else if (w > 0.57) c = PAPER;
          else if (w > 0.55) c = INK;
          else if (w > 0.48) c = tone(0.72)(x, y);
          else if (w > 0.45) c = INK;
          else c = tone(0.1 + hash(x >> 3, y >> 3) * 0.3)(x, y);
          put(x, y, c);
        }
      });
      for (const [x, y, w, h] of [[60, 65, 11, 20], [76, 57, 9, 18], [92, 68, 11, 18], [66, 89, 9, 15], [86, 92, 10, 19], [54, 80, 8, 13], [99, 85, 8, 13], [77, 77, 11, 16]]) {
        part(INK, 2.5, () => {
          poly([[x, y - h / 2], [x + w / 2, y - 2], [x + w / 2 - 2, y + h / 2], [x - w / 2 + 2, y + h / 2], [x - w / 2, y - 2]], PAPER);
          poly([[x, y - h / 2], [x + w / 2, y - 2], [x + w / 2 - 2, y + h / 2], [x + 1, y + h / 2]], tone(0.6));
        });
        line(x, y - h / 2, x, y + h / 2, 1, INK); line(x - w / 2, y - 2, x + w / 2, y - 2, 1, INK);
      }
      path(bez([24, 56], [28, 40], [40, 28], [56, 22], 20), 2, PAPER);
    });
    const tw = [[60, 58], [92, 62], [76, 51], [86, 86], [66, 86], [99, 81], [54, 77], [77, 72], [38, 76], [114, 56], [104, 112]];
    for (let i = 0; i < tw.length; i++) {
      const t = (f + (i % 3) * 12 + i) % 36;
      if (t < 9) spark(tw[i][0], tw[i][1], [3, 5, 7, 9, 9, 7, 5, 3, 2][t], i < 8 ? PAPER : INK, PAPER);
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
return crystal_geode_slice_mono;
},
function(){
const glassblower_pipe_mono = (() => {
  // ガラス職人の吹き竿　12fps・36コマ
  const S = 164, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const TAU = Math.PI * 2;
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 4; y += 5;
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
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }
  function rod(x0, y0, x1, y1, w, k = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (0.5 * nx + 0.7 * ny > 0) { nx = -nx; ny = -ny; }
    line(x0, y0, x1, y1, w, tone((x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / (w / 2)));
      return (0.42 + 0.5 * s + 0.3 * Math.sqrt(1 - s * s)) * k;
    }));
  }

  const scene = (() => {
  return f => {
    const pulse = (1 - Math.cos(f * TAU / 36)) / 2, r = 26 + pulse * 8, cx = 102, cy = 52;
    part(INK, 3, () => { rod(20, 134, 88, 66, 11); });
    part(INK, 3, () => {
      rod(32, 122, 58, 96, 17, 0.62);
      for (let i = 0; i < 6; i++) {
        const t = ((i + f / 6) % 6) / 6, x = 32 + t * 24, y = 122 - t * 24;
        line(x - 5, y - 5, x + 5, y + 5, 2, INK); line(x - 4, y - 6, x + 6, y + 4, 1, PAPER);
      }
    });
    part(INK, 3, () => { rod(14, 140, 22, 132, 15, 0.9); });
    ell(14, 140, 3, 3, INK);
    part(INK, 3, () => { rod(80, 74, 89, 65, 19, 0.75); });
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24 + f * TAU / 36 / 3, d0 = r + 6 + Math.sin(a * 5 + f * TAU / 12) * 1.5, d1 = d0 + 2 + pulse * 2;
      if (Math.cos(a - TAU * 0.375) > 0.8) continue;
      line(cx + Math.cos(a) * d0, cy + Math.sin(a) * d0, cx + Math.cos(a) * d1, cy + Math.sin(a) * d1, i % 2 ? 1 : 2, INK);
    }
    part(INK, 3.5, () => {
      for (let y = -36; y <= 36; y++) for (let x = -36; x <= 36; x++) {
        const d = Math.hypot(x, y) / r;
        if (d > 1) continue;
        const a = Math.atan2(y, x), swirl = Math.sin(a * 2 + d * 6 - f * TAU / 18);
        const v = Math.hypot(x + r * 0.22, y + r * 0.25) / r + swirl * 0.11;
        put(cx + x, cy + y, v < 0.34 ? PAPER : tone(1.22 - v * 0.95 + (swirl > 0.75 ? 0.18 : 0))(cx + x, cy + y));
      }
    });
    part(INK, 2.5, () => { rod(82, 72, 89, 65, 13); });
    path(bez([cx - r * 0.68, cy - r * 0.1], [cx - r * 0.66, cy - r * 0.45], [cx - r * 0.45, cy - r * 0.66], [cx - r * 0.1, cy - r * 0.7], 16), 3, PAPER);
    ell(cx - r * 0.66, cy + r * 0.18, 2, 2, PAPER);
    for (let i = 0; i < 10; i++) {
      const t = (f + i * 5) % 18, x = cx - 32 + hash(i, 4) * 68 + Math.sin(t * 0.4 + i) * 4, y = cy + 8 - t * 2.4 - hash(i, 5) * 14;
      if (y > 11 && x < 144 && Math.hypot(x - cx, y - cy) > r + 6) spark(x, y, t < 7 ? 3 : 1, INK, PAPER);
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
return glassblower_pipe_mono;
}
]);
