window.pixelBatch("7971-hi",[
function(){
const animal_orchid_bee_emerald_hi = (() => {
  // 宝石のような金属緑に輝く南米のシタバチ　12fps・16コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function L(p, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1) + 1, seg = [];
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1];
      seg.push([p[i - 1][0], p[i - 1][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * (i - 1) / (p.length - 1), (r1 - r0) / (p.length - 1)]);
    }
    return shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < seg.length; i++) {
        const q = seg[i];
        let t = ((x - q[0]) * q[2] + (y - q[1]) * q[3]) / q[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - q[0] - t * q[2], ey = y - q[1] - t * q[3], w = q[5] + q[6] * t + 0.3;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    });
  }
  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function fill(s, c, clip) {
    for (let y = Math.floor(s.y0); y <= Math.ceil(s.y1); y++) for (let x = Math.floor(s.x0); x <= Math.ceil(s.x1); x++) {
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !s.f(x, y)) continue;
      if (clip && !g[y * N + x]) continue;
      const v = typeof c === "function" ? c(x, y) : c;
      if (v) g[y * N + x] = C(v);
    }
  }
  function dot(x, y, r, c) {
    const q = (r + 0.3) * (r + 0.3);
    for (let j = Math.floor(y - r); j <= y + r + 0.5; j++) for (let i = Math.floor(x - r); i <= x + r + 0.5; i++)
      if ((i - x) * (i - x) + (j - y) * (j - y) <= q) px(i, j, c);
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 24;
    for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 20;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く

  const EM = M("#02342c #065c40 #0c8c4c #20bc58 #58e470 #b4ffa8 #f0ffe0", TX.grain, 1.2);
  const TEAL = M("#03283c #06505c #0c7c74 #18ac8c #48dca8 #b0ffdc", TX.grain, 1.2);
  const DARK = M("#0c0a18 #1c1830 #302c48 #4c4868 #7c789c", TX.fur, 0.4);
  function legs() {
    for (const p of [[[66, 104], [50, 116], [46, 132], [38, 138]], [[76, 108], [72, 126], [80, 140], [74, 148]], [[92, 108], [104, 124], [100, 140], [110, 147]]]) {
      solid(L(p, 4, 1.6), DARK, { bev: 3, line: "#06040e" });
      line([[p[0][0], p[0][1]], [p[1][0] - 1, p[1][1] - 2]], "#20bc58");
    }
  }
  function body() {
    // 腹
    const ab = E(113, 102, 34, 24, 0.42);
    solid(ab, EM, { bev: 22, line: "#021c18", t: (x, y) => {
      const u = (x - 113) * 0.91 + (y - 102) * 0.41;
      const s = ((u + Math.pow((y - 102) * 0.9 - (x - 113) * 0.4, 2) * 0.012) % 13 + 13) % 13;
      return s < 2 ? -0.3 : s < 3.5 ? 0.18 : 0;
    } });
    line(bez([96, 85], [112, 82], [130, 93], [136, 104]), "#d8ffc0", 2);
    dot(116, 90, 2, "#ffffff");
    // 胸
    solid(E(76, 87, 27, 24, -0.1), TEAL, { bev: 21, line: "#021c28" });
    for (let i = 0; i < 90; i++) {
      const q = i * 2.39996, r = Math.sqrt(i / 90);
      const x = 77 + Math.cos(q) * r * 24, y = 86 + Math.sin(q) * r * 21;
      line([[x, y], [x + Math.cos(q) * 2, y + Math.sin(q) * 2 - 1]], x + y < 160 ? "#88f4c4" : "#087060");
    }
    line(arc(76, 87, 20, 17, 3.5, 4.5), "#e0fff0", 2);
    // 頭と複眼、舌
    solid(L([[35, 112], [31, 128], [38, 140], [52, 143]], 2.6, 1.2), M("#3c1c0c #7c4418 #b87830 #e8ac54"), { bev: 2 });
    solid(E(46, 95, 19, 21, 0.2), EM, { bev: 15, line: "#021c18" });
    solid(E(39, 93, 9, 15, 0.3), M("#140818 #30102c #542044 #844070 #c080b0", null, 1.4), { bev: 9, lw: 1 });
    dot(36, 85, 2, "#ffffff"); dot(42, 100, 1, "#e0b0d8");
    for (let y = 82; y < 106; y += 4) for (let x = 33; x < 46; x += 4) if (Math.pow((x - 39) / 8, 2) + Math.pow((y - 93) / 13, 2) < 1) px(x + (y % 8 ? 2 : 0), y, "#a45890");
    solid(P([[36, 109], [46, 113], [40, 119], [32, 114]]), DARK, { bev: 3, lw: 1 });
    for (const p of [bez([44, 76], [40, 58], [30, 52], [15, 56]), bez([52, 76], [54, 56], [46, 42], [30, 38])]) {
      line(p, "#0c0a18", 3);
      for (let i = 2; i < p.length; i += 3) px(p[i][0], p[i][1], "#7c789c");
      dot(p[p.length - 1][0], p[p.length - 1][1], 2, "#1c1830");
    }
  }
  // 透ける羽：膜は網点で向こうが見える
  function wing(ang, len, wid, fore) {
    const rx = 80, ry = 70;
    const c = Math.cos(ang), s = Math.sin(ang);
    const pt = (u, v) => [rx + u * c - v * s, ry + u * s + v * c];
    const outline = bez(pt(0, 0), pt(len * 0.3, -wid * 1.1), pt(len * 0.9, -wid), pt(len, -wid * 0.15), 16).concat(bez(pt(len, -wid * 0.15), pt(len * 1.03, wid * 0.8), pt(len * 0.4, wid * 0.7), pt(0, 3), 16));
    fill(P(outline), (x, y) => {
      const u = (x - rx) * c + (y - ry) * s;
      if ((x + y) & 1) return null;
      return u > len * 0.7 ? "#88a4e4" : u > len * 0.35 ? "#b4dcfc" : "#d8f4ff";
    });
    line(outline, fore ? "#2c3c6c" : "#54689c");
    for (const [u, v] of [[0.95, -0.35], [0.9, 0.05], [0.75, 0.3], [0.5, 0.35]]) {
      line(bez(pt(3, 0), pt(len * u * 0.4, -wid * 0.3), pt(len * u * 0.7, wid * v), pt(len * u, wid * v), 12), "#54689c");
    }
    line([pt(len * 0.45, -wid * 0.62), pt(len * 0.55, wid * 0.05)], "#54689c");
    line([pt(len * 0.66, -wid * 0.7), pt(len * 0.74, wid * 0.18)], "#54689c");
    line([pt(len * 0.15, -wid * 0.55), pt(len * 0.75, -wid * 0.72)], "#ffffff");
  }
  function scene(t, a) {
    const bob = Math.round(Math.sin(a) * 3);
    const flap = [0, 0.3, 0.55, 0.3][t % 4];
    stamp(sprite("w1" + (t % 4), () => wing(-1.55 + flap * 0.7, 56, 17, false)), -6, bob);
    stamp(sprite("legs", legs), 0, bob);
    stamp(sprite("body", body), 0, bob);
    stamp(sprite("w2" + (t % 4), () => wing(-0.82 + flap, 74, 21, true)), 2, bob + 3);
    // 羽音の線
    if (t % 2 === 0) for (const r of [0, 8]) line(arc(92, 70, 56 + r, 56 + r, -1.25 + flap * 0.3, -0.85 + flap * 0.3, 10), "#7490cc");
    star(123, 98 + bob, blink(t, 0, 8, 9, 16), "#90ffb0", "#065c40");
    star(64, 77 + bob, blink(t, 6, 8, 7, 16), "#90ffec", "#06505c");
    star(140, 132, blink(t, 10, 8, 6, 16), "#90ffb0", "#065c40");
    star(22, 28, blink(t, 3, 8, 5, 16), "#90ffec", "#06505c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 16) + 16) % 16;
    screen.fill(0); g = screen;
    scene(t, t / 16 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_orchid_bee_emerald_hi;
},
function(){
const food_florentine_almond_hi = (() => {
  // 飴色のアーモンドがきらめく四角いフロランタン　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function L(p, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1) + 1, seg = [];
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1];
      seg.push([p[i - 1][0], p[i - 1][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * (i - 1) / (p.length - 1), (r1 - r0) / (p.length - 1)]);
    }
    return shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < seg.length; i++) {
        const q = seg[i];
        let t = ((x - q[0]) * q[2] + (y - q[1]) * q[3]) / q[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - q[0] - t * q[2], ey = y - q[1] - t * q[3], w = q[5] + q[6] * t + 0.3;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    });
  }
  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function fill(s, c, clip) {
    for (let y = Math.floor(s.y0); y <= Math.ceil(s.y1); y++) for (let x = Math.floor(s.x0); x <= Math.ceil(s.x1); x++) {
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !s.f(x, y)) continue;
      if (clip && !g[y * N + x]) continue;
      const v = typeof c === "function" ? c(x, y) : c;
      if (v) g[y * N + x] = C(v);
    }
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く

  const CRUST = M("#6c3808 #a0600f #cc8c24 #e8b444 #f8d470 #fff0ac", TX.grain);
  const CARAMEL = M("#4c1c04 #7c3404 #ac5408 #d87c10 #f4a420 #ffd054 #fff4b4", TX.soft, 1.4);
  const NUT = M("#a46c24 #cc983c #e8c068 #f8dc98 #fff0c8 #fffbec", TX.woodV);
  const top = [[82, 26], [150, 66], [82, 108], [14, 66]];
  function cake() {
    // 側面のクッキー土台
    for (const [p, light] of [[[[14, 66], [82, 108], [82, 140], [14, 98]], 0.02], [[[82, 108], [150, 66], [150, 98], [82, 140]], -0.2]]) {
      solid(P(p), CRUST, { bev: 4, line: "#3c1c04", t: (x, y) => light + (hash(x >> 1, y >> 1) > 0.9 ? -0.22 : 0) });
    }
    // 上の飴の層（側面）
    fill(P([[14, 66], [82, 108], [150, 66], [150, 76], [82, 119], [14, 76]]), (x, y) => CARAMEL.r[(x < 82 ? 5 : 3) + ((x ^ y) & 1)]);
    for (const [x, y, h] of [[30, 85, 8], [56, 101, 11], [70, 110, 6], [104, 104, 9], [132, 87, 7]]) {
      solid(L([[x, y - 6], [x, y + h]], 2.6, 3), CARAMEL, { bev: 3, lw: 1 });
    }
    solid(P(top), CARAMEL, { bev: 5, line: "#3c1c04" });
    // 敷き詰めた薄切りアーモンド
    for (let i = 0; i < 46; i++) {
      const u = ((i % 7) + 0.5 + (hash(i, 1) - 0.5) * 0.8) / 7, v = (Math.floor(i / 7) + 0.5 + (hash(2, i) - 0.5) * 0.7) / 7;
      const x = 82 + (u - v) * 64, y = 29 + (u + v) * 38;
      const ang = hash(i, 9) * 3.14;
      const s = E(x, y, 10, 5.2, ang);
      solid(s, NUT, { bev: 3, lw: 1, line: "#7c3c04", t: () => (hash(i, 4) - 0.6) * 0.2 });
      line([[x - Math.cos(ang) * 6, y - Math.sin(ang) * 6], [x + Math.cos(ang) * 6, y + Math.sin(ang) * 6]], "#d4a450");
    }
    line([[15, 66], [82, 27], [149, 66]], "#ffd054", 2);
    line([[15, 67], [82, 108], [149, 67]], "#fff4b4", 2);
  }
  function scene(t, a) {
    stamp(sprite("c", cake));
    // 斜めに走る艶の帯
    const s = t * 6 - 60;
    for (let y = 28; y < 118; y++) for (let x = 16; x < 150; x++) {
      const d = x + y * 0.6 - 30 - s;
      if (d < 0 || d > 16) continue;
      const inTop = Math.abs(x - 82) / 68 + Math.abs(y - (y < 66 ? 66 : 66)) / (y < 66 ? 40 : 42) <= 0.96;
      if (!inTop) continue;
      const b = BAYER[(y & 3) * 4 + (x & 3)] / 16;
      if (d > 4 && d < 8) px(x, y, "#fffde8");
      else if (d >= 8 && d < 10) { if ((x + y) & 1) px(x, y, "#fff4b4"); }
      else if (b < 0.35) px(x, y, "#ffe88c");
    }
    star(52, 52, blink(t, 4, 12, 8, 48), "#ffd054", "#7c3404");
    star(112, 72, blink(t, 20, 12, 9, 48), "#ffd054", "#7c3404");
    star(84, 40, blink(t, 34, 12, 6, 48), "#ffd054", "#7c3404");
    star(142, 36, blink(t, 12, 14, 7, 48), "#ffd054", "#7c3404");
    star(22, 128, blink(t, 30, 14, 7, 48), "#ffd054", "#7c3404");
    // 甘い香り
    for (let k = 0; k < 3; k++) {
      const x = 46 + k * 36, path = [];
      const lift = ((t + k * 16) % 48) / 48;
      for (let i = 0; i <= 8; i++) path.push([x + Math.sin(i * 0.8 - a * 2 + k) * 3, 26 - lift * 6 - i * 1.4 + (k === 1 ? 0 : 6)]);
      line(path, "#b4884c", 3); line(path, "#fff4d8");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_florentine_almond_hi;
},
function(){
const person_clock_chime_tuner_hi = (() => {
  // 音叉でオルゴール櫛歯を調律する音箱職人　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function L(p, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1) + 1, seg = [];
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1];
      seg.push([p[i - 1][0], p[i - 1][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * (i - 1) / (p.length - 1), (r1 - r0) / (p.length - 1)]);
    }
    return shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < seg.length; i++) {
        const q = seg[i];
        let t = ((x - q[0]) * q[2] + (y - q[1]) * q[3]) / q[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - q[0] - t * q[2], ey = y - q[1] - t * q[3], w = q[5] + q[6] * t + 0.3;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    });
  }
  function B(x, y, w, h, r) {
    r = r || 0;
    return shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x - 0.3 || py < y - 0.3 || px > x + w - 0.7 || py > y + h - 0.7) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function U() {
    const s = Array.from(arguments);
    return shape(Math.min(...s.map(q => q.x0)), Math.min(...s.map(q => q.y0)), Math.max(...s.map(q => q.x1)), Math.max(...s.map(q => q.y1)), (x, y) => s.some(q => q.f(x, y)));
  }

  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function fill(s, c, clip) {
    for (let y = Math.floor(s.y0); y <= Math.ceil(s.y1); y++) for (let x = Math.floor(s.x0); x <= Math.ceil(s.x1); x++) {
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !s.f(x, y)) continue;
      if (clip && !g[y * N + x]) continue;
      const v = typeof c === "function" ? c(x, y) : c;
      if (v) g[y * N + x] = C(v);
    }
  }
  function dot(x, y, r, c) {
    const q = (r + 0.3) * (r + 0.3);
    for (let j = Math.floor(y - r); j <= y + r + 0.5; j++) for (let i = Math.floor(x - r); i <= x + r + 0.5; i++)
      if ((i - x) * (i - x) + (j - y) * (j - y) <= q) px(i, j, c);
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 24;
    for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 20;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く

  const SKIN = M("#8c4834 #b86c50 #dc9470 #f4b890 #ffd4b0 #ffead0");
  const HAIR = M("#70687c #9c94a8 #c4c0d0 #e4e2ee #ffffff", TX.fur);
  const VEST = M("#2c1020 #4c1c30 #702c40 #944454 #b86470", TX.weave);
  const SHIRT = M("#8890ac #bcc4d8 #e4e8f4 #ffffff", TX.soft);
  const BRS = M("#5c3404 #8c580c #bc881c #e4b838 #ffe468 #fff8c0", TX.soft, 1.2);
  function oldMan() {
    // 胴体とベスト
    solid(P([[18, 126], [20, 98], [34, 82], [62, 80], [78, 94], [82, 126]]), SHIRT, { bev: 12 });
    solid(P([[24, 126], [26, 96], [38, 84], [50, 104], [60, 84], [72, 94], [76, 126]]), VEST, { bev: 9 });
    for (const y of [108, 116]) dot(51, y, 2, "#e4b838");
    solid(P([[42, 81], [50, 90], [59, 81], [62, 88], [50, 94], [39, 88]]), SHIRT, { bev: 2, lw: 1 });
    solid(P([[50, 91], [42, 87], [43, 96]]), M("#0c2c54 #1c5088 #3c80c0"), { bev: 2, lw: 1 });
    solid(P([[50, 91], [58, 87], [57, 96]]), M("#0c2c54 #1c5088 #3c80c0"), { bev: 2, lw: 1 });
    // 頭
    solid(E(51, 54, 25, 27), SKIN, { bev: 18, line: "#4c2018" });
    solid(E(27, 57, 6, 8), SKIN, { bev: 4 });
    line(arc(27, 57, 3, 4, 1.2, 4.8), "#b86c50");
    solid(U(E(31, 45, 9, 13, 0.3), E(38, 32, 12, 7, -0.4), E(52, 27, 10, 6), E(73, 46, 6, 10, -0.2), E(28, 66, 5, 7)), HAIR, { bev: 5, lw: 1, line: "#4c4460" });
    line(bez([40, 30], [50, 22], [62, 24], [68, 34]), "#e4e2ee", 2);
    for (const y of [38, 42]) line(bez([48, y], [54, y - 2], [60, y - 2], [66, y]), "#dc9470");
    // 丸眼鏡と目
    for (const x of [49, 69]) {
      fill(E(x, 54, 8, 8), "#d8f0fc");
      line([[x - 3, 55], [x + 1, 53], [x + 4, 55]], "#2c1c28", 2);
      line(arc(x, 54, 9, 9, 0, TAU, 40), "#6c4808", 2);
      line(arc(x, 54, 7, 7, 3.5, 4.4), "#ffffff");
    }
    line([[57, 52], [61, 52]], "#6c4808", 2); line([[40, 53], [29, 53]], "#6c4808", 2);
    for (const x of [49, 69]) line(bez([x - 7, 44], [x - 3, 40], [x + 3, 40], [x + 7, 43]), "#e4e2ee", 3);
    solid(E(62, 63, 7, 6), SKIN, { bev: 6, lw: 1, line: "#8c4834" });
    solid(U(E(53, 71, 11, 5, -0.25), E(71, 71, 10, 5, 0.25)), HAIR, { bev: 4, lw: 1, line: "#4c4460" });
    line([[58, 77], [66, 77]], "#8c3834", 2);
    fill(E(41, 65, 5, 3), "#f09080", true);
  }
  function box() {
    // 作業台と音箱
    solid(B(10, 134, 144, 15, 4), M("#3c1c08 #6c3814 #9c5c24 #c48440 #e4ac64", TX.wood), { bev: 5 });
    solid(P([[82, 100], [92, 92], [156, 92], [148, 100]]), M("#4c2008 #7c3c14 #a86028 #d09048", TX.wood), { bev: 2 });
    solid(B(82, 100, 68, 36, 3), M("#4c1c08 #742c0c #a04818 #c8682c #e89450", TX.wood, 0.4), { bev: 5 });
    solid(P([[148, 101], [156, 93], [156, 126], [148, 135]]), M("#2c1004 #4c2008 #6c3410", TX.woodV), { bev: 2 });
    line([[86, 128], [146, 128]], "#e4b838", 2);
    for (const x of [85, 143]) for (const y of [103, 129]) solid(B(x, y, 5, 5, 1), BRS, { bev: 2, lw: 1 });
    // 円筒と櫛歯
    solid(B(92, 104, 48, 12, 5), BRS, { bev: 6, lw: 1 });
    solid(B(90, 119, 52, 5, 1), BRS, { bev: 2, lw: 1 });
    for (let x = 93; x < 140; x += 4) {
      line([[x, 114], [x, 120]], "#fff8c0", 2); px(x + 2, 116, "#5c3404");
      dot(x + 1, 107 + ((x * 7) % 7), 0, "#fff8c0"); px(x + 2, 108 + ((x * 7) % 7), "#5c3404");
    }
    for (const x of [89, 141]) solid(E(x, 110, 4, 7), BRS, { bev: 3, lw: 1 });
  }
  function note(x, y, c) {
    for (const [ox, oy, col, w] of [[0, 0, "#5c3404", 2], [0, 0, c, 0]]) {
      solid(U(E(x + ox, y + oy + 8, 4 + w * 0.5, 3 + w * 0.5, -0.3), B(x + 2, y - 4, 3, 13), P([[x + 3, y - 5], [x + 10, y - 1], [x + 10, y + 4], [x + 6, y], [x + 3, y]])), M("#a46c04 #e8ac14 " + c + " #fff8b0"), { bev: 2, lw: w ? 1 : 0, line: col });
      break;
    }
  }
  function scene(t, a) {
    stamp(sprite("man", oldMan));
    stamp(sprite("box", box));
    const shake = t < 32 ? (t % 2 ? 1 : -1) : 0;
    // 腕と手
    stamp(sprite("arm", () => {
      solid(L([[62, 92], [66, 112], [82, 98]], 9, 7), SHIRT, { bev: 7 });
      solid(L([[78, 101], [83, 96]], 7), SHIRT, { bev: 4 });
    }));
    // 音叉
    stamp(sprite("fork", () => {
      solid(L([[87, 93], [100, 84]], 3), BRS, { bev: 3 });
      const U1 = [[100, 84], [101, 78], [112, 68], [122, 62]], U2 = [[100, 84], [107, 85], [118, 78], [128, 71]];
      for (const p of [U1, U2]) solid(L(p, 2.6), BRS, { bev: 2 });
      line([[105, 75], [119, 65]], "#ffffff");
    }), shake, 0);
    stamp(sprite("hand", () => {
      solid(E(89, 93, 8, 7, -0.5), SKIN, { bev: 6, line: "#4c2018" });
      for (const x of [88, 92]) line([[x - 2, 90], [x + 2, 96]], "#b86c50");
      solid(E(92, 87, 4, 3, -0.6), SKIN, { bev: 3, lw: 1 });
    }));
    dot(125 + shake, 64, 2, "#fff8c0");
    if (t < 32) for (let k = 0; k < 2; k++) {
      const r = 7 + ((t + k * 4) % 8);
      line(arc(125, 66, r, r, -1.5, 0.3, 10), "#d89c14", r < 11 ? 2 : 1);
    }
    // 浮かぶ音符
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16) % 48) / 48;
      const x = [96, 141, 118][k] + Math.sin(p * TAU + k * 2) * 5;
      const y = 74 - p * 56;
      if (p < 0.9) note(Math.round(x), Math.round(y), k === 1 ? "#ffe468" : "#ffd030");
      else star(x + 3, y + 2, 4, "#ffd030", "#8c580c");
    }
    star(122, 108, blink(t, 6, 12, 7, 48), "#ffe468", "#5c3404");
    star(19, 24, blink(t, 24, 14, 5, 48), "#ffe468", "#8c580c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return person_clock_chime_tuner_hi;
},
function(){
const ui_game_replay_rewind_icon_hi = (() => {
  // 黄金の矢印が巻き戻るリプレイ再生ボタンUI　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function U() {
    const s = Array.from(arguments);
    return shape(Math.min(...s.map(q => q.x0)), Math.min(...s.map(q => q.y0)), Math.max(...s.map(q => q.x1)), Math.max(...s.map(q => q.y1)), (x, y) => s.some(q => q.f(x, y)));
  }

  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function dot(x, y, r, c) {
    const q = (r + 0.3) * (r + 0.3);
    for (let j = Math.floor(y - r); j <= y + r + 0.5; j++) for (let i = Math.floor(x - r); i <= x + r + 0.5; i++)
      if ((i - x) * (i - x) + (j - y) * (j - y) <= q) px(i, j, c);
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 24;
    for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く
  function spin(s, cx, cy, ang, dx, dy, sx, sy) {
    dx = dx || 0; dy = dy || 0; sx = sx === undefined ? 1 : sx; sy = sy === undefined ? 1 : sy;
    const c = Math.cos(ang), n = Math.sin(ang);
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const u = (q[0] - cx) * sx, v = (q[1] - cy) * sy;
      const x = cx + dx + u * c - v * n, y = cy + dy + u * n + v * c;
      a = Math.min(a, x); b = Math.min(b, y); d = Math.max(d, x); e = Math.max(e, y);
    }
    for (let y = Math.floor(b); y <= Math.ceil(e); y++) for (let x = Math.floor(a); x <= Math.ceil(d); x++) {
      const u = x - cx - dx, v = y - cy - dy;
      const X = Math.round(cx + (u * c + v * n) / sx), Y = Math.round(cy + (v * c - u * n) / sy);
      if (X >= 0 && Y >= 0 && X < N && Y < N) { const col = s.buf[Y * N + X]; if (col) px(x, y, col); }
    }
  }

  const NAVY = M("#080c2c #101850 #1c2874 #2c3c9c #4458c0 #7c90e8", TX.soft, 0.6);
  const GOLD = M("#6c3804 #a86408 #d89414 #f8c428 #ffe458 #fffac0", null, 1);
  const CX = 82, CY = 82;
  function disc() {
    solid(E(CX, CY, 68, 68), M("#3c4474 #646ca4 #98a0d0 #d0d8f4 #ffffff", null, 1), { bev: 8, line: "#14183c" });
    solid(E(CX, CY, 60, 60), NAVY, { bev: 9, line: "#080c2c" });
    line(arc(CX, CY, 25, 25, 0, TAU, 48), "#2c3c9c", 2);
    line(arc(CX, CY, 56, 56, 3.5, 4.4), "#7c90e8", 2);
    for (let k = 0; k < 12; k++) { const q = k / 12 * TAU; dot(CX + Math.cos(q) * 64, CY + Math.sin(q) * 64, 1, "#646ca4"); px(CX + Math.cos(q) * 64 - 1, CY + Math.sin(q) * 64 - 1, "#ffffff"); }
  }
  // 反時計回りに巻き戻る円弧矢印
  function ringArrow(rot) {
    const out = [], inn = [];
    for (let i = 0; i <= 40; i++) {
      const q = rot + 0.2 + i / 40 * 5.0;
      out.push([CX + Math.cos(q) * 49, CY + Math.sin(q) * 49]);
      inn.push([CX + Math.cos(q) * 36, CY + Math.sin(q) * 36]);
    }
    const q = rot + 0.2, pt = (a, r) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
    solid(U(P(out.concat(inn.reverse())), P([pt(q + 0.08, 57), pt(q - 0.52, 42), pt(q + 0.08, 28)])), GOLD, { bev: 6, line: "#4c2404", t: (x, y) => ((82 - x) * 0.6 + (82 - y)) * 0.0016 });
    line(arc(CX, CY, 46, 46, rot + 0.5, rot + 1.7), "#fffac0", 2);
  }
  function chevrons(dx, lit) {
    for (const x of [57, 82]) {
      solid(P([[x + dx, CY], [x + 25 + dx, CY - 20], [x + 25 + dx, CY + 20]]), lit ? M("#d89414 #ffe458 #fff8c0 #ffffff") : M("#7c88b4 #b4c0e4 #e4eaff #ffffff", null, 1), { bev: 6, line: "#14183c" });
    }
  }
  function scene(t, a) {
    stamp(sprite("d", disc));
    const ease = u => u * u * (3 - 2 * u);
    const turn = t < 4 ? t / 4 * 0.12 : t < 30 ? 0.12 - ease((t - 4) / 26) * (TAU + 0.12) : -TAU;
    const rot = -0.7 + turn;
    const moving = t > 6 && t < 27;
    if (moving) for (let k = 1; k <= 3; k++) line(arc(CX, CY, 42 - k * 1.5 + 2, 42 - k * 1.5 + 2, rot + 5.2 + (k - 1) * 0.22, rot + 5.5 + k * 0.22, 8), k === 1 ? "#f8c428" : "#a86408", 4 - k);
    spin(sprite("arrow", () => ringArrow(-0.7)), CX, CY, turn);
    const flash = t >= 30 && t < 38;
    const dx = t >= 4 && t < 12 ? -Math.round(Math.sin((t - 4) / 8 * Math.PI) * 3) : 0;
    chevrons(dx - 2, flash && t < 34);
    if (flash) {
      for (let i = 0; i < 24; i++) { const y = CY - 16 + i, x = 70 + (t - 30) * 6 - i * 0.5; if (x > 58 && x < 104 && Math.abs(y - CY) < (x < 80 ? x - 56 : x - 81) * 0.75) { px(x, y, "#ffffff"); px(x + 1, y, "#ffffff"); } }
      star(98, 66, Math.round(Math.sin((t - 30 + 0.5) / 8 * Math.PI) * 13), "#ffe458", "#6c3804");
    }
    star(138, 26, blink(t, 34, 12, 8, 48), "#ffe458", "#6c3804");
    star(22, 134, blink(t, 40, 12, 7, 48), "#ffe458", "#6c3804");
    star(44, 46, blink(t, 14, 12, 5, 48), "#c0ccff", "#14183c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_replay_rewind_icon_hi;
},
function(){
const mountain_cog_railway_hi = (() => {
  // 急斜面を歯車レールで登る赤い登山鉄道車両　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function B(x, y, w, h, r) {
    r = r || 0;
    return shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x - 0.3 || py < y - 0.3 || px > x + w - 0.7 || py > y + h - 0.7) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function fill(s, c, clip) {
    for (let y = Math.floor(s.y0); y <= Math.ceil(s.y1); y++) for (let x = Math.floor(s.x0); x <= Math.ceil(s.x1); x++) {
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !s.f(x, y)) continue;
      if (clip && !g[y * N + x]) continue;
      const v = typeof c === "function" ? c(x, y) : c;
      if (v) g[y * N + x] = C(v);
    }
  }
  function dot(x, y, r, c) {
    const q = (r + 0.3) * (r + 0.3);
    for (let j = Math.floor(y - r); j <= y + r + 0.5; j++) for (let i = Math.floor(x - r); i <= x + r + 0.5; i++)
      if ((i - x) * (i - x) + (j - y) * (j - y) <= q) px(i, j, c);
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く
  function spin(s, cx, cy, ang, dx, dy, sx, sy) {
    dx = dx || 0; dy = dy || 0; sx = sx === undefined ? 1 : sx; sy = sy === undefined ? 1 : sy;
    const c = Math.cos(ang), n = Math.sin(ang);
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const u = (q[0] - cx) * sx, v = (q[1] - cy) * sy;
      const x = cx + dx + u * c - v * n, y = cy + dy + u * n + v * c;
      a = Math.min(a, x); b = Math.min(b, y); d = Math.max(d, x); e = Math.max(e, y);
    }
    for (let y = Math.floor(b); y <= Math.ceil(e); y++) for (let x = Math.floor(a); x <= Math.ceil(d); x++) {
      const u = x - cx - dx, v = y - cy - dy;
      const X = Math.round(cx + (u * c + v * n) / sx), Y = Math.round(cy + (v * c - u * n) / sy);
      if (X >= 0 && Y >= 0 && X < N && Y < N) { const col = s.buf[Y * N + X]; if (col) px(x, y, col); }
    }
  }

  const RED = M("#5c0814 #8c1018 #c42420 #e84430 #ff7454 #ffb498", TX.soft, 0.8);
  const CREAM = M("#a08460 #c8ac80 #ecd4a4 #fcecc4 #fffbe8", TX.soft, 0.5);
  const STEEL = M("#1c1a2c #343248 #54526c #7c7a98 #b0aecc #e4e4f8", null, 0.8);
  // 水平に描いてから勾配ぶん傾ける
  const TILT = -0.19;
  function car() {
    solid(B(28, 43, 108, 8, 3), STEEL, { bev: 4 });
    solid(B(44, 35, 30, 9, 3), STEEL, { bev: 3, t: (x) => x % 6 === 0 ? -0.3 : 0 });
    solid(B(20, 48, 124, 70, 15), RED, { bev: 10, line: "#2c040c" });
    solid(B(22, 56, 120, 38, 6), CREAM, { bev: 4, lw: 1 });
    for (const x of [27, 57, 87, 117]) {
      solid(B(x, 60, 22, 27, 5), M("#184468 #2c6c9c #54a0cc #8cd0ec #d0f4ff"), { bev: 3, t: (px, py) => (60 + 14 - py) * 0.012 });
      line([[x + 3, 76], [x + 13, 63]], "#e8fcff", 2); line([[x + 8, 79], [x + 17, 68]], "#a8e4f8");
      line([[x + 1, 70], [x + 20, 70]], "#c8ac80");
    }
    // 乗客
    for (const [x, c] of [[68, "#7c3c20"], [99, "#e4a020"]]) { fill(E(x, 78, 4, 5), "#ffd0a8"); fill(E(x, 73, 5, 3), c); px(x - 1, 78, "#2c1420"); px(x + 2, 78, "#2c1420"); fill(B(x - 6, 82, 13, 5, 2), "#3c5c9c"); }
    line([[24, 100], [139, 100]], "#fcecc4", 3); line([[24, 105], [139, 105]], "#8c1018", 2);
    solid(E(137, 110, 5, 4), M("#c49414 #ffe060 #fffce0"), { bev: 4, lw: 1 });
    solid(B(26, 112, 112, 12, 3), STEEL, { bev: 4 });
  }
  function wheel(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const q = rot + i / 40 * TAU, rr = i % 4 < 2 ? r : r - 4;
      pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]);
    }
    solid(P(pts), STEEL, { bev: 4, line: "#0c0a18" });
    solid(E(cx, cy, r - 7, r - 7), M("#2c040c #8c1018 #c42420 #ff7454"), { bev: 4, lw: 1 });
    for (let k = 0; k < 3; k++) { const q = rot + k / 3 * TAU; line([[cx, cy], [cx + Math.cos(q) * (r - 8), cy + Math.sin(q) * (r - 8)]], "#ffb498", 2); }
    dot(cx, cy, 2, "#e4e4f8");
  }
  function scene(t, a) {
    const bob = t % 6 < 3 ? 0 : -1;
    const slope = x => 134 + (x - 82) * Math.tan(TILT);
    // 草の斜面と枕木
    stamp(sprite("hill", () => {
      solid(P([[10, slope(10) + 9], [154, slope(154) + 9], [154, 148], [146, 153], [20, 153], [10, 150]]), M("#143c20 #24602c #3c8838 #64b048 #a0d86c", TX.rock), { bev: 5 });
      for (const [x, y] of [[50, 150], [96, 140], [128, 136], [142, 146], [116, 148]]) { solid(E(x, y, 5, 3), STEEL, { bev: 3, lw: 1 }); dot(x - 9, y - 1, 1, "#ffe468"); }
    }));
    // レールと歯竿は坂を下る向きに流れる
    const shift = (t % 6) / 6 * 14;
    for (let x = 12 - shift; x < 146; x += 14) {
      if (x < 10) continue;
      solid(P([[x, slope(x) + 6], [x + 7, slope(x + 7) + 6], [x + 7, slope(x + 7) + 13], [x, slope(x) + 13]]), M("#3c1c08 #6c3814 #9c5c24 #c48440", TX.wood), { bev: 2, lw: 1 });
    }
    for (const [o, c, w] of [[2, "#1c1a2c", 4], [1, "#b0aecc", 2], [0, "#e4e4f8", 1], [7, "#1c1a2c", 3], [6, "#7c7a98", 1]]) line([[10, slope(10) + o], [153, slope(153) + o]], c, w);
    for (let x = 14 - (t % 6) / 6 * 7; x < 152; x += 7) if (x > 10) line([[x, slope(x) - 1], [x + 3, slope(x + 3) - 1]], "#e4e4f8", 2);
    spin(sprite("car", car), 82, 100, TILT, 0, bob);
    const c = Math.cos(TILT), s = Math.sin(TILT);
    const place = (x, y) => [82 + (x - 82) * c - (y - 100) * s, 100 + (x - 82) * s + (y - 100) * c + bob];
    const step = t % 6;
    for (const [x, r, key] of [[46, 14, "a"], [82, 12, "b"], [118, 14, "c"]]) {
      const p = place(x, 125);
      stamp(sprite(key + step, () => wheel(82, 82, r, step / 6 * TAU / 10)), Math.round(p[0]) - 82, Math.round(Math.min(p[1], slope(p[0]) - r + 2)) - 82);
    }
    // 走行の風と蒸気
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24;
      const x = 30 - p * 16, y = 40 - p * 10 + k * 3;
      dot(x, y, 4 - p * 2, "#8c88b0"); dot(x, y, 3 - p * 2, "#f4f6ff");
    }
    const h = place(143, 109);
    star(h[0], h[1], 4 + blink(t, 0, 12, 5, 24), "#ffe060", "#7c4c08");
    star(140, 24, blink(t, 8, 12, 7, 24), "#ffe060", "#7c4c08");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    screen.fill(0); g = screen;
    scene(t, t / 24 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mountain_cog_railway_hi;
},
function(){
const arctic_aurora_glass_igloo_hi = (() => {
  // ガラス穹窿の天井が星空を映す極夜の観測宿　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const CX = 82, BY = 108, RX = 57, RY = 74;
  const SNOW = R("#5d6aa6", "#8d9fd0", "#bccdf0", "#e2edff", "#ffffff");
  const WOOD = R("#2c1520", "#56281f", "#8a4526", "#b96a31", "#e29a4d", "#ffc878");
  const BRASS = R("#5a2b14", "#9c5a18", "#d8961f", "#f9cf48", "#fff6b0");
  const RED = R("#4c0c24", "#8e1a2e", "#cc3434", "#f26a4c");
  const SKY = R("#0a0f30", "#111a48", "#1a2e62", "#22497a", "#2e6a88");
  const FRAME = R("#2a3866", "#4a6a9e", "#7ea6cc", "#b8dcf0", "#f0fdff");

  // 半球に貼った六角格子の境目か
  function lattice(x, y) {
    const half = RX * Math.sqrt(Math.max(0, 1 - ((y - BY) / RY) ** 2));
    const u = Math.asin(Math.max(-1, Math.min(1, (x - CX) / (half + 0.6)))) * RX * 0.86;
    const v = Math.asin(Math.max(-1, Math.min(1, (y - BY) / RY))) * RY * 0.86;
    const s = 19, h = s * 0.866;
    let a = 99, b = 99;
    const r0 = Math.floor(v / h);
    for (let r = r0 - 1; r <= r0 + 2; r++) {
      const sh = (r & 1) * s / 2, q = Math.round((u - sh) / s);
      for (let k = q - 1; k <= q + 1; k++) {
        const d = Math.hypot(u - k * s - sh, v - r * h);
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
    }
    return b - a;
  }
  // 格子の位置は変わらないので最初に一度だけ計算する
  const LAT = new Float32Array(N * N).fill(-1);
  const latticeAt = (x, y) => { const i = y * N + x; if (LAT[i] < 0) LAT[i] = lattice(x, y); return LAT[i]; };
  function dome(f, T) {
    const rays = [], rays2 = [];
    for (let x = CX - RX - 1; x <= CX + RX + 1; x++) {
      rays[x] = noise(x * 0.34 + Math.sin(T) * 3, 1) + 0.4 * noise(x * 0.9 - Math.cos(T) * 3, 7);
      const nx = (x - CX) / RX;
      rays2[x] = [58 + 9 * Math.sin(nx * 3.4 + T) + 4 * Math.sin(nx * 8 - T * 2), 42 + 6 * Math.sin(nx * 4.6 - T + 2), 8 * noise(x * 0.3 - Math.sin(T) * 2, 3) + 2];
    }
    for (let y = BY - RY; y <= BY; y++) {
      const half = RX * Math.sqrt(Math.max(0, 1 - ((y - BY) / RY) ** 2));
      for (let x = Math.ceil(CX - half); x <= CX + half; x++) {
        const nx = (x - CX) / RX;
        let c = shade(SKY, (y - (BY - RY)) / 70, x, y);
        const wx = (x - CX) / 1.3, warm = Math.sqrt(wx * wx + (y - BY + 8) * (y - BY + 8));
        if (warm < 34) {
          const glow = warm < 10 ? "#fff0b4" : warm < 16 ? "#ffd070" : warm < 22 ? "#e8924e" : warm < 28 ? "#a45a58" : "#5a3c60";
          if (warm < 28 || ((x + y) & 1)) c = C(glow);
        }
        // オーロラのカーテン（緑の帯と紫の帯）
        const d1 = y - rays2[x][0], ray = rays[x];
        if (d1 > -18 * ray && d1 < 7) {
          const k = d1 > 3 ? "#b8ffcc" : d1 > 0 ? "#72efa4" : d1 > -5 ? "#3ccc90" : d1 > -11 ? "#2a918a" : "#215f7c";
          if (d1 > -11 || ((x + y) & 1)) c = C(k);
        }
        const d2 = y - rays2[x][1];
        if (d2 > -rays2[x][2] && d2 < 3) c = C(d2 > 0 ? "#c0a8ff" : d2 > -3 ? "#8670d8" : "#4a4c9c");
        const e = latticeAt(x, y);
        if (e < 1.7) {
          let t = 0.62 - nx * 0.34 - (y - 70) / 190;
          if (warm < 22) t = 0.9;
          c = warm < 22 ? C(e < 0.9 ? "#fff6d0" : "#eab868") : shade(FRAME, t, x, y);
        } else if (e < 2.9 && warm >= 22) c = mix(c, C("#c8f0ff"), 0.2);
        px(x, y, c);
      }
    }
  }
  function star(x, y, k) {
    px(x, y, C("#ffffff"));
    if (k > 0.3) { px(x - 1, y, C("#cfe4ff")); px(x + 1, y, C("#cfe4ff")); px(x, y - 1, C("#cfe4ff")); px(x, y + 1, C("#cfe4ff")); }
    if (k > 0.75) { px(x - 2, y, C("#86a8e8")); px(x + 2, y, C("#86a8e8")); px(x, y - 2, C("#86a8e8")); px(x, y + 2, C("#86a8e8")); }
  }
  function scene(f, T) {
    stamp("ground", () => {
      ell(82, 132, 68, 15, SNOW, { tex: grainTex(0.1, 0.3) });
      ell(27, 130, 14, 8, SNOW); ell(139, 133, 13, 8, SNOW);
    });
    part(() => dome(f, T), { edge: C("#1c2450") });
    // 内部の家具の影
    fill([[52, 101], [73, 101], [73, 107], [52, 107]], C("#8c2c34"));
    line(52, 100, 73, 100, C("#f26a4c"), 2); ell(55, 97, 4, 3, C("#fff0d8"));
    line(110, 90, 110, 107, C("#5a2c30"), 2); ell(110, 89, 6, 4, C("#ffe9a0"));
    // ガラスの映り込み
    for (let i = 0; i <= 40; i++) {
      const a = 3.42 + i / 40 * 0.92, x = CX + Math.cos(a) * 50, y = BY + Math.sin(a) * 66;
      px(x, y, C("#ffffff")); px(x + 1, y, C("#ffffff")); px(x + 1, y + 1, C("#c4ecff"));
    }
    for (let i = 0; i <= 8; i++) { const a = 4.46 + i * 0.022; px(CX + Math.cos(a) * 50, BY + Math.sin(a) * 66, C("#ffffff")); }
    const stars = [[62, 52], [101, 46], [88, 62], [48, 76], [118, 72]];
    stars.forEach((s, i) => star(s[0], s[1], 0.5 + 0.5 * Math.sin(T * 2 + i * 2.1)));
    stamp("base", () => {
      // 丸い木枠の台座
      fill([[20, 106], [144, 106], [143, 122], [125, 131], [105, 135], [59, 135], [39, 131], [21, 122]], (x, y) => {
        const u = (x - 82) / 63, curveY = y - 9 * Math.sqrt(Math.max(0, 1 - u * u));
        const seam = Math.abs(((Math.asin(Math.max(-1, Math.min(1, u))) * 9) % 1 + 1) % 1) < 0.14;
        let t = lit(u, 0.05, Math.sqrt(Math.max(0, 1 - u * u)), 0) + woodTex(0, 1, 0.14)(x, y) - (seam ? 0.3 : 0);
        if (curveY > 110) t -= 0.1;
        return shade(WOOD, t, x, y);
      });
    });
    stamp("rim", () => {
      for (let i = 0; i <= 30; i++) {
        const u = i / 30 * 2 - 1, x = 82 + u * 60, y = 105 + 8 * Math.sqrt(Math.max(0, 1 - u * u));
        ell(x, y, 5.5, 3.6 + 2.2 * hash(i, 5), SNOW);
      }
    });
    stamp("door", () => {
      poly([[68, 133], [68, 104], [72, 97], [82, 94], [92, 97], [96, 104], [96, 133]], WOOD, { lo: 0.4, hi: 0.9 });
      fill([[72, 133], [72, 106], [75, 101], [82, 99], [89, 101], [92, 106], [92, 133]], (x, y) => {
        const t = 0.66 - (x - 72) / 55 - ((x - 72) % 5 === 0 ? 0.24 : 0) + woodTex(0, 1, 0.1)(x, y);
        return shade(WOOD, t, x, y);
      });
      ell(82, 108, 6, 6, BRASS); ell(82, 108, 4, 4, C("#ffe9a0"));
      line(82, 104, 82, 112, C("#8a4526")); line(78, 108, 86, 108, C("#8a4526"));
      ell(88, 120, 2.2, 2.2, BRASS, { spec: 1 });
      line(73, 115, 80, 115, C("#3c2a34"), 2); line(73, 127, 80, 127, C("#3c2a34"), 2);
    });
    stamp("lintel", () => {
      for (let i = 0; i <= 10; i++) { const u = i / 10 * 2 - 1; ell(82 + u * 15, 94 + u * u * 8, 4.5, 3.4, SNOW); }
    });
    stamp("lanterns", () => {
      for (const x of [56, 108]) {
        line(x, 112, x, 116, C("#3a2030"), 2);
        poly([[x - 4, 116], [x + 4, 116], [x + 5, 126], [x - 5, 126]], BRASS);
        fill([[x - 2, 118], [x + 2, 118], [x + 2, 124], [x - 2, 124]], C("#fff4c0"));
        line(x, 118, x, 124, C("#f9a03c"));
      }
    });
    stamp("finial", () => {
      cap(82, 34, 82, 27, 4, 2, BRASS, { spec: 1 });
      ell(82, 24, 5, 5, BRASS, { spec: 1 });
      cap(82, 19, 82, 14, 1.5, 0.6, BRASS);
    });
    // 煙突代わりの小旗
    const wob = Math.sin(T * 2) * 2;
    part(() => poly([[84, 14], [96, 16 + wob * 0.5], [106, 14 + wob], [97, 20 + wob * 0.5], [105, 24 + wob], [84, 22]], RED, { bevel: 0.12 }));
    stamp("drift", () => {
      ell(32, 138, 13, 6, SNOW); ell(46, 142, 9, 4, SNOW); ell(128, 140, 14, 6, SNOW);
      ell(65, 141, 6, 3, SNOW); ell(100, 141, 7, 3, SNOW);
    });
    twinkle(f, 4, 22, 46, 6, "#9ce8ff");
    twinkle(f, 20, 140, 58, 7, "#a8ffd0");
    twinkle(f, 34, 128, 26, 5, "#d0c0ff");
    for (let i = 0; i < 9; i++) {
      const y = 22 + ((hash(i, 2) * 96 + f * 2) % 96), x = (i < 5 ? 14 + i * 5 : 118 + (i - 5) * 9) + Math.sin(T * 2 + i) * 3;
      part(() => disc(x, y, i % 3 === 0 ? 1.6 : 1, C("#ffffff")), { edge: C("#7484c0") });
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return arctic_aurora_glass_igloo_hi;
},
function(){
const alchemist_bellows_pistol_hi = (() => {
  // 真鍮のふいごと小瓶を備えた蒸気錬金噴霧銃　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const BRASS = R("#431c12", "#7d3f14", "#b97618", "#e8ac2a", "#ffda58", "#fff8bc");
  const WOOD = R("#2a1018", "#4e2019", "#7e361d", "#ab5626", "#d5863c", "#f4b566");
  const LEATHER = R("#2c0c18", "#561a24", "#86302c", "#b24c34", "#dc7a4c");
  const IRON = R("#1e2038", "#3c4262", "#69749a", "#a2b0cc", "#e8f0fc");
  const LIQ = R("#0e4a30", "#1c7c38", "#38b83c", "#74e44c", "#c8ff82");
  const GLASS = R("#3a6078", "#6a9cb0", "#a4d4dc", "#dcf6f6", "#ffffff");
  const MIST = R("#1c7048", "#36a850", "#68d858", "#aaf470", "#ecffc0");
  const SQ = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 4, 8, 11, 13, 13, 12, 10, 8, 6, 4, 2, 1, 0];

  function gun(f, s) {
    stamp("grip", () => {
      poly([[52, 82], [80, 82], [75, 95], [68, 112], [62, 130], [55, 137], [32, 130], [33, 122], [41, 108], [45, 93]], WOOD, { lo: 0.2, hi: 0.86, bevel: 0.24, tex: woodTex(-0.42, 0.9, 0.2) });
      // 握りの溝と指掛け
      for (let i = 0; i < 4; i++) curve([[43 - i * 2, 100 + i * 8], [52 - i * 2, 105 + i * 8], [66 - i * 3, 108 + i * 7]], C("#4e2019"));
      curve([[55, 90], [49, 108], [42, 124]], C("#f4b566"));
    });
    stamp("buttcap", () => {
      poly([[31, 126], [58, 134], [55, 142], [28, 133]], BRASS, { bevel: 0.3 });
      line(34, 131, 52, 136, C("#7d3f14"));
    });
    stamp("studs", () => {
      for (const [x, y, r] of [[58, 93, 5], [48, 118, 3.4]]) {
        ell(x, y, r, r, BRASS, { spec: 1 });
        line(x - r * 0.6, y - r * 0.4, x + r * 0.6, y + r * 0.4, C("#7d3f14"));
      }
    });
    stamp("guard", () => {
      curve([[73, 86], [74, 99], [82, 106], [92, 103], [96, 92], [96, 85]], C("#b97618"), 4);
      curve([[74, 87], [75, 98], [82, 104], [91, 101], [94, 91]], C("#ffda58"), 1);
      curve([[80, 85], [80, 92], [84, 97], [89, 98]], C("#69749a"), 4);
      curve([[79, 86], [79, 92], [83, 96]], C("#e8f0fc"), 1);
    });
    // ふいご
    const x0 = 21 + s, x1 = 49, folds = 4;
    part(() => {
      for (let i = 0; i < folds; i++) {
        const a = x0 + (x1 - x0) * i / folds, b = x0 + (x1 - x0) * (i + 1) / folds, m = (a + b) / 2;
        fill([[a, 58], [m, 48], [b, 58], [b, 80], [m, 90], [a, 80]], (x, y) => {
          const u = (x - a) / (b - a), v = (y - 69) / 21;
          let t = 0.78 - v * 0.3 - (u > 0.5 ? 0.3 : 0) - Math.abs(v) * v * v * 0.25 + grainTex(0.14, 1.1)(x, y);
          if (u < 0.12) t += 0.12;
          if (u > 0.88) t -= 0.24;
          return shade(LEATHER, t, x, y);
        });
        line(m, 49, m, 89, C("#b24c34"));
        line(m - 1, 50, a + 1, 58, C("#dc7a4c"));
      }
    });
    part(() => {
      poly([[x0 - 6, 52], [x0 + 1, 52], [x0 + 1, 86], [x0 - 6, 86]], BRASS, { bevel: 0.3, g: [0.1, 0.9] });
      for (const y of [56, 69, 82]) disc(x0 - 3, y, 1.4, C("#fff8bc"));
      cap(x0 - 7, 69, x0 - 8, 69, 4, 4, WOOD);
      ell(x0 - 9, 69, 3, 8, WOOD);
    });
    stamp("barrel", () => {
      // 後部の機関部
      lathe(0, 0, -1, () => 0, BRASS);
      for (let x = 49; x <= 85; x++) for (let y = 53; y <= 86; y++) {
        const v = (y - 69.5) / 17.5;
        px(x, y, shade(BRASS, lit(0, v, Math.sqrt(Math.max(0, 1 - v * v)), 1) + brushTex(1, 0)(x, y), x, y));
      }
      // 銃身
      for (let x = 86; x <= 112; x++) for (let y = 58; y <= 81; y++) {
        const v = (y - 69.5) / 12.5;
        px(x, y, shade(BRASS, lit(0, v, Math.sqrt(Math.max(0, 1 - v * v)), 1) + brushTex(1, 0)(x, y), x, y));
      }
    });
    stamp("bands", () => {
      for (const [x, w, h] of [[49, 7, 20], [80, 7, 20], [97, 5, 15]]) {
        for (let i = 0; i < w; i++) for (let y = 69 - h; y <= 70 + h; y++) {
          const v = (y - 69.5) / (h + 1);
          px(x + i, y, shade(BRASS, lit((i / (w - 1) - 0.5) * 0.9, v, Math.sqrt(Math.max(0.05, 1 - v * v)), 1), x + i, y));
        }
      }
      for (const y of [57, 65, 74, 82]) { disc(52, y, 1.2, C("#fff8bc")); px(53, y + 1, C("#7d3f14")); disc(83, y, 1.2, C("#fff8bc")); px(84, y + 1, C("#7d3f14")); }
    });
    stamp("plate", () => {
      poly([[59, 64], [76, 64], [78, 69], [76, 76], [59, 76], [57, 70]], IRON, { bevel: 0.3 });
      for (let i = 0; i < 3; i++) line(62, 67 + i * 3, 73, 67 + i * 3, C("#1e2038"));
      disc(59, 70, 1, C("#e8f0fc")); disc(76, 70, 1, C("#e8f0fc"));
    });
    stamp("muzzle", () => {
      fill([[111, 60], [124, 49], [124, 90], [111, 79]], (x, y) => {
        const h = 9.5 + (x - 111) * 0.86, v = (y - 69.5) / (h + 1);
        return shade(BRASS, lit(-0.25, v, Math.sqrt(Math.max(0, 1 - v * v)), 1), x, y);
      });
      ell(125, 69.5, 6, 21, BRASS, { spec: 1 });
      ell(126, 69.5, 3.6, 16, C("#431c12"));
      ell(127, 70, 2.4, 12, C("#1c3a20"));
    });
    // 薬液の小瓶
    stamp("neck", () => {
      poly([[60, 50], [78, 50], [78, 55], [60, 55]], BRASS, { bevel: 0.3 });
      line(60, 52, 78, 52, C("#7d3f14"));
    });
    const level = 34 + s * 0.45;
    part(() => {
      ell(69, 37, 15, 13.5, GLASS);
      for (let y = 24; y <= 50; y++) for (let x = 54; x <= 84; x++) {
        const u = (x - 69) / 13.2, v = (y - 37.5) / 11.8;
        if (u * u + v * v > 1) continue;
        const surf = level + Math.sin(x * 0.45 + f / 48 * TAU * 4) * 1.3;
        if (y < surf) continue;
        px(x, y, y < surf + 1.6 ? C("#e4ffb0") : shade(LIQ, lit(u, v, Math.sqrt(1 - u * u - v * v), 1) + 0.08, x, y));
      }
      for (let i = 0; i < 4; i++) {
        const k = (f * 0.75 + i * 6) % 14, x = 62 + i * 4.6, y = 48 - k;
        if (y > level + 2) { disc(x, y, i & 1 ? 1.6 : 1, C("#c8ff82")); px(x - 1, y - 1, C("#ffffff")); }
      }
      curve([[58, 40], [58, 33], [62, 28], [66, 26]], C("#ffffff"), 2);
      px(78, 43, C("#ffffff")); px(79, 41, C("#ffffff"));
    });
    stamp("cork", () => {
      poly([[62, 22], [76, 22], [76, 26], [62, 26]], BRASS, { bevel: 0.35 });
      poly([[64, 13], [74, 13], [73, 22], [65, 22]], WOOD, { lo: 0.45, hi: 0.95, tex: grainTex(0.3, 0.9) });
    });
    // 圧力管
    stamp("pipe", () => {
      curve([[46, 56], [44, 44], [50, 36], [56, 37]], C("#7d3f14"), 5);
      curve([[46, 55], [44, 44], [50, 36], [55, 36]], C("#e8ac2a"), 2);
      disc(55, 37, 3.5, C("#b97618")); px(54, 36, C("#fff8bc"));
    });
    // 圧力計
    part(() => {
      ell(94, 50, 8, 8, BRASS, { spec: 1 });
      ell(94, 50, 5.5, 5.5, C("#fff8e4"));
      for (let i = 0; i < 6; i++) px(94 + Math.cos(2.5 + i * 0.88) * 4, 50 + Math.sin(2.5 + i * 0.88) * 4, C("#69749a"));
      const a = -2.5 + s * 0.14;
      line(94, 50, 94 + Math.cos(a) * 4.6, 50 + Math.sin(a) * 4.6, C("#cc3434"));
      disc(94, 50, 1, C("#1e2038"));
      line(94, 58, 94, 61, C("#b97618"), 3);
    });
  }
  function scene(f, T) {
    const k = f % 24, s = SQ[k], kick = k >= 12 && k <= 15 ? -2 : 0;
    off(kick, 0, () => gun(f, s));
    for (let i = 0; i < 9; i++) {
      const age = (f - 12 - i * 0.8 + 48) % 24;
      if (age > 13) continue;
      const x = 129 + Math.min(14, age * 1.7) - (i % 3) * 2, y = 69 + Math.sin(i * 2.4) * (3 + age * 2.2) - age * 0.8;
      const rad = age < 2 ? 2.5 : age < 9 ? 4 + (i % 3) * 1.3 : 3.5 - (age - 9) * 0.6;
      part(() => {
        ell(x, y, rad, rad, MIST);
        if (rad > 3) { px(x - rad * 0.45, y - rad * 0.45, C("#ffffff")); px(x - rad * 0.45 + 1, y - rad * 0.45, C("#ffffff")); }
      }, { edge: C("#145038") });
    }
    twinkle(f, 2, 108, 45, 6, "#fff29a");
    twinkle(f, 30, 28, 34, 5, "#c8ff82");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return alchemist_bellows_pistol_hi;
},
function(){
const brinicle_ice_finger_hi = (() => {
  // 海中へ冷たい氷のつららが伸びる死の氷柱ブライニクル　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const ICE = R("#1c3a78", "#2e64a8", "#4e9cd0", "#86cce8", "#c4ecf8", "#ffffff");
  const PACK = R("#4a68a8", "#7ea0d0", "#b4d0ee", "#e0f0ff", "#ffffff");
  const DEEP = R("#122a60", "#1e4a88", "#2e74b0", "#56a8d4", "#9cdcf0");

  // 氷の下面につく小つらら
  function spike(x, y, w, h, lean) {
    fill([[x - w, y], [x + w, y], [x + lean, y + h]], (px0, py) => {
      const s = (py - y) / h, half = w * (1 - s) + 0.5, u = (px0 - (x + lean * s)) / half;
      return shade(ICE, 0.66 - u * 0.34 - s * 0.12 + (u < -0.5 && u > -0.75 ? 0.3 : 0), px0, py);
    });
  }
  // 海中へ伸びる氷管
  function tubeAt(y) {
    const s = (y - 42) / 96;
    const cx = 82 + Math.sin(s * 4.2) * 6 + s * 3;
    const w = 25 * Math.pow(1 - s, 1.35) + 5.2 + Math.sin(y * 0.52) * 1.6 * (1 - s * 0.5) + noise(y * 0.23, 3) * 3.4 - 1.7;
    return [cx, w];
  }
  function finger() {
    for (let y = 40; y <= 138; y++) {
      const [cx, w] = tubeAt(y);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3);
        let t = lit(u, -0.1, Math.sqrt(Math.max(0, 1 - u * u)), 1.2) + 0.06;
        // ねじれた結晶のうね
        const rib = Math.sin((y * 0.36) - Math.asin(u) * 2.6 + noise(x * 0.2, y * 0.2) * 2);
        t += rib > 0.72 ? 0.2 : rib < -0.8 ? -0.18 : 0;
        t += (noise(x * 0.55, y * 0.18) - 0.5) * 0.28;
        if (u > 0.78) t += 0.2;
        px(x, y, shade(ICE, t, x, y));
      }
    }
    // 管の中の暗い芯
    for (let y = 48; y <= 134; y++) {
      const [cx, w] = tubeAt(y);
      for (let x = Math.ceil(cx - w * 0.18); x <= cx + w * 0.18; x++) if ((x + y) & 1) px(x, y, C("#3c82c0"));
      px(cx - w * 0.52, y, y % 9 < 6 ? C("#ffffff") : C("#c4ecf8"));
    }
    const [ex, ew] = tubeAt(138);
    ell(ex, 138, ew, 2.6, C("#16306a"));
    ell(ex, 137.5, ew - 2, 1.2, C("#2e64a8"));
  }
  function scene(f, T) {
    stamp("under", () => {
      // 氷の裏側の厚み
      fill([[14, 30], [150, 30], [146, 44], [132, 48], [118, 45], [102, 52], [86, 50], [68, 53], [50, 45], [34, 49], [18, 42]], (x, y) => {
        let t = 0.62 - (y - 30) / 40 + (noise(x * 0.14, y * 0.3) - 0.5) * 0.42;
        if (noise(x * 0.3, y * 0.12) > 0.66) t += 0.16;
        return shade(DEEP, t, x, y);
      });
    });
    stamp("hang", () => {
      spike(26, 40, 6, 22, 1); spike(40, 44, 5, 36, 0); spike(52, 45, 4, 16, -1); spike(61, 49, 3, 26, 0);
      spike(106, 48, 5, 30, 1); spike(117, 45, 4, 17, 0); spike(128, 45, 6, 38, -1); spike(141, 42, 4, 20, 0);
      spike(33, 44, 2, 10, 0); spike(96, 49, 3, 14, 0); spike(136, 44, 2, 11, 0);
    });
    stamp("top", () => {
      fill([[14, 22], [22, 17], [38, 20], [52, 14], [70, 19], [88, 15], [104, 19], [122, 14], [136, 20], [150, 22], [150, 33], [136, 36], [118, 33], [96, 37], [74, 33], [52, 36], [32, 32], [14, 34]], (x, y) => {
        const edge = 28 + Math.sin(x * 0.11) * 2 + noise(x * 0.2, 1) * 4;
        let t = y < edge ? 0.96 - (y - 14) / 60 : 0.6 - (y - edge) / 22;
        t += (noise(x * 0.25, y * 0.4) - 0.5) * 0.2;
        if (Math.abs(y - edge) < 0.8) t = 0.35;
        return shade(PACK, t, x, y);
      });
      for (let i = 0; i < 22; i++) { const x = 20 + hash(i, 4) * 124, y = 20 + hash(4, i) * 6; px(x, y, C("#ffffff")); px(x + 1, y, C("#b4d0ee")); }
      curve([[48, 17], [54, 24], [52, 29]], C("#7ea0d0")); curve([[112, 18], [106, 25], [110, 31]], C("#7ea0d0"));
    });
    stamp("finger", finger);
    stamp("collar", () => {
      for (const [x, y, rx, ry] of [[60, 48, 8, 6], [72, 51, 10, 7], [88, 50, 11, 7], [102, 47, 8, 5]]) ell(x, y, rx, ry, ICE, { spec: 1, tex: grainTex(0.22, 0.45) });
      spike(58, 52, 3, 14, -1); spike(104, 50, 3, 12, 1); spike(67, 58, 3, 16, -2); spike(98, 56, 3, 15, 2);
    });
    // 氷面を走る光
    const sweep = 30 + f * 2.7;
    for (let y = 46; y <= 134; y += 1) {
      const [cx, w] = tubeAt(y);
      const d = y - sweep;
      if (d > 0 && d < 7) { px(cx - w * 0.34 + d * 0.5, y, C("#ffffff")); px(cx - w * 0.34 + d * 0.5 + 1, y, C("#dcf6ff")); }
    }
    // 冷たい塩水の煙
    const [ex] = tubeAt(138);
    for (let i = 0; i < 14; i++) {
      const s = ((f + i * 48 / 14) % 48) / 48;
      const side = (i % 3 - 1);
      const x = ex + Math.sin(s * 7 + i * 1.9) * (2 + s * 9) + side * s * 24;
      const y = 140 + s * 13 - Math.abs(side) * s * 4;
      const r = 1.2 + Math.sin(s * Math.PI) * 3.4;
      part(() => {
        ell(x, y, r, r * 0.75, R("#5c94c4", "#a4d4ec", "#e4f8ff"));
      }, { edge: C("#3c6ca8") });
    }
    for (let i = 0; i < 8; i++) {
      const s = ((f + i * 6) % 48) / 48;
      const x = [28, 46, 120, 138, 22, 132, 56, 112][i] + Math.sin(T * 2 + i * 1.7) * 3;
      const y = 140 - s * 62 - (i % 3) * 7;
      const r = 1.6 + (i % 3);
      part(() => {
        ell(x, y, r, r, C("#bce8fa"));
        if (r > 2) { ell(x + 0.5, y + 0.5, r - 1.6, r - 1.6, C("#6cb0dc")); }
        px(x - 1, y - 1, C("#ffffff"));
      }, { edge: C("#20447c") });
    }
    twinkle(f, 0, 44, 22, 6, "#a4e4ff");
    twinkle(f, 16, 74, 62, 7, "#a4e4ff");
    twinkle(f, 32, 128, 24, 5, "#c4ecf8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brinicle_ice_finger_hi;
},
function(){
const forestry_cant_hook_hi = (() => {
  // 太い丸太を転がし動かす鉄鉤付きの鳶口棒　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const ASH = R("#4a2a1c", "#86542c", "#bc8848", "#e2b670", "#f8da9c", "#fff2cc");
  const REDI = R("#300818", "#66101e", "#a41e22", "#d8382a", "#f86c3c", "#ffb478");
  const IRON = R("#161a2e", "#323a54", "#586482", "#8c9cb8", "#c8d6ea", "#ffffff");
  const GRIP = R("#0e2220", "#1c423a", "#2c6854", "#4a9270", "#80bc90");

  // 柄の軸（左下→右上）
  const A = [26, 140], B = [118, 30];
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const U = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], V = [-U[1], U[0]];
  const at = (s, v = 0) => [A[0] + U[0] * s + V[0] * v, A[1] + U[1] * s + V[1] * v];
  function rod(s0, s1, r0, r1, m, o) {
    const p = at(s0), q = at(s1);
    cap(p[0], p[1], q[0], q[1], r0, r1, m, o);
  }
  function ring(s, half, w, m) {
    fill([at(s, -half), at(s + w, -half), at(s + w, half), at(s, half)], (x, y) => {
      const dx = x - A[0], dy = y - A[1], v = (dx * V[0] + dy * V[1]) / (half + 0.5), u = (dx * U[0] + dy * U[1] - s) / w;
      let t = lit(V[0] * v, V[1] * v, Math.sqrt(Math.max(0, 1 - v * v)), 1);
      if (u < 0.2 || u > 0.82) t -= 0.18;
      return shade(m, t, x, y);
    });
  }
  function hook(a) {
    // 蝶番を中心に回る鍛鉄の鉤
    const H = at(117, 7);
    const spine = [[0, 0], [16, 1], [30, 9], [37, 22], [36, 36], [29, 46], [19, 53]];
    const pts = spline(rot(H[0], H[1], a, spine), 10);
    const n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      const s = i / (n - 1);
      const r = s < 0.75 ? 6 - s * 2.4 : (1 - s) * 16.8 + 0.3;
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, REDI, { spec: 1, tex: grainTex(0.12, 0.8) });
    }
    // 打ち出しの稜線
    for (let i = 6; i < n - 12; i++) {
      const p = pts[i], q = pts[i + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      px(p[0] + (q[1] - p[1]) / d * 2, p[1] - (q[0] - p[0]) / d * 2, C("#ffb478"));
      px(p[0] - (q[1] - p[1]) / d * 1.5, p[1] + (q[0] - p[0]) / d * 1.5, C("#66101e"));
    }
    const tip = pts[n - 1], pre = pts[n - 9];
    line(pre[0], pre[1], tip[0], tip[1], C("#c8d6ea"));
    px(tip[0], tip[1], C("#ffffff"));
  }
  function scene(f, T) {
    stamp("pole", () => {
      rod(0, 128, 6, 6.8, ASH, { spec: 0.5, tex: woodTex(U[0], U[1], 0.2) });
      for (const [s, v] of [[52, 1], [84, -2]]) {
        const p = at(s, v);
        ell(p[0], p[1], 4, 2, C("#86542c"), { rot: Math.atan2(U[1], U[0]) });
        ell(p[0], p[1], 2, 0.8, C("#4a2a1c"), { rot: Math.atan2(U[1], U[0]) });
      }
      curve([at(34, -3), at(70, -2), at(108, -4)], C("#fff2cc"));
    });
    stamp("grip", () => {
      rod(7, 27, 7.6, 7.6, GRIP, { spec: 0.4, tex: grainTex(0.16, 1.3) });
      for (let s = 10; s <= 22; s += 4) {
        const p = at(s, -7), q = at(s + 4, 7);
        line(p[0], p[1], q[0], q[1], C("#0e2220"));
        line(p[0] + 1, p[1], q[0] + 1, q[1], C("#80bc90"));
      }
    });
    stamp("ferrules", () => {
      ring(4, 8.6, 4, IRON); ring(27, 8.6, 4, IRON);
    });
    stamp("butt", () => {
      rod(-3, 4, 8.6, 9.2, IRON, { spec: 1 });
      const p = at(-3);
      ell(p[0], p[1], 6, 6, IRON, { spec: 1 }); ell(p[0], p[1], 2.4, 2.4, C("#323a54"));
    });
    stamp("head", () => {
      rod(108, 133, 8.4, 8.4, IRON, { spec: 1, tex: brushTex(U[0], U[1], 0.2) });
      ring(106, 10, 4, IRON); ring(128, 10, 4, IRON);
      rod(132, 140, 8, 3, IRON, { spec: 1 });
      // 爪先の歯
      for (const s of [115, 123]) {
        fill([at(s, -7), at(s + 6, -7), at(s + 5, -13)], (x, y) => shade(IRON, 0.7 - (y % 3) * 0.08, x, y));
      }
      for (const s of [108, 130]) for (const v of [-5, 4]) { const p = at(s, v); disc(p[0], p[1], 1.4, C("#ffffff")); px(p[0] + 1, p[1] + 1, C("#323a54")); }
      fill([at(110, 6), at(123, 6), at(120, 13), at(113, 13)], (x, y) => shade(IRON, 0.5 + (x + y & 4 ? 0.04 : -0.04), x, y));
    });
    // 開閉の動き：開く→カチャン→小さく跳ね返る
    const k = f % 48;
    let a;
    if (k < 20) a = -0.42 * (0.5 - 0.5 * Math.cos(k / 20 * Math.PI));
    else if (k < 26) a = -0.42;
    else if (k < 31) a = -0.42 + 0.56 * ((k - 25) / 5) ** 2;
    else a = 0.14 * Math.exp(-(k - 31) / 4) * Math.cos((k - 31) * 1.1);
    part(() => hook(a), { shadow: true });
    stamp("pin", () => {
      const H = at(117, 7);
      ell(H[0], H[1], 5.6, 5.6, IRON, { spec: 1 });
      ell(H[0], H[1], 3, 3, IRON, { add: -0.2 });
      line(H[0] - 2, H[1] - 2, H[0] + 2, H[1] + 2, C("#161a2e"));
    });
    if (k >= 31 && k < 37) {
      const H = at(117, 7), tip = rot(H[0], H[1], a, [[19, 53]])[0];
      glint(tip[0] - 4, tip[1] + 2, [7, 9, 8, 6, 4, 2][k - 31], "#ffd04a");
      for (let i = 0; i < 4; i++) {
        const an = 1.2 + i * 0.75, d = 9 + (k - 31) * 2.2;
        part(() => line(tip[0] + Math.cos(an) * d, tip[1] + Math.sin(an) * d, tip[0] + Math.cos(an) * (d + 3), tip[1] + Math.sin(an) * (d + 3), C("#ffe27a"), 2));
      }
    }
    twinkle(f, 6, at(128, -6)[0], at(128, -6)[1], 6, "#c8d6ea");
    twinkle(f, 22, at(30, -7)[0], at(30, -7)[1], 5, "#c8d6ea");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return forestry_cant_hook_hi;
},
function(){
const mon_music_box_cat_doll_hi = (() => {
  // 背中の金ねじが回ると踊り出す白磁のからくり猫　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const PORC = R("#5a4c86", "#8e82b4", "#c0b8da", "#e6e2f4", "#fbfaff", "#ffffff");
  const PINK = R("#8c2c58", "#d0547c", "#f8849c", "#ffb4bc");
  const RED = R("#46081e", "#860e2a", "#c41e30", "#ee4a3c", "#ff9070");
  const GOLD = R("#4e2410", "#8e5012", "#cc8c18", "#f4c232", "#ffe870", "#fffcd0");
  const BLUEE = R("#16204e", "#2e50a8", "#58a0e8", "#b4e4ff");

  function ear(x, y, d) {
    poly([[x - 14, y + 14], [x + d * 6, y - 14], [x + 14, y + 8]], PORC, { lo: 0.4, hi: 0.95 });
    fill([[x - 7, y + 9], [x + d * 4, y - 7], [x + 8, y + 6]], (px0, py) => shade(PINK, 0.95 - (py - y + 7) / 22, px0, py));
  }
  function paw(x, y, up) {
    part(() => {
      cap(x, 102, x + (x < 72 ? -up * 0.35 : up * 0.35), y, 8.4, 9.4, PORC, { spec: 1 });
      const tx = x + (x < 72 ? -up * 0.35 : up * 0.35);
      if (up > 8) {
        ell(tx, y + 1, 4.2, 3.4, PINK);
        for (let i = -1; i <= 1; i++) ell(tx + i * 4.6, y - 4 + Math.abs(i), 1.8, 1.8, PINK);
      } else {
        line(tx - 3, y + 4, tx - 3, y + 8, C("#8e82b4")); line(tx + 3, y + 4, tx + 3, y + 8, C("#8e82b4"));
      }
    }, { shadow: true });
  }
  function windKey(T) {
    const c = Math.cos(T * 2), w = Math.abs(c);
    part(() => {
      cap(100, 98, 122, 94, 4, 4, GOLD, { spec: 1 });
      cap(107, 97, 110, 96.5, 6, 6, GOLD, { spec: 1 });
    });
    part(() => {
      for (const d of [-1, 1]) {
        const cy = 94 + d * 14 * (0.25 + 0.75 * w), ry = 3 + 9 * w;
        ell(129, cy, 9.5, ry, GOLD, { spec: 1.2 });
        if (w > 0.4) ell(129, cy, 4, ry * 0.42, C("#8e5012"));
        if (w > 0.4) ell(130, cy + 0.6, 2.6, ry * 0.28, C("#4e2410"));
      }
      ell(126, 94, 5.5, 5.5, GOLD, { spec: 1 });
      disc(125, 93, 1.4, C("#fffcd0"));
    });
  }
  function head(blink, bob) {
    off(0, bob, () => {
      part(() => { ear(50, 34, -1); ear(94, 34, 1); });
      part(() => {
        ell(72, 57, 34, 28, PORC, { spec: 1.4 });
        ell(46, 66, 11, 10, PORC); ell(98, 66, 11, 10, PORC);
      }, { shadow: true });
      // 額の青い染付模様
      for (const [x, y] of [[72, 34], [68, 38], [76, 38], [72, 41]]) ell(x, y, 1.6, 2, C("#58a0e8"));
      disc(72, 37.5, 1, C("#2e50a8"));
      for (const x of [57, 87]) {
        if (blink) {
          curve([[x - 7, 58], [x, 63], [x + 7, 58]], C("#2a1840"), 2);
        } else {
          part(() => {
            ell(x, 59, 7, 8.6, C("#2a1840"));
            ell(x, 60, 5.6, 7, BLUEE, { add: 0.05 });
            ell(x, 59, 2.6, 4.6, C("#140c2c"));
            ell(x, 64, 3.4, 1.6, C("#b4e4ff"));
          }, { edge: 0 });
          ell(x - 3, 55, 2.4, 2.4, C("#ffffff")); disc(x + 2.6, 63, 0.8, C("#ffffff"));
          curve([[x - 8, 55], [x - 2, 49.5], [x + 7, 53]], C("#2a1840"), 2);
        }
      }
      for (const x of [46, 98]) { ell(x, 70, 6, 3.4, C("#ffb4bc")); for (let i = -1; i <= 1; i++) line(x + i * 4, 68, x + i * 4 - 2, 72, C("#f8849c")); }
      fill([[69, 67], [75, 67], [72, 71]], C("#d0547c")); px(70, 67, C("#ffb4bc")); px(71, 67, C("#ffb4bc"));
      curve([[64, 74], [68, 77], [72, 73], [76, 77], [80, 74]], C("#5a3060"), 2);
      for (const d of [-1, 1]) {
        curve([[72 + d * 28, 66], [72 + d * 38, 63], [72 + d * 46, 63]], C("#8e82b4"));
        curve([[72 + d * 28, 71], [72 + d * 37, 72], [72 + d * 45, 75]], C("#8e82b4"));
      }
    });
  }
  function note(x, y, col) {
    part(() => {
      ell(x, y, 4, 3, col, { rot: -0.4 });
      line(x + 3, y, x + 3, y - 13, col, 2);
      curve([[x + 4, y - 13], [x + 9, y - 10], [x + 9, y - 5]], col, 2);
    });
  }
  function scene(f, T) {
    const k = f % 24, up = Math.sin(k / 24 * TAU);
    const bob = Math.abs(Math.sin(f / 24 * TAU)) > 0.7 ? -1 : 0;
    stamp("box", () => {
      lathe(74, 128, 146, s => 52 + (s > 0.85 ? 2 : 0), RED, { spec: 1, tex: grainTex(0.05) });
      ell(74, 147, 53, 4, GOLD);
      ell(74, 128, 53, 8, GOLD, { spec: 1 });
      ell(74, 127, 46, 6, RED, { add: 0.08, tex: grainTex(0.16, 1.2) });
      for (let i = -3; i <= 3; i++) {
        const x = 74 + Math.sin(i * 0.42) * 49, y = 140 + Math.cos(i * 0.42) * 3 - 3;
        ell(x, y, 3.4 * Math.cos(i * 0.4), 3.4, GOLD, { spec: 1 });
        disc(x, y, 1, C("#c41e30"));
      }
    });
    stamp("tail", () => {
      const pts = spline([[48, 114], [32, 118], [23, 106], [24, 90], [33, 84]], 10);
      for (let i = 0; i < pts.length - 1; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 8 - i * 0.07, 8 - i * 0.07, PORC, { spec: 0.8 });
      ell(33, 84, 6, 5, C("#58a0e8")); ell(32, 82.5, 3.5, 2.5, C("#b4e4ff"));
    });
    windKey(T);
    stamp("body", () => {
      lathe(72, 76, 126, s => 16 + 17 * Math.sin(Math.min(1, s * 0.72) * Math.PI / 2) + (s > 0.86 ? -(s - 0.86) * 40 : 0), PORC, { spec: 1.2 });
      ell(48, 119, 14, 10, PORC, { spec: 1 }); ell(96, 119, 14, 10, PORC, { spec: 1 });
      for (const x of [46, 98]) { line(x - 4, 123, x - 4, 127, C("#8e82b4")); line(x + 3, 123, x + 3, 127, C("#8e82b4")); }
      for (const [x, y] of [[92, 104], [96, 108], [91, 110]]) ell(x, y, 2, 2.4, C("#58a0e8"));
      disc(93.5, 107.5, 1.2, C("#2e50a8"));
    });
    head(f >= 38 && f < 42, bob);
    stamp("ribbon", () => {
      poly([[46, 80], [58, 84], [72, 86], [86, 84], [98, 80], [95, 88], [72, 94], [49, 88]], RED, { bevel: 0.26 });
      poly([[68, 87], [48, 82], [45, 99], [68, 94]], RED, { bevel: 0.3, lo: 0.35, hi: 0.9 });
      poly([[76, 87], [96, 82], [99, 99], [76, 94]], RED, { bevel: 0.3 });
      curve([[66, 90], [56, 89], [50, 92]], C("#860e2a")); curve([[78, 90], [88, 89], [94, 92]], C("#860e2a"));
      ell(72, 91, 6, 5.5, RED, { spec: 1 });
    }, 0, bob);
    stamp("bell", () => {
      ell(72, 101, 7.5, 7.5, GOLD, { spec: 1.4 });
      line(66, 101, 78, 101, C("#8e5012"));
      ell(72, 104.5, 1.8, 1.8, C("#4e2410")); line(72, 105, 72, 108, C("#4e2410"));
      disc(69, 98, 1.4, C("#fffcd0"));
    }, 0, bob);
    const L = Math.max(0, up), Rr = Math.max(0, -up);
    paw(54, 112 - L * 24, L * 24);
    paw(90, 112 - Rr * 24, Rr * 24);
    const n1 = (f % 24) / 24, n2 = ((f + 12) % 24) / 24;
    if (n1 < 0.85) note(20 + Math.sin(n1 * 7) * 3, 62 - n1 * 34, C("#ff6c94"));
    if (n2 < 0.85) note(134 + Math.sin(n2 * 7) * 3, 64 - n2 * 34, C("#f4c232"));
    twinkle(f, 10, 52, 40, 5, "#b4e4ff");
    twinkle(f, 28, 130, 76, 7, "#ffe870");
    twinkle(f, 40, 26, 134, 5, "#ffe870");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_music_box_cat_doll_hi;
}
]);
