window.pixelBatch("9861-hi",[
function(){
const terr_stone_ruins_hi = (() => {
  // 古代の石柱遺跡　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }

  const MARBLE = R("4a4064 686284 8b87a4 ada9bf cdcad6 e6e4e4 fbf8ee");
  const ROCK = R("2f2540 463b58 615872 7f788c 9f99a4 beb8b9 d8d2cb");
  const MOSS = R("1c3a2e 2c5a34 437e38 63a03c 8cc046 bcdc60");
  const LEAF = R("123a2c 1f5a34 328236 50a63c 7ec846 b6e662");

  // 苔むした石畳（上面）
  function floor(x, y) {
    const v = (y - 103) / 34, row = v < 0.22 ? 0 : v < 0.48 ? 1 : v < 0.74 ? 2 : 3;
    const edges = [0, 0.22, 0.48, 0.74, 1.02], gx = x + row * 11 + noise(y * 0.3, row) * 5;
    const cw = 17 + row * 2, cell = Math.floor(gx / cw), fx = gx - cell * cw, fy = (v - edges[row]) * 34;
    const moss = noise(x * 0.09 + 3, y * 0.17) + (hash(x, y) - 0.5) * 0.18;
    if (moss > 0.66) return tone(MOSS, 0.42 + (moss - 0.66) * 2 + (noise(x * 0.6, y * 0.9) - 0.5) * 0.5, x, y);
    if (fx < 1.2 || fy < 1.1) return hash(cell, row) > 0.5 ? rgb("#35503c") : rgb("#463b58");
    let t = 0.56 + hash(cell, row * 7) * 0.24 + (noise(x * 0.35, y * 0.5) - 0.5) * 0.24;
    if (fx < 2.4 || fy < 2.3) t += 0.18;
    return tone(ROCK, t, x, y);
  }
  // 石積みの側面
  function wall(x, y) {
    const row = Math.floor((y - 124) / 8), gx = x + (row & 1) * 9;
    const cell = Math.floor(gx / 19), fx = gx - cell * 19, fy = (y - 124) - row * 8;
    if (fx < 1 || fy < 1) return rgb("#2f2540");
    let t = 0.34 + hash(cell, row) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.3;
    if (fy < 2) t += 0.2;
    if (fx > 17) t -= 0.14;
    if (x < 26) t += 0.1; else if (x > 138) t -= 0.14;
    return tone(ROCK, t, x, y);
  }
  function platform() {
    part(() => {
      poly([[13, 124], [24, 137], [140, 137], [151, 124], [151, 135], [140, 149], [24, 149], [13, 135]], wall);
    });
    part(() => {
      poly([[33, 103], [131, 103], [151, 124], [140, 137], [24, 137], [13, 124]], floor);
      path([[14, 124], [25, 136], [139, 136], [150, 124]], "#d8d2cb");
    });
    for (let i = 0; i < 17; i++) {
      const x = 22 + i * 7.6 + hash(i, 5) * 4, len = 2 + hash(i, 9) * 8;
      if (hash(i, 2) < 0.35) continue;
      line(x, 137, x, 137 + len, MOSS[2], 2);
      line(x, 137, x, 136 + len * 0.6, MOSS[4]);
      px(x, 138 + len, MOSS[1]);
    }
  }
  // 縦溝の入った折れ柱
  function column(cx, r, top, bottom, jag) {
    part(() => {
      const pts = jag.map((d, i) => [cx - r + i * (2 * r) / (jag.length - 1), top + d]);
      pts.push([cx + r, bottom - 12], [cx - r, bottom - 12]);
      poly(pts, (x, y) => {
        const u = Math.max(-1, Math.min(1, (x - cx) / (r + 0.5))), th = Math.asin(u);
        let t = 0.18 + 0.72 * Math.max(0, Math.cos(th + 0.55));
        const g = ((th * 3.3 + 10) % 1);
        if (g < 0.2) t -= 0.2; else if (g < 0.4) t += 0.09;
        t += (noise(x * 0.4, y * 0.16) - 0.5) * 0.22;
        const joint = (y - top + 6) % 23;
        if (joint < 1) t -= 0.35; else if (joint < 2) t += 0.16;
        if (noise(x * 0.22 + 9, y * 0.2) > 0.72 && y > bottom - 48) return tone(MOSS, t * 0.8, x, y);
        return tone(MARBLE, t, x, y);
      });
      // 折れ口
      for (let i = 0; i < jag.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        line(a[0], a[1] + 1, b[0], b[1] + 1, MARBLE[6]);
        line(a[0], a[1] + 2, b[0], b[1] + 2, MARBLE[3]);
      }
      path([[cx + 3, top + 14], [cx - 1, top + 21], [cx + 2, top + 26], [cx - 2, top + 34]], "#5a5270");
      path([[cx + 4, top + 15], [cx, top + 21], [cx + 3, top + 26]], "#fbf8ee");
    });
    part(() => {
      ell(cx, bottom - 11, r + 3, 3, cyl(cx - r - 3, cx + r + 3, MARBLE));
      ell(cx, bottom - 13, r + 1, 2, cyl(cx - r, cx + r, MARBLE, 0.3));
    });
    part(() => {
      poly([[cx - r - 5, bottom - 10], [cx + r + 5, bottom - 10], [cx + r + 7, bottom - 7], [cx - r - 7, bottom - 7]], grit(MARBLE, 0.86, 0.2));
      rect(cx - r - 7, bottom - 6, 2 * r + 15, 7, grit(MARBLE, 0.55, 0.3));
      rect(cx + r, bottom - 6, 8, 7, grit(MARBLE, 0.34, 0.25));
      rect(cx - r - 7, bottom - 6, 2 * r + 15, 1, MARBLE[5]);
      line(cx - 4, bottom - 5, cx - 6, bottom, MARBLE[2]);
    });
  }
  function drum() {
    part(() => {
      poly([[67, 118], [91, 114], [93, 131], [69, 135]], (x, y) => {
        const v = (y - (118 - (x - 67) * 0.16)) / 17;
        let t = 0.95 - Math.abs(v - 0.24) * 1.15 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.22;
        if (((v * 7 + 0.3) % 1) < 0.2) t -= 0.18;
        if (noise(x * 0.18, y * 0.25) > 0.68 && v < 0.35) return tone(MOSS, t, x, y);
        return tone(MARBLE, t, x, y);
      });
    });
    part(() => {
      ell(68, 126.5, 5, 8.5, grit(MARBLE, 0.74, 0.2));
      ell(68, 126.5, 3, 5.5, MARBLE[3]);
      ell(68, 126.5, 2, 4, grit(MARBLE, 0.8, 0.2));
      px(68, 126, MARBLE[1]); px(68, 127, MARBLE[1]);
    });
  }
  function rubble(x, y, rx, ry) {
    part(() => {
      poly([[x - rx, y + ry * 0.4], [x - rx * 0.6, y - ry * 0.7], [x + rx * 0.2, y - ry], [x + rx, y - ry * 0.1], [x + rx * 0.8, y + ry * 0.8], [x - rx * 0.4, y + ry]],
        ball(x, y, rx * 1.2, ry * 1.3, MARBLE, 0.4));
      line(x - rx * 0.6, y - ry * 0.6, x + rx * 0.2, y - ry * 0.9, MARBLE[6]);
    });
  }

  // 先のとがった蔦の葉（向き違い）
  const leaf = (r, dir) => sprite(() => {
    const p = (a, b) => [30 + dir * a, 30 + b];
    poly([p(-1, -2), p(1, -3), p(3, -2), p(3, 0), p(6, 3), p(2, 2), p(0, 4), p(-2, 2), p(-3, 0)], (x, y) => tone(r, 0.62 - (x - 30) * 0.06 - (y - 30) * 0.07, x, y));
    line(30 - dir, 29, 30 + dir * 4, 32, r[4]);
    px(30 - dir, 28, r[5]);
  }, "#0e2c24");
  const leaves = [leaf(LEAF, 1), leaf(LEAF, -1), leaf(LEAF.map((c, i) => LEAF[Math.min(5, i + 1)]), 1), leaf(LEAF.map((c, i) => LEAF[Math.min(5, i + 1)]), -1)];

  const vines = [], bits = [];
  function vine(cx, r, y0, y1, ph) {
    let prev = null;
    for (let y = y0; y >= y1; y -= 2) {
      const a = (y0 - y) * 0.1 + ph, x = cx + Math.sin(a) * (r + 1), front = Math.cos(a) > -0.25;
      if (prev && front) vines.push([prev[0], prev[1], x, y]);
      prev = [x, y];
      if (front && (y0 - y) % 6 === 0) {
        const k = bits.length, side = k & 1;
        bits.push([x + (side ? -4 : 4), y - 1 + (hash(k, 7) - 0.5) * 3, (side ? 1 : 0) + (hash(k, 1) > 0.6 ? 2 : 0), k * 1.7]);
      }
    }
  }
  vine(48, 12, 112, 34, -0.6);
  vine(114, 12, 114, 62, 2.2);

  const base = still(() => {
    part(() => {
      // 奥に残る低い柱の根元
      poly([[76, 92], [80, 88], [84, 93], [88, 90], [89, 112], [75, 112]], cyl(75, 89, ROCK, 0.3));
      rect(72, 108, 21, 6, grit(ROCK, 0.6, 0.3));
      rect(72, 108, 21, 1, ROCK[5]);
    });
    platform();
    column(48, 12, 24, 125, [6, 2, -5, 3, -2, 9, 4, 12]);
    column(114, 12, 58, 127, [2, 9, 4, 8, -3, 1, -6, 3]);
    drum();
    rubble(99, 131, 7, 4);
    rubble(30, 131, 6, 4);
    rubble(140, 125, 5, 3.5);
    rubble(86, 134, 4, 2.5);
    for (const s of vines) line(s[0], s[1], s[2], s[3], "#1f5a34", 2);
    for (const s of vines) line(s[0] - 1, s[1], s[2] - 1, s[3], "#6a8c34");
  });

  const tufts = [[17, 122], [29, 113], [62, 112], [99, 111], [131, 112], [145, 121], [58, 136], [120, 135], [38, 135]];
  function render(f) {
    out.set(base);
    T = out;
    tufts.forEach(([x, y], i) => {
      const s = Math.round(wave(f, 2, i * 1.3) * 1.4);
      for (let k = -2; k <= 2; k++) {
        const h = 7 - Math.abs(k) * 1.5 + hash(i, k + 3) * 3;
        line(x + k, y + 1, x + k * 2 + s, y - h, MOSS[2 + ((k + 2) % 3)]);
        px(x + k * 2 + s, y - h, MOSS[5]);
      }
      if (i % 3 === 0) { px(x - 3 + s, y - 3, "#fff2a8"); px(x - 4 + s, y - 3, "#ffffff"); px(x - 3 + s, y - 4, "#ffffff"); }
    });
    for (const [x, y, v, ph] of bits) {
      stamp(leaves[v], x - 30 + Math.round(wave(f, 1, ph) * 1.3), y - 30 + Math.round(wave(f, 2, ph * 0.7) * 0.7));
    }
    for (let i = 0; i < 11; i++) {
      const o = (f + i * 13) % 48, x = 20 + hash(i, 21) * 124 + wave(f, 1, i * 2) * 3;
      const y = 40 + hash(i, 33) * 74 - o * 0.6, s = Math.sin(o / 48 * Math.PI);
      if (s > 0.75) spark(x, y, 2, "#fffbe0", "#ffd45a");
      else if (s > 0.3) { rect(x, y, 2, 2, "#ffe27a"); px(x, y, "#fffbe0"); }
    }
    [[24, 40, 2], [136, 44, 18], [82, 66, 32]].forEach(([x, y, at]) => spark(x, y, Math.round(pulse(f, at, 14) * 5), "#ffffff", "#ffd45a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_stone_ruins_hi;
},
function(){
const terr_bamboo_path_hi = (() => {
  // 竹林の小道　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }

  const BAM = R("133526 1f5030 2f7034 469238 68b23e 96d04c c8ea72");
  const BAMF = R("122c30 1a3e3c 265446 346c4a 4a844e 68a058");
  const MOSS = R("1c3828 2a5230 3d7034 568c38 74a83e 9cc44c");
  const SAND = R("5a4038 7a5c46 9a7c56 baa06c d6c088 ecdca8");
  const STONE = R("342c40 4c4658 686472 88848c a8a4a4 c8c4bc e4e0d4");
  const SOIL = R("2a1a28 3e2630 573634 72483a 8c5e42");

  function ground(x, y) {
    const u = (y - 104) / 32, half = 11 + u * 20, d = Math.abs(x - 82 - wave(u * 20, 1) * 3) - half;
    const n = noise(x * 0.35, y * 0.6) - 0.5;
    if (d < -1.5) return tone(SAND, 0.52 + n * 0.5 + (hash(x, y) > 0.9 ? 0.25 : hash(y, x) > 0.92 ? -0.25 : 0) + u * 0.08, x, y);
    if (d < 1) return tone(SAND, 0.18 + n * 0.3, x, y);
    return tone(MOSS, 0.4 + n * 0.7 + u * 0.14 + (hash(x, y) - 0.5) * 0.24 - (d < 4 ? -0.16 : 0), x, y);
  }
  function stone(cx, cy, rx, ry) {
    ell(cx + 1, cy + 3, rx + 1, ry + 0.5, "#4a3430");
    part(() => {
      ell(cx, cy + 2, rx, ry, grit(STONE, 0.3, 0.2));
      ell(cx, cy, rx, ry, (x, y) => tone(STONE, 0.72 - (x - cx) / rx * 0.14 - (y - cy) / ry * 0.14 + (noise(x * 0.4, y * 0.6) - 0.5) * 0.34, x, y));
      line(cx - rx * 0.6, cy - ry * 0.55, cx + rx * 0.1, cy - ry * 0.85, STONE[6]);
      if (rx > 11) path([[cx + 2, cy - 2], [cx + 5, cy], [cx + 9, cy + 1]], STONE[2]);
    }, "#2a2030");
  }
  function stalk(cx, w, top, bottom, r, off) {
    const x0 = cx - w / 2, x1 = cx + w / 2;
    part(() => {
      for (let y = top; y <= bottom; y++) {
        const j = (y + off) % 23;
        const bulge = j === 0 || j === 1 ? 1 : 0;
        for (let x = Math.round(x0) - bulge; x <= Math.round(x1) + bulge; x++) {
          const u = (x - x0) / w * 2 - 1;
          let t = 0.14 + 0.74 * Math.max(0, Math.cos((u + 0.4) * 1.2)) + (noise(x * 1.4, y * 0.08) - 0.5) * 0.16;
          if (j === 0) t += 0.28; else if (j === 2) t -= 0.42; else if (j === 3) t -= 0.14; else if (j > 19) t += 0.07;
          px(x, y, tone(r, t, x, y));
        }
      }
      ell(cx, top, w / 2, 2, r[5]);
      ell(cx, top, w / 2 - 2, 1, r[1]);
    }, "#0c241c");
  }
  function blade(x, y, ang, len, w, r) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const p = (a, b) => [x + c * a - s * b, y + s * a + c * b];
    const tip = p(len, 1.5);
    part(() => {
      poly([[x, y], p(len * 0.25, -w), p(len * 0.6, -w * 0.75), tip, p(len * 0.55, w * 0.8), p(len * 0.22, w * 0.7)],
        (X, Y) => tone(r, ((X - x) * s - (Y - y) * c > 0 ? 0.82 : 0.52) + (noise(X * 0.5, Y * 0.5) - 0.5) * 0.2, X, Y));
      line(x, y, tip[0], tip[1], r[r.length - 1]);
    }, "#0c241c");
  }
  // 笹の葉の束を揺れの3段階で用意
  function cluster(x, y, dir, r, sc) {
    return [-0.13, 0, 0.13].map(s => sprite(() => {
      line(x - dir * 4, y - 3, x, y, r[3], 2);
      blade(x, y, (dir > 0 ? 0.05 : Math.PI - 0.05) + s, 18 * sc, 3.4 * sc, r);
      blade(x, y, (dir > 0 ? 0.65 : Math.PI - 0.65) + s * 1.4, 20 * sc, 3.6 * sc, r);
      blade(x, y, (dir > 0 ? -0.55 : Math.PI + 0.55) + s * 0.8, 14 * sc, 3 * sc, r);
      blade(x, y, (dir > 0 ? 1.35 : Math.PI - 1.35) + s * 1.8, 13 * sc, 2.8 * sc, r);
    }, null));
  }
  const clusters = [
    [cluster(52, 44, 1, BAMF, 0.8), 0.4], [cluster(112, 52, -1, BAMF, 0.8), 2.2],
    [cluster(38, 30, 1, BAM, 1), 1.1], [cluster(126, 34, -1, BAM, 1), 3.0],
    [cluster(32, 58, -1, BAM, 0.72), 4.1], [cluster(132, 62, 1, BAM, 0.68), 5.2],
    [cluster(39, 80, 1, BAM, 0.9), 2.8], [cluster(125, 84, -1, BAM, 0.95), 0.9],
    [cluster(28, 22, 1, BAM, 0.9), 5.6], [cluster(136, 28, -1, BAM, 0.9), 1.8],
    [cluster(26, 96, 1, BAM, 0.62), 3.6], [cluster(138, 98, -1, BAM, 0.6), 4.7]
  ];

  const base = still(() => {
    part(() => {
      poly([[12, 136], [152, 136], [151, 146], [146, 151], [18, 151], [13, 146]], (x, y) => {
        const n = noise(x * 0.3, y * 0.4) - 0.5;
        if (y < 139 + noise(x * 0.5, 2) * 4) return tone(MOSS, 0.42 + n * 0.5, x, y);
        return tone(SOIL, 0.62 - (y - 137) * 0.035 + n * 0.5 + (hash(x, y) > 0.94 ? 0.35 : 0), x, y);
      });
      for (const [x, y] of [[30, 145], [58, 147], [97, 144], [128, 146], [112, 149], [72, 143]]) ell(x, y, 3, 1.5, ball(x, y, 3.5, 2, STONE));
    });
    part(() => poly([[25, 104], [139, 104], [152, 136], [12, 136]], ground));
    stone(83, 105, 6, 2); stone(79, 111, 9, 3); stone(86, 119.5, 12, 4); stone(80, 130, 17, 5.5);
    stalk(63, 3, 52, 106, BAMF, 5); stalk(101, 3, 58, 106, BAMF, 14);
    stalk(72, 3, 70, 104, BAMF, 9); stalk(93, 2, 74, 104, BAMF, 2);
    stalk(52, 5, 28, 109, BAMF, 11); stalk(112, 5, 34, 109, BAMF, 3);
    stalk(38, 8, 18, 119, BAM, 0); stalk(126, 8, 16, 121, BAM, 8);
    stalk(23, 10, 14, 131, BAM, 13); stalk(141, 10, 20, 130, BAM, 19);
    for (const [x, y, n] of [[46, 121, 9], [117, 119, 9], [27, 133, 7], [137, 133, 8], [57, 108, 6], [108, 109, 6]]) {
      part(() => {
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.4;
          blade(x + (i - n / 2), y, a, 7 + hash(i, x) * 5, 2, MOSS);
        }
      }, null);
    }
  });

  const spots = [[64, 127, 7], [100, 132, 6], [43, 126, 5], [118, 127, 7], [90, 108, 4], [31, 114, 4]];
  function render(f) {
    out.set(base);
    T = out;
    spots.forEach(([cx, cy, r], i) => {
      const s = 0.5 + 0.5 * wave(f, 1, i * 1.9), rr = r * (0.5 + s * 0.6);
      ell(cx, cy, rr, rr * 0.38, (x, y) => {
        const d = Math.hypot((x - cx) / rr, (y - cy) / (rr * 0.38));
        if (!((x + y * 2) % 4 === 0 || (d < 0.5 && (x + y) % 2 === 0))) return 0;
        return rgb(d < 0.5 ? "#fff4b0" : "#dcea78");
      });
    });
    for (const [set, ph] of clusters) stamp(set[Math.round(wave(f, 2, ph)) + 1], wave(f, 1, ph), wave(f, 2, ph + 1.5) * 0.6);
    for (let i = 0; i < 3; i++) {
      const o = (f + i * 16) % 48, x = 56 + i * 24 + wave(f, 2, i * 2) * 6, y = 36 + o * 1.9;
      const a = wave(f, 3, i) * 0.9;
      blade(x, y, a, 8, 2.2, BAM);
    }
    for (let i = 0; i < 9; i++) {
      const x = 46 + hash(i, 4) * 74, y = 40 + hash(i, 8) * 70 + wave(f, 1, i) * 3, s = pulse(f, (i * 11) % 48, 20);
      if (s > 0.8) spark(x, y, 3, "#ffffff", "#f2f08a");
      else if (s > 0.25) spark(x, y, 1, "#fffbd0", "#e6e878");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_bamboo_path_hi;
},
function(){
const terr_cherry_riverbank_hi = (() => {
  // 桜の木の川岸　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }

  const PINK = R("74285a a23c70 cc5a88 e882a6 f7acc4 ffd0dc fff0f2");
  const BARK = R("2c1420 45202a 643034 844640 a4604c");
  const GRASS = R("1c4432 2a6236 40843a 5ea63e 86c448 b4dc5c");
  const SOIL = R("2a1a28 3e2630 573634 72483a 8c5e42");
  const WATER = R("16407e 1f5ca8 2a7cc8 3c9cde 62bcee 9adcf8 e4fbff");
  const ROCK = R("3c3450 575070 767290 9a97aa bebac2 dedad6");

  const river = [[71, 100], [92, 100], [97, 110], [109, 122], [115, 134], [53, 134], [57, 122], [68, 111]];
  const base = still(() => {
    part(() => {
      poly([[12, 134], [152, 134], [151, 144], [146, 149], [18, 149], [13, 144]], (x, y) => {
        const n = noise(x * 0.3, y * 0.4) - 0.5;
        if (y < 137 + noise(x * 0.5, 7) * 4) return tone(GRASS, 0.36 + n * 0.5, x, y);
        return tone(SOIL, 0.66 - (y - 135) * 0.04 + n * 0.5 + (hash(x, y) > 0.94 ? 0.35 : 0), x, y);
      });
    });
    part(() => {
      poly([[24, 100], [140, 100], [152, 134], [12, 134]], (x, y) => {
        const n = noise(x * 0.3, y * 0.55) - 0.5;
        return tone(GRASS, 0.5 + n * 0.7 + (hash(x, y) - 0.5) * 0.25 + (y - 100) * 0.005, x, y);
      });
      for (let i = 0; i < 70; i++) {
        const x = 18 + hash(i, 41) * 128, y = 104 + hash(i, 43) * 28;
        line(x, y, x - 1, y - 2, GRASS[5]); line(x + 1, y, x + 2, y - 2, GRASS[4]);
      }
    });
    part(() => poly(river, WATER[2]), "#caa878");
    for (const [x, y, r] of [[68, 103, 3], [97, 106, 3.5], [63, 113, 4], [105, 117, 4.5], [55, 124, 5], [114, 128, 4], [52, 132, 3.5], [117, 134, 5]]) {
      part(() => { ell(x, y, r, r * 0.7, ball(x, y, r + 1, r, ROCK, 0.3)); px(x - 1, y - r * 0.5, ROCK[5]); }, "#2c2440");
    }
    for (let i = 0; i < 34; i++) {
      const x = 16 + hash(i, 51) * 132, y = 104 + hash(i, 53) * 28;
      if (x > 52 && x < 116) continue;
      px(x, y, "#ffd0dc"); px(x + 1, y, "#f7acc4");
    }
  });

  // 川面の画素を先に拾っておく
  const flow = [];
  {
    const m = still(() => poly(river, "#ffffff"));
    for (let i = 0; i < A; i++) if (m[i] && base[i] === WATER[2]) flow.push(i);
  }

  function tree(cx, lean, clumps) {
    const trunk = sprite(() => {
      poly([[cx - 7, 120], [cx - 4, 108], [cx - 5 + lean, 86], [cx - 3 + lean, 62], [cx + 4 + lean, 60], [cx + 5 + lean, 82], [cx + 4, 106], [cx + 8, 120], [cx + 2, 117], [cx - 2, 121]],
        (x, y) => tone(BARK, 0.66 - (x - cx - lean * (120 - y) / 60) * 0.07 + (noise(x * 0.9, y * 0.25) - 0.5) * 0.55, x, y));
      line(cx - 1 + lean, 76, cx - 17 + lean, 60, BARK[2], 3);
      line(cx + 1 + lean, 70, cx + 18 + lean, 54, BARK[2], 3);
      line(cx + lean, 64, cx - 5 + lean, 44, BARK[2], 3);
      line(cx - 2 + lean, 75, cx - 16 + lean, 59, BARK[4]);
      for (let y = 90; y < 116; y += 7) line(cx - 2, y, cx + 2, y - 1, BARK[0]);
    }, "#1c0a18");
    const layer = (list, shade) => sprite(() => {
      for (const [x, y, r] of list) {
        const ramp = shade ? PINK.map((c, i) => PINK[Math.max(0, i - shade)]) : PINK;
        ell(x, y, r, r * 0.86, (X, Y) => {
          const u = (X - x) / r, v = (Y - y) / r;
          const t = 0.56 - u * 0.26 - v * 0.42 + (noise(X * 0.42, Y * 0.42) - 0.5) * 0.55;
          return tone(ramp, t, X, Y);
        });
        for (let i = 0; i < r * 2.2; i++) {
          const a = hash(i, x) * 6.283, d = Math.sqrt(hash(x, i)) * r * 0.9;
          const fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d * 0.86, hi = fy < y && !shade;
          const c = ramp[hi ? 6 : 5];
          px(fx - 1, fy, c); px(fx + 1, fy, c); px(fx, fy - 1, c); px(fx, fy + 1, ramp[4]);
          px(fx, fy, "#b83a72");
        }
        for (let i = 0; i < 16; i++) {
          const a = i / 16 * 6.283, fx = x + Math.cos(a) * r, fy = y + Math.sin(a) * r * 0.86;
          if (hash(i, y) > 0.45) ell(fx, fy, 1.6, 1.4, ramp[a > 3.4 ? 5 : 3]);
        }
      }
    }, "#5c1e4a");
    return { trunk, back: layer(clumps.slice(0, 4), 1), front: layer(clumps.slice(4), 0) };
  }
  const left = tree(40, 3, [[27, 38, 13], [56, 34, 13], [23, 60, 11], [63, 60, 10], [41, 31, 17], [30, 50, 15], [56, 49, 15], [43, 62, 13]]);
  const right = tree(124, -3, [[137, 34, 13], [107, 32, 13], [141, 56, 11], [101, 57, 10], [122, 27, 16], [134, 46, 15], [108, 47, 15], [121, 58, 13]]);

  const tufts = [[20, 121], [34, 132], [52, 106], [115, 105], [133, 131], [145, 118], [106, 132]];
  function render(f) {
    out.set(base);
    T = out;
    const w = f / 48 * Math.PI * 2;
    for (const i of flow) {
      const x = i % N, y = (i / N) | 0;
      const bend = Math.sin(x * 0.21 + y * 0.05) * 2.2;
      const s = Math.sin(y * 0.62 + bend - w * 5), g = noise(x * 0.25, y * 0.12);
      const center = 1 - Math.min(1, Math.abs(x - 82) / (13 + (y - 100) * 0.7));
      let t = 0.16 + center * 0.24 + (y - 100) * 0.005 + g * 0.1;
      if (s > 0.62 && g > 0.36) t += 0.24;
      if (s > 0.93 && g > 0.48) t += 0.3;
      out[i] = tone(WATER, t, x, y);
    }
    // 手前の断面を落ちる水
    part(() => {
      poly([[53, 134], [115, 134], [114, 148], [54, 148]], (x, y) => {
        const s = Math.sin(y * 0.9 - w * 8 + hash(x >> 1, 9) * 6.283);
        const t = 0.34 + hash(x >> 1, 3) * 0.16 + (s > 0.55 ? 0.28 : 0) + (y < 137 ? 0.4 : 0);
        return tone(WATER, t, x, y);
      });
    }, "#10305c");
    for (let i = 0; i < 16; i++) {
      const x = 56 + i * 3.8, r = 1.6 + wave(f, 4, i * 2.3) * 0.9;
      ell(x, 148.5, r, r * 0.7, i % 2 ? "#e4fbff" : "#9adcf8");
    }
    // 流れる花びら
    for (let i = 0; i < 12; i++) {
      const s = ((f + i * 4) % 48) / 48, y = 102 + s * 31;
      const half = 9 + (y - 100) * 0.7, x = 82 + (hash(i, 61) - 0.5) * half * 1.5 + wave(f, 2, i) * 2;
      px(x - 1, y, "#f7acc4"); px(x, y, "#fff0f2"); px(x + 1, y, "#ffd0dc"); px(x, y - 1, "#ffd0dc"); px(x, y + 1, "#2a7cc8"); px(x + 1, y + 1, "#1f5ca8");
    }
    tufts.forEach(([x, y], i) => {
      const s = Math.round(wave(f, 2, i) * 1.2);
      for (let k = -2; k <= 2; k++) line(x + k, y, x + k * 2 + s, y - 6 + Math.abs(k), GRASS[3 + ((k + 2) % 3)]);
    });
    [left, right].forEach((t, i) => {
      const s = wave(f, 1, i * 2.4);
      stamp(t.back, Math.round(-s), 0);
      stamp(t.trunk);
      stamp(t.front, Math.round(s), Math.round(wave(f, 2, i) * 0.6));
    });
    for (let i = 0; i < 18; i++) {
      const o = (f + i * 8) % 48, side = i % 2 ? 1 : 0;
      const x = (side ? 104 : 24) + hash(i, 71) * 34 + o * (side ? -0.34 : 0.34) + wave(f, 2, i) * 3;
      const y = 50 + hash(i, 73) * 24 + o * 1.15;
      if (y > 130) continue;
      const flip = (f + i * 3) % 12 < 6;
      px(x, y, "#fff0f2"); px(x + 1, y, "#f7acc4");
      if (flip) { px(x + 1, y + 1, "#e882a6"); px(x, y - 1, "#ffd0dc"); } else { px(x - 1, y + 1, "#e882a6"); px(x + 2, y, "#ffd0dc"); }
    }
    [[80, 40, 4], [13, 88, 22], [150, 84, 36], [84, 74, 30]].forEach(([x, y, at]) => spark(x, y, Math.round(pulse(f, at, 14) * 4), "#ffffff", "#ffb0c8"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_cherry_riverbank_hi;
},
function(){
const terr_camp_clearing_hi = (() => {
  // 焚き火の野営地　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }

  const PINE = R("0e2a2c 17403a 23583e 337242 4a8e46 6aaa4e");
  const GRASS = R("1c4030 2a5a34 3e7a38 589a3c 7cb844 a8d258");
  const DIRT = R("3a2630 543636 72503e 926c48 b08a56 caa86a");
  const BARK = R("2a141e 441f26 62302c 844634 a6603e c8804c");
  const WOOD = R("6a3c2c 8c5634 b07840 cc9a54 e6bc70 f6d890");
  const ROCK = R("2e2638 45404e 625e68 827e84 a29c9c c0b8b0");

  function pine(cx, top, bottom, hw) {
    part(() => {
      rect(cx - 2, bottom - 10, 5, 11, cyl(cx - 2, cx + 3, BARK, 0.4));
      const tiers = 5, h = (bottom - 7 - top) / (tiers + 1);
      for (let i = tiers - 1; i >= 0; i--) {
        const y0 = top + i * h, y1 = y0 + h * 2, w = hw * (0.42 + 0.58 * (i + 1) / tiers);
        const pts = [[cx, y0]];
        pts.push([cx + w * 0.55, y0 + h * 1.2], [cx + w, y1]);
        for (let k = 3; k >= -3; k--) pts.push([cx + w * k / 4, y1 - (k & 1 ? 0 : 3) + (k & 1 ? 2 : 0) - 1]);
        pts.push([cx - w, y1], [cx - w * 0.55, y0 + h * 1.2]);
        part(() => poly(pts, (x, y) => {
          let t = 0.56 - (x - cx) / w * 0.28 + (noise(x * 0.9 + (x < cx ? y : -y) * 0.7, y * 0.5) - 0.5) * 0.5;
          if (y > y1 - 4) t -= 0.1;
          if (y - y0 < h * 0.7 && i) t -= 0.26;
          return tone(PINE, t, x, y);
        }), "#081c20");
      }
    });
  }
  function log(x0, y0, x1, y1, r, endAtRight) {
    const len = x1 - x0;
    part(() => {
      poly([[x0, y0 - r], [x1, y1 - r], [x1, y1 + r], [x0, y0 + r]], (x, y) => {
        const v = (y - (y0 + (y1 - y0) * (x - x0) / len)) / r;
        let t = 0.72 - Math.abs(v + 0.4) * 0.5 + (noise(x * 0.16, (y - x * (y1 - y0) / len) * 0.8) - 0.5) * 0.65;
        if (noise(x * 0.3, y * 0.5) > 0.74 && v < -0.4) return tone(GRASS, 0.6, x, y);
        return tone(BARK, t, x, y);
      });
    });
    const ex = endAtRight ? x1 : x0, ey = endAtRight ? y1 : y0;
    part(() => {
      ell(ex, ey, r * 0.62, r, BARK[2]);
      ell(ex, ey, r * 0.62 - 1, r - 1, grit(WOOD, 0.72, 0.2));
      ell(ex, ey, r * 0.62 - 3, r - 3, WOOD[2]);
      ell(ex, ey, r * 0.62 - 4, r - 4, WOOD[4]);
      px(ex, ey, WOOD[1]); px(ex, ey - 1, WOOD[1]);
      line(ex, ey, ex + 2, ey - r + 2, WOOD[1]);
    }, "#1e0c14");
  }
  function rock(x, y, rx, ry) {
    part(() => {
      ell(x, y, rx, ry, ball(x, y, rx + 1, ry + 1, ROCK, 0.45));
      line(x - rx * 0.5, y - ry * 0.7, x + rx * 0.1, y - ry * 0.9, ROCK[5]);
    }, "#1c1424");
  }
  function stump(cx, top) {
    ell(cx + 3, top + 13, 15, 5, "#3a2630");
    part(() => {
      poly([[cx - 12, top], [cx + 12, top], [cx + 13, top + 11], [cx + 16, top + 14], [cx + 6, top + 13], [cx, top + 15], [cx - 7, top + 13], [cx - 16, top + 14], [cx - 13, top + 10]],
        (x, y) => tone(BARK, 0.66 - (x - cx) * 0.028 + (noise(x * 0.9, y * 0.2) - 0.5) * 0.7, x, y));
    }, "#1e0c14");
    part(() => {
      ell(cx, top, 12, 5.5, BARK[3]);
      ell(cx, top, 10.5, 4.5, grit(WOOD, 0.74, 0.2));
      ell(cx, top, 7.5, 3, WOOD[2]);
      ell(cx, top, 6, 2.2, WOOD[4]);
      ell(cx, top, 2.5, 1, WOOD[2]);
      line(cx, top, cx + 8, top + 3, WOOD[1]);
    }, "#1e0c14");
  }
  const FX = 82, FY = 124;
  const stones = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * 6.283 + 0.26;
    stones.push([FX + Math.cos(a) * 24, FY + Math.sin(a) * 8.5, 5.4 + hash(i, 2), 3.8 + hash(i, 4)]);
  }
  stones.sort((a, b) => a[1] - b[1]);

  const base = still(() => {
    part(() => {
      ell(82, 128, 69, 21, (x, y) => tone(DIRT, 0.34 + (noise(x * 0.25, y * 0.35) - 0.5) * 0.55 - (x - 82) * 0.002 + (hash(x, y) > 0.95 ? 0.3 : 0), x, y));
      ell(82, 120, 69, 21, (x, y) => {
        const d = Math.hypot((x - FX) / 40, (y - FY) / 13) + (noise(x * 0.14, y * 0.22) - 0.5) * 0.35;
        if (d < 1) return tone(DIRT, 0.74 - d * 0.34 + (noise(x * 0.5, y * 0.8) - 0.5) * 0.35, x, y);
        return tone(GRASS, 0.5 + (noise(x * 0.3, y * 0.55) - 0.5) * 0.7 + (hash(x, y) - 0.5) * 0.25, x, y);
      });
      for (let i = 0; i < 90; i++) {
        const a = hash(i, 81) * 6.283, d = 0.62 + hash(i, 83) * 0.34;
        const x = 82 + Math.cos(a) * d * 69, y = 120 + Math.sin(a) * d * 21;
        line(x, y, x - 1, y - 2, GRASS[5]); line(x + 1, y, x + 2, y - 3, GRASS[3]);
      }
    });
    pine(50, 36, 108, 13); pine(114, 40, 108, 13);
    pine(30, 14, 119, 17); pine(134, 18, 119, 17);
    for (const [x, y, c] of [[38, 136, "#ffffff"], [64, 104, "#ffe060"], [104, 105, "#ff8aa0"], [126, 138, "#ffffff"], [99, 139, "#ffe060"], [24, 121, "#ff8aa0"]]) {
      part(() => { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); px(x, y, "#ff9a20"); }, "#1c4030");
    }
    for (const [x, y, s] of [[142, 124, 4], [136, 128, 3]]) {
      part(() => {
        rect(x - 1, y, 3, s + 1, "#f4e6c8");
        ell(x, y, s, s * 0.6, ball(x, y, s, s, R("8c1e2a c83030 ee5040 ff8a68")));
        px(x - 2, y - 1, "#fff4e0"); px(x + 1, y, "#fff4e0");
      });
    }
  });

  const front = sprite(() => {
    for (const s of stones) if (s[1] >= FY) rock(...s);
    ell(38, 141, 19, 4, "#3a2630");
    log(21, 128, 46, 136, 7, true);
    stump(128, 128);
  }, null);
  const rear = sprite(() => {
    for (const s of stones) if (s[1] < FY) rock(...s);
    part(() => {
      line(66, 128, 94, 118, BARK[3], 5); line(67, 127, 92, 118, BARK[5]);
      line(68, 117, 96, 129, BARK[2], 5); line(70, 117, 94, 127, BARK[4]);
      ell(96, 129, 2.5, 3, WOOD[3]); ell(66, 128, 2.5, 3, WOOD[3]);
    }, "#1e0c14");
  }, null);

  const FLAME = R("8c1c24 c8321e f25a1c ff8c1e ffb62a ffe254 fff8c8");
  function flame(f) {
    const w = f / 48 * Math.PI * 2;
    part(() => {
      for (let y = 68; y <= 127; y++) {
        for (let x = 58; x <= 106; x++) {
          const h = 38 + 8 * Math.sin(x * 0.42 + w * 4) + 6 * Math.sin(x * 0.83 - w * 7) - Math.abs(x - FX) * 0.5;
          const ny = (126 - y) / h;
          if (ny > 1.05 || ny < -0.05) continue;
          const sway = Math.sin(ny * 6 - w * 5) * 4 * ny + Math.sin(ny * 13 - w * 9 + x * 0.1) * 1.8 * ny;
          const half = 18 * Math.sqrt(Math.max(0, 1 - ny * 0.92)) * (0.6 + 0.4 * Math.min(1, ny * 3 + 0.25)) * (1 - ny * 0.4);
          const d = Math.abs(x - FX + sway) / (half || 1);
          if (d > 1) continue;
          const heat = (1 - d) * 0.62 + (1 - ny) * 0.52 + Math.sin(x * 0.7 + y * 0.45 + w * 6) * 0.07;
          px(x, y, tone(FLAME, heat, x, y));
        }
      }
    }, "#681420");
  }

  function render(f) {
    out.set(base);
    T = out;
    const glow = 0.5 + 0.3 * wave(f, 5) + 0.2 * wave(f, 8, 1);
    ell(FX, FY, 38 + glow * 6, 12 + glow * 2, (x, y) => {
      const d = Math.hypot((x - FX) / 44, (y - FY) / 14);
      if (d < 0.6 || d > 0.92 || (x + y * 2) % (d < 0.76 ? 4 : 8)) return 0;
      return rgb(d < 0.76 ? "#eca448" : "#c88840");
    });
    stamp(rear);
    flame(f);
    stamp(front);
    for (let i = 0; i < 16; i++) {
      const o = (f + i * 3) % 48;
      const x = FX + (hash(i, 91) - 0.5) * 20 + Math.sin(o * 0.22 + i) * (2 + o * 0.14);
      const y = 98 - o * (1.1 + hash(i, 93) * 0.5);
      if (y < 20 || o > 40) continue;
      if (o < 20) { rect(x, y, 2, 2, "#ffb62a"); px(x, y, "#fff8c8"); }
      else px(x, y, o < 30 ? "#ff8c1e" : "#e0481e");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_camp_clearing_hi;
},
function(){
const bg_blue_ocean_day_hi = (() => {
  // 晴れた青い海　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }
  // 背景用の角丸フレーム：外側を抜いて縁取りする
  const framed = (() => {
    const x0 = 11, y0 = 11, x1 = 152, y1 = 152, rr = 13;
    const inside = (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + rr - x, 0, x - (x1 - rr)), dy = Math.max(y0 + rr - y, 0, y - (y1 - rr));
      return dx * dx + dy * dy <= rr * rr + rr;
    };
    const clear = [], edge = [], lit = [], dim = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!inside(x, y)) {
          if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) edge.push(i);
          else clear.push(i);
        } else if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) edge.push(i);
        else if (!inside(x - 2, y) || !inside(x, y - 2)) lit.push(i);
        else if (!inside(x + 2, y) || !inside(x, y + 2)) dim.push(i);
      }
    }
    return (hi = "#b9c6ee", lo = "#3a2a56") => {
      const k = rgb(K), a = rgb(hi), b = rgb(lo);
      for (const i of clear) out[i] = 0;
      for (const i of edge) out[i] = k;
      for (const i of lit) out[i] = a;
      for (const i of dim) out[i] = b;
    };
  })();

  const SKY = R("1650b4 1c68c8 2a84da 3ea0e8 5cbcf2 86d4f8 b4e8fc dcf6ff");
  const SEA = R("0e3c86 12509c 1668b2 1a82c2 22a0cc 36bcd2 66d6da a8ece6");
  const CLOUD = R("7c9cd8 9cb8e8 bcd4f4 d8eafc eef8ff ffffff");
  const LEAF = R("14503a 1e703e 309040 54b044 8cd050");
  const HOR = 90;

  const sky = still(() => {
    rect(0, 0, N, HOR, grad(8, HOR + 2, SKY));
    rect(0, HOR, N, N - HOR, (x, y) => {
      const u = (y - HOR) / (152 - HOR);
      const n = noise(x * 0.09, y * 0.55) - 0.5;
      return tone(SEA, 0.16 + u * 0.56 + n * 0.3 + (y - HOR < 2 ? -0.14 : 0), x, y);
    });
  });

  function cloud(puffs, floor) {
    return sprite(() => {
      for (const [x, y, r] of puffs) {
        ell(x, y, r, r * 0.86, (X, Y) => {
          if (Y > floor) return 0;
          const u = (X - x) / r, v = (Y - y) / r;
          let t = 0.86 - v * 0.34 - u * 0.16 + (noise(X * 0.25, Y * 0.25) - 0.5) * 0.18;
          if (Y > floor - 5) t -= (Y - floor + 5) * 0.09;
          return tone(CLOUD, t, X, Y);
        });
      }
    }, "#5a84c8");
  }
  const big = cloud([[38, 66, 12], [52, 55, 17], [69, 62, 13], [82, 69, 9], [26, 71, 9], [58, 70, 12], [40, 72, 10]], 74);
  const small = cloud([[74, 30, 6], [83, 26, 9], [93, 31, 6], [67, 33, 4], [100, 33, 3]], 34);
  const wisp = cloud([[128, 70, 6], [137, 67, 8], [146, 71, 6], [120, 73, 4]], 74);

  const island = sprite(() => {
    poly([[106, 90], [112, 84], [120, 80], [128, 76], [136, 79], [146, 84], [156, 90]], (x, y) =>
      tone(LEAF, 0.62 - (x - 128) * 0.014 - (y - 82) * 0.025 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.65, x, y));
    poly([[102, 90], [110, 88], [150, 88], [156, 92], [104, 92]], grit(R("b89058 e0bc78 f8e0a0"), 0.6, 0.5));
    line(121, 82, 119, 66, "#6a4028", 2); line(122, 82, 120, 67, "#a87044");
    for (const [dx, dy] of [[-10, 3], [-8, -5], [1, -7], [9, -3], [10, 4]]) {
      line(119, 66, 119 + dx * 0.55, 66 + dy - 2, LEAF[3], 2);
      line(119 + dx * 0.55, 66 + dy - 2, 119 + dx, 66 + dy, LEAF[2], 2);
      line(119, 65, 119 + dx * 0.6, 63 + dy, LEAF[4]);
    }
    ell(118, 68, 1.5, 1.5, "#8a5428"); ell(121, 68, 1.5, 1.5, "#6a3c1c");
  }, "#1a3454");

  const boat = sprite(() => {
    line(55, 72, 55, 112, "#6a4430", 2);
    poly([[53, 75], [52, 105], [33, 106], [40, 96], [47, 86]], (x, y) => tone(CLOUD, 0.98 - (52 - x) * 0.026 + (((y - 75) % 8) < 1 ? -0.28 : 0), x, y));
    poly([[58, 78], [62, 86], [68, 95], [74, 104], [58, 105]], (x, y) => tone(R("8c1c30 c02c34 e84838 ff7048 ffa070"), 0.86 - (x - 58) * 0.04 + (((y - 78) % 9) < 1 ? -0.3 : 0), x, y));
    poly([[56, 71], [66, 74], [56, 77]], "#ffcc38");
    poly([[30, 109], [78, 108], [72, 117], [40, 118]], (x, y) => {
      if (y < 111) return rgb(y < 110 ? "#fff4e0" : "#d8b890");
      return tone(R("5c1c28 8c2c2c b84434 d86040"), 0.8 - (y - 111) * 0.1 - (x - 54) * 0.008, x, y);
    });
    for (let x = 42; x < 70; x += 8) { ell(x, 113, 1.5, 1.5, "#ffe8a0"); px(x, 113, "#3a2048"); }
  }, "#231c44");

  const dashes = [];
  for (let i = 0; i < 110; i++) {
    const v = hash(i, 7), y = Math.round(HOR + 3 + v * v * 40 + v * 19);
    dashes.push([12 + hash(i, 9) * 140, y, 2 + v * 8, i * 2.1, v]);
  }

  function gull(x, y, s, flap) {
    const t = Math.round(flap * 3.4);
    part(() => {
      line(x, y, x - s * 0.5, y - 2 - t, "#ffffff", 2); line(x - s * 0.5, y - 2 - t, x - s, y - t + 1, "#ffffff");
      line(x, y, x + s * 0.5, y - 2 - t, "#ffffff", 2); line(x + s * 0.5, y - 2 - t, x + s, y - t + 1, "#ffffff");
      px(x, y + 1, "#dbe8fa"); px(x, y + 2, "#ffb030");
    }, "#28407c");
  }

  function render(f) {
    out.set(sky);
    T = out;
    // 太陽と光条
    const cx = 129, cy = 35;
    for (const [r, c, m] of [[24, "#8ed8fa", 7], [19, "#c4eefc", 3], [15, "#fff0b0", 1]]) {
      ell(cx, cy, r + wave(f, 2) * 0.9, r + wave(f, 2) * 0.9, (x, y) => ((x * 3 + y * 5) & m) === 0 ? rgb(c) : 0);
    }
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + f / 48 * Math.PI / 2, len = 18 + (i % 2 ? 0 : 3) + wave(f, 3, i % 2 * Math.PI) * 2;
      line(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, cx + Math.cos(a) * len, cy + Math.sin(a) * len, "#fff4b8", i % 2 ? 1 : 2);
    }
    ell(cx, cy, 11, 11, "#f8b030");
    ell(cx, cy, 10, 10, ball(cx, cy, 13, 13, R("ffc838 ffdc4c ffee70 fff8a8 fffee0")));
    stamp(small, wave(f, 1, 1.5) * 4);
    stamp(wisp, wave(f, 1, 3.6) * 3);
    stamp(big, wave(f, 1) * 4);
    stamp(island);
    rect(12, HOR, 140, 1, "#bff0fa");
    // 波の白い光
    for (const [x0, y, len, ph, v] of dashes) {
      const s = wave(f, 2, ph);
      if (s < -0.15) continue;
      const l = len * (0.35 + 0.65 * s), x = x0 + wave(f, 1, ph) * 3;
      const c = s > 0.75 ? "#eafcff" : v > 0.5 ? "#8ce6ea" : "#58c0e0";
      rect(x - l / 2, y, Math.max(1, Math.round(l)), 1, c);
      if (v > 0.72 && s > 0.4) rect(x - l / 4, y - 1, Math.round(l / 2), 1, "#c4f4f4");
    }
    // 太陽の照り返し
    for (let y = HOR + 2; y < 150; y += 3) {
      const u = (y - HOR) / 62, s = wave(f, 4, y * 1.7);
      const x = cx + wave(f, 2, y * 0.9) * (2 + u * 8), l = 3 + u * 9 + s * 3;
      rect(x - l / 2, y, Math.round(l), 1, s > 0.2 ? "#fff6b8" : "#b8ecd8");
      if (s > 0.7) spark(x + wave(f, 1, y) * 7, y, 2, "#ffffff", "#fff4a0");
    }
    const bob = Math.round(wave(f, 2) * 1.6), drift = Math.round(wave(f, 1, 1) * 2);
    for (let i = 0; i < 6; i++) {
      const s = wave(f, 4, i * 1.4);
      rect(25 - i * 3 + drift + s * 2, 118 + i * 2 + (i & 1), 12 - i, 1, "#eafcff");
      rect(70 + i * 2 + drift - s * 2, 119 + i, 8 - i, 1, "#a8ece6");
    }
    stamp(boat, drift, bob);
    for (let x = 34; x < 78; x += 3) ell(x + drift, 118 + bob + wave(f, 4, x) * 0.8, 2, 1.2, x % 2 ? "#eafcff" : "#8ce6ea");
    gull(94 + wave(f, 1) * 5, 45 + wave(f, 2) * 2, 8, wave(f, 4));
    gull(108 + wave(f, 1, 2) * 4, 58 + wave(f, 2, 2) * 2, 6, wave(f, 4, 2));
    gull(33 + wave(f, 1, 4) * 5, 28 + wave(f, 2, 4) * 2, 7, wave(f, 4, 4));
    framed("#d8f4ff", "#0a3070");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_blue_ocean_day_hi;
},
function(){
const bg_sunset_hill_hi = (() => {
  // 夕焼けの丘と木　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }
  // 背景用の角丸フレーム：外側を抜いて縁取りする
  const framed = (() => {
    const x0 = 11, y0 = 11, x1 = 152, y1 = 152, rr = 13;
    const inside = (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + rr - x, 0, x - (x1 - rr)), dy = Math.max(y0 + rr - y, 0, y - (y1 - rr));
      return dx * dx + dy * dy <= rr * rr + rr;
    };
    const clear = [], edge = [], lit = [], dim = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!inside(x, y)) {
          if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) edge.push(i);
          else clear.push(i);
        } else if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) edge.push(i);
        else if (!inside(x - 2, y) || !inside(x, y - 2)) lit.push(i);
        else if (!inside(x + 2, y) || !inside(x, y + 2)) dim.push(i);
      }
    }
    return (hi = "#b9c6ee", lo = "#3a2a56") => {
      const k = rgb(K), a = rgb(hi), b = rgb(lo);
      for (const i of clear) out[i] = 0;
      for (const i of edge) out[i] = k;
      for (const i of lit) out[i] = a;
      for (const i of dim) out[i] = b;
    };
  })();

  const SKY = R("241248 3a1a5e 5c2470 862e74 b43c68 dc5458 f4784a ffa040 ffc650 ffe27a");
  const HILL = R("140820 22102c 321636 461e3e 642a42");
  const LEAF = R("160a22 26102c 3a1834 55223a");
  const RIM = R("a83c38 e0663a ff9c40 ffd060");

  const sky = still(() => {
    rect(0, 0, N, N, (x, y) => tone(SKY, (y - 8) / 108 + (noise(x * 0.04, y * 0.14) - 0.5) * 0.08, x, y));
    for (let i = 0; i < 24; i++) px(14 + hash(i, 1) * 136, 14 + hash(i, 2) * 30, i % 4 ? "#c8a0e0" : "#fff0d0");
  });

  // 下側が夕日に照らされる雲
  function cloud(cx, cy, w, ramp) {
    return sprite(() => {
      for (const [dx, dy, rx, ry] of [[0, 0, w, 3.5], [-w * 0.35, -3, w * 0.5, 4], [w * 0.22, -4, w * 0.38, 4.5], [w * 0.55, 1, w * 0.55, 2.2], [-w * 0.7, 2, w * 0.5, 1.8]]) {
        ell(cx + dx, cy + dy, rx, ry, (x, y) => {
          const v = (y - cy + 6) / 11;
          return tone(ramp, v * v * 0.95 + (noise(x * 0.14, y * 0.4) - 0.5) * 0.3, x, y);
        });
      }
    }, null);
  }
  const C1 = R("542468 782c6c a4406a d45c58 ff8c48 ffc458");
  const C2 = R("3c1c60 542468 782c6c a03c68 d05a5c f89050");
  const clouds = [[cloud(116, 44, 22, C2), 0, 5], [cloud(132, 68, 17, C1), 2.2, 4], [cloud(34, 88, 19, C1), 4.1, 4], [cloud(96, 26, 13, C2), 1.3, 6]];

  const mountains = sprite(() => {
    poly([[8, 106], [28, 92], [40, 99], [62, 86], [84, 101], [104, 95], [128, 90], [156, 104], [156, 130], [8, 130]], (x, y) =>
      tone(R("5a2060 742868 943468 b44864"), (y - 86) / 34 + (noise(x * 0.2, y * 0.5) - 0.5) * 0.25, x, y));
    poly([[8, 116], [30, 108], [58, 113], [86, 104], [112, 112], [140, 103], [156, 108], [156, 135], [8, 135]], (x, y) =>
      tone(R("3a1450 4c1a58 641f58 7c2a54"), 0.75 - (y - 104) / 40 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.3, x, y));
  }, null);

  const crest = x => 113 + Math.pow((x - 60) / 92, 2) * 30 - 6 * Math.exp(-Math.pow((x - 56) / 22, 2)) + (noise(x * 0.18, 3) - 0.5) * 2;
  const front = sprite(() => {
    rect(8, 96, 148, 60, (x, y) => {
      const d = y - crest(x);
      if (d < 0) return 0;
      if (d < 1.5 && x > 58) return tone(RIM, 0.86 - (x - 58) / 130, x, y);
      return tone(HILL, 0.72 - d / 40 + (noise(x * 0.16, y * 0.4) - 0.5) * 0.55 + (x > 80 && d < 9 ? 0.12 : 0), x, y);
    });
    // 丘の小道と草
    for (let y = 118; y < 152; y++) {
      const u = (y - 116) / 36, x = 98 + Math.sin(u * 4) * 10 - u * 8;
      if (y > crest(x) + 2) rect(x - u * 7, y, 1 + u * 14, 1, (X, Y) => tone(HILL, 0.9 - u * 0.25 + (hash(X, Y) - 0.5) * 0.4, X, Y));
    }
    for (let i = 0; i < 170; i++) {
      const x = 13 + hash(i, 31) * 138, y = crest(x) + 2 + hash(i, 33) * hash(i, 35) * 34;
      const c = x > 70 && y - crest(x) < 12 ? (i % 3 ? "#782e40" : "#a84838") : (i % 3 ? "#461e3e" : "#642a42");
      line(x, y, x - 1, y - 3, c); line(x + 1, y, x + 2, y - 2, c);
    }
    // 大木の幹と根
    const T0 = "#1c0a24";
    poly([[42, 111], [49, 103], [51, 88], [49, 72], [58, 66], [61, 74], [60, 88], [62, 102], [72, 111], [63, 109], [58, 113], [52, 108]], T0);
    line(54, 78, 36, 60, T0, 5); line(38, 62, 24, 56, T0, 3); line(56, 74, 76, 56, T0, 5); line(72, 58, 88, 52, T0, 3);
    line(54, 70, 52, 46, T0, 4); line(53, 58, 40, 40, T0, 3); line(55, 62, 68, 38, T0, 3);
    path([[61, 74], [60, 88], [62, 102], [71, 110]], RIM[1]);
    path([[59, 88], [61, 101], [66, 107]], RIM[0]);
    path([[59, 72], [73, 58], [86, 53]], RIM[1]);
    path([[55, 88], [54, 100], [56, 108]], LEAF[3]);
  }, null);

  const clumps = [[52, 34, 17], [33, 43, 14], [72, 41, 15], [22, 57, 10], [87, 55, 11], [41, 56, 13], [64, 55, 13], [53, 46, 15], [79, 63, 8], [28, 66, 7], [64, 27, 10], [38, 29, 10]];
  function canopy(list) {
    return sprite(() => {
      for (const [x, y, r] of list) {
        ell(x, y, r, r * 0.84, (X, Y) => {
          const u = (X - x) / r, v = (Y - y) / r;
          return tone(LEAF, 0.4 + (u * 0.3 + v * 0.1) + (noise(X * 0.45, Y * 0.45) - 0.5) * 0.9, X, Y);
        });
        for (let i = 0; i < r * 5; i++) {
          const a = hash(i, x) * 6.283, d = r * (0.9 + hash(x, i) * 0.22);
          const lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d * 0.84;
          const lit = Math.cos(a) * 0.8 + Math.sin(a) * 0.45 > 0.35;
          ell(lx, ly, 1.7, 1.2, lit ? RIM[1 + (i % 3 === 0 ? 1 : 0)] : LEAF[1 + i % 3]);
        }
        for (let i = 0; i < r * 0.9; i++) {
          const lx = x + hash(i, y) * r * 1.2 - r * 0.2, ly = y + hash(y, i) * r - r * 0.4;
          px(lx, ly, RIM[0]); px(lx + 1, ly, "#6a2a3c");
        }
      }
    }, null);
  }
  const back = canopy(clumps.slice(0, 5)), mid = canopy(clumps.slice(5, 9)), top = canopy(clumps.slice(9));

  function bird(x, y, s, flap) {
    const t = Math.round(flap * 2.4);
    line(x, y, x - s, y - t, "#2a1040"); line(x, y, x + s, y - t, "#2a1040"); line(x - 1, y + 1, x + 1, y + 1, "#2a1040");
    px(x - s - 1, y - t + 1, "#2a1040"); px(x + s + 1, y - t + 1, "#2a1040");
  }

  function render(f) {
    out.set(sky);
    T = out;
    const sx = 112, sy = 95, br = wave(f, 2);
    for (const [r, c, m] of [[34, "#ffa848", 7], [27, "#ffc050", 3], [22, "#ffe070", 1]]) {
      ell(sx, sy, r + br, r + br, (x, y) => ((x + y * 3) & m) === 0 ? rgb(c) : 0);
    }
    ell(sx, sy, 17, 17, ball(sx, sy - 2, 24, 24, R("ffd050 ffe468 fff290 fffbc8 fffef0")));
    for (const [c, ph, a] of clouds) stamp(c, wave(f, 1, ph) * a);
    stamp(mountains);
    stamp(front);
    stamp(back, wave(f, 1, 0.6) * 0.8);
    stamp(mid, wave(f, 2, 2) * 0.9, wave(f, 1, 1) * 0.6);
    stamp(top, wave(f, 2, 4) * 1.1);
    for (let i = 0; i < 26; i++) {
      const x = 16 + hash(i, 41) * 130, y = crest(x) + 1, s = Math.round(wave(f, 2, x * 0.08) * 2);
      const c = x > 66 ? "#c8543c" : "#321636";
      line(x, y, x + s, y - 4 - (i % 3), c); line(x + 2, y, x + 3 + s, y - 3, HILL[2]);
    }
    for (let i = 0; i < 9; i++) {
      const o = (f + i * 11) % 48, x = 44 + hash(i, 51) * 40 + o * 1.25 + wave(f, 3, i) * 2, y = 58 + hash(i, 53) * 20 + o * 1.05;
      if (x > 140 || y > 142) continue;
      const flip = (f + i * 5) % 8 < 4;
      rect(x, y, flip ? 3 : 2, flip ? 1 : 2, i % 3 ? "#ff9438" : "#ffcc50");
      px(x + 1, y + (flip ? 1 : 2), "#a83c38");
    }
    bird(104 + wave(f, 1) * 6, 30 + wave(f, 2) * 2, 4, wave(f, 3));
    bird(118 + wave(f, 1, 1) * 6, 36 + wave(f, 2, 1) * 2, 3, wave(f, 3, 2));
    bird(133 + wave(f, 1, 2) * 5, 27 + wave(f, 2, 2) * 2, 3, wave(f, 3, 4));
    framed("#d878a0", "#180828");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_sunset_hill_hi;
},
function(){
const bg_bright_full_moon_hi = (() => {
  // 輝く満月の夜　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }
  // 背景用の角丸フレーム：外側を抜いて縁取りする
  const framed = (() => {
    const x0 = 11, y0 = 11, x1 = 152, y1 = 152, rr = 13;
    const inside = (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + rr - x, 0, x - (x1 - rr)), dy = Math.max(y0 + rr - y, 0, y - (y1 - rr));
      return dx * dx + dy * dy <= rr * rr + rr;
    };
    const clear = [], edge = [], lit = [], dim = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!inside(x, y)) {
          if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) edge.push(i);
          else clear.push(i);
        } else if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) edge.push(i);
        else if (!inside(x - 2, y) || !inside(x, y - 2)) lit.push(i);
        else if (!inside(x + 2, y) || !inside(x, y + 2)) dim.push(i);
      }
    }
    return (hi = "#b9c6ee", lo = "#3a2a56") => {
      const k = rgb(K), a = rgb(hi), b = rgb(lo);
      for (const i of clear) out[i] = 0;
      for (const i of edge) out[i] = k;
      for (const i of lit) out[i] = a;
      for (const i of dim) out[i] = b;
    };
  })();

  const SKY = R("070a22 0b1030 111842 192254 232f68 303e7c 40528e");
  const MOON = R("b8742a d8942e eeb838 fcd44c ffe870 fff4a4 fffce0");
  const MX = 83, MY = 62, MR = 31;

  const sky = still(() => {
    rect(0, 0, N, N, (x, y) => {
      const halo = Math.max(0, 1 - Math.hypot(x - MX, y - MY) / 66);
      const way = Math.max(0, 1 - Math.abs(y - (96 - x * 0.55)) / 22) * noise(x * 0.09, y * 0.09);
      return tone(SKY, (y - 11) / 190 + halo * halo * 0.78 + way * 0.28, x, y);
    });
    for (let i = 0; i < 150; i++) {
      const x = 13 + hash(i, 1) * 138, y = 13 + hash(i, 2) * 100;
      if (Math.hypot(x - MX, y - MY) < MR + 8) continue;
      px(x, y, i % 9 === 0 ? "#ffe8a8" : i % 3 === 0 ? "#b8c8f8" : "#5c6cac");
    }
  });

  const moon = sprite(() => {
    ell(MX, MY, MR, MR, (x, y) => {
      const u = (x - MX) / MR, v = (y - MY) / MR, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const sea = noise(x * 0.075 + 2, y * 0.085) * 0.65 + noise(x * 0.19, y * 0.19) * 0.35;
      let t = 0.44 + z * 0.3 - u * 0.17 - v * 0.17 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.12;
      if (sea > 0.53) t -= Math.min(0.3, (sea - 0.53) * 2.4);
      return tone(MOON, t, x, y);
    });
    // クレーター：左上は影、右下は明るい縁
    for (const [cx, cy, r] of [[70, 50, 6], [97, 72, 5], [78, 80, 4], [94, 46, 3.5], [63, 70, 3], [87, 60, 2.5], [104, 58, 2], [72, 66, 1.5], [84, 39, 2], [90, 85, 1.5]]) {
      ell(cx, cy, r, r * 0.92, MOON[5]);
      ell(cx - 0.6, cy - 0.6, r - 0.6, r * 0.92 - 0.6, MOON[1]);
      ell(cx + 0.4, cy + 0.5, r - 1.4, r * 0.92 - 1.4, grit(MOON, 0.46, 0.3));
    }
  }, "#c88830");

  function cloud(cx, cy, w, seed) {
    return sprite(() => {
      for (let i = 0; i < 8; i++) {
        const dx = (i / 7 - 0.5) * w * 1.7 + (hash(i, seed) - 0.5) * 6, dy = (hash(seed, i) - 0.5) * 6;
        const rx = w * (0.22 + hash(i, seed + 3) * 0.24), ry = 1.8 + hash(i, seed + 5) * 2.6;
        ell(cx + dx, cy + dy, rx, ry, (x, y) => {
          const d = Math.hypot((x - cx - dx) / rx, (y - cy - dy) / ry);
          if (d > 0.76 && (x + y) % 2) return 0;
          if (y < cy + dy - ry * 0.45) return rgb(Math.abs(x - MX) < 30 ? "#c89c78" : "#6a78b4");
          return rgb(y > cy + dy + ry * 0.35 ? "#27306a" : noise(x * 0.2, y * 0.5) > 0.5 ? "#4c5694" : "#3a447e");
        });
      }
    }, null);
  }
  const low = cloud(80, 78, 30, 4), high = cloud(92, 44, 20, 11), far = cloud(36, 92, 20, 23);

  const land = sprite(() => {
    poly([[8, 121], [26, 104], [38, 112], [55, 98], [74, 116], [92, 110], [112, 97], [132, 111], [144, 104], [156, 114], [156, 128], [8, 128]], (x, y) =>
      tone(R("141c48 202a5e 303c76 45548e"), 0.95 - (y - 98) / 30 + (noise(x * 0.25 + y * 0.1, y * 0.3) - 0.5) * 0.6, x, y));
    path([[13, 117], [26, 104], [38, 112], [55, 98], [74, 116], [92, 110], [112, 97], [132, 111], [144, 104], [152, 111]], "#6878b0");
    rect(8, 126, 148, 30, (x, y) => tone(R("090d28 0e1436 151d48 1e2858"), 0.85 - (y - 126) / 30 + (noise(x * 0.07, y * 0.8) - 0.5) * 0.35, x, y));
  }, null);

  function pine(x, base, h) {
    for (let y = 0; y < h; y++) {
      const w = 1 + y * 0.34 + (y % 5) * 0.9;
      rect(x - w, base - h + y, w * 2 + 1, 1, (X, Y) => rgb(X < x && hash(X, Y) > 0.6 && (x < MX) === false ? "#1a2450" : "#070a20"));
    }
    rect(x - 1, base - 2, 3, 5, "#070a20");
  }
  const trees = sprite(() => {
    poly([[8, 132], [30, 126], [50, 134], [56, 156], [8, 156]], "#070a20");
    poly([[156, 128], [132, 130], [112, 142], [106, 156], [156, 156]], "#070a20");
    for (const [x, b, h] of [[14, 136, 34], [24, 132, 24], [150, 134, 38], [139, 136, 27], [129, 138, 19], [157, 138, 24], [118, 145, 14], [8, 140, 20]]) pine(x, b, h);
    // 湖畔の小屋
    rect(36, 123, 13, 8, "#1c1838");
    poly([[33, 124], [42, 116], [52, 124]], "#0c0c28");
    line(34, 123, 42, 116, "#5868a0");
    rect(45, 117, 2, 4, "#0c0c28");
  }, null);

  function render(f) {
    out.set(sky);
    T = out;
    for (let i = 0; i < 18; i++) {
      const x = 16 + hash(i, 61) * 132, y = 15 + hash(i, 63) * 74;
      if (Math.hypot(x - MX, y - MY) < MR + 11) continue;
      const s = pulse(f, (i * 17) % 48, 22);
      px(x, y, "#fff8e0");
      spark(x, y, Math.round(s * (i % 4 === 0 ? 4 : 2.4)), "#ffffff", i % 3 ? "#a8c0ff" : "#ffe090");
    }
    const br = wave(f, 1) * 1.1;
    for (const [r, c, m] of [[MR + 16, "#4c60a0", 7], [MR + 9, "#6878b0", 5], [MR + 4, "#c0a860", 1]]) {
      ell(MX, MY, r + br, r + br, (x, y) => ((x + y * 3) % (m + 1)) === 0 ? rgb(c) : 0);
    }
    stamp(moon);
    const t = f / 48 * Math.PI * 2;
    stamp(high, Math.sin(t + 2.4) * 11);
    stamp(low, Math.sin(t) * 14);
    stamp(far, Math.sin(t + 4.3) * 7);
    // 流れ星
    if (f >= 30 && f < 40) {
      const k = f - 30, x = 52 - k * 3.4, y = 18 + k * 1.7;
      line(x, y, x + 11 - k * 0.5, y - 5.5 + k * 0.25, "#8ca0e0");
      line(x, y, x + 5, y - 2.5, "#e8f0ff");
      spark(x, y, k < 7 ? 2 : 1, "#ffffff", "#c0d0ff");
    }
    stamp(land);
    for (let y = 129; y < 151; y += 2) {
      const u = (y - 129) / 22, s = wave(f, 3, y * 1.3);
      const l = 22 - u * 9 + s * 6, x = MX + wave(f, 2, y * 0.8) * (1.5 + u * 4);
      rect(x - l / 2, y, Math.round(l), 1, s > 0.35 ? "#ffe070" : "#c89c48");
      rect(x - l / 2 - 5 - s * 2, y + 1, 3, 1, "#786850");
      rect(x + l / 2 + 2 + s * 2, y + 1, 4, 1, "#786850");
    }
    for (let i = 0; i < 16; i++) {
      const x = 20 + hash(i, 71) * 120, y = 130 + hash(i, 73) * 20, s = wave(f, 2, i * 2.6);
      if (s > 0) rect(x + wave(f, 1, i) * 3, y, 2 + s * 5, 1, "#34457c");
    }
    stamp(trees);
    const flick = wave(f, 6) + wave(f, 11, 2) > 0.4;
    rect(39, 125, 4, 4, flick ? "#ffe890" : "#ffc850");
    px(41, 125, "#a86830"); px(41, 126, "#a86830"); px(41, 127, "#a86830"); px(41, 128, "#a86830");
    rect(45, 126, 2, 3, "#d89440");
    for (let y = 132; y < 142; y += 2) rect(39 + wave(f, 3, y), y, 4, 1, y < 137 ? "#c89440" : "#705c3c");
    for (let i = 0; i < 3; i++) {
      const o = (f + i * 16) % 48, x = 46 + o * 0.12 + Math.sin(o * 0.2) * 2, y = 115 - o * 0.33;
      ell(x, y, 1 + o * 0.045, 1 + o * 0.03, o < 24 ? "#6674ac" : "#46548c");
    }
    framed("#7888c8", "#04061a");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_bright_full_moon_hi;
},
function(){
const bg_rainy_forest_hi = (() => {
  // 雨の降る緑の森　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }
  // 背景用の角丸フレーム：外側を抜いて縁取りする
  const framed = (() => {
    const x0 = 11, y0 = 11, x1 = 152, y1 = 152, rr = 13;
    const inside = (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + rr - x, 0, x - (x1 - rr)), dy = Math.max(y0 + rr - y, 0, y - (y1 - rr));
      return dx * dx + dy * dy <= rr * rr + rr;
    };
    const clear = [], edge = [], lit = [], dim = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!inside(x, y)) {
          if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) edge.push(i);
          else clear.push(i);
        } else if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) edge.push(i);
        else if (!inside(x - 2, y) || !inside(x, y - 2)) lit.push(i);
        else if (!inside(x + 2, y) || !inside(x, y + 2)) dim.push(i);
      }
    }
    return (hi = "#b9c6ee", lo = "#3a2a56") => {
      const k = rgb(K), a = rgb(hi), b = rgb(lo);
      for (const i of clear) out[i] = 0;
      for (const i of edge) out[i] = k;
      for (const i of lit) out[i] = a;
      for (const i of dim) out[i] = b;
    };
  })();

  const AIR = R("16302e 1f423c 2c574c 3e6e5c 55866c 74a07e 98ba94");
  const BARK = R("10181c 182428 223230 304038 45503e 5e6446");
  const LEAF = R("0c2422 143630 1e4c38 2c663e 428244 62a04c 8cbc5c");
  const POOL = R("183840 24505a 346c74 4c8c90 74b0ac a8d6cc");

  // 葉のかたまり
  function foliage(cx, cy, rx, ry, n, shift, seed) {
    for (let i = 0; i < n; i++) {
      const a = hash(i, seed) * 6.283, d = Math.sqrt(hash(seed, i));
      const x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry;
      const lit = (-(x - cx) / rx * 0.4 - (y - cy) / ry * 0.6) * 0.5 + 0.5;
      const k = Math.max(0, Math.min(5, Math.round(lit * 4 + hash(i, i + seed) * 2) + shift));
      const dir = hash(i + 3, seed) > 0.5 ? 1 : -1;
      poly([[x - 3 * dir, y - 1], [x - dir, y - 2.4], [x + 2 * dir, y], [x + 4.5 * dir, y + 2.4], [x, y + 1.8]], LEAF[k]);
      line(x - 2 * dir, y - 1, x + 2 * dir, y + 1, LEAF[k + 1]);
    }
  }
  function trunk(x, w, top, bottom, r, lean, moss) {
    part(() => {
      for (let y = top; y <= bottom; y++) {
        const u = (y - top) / (bottom - top), cx = x + lean * (1 - u) + Math.sin(y * 0.05 + x) * 1.2;
        const half = w / 2 + (y > bottom - 10 ? (y - bottom + 10) * w * 0.035 : 0);
        for (let X = Math.round(cx - half); X <= cx + half; X++) {
          const s = (X - cx) / half;
          let t = 0.52 - s * 0.32 + (noise(X * 0.9, y * 0.13) - 0.5) * 0.75;
          if (moss && s < 0.1 && noise(X * 0.25, y * 0.14) > 0.62) px(X, y, tone(LEAF, t + 0.08, X, y));
          else px(X, y, tone(r, t, X, y));
        }
      }
    }, "#0a1418");
  }

  const base = still(() => {
    rect(0, 0, N, N, (x, y) => {
      const mist = Math.max(0, 1 - Math.abs(y - 78) / 58);
      return tone(AIR, 0.1 + mist * 0.66 + (noise(x * 0.06, y * 0.04) - 0.5) * 0.35, x, y);
    });
    for (let i = 0; i < 11; i++) {
      const x = 16 + i * 13.5 + hash(i, 1) * 8, w = 3 + hash(i, 2) * 3;
      rect(x, 20, w, 104, (X, Y) => tone(AIR, 0.28 + (X - x) / w * -0.1 + (noise(X, Y * 0.1) - 0.5) * 0.16 + Math.max(0, Y - 96) * 0.008, X, Y));
    }
    for (let i = 0; i < 14; i++) {
      const x = 12 + i * 11, y = 104 + hash(i, 5) * 12;
      ell(x, y, 10, 9, (X, Y) => tone(AIR, 0.22 + (noise(X * 0.3, Y * 0.3) - 0.5) * 0.4, X, Y));
    }
    trunk(43, 8, 24, 122, BARK, 3, true);
    trunk(108, 9, 26, 124, BARK, -4, true);
    trunk(86, 5, 40, 112, BARK, 2, false);
    // 林床
    poly([[8, 122], [40, 114], [70, 120], [100, 116], [130, 120], [156, 112], [156, 156], [8, 156]], (x, y) => {
      const n = noise(x * 0.18, y * 0.3) - 0.5;
      return tone(LEAF, 0.34 + n * 0.5 + (hash(x, y) - 0.5) * 0.25 - (y - 125) * 0.006, x, y);
    });
    // 水たまり
    part(() => {
      ell(82, 137, 42, 11, (x, y) => {
        const streak = noise(x * 0.35, y * 0.07);
        let t = 0.34 + (y - 137) * 0.022 + (streak - 0.5) * 0.7 + (noise(x * 0.08, y * 0.6) - 0.5) * 0.2;
        return tone(POOL, t, x, y);
      });
      ell(62, 145, 10, 2, POOL[1]);
    }, "#0c2a2c");
    for (const [x, y, r] of [[38, 140, 4], [48, 149, 3], [122, 141, 5], [111, 149, 3], [129, 131, 3]]) {
      part(() => {
        ell(x, y, r, r * 0.65, ball(x, y, r + 1, r, R("1c2c30 34464a 52666a 7a9090 aac4bc"), 0.4));
        px(x - 1, y - r * 0.4, "#d4ece4");
      }, "#0a1418");
    }
    for (let i = 0; i < 70; i++) {
      const x = 13 + hash(i, 11) * 138, y = 118 + hash(i, 13) * 34;
      if (Math.abs(x - 82) < 44 && Math.abs(y - 137) < 12) continue;
      line(x, y, x - 1, y - 3, LEAF[4]); line(x + 1, y, x + 2, y - 4, LEAF[5]);
    }
    trunk(21, 17, 8, 140, BARK, 2, true);
    trunk(144, 19, 8, 138, BARK, -2, true);
    line(29, 58, 46, 46, BARK[2], 3); line(136, 70, 116, 56, BARK[2], 3); line(28, 57, 45, 45, BARK[4]);
    for (const [x, y] of [[32, 134], [36, 137]]) {
      part(() => {
        rect(x - 1, y, 2, 4, "#e8dcc0");
        ell(x, y, 3.5, 2.2, ball(x, y, 4, 3, R("8c3820 c85828 f08838 ffc068")));
      }, "#1a1014");
    }
  });

  function layer(list, shift) {
    return sprite(() => list.forEach(([x, y, rx, ry, n], i) => foliage(x, y, rx, ry, n, shift, i * 7 + x)), "#081c1c");
  }
  const canopyBack = layer([[46, 24, 26, 12, 90], [90, 18, 28, 10, 90], [122, 26, 24, 12, 80]], -1);
  const canopyL = layer([[20, 18, 20, 13, 95], [16, 40, 13, 14, 55], [48, 14, 18, 9, 60], [45, 45, 10, 7, 30]], 0);
  const canopyR = layer([[142, 20, 22, 14, 100], [150, 46, 12, 14, 50], [112, 14, 20, 9, 70], [118, 54, 10, 7, 30]], 0);

  function fern(x, y, dir, s, sway) {
    for (let k = 0; k < 4; k++) {
      const a = -Math.PI / 2 + dir * (k * 0.42 - 0.25), len = (24 - k * 2) * s;
      let prevX = x, prevY = y;
      for (let i = 1; i <= 8; i++) {
        const u = i / 8;
        const nx = x + Math.cos(a) * len * u + sway * u * u, ny = y + Math.sin(a) * len * u + u * u * len * 0.45;
        line(prevX, prevY, nx, ny, LEAF[4]);
        const w = (1 - u) * 5 * s + 1;
        line(nx, ny, nx - w, ny + w * 0.2, LEAF[k % 2 ? 4 : 5]);
        line(nx, ny, nx + w, ny + w * 0.2, LEAF[k % 2 ? 3 : 4]);
        px(nx, ny - 1, LEAF[6]);
        prevX = nx; prevY = ny;
      }
    }
  }
  const ferns = [-1.6, 0, 1.6].map(s => [
    sprite(() => fern(27, 148, 1, 1, s), "#081c1c"),
    sprite(() => fern(138, 147, -1, 1.1, s), "#081c1c")
  ]);

  function render(f) {
    out.set(base);
    T = out;
    // 遠くの細い雨
    for (let i = 0; i < 60; i++) {
      const y = 11 + (hash(i, 21) * 144 + f * 6) % 144, x = 22 + hash(i, 23) * 146 - (y - 11) * 0.24;
      line(x, y, x - 1.2, y + 5, "#86aea0");
    }
    stamp(canopyBack, wave(f, 1, 1) * 1);
    // 水たまりの波紋
    for (const [cx, cy, at] of [[66, 135, 0], [96, 140, 14], [84, 132, 27], [104, 134, 38], [58, 140, 20]]) {
      const t = (f - at + 48) % 48;
      if (t >= 18) continue;
      const rx = 2 + t * 0.62, ry = rx * 0.34, c = t < 9 ? "#d8f4e8" : "#78aca8";
      for (let a = 0; a < 6.29; a += 0.5 / rx) if (t < 12 || Math.floor(a * 5) % 2) px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
      if (t < 4) { line(cx, cy - 1, cx, cy - 4 + t, "#f0fff8"); px(cx - 2 - t, cy - 2, "#d8f4e8"); px(cx + 2 + t, cy - 2, "#d8f4e8"); }
    }
    const set = ferns[Math.round(wave(f, 2)) + 1];
    stamp(set[0]);
    stamp(ferns[Math.round(wave(f, 2, 2.6)) + 1][1]);
    stamp(canopyL, wave(f, 2) * 1.2, wave(f, 1) * 0.8);
    stamp(canopyR, wave(f, 2, 2.4) * 1.2, wave(f, 1, 2) * 0.8);
    // 葉先から落ちるしずく
    for (const [x, y0, at] of [[35, 47, 3], [126, 60, 19], [53, 24, 33]]) {
      const t = (f - at + 48) % 48;
      if (t < 10) ell(x, y0 + t * 0.15, 0.5 + t * 0.12, 0.8 + t * 0.14, "#d0f0f0");
      else if (t < 22) { const y = y0 + 2 + (t - 10) * (t - 10) * 0.62; line(x, y - 3, x, y, "#a8d8d8"); ell(x, y, 1, 1.4, "#e8ffff"); }
    }
    // 手前の雨
    for (let i = 0; i < 74; i++) {
      const y = 11 + (hash(i, 31) * 144 + f * 9) % 144, x = 20 + hash(i, 33) * 158 - (y - 11) * 0.28;
      const len = 6 + (i % 3) * 2;
      line(x, y, x - len * 0.28, y + len, i % 4 ? "#c4e4dc" : "#f4ffff");
    }
    for (let i = 0; i < 12; i++) {
      const t = (f + i * 5) % 8, x = 16 + hash(i, 41) * 132, y = 123 + hash(i, 43) * 28;
      if (t < 3) { px(x - 1 - t, y - 2 + t, "#d8f4ec"); px(x + 1 + t, y - 2 + t, "#d8f4ec"); px(x, y - 3 + t, "#a8d8cc"); }
    }
    framed("#8cbcae", "#081a1c");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_rainy_forest_hi;
},
function(){
const bg_spring_flowers_hi = (() => {
  // 春の花畑と青空　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }
  // 背景用の角丸フレーム：外側を抜いて縁取りする
  const framed = (() => {
    const x0 = 11, y0 = 11, x1 = 152, y1 = 152, rr = 13;
    const inside = (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + rr - x, 0, x - (x1 - rr)), dy = Math.max(y0 + rr - y, 0, y - (y1 - rr));
      return dx * dx + dy * dy <= rr * rr + rr;
    };
    const clear = [], edge = [], lit = [], dim = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!inside(x, y)) {
          if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) edge.push(i);
          else clear.push(i);
        } else if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) edge.push(i);
        else if (!inside(x - 2, y) || !inside(x, y - 2)) lit.push(i);
        else if (!inside(x + 2, y) || !inside(x, y + 2)) dim.push(i);
      }
    }
    return (hi = "#b9c6ee", lo = "#3a2a56") => {
      const k = rgb(K), a = rgb(hi), b = rgb(lo);
      for (const i of clear) out[i] = 0;
      for (const i of edge) out[i] = k;
      for (const i of lit) out[i] = a;
      for (const i of dim) out[i] = b;
    };
  })();

  const SKY = R("2c72d4 3e8ae4 58a6ee 7cc2f6 a6dcfa cceefc eafaff");
  const CLOUD = R("9cbcea bcd6f6 dcecfc f2f9ff ffffff");
  const HILL = R("2c6c54 3c8a58 54a85a 74c25c 9cd868 c4ea82");
  const STEM = R("1c5230 2a7034 40903a 60b042 8cce50");
  const TULIP = [R("6e0e30 a8183a dc2c40 f65248 ff8668 ffb498"), R("9a5a10 d08a14 f4b81c ffda30 ffee68 fffbb8"), R("82205c b8387c e4569a fc7cb4 ffaccc ffd8e4")];

  const sky = still(() => {
    rect(0, 0, N, 92, grad(8, 88, SKY));
    // 遠い丘
    rect(0, 60, N, 40, (x, y) => {
      const h = 76 - 9 * Math.sin(x * 0.043 + 0.8) - 3 * Math.sin(x * 0.11);
      if (y < h) return 0;
      return tone(R("4c8c9c 64a4a4 82bca8 a4d2ac"), 0.9 - (y - h) / 20 + (noise(x * 0.3, y * 0.4) - 0.5) * 0.3, x, y);
    });
    rect(0, 70, N, 30, (x, y) => {
      const h = 86 - 8 * Math.sin(x * 0.036 + 3.9) - 2 * Math.sin(x * 0.13 + 1);
      if (y < h) return 0;
      if (y - h < 1.2) return HILL[5];
      return tone(HILL, 0.78 - (y - h) / 26 + (noise(x * 0.35, y * 0.5) - 0.5) * 0.35, x, y);
    });
    for (const [x, y, r] of [[22, 80, 3], [29, 81, 4], [36, 82, 3], [142, 79, 4], [135, 81, 3], [64, 85, 2.5]]) {
      ell(x, y, r, r * 1.15, ball(x, y, r + 1, r + 1, HILL.slice(0, 5), 0.5));
      rect(x, y + r, 1, 2, "#5a3c28");
    }
    // 花畑の地面
    rect(0, 92, N, N - 92, (x, y) => tone(STEM, 0.7 - (y - 92) / 90 + (noise(x * 0.4, y * 0.5) - 0.5) * 0.55, x, y));
  });

  function cloud(puffs, floor) {
    return sprite(() => {
      for (const [x, y, r] of puffs) {
        ell(x, y, r, r * 0.85, (X, Y) => {
          if (Y > floor) return 0;
          const t = 0.88 - (Y - y) / r * 0.3 - (X - x) / r * 0.14 - (Y > floor - 4 ? (Y - floor + 4) * 0.12 : 0) + (noise(X * 0.3, Y * 0.3) - 0.5) * 0.2;
          return tone(CLOUD, t, X, Y);
        });
      }
    }, "#6c9cd8");
  }
  const c1 = cloud([[36, 39, 9], [48, 33, 13], [62, 38, 10], [71, 43, 6], [27, 43, 6], [50, 43, 9]], 46);
  const c2 = cloud([[112, 28, 7], [123, 24, 10], [134, 29, 7], [104, 31, 4], [141, 31, 4]], 33);
  const c3 = cloud([[98, 55, 5], [106, 52, 7], [115, 56, 5]], 58);

  const mill = sprite(() => {
    poly([[110, 82], [113, 60], [121, 60], [124, 82]], cyl(110, 124, R("8a7484 b4a4a8 d8ccc4 f2eadc fffbf0")));
    poly([[111, 61], [117, 53], [123, 61]], cyl(111, 123, R("6e2030 a43438 d05040 f07858")));
    rect(115, 74, 4, 8, "#6a4030"); rect(115, 66, 3, 3, "#3a5c9c");
  }, "#3a2c48");

  // 大きなチューリップの花首（原点 40,40）
  const heads = TULIP.map(r => sprite(() => {
    poly([[34, 31], [37, 35], [40, 30], [43, 35], [46, 31], [48, 38], [46, 45], [42, 48], [38, 48], [34, 45], [32, 38]],
      ball(40, 39, 11, 12, r));
    poly([[36, 38], [40, 31], [44, 38], [43, 47], [37, 47]], (x, y) => tone(r, 0.76 - (x - 37) * 0.055 - (y - 34) * 0.022, x, y));
    line(40, 31, 36, 38, r[5]); line(34, 33, 34, 41, r[4]); line(44, 39, 43, 46, r[1]);
    px(38, 37, "#ffffff"); px(38, 38, r[5]);
  }, "#3a1030"));
  const small = TULIP.map(r => sprite(() => {
    poly([[37, 36], [39, 38], [40, 35], [42, 38], [44, 36], [44, 42], [42, 44], [39, 44], [37, 42]], ball(40, 40, 5, 6, r));
    px(38, 39, r[5]);
  }, "#3a1030"));

  function leaf(x, y, dx, h, s) {
    poly([[x - 2, y], [x + dx * 0.25 - 3 + s * 0.3, y - h * 0.55], [x + dx + s, y - h], [x + dx * 0.5 + 2 + s * 0.4, y - h * 0.45], [x + 3, y]],
      (X, Y) => tone(STEM, 0.78 - (X - x) * dx * 0.006 - (Y - y + h) * 0.012, X, Y));
    line(x, y, x + dx + s, y - h, STEM[4]);
  }

  const far = [], mid = [], big = [];
  for (let i = 0; i < 150; i++) far.push([13 + hash(i, 1) * 138, 93 + (i / 150) * 18 + hash(i, 2) * 3, (Math.floor((13 + hash(i, 1) * 138) / 26) + Math.floor(i / 50)) % 3]);
  for (let i = 0; i < 22; i++) mid.push([16 + (i % 11) * 13.2 + (i > 10 ? 6 : 0), 117 + (i > 10 ? 9 : 0) + hash(i, 5) * 3, (i * 2 + (i > 10 ? 1 : 0)) % 3]);
  [[21, 132, 0], [37, 141, 1], [53, 131, 2], [68, 143, 0], [84, 133, 1], [99, 142, 2], [115, 131, 0], [130, 141, 1], [144, 132, 2]].forEach(b => big.push(b));

  function butterfly(x, y, flap, r, dir) {
    const w = 2 + Math.abs(flap) * 5;
    part(() => {
      for (const s of [-1, 1]) {
        poly([[x, y], [x + s * w, y - 5], [x + s * (w + 1), y - 1], [x + s * w * 0.6, y + 1]], (X, Y) => tone(r, 0.8 - Math.abs(X - x) * 0.06, X, Y));
        poly([[x, y + 1], [x + s * w * 0.8, y + 2], [x + s * w * 0.6, y + 5], [x, y + 3]], r[1]);
        px(x + s * w * 0.7, y - 3, "#ffffff");
      }
      line(x, y - 2, x, y + 3, "#3a2048");
      px(x - 1 + dir, y - 4, "#3a2048"); px(x + 1 + dir, y - 4, "#3a2048");
    }, "#46204c");
  }

  function render(f) {
    out.set(sky);
    T = out;
    stamp(c1, wave(f, 1) * 5);
    stamp(c2, wave(f, 1, 2) * 4);
    stamp(c3, wave(f, 1, 4) * 6);
    stamp(mill);
    const a = f / 48 * Math.PI / 2;
    for (let k = 0; k < 4; k++) {
      const t = a + k * Math.PI / 2, c = Math.cos(t), s = Math.sin(t);
      part(() => {
        line(117, 60, 117 + c * 17, 60 + s * 17, "#7a5038");
        poly([[117 + c * 5, 60 + s * 5], [117 + c * 17, 60 + s * 17], [117 + c * 17 - s * 4, 60 + s * 17 + c * 4], [117 + c * 5 - s * 4, 60 + s * 5 + c * 4]], "#fff4e0");
        line(117 + c * 7 - s * 2, 60 + s * 7 + c * 2, 117 + c * 16 - s * 2, 60 + s * 16 + c * 2, "#d8b890");
      }, "#4a3040");
    }
    ell(117, 60, 1.5, 1.5, "#d05040");
    for (const [x, y, k] of far) {
      const s = Math.round(wave(f, 2, x * 0.09) * 1.2), r = TULIP[k];
      px(x + s, y - 1, r[4]); px(x + s + 1, y - 1, r[3]); px(x + s, y, r[2]); px(x + s + 1, y, r[1]); px(x, y + 1, STEM[3]); px(x, y + 2, STEM[1]);
    }
    for (const [x, y, k] of mid) {
      const s = wave(f, 2, x * 0.07 + y * 0.1) * 2;
      line(x, y + 13, x + s, y, STEM[2], 2);
      line(x, y + 11, x - 3 + s * 0.4, y + 4, STEM[3]);
      stamp(small[k], x + s - 40, y - 40);
    }
    for (const [x, y, k] of big) {
      const s = wave(f, 2, x * 0.06) * 3.2, dip = Math.abs(s) * 0.3;
      const bx = x - s * 0.15;
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        line(bx + s * u * u, 156 - (156 - y - 5) * u, bx + s * (u + 0.125) * (u + 0.125), 156 - (156 - y - 5) * Math.min(1, u + 0.125), STEM[1], 3);
      }
      line(bx, 154, x + s * 0.7, y + 10, STEM[3]);
      leaf(x - 2, 156, k % 2 ? 9 : -9, 154 - y - 4, s * 0.5);
      leaf(x + 3, 156, k % 2 ? -7 : 7, 146 - y, s * 0.3);
      stamp(heads[k], x + s - 40, y + dip - 40);
    }
    butterfly(40 + wave(f, 1) * 14, 74 + wave(f, 2) * 7, wave(f, 6), R("c84820 f07020 ff9c28 ffd048"), wave(f, 1, 1.57) > 0 ? 1 : -1);
    butterfly(112 + wave(f, 1, 3) * 16, 99 + wave(f, 2, 1.5) * 5, wave(f, 6, 2), R("5c50c0 8478e4 b0a4ff e0d8ff"), wave(f, 1, 4.6) > 0 ? 1 : -1);
    for (let i = 0; i < 8; i++) {
      const o = (f + i * 6) % 48, x = 14 + (hash(i, 31) * 132 + o * 2.75) % 136, y = 62 + hash(i, 33) * 50 + wave(f, 2, i) * 4 + o * 0.2;
      px(x, y, "#fff0f6"); px(x + 1, y, "#ffaccc");
    }
    framed("#e0f6ff", "#14482c");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_spring_flowers_hi;
},
function(){
const bg_japanese_shrine_hi = (() => {
  // 夕暮れの神社参道　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }
  // 背景用の角丸フレーム：外側を抜いて縁取りする
  const framed = (() => {
    const x0 = 11, y0 = 11, x1 = 152, y1 = 152, rr = 13;
    const inside = (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + rr - x, 0, x - (x1 - rr)), dy = Math.max(y0 + rr - y, 0, y - (y1 - rr));
      return dx * dx + dy * dy <= rr * rr + rr;
    };
    const clear = [], edge = [], lit = [], dim = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!inside(x, y)) {
          if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) edge.push(i);
          else clear.push(i);
        } else if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) edge.push(i);
        else if (!inside(x - 2, y) || !inside(x, y - 2)) lit.push(i);
        else if (!inside(x + 2, y) || !inside(x, y + 2)) dim.push(i);
      }
    }
    return (hi = "#b9c6ee", lo = "#3a2a56") => {
      const k = rgb(K), a = rgb(hi), b = rgb(lo);
      for (const i of clear) out[i] = 0;
      for (const i of edge) out[i] = k;
      for (const i of lit) out[i] = a;
      for (const i of dim) out[i] = b;
    };
  })();

  const SKY = R("1e1642 332058 4e2a6e 74367a 9e4676 c85e6c ec8460 ffb066 ffd488");
  const LEAF = R("120e28 1e1638 2a2246 38324e 4a4456");
  const RED = R("4c0c20 7c1626 ae2426 d83c28 f46434 ff9858");
  const STONE = R("231c36 352e4a 4a4460 645c74 827888 a29699 c2b4ac");
  const FIRE = R("c85018 f08020 ffb030 ffda58 fff4a8");

  const base = still(() => {
    rect(0, 0, N, N, (x, y) => tone(SKY, (y - 10) / 82 + (noise(x * 0.04, y * 0.2) - 0.5) * 0.1, x, y));
    for (let i = 0; i < 20; i++) px(30 + hash(i, 1) * 104, 13 + hash(i, 2) * 26, i % 3 ? "#b094d0" : "#fff0dc");
    // 遠い山と杉
    poly([[8, 82], [40, 66], [62, 76], [86, 62], [116, 78], [140, 68], [156, 76], [156, 104], [8, 104]], (x, y) =>
      tone(R("3a2458 4c2c62 66386a"), 0.7 - (y - 66) / 44 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.4, x, y));
    for (let i = 0; i < 24; i++) {
      const x = 14 + i * 6.1 + hash(i, 4) * 3, h = 12 + hash(i, 6) * 14, y = 94;
      poly([[x, y - h], [x + 5, y], [x - 5, y]], tone(R("1c1438 261c44 32264e"), hash(i, 8), 0, 0));
    }
    // 地面
    rect(0, 92, N, N - 92, (x, y) => tone(R("181430 221c3a 2e2844 3c3450"), 0.6 - (y - 92) / 160 + (noise(x * 0.3, y * 0.45) - 0.5) * 0.7, x, y));
    // 石段の参道
    let y = 94, h = 3, n = 0;
    while (y < 156) {
      const w0 = 11 + (y - 94) * 0.76, w1 = 11 + (y + h - 94) * 0.76, riser = Math.max(1, Math.round(h * 0.34));
      const tread = (x, Y) => {
        const cw = 9 + (Y - 94) * 0.24, g = (x - 82 + (n & 1) * cw * 0.5) / cw;
        if (g - Math.floor(g) < 1 / cw) return STONE[2];
        return tone(STONE, 0.62 + hash(Math.floor(g), n) * 0.2 + (noise(x * 0.5, Y * 0.6) - 0.5) * 0.35, x, Y);
      };
      poly([[82 - w0, y], [82 + w0, y], [82 + w1, y + h - riser], [82 - w1, y + h - riser]], tread);
      rect(82 - w0, y, w0 * 2, 1, STONE[5]);
      rect(82 - w1, y + h - riser, w1 * 2, riser, (x, Y) => tone(STONE, 0.2 + (noise(x * 0.4, Y) - 0.5) * 0.2, x, Y));
      y += h; h += 1; n++;
    }
    // 奥の社殿
    part(() => {
      rect(70, 78, 25, 17, grit(R("2c1430 441c34 5c2834"), 0.5, 0.3));
      rect(77, 82, 11, 13, "#ffb048"); rect(79, 84, 7, 11, "#ffe088");
      for (const x of [73, 91]) rect(x, 79, 2, 16, RED[2]);
      line(82, 83, 82, 94, "#8a4028");
      poly([[62, 80], [70, 72], [76, 68], [89, 68], [95, 72], [103, 80], [96, 79], [82, 77], [69, 79]], grit(R("181030 281c44 3c2c58"), 0.5, 0.4));
      line(76, 68, 89, 68, "#7c68a0"); line(63, 79, 72, 72, "#5c4c84");
    }, "#140a24");
  });

  function torii(half, top, foot, w) {
    return sprite(() => {
      const h = foot - top, beam = Math.max(2, Math.round(w * 0.85));
      for (const s of [-1, 1]) {
        const x = 82 + s * half * 0.72;
        poly([[x - w / 2 - s * 0.5, top + beam], [x + w / 2 - s * 0.5, top + beam], [x + w / 2 + s * 1.5, foot], [x - w / 2 + s * 1.5, foot]],
          (X, Y) => tone(RED, 0.66 - (X - x) / w * 0.75 + (noise(X * 0.8, Y * 0.1) - 0.5) * 0.18, X, Y));
        rect(x - w / 2 - 1 + s, foot - w, w + 3, w + 1, cyl(x - w / 2 - 1, x + w / 2 + 2, LEAF));
      }
      // 貫と額束
      const ny = top + beam + Math.round(h * 0.13);
      rect(82 - half * 0.86, ny, half * 1.72, Math.max(2, Math.round(w * 0.6)), (X, Y) => tone(RED, 0.72 - (Y - ny) / w * 0.7, X, Y));
      rect(82 - w * 0.55, top + beam, w * 1.1, ny - top - beam, RED[2]);
      if (w > 7) { rect(82 - 4, top + beam + 1, 8, ny - top - beam - 1, "#221840"); rect(82 - 2, top + beam + 2, 4, ny - top - beam - 3, "#e8b84c"); }
      // 笠木（反り）
      const lift = x => Math.pow(Math.abs(x - 82) / half, 2.4) * w * 0.75;
      for (let x = Math.round(82 - half - w * 0.3); x <= 82 + half + w * 0.3; x++) {
        const y = Math.round(top - lift(x));
        rect(x, y, 1, beam, (X, Y) => tone(RED, 0.7 - (Y - y) / beam * 0.55, X, Y));
        rect(x, y - Math.max(1, Math.round(w * 0.38)), 1, Math.max(1, Math.round(w * 0.38)), (X, Y) => tone(LEAF, Y === y - 1 ? 0.5 : 0.95, X, Y));
      }
    }, "#180820");
  }
  const toriiFar = torii(15, 68, 100, 3), toriiMid = torii(27, 52, 115, 5), toriiNear = torii(57, 27, 150, 9);

  // 石灯籠。(x, foot) が足元、s が大きさ
  function lanternBody(x, foot, s) {
    const P = (dx, dy) => [x + dx * s, foot - dy * s];
    return sprite(() => {
      const st = cyl(x - 8 * s, x + 8 * s, STONE, 0.5);
      poly([P(-7, 0), P(7, 0), P(5, 3), P(-5, 3)], st);
      poly([P(-2.6, 3), P(2.6, 3), P(2.2, 12), P(-2.2, 12)], st);
      poly([P(-6, 12), P(6, 12), P(5, 15), P(-5, 15)], st);
      poly([P(-4.6, 15), P(4.6, 15), P(4.6, 23), P(-4.6, 23)], st);
      poly([P(-9, 23), P(-5, 25.5), P(0, 28), P(5, 25.5), P(9, 23)], st);
      line(...P(-8, 23.4), ...P(8, 23.4), STONE[2]);
      line(...P(-6, 25.5), ...P(0, 28), STONE[6]);
      ell(x, foot - 29.5 * s, 1.8 * s, 2 * s, st);
      line(...P(-5, 15), ...P(5, 15), STONE[6]);
      for (let i = 0; i < 18; i++) px(x + (hash(i, x) - 0.5) * 9 * s, foot - hash(x, i) * 14 * s, i % 3 ? "#4c5c48" : "#6c7c50");
    }, "#140c22");
  }
  const lamps = [[66, 100, 0.48], [98, 100, 0.48], [52, 118, 0.74], [112, 118, 0.74], [27, 149, 1.15], [137, 149, 1.15]]
    .map(([x, y, s], i) => ({ x, y, s, i, body: lanternBody(x, y, s) }));

  function tree(list) {
    return sprite(() => {
      for (const [x, y, r] of list) {
        ell(x, y, r, r * 0.85, (X, Y) => tone(LEAF, 0.4 - (X - x) / r * 0.15 - (Y - y) / r * 0.25 + (noise(X * 0.5, Y * 0.5) - 0.5) * 0.9, X, Y));
        for (let i = 0; i < r * 3.4; i++) {
          const a = hash(i, x) * 6.283, d = r * (0.72 + hash(x, i) * 0.35);
          ell(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, 1.8, 1.2, LEAF[Math.sin(a) < -0.3 ? 4 : 1 + i % 2]);
        }
      }
    }, null);
  }
  const treeL = tree([[12, 20, 17], [26, 34, 11], [10, 46, 14], [17, 66, 12], [8, 84, 13], [18, 96, 9], [31, 17, 10]]);
  const treeR = tree([[152, 20, 17], [138, 34, 11], [154, 46, 14], [147, 66, 12], [156, 84, 13], [146, 96, 9], [133, 17, 10]]);

  function render(f) {
    out.set(base);
    T = out;
    stamp(toriiFar);
    const flick = i => 0.5 + 0.3 * wave(f, 5, i * 2.1) + 0.2 * wave(f, 9, i);
    const lantern = l => {
      const { x, y, s, i } = l, k = flick(i), cy = y - 19 * s, rr = (11 + k * 3) * s;
      ell(x, cy, rr, rr * 0.9, (X, Y) => {
        const d = Math.hypot(X - x, Y - cy) / rr;
        return (d < 0.7 ? (X + Y) % 2 === 0 : (X + Y * 2) % 4 === 0) ? rgb(d < 0.7 ? "#e8904c" : "#a85860") : 0;
      });
      ell(x, y + 1, 12 * s, 2.6 * s, (X, Y) => (X + Y) % 2 ? 0 : rgb("#b87858"));
      stamp(l.body);
      rect(x - 3 * s, cy - 2.6 * s, 6 * s, 6 * s, tone(FIRE, 0.45 + k * 0.4, 0, 0));
      ell(x + wave(f, 7, i) * 0.6 * s, cy + 0.5 * s, 1.5 * s, (1.6 + k) * s, FIRE[4]);
      line(x, cy - 2.6 * s, x, cy + 3 * s, "#5a2c28");
    };
    lantern(lamps[0]); lantern(lamps[1]);
    stamp(toriiMid);
    lantern(lamps[2]); lantern(lamps[3]);
    stamp(treeL, wave(f, 2) * 1.2, wave(f, 1) * 0.7);
    stamp(treeR, wave(f, 2, 2.5) * 1.2, wave(f, 1, 2) * 0.7);
    stamp(toriiNear);
    // しめ縄と紙垂
    const rope = x => 50 + (1 - Math.pow((x - 82) / 40, 2)) * 7;
    part(() => {
      for (let x = 43; x <= 121; x++) {
        const y = rope(x), th = 2 + (1 - Math.abs(x - 82) / 40) * 2.4;
        rect(x, y - th / 2, 1, Math.round(th) + 1, (X, Y) => tone(R("6c4420 9c7030 cca04c ecc870 fce8a0"), ((X + Y * 2) % 6 < 2 ? 0.3 : 0.78) - (Y - y) * 0.06, X, Y));
      }
    }, "#2c1620");
    for (const [i, x] of [54, 72, 92, 110].entries()) {
      const s = wave(f, 2, i * 1.3) * 2, y = Math.round(rope(x)) + 2;
      part(() => {
        poly([[x - 1, y], [x + 3, y], [x + 1 + s * 0.3, y + 5], [x + 4 + s * 0.6, y + 5], [x + 2 + s, y + 11], [x - 1 + s, y + 10], [x + s * 0.7, y + 7], [x - 3 + s * 0.6, y + 7], [x - 2 + s * 0.3, y + 3]],
          (X, Y) => rgb(X < x + s * 0.4 ? "#fff8ec" : "#cdc0d8"));
      }, "#4a3460");
    }
    lantern(lamps[4]); lantern(lamps[5]);
    // 落ち葉と蛍
    for (let i = 0; i < 8; i++) {
      const o = (f + i * 6) % 48, x = 30 + hash(i, 21) * 100 + wave(f, 2, i) * 6, y = 40 + hash(i, 23) * 40 + o * 1.5;
      if (y > 147) continue;
      const flip = (f + i * 3) % 12 < 6;
      px(x, y, "#ff8840"); px(x + 1, y, "#e04c30"); px(x + (flip ? 1 : 0), y + 1, "#b82c30"); px(x - (flip ? 0 : 1), y, "#ffb050");
    }
    for (let i = 0; i < 7; i++) {
      const x = 22 + hash(i, 31) * 120 + wave(f, 1, i * 2) * 5, y = 60 + hash(i, 33) * 62 + wave(f, 1, i * 3) * 4, s = pulse(f, (i * 13) % 48, 24);
      if (s > 0.7) spark(x, y, 2, "#fffce0", "#d8e860");
      else if (s > 0.2) px(x, y, "#e4f070");
    }
    framed("#d890a0", "#100a24");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_japanese_shrine_hi;
}
]);
