window.pixelBatch("6131-hi",[
function(){
const soil_layers_jar_hi = (() => {
  // 土の粒の沈降びん　12fps・48コマ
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
  function cylv(cx, r) {
    return x => {
      const u = Math.max(-1, Math.min(1, (x - cx) / r));
      return Math.max(0, Math.min(0.999, 0.12 - 0.42 * u + 0.72 * Math.sqrt(1 - u * u)));
    };
  }

  const scene = (() => {
  const OL = C("#1f3350"), W = C("#ffffff");
  const water = ["#4f8fb4", "#6aadcc", "#8cc9e0", "#ade0ee", "#ccf0f7", "#e8fbfd"].map(C);
  const mud = ["#2e1a18", "#46261e", "#603424", "#7c462c", "#985c38"].map(C);
  const sand = ["#94652e", "#bc8a42", "#dcae5c", "#f0cc7e", "#fce6a8"].map(C);
  const rock = [["#4d4860", "#6d6882", "#918ca4", "#b9b5c8", "#e0dde8"], ["#5e3a2a", "#85563a", "#aa7a50", "#cc9e70", "#e8c49a"], ["#2f4450", "#47626e", "#66858e", "#8cacb0", "#bcd4d2"]].map(a => a.map(C));
  const cap = ["#6e1a22", "#9c2a2c", "#c84038", "#ea6248", "#ff9270"].map(C);
  return f => {
    layer("jar", () => {
      ell(84, 149, 52, 5, C("#c0c9dc"));
      part(OL, 1.8, () => { rrect(36, 32, 92, 116, 16, ramp(water, x => 0.95 - Math.abs(x - 66) / 110)); });
      for (let x = 40; x <= 123; x++) {
        const a = 86 + Math.round(Math.sin(x * 0.15) * 2.5 + (hash(x, 1) - 0.5) * 2), b = 106 + Math.round(Math.sin(x * 0.1 + 2) * 2.5);
        const sh = cylv(78, 50)(x);
        for (let y = a; y < b; y++) put(x, y, mud[clamp(Math.floor(sh * 3.6 + (hash(x >> 1, y >> 1) - 0.5) * 2.4), 0, 4)]);
        for (let y = b; y < 124; y++) put(x, y, sand[clamp(Math.floor(sh * 3.8 + 0.4 + (hash(x, y) - 0.5) * 2.6), 0, 4)]);
        put(x, a, mud[4]); put(x, b, sand[4]);
        for (let y = 124; y < 144; y++) put(x, y, mud[0]);
      }
      const st = [[46, 137, 7], [60, 140, 6], [75, 136, 9], [93, 139, 7], [109, 136, 8], [119, 141, 5], [52, 128, 6], [66, 127, 5], [87, 127, 6], [100, 129, 5], [118, 127, 5], [78, 143, 4], [42, 130, 4]];
      st.forEach(([x, y, r], i) => {
        const col = rock[i % 3];
        part(col[0], 1.2, () => ell(x, y, r, r * 0.82, ramp(col, lit(x, y, r + 1, r))));
        put(x - r * 0.4, y - r * 0.4, W); if (i % 2) put(x + 2, y + 1, col[1]);
      });
      part(OL, 1.8, () => {
        rrect(44, 14, 76, 18, 4, ramp(cap, cylv(74, 48)));
        ell(82, 16, 36, 4, ramp(cap, x => 0.98 - (x - 46) / 150));
      });
      for (let x = 49; x < 117; x += 6) { line(x, 21, x, 30, 2, cap[1]); line(x + 2, 21, x + 2, 30, 1, cap[4]); }
      part(OL, 1.2, () => rrect(42, 31, 80, 6, 2, ramp(water, cylv(74, 44))));
    });
    for (let x = 39; x <= 124; x++) {
      const y = 49 + Math.round(Math.sin(x * 0.16 + f * TAU / 16) * 1.6);
      put(x, y, W); put(x, y + 1, water[1]);
    }
    const calm = 1 - ease(seg(f, 30, 44)) * 0.6 * (1 - seg(f, 44, 48));
    for (let i = 0; i < 90; i++) {
      const y = 53 + ((hash(i, 3) * 31 + f * 31 * (1 + (i % 2)) / 48) % 31);
      const x = 44 + hash(i, 7) * 74 + Math.sin(f * TAU / 24 + i) * 5 * calm;
      if (hash(i, 11) > calm + 0.05) continue;
      const col = i % 3 === 0 ? mud[2] : i % 3 === 1 ? sand[1] : rock[0][1];
      put(x, y, col); put(x + 1, y, col);
      if (i % 4 === 0) { put(x, y + 1, col); put(x + 1, y + 1, col); put(x, y - 1, W); }
    }
    line(45, 56, 45, 112, 4, W); line(45, 118, 45, 124, 3, W); line(52, 40, 70, 40, 2, W);
    line(120, 58, 120, 100, 2, water[5]); line(124, 44, 124, 132, 2, water[0]);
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
return soil_layers_jar_hi;
},
function(){
const document_camera_hi = (() => {
  // 書画カメラスタンド　12fps・36コマ
  const S = 164, N = S * S, L = 36;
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

  const scene = (() => {
  const OL = C("#1c2040"), W = C("#ffffff");
  const body = ["#6c7596", "#939cba", "#bbc3da", "#d9dfee", "#eef2fa", "#ffffff"].map(C);
  const metal = ["#23283f", "#3c4462", "#5a6486", "#8590ac", "#b9c2d8", "#e8eefa"].map(C);
  const lens = ["#0a1030", "#132a66", "#1e56b0", "#38a0e8", "#8ae0ff"].map(C);
  const light = ["#ffd24a", "#ffe57c", "#fff3b4", "#fffbe0"].map(C);
  return f => {
    layer("desk", () => {
      part(OL, 1.6, () => {
        poly([[62, 110], [140, 110], [150, 146], [50, 146]], ramp(body, (x, y) => 0.95 - (y - 110) / 300 - (x - 60) / 900));
        poly([[50, 146], [150, 146], [149, 149], [51, 149]], body[2]);
      });
      ell(122, 121, 7, 4, light[0]); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(122 + Math.cos(a) * 10, 121 + Math.sin(a) * 6, 122 + Math.cos(a) * 13, 121 + Math.sin(a) * 8, 1, C("#f29a2a")); }
      poly([[68, 140], [84, 122], [100, 140]], C("#4cba72")); poly([[86, 140], [100, 127], [112, 140]], C("#2e8a62"));
      line(66, 140, 116, 140, 2, C("#3f7fd8"));
      rect(76, 133, 10, 7, C("#ef6a5a")); poly([[74, 133], [81, 127], [88, 133]], C("#a83a48"));
      for (let i = 0; i < 4; i++) line(118, 130 + i * 4, 138 - (i % 2) * 6, 130 + i * 4, 1, metal[3]);
    });
    for (let y = 66; y < 118; y++) {
      const q = (y - 66) / 52, a = 100 - q * 34, b = 122 + q * 20;
      for (let x = Math.ceil(a); x <= b; x++) {
        const edge = x < a + 1.5 || x > b - 1.5;
        const wave = (y - f * 2 + 72) % 12 < 6;
        if (edge ? (y + x) % 2 === 0 : (x + y * 3) % 8 === 0 || (wave && (x * 3 + y) % 11 === 0)) put(x, y, edge ? light[0] : light[wave ? 1 : 2]);
      }
    }
    const sy = 112 + (f % 18);
    if (sy < 130) line(67 - (sy - 112) * 0.3, sy, 141, sy, 1, light[1]);
    layer("arm", () => {
      ell(32, 146, 28, 4, C("#c0c8dc"));
      part(OL, 1.6, () => {
        rrect(9, 122, 46, 22, 8, ramp(body, (x, y) => 0.98 - (y - 122) / 34));
        rect(11, 138, 42, 5, body[1]);
      });
      line(14, 125, 50, 125, 2, W);
      for (const [x, c] of [[21, "#3f86e8"], [33, "#8590ac"]]) { part(OL, 1, () => ell(x, 131, 4, 3.5, C(c))); put(x - 2, 130, W); }
      const neck = bez([30, 123], [10, 68], [30, 10], [90, 30], 64);
      part(OL, 1.6, () => {
        path(neck, 11, metal[2]);
        path(neck.map(p => [p[0] - 2, p[1] - 1.5]), 5, metal[4]);
        path(neck.map(p => [p[0] - 3, p[1] - 2]), 1, metal[5]);
      });
      for (let i = 3; i < 62; i += 3) {
        const [a, b] = neck[i - 1], [c, d] = neck[i + 1], l = Math.hypot(c - a, d - b) || 1;
        const nx = -(d - b) / l * 5, ny = (c - a) / l * 5;
        line(neck[i][0] - nx, neck[i][1] - ny, neck[i][0] + nx, neck[i][1] + ny, 1.4, metal[1]);
      }
      part(OL, 1.6, () => {
        rrect(82, 20, 58, 34, 10, ramp(body, (x, y) => 1.08 - (y - 20) / 44 - (x - 82) / 240));
        rrect(94, 53, 34, 8, 2, ramp(metal, cylv(108, 20)));
        rrect(80, 26, 8, 14, 2, ramp(metal, cylh(32, 9)));
      });
      line(88, 23, 132, 23, 2, W); line(84, 46, 138, 46, 1, body[1]); line(84, 48, 138, 48, 1, W);
      for (let x = 92; x < 110; x += 4) line(x, 32, x, 40, 2, body[1]);
    });
    part(OL, 1.4, () => ell(111, 62, 18, 7, ramp(metal, x => 0.9 - (x - 93) / 48)));
    ell(111, 63, 13, 5, metal[0]); ell(111, 63, 10, 4, ramp(lens, lit(111, 63, 11, 5)));
    const a = f * TAU / 36;
    ell(111 + Math.cos(a) * 7, 63 + Math.sin(a) * 2.6, 2, 1.2, lens[4]);
    spark(111 + Math.cos(a) * 15, 62 + Math.sin(a) * 5.5, 5, lens[3], W);
    const on = f % 36 < 18;
    part(OL, 1, () => ell(128, 35, 3, 3, C(on ? "#ff5a5a" : "#6a2a3a")));
    if (on) put(127, 34, W);
    ell(44, 131, 3, 3, C(f % 12 < 6 ? "#52e07a" : "#2a7a4a"));
    if (f >= 20 && f < 30) spark(142, 18, 5 + (f % 3) * 2, C("#ffc22e"), W);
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
return document_camera_hi;
},
function(){
const tactile_map_board_hi = (() => {
  // 触れる点字案内板　12fps・48コマ
  const S = 164, N = S * S, L = 48;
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

  const scene = (() => {
  const OL = C("#2a1d2c"), W = C("#ffffff");
  const bronze = ["#5a3a22", "#80542c", "#a97638", "#cd9c4c", "#e8c272", "#fbe6a8"].map(C);
  const steel = ["#333a56", "#525c7c", "#77829f", "#a0abc4", "#ccd4e6", "#f0f4fd"].map(C);
  const park = ["#2f6a44", "#4a9258", "#70b86e", "#a0d890"].map(C);
  const route = [[35, 93], [54, 93], [60, 72], [86, 72], [86, 49], [116, 49], [116, 78], [130, 93]];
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
      ell(84, 148, 70, 6, C("#c3c9da"));
      part(OL, 1.6, () => {
        for (const x of [40, 110]) { rect(x, 112, 14, 30, ramp(steel, cylv(x + 6, 9))); rrect(x - 11, 139, 36, 10, 3, ramp(steel, cylh(142, 8))); }
        rect(52, 122, 60, 5, ramp(steel, cylh(124, 4)));
      });
      part(OL, 1.8, () => {
        poly([[31, 20], [133, 20], [154, 108], [10, 108]], ramp(bronze, (x, y) => 0.86 - (x - 10) / 320 - (y - 20) / 320 + (hash(x, y >> 2) - 0.5) * 0.12));
        poly([[10, 108], [154, 108], [153, 117], [11, 117]], ramp(bronze, (x, y) => 0.36 - (y - 108) / 40));
      });
      line(32, 21, 132, 21, 1, bronze[5]); line(31, 21, 11, 107, 1, bronze[5]); line(11, 108, 153, 108, 1, bronze[5]);
      poly([[37, 27], [127, 27], [144, 101], [20, 101]], ramp(steel, (x, y) => 0.82 - (x - 20) / 420 - (y - 27) / 400 + (hash(x >> 1, y) - 0.5) * 0.08));
      path([[37, 27], [127, 27], [144, 101]], 2, steel[5]); path([[144, 101], [20, 101], [37, 27]], 2, steel[1]);
      for (const [x, y] of [[36, 24], [128, 24], [16, 104], [148, 104]]) { part(bronze[0], 1, () => ell(x, y, 2.6, 2.6, bronze[4])); line(x - 1, y - 1, x + 1, y + 1, 1, bronze[1]); }
      const block = (x, y, w, h, col) => {
        rect(x + 4, y + 4, w, h, steel[0]);
        rect(x, y + h, w, 3, col[0]); rect(x + w, y + 1, 3, h + 2, col[0]);
        rect(x, y, w, h, col[2]); line(x, y, x + w - 1, y, 1, col[3]); line(x, y, x, y + h - 1, 1, col[3]);
      };
      block(42, 33, 30, 15, steel.slice(1)); block(36, 59, 17, 23, park); block(64, 80, 28, 15, steel.slice(1)); block(93, 58, 13, 22, steel.slice(1));
      block(95, 33, 17, 8, bronze.slice(1)); block(121, 55, 8, 15, park); block(96, 85, 20, 10, bronze.slice(1)); block(29, 94, 20, 3, steel.slice(1));
      for (let i = 0; i < 9; i++) ell(40 + (i % 3) * 5, 64 + Math.floor(i / 3) * 6, 2, 2, park[1]);
      path([[24, 56], [34, 52], [52, 54], [70, 62], [78, 60]], 4, C("#3c84c4")); path([[24, 55], [34, 51], [52, 53], [70, 61], [78, 59]], 1, C("#8ccaf0"));
      path(route.map(p => [p[0] + 2, p[1] + 2]), 8, steel[0]);
      path(route, 8, steel[3]); path(route, 5, steel[4]); path(route.map(p => [p[0], p[1] - 2]), 1, W);
      for (const [x, y] of [[76, 38], [82, 38], [88, 38], [76, 44], [72, 61], [78, 61], [121, 38], [121, 44], [127, 38], [40, 86], [46, 86], [40, 92], [134, 82], [134, 88]]) {
        ell(x + 1, y + 1, 2, 2, steel[0]); ell(x, y, 2, 2, bronze[3]); put(x - 1, y - 1, bronze[5]);
      }
    });
    for (let i = 12; i >= 1; i--) {
      const p = at(f * total / 48 - i * 4);
      ell(p[0], p[1], i < 5 ? 2.5 : 1.2, i < 5 ? 2.5 : 1.2, C(i < 5 ? "#ffb22a" : "#ff7a1e"));
    }
    const p = at(f * total / 48);
    for (let y = -15; y <= 15; y++) for (let x = -15; x <= 15; x++) {
      const d = Math.hypot(x, y);
      if (d > 7 && d < 15 && (15 - d) / 11 > (BM[((y + 16) & 3) * 4 + ((x + 16) & 3)] + 0.5) / 16) put(p[0] + x, p[1] + y, C("#ffd848"));
    }
    part(C("#e06a10"), 1.4, () => ell(p[0], p[1], 6, 6, ramp(["#ff9a1e", "#ffc42e", "#ffe664", "#fffbd0"].map(C), lit(p[0], p[1], 7, 7))));
    ell(p[0] - 1, p[1] - 1, 2, 2, W);
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + f * TAU / 48;
      line(p[0] + Math.cos(a) * 10, p[1] + Math.sin(a) * 10, p[0] + Math.cos(a) * 14, p[1] + Math.sin(a) * 14, 1.5, W);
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
return tactile_map_board_hi;
},
function(){
const lantern_river_night_hi = (() => {
  // 灯籠流しの川夜景　12fps・48コマ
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
  }

  const scene = (() => {
  const OL = C("#0b0d26");
  const sky = ["#0e1036", "#171a4a", "#242862", "#363a7c", "#534a92", "#7a5c9c"].map(C);
  const water = ["#0a1238", "#101c4e", "#182a68", "#243e86", "#3858a4", "#5a7cc4"].map(C);
  const glow = ["#8a3220", "#c25220", "#ec7a22", "#ffa634", "#ffcc5c", "#ffe89c", "#fff8da"].map(C);
  const wood = ["#2a0e14", "#4e1c1c", "#7a3424"].map(C);
  const inside = (x, y) => {
    const dx = Math.max(24 - x, x - 139, 0), dy = Math.max(28 - y, y - 135, 0);
    return dx * dx + dy * dy <= 196;
  };
  const clip = c => (x, y) => (inside(x, y) ? (typeof c === "function" ? c(x, y) : c) : 0);
  function lantern(x, y, w, h, f, i) {
    const bob = Math.round(Math.sin(f * TAU / 24 + i) * 1.5), lx = Math.round(x - w / 2), ty = y - h + bob;
    for (let yy = -7; yy < h + 7; yy++) for (let xx = -9; xx < w + 9; xx++) {
      const d = Math.hypot((xx - w / 2) / (w / 2 + 9), (yy - h / 2) / (h / 2 + 8));
      const X = lx + xx, Y = ty + yy;
      if (d < 1 && (1 - d) * 0.9 > (BM[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 && inside(X, Y)) put(X, Y, d < 0.6 ? glow[1] : glow[0]);
    }
    for (let k = 0; k < h * 0.9; k += 2) {
      const ww = Math.max(2, w * (1 - k / (h * 1.4)) + Math.sin(f * TAU / 12 + k * 0.9 + i) * 3);
      const off = Math.sin(f * TAU / 16 + k * 0.6 + i) * 2;
      rect(x - ww / 2 + off, y + bob + 5 + k, ww, 1, clip(glow[k < h * 0.3 ? 4 : k < h * 0.6 ? 3 : 1]));
    }
    rect(lx - 1, ty - 1, w + 2, h + 2, clip(wood[0]));
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      const d = Math.hypot((xx - w * 0.45) / w, (yy - h * 0.62) / h);
      const c = ramp(glow, () => clamp(1.02 - d * 0.95 - (xx > w * 0.78 ? 0.2 : 0) + (hash(lx + xx - Math.round(x), yy) - 0.5) * 0.08))(lx + xx, ty + yy);
      if (inside(lx + xx, ty + yy)) put(lx + xx, ty + yy, c);
    }
    if (w > 10) { rect(lx + Math.round(w * 0.76), ty, 1, h, clip(wood[2])); rect(lx, ty, 1, h, clip(wood[2])); rect(lx + w - 1, ty, 1, h, clip(wood[1])); }
    if (w > 18) { ell(x - 3, ty + h * 0.45, 3, 4, clip(glow[2])); line(x - 3, ty + h * 0.45 - 6, x - 3, ty + h * 0.45 + 7, 1, clip(glow[2])); }
    rect(lx - 3, y + bob, w + 6, 3, clip(wood[1])); rect(lx - 3, y + bob, w + 6, 1, clip(wood[2])); rect(lx - 3, y + bob + 3, w + 6, 1, clip(wood[0]));
    rect(lx - 2, ty - 2, w + 4, 2, clip(wood[1]));
  }
  return f => {
    layer("bg", () => {
      part(OL, 2, () => {
        for (let y = 14; y <= 149; y++) for (let x = 10; x <= 153; x++) {
          if (!inside(x, y)) continue;
          let c;
          const far = 62 - 13 * Math.sin(x * 0.043 + 0.8) - 3 * Math.sin(x * 0.19);
          const near = 70 - 6 * Math.sin(x * 0.071 + 3) - 2 * Math.abs(Math.sin(x * 0.55));
          if (y >= 74) c = ramp(water, () => clamp(0.52 - Math.abs(y - 90) / 110 - (y - 74) / 300))(x, y);
          else if (y >= near) c = C("#0a0c24");
          else if (y >= far) c = C("#1c1c48");
          else c = ramp(sky, () => (y - 14) / 62)(x, y);
          put(x, y, c);
        }
      });
      for (let x = 24; x < 140; x += 9) if (hash(x, 9) < 0.6) { const y = 68 + hash(x, 4) * 3; rect(x, y, 2, 2, glow[3]); put(x, 76 + hash(x, 3) * 3, glow[2]); }
      for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) { const d = Math.hypot(x, y); if (d < 12 && (12 - d) / 12 > (BM[((y + 16) & 3) * 4 + ((x + 16) & 3)] + 0.5) / 16) put(122 + x, 30 + y, sky[4]); }
      ell(122, 30, 7, 7, C("#fff4cc")); ell(125, 28, 5.5, 5.5, sky[2]);
      for (let i = 0; i < 46; i++) {
        const x = 18 + Math.floor(hash(i, 1) * 126), y = 18 + Math.floor(hash(i, 2) * 26);
        if (Math.hypot(x - 122, y - 30) > 13 && inside(x, y)) { put(x, y, i % 3 ? C("#b8c0f0") : C("#ffffff")); if (i % 11 === 0) spark(x, y, 2, C("#8890d0"), C("#ffffff")); }
      }
    });
    for (let i = 0; i < 46; i++) {
      const x = 8 + ((hash(i, 5) * 148 + f * 148 / 48) % 148), y = 78 + Math.floor(hash(i, 6) * 68);
      rect(x, y, 4 + (i % 4) * 3, 1, clip(water[i % 3 === 0 ? 5 : 4]));
    }
    const s = f * 72 / 48;
    for (let k = -1; k < 2; k++) {
      lantern(12 + ((34 + s) % 72) + k * 72, 86, 9, 10, f, 1);
      lantern(12 + ((68 + s) % 72) + k * 72, 104, 15, 16, f, 3);
    }
    lantern(8 + ((30 + f * 148 / 48) % 148), 130, 25, 26, f, 5);
    lantern(8 + ((104 + f * 148 / 48) % 148), 130, 25, 26, f, 8);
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
return lantern_river_night_hi;
},
function(){
const geyser_vent_tile_hi = (() => {
  // 湯気の噴出岩床　12fps・48コマ
  const S = 164, N = S * S, L = 48;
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
  const OL = C("#241c30"), W = C("#ffffff");
  const rock = ["#33293f", "#4a3f56", "#655a70", "#83798c", "#a39aaa", "#c6bfca", "#e4dfe4"].map(C);
  const ore = ["#8a4a20", "#c0702a", "#eaa040", "#ffd070"].map(C);
  const steam = ["#8293bc", "#a4b4d4", "#c2cfe6", "#dbe4f4", "#eef3fc", "#ffffff"].map(C);
  const water = ["#1f6ab0", "#3a9ad8", "#80ccf4", "#d0f0ff"].map(C);
  return f0 => {
    const f = (f0 + 20) % 48;
    layer("rock", () => {
      ell(82, 145, 72, 7, C("#bcc4d8"));
      const face = (pts, v) => {
        let cx = 0, cy = 0;
        for (const p of pts) { cx += p[0] / pts.length; cy += p[1] / pts.length; }
        poly(pts, ramp(rock, (x, y) => v - (x - cx) / 200 - (y - cy) / 120 + (hash(x >> 1, y >> 1) - 0.5) * 0.2 + (hash(x >> 3, y >> 2) - 0.5) * 0.1));
        line(pts[0][0], pts[0][1], pts[1][0], pts[1][1], 1, rock[5]);
      };
      part(OL, 1.8, () => {
        face([[10, 122], [28, 105], [52, 99], [72, 108], [92, 108], [110, 97], [136, 106], [154, 124], [146, 142], [112, 150], [52, 150], [20, 141]], 0.52);
        face([[10, 122], [28, 105], [52, 99], [72, 108], [58, 121], [30, 126]], 0.76);
        face([[92, 108], [110, 97], [136, 106], [130, 121], [105, 120]], 0.72);
        face([[30, 126], [58, 121], [72, 134], [52, 150], [20, 141]], 0.4);
        face([[130, 121], [154, 124], [146, 142], [112, 150], [105, 133]], 0.34);
        face([[52, 150], [72, 134], [105, 133], [112, 150]], 0.22);
      });
      for (const [a, b] of [[[30, 126], [58, 121]], [[58, 121], [72, 134]], [[105, 133], [130, 121]], [[72, 134], [105, 133]]]) { line(a[0], a[1], b[0], b[1], 1, rock[0]); line(a[0], a[1] + 1.5, b[0], b[1] + 1.5, 1, rock[4]); }
      for (let i = 0; i < 90; i++) {
        const a = hash(i, 1) * TAU, r = hash(i, 2);
        const x = 82 + Math.cos(a) * (10 + r * 22), y = 110 + Math.sin(a) * (3 + r * 8);
        put(x, y, ore[1 + (i % 3)]); if (i % 4 === 0) put(x + 1, y, ore[0]);
      }
      path([[64, 109], [80, 114], [99, 107]], 9, ore[0]);
      path([[65, 109], [81, 114], [98, 107]], 6, C("#160e22")); path([[81, 114], [73, 125], [83, 136], [79, 145]], 3, C("#160e22")); path([[98, 107], [110, 117], [107, 126]], 2, C("#160e22")); path([[65, 109], [52, 114], [42, 112]], 1.5, C("#160e22"));
      line(68, 107, 79, 110, 1, ore[3]); line(82, 118, 75, 126, 1, rock[4]);
      for (const [x, y, r] of [[40, 114, 6], [52, 138, 5], [118, 135, 7], [130, 112, 4], [89, 143, 4], [27, 135, 3], [141, 134, 3]]) {
        part(OL, 1.2, () => ell(x, y, r, r * 0.66, ramp(rock, lit(x, y, r + 2, r))));
      }
    });
    const grow = ease(seg(f, 6, 18)) * (1 - ease(seg(f, 32, 45)));
    const H = 14 + grow * 65;
    const puff = (x, y, r, shade) => {
      ell(x, y, r, r * 0.86, ramp(steam, (a, b) => 0.82 - (a - x) / (r * 2.6) - (b - y) / (r * 2.2) - shade));
      ell(x - r * 0.24, y - r * 0.26, r * 0.55, r * 0.46, ramp(steam, lit(x - r * 0.24, y - r * 0.26, r * 0.9, r * 0.8)));
    };
    part(C("#5b6c9c"), 1.4, () => {
      const n = 5 + Math.floor(grow * 11);
      for (let i = 0; i < n; i++) {
        const q = i / Math.max(1, n - 1), t = (f * 1.6 + i * 5) % 6;
        const y = 108 - q * H + Math.sin(f * 0.8 + i * 2) * 2;
        const x = 82 + Math.sin(i * 2.3 + f * 0.55) * (2 + q * 8);
        puff(x, y, 5 + q * (4 + grow * 8) + (t < 3 ? 1.2 : 0), 0);
      }
      if (grow > 0.55) {
        const y = 108 - H;
        for (const [dx, dy, r] of [[-23, 8, 11], [24, 5, 13], [0, -3, 17], [-11, -8, 12], [14, -9, 10], [-30, 16, 7], [33, 15, 6]]) puff(82 + dx * grow, y + dy, r * grow, dy > 4 ? 0.1 : 0);
      }
    });
    if (grow > 0.3) for (let i = 0; i < 5; i++) {
      const y = 102 - ((f * 5 + i * 17) % Math.max(10, H)), x = 74 + i * 4 + Math.sin(y * 0.1) * 3;
      line(x, y, x + 1, y - 8, 1, W);
    }
    if (f >= 14 && f < 40) for (let i = 0; i < 26; i++) {
      const t = (f - 14 - (i % 6) * 1.4) / 19;
      if (t < 0 || t > 1) continue;
      const dir = i % 2 ? 1 : -1, x = 82 + dir * (12 + hash(i, 1) * 54) * t;
      const y = 108 - H * 0.85 - 46 * t * (1 - t) + t * t * (46 + hash(i, 2) * 32);
      line(x - dir * 2, y - 3, x, y, 1, water[2]); ell(x, y, 1.4, 1.4, water[1]); put(x - 1, y - 1, water[3]);
    }
    part(OL, 1.4, () => {
      poly([[56, 111], [68, 107], [79, 115], [64, 120]], ramp(rock, (x, y) => 0.78 - (x - 56) / 90 - (y - 107) / 60));
      poly([[86, 115], [98, 108], [112, 112], [101, 121]], ramp(rock, (x, y) => 0.68 - (x - 86) / 90 - (y - 108) / 60));
    });
    for (let i = 0; i < 7; i++) {
      const t = (f * 2 + i * 7) % 20;
      if (grow < 0.5) ell(60 + i * 7 + Math.sin(t) * 2, 106 - t, 1.6 + t * 0.08, 1.4, steam[2 + (i % 3)]);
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
return geyser_vent_tile_hi;
},
function(){
const rain_poncho_duck_hi = (() => {
  // 黄色い雨ガッパポンチョ　12fps・36コマ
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
  const OL = C("#5a2c0c"), W = C("#ffffff");
  const yel = ["#a85a08", "#cf8406", "#eda80c", "#ffc814", "#ffdf30", "#fff07a", "#fffbd0"].map(C);
  const org = ["#9a3410", "#c85016", "#f0741e", "#ff9e3a", "#ffc870"].map(C);
  const rain = ["#0f4a9c", "#1c78d0", "#3caaf4", "#90d8ff", "#e4f8ff"].map(C);
  const silver = ["#5c6484", "#9aa4c0", "#d6ddee", "#ffffff"].map(C);
  return f => {
    layer("poncho", () => {
      ell(82, 149, 66, 3.5, C("#c4cbdc"));
      const bodyV = (x, y) => {
        const fold = Math.sin((x - 82) * (0.155 - (y - 70) * 0.0007)) * 0.16 * clamp((y - 84) / 40);
        return 0.72 - (x - 82) / 190 - (y - 100) / 340 + fold;
      };
      part(OL, 1.8, () => {
        poly([[56, 68], [108, 68], [128, 90], [151, 132], [132, 146], [110, 137], [82, 149], [54, 137], [32, 146], [13, 132], [36, 90]], ramp(yel, bodyV));
      });
      path([[56, 72], [38, 92], [16, 131]], 3, yel[5]); path([[108, 72], [126, 92], [148, 131]], 2, yel[1]);
      path([[52, 98], [44, 116], [34, 140]], 2, yel[1]); path([[55, 98], [48, 114], [39, 138]], 1, yel[5]);
      path([[112, 98], [119, 117], [128, 140]], 2, yel[1]); path([[109, 98], [115, 117], [122, 138]], 1, yel[5]);
      line(82, 82, 82, 147, 1, yel[1]); line(89, 82, 89, 146, 1, yel[2]); line(83, 82, 83, 146, 1, yel[5]);
      path([[16, 129], [32, 141], [54, 133], [82, 144], [110, 133], [132, 141], [148, 129]], 1, yel[1]);
      for (let y = 96; y < 138; y += 15) {
        part(OL, 1.1, () => ell(77, y, 4, 4, ramp(silver, lit(77, y, 5, 5))));
        put(76, y - 2, W); ell(77, y, 1.2, 1.2, silver[1]);
      }
      part(yel[1], 1.2, () => { poly([[99, 112], [121, 109], [124, 120], [102, 123]], ramp(yel, (x, y) => 0.66 - (y - 109) / 60)); });
      line(101, 114, 119, 112, 1, yel[6]); ell(111, 118, 2, 2, silver[2]);
      path(bez([40, 100], [36, 110], [32, 118], [27, 124], 12), 3, yel[6]);
      part(OL, 1.8, () => {
        ell(82, 46, 41, 36, ramp(yel, (x, y) => lit(78, 40, 52, 48)(x, y) * 0.85 + 0.12));
      });
      path(bez([50, 46], [49, 25], [64, 15], [80, 14], 24), 3, yel[6]);
      part(OL, 1.6, () => ell(82, 60, 22, 19, ramp(["#2a1408", "#44220c", "#663710", "#8a4c14"].map(C), (x, y) => 0.1 + (y - 42) / 40)));
      ell(82, 65, 17, 13, ramp(["#1c0c06", "#2e1608", "#442410"].map(C), (x, y) => (y - 52) / 28));
      path(bez([62, 52], [66, 40], [98, 40], [102, 52], 20), 2, yel[5]);
      part(OL, 1.6, () => ell(82, 40, 21, 9, ramp(org, (x, y) => lit(76, 35, 30, 16)(x, y) + 0.08)));
      path(bez([62, 41], [72, 46], [92, 46], [102, 41], 20), 1.5, org[0]);
      line(70, 35, 80, 33, 2, org[4]); ell(76, 37, 1.4, 1, org[0]); ell(88, 37, 1.4, 1, org[0]);
      for (const x of [62, 102]) {
        part(yel[1], 1.2, () => ell(x, 27, 5.5, 6.5, ramp(["#0c0814", "#1e1628", "#3a2c46"].map(C), lit(x - 2, 25, 6, 7))));
        ell(x - 1.5, 24.5, 1.8, 1.8, W); put(x + 2, 30, silver[2]);
      }
      ell(55, 37, 5, 3, org[3]); ell(109, 37, 5, 3, org[2]);
      path(bez([57, 70], [69, 87], [95, 87], [107, 70], 24), 4, yel[5]);
      path(bez([57, 73], [69, 90], [95, 90], [107, 73], 24), 1.5, yel[1]);
    });
    const drops = [[[60, 22], [37, 52]], [[108, 24], [124, 64]], [[46, 80], [23, 126]], [[118, 82], [141, 126]], [[96, 72], [104, 128]], [[70, 90], [62, 130]]];
    const drop = (x, y, r) => {
      part(rain[0], 1, () => {
        ell(x, y, r, r, ramp(rain, lit(x + 1, y + 1, r + 2, r + 2)));
        poly([[x - r, y - 0.5], [x, y - r * 2.3], [x + r, y - 0.5]], rain[2]);
      });
      ell(x - r * 0.35, y - r * 0.35, r * 0.28, r * 0.28, rain[4]); put(x + r * 0.3, y + r * 0.5, rain[3]);
    };
    drops.forEach(([a, b], i) => {
      const t = (f + i * 6) % 36;
      if (t < 7) drop(a[0], Math.max(18, a[1] - (7 - t) * 2), 3);
      else if (t < 28) {
        const q = (t - 7) / 21, x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q * q;
        for (let s = 1; s < 6; s++) { const p = Math.max(0, q - s * 0.035); put(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p * p - 3, s < 3 ? W : yel[6]); }
        drop(x, y, 4);
      } else if (t < 33) {
        const r = (t - 27) * 1.6;
        for (const [dx, dy] of [[-1, -0.8], [1, -0.8], [0, -1.4], [-1.3, 0.1], [1.3, 0.1]]) {
          line(b[0] + dx * r * 0.6, b[1] + dy * r * 0.6, b[0] + dx * r, b[1] + dy * r, 1.6, rain[2]);
          ell(b[0] + dx * (r + 1), b[1] + dy * (r + 1), 1.2, 1.2, rain[3]);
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
return rain_poncho_duck_hi;
},
function(){
const black_sesame_latte_hi = (() => {
  // 黒ごまラテのマグ　12fps・48コマ
  const S = 164, N = S * S, L = 48;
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
  const OL = C("#361c28"), W = C("#ffffff");
  const clay = ["#6e2a30", "#913a36", "#b54e3e", "#d46a4c", "#ea8a62", "#fbb088", "#ffd4ae"].map(C);
  const milk = ["#4a4452", "#605a68", "#787280", "#918b98", "#aca6b2", "#c8c3cc"].map(C);
  const foam = ["#b4acbc", "#d6d0da", "#efebf0", "#fffcf8"].map(C);
  const wood = ["#4a2a20", "#6e422a", "#925c36", "#b87c48", "#dca268"].map(C);
  return f => {
    layer("mug", () => {
      ell(78, 143, 68, 10, C("#bfc6da"));
      part(OL, 1.6, () => { ell(72, 138, 63, 14, ramp(wood, (x, y) => 0.7 - (y - 130) / 40 - (x - 72) / 260 + Math.sin(x * 0.11 + y * 0.9) * 0.08)); });
      path(bez([17, 138], [34, 154], [110, 154], [127, 138], 40), 2, wood[1]);
      part(OL, 1.6, () => {
        const h = bez([116, 84], [155, 72], [155, 128], [112, 122], 48);
        path(h, 13, clay[3]);
        path(h.map(p => [p[0] - 1, p[1] + 3]), 5, clay[1]);
        path(h.map(p => [p[0] - 1, p[1] - 3]), 3, clay[5]);
      });
      part(OL, 1.8, () => {
        for (let y = 74; y <= 140; y++) {
          const s = y < 118 ? 54 - (y - 74) * 0.12 : 49 * Math.sqrt(Math.max(0, 1 - ((y - 118) / 24) ** 2));
          for (let x = Math.round(70 - s); x <= Math.round(70 + s); x++) {
            const u = (x - 70) / 54;
            const v = 0.66 - u * 0.36 - (y - 100) / 260 + Math.exp(-((u + 0.56) ** 2) * 42) * 0.34 + (hash(x, y) < 0.025 ? -0.3 : 0);
            put(x, y, ramp(clay, () => v)(x, y));
          }
        }
        ell(70, 74, 54, 19, ramp(clay, x => 0.98 - (x - 20) / 190));
      });
      ell(70, 101, 1, 1, clay[1]);
      for (let i = 0; i < 5; i++) {
        const [x, y, r] = [[70, 115, 10], [55, 102, 5], [65, 96, 5], [77, 97, 5], [87, 104, 5]][i];
        ell(x, y, r + 1, i ? r + 2 : r, clay[1]); ell(x, y, r, i ? r + 1 : r - 1, ramp(foam, lit(x, y, r + 4, r + 4)));
      }
      path(bez([22, 90], [50, 108], [92, 108], [120, 90], 40), 1, clay[1]); path(bez([22, 92], [50, 110], [92, 110], [120, 92], 40), 1, clay[5]);
      part(clay[1], 1.6, () => ell(70, 74, 47, 14, ramp(milk, (x, y) => 0.45 + (y - 74) / 34 - (x - 70) / 260)));
      path(bez([26, 71], [42, 58], [98, 58], [114, 71], 40), 3, clay[2]);
    });
    const a0 = f * TAU / 48;
    for (let i = 0; i < 260; i++) {
      const s = i / 260, a = a0 + s * 10.5, r = 2 + s * 36;
      const x = 70 + Math.cos(a) * r, y = 75 + Math.sin(a) * r * 0.27;
      ell(x, y, 2.6 - s * 1.8, 1.5 - s, foam[s < 0.4 ? 3 : s < 0.65 ? 2 : s < 0.85 ? 1 : 0]);
      const x2 = 70 - Math.cos(a) * r, y2 = 75 - Math.sin(a) * r * 0.27;
      put(x2, y2, milk[s < 0.5 ? 5 : 4]); put(x2 + 1, y2, milk[s < 0.5 ? 4 : 3]);
    }
    for (let i = 0; i < 24; i++) {
      const a = a0 + i * 2.4, r = 5 + (i % 8) * 4.6;
      const x = 70 + Math.cos(a) * r, y = 75 + Math.sin(a) * r * 0.27;
      ell(x, y, 1.8, 1, C("#1a141e")); put(x - 1, y - 1, milk[5]);
    }
    for (let i = 0; i < 18; i++) put(34 + (i * 29) % 74, 70 + (i * 7) % 11, foam[1 + ((i + (f >> 2)) % 3)]);
    for (const [x, y] of [[26, 142], [34, 146], [118, 140], [126, 134], [20, 134]]) { ell(x, y, 2.6, 1.6, C("#201826")); put(x - 1, y - 1, milk[4]); }
    for (let i = 0; i < 3; i++) {
      const x0 = 48 + i * 22, top = 12 + (i === 1 ? 0 : 10);
      for (let y = 54; y >= top; y--) {
        const k = (y + f * 2 + i * 11) % 32;
        if (k > 23) continue;
        const x = x0 + Math.sin(y * 0.16 + f * TAU / 24 + i * 2) * 7;
        const w = k < 4 || k > 19 ? 1 : k < 8 || k > 15 ? 2 : 3;
        rect(x - w, y, w * 2, 1, ramp(foam, () => 0.35 - (y - top) / 300));
        put(x - w, y, milk[4]); put(x + w, y, milk[3]);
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
return black_sesame_latte_hi;
},
function(){
const magnetic_drawing_pen_hi = (() => {
  // 砂鉄のお絵かき顔盤　12fps・60コマ
  const S = 168, N = S * S, L = 60;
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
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
  const OL = C("#3a1424"), W = C("#ffffff");
  const red = ["#6a0f2a", "#98182f", "#c42a38", "#e84446", "#ff6e62", "#ffa894"].map(C);
  const board = ["#d8c8a8", "#e8dcc0", "#f5ecd6", "#fdf8ea", "#ffffff"].map(C);
  const skin = ["#b06a50", "#d08a66", "#eaaa80", "#fcc89c", "#ffdfbc", "#fff0da"].map(C);
  const iron = ["#0e0c16", "#242030", "#403a50", "#6a6480", "#a09ab4"].map(C);
  const steel = ["#4a5272", "#7a84a4", "#aab4cc", "#d8e0f0", "#ffffff"].map(C);
  const blue = ["#122a6a", "#1c48a4", "#2c6cd4", "#4a9af4", "#90ccff"].map(C);
  const strokes = [
    [2, 11, bez([43, 66], [52, 49], [65, 51], [72, 62], 36)],
    [13, 22, bez([92, 62], [99, 51], [112, 49], [121, 66], 36)],
    [24, 35, bez([80, 99], [65, 123], [43, 119], [39, 93], 52)],
    [36, 47, bez([84, 99], [99, 123], [121, 119], [125, 93], 52)]
  ];
  return f => {
    layer("face", () => {
      ell(86, 150, 58, 6, C("#c2c8da"));
      part(OL, 1.8, () => { ell(82, 82, 70, 70, ramp(red, lit(62, 58, 102, 102))); });
      for (let a = 3.3; a < 4.6; a += 0.012) { ell(82 + Math.cos(a) * 63, 82 + Math.sin(a) * 63, 2, 2, red[4]); if (a > 3.6 && a < 4.2) put(82 + Math.cos(a) * 64, 82 + Math.sin(a) * 64, W); }
      part(red[0], 1.6, () => { ell(82, 82, 55, 55, ramp(board, (x, y) => 0.95 - Math.hypot(x - 72, y - 72) / 150)); });
      path(bez([32, 62], [44, 36], [72, 26], [96, 30], 30), 2, board[0]);
      for (const x of [35, 129]) { part(skin[1], 1.2, () => ell(x, 86, 6, 9, ramp(skin, lit(x, 84, 8, 11)))); path(bez([x - 2, 82], [x + 2, 83], [x + 2, 89], [x - 1, 91], 8), 1.4, skin[1]); }
      part(skin[1], 1.4, () => { ell(82, 84, 45, 47, ramp(skin, (x, y) => lit(72, 70, 66, 68)(x, y) * 0.9 + 0.16)); });
      ell(68, 46, 9, 4, skin[5]);
      path(bez([84, 40], [76, 26], [94, 24], [92, 34], 20), 2, iron[1]);
      for (const x of [62, 102]) {
        ell(x, 74, 6, 7.5, iron[1]); ell(x, 75, 4.5, 5.5, iron[0]); ell(x - 2, 71, 2.2, 2.2, W); put(x + 2, 78, iron[4]);
      }
      part(skin[1], 1, () => ell(82, 87, 8, 7, ramp(skin, lit(80, 85, 10, 9))));
      ell(79, 84, 2.4, 1.8, skin[5]);
      path(bez([72, 114], [76, 123], [88, 123], [92, 114], 20), 3, red[2]);
      path(bez([74, 116], [79, 119], [85, 119], [90, 116], 16), 1, red[0]);
      for (const x of [51, 113]) for (let y = -4; y <= 4; y++) for (let a = -8; a <= 8; a++) {
        const d = Math.hypot(a / 8, y / 4.5);
        if (d < 1 && (1 - d) * 1.4 > (BM[((y + 4) & 3) * 4 + ((a + 8) & 3)] + 0.5) / 16) put(x + a, 90 + y, C("#ff8f96"));
      }
    });
    const fade = seg(f, 52, 59);
    let pen = [122, 122], placed = 0;
    strokes.forEach(([a, b, pts], s) => {
      const p = seg(f, a, b), n = Math.floor(p * (pts.length - 1));
      placed += p;
      if (f >= a && f < b) pen = pts[n];
      if (f >= b && (s === 3 || f < strokes[s + 1][0])) {
        const nx = s === 3 ? [122, 122] : strokes[s + 1][2][0], q = ease(seg(f, b, s === 3 ? b + 5 : strokes[s + 1][0]));
        const e = pts[pts.length - 1];
        pen = [e[0] + (nx[0] - e[0]) * q, e[1] + (nx[1] - e[1]) * q];
      }
      if (p <= 0) return;
      for (let i = 0; i <= n; i++) {
        const t = i / (pts.length - 1), r = s < 2 ? 2.2 + Math.sin(t * Math.PI) * 2.6 : 7 - t * 5.4;
        if (hash(i, s + 4) < fade * 0.5) continue;
        const x = pts[i][0] + fade * (hash(i, s + 9) - 0.5) * 14, y = pts[i][1] + fade * fade * (121 - pts[i][1] + hash(i, s) * 14);
        ell(x, y, r * (1 - fade * 0.65), r * (1 - fade * 0.65), iron[1]);
        for (let k = 0; k < 7; k++) {
          const g = hash(i * 7 + k, s) * TAU, q = r + 1 + hash(i, k + s) * 3.4;
          line(x + Math.cos(g) * r * 0.4, y + Math.sin(g) * r * 0.4, x + Math.cos(g) * q * (1 - fade * 0.6), y + Math.sin(g) * q * (1 - fade * 0.6), 1, iron[k % 3]);
        }
        put(x - 1, y - r * 0.5, iron[3]);
      }
    });
    const left = Math.round(220 * (1 - placed / 4) + 46 * (placed / 4) + 170 * fade * (placed / 4));
    for (let i = 0; i < left; i++) {
      const x = 58 + hash(i, 21) * 48, edge = Math.abs(x - 82) / 26;
      const y = 132 - hash(i, 22) * 9 * (1 - edge) - edge * edge * 7;
      line(x, y, x + Math.round(hash(i, 23) * 4) - 2, y - Math.round(hash(i, 24) * 2), 1, iron[i % 4]);
    }
    const px = Math.round(pen[0]), py = Math.round(pen[1]);
    part(OL, 1.4, () => {
      tube(px + 10, py + 10, px + 27, py + 27, 12, blue);
      tube(px + 9, py + 9, px + 13, py + 13, 13, red);
      tube(px + 3, py + 3, px + 9, py + 9, 7, steel);
    });
    line(px + 14, py + 11, px + 23, py + 20, 1.4, blue[4]);
    ell(px, py, 3, 3, steel[1]); put(px - 1, py - 1, W);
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
return magnetic_drawing_pen_hi;
},
function(){
const rhythmic_ribbon_twirl_hi = (() => {
  // 新体操のリボン演技　12fps・24コマ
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
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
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
  const OL = C("#57104a"), W = C("#ffffff");
  const silk = ["#7a145c", "#a41e70", "#cc3086", "#ee4c9e", "#ff74b4", "#ffa0cc", "#ffcce4", "#fff0f8"].map(C);
  const stick = ["#5c6484", "#8a94b4", "#bac4dc", "#e4eafa", "#ffffff"].map(C);
  const grip = ["#3a1650", "#5a2478", "#8038a4", "#a858cc"].map(C);
  const gold = ["#9a5c0c", "#d89416", "#ffc830", "#fff0a0"].map(C);
  return f => {
    const pts = [];
    for (let i = 0; i <= 300; i++) {
      const s = i / 300, th = TAU * (2.15 * s - f / 24), R = (6 + 27 * s) * Math.min(1, s * 5);
      pts.push([54 + s * 62 + Math.cos(th) * R * 0.75, 104 - s * 52 + Math.sin(th) * R, Math.cos(th), Math.sin(th), s]);
    }
    part(OL, 1.6, () => {
      for (let i = 1; i < pts.length; i++) {
        const [x, y, c, sn, s] = pts[i], w = 3 + 12 * Math.abs(c) * (0.45 + s * 0.55);
        const v = c > 0 ? 0.52 + c * 0.2 - sn * 0.2 : 0.14 - sn * 0.12 + (1 + c) * 0.18;
        line(pts[i - 1][0], pts[i - 1][1], x, y, w, ramp(silk, () => v));
      }
    });
    for (let i = 20; i < pts.length; i++) {
      const [x, y, c, sn, s] = pts[i], w = 12 * Math.abs(c) * (0.45 + s * 0.55);
      if (c > 0.7) { put(x - w * 0.22, y - w * 0.22, silk[sn < 0 ? 7 : 5]); if (sn < -0.3) put(x - w * 0.22 + 1, y - w * 0.22, W); put(x + w * 0.3, y + w * 0.3, silk[2]); }
      if (c < -0.85 && i % 2) put(x, y - 1, silk[3]);
    }
    ell(28, 152, 16, 3, C("#c6cde0"));
    part(OL, 1.6, () => {
      tube(24, 140, 54, 105, 6, stick);
      tube(17, 148, 31, 132, 11, grip);
    });
    for (let k = 0; k < 4; k++) { line(16 + k * 3.4, 142 - k * 4, 23 + k * 3.4, 148 - k * 4, 1, grip[3]); }
    part(OL, 1.2, () => {
      ell(17, 148, 4.5, 4.5, ramp(gold, lit(17, 148, 5, 5)));
      tube(30, 133, 34, 128, 10, gold);
      ell(54, 104, 5, 5, ramp(gold, lit(54, 104, 6, 6)));
    });
    put(52, 102, W); put(53, 102, W);
    for (let i = 0; i < 6; i++) {
      const t = (f + i * 4) % 24;
      if (t < 9) spark([126, 30, 126, 88, 26, 66][i], [114, 38, 18, 138, 84, 22][i], [2, 4, 6, 8, 9, 7, 5, 3, 2][t], i % 2 ? gold[2] : silk[4], W);
    }
    for (let i = 0; i < 3; i++) {
      const a = f * TAU / 24 + i * 0.5;
      path(bez([96 + i * 10, 140 - i * 9], [112 + i * 8, 136 - i * 9 + Math.sin(a) * 4], [124 + i * 7, 128 - i * 9], [136 + i * 4, 118 - i * 9], 18), 1, silk[5 - i]);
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
return rhythmic_ribbon_twirl_hi;
},
function(){
const origami_star_jar_hi = (() => {
  // 願い星の小瓶飾り　12fps・36コマ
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
  const OL = C("#1e3a68"), W = C("#ffffff");
  const glass = ["#6a9cc8", "#90bfe0", "#b4daf0", "#d2ecfa", "#eaf8fe", "#fbfeff"].map(C);
  const cork = ["#6a3a1e", "#925a30", "#ba7e46", "#da9f64", "#f2c48c"].map(C);
  const hues = [
    ["#8a1e58", "#c23478", "#ee5a98", "#ff8cba", "#ffc8dc"],
    ["#9a6008", "#d89410", "#ffc428", "#ffe25c", "#fff6b4"],
    ["#14488a", "#1e70c4", "#3a9cf0", "#72c4ff", "#c0e6ff"],
    ["#12603c", "#1e9050", "#3cbc68", "#74e08c", "#c0f8c4"],
    ["#44248a", "#6a3cc0", "#9462e8", "#b890ff", "#dccaff"]
  ].map(a => a.map(C));
  const stars = [[55, 131], [78, 135], [101, 132], [119, 126], [42, 118], [66, 116], [91, 118], [110, 108], [51, 104], [78, 99], [101, 92], [119, 90], [58, 86], [86, 78], [106, 73], [66, 72]];
  function star(x, y, r, rot, col) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - TAU / 4 + rot, rr = i % 2 ? r * 0.56 : r;
      p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    part(col[0], 1.2, () => {
      for (let i = 0; i < 10; i++) {
        const a = p[i], b = p[(i + 1) % 10];
        const mx = (a[0] + b[0]) / 2 - x, my = (a[1] + b[1]) / 2 - y;
        const v = clamp(Math.floor(2.3 - (mx + my) / (r * 0.7) + (i % 2 ? 0.7 : -0.3)), 1, 4);
        poly([[x, y], a, b], col[v]);
      }
    });
    ell(x - r * 0.2, y - r * 0.24, r * 0.2, r * 0.2, col[4]);
    put(x - r * 0.25, y - r * 0.3, W);
  }
  return f => {
    layer("jar", () => {
      ell(84, 151, 54, 6, C("#c0c9de"));
      part(OL, 1.8, () => {
        rrect(30, 54, 104, 96, 28, ramp(glass, x => 0.92 - Math.abs(x - 68) / 130));
        rrect(56, 38, 52, 20, 3, ramp(glass, cylv(76, 30)));
      });
      stars.forEach(([x, y], i) => star(x, y, 14.5, hash(i, 2) * 1.2 - 0.6, hues[(i * 2 + (i > 7 ? 1 : 0)) % 5]));
      path(bez([38, 80], [36, 96], [36, 116], [42, 134], 30), 4, W);
      line(44, 68, 52, 61, 3, W); line(46, 141, 50, 144, 3, W);
      path(bez([126, 76], [130, 92], [130, 112], [125, 130], 24), 2, glass[5]);
      path(bez([40, 140], [60, 149], [104, 149], [124, 140], 30), 2, glass[2]);
      part(OL, 1.6, () => {
        rrect(61, 12, 42, 30, 5, ramp(cork, (x, y) => cylv(76, 27)(x) * 0.8 + 0.12 + (hash(x >> 1, y >> 1) - 0.5) * 0.3));
        ell(82, 15, 20, 4, cork[4]);
      });
      for (let i = 0; i < 26; i++) { const x = 64 + (hash(i, 4) * 35), y = 20 + hash(i, 5) * 19; put(x, y, cork[0]); put(x + 1, y, cork[1]); }
      part(OL, 1.4, () => rrect(54, 40, 56, 9, 3, ramp(hues[0], cylv(76, 32))));
      line(58, 42, 104, 42, 1, hues[0][4]);
      part(hues[0][0], 1.2, () => {
        poly([[104, 46], [118, 66], [112, 64], [110, 70]], hues[0][1]);
        poly([[104, 46], [132, 58], [126, 61], [128, 66]], hues[0][2]);
        poly([[104, 46], [122, 32], [128, 42]], hues[0][3]); poly([[104, 46], [126, 48], [120, 56]], hues[0][2]);
        ell(104, 46, 6, 6, ramp(hues[0], lit(104, 46, 7, 7)));
      });
    });
    for (let i = 0; i < stars.length; i++) {
      const t = (f + Math.floor(hash(i, 9) * 36)) % 36;
      if (t < 9) spark(stars[i][0] - 3, stars[i][1] - 4, [2, 4, 6, 8, 8, 6, 4, 3, 2][t], W);
    }
    const pulse = Math.sin(f * TAU / 36);
    for (let i = 0; i < 90; i++) {
      const a = i * TAU / 90 + f * TAU / 36 / 9, r = 62 + pulse * 4 + (i % 3) * 3;
      const x = 82 + Math.cos(a) * (r - 2), y = 98 + Math.sin(a) * r * 0.9;
      if (y > 14 && y < 150 && (x < 27 || x > 137 || y < 36)) { put(x, y, C("#ffd848")); if (i % 3 === 0) put(x + 1, y, C("#fff2a8")); }
    }
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 7) % 36;
      if (t < 9) spark([26, 140, 20, 143, 40][i], [36, 30, 112, 104, 20][i], [2, 4, 6, 9, 9, 7, 5, 3, 2][t], C("#ffc22e"), W);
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
return origami_star_jar_hi;
}
]);
