window.pixelBatch("8341-mono",[
function(){
const meteorite_iron_katana_mono = (() => {
  // 隕鉄の日本刀　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  const K = Math.SQRT1_2;
  // u は柄尻から切先へ、v は峰側が負
  const P = (u, v) => [21 + (u * 0.9 + v) * K, 135 + (-u * 0.9 + v) * K];
  const Q = a => a.map(q => P(q[0], q[1]));
  const curve = u => -9 * Math.pow(clamp((u - 62) / 110), 2) + 0;
  function blade() {
    const top = [], bot = [];
    for (let u = 62; u <= 160; u += 7) { top.push([u, -9 + curve(u)]); bot.push([u, 9 + curve(u)]); }
    const pts = top.concat([[168, -9 + curve(168)], [176, -10 + curve(176)], [167, curve(167) + 5]], bot.reverse());
    poly(Q(pts), "K", 2);
    // 鍛えの結晶模様
    const inner = (u, v) => u > 66 && u < 162 && v - curve(u) > -5 && v - curve(u) < 4;
    for (let i = 0; i < 90; i++) {
      const u = 66 + hash(i, 3) * 96, v = curve(u) - 5 + hash(i, 9) * 9;
      const d = i % 3 === 0 ? [1, 0] : i % 3 === 1 ? [0.5, 0.87] : [0.5, -0.87];
      const L = 2 + hash(i, 17) * 5;
      const u1 = u + d[0] * L, v1 = v + d[1] * L;
      if (inner(u, v) && inner(u1, v1)) path(Q([[u, v], [u1, v1]]), i % 5 === 0 ? 0.4 : "W", 1);
    }
    // 刃文と峰
    const edge = [], mune = [];
    for (let u = 63; u <= 166; u += 4) edge.push([u, 6.5 + curve(u) + Math.sin(u * 0.45) * 1.2 - (u > 156 ? (u - 156) * 0.5 : 0)]);
    for (let u = 63; u <= 170; u += 6) mune.push([u, -7 + curve(u)]);
    path(Q(edge), "W", 3);
    path(Q(mune), "W", 1);
  }
  function hilt() {
    poly(Q([[4, -8], [50, -8], [50, 8], [4, 8]]), (x, y) => {
      const u = (x - 21) * K - (y - 135) * K, v = (x - 21) * K + (y - 135) * K;
      const a = (((u + v) % 11) + 11) % 11, b = (((u - v) % 11) + 11) % 11;
      if (a < 3 || b < 3) return v > 3 ? 0.8 : v < -3 ? 0.3 : 0.55;
      return "K";
    }, 2);
    for (const u of [12, 23, 34, 45]) {
      const c = P(u, 0);
      poly([[c[0] - 2, c[1]], [c[0], c[1] - 2], [c[0] + 2, c[1]], [c[0], c[1] + 2]], "W", 0);
    }
    poly(Q([[-3, -8], [5, -9], [5, 9], [-3, 8], [-6, 0]]), grad(10, 135, 22, 148, 0, 0.7), 2);
    poly(Q([[49, -9], [55, -9], [55, 9], [49, 9]]), 0.35, 2);
    // 星形の鍔
    const c = P(60, 0);
    ell(c[0], c[1], 19, 19, sph(c[0], c[1], 19, 19, -0.1, 0.85), 3);
    path(arcPts(c[0], c[1], 15, 15, 0, TAU, 30), "K", 1.5);
    const star = [];
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 - TAU / 4, r = i % 2 ? 4.5 : i % 4 === 0 ? 14 : 9;
      star.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]);
    }
    poly(star, "W", 1);
    ell(c[0], c[1], 3, 3, "K", 0);
    poly(Q([[70, -10], [78, -10 + curve(78)], [78, 9], [70, 10]]), cylX(62, 80, 0, 0.7), 2);
  }
  function scene(t) {
    bake("blade", blade);
    bake("hilt", hilt);
    // 峰を走る星光
    const q = (t % 36) / 36;
    if (t < 36) {
      const u = 80 + q * 92;
      const tail = [];
      for (let k = 0; k <= 4; k++) { const uu = Math.max(78, u - 22 + k * 5.5); tail.push(P(uu, -8 + curve(uu))); }
      path(tail, "W", 3, 1);
      const p = P(u, -8 + curve(u));
      spark(p[0], p[1], 4 + 7 * Math.sin(Math.PI * q));
    }
    [[36, 48], [58, 28], [120, 98], [138, 66], [100, 124]].forEach((p, i) => {
      const s = pulse((t + i * 10) % 48, 0, 5, 7, 14);
      spark(p[0], p[1], 6 * s);
    });
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meteorite_iron_katana_mono;
},
function(){
const angel_trumpet_bloom_mono = (() => {
  // 黄金のラッパ花が垂れる木立花　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function leafAt(x, y, a, len, w, dark) {
    const P = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
    poly([P(0, 0), P(len * 0.25, -w * 0.8), P(len * 0.55, -w), P(len * 0.8, -w * 0.6), P(len, 0), P(len * 0.75, w * 0.7), P(len * 0.45, w), P(len * 0.2, w * 0.7)],
      dark ? 0.82 : 0.55, 2);
    path([P(2, 0), P(len - 3, 0)], "W", 1.5);
    for (let i = 1; i <= 3; i++) {
      const u = len * i / 4.4;
      path([P(u, 0), P(u + len * 0.16, -w * 0.65)], "W", 1);
      path([P(u, 0), P(u + len * 0.16, w * 0.65)], "W", 1);
    }
  }
  function canopy() {
    path([[18, 28], [44, 20], [78, 15], [110, 18], [138, 29]], "K", 7);
    path([[19, 27], [44, 19], [78, 14], [110, 17], [137, 28]], 0.3, 2);
    leafAt(40, 23, 2.75, 26, 10, true);
    leafAt(46, 20, -2.6, 30, 9, false);
    leafAt(114, 20, -0.5, 28, 9, true);
    leafAt(116, 22, 0.55, 27, 10, false);
    leafAt(76, 14, 2.1, 30, 11, true);
    leafAt(80, 14, 0.9, 32, 11, false);
    leafAt(70, 14, -2.75, 28, 8, true);
    leafAt(84, 14, -0.35, 27, 8, false);
  }
  function flower(px, py, a, len) {
    const R = p => rot(p.map(q => [px + q[0] * 0.9, py + q[1]]), px, py, a);
    path(R([[0, -2], [0, 12]]), "K", 7);
    path(R([[0, -2], [0, 12]]), 0.4, 3);
    // 花筒とひらいた口
    poly(R([[-6, 28], [6, 28], [8, 50], [13, len - 24], [23, len - 12], [32, len - 4], [30, len + 1], [20, len - 3], [13, len + 8], [7, len + 4], [0, len + 14], [-7, len + 4], [-13, len + 8], [-20, len - 3], [-30, len + 1], [-32, len - 4], [-23, len - 12], [-13, len - 24], [-8, 50]]),
      (x, y) => clamp(Math.abs(x - px + (y - py) * a + 6) / 46 - 0.1 + (y - py > len - 8 ? 0.16 : 0)), 3);
    for (const s of [-1, 0, 1]) {
      path(R([[s * 3, 30], [s * 5, 50], [s * 11, len - 14], [s * 16, len - 2]]), "K", 1);
      path(R([[s * 3 + 1, 34], [s * 5 + 2, 50], [s * 10 + 3, len - 16]]), 0.5, 1);
    }
    path(R([[-28, len - 3], [-16, len - 7], [-8, len - 1], [0, len - 5], [8, len - 1], [16, len - 7], [28, len - 3]]), "K", 1.5);
    for (const s of [-1, 1]) path(R([[s * 30, len - 1], [s * 34, len - 7], [s * 30, len - 10]]), "K", 2);
    // がく
    poly(R([[-6, 9], [6, 9], [8, 22], [9, 36], [4, 30], [1, 38], [-3, 30], [-9, 35], [-8, 22]]), cylX(px - 9, px + 9, 0.3, 0.95), 2);
    path(R([[-3, 13], [-4, 27]]), "W", 1.5);
    // しべ
    path(R([[0, len - 2], [1, len + 16]]), "K", 1.5);
    const e = R([[1, len + 17]])[0];
    ell(e[0], e[1], 2, 2.5, "W", 1.5);
  }
  function scene(t) {
    at(0, 5, () => bake("canopy", canopy));
    flower(49, 35, 0.08 * wave(t, 48), 76);
    flower(106, 34, 0.08 * wave(t, 48, -1.1), 84);
    // 夜風と花粉
    for (let i = 0; i < 4; i++) {
      const q = (t + i * 12) % 48;
      const x = 20 + i * 36 + Math.sin(q * 0.25 + i) * 4, y = 116 + q * 0.6;
      if (y < 138 && q < 36) bead(x, y, q % 8 < 4 ? 1 : 0.5, 1.2);
    }
    spark(77, 70, 7 * pulse(t, 10, 15, 18, 24));
    spark(138, 76, 5 * pulse(t, 30, 34, 37, 44));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return angel_trumpet_bloom_mono;
},
function(){
const mon_brass_keyhole_mimic_mono = (() => {
  // 鍵穴の妖怪　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function plate() {
    const half = [[78, 10], [90, 14], [94, 23], [108, 20], [120, 28], [118, 42], [128, 54], [126, 70], [116, 78], [128, 92], [126, 108], [112, 118], [110, 130], [95, 132], [88, 142], [78, 147]];
    const outer = half.concat(half.slice(1, -1).reverse().map(q => [156 - q[0], q[1]])).map(q => [q[0], 78 + (q[1] - 78) * 0.95]);
    poly(outer, grad(36, 20, 124, 140, -0.05, 0.75), 3);
    const inner = outer.map(q => [78 + (q[0] - 78) * 0.83, 79 + (q[1] - 79) * 0.86]);
    poly(inner, grad(40, 24, 118, 134, 0.05, 0.4), 2);
    path(inner.concat([inner[0]]).slice(20), "W", 1);
    // 唐草の彫り
    for (const s of [-1, 1]) {
      const M = p => p.map(q => [78 + s * q[0], q[1]]);
      path(M([[14, 24], [24, 26], [32, 34], [30, 42], [24, 42], [23, 36], [28, 36]]), "K", 1.5);
      path(M([[36, 56], [40, 68], [34, 78], [39, 90], [38, 104], [30, 108], [26, 102], [31, 99]]), "K", 1.5);
      path(M([[12, 128], [20, 122], [30, 120], [33, 112]]), "K", 1.5);
      for (const q of [[36, 42], [44, 96], [22, 118]]) {
        const x = 78 + s * q[0];
        ell(x, q[1], 4, 4, sph(x, q[1], 4, 4, -0.2, 0.8), 2);
        line(x - 2, q[1], x + 2, q[1], "K", 1);
      }
    }
    ell(78, 24, 4, 4, sph(78, 24, 4, 4, -0.2, 0.8), 2);
    ell(78, 135, 4, 4, sph(78, 135, 4, 4, -0.2, 0.8), 2);
    // 鍵穴
    const hole = arcPts(78, 66, 29, 29, TAU * 0.34, TAU * 1.16, 30).concat([[97, 122], [59, 122]]);
    poly(hole.map(q => [78 + (q[0] - 78) * 1.14, 78 + (q[1] - 78) * 1.1]), cylX(44, 112, 0, 0.7), 2);
    poly(hole, "K", 2);
  }
  function eyeball(x, y, s, lx, ly, shut) {
    if (shut) { path([[x - 9, y], [x, y + 3], [x + 9, y]], "W", 2); return; }
    poly([[x - 10, y - 4 * 1 + (s < 0 ? -3 : 2)], [x - 3, y - 7], [x + 3, y - 7], [x + 10, y - 4 + (s > 0 ? -3 : 2)], [x + 9, y + 4], [x + 4, y + 8], [x - 4, y + 8], [x - 9, y + 4]], "W", 1);
    ell(x + lx, y + 1 + ly, 4, 5, "K", 0);
    dot(x + lx - 2, y - 1 + ly, "W"); dot(x + lx - 1, y - 1 + ly, "W"); dot(x + lx - 2, y + ly, "W");
  }
  function scene(t) {
    bake("plate", plate);
    const lx = t < 8 ? 0 : t < 18 ? -3 : t < 30 ? 3 : t < 38 ? 0 : 0, ly = t >= 30 && t < 38 ? 2 : 0;
    const shut = t >= 40 && t < 43;
    eyeball(65, 62, -1, lx, ly, shut);
    eyeball(91, 62, 1, lx, ly, shut);
    // にやりとした口と舌
    const out = Math.round(5 * pulse(t, 14, 20, 28, 34));
    path([[63, 85], [70, 91], [78, 92], [86, 91], [93, 85]], "W", 2);
    for (const x of [68, 84]) poly([[x, 89], [x + 6, 90], [x + 3, 95]], "W", 0);
    poly([[72, 93], [84, 93], [84, 101 + out], [81, 106 + out], [75, 106 + out], [72, 101 + out]], 0.45, 1);
    path([[78, 94], [78, 102 + out]], "K", 1);
    // 揺れる鍵蓋
    const k = pulse(t, 32, 37, 37, 39) - 0.25 * pulse(t, 39, 41, 41, 44);
    const a = 0.5 - k * 0.85 + 0.06 * wave(t, 24);
    const piv = [111, 32];
    const arm = rot([[111, 32], [111, 60]], piv[0], piv[1], -a);
    path(arm, "K", 10);
    path(arm, 0.3, 5);
    const c = rot([[111, 62]], piv[0], piv[1], -a)[0];
    ell(c[0], c[1], 14, 16, sph(c[0], c[1], 14, 16, -0.15, 0.85), 3);
    ell(c[0], c[1], 9, 11, grad(c[0] - 9, c[1] - 11, c[0] + 9, c[1] + 11, 0.6, 0.1), 1);
    ell(c[0], c[1], 3, 3, "W", 2);
    ell(piv[0], piv[1], 5, 5, "W", 2);
    line(piv[0] - 3, piv[1], piv[0] + 3, piv[1], "K", 1.5);
    if (t >= 37 && t < 42) {
      for (const q of [[126, 58], [128, 68], [125, 79]]) path([[q[0], q[1]], [q[0] + 8, q[1] + (q[1] - 68) * 0.5]], "K", 2.5, 1);
    }
    spark(49, 36, 8 * pulse(t, 4, 9, 12, 19));
    spark(60, 130, 6 * pulse(t, 22, 26, 29, 36));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_brass_keyhole_mimic_mono;
},
function(){
const dental_rubber_dam_frame_mono = (() => {
  // 青いラバーダム枠　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  const U = [[31, 24], [30, 58], [31, 86], [36, 108], [46, 125], [61, 135], [78, 138], [95, 135], [110, 125], [120, 108], [125, 86], [126, 58], [125, 24]];
  function frame() {
    path(U, "K", 16);
    path(U, "W", 10);
    path(U.map((q, i) => [q[0] + (i < 6 ? 2 : i > 6 ? 2 : 0), q[1] + (i > 3 && i < 9 ? 2 : 0)]), 0.55, 3);
    for (const x of [31, 125]) {
      ell(x, 19, 8, 8, sph(x, 19, 8, 8, -0.2, 0.85), 3);
      rrect(x - 8, 26, 16, 6, 2, cylX(x - 8, x + 8, 0, 0.7), 2);
    }
    // ゴムを掛ける小突起
    for (const i of [2, 4, 8, 10]) {
      const q = U[i], s = q[0] < 78 ? -1 : 1;
      ell(q[0] + s * 9, q[1] + 2, 3, 3, "W", 2);
    }
  }
  function scene(t) {
    bake("frame", frame);
    const f = Math.round(5 * wave(t, 48)), f2 = 2.5 * wave(t, 24, 1);
    const top = [];
    for (let i = 0; i <= 12; i++) {
      const x = 37 + i * 82 / 12;
      top.push([x, 36 + Math.sin(i / 12 * Math.PI) * (9 + f)]);
    }
    const sheet = top.concat([[119, 60], [118.5 - f2, 86], [113, 108], [105, 122], [92, 131], [78, 133], [64, 131], [51, 122], [43, 108], [38 + f2, 86], [37, 60]]);
    poly(sheet, (x, y) => {
      const d = Math.hypot(x - 78, (y - 84) * 0.9);
      const rip = Math.sin(d * 0.2 - t * TAU / 24);
      return clamp(0.2 + (x - 40) * 0.003 + (y - 40) * 0.0028 + rip * 0.09);
    }, 2);
    path(top.map(q => [q[0], q[1] + 4]), "W", 2);
    // 張りのしわ
    for (const s of [-1, 1]) {
      const M = p => p.map(q => [78 + s * q[0], q[1]]);
      path(M([[37, 44], [30, 56], [22, 66 + f * 0.6]]), "K", 1.5);
      path(M([[34, 46], [28, 56], [21, 64 + f * 0.6]]), "W", 1);
      path(M([[34, 113], [27, 104], [20, 98]]), "K", 1.5);
    }
    path([[46, 62], [44, 76], [46, 92]], "W", 3);
    // 中央の穴と歯
    const cy = 86 + Math.round(f * 0.6);
    ell(78, cy, 24, 23, "K", 0);
    ell(78, cy, 22, 21, cylX(54, 102, 0, 0.5), 0);
    ell(78, cy, 18, 17, "K", 0);
    const tooth = [[65, cy - 9], [70, cy - 13], [75, cy - 9], [78, cy - 9], [82, cy - 9], [87, cy - 13], [92, cy - 8], [93, cy], [89, cy + 9], [83, cy + 13], [78, cy + 11], [73, cy + 13], [67, cy + 9], [63, cy]];
    poly(tooth, sph(73, cy - 4, 22, 20, -0.25, 0.5), 1);
    path([[70, cy - 3], [75, cy], [78, cy - 3], [83, cy + 1], [87, cy - 3]], "K", 1);
    path([[78, cy - 3], [78, cy + 5]], "K", 1);
    // 金属の留め具
    for (const s of [-1, 1]) {
      path([[78 + s * 14, cy - 11], [78 + s * 27, cy - 9], [78 + s * 27, cy + 9], [78 + s * 14, cy + 11]], "W", 4, 1.5);
      ell(78 + s * 27, cy, 3, 3, "K", 0);
      dot(78 + s * 27 - 1, cy - 1, "W");
    }
    // 枠を走る光
    const k = (t % 48) / 48 * (U.length - 1), i = Math.floor(k), r = k - i;
    const a = U[i], b = U[Math.min(U.length - 1, i + 1)];
    spark(a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r, 4 + 3 * Math.sin(Math.PI * t / 48));
    spark(101, 62 + f, 6 * pulse(t, 12, 16, 19, 25));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dental_rubber_dam_frame_mono;
},
function(){
const electric_butter_warmer_dish_mono = (() => {
  // 電動バター皿　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function base() {
    // 台座
    poly([[18, 108], [138, 108], [134, 132], [126, 141], [30, 141], [22, 132]], cylX(18, 138, 0, 0.7), 3);
    ell(78, 108, 60, 12, grad(20, 100, 136, 118, 0, 0.35), 2);
    ell(78, 107, 50, 9, 0.5, 1);
    for (const x of [34, 122]) rrect(x - 7, 141, 14, 4, 1, "K", 1);
    line(26, 129, 130, 129, "K", 1.5);
    rrect(62, 122, 32, 12, 4, "K", 2);
  }
  function butter() {
    poly([[46, 76], [62, 66], [112, 66], [96, 76]], 0.06, 2);
    poly([[46, 76], [96, 76], [96, 107], [46, 107]], grad(46, 76, 96, 107, 0.1, 0.3), 2);
    poly([[96, 76], [112, 66], [112, 97], [96, 107]], 0.55, 2);
    path([[48, 78], [94, 78]], "W", 2);
    path([[62, 71], [78, 70], [90, 72]], "K", 1);
    path([[53, 84], [53, 100]], "W", 3);
    path([[61, 100], [70, 98], [76, 101]], "K", 1);
  }
  function scene(t) {
    bake("base", base);
    bake("butter", butter);
    const glide = (t % 48) - 6;
    if (glide >= 0 && glide < 22) {
      const x = 50 + glide * 2.2;
      path([[Math.min(94, x + 8), 80], [Math.min(94, Math.max(48, x - 6)), 105]], "W", 3, 1);
    }
    // ドーム蓋
    const dome = [[24, 106], [24, 76]].concat(arcPts(78, 76, 54, 44, Math.PI, TAU, 30), [[132, 106]]);
    path(dome, "K", 4.5);
    path(arcPts(78, 76, 51, 41, Math.PI, TAU, 30), "W", 1);
    path([[30, 96], [30, 72], [36, 57], [47, 46], [60, 40]], "K", 6);
    path([[30, 96], [30, 72], [36, 57], [47, 46], [60, 40]], "W", 3.5);
    path([[37, 92], [37, 80]], "K", 2);
    path([[126, 96], [126, 76], [120, 62]], "K", 1.5);
    path(arcPts(78, 106, 54, 9, 0, Math.PI, 30), "K", 3);
    rrect(70, 27, 16, 7, 2, cylX(70, 86, 0, 0.75), 2);
    ell(78, 19, 10, 9, sph(78, 19, 10, 9, -0.2, 0.9), 3);
    // 温もりランプ
    const lit = 0.5 + 0.5 * wave(t, 24);
    const r = 3 + Math.round(lit * 2);
    ell(78, 128, r + 2, r, 0.5, 0);
    ell(78, 128, r, r - 1, "W", 0);
    for (const s of [-1, 1]) {
      if (lit > 0.35) line(78 + s * 10, 128, 78 + s * (10 + lit * 4), 128, "W", 1);
      if (lit > 0.6) { line(78 + s * 9, 125, 78 + s * 12, 123, "W", 1); line(78 + s * 9, 131, 78 + s * 12, 133, "W", 1); }
      // 立ちのぼる温かさ
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 12) % 24) / 24;
        const y = 72 - q * 28 + j * 4, x = 78 + s * (62 + Math.sin(q * 4) * 1);
        path([[x, y + 12], [x + s * 4, y + 8], [x, y + 4], [x + s * 3, y]], "K", q < 0.75 ? 3 : 1.5);
      }
    }
    spark(104, 48, 7 * pulse(t, 20, 25, 28, 35));
    spark(98, 68, 5 * pulse(t, 36, 40, 42, 47));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_butter_warmer_dish_mono;
},
function(){
const brass_drawer_label_frames_mono = (() => {
  // 真鍮の見出し枠　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function holder(x, y) {
    const w = 100, h = 36;
    rrect(x, y, w, h, 7, grad(x, y, x + w * 0.5, y + h * 1.4, 0, 0.8), 3);
    path([[x + 3, y + h - 8], [x + 3, y + 6], [x + 7, y + 3], [x + w - 10, y + 3]], "W", 2);
    path([[x + 6, y + h - 4], [x + w - 7, y + h - 4], [x + w - 4, y + h - 8], [x + w - 4, y + 8]], "K", 1.5);
    // 紙札の窓
    rrect(x + 22, y + 7, 56, 22, 3, cylX(x + 22, x + 78, 0.15, 0.7), 2);
    rrect(x + 26, y + 11, 48, 14, 1, "W", 2);
    line(x + 27, y + 12, x + 73, y + 12, 0.3, 1);
    for (let k = x + 31; k < x + 69; k += 5) line(k, y + 20, k + 1, y + 20, "K", 1);
    // 丸鋲
    for (const cx of [x + 11, x + w - 11]) {
      ell(cx, y + h / 2, 7, 7, sph(cx, y + h / 2, 7, 7, -0.25, 0.9), 3);
      line(cx - 3, y + h / 2 + 3, cx + 3, y + h / 2 - 3, "K", 2);
      dot(cx - 3, y + h / 2 - 3, "W"); dot(cx - 2, y + h / 2 - 4, "W");
    }
  }
  function scene(t) {
    const pos = [[11, 17], [35, 61], [17, 105]];
    pos.forEach((p, i) => {
      const u = t - i * 14;
      const lift = Math.round(4 * pulse(u, 0, 5, 9, 14));
      at(0, -lift, () => {
        bake("h" + i, () => holder(p[0], p[1]));
        if (u >= 0 && u < 14) {
          const x = p[0] + 2 + u * 7.4;
          for (let k = 0; k < 36; k++) {
            const xx = Math.round(x + (36 - k) * 0.45 - 8), yy = p[1] + k;
            if (xx < p[0] + 3 || xx > p[0] + 96) continue;
            for (let d = 0; d < 7; d++) if (d < 4 || d === 6) put(xx + d + OX, yy + OY, 2);
            put(xx - 1 + OX, yy + OY, 1); put(xx + 4 + OX, yy + OY, 1);
          }
        }
        spark(p[0] + 94, p[1] + 3, 8 * pulse(u, 7, 10, 12, 18));
        spark(p[0] + 26, p[1] + 9, 5 * pulse(u, 2, 5, 7, 11));
      });
    });
    spark(134, 130, 7 * pulse(t, 20, 25, 28, 34));
    spark(22, 74, 6 * pulse(t, 36, 40, 43, 48));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_drawer_label_frames_mono;
},
function(){
const glass_curio_pedestal_mono = (() => {
  // 硝子ドームの展示台　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function stand() {
    // 天板
    rrect(34, 92, 88, 9, 3, cylY(92, 101, 0, 0.6), 3);
    ell(78, 92, 44, 7, grad(36, 88, 120, 96, 0.05, 0.45), 2);
    rrect(48, 101, 60, 6, 2, cylX(48, 108, 0.2, 1), 2);
    // 彫りのある丸柱
    const wood = cylX(56, 100, 0.1, 0.95);
    poly([[64, 107], [92, 107], [88, 112], [96, 122], [94, 130], [62, 130], [60, 122], [68, 112]], wood, 3);
    for (let i = -2; i <= 2; i++) path([[78 + i * 5, 113], [78 + i * 7, 129]], "K", 2);
    path([[67, 115], [64, 122], [66, 128]], "W", 2);
    poly([[78, 115], [83, 121], [78, 127], [73, 121]], "W", 2);
    ell(78, 121, 2, 2, "K", 0);
    // 台座の段
    rrect(52, 129, 52, 6, 2, cylX(52, 104, 0, 0.8), 3);
    rrect(40, 135, 76, 8, 3, cylX(40, 116, 0.25, 0.95), 3);
    line(44, 137, 112, 137, "W", 1.5);
    line(56, 131, 100, 131, "W", 1.5);
  }
  function scene(t) {
    bake("stand", stand);
    const dome = [[42, 90], [42, 48]].concat(arcPts(78, 48, 36, 27, Math.PI, TAU, 26), [[114, 90]]);
    path(dome, "K", 4.5);
    path(arcPts(78, 48, 33, 24, Math.PI, TAU, 26), "W", 1);
    path([[48, 82], [48, 48], [53, 36], [62, 28]], "K", 5);
    path([[48, 82], [48, 48], [53, 36], [62, 28]], "W", 3);
    path([[108, 82], [108, 50], [104, 38]], "K", 1.5);
    path([[103, 82], [103, 70]], "K", 1);
    path(arcPts(78, 90, 36, 5, 0, Math.PI, 20), "K", 2.5);
    rrect(73, 17, 10, 5, 1, cylX(73, 83, 0, 0.7), 2);
    ell(78, 14, 5, 4, sph(78, 14, 5, 4, -0.2, 0.9), 2);
    // 回転する金の星
    const th = t / 48 * TAU, w = Math.cos(th);
    const cy = 54 + Math.round(2 * wave(t, 24));
    const sx = Math.max(0.16, Math.abs(w));
    const pts = [], ridge = [];
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - TAU / 4, r = i % 2 ? 10 : 23;
      pts.push([78 + Math.cos(a) * r * sx, cy + Math.sin(a) * r]);
    }
    const side = Math.sin(th) >= 0 ? 1 : -1;
    if (sx < 0.95) poly(pts.map(q => [q[0] + side * 4 * (1 - sx), q[1] + 1]), 0.85, 2);
    poly(pts, sph(78, cy - 3, 30, 30, -0.1, 0.75), 3);
    for (let i = 0; i < 10; i += 2) {
      poly([[78, cy], pts[i], pts[i + 1]], 0.55, -1);
      path([[78, cy], pts[i]], "K", 1);
    }
    if (sx > 0.5) path([[pts[9][0] + 1, pts[9][1] + 2], [78 - 1, cy - 4]], "W", 2);
    // 星を支える細い柱
    line(78, cy + 20, 78, 88, "K", 3);
    ell(78, 88, 9, 3, "W", 2);
    [[60, 38, 0], [95, 44, 12], [62, 72, 24], [96, 70, 36]].forEach(q => {
      const s = pulse((t + q[2]) % 48, 0, 5, 7, 13);
      spark(q[0], q[1], 6 * s);
    });
    spark(122, 30, 7 * pulse(t, 18, 23, 26, 33));
    spark(30, 72, 5 * pulse(t, 38, 41, 43, 48));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_curio_pedestal_mono;
},
function(){
const automatic_card_shuffler_mono = (() => {
  // 電動カードシャッフル機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function machine() {
    const wood = (x, y) => (Math.sin(y * 1.1 + Math.sin(x * 0.11) * 2) > 0.55 ? "K" : 0.45);
    poly([[18, 90], [34, 80], [122, 80], [138, 90]], 0.3, 3);
    rrect(14, 90, 128, 46, 5, wood, 3);
    line(18, 93, 138, 93, "W", 2);
    rrect(16, 130, 124, 9, 3, "K", 2);
    line(22, 133, 134, 133, 0.4, 1);
    for (const x of [28, 128]) rrect(x - 8, 139, 16, 5, 2, 0.8, 2);
    // 中央の受け口
    rrect(50, 84, 56, 44, 3, cylX(50, 106, 0.6, 1), 2);
    rrect(55, 88, 46, 36, 2, "K", 2);
    path([[56, 89], [99, 89]], "W", 1);
    // つまみとボタン
    ell(32, 112, 10, 10, sph(32, 112, 10, 10, -0.2, 0.85), 3);
    line(32, 112, 37, 106, "K", 2.5);
    ell(124, 112, 9, 9, "K", 1);
    ell(124, 111, 6, 6, "W", 1);
  }
  function card(cx, cy, a, th) {
    const p = rot([[cx - 17, cy - 3], [cx + 17, cy - 3], [cx + 17, cy + 3], [cx - 17, cy + 3]], cx, cy, a);
    poly(p, "W", 2);
    const q = rot([[cx - 13, cy], [cx + 13, cy]], cx, cy, a);
    path(q, th ? 0.6 : "K", 2);
  }
  function deck(s, lift) {
    const cx = 78 + s * 40, a = s * 0.3;
    // 厚みのある束と裏模様の天面
    for (let i = 4; i >= 0; i--) card(cx + s * i * 0.6, 78 - i * 5 - lift, a, i % 2);
    const top = rot([[cx - 17, 49], [cx + 17, 49], [cx + 17, 58], [cx - 17, 58]].map(q => [q[0] + s * 3, q[1] - lift]), cx + s * 3, 55 - lift, a);
    poly(top, "W", 2);
    const inr = rot([[cx - 13, 51], [cx + 13, 51], [cx + 13, 56], [cx - 13, 56]].map(q => [q[0] + s * 3, q[1] - lift]), cx + s * 3, 55 - lift, a);
    poly(inr, hatch(3, 1, 1, 2), 1);
  }
  function scene(t) {
    bake("machine", machine);
    deck(-1, t % 8 < 2 ? 2 : 0);
    deck(1, (t + 4) % 8 < 2 ? 2 : 0);
    // 中央に積もる札
    const n = 3 + Math.floor((t % 24) / 4);
    for (let i = 0; i < n; i++) {
      const y = 120 - i * 4, s = i % 2 ? 2 : -2;
      line(60 + s, y, 96 + s, y, "W", 2);
      line(68 + s, y + 1, 88 + s, y + 1, 0.5, 1);
    }
    // 左右から交互に飛ぶ札
    for (let j = 0; j < 4; j++) {
      const s = j % 2 ? 1 : -1;
      const q = ((t + j * 4) % 16) / 16;
      const x = 78 + s * (30 - 26 * q), y = 66 + q * q * 36 - Math.sin(q * Math.PI) * 14;
      card(x, y, s * (0.55 - q * 0.5) * -1, false);
      if (q > 0.15 && q < 0.6) path([[x + s * 12, y - 12], [x + s * 20, y - 14]], "K", 2);
    }
    if (t % 8 < 4) ell(124, 97, 3, 3, "W", 2); else ell(124, 97, 3, 3, "K", 1);
    spark(52, 22, 7 * pulse(t, 10, 14, 17, 23));
    spark(106, 24, 6 * pulse(t, 32, 36, 39, 45));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return automatic_card_shuffler_mono;
},
function(){
const canal_bridge_warning_bell_mono = (() => {
  // 運河の赤灯警報柱　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function post() {
    // 台座
    poly([[54, 124], [102, 124], [110, 136], [46, 136]], grad(46, 124, 110, 136, 0.15, 0.75), 3);
    // 白黒縞の支柱
    rrect(69, 56, 18, 70, 2, (x, y) => {
      const k = (((y + x * 0.8) % 18) + 18) % 18;
      return k < 9 ? (x > 82 ? 0.85 : "K") : (x > 82 ? 0.4 : "W");
    }, 3);
    rrect(64, 118, 28, 8, 2, cylX(64, 92, 0, 0.8), 2);
    // 腕木
    rrect(36, 70, 84, 9, 3, cylY(70, 79, 0, 0.7), 3);
    ell(78, 74, 7, 7, sph(78, 74, 7, 7, -0.2, 0.85), 2);
    rrect(66, 50, 24, 8, 2, cylX(66, 90, 0, 0.8), 3);
  }
  function lamp(x, on, t) {
    ell(x, 74, 20, 20, "K", 2);
    ell(x, 74, 17, 17, cylX(x - 17, x + 17, 0.2, 0.8), 0);
    ell(x, 74, 14, 14, "K", 0);
    if (on) {
      ell(x, 74, 12, 12, sph(x, 74, 12, 12, -0.6, 0.35), 0);
      ell(x - 3, 71, 4, 4, "W", 0);
      const s = x < 78 ? -1 : 1;
      const grow = (t % 6) < 3 ? 0 : 2;
      for (const a of [-0.75, -0.25, 0.25, 0.75]) {
        const d = s < 0 ? Math.PI - a : a;
        line(x + Math.cos(d) * 22, 74 + Math.sin(d) * 22, x + Math.cos(d) * (25 + grow), 74 + Math.sin(d) * (25 + grow), "K", 3);
      }
    } else {
      ell(x, 74, 12, 12, sph(x, 74, 12, 12, 0.55, 1.1), 0);
      path(arcPts(x, 74, 8, 8, 3.4, 4.5, 8), "W", 2);
    }
    // 日よけ庇
    poly(arcPts(x, 68, 22, 18, Math.PI + 0.15, TAU - 0.15, 16).concat(arcPts(x, 68, 19, 9, TAU - 0.2, Math.PI + 0.2, 12)), "K", 1);
    path(arcPts(x, 68, 19, 14, Math.PI + 0.55, TAU - 0.9, 8), "W", 1.5);
  }
  function scene(t) {
    bake("post", post);
    const on = Math.floor(t / 12) % 2 === 0;
    lamp(39, on, t);
    lamp(117, !on, t);
    // 震える銀の鐘
    const s = [0, 2, 0, -2][t % 4];
    const swing = t % 24 < 16 ? s : 0;
    at(swing, 0, () => {
      poly([[62, 42], [63, 30], [68, 22], [74, 19], [82, 19], [88, 22], [93, 30], [94, 42], [99, 48], [57, 48]], sph(72, 28, 30, 28, -0.2, 0.85), 3);
      path([[68, 39], [69, 29], [74, 24]], "W", 3);
      line(61, 44, 95, 44, "K", 1.5);
      ell(78, 15, 4, 4, "W", 2);
    });
    ell(78 - swing * 2, 50, 3.5, 3.5, "K", 1);
    dot(77 - swing * 2, 49, "W");
    if (t % 24 < 16) {
      const k = (t % 4) < 2 ? 0 : 3;
      for (const d of [-1, 1]) {
        path(arcPts(78, 32, 26 + k, 24 + k, d < 0 ? Math.PI - 0.1 : -0.4, d < 0 ? Math.PI + 0.4 : 0.1, 6), "K", 2);
        path(arcPts(78, 32, 34 + k, 30 + k, d < 0 ? Math.PI - 0.1 : -0.35, d < 0 ? Math.PI + 0.35 : 0.1, 6), "K", 2);
      }
    }
    // 運河の水面
    for (let j = 0; j < 2; j++) {
      const p = [];
      for (let x = 14 + j * 10; x <= 142 - j * 10; x += 4) p.push([x, 138 + j * 7 + Math.sin(x * 0.2 + (j ? -1 : 1) * t * TAU / 24) * 2]);
      path(p, "K", j ? 2 : 3);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canal_bridge_warning_bell_mono;
},
function(){
const kundt_dust_tube_wave_mono = (() => {
  // 粉が波打つクントの管　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function stand() {
    poly([[18, 128], [138, 128], [144, 142], [12, 142]], hatch(4, 0, 1, 1), 3);
    line(16, 135, 140, 135, "K", 1);
    for (const x of [44, 112]) {
      poly([[x - 6, 94], [x + 6, 94], [x + 5, 128], [x - 5, 128]], cylX(x - 6, x + 6, 0, 0.85), 3);
      poly([[x - 11, 88], [x - 6, 98], [x + 6, 98], [x + 11, 88], [x + 7, 86], [x, 94], [x - 7, 86]], "W", 2);
      rrect(x - 10, 124, 20, 6, 2, 0.6, 2);
    }
    // 目盛り
    rrect(34, 109, 88, 8, 1, "W", 2);
    for (let x = 38; x < 120; x += 4) line(x, 110, x, (x - 38) % 16 === 0 ? 115 : 112, "K", 1);
  }
  function tube() {
    rrect(24, 46, 110, 46, 4, "W", 3);
    line(27, 52, 130, 52, "K", 1);
    line(36, 49, 118, 49, 0.4, 1);
    line(27, 87, 130, 87, 0.35, 2);
    // 右の栓
    rrect(128, 43, 13, 52, 4, cylY(43, 95, 0.05, 0.9), 3);
    line(131, 47, 131, 90, "K", 1);
    // 左の音源
    rrect(14, 42, 16, 54, 5, cylY(42, 96, 0.15, 1), 3);
    line(19, 48, 19, 90, "K", 1.5);
    line(23, 46, 23, 92, "W", 1.5);
    path([[15, 70], [11, 74], [10, 90], [12, 108], [18, 118], [23, 128]], "K", 5);
    path([[15, 70], [11, 74], [10, 90], [12, 108], [18, 118], [23, 128]], 0.3, 1.5);
  }
  function scene(t) {
    bake("stand", stand);
    bake("tube", tube);
    const beat = wave(t, 12);
    // 振動板
    const d = Math.round(2 * beat);
    rrect(30 + d, 52, 5, 34, 2, "K", 1);
    line(32 + d, 56, 32 + d, 80, "W", 1);
    // 定常波の輪郭
    const wl = [];
    for (let x = 40; x <= 126; x += 3) wl.push([x, 62 + Math.sin((x - 40) / 29 * Math.PI) * 7 * wave(t, 12)]);
    for (let i = 0; i < wl.length - 1; i += 2) path([wl[i], wl[i + 1]], "K", 1);
    // 赤い粉の山
    [54, 83, 112].forEach((cx, i) => {
      const h = 17 + Math.round(5 * wave(t, 12, i * Math.PI));
      const pile = [[cx - 15, 87], [cx - 8, 87 - h * 0.45], [cx - 3, 87 - h * 0.9], [cx, 87 - h], [cx + 3, 87 - h * 0.9], [cx + 8, 87 - h * 0.45], [cx + 15, 87]];
      poly(pile, grad(cx - 10, 70, cx + 12, 88, 0.45, 0.95), 1);
      for (let k = 0; k < 6; k++) {
        const x = cx - 7 + hash(i, k) * 14, y = 87 - hash(k, i + 4) * h * 0.55;
        dot(x, y, "W");
      }
      path([[cx - 6, 85 - h * 0.3], [cx - 1, 88 - h]], "W", 1);
      // 跳ねる粒
      for (let k = 0; k < 7; k++) {
        const q = ((t + k * 5 + i * 3) % 12) / 12;
        const x = cx + (k - 3) * 3.6 + Math.sin(k * 2.1) * q * 3;
        const y = 85 - h - Math.sin(q * Math.PI) * (6 + (k * 3) % 9) + Math.abs(k - 3) * 3;
        if (y < 55) continue;
        dot(x, y, "K"); dot(x + 1, y, "K");
        if (k % 2) { dot(x, y + 1, "K"); dot(x + 1, y + 1, "K"); }
      }
    });
    // 節の粉
    for (const x of [39, 68, 97, 125]) { line(x - 3, 86, x + 3, 86, "K", 2); }
    // ガラスの反射
    path([[38, 58], [44, 52]], "K", 1);
    path([[116, 82], [124, 72]], "K", 1);
    // 入ってくる音波
    for (let k = 0; k < 2; k++) {
      const q = ((t + k * 6) % 12) / 12;
      const r = 7 + q * 15;
      path(arcPts(27, 40, r, r, -2.5, -0.65, 10), "K", q < 0.65 ? 3 : 1.5);
    }
    spark(108, 34, 7 * pulse(t, 8, 12, 15, 21));
    spark(66, 30, 5 * pulse(t, 30, 34, 37, 43));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kundt_dust_tube_wave_mono;
}
]);
