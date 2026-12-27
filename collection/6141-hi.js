window.pixelBatch("6141-hi",[
function(){
const brass_flugelhorn_hi = (() => {
  // 丸音色のフリューゲルホルン　12fps・36コマ
  const S = 164, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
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
  function cylh(cy, r) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (y - cy) / r));
      return Math.max(0, Math.min(0.999, 0.12 - 0.42 * u + 0.72 * Math.sqrt(1 - u * u)));
    };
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
  const OL = C("#4a220c"), W = C("#ffffff");
  const brass = ["#70380c", "#9c5a10", "#c68418", "#e8ae26", "#ffd044", "#ffe884", "#fff8cc"].map(C);
  const pearl = ["#8a90ac", "#bcc2da", "#e4e8f6", "#ffffff"].map(C);
  const nickel = ["#565c78", "#848ca8", "#b4bcd4", "#dee4f4", "#ffffff"].map(C);
  const tubing = (pts, w) => {
    path(pts, w, brass[1]);
    path(pts.map(p => [p[0] - 0.4, p[1] - 1]), w - 2.5, brass[3]);
    path(pts.map(p => [p[0] - 1, p[1] - 2]), w * 0.34, brass[4]);
    path(pts.map(p => [p[0] - 1.4, p[1] - 2.6]), 1, brass[6]);
    path(pts.map(p => [p[0] + 0.8, p[1] + w * 0.3]), 1, brass[2]);
  };
  return f => {
    const step = Math.floor(f / 6) % 3;
    layer("horn", () => {
      ell(82, 140, 66, 6, C("#c6ccdc"));
      const loop = bez([100, 77], [70, 77], [28, 68], [28, 95], 32).concat(bez([28, 95], [28, 122], [54, 121], [80, 120], 32)).concat(bez([80, 120], [113, 120], [119, 98], [101, 89], 32));
      part(OL, 1.6, () => tubing(loop, 13));
      part(OL, 1.8, () => {
        for (let x = 92; x <= 142; x++) {
          const q = (x - 92) / 50, top = 70 - 36 * q * q * q, bot = 89 + 28 * q * q * q;
          for (let y = Math.round(top); y <= Math.round(bot); y++) {
            const v = (y - top) / (bot - top);
            const l = 0.55 + Math.exp(-((v - 0.22) ** 2) * 90) * 0.5 - Math.exp(-((v - 0.66) ** 2) * 40) * 0.3 + Math.exp(-((v - 0.86) ** 2) * 300) * 0.4 - v * 0.22;
            put(x, y, ramp(brass, () => clamp(l))(x, y));
          }
        }
      });
      part(OL, 1.8, () => ell(141, 76, 10, 41, ramp(brass, (x, y) => 0.95 - (y - 36) / 110)));
      ell(141, 76, 7, 36, ramp(brass, (x, y) => 0.3 + (y - 40) / 110 - (x - 134) / 40));
      ell(142, 79, 4, 26, ramp(brass, (x, y) => (y - 50) / 130));
      path(bez([134, 46], [131, 60], [131, 76], [133, 92], 20), 1.5, brass[6]);
      for (const x of [105, 110]) { line(x, 69, x, 90, 1, brass[1]); line(x + 1, 69, x + 1, 90, 1, brass[6]); }
    });
    for (let i = 0; i < 3; i++) {
      const x = 46 + i * 17, d = step === i && f % 6 < 4 ? 8 : 0;
      part(OL, 1.4, () => {
        tube(x + 6, 38 + d, x + 6, 58, 6, nickel);
        rrect(x - 1, 31 + d, 15, 9, 3, ramp(nickel, cylv(x + 4, 10)));
      });
      ell(x + 6, 31 + d, 6, 2.4, ramp(pearl, lit(x + 4, 30 + d, 8, 4)));
      part(OL, 1.6, () => {
        rect(x, 60, 13, 50, ramp(brass, v => cylv(x + 5, 8)(v)));
        rect(x - 2, 54, 17, 8, ramp(brass, v => cylv(x + 4, 11)(v)));
        rect(x - 1, 108, 15, 7, ramp(brass, v => cylv(x + 4, 10)(v) * 0.8));
        ell(x + 6, 116, 6, 2.5, brass[2]);
      });
      line(x + 3, 64, x + 3, 104, 1.5, brass[6]); line(x - 1, 56, x + 13, 56, 1, brass[6]);
      line(x, 84, x + 12, 84, 1, brass[1]); line(x, 86, x + 12, 86, 1, brass[5]);
      ell(x + 6, 72, 2, 2, brass[1]);
    }
    part(OL, 1.6, () => { tubing([[22, 65], [48, 66], [72, 70], [98, 75]], 8); });
    part(OL, 1.4, () => {
      rrect(9, 57, 9, 17, 3, ramp(nickel, cylh(63, 9)));
      tube(17, 65, 28, 65, 9, nickel);
    });
    ell(11, 65, 2, 6, nickel[1]);
    for (let i = 0; i < 6; i++) {
      const t = (f + i * 6) % 36;
      if (t >= 22) continue;
      const x = 104 + i * 8 - t * 0.8 * (i % 2), y = 40 - (i % 3) * 3 - t * 0.7;
      if (y < 22) continue;
      if (i % 2) {
        part(brass[1], 1, () => { ell(x, y, 3.4, 2.6, brass[4]); line(x + 3, y, x + 3, y - 11, 1.4, brass[4]); line(x + 3, y - 11, x + 8, y - 7, 1.4, brass[3]); });
        put(x - 1, y - 1, brass[6]);
      } else spark(Math.min(147, x), Math.max(14, y), t < 6 || t > 16 ? 3 : 6, brass[3], brass[6]);
    }
    spark(127, 57, f % 18 < 8 ? 4 + (f % 4) : 2, W);
    spark(42, 91, (f + 9) % 18 < 8 ? 3 + (f % 3) : 1, W);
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
return brass_flugelhorn_hi;
},
function(){
const copper_ingot_bar_hi = (() => {
  // 赤銅のインゴット　12fps・36コマ
  const S = 164, N = S * S, L = 36;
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }

  const scene = (() => {
  const OL = C("#3c1018"), W = C("#fff8ee");
  const cu = ["#4e1618", "#702420", "#943628", "#b64c2e", "#d66838", "#ec8a4c", "#fcae6c", "#ffd29a", "#ffeac8"].map(C);
  return f => {
    layer("bar", () => {
      ell(82, 128, 68, 14, C("#dcc4c0"));
      ell(82, 126, 66, 9, C("#b9a2ac"));
      part(OL, 1.8, () => {
        poly([[34, 58], [106, 58], [138, 38], [66, 38]], ramp(cu, (x, y) => 0.86 - (x - 34) / 520 - (y - 38) / 110 + (hash(x >> 2, y) - 0.5) * 0.1));
        poly([[34, 58], [106, 58], [122, 116], [14, 116]], ramp(cu, (x, y) => 0.66 - (y - 58) / 230 - (x - 14) / 900 + (hash(x, y >> 2) - 0.5) * 0.1));
        poly([[106, 58], [138, 38], [153, 92], [122, 116]], ramp(cu, (x, y) => 0.32 - (y - 38) / 520 + (x - 106) / 700 + (hash(x >> 1, y >> 1) - 0.5) * 0.1));
      });
      line(36, 58, 105, 58, 2, cu[8]); line(108, 57, 137, 38, 1.5, cu[7]); line(67, 39, 136, 39, 1, cu[7]); line(35, 59, 66, 39, 1, cu[7]);
      line(34, 60, 15, 114, 1.5, cu[6]); line(107, 61, 122, 114, 1.5, cu[5]); line(110, 62, 124, 110, 1, cu[1]); line(17, 115, 120, 115, 2, cu[1]); line(124, 114, 151, 93, 1, cu[4]);
      poly([[44, 73], [96, 73], [103, 103], [37, 103]], cu[2]);
      poly([[46, 75], [95, 75], [101, 101], [40, 101]], ramp(cu, (x, y) => 0.42 + (y - 75) / 160 - (x - 40) / 600));
      line(40, 102, 101, 102, 1, cu[7]); line(45, 74, 95, 74, 1, cu[1]);
      ell(70, 88, 13, 9, cu[2]); ell(70, 89, 12, 8, cu[5]); ell(70, 88, 10, 6.5, ramp(cu, lit(66, 84, 16, 11))); ell(70, 88, 4, 2.6, cu[2]); ell(70, 89, 3, 1.6, cu[6]);
      for (const x of [50, 90]) { poly([[x - 4, 88], [x, 84], [x + 4, 88], [x, 92]], cu[6]); line(x, 92, x + 4, 88, 1, cu[2]); }
      for (let i = 0; i < 70; i++) {
        const x = 20 + hash(i, 1) * 120, y = 40 + hash(i, 2) * 74;
        if (cur[Math.round(y) * S + Math.round(x)] && cur[Math.round(y) * S + Math.round(x)] !== OL) { put(x, y, cu[i % 3 ? 6 : 2]); if (i % 5 === 0) line(x, y, x + 5, y, 1, cu[7]); }
      }
    });
    const pos = -30 + f * 6.2;
    for (let y = 36; y <= 118; y++) for (let x = 14; x <= 154; x++) {
      const c = cur[y * S + x];
      const k = cu.indexOf(c);
      if (k < 0) continue;
      const d = x + (y - 40) * 0.75 - pos;
      if (d >= 0 && d < 12) put(x, y, cu[Math.min(8, k + (d < 2 || d > 9 ? 1 : 3))]);
      else if (d >= 17 && d < 22) put(x, y, cu[Math.min(8, k + 2)]);
    }
    const spots = [[34, 58], [138, 39], [106, 58], [23, 111]];
    for (let i = 0; i < 4; i++) {
      const t = (f + 36 - i * 9) % 36;
      if (t < 9) spark(spots[i][0], spots[i][1], [3, 6, 9, 12, 11, 9, 6, 4, 2][t], C("#ffc47a"), W);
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
return copper_ingot_bar_hi;
},
function(){
const ceramic_sponge_holder_hi = (() => {
  // 猫形のスポンジ置き　12fps・36コマ
  const S = 164, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }

  const scene = (() => {
  const OL = C("#3a2448"), W = C("#ffffff");
  const china = ["#8c7ea8", "#ab9fc6", "#c8bfdc", "#e0daec", "#f1eef8", "#fdfcff"].map(C);
  const yel = ["#a46a0a", "#cf9610", "#efbc1c", "#ffd838", "#ffec74", "#fff8b8"].map(C);
  const grn = ["#175438", "#22764a", "#349c5c", "#55c074", "#90e09c"].map(C);
  const pink = ["#c4486c", "#ee6c8c", "#ff98ac", "#ffc4cc"].map(C);
  const bub = ["#3078bc", "#58a8e0", "#94d4fa", "#c8ecff", "#eefaff"].map(C);
  return f => {
    layer("back", () => {
      ell(84, 147, 68, 6, C("#c0c7dc"));
      const tail = bez([128, 122], [156, 122], [150, 78], [128, 90], 40);
      part(OL, 1.8, () => {
        path(tail, 14, china[3]); path(tail.map(p => [p[0] + 2, p[1] + 3]), 5, china[1]); path(tail.map(p => [p[0] - 2, p[1] - 3]), 4, china[5]);
      });
      part(OL, 1.8, () => rrect(52, 98, 88, 26, 10, ramp(china, (x, y) => 0.32 - (y - 98) / 90)));
      part(OL, 1.8, () => {
        rrect(62, 75, 70, 42, 8, ramp(yel, (x, y) => 0.74 - (x - 62) / 260 - (y - 75) / 110 + (hash(x >> 1, y >> 1) - 0.5) * 0.14));
        rrect(62, 67, 70, 12, 4, ramp(grn, (x, y) => 0.62 - (x - 62) / 300 + (hash(x, y) - 0.5) * 0.6));
      });
      line(65, 69, 128, 69, 1, grn[4]); line(63, 79, 130, 79, 1, yel[1]); line(64, 80, 129, 80, 1, yel[5]);
      for (const [x, y, r] of [[74, 91, 3.6], [90, 99, 2.6], [104, 87, 3.2], [118, 101, 4], [78, 108, 2], [98, 108, 2.6], [121, 87, 2], [110, 110, 1.5], [86, 86, 1.4], [125, 110, 1.5]]) {
        ell(x, y, r, r * 0.82, yel[1]); ell(x + 0.6, y + 0.6, r - 1.4, r * 0.82 - 1.4, yel[0]); path(bez([x - r, y + 1], [x - r * 0.4, y + r], [x + r * 0.4, y + r], [x + r, y + 1], 8), 1, yel[5]);
      }
      part(OL, 1.8, () => {
        poly([[46, 106], [146, 106], [138, 136], [120, 145], [66, 145], [48, 132]], ramp(china, (x, y) => 0.98 - (x - 46) / 200 - (y - 106) / 90));
      });
      line(49, 109, 143, 109, 2, W); line(50, 113, 141, 113, 1, china[2]);
      path(bez([56, 128], [80, 138], [112, 138], [134, 128], 30), 2, C("#5a8ad8"));
      for (let x = 66; x < 128; x += 11) { ell(x, 122, 1.6, 1.6, C("#5a8ad8")); put(x + 5, 120, C("#8ab0f0")); }
      for (const x of [74, 112]) {
        part(OL, 1.4, () => ell(x, 143, 12, 6, ramp(china, lit(x - 3, 140, 16, 9))));
        for (const d of [-4, 0, 4]) line(x + d, 145, x + d, 148, 1, china[0]);
      }
      part(OL, 1.8, () => {
        const fur = ramp(china, (x, y) => lit(34, 86, 56, 52)(x, y) * 0.62 + 0.5);
        poly([[14, 84], [17, 50], [41, 71]], fur); poly([[47, 71], [70, 50], [72, 84]], fur);
        ell(43, 100, 31, 27, fur); ell(55, 106, 17, 15, fur);
      });
      poly([[19, 72], [21, 57], [34, 69]], pink[2]); poly([[21, 70], [22, 62], [28, 68]], pink[1]);
      poly([[54, 69], [66, 57], [67, 75]], pink[2]); poly([[58, 68], [64, 62], [65, 70]], pink[1]);
      ell(44, 80, 12, 6, ramp(["#e08030", "#ffa64c", "#ffcc88"].map(C), lit(40, 77, 14, 8)));
      ell(61, 85, 7, 5, ramp(["#4e405e", "#6a5a7c", "#8e7ea0"].map(C), lit(59, 83, 9, 7)));
      for (const x of [33, 59]) { path(bez([x - 7, 99], [x - 3, 92], [x + 3, 92], [x + 7, 99], 14), 2.6, OL); line(x - 7, 99, x - 9, 101, 1.4, OL); }
      poly([[42, 105], [50, 105], [46, 109]], pink[1]); put(44, 106, pink[3]);
      path(bez([38, 113], [41, 117], [45, 116], [46, 110], 8), 1.6, OL);
      path(bez([46, 110], [47, 116], [51, 117], [54, 113], 8), 1.6, OL);
      for (const [a, b, c, d] of [[11, 102, 26, 105], [11, 114, 26, 111], [66, 105, 80, 102], [66, 111, 79, 114]]) line(a, b, c, d, 1, china[0]);
      ell(27, 109, 6, 3, pink[3]); ell(65, 108, 5, 3, pink[3]);
    });
    const src = [[72, 66], [93, 62], [114, 66], [84, 64], [123, 64]];
    const rim = ["#ff9cd0", "#ffe080", "#8cf0c0"].map(C);
    for (let i = 0; i < src.length; i++) {
      const t = (f + i * 8) % 36, [x0, y0] = src[i], x = x0 + Math.sin(t * 0.3 + i) * 3, y = y0 - t * 1.18;
      const r = 3.5 + t * 0.25 + (i % 2) * 1.5;
      if (t < 26) {
        part(bub[0], 1, () => ell(x, y, r, r, ramp(bub, (a, b) => clamp(Math.hypot(a - x + r * 0.15, b - y + r * 0.15) / r * 0.5 + 0.3 + (a - x + b - y) / (r * 9)))));
        ell(x, y, r * 0.55, r * 0.55, bub[4]);
        for (let k = 0; k < 9; k++) { const a = 0.2 + k * 0.17 + f * TAU / 36; put(x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1), rim[(k / 3) | 0]); }
        ell(x - r * 0.4, y - r * 0.4, r * 0.22, r * 0.18, W); put(x + r * 0.35, y + r * 0.45, W);
      } else if (t < 30) {
        const d = r + (t - 26) * 2;
        for (let k = 0; k < 8; k++) { const a = k * TAU / 8; line(x + Math.cos(a) * (d - 3), y + Math.sin(a) * (d - 3), x + Math.cos(a) * d, y + Math.sin(a) * d, 1.4, bub[1]); put(x + Math.cos(a) * (d + 2), y + Math.sin(a) * (d + 2), bub[2]); }
      }
    }
    for (const [x, y, r] of [[70, 70, 7], [80, 72, 5], [116, 69, 6.5], [125, 71, 4]]) {
      part(bub[1], 1, () => ell(x, y, r + (f % 12 < 6 ? 0 : 1), r * 0.8, ramp(china, lit(x - 2, y - 2, r + 3, r + 2))));
      put(x - 2, y - 2, W);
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
return ceramic_sponge_holder_hi;
},
function(){
const frost_crystal_bloom_hi = (() => {
  // 広がる氷結の結晶紋　12fps・48コマ
  const S = 164, N = S * S, L = 48;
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

  const scene = (() => {
  const OL = C("#10285e"), W = C("#ffffff");
  const ice = ["#17468c", "#2466b4", "#388ad4", "#56b0ee", "#84d2fc", "#b6eaff", "#def8ff", "#ffffff"].map(C);
  return f0 => {
    const f = (f0 + 26) % 48;
    const g = f < 24 ? 0.32 + 0.68 * ease(seg(f, 0, 22)) : 1 - 0.68 * ease(seg(f, 36, 48));
    const cx = 82, cy = 82, L2 = 63 * g;
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + TAU / 12 + f * TAU / 48 / 6, x = cx + Math.cos(a) * 54, y = cy + Math.sin(a) * 54;
      const r = 3 + g * 11 + Math.sin(f * TAU / 16 + i) * 2;
      for (let yy = -17; yy <= 17; yy++) for (let xx = -17; xx <= 17; xx++) {
        const d = Math.hypot(xx, yy * 1.2) / r;
        if (d < 1 && (1 - d) * 0.8 > (BM[((Math.round(y) + yy) & 3) * 4 + ((Math.round(x) + xx) & 3)] + 0.5) / 16) put(x + xx, y + yy, d < 0.45 ? ice[5] : ice[4]);
      }
    }
    part(OL, 1.6, () => {
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 - TAU / 4, dx = Math.cos(a), dy = Math.sin(a);
        const lightSide = -dy * -1 + dx * -1 > 0;
        const tip = [cx + dx * L2, cy + dy * L2];
        const l = [cx + dx * L2 * 0.8 - dy * 4.5, cy + dy * L2 * 0.8 + dx * 4.5], r = [cx + dx * L2 * 0.8 + dy * 4.5, cy + dy * L2 * 0.8 - dx * 4.5];
        poly([[cx - dy * 7, cy + dx * 7], l, tip, [cx, cy]], ice[lightSide ? 5 : 3]);
        poly([[cx + dy * 7, cy - dx * 7], r, tip, [cx, cy]], ice[lightSide ? 3 : 5]);
        for (const [q, s] of [[0.34, 24], [0.56, 19], [0.77, 11]]) {
          const len = s * clamp((g - q) * 2.6);
          if (len < 2) continue;
          const bx = cx + dx * L2 * q, by = cy + dy * L2 * q;
          for (const side of [-1, 1]) {
            const b = a + side * TAU / 7, ex = bx + Math.cos(b) * len, ey = by + Math.sin(b) * len;
            poly([[bx - dx * 5, by - dy * 5], [ex, ey], [bx, by]], ice[side < 0 ? 4 : 2]);
            poly([[bx + dx * 5, by + dy * 5], [ex, ey], [bx, by]], ice[side < 0 ? 5 : 4]);
            line(bx, by, ex, ey, 1, ice[6]);
            if (len > 14) for (const t of [0.45, 0.7]) {
              const tx = bx + (ex - bx) * t, ty = by + (ey - by) * t;
              line(tx, ty, tx + dx * 5, ty + dy * 5, 1.6, ice[5]);
            }
          }
        }
        line(cx, cy, cx + dx * L2 * 0.96, cy + dy * L2 * 0.96, 1.4, W);
      }
    });
    const hexa = (rad, rot) => { const p = []; for (let i = 0; i < 6; i++) p.push([cx + Math.cos(i * TAU / 6 + rot) * rad, cy + Math.sin(i * TAU / 6 + rot) * rad]); return p; };
    const facet = (rad, rot, base) => {
      const p = hexa(rad, rot);
      for (let i = 0; i < 6; i++) {
        const a = (i + 0.5) * TAU / 6 + rot, v = clamp(Math.round(base - (Math.cos(a) + Math.sin(a)) * 1.6), 0, 7);
        poly([[cx, cy], p[i], p[(i + 1) % 6]], ice[v]);
      }
      path([...p, p[0]], 1, ice[6]);
    };
    part(OL, 1.4, () => facet(13 + 12 * g, 0, 3));
    facet(9 + 9 * g, -TAU / 4, 4);
    facet(5 + 4 * g, 0, 5);
    ell(cx, cy, 3, 3, W);
    spark(cx, cy, 6 + Math.round(Math.sin(f * TAU / 12) * 3), W);
    if (f >= 16 && f < 42) for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 - TAU / 4, t = (f + i * 4) % 12;
      if (t < 7) spark(cx + Math.cos(a) * L2, cy + Math.sin(a) * L2, [2, 4, 6, 8, 6, 4, 2][t], ice[4], W);
    }
    for (let i = 0; i < 30; i++) {
      const t = (f + i * 4) % 24, a = i * 2.4, r = 22 + t * 1.9;
      if (t > 4 && t < 21) {
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (i % 3 === 0) { line(x - 2, y, x + 2, y, 1, ice[3]); line(x, y - 2, x, y + 2, 1, ice[3]); put(x, y, W); }
        else { put(x, y, ice[2 + (i % 3)]); put(x + 1, y, ice[4]); }
      }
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
return frost_crystal_bloom_hi;
},
function(){
const mini_electric_tuk_hi = (() => {
  // 街乗り電動三輪モビリティ　12fps・24コマ
  const S = 164, N = S * S, L = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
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
  function cylh(cy, r) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (y - cy) / r));
      return Math.max(0, Math.min(0.999, 0.12 - 0.42 * u + 0.72 * Math.sqrt(1 - u * u)));
    };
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
  const OL = C("#152c34"), W = C("#ffffff");
  const mint = ["#135c52", "#1c8270", "#2eaa90", "#52cfae", "#82e8c8", "#b4f8de", "#e2fff2"].map(C);
  const cream = ["#b09468", "#d8bc88", "#f2dcae", "#fff0cc", "#fffaea"].map(C);
  const tire = ["#141220", "#242134", "#39354e", "#56526e"].map(C);
  const chrome = ["#424a68", "#6c769a", "#9ca8c6", "#ccd6ea", "#f4f8ff"].map(C);
  const glass = ["#3a78b0", "#62a4d4", "#94ccee", "#c4e8fc", "#eefaff"].map(C);
  const leather = ["#3e1c18", "#66302a", "#8e4a38", "#b66c4c"].map(C);
  function wheel(x, y, a) {
    part(OL, 1.6, () => ell(x, y, 21, 21, ramp(tire, lit(x - 4, y - 4, 28, 28))));
    for (let k = 0; k < 24; k++) { const b = k * TAU / 24 + a; line(x + Math.cos(b) * 18, y + Math.sin(b) * 18, x + Math.cos(b) * 20, y + Math.sin(b) * 20, 1, tire[3]); }
    ell(x, y, 14.5, 14.5, ramp(chrome, lit(x - 3, y - 3, 18, 18)));
    ell(x, y, 11, 11, tire[1]);
    for (let i = 0; i < 6; i++) {
      const b = a + i * TAU / 6;
      line(x, y, x + Math.cos(b) * 12, y + Math.sin(b) * 12, 2.4, chrome[i % 3 === 0 ? 4 : 2]);
      put(x + Math.cos(b + 0.5) * 8, y + Math.sin(b + 0.5) * 8, chrome[1]);
    }
    part(OL, 1, () => ell(x, y, 5, 5, ramp(mint, lit(x, y, 6, 6))));
    put(x - 1, y - 1, W);
  }
  return f => {
    const b = f % 8 < 4 ? 0 : 1;
    ell(80, 146, 70, 5, C("#c0c8da"));
    part(OL, 1.6, () => {
      for (const x of [20, 63, 102]) tube(x + 3, 40 + b, x + 3, 98 + b, 7, mint);
      tube(114, 42 + b, 114, 62 + b, 5, chrome);
    });
    part(OL, 1.4, () => poly([[108, 45 + b], [122, 45 + b], [137, 84 + b], [108, 84 + b]], ramp(glass, (x, y) => 0.95 - (y - 45) / 62 - (x - 108) / 120)));
    line(113, 50 + b, 127, 78 + b, 3, glass[4]); line(120, 50 + b, 124, 58 + b, 1.4, W); line(110, 64 + b, 117, 78 + b, 1.4, glass[4]);
    for (const x of [30, 71]) {
      part(OL, 1.6, () => {
        rrect(x, 58 + b, 14, 32, 6, ramp(leather, cylv(x + 5, 9)));
        rrect(x, 82 + b, 28, 12, 5, ramp(leather, cylh(86 + b, 8)));
      });
      for (let y = 63; y < 80; y += 6) line(x + 3, y + b, x + 11, y + b, 1, leather[0]);
      line(x + 3, 84 + b, x + 24, 84 + b, 1, leather[3]);
    }
    part(OL, 1.8, () => {
      poly([[11, 31 + b], [20, 21 + b], [34, 17 + b], [96, 17 + b], [116, 23 + b], [133, 37 + b], [133, 46 + b], [11, 46 + b]], ramp(mint, (x, y) => 0.95 - (y - 17) / 44 - (x - 11) / 900));
      rect(11, 40 + b, 123, 6, ramp(cream, (x, y) => 0.95 - (y - 40 - b) / 10));
    });
    path([[23, 24 + b], [36, 20 + b], [94, 20 + b], [110, 24 + b]], 2, mint[6]);
    for (let x = 17; x < 132; x += 11) ell(x, 46 + b, 5, 4, (xx, y) => (y >= 46 + b ? cream[y > 48 + b ? 1 : 2] : 0));
    part(OL, 1.8, () => {
      poly([[10, 85 + b], [101, 85 + b], [108, 73 + b], [132, 79 + b], [146, 97 + b], [147, 108 + b], [140, 115 + b], [10, 115 + b]], ramp(mint, (x, y) => 0.92 - (y - 73) / 62 - (x - 10) / 1100));
    });
    line(13, 87 + b, 100, 87 + b, 2, mint[6]); line(109, 76 + b, 130, 81 + b, 2, mint[6]);
    poly([[10, 105 + b], [146, 107 + b], [140, 115 + b], [10, 115 + b]], ramp(mint, (x, y) => 0.3 - (y - 105) / 60));
    rect(12, 97 + b, 112, 5, ramp(cream, (x, y) => 0.9 - (y - 97 - b) / 9));
    line(68, 89 + b, 68, 113 + b, 1, mint[0]); line(69, 89 + b, 69, 113 + b, 1, mint[5]);
    line(74, 93 + b, 83, 93 + b, 2.4, chrome[3]); line(74, 92 + b, 83, 92 + b, 1, W);
    part(OL, 1.2, () => ell(16, 93 + b, 3.5, 7, ramp(["#8a1c2c", "#d03844", "#ff7a70"].map(C), lit(15, 90 + b, 5, 8))));
    part(OL, 1.2, () => rrect(137, 107 + b, 12, 6, 2, ramp(chrome, cylh(109 + b, 4))));
    wheel(39, 122, f * TAU / 48);
    wheel(120, 122, f * TAU / 48 + 0.5);
    part(OL, 1.4, () => {
      path(bez([17, 116], [20, 90], [58, 90], [62, 116], 30), 6, mint[2]);
      path(bez([98, 116], [101, 90], [139, 90], [143, 116], 30), 6, mint[2]);
    });
    path(bez([18, 114], [22, 90], [56, 90], [60, 114], 30), 1.4, mint[5]);
    path(bez([99, 114], [103, 90], [137, 90], [141, 114], 30), 1.4, mint[5]);
    const on = f % 12 < 8;
    part(OL, 1.4, () => ell(139, 94 + b, 6, 7.5, ramp(chrome, lit(137, 92 + b, 8, 9))));
    ell(140, 94 + b, 4, 5.5, ramp((on ? ["#ffb41e", "#ffd83c", "#fff28c", "#ffffe0"] : ["#8a6a2a", "#b89438", "#d8bc58", "#f0dc90"]).map(C), lit(139, 92 + b, 5, 6)));
    if (on) {
      for (let x = 147; x <= 154; x++) for (let y = -10; y <= 10; y++) if (Math.abs(y) < (x - 144) && (x + y) % 2 === 0) put(x, 94 + b + y, C("#ffe45a"));
    }
    for (let i = 0; i < 4; i++) {
      const t = (f * 5 + i * 30) % 120;
      line(134 - t, 147, 134 - t + 12, 147, 1.4, chrome[2]);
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
return mini_electric_tuk_hi;
},
function(){
const craft_anvil_progress_hi = (() => {
  // 鍛冶製作の進捗ゲージ　12fps・48コマ
  const S = 164, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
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
  const OL = C("#201a30"), W = C("#ffffff");
  const iron = ["#232438", "#383c56", "#545a78", "#767e9c", "#9ea8c0", "#c8d0e2", "#eef2fc"].map(C);
  const wood = ["#4a2416", "#6e3a1e", "#96562a", "#be7a3c", "#e0a258"].map(C);
  const hot = ["#a0201c", "#d8401a", "#f8701c", "#ffa224", "#ffce3c", "#fff07c", "#fffbd8"].map(C);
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
      ell(46, 140, 38, 5, C("#c0c6da"));
      part(OL, 1.8, () => {
        poly([[9, 97], [30, 91], [69, 91], [69, 105], [32, 108]], ramp(iron, (x, y) => 0.7 - (y - 91) / 42 - (x - 9) / 500));
        poly([[31, 106], [62, 106], [54, 116], [56, 124], [37, 124], [39, 116]], ramp(iron, cylv(44, 18)));
        poly([[25, 123], [68, 123], [74, 138], [19, 138]], ramp(iron, (x, y) => 0.62 - (y - 123) / 44 - (x - 19) / 260));
      });
      poly([[30, 91], [69, 91], [69, 96], [30, 96]], ramp(iron, x => 0.98 - (x - 30) / 110));
      line(11, 97, 30, 92, 1.5, iron[6]); line(31, 97, 68, 97, 1, iron[1]); line(27, 125, 66, 125, 2, iron[5]); line(21, 135, 72, 135, 1, iron[0]);
      ell(63, 93, 2.4, 1.2, iron[0]);
      for (let i = 0; i < 40; i++) put(26 + hash(i, 1) * 40, 98 + hash(i, 2) * 36, iron[i % 2 ? 1 : 4]);
    });
    const heat = since < 3 ? 6 : since < 6 ? 5 : since < 9 ? 3 : 2;
    part(hot[0], 1.4, () => rrect(39, 83, 22, 8, 2, ramp(hot, (x, y) => (heat + 1) / 7 - Math.abs(x - 49) / 40 - (y - 83) / 30)));
    const ang = -0.12 - raise * 0.95, px = 84, py = 63 + 14 * (1 - raise);
    const hx = px - Math.cos(ang) * 34, hy = py + Math.sin(ang) * 34 + 5 * (1 - raise);
    const ux = (px - hx) / Math.hypot(px - hx, py - hy), uy = (py - hy) / Math.hypot(px - hx, py - hy);
    part(OL, 1.4, () => tube(px, py, hx, hy, 8, wood));
    line(px - ux * 2, py - uy * 2, hx + ux * 10, hy + uy * 10, 1, wood[1]);
    for (let k = 2; k < 12; k += 3) line(px - ux * k + uy * 3.5, py - uy * k - ux * 3.5, px - ux * k - uy * 3.5, py - uy * k + ux * 3.5, 1.4, wood[0]);
    part(OL, 1.8, () => tube(hx + uy * 12, hy - ux * 12, hx - uy * 12, hy + ux * 12, 17, iron));
    for (const s of [-1, 1]) line(hx + uy * 7 * s + ux * 8, hy - ux * 7 * s + uy * 8, hx + uy * 7 * s - ux * 8, hy - ux * 7 * s - uy * 8, 2, iron[5]);
    if (since < 7 && f < 40) for (let i = 0; i < 18; i++) {
      const a = -0.1 - i * 0.175, r = 12 + since * 5 + (i % 4) * 4;
      const x = 49 + Math.cos(a) * r, y = 83 + Math.sin(a) * r * 0.8 + since * since * 0.45;
      if (x < 12 || y < 14) continue;
      line(x, y, x - Math.cos(a) * 7, y - Math.sin(a) * 7, 1.4, hot[since < 3 ? 3 : 1]);
      put(x, y, hot[6]); if (i % 3 === 0) { put(x + 1, y, hot[5]); put(x, y + 1, hot[4]); }
    }
    if (since < 2) spark(49, 83, 14 - since * 4, hot[4], hot[6]);
    part(OL, 1.8, () => {
      rrect(76, 100, 75, 32, 7, ramp(iron, (x, y) => 0.92 - (y - 100) / 40 - (x - 76) / 600));
    });
    line(81, 103, 146, 103, 1.4, iron[6]); line(80, 128, 147, 128, 1, iron[1]);
    rrect(81, 106, 65, 20, 3, iron[0]);
    for (let i = 0; i < 4; i++) {
      const x = 83 + i * 15.6;
      rect(x, 108, 14, 16, iron[1]);
      if (i < level) {
        const grow = i === level - 1 ? clamp((since + 1) / 3) : 1;
        rect(x, 108, 14 * grow, 16, ramp(hot, (a, c) => 0.82 - Math.abs(c - 113) / 18 + Math.sin((a + f * 3) * 0.5 + c * 0.4) * 0.08));
        line(x + 1, 110, x + 12 * grow, 110, 1, hot[6]);
      }
    }
    for (const x of [79, 148]) for (const y of [103, 129]) { ell(x, y, 2, 2, iron[2]); put(x - 1, y - 1, iron[6]); }
    if (f >= 33 && f < 45) {
      const x = 82 + (f - 33) * 6.4;
      for (let y = 108; y < 124; y++) { const xx = x - (y - 108) * 0.6; if (xx >= 82 && xx < 141) { rect(xx, y, 5, 1, W); rect(xx - 4, y, 2, 1, hot[5]); } }
    }
    if (f >= 34 && f < 46) spark(132, 82, [4, 7, 10, 12, 15, 12, 10, 12, 10, 8, 6, 3][f - 34], hot[3], W);
    if (f >= 37 && f < 45) spark(101, 86, [2, 4, 6, 8, 7, 6, 4, 2][f - 37], hot[4], W);
    for (let i = 0; i < 4; i++) {
      part(OL, 1.2, () => ell(89 + i * 16, 141, 4, 4, ramp(i < level ? hot : iron, lit(88 + i * 16, 139, 5, 5))));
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
return craft_anvil_progress_hi;
},
function(){
const treehouse_library_hi = (() => {
  // 大樹の枝の図書小屋　12fps・36コマ
  const S = 164, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }

  const scene = (() => {
  const OL = C("#2a1a24"), W = C("#ffffff");
  const bark = ["#3a2018", "#563022", "#78462c", "#9a6038", "#bc804a", "#dca666"].map(C);
  const leaf = ["#10402e", "#185a34", "#267a3a", "#3e9c42", "#62be48", "#96dc52", "#ccf078"].map(C);
  const plank = ["#8a5230", "#aa6c3c", "#c8884c", "#e2a864", "#f6c884"].map(C);
  const roof = ["#5a1a28", "#822830", "#ac3c3a", "#d25446", "#f07c5a"].map(C);
  const glow = ["#c85c14", "#f08a1c", "#ffb830", "#ffdc5c", "#fff4a8"].map(C);
  const rope = ["#8a6a3a", "#c4a060", "#ecd294"].map(C);
  function clump(x, y, r, seed) {
    part(OL, 1.6, () => {
      for (const [dx, dy, k] of [[0, 0, 1], [-0.62, 0.25, 0.62], [0.62, 0.2, 0.6], [-0.25, -0.45, 0.62], [0.36, -0.4, 0.56]]) {
        ell(x + dx * r, y + dy * r, r * k, r * k * 0.86, leaf[1]);
      }
      const n = Math.round(r * 3.2);
      for (let i = 0; i < n; i++) {
        const a = hash(i, seed) * TAU, q = Math.sqrt(hash(i, seed + 1)) * r * 1.08;
        const lx = x + Math.cos(a) * q, ly = y + Math.sin(a) * q * 0.78;
        const v = clamp(Math.floor(3.4 - (lx - x + (ly - y) * 1.7) / (r * 0.62) + (hash(i, seed + 2) - 0.5) * 1.6), 1, 6);
        ell(lx, ly, 3.4, 2.2, leaf[v]);
        put(lx - 1, ly - 1, leaf[Math.min(6, v + 1)]); put(lx + 1, ly + 1, leaf[v - 1]);
      }
    });
  }
  return f => {
    const sw = Math.round(Math.sin(f * TAU / 36) * 2.4), sw2 = Math.round(Math.sin(f * TAU / 36 + 2) * 2.4);
    clump(44 + sw, 48, 25, 3); clump(119 + sw2, 46, 25, 11); clump(82 + sw, 32, 23, 19);
    layer("tree", () => {
      ell(82, 148, 46, 5, C("#c2c8d8"));
      const barkFill = base => (x, y) => bark[clamp(Math.floor(base - (x - 82) / 9 + Math.sin(x * 0.9 + Math.sin(y * 0.13) * 3) * 0.9 + (hash(x >> 1, y >> 2) - 0.5)), 0, 5)];
      part(OL, 1.8, () => {
        line(74, 110, 27, 93, 9, ramp(bark, (x, y) => 0.75 - (y - 90) / 60));
        line(93, 115, 137, 97, 9, ramp(bark, (x, y) => 0.55 - (y - 96) / 60));
        poly([[68, 93], [98, 93], [96, 128], [116, 147], [95, 141], [83, 148], [71, 141], [50, 148], [70, 126]], barkFill(2.6));
      });
      for (const [a, b, c, d] of [[[75, 96], [71, 114], [78, 126], [68, 142]], [[89, 98], [92, 116], [85, 128], [94, 142]], [[82, 108], [80, 120], [86, 126], [82, 140]]]) {
        path(bez(a, b, c, d, 24), 1.6, bark[0]); path(bez([a[0] - 2, a[1]], [b[0] - 2, b[1]], [c[0] - 2, c[1]], [d[0] - 2, d[1]], 24), 1, bark[4]);
      }
      ell(81, 130, 3, 5, bark[0]); ell(81, 130, 1.5, 3, C("#1a0c0a"));
      part(OL, 1.8, () => {
        rect(47, 56, 70, 40, ramp(plank, (x, y) => 0.7 - (y - 56) / 150 - (x - 47) / 500 + (hash(x >> 3, y) - 0.5) * 0.1));
        rect(112, 57, 13, 39, ramp(plank, (x, y) => 0.22 - (y - 56) / 300));
      });
      for (let x = 57; x < 112; x += 10) { line(x, 57, x, 95, 1, plank[0]); line(x + 1, 57, x + 1, 95, 1, plank[4]); put(x + 3, 62 + (x % 17), plank[0]); }
      part(OL, 1.8, () => {
        poly([[34, 61], [73, 26], [95, 26], [134, 61]], ramp(roof, (x, y) => 0.7 - (x - 34) / 300 - (y - 26) / 220));
      });
      for (let y = 33; y < 60; y += 6) {
        const a = 73 - (y - 26) * 1.11, b = 95 + (y - 26) * 1.11;
        for (let x = a + 3; x < b - 2; x += 8) {
          const xx = x + ((y / 6) % 2) * 4;
          if (xx > b - 3) continue;
          path(bez([xx - 4, y], [xx - 3, y + 4], [xx + 3, y + 4], [xx + 4, y], 8), 1.4, roof[0]);
          line(xx - 2, y - 2, xx + 1, y - 2, 1, roof[4]);
        }
      }
      line(73, 28, 95, 28, 2, roof[4]); line(35, 61, 133, 61, 4, roof[1]); line(35, 60, 133, 60, 1, roof[4]);
      part(OL, 1.6, () => rrect(97, 69, 17, 27, 7, ramp(bark, (x, y) => 0.55 - (x - 97) / 50)));
      line(105, 71, 105, 95, 1, bark[1]); ell(110, 84, 1.8, 1.8, glow[3]);
      part(OL, 1.6, () => rect(29, 96, 108, 8, ramp(plank, (x, y) => (y < 99 ? 0.85 : 0.3))));
      for (let x = 37; x < 136; x += 11) line(x, 97, x, 103, 1, plank[0]);
      part(OL, 1.2, () => {
        for (const x of [33, 46, 59]) line(x, 82, x, 96, 3, plank[1]);
        line(31, 82, 62, 82, 3, plank[3]);
      });
    });
    const warm = 0.5 + 0.5 * Math.sin(f * TAU / 18);
    for (let y = -19; y <= 19; y++) for (let x = -19; x <= 19; x++) {
      const d = Math.hypot(x, y);
      if (d > 13 && d < 19 && (19 - d) / 9 * (0.5 + warm * 0.5) > (BM[((y + 32) & 3) * 4 + ((x + 32) & 3)] + 0.5) / 16) put(72 + x, 76 + y, glow[2]);
    }
    part(OL, 1.4, () => ell(72, 76, 15, 15, ramp(bark, lit(68, 72, 20, 20))));
    part(bark[0], 1, () => ell(72, 76, 11, 11, ramp(glow, (x, y) => 0.72 + warm * 0.2 - Math.hypot(x - 74, y - 73) / 34)));
    rect(63, 80, 3, 6, C("#c0444c")); rect(66, 79, 2, 7, C("#4a7ad8")); rect(68, 81, 3, 5, C("#3a9a5a")); rect(71, 82, 2, 4, C("#8a54b8"));
    poly([[77, 80], [83, 80], [82, 74], [78, 74]], glow[4]); line(80, 80, 80, 85, 1, bark[1]); line(64, 86, 82, 86, 1.4, bark[1]);
    line(72, 65, 72, 87, 1.6, bark[2]); line(61, 76, 83, 76, 1.6, bark[2]);
    const s = Math.sin(f * TAU / 36) * 5;
    part(OL, 1.2, () => {
      line(112, 104, 114 + s, 147, 2.6, rope[1]); line(130, 104, 132 + s, 147, 2.6, rope[1]);
      for (let y = 112; y <= 144; y += 8) { const q = s * (y - 104) / 43; line(112 + q, y, 132 + q, y, 4, plank[2]); }
    });
    for (let y = 112; y <= 144; y += 8) { const q = s * (y - 104) / 43; line(114 + q, y - 1, 129 + q, y - 1, 1, plank[4]); ell(113 + q, y, 2, 2, rope[2]); ell(131 + q, y, 2, 2, rope[0]); }
    clump(27 + sw2, 76, 12, 29); clump(135 + sw, 78, 12, 37);
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 7) % 36, x = [24, 140, 44, 145, 34][i] + Math.sin(t * 0.4 + i) * 4, y = [92, 94, 104, 112, 112][i] + t * 1.05;
      if (y < 148) { ell(x, y, 3, 1.8, leaf[4 + (i % 2)]); line(x - 3, y + 1, x + 3, y - 1, 1, leaf[2]); }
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
return treehouse_library_hi;
},
function(){
const frost_gauntlets_hi = (() => {
  // 氷結晶の鋼こて　12fps・36コマ
  const S = 164, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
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

  const scene = (() => {
  const OL = C("#1a1c38"), W = C("#ffffff");
  const silver = ["#333a5e", "#525c84", "#76819f", "#9ea9c4", "#c4cee2", "#e4ebf8", "#ffffff"].map(C);
  const gold = ["#8a5410", "#c08418", "#eab430", "#ffdc68", "#fff4b8"].map(C);
  const ice = ["#14508e", "#1e78c4", "#30a6ea", "#62ccfc", "#a0e8ff", "#d8fbff"].map(C);
  function spike(x0, y0, x1, y1, w) {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w;
    const mx = x0 + dx * 0.3, my = y0 + dy * 0.3;
    part(ice[0], 1.6, () => {
      poly([[x0 + nx * 0.7, y0 + ny * 0.7], [mx + nx, my + ny], [x1, y1], [mx, my]], ice[4]);
      poly([[x0 - nx * 0.7, y0 - ny * 0.7], [mx - nx, my - ny], [x1, y1], [mx, my]], ice[2]);
      poly([[x0 + nx * 0.7, y0 + ny * 0.7], [mx, my], [x0 - nx * 0.7, y0 - ny * 0.7]], ice[3]);
    });
    line(mx, my, x1, y1, 1, ice[5]);
    line(mx + nx * 0.6, my + ny * 0.6, x0 + dx * 0.8 + nx * 0.12, y0 + dy * 0.8 + ny * 0.12, 1.4, W);
    line(x0 - nx * 0.3, y0 - ny * 0.3, mx - nx * 0.5, my - ny * 0.5, 1, ice[1]);
  }
  return f => {
    layer("hand", () => {
      const plate = (cx, r, lift) => (x, y) => silver[clamp(Math.floor((cylv(cx, r)(x) + Math.exp(-(((x - cx) / r + 0.45) ** 2) * 30) * 0.3 + lift) * 6.4), 0, 6)];
      for (const [x, top, w] of [[39, 44, 17], [60, 30, 19], [83, 28, 19], [106, 40, 17]]) {
        part(OL, 1.8, () => rrect(x, top, w, 84 - top, 8, plate(x + w / 2, w * 0.6, -0.04)));
        for (let y = top + 13; y < 78; y += 12) {
          path([[x, y], [x + w / 2, y + 3], [x + w - 1, y]], 2, silver[0]);
          path([[x + 1, y + 2.5], [x + w / 2, y + 5.5], [x + w - 2, y + 2.5]], 1, silver[6]);
          ell(x + 3, y - 3, 1.2, 1.2, silver[1]); put(x + 2, y - 4, silver[6]);
        }
      }
      part(OL, 1.8, () => {
        poly([[39, 94], [18, 71], [20, 58], [32, 58], [53, 79], [53, 108]], ramp(silver, (x, y) => 1.02 - (x - 18) / 52 - (y - 58) / 180));
      });
      path([[23, 68], [34, 58]], 2.4, gold[2]); path([[32, 80], [45, 70]], 2, silver[1]); path([[22, 63], [44, 88]], 2, silver[6]);
      part(OL, 1.8, () => {
        poly([[37, 74], [126, 74], [122, 106], [110, 118], [55, 118], [40, 102]], ramp(silver, (x, y) => 0.95 - (x - 37) / 130 - (y - 74) / 130 + Math.sin((x + y) * 0.07) * 0.1));
      });
      path(bez([43, 79], [64, 74], [90, 74], [104, 78], 30), 2, silver[6]);
      path([[40, 100], [56, 114], [108, 114], [120, 104]], 2.4, gold[2]); path([[40, 99], [56, 112], [108, 112], [120, 102]], 1, gold[4]);
      part(OL, 1.8, () => poly([[52, 116], [112, 116], [126, 148], [38, 148]], ramp(silver, x => clamp(cylv(72, 52)(x)))));
      for (const y of [119, 140]) {
        const w = (y - 116) * 0.43;
        part(gold[0], 1.2, () => poly([[52 - w, y - 3], [112 + w, y - 3], [113 + w, y + 3], [51 - w, y + 3]], ramp(gold, cylv(72, 52))));
      }
      for (const x of [60, 82, 104]) { part(OL, 1, () => ell(x, 130, 4.5, 4.5, ramp(silver, lit(x, 130, 5, 5)))); put(x - 1, 128, W); }
    });
    spike(48, 79, 37, 53, 8);
    spike(69, 76, 63, 44, 9);
    spike(93, 76, 99, 44, 9);
    spike(113, 79, 130, 53, 8);
    part(gold[0], 1.4, () => poly([[81, 75], [101, 95], [81, 116], [61, 95]], ramp(gold, lit(76, 90, 24, 24))));
    part(ice[0], 1.2, () => {
      poly([[81, 80], [95, 95], [81, 95]], ice[3]); poly([[81, 95], [95, 95], [81, 110]], ice[1]);
      poly([[81, 95], [81, 110], [67, 95]], ice[2]); poly([[81, 80], [81, 95], [67, 95]], ice[4]);
    });
    line(72, 93, 79, 85, 2, W); put(87, 100, ice[5]);
    const pulse = f % 18;
    if (pulse < 8) spark(f < 18 ? 64 : 98, 47, [2, 4, 7, 11, 9, 6, 4, 2][pulse], ice[3], W);
    spark(75, 88, (f + 6) % 18 < 7 ? 3 + (f % 3) : 1, W);
    const tips = [[47, 40], [69, 26], [92, 24], [115, 36], [23, 56]];
    for (let i = 0; i < 28; i++) {
      const t = (f + i * 2) % 18, p = tips[i % 5];
      const x = p[0] + Math.sin(t * 0.5 + i) * 4 + (hash(i, 2) - 0.6) * t * 2.6, y = p[1] - 2 - t * 0.95 + Math.max(0, t - 12) * 0.6;
      if (x < 12 || y < 10) continue;
      if (t < 10 && i % 4 === 0) { line(x - 3, y, x + 3, y, 1, ice[2]); line(x - 2, y - 3, x + 2, y + 3, 1, ice[3]); line(x + 2, y - 3, x - 2, y + 3, 1, ice[3]); put(x, y, W); }
      else { put(x, y, ice[2 + (i % 3)]); put(x + 1, y, ice[3]); if (t < 7) { put(x, y + 1, ice[4]); put(x + 1, y + 1, ice[2]); } }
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
return frost_gauntlets_hi;
},
function(){
const crystal_geode_slice_hi = (() => {
  // 瑪瑙の輪切り晶洞石　12fps・36コマ
  const S = 164, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }

  const scene = (() => {
  const OL = C("#2a1620"), W = C("#ffffff");
  const rind = ["#3a1e20", "#58302a", "#7a4634", "#9c6042", "#bc8056", "#d8a676"].map(C);
  const agate = ["#1c2a6c", "#2c46a0", "#4270c8", "#649ce4", "#92c4f6", "#c0e0fc", "#e2f0fc", "#fbfdff"].map(C);
  const vio = ["#141238", "#221e56", "#352e78", "#4e44a0", "#7268c4"].map(C);
  const rad = a => 1 + 0.07 * Math.sin(3 * a + 1) + 0.035 * Math.sin(7 * a) + 0.02 * Math.sin(13 * a);
  return f => {
    layer("slice", () => {
      ell(88, 148, 56, 6, C("#c4c2d4"));
      const q = (x, y, cx, cy) => { const a = Math.atan2(y - cy, x - cx); return Math.hypot((x - cx) / 66, (y - cy) / 60) / rad(a); };
      part(OL, 1.8, () => {
        for (let y = 8; y < 156; y++) for (let x = 6; x < 158; x++) {
          if (q(x, y, 85, 86) <= 1) put(x, y, rind[clamp(Math.floor(1.6 - (y - 86) / 50 + (hash(x >> 2, y >> 2) - 0.5) * 2), 0, 3)]);
        }
        for (let y = 8; y < 156; y++) for (let x = 6; x < 158; x++) {
          const a = Math.atan2(y - 80, x - 80), v = q(x, y, 80, 80);
          if (v > 1) continue;
          const w = v + Math.sin(a * 5 + v * 9) * 0.02 + Math.sin(a * 17) * 0.006 + (hash(x >> 1, y >> 1) - 0.5) * 0.012;
          const lit2 = (80 - x + 80 - y) / 150;
          let c;
          if (w > 0.87) c = rind[clamp(Math.floor(2.8 + lit2 * 3 + (hash(x >> 1, y >> 1) - 0.5) * 3.2), 0, 5)];
          else if (w > 0.845) c = rind[0];
          else if (w > 0.8) c = agate[7];
          else if (w > 0.775) c = agate[5];
          else if (w > 0.72) c = agate[w > 0.745 ? 2 : 3];
          else if (w > 0.685) c = agate[1];
          else if (w > 0.63) c = agate[w > 0.66 ? 4 : 5];
          else if (w > 0.6) c = agate[7];
          else if (w > 0.555) c = agate[3];
          else if (w > 0.52) c = agate[6];
          else if (w > 0.47) c = agate[w > 0.495 ? 2 : 1];
          else if (w > 0.445) c = agate[7];
          else c = vio[clamp(Math.floor(1.4 + lit2 * -3 + (hash(x >> 3, y >> 3) - 0.5) * 2.6 + (w > 0.4 ? 1 : 0)), 0, 4)];
          put(x, y, c);
        }
      });
      const crystals = [[59, 72, 10, 22, 4], [74, 62, 9, 20, 2], [97, 71, 11, 19, 5], [68, 94, 9, 16, 2], [90, 97, 11, 21, 4], [56, 87, 7, 13, 5], [103, 90, 8, 14, 3], [80, 80, 12, 19, 5], [86, 62, 6, 11, 3], [78, 102, 6, 10, 3], [66, 80, 6, 11, 4]];
      for (const [x, y, w, h, v] of crystals) {
        part(vio[0], 1.2, () => {
          poly([[x, y - h / 2], [x - w / 2, y - h / 6], [x - w / 2 + 1, y + h / 2], [x, y + h / 2 - 1]], agate[v]);
          poly([[x, y - h / 2], [x + w / 2, y - h / 6], [x + w / 2 - 1, y + h / 2], [x, y + h / 2 - 1]], agate[v - 2]);
          poly([[x, y - h / 2], [x + w / 2, y - h / 6], [x, y - h / 10], [x - w / 2, y - h / 6]], agate[v + 2]);
        });
        line(x, y - h / 10, x, y + h / 2 - 2, 1, agate[v + 1]);
        line(x - w / 2 + 2, y - h / 8, x - w / 2 + 2, y + h / 4, 1, W);
      }
      path(bez([23, 60], [26, 40], [40, 26], [60, 19], 24), 2, rind[5]);
      path(bez([33, 62], [36, 48], [47, 37], [62, 31], 20), 1.6, agate[7]);
    });
    const tw = [[59, 63], [97, 64], [80, 72], [90, 88], [69, 89], [103, 85], [56, 83], [74, 55], [34, 78], [122, 58], [108, 118], [46, 112]];
    for (let i = 0; i < tw.length; i++) {
      const t = (f + (i % 3) * 12 + i) % 36;
      if (t < 9) spark(tw[i][0], tw[i][1], [3, 5, 7, 10, 10, 8, 6, 4, 2][t], i < 8 ? agate[5] : agate[6], W);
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
return crystal_geode_slice_hi;
},
function(){
const glassblower_pipe_hi = (() => {
  // ガラス職人の吹き竿　12fps・36コマ
  const S = 168, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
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
  const OL = C("#221a2e"), W = C("#ffffff");
  const steel = ["#2f3652", "#4e5878", "#76829e", "#a4aec6", "#d0d8ea", "#ffffff"].map(C);
  const wood = ["#4a2414", "#72391c", "#9c5628", "#c47a3a", "#e6a45c"].map(C);
  const hot = ["#6a0c18", "#98161c", "#c82a1c", "#ee4e1a", "#ff7a1c", "#ffa624", "#ffcc34", "#ffe660", "#fff6a8", "#fffdf0"].map(C);
  return f => {
    const pulse = (1 - Math.cos(f * TAU / 36)) / 2, r = 28 + pulse * 8, cx = 108, cy = 56;
    ell(52, 148, 42, 4, C("#c6ccdc"));
    for (let y = -52; y <= 52; y++) for (let x = -52; x <= 52; x++) {
      const d = Math.hypot(x, y);
      if (d > r + 2 && d < r + 12 && (r + 12 - d) / 12 * (0.5 + pulse * 0.4) > (BM[((y + 64) & 3) * 4 + ((x + 64) & 3)] + 0.5) / 16) put(cx + x, cy + y, d < r + 6 ? hot[5] : hot[4]);
    }
    part(OL, 1.6, () => tube(20, 144, 92, 72, 12, steel));
    part(OL, 1.6, () => tube(34, 130, 62, 102, 18, wood));
    for (let i = 0; i < 7; i++) {
      const t = ((i + f / 6) % 7) / 7, x = 34 + t * 28, y = 130 - t * 28;
      line(x - 5.5, y - 5.5, x + 5.5, y + 5.5, 1.4, wood[0]); line(x - 3.5, y - 5.5, x + 5.5, y + 3.5, 1, wood[4]);
    }
    part(OL, 1.4, () => { tube(31, 133, 35, 129, 20, steel); tube(61, 103, 65, 99, 20, steel); });
    part(OL, 1.6, () => tube(13, 151, 23, 141, 16, steel));
    ell(13, 151, 3.4, 3.4, steel[0]); put(12, 149, steel[4]);
    part(OL, 1.6, () => tube(84, 80, 94, 70, 20, steel));
    line(72, 89, 82, 79, 1, W);
    part(hot[0], 1.8, () => {
      for (let y = -38; y <= 38; y++) for (let x = -38; x <= 38; x++) {
        const d = Math.hypot(x, y) / r;
        if (d > 1) continue;
        const a = Math.atan2(y, x), swirl = Math.sin(a * 2 + d * 6 - f * TAU / 18), fine = Math.sin(a * 5 - d * 9 + f * TAU / 12);
        const v = Math.hypot(x + r * 0.22, y + r * 0.26) / r + swirl * 0.11 + fine * 0.03;
        put(cx + x, cy + y, ramp(hot, () => clamp(1.1 - v * 0.82 + (x > r * 0.45 && y > r * 0.3 && d > 0.84 ? 0.3 : 0)))(cx + x, cy + y));
      }
    });
    part(hot[0], 1.2, () => tube(86, 78, 94, 70, 14, steel));
    line(92, 70, 96, 68, 2, hot[5]);
    path(bez([cx - r * 0.68, cy - r * 0.08], [cx - r * 0.66, cy - r * 0.44], [cx - r * 0.44, cy - r * 0.66], [cx - r * 0.08, cy - r * 0.7], 20), 3.5, W);
    ell(cx - r * 0.66, cy + r * 0.2, 2.4, 2.4, hot[9]);
    path(bez([cx + r * 0.3, cy + r * 0.74], [cx + r * 0.56, cy + r * 0.62], [cx + r * 0.7, cy + r * 0.44], [cx + r * 0.76, cy + r * 0.22], 12), 1.4, hot[8]);
    for (let i = 0; i < 16; i++) {
      const t = (f + i * 5) % 18, x = cx - 40 + hash(i, 4) * 82 + Math.sin(t * 0.4 + i) * 4, y = cy + 10 - t * 2.3 - hash(i, 5) * 20;
      if (y > 12 && x < 152 && Math.hypot(x - cx, y - cy) > r + 5) {
        if (i % 4 === 0) spark(x, y, t < 7 ? 3 : 1, hot[5], hot[8]);
        else { put(x, y, hot[t < 7 ? 6 : 3]); put(x, y + 1, hot[t < 7 ? 5 : 2]); put(x + 1, y, hot[4]); }
      }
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
return glassblower_pipe_hi;
}
]);
