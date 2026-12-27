window.pixelBatch("6131-mono",[
function(){
const soil_layers_jar_mono = (() => {
  // 土の粒の沈降びん　12fps・48コマ
  const S = 156, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const TAU = Math.PI * 2;
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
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
  return f => {
    layer("jar", () => {
      part(INK, 3.5, () => { rrect(34, 32, 88, 110, 14, PAPER); });
      for (let x = 37; x <= 118; x++) {
        const a = 84 + Math.round(Math.sin(x * 0.17) * 2.5), b = 102 + Math.round(Math.sin(x * 0.11 + 2) * 2.5);
        for (let y = a; y < b; y++) put(x, y, hash(x >> 1, y >> 1) < 0.1 ? PAPER : tone(x > 104 ? 0.08 : 0.2)(x, y));
        for (let y = b; y < 118; y++) put(x, y, hash(x, y) < (x > 104 ? 0.4 : 0.14) ? INK : PAPER);
        rect(x, a, 1, 2, INK); rect(x, b, 1, 2, INK); rect(x, 118, 1, 21, tone(0.3));
      }
      const st = [[43, 132, 7], [58, 134, 6], [73, 130, 9], [91, 134, 7], [107, 130, 8], [50, 122, 5], [62, 121, 4], [86, 121, 6], [99, 123, 4], [115, 138, 4], [116, 121, 4]];
      st.forEach(([x, y, r]) => part(INK, 2, () => ell(x, y, r, r - 1, tone(lit(x, y, r + 1, r)))));
      part(INK, 3, () => { rrect(42, 15, 72, 18, 4, tone(cylv(70, 46))); rect(42, 28, 72, 5, tone(0.3)); });
      for (let x = 48; x < 112; x += 7) line(x, 18, x, 27, 2, INK);
    });
    for (let x = 37; x <= 118; x++) {
      const y = 46 + Math.round(Math.sin(x * 0.18 + f * TAU / 16) * 1.5);
      put(x, y, INK); put(x, y + 1, INK);
    }
    const calm = 1 - ease(seg(f, 30, 44)) * 0.6 * (1 - seg(f, 44, 48));
    for (let i = 0; i < 60; i++) {
      const y = 50 + ((hash(i, 3) * 32 + f * 32 * (1 + (i % 2)) / 48) % 32);
      const x = 42 + hash(i, 7) * 72 + Math.sin(f * TAU / 24 + i) * 5 * calm;
      if (hash(i, 11) > calm + 0.05) continue;
      if (i % 5 === 0) { ell(x, y, 2, 2, INK); put(x, y - 1, PAPER); }
      else { put(x, y, INK); put(x + 1, y, INK); if (i % 2) put(x, y + 1, INK); }
    }
    line(42, 52, 42, 108, 3, PAPER); line(42, 114, 42, 120, 3, PAPER); line(48, 38, 66, 38, 2, tone(0.5));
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
return soil_layers_jar_mono;
},
function(){
const document_camera_mono = (() => {
  // 書画カメラスタンド　12fps・36コマ
  const S = 160, N = S * S, L = 36;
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
  return f => {
    layer("desk", () => {
      part(INK, 3, () => { poly([[60, 108], [138, 108], [147, 140], [50, 140]], PAPER); });
      ell(116, 119, 7, 4, INK); ell(116, 119, 5, 2.5, PAPER);
      line(68, 133, 82, 118, 2, INK); line(82, 118, 96, 133, 2, INK); line(68, 133, 96, 133, 2, INK);
      line(78, 133, 78, 126, 2, INK); line(84, 133, 84, 126, 2, INK); line(78, 126, 84, 126, 2, INK);
      for (let i = 0; i < 3; i++) line(104, 126 + i * 4, 134 - i * 6, 126 + i * 4, 1, INK);
    });
    for (let i = 0; i <= 8; i++) {
      const x1 = 66 + i * 9.5, x0 = 97 + i * 2.6;
      for (let t = 0; t <= 60; t++) {
        if ((t + i * 3 - f * 2 + 72) % 12 >= (i === 0 || i === 8 ? 7 : 3)) continue;
        const q = t / 60;
        put(x0 + (x1 - x0) * q, 62 + (114 - 62) * q, INK);
      }
    }
    const sy = 72 + (f % 18) * 2;
    const half = (sy - 62) / 52;
    for (let x = Math.round(97 - 31 * half); x <= 118 + 24 * half; x += 3) put(x, sy, INK);
    layer("arm", () => {
      part(INK, 3, () => { rrect(10, 116, 42, 26, 6, tone((x, y) => 1.05 - (y - 116) / 34)); });
      line(14, 135, 48, 135, 2, INK);
      ell(22, 126, 4, 4, INK); ell(36, 126, 3, 3, INK); ell(36, 126, 1.5, 1.5, PAPER);
      const neck = bez([30, 116], [12, 60], [32, 6], [90, 28], 60);
      part(INK, 3, () => { path(neck, 10, PAPER); });
      for (let i = 3; i < 58; i += 4) {
        const [a, b] = neck[i - 1], [c, d] = neck[i + 1], l = Math.hypot(c - a, d - b) || 1;
        const nx = -(d - b) / l * 4.6, ny = (c - a) / l * 4.6;
        line(neck[i][0] - nx, neck[i][1] - ny, neck[i][0] + nx, neck[i][1] + ny, 3, INK);
      }
      part(INK, 3, () => {
        rrect(78, 19, 56, 32, 9, tone((x, y) => 1.15 - (y - 19) / 48 - (x - 78) / 180));
        rect(90, 51, 32, 7, tone(0.35));
      });
      line(84, 24, 126, 24, 2, PAPER); line(80, 42, 132, 42, 2, INK);
      for (let x = 86; x < 102; x += 4) line(x, 31, x, 37, 2, INK);
    });
    part(INK, 2, () => { ell(106, 60, 15, 6, tone(0.45)); });
    ell(106, 61, 10, 3.5, INK);
    const a = f * TAU / 36;
    spark(106 + Math.cos(a) * 12, 60 + Math.sin(a) * 4, 6, INK, PAPER);
    ell(122, 33, 3, 3, INK); if (f % 36 < 18) ell(122, 33, 1.2, 1.2, PAPER);
    if (f >= 20 && f < 30) spark(136, 18, 5 + (f % 3) * 2, INK, PAPER);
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
return document_camera_mono;
},
function(){
const tactile_map_board_mono = (() => {
  // 触れる点字案内板　12fps・48コマ
  const S = 156, N = S * S, L = 48;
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
  const route = [[34, 88], [52, 88], [58, 68], [84, 68], [84, 47], [112, 47], [112, 74], [124, 88]];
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
      part(INK, 3, () => {
        for (const x of [42, 100]) { rect(x, 108, 14, 28, tone(cylv(x + 5, 9))); rrect(x - 11, 133, 36, 9, 3, tone(0.3)); }
      });
      part(INK, 3.5, () => {
        poly([[31, 23], [125, 23], [144, 104], [12, 104]], tone(0.66));
        poly([[12, 104], [144, 104], [144, 114], [12, 114]], tone(0.3));
      });
      poly([[36, 30], [120, 30], [135, 98], [21, 98]], PAPER);
      path([[36, 30], [120, 30], [135, 98], [21, 98], [36, 30]], 2, INK);
      const blocks = [[40, 35, 28, 15, 0], [36, 56, 16, 20, 1], [62, 76, 28, 15, 0], [92, 56, 12, 20, 2], [94, 34, 16, 7, 3], [118, 53, 8, 14, 1], [94, 82, 20, 9, 3], [27, 94, 20, 3, 2]];
      for (const [x, y, w, h, k] of blocks) {
        rect(x + 4, y + 4, w, h, INK);
        rect(x, y, w, h, k === 0 ? tone(0.82) : k === 1 ? ((a, b) => ((a * 7 + b * 3) % 11 < 3 ? INK : PAPER)) : k === 2 ? tone(0.55) : ((a, b) => (b % 4 < 2 ? INK : PAPER)));
        path([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], 2, INK);
      }
      path(route, 8, INK); path(route, 4, PAPER);
      for (const [x, y] of [[75, 38], [81, 38], [75, 44], [70, 57], [76, 57], [118, 36], [118, 42], [124, 36], [40, 80], [46, 80], [40, 86]]) { ell(x + 1, y + 1, 2, 2, INK); put(x, y, PAPER); }
      for (const x of [18, 138]) { ell(x, 109, 2.5, 2.5, PAPER); }
    });
    for (let i = 9; i >= 1; i--) { const p = at(f * total / 48 - i * 4.5); ell(p[0], p[1], i < 4 ? 2 : 1, i < 4 ? 2 : 1, INK); }
    const p = at(f * total / 48);
    part(INK, 3, () => ell(p[0], p[1], 6, 6, PAPER));
    ell(p[0], p[1], 2, 2, INK);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + f * TAU / 48, r0 = 11, r1 = 14 + (f % 4 < 2 ? 2 : 0);
      line(p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0, p[0] + Math.cos(a) * r1, p[1] + Math.sin(a) * r1, 2, INK);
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
return tactile_map_board_mono;
},
function(){
const lantern_river_night_mono = (() => {
  // 灯籠流しの川夜景　12fps・48コマ
  const S = 156, N = S * S, L = 48;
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
  const inside = (x, y) => {
    const dx = Math.max(28 - x, x - 127, 0), dy = Math.max(30 - y, y - 125, 0);
    return dx * dx + dy * dy <= 256;
  };
  const clip = c => (x, y) => (inside(x, y) ? (typeof c === "function" ? c(x, y) : c) : 0);
  function lantern(x, y, w, h, f, i) {
    const bob = Math.round(Math.sin(f * TAU / 24 + i) * 1.6), lx = Math.round(x - w / 2), ty = y - h + bob;
    for (let yy = -5; yy < h + 7; yy++) for (let xx = -8; xx < w + 8; xx++) {
      const d = Math.hypot((xx - w / 2) / (w / 2 + 8), (yy - h / 2) / (h / 2 + 7));
      const v = (1 - d) * 0.85;
      if (d < 1 && v > (BM[((ty + yy) & 3) * 4 + ((lx + xx) & 3)] + 0.5) / 16 && inside(lx + xx, ty + yy)) put(lx + xx, ty + yy, PAPER);
    }
    for (let k = 0; k < h; k += 3) {
      const ww = Math.max(2, w - k * 1.3 + Math.sin(f * TAU / 12 + k + i) * 3);
      rect(x - ww / 2, y + bob + 5 + k, ww, 1, clip(PAPER));
    }
    rect(lx - 2, ty - 2, w + 4, h + 4, clip(INK));
    rect(lx, ty, w, h, clip(PAPER));
    rect(lx + w - Math.ceil(w / 4), ty, Math.ceil(w / 4), h, clip(tone(0.7)));
    if (w > 10) { rect(lx + (w >> 1), ty, 1, h, clip(INK)); rect(lx, ty + (h >> 1), w, 1, clip(INK)); }
    ell(x, y - h * 0.45 + bob, w * 0.14, h * 0.2, clip(tone(0.35)));
    rect(lx - 3, y + bob, w + 6, 4, clip(INK));
    rect(lx - 2, ty - 3, w + 4, 2, clip(INK));
  }
  return f => {
    layer("bg", () => {
      part(INK, 4, () => {
        for (let y = 12; y <= 143; y++) for (let x = 10; x <= 145; x++) {
          if (!inside(x, y)) continue;
          let c = y < 34 ? INK : y < 62 ? tone((y - 34) / 90)(x, y) : INK;
          const hill = 58 - Math.round(11 * Math.sin(x * 0.056 + 1) + 4 * Math.sin(x * 0.17));
          if (y >= hill) c = INK;
          if (y === hill) c = PAPER;
          if (y >= 68) c = INK;
          if (y === 68 || y === 69) c = PAPER;
          put(x, y, c);
        }
      });
      ell(116, 29, 10, 10, PAPER); ell(121, 26, 8, 8, INK);
      for (let i = 0; i < 34; i++) {
        const x = 18 + Math.floor(hash(i, 1) * 118), y = 17 + Math.floor(hash(i, 2) * 25);
        if (Math.hypot(x - 116, y - 29) > 14 && inside(x, y)) { put(x, y, PAPER); if (i % 7 === 0) spark(x, y, 2, PAPER); }
      }
    });
    for (let i = 0; i < 40; i++) {
      const x = 12 + ((hash(i, 5) * 132 + f * 132 / 48) % 132), y = 73 + Math.floor(hash(i, 6) * 66);
      rect(x, y, 5 + (i % 4) * 2, 1, clip(PAPER));
    }
    const s = f * 66 / 48;
    for (let k = -1; k < 2; k++) {
      lantern(18 + ((30 + s) % 66) + k * 66, 79, 9, 11, f, 1);
      lantern(18 + ((62 + s) % 66) + k * 66, 98, 15, 17, f, 3);
    }
    lantern(12 + ((26 + f * 132 / 48) % 132), 125, 24, 25, f, 5);
    lantern(12 + ((92 + f * 132 / 48) % 132), 125, 24, 25, f, 8);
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
return lantern_river_night_mono;
},
function(){
const geyser_vent_tile_mono = (() => {
  // 湯気の噴出岩床　12fps・48コマ
  const S = 164, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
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
  return f0 => {
    const f = (f0 + 20) % 48;
    layer("rock", () => {
      const face = (pts, v) => { poly(pts, tone(v)); path([...pts, pts[0]], 2, INK); };
      part(INK, 3.5, () => {
        face([[14, 116], [30, 100], [52, 95], [70, 104], [88, 104], [106, 93], [128, 101], [142, 118], [136, 136], [104, 143], [50, 143], [22, 135]], 0.66);
        face([[14, 116], [30, 100], [52, 95], [70, 104], [58, 116], [32, 120]], 0.92);
        face([[88, 104], [106, 93], [128, 101], [122, 115], [100, 115]], 0.88);
        face([[32, 120], [58, 116], [70, 128], [50, 143], [22, 135]], 0.42);
        face([[122, 115], [142, 118], [136, 136], [104, 143], [99, 127]], 0.36);
        face([[50, 143], [70, 128], [99, 127], [104, 143]], 0.2);
      });
      for (let i = 0; i < 260; i++) {
        const x = 18 + Math.floor(hash(i, 1) * 120), y = 98 + Math.floor(hash(i, 2) * 40);
        if (cur[(y + 4) * S + x + 4] === PAPER) { put(x, y, INK); if (i % 3 === 0) put(x + 1, y, INK); }
      }
      path([[62, 104], [78, 109], [94, 103]], 8, INK); path([[78, 109], [71, 119], [80, 130], [76, 138]], 4, INK); path([[94, 103], [104, 112], [101, 120]], 2, INK);
      path([[64, 101], [76, 105]], 2, PAPER);
      for (const [x, y] of [[40, 108], [52, 130], [112, 128], [122, 107], [86, 137]]) { part(INK, 2, () => ell(x, y, 5, 3, tone(lit(x, y, 7, 5)))); }
    });
    const grow = ease(seg(f, 6, 18)) * (1 - ease(seg(f, 32, 45)));
    const H = 14 + grow * 68;
    part(INK, 2.5, () => {
      const n = 4 + Math.floor(grow * 10);
      for (let i = 0; i < n; i++) {
        const q = i / Math.max(1, n - 1), t = (f * 1.6 + i * 5) % 6;
        const y = 102 - q * H + Math.sin(f * 0.8 + i * 2) * 2;
        const x = 78 + Math.sin(i * 2.3 + f * 0.55) * (2 + q * 7);
        const r = 5 + q * (4 + grow * 8) + (t < 3 ? 1.2 : 0);
        ell(x, y, r, r * 0.85, tone(x - 78 > 3 ? 0.68 : 0.85)); ell(x - r * 0.18, y - r * 0.18, r * 0.72, r * 0.6, PAPER);
      }
      if (grow > 0.55) {
        const y = 102 - H;
        for (const [dx, dy, r] of [[-20, 6, 11], [21, 4, 13], [0, -2, 16], [-9, -7, 11], [12, -7, 9]]) {
          ell(78 + dx * grow, y + dy, r * grow, r * grow * 0.8, tone(dx > 0 ? 0.72 : 0.9)); ell(76 + dx * grow, y + dy - 2, r * grow * 0.66, r * grow * 0.5, PAPER);
        }
      }
    });
    if (grow > 0.3) for (let i = 0; i < 4; i++) {
      const y = 98 - ((f * 5 + i * 19) % Math.max(10, H)), x = 72 + i * 4 + Math.sin(y * 0.1) * 3;
      line(x, y, x + 1, y - 7, 1, INK);
    }
    if (f >= 14 && f < 38) for (let i = 0; i < 18; i++) {
      const t = (f - 14 - (i % 5) * 1.6) / 18;
      if (t < 0 || t > 1) continue;
      const dir = i % 2 ? 1 : -1, x = 78 + dir * (14 + hash(i, 1) * 44) * t;
      const y = 102 - H * 0.85 - 44 * t * (1 - t) + t * t * (44 + hash(i, 2) * 30);
      ell(x, y, 1.6, 1.6, INK); line(x, y, x - dir * 2, y - 3, 1, INK);
    }
    part(INK, 2.5, () => { poly([[54, 106], [66, 103], [76, 110], [62, 115]], tone(0.85)); poly([[84, 110], [95, 104], [107, 108], [97, 116]], tone(0.6)); });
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
return geyser_vent_tile_mono;
},
function(){
const rain_poncho_duck_mono = (() => {
  // 黄色い雨ガッパポンチョ　12fps・36コマ
  const S = 160, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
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
  return f => {
    layer("poncho", () => {
      part(INK, 3.5, () => {
        poly([[52, 66], [104, 66], [124, 88], [144, 126], [126, 140], [104, 131], [78, 141], [52, 131], [30, 140], [12, 126], [32, 88]], PAPER);
      });
      poly([[104, 66], [124, 88], [144, 126], [126, 140], [112, 104]], tone(0.6));
      poly([[52, 131], [78, 141], [104, 131], [96, 124], [78, 134], [60, 124]], tone(0.75));
      path([[52, 98], [36, 134]], 3, INK); path([[55, 100], [42, 130]], 1, INK); path([[104, 98], [114, 133]], 3, INK); path([[107, 100], [120, 128]], 1, INK);
      path([[64, 110], [58, 130]], 2, INK); path([[93, 94], [96, 130]], 2, INK);
      line(78, 80, 78, 138, 2, INK); line(84, 80, 84, 137, 1, INK);
      for (let y = 92; y < 132; y += 16) { part(INK, 2, () => ell(73, y, 3.5, 3.5, tone(lit(73, y, 5, 5)))); }
      part(INK, 2.5, () => { poly([[96, 108], [116, 106], [118, 114], [98, 117]], PAPER); });
      part(INK, 3.5, () => {
        ell(78, 45, 38, 34, PAPER);
        ell(101, 52, 12, 22, tone(0.62));
      });
      path(bez([48, 46], [48, 24], [62, 16], [76, 15], 20), 2, tone(0.4));
      part(INK, 3, () => { ell(78, 58, 20, 18, tone(0.34)); });
      ell(78, 62, 16, 13, (x, y) => ((x + y) % 3 === 0 || (x - y + 300) % 3 === 0 ? INK : tone(0.3)(x, y)));
      part(INK, 3, () => { ell(78, 39, 19, 8, tone(lit(70, 34, 24, 13))); });
      path(bez([60, 40], [70, 45], [86, 45], [96, 40], 14), 2, INK);
      ell(73, 36, 1.5, 1.5, INK); ell(83, 36, 1.5, 1.5, INK);
      for (const x of [60, 96]) { part(INK, 1.5, () => ell(x, 27, 4.5, 5.5, INK)); ell(x - 1.5, 25, 1.5, 1.5, PAPER); }
      path(bez([54, 68], [66, 82], [90, 82], [102, 68], 20), 3, INK);
    });
    const drops = [[[58, 22], [36, 48]], [[104, 24], [118, 60]], [[44, 78], [22, 122]], [[112, 80], [134, 122]], [[92, 72], [100, 122]]];
    const drop = (x, y, r) => {
      part(INK, 2, () => { ell(x, y, r, r, tone(0.45)); poly([[x - r, y], [x, y - r * 2.4], [x + r, y]], tone(0.45)); });
      put(x - 1, y - 1, PAPER); put(x - 2, y, PAPER); put(x - 1, y, PAPER);
    };
    drops.forEach(([a, b], i) => {
      const t = (f + i * 7) % 36;
      if (t < 7) drop(a[0], Math.max(12, a[1] - (7 - t) * 2), 3);
      else if (t < 27) {
        const q = (t - 7) / 20;
        drop(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q * q, 4);
      } else if (t < 33) {
        const r = (t - 26) * 1.5;
        for (const [dx, dy] of [[-1, -0.8], [1, -0.8], [0, -1.4], [-1.3, 0.1], [1.3, 0.1]]) {
          line(b[0] + dx * r * 0.7, b[1] + dy * r * 0.7, b[0] + dx * r, b[1] + dy * r, 2, INK);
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
return rain_poncho_duck_mono;
},
function(){
const black_sesame_latte_mono = (() => {
  // 黒ごまラテのマグ　12fps・48コマ
  const S = 156, N = S * S, L = 48;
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
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }

  const scene = (() => {
  return f => {
    layer("mug", () => {
      part(INK, 3.5, () => {
        const h = bez([112, 80], [150, 74], [150, 120], [110, 118], 40);
        path(h, 12, PAPER);
        path(h.map(p => [p[0] - 1, p[1] + 3]), 4, tone(0.5));
      });
      part(INK, 3.5, () => {
        for (let y = 72; y <= 142; y++) {
          const s = y < 120 ? 50 - (y - 72) * 0.1 : 45 * Math.sqrt(Math.max(0, 1 - ((y - 120) / 23) ** 2));
          for (let x = Math.round(68 - s); x <= Math.round(68 + s); x++) {
            const u = (x - 68) / 50;
            put(x, y, tone(u < -0.78 ? 0.8 : u < -0.5 ? 1 : 0.95 - (u + 0.5) * 0.55)(x, y));
          }
        }
        ell(68, 72, 50, 18, PAPER);
      });
      for (let i = 0; i < 5; i++) {
        const [x, y, r] = [[68, 110, 10], [53, 98, 5], [63, 92, 5], [76, 93, 5], [85, 100, 5]][i];
        ell(x, y, r, i ? r + 1 : r - 1, INK); ell(x, y, r - 2, i ? r - 1 : r - 3, PAPER);
      }
      path(bez([20, 84], [50, 102], [88, 102], [116, 84], 30), 2, INK);
      part(INK, 3, () => { ell(68, 72, 43, 13, tone(0.42)); });
      path(bez([28, 76], [48, 89], [90, 89], [108, 76], 30), 3, tone(0.6));
    });
    const a0 = f * TAU / 48;
    for (let i = 0; i < 150; i++) {
      const s = i / 150, a = a0 + s * 10, r = 3 + s * 31;
      const x = 68 + Math.cos(a) * r, y = 72 + Math.sin(a) * r * 0.28;
      if (i < 95) ell(x, y, 2.4 - s, 1.4 - s * 0.6, PAPER); else put(x, y, PAPER);
      put(68 - Math.cos(a) * r, 72 - Math.sin(a) * r * 0.28, i % 3 ? PAPER : INK);
    }
    for (let i = 0; i < 16; i++) {
      const a = a0 + i * 2.4, r = 6 + (i % 6) * 5.4;
      const x = 68 + Math.cos(a) * r, y = 72 + Math.sin(a) * r * 0.28;
      ell(x, y, 2, 1, INK); put(x - 1, y - 1, PAPER);
    }
    for (let i = 0; i < 3; i++) {
      const x0 = 48 + i * 20, top = 12 + (i === 1 ? 0 : 10);
      for (let y = 52; y >= top; y--) {
        const k = (y + f * 2 + i * 11) % 32;
        if (k > 22) continue;
        const x = x0 + Math.sin(y * 0.17 + f * TAU / 24 + i * 2) * 6;
        const w = k < 3 || k > 19 ? 1 : 3;
        line(x, y, x, y, w, INK);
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
return black_sesame_latte_mono;
},
function(){
const magnetic_drawing_pen_mono = (() => {
  // 砂鉄のお絵かき顔盤　12fps・60コマ
  const S = 160, N = S * S, L = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const TAU = Math.PI * 2;
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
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
  const strokes = [
    [2, 11, bez([42, 62], [50, 46], [62, 48], [69, 58], 30)],
    [13, 22, bez([87, 58], [94, 48], [106, 46], [114, 62], 30)],
    [24, 35, bez([76, 94], [62, 116], [42, 112], [38, 88], 44)],
    [36, 47, bez([80, 94], [94, 116], [114, 112], [118, 88], 44)]
  ];
  return f => {
    layer("face", () => {
      part(INK, 4, () => { ell(78, 78, 66, 66, tone(lit(60, 58, 96, 96))); });
      part(INK, 3, () => { ell(78, 78, 52, 52, PAPER); });
      for (let a = 3.4; a < 4.5; a += 0.015) ell(78 + Math.cos(a) * 59, 78 + Math.sin(a) * 59, 1.5, 1.5, PAPER);
      ell(33, 82, 6, 9, INK); ell(33, 82, 4, 7, PAPER); ell(123, 82, 6, 9, INK); ell(123, 82, 4, 7, PAPER);
      part(INK, 3, () => { ell(78, 80, 43, 45, PAPER); });
      path(bez([58, 40], [70, 33], [86, 33], [98, 40], 20), 2, tone(0.4));
      path(bez([80, 37], [74, 24], [88, 22], [86, 30], 16), 2, INK);
      for (const x of [60, 96]) { ell(x, 70, 5, 7, INK); ell(x - 2, 67, 2, 2, PAPER); }
      path(bez([74, 76], [68, 90], [88, 90], [83, 80], 16), 2, INK);
      path(bez([68, 108], [72, 117], [84, 117], [88, 108], 16), 3, INK);
      ell(48, 84, 7, 4, (x, y) => ((x + y) % 4 === 0 ? INK : PAPER)); ell(108, 84, 7, 4, (x, y) => ((x + y) % 4 === 0 ? INK : PAPER));
    });
    const fade = seg(f, 52, 59);
    let pen = [118, 118], placed = 0;
    strokes.forEach(([a, b, pts], s) => {
      const p = seg(f, a, b), n = Math.floor(p * (pts.length - 1));
      placed += p;
      if (f >= a && f < b) pen = pts[n];
      if (f >= b && (s === 3 || f < strokes[s + 1][0])) {
        const nx = s === 3 ? [118, 118] : strokes[s + 1][2][0], q = ease(seg(f, b, s === 3 ? b + 5 : strokes[s + 1][0]));
        const e = pts[pts.length - 1];
        pen = [e[0] + (nx[0] - e[0]) * q, e[1] + (nx[1] - e[1]) * q];
      }
      if (p <= 0) return;
      for (let i = 0; i <= n; i++) {
        const t = i / (pts.length - 1), r = s < 2 ? 2 + Math.sin(t * Math.PI) * 2.4 : 6.5 - t * 5;
        if (hash(i, s + 4) < fade * 0.5) continue;
        const x = pts[i][0] + fade * (hash(i, s + 9) - 0.5) * 14, y = pts[i][1] + fade * fade * (116 - pts[i][1] + hash(i, s) * 14);
        ell(x, y, r * (1 - fade * 0.65), r * (1 - fade * 0.65), INK);
        for (let k = 0; k < 3; k++) {
          const g = hash(i * 3 + k, s) * TAU, q = r + 1 + hash(i, k + s) * 3;
          line(x + Math.cos(g) * r * 0.5, y + Math.sin(g) * r * 0.5, x + Math.cos(g) * q * (1 - fade * 0.6), y + Math.sin(g) * q * (1 - fade * 0.6), 1, INK);
        }
      }
    });
    const left = Math.round(130 * (1 - placed / 4) + 26 * (placed / 4) + 100 * fade * (placed / 4));
    for (let i = 0; i < left; i++) {
      const x = 56 + hash(i, 21) * 44, edge = Math.abs(x - 78) / 24;
      const y = 126 - hash(i, 22) * 8 * (1 - edge) - edge * edge * 6;
      line(x, y, x + Math.round(hash(i, 23) * 4) - 2, y - Math.round(hash(i, 24) * 2), 1, INK);
    }
    const px = Math.round(pen[0]), py = Math.round(pen[1]);
    part(INK, 3, () => {
      rod(px + 9, py + 9, px + 25, py + 25, 11);
      rod(px + 3, py + 3, px + 8, py + 8, 6);
    });
    line(px + 13, py + 17, px + 17, py + 13, 3, INK);
    ell(px, py, 2.5, 2.5, INK);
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
return magnetic_drawing_pen_mono;
},
function(){
const rhythmic_ribbon_twirl_mono = (() => {
  // 新体操のリボン演技　12fps・24コマ
  const S = 164, N = S * S, L = 24;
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
    const pts = [];
    for (let i = 0; i <= 220; i++) {
      const s = i / 220, th = TAU * (2.15 * s - f / 24), R = (6 + 25 * s) * Math.min(1, s * 5);
      pts.push([50 + s * 62 + Math.cos(th) * R * 0.75, 100 - s * 50 + Math.sin(th) * R, Math.cos(th), Math.sin(th), s]);
    }
    part(INK, 2.5, () => {
      for (let i = 1; i < pts.length; i++) {
        const [x, y, c, sn, s] = pts[i], w = 3 + 11 * Math.abs(c) * (0.45 + s * 0.55);
        line(pts[i - 1][0], pts[i - 1][1], x, y, w, c > 0.35 ? PAPER : c > -0.35 ? tone(0.6 - sn * 0.2) : tone(0.2));
      }
    });
    for (let i = 14; i < pts.length; i++) {
      const [x, y, c, sn, s] = pts[i];
      if (c > 0.75) { put(x + 2, y + 2, i % 3 ? INK : PAPER); put(x + 3, y + 2, tone(0.5)); }
      if (c < -0.8 && i % 4 < 2) put(x - 1, y - 1, PAPER);
    }
    part(INK, 3, () => {
      rod(20, 140, 50, 101, 6);
      rod(15, 146, 27, 131, 11, 0.55);
    });
    for (let k = 0; k < 4; k++) line(14 + k * 3, 141 - k * 4, 20 + k * 3, 146 - k * 4, 1, PAPER);
    part(INK, 2.5, () => ell(50, 100, 5, 5, tone(lit(50, 100, 6, 6))));
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 5) % 24;
      if (t < 9) spark([122, 28, 120, 80, 24][i], [112, 36, 16, 132, 80][i], [2, 4, 6, 8, 8, 6, 5, 3, 2][t], INK, PAPER);
    }
    for (let i = 0; i < 3; i++) {
      const a = f * TAU / 24 + i * 0.5;
      path(bez([92 + i * 10, 134 - i * 9], [108 + i * 8, 130 - i * 9 + Math.sin(a) * 4], [118 + i * 7, 122 - i * 9], [130 + i * 4, 112 - i * 9], 14), 1, INK);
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
return rhythmic_ribbon_twirl_mono;
},
function(){
const origami_star_jar_mono = (() => {
  // 願い星の小瓶飾り　12fps・36コマ
  const S = 156, N = S * S, L = 36;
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
  const stars = [[52, 126], [74, 129], [96, 127], [112, 121], [62, 111], [86, 112], [104, 104], [49, 100], [73, 94], [95, 90], [112, 84], [55, 80], [81, 74], [100, 68]];
  const pats = [
    PAPER,
    (x, y) => (x % 4 < 2 && y % 4 < 2 ? INK : PAPER),
    (x, y) => ((x + y) % 5 < 2 ? INK : PAPER),
    (x, y) => ((x * 3 + y * 7) % 8 < 1 ? PAPER : INK),
    (x, y) => (y % 4 < 2 ? INK : PAPER)
  ];
  function star(x, y, r, rot, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - TAU / 4 + rot, rr = i % 2 ? r * 0.56 : r;
      p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    poly(p, c);
    path([...p, p[0]], 1, INK);
  }
  return f => {
    layer("jar", () => {
      part(INK, 3.5, () => { rrect(34, 52, 92, 90, 24, PAPER); rect(58, 38, 44, 18, PAPER); });
      stars.forEach(([x, y], i) => {
        const kind = (i * 2 + (i > 7 ? 1 : 0)) % 5, rot = hash(i, 2) * 1.2 - 0.6;
        part(INK, 2.5, () => star(x, y, 14, rot, pats[kind]));
        for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - TAU / 4 + rot; line(x, y, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 1, kind === 3 ? PAPER : INK); }
        part(INK, 1, () => ell(x, y, 2.5, 2.5, PAPER));
      });
      line(40, 72, 40, 116, 4, PAPER); line(41, 124, 44, 129, 3, PAPER); line(119, 66, 122, 74, 3, PAPER);
      line(120, 82, 120, 120, 2, tone(0.4));
      part(INK, 3, () => {
        rrect(62, 14, 37, 26, 5, (x, y) => (hash(x >> 1, y >> 1) < 0.22 ? INK : tone(cylv(74, 24))(x, y)));
      });
      line(65, 19, 96, 19, 2, PAPER);
      part(INK, 2.5, () => { rect(56, 42, 48, 8, tone(0.5)); });
      part(INK, 2.5, () => {
        poly([[101, 46], [118, 60], [108, 62]], tone(0.7)); poly([[101, 46], [128, 52], [122, 62]], PAPER);
        ell(101, 46, 6, 6, tone(lit(101, 46, 7, 7)));
      });
    });
    for (let i = 0; i < stars.length; i++) {
      const t = (f + Math.floor(hash(i, 9) * 36)) % 36;
      if (t < 9) spark(stars[i][0] - 3, stars[i][1] - 4, [2, 4, 6, 8, 8, 6, 4, 3, 2][t], PAPER);
    }
    const pulse = Math.sin(f * TAU / 36);
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24 + f * TAU / 36 / 6, r = 58 + pulse * 3;
      const x = 79 + Math.cos(a) * r, y = 94 + Math.sin(a) * r * 0.92;
      if (y > 10 && y < 146 && (x < 30 || x > 130 || y < 40)) line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 4, 2, INK);
    }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 9) % 36;
      if (t < 9) spark([30, 130, 20, 138][i], [32, 30, 108, 100][i], [2, 4, 6, 9, 9, 7, 5, 3, 2][t], INK, PAPER);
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
return origami_star_jar_mono;
}
]);
