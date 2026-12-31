window.pixelBatch("8691-mono",[
function(){
const inst_welsh_crwth_bowed_mono = (() => {
  // 四角い木枠の中を弦が走る中世の弓琴クルース　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  // 集めた画素を明度(0=黒,1=白)の網点で塗り、外周に黒い輪郭を付ける
  function paint(tone, lw = 2) {
    if (lw > 0) {
      const r = Math.ceil(lw), r2 = lw * lw + 0.6;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= r2 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = fn ? tone(x, y) : tone;
      mask[i] = 0;
      if (v === null) continue;
      g[i] = v === "K" ? 1 : v === "W" ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
    }
    n = 0;
  }
  function poly(p, tone, lw) {
    let y0 = S, y1 = 0;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) add(x, y);
    }
    paint(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1) add(x, y);
    }
    paint(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) { capAdd(x0, y0, x1, y1, r0, r1); paint(tone, lw); }
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) capAdd(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    paint(tone, lw);
  }
  function rrect(x0, y0, w, h, r, tone, lw) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = Math.max(x0 + r - x, x - (x0 + w - 1 - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + r * 0.5) add(x, y);
    }
    paint(tone, lw);
  }
  // 輪郭なしの細線。c: 1=黒 2=白
  function line(p, c = 1, w = 1) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / m), y = Math.round(y0 + (y1 - y0) * k / m);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x + a, y + b, c);
      }
    }
  }
  function bez(a, b, c, d, m = 16) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const lin = (x0, y0, v0, x1, y1, v1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  // 左上光源の球面
  const ball = (cx, cy, rx, ry, lo = 0, hi = 1.2) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return lo + (hi - lo) * clamp(-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  };
  // 縦向き円柱
  const cyl = (x0, x1, lo = 0.15, hi = 1.2) => x => lo + (hi - lo) * Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2));
  // 一度だけ描いて使い回す部品
  function sprite(fn) {
    const keep = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const sp = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
    g = keep;
    return sp;
  }
  function blit(sp, dx = 0, dy = 0) {
    if (!dx && !dy) {
      for (let k = 0; k < sp.i.length; k++) g[sp.i[k]] = sp.v[k];
      return;
    }
    for (let k = 0; k < sp.i.length; k++) dot(sp.i[k] % S + dx, ((sp.i[k] / S) | 0) + dy, sp.v[k]);
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let o = -1; o <= 1; o++) {
      if (Math.abs(k) <= r || !o) { dot(x + k, y + o, 1); dot(x + o, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2);
  }
  const twinkle = (t, x, y, at, r = 5) => {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, r * Math.sin((d + 1) / 9 * Math.PI));
  };

  const grain = (x, y) => {
    const v = 1.12 - (x - 40) / 130 - (y - 10) / 420;
    return (x + Math.round(3 * Math.sin(y * 0.06 + x * 0.13))) % 8 === 0 && hash(x, y >> 3) < 0.75 ? v - 0.55 : v;
  };
  const harp = sprite(() => {
    rrect(42, 12, 72, 132, 18, lin(42, 12, 0.35, 114, 144, 0.08), 2.5);
    rrect(46, 16, 62, 124, 15, grain, 1.5);
    // 上部の二つの手穴（背景が抜ける）
    for (const x of [52, 87]) {
      rrect(x - 2, 26, 21, 48, 10, "K", 0);
      for (let y = 28; y < 72; y++) for (let px = x; px < x + 17; px++) {
        const dy = Math.max(36 - y, y - 63, 0), dx = px - x - 8;
        if (dx * dx + dy * dy <= 66) g[y * S + px] = 0;
      }
      line([[x, 38], [x, 62]], 1, 2);
    }
    // 指板と糸倉
    poly([[72, 20], [84, 20], [86, 92], [70, 92]], (x, y) => (x < 73 ? 0.55 : 0.08), 1.5);
    rrect(66, 16, 24, 13, 4, lin(66, 16, 0.9, 90, 29, 0.35), 2);
    for (const x of [70, 76, 82, 86]) ell(x, 22, 2.2, 2.2, "K", 0);
    for (const y of [13, 13]) for (const x of [61, 95]) cap(x, 22, x < 78 ? 67 : 89, 22, 3, 2, ball(x, 22, 4, 4, 0.4, 1.3), 1.5);
    // 響孔と駒と緒留め
    for (const x of [62, 94]) {
      ell(x, 99, 8, 8, "W", 1.5);
      ell(x, 99, 5.5, 5.5, "K", 0);
      line(arc(x, 99, 10, 10, 0, TAU, 28), 1);
    }
    poly([[68, 116], [88, 116], [84, 134], [72, 134]], lin(68, 116, 0.5, 88, 134, 0.05), 2);
    line([[78, 134], [78, 143]], 1, 2);
    for (let k = 0; k < 14; k++) dot(50 + k * 4.2, 138 - Math.abs(k - 6.5) * 0.3, 1);
  });
  function scene(t) {
    blit(harp);
    const sw = Math.sin(t * TAU / 24), bx = Math.round(sw * 14);
    // 六本の弦（指板上の四本と外の二本）
    [66, 73, 76, 79, 82, 90].forEach((x, i) => {
      const vib = (i > 0 && i < 5) || i === 5 ? Math.sin(t * TAU / 4 + i * 2) * 1.3 * Math.abs(Math.cos(t * TAU / 24)) : 0;
      const p = bez([x, 24], [x + vib * 1.6, 60], [x + vib * 1.6, 94], [x + (i - 2.5) * 0.2, 119], 24);
      line(p, 1, 2);
      line(p.map(q => [q[0] - 1, q[1]]), 2);
    });
    rrect(64, 105, 29, 4, 1, "W", 1.5);
    // 弓
    const stick = bez([33 + bx, 105], [60 + bx, 92], [96 + bx, 92], [123 + bx, 105], 30);
    tube(stick, 2.6, lin(0, 94, 0.75, 0, 106, 0.2), 2);
    line([[35 + bx, 109], [121 + bx, 109]], 1, 3);
    line([[35 + bx, 110], [121 + bx, 110]], 2);
    rrect(117 + bx, 100, 12, 13, 2, lin(117 + bx, 100, 0.55, 129 + bx, 113, 0.05), 2);
    dot(122 + bx, 106, 2); dot(123 + bx, 106, 2);
    ell(34 + bx, 107, 4, 4.5, "W", 2);
    // 響き
    for (const d of [-1, 1]) for (let k = 0; k < 2; k++) {
      const u = ((t + k * 12) % 24) / 24, r = 38 + u * 13;
      if (u < 0.85) line(arc(78, 60, r, r, d < 0 ? Math.PI - 0.35 : -0.35, d < 0 ? Math.PI + 0.25 : 0.25, 12), 1, u < 0.5 ? 2 : 1);
    }
    twinkle(t, 56, 82, 6, 5); twinkle(t, 101, 130, 30, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_welsh_crwth_bowed_mono;
},
function(){
const tool_shoe_stretcher_wood_mono = (() => {
  // 金属ネジで靴幅を広げる木製の靴伸ばし具　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  // 集めた画素を明度(0=黒,1=白)の網点で塗り、外周に黒い輪郭を付ける
  function paint(tone, lw = 2) {
    if (lw > 0) {
      const r = Math.ceil(lw), r2 = lw * lw + 0.6;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= r2 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = fn ? tone(x, y) : tone;
      mask[i] = 0;
      if (v === null) continue;
      g[i] = v === "K" ? 1 : v === "W" ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
    }
    n = 0;
  }
  function poly(p, tone, lw) {
    let y0 = S, y1 = 0;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) add(x, y);
    }
    paint(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1) add(x, y);
    }
    paint(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) { capAdd(x0, y0, x1, y1, r0, r1); paint(tone, lw); }
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) capAdd(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    paint(tone, lw);
  }
  function rrect(x0, y0, w, h, r, tone, lw) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = Math.max(x0 + r - x, x - (x0 + w - 1 - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + r * 0.5) add(x, y);
    }
    paint(tone, lw);
  }
  // 輪郭なしの細線。c: 1=黒 2=白
  function line(p, c = 1, w = 1) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / m), y = Math.round(y0 + (y1 - y0) * k / m);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x + a, y + b, c);
      }
    }
  }
  function bez(a, b, c, d, m = 16) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const lin = (x0, y0, v0, x1, y1, v1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  // 左上光源の球面
  const ball = (cx, cy, rx, ry, lo = 0, hi = 1.2) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return lo + (hi - lo) * clamp(-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  };
  // 縦向き円柱
  const cyl = (x0, x1, lo = 0.15, hi = 1.2) => x => lo + (hi - lo) * Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2));
  // 一度だけ描いて使い回す部品
  function sprite(fn) {
    const keep = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const sp = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
    g = keep;
    return sp;
  }
  function blit(sp, dx = 0, dy = 0) {
    if (!dx && !dy) {
      for (let k = 0; k < sp.i.length; k++) g[sp.i[k]] = sp.v[k];
      return;
    }
    for (let k = 0; k < sp.i.length; k++) dot(sp.i[k] % S + dx, ((sp.i[k] / S) | 0) + dy, sp.v[k]);
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let o = -1; o <= 1; o++) {
      if (Math.abs(k) <= r || !o) { dot(x + k, y + o, 1); dot(x + o, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2);
  }
  const twinkle = (t, x, y, at, r = 5) => {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, r * Math.sin((d + 1) / 9 * Math.PI));
  };

  const halfL = bez([77, 14], [54, 12], [42, 34], [45, 54], 16).concat(bez([45, 54], [48, 68], [58, 76], [55, 92], 10), bez([55, 92], [52, 114], [66, 118], [77, 117], 12));
  function half(side) {
    const pts = halfL.map(([x, y]) => [side < 0 ? x : 156 - x, y]);
    // 厚みの側面
    poly(pts.map(([x, y]) => [x + 6, y + 6]), lin(40, 20, 0.35, 120, 120, 0.1), 2);
    poly(pts, (x, y) => {
      const lx = x;
      const v = (side < 0 ? 1.15 : 0.98) - (lx - 42) / 200 - (y - 14) / 380;
      const ring = (Math.hypot((lx - 78) * 2.2, y - 40) + 3 * Math.sin(y * 0.09)) % 11;
      return ring < 1.1 ? v - 0.6 : v;
    }, 2.5);
    const X = x => (side < 0 ? x : 156 - x);
    line(pts.slice(2, 26).map(([x, y]) => [x - side * 4, y]), 2, 2);
    // こぶ出し用の穴
    for (const [x, y] of [[55, 40], [55, 52], [65, 98]]) {
      ell(X(x), y, 3.5, 3.5, "K", 0);
      line(arc(X(x), y, 4.5, 4.5, 0.2, 2.4, 8), 2);
    }
  }
  const leftHalf = sprite(() => half(-1)), rightHalf = sprite(() => half(1));
  function scene(t) {
    const open = Math.round(4.5 - 4.5 * Math.cos(t * TAU / 48));
    const dx = 3 + open;
    // ねじ棒
    rrect(72, 44, 13, 92, 1, cyl(71, 85, 0.1, 1.2), 2);
    for (let y = 46 + ((t >> 1) % 6); y < 132; y += 6) line([[72, y + 2], [84, y - 1]], 1, 2);
    for (const y of [46, 82]) {
      rrect(66 - dx, y, 25 + dx * 2, 9, 2, cyl(56, 100, 0.2, 1.2), 2);
      line([[70 - dx, y + 4], [86 + dx, y + 4]], 1);
    }
    blit(leftHalf, -dx, 0);
    blit(rightHalf, dx, 0);
    // 丸ハンドル（ひねる）
    rrect(70, 118, 17, 10, 2, cyl(69, 89, 0.2, 1.2), 2);
    const a = t * TAU / 48;
    ell(78, 134, 27, 9.5, (x, y) => (Math.hypot((x - 78) / 2.8, y - 134) < 6 ? null : cyl(50, 110, 0.15, 1.3)(x)), 2.5);
    for (let k = 0; k < 4; k++) {
      const an = a + k * TAU / 4;
      tube([[78, 133], [78 + Math.cos(an) * 24, 134 + Math.sin(an) * 7.5]], 1.6, 0.8, 1.2);
    }
    for (let k = 0; k < 4; k++) {
      const an = a + k * TAU / 4;
      ell(78 + Math.cos(an) * 25, 134 + Math.sin(an) * 8, 4.5, 4, ball(78 + Math.cos(an) * 25, 134 + Math.sin(an) * 8, 5, 4.5, 0.4, 1.4), 1.5);
    }
    ell(78, 133, 7, 4.5, ball(78, 133, 7, 5, 0.3, 1.3), 2);
    // 開く向きの矢印
    if (t > 8 && t < 26) for (const d of [-1, 1]) {
      const x = 78 + d * (50 + (t % 6) / 2);
      tube([[x - d * 3, 58], [x + d * 4, 65], [x - d * 3, 72]], 1.5, "W", 1.5);
    }
    twinkle(t, 58 - dx, 25, 4, 6); twinkle(t, 98, 134, 28, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_shoe_stretcher_wood_mono;
},
function(){
const bld_portuguese_windmill_sails_mono = (() => {
  // 三角帆が八枚回る白い円筒形の南欧風車　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  // 集めた画素を明度(0=黒,1=白)の網点で塗り、外周に黒い輪郭を付ける
  function paint(tone, lw = 2) {
    if (lw > 0) {
      const r = Math.ceil(lw), r2 = lw * lw + 0.6;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= r2 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = fn ? tone(x, y) : tone;
      mask[i] = 0;
      if (v === null) continue;
      g[i] = v === "K" ? 1 : v === "W" ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
    }
    n = 0;
  }
  function poly(p, tone, lw) {
    let y0 = S, y1 = 0;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) add(x, y);
    }
    paint(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1) add(x, y);
    }
    paint(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) { capAdd(x0, y0, x1, y1, r0, r1); paint(tone, lw); }
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) capAdd(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    paint(tone, lw);
  }
  function rrect(x0, y0, w, h, r, tone, lw) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = Math.max(x0 + r - x, x - (x0 + w - 1 - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + r * 0.5) add(x, y);
    }
    paint(tone, lw);
  }
  // 輪郭なしの細線。c: 1=黒 2=白
  function line(p, c = 1, w = 1) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / m), y = Math.round(y0 + (y1 - y0) * k / m);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x + a, y + b, c);
      }
    }
  }
  function bez(a, b, c, d, m = 16) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const lin = (x0, y0, v0, x1, y1, v1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  // 左上光源の球面
  const ball = (cx, cy, rx, ry, lo = 0, hi = 1.2) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return lo + (hi - lo) * clamp(-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  };
  // 縦向き円柱
  const cyl = (x0, x1, lo = 0.15, hi = 1.2) => x => lo + (hi - lo) * Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2));
  // 一度だけ描いて使い回す部品
  function sprite(fn) {
    const keep = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const sp = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
    g = keep;
    return sp;
  }
  function blit(sp, dx = 0, dy = 0) {
    if (!dx && !dy) {
      for (let k = 0; k < sp.i.length; k++) g[sp.i[k]] = sp.v[k];
      return;
    }
    for (let k = 0; k < sp.i.length; k++) dot(sp.i[k] % S + dx, ((sp.i[k] / S) | 0) + dy, sp.v[k]);
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let o = -1; o <= 1; o++) {
      if (Math.abs(k) <= r || !o) { dot(x + k, y + o, 1); dot(x + o, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2);
  }
  const twinkle = (t, x, y, at, r = 5) => {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, r * Math.sin((d + 1) / 9 * Math.PI));
  };

  const HX = 78, HY = 61;
  const mill = sprite(() => {
    poly([[55, 56], [101, 56], [110, 138], [46, 138]], (x, y) => cyl(46, 110, 0.6, 1.25)(x) - (y < 66 ? 0.25 : 0), 2.5);
    for (const [x, y] of [[61, 90], [95, 104], [66, 122], [90, 78]]) line([[x, y], [x + 5, y]], 1);
    // 青い縁取りの扉と小窓
    poly([[68, 138], [68, 119]].concat(arc(78, 119, 10, 10, Math.PI, TAU, 12), [[88, 138]]), 0.25, 2.5);
    line([[78, 112], [78, 137]], 1, 2); dot(84, 126, 2); dot(83, 126, 2);
    for (const [x, y] of [[55, 116], [92, 112]]) {
      rrect(x, y, 9, 11, 2, 0.15, 2);
      line([[x + 4, y], [x + 4, y + 10]], 2); line([[x, y + 5], [x + 8, y + 5]], 2);
    }
    // 円錐屋根
    poly([[78, 30], [108, 60], [101, 64], [78, 66], [55, 64], [48, 60]], (x, y) => ((y % 7 === 0 || (x + (y / 7 | 0) * 5) % 10 === 0) ? 0 : cyl(48, 108, 0.1, 0.75)(x)), 2.5);
    line([[78, 30], [78, 24]], 1, 2); ell(78, 23, 2.5, 2.5, "W", 1.5);
    ell(78, 139, 46, 6, (x, y) => (hash(x, y >> 1) < 0.3 ? 0.1 : 0.55), 2);
    for (const x of [42, 50, 108, 116]) ell(x, 137, 5, 4, ball(x, 137, 5, 4, 0.1, 0.9), 1.5);
  });
  function scene(t) {
    blit(mill);
    const rot = t / 48 * TAU / 8;
    const P = (a, r, off = 0) => [HX + Math.cos(a) * r - Math.sin(a) * off, HY + Math.sin(a) * r + Math.cos(a) * off];
    // 先端をつなぐ綱
    for (let k = 0; k < 8; k++) line([P(rot + k * TAU / 8, 49), P(rot + (k + 1) * TAU / 8, 49)], 1);
    for (let k = 0; k < 8; k++) {
      const a = rot + k * TAU / 8;
      const A = P(a, 17), B = P(a, 47), C = P(a, 43, 15);
      poly([A, B, C], lin(...A, 1.25, ...C, 0.7), 2);
      line([P(a, 27, 2), P(a, 42, 12)], 1);
      tube([[HX, HY], P(a, 50)], 1.3, 0.35, 1);
    }
    ell(HX, HY, 8, 8, ball(HX, HY, 8, 8, 0.1, 1.2), 2.5);
    ell(HX, HY, 2.5, 2.5, "K", 0);
    dot(HX - 3, HY - 3, 2);
    twinkle(t, 62, 122, 14, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_portuguese_windmill_sails_mono;
},
function(){
const eq_sea_glass_buckler_mono = (() => {
  // 淡い海色の硝子片を嵌めた潮風の手盾　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  // 集めた画素を明度(0=黒,1=白)の網点で塗り、外周に黒い輪郭を付ける
  function paint(tone, lw = 2) {
    if (lw > 0) {
      const r = Math.ceil(lw), r2 = lw * lw + 0.6;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= r2 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = fn ? tone(x, y) : tone;
      mask[i] = 0;
      if (v === null) continue;
      g[i] = v === "K" ? 1 : v === "W" ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
    }
    n = 0;
  }
  function poly(p, tone, lw) {
    let y0 = S, y1 = 0;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) add(x, y);
    }
    paint(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1) add(x, y);
    }
    paint(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) { capAdd(x0, y0, x1, y1, r0, r1); paint(tone, lw); }
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) capAdd(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    paint(tone, lw);
  }
  function rrect(x0, y0, w, h, r, tone, lw) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = Math.max(x0 + r - x, x - (x0 + w - 1 - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + r * 0.5) add(x, y);
    }
    paint(tone, lw);
  }
  // 輪郭なしの細線。c: 1=黒 2=白
  function line(p, c = 1, w = 1) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / m), y = Math.round(y0 + (y1 - y0) * k / m);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x + a, y + b, c);
      }
    }
  }
  function bez(a, b, c, d, m = 16) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const lin = (x0, y0, v0, x1, y1, v1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  // 左上光源の球面
  const ball = (cx, cy, rx, ry, lo = 0, hi = 1.2) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return lo + (hi - lo) * clamp(-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  };
  // 縦向き円柱
  const cyl = (x0, x1, lo = 0.15, hi = 1.2) => x => lo + (hi - lo) * Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2));
  // 一度だけ描いて使い回す部品
  function sprite(fn) {
    const keep = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const sp = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
    g = keep;
    return sp;
  }
  function blit(sp, dx = 0, dy = 0) {
    if (!dx && !dy) {
      for (let k = 0; k < sp.i.length; k++) g[sp.i[k]] = sp.v[k];
      return;
    }
    for (let k = 0; k < sp.i.length; k++) dot(sp.i[k] % S + dx, ((sp.i[k] / S) | 0) + dy, sp.v[k]);
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let o = -1; o <= 1; o++) {
      if (Math.abs(k) <= r || !o) { dot(x + k, y + o, 1); dot(x + o, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2);
  }
  const twinkle = (t, x, y, at, r = 5) => {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, r * Math.sin((d + 1) / 9 * Math.PI));
  };

  const SEEDS = [[78, 46], [100, 52], [111, 72], [108, 98], [91, 111], [68, 112], [50, 101], [44, 80], [52, 56], [78, 60], [96, 80], [80, 100], [60, 82], [65, 44], [93, 40], [118, 86], [105, 115], [56, 118], [36, 93], [40, 63], [70, 70], [90, 66], [93, 94], [66, 96]];
  const cellOf = new Int8Array(N).fill(-1), edgeOf = new Uint8Array(N);
  for (let y = 22; y < 136; y++) for (let x = 22; x < 136; x++) {
    if (Math.hypot(x - 78, y - 78) > 52) continue;
    let a = 1e9, b = 1e9, k = 0;
    SEEDS.forEach(([sx, sy], i) => {
      const d = Math.hypot(x - sx, y - sy);
      if (d < a) { b = a; a = d; k = i; } else if (d < b) b = d;
    });
    cellOf[y * S + x] = k;
    edgeOf[y * S + x] = b - a < 3.4 ? 1 : b - a < 5.6 ? 2 : 0;
  }
  const frameSp = sprite(() => {
    ell(78, 78, 65, 65, (x, y) => {
      const dx = x - 78, dy = y - 78, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if (r < 53) return null;
      const grainLine = Math.abs(r - 59 - Math.sin(a * 5) * 2) < 0.6 || (Math.abs(r - 62.5 - Math.sin(a * 3 + 1) * 1) < 0.5 && Math.sin(a * 7) > 0);
      return grainLine ? 0.05 : 0.72 - (dx + dy) / 190;
    }, 2.5);
    line(arc(78, 78, 53, 53, 0, TAU, 100), 1, 2);
    line(arc(78, 78, 56, 56, 3.3, 4.6, 24), 2, 2);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.2, x = 78 + Math.cos(a) * 59, y = 78 + Math.sin(a) * 59;
      ell(x, y, 3.4, 3.4, ball(x, y, 3.4, 3.4, 0.3, 1.5), 1.5);
    }
  });
  function scene(t) {
    const tones = SEEDS.map(([sx, sy], i) => {
      const a = Math.atan2(sy - 78, sx - 78);
      const d = ((t / 48 - (a / TAU + 1)) % 1 + 1) % 1;
      return [0.32, 0.62, 0.88, 0.48][(i * 3 + (i >> 2)) % 4] + (d < 0.22 ? Math.sin(d / 0.22 * Math.PI) * 0.6 : 0);
    });
    for (let y = 24; y < 133; y++) for (let x = 24; x < 133; x++) {
      const i = y * S + x, k = cellOf[i];
      if (k < 0) continue;
      const [sx, sy] = SEEDS[k], u = x - sx, v = y - sy;
      let c;
      if (edgeOf[i] === 1) c = 1;
      else if (edgeOf[i] === 2 && u + v < 0) c = 2;
      else c = tones[k] + (-u - v) / 60 > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1;
      g[i] = c;
    }
    SEEDS.forEach(([x, y], k) => {
      if (tones[k] > 0.9) { dot(x - 3, y - 4, 2); dot(x - 4, y - 3, 2); dot(x - 4, y - 4, 2); }
      else { dot(x - 3, y - 4, 2); dot(x - 2, y - 4, 2); dot(x - 4, y - 3, 2); }
    });
    blit(frameSp);
    ell(78, 79, 13, 13, ball(78, 79, 13, 13, 0.1, 1.35), 2.5);
    line(arc(78, 79, 8, 8, 0, TAU, 24), 1);
    ell(74, 75, 2.5, 2.5, "W", 0);
    SEEDS.forEach(([x, y], k) => {
      const a = Math.atan2(y - 78, x - 78) / TAU + 1;
      if (k % 3 === 0) twinkle(t, x, y, Math.floor((a % 1) * 48), 7);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eq_sea_glass_buckler_mono;
},
function(){
const nat_prayer_plant_calathea_mono = (() => {
  // ピンクの葉脈縞が美しいカラテアの葉株　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  // 集めた画素を明度(0=黒,1=白)の網点で塗り、外周に黒い輪郭を付ける
  function paint(tone, lw = 2) {
    if (lw > 0) {
      const r = Math.ceil(lw), r2 = lw * lw + 0.6;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= r2 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = fn ? tone(x, y) : tone;
      mask[i] = 0;
      if (v === null) continue;
      g[i] = v === "K" ? 1 : v === "W" ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
    }
    n = 0;
  }
  function poly(p, tone, lw) {
    let y0 = S, y1 = 0;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) add(x, y);
    }
    paint(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1) add(x, y);
    }
    paint(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) { capAdd(x0, y0, x1, y1, r0, r1); paint(tone, lw); }
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) capAdd(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    paint(tone, lw);
  }
  function rrect(x0, y0, w, h, r, tone, lw) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = Math.max(x0 + r - x, x - (x0 + w - 1 - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + r * 0.5) add(x, y);
    }
    paint(tone, lw);
  }
  // 輪郭なしの細線。c: 1=黒 2=白
  function line(p, c = 1, w = 1) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / m), y = Math.round(y0 + (y1 - y0) * k / m);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x + a, y + b, c);
      }
    }
  }
  function bez(a, b, c, d, m = 16) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const lin = (x0, y0, v0, x1, y1, v1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  // 左上光源の球面
  const ball = (cx, cy, rx, ry, lo = 0, hi = 1.2) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return lo + (hi - lo) * clamp(-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  };
  // 縦向き円柱
  const cyl = (x0, x1, lo = 0.15, hi = 1.2) => x => lo + (hi - lo) * Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2));
  // 一度だけ描いて使い回す部品
  function sprite(fn) {
    const keep = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const sp = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
    g = keep;
    return sp;
  }
  function blit(sp, dx = 0, dy = 0) {
    if (!dx && !dy) {
      for (let k = 0; k < sp.i.length; k++) g[sp.i[k]] = sp.v[k];
      return;
    }
    for (let k = 0; k < sp.i.length; k++) dot(sp.i[k] % S + dx, ((sp.i[k] / S) | 0) + dy, sp.v[k]);
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let o = -1; o <= 1; o++) {
      if (Math.abs(k) <= r || !o) { dot(x + k, y + o, 1); dot(x + o, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2);
  }
  const twinkle = (t, x, y, at, r = 5) => {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, r * Math.sin((d + 1) / 9 * Math.PI));
  };

  const pot = sprite(() => {
    poly([[48, 112], [108, 112], [99, 143], [57, 143]], cyl(46, 110, 0.15, 1.05), 2.5);
    for (let x = 58; x <= 98; x += 10) line([[x, 125], [x + 5, 130], [x, 135], [x - 5, 130], [x, 125]], 1);
    rrect(43, 106, 71, 11, 3, cyl(42, 114, 0.35, 1.3), 2);
    ell(78, 108, 29, 3, (x, y) => (hash(x, y) < 0.3 ? 0.5 : 0), 1);
  });
  function leaf(bx, by, ang, len, wid, light) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (u, v) => [bx + ca * u * len - sa * v * wid, by + sa * u * len + ca * v * wid];
    const pts = [];
    for (let i = 0; i <= 18; i++) { const u = i / 18; pts.push(P(u, Math.pow(Math.sin(u * Math.PI * 0.93 + 0.05), 0.7) * (1 - u * 0.15))); }
    for (let i = 18; i >= 0; i--) { const u = i / 18; pts.push(P(u, -Math.pow(Math.sin(u * Math.PI * 0.93 + 0.05), 0.7) * (1 - u * 0.15))); }
    poly(pts, (x, y) => {
      const u = ((x - bx) * ca + (y - by) * sa) / len, v = (-(x - bx) * sa + (y - by) * ca) / wid;
      const av = Math.abs(v);
      if (av * wid < 1.3) return "W";
      const s = (u * len - av * wid * 0.85 + 200) % 9;
      if (s < 2.2 && av > 0.08 && av < 0.7 && u > 0.1 && u < 0.88) return s < 1.6 ? "W" : 0.6;
      if (Math.abs(av - 0.8) < 0.045 && u > 0.15 && u < 0.9) return 0.75;
      return (v < 0 ? light : light * 0.45) + (av > 0.85 ? 0.12 : 0);
    }, 2.5);
  }
  function scene(t) {
    const c = 0.5 - 0.5 * Math.cos(t * TAU / 48);
    const mix = (a, b) => a + (b - a) * c;
    blit(pot);
    const L = [
      [72, 64, -2.02, -1.72, 52, 18, 0.3],
      [86, 66, -1.08, -1.38, 53, 18, 0.22],
      [60, 90, -2.85, -2.2, 49, 19, 0.34],
      [96, 92, -0.3, -0.95, 49, 19, 0.2]
    ];
    for (const [bx, by] of L) tube(bez([78, 110], [78, 90], [bx, by + 18], [bx, by], 16), 2.2, 0.55, 1.8);
    for (const [bx, by, open, shut, len, wid, light] of L) leaf(bx, by, mix(open, shut), len, wid * (1 - c * 0.22), light);
    tube(bez([78, 110], [80, 100], [76, 94], [78, 82], 12), 2, 0.6, 1.8);
    leaf(78, 84, mix(-1.5, -1.57), 26, 8, 0.4);
    twinkle(t, 30, 48, 4, 5); twinkle(t, 130, 54, 26, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_prayer_plant_calathea_mono;
},
function(){
const mon_pocket_watch_owl_mono = (() => {
  // お腹が文字盤になった真鍮の懐中時計ミミズク　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  // 集めた画素を明度(0=黒,1=白)の網点で塗り、外周に黒い輪郭を付ける
  function paint(tone, lw = 2) {
    if (lw > 0) {
      const r = Math.ceil(lw), r2 = lw * lw + 0.6;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= r2 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = fn ? tone(x, y) : tone;
      mask[i] = 0;
      if (v === null) continue;
      g[i] = v === "K" ? 1 : v === "W" ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
    }
    n = 0;
  }
  function poly(p, tone, lw) {
    let y0 = S, y1 = 0;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) add(x, y);
    }
    paint(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1) add(x, y);
    }
    paint(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) { capAdd(x0, y0, x1, y1, r0, r1); paint(tone, lw); }
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) capAdd(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    paint(tone, lw);
  }
  function rrect(x0, y0, w, h, r, tone, lw) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = Math.max(x0 + r - x, x - (x0 + w - 1 - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + r * 0.5) add(x, y);
    }
    paint(tone, lw);
  }
  // 輪郭なしの細線。c: 1=黒 2=白
  function line(p, c = 1, w = 1) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / m), y = Math.round(y0 + (y1 - y0) * k / m);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x + a, y + b, c);
      }
    }
  }
  function bez(a, b, c, d, m = 16) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const lin = (x0, y0, v0, x1, y1, v1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  // 左上光源の球面
  const ball = (cx, cy, rx, ry, lo = 0, hi = 1.2) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return lo + (hi - lo) * clamp(-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  };
  // 縦向き円柱
  const cyl = (x0, x1, lo = 0.15, hi = 1.2) => x => lo + (hi - lo) * Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2));
  // 一度だけ描いて使い回す部品
  function sprite(fn) {
    const keep = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const sp = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
    g = keep;
    return sp;
  }
  function blit(sp, dx = 0, dy = 0) {
    if (!dx && !dy) {
      for (let k = 0; k < sp.i.length; k++) g[sp.i[k]] = sp.v[k];
      return;
    }
    for (let k = 0; k < sp.i.length; k++) dot(sp.i[k] % S + dx, ((sp.i[k] / S) | 0) + dy, sp.v[k]);
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let o = -1; o <= 1; o++) {
      if (Math.abs(k) <= r || !o) { dot(x + k, y + o, 1); dot(x + o, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2);
  }
  const twinkle = (t, x, y, at, r = 5) => {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, r * Math.sin((d + 1) / 9 * Math.PI));
  };

  const DX = 78, DY = 101;
  const owl = sprite(() => {
    // 吊り環と竜頭
    ell(78, 24, 13, 12, ball(78, 24, 13, 12, 0.3, 1.4), 2.5);
    ell(78, 24, 7, 6, "K", 0);
    for (let y = 19; y <= 29; y++) for (let x = 72; x <= 84; x++) if (((x - 78) / 6) ** 2 + ((y - 24) / 4.6) ** 2 <= 1) g[y * S + x] = 0;
    rrect(70, 33, 17, 11, 2, cyl(68, 89, 0.15, 1.3), 2);
    for (let x = 73; x <= 84; x += 3) line([[x, 34], [x, 41]], 1);
    // 足
    for (const x of [58, 98]) for (const d of [-7, 0, 7]) cap(x, 136, x + d, 143, 3.4, 2.4, ball(x + d, 141, 5, 5, 0.3, 1.3), 2);
    // 羽角
    for (const d of [-1, 1]) {
      const X = v => 78 + d * v;
      poly([[X(18), 52], [X(50), 30], [X(46), 50], [X(44), 66]], lin(X(18), 40, 0.75, X(50), 40, 0.25), 2.5);
      line([[X(26), 52], [X(47), 35]], 1); line([[X(34), 55], [X(45), 43]], 1);
    }
    // 真鍮の胴
    ell(78, 90, 50, 49, ball(78, 90, 52, 51, 0.02, 1.2), 3);
    line(arc(78, 90, 45, 44, 3.5, 4.5, 24), 2, 2);
    line(arc(78, 90, 46, 45, 0.2, 1.3, 20), 2);
    for (let k = 0; k < 36; k++) { const a = k * TAU / 36; line([[78 + Math.cos(a) * 46.5, 90 + Math.sin(a) * 45.5], [78 + Math.cos(a) * 50, 90 + Math.sin(a) * 49]], 1); }
    // 文字盤
    ell(DX, DY, 30, 30, ball(DX, DY, 30, 30, 0.35, 1.2), 2);
    ell(DX, DY, 26, 26, (x, y) => (x + y > DX + DY + 24 ? 0.85 : "W"), 1.5);
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12, r = k % 3 ? 22 : 19;
      line([[DX + Math.cos(a) * r, DY + Math.sin(a) * r], [DX + Math.cos(a) * 24, DY + Math.sin(a) * 24]], 1, k % 3 ? 1 : 2);
    }
  });
  function scene(t) {
    blit(owl);
    const flap = Math.sin(t * TAU / 24);
    for (const d of [-1, 1]) {
      const X = v => 78 + d * v, lift = flap * 11;
      poly([[X(42), 80], [X(56), 74 - lift], [X(68), 76 - lift * 1.5], [X(64), 86 - lift], [X(67), 90 - lift], [X(59), 97 - lift * 0.6], [X(61), 103 - lift * 0.5], [X(52), 106], [X(44), 100]],
        lin(X(42), 76, 0.95, X(66), 102, 0.3), 2.5);
      for (const [a, b] of [[88, 63], [96, 58], [101, 51]]) line([[X(46), a - 2], [X(b), a - lift * 0.7]], 1);
      ell(X(44), 87, 4, 4, ball(X(44), 87, 4, 4, 0.3, 1.4), 1.5);
    }
    const blink = t >= 34 && t < 38;
    for (const d of [-1, 1]) {
      const x = 78 + d * 18;
      ell(x, 61, 15, 14, ball(x, 61, 15, 14, 0.45, 1.3), 2);
      if (blink) line(bez([x - 8, 61], [x - 4, 67], [x + 4, 67], [x + 8, 61]), 1, 2);
      else {
        ell(x, 61, 10, 10, "W", 1.5);
        ell(x - d, 62, 6.5, 7, "K", 0);
        ell(x - d - 2, 59, 2.4, 2.4, "W", 0);
        dot(x - d + 3, 66, 2);
      }
    }
    poly([[72, 66], [84, 66], [78, 76]], lin(72, 66, 1.1, 84, 76, 0.3), 2);
    // 針
    const m = Math.floor(t / 4) * TAU / 12 - TAU / 4, h = -2.62 + (t % 24 < 4 ? 0.12 : 0);
    tube([[DX, DY], [DX + Math.cos(h) * 13, DY + Math.sin(h) * 13]], 1.8, "K", 0);
    tube([[DX - Math.cos(m) * 6, DY - Math.sin(m) * 6], [DX + Math.cos(m) * 20, DY + Math.sin(m) * 20]], 1, "K", 0);
    ell(DX, DY, 3, 3, ball(DX, DY, 3, 3, 0.3, 1.4), 1);
    twinkle(t, 41, 66, 8, 6); twinkle(t, 110, 122, 28, 5); twinkle(t, 88, 22, 42, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_pocket_watch_owl_mono;
},
function(){
const char_truffle_forager_mono = (() => {
  // 籠と小さな鍬を持って森を歩くトリュフ採り　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  // 集めた画素を明度(0=黒,1=白)の網点で塗り、外周に黒い輪郭を付ける
  function paint(tone, lw = 2) {
    if (lw > 0) {
      const r = Math.ceil(lw), r2 = lw * lw + 0.6;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= r2 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = fn ? tone(x, y) : tone;
      mask[i] = 0;
      if (v === null) continue;
      g[i] = v === "K" ? 1 : v === "W" ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
    }
    n = 0;
  }
  function poly(p, tone, lw) {
    let y0 = S, y1 = 0;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) add(x, y);
    }
    paint(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1) add(x, y);
    }
    paint(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) { capAdd(x0, y0, x1, y1, r0, r1); paint(tone, lw); }
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) capAdd(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    paint(tone, lw);
  }
  function rrect(x0, y0, w, h, r, tone, lw) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = Math.max(x0 + r - x, x - (x0 + w - 1 - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + r * 0.5) add(x, y);
    }
    paint(tone, lw);
  }
  // 輪郭なしの細線。c: 1=黒 2=白
  function line(p, c = 1, w = 1) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / m), y = Math.round(y0 + (y1 - y0) * k / m);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x + a, y + b, c);
      }
    }
  }
  function bez(a, b, c, d, m = 16) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const lin = (x0, y0, v0, x1, y1, v1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  // 左上光源の球面
  const ball = (cx, cy, rx, ry, lo = 0, hi = 1.2) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return lo + (hi - lo) * clamp(-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  };
  // 縦向き円柱
  const cyl = (x0, x1, lo = 0.15, hi = 1.2) => x => lo + (hi - lo) * Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2));
  // 一度だけ描いて使い回す部品
  function sprite(fn) {
    const keep = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const sp = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
    g = keep;
    return sp;
  }
  function blit(sp, dx = 0, dy = 0) {
    if (!dx && !dy) {
      for (let k = 0; k < sp.i.length; k++) g[sp.i[k]] = sp.v[k];
      return;
    }
    for (let k = 0; k < sp.i.length; k++) dot(sp.i[k] % S + dx, ((sp.i[k] / S) | 0) + dy, sp.v[k]);
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let o = -1; o <= 1; o++) {
      if (Math.abs(k) <= r || !o) { dot(x + k, y + o, 1); dot(x + o, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2);
  }
  const twinkle = (t, x, y, at, r = 5) => {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, r * Math.sin((d + 1) / 9 * Math.PI));
  };

  const ground = sprite(() => {
    ell(76, 136, 64, 8, (x, y) => (hash(x, y) < 0.22 ? 0 : y < 134 ? 0.85 : 0.45), 2);
    for (const [x, y] of [[20, 132], [27, 137], [135, 134], [100, 141]]) {
      for (const [d, h] of [[-4, 6], [0, 10], [4, 7]]) cap(x, y, x + d, y - h, 1.6, 0.6, "W", 1.2);
    }
    // 脚と長靴（しゃがみ気味の構え）
    for (const [hx, fx] of [[52, 46], [74, 82]]) {
      cap(hx + 3, 102, fx, 120, 7.5, 6.5, lin(hx - 6, 100, 0.55, hx + 12, 124, 0.12), 2);
      poly([[fx - 7, 117], [fx + 7, 117], [fx + 8, 126], [fx + 15, 130], [fx + 14, 135], [fx - 8, 135]], lin(fx - 8, 117, 0.4, fx + 14, 135, 0.02), 2);
      line([[fx - 5, 120], [fx + 4, 120]], 2); line([[fx - 6, 121], [fx - 6, 130]], 2);
    }
  });
  function scene(t) {
    blit(ground);
    const bob = Math.round(Math.sin(t * TAU / 24));
    // 上着
    poly([[48, 66 + bob], [80, 66 + bob], [88, 106], [42, 106]], "W", 2);
    poly([[48, 66 + bob], [57, 66 + bob], [62, 105], [42, 105]], lin(42, 66, 0.55, 62, 105, 0.3), 1.5);
    poly([[71, 66 + bob], [81, 66 + bob], [88, 105], [67, 105]], lin(67, 66, 0.4, 90, 105, 0.12), 1.5);
    rrect(43, 98, 45, 6, 1, 0.1, 1);
    rrect(61, 97, 8, 8, 1, "W", 1.5);
    for (const y of [76, 84, 92]) ell(65, y + bob, 1.6, 1.6, "K", 0);
    // 頭
    const hy = 50 + bob;
    ell(65, hy, 21, 20, ball(62, hy - 2, 34, 32, 0.6, 1.3), 2);
    poly(bez([44, hy + 2], [40, hy - 18], [60, hy - 18], [72, hy - 14], 10).concat([[66, hy - 8], [56, hy - 7], [50, hy + 1], [48, hy + 9]]), 0.25, 1.5);
    if (t >= 40 && t < 43) line([[68, hy + 2], [73, hy + 2]], 1, 2), line([[81, hy + 2], [84, hy + 2]], 1, 2);
    else for (const x of [69, 81]) { ell(x, hy + 1, 2.4, 3.5, "K", 0); dot(x - 1, hy - 1, 2); }
    for (const x of [63, 84]) for (let k = 0; k < 3; k++) line([[x + k * 2, hy + 7], [x - 1 + k * 2, hy + 9]], 1);
    line(bez([72, hy + 10], [74, hy + 14], [78, hy + 14], [80, hy + 10]), 1, 2);
    // 緑の帽子
    poly(bez([43, hy - 9], [40, hy - 38], [80, hy - 40], [85, hy - 11], 20), ball(62, hy - 24, 26, 24, 0.05, 0.85), 2.5);
    poly([[36, hy - 12], [62, hy - 16], [96, hy - 9], [94, hy - 5], [62, hy - 10], [37, hy - 6]], lin(36, hy - 14, 0.75, 96, hy - 6, 0.25), 2);
    line([[45, hy - 17], [62, hy - 20], [83, hy - 16]], 2, 2);
    cap(50, hy - 22, 35, hy - 40, 4, 0.8, (x, y) => ((x - y) % 4 === 0 ? 0 : 1), 1.5);
    // 籠の腕と籠
    tube([[52, 72 + bob], [36, 84 + bob], [30, 90]], 5, 0.45, 2);
    tube(bez([14, 96], [14, 72], [48, 72], [48, 96], 20), 2.2, lin(14, 74, 0.9, 48, 96, 0.35), 2);
    for (const [x, y, r] of [[22, 95, 7], [33, 92, 8], [42, 96, 6]]) {
      ell(x, y, r, r - 1, (a, b) => ((a * 3 + b * 5) % 7 < 2 ? 0.85 : 0.12), 2);
    }
    poly([[11, 97], [51, 97], [45, 120], [17, 120]], (x, y) => {
      const v = ((Math.floor(x / 5) + Math.floor(y / 5)) % 2) ? 0.85 : 0.35;
      return (x % 5 === 0 || y % 5 === 0) ? 0.05 : v + (x < 26 ? 0.15 : 0);
    }, 2.5);
    rrect(9, 95, 45, 6, 3, lin(9, 95, 1.2, 54, 101, 0.4), 2);
    ell(30, 91 + bob, 4.5, 4.5, ball(30, 91, 5, 5, 0.6, 1.3), 1.5);
    // 香り
    for (const [x0, ph] of [[19, 0], [32, 16], [44, 32]]) {
      const u = ((t + ph) % 48) / 48, y = 86 - u * 30;
      if (u < 0.85) {
        const p = [0, 1, 2, 3, 4].map(k => [x0 + Math.sin(k * 1.3 + u * 9) * 2.6 - u * 8, y - k * 3]);
        tube(p, 1.1, "W", 1.2);
      }
    }
    // 掘り具を持つ腕
    const tap = t % 24 < 6 ? Math.round(Math.sin(t % 24 / 6 * Math.PI) * 7) : 0;
    const hx = 107, hh = 97 - tap;
    tube([[77, 73 + bob], [96, 82 + bob], [hx, hh]], 5.5, lin(76, 70, 0.6, 108, 100, 0.25), 2);
    tube([[hx - 4, hh - 13], [hx + 9, hh + 9]], 3.2, lin(hx - 4, hh - 12, 1.2, hx + 10, hh + 8, 0.5), 2);
    poly([[hx + 4, hh + 10], [hx + 13, hh + 5], [hx + 26, hh + 20], [hx + 22, hh + 31], [hx + 12, hh + 25]], lin(hx + 6, hh + 8, 1.2, hx + 24, hh + 28, 0.2), 2.5);
    line([[hx + 9, hh + 11], [hx + 21, hh + 26]], 1);
    ell(hx, hh, 5.5, 5.5, ball(hx, hh, 6, 6, 0.6, 1.3), 2);
    // 掘り出したトリュフと土
    ell(134, 130, 9, 7, (a, b) => ((a * 3 + b * 5) % 7 < 2 ? 0.85 : 0.12), 2);
    if (t % 24 >= 3 && t % 24 < 12) {
      const d = (t % 24) - 3;
      for (const [sx, k] of [[-1, 0], [1, 1], [1.6, 2]]) ell(124 + sx * d * 1.4, 128 - d * (3 - k * 0.5) + d * d * 0.28, 1.8, 1.8, "W", 1.2);
    }
    twinkle(t, 137, 119, 14, 6); twinkle(t, 101, 36, 34, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_truffle_forager_mono;
},
function(){
const daily_silicone_lid_flower_mono = (() => {
  // 鍋へぴたりと吸いつく花形のシリコン落し蓋　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  // 集めた画素を明度(0=黒,1=白)の網点で塗り、外周に黒い輪郭を付ける
  function paint(tone, lw = 2) {
    if (lw > 0) {
      const r = Math.ceil(lw), r2 = lw * lw + 0.6;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= r2 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = fn ? tone(x, y) : tone;
      mask[i] = 0;
      if (v === null) continue;
      g[i] = v === "K" ? 1 : v === "W" ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
    }
    n = 0;
  }
  function poly(p, tone, lw) {
    let y0 = S, y1 = 0;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) add(x, y);
    }
    paint(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1) add(x, y);
    }
    paint(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) { capAdd(x0, y0, x1, y1, r0, r1); paint(tone, lw); }
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) capAdd(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    paint(tone, lw);
  }
  function rrect(x0, y0, w, h, r, tone, lw) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = Math.max(x0 + r - x, x - (x0 + w - 1 - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + r * 0.5) add(x, y);
    }
    paint(tone, lw);
  }
  // 輪郭なしの細線。c: 1=黒 2=白
  function line(p, c = 1, w = 1) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / m), y = Math.round(y0 + (y1 - y0) * k / m);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x + a, y + b, c);
      }
    }
  }
  function bez(a, b, c, d, m = 16) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const lin = (x0, y0, v0, x1, y1, v1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  // 左上光源の球面
  const ball = (cx, cy, rx, ry, lo = 0, hi = 1.2) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return lo + (hi - lo) * clamp(-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  };
  // 縦向き円柱
  const cyl = (x0, x1, lo = 0.15, hi = 1.2) => x => lo + (hi - lo) * Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2));
  // 一度だけ描いて使い回す部品
  function sprite(fn) {
    const keep = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const sp = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
    g = keep;
    return sp;
  }
  function blit(sp, dx = 0, dy = 0) {
    if (!dx && !dy) {
      for (let k = 0; k < sp.i.length; k++) g[sp.i[k]] = sp.v[k];
      return;
    }
    for (let k = 0; k < sp.i.length; k++) dot(sp.i[k] % S + dx, ((sp.i[k] / S) | 0) + dy, sp.v[k]);
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let o = -1; o <= 1; o++) {
      if (Math.abs(k) <= r || !o) { dot(x + k, y + o, 1); dot(x + o, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2);
  }
  const twinkle = (t, x, y, at, r = 5) => {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, r * Math.sin((d + 1) / 9 * Math.PI));
  };

  const red = (x0, y0, v0, x1, y1, v1) => { const f = lin(x0, y0, v0, x1, y1, v1); return (x, y) => f(x, y) + (hash(x, y) < 0.04 ? 0.25 : 0); };
  const holes = [0, 1, 2, 3, 4, 5, 6, 7].map(k => [78 + Math.cos(k * TAU / 8 + 0.39) * 40, 89 + Math.sin(k * TAU / 8 + 0.39) * 19]);
  const lid = sprite(() => {
    // 鍋
    for (const d of [-1, 1]) tube(bez([78 + d * 52, 106], [78 + d * 68, 104], [78 + d * 66, 122], [78 + d * 48, 122], 12), 4, lin(0, 102, 0.8, 0, 124, 0.2), 2);
    poly([[26, 92], [130, 92], [126, 124]].concat(bez([126, 124], [116, 144], [40, 144], [30, 124], 20)), cyl(25, 131, 0.15, 1.15), 2.5);
    line([[31, 112], [33, 122]], 2, 2);
    line(bez([33, 122], [52, 134], [104, 134], [123, 122]), 1);
    // 蓋のふちと天面
    ell(78, 95, 61, 30, red(17, 90, 0.4, 139, 110, 0.05), 2.5);
    ell(78, 88, 61, 30, red(34, 62, 0.85, 122, 118, 0.2), 2);
    line(arc(78, 88, 55, 26, 3.3, 4.5, 24), 2, 2);
    line(arc(78, 88, 50, 23, 0, TAU, 72), 1);
    line(arc(78, 89, 49, 22, 0.3, 2.8, 40), 2);
    for (const [x, y] of holes) { ell(x, y, 5.5, 3.2, "K", 1); line(arc(x, y + 1, 7, 4, 0.3, 2.8, 8), 2); }
    // 花びらつまみ
    ell(78, 86, 27, 13, 0.08, 0);
    for (const k of [4, 3, 2, 1, 0]) {
      const a = [-0.3, 0.95, 2.2, 3.55, 4.75][k];
      const x = 78 + Math.cos(a) * 18, y = 75 + Math.sin(a) * 11;
      ell(x, y + 4, 12, 7.5, red(x - 10, y, 0.45, x + 10, y + 10, 0.1), 2, Math.atan2(Math.sin(a) * 0.55, Math.cos(a)));
      ell(x, y, 12, 7.5, ball(x, y, 13, 9, 0.5, 1.35), 2, Math.atan2(Math.sin(a) * 0.55, Math.cos(a)));
      line([[78 + Math.cos(a) * 10, 74 + Math.sin(a) * 6], [78 + Math.cos(a) * 23, 74 + Math.sin(a) * 14]], 1);
    }
    ell(78, 73, 8, 6, ball(78, 72, 8, 6, 0.1, 0.9), 2);
    dot(75, 70, 2); dot(76, 70, 2);
  });
  function puff(x, y, r) {
    if (r < 2) return;
    for (const [dx, dy, k] of [[-0.8, 0.3, 0.75], [0.8, 0.2, 0.7], [0, -0.35, 1]]) {
      const R = r * k;
      for (let yy = Math.ceil(y + dy * r - R); yy <= y + dy * r + R; yy++) for (let xx = Math.ceil(x + dx * r - R); xx <= x + dx * r + R; xx++) {
        if ((xx - x - dx * r) ** 2 + (yy - y - dy * r) ** 2 <= R * R) add(xx, yy);
      }
    }
    paint(ball(x, y, r * 1.7, r * 1.5, 0.6, 1.4), 1.5);
  }
  function scene(t) {
    blit(lid);
    for (const [hi, ph, dir] of [[3, 0, -1], [0, 8, 1], [5, 16, -1], [6, 20, 1]]) {
      for (let k = 0; k < 2; k++) {
        const u = ((t + ph + k * 12) % 24) / 24;
        const [x, y] = holes[hi];
        puff(x + dir * (u * 9 + Math.sin(u * 6) * 4), y - 6 - u * (hi > 4 ? 58 : 52), 3 + Math.sin(u * Math.PI) * 5 - (u > 0.85 ? 3 : 0));
      }
    }
    twinkle(t, 33, 80, 6, 6); twinkle(t, 116, 104, 30, 5); twinkle(t, 38, 116, 42, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_silicone_lid_flower_mono;
},
function(){
const fx_crimson_petal_shield_mono = (() => {
  // 深紅の薔薇花弁が球状に守る防御オーラ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  // 集めた画素を明度(0=黒,1=白)の網点で塗り、外周に黒い輪郭を付ける
  function paint(tone, lw = 2) {
    if (lw > 0) {
      const r = Math.ceil(lw), r2 = lw * lw + 0.6;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= r2 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = fn ? tone(x, y) : tone;
      mask[i] = 0;
      if (v === null) continue;
      g[i] = v === "K" ? 1 : v === "W" ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
    }
    n = 0;
  }
  function poly(p, tone, lw) {
    let y0 = S, y1 = 0;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) add(x, y);
    }
    paint(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1) add(x, y);
    }
    paint(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) { capAdd(x0, y0, x1, y1, r0, r1); paint(tone, lw); }
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) capAdd(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    paint(tone, lw);
  }
  function rrect(x0, y0, w, h, r, tone, lw) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = Math.max(x0 + r - x, x - (x0 + w - 1 - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + r * 0.5) add(x, y);
    }
    paint(tone, lw);
  }
  // 輪郭なしの細線。c: 1=黒 2=白
  function line(p, c = 1, w = 1) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / m), y = Math.round(y0 + (y1 - y0) * k / m);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x + a, y + b, c);
      }
    }
  }
  function bez(a, b, c, d, m = 16) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const lin = (x0, y0, v0, x1, y1, v1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  // 左上光源の球面
  const ball = (cx, cy, rx, ry, lo = 0, hi = 1.2) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return lo + (hi - lo) * clamp(-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  };
  // 縦向き円柱
  const cyl = (x0, x1, lo = 0.15, hi = 1.2) => x => lo + (hi - lo) * Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2));
  // 一度だけ描いて使い回す部品
  function sprite(fn) {
    const keep = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const sp = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
    g = keep;
    return sp;
  }
  function blit(sp, dx = 0, dy = 0) {
    if (!dx && !dy) {
      for (let k = 0; k < sp.i.length; k++) g[sp.i[k]] = sp.v[k];
      return;
    }
    for (let k = 0; k < sp.i.length; k++) dot(sp.i[k] % S + dx, ((sp.i[k] / S) | 0) + dy, sp.v[k]);
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let o = -1; o <= 1; o++) {
      if (Math.abs(k) <= r || !o) { dot(x + k, y + o, 1); dot(x + o, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2);
  }
  const twinkle = (t, x, y, at, r = 5) => {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, r * Math.sin((d + 1) / 9 * Math.PI));
  };

  const orb = sprite(() => {
    for (let y = 16; y <= 140; y++) for (let x = 16; x <= 140; x++) {
      const u = (x - 78) / 58, v = (y - 78) / 58, r = Math.hypot(u, v);
      if (r > 1) continue;
      const b = BM[(y & 3) * 4 + (x & 3)];
      // 縁ほど濃い薄膜の球
      const d = Math.pow(r, 5) * (0.55 + 0.35 * (u + v));
      if (r > 0.965) g[y * S + x] = 1;
      else if (r > 0.93) g[y * S + x] = 2;
      else if (d * 16 > b + 0.5) g[y * S + x] = 1;
      else if (r > 0.55 && (r * r * 0.5) * 16 > b + 4) g[y * S + x] = 2;
    }
    line(arc(78, 78, 49, 49, 3.45, 4.35, 24), 1, 4);
    line(arc(78, 78, 49, 49, 3.5, 4.3, 24).map(p => [p[0] + 1, p[1] + 1]), 2, 2);
  });
  function petal(x, y, s, a, front) {
    const c = Math.cos(a), n = Math.sin(a);
    const P = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s];
    const shape = bez(P(-13, 0), P(-9, -6), P(-3, -13), P(5, -12), 10).concat(
      bez(P(5, -12), P(13, -11), P(14, -3), P(11, 0), 10), bez(P(11, 0), P(14, 3), P(13, 11), P(5, 12), 10), bez(P(5, 12), P(-3, 13), P(-9, 6), P(-13, 0), 10));
    poly(shape, ball(x, y, s * 16, s * 15, front ? -0.05 : 0.2, front ? 0.65 : 0.9), 2);
    // 反り返った縁の照り
    line(bez(P(2, -10), P(10, -11), P(12, -4), P(7, -2), 8), 2, front ? 2 : 1);
    line(bez(P(7, 2), P(12, 4), P(10, 10), P(3, 10), 8), 2, front ? 2 : 1);
    line(bez(P(-11, 0), P(-4, -2), P(0, 1), P(5, -1), 8), 1);
  }
  function scene(t) {
    const pulse = Math.sin(t * TAU / 24);
    blit(orb);
    for (let k = 0; k < 2; k++) {
      const r = 10 + ((t + k * 24) % 48) * 0.8;
      for (let i = 0; i < 72; i += 2) dot(78 + Math.cos(i * TAU / 72) * r, 78 + Math.sin(i * TAU / 72) * r, 1);
    }
    const list = [];
    // 傾いた三本の軌道
    for (const [tilt, lean, count, ph, rad] of [[0.34, -0.5, 12, 0, 53], [0.3, 0.62, 8, 0.4, 52], [0.92, 1.5, 8, 0.2, 49]]) {
      for (let i = 0; i < count; i++) {
        const a = i * TAU / count + t * TAU / 48 / 4 + ph;
        const ex = Math.cos(a) * rad, ey = Math.sin(a) * rad * tilt, depth = Math.sin(a);
        list.push([depth, 78 + ex * Math.cos(lean) - ey * Math.sin(lean), 78 + ex * Math.sin(lean) + ey * Math.cos(lean), a]);
      }
    }
    list.sort((p, q) => p[0] - q[0]);
    for (const [depth, x, y, a] of list) {
      const s = 0.82 + depth * 0.22 + pulse * 0.03;
      petal(x, y, s, a + 1.6 + Math.sin(a * 3) * 0.5, depth > -0.1);
    }
    ell(78, 78, 6 + pulse * 2, 6 + pulse * 2, "W", 1.5);
    spark(78, 78, 9 + pulse * 3);
    twinkle(t, 52, 54, 6, 7); twinkle(t, 108, 100, 22, 7); twinkle(t, 62, 108, 38, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_crimson_petal_shield_mono;
},
function(){
const gui_talent_branch_node_mono = (() => {
  // 光線が伸びて枝分かれ解放する技能盤UI　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  // 集めた画素を明度(0=黒,1=白)の網点で塗り、外周に黒い輪郭を付ける
  function paint(tone, lw = 2) {
    if (lw > 0) {
      const r = Math.ceil(lw), r2 = lw * lw + 0.6;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= r2 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = fn ? tone(x, y) : tone;
      mask[i] = 0;
      if (v === null) continue;
      g[i] = v === "K" ? 1 : v === "W" ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
    }
    n = 0;
  }
  function poly(p, tone, lw) {
    let y0 = S, y1 = 0;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) add(x, y);
    }
    paint(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1) add(x, y);
    }
    paint(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) { capAdd(x0, y0, x1, y1, r0, r1); paint(tone, lw); }
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) capAdd(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    paint(tone, lw);
  }
  function rrect(x0, y0, w, h, r, tone, lw) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = Math.max(x0 + r - x, x - (x0 + w - 1 - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + r * 0.5) add(x, y);
    }
    paint(tone, lw);
  }
  // 輪郭なしの細線。c: 1=黒 2=白
  function line(p, c = 1, w = 1) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= m; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / m), y = Math.round(y0 + (y1 - y0) * k / m);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x + a, y + b, c);
      }
    }
  }
  function bez(a, b, c, d, m = 16) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const lin = (x0, y0, v0, x1, y1, v1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  // 左上光源の球面
  const ball = (cx, cy, rx, ry, lo = 0, hi = 1.2) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return lo + (hi - lo) * clamp(-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  };
  // 縦向き円柱
  const cyl = (x0, x1, lo = 0.15, hi = 1.2) => x => lo + (hi - lo) * Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2));
  // 一度だけ描いて使い回す部品
  function sprite(fn) {
    const keep = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const sp = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
    g = keep;
    return sp;
  }
  function blit(sp, dx = 0, dy = 0) {
    if (!dx && !dy) {
      for (let k = 0; k < sp.i.length; k++) g[sp.i[k]] = sp.v[k];
      return;
    }
    for (let k = 0; k < sp.i.length; k++) dot(sp.i[k] % S + dx, ((sp.i[k] / S) | 0) + dy, sp.v[k]);
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let o = -1; o <= 1; o++) {
      if (Math.abs(k) <= r || !o) { dot(x + k, y + o, 1); dot(x + o, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2);
  }
  const twinkle = (t, x, y, at, r = 5) => {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, r * Math.sin((d + 1) / 9 * Math.PI));
  };

  const links = [-1, 1].map(d => [[78, 50], [78, 76]].concat(bez([78, 76], [78, 90], [78 + d * 12, 90], [78 + d * 22, 95], 10), [[78 + d * 36, 104]]));
  function pathAt(p, u) {
    const len = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
    let d = u * len.reduce((a, b) => a + b, 0);
    for (let i = 0; i < len.length; i++) {
      if (d <= len[i]) return [p[i][0] + (p[i + 1][0] - p[i][0]) * d / len[i], p[i][1] + (p[i + 1][1] - p[i][1]) * d / len[i]];
      d -= len[i];
    }
    return p[p.length - 1];
  }
  const panel = sprite(() => {
    ell(78, 78, 66, 66, (x, y) => (Math.hypot(x - 78, y - 78) > 61 ? lin(30, 30, 1.3, 126, 126, 0.35)(x, y) : 0), 2.5);
    line(arc(78, 78, 61, 61, 0, TAU, 120), 1, 2);
    line(arc(78, 78, 56, 56, 0, TAU, 120), 2);
    for (let y = 24; y < 134; y += 7) for (let x = 24 + (y % 2) * 4; x < 134; x += 9) if (Math.hypot(x - 78, y - 78) < 52) dot(x, y, 2);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + TAU / 16, x = 78 + Math.cos(a) * 63.5, y = 78 + Math.sin(a) * 63.5;
      ell(x, y, 2.5, 2.5, "W", 1.5);
    }
    for (const d of [-1, 1]) {
      tube([[78 + d * 16, 52], [78 + d * 36, 62]], 1, 0.5, 1);
      ell(78 + d * 39, 63, 5.5, 5.5, 0.35, 1.5);
      line(arc(78 + d * 39, 63, 5.5, 5.5, 0, TAU, 16), 2);
    }
  });
  function diamond(x, y, r) { return [[x, y - r], [x + r, y], [x, y + r], [x - r, y]]; }
  function scene(t) {
    blit(panel);
    const run = clamp((t - 6) / 16), lit = t >= 22 && t < 44;
    for (const p of links) {
      tube(p, 3.5, (x, y) => ((x + y) % 4 < 2 ? 0.8 : 0.15), 0);
      for (let k = 0; k < p.length - 1; k++) line([p[k], p[k + 1]], 2);
      if (t >= 6 && t < 44) {
        // 黄金の光線
        const head = Math.max(1, Math.round(run * 30));
        const q = [];
        for (let i = 0; i <= head; i++) q.push(pathAt(p, i / 30));
        tube(q, 3.5, "W", 1);
        line(q.map(v => [v[0] + 1, v[1]]), 2);
        for (let i = 2 + (t % 5); i < head; i += 5) dot(q[i][0] - 2, q[i][1], 1), dot(q[i][0] + 2, q[i][1] + 1, 1);
        if (t < 24) { const [x, y] = q[q.length - 1]; spark(x, y, 9); }
      }
    }
    for (const d of [-1, 1]) {
      const x = 78 + d * 36, y = 104, pop = t >= 22 && t < 28 ? 3 - (t - 22) / 2 : 0;
      poly(diamond(x, y, 18 + pop), 1.0, 2.5);
      poly(diamond(x, y, 14 + pop), 0, 0);
      if (lit) {
        poly(diamond(x, y, 11 + pop), (a, b) => (Math.abs(a - x) + Math.abs(b - y) < 6 ? "W" : ((a - x) + (b - y) < 0 ? 0.92 : 0.6)), 0);
        line([[x - 6, y], [x + 6, y]], 1, 1); line([[x, y - 6], [x, y + 6]], 1, 1);
        if (t < 34) for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8 + TAU / 16, r = 17 + (t - 22) * 0.5;
          const q = [x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3)];
          if (Math.hypot(q[0] - 78, q[1] - 78) < 55) line([[x + Math.cos(a) * r, y + Math.sin(a) * r], q], 2, 2);
        }
      } else {
        poly(diamond(x, y, 10), (a, b) => ((a - x) + (b - y) < 0 ? 0.4 : 0.18), 0);
        line(diamond(x, y, 6).concat([[x, y - 6]]), 2);
      }
    }
    // 中央の金星
    const beat = t < 8 ? Math.sin(t / 8 * Math.PI) * 3 : 0;
    const star = R => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => {
      const a = k * TAU / 10 - TAU / 4, r = k % 2 ? R * 0.48 : R;
      return [78 + Math.cos(a) * r, 50 + Math.sin(a) * r];
    });
    ell(78, 50, 22, 22, 0, 0);
    line(arc(78, 50, 22, 22, 0, TAU, 60), 2, 2);
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + t * TAU / 48 / 3;
      ell(78 + Math.cos(a) * 22, 50 + Math.sin(a) * 22, 1.6, 1.6, "W", 1);
    }
    const s = star(18 + beat);
    poly(s, lin(66, 40, 1.2, 92, 70, 0.55), 2);
    for (let k = 0; k < 10; k += 2) line([[78, 50], s[k]], 1);
    poly([[78, 50], s[9], s[0]], "W", 0); poly([[78, 50], s[7], s[8]], "W", 0);
    twinkle(t, 48, 38, 12, 5); twinkle(t, 108, 40, 30, 5); twinkle(t, 78, 122, 40, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_talent_branch_node_mono;
}
]);
