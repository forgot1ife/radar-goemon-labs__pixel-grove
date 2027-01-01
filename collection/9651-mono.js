window.pixelBatch("9651-mono",[
function(){
const mat_wheat_sheaf_mono = (() => {
  // 黄金の麦束　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    discs.push(a);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 明るさ t（0=黒 1=白）を網点にして一時保存
  function put(x, y, t) {
    if (t === -1 || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1; ids[n] = i; vals[n++] = t > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1;
  }
  // 外側に黒い輪郭を付けて確定
  function commit(line) {
    if (line > 0) {
      const d = discs[line];
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) { const o = i + d[j]; if (o >= 0 && o < N && !msk[o]) g[o] = 1; }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    n = 0;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function poly(p, sh, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof sh === "number", xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  function oval(cx, cy, rx, ry, sh, line = 2, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry), flat = typeof sh === "number";
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
        if (u * u + v * v <= 1.02) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  const brushes = [];
  function brush(w) {
    if (brushes[w]) return brushes[w];
    const o = (w - 1) / 2, a = [];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      if ((x - o) * (x - o) + (y - o) * (y - o) <= w * w / 4 + 0.3) a.push([x - Math.floor(o), y - Math.floor(o)]);
    }
    return (brushes[w] = a);
  }
  // 折れ線（c: 1=黒 2=白）
  function line(p, w = 1, c = 1) {
    const b = brush(w);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + dx * k / m), y = Math.round(y0 + dy * k / m);
        for (let j = 0; j < b.length; j++) dot(x + b[j][0], y + b[j][1], c);
      }
    }
  }
  // 黒ふちの白いひも
  function cord(p, w = 2, e = 2) { line(p, w + e * 2, 1); line(p, w, 2); }
  // 左上から光が当たる球面の明るさ（lo=影 hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function spark(cx, cy, r) {
    r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2) return;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.sqrt(Math.abs(x) / r) + Math.sqrt(Math.abs(y) / r) <= 1.1) put(cx + x, cy + y, 1);
    }
    commit(2);
  }
  function twinkle(t, at, x, y, r, P = 48) {
    const k = (t - at + P) % P;
    if (k < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][k]);
  }

  const ears = [
    [-0.82, 70], [0.82, 70], [-0.56, 77], [0.56, 77], [-0.29, 80], [0.29, 80], [-0.68, 50], [0.68, 50], [0, 82]
  ];
  function grain(x, y, a) {
    oval(x, y, 6.8, 3.9, ball(x - 1, y - 1, 8, 5.5, 0.55, 1.6), 2, a);
  }
  function ear(phi, len) {
    const d = [Math.sin(phi), -Math.cos(phi)], nx = -d[1], ny = d[0];
    const dir = Math.atan2(d[1], d[0]);
    const P = (r, s) => [78 + d[0] * r + nx * s, 103 + d[1] * r + ny * s];
    const r0 = len - 33;
    cord([P(2, 0), P(r0 + 4, 0)], 2, 1);
    for (let k = 0; k < 5; k++) {
      const r = r0 + k * 6.4;
      for (const s of [-1, 1]) line([P(r + 2, s * 5), P(r + 17, s * (10 - k * 0.6))], 1, 1);
      for (const s of [-1, 1]) {
        const q = P(r + (s > 0 ? 3 : 0), s * 4.2);
        grain(q[0], q[1], dir + s * 0.45);
      }
    }
    line([P(len, 0), P(len + 13, 0)], 1, 1);
    const q = P(r0 + 33, 0);
    grain(q[0], q[1], dir);
  }
  function scene(t) {
    const wind = k => Math.sin(t * Math.PI / 24 - k * 1.3);
    // 下の茎
    for (let i = -5; i <= 5; i++) {
      const x = 78 + i * 7.4;
      cord([[78 + i * 1.6, 105], [x, 141 - Math.abs(i) * 0.8]], 3, 1);
      line([[78 + i * 2.6, 116], [x - i * 0.6, 137]], 1, 1);
      oval(x, 141 - Math.abs(i) * 0.8, 2.6, 1.6, 0.35, 1);
    }
    for (const [phi, len] of ears) ear(phi + wind(phi) * 0.04, len);
    // 結びひも
    poly([[63, 99], [78, 101], [93, 99], [94, 112], [78, 114], [62, 112]], (x, y) => (y < 104 ? 0.42 - (x - 62) / 200 : 0.16), 2);
    line([[64, 103], [78, 105], [92, 103]], 1, 2);
    const f = Math.sin(t * Math.PI / 12) * 2;
    for (const s of [-1, 1]) {
      poly([[78, 108], [78 + s * 7, 112], [78 + s * 18 + f, 128], [78 + s * 12 + f, 126], [78 + s * 9 + f, 130], [78 + s * 2, 112]], s < 0 ? 0.45 : 0.2, 2);
      oval(78 + s * 11, 105, 10, 6.5, ball(78 + s * 11 - 2, 103, 12, 8, 0, 0.8), 2, -s * 0.32);
      oval(78 + s * 11, 105, 4, 1.8, 0.02, 0, -s * 0.32);
    }
    oval(78, 107, 6, 6, ball(76, 105, 8, 8, 0.1, 1), 2);
    twinkle(t, 5, 36, 30, 10);
    twinkle(t, 21, 126, 44, 9);
    twinkle(t, 36, 78, 28, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_wheat_sheaf_mono;
},
function(){
const mat_glass_pane_blue_mono = (() => {
  // 透明ガラス板　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    discs.push(a);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 明るさ t（0=黒 1=白）を網点にして一時保存
  function put(x, y, t) {
    if (t === -1 || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1; ids[n] = i; vals[n++] = t > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1;
  }
  // 外側に黒い輪郭を付けて確定
  function commit(line) {
    if (line > 0) {
      const d = discs[line];
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) { const o = i + d[j]; if (o >= 0 && o < N && !msk[o]) g[o] = 1; }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    n = 0;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function poly(p, sh, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof sh === "number", xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  const brushes = [];
  function brush(w) {
    if (brushes[w]) return brushes[w];
    const o = (w - 1) / 2, a = [];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      if ((x - o) * (x - o) + (y - o) * (y - o) <= w * w / 4 + 0.3) a.push([x - Math.floor(o), y - Math.floor(o)]);
    }
    return (brushes[w] = a);
  }
  // 折れ線（c: 1=黒 2=白）
  function line(p, w = 1, c = 1) {
    const b = brush(w);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + dx * k / m), y = Math.round(y0 + dy * k / m);
        for (let j = 0; j < b.length; j++) dot(x + b[j][0], y + b[j][1], c);
      }
    }
  }
  function spark(cx, cy, r) {
    r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2) return;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.sqrt(Math.abs(x) / r) + Math.sqrt(Math.abs(y) / r) <= 1.1) put(cx + x, cy + y, 1);
    }
    commit(2);
  }
  function twinkle(t, at, x, y, r, P = 48) {
    const k = (t - at + P) % P;
    if (k < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][k]);
  }
  // 一度だけ描いて使い回す下地
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k] + o;
      if (i >= 0 && i < N) g[i] = layer.c[k];
    }
  }

  const X0 = 16, Y0 = 34, X1 = 126, Y1 = 140, D = 14, I = 9;
  const pane = bake(() => {
    poly([[X0, Y0], [X0 + D, Y0 - D], [X1 + D, Y0 - D], [X1, Y0]], (x, y) => (y < Y0 - 8 ? 0.97 : 0.66), 3);
    poly([[X1, Y0], [X1 + D, Y0 - D], [X1 + D, Y1 - D], [X1, Y1]], (x, y) => (x > X1 + 8 ? 0.18 : 0.42), 3);
    line([[X1 + 4, Y0 + 2], [X1 + 4, Y1 - 8]], 2, 2);
    line([[X0 + D, Y0 - D + 4], [X1 + D - 6, Y0 - D + 4]], 1, 1);
  });
  const inX0 = X0 + I, inY0 = Y0 + I, inX1 = X1 - I, inY1 = Y1 - I;
  function scene(t) {
    blit(pane);
    const slide = (t % 48) * 6.2 - 60;
    const shine = (x, y) => {
      const d = (x - inX0) + (y - inY0) - slide;
      return (d > 0 && d < 17) || (d > 23 && d < 29);
    };
    // 面取りされた縁
    poly([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], 1, 3);
    poly([[X0, Y0], [X1, Y0], [inX1, inY0], [inX0, inY0]], 0.95, 0);
    poly([[X0, Y0], [inX0, inY0], [inX0, inY1], [X0, Y1]], 0.82, 0);
    poly([[X1, Y0], [X1, Y1], [inX1, inY1], [inX1, inY0]], 0.36, 0);
    poly([[X0, Y1], [inX0, inY1], [inX1, inY1], [X1, Y1]], 0.52, 0);
    poly([[inX0, inY0], [inX1, inY0], [inX1, inY1], [inX0, inY1]], (x, y) => {
      if (shine(x, y)) return 1;
      return 0.87 - ((x - inX0) + (y - inY0)) / 184 * 0.34;
    }, 0);
    for (const [a, b] of [[[X0, Y0], [inX0, inY0]], [[X1, Y0], [inX1, inY0]], [[X1, Y1], [inX1, inY1]], [[X0, Y1], [inX0, inY1]]]) line([a, b], 1, 1);
    line([[inX0, inY0], [inX1, inY0], [inX1, inY1], [inX0, inY1], [inX0, inY0]], 1, 1);
    line([[inX0 + 2, inY1 - 2], [inX0 + 2, inY0 + 2], [inX1 - 2, inY0 + 2]], 1, 2);
    // 固定の照り返し
    line([[inX0 + 9, inY0 + 34], [inX0 + 34, inY0 + 9]], 4, 2);
    line([[inX0 + 9, inY0 + 46], [inX0 + 14, inY0 + 41]], 3, 2);
    line([[inX1 - 34, inY1 - 9], [inX1 - 9, inY1 - 34]], 3, 2);
    line([[inX1 - 21, inY1 - 9], [inX1 - 9, inY1 - 21]], 2, 2);
    twinkle(t, 6, X1, Y0, 12);
    twinkle(t, 22, X0 + 5, Y1 - 5, 9);
    twinkle(t, 36, 70, 26, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_glass_pane_blue_mono;
},
function(){
const inst_acoustic_banjo_mono = (() => {
  // 丸胴のバンジョー　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    discs.push(a);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 明るさ t（0=黒 1=白）を網点にして一時保存
  function put(x, y, t) {
    if (t === -1 || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1; ids[n] = i; vals[n++] = t > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1;
  }
  // 外側に黒い輪郭を付けて確定
  function commit(line) {
    if (line > 0) {
      const d = discs[line];
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) { const o = i + d[j]; if (o >= 0 && o < N && !msk[o]) g[o] = 1; }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    n = 0;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function poly(p, sh, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof sh === "number", xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  function oval(cx, cy, rx, ry, sh, line = 2, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry), flat = typeof sh === "number";
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
        if (u * u + v * v <= 1.02) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function limb(x0, y0, x1, y1, r0, r1, sh, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, flat = typeof sh === "number";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  const brushes = [];
  function brush(w) {
    if (brushes[w]) return brushes[w];
    const o = (w - 1) / 2, a = [];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      if ((x - o) * (x - o) + (y - o) * (y - o) <= w * w / 4 + 0.3) a.push([x - Math.floor(o), y - Math.floor(o)]);
    }
    return (brushes[w] = a);
  }
  // 折れ線（c: 1=黒 2=白）
  function line(p, w = 1, c = 1) {
    const b = brush(w);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + dx * k / m), y = Math.round(y0 + dy * k / m);
        for (let j = 0; j < b.length; j++) dot(x + b[j][0], y + b[j][1], c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 左上から光が当たる球面の明るさ（lo=影 hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function spark(cx, cy, r) {
    r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2) return;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.sqrt(Math.abs(x) / r) + Math.sqrt(Math.abs(y) / r) <= 1.1) put(cx + x, cy + y, 1);
    }
    commit(2);
  }
  function twinkle(t, at, x, y, r, P = 48) {
    const k = (t - at + P) % P;
    if (k < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][k]);
  }
  // 白い音符（黒ふち）。pair=true で連桁
  function note(x, y, pair) {
    x = Math.round(x); y = Math.round(y);
    const head = (hx, hy) => {
      for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) {
        const u = (i * 0.9 - j * 0.42) / 5, v = (j * 0.9 + i * 0.42) / 3.6;
        if (u * u + v * v <= 1.05) put(hx + i, hy + j, 1);
      }
      for (let j = 0; j < 16; j++) for (let i = 3; i < 6; i++) put(hx + i, hy - j, 1);
    };
    head(x, y);
    if (pair) {
      head(x + 12, y - 3);
      for (let i = 3; i < 18; i++) for (let j = 0; j < 4; j++) put(x + i, y - 15 - Math.round((i - 3) / 4) + j, 1);
    } else {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) put(x + 5 + i, y - 15 + i + j, 1);
    }
    commit(2);
    for (const [hx, hy] of pair ? [[x, y], [x + 12, y - 3]] : [[x, y]]) {
      for (let i = -2; i <= 1; i++) { dot(hx + i, hy, 1); dot(hx + i + 1, hy - 1, 1); }
    }
  }
  // 一度だけ描いて使い回す下地
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k] + o;
      if (i >= 0 && i < N) g[i] = layer.c[k];
    }
  }

  const DX = 55, DY = 102, R = 0.7071;
  const along = (s, w) => [35 + s * R + w * R, 122 - s * R + w * R];
  const banjo = bake(() => {
    oval(DX, DY, 40, 40, (x, y) => {
      const a = Math.atan2(y - DY, x - DX);
      return 0.42 + 0.5 * Math.max(0, Math.cos(a + 2.25)) + 0.18 * Math.max(0, Math.cos(a - 0.9));
    }, 3);
    line(arc(DX, DY, 36, 36, 0, Math.PI * 2, 60), 1, 1);
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2 + 0.2;
      const x = DX + Math.cos(a) * 36, y = DY + Math.sin(a) * 36;
      oval(x, y, 2.6, 2.6, ball(x, y, 3, 3, 0.3, 1.5), 1);
    }
    oval(DX, DY, 31, 31, (x, y) => 1.04 - clamp((x - DX + y - DY + 6) / 62) * 0.36, 2);
    // ネック
    poly([along(44, -9), along(130, -7), along(130, 7), along(44, 9)], (x, y) => {
      const w = (x - 35) * R + (y - 122) * R;
      return w < -4 ? 0.62 : w < 3 ? 0.3 : 0.12;
    }, 2);
    for (let s = 52; s < 128; s += 10) line([along(s, -7), along(s, 7)], 1, 2);
    // 糸巻き
    for (const [s, w] of [[134, -1], [134, 1], [146, -1], [146, 1]]) {
      const p = along(s, w * 7), q = along(s, w * 13);
      limb(p[0], p[1], q[0], q[1], 1.2, 1.2, 0.8, 1);
      oval(q[0], q[1], 3.4, 3.4, ball(q[0] - 1, q[1] - 1, 4, 4, 0.35, 1.5), 2);
    }
    poly([along(130, -7), along(137, -9), along(148, -8), along(152, 0), along(148, 8), along(137, 9), along(130, 7)],
      (x, y) => (((x - 35) * R + (y - 122) * R) < 0 ? 0.5 : 0.22), 2);
    const peg = along(92, -12);
    limb(along(92, -7)[0], along(92, -7)[1], peg[0], peg[1], 1.2, 1.2, 0.8, 1);
    oval(peg[0], peg[1], 3.2, 3.2, 0.85, 2);
    line([along(130, -6), along(130, 6)], 3, 2);
    // テールピースと駒
    poly([along(-2, -5), along(10, -7), along(10, 7), along(-2, 5)], (x, y) => (x + y < 156 ? 0.6 : 0.3), 2);
    line([along(20, -10), along(20, 10)], 4, 1);
    line([along(20.5, -7), along(20.5, 7)], 1, 2);
  });
  function scene(t) {
    blit(banjo);
    const amp = [3.2, 2.6, 2, 1.4, 1, 0.6, 0.3, 0.2, 0, 0, 0, 0][t % 12];
    for (let k = 0; k < 5; k++) {
      const w = (k - 2) * 2.7, flip = (t + k) % 2 ? 1 : -1, p = [];
      for (let s = 10; s <= 130; s += 4) {
        const u = s >= 20 && s <= 62 ? Math.sin((s - 20) / 42 * Math.PI) : 0;
        p.push(along(s, w + u * amp * flip));
      }
      const split = 9;
      line(p.slice(0, split + 1), 1, 1);
      line(p.slice(split), 1, k % 2 ? 1 : 2);
    }
    const hop = k => -Math.round(Math.abs(Math.sin((t + k) * Math.PI / 12)) * 7);
    note(22, 42 + hop(0), true);
    note(128, 98 + hop(6), false);
    twinkle(t, 2, 30, 82, 9, 24);
    if ((t % 24) >= 12) twinkle(t, 16, 106, 128, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_acoustic_banjo_mono;
},
function(){
const inst_wood_castanets_mono = (() => {
  // 赤青カスタネット　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    discs.push(a);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 明るさ t（0=黒 1=白）を網点にして一時保存
  function put(x, y, t) {
    if (t === -1 || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1; ids[n] = i; vals[n++] = t > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1;
  }
  // 外側に黒い輪郭を付けて確定
  function commit(line) {
    if (line > 0) {
      const d = discs[line];
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) { const o = i + d[j]; if (o >= 0 && o < N && !msk[o]) g[o] = 1; }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    n = 0;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function poly(p, sh, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof sh === "number", xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  function oval(cx, cy, rx, ry, sh, line = 2, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry), flat = typeof sh === "number";
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
        if (u * u + v * v <= 1.02) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  const brushes = [];
  function brush(w) {
    if (brushes[w]) return brushes[w];
    const o = (w - 1) / 2, a = [];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      if ((x - o) * (x - o) + (y - o) * (y - o) <= w * w / 4 + 0.3) a.push([x - Math.floor(o), y - Math.floor(o)]);
    }
    return (brushes[w] = a);
  }
  // 折れ線（c: 1=黒 2=白）
  function line(p, w = 1, c = 1) {
    const b = brush(w);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + dx * k / m), y = Math.round(y0 + dy * k / m);
        for (let j = 0; j < b.length; j++) dot(x + b[j][0], y + b[j][1], c);
      }
    }
  }
  // 黒ふちの白いひも
  function cord(p, w = 2, e = 2) { line(p, w + e * 2, 1); line(p, w, 2); }
  function bez(a, b, c, d, m = 24) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      r.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 左上から光が当たる球面の明るさ（lo=影 hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  // (ox, oy) を中心に a だけ回した座標系
  function turn(ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const to = (u, v) => [ox + u * c - v * s, oy + u * s + v * c];
    to.map = p => p.map(q => to(q[0], q[1]));
    to.u = (x, y) => (x - ox) * c + (y - oy) * s;
    to.v = (x, y) => (y - oy) * c - (x - ox) * s;
    return to;
  }
  function spark(cx, cy, r) {
    r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2) return;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.sqrt(Math.abs(x) / r) + Math.sqrt(Math.abs(y) / r) <= 1.1) put(cx + x, cy + y, 1);
    }
    commit(2);
  }
  function twinkle(t, at, x, y, r, P = 48) {
    const k = (t - at + P) % P;
    if (k < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][k]);
  }
  // 白い音符（黒ふち）。pair=true で連桁
  function note(x, y, pair) {
    x = Math.round(x); y = Math.round(y);
    const head = (hx, hy) => {
      for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) {
        const u = (i * 0.9 - j * 0.42) / 5, v = (j * 0.9 + i * 0.42) / 3.6;
        if (u * u + v * v <= 1.05) put(hx + i, hy + j, 1);
      }
      for (let j = 0; j < 16; j++) for (let i = 3; i < 6; i++) put(hx + i, hy - j, 1);
    };
    head(x, y);
    if (pair) {
      head(x + 12, y - 3);
      for (let i = 3; i < 18; i++) for (let j = 0; j < 4; j++) put(x + i, y - 15 - Math.round((i - 3) / 4) + j, 1);
    } else {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) put(x + 5 + i, y - 15 + i + j, 1);
    }
    commit(2);
    for (const [hx, hy] of pair ? [[x, y], [x + 12, y - 3]] : [[x, y]]) {
      for (let i = -2; i <= 1; i++) { dot(hx + i, hy, 1); dot(hx + i + 1, hy - 1, 1); }
    }
  }
  // 一度だけ描いて使い回す下地
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k] + o;
      if (i >= 0 && i < N) g[i] = layer.c[k];
    }
  }

  const HX = 27, HY = 94;
  const swing = [0.42, 0.43, 0.4, 0.33, 0.2, 0.04, 0, 0.02, 0.12, 0.25, 0.35, 0.4];
  const lower = bake(() => {
    // 下の青い胴：お椀と内側
    const bowl = arc(79, 101, 52, 37, 0, Math.PI, 32).concat(arc(79, 101, 52, 15, Math.PI, Math.PI * 2, 32));
    const lit = ball(70, 108, 58, 36, 0.02, 0.62);
    poly(bowl, (x, y) => ((x + y) % 7 === 0 && y > 116 ? 0 : lit(x, y)), 3);
    line(bez([36, 112], [46, 126], [60, 132], [76, 133]), 3, 2);
    oval(79, 101, 52, 15, (x, y) => (y < 101 ? 0.3 : 0.62), 2);
    oval(81, 101, 40, 10, (x, y) => 0.04 + clamp((x - 55 + (y - 101) * 3) / 90) * 0.42, 1);
    line(arc(79, 101, 47, 12, 0.3, 2.3), 2, 2);
  });
  function scene(t) {
    const k = t % 12, a = -swing[k], T = turn(HX, HY, a);
    blit(lower);
    // ゴムひも（奥）
    cord(bez([34, 104], [8, 110], [6, 80], T(8, -2)), 3, 2);
    const dome = arc(52, 0, 52, 40, Math.PI, Math.PI * 2, 32).concat(arc(52, 0, 52, 14, 0, Math.PI, 32));
    const top = T.map(dome);
    poly(top, (x, y) => {
      const u = (T.u(x, y) - 52) / 56, v = (T.v(x, y) + 2) / 44;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return 0.06 + 0.86 * clamp(-0.5 * u - 0.6 * v + 0.62 * z) - 0.06;
    }, 3);
    line(T.map(arc(52, -1, 48, 12, 0.12, Math.PI - 0.12)), 1, 1);
    line(T.map(arc(52, -1, 46, 10, 0.5, Math.PI - 0.5)), 1, 2);
    line(T.map(bez([14, -16], [18, -29], [30, -34], [44, -35])), 4, 2);
    const g1 = T(10, -23);
    oval(g1[0], g1[1], 2.4, 2.4, 1, 0);
    // 持ち手の穴とひも（手前）
    const h1 = T(10, -4), h2 = T(22, -7);
    oval(h1[0], h1[1], 3, 3, 0, 1);
    oval(h2[0], h2[1], 3, 3, 0, 1);
    cord(bez(h1, T(4, -22), T(24, -24), h2), 2, 2);
    cord(bez([32, 108], [30, 122], [18, 120], [20, 104]), 2, 2);
    if (k >= 5 && k <= 8) {
      const g2 = (k - 5) * 2;
      for (const [dx, dy] of [[1, -0.55], [1, 0], [1, 0.55]]) cord([[134 + g2 * 0.6 * dx, 96 + dy * (12 + g2)], [142 + g2 * 0.6 * dx, 96 + dy * (20 + g2)]], 2, 2);
    }
    const hop = p => -Math.round(Math.abs(Math.sin((t + p) * Math.PI / 24)) * 8);
    note(20, 46 + hop(0), false);
    note(122, 44 + hop(24), true);
    twinkle(t, 14, 112, 116, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_wood_castanets_mono;
},
function(){
const inst_silver_bell_hand_mono = (() => {
  // 金のハンドベル　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    discs.push(a);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 明るさ t（0=黒 1=白）を網点にして一時保存
  function put(x, y, t) {
    if (t === -1 || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1; ids[n] = i; vals[n++] = t > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1;
  }
  // 外側に黒い輪郭を付けて確定
  function commit(line) {
    if (line > 0) {
      const d = discs[line];
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) { const o = i + d[j]; if (o >= 0 && o < N && !msk[o]) g[o] = 1; }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    n = 0;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function poly(p, sh, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof sh === "number", xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  function oval(cx, cy, rx, ry, sh, line = 2, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry), flat = typeof sh === "number";
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
        if (u * u + v * v <= 1.02) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function limb(x0, y0, x1, y1, r0, r1, sh, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, flat = typeof sh === "number";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  const brushes = [];
  function brush(w) {
    if (brushes[w]) return brushes[w];
    const o = (w - 1) / 2, a = [];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      if ((x - o) * (x - o) + (y - o) * (y - o) <= w * w / 4 + 0.3) a.push([x - Math.floor(o), y - Math.floor(o)]);
    }
    return (brushes[w] = a);
  }
  // 折れ線（c: 1=黒 2=白）
  function line(p, w = 1, c = 1) {
    const b = brush(w);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + dx * k / m), y = Math.round(y0 + dy * k / m);
        for (let j = 0; j < b.length; j++) dot(x + b[j][0], y + b[j][1], c);
      }
    }
  }
  // 黒ふちの白いひも
  function cord(p, w = 2, e = 2) { line(p, w + e * 2, 1); line(p, w, 2); }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 左上から光が当たる球面の明るさ（lo=影 hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  // (ox, oy) を中心に a だけ回した座標系
  function turn(ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const to = (u, v) => [ox + u * c - v * s, oy + u * s + v * c];
    to.map = p => p.map(q => to(q[0], q[1]));
    to.u = (x, y) => (x - ox) * c + (y - oy) * s;
    to.v = (x, y) => (y - oy) * c - (x - ox) * s;
    return to;
  }
  function spark(cx, cy, r) {
    r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2) return;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.sqrt(Math.abs(x) / r) + Math.sqrt(Math.abs(y) / r) <= 1.1) put(cx + x, cy + y, 1);
    }
    commit(2);
  }
  function twinkle(t, at, x, y, r, P = 48) {
    const k = (t - at + P) % P;
    if (k < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][k]);
  }

  const PX = 78, PY = 43;
  const prof = [[13, 17], [20, 22], [24, 30], [27, 38], [29, 53], [31, 66], [35, 74], [43, 80], [45, 84], [43, 88]];
  const bellShape = prof.concat(prof.slice().reverse().map(q => [-q[0], q[1]]));
  const grip = [[-6, 10], [-8, -2], [-9, -12], [-7, -20], [7, -20], [9, -12], [8, -2], [6, 10]];
  function scene(t) {
    const a = 0.19 * Math.sin(t * Math.PI / 12), T = turn(PX, PY, a);
    // 音の波
    const grow = (t % 12) * 1.1;
    for (const [a0, a1] of [[-0.42, 0.34], [Math.PI - 0.34, Math.PI + 0.42]]) {
      cord(arc(78, 92, 53 + grow, 53 + grow, a0, a1), 2, 2);
      if (t % 12 > 3) cord(arc(78, 92, 47 + grow * 0.6, 47 + grow * 0.6, a0 * 0.7 + (a0 > 1 ? 0.94 : 0), a1 * 0.7 + (a1 > 1 ? 0.94 : 0)), 1, 1);
    }
    // 舌
    const cu = 17 * Math.sin(t * Math.PI / 12 - 1.3), c = T(cu, 93);
    limb(T(0, 75)[0], T(0, 75)[1], c[0], c[1], 2.5, 2.5, 0.35, 2);
    oval(c[0], c[1], 8.5, 8.5, ball(c[0] - 2, c[1] - 2, 10, 10, 0.1, 1.2), 3);
    // 鐘
    poly(T.map(bellShape), (x, y) => {
      const u = T.u(x, y), v = T.v(x, y), s = u / (24 + Math.max(0, v - 30) * 0.3);
      if (v > 80) return u < -8 ? 0.95 : u < 22 ? 0.62 : 0.28;
      if (s > -0.68 && s < -0.38) return 1;
      let l = 0.9 - 0.28 * s - 0.55 * Math.max(0, 1 - Math.abs(s - 0.5) * 3);
      if (s < -0.85) l = 0.45;
      if (v < 24) l += 0.1;
      return l - Math.max(0, v - 72) * 0.012;
    }, 3);
    line(T.map([[-42, 80], [-20, 82.5], [0, 83], [20, 82.5], [42, 80]]), 2, 1);
    line(T.map([[-28, 68], [-10, 70.5], [8, 70.5], [28, 68]]), 1, 1);
    line(T.map([[-23, 30], [-8, 32], [8, 32], [23, 30]]), 1, 1);
    line(T.map([[-15, 24], [-20, 36], [-21, 56]]), 2, 2);
    // 口金と持ち手
    poly(T.map([[-13, 9], [13, 9], [15, 18], [-15, 18]]), (x, y) => { const u = T.u(x, y); return u < -6 ? 1.1 : u < 6 ? 0.7 : 0.3; }, 2);
    line(T.map([[-13, 13], [13, 13]]), 1, 1);
    poly(T.map(grip), (x, y) => { const u = T.u(x, y); return u < -2 ? 0.2 : 0.02; }, 2);
    line(T.map([[-4, 4], [-5, -12], [-4, -18]]), 2, 2);
    for (const v of [0, -6, -12]) line(T.map([[1, v], [6, v - 1]]), 1, 2);
    const k = T(0, -24);
    oval(k[0], k[1], 10, 9, ball(k[0] - 1, k[1] - 1, 11, 10, -0.02, 0.75), 2, a);
    oval(k[0] - 3, k[1] - 3, 2, 1.6, 1, 0);
    twinkle(t, 3, 52, 112, 11);
    twinkle(t, 19, 104, 70, 9);
    twinkle(t, 35, 66, 66, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_silver_bell_hand_mono;
},
function(){
const inst_melodica_blue_mono = (() => {
  // 青い鍵盤ハーモニカ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    discs.push(a);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 明るさ t（0=黒 1=白）を網点にして一時保存
  function put(x, y, t) {
    if (t === -1 || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1; ids[n] = i; vals[n++] = t > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1;
  }
  // 外側に黒い輪郭を付けて確定
  function commit(line) {
    if (line > 0) {
      const d = discs[line];
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) { const o = i + d[j]; if (o >= 0 && o < N && !msk[o]) g[o] = 1; }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    n = 0;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function poly(p, sh, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof sh === "number", xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  function oval(cx, cy, rx, ry, sh, line = 2, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry), flat = typeof sh === "number";
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
        if (u * u + v * v <= 1.02) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function limb(x0, y0, x1, y1, r0, r1, sh, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, flat = typeof sh === "number";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  const brushes = [];
  function brush(w) {
    if (brushes[w]) return brushes[w];
    const o = (w - 1) / 2, a = [];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      if ((x - o) * (x - o) + (y - o) * (y - o) <= w * w / 4 + 0.3) a.push([x - Math.floor(o), y - Math.floor(o)]);
    }
    return (brushes[w] = a);
  }
  // 折れ線（c: 1=黒 2=白）
  function line(p, w = 1, c = 1) {
    const b = brush(w);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + dx * k / m), y = Math.round(y0 + dy * k / m);
        for (let j = 0; j < b.length; j++) dot(x + b[j][0], y + b[j][1], c);
      }
    }
  }
  function bez(a, b, c, d, m = 24) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      r.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return r;
  }
  function spark(cx, cy, r) {
    r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2) return;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.sqrt(Math.abs(x) / r) + Math.sqrt(Math.abs(y) / r) <= 1.1) put(cx + x, cy + y, 1);
    }
    commit(2);
  }
  function twinkle(t, at, x, y, r, P = 48) {
    const k = (t - at + P) % P;
    if (k < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][k]);
  }
  // 白い音符（黒ふち）。pair=true で連桁
  function note(x, y, pair) {
    x = Math.round(x); y = Math.round(y);
    const head = (hx, hy) => {
      for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) {
        const u = (i * 0.9 - j * 0.42) / 5, v = (j * 0.9 + i * 0.42) / 3.6;
        if (u * u + v * v <= 1.05) put(hx + i, hy + j, 1);
      }
      for (let j = 0; j < 16; j++) for (let i = 3; i < 6; i++) put(hx + i, hy - j, 1);
    };
    head(x, y);
    if (pair) {
      head(x + 12, y - 3);
      for (let i = 3; i < 18; i++) for (let j = 0; j < 4; j++) put(x + i, y - 15 - Math.round((i - 3) / 4) + j, 1);
    } else {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) put(x + 5 + i, y - 15 + i + j, 1);
    }
    commit(2);
    for (const [hx, hy] of pair ? [[x, y], [x + 12, y - 3]] : [[x, y]]) {
      for (let i = -2; i <= 1; i++) { dot(hx + i, hy, 1); dot(hx + i + 1, hy - 1, 1); }
    }
  }
  // 一度だけ描いて使い回す下地
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k] + o;
      if (i >= 0 && i < N) g[i] = layer.c[k];
    }
  }

  const KX = 29, KW = 8, KEYS = 12;
  const shell = bake(() => {
    poly([[18, 74], [28, 62], [138, 62], [132, 74]], (x, y) => (y < 66 ? 1 : 0.8), 3);
    poly([[132, 74], [138, 62], [141, 66], [141, 118], [132, 128]], (x, y) => (x > 137 ? 0.2 : 0.36), 3);
    poly([[20, 74], [132, 74], [132, 128], [20, 128], [15, 122], [15, 80]], (x, y) => {
      if (y < 78) return 0.95;
      if (y > 120) return 0.34 - (x - 15) / 700;
      return 0.66 - (x - 15) / 420;
    }, 3);
    line([[24, 77], [128, 77]], 2, 2);
    line([[40, 68], [120, 68]], 1, 1);
    for (let x = 58; x <= 104; x += 6) oval(x, 124, 1.6, 1.6, 0, 0);
    oval(136.5, 80, 2.2, 3, 0.9, 1);
    oval(24, 122, 2.5, 2.5, 1, 1);
  });
  function keyboard(t) {
    const pos = (t % 24) * 0.6 - 1;
    poly([[KX - 3, 80], [KX + KEYS * KW + 2, 80], [KX + KEYS * KW + 2, 119], [KX - 3, 119]], 0, 1);
    const down = i => pos >= i && pos < i + 1.2;
    for (let i = 0; i < KEYS; i++) {
      const x = KX + i * KW, d = down(i) ? 3 : 0;
      poly([[x, 82 + d], [x + KW - 2, 82 + d], [x + KW - 2, 113 + d], [x, 113 + d]],
        d ? (px, py) => (py > 104 ? 0.42 : 0.72) : (px, py) => (py > 108 ? 0.72 : px > x + 4 ? 0.92 : 1), 0);
    }
    for (let i = 0; i < KEYS - 1; i++) {
      if (i % 7 === 2 || i % 7 === 6) continue;
      const x = KX + i * KW + 4;
      poly([[x, 81], [x + 6, 81], [x + 6, 99], [x, 99]], 0, 1);
      line([[x + 2, 83], [x + 2, 94]], 1, 2);
    }
    for (let i = 0; i < KEYS; i++) {
      if (down(i) && pos - i < 0.8) spark(KX + i * KW + 3, 70, 9);
    }
  }
  const hosePath = bez([19, 98], [7, 92], [14, 30], [46, 34], 48);
  function scene(t) {
    blit(shell);
    keyboard(t);
    // 吹き口ホース
    line(hosePath, 11, 1);
    line(hosePath, 7, 2);
    for (let i = 5; i < 46; i += 3) {
      const a = hosePath[i - 1], b = hosePath[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const nx = -(b[1] - a[1]) / L * 3.2, ny = (b[0] - a[0]) / L * 3.2, p = hosePath[i];
      line([[p[0] - nx, p[1] - ny], [p[0] + nx, p[1] + ny]], 1, 1);
    }
    limb(16, 98, 22, 100, 7, 7, (x, y) => (y < 97 ? 0.95 : 0.3), 2);
    poly([[44, 28], [56, 28], [58, 30], [70, 31], [70, 37], [58, 38], [56, 40], [44, 40]], (x, y) => (y < 32 ? 1 : y < 36 ? 0.78 : 0.35), 2);
    line([[55, 29], [55, 39]], 1, 1);
    const hop = k => -Math.round(Math.abs(Math.sin((t + k) * Math.PI / 24)) * 9);
    note(84, 48 + hop(0), false);
    note(112, 46 + hop(16), true);
    twinkle(t, 30, 135, 122, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_melodica_blue_mono;
},
function(){
const inst_cajon_wood_mono = (() => {
  // 木箱カホン　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    discs.push(a);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 明るさ t（0=黒 1=白）を網点にして一時保存
  function put(x, y, t) {
    if (t === -1 || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1; ids[n] = i; vals[n++] = t > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1;
  }
  // 外側に黒い輪郭を付けて確定
  function commit(line) {
    if (line > 0) {
      const d = discs[line];
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) { const o = i + d[j]; if (o >= 0 && o < N && !msk[o]) g[o] = 1; }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    n = 0;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function poly(p, sh, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof sh === "number", xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  function oval(cx, cy, rx, ry, sh, line = 2, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry), flat = typeof sh === "number";
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
        if (u * u + v * v <= 1.02) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  const brushes = [];
  function brush(w) {
    if (brushes[w]) return brushes[w];
    const o = (w - 1) / 2, a = [];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      if ((x - o) * (x - o) + (y - o) * (y - o) <= w * w / 4 + 0.3) a.push([x - Math.floor(o), y - Math.floor(o)]);
    }
    return (brushes[w] = a);
  }
  // 折れ線（c: 1=黒 2=白）
  function line(p, w = 1, c = 1) {
    const b = brush(w);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + dx * k / m), y = Math.round(y0 + dy * k / m);
        for (let j = 0; j < b.length; j++) dot(x + b[j][0], y + b[j][1], c);
      }
    }
  }
  // 黒ふちの白いひも
  function cord(p, w = 2, e = 2) { line(p, w + e * 2, 1); line(p, w, 2); }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 左上から光が当たる球面の明るさ（lo=影 hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function spark(cx, cy, r) {
    r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2) return;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.sqrt(Math.abs(x) / r) + Math.sqrt(Math.abs(y) / r) <= 1.1) put(cx + x, cy + y, 1);
    }
    commit(2);
  }
  function twinkle(t, at, x, y, r, P = 48) {
    const k = (t - at + P) % P;
    if (k < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][k]);
  }
  // 白い音符（黒ふち）。pair=true で連桁
  function note(x, y, pair) {
    x = Math.round(x); y = Math.round(y);
    const head = (hx, hy) => {
      for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) {
        const u = (i * 0.9 - j * 0.42) / 5, v = (j * 0.9 + i * 0.42) / 3.6;
        if (u * u + v * v <= 1.05) put(hx + i, hy + j, 1);
      }
      for (let j = 0; j < 16; j++) for (let i = 3; i < 6; i++) put(hx + i, hy - j, 1);
    };
    head(x, y);
    if (pair) {
      head(x + 12, y - 3);
      for (let i = 3; i < 18; i++) for (let j = 0; j < 4; j++) put(x + i, y - 15 - Math.round((i - 3) / 4) + j, 1);
    } else {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) put(x + 5 + i, y - 15 + i + j, 1);
    }
    commit(2);
    for (const [hx, hy] of pair ? [[x, y], [x + 12, y - 3]] : [[x, y]]) {
      for (let i = -2; i <= 1; i++) { dot(hx + i, hy, 1); dot(hx + i + 1, hy - 1, 1); }
    }
  }

  function grainTone(u, v, base) {
    const w = u + 2.6 * Math.sin(v * 0.055 + Math.floor(u / 17)) + 1.2 * Math.sin(v * 0.17);
    return ((w % 8) + 8) % 8 < 1.2 ? base - 0.42 : base;
  }
  function cajon(dy) {
    const top = 46 + dy;
    poly([[36, top], [56, top - 16], [126, top - 16], [106, top]], (x, y) => grainTone(y * 2.2, x, 1.05 - (x - 40) / 420), 3);
    poly([[106, top], [126, top - 16], [126, 124], [106, 140]], (x, y) => grainTone(x * 1.6, y, 0.45 - (x - 106) / 120), 3);
    poly([[36, top], [106, top], [106, 140], [36, 140]], (x, y) => grainTone(x, y - dy, 0.96 - (x - 36) / 250 - (y - top) / 320), 3);
    line([[38, top + 2], [104, top + 2]], 2, 2);
    line([[41, top + 6], [101, top + 6], [101, 135], [41, 135], [41, top + 6]], 1, 1);
    for (const [x, y] of [[46, top + 11], [96, top + 11], [46, 130], [96, 130], [46, 88], [96, 88]]) {
      oval(x, y, 2.6, 2.6, ball(x, y, 3, 3, 0.1, 1.4), 1);
      dot(x, y, 1);
    }
    oval(71, 108, 19, 19, (x, y) => (x + y > 180 ? 1 : 0.55), 2);
    oval(71, 108, 15, 15, (x, y) => clamp(((x - 71) + (y - 108) - 6) / 50), 1);
    line(arc(71, 108, 17, 17, 3.4, 4.6), 1, 2);
  }
  function scene(t) {
    const k = t % 12, dy = [4, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0][k];
    oval(78, 144, 52, 4, (x, y) => ((x + y) & 1 ? 0 : -1), 0);
    for (const x of [42, 98, 118]) oval(x, x > 110 ? 129 : 141, 5, 4, 0.1, 2);
    cajon(dy);
    // 丸い音の波
    const grow = k * 1.1;
    for (const side of [-1, 1]) {
      const c = side < 0 ? Math.PI : 0, cx = side < 0 ? 63 : 99;
      cord(arc(cx, 90, 37 + grow, 37 + grow, c - 0.48, c + 0.48), 2, 2);
      if (k > 3) cord(arc(cx, 90, 33 + grow * 0.45, 33 + grow * 0.45, c - 0.24, c + 0.24), 1, 1);
    }
    // 打面の衝撃
    if (k < 5) {
      const r = 6 + k * 2.4;
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.39, r1 = r + (i % 2 ? 7 : 11) - k;
        cord([[71 + Math.cos(a) * r, 70 + Math.sin(a) * r * 0.8], [71 + Math.cos(a) * r1, 70 + Math.sin(a) * r1 * 0.8]], 2, 1);
      }
      if (k < 3) spark(71, 70, 10 - k * 2);
    }
    note(25, 36 - Math.round(Math.abs(Math.sin(t * Math.PI / 24)) * 9), false);
    twinkle(t, 8, 116, 38, 9);
    twinkle(t, 32, 48, 70, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_cajon_wood_mono;
},
function(){
const inst_ocarina_blue_mono = (() => {
  // 青いオカリナ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    discs.push(a);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 明るさ t（0=黒 1=白）を網点にして一時保存
  function put(x, y, t) {
    if (t === -1 || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1; ids[n] = i; vals[n++] = t > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1;
  }
  // 外側に黒い輪郭を付けて確定
  function commit(line) {
    if (line > 0) {
      const d = discs[line];
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) { const o = i + d[j]; if (o >= 0 && o < N && !msk[o]) g[o] = 1; }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    n = 0;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function poly(p, sh, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof sh === "number", xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  function oval(cx, cy, rx, ry, sh, line = 2, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry), flat = typeof sh === "number";
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
        if (u * u + v * v <= 1.02) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  const brushes = [];
  function brush(w) {
    if (brushes[w]) return brushes[w];
    const o = (w - 1) / 2, a = [];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      if ((x - o) * (x - o) + (y - o) * (y - o) <= w * w / 4 + 0.3) a.push([x - Math.floor(o), y - Math.floor(o)]);
    }
    return (brushes[w] = a);
  }
  // 折れ線（c: 1=黒 2=白）
  function line(p, w = 1, c = 1) {
    const b = brush(w);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + dx * k / m), y = Math.round(y0 + dy * k / m);
        for (let j = 0; j < b.length; j++) dot(x + b[j][0], y + b[j][1], c);
      }
    }
  }
  // 黒ふちの白いひも
  function cord(p, w = 2, e = 2) { line(p, w + e * 2, 1); line(p, w, 2); }
  function bez(a, b, c, d, m = 24) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      r.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 左上から光が当たる球面の明るさ（lo=影 hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(cx, cy, r) {
    r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2) return;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.sqrt(Math.abs(x) / r) + Math.sqrt(Math.abs(y) / r) <= 1.1) put(cx + x, cy + y, 1);
    }
    commit(2);
  }
  function twinkle(t, at, x, y, r, P = 48) {
    const k = (t - at + P) % P;
    if (k < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][k]);
  }
  // 白い音符（黒ふち）。pair=true で連桁
  function note(x, y, pair) {
    x = Math.round(x); y = Math.round(y);
    const head = (hx, hy) => {
      for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) {
        const u = (i * 0.9 - j * 0.42) / 5, v = (j * 0.9 + i * 0.42) / 3.6;
        if (u * u + v * v <= 1.05) put(hx + i, hy + j, 1);
      }
      for (let j = 0; j < 16; j++) for (let i = 3; i < 6; i++) put(hx + i, hy - j, 1);
    };
    head(x, y);
    if (pair) {
      head(x + 12, y - 3);
      for (let i = 3; i < 18; i++) for (let j = 0; j < 4; j++) put(x + i, y - 15 - Math.round((i - 3) / 4) + j, 1);
    } else {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) put(x + 5 + i, y - 15 + i + j, 1);
    }
    commit(2);
    for (const [hx, hy] of pair ? [[x, y], [x + 12, y - 3]] : [[x, y]]) {
      for (let i = -2; i <= 1; i++) { dot(hx + i, hy, 1); dot(hx + i + 1, hy - 1, 1); }
    }
  }
  // 一度だけ描いて使い回す下地
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k] + o;
      if (i >= 0 && i < N) g[i] = layer.c[k];
    }
  }
  // 輪郭からの距離でふくらみを作り、左上光の明るさを返す
  function pillow(p, R) {
    const H = new Float32Array(N), L = new Float32Array(N);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0)); x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let inside = false, d = 1e9;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], bx = p[i][0] - ax, by = p[i][1] - ay;
        if ((ay <= y) !== (ay + by <= y) && x < ax + (y - ay) * bx / by) inside = !inside;
        const t = clamp(((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by || 1));
        const ex = x - ax - t * bx, ey = y - ay - t * by;
        d = Math.min(d, ex * ex + ey * ey);
      }
      if (!inside) continue;
      const k = 1 - Math.min(Math.sqrt(d), R) / R;
      H[y * S + x] = Math.sqrt(1 - k * k) * R * 0.8;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      const nx = (H[i - 1] - H[i + 1]) / 2, ny = (H[i - S] - H[i + S]) / 2;
      L[i] = clamp((-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1));
    }
    return (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? L[y * S + x] : 0);
  }

  const bodyPts = [];
  for (let i = 0; i < 64; i++) {
    const a = i / 64 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const x = c * 56 + (c > 0.9 ? (c - 0.9) * 40 : 0);
    const y = s * 32 * (1 - 0.3 * Math.max(0, c)) - (c > 0 ? c * c * 5 : 0);
    bodyPts.push([83 + x * 0.99 - y * -0.12, 97 + y * 0.99 - x * 0.12]);
  }
  const mouth = [[37, 57], [53, 49], [70, 74], [48, 86]];
  const puff = pillow(bodyPts, 30);
  const ocarina = bake(() => {
    poly(mouth, 0, 3);
    poly(bodyPts, 0, 3);
    poly(mouth, (x, y) => {
      const u = (x - 37) * 0.86 - (y - 57) * 0.5;
      return u < 4 ? 0.82 : u < 11 ? 0.64 : 0.3;
    }, 0);
    poly(bodyPts, (x, y) => {
      const l = puff(x, y), h = hash(x, y);
      if (h > 0.988) return 1;
      return (l - 0.28) * 1.2 + 0.22;
    }, 0);
    line([[37, 57], [53, 49]], 4, 1);
    line([[41, 55], [49, 51]], 2, 2);
    line(arc(83, 96, 45, 23, 3.45, 4.35), 4, 2);
    line(arc(83, 96, 45, 23, 4.55, 4.75), 3, 2);
    poly([[56, 83], [66, 80], [68, 86], [58, 89]], 0, 1);
    line([[59, 90], [68, 87]], 1, 2);
    for (const [x, y, r] of [[77, 92, 5], [93, 87, 5], [109, 85, 4.4], [123, 85, 3.4], [72, 108, 4], [87, 106, 4.6], [102, 103, 4.6], [116, 99, 3.6]]) {
      oval(x, y, r, r * 0.82, 0, 1, -0.12);
      line(arc(x, y, r + 1, r * 0.82 + 1, 0.25, 2.3, 10), 1, 2);
    }
  });
  function scene(t) {
    const dy = Math.round(2.4 * Math.sin(t * Math.PI / 24)), sw = 3 * Math.sin(t * Math.PI / 24 - 1.2);
    const strap = bez([56, 82 + dy], [-6 + sw, 92], [16 + sw, 150], [58, 138], 32)
      .concat(bez([58, 138], [86 - sw, 130], [108, 144], [113, 114 + dy], 24).slice(1));
    cord(strap, 2, 2);
    blit(ocarina, 0, dy);
    // ひも通しと飾り玉
    oval(56, 81 + dy, 4.5, 4.5, 0.75, 2);
    oval(56, 81 + dy, 1.6, 1.6, 0, 0);
    const bead = strap[26];
    oval(bead[0], bead[1], 6.5, 6.5, ball(bead[0] - 1, bead[1] - 1, 8, 8, 0.05, 1.2), 2);
    oval(bead[0] - 2, bead[1] - 2, 1.5, 1.5, 1, 0);
    // 吹き口から昇る音の光粒
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48;
      const x = 41 - 17 * p + Math.sin(p * 7) * 8, y = 43 + dy - p * 29;
      const r = 2 + Math.sin(Math.PI * Math.min(1, p * 1.15)) * 3.6;
      if (i % 2) spark(x, y, r * 2);
      else {
        oval(x, y, r, r, 0.95, 2);
        oval(x + 1, y + 1, r * 0.4, r * 0.4, 0.35, 0);
      }
    }
    note(92, 46 - Math.round(Math.abs(Math.sin(t * Math.PI / 24)) * 8), true);
    note(126, 60 - Math.round(Math.abs(Math.cos(t * Math.PI / 24)) * 7), false);
    twinkle(t, 14, 134, 106, 9);
    twinkle(t, 36, 56, 108, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_ocarina_blue_mono;
},
function(){
const inst_conga_drum_mono = (() => {
  // 赤いコンガ太鼓　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    discs.push(a);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 明るさ t（0=黒 1=白）を網点にして一時保存
  function put(x, y, t) {
    if (t === -1 || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1; ids[n] = i; vals[n++] = t > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1;
  }
  // 外側に黒い輪郭を付けて確定
  function commit(line) {
    if (line > 0) {
      const d = discs[line];
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) { const o = i + d[j]; if (o >= 0 && o < N && !msk[o]) g[o] = 1; }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    n = 0;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function poly(p, sh, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof sh === "number", xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  function oval(cx, cy, rx, ry, sh, line = 2, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry), flat = typeof sh === "number";
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
        if (u * u + v * v <= 1.02) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function limb(x0, y0, x1, y1, r0, r1, sh, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, flat = typeof sh === "number";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  const brushes = [];
  function brush(w) {
    if (brushes[w]) return brushes[w];
    const o = (w - 1) / 2, a = [];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      if ((x - o) * (x - o) + (y - o) * (y - o) <= w * w / 4 + 0.3) a.push([x - Math.floor(o), y - Math.floor(o)]);
    }
    return (brushes[w] = a);
  }
  // 折れ線（c: 1=黒 2=白）
  function line(p, w = 1, c = 1) {
    const b = brush(w);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + dx * k / m), y = Math.round(y0 + dy * k / m);
        for (let j = 0; j < b.length; j++) dot(x + b[j][0], y + b[j][1], c);
      }
    }
  }
  // 黒ふちの白いひも
  function cord(p, w = 2, e = 2) { line(p, w + e * 2, 1); line(p, w, 2); }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 左上から光が当たる球面の明るさ（lo=影 hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function spark(cx, cy, r) {
    r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2) return;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.sqrt(Math.abs(x) / r) + Math.sqrt(Math.abs(y) / r) <= 1.1) put(cx + x, cy + y, 1);
    }
    commit(2);
  }
  function twinkle(t, at, x, y, r, P = 48) {
    const k = (t - at + P) % P;
    if (k < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][k]);
  }
  // 一度だけ描いて使い回す下地
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k] + o;
      if (i >= 0 && i < N) g[i] = layer.c[k];
    }
  }

  const widths = [[40, 36], [56, 43], [74, 46], [94, 42], [118, 33], [139, 27]];
  function half(y) {
    for (let i = 1; i < widths.length; i++) {
      const [y0, w0] = widths[i - 1], [y1, w1] = widths[i];
      if (y <= y1) return w0 + (w1 - w0) * clamp((y - y0) / (y1 - y0));
    }
    return 27;
  }
  const barrel = [];
  for (let y = 40; y <= 139; y += 3) barrel.push([78 - half(y), y]);
  barrel.push(...arc(78, 139, 27, 7, Math.PI, 0, 16));
  for (let y = 139; y >= 40; y -= 3) barrel.push([78 + half(y), y]);
  const drum = bake(() => {
    poly(barrel, (x, y) => {
      const u = (x - 78) / half(y);
      if (u > -0.66 && u < -0.44) return u < -0.52 && u > -0.6 ? 1 : 0.72;
      return 0.44 - u * 0.3 - Math.max(0, u - 0.7) * 0.5;
    }, 3);
    for (const k of [-0.82, -0.27, 0.08, 0.43, 0.76]) {
      const p = [];
      for (let y = 56; y <= 134; y += 6) p.push([78 + k * half(y), y + 6 * Math.sqrt(1 - k * k)]);
      line(p, 1, 1);
    }
    // 金具
    for (const k of [-0.86, -0.36, 0.28, 0.82]) {
      const base = 6 * Math.sqrt(1 - k * k), x = 78 + k * 40;
      limb(x, 50 + base, 78 + k * half(86), 84 + base, 1.6, 1.6, k < 0 ? 1 : 0.7, 2);
      oval(78 + k * half(86), 86 + base, 5, 6, ball(78 + k * half(86) - 2, 84 + base, 6, 7, 0.15, 1.4), 2);
      dot(Math.round(78 + k * half(86)), Math.round(86 + base), 1);
      limb(x, 45 + base, x, 54 + base, 3.4, 2.2, k < 0 ? 0.9 : 0.55, 2);
    }
    // 下の金輪
    const foot = arc(78, 134, 29, 7, 0, Math.PI, 24).concat(arc(78, 141, 27, 7, Math.PI, 0, 24));
    poly(foot, (x, y) => { const u = (x - 78) / 29; return u > -0.6 && u < -0.3 ? 1 : 0.7 - u * 0.45; }, 2);
  });
  function head(dy) {
    const ring = arc(78, 40 + dy, 40, 13, 0, Math.PI, 32).concat(arc(78, 48 + dy, 39, 13, Math.PI, 0, 32));
    poly(ring, (x, y) => { const u = (x - 78) / 40; return u > -0.62 && u < -0.34 ? 1 : 0.66 - u * 0.42; }, 3);
    line(arc(78, 44 + dy, 40, 13, 0.08, Math.PI - 0.08, 32), 1, 1);
    oval(78, 40 + dy, 40, 13, (x, y) => (x < 66 ? 1 : 0.75), 2);
    oval(78, 40 + dy, 35, 10.5, (x, y) => 1.02 - clamp((x - 60) / 60) * 0.3 - clamp((y - 40 - dy) / 30) * 0.15, 1);
  }
  function scene(t) {
    const k = t % 12, dy = [3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0][k];
    oval(78, 147, 42, 4, (x, y) => ((x + y) & 1 ? 0 : -1), 0);
    const grow = k * 1.2;
    for (const c of [0, Math.PI]) {
      cord(arc(78, 62, 51 + grow, 51 + grow, c - 0.4, c + 0.4), 2, 2);
      if (k > 3) cord(arc(78, 62, 48 + grow * 0.4, 48 + grow * 0.4, c - 0.18, c + 0.18), 1, 1);
    }
    blit(drum);
    head(dy);
    if (k < 7) {
      line(arc(78, 40 + dy, 5 + k * 4, 1.8 + k * 1.2, 0, Math.PI * 2, 40), 1, 1);
      if (k < 4) {
        spark(78, 39 + dy, 9 - k);
        for (const [sx, sy] of [[-1, 0.6], [-0.5, 1], [0.5, 1], [1, 0.6]]) {
          const r = 12 + k * 3;
          cord([[78 + sx * r, 28 - sy * r * 0.5], [78 + sx * (r + 8), 28 - sy * (r + 6) * 0.6]], 2, 1);
        }
      }
    }
    twinkle(t, 6, 40, 100, 9);
    twinkle(t, 30, 116, 46, 10);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_conga_drum_mono;
},
function(){
const inst_metronome_wood_mono = (() => {
  // 木製メトロノーム　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    discs.push(a);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 明るさ t（0=黒 1=白）を網点にして一時保存
  function put(x, y, t) {
    if (t === -1 || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1; ids[n] = i; vals[n++] = t > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1;
  }
  // 外側に黒い輪郭を付けて確定
  function commit(line) {
    if (line > 0) {
      const d = discs[line];
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) { const o = i + d[j]; if (o >= 0 && o < N && !msk[o]) g[o] = 1; }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    n = 0;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function poly(p, sh, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof sh === "number", xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  function oval(cx, cy, rx, ry, sh, line = 2, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry), flat = typeof sh === "number";
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
        if (u * u + v * v <= 1.02) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function limb(x0, y0, x1, y1, r0, r1, sh, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, flat = typeof sh === "number";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) put(x, y, flat ? sh : sh(x, y));
      }
    }
    commit(line);
  }
  const brushes = [];
  function brush(w) {
    if (brushes[w]) return brushes[w];
    const o = (w - 1) / 2, a = [];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      if ((x - o) * (x - o) + (y - o) * (y - o) <= w * w / 4 + 0.3) a.push([x - Math.floor(o), y - Math.floor(o)]);
    }
    return (brushes[w] = a);
  }
  // 折れ線（c: 1=黒 2=白）
  function line(p, w = 1, c = 1) {
    const b = brush(w);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + dx * k / m), y = Math.round(y0 + dy * k / m);
        for (let j = 0; j < b.length; j++) dot(x + b[j][0], y + b[j][1], c);
      }
    }
  }
  // 黒ふちの白いひも
  function cord(p, w = 2, e = 2) { line(p, w + e * 2, 1); line(p, w, 2); }
  // 左上から光が当たる球面の明るさ（lo=影 hi=光）
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  // (ox, oy) を中心に a だけ回した座標系
  function turn(ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const to = (u, v) => [ox + u * c - v * s, oy + u * s + v * c];
    to.map = p => p.map(q => to(q[0], q[1]));
    to.u = (x, y) => (x - ox) * c + (y - oy) * s;
    to.v = (x, y) => (y - oy) * c - (x - ox) * s;
    return to;
  }
  function spark(cx, cy, r) {
    r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2) return;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.sqrt(Math.abs(x) / r) + Math.sqrt(Math.abs(y) / r) <= 1.1) put(cx + x, cy + y, 1);
    }
    commit(2);
  }
  function twinkle(t, at, x, y, r, P = 48) {
    const k = (t - at + P) % P;
    if (k < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][k]);
  }
  // 白い音符（黒ふち）。pair=true で連桁
  function note(x, y, pair) {
    x = Math.round(x); y = Math.round(y);
    const head = (hx, hy) => {
      for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) {
        const u = (i * 0.9 - j * 0.42) / 5, v = (j * 0.9 + i * 0.42) / 3.6;
        if (u * u + v * v <= 1.05) put(hx + i, hy + j, 1);
      }
      for (let j = 0; j < 16; j++) for (let i = 3; i < 6; i++) put(hx + i, hy - j, 1);
    };
    head(x, y);
    if (pair) {
      head(x + 12, y - 3);
      for (let i = 3; i < 18; i++) for (let j = 0; j < 4; j++) put(x + i, y - 15 - Math.round((i - 3) / 4) + j, 1);
    } else {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) put(x + 5 + i, y - 15 + i + j, 1);
    }
    commit(2);
    for (const [hx, hy] of pair ? [[x, y], [x + 12, y - 3]] : [[x, y]]) {
      for (let i = -2; i <= 1; i++) { dot(hx + i, hy, 1); dot(hx + i + 1, hy - 1, 1); }
    }
  }
  // 一度だけ描いて使い回す下地
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k] + o;
      if (i >= 0 && i < N) g[i] = layer.c[k];
    }
  }

  const wood = bake(() => {
    poly([[92, 26], [104, 24], [136, 126], [122, 135]], (x, y) => {
      const u = x - y * 0.3;
      return ((u % 7) + 7) % 7 < 1.2 ? 0.04 : 0.26;
    }, 3);
    poly([[64, 26], [78, 14], [92, 26]], (x, y) => (x < 78 ? 0.85 : 0.4), 3);
    poly([[78, 14], [91, 12], [104, 24], [92, 26]], 0.22, 3);
    poly([[64, 26], [92, 26], [122, 135], [34, 135]], (x, y) => {
      const u = (x - 78) / (14 + (y - 26) * 0.275);
      const w = u * 24 + 2 * Math.sin(y * 0.08 + u * 3);
      return ((w % 6) + 6) % 6 < 1.1 ? 0.2 : 0.62 - u * 0.2;
    }, 3);
    line([[66, 29], [39, 131]], 2, 2);
    // 目盛り板
    poly([[68, 33], [88, 33], [103, 104], [53, 104]], (x, y) => 1 - clamp((x - 70) / 40) * 0.2, 3);
    for (let i = 0; i < 12; i++) {
      const y = 38 + i * 5.5, w = 7 + (y - 33) * 0.22;
      line([[78 - w, y], [78 - w + (i % 3 ? 4 : 7), y]], 1, 1);
      line([[78 + w, y], [78 + w - (i % 3 ? 4 : 7), y]], 1, 1);
    }
    // 台座
    poly([[122, 135], [136, 126], [138, 134], [126, 143]], 0.14, 3);
    poly([[32, 135], [124, 135], [126, 143], [30, 143]], (x, y) => (y < 138 ? 0.85 : 0.4 - (x - 30) / 400), 3);
    // ゼンマイの鍵
    limb(119, 98, 135, 94, 2.5, 2.5, 0.75, 2);
    oval(139, 88, 4.5, 6, ball(138, 86, 6, 7, 0.3, 1.4), 2, 0.25);
    oval(141, 100, 4.5, 6, ball(140, 98, 6, 7, 0.1, 1.1), 2, -0.35);
  });
  function scene(t) {
    const s = Math.sin(t * Math.PI / 12), a = 0.38 * s, T = turn(78, 115, a);
    blit(wood);
    // 振り子
    const tip = T(0, -92);
    line([T(0, 0), tip], 7, 1);
    line([T(0, 0), tip], 3, 2);
    oval(tip[0], tip[1], 3.5, 3.5, ball(tip[0] - 1, tip[1] - 1, 4, 4, 0.3, 1.5), 2);
    poly(T.map([[-10, -68], [10, -68], [6, -52], [-6, -52]]), (x, y) => { const u = T.u(x, y); return u < -3 ? 1.05 : u < 3 ? 0.65 : 0.3; }, 3);
    line(T.map([[-7, -62], [7, -62]]), 1, 1);
    line(T.map([[0, -67], [0, -55]]), 1, 1);
    // 軸受けと下の飾り板
    poly([[49, 110], [107, 110], [113, 130], [43, 130]], (x, y) => (y < 114 ? 0.6 : 0.3 - (x - 43) / 500), 2);
    line([[50, 112], [106, 112]], 1, 2);
    oval(78, 115, 8, 8, ball(75, 112, 10, 10, 0.05, 1.35), 2);
    line([[75, 118], [81, 112]], 2, 1);
    oval(58, 122, 3, 3, 0.85, 1);
    oval(98, 122, 3, 3, 0.85, 1);
    // カチッという合図
    if (Math.abs(s) > 0.85) {
      const side = Math.sign(s);
      const p = [78 + side * 36, 29];
      for (const [dx, dy] of [[1, -0.7], [1, 0.05], [0.9, 0.8]]) cord([[p[0] + side * dx * 8, p[1] + dy * 9], [p[0] + side * dx * 15, p[1] + dy * 16]], 2, 1);
    }
    note(24, 62 - Math.round(Math.abs(s) * 9), false);
    twinkle(t, 9, 118, 58, 9);
    twinkle(t, 33, 36, 112, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_metronome_wood_mono;
}
]);
