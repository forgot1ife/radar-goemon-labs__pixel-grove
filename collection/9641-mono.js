window.pixelBatch("9641-mono",[
function(){
const deco_heart_balloon_mono = (() => {
  // ハート型風船　1bit 12fps 48コマ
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

  const HX = 78, HY = 50, heart = [];
  for (let i = 0; i < 80; i++) {
    const a = i / 80 * Math.PI * 2, s = Math.sin(a);
    heart.push([HX + 50 * s * s * s, HY - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 2.95]);
  }
  const inner = (k, a, b) => heart.slice(a, b).map(q => [HX + (q[0] - HX) * k, HY + 4 + (q[1] - HY - 4) * k]);
  const balloon = bake(() => {
    const puff = pillow(heart, 28);
    poly(heart, (x, y) => clamp((puff(x, y) - 0.3) * 1.25 + (60 - y) * 0.002), 3);
    // 縫い目と照り返し
    const seam = inner(0.9, 0, 80);
    for (let i = 2; i < 78; i += 2) line([seam[i], seam[i + 1]], 1, i > 40 ? 2 : 1);
    line(inner(0.79, 22, 35), 2, 2);
    line(inner(0.75, 61, 74), 6, 2);
    line(inner(0.73, 63, 72), 2, 2);
    oval(39, 61, 3, 4, 1, 0, 0.3);
    line([[78, 37], [78, 45]], 2, 1);
    line([[79, 101], [75, 92]], 1, 2);
    line([[77, 101], [84, 93]], 1, 1);
    // 結び目
    poly([[78, 100], [86, 112], [78, 109], [70, 112]], (x, y) => (x < 76 ? 0.75 : 0.3), 2);
    oval(78, 104, 4, 3, 0.6, 2);
  });
  function ribbon(side, t, dy, ph) {
    const p = [];
    for (let i = 0; i <= 40; i++) {
      const s = i / 40;
      const w = Math.sin(s * Math.PI * 3.4 - t * Math.PI / 12 + ph) * 8 * Math.sqrt(s);
      p.push([HX + side * (3 + 22 * s) + w, 108 + dy + 30 * s + Math.cos(s * Math.PI * 3.4 - t * Math.PI / 12 + ph) * 2.5 * s]);
    }
    cord(p, 3, 2);
  }
  function scene(t) {
    const dy = Math.round(3 * Math.sin(t * Math.PI / 24));
    ribbon(-1, t, dy, 0);
    ribbon(1, t, dy, 2.6);
    blit(balloon, 0, dy);
    twinkle(t, 2, 128, 22, 11);
    twinkle(t, 17, 22, 78, 8);
    twinkle(t, 32, 130, 90, 9);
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
return deco_heart_balloon_mono;
},
function(){
const deco_wooden_sign_welcome_mono = (() => {
  // 木の小さな看板　1bit 12fps 48コマ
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

  const PX = 78, PY = 14;
  function rounded(w, v0, v1, r) {
    const p = [];
    for (const [cu, cv, a] of [[w - r, v0 + r, -Math.PI / 2], [w - r, v1 - r, 0], [r - w, v1 - r, Math.PI / 2], [r - w, v0 + r, Math.PI]]) {
      for (let i = 0; i <= 6; i++) p.push([cu + Math.cos(a + i * Math.PI / 12) * r, cv + Math.sin(a + i * Math.PI / 12) * r]);
    }
    return p;
  }
  const outerU = rounded(52, 36, 108, 11), innerU = rounded(45, 43, 101, 6);
  function leaf(T, u, v, a, len, pale) {
    const L = turn(...T(u, v), a), top = [], bot = [];
    for (let i = 0; i <= 10; i++) {
      const s = i / 10, w = Math.sin(Math.PI * Math.pow(s, 0.8)) * len * 0.29;
      top.push([s * len, -w]);
      bot.push([s * len, w]);
    }
    poly(L.map(top.concat(bot.reverse())), (x, y) => (L.v(x, y) < 0 ? (pale ? 0.92 : 0.45) - L.u(x, y) / len * 0.2 : (pale ? 0.5 : 0.12)), 2);
    line(L.map([[0, 0], [len * 0.85, 0]]), 2, 1);
    for (const k of [0.25, 0.45, 0.65]) {
      line(L.map([[len * k, 0], [len * (k + 0.14), -len * 0.17]]), 1, 1);
      line(L.map([[len * k, 0], [len * (k + 0.14), len * 0.17]]), 1, pale ? 1 : 2);
    }
  }
  function scene(t) {
    const a = 0.05 * Math.sin(t * Math.PI / 24), T = turn(PX, PY, a);
    // 鎖
    for (const side of [-1, 1]) {
      const end = T(side * 36, 39);
      for (let i = 1; i <= 8; i++) {
        const k = i / 8.4, x = PX + (end[0] - PX) * k, y = PY + (end[1] - PY) * k;
        const dir = Math.atan2(end[1] - PY, end[0] - PX);
        if (i % 2) {
          oval(x, y, 5, 3.4, 1, 2, dir);
          oval(x, y, 1.8, 0.9, 0, 0, dir);
        } else limb(x - Math.cos(dir) * 3, y - Math.sin(dir) * 3, x + Math.cos(dir) * 3, y + Math.sin(dir) * 3, 1.3, 1.3, 0.75, 2);
      }
    }
    oval(PX, PY, 5.5, 5.5, ball(PX, PY, 6, 6, 0.1, 1.2), 2);
    // 板
    poly(T.map(outerU), (x, y) => {
      const u = T.u(x, y), v = T.v(x, y);
      if (Math.abs(u) > 45.5 || v < 42.5 || v > 101.5) {
        if (v < 42.5) return 0.95;
        if (u < -45.5 && v < 101.5) return 0.8;
        return v > 101.5 ? 0.3 : 0.45;
      }
      const w = v + 2.4 * Math.sin(u * 0.065 + Math.floor((v - 43) / 20) * 2.3) + 0.9 * Math.sin(u * 0.21);
      for (const [ku, kv] of [[-28, 91], [30, 53]]) {
        const d = Math.hypot((u - ku) / 2, v - kv);
        if (d < 1.8) return 0.1;
        if (d > 3 && d < 4.2) return 0.35;
      }
      if (Math.abs(v - 62.5) < 0.6 || Math.abs(v - 82.5) < 0.6) return 0.05;
      if (((w % 7) + 7) % 7 < 1) return 0.45;
      return 0.99 - clamp((u + v - 60) / 130) * 0.2;
    }, 3);
    line(T.map(innerU.concat([innerU[0]])), 2, 1);
    for (const [u, v] of [[-47, 72], [47, 72]]) {
      const p = T(u, v);
      oval(p[0], p[1], 2.4, 2.4, ball(p[0], p[1], 3, 3, 0.2, 1.3), 1);
    }
    // 花の彫り飾り
    for (let k = 0; k < 5; k++) {
      const b = k * Math.PI * 0.4 - Math.PI / 2;
      const p = T(Math.cos(b) * 11, 72 + Math.sin(b) * 11);
      oval(p[0], p[1], 10, 8, ball(p[0] - 2, p[1] - 2, 13, 11, 0.45, 1.35), 2, b + a);
      line([T(Math.cos(b) * 7, 72 + Math.sin(b) * 7), T(Math.cos(b) * 15, 72 + Math.sin(b) * 15)], 1, 1);
    }
    const c = T(0, 72);
    oval(c[0], c[1], 7, 7, ball(c[0], c[1], 8, 8, 0.05, 0.9), 2);
    dot(Math.round(c[0]) - 2, Math.round(c[1]) - 2, 2);
    dot(Math.round(c[0]) - 1, Math.round(c[1]) - 3, 2);
    for (const u of [-30, 30]) {
      poly(T.map([[u, 65], [u + 6, 72], [u, 79], [u - 6, 72]]), (x, y) => (T.v(x, y) < 72 ? 0.55 : 0.25), 2);
    }
    // 葉と実
    const s = 0.09 * Math.sin(t * Math.PI / 12);
    leaf(T, -43, 43, -3.05 + s, 23, true);
    leaf(T, -43, 43, -1.7 - s, 24, true);
    leaf(T, -43, 43, -2.37 + s, 22, false);
    leaf(T, 39, 101, 0.02 + s, 22, true);
    leaf(T, 39, 101, 1.35 - s, 22, true);
    leaf(T, 39, 101, 0.68 + s, 20, false);
    for (const [u, v] of [[-44, 40], [-37, 45], [-44, 49], [39, 101]]) {
      const p = T(u, v);
      oval(p[0], p[1], 4, 4, ball(p[0], p[1], 4.5, 4.5, 0, 0.7), 2);
      dot(Math.round(p[0]) - 1, Math.round(p[1]) - 2, 2);
      dot(Math.round(p[0]) - 2, Math.round(p[1]) - 1, 2);
    }
    twinkle(t, 8, 132, 38, 10);
    twinkle(t, 30, 22, 108, 9);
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
return deco_wooden_sign_welcome_mono;
},
function(){
const deco_ceramic_vase_blue_mono = (() => {
  // 青い一輪挿し　1bit 12fps 48コマ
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

  function halfWidth(y) {
    if (y < 76) return 11 + Math.max(0, 66 - y) * 0.9;
    const e = (y - 104) / 31;
    return Math.max(11, 43 * Math.sqrt(Math.max(0, 1 - e * e)));
  }
  const vasePath = [];
  for (let y = 62; y <= 133; y++) vasePath.push([78 - halfWidth(y), y]);
  for (let y = 133; y >= 62; y--) vasePath.push([78 + halfWidth(y), y]);
  const vase = bake(() => {
    // 木の敷台
    oval(78, 139, 46, 9, (x, y) => (x < 60 ? 0.55 : x < 104 ? 0.35 : 0.15), 2);
    oval(78, 134, 46, 9, (x, y) => (((Math.hypot((x - 78) / 5, y - 134) % 3) < 0.8) ? 0.45 : 0.9 - (x - 32) / 250), 2);
    oval(80, 134, 28, 5, 0.3, 0);
    const lit = ball(74, 100, 46, 38, 0, 1);
    poly(vasePath, (x, y) => {
      const l = lit(x, y);
      const edge = 103 + 5 * Math.sin(x * 0.15) + 3 * Math.sin(x * 0.41 + 1);
      const mix = clamp((y - edge + 9) / 14);
      const dark = 0.01 + 0.34 * l * l * l;
      const pale = 0.38 + 0.8 * l;
      if (y < edge - 6 && hash(x >> 1, y >> 1) > 0.975) return 1;
      return dark + (pale - dark) * mix;
    }, 3);
    line(bez([45, 93], [40, 105], [45, 118], [56, 126]), 4, 2);
    line(bez([52, 86], [57, 81], [62, 79], [68, 77]), 3, 2);
    oval(52, 100, 2.5, 4, 1, 0, 0.35);
    // 染め付けの小紋
    for (const [x, y] of [[66, 119], [80, 122], [94, 118]]) {
      for (let k = 0; k < 4; k++) oval(x + Math.cos(k * Math.PI / 2) * 3, y + Math.sin(k * Math.PI / 2) * 3, 2.2, 2.2, 0.15, 0);
    }
    oval(78, 61, 16, 4.5, (x, y) => (x < 84 ? 1 : 0.55), 2);
    oval(78, 61, 10, 2.2, 0.05, 1);
  });
  function leaflet(x, y, a, len) {
    const L = turn(x, y, a);
    poly(L.map([[0, 0], [len * 0.3, -len * 0.27], [len * 0.65, -len * 0.25], [len, 0], [len * 0.65, len * 0.25], [len * 0.3, len * 0.27]]),
      (px, py) => (L.v(px, py) < 0 ? 0.55 : 0.2), 2);
    line(L.map([[0, 0], [len * 0.75, 0]]), 1, 2);
  }
  function bloom(x, y, a) {
    for (let k = 0; k < 6; k++) {
      const b = a + k * Math.PI / 3;
      const px = x + Math.cos(b) * 9, py = y + Math.sin(b) * 9;
      oval(px, py, 8.5, 5.5, ball(px - 2, py - 2, 11, 8, 0.75, 1.45), 2, b);
      line([[x + Math.cos(b) * 6, y + Math.sin(b) * 6], [x + Math.cos(b) * 11, y + Math.sin(b) * 11]], 1, 1);
    }
    oval(x, y, 5, 5, ball(x, y, 6, 6, 0.1, 0.85), 2);
    dot(Math.round(x) - 2, Math.round(y) - 1, 2);
    dot(Math.round(x) - 1, Math.round(y) - 2, 2);
  }
  function scene(t) {
    const s1 = 3.5 * Math.sin(t * Math.PI / 24), s2 = 3.5 * Math.sin(t * Math.PI / 24 - 1.4);
    const a = [50 + s1, 32 + Math.abs(s1) * 0.3], b = [108 + s2, 40 + Math.abs(s2) * 0.3];
    const st1 = bez([74, 64], [70, 48], [58, 46], a), st2 = bez([82, 64], [84, 48], [98, 52], b);
    cord(st1, 2, 2);
    cord(st2, 2, 2);
    leaflet(st1[11][0], st1[11][1], -2.75 + s1 * 0.04, 22);
    leaflet(st2[12][0], st2[12][1], -0.25 + s2 * 0.04, 24);
    leaflet(78, 62, -1.65 + s1 * 0.02, 20);
    blit(vase);
    bloom(a[0], a[1], -1.5 + s1 * 0.05);
    bloom(b[0], b[1], -0.9 + s2 * 0.05);
    twinkle(t, 6, 60, 91, 10);
    twinkle(t, 26, 112, 112, 9);
    twinkle(t, 38, 26, 60, 7);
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
return deco_ceramic_vase_blue_mono;
},
function(){
const deco_dream_star_mobile_mono = (() => {
  // 星と雲のモビール　1bit 12fps 48コマ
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

  const puffs = [[46, 56, 15], [58, 43, 17], [80, 37, 22], [101, 45, 18], [112, 57, 14]];
  const cloud = bake(() => {
    const inside = (x, y) => puffs.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r) || (x >= 46 && x <= 112 && y >= 50 && y <= 71);
    for (let y = 10; y < 74; y++) {
      for (let x = 28; x < 130; x++) {
        if (inside(x, y)) put(x, y, 1.02 - clamp((y - 55) / 16) * 0.45 - clamp((x - 100) / 26) * 0.25);
      }
    }
    commit(3);
    line(arc(58, 43, 17, 17, 3.7, 5), 1, 1);
    line(arc(80, 37, 16, 16, 3.6, 4.6), 1, 1);
    line(arc(101, 45, 13, 13, 4.9, 6), 1, 1);
    line(arc(46, 57, 10, 10, 2, 3.3), 1, 1);
    line(arc(112, 57, 9, 9, -0.2, 1.2), 1, 1);
    // 寝顔
    for (const x of [65, 92]) {
      line(arc(x, 52, 6, 4, 0.25, Math.PI - 0.25, 10), 2, 1);
      line([[x - 5, 55], [x - 7, 57]], 1, 1);
      line([[x + 5, 55], [x + 7, 57]], 1, 1);
    }
    line(arc(78.5, 59, 4, 3.5, 0.3, Math.PI - 0.3, 8), 2, 1);
    for (const x of [56, 101]) {
      for (let k = -1; k <= 1; k++) line([[x + k * 4 + 1, 59], [x + k * 4 - 2, 63]], 1, 1);
    }
  });
  function star(x, y, R, a) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const b = a - Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.52 : R;
      p.push([x + Math.cos(b) * r, y + Math.sin(b) * r]);
    }
    poly(p, 0.9, 3);
    for (let i = 0; i < 10; i++) {
      const lightSide = i % 2 === 0;
      const up = clamp((y - (p[i][1] + p[(i + 1) % 10][1]) / 2) / R * 0.5 + 0.5);
      poly([[x, y], p[i], p[(i + 1) % 10]], lightSide ? 0.75 + up * 0.35 : 0.25 + up * 0.5, 0);
    }
    for (let i = 0; i < 10; i += 2) line([[x, y], p[i]], 1, 1);
    dot(Math.round(x) - 3, Math.round(y) - 4, 2);
  }
  function scene(t) {
    const stars = [[46, 108, 0], [78, 123, 2.1], [111, 105, 4.2]];
    cord([[78, 14], [78, 20]], 1, 1);
    oval(78, 10, 6, 6, 0.85, 2);
    oval(78, 10, 2.5, 2.5, 0, 0);
    const at = stars.map(([x, y, ph], i) => {
      const sw = Math.sin(t * Math.PI / 24 + ph);
      return [x + 5 * sw, y - Math.abs(sw) * 1.5, sw * 0.16, [46, 78, 111][i]];
    });
    for (const [x, y, a, top] of at) {
      cord([[top, 68], [x, y - 15]], 1, 1);
      const mx = (top + x) / 2, my = (68 + y - 15) / 2;
      oval(mx, my, 3, 3, ball(mx, my, 3.5, 3.5, 0.2, 1.3), 1);
    }
    blit(cloud);
    for (const [x, y, a] of at) star(x, y, 18, a);
    twinkle(t, 0, 24, 96, 9);
    twinkle(t, 16, 135, 80, 8);
    twinkle(t, 30, 130, 24, 10);
    twinkle(t, 38, 24, 28, 7);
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
return deco_dream_star_mobile_mono;
},
function(){
const mat_gold_ingot_stack_mono = (() => {
  // 金の延べ棒束　1bit 12fps 48コマ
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

  function ingot(x, y, shine) {
    const top = y - 32, back = y - 48;
    // 上面
    poly([[x + 8, top], [x + 56, top], [x + 51, back], [x + 13, back]], (px, py) => {
      const d = px + (py - back) * 1.6 - x - shine * 1.2;
      if (d > 0 && d < 9) return 1;
      return 0.96 - clamp((px - x - 30) / 30) * 0.2 - (py < back + 4 ? 0.2 : 0);
    }, 3);
    // 正面
    poly([[x + 8, top], [x + 56, top], [x + 64, y], [x, y]], (px, py) => {
      const d = px + (py - top) * 0.7 - x - shine;
      if (d > 0 && d < 7) return 1;
      if (d > 10 && d < 13) return 0.9;
      return 0.9 - clamp((px - x) / 64) * 0.45 - clamp((py - top) / 32) * 0.14;
    }, 3);
    line([[x + 9, top + 2], [x + 55, top + 2]], 2, 2);
    line([[x + 8, top + 3], [x + 3, y - 3]], 1, 2);
    line([[x + 4, y - 4], [x + 60, y - 4]], 1, 1);
    // 刻印
    const cx = x + 32, cy = y - 15;
    poly([[cx, cy - 10], [cx + 12, cy], [cx, cy + 10], [cx - 12, cy]], 0.92, 2);
    poly([[cx, cy - 5], [cx + 6, cy], [cx, cy + 5], [cx - 6, cy]], (px, py) => (py < cy ? 0.6 : 0.25), 1);
    for (const sx of [-1, 1]) {
      line([[cx + sx * 16, cy - 2], [cx + sx * 21, cy - 2]], 2, 1);
      line([[cx + sx * 16, cy + 3], [cx + sx * 20, cy + 3]], 1, 1);
    }
    line([[x + 17, back + 5], [x + 30, back + 5]], 1, 1);
  }
  function scene(t) {
    const sweep = k => ((t + k) % 48) * 4.5 - 45;
    oval(78, 137, 66, 5, (x, y) => ((x + y) & 1 ? 0 : -1), 0);
    ingot(12, 136, sweep(0));
    ingot(80, 136, sweep(40));
    ingot(46, 90, sweep(30));
    twinkle(t, 0, 59, 44, 13);
    twinkle(t, 9, 134, 106, 10);
    twinkle(t, 18, 22, 105, 11);
    twinkle(t, 27, 101, 57, 11);
    twinkle(t, 37, 78, 118, 9);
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
return mat_gold_ingot_stack_mono;
},
function(){
const mat_gem_emerald_cut_mono = (() => {
  // カットエメラルド　1bit 12fps 48コマ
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

  const CX = 78, CY = 79;
  const oct = (w, h, c) => [[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c]]
    .map(q => [CX + q[0], CY + q[1]]);
  const O = oct(52, 65, 25), M = oct(38, 50, 19), T = oct(24, 35, 13);
  const outerTone = [0.82, 0.5, 0.12, 0.06, 0.24, 0.36, 0.56, 0.98];
  const innerTone = [0.4, 0.2, 0.48, 0.66, 0.8, 0.42, 0.16, 0.62];
  function ring(a, b, tones, pos) {
    for (let k = 0; k < 8; k++) {
      const d = Math.abs(((k - pos) % 8 + 12) % 8 - 4);
      const boost = Math.max(0, 1 - d / 1.3) * 0.6;
      const j = (k + 1) % 8;
      const mx = (a[k][0] + a[j][0] + b[k][0] + b[j][0]) / 4, my = (a[k][1] + a[j][1] + b[k][1] + b[j][1]) / 4;
      poly([a[k], a[j], b[j], b[k]], (x, y) => clamp(tones[k] + boost + (mx - x + my - y) * 0.006), 0);
    }
  }
  function scene(t) {
    const pos = t / 6;
    poly(O, 0, 3);
    ring(O, M, outerTone, pos);
    ring(M, T, innerTone, pos + 4);
    const slide = (t % 48) * 4 - 60;
    poly(T, (x, y) => {
      const d = x - CX + (y - CY) * 0.75;
      if ((d > -26 && d < -15) || (d > -11 && d < -7)) return 1;
      const s = d - slide;
      if (s > 0 && s < 6) return 0.92;
      return clamp(0.3 + (d + 30) / 130 + (y > CY + 16 ? 0.1 : 0));
    }, 0);
    for (let k = 0; k < 8; k++) {
      line([O[k], M[k], T[k]], 1, 1);
      const j = (k + 1) % 8;
      line([M[k], M[j]], 1, k === 0 || k >= 6 ? 1 : 2);
      line([T[k], T[j]], 1, k >= 1 && k <= 4 ? 2 : 1);
      line([O[k], O[j]], 2, 1);
    }
    line([[M[6][0] + 2, M[6][1] - 4], [M[7][0] + 2, M[7][1] + 1], [M[0][0] + 1, M[0][1] + 2], [M[0][0] + 16, M[0][1] + 2]], 2, 2);
    twinkle(t, 2, 40, 32, 12);
    twinkle(t, 18, 116, 58, 9);
    twinkle(t, 32, 98, 128, 11);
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
return mat_gem_emerald_cut_mono;
},
function(){
const mat_gem_ruby_cut_mono = (() => {
  // カットルビー　1bit 12fps 48コマ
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

  const B = [45, 34], E = [78, 34], C = [111, 34], F1 = [60, 50], F2 = [96, 50];
  const G0 = [12, 66], G1 = [40, 68], G2 = [78, 69], G3 = [116, 68], G4 = [144, 66];
  const low = p => [p[0], p[1] + 6];
  const H0 = low(G0), H1 = low(G1), H2 = low(G2), H3 = low(G3), H4 = low(G4);
  const P = [78, 141], M1 = [51, 93], M2 = [105, 93];
  const facets = [
    [[G0, B, G1], 0.72], [[B, F1, G1], 0.34], [[B, E, F1], 0.9], [[F1, G2, G1], 0.6],
    [[F1, E, F2, G2], 0.4], [[E, C, F2], 0.68], [[F2, G3, G2], 0.22], [[C, G3, F2], 0.5], [[C, G4, G3], 0.2],
    [[G0, G1, H1, H0], 0.8], [[G1, G2, H2, H1], 0.45], [[G2, G3, H3, H2], 0.62], [[G3, G4, H4, H3], 0.25],
    [[H0, H1, P], 0.44], [[H1, M1, P], 0.78], [[H1, H2, M1], 0.24], [[H2, P, M1], 0.52],
    [[H2, M2, P], 0.2], [[H2, H3, M2], 0.66], [[H3, P, M2], 0.34], [[H3, H4, P], 0.2]
  ];
  const rim = [G0, B, C, G4, H4, P, H0];
  function scene(t) {
    const pos = (t % 48) * 5.4 - 20;
    poly(rim, 0, 3);
    for (const [pts, base] of facets) {
      let mx = 0, my = 0;
      for (const q of pts) { mx += q[0] / pts.length; my += q[1] / pts.length; }
      const d = (mx + my * 0.45 - pos) / 20;
      const boost = Math.exp(-d * d) * 0.55;
      poly(pts, (x, y) => clamp(base + boost + (mx - x) * 0.006 + (my - y) * 0.008), 0);
    }
    for (const [pts] of facets) line(pts.concat([pts[0]]), 1, 1);
    line(rim.concat([rim[0]]), 2, 1);
    line([[B[0] + 2, B[1] + 2], [C[0] - 2, C[1] + 2]], 2, 2);
    line([[G0[0] + 4, G0[1] - 2], [B[0] + 1, B[1] + 4]], 2, 2);
    line([[G0[0] + 5, G0[1] + 3], [G1[0], G1[1] + 3], [G2[0], G2[1] + 3]], 1, 2);
    line([[H1[0] + 1, H1[1] + 5], [M1[0], M1[1] - 1], [P[0] - 6, P[1] - 14]], 2, 2);
    line([[H0[0] + 9, H0[1] + 5], [H0[0] + 24, H0[1] + 23]], 2, 2);
    twinkle(t, 4, 30, 33, 12);
    twinkle(t, 20, 124, 82, 10);
    twinkle(t, 33, 68, 104, 9);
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
return mat_gem_ruby_cut_mono;
},
function(){
const mat_gem_sapphire_cut_mono = (() => {
  // カットサファイア　1bit 12fps 48コマ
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
  function arc(cx, cy, rx, ry, a0, a1, m = 24) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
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

  const at = (a, rx, ry) => [78 + Math.cos(a) * rx, 79 + Math.sin(a) * ry];
  const Q = Math.PI / 4;
  const Tt = [], Mm = [], Oo = [];
  for (let j = 0; j < 8; j++) {
    Tt.push(at(j * Q, 27, 36));
    Mm.push(at(j * Q + Q / 2, 39, 50));
  }
  for (let k = 0; k < 16; k++) Oo.push(at(k * Q / 2, 53, 66));
  const facets = [];
  for (let j = 0; j < 8; j++) {
    const j1 = (j + 1) % 8, jp = (j + 7) % 8;
    facets.push([[Tt[j], Mm[j], Tt[j1]], 0.24]);
    facets.push([[Tt[j], Mm[j], Oo[j * 2], Mm[jp]], j % 2 ? 0.46 : 0.7]);
    facets.push([[Mm[j], Oo[j * 2], Oo[j * 2 + 1]], 0.86]);
    facets.push([[Mm[j], Oo[j * 2 + 1], Oo[(j * 2 + 2) % 16]], 0.34]);
  }
  function scene(t) {
    const th = t * Math.PI / 24;
    poly(Oo, 0, 3);
    for (const [pts, base] of facets) {
      let mx = 0, my = 0;
      for (const q of pts) { mx += q[0] / pts.length; my += q[1] / pts.length; }
      const a = Math.atan2((my - 79) / 66, (mx - 78) / 53);
      const lit = Math.pow(Math.max(0, Math.cos(a - th)), 4) * 0.62;
      const sky = -Math.cos(a - 4) * 0.12;
      poly(pts, (x, y) => clamp(base + lit - sky + (mx - x + my - y) * 0.009), 0);
    }
    poly(Tt, (x, y) => {
      const d = (x - 78) * 0.8 + (y - 79) * 0.6;
      if (d > -27 && d < -19) return 1;
      return clamp(0.56 + d / 110);
    }, 0);
    // 底の面が透けて見える星形
    for (let j = 0; j < 8; j++) {
      const lit = Math.pow(Math.max(0, Math.cos(j * Q - th - Math.PI)), 3);
      poly([[78, 79], at(j * Q - 0.2, 14, 19), at(j * Q, 25, 33), at(j * Q + 0.2, 14, 19)], 0.06 + lit * 0.85, 0);
    }
    for (const [pts] of facets) line(pts.concat([pts[0]]), 1, 1);
    line(Tt.concat([Tt[0]]), 1, 2);
    line(Oo.concat([Oo[0]]), 2, 1);
    line(arc(78, 79, 47, 59, 3.25, 4.45), 2, 2);
    line(arc(78, 79, 47, 59, 0.45, 0.95), 1, 2);
    twinkle(t, 0, 44, 36, 12);
    twinkle(t, 16, 117, 98, 10);
    twinkle(t, 30, 66, 126, 8);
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
return mat_gem_sapphire_cut_mono;
},
function(){
const mat_clay_lump_mono = (() => {
  // 茶色の粘土塊　1bit 12fps 24コマ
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

  const rest = [];
  for (let i = 0; i < 56; i++) {
    const a = i / 56 * Math.PI * 2;
    const r = 1 + 0.055 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 5 + 2);
    rest.push([74 + Math.cos(a) * 52 * r, Math.min(128 + Math.cos(a) * 2, 92 + Math.sin(a) * 45 * r)]);
  }
  const puff = pillow(rest, 46);
  function clay(u, v) {
    const x = Math.round(u), y = Math.round(v);
    let tone = Math.max(0.17, (puff(x, y) - 0.22) * 1.15 + 0.2);
    const d = Math.hypot((u - 61) / 16, (v - 82) / 11);
    if (d < 1) {
      const dir = ((u - 61) / 16 + (v - 82) / 11) * 0.7;
      tone = 0.36 + dir * 0.55;
    } else if (d < 1.2 && u + v > 143) tone += 0.4;
    const h = hash(x, y);
    if (h > 0.965) tone = 0.05;
    else if (h < 0.02) tone += 0.4;
    return tone;
  }
  const tool = bake(() => {
    limb(14, 142, 46, 135, 4.5, 3.5, (x, y) => (y < 140 - (x - 14) * 0.22 ? 0.95 : 0.4), 2);
    oval(55, 133, 13, 6.5, (x, y) => (y < 133 - (x - 55) * 0.25 ? 0.85 : 0.35), 2, -0.22);
    line([[18, 141], [42, 136]], 1, 1);
    oval(129, 124, 16, 15, ball(127, 121, 18, 17, -0.05, 1.15), 3);
    line(arc(129, 124, 11, 10, 3.5, 4.4), 2, 2);
    line([[124, 130], [131, 133]], 1, 1);
  });
  function scene(t) {
    const w = Math.sin(t * Math.PI / 12), sx = 1 - 0.04 * w, sy = 1 + 0.065 * w;
    const lean = v => (128 - v) / 80 * 3 * Math.cos(t * Math.PI / 12);
    const map = q => [74 + (q[0] - 74) * sx + lean(q[1]), 128 + (q[1] - 128) * sy];
    oval(76, 131, 62, 6, (x, y) => ((x + y) & 1 ? 0 : -1), 0);
    poly(rest.map(map), (x, y) => {
      const v = 128 + (y - 128) / sy, u = 74 + (x - 74 - lean(v)) / sx;
      return clay(u, v);
    }, 3);
    line(arc(61, 82, 16, 11, -0.4, 2.4).map(map), 1, 1);
    line(bez([66, 122], [90, 126], [112, 118], [120, 98]).map(map), 2, 2);
    line(bez([33, 82], [36, 66], [46, 57], [60, 52]).map(map), 3, 2);
    line([[68, 50], [74, 49]].map(map), 3, 2);
    line(bez([92, 98], [100, 103], [106, 103], [116, 96]).map(map), 1, 1);
    line(bez([82, 114], [88, 116], [94, 115], [98, 112]).map(map), 1, 1);
    blit(tool);
    twinkle(t, 3, 40, 58, 9, 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_clay_lump_mono;
},
function(){
const mat_silk_thread_spool_mono = (() => {
  // 白い絹糸巻き　1bit 12fps 48コマ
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

  const SX = 70;
  function flange(y) {
    const side = [];
    for (let i = 0; i <= 20; i++) side.push([SX + Math.cos(i * Math.PI / 20) * 42, y + 10 + Math.sin(i * Math.PI / 20) * 13]);
    side.push([SX - 42, y], [SX + 42, y]);
    poly(side, (x, py) => clamp(0.62 - (x - SX + 30) / 110 - (py > y + 18 ? 0.08 : 0)), 3);
    oval(SX, y, 42, 13, (x, py) => {
      const d = Math.hypot((x - SX) / 3.2, py - y);
      const k = (d + Math.sin(x * 0.2) * 0.7) % 3.6;
      return k < 0.9 && d > 4 ? 0.45 : 0.98 - clamp((x - SX + py - y) / 80) * 0.3;
    }, 2);
  }
  const lower = bake(() => flange(122));
  const upper = bake(() => {
    flange(30);
    oval(SX, 30, 13, 4.5, (x, y) => (y < 30 ? 0 : 0.35), 2);
    line(arc(SX, 30, 16, 6.5, 0.2, 2.9), 1, 1);
  });
  const body = [[SX - 31, 46]];
  for (let i = 0; i <= 16; i++) body.push([SX + 31 + Math.sin(i / 16 * Math.PI) * 6, 46 + i * 4.6]);
  for (let i = 16; i >= 0; i--) body.push([SX - 31 - Math.sin(i / 16 * Math.PI) * 6, 46 + i * 4.6]);
  function scene(t) {
    blit(lower);
    const gleam = (t % 48) * 2.6 - 56;
    poly(body, (x, y) => {
      const u = (x - SX) / 37;
      const l = 1.22 - Math.abs(u + 0.3) * 0.55 - (u > 0.55 ? (u - 0.55) * 1.1 : 0) - clamp((56 - y) / 14) * 0.35;
      const band = x - SX - gleam + (y - 82) * 0.25;
      if (band > 0 && band < 7) return 1;
      const k = ((y + u * u * 7 + x * 0.05) % 5 + 5) % 5;
      return k < 1.1 ? l - 0.55 : l;
    }, 3);
    blit(upper);
    // 針
    limb(30, 112, 66, 58, 0.6, 3.6, (x, y) => ((x - 30) * 54 - (y - 112) * -36 > 0 && x + y > 0 ? 0.9 : 0.45), 2);
    line([[61, 68], [65, 62]], 2, 1);
    line([[36, 102], [58, 69]], 1, 2);
    // 糸先
    const w = Math.sin(t * Math.PI / 24), v = Math.cos(t * Math.PI / 24);
    const tail = bez([101, 92], [128 + v * 3, 104 + w * 4], [116 - w * 3, 66 - v * 6], [142 + w * 2, 58 + w * 9]);
    cord(bez([63, 63], [78, 72], [84, 96], [102, 92]), 1, 1);
    cord(tail, 2, 2);
    twinkle(t, 8, 44, 52, 10);
    twinkle(t, 28, 100, 24, 8);
    twinkle(t, 38, 92, 108, 7);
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
return mat_silk_thread_spool_mono;
}
]);
