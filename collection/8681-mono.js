window.pixelBatch("8681-mono",[
function(){
const street_mountain_trail_register_mono = (() => {
  // 登山道の入口に立つ屋根付きの登山届箱　1bit 12fps 48コマ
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

  const hut = sprite(() => {
    // 支柱
    rrect(62, 96, 24, 42, 2, cyl(60, 88, 0.05, 0.85), 2);
    for (const x of [68, 75, 80]) line(bez([x, 104], [x + 2, 114], [x - 2, 122], [x, 134]), 1);
    // 箱と扉の奥
    rrect(32, 40, 82, 56, 2, cyl(24, 124, 0.3, 1.1), 2.5);
    for (const x of [40, 106]) line([[x, 46], [x, 94]], 1, 2);
    for (let y = 56; y < 92; y += 9) { line([[34, y], [38, y + 1]], 1); line([[108, y + 3], [112, y + 3]], 1); }
    rrect(45, 50, 56, 36, 2, lin(0, 50, 0.02, 0, 86, 0.35), 2);
    // 届用紙
    poly([[55, 57], [89, 56], [91, 85], [56, 85]], "W", 1.5);
    line([[62, 62], [82, 62]], 1, 2);
    for (let y = 68; y <= 80; y += 4) { line([[60, y], [85, y]], 1); }
    line([[70, 68], [70, 80]], 1);
    rrect(66, 53, 14, 6, 1, ball(73, 55, 9, 4, 0.3, 1.2), 1.5);
    // 記入台
    poly([[30, 86], [116, 86], [128, 100], [18, 100]], lin(30, 86, 1.25, 110, 100, 0.8), 2);
    poly([[18, 101], [128, 101], [126, 109], [20, 109]], lin(0, 101, 0.5, 0, 109, 0.15), 2);
    line([[20, 102], [126, 102]], 2);
    poly([[40, 89], [66, 89], [68, 97], [38, 97]], "W", 1.2);
    for (const y of [92, 95]) line([[43, y], [62, y]], 1);
    // 三角屋根
    poly([[73, 14], [134, 48], [131, 56], [73, 27], [15, 56], [12, 48]], lin(12, 14, 0.5, 120, 56, 0.08), 2.5);
    poly([[73, 29], [122, 53], [24, 53]], (x, y) => ((x + 2) % 10 < 1 ? 0 : 0.22 + (y - 29) / 90), 1.5);
    line([[15, 49], [73, 17], [131, 49]], 2, 2);
    for (let i = 1; i < 6; i++) {
      const u = i / 6;
      line([[73 - 61 * u, 14 + 34 * u + 2], [73 - 58 * u - 1, 14 + 34 * u + 10]], 1, 2);
      line([[73 + 61 * u, 14 + 34 * u + 2], [73 + 58 * u + 1, 14 + 34 * u + 10]], 1, 2);
    }
    ell(73, 42, 7, 7, ball(73, 42, 7, 7, 0.55, 1.4), 2);
    line([[69, 45], [73, 38], [77, 45], [69, 45]], 1);
    // 根元の石
    for (const [x, y, rx, ry] of [[46, 137, 17, 8], [101, 138, 14, 7], [68, 140, 9, 5], [30, 141, 8, 4]]) ell(x, y, rx, ry, ball(x, y, rx, ry, 0.2, 1.25), 2);
  });
  function scene(t) {
    blit(hut);
    const s = Math.round(1.6 * Math.sin(t * TAU / 24));
    for (const x of [20, 58, 86, 120]) {
      for (const [dx, h] of [[-5, 9], [0, 14], [5, 8]]) cap(x + dx * 0.5, 143, x + dx + s, 143 - h, 2, 0.6, dx ? 0.3 : "W", 1.5);
    }
    // 紐に下がる赤鉛筆
    const a = 0.28 * Math.sin(t * TAU / 48) + 0.07 * Math.sin(t * TAU / 16);
    const ax = 120, ay = 104;
    const bx = ax + Math.sin(a) * 6 + 7, by = ay + Math.cos(a) * 6;
    ell(ax, ay, 3, 3, ball(ax, ay, 3, 3, 0.3, 1.3), 1.5);
    const cord = bez([ax, ay], [ax + 14, ay - 8], [bx + 8, by - 10], [bx + Math.sin(a) * 4, by + 2]);
    tube(cord, 0.8, "W", 1);
    const ex = bx + Math.sin(a) * 4, ey = by + 2, dx = Math.sin(a * 1.5), dy = Math.cos(a * 1.5);
    const P = d => [ex + dx * d, ey + dy * d];
    cap(...P(2), ...P(24), 4.6, 4.6, 0.3, 2);
    line([P(5).map((v, k) => v - (k ? 0 : 2)), P(22).map((v, k) => v - (k ? 0 : 2))], 2);
    cap(...P(25), ...P(34), 4, 0.5, "W", 1.5);
    cap(...P(31), ...P(34), 1.4, 0.6, "K", 0);
    cap(...P(1), ...P(3), 4.6, 4.6, "W", 1.5);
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
return street_mountain_trail_register_mono;
},
function(){
const sci_galvanic_daniell_cell_mono = (() => {
  // 塩橋で二槽の青液を繋ぐダニエル電池実験　1bit 12fps 48コマ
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

  function beaker(x, dark) {
    rrect(x, 80, 56, 62, 8, "W", 2.5);
    rrect(x + 3, 94, 50, 45, 6, (px, py) => {
      const u = (px - x - 3) / 50, v = (py - 94) / 45;
      return dark ? 0.42 - v * 0.3 - u * 0.1 + (u < 0.12 ? 0.4 : 0) : 0.93 - v * 0.2 - (u > 0.82 ? 0.25 : 0);
    }, 0);
    line([[x + 3, 94], [x + 52, 94]], 1);
    rrect(x - 3, 76, 62, 6, 2, "W", 2);
    line([[x + 5, 100], [x + 5, 130]], 2, 2);
    for (let y = 100; y <= 130; y += 10) line([[x + 45, y], [x + 52, y]], dark ? 2 : 1);
  }
  const cell = sprite(() => {
    beaker(18, true); beaker(82, false);
    // 電極（赤銅と銀）
    rrect(30, 62, 14, 66, 2, (x, y) => ((x + y) % 5 < 2 ? 0.2 : 0.65 - (x - 30) / 40), 2);
    rrect(112, 62, 14, 66, 2, cyl(112, 126, 0.4, 1.4), 2);
    line([[33, 66], [33, 124]], 2); line([[114, 66], [114, 124]], 2);
    // 塩橋
    const bridge = [[58, 122], [58, 80]].concat(bez([58, 80], [58, 52], [98, 52], [98, 80]), [[98, 122]]);
    tube(bridge, 7.5, "W", 2);
    tube(bridge, 3.5, 0.8, 1);
    line([[53, 110], [53, 80]].concat(bez([53, 80], [53, 60], [70, 55], [80, 55], 10)), 2);
    for (const x of [58, 98]) rrect(x - 8, 120, 16, 8, 3, (px, py) => ((px + py) % 2 ? 0.5 : 1), 1.5);
    // 導線と端子
    for (const d of [-1, 1]) {
      const X = v => 78 + d * v;
      const w = [[X(41), 60], [X(41), 46]].concat(bez([X(41), 46], [X(41), 34], [X(26), 44], [X(10), 44]));
      tube(w, 2, d < 0 ? 0.35 : "K", 1.5);
      rrect(X(41) - 9, 58, 18, 9, 2, cyl(X(41) - 9, X(41) + 9, 0.15, 1.2), 2);
    }
    // 電球の口金
    rrect(68, 40, 21, 12, 2, cyl(66, 90, 0.15, 1.1), 2);
    for (const y of [44, 48]) line([[69, y], [87, y + 1]], 1);
  });
  function scene(t) {
    blit(cell);
    const glow = 0.5 + 0.5 * Math.sin(t * TAU / 24);
    ell(78, 30, 13, 13, (x, y) => (Math.hypot(x - 75, y - 26) < 5 + glow * 7 ? "W" : ball(78, 30, 13, 13, 0.45 + glow * 0.3, 1.2)(x, y)), 2.5);
    line([[73, 40], [73, 31], [76, 34], [78, 28], [80, 34], [83, 31], [83, 40]], 1, glow > 0.55 ? 2 : 1);
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI + 0.1 + k * (Math.PI - 0.2) / 6;
      const r0 = 18, r1 = 19 + glow * 5;
      if (k !== 0 && k !== 6) tube([[78 + Math.cos(a) * r0, 31 + Math.sin(a) * r0], [78 + Math.cos(a) * r1, 31 + Math.sin(a) * r1]], 1.2, "W", 1.5);
    }
    // 液中の粒子
    for (let i = 0; i < 8; i++) {
      const a = t * TAU / 48 + i * TAU / 8;
      for (const [cx, c] of [[51, 2], [110, 1]]) {
        const x = Math.round(cx + Math.cos(c === 2 ? a : -a) * (i % 2 ? 7 : 4) - (c === 1 ? 14 : 0) + (i % 3) - 1), y = Math.round(116 + Math.sin(a) * 17);
        ell(x, y, 2, 2, c === 2 ? "W" : "K", c === 2 ? 1 : 0);
      }
    }
    // 塩橋を渡るイオン
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48, p = bez([58, 80], [58, 52], [98, 52], [98, 80], 48)[Math.floor(u * 48)];
      ell(p[0], p[1], 2, 2, "K", 0);
    }
    // 導線を流れる電子
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 8) % 24) / 24;
      const l = bez([37, 46], [37, 34], [52, 44], [68, 44], 24)[Math.floor(u * 24)];
      const r = bez([88, 44], [104, 44], [119, 34], [119, 46], 24)[Math.floor(u * 24)];
      ell(l[0], l[1], 2.4, 2.4, "W", 1); ell(r[0], r[1], 2.4, 2.4, "W", 1);
    }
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
return sci_galvanic_daniell_cell_mono;
},
function(){
const terr_submerged_forest_stumps_mono = (() => {
  // 青い湖底から白い枯れ木が並ぶ水没林床　1bit 12fps 48コマ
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

  const block = sprite(() => {
    // 側面（湖の断面）
    poly([[12, 70], [78, 94], [78, 142], [12, 118]], (x, y) => 0.68 - (y - 70 - (x - 12) * 0.36) / 95, 2.5);
    poly([[78, 94], [144, 70], [144, 118], [78, 142]], (x, y) => 0.5 - (y - 94 + (x - 78) * 0.36) / 110, 2.5);
    // 湖底の砂と石
    poly([[12, 107], [30, 111], [48, 121], [66, 125], [78, 131], [78, 142], [12, 118]], (x, y) => (hash(x, y) < 0.2 ? 0 : 0.8), 1);
    poly([[78, 131], [96, 122], [112, 120], [128, 110], [144, 108], [144, 118], [78, 142]], (x, y) => (hash(x, y) < 0.3 ? 0 : 0.55), 1);
    for (const [x, y, r] of [[25, 115, 4], [56, 128, 5], [95, 130, 4], [132, 116, 5]]) ell(x, y, r, r * 0.6, ball(x, y, r, r * 0.6, 0.5, 1.3), 1);
  });
  const drowned = sprite(() => {
    // 水中の幹と根
    for (const [x, y0, y1, r] of [[30, 80, 115, 4], [56, 90, 127, 5], [108, 90, 126, 4], [131, 76, 110, 3]]) {
      cap(x, y0, x + 1, y1, r, r + 1, (px, py) => ((px + py) & 1 ? 1 : 0.3), 1);
      tube([[x, y1 - 3], [x - 9, y1 + 3]], 1.3, "W", 1);
      tube([[x + 1, y1 - 3], [x + 10, y1 + 1]], 1.3, "W", 1);
    }
  });
  function stump(x, y, h, w, lean, kind) {
    const tx = x + lean, ty = y - h;
    poly([[x - w - 4, y + 3], [x - w, y - 6], [tx - w * 0.8, ty + 4], [tx - w * 0.3, ty + 8], [tx - w * 0.1, ty - 3], [tx + w * 0.3, ty + 5], [tx + w * 0.8, ty], [x + w, y - 6], [x + w + 5, y + 2], [x + w * 0.3, y], [x, y + 4]],
      (px, py) => cyl(x - w + lean * (y - py) / h, x + w + lean * (y - py) / h, 0.45, 1.35)(px), 2);
    line(bez([x - 2, y - 4], [x, y - h * 0.4], [tx - 4, ty + h * 0.4], [tx - 2, ty + 9]), 1);
    line(bez([x + 3, y - 10], [x + 5, y - h * 0.5], [tx + 1, ty + h * 0.5], [tx + 3, ty + 14]), 1);
    if (kind) { ell(x + 1, y - h * 0.55, 2, 3, "K", 0); }
  }
  const trees = sprite(() => {
    stump(30, 72, 34, 5, -3, 0);
    stump(61, 64, 46, 7, 2, 1);
    tube([[61, 40], [47, 30], [44, 20]], 2.2, "W", 1.8); tube([[49, 31], [39, 29]], 1.5, "W", 1.5);
    stump(102, 74, 58, 6, -2, 1);
    tube([[101, 40], [116, 30], [118, 19]], 2.2, "W", 1.8); tube([[113, 32], [125, 31]], 1.5, "W", 1.5);
    stump(125, 72, 25, 4, 3, 0);
    stump(79, 84, 18, 6, 0, 0);
    ell(79, 67, 5, 2.5, 0.7, 1.5);
  });
  function scene(t) {
    blit(block);
    const ph = t * TAU / 48;
    const net = (x, y) => Math.abs(Math.sin(x * 0.19 + y * 0.11 + ph) + Math.sin(y * 0.36 - x * 0.08 - ph) + Math.sin((x - y * 1.7) * 0.12 + ph * 2) * 0.6);
    poly([[12, 70], [78, 46], [144, 70], [78, 94]], (x, y) => (net(x, y) < 0.24 ? "W" : 0.3 + (y < 66 ? 0.12 : 0) + (net(x, y) > 1.9 ? -0.18 : 0)), 2.5);
    line([[14, 70], [78, 93], [142, 70]], 2, 1);
    blit(drowned);
    // 水面の下でゆれる光
    for (let y = 80; y < 136; y += 2) for (let x = 14; x < 143; x++) {
      const top = x < 78 ? 70 + (x - 12) * 0.36 : 94 - (x - 78) * 0.36;
      if (y > top + 4 && y < top + 30 && net(x * 1.3, y * 0.8) < 0.1) dot(x, y, 2);
    }
    for (const [x, y, w] of [[30, 74, 11], [61, 66, 15], [102, 76, 13], [125, 74, 9], [79, 86, 13]]) {
      const r = w + ((t + x) % 24) / 4;
      line(arc(x, y, r, r * 0.3, 0.25, Math.PI - 0.25, 20), 2);
    }
    blit(trees);
    for (const [x, y] of [[30, 73], [61, 65], [102, 75], [125, 73], [79, 85]]) {
      const s = Math.round(Math.sin(ph * 2 + x));
      line([[x - 8 + s, y + 3], [x + 8 + s, y + 3]], 2, 2);
    }
    twinkle(t, 46, 70, 4, 5); twinkle(t, 116, 66, 20, 5); twinkle(t, 92, 58, 34, 4);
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
return terr_submerged_forest_stumps_mono;
},
function(){
const bg_bamboo_raft_karst_river_mono = (() => {
  // 奇岩峰が連なる霧の大河を進む竹いかだ景　1bit 12fps 48コマ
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

  const HZ = 92;
  function peak(cx, w, h, tone, lw) {
    const top = HZ - h;
    const p = [[cx - w, HZ]].concat(
      bez([cx - w, HZ], [cx - w * 0.55, HZ - h * 0.35], [cx - w * 0.6, top], [cx - 2, top], 12),
      bez([cx + 2, top], [cx + w * 0.55, top + 3], [cx + w * 0.45, HZ - h * 0.4], [cx + w, HZ], 12));
    poly(p, tone, lw);
  }
  const land = sprite(() => {
    rrect(12, 14, 132, 128, 10, (x, y) => (y < 30 ? 0.88 + (y - 14) / 130 : 1), 2.5);
    ell(116, 34, 9, 9, 0.9, 1);
    // 遠景・中景・近景の奇岩峰
    peak(34, 18, 56, (x, y) => 0.8 + (y - 36) / 200, 1);
    peak(96, 14, 64, (x, y) => 0.8 + (y - 28) / 200, 1);
    peak(128, 15, 46, 0.86, 1);
    peak(58, 17, 46, (x, y) => 0.45 + (y - 46) / 90 + (x % 4 === 0 ? -0.2 : 0), 1);
    peak(116, 19, 54, (x, y) => 0.5 + (y - 38) / 100 + ((x + (y >> 2)) % 5 === 0 ? -0.3 : 0), 1);
    peak(25, 15, 36, (x, y) => 0.15 + (y - 56) / 70 + (hash(x, y >> 2) < 0.2 ? -0.2 : 0), 1.5);
    peak(137, 8, 26, 0.2, 1);
    for (const [x, y] of [[20, 62], [27, 57], [32, 64], [56, 48], [63, 54], [112, 41], [120, 50], [140, 68]]) ell(x, y, 4, 2.5, (a, b) => ((a + b) & 1 ? 0 : 0.35), 0);
    line([[12, HZ], [143, HZ]], 1);
  });
  const inRiver = (x, y) => {
    const dx = Math.max(22 - x, x - 133, 0), dy = Math.max(y - 131, 0);
    return dx * dx + dy * dy <= 100;
  };
  function mist(x0, y, len, th) {
    for (let x = x0; x < x0 + len; x++) {
      const h = Math.round(th * Math.sin((x - x0) / len * Math.PI));
      for (let k = -h; k <= h; k++) {
        const i = (y + k) * S + x;
        if (x > 13 && x < 142 && g[i] && (Math.abs(k) < h - 1 || (x + k) & 1)) g[i] = 2;
      }
    }
  }
  function scene(t) {
    blit(land);
    const drift = t / 48;
    // 流れる朝霧（48コマで一周）
    for (let k = 0; k < 4; k++) {
      const x = Math.round(12 + ((k * 40 + drift * 160) % 160)) - 30;
      mist(x, [78, 66, 85, 57][k], 40, [4, 3, 3, 2][k]);
    }
    // 水面の映り込み
    for (let y = HZ + 1; y <= 141; y++) {
      const off = Math.round(Math.sin(y * 0.9 + t * TAU / 24) * (1 + (y - HZ) / 22));
      for (let x = 12; x <= 143; x++) {
        if (!inRiver(x, y)) continue;
        const sy = Math.max(20, HZ - (y - HZ) * 1.25 | 0);
        const src = g[sy * S + Math.max(14, Math.min(141, x + off))];
        let c = src === 1 && (y & 1) ? 1 : src === 1 && BM[(y & 3) * 4 + (x & 3)] < 6 ? 1 : 2;
        if ((y + ((t >> 2) & 1)) % 7 === 0 && hash((x + (y & 1 ? t : -t) + 48) % 48 >> 3, y) < 0.3) c = 1;
        g[y * S + x] = c;
      }
    }
    line([[12, HZ], [12, 131]], 1, 2); line([[142, HZ], [142, 131]], 1, 2);
    line(arc(22, 131, 10, 10, Math.PI / 2, Math.PI, 12), 1, 2); line(arc(133, 131, 10, 10, 0, Math.PI / 2, 12), 1, 2);
    line([[22, 141], [133, 141]], 1, 2);
    // 竹いかだと船頭
    const rx = Math.round(Math.sin(t * TAU / 48) * 12) + 76, ry = 116 + Math.round(Math.sin(t * TAU / 24));
    for (let k = 0; k < 3; k++) {
      cap(rx - 34 + k * 3, ry + k * 4, rx + 30 + k * 3, ry + k * 4, 2.4, 2.4, k === 1 ? 0.55 : "W", 1.5);
      for (const d of [-18, 2, 20]) dot(rx + d + k * 3, ry + k * 4, 1);
    }
    tube([[rx - 34, ry], [rx - 41, ry - 6]], 1.6, "W", 1.5);
    tube([[rx + 16, ry - 36], [rx - 8, ry + 14]], 0.8, "K", 1);
    tube([[rx + 2, ry - 4], [rx + 4, ry - 12], [rx + 9, ry - 2]], 2, "K", 1);
    poly([[rx - 2, ry - 25], [rx + 9, ry - 25], [rx + 12, ry - 10], [rx - 3, ry - 10]], 0.2, 1.5);
    tube([[rx + 4, ry - 21], [rx + 9, ry - 19], [rx + 11, ry - 27]], 1.4, "W", 1);
    ell(rx + 4, ry - 28, 4.5, 4.5, "W", 1.5);
    poly([[rx - 8, ry - 29], [rx + 4, ry - 38], [rx + 16, ry - 29]], (x) => (x % 3 ? 0.85 : 0.2), 1.5);
    // 籠と水鳥
    ell(rx - 18, ry - 5, 7, 6, (x, y) => ((x + y) % 3 && (x - y) % 3 ? 0.9 : 0), 1.5);
    for (const d of [-1, 1]) line([[rx - 30, ry + 14 + d], [rx - 44 + d * 3, ry + 14 + d * 4]], 1);
    for (const [bx, by, p] of [[62, 34, 0], [76, 28, 12]]) {
      const f = Math.round(Math.sin((t + p) * TAU / 24) * 2);
      line([[bx - 5, by - f], [bx - 2, by - 1], [bx, by + 1], [bx + 2, by - 1], [bx + 5, by - f]], 1);
    }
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
return bg_bamboo_raft_karst_river_mono;
},
function(){
const sport_bowling_ball_rack_mono = (() => {
  // ボールが転がり戻るボウリングの返球台　1bit 12fps 48コマ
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

  const bowl = (x, y, kind, rot) => {
    const s = ball(x, y, 18, 18, -0.15, 1.25);
    ell(x, y, 17, 17, (px, py) => {
      const v = s(px, py);
      if (v > 1.05) return "W";
      if (kind === 0) return v * 0.4;
      if (kind === 1) return v * 0.75 + (Math.sin((px - x) * 0.3 + Math.sin((py - y) * 0.25) * 2) > 0.5 ? 0.22 : 0);
      return 0.2 + v * 0.55 + (((px - x) * (px - x) + (py - y + 8) * (py - y + 8)) % 70 < 14 ? -0.25 : 0);
    }, 2.5);
    line(arc(x, y, 13, 13, 3.5, 4.3, 8), 2, 2);
    for (const [a, d, r] of [[0, 7, 3], [0.75, 8, 3], [0.35, 1, 3.4]]) {
      const hx = x + Math.cos(a + rot - 0.6) * d, hy = y + Math.sin(a + rot - 0.6) * d;
      ell(hx, hy, r, r, "K", 0);
      line(arc(hx, hy, r + 0.6, r + 0.6, 0.2, 2.2, 6), 2);
    }
  };
  const body = sprite(() => {
    poly([[12, 108], [144, 108], [141, 122], [128, 136], [30, 136], [14, 124]], lin(0, 108, 0.4, 0, 136, 0.02), 2.5);
    poly([[13, 112], [143, 112], [141, 119], [15, 119]], cyl(8, 150, 0.55, 1.4), 1);
    line([[22, 127], [132, 127]], 2);
    for (const x of [44, 112]) rrect(x - 9, 137, 18, 6, 2, cyl(x - 9, x + 9, 0.2, 1.2), 2);
    ell(36, 130, 3, 3, "W", 1); ell(48, 130, 3, 3, 0.5, 1);
  });
  const rails = sprite(() => {
    tube([[30, 105], [130, 105], [140, 96]], 3, lin(0, 102, 1.2, 0, 108, 0.35), 2);
    for (const x of [58, 92, 126]) rrect(x, 104, 5, 6, 1, cyl(x, x + 5, 0.3, 1.2), 1.5);
  });
  const hood = sprite(() => {
    poly([[11, 109], [11, 78]].concat(bez([11, 78], [12, 48], [46, 42], [58, 62], 16), [[62, 76], [56, 109]]), ball(34, 82, 36, 42, 0.05, 1.3), 2.5);
    line(bez([17, 80], [18, 58], [36, 50], [50, 60]), 2, 2);
    line(bez([14, 96], [28, 92], [40, 94], [58, 98]), 1, 2);
    line(bez([14, 99], [28, 95], [40, 97], [57, 101]), 2);
    ell(56, 86, 8, 19, "K", 0);
    line(arc(56, 86, 10, 21, -1.7, 1.7, 20), 2, 2);
  });
  function scene(f) {
    const t = (f + 22) % 48;
    blit(body);
    blit(hood);
    let x = 74, hop = 0;
    if (t >= 26 && t < 36) x = 74 - 40 * Math.pow((t - 26) / 10, 2);
    else if (t >= 36 || t < 2) x = 34;
    else if (t < 14) x = 34 + 40 * Math.pow((t - 2) / 12, 1.4);
    else if (t < 20) hop = Math.round(Math.abs(Math.sin((t - 14) / 6 * TAU / 2)) * (20 - t) / 1.6);
    const bump = t >= 14 && t < 17 ? 2 : t >= 17 && t < 20 ? 1 : 0;
    if (x < 56) {
      // 奥の出口：フードの開口内だけに見せる
      const keep = g.slice();
      bowl(Math.round(x + 4), 86, 0, (x - 74) / 17);
      for (let i = 0; i < N; i++) if (g[i] !== keep[i] && i % S < 57) g[i] = keep[i];
    }
    blit(rails);
    if (x >= 52) bowl(Math.round(x), 86 - hop, 0, (x - 74) / 17);
    bowl(127 + bump, 86, 2, 0.9 + bump * 0.1);
    bowl(101 + bump * 2 - (bump ? 1 : 0), 86, 1, 2.4 + bump * 0.15);
    if (t >= 14 && t < 19) for (const d of [-1, 0, 1]) line([[86 + d * 3, 64 - (t - 14)], [86 + d * 6, 58 - (t - 14) * 1.5]], 1, 2);
    twinkle(f, 26, 64, 4, 6); twinkle(f, 121, 76, 24, 5); twinkle(f, 70, 115, 38, 5);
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
return sport_bowling_ball_rack_mono;
},
function(){
const cloth_french_breton_cap_mono = (() => {
  // 金の組紐と錨ボタンが映える紺のマリン帽　1bit 12fps 48コマ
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

  const wool = (x, y) => {
    const s = ball(70, 62, 80, 46, 0, 1)(x, y);
    return 0.04 + s * s * 0.55 + (hash(x, y) < 0.08 ? 0.18 : 0) - ((x + y * 2) % 7 === 0 ? 0.08 : 0);
  };
  const cap0 = sprite(() => {
    // 丸い天
    poly(bez([34, 96], [2, 76], [4, 36], [62, 27], 20).concat(bez([66, 26], [132, 22], [160, 58], [122, 96], 24), [[100, 100], [56, 100]]), wool, 3);
    line(bez([20, 66], [26, 42], [60, 33], [96, 34]), 2, 2);
    line(bez([30, 74], [54, 52], [100, 50], [132, 66]), 1, 2);
    line(bez([31, 77], [55, 55], [99, 53], [131, 69]), 2);
    ell(76, 31, 6, 3.5, ball(76, 31, 6, 4, 0.1, 0.9), 2);
    // 鉢巻き
    poly(bez([30, 87], [58, 99], [98, 99], [126, 87], 20).concat(bez([128, 111], [98, 123], [58, 123], [28, 111], 20)), cyl(20, 138, 0.02, 0.5), 2.5);
    // つば
    poly(bez([28, 111], [58, 124], [98, 124], [128, 111], 20).concat(bez([138, 122], [108, 148], [48, 148], [18, 122], 20)), lin(40, 118, 0.28, 90, 142, 0), 3);
    line(bez([24, 124], [50, 143], [106, 143], [132, 124]), 2);
  });
  function button(x, y) {
    ell(x, y, 9, 9, ball(x, y, 9, 9, 0.45, 1.4), 2.5);
    line(arc(x, y, 6, 6, 0, TAU, 20), 1);
    line([[x, y - 3], [x, y + 3]], 1); line([[x - 2, y - 2], [x + 2, y - 2]], 1);
    line([[x - 3, y + 1], [x - 2, y + 3], [x + 2, y + 3], [x + 3, y + 1]], 1);
  }
  function scene(t) {
    blit(cap0);
    // つばを走る艶
    const gx = 8 + t * 4;
    for (let y = 122; y < 142; y++) for (let x = 24; x < 132; x++) {
      const d = x + (y - 122) * 0.8 - gx, i = y * S + x;
      const brim = y > 111 + 13 * (1 - Math.pow((x - 78) / 50, 2)) + 2 && y < 124 + 17 * (1 - Math.pow((x - 78) / 55, 2)) - 3;
      if (brim && d >= 0 && d < 9 && (d < 6 || (x + y) & 1)) g[i] = 2;
    }
    // 金の組紐
    const curve = bez([32, 101], [60, 115], [96, 115], [124, 101], 60);
    tube(curve, 5.5, "W", 2);
    for (let i = 2; i < curve.length - 3; i += 4) {
      line([[curve[i][0] - 2, curve[i][1] - 5], [curve[i + 2][0] + 1, curve[i + 2][1] + 4]], 1, 2);
    }
    const gl = Math.floor(((t * 2) % 96) / 96 * 90) - 15;
    for (let i = gl; i < gl + 7; i++) if (curve[i]) ell(curve[i][0], curve[i][1], 3.5, 3.5, "W", 0);
    button(31, 101); button(125, 101);
    // 正面の錨章
    ell(78, 77, 12, 13, 0.02, 2);
    line(arc(78, 77, 11, 12, 0, TAU, 32), 2);
    line([[77, 70], [77, 84]], 2, 2);
    line(arc(78, 69, 2.5, 2.5, 0, TAU, 12), 2);
    line([[73, 74], [83, 74]], 2, 2);
    line(bez([70, 79], [71, 88], [85, 88], [86, 79]), 2, 2);
    line([[69, 82], [70, 78], [73, 80]], 2); line([[87, 82], [86, 78], [83, 80]], 2);
    twinkle(t, 125, 96, 10, 9); twinkle(t, 31, 96, 34, 9); twinkle(t, 78, 112, 22, 6); twinkle(t, 46, 50, 42, 5);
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
return cloth_french_breton_cap_mono;
},
function(){
const drink_italian_bicerin_layer_mono = (() => {
  // 珈琲とチョコと生クリームの三層ビチェリン　1bit 12fps 48コマ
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

  const glassW = y => 34 - Math.max(0, y - 66) * 0.11 - Math.pow(Math.max(0, y - 108) / 16, 2) * 9;
  const set0 = sprite(() => {
    // 受け皿
    ell(72, 132, 60, 12, lin(20, 122, 1.2, 120, 144, 0.3), 2.5);
    ell(72, 130, 42, 6.5, lin(40, 124, 0.45, 100, 138, 0.95), 1);
    // 持ち手
    const h = bez([101, 68], [136, 62], [134, 108], [97, 108], 24);
    tube(h, 6, "W", 2.5);
    tube(h, 2, lin(100, 70, 1, 130, 108, 0.35), 1);
  });
  function liquid(t) {
    const p = [];
    for (let y = 58; y <= 124; y += 2) p.push([72 + glassW(y), y]);
    for (let y = 124; y >= 58; y -= 2) p.push([72 - glassW(y), y]);
    poly(p, "W", 2.5);
    const sh = 72 + Math.round(Math.sin(t * TAU / 48) * 5);
    for (let y = 66; y <= 120; y++) {
      const w = glassW(y) - 4;
      for (let x = Math.ceil(72 - w); x <= 72 + w; x++) {
        const u = (x - 72) / w, wave = Math.sin(x * 0.12 + t * TAU / 24) * 1.4;
        let v;
        if (y > 100 + wave) v = u < -0.6 ? 0.3 : 0.06 + (y < 103 + wave ? 0.2 : 0);
        else if (y > 81 - wave) v = 0.4 - u * 0.18 + (y < 84 - wave ? 0.25 : 0);
        else v = 0.97 - Math.max(0, u) * 0.3;
        g[y * S + x] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
      }
    }
    for (const x of [sh - 25, sh - 24, sh - 23, sh - 19]) line([[x, 70], [x + 3, 116]], 2);
    line([[sh + 20, 84], [sh + 19, 112]], 2, 2);
    for (const [bx, by] of [[86, 72], [94, 75], [60, 70], [76, 69]]) line(arc(bx, by, 2, 2, 0, TAU, 8), 1);
  }
  function scene(t) {
    blit(set0);
    liquid(t);
    // クリームの丸い盛り
    poly(bez([38, 62], [36, 50], [56, 50], [58, 48], 10).concat(bez([58, 48], [62, 34], [88, 36], [90, 49], 12), bez([90, 49], [106, 48], [110, 58], [106, 62], 10), bez([106, 62], [90, 68], [54, 68], [38, 62], 12)), lin(50, 40, 1.3, 110, 72, 0.5), 2.5);
    line(bez([54, 56], [60, 46], [80, 44], [82, 52]), 1);
    line(bez([82, 52], [84, 58], [70, 60], [68, 55]), 1);
    line(arc(72, 62, 34, 5, 0.1, Math.PI - 0.1, 30), 1);
    // 湯気
    for (const [x0, ph, len] of [[54, 0, 18], [73, 16, 23], [92, 32, 17]]) {
      const u = ((t + ph) % 48) / 48, y0 = 40 - u * 5;
      const p = [];
      for (let k = 0; k <= 10; k++) p.push([x0 + Math.sin(k * 0.7 - t * TAU / 24 + ph) * (2 + k * 0.4), y0 - k / 10 * len * (0.5 + 0.5 * Math.sin(u * Math.PI))]);
      for (let k = 1; k < p.length; k++) capAdd(...p[k - 1], ...p[k], 3 - k * 0.22, 3 - k * 0.24);
      paint("W", 1.5);
    }
    twinkle(t, 48, 90, 6, 6); twinkle(t, 90, 108, 28, 5); twinkle(t, 118, 133, 40, 5);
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
return drink_italian_bicerin_layer_mono;
},
function(){
const toy_wooden_pretend_bakery_mono = (() => {
  // トングと丸パンが並ぶおままごとパン屋台　1bit 12fps 48コマ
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

  const wood = lin(0, 0, 1.05, 156, 150, 0.8);
  function croissant(x, y) {
    const P = q => q.map(([u, v]) => [x + u, y + v]);
    poly(P([[-23, 11], [-22, 0], [-18, -5], [-13, -6], [-10, -11], [-4, -14], [4, -14], [10, -11], [13, -6], [18, -5], [22, 0], [23, 11], [18, 10], [13, 5], [7, 8], [-7, 8], [-13, 5], [-18, 10]]),
      ball(x, y - 3, 26, 16, 0.08, 1.05), 2);
    for (const d of [-1, 1]) {
      const M = q => q.map(([u, v]) => [x + d * u, y + v]);
      line(M([[12, -7], [10, -1], [7, 7]]), 1, 2);
      line(M([[19, -4], [17, 1], [14, 6]]), 1, 2);
      line(M([[9, -8], [7, -2], [5, 4]]), 2);
      line(M([[17, -3], [15, 1]]), 2);
    }
    line(P([[-5, -10], [0, -11], [4, -10]]), 2, 2);
  }
  function anpan(x, y) {
    poly([[x - 16, y + 8]].concat(bez([x - 16, y + 8], [x - 18, y - 15], [x + 18, y - 15], [x + 16, y + 8], 20)), ball(x, y, 19, 16, 0.05, 1.15), 2);
    line([[x - 13, y + 5], [x + 13, y + 5]], 2);
    for (const [dx, dy] of [[-3, -5], [1, -7], [4, -4], [0, -3], [-5, -2]]) { dot(x + dx, y + dy, 1); dot(x + dx + 1, y + dy, 2); }
  }
  function loaf(x, y) {
    poly([[x - 17, y + 10], [x - 17, y - 6]].concat(bez([x - 17, y - 6], [x - 24, y - 22], [x - 2, y - 24], [x, y - 14], 10), bez([x, y - 14], [x + 2, y - 24], [x + 24, y - 22], [x + 17, y - 6], 10), [[x + 17, y + 10]]),
      lin(0, y - 20, 0.2, 0, y - 6, 0.55), 2);
    rrect(x - 13, y - 8, 27, 16, 4, lin(x - 13, y - 8, 1.3, x + 14, y + 8, 0.8), 1);
    for (const [dx, dy] of [[-6, -2], [4, 1], [7, -4], [-2, 4]]) dot(x + dx, y + dy, 1);
  }
  const stand = sprite(() => {
    for (const x of [15, 135]) rrect(x, 22, 8, 123, 2, cyl(x, x + 8, 0.45, 1.3), 2);
    // 日よけ屋根
    for (let i = 0; i < 7; i++) {
      const x = 12 + i * 19, tone = i % 2 ? "W" : lin(0, 8, 0.5, 0, 34, 0.15);
      poly([[x + (i ? 0 : 4), 12], [x + (i < 6 ? 19 : 15), 12], [x + 19, 26], [x, 26]], tone, 2);
      poly([[x, 25]].concat(arc(x + 9.5, 25, 9.5, 8, 0, Math.PI, 14).reverse(), [[x + 19, 25]]), tone, 2);
    }
    rrect(14, 9, 130, 6, 2, wood, 2);
    // 棚板
    for (const y of [88, 130]) {
      rrect(18, y, 120, 9, 2, lin(0, y, 1.25, 0, y + 9, 0.45), 2);
      for (let x = 30; x < 130; x += 23) line([[x, y + 4], [x + 11, y + 4]], 1);
    }
    rrect(20, 141, 116, 5, 1, 0.55, 2);
  });
  function scene(t) {
    blit(stand);
    anpan(43, 117); loaf(79, 117); anpan(117, 117);
    anpan(37, 75); loaf(69, 75);
    // トングとクロワッサン
    const gap = t < 8 ? 9 : t < 14 ? 9 - (t - 8) * 1.5 : t < 38 ? 0 : (t - 38) * 0.9;
    const lift = t < 14 ? 0 : t < 22 ? (t - 14) * 1.5 : t < 30 ? 12 : t < 38 ? 12 - (t - 30) * 1.5 : 0;
    const ly = Math.round(lift);
    const cx = 112, cy = 75 - ly;
    const hx = 134, hy = 44 - ly;
    for (const d of [-1, 1]) {
      const tip = [cx + d * (20 + gap), cy - 1];
      const arm = bez([hx, hy], d < 0 ? [hx - 22, hy - 4] : [hx + 4, hy + 10], [tip[0] + d * 3, tip[1] - 14], tip, 16);
      tube(arm, 2.4, 0.6, 2);
      line(arm, 2);
    }
    croissant(cx, cy);
    for (const d of [-1, 1]) {
      ell(cx + d * (20 + gap), cy, 2.5, 4.5, 0.6, 1.5, -d * 0.3);
    }
    ell(hx, hy, 4.5, 4.5, ball(hx, hy, 5, 5, 0.3, 1.3), 2);
    if (t >= 14 && t < 22) for (const d of [-12, 0, 12]) line([[110 + d, 86], [110 + d * 1.15, 83 - (t & 2)]], 1);
    twinkle(t, 29, 56, 4, 5); twinkle(t, 66, 108, 24, 5); twinkle(t, 92, 46, 36, 5);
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
return toy_wooden_pretend_bakery_mono;
},
function(){
const deco_japanese_kumiko_coaster_panel_mono = (() => {
  // 麻の葉模様を白木で組んだ和の組子飾り額　1bit 12fps 48コマ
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

  const CX = 78, CY = 78;
  const hexPts = r => [0, 1, 2, 3, 4, 5].map(k => [CX + Math.sin(k * TAU / 6) * r, CY - Math.cos(k * TAU / 6) * r]);
  const lattice = sprite(() => {
    const R = 54;
    const V = hexPts(R), H = hexPts(R / 2);
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const tris = [];
    for (let k = 0; k < 6; k++) {
      const j = (k + 1) % 6;
      const m = mid(V[k], V[j]);
      tris.push([[CX, CY], H[k], H[j]], [H[k], V[k], m], [H[j], m, V[j]], [H[k], m, H[j]]);
    }
    for (const tri of tris) {
      const o = [(tri[0][0] + tri[1][0] + tri[2][0]) / 3, (tri[0][1] + tri[1][1] + tri[2][1]) / 3];
      for (const p of tri) tube([p, o], 1.3, "W", 1.3);
    }
    for (const tri of tris) tube([tri[0], tri[1], tri[2], tri[0]], 2, "W", 1.3);
    for (const tri of tris) line([tri[0], tri[1], tri[2], tri[0]], 2, 2);
    for (const tri of tris) for (const p of tri) ell(p[0], p[1], 2.6, 2.6, "W", 1.2);
  });
  const frameSp = sprite(() => {
    const O = hexPts(66), I = hexPts(56);
    for (let k = 0; k < 6; k++) {
      const j = (k + 1) % 6, base = [1.1, 0.75, 0.5, 0.45, 0.8, 1.2][k];
      const ax = O[j][0] - O[k][0], ay = O[j][1] - O[k][1], L = Math.hypot(ax, ay);
      poly([O[k], O[j], I[j], I[k]], (x, y) => {
        const d = ((x - O[k][0]) * -ay + (y - O[k][1]) * ax) / L;
        const s = ((x - O[k][0]) * ax + (y - O[k][1]) * ay) / L;
        return Math.abs(d - 4 - Math.sin(s * 0.14 + k) * 1.5) < 0.6 || Math.abs(d - 7.5 - Math.sin(s * 0.09) * 1) < 0.5 && s % 17 < 11 ? 0.05 : base;
      }, 2);
    }
    line(hexPts(66).concat([hexPts(66)[0]]), 1, 2);
  });
  function scene(t) {
    const gx = -30 + t * 6.5;
    const d = (x, y) => x + y * 0.8 - gx - 20;
    poly(hexPts(58), (x, y) => {
      const r = Math.hypot(x - CX, y - CY) / 58, s = d(x, y);
      const v = 0.22 + r * 0.38 + (hash(x >> 1, y) < 0.1 ? 0.18 : 0);
      return s >= 0 && s < 22 ? v + 0.42 : v;
    }, 0);
    blit(lattice);
    blit(frameSp);
    for (let y = 10; y < 148; y++) for (let x = 14; x < 143; x++) {
      const s = d(x, y);
      if (s >= 4 && s < 12 && g[y * S + x] === 1 && (x + y) % 2 === 0) {
        const r = Math.max(Math.abs(x - CX) * 1.1547, Math.abs(y - CY) + Math.abs(x - CX) * 0.577);
        if (r > 57 && r < 63) g[y * S + x] = 2;
      }
    }
    twinkle(t, 78, 16, 6, 7); twinkle(t, 106, 62, 22, 6); twinkle(t, 50, 110, 36, 5);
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
return deco_japanese_kumiko_coaster_panel_mono;
},
function(){
const mat_raw_gum_arabic_tears_mono = (() => {
  // 水彩絵の具を練る澄んだ琥珀色の樹液粒　1bit 12fps 48コマ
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

  const tears = [
    [78, 45, 17, 16], [54, 62, 18, 17], [101, 60, 19, 18], [77, 71, 20, 19],
    [33, 88, 19, 18], [122, 87, 18, 19], [56, 93, 21, 19], [100, 94, 21, 20],
    [22, 114, 12, 12], [42, 114, 19, 17], [78, 112, 22, 20], [115, 113, 20, 17], [137, 120, 10, 10]
  ];
  function tear(x, y, rx, ry, k) {
    const shape = [];
    for (let i = 0; i < 28; i++) {
      const a = i * TAU / 28, w = 1 + 0.07 * Math.sin(a * 3 + k * 2) + 0.04 * Math.sin(a * 5 + k);
      shape.push([x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w]);
    }
    poly(shape, (px, py) => {
      const u = (px - x) / rx, v = (py - y) / ry, r = u * u + v * v;
      // 透過光：右下が明るく、中ほどは琥珀の陰
      let s = 0.52 + (u * 0.45 + v * 0.55) * 0.75;
      if (r > 0.72) s -= (r - 0.72) * 1.4 - (u + v > 0.6 ? 0.5 : 0);
      if (hash(px >> 1, (py >> 1) + k) < 0.05) s += 0.35;
      return s;
    }, 2.5);
    ell(x - rx * 0.38, y - ry * 0.42, rx * 0.22, ry * 0.16, "W", 0, -0.6);
    dot(x - rx * 0.55, y - ry * 0.12, 2); dot(x - rx * 0.55, y - ry * 0.12 + 1, 2);
    line(arc(x, y, rx * 0.68, ry * 0.68, 0.35, 1.35, 10), 2, 2);
    line(bez([x - rx * 0.1, y + ry * 0.05], [x + rx * 0.2, y - ry * 0.2], [x + rx * 0.1, y + ry * 0.3], [x + rx * 0.35, y + ry * 0.2], 8), 1);
  }
  const pile = sprite(() => {
    ell(78, 126, 66, 11, (x, y) => ((x + y * 2) % 4 === 0 ? 0 : (x * x + y) % 7 === 0 ? 0.4 : null), 0);
    tears.forEach((q, k) => tear(q[0], q[1], q[2], q[3], k));
  });
  function scene(t) {
    blit(pile);
    // 粒の中を巡る屈折光
    tears.forEach(([x, y, rx, ry], k) => {
      const d = (t - ((k * 11) % 48) + 48) % 48;
      if (d < 12) {
        const a = 2.4 - d / 11 * 2.2;
        line(arc(x, y, rx * 0.5, ry * 0.5, a - 0.45, a + 0.45, 8), 2, 3);
      }
    });
    [[72, 37, 0], [115, 79, 9], [34, 80, 17], [86, 105, 25], [105, 52, 33], [49, 106, 40], [62, 60, 44]].forEach(([x, y, at]) => twinkle(t, x, y, at, 8));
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
return mat_raw_gum_arabic_tears_mono;
}
]);
