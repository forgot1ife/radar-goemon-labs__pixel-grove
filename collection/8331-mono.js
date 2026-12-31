window.pixelBatch("8331-mono",[
function(){
const tennis_umpire_high_chair_mono = (() => {
  // 白い審判椅子　1bit 12fps 48コマ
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

  function court() {
    poly([[22, 130], [134, 130], [142, 144], [14, 144]], 0.55, 2);
    line(20, 138, 136, 138, "W", 3);
    line(78, 139, 78, 143, "W", 2);
    line(24, 133, 132, 133, 0.2, 1);
  }
  function chair() {
    // 後ろ脚と筋交い
    cap(62, 66, 54, 130, 2.5, 2.5, 0.4, 2);
    cap(94, 66, 102, 130, 2.5, 2.5, 0.4, 2);
    path([[58, 88], [99, 114]], "K", 2); path([[98, 88], [57, 114]], "K", 2);
    // 前脚
    cap(56, 66, 34, 139, 3.5, 4, "W", 2);
    cap(100, 66, 122, 139, 3.5, 4, "W", 2);
    path([[57, 68], [36, 138]], 0.35, 1.5);
    path([[101, 68], [123, 138]], 0.35, 1.5);
    // 踏み段
    for (let i = 0; i < 5; i++) {
      const y = 77 + i * 12, x0 = 56 - (y - 66) * 0.3, x1 = 100 + (y - 66) * 0.3;
      rrect(x0, y, x1 - x0, 5, 1, "W", 2);
      line(x0 + 2, y + 4, x1 - 2, y + 4, 0.5, 1);
    }
    for (const x of [34, 122]) rrect(x - 7, 138, 14, 5, 2, "K", 1);
    // 座面の台
    rrect(46, 62, 64, 9, 2, "W", 2);
    line(48, 68, 108, 68, 0.4, 2);
    // 背もたれと肘掛け
    rrect(57, 38, 42, 24, 3, "W", 2);
    for (let x = 62; x <= 94; x += 6) { line(x, 42, x, 58, "K", 1.5); line(x + 2, 43, x + 2, 57, 0.3, 1); }
    for (const x of [50, 106]) {
      cap(x, 47, x, 62, 2, 2, "W", 2);
      cap(x - 3, 47, x + 3, 47, 3, 3, "W", 2);
    }
    rrect(60, 56, 36, 6, 2, hatch(3, 1, 1, 1), 1);
  }
  function roof(s) {
    for (const x of [54, 102]) { path([[x, 62], [x + s * 0.5, 30]], "W", 3, 2); }
    const top = [[48 + s, 14], [108 + s, 14], [122 + s, 28], [34 + s, 28]];
    poly(top, (x, y) => {
      const u = (x - 78 - s) / (14 + (y - 14) * 2.1);
      return Math.floor(u * 2.5 + 10) % 2 ? sph(70 + s, 12, 60, 30, 0.35, 0.8)(x, y) : "W";
    }, 2);
    line(50 + s, 16, 106 + s, 16, "W", 1.5);
    for (let i = 0; i < 8; i++) {
      const x = 34 + i * 12.6 + s, dip = Math.round(1.5 * wave(i, 4, s));
      poly([[x, 28], [x + 12, 28], [x + 10, 33 + dip], [x + 6, 35 + dip], [x + 2, 33 + dip]], i % 2 ? 0.45 : "W", 2);
    }
    ell(78 + s, 12, 3, 3, "W", 2);
  }
  function scene(t) {
    bake("court", court);
    bake("chair", chair);
    roof(Math.round(3 * wave(t, 48)));
    const hop = Math.abs(wave(t, 48));
    const by = 137 - Math.round(17 * hop);
    ell(139, 140, 5 - hop * 2, 2, 0.8, 0);
    ell(137, by, 6.5, 6.5, sph(137, by, 7, 7, -0.1, 0.55), 2);
    path(arcPts(131, by - 2, 7, 7, -0.3, 1.1, 8), "K", 1);
    // そよ風
    for (let i = 0; i < 2; i++) {
      const q = (t + i * 24) % 48;
      if (q > 30) continue;
      const x = 10 + q * 0.7, y = 48 + i * 18;
      path([[x, y], [x + 7, y - 2], [x + 14, y - 1], [x + 18, y - 4]], "K", 1.5);
    }
    spark(52, 20, 6 * pulse(t, 8, 12, 14, 20));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tennis_umpire_high_chair_mono;
},
function(){
const japanese_hachimaki_twist_mono = (() => {
  // 紅白ねじり鉢巻　1bit 12fps 48コマ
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

  function band() {
    const cx = 78, cy = 62, hx = 78, hy = 57;
    const fill = (x, y) => {
      const iu = (x - hx) / 40, iv = (y - hy) / 20;
      if (iu * iu + iv * iv < 1) return null;
      const a = Math.atan2((y - cy) / 36, (x - cx) / 58);
      const r = Math.hypot((x - cx) / 58, (y - cy) / 36);
      const q = a * 15 / TAU + r * 3.2;
      const k = q - Math.floor(q);
      if (k < 0.08 || (k > 0.5 && k < 0.58)) return "K";
      const inner = Math.hypot(iu, iv), edge = Math.max(clamp((r - 0.84) * 5), clamp((1.22 - inner) * 4));
      if (k < 0.5) return edge * 0.45 + (k > 0.38 ? 0.25 : 0);
      return 0.68 + edge * 0.3 - (k < 0.68 ? 0.3 : 0);
    };
    ell(cx, cy, 58, 36, fill, 3);
  }
  function tail(x, y, dx, dy, bounce, dark) {
    const ex = x + dx, ey = y + dy - bounce;
    const mx = x + dx * 0.45, my = y + dy * 0.45 - bounce * 0.3 - 3;
    const nx = dx > 0 ? 1 : -1;
    const shape = [[x - 6, y], [x + 6, y - 2], [mx + 10, my - 3 * nx], [ex + 10, ey - 6 * nx], [ex - 10, ey + 6 * nx], [mx - 8, my + 5 * nx]];
    poly(shape, dark ? grad(x, y, ex, ey, 0.6, 0.85) : grad(x, y, ex, ey, 0, 0.25), 3);
    path([[x, y + 3], [mx, my + 1], [ex - nx * 2, ey - 2]], dark ? "W" : "K", 1.5);
    path([[ex + 9, ey - 6 * nx - 4], [ex - 11, ey + 6 * nx - 4]], dark ? "W" : "K", 3);
    for (let i = 0; i <= 5; i++) {
      const fx = ex - 9 + i * 3.6, fy = ey + (6 - i * 2.4) * nx;
      path([[fx, fy], [fx + nx * 2, fy + 10 + (i % 2) * 2]], "W", 2, 1.5);
    }
  }
  function scene(t) {
    bake("band", band);
    const a = Math.round(7 * pulse(t % 12, 0, 3, 4, 11));
    const b = Math.round(7 * pulse((t + 6) % 12, 0, 3, 4, 11));
    tail(70, 100, -26, 27, a, true);
    tail(86, 100, 26, 27, b, false);
    // 正面の結び目
    poly([[62, 90], [70, 82], [84, 83], [96, 90], [94, 102], [82, 108], [68, 106], [60, 99]], 0.05, 3);
    poly([[62, 90], [70, 82], [78, 84], [70, 96], [61, 99]], 0.75, 1);
    path([[70, 96], [78, 84]], "K", 2);
    path([[72, 101], [82, 92], [95, 92]], "K", 2);
    path([[76, 106], [86, 98], [94, 100]], "K", 1.5);
    path([[65, 90], [71, 85]], "W", 1.5);
    path([[80, 87], [90, 89]], 0.4, 2);
    // 弾むリズム線
    if (t % 12 < 6) {
      const k = t % 12;
      for (const s of [-1, 1]) {
        line(78 + s * (58 + k), 100, 78 + s * (64 + k), 104, "K", 2);
        line(78 + s * (55 + k), 111, 78 + s * (60 + k), 117, "K", 2);
      }
    }
    spark(46, 36, 7 * pulse(t, 8, 12, 15, 22));
    spark(112, 38, 6 * pulse(t, 30, 34, 37, 44));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_hachimaki_twist_mono;
},
function(){
const japanese_kuromoji_tea_mono = (() => {
  // 黒文字茶　1bit 12fps 48コマ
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

  function saucer() {
    ell(74, 128, 60, 16, grad(20, 115, 130, 145, 0.45, 0.85), 2);
    ell(74, 124, 58, 14, (x, y) => (Math.sin(Math.hypot((x - 60) / 3.2, (y - 124) * 1.2) + Math.sin(x * 0.07) * 2) > 0.75 ? "K" : 0.3), 1);
    ell(74, 124, 38, 9, 0.75, 0);
  }
  function cup() {
    // 取っ手
    path(arcPts(119, 88, 18, 19, -1.7, 1.9, 18), "K", 13);
    path(arcPts(119, 88, 18, 19, -1.7, 1.9, 18), "W", 7);
    path(arcPts(119, 88, 21, 22, -0.8, 1.2, 12), 0.45, 1.5);
    const bowl = [[26, 62], [122, 62], [120, 82], [113, 101], [101, 115], [88, 122], [60, 122], [47, 115], [35, 101], [28, 82]];
    poly(bowl, "W", 3);
    // 茶の色
    const tea = [[29, 76], [119, 76], [117, 86], [110, 100], [99, 112], [87, 118], [61, 118], [49, 112], [38, 100], [31, 86]];
    poly(tea, grad(74, 76, 74, 120, 0.12, 0.7), -1);
    ell(74, 76, 45, 8, 0.1, -1);
    path(arcPts(74, 76, 45, 8, 0, TAU, 40), "K", 1);
    ell(74, 62, 48, 9, "W", 2);
    path(arcPts(74, 62, 45, 7, 0, TAU, 40), "K", 1);
    // ガラスの反射
    path([[34, 70], [36, 86], [43, 100], [52, 110]], "W", 4);
    path([[41, 86], [44, 93]], "W", 2);
    path([[113, 80], [108, 95], [100, 106]], "W", 2);
    path([[62, 121], [88, 121]], 0.5, 1);
  }
  function leaf(x, y, a, s) {
    const pts = rot([[x, y], [x + 8 * s, y - 5 * s], [x + 18 * s, y - 2 * s], [x + 22 * s, y], [x + 15 * s, y + 4 * s], [x + 6 * s, y + 4 * s]], x, y, a);
    poly(pts, hatch(3, 1, -1, 1), 2);
    path(rot([[x + 1, y], [x + 18 * s, y - 1]], x, y, a), "K", 1.5);
  }
  function scene(t) {
    bake("saucer", saucer);
    bake("cup", cup);
    const bob = Math.round(2 * wave(t, 24)), tilt = 0.05 * wave(t, 48);
    const P = p => rot(p, 76, 74, tilt).map(q => [q[0], q[1] + bob]);
    const twig = P([[36, 82], [58, 75], [78, 68], [101, 54], [112, 45]]);
    path(twig, "K", 8);
    path(twig, 0.7, 4);
    path(P([[40, 80], [58, 74]]), "W", 1.5);
    path(P([[68, 70], [78, 67], [96, 57]]), "W", 1.5);
    for (const k of [[50, 77], [68, 72], [90, 61]]) { const p = P([k])[0]; ell(p[0], p[1], 1.5, 1.5, "K", 0); }
    const a = P([[101, 54]])[0], b = P([[86, 63]])[0], c = P([[112, 45]])[0];
    leaf(a[0], a[1], -1.55 + tilt * 3, 0.9);
    leaf(c[0], c[1], -0.35 + tilt * 3, 0.95);
    path([b, [b[0] + 8, b[1] + 4]], "K", 3);
    // 水面の波紋
    const r = 8 + (t % 24) * 0.7;
    if (r < 22) path(arcPts(48, 77, r * 0.9, r * 0.18, 0, TAU, 24), "W", 1);
    // 湯気
    for (let s = 0; s < 3; s++) {
      const x0 = 44 + s * 24;
      for (let k = 0; k < 40; k++) {
        const h = k, ph = (h - t * 1 + s * 13 + 480) % 24;
        if (ph > 14) continue;
        const y = 53 - h, x = x0 + Math.sin(h * 0.19 - t * TAU / 24 + s * 2) * 4;
        if (y < 14) continue;
        ell(x, y, ph > 2 && ph < 12 && h < 32 ? 2.4 : 1.3, 2, "K", 0);
        dot(x, y, "W");
      }
    }
    spark(46, 98, 6 * pulse(t, 14, 18, 22, 28));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_kuromoji_tea_mono;
},
function(){
const bath_squirting_whale_mono = (() => {
  // 潮吹きお風呂クジラ　1bit 12fps 48コマ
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

  function scene(t) {
    const squash = pulse(t, 2, 9, 11, 16) - 0.45 * pulse(t, 13, 17, 19, 25);
    const sx = 1 + squash * 0.08, sy = 1 - squash * 0.14;
    const M = p => p.map(q => [78 + (70 + (q[0] - 70) * sx - 78) * 0.93, 132 + (q[1] - 132) * sy * 0.94]);
    const flip = Math.round(3 * wave(t, 24));
    // 尾びれ
    poly(M([[100, 100], [116, 86], [122, 72 + flip], [112, 62 + flip], [110, 54 + flip], [122, 56 + flip], [128, 65 + flip], [134, 54 + flip], [146, 50 + flip], [144, 63 + flip], [135, 74 + flip], [134, 92], [122, 112], [104, 120]]),
      sph(112, 66, 60, 60, 0.15, 0.85), 3);
    // 胴体
    const shape = M([[14, 102], [16, 88], [26, 74], [42, 65], [64, 62], [88, 65], [106, 76], [119, 92], [121, 108], [112, 122], [92, 131], [64, 133], [40, 131], [24, 123], [16, 113]]);
    poly(shape, sph(56, 90, 70, 46, 0.05, 0.9), 3);
    // 白いお腹
    poly(M([[18, 108], [34, 106], [58, 110], [84, 112], [108, 106], [118, 106], [110, 121], [91, 129], [64, 131], [41, 129], [26, 122], [18, 114]]), grad(60, 108, 70, 134, 0, 0.2), 1);
    for (let i = 0; i < 4; i++) path(M([[28 + i * 5, 113 + i * 4.5], [58, 116 + i * 4.5], [96 - i * 8, 115 + i * 4]]), "K", 1);
    // つや
    path(M([[26, 88], [34, 76], [48, 70], [60, 68]]), "W", 4);
    path(M([[68, 68], [73, 68]]), "W", 3);
    // 顔
    const e = M([[36, 93]])[0];
    if (t % 48 >= 5 && t % 48 < 14) path([[e[0] - 5, e[1] - 2], [e[0], e[1] + 2], [e[0] + 5, e[1] - 2]], "K", 3, 1);
    else {
      ell(e[0], e[1], 7, 8, "W", 1);
      ell(e[0] - 1, e[1], 5, 6, "K", 0);
      ell(e[0] - 3, e[1] - 3, 2, 2, "W", 0);
    }
    path(M([[14, 102], [24, 105], [34, 103], [40, 99]]), "K", 2);
    ell(M([[49, 103]])[0][0], M([[49, 103]])[0][1], 6, 3, 0.2, 0);
    // 胸びれ
    poly(M([[66, 98], [80, 100], [90, 108 + flip], [88, 114 + flip], [76, 111], [66, 104]]), sph(70, 96, 28, 24, 0.15, 0.95), 2);
    // 噴気孔
    const h = M([[62, 62]])[0];
    ell(h[0], h[1] + 1, 6, 2.5, "K", 1);
    line(h[0] - 3, h[1] + 3, h[0] + 3, h[1] + 3, "W", 1);
    // 潮のアーチ
    const u = t - 10;
    if (u >= 0 && u < 34) {
      for (let i = 0; i < 13; i++) {
        const age = u - i * 1.4;
        if (age < 0 || age > 20) continue;
        for (const s of [-1, 1]) {
          const x = h[0] + s * age * 1.9;
          const y = h[1] - 5 - age * 6.2 + age * age * 0.31;
          if (y > 74) continue;
          bead(x, y, i < 4 ? 3 : i < 9 ? 2 : 1.3, 1.5);
        }
      }
      if (u < 14) {
        cap(h[0], h[1] - 3, h[0], h[1] - 18 - Math.min(u, 6) * 3, 2.5, 4, "W", 2);
      }
    } else {
      bead(h[0], h[1] - 7 - 2 * wave(t, 12), 2, 1.5);
    }
    // お湯の波
    for (let j = 0; j < 2; j++) {
      const p = [];
      for (let x = 12; x <= 144; x += 4) p.push([x, 136 + j * 8 + Math.sin(x * 0.17 + (j ? 1 : -1) * t * TAU / 24) * 2.2]);
      path(j ? p.slice(4, -4) : p, "K", j ? 2 : 3);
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
return bath_squirting_whale_mono;
},
function(){
const amber_cicada_netsuke_mono = (() => {
  // 琥珀のセミ型根付　1bit 12fps 48コマ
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

  function braid(p) {
    path(p, "K", 10);
    path(p, 0.85, 6);
    let acc = 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      for (; acc < L; acc += 5) {
        const x = a[0] + ux * acc, y = a[1] + uy * acc;
        line(x - uy * 2 - ux, y + ux * 2 - uy, x + uy * 2 + ux, y - ux * 2 + uy, "W", 1);
      }
      acc -= L;
    }
  }
  function wing(s, glow) {
    const M = p => p.map(q => [78 + s * q[0], q[1]]);
    const shape = M([[4, 66], [20, 62], [36, 70], [46, 86], [48, 104], [42, 124], [30, 140], [22, 143], [14, 132], [8, 110], [3, 88]]);
    poly(shape, (x, y) => {
      const d = Math.hypot((x - 78 - s * 24) / 24, (y - 96) / 36);
      return clamp(d * 0.55 - 0.18 - glow * 0.18);
    }, 3);
    const veins = [[[6, 68], [30, 74], [42, 90], [44, 110]], [[6, 70], [22, 84], [32, 104], [33, 132]], [[5, 76], [14, 96], [20, 118], [22, 139]], [[22, 84], [38, 100]], [[32, 104], [42, 118]], [[32, 104], [24, 124]], [[14, 96], [12, 118]], [[30, 74], [42, 80]]];
    for (const v of veins) path(M(v), "K", 1.5);
    path(M([[14, 66], [30, 72], [40, 86], [43, 98]]), "W", 2);
    path(M([[16, 86], [24, 100]]), "W", 2);
  }
  function scene(t) {
    const sway = Math.round(4 * wave(t, 48)), glow = 0.5 + 0.5 * wave(t, 24);
    braid([[66, 40], [56, 30], [58, 17], [68, 11], [78, 10], [88, 11], [98, 17], [100, 30], [90, 40]]);
    // 左右の紐と房
    for (const s of [-1, 1]) {
      const sw = s < 0 ? sway : Math.round(4 * wave(t, 48, 1.1));
      const x = 78 + s * 56;
      braid([[78 + s * 16, 48], [78 + s * 38, 44], [x - s * 4, 52], [x + sw * 0.5, 66], [x + sw, 76]]);
      ell(x + sw, 80, 5, 5, sph(x + sw, 80, 5, 5, 0, 0.8), 2);
      for (let i = -2; i <= 2; i++) path([[x + sw + i, 85], [x + sw * 1.4 + i * 3, 104 - Math.abs(i)]], "K", 2.5);
      path([[x + sw - 4, 85], [x + sw + 4, 85]], "W", 2);
      path([[x + sw * 1.3, 90], [x + sw * 1.4, 99]], "W", 1);
    }
    wing(-1, glow);
    wing(1, glow);
    // 腹
    poly([[70, 80], [86, 80], [85, 98], [81, 112], [78, 118], [75, 112], [71, 98]], sph(74, 92, 14, 26, 0, 0.8), 2);
    for (let y = 88; y < 112; y += 6) path([[71, y], [78, y + 3], [85, y]], "K", 1.5);
    // 胸
    poly([[62, 56], [94, 56], [98, 68], [90, 82], [78, 86], [66, 82], [58, 68]], sph(72, 64, 26, 22, -0.1 - glow * 0.15, 0.8), 3);
    path([[68, 60], [73, 68], [78, 62], [83, 68], [88, 60]], "K", 2);
    path([[70, 76], [78, 80], [86, 76]], "K", 2);
    line(66, 62, 63, 68, "W", 2);
    // 頭と複眼
    poly([[64, 44], [72, 38], [84, 38], [92, 44], [94, 56], [62, 56]], sph(73, 44, 20, 16, 0, 0.75), 3);
    for (const x of [61, 95]) {
      ell(x, 48, 8, 9, "K", 2);
      ell(x - 2, 45, 2.5, 3, "W", 0);
      dot(x + 3, 52, "W"); dot(x + 2, 53, "W");
    }
    for (const x of [73, 78, 83]) ell(x, 46, 1.3, 1.3, "K", 0);
    path([[72, 38], [68, 32], [63, 32]], "K", 2);
    path([[84, 38], [88, 32], [93, 32]], "K", 2);
    // 紐通し
    ell(78, 36, 4, 4, "W", 2);
    ell(78, 36, 1.5, 1.5, "K", 0);
    spark(56, 90, 8 * pulse(t, 6, 11, 14, 20));
    spark(100, 108, 7 * pulse(t, 28, 33, 36, 43));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_cicada_netsuke_mono;
},
function(){
const raw_kozo_mulberry_bark_mono = (() => {
  // 晒した楮の樹皮束　1bit 12fps 48コマ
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

  // 束の軸は左下から右上へ。u は軸方向、v は直角方向
  const C = Math.cos(-0.42), Sn = Math.sin(-0.42);
  const AX = (u, v) => [78 + u * C - v * Sn, 80 + u * Sn + v * C];
  function fiber(i, t) {
    const off = i - 5.5;
    const f = wave(t, 48, i * 0.55), f2 = wave(t, 24, i * 1.3);
    const lenL = 53 + ((i * 7) % 11) - 4, lenR = 53 + ((i * 5) % 9) - 3;
    const p = [
      AX(-lenL, off * 6.6 + f * 3.2 + f2), AX(-lenL * 0.68, off * 5.6 + f * 1.8), AX(-30, off * 3.4),
      AX(0, off * 2.1), AX(30, off * 3.4), AX(lenR * 0.68, off * 5.4 - f * 1.8), AX(lenR, off * 6.4 - f * 3.2 - f2)
    ];
    path(p, "K", 8);
    path(p, i % 3 === 1 ? 0.14 : "W", 4.5);
    if (i % 2 === 0) path(p.slice(1, 6), 0.45, 1);
    // 毛羽立った先端
    for (const k of [0, 6]) {
      const e = p[k], d = k ? 1 : -1;
      path([e, [e[0] + d * C * 6 + (i % 3 - 1), e[1] + d * Sn * 6 + (i % 2 ? 2 : -2)]], "K", 1.5);
    }
  }
  function tie() {
    const q = a => a.map(p => AX(p[0], p[1]));
    poly(q([[-11, -18], [11, -18], [13, 18], [-13, 18]]), (x, y) => {
      const u = (x - 78) * C + (y - 80) * Sn, v = -(x - 78) * Sn + (y - 80) * C;
      const k = ((Math.round(u + v * 0.35) % 6) + 6) % 6;
      return k === 0 ? "K" : k === 1 ? "W" : v < -6 ? 0.25 : v > 8 ? 0.8 : 0.5;
    }, 3);
    path(q([[-6, -17], [-7, 17]]), "K", 1.5);
    path(q([[6, -17], [6, 17]]), "K", 1.5);
    const k = AX(2, 8);
    ell(k[0], k[1], 8, 7, sph(k[0], k[1], 8, 7, 0.1, 0.85), 3);
    path([[k[0] - 4, k[1] - 2], [k[0] + 4, k[1] + 3]], "K", 2);
  }
  function straw(x, y, sw, len) {
    const p = [[x, y], [x + sw * 0.4 + 2, y + len * 0.55], [x + sw, y + len]];
    path(p, "K", 8);
    path(p, 0.35, 4);
    path(p, "W", 1);
    for (let i = -1; i <= 1; i++) path([p[2], [p[2][0] + i * 4, p[2][1] + 7]], "K", 1.5);
  }
  function scene(t) {
    for (let i = 0; i < 12; i++) fiber(i, t);
    const sw = Math.round(3 * wave(t, 48, 1));
    straw(79, 93, sw - 6, 34);
    straw(86, 92, sw + 8, 28);
    bake("tie", tie);
    // 風と舞う繊維
    for (let i = 0; i < 3; i++) {
      const q = (t + i * 16) % 48;
      const x = 30 + i * 34 + q * 0.6, y = 22 + i * 4 + Math.sin(q * 0.3 + i) * 3;
      if (q < 34) path([[x, y], [x + 4, y - 2], [x + 8, y - 2]], "K", 1.5);
    }
    spark(116, 112, 7 * pulse(t, 8, 13, 17, 23));
    spark(36, 56, 6 * pulse(t, 30, 34, 37, 44));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_kozo_mulberry_bark_mono;
},
function(){
const hawaiian_ipu_heke_mono = (() => {
  // 二つのひょうたん打楽器　1bit 12fps 48コマ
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

  function gourd(cx, cy, rx, ry) {
    const s = sph(cx - rx * 0.1, cy, rx * 1.08, ry * 1.1, 0.18, 1.05);
    ell(cx, cy, rx, ry, (x, y) => s(x, y), 3);
    path(arcPts(cx, cy, rx * 0.72, ry * 0.72, 3.5, 4.35, 10), "W", 4);
    path(arcPts(cx, cy, rx * 0.72, ry * 0.72, 4.55, 4.7, 3), "W", 3);
    path(arcPts(cx, cy, rx * 0.86, ry * 0.86, 0.35, 1.25, 10), "W", 1);
  }
  function heke() {
    gourd(72, 101, 40, 35);
    gourd(72, 49, 28, 27);
    // くびれの継ぎ目
    rrect(54, 68, 36, 11, 4, cylX(54, 90, 0.05, 0.9), 2);
    for (let x = 58; x < 90; x += 5) line(x, 70, x - 3, 77, "K", 1.5);
    // 吹き口
    ell(72, 25, 13, 5, "W", 2);
    ell(72, 25, 9, 3, "K", 0);
    // 彫り模様の帯
    path([[35, 93], [52, 98], [72, 100], [92, 98], [109, 93]], "W", 1.5);
    path([[37, 110], [52, 115], [72, 117], [92, 115], [107, 110]], "W", 1.5);
    for (let i = 0; i < 6; i++) {
      const x = 40 + i * 12, y = 99 + Math.round(4 * Math.sin((i + 0.5) / 6 * Math.PI));
      poly([[x, y], [x + 10, y + 0], [x + 5, y + 11]], "W", 1);
      poly([[x + 3, y + 2], [x + 7, y + 2], [x + 5, y + 6]], "K", 0);
    }
    for (let x = 52; x <= 92; x += 8) poly([[x, 46], [x + 3, 41], [x + 6, 46], [x + 3, 51]], "W", 1);
  }
  function scene(t) {
    const k = t % 24;
    const hop = k < 14 ? Math.round(10 * Math.sin(Math.PI * k / 14)) : 0;
    at(0, 4 - hop, () => {
      bake("heke", heke);
      // 手首の紐
      const sw = Math.round(4 * wave(t, 24, -1.2));
      const loop = [[88, 72], [104, 64], [120 + sw, 70], [126 + sw, 88], [120 + sw, 102], [112 + sw, 96], [110 + sw * 0.5, 82], [89, 77]];
      path(loop, "K", 8);
      path(loop, 0.3, 4);
      for (let i = 1; i < 6; i++) { const p = loop[i]; line(p[0] - 2, p[1] - 2, p[0] + 2, p[1] + 2, "K", 1.5); }
      ell(89, 74, 5, 5, sph(89, 74, 5, 5, 0, 0.8), 2);
      for (let i = -1; i <= 1; i++) path([[120 + sw, 102], [120 + sw * 1.5 + i * 5, 116]], "K", 2.5);
    });
    // 打音の波紋
    if (k >= 13) {
      const q = k - 13;
      for (const s of [-1, 1]) {
        const c = 72 + s * 26;
        for (let j = 0; j < 2; j++) {
          const r = 14 + q * 2.4 + j * 8;
          if (r > 40) continue;
          path(arcPts(c, 132, r, r * 0.5, s > 0 ? -0.55 : Math.PI - 0.45, s > 0 ? 0.45 : Math.PI + 0.55, 8), "K", q < 6 ? 3 : 2);
        }
      }
    }
    ell(72, 142, 30 - hop, 3, 0.75, 0);
    spark(53, 36 - hop + 4, 6 * pulse(t, 3, 7, 10, 15));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hawaiian_ipu_heke_mono;
},
function(){
const ui_time_skip_dial_mono = (() => {
  // 昼夜が入れ替わる時間経過UI　1bit 12fps 48コマ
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

  function rim() {
    ell(78, 79, 52, 52, grad(36, 36, 120, 124, 0, 0.75), 3);
    path(arcPts(78, 79, 49, 49, 3.3, 4.6, 16), "W", 2);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, r = i % 6 === 0 ? 4 : 2;
      line(78 + Math.cos(a) * (50 - r), 79 + Math.sin(a) * (50 - r), 78 + Math.cos(a) * 50, 79 + Math.sin(a) * 50, "K", i % 6 === 0 ? 2.5 : 1);
    }
    ell(78, 79, 44, 44, "K", 0);
  }
  function arrow(a0) {
    const r = 58;
    const p = arcPts(78, 79, r, r, a0, a0 + 1.9, 20);
    path(p, "K", 9);
    path(p, "W", 4);
    const a = a0 + 1.9;
    const P = (rr, da) => [78 + Math.cos(a + da) * rr, 79 + Math.sin(a + da) * rr];
    poly([P(r - 9, 0), P(r + 8, 0), P(r, 0.24)], "W", 3);
  }
  function scene(t) {
    bake("rim", rim);
    const th = t < 8 ? 0 : t < 22 ? Math.PI * ease((t - 8) / 14) : t < 32 ? Math.PI : t < 46 ? Math.PI + Math.PI * ease((t - 32) / 14) : TAU;
    const ca = Math.cos(th), sa = Math.sin(th);
    const day = (x, y) => -(x - 78) * sa + (y - 79) * ca < 0;
    ell(78, 79, 41, 41, (x, y) => {
      const h = -(x - 78) * sa + (y - 79) * ca;
      if (Math.abs(h) < 1.5) return "K";
      if (h < 0) return clamp(0.22 + h * 0.008);
      return h < 3 ? "W" : clamp(0.82 + h * 0.004);
    }, 2);
    const P = (x, y) => [78 + x * ca - y * sa, 79 + x * sa + y * ca];
    // 太陽
    const s = P(0, -21);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + t * TAU / 48;
      path([[s[0] + Math.cos(a) * 12, s[1] + Math.sin(a) * 12], [s[0] + Math.cos(a) * 17, s[1] + Math.sin(a) * 17]], "K", 3);
    }
    ell(s[0], s[1], 9, 9, sph(s[0], s[1], 9, 9, -0.2, 0.35), 2);
    // 三日月
    const m = P(0, 21);
    ell(m[0], m[1], 12, 12, (x, y) => (Math.hypot(x - m[0] - 6, y - m[1] + 4) < 10 ? null : sph(m[0], m[1], 12, 12, -0.3, 0.3)(x, y)), 1);
    // 雲と星
    const c = P(-23, -9);
    if (day(c[0], c[1])) {
      ell(c[0], c[1], 6, 4, "W", 1); ell(c[0] + 6, c[1] + 1, 5, 3, "W", 1); ell(c[0] + 2, c[1] - 2, 4, 4, "W", 0);
    }
    [[-24, 14], [-13, 30], [23, 12], [17, 27], [30, 6], [-31, 6]].forEach((q, i) => {
      const p = P(q[0], q[1]), big = (t + i * 7) % 16 < 8;
      dot(p[0], p[1], "W");
      if (big) { dot(p[0] + 1, p[1], "W"); dot(p[0] - 1, p[1], "W"); dot(p[0], p[1] + 1, "W"); dot(p[0], p[1] - 1, "W"); }
    });
    const spin = t / 48 * TAU;
    arrow(spin + 2.6);
    arrow(spin + 2.6 + Math.PI);
    // 上の指針
    poly([[69, 26], [87, 26], [78, 41]], grad(69, 26, 87, 40, 0.3, 0.9), 3);
    line(73, 28, 78, 36, "W", 2);
    spark(52, 54, 5 * pulse(t, 0, 3, 5, 9));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_time_skip_dial_mono;
},
function(){
const quarry_narrow_loco_mono = (() => {
  // 採石場の小型蒸気機関車　1bit 12fps 48コマ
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

  function rails() {
    poly([[12, 138], [144, 138], [142, 146], [14, 146]], (x, y) => (hash(x >> 1, y >> 1) > 0.55 ? "K" : 0.2), 2);
    for (let x = 18; x < 138; x += 16) rrect(x, 137, 9, 6, 1, 0.75, 1);
    rrect(14, 133, 128, 4, 1, "W", 2);
    line(16, 136, 140, 136, 0.5, 1);
  }
  function loco() {
    // 運転室
    rrect(92, 67, 40, 46, 2, grad(92, 67, 132, 113, 0.3, 0.75), 3);
    rrect(99, 73, 27, 22, 3, "K", 1);
    line(112, 75, 112, 93, "W", 2);
    path([[101, 92], [108, 75]], "W", 1);
    rrect(88, 59, 50, 9, 4, cylY(59, 68, 0, 0.7), 3);
    rrect(97, 99, 29, 9, 1, "W", 1);
    for (let x = 101; x < 124; x += 5) line(x, 101, x, 106, "K", 1);
    // ボイラー
    rrect(32, 77, 62, 34, 7, cylY(77, 111, 0.05, 1), 3);
    for (const x of [50, 72]) { rrect(x, 77, 5, 34, 1, cylY(77, 111, 0, 0.6), 1); }
    line(36, 83, 90, 83, "W", 2);
    ell(32, 94, 8, 17, sph(32, 94, 9, 18, 0.35, 0.95), 3);
    ell(30, 94, 3, 8, "W", 1);
    line(29, 91, 29, 97, "K", 1);
    // 煙突と蒸気ドーム
    rrect(41, 58, 12, 20, 1, cylX(41, 53, 0.2, 1), 3);
    poly([[36, 49], [58, 49], [54, 59], [40, 59]], cylX(36, 58, 0, 0.9), 3);
    line(39, 51, 55, 51, "W", 2);
    ell(68, 77, 11, 10, sph(68, 77, 11, 10, -0.2, 0.8), 3);
    ell(68, 66, 3, 3, "W", 2);
    // 台枠と前部
    rrect(24, 110, 112, 10, 2, "K", 2);
    line(27, 112, 132, 112, "W", 1.5);
    for (let x = 30; x < 132; x += 9) dot(x, 116, "W");
    poly([[24, 116], [30, 116], [24, 132], [15, 132]], hatch(4, 1, 1, 2), 2);
    rrect(18, 106, 7, 9, 1, "W", 2);
  }
  function wheel(x, y, r, a) {
    ell(x, y, r, r, "K", 2);
    ell(x, y, r - 3, r - 3, "W", 0);
    ell(x, y, r - 5, r - 5, 0.8, 0);
    for (let i = 0; i < 6; i++) {
      const q = a + i * TAU / 6;
      path([[x, y], [x + Math.cos(q) * (r - 4), y + Math.sin(q) * (r - 4)]], "W", 1.5);
    }
    ell(x, y, 3, 3, "W", 1);
  }
  function scene(t) {
    bake("rails", rails);
    const bob = t % 8 < 4 ? 0 : 1;
    at(0, bob, () => bake("loco", loco));
    const a = -t * TAU / 24;
    wheel(42, 121, 12, a); wheel(72, 121, 12, a); wheel(109, 118, 15, a);
    // 連結棒
    const px = Math.cos(a) * 6, py = Math.sin(a) * 6;
    path([[42 + px, 121 + py], [72 + px, 121 + py], [109 + px, 118 + py]], "W", 3, 2);
    for (const q of [[42, 121], [72, 121], [109, 118]]) ell(q[0] + px, q[1] + py, 2, 2, "K", 0);
    // 蒸気の輪
    for (let i = 0; i < 3; i++) {
      const q = ((t + i * 16) % 48) / 48;
      const x = 47 + q * q * 62, y = 41 - q * 24 + q * q * 3, r = 5 + q * 9;
      if (q > 0.93) continue;
      ell(x, y, r, r * 0.72, (u, v) => (((u - x) / (r * 0.52)) ** 2 + ((v - y) / (r * 0.3)) ** 2 < 1 ? null : sph(x, y, r, r, -0.2, q > 0.6 ? 0.75 : 0.45)(u, v)), 2);
    }
    spark(128, 63, 6 * pulse(t, 20, 24, 27, 33));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quarry_narrow_loco_mono;
},
function(){
const caribbean_gingerbread_villa_mono = (() => {
  // 白い木彫り飾りの南国邸　1bit 12fps 48コマ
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

  function plants(sw) {
    for (const s of [-1, 1]) {
      const x = 78 + s * 48, k = Math.round(sw * s);
      for (let i = 0; i < 5; i++) {
        const a = -1.57 + (i - 2) * 0.55;
        const ex = x + Math.cos(a) * 16 + k, ey = 134 + Math.sin(a) * 22;
        poly([[x - 2, 140], [(x + ex) / 2 - 5, (134 + ey) / 2 + 1], [ex, ey], [(x + ex) / 2 + 5, (134 + ey) / 2 - 1], [x + 3, 140]], i % 2 ? 0.75 : 0.4, 2);
        path([[x, 139], [ex, ey + 2]], "W", 1);
      }
    }
  }
  function house() {
    // 壁
    rrect(31, 62, 94, 77, 1, (x, y) => (y % 5 === 0 ? "K" : y % 5 === 1 ? "W" : x > 100 ? 0.35 : 0.12), 3);
    // 屋根の妻壁
    poly([[78, 13], [137, 66], [19, 66]], hatch(6, 0, 1, 1), 3);
    poly([[78, 26], [122, 66], [34, 66]], 0.18, 2);
    // 屋根瓦
    for (const s of [-1, 1]) {
      poly([[78, 9], [78 + s * 66, 67], [78 + s * 56, 67], [78, 20]], (x, y) => ((y % 6 === 0 || (x + (((y / 6) | 0) % 2) * 3) % 7 === 0) ? "W" : "K"), 2);
    }
    // 頂の飾り
    line(78, 9, 78, 13, "K", 3);
    ell(78, 9, 3, 3, "W", 2);
    // 丸い飾り窓
    ell(78, 46, 11, 11, "W", 2);
    ell(78, 46, 8, 8, "K", 0);
    line(70, 46, 86, 46, "W", 2); line(78, 38, 78, 54, "W", 2);
    // ベランダの床と柱
    rrect(25, 97, 106, 7, 1, "W", 3);
    line(27, 102, 129, 102, 0.5, 1);
    for (const x of [30, 57, 97, 124]) rrect(x - 2, 66, 4, 74, 1, "W", 2);
    // 二階の手すり
    rrect(30, 84, 96, 4, 1, "W", 2);
    for (let x = 36; x < 122; x += 7) { line(x, 88, x, 97, "K", 4); line(x, 88, x, 96, "W", 2); }
    // 扉
    rrect(67, 108, 22, 32, 8, 0.8, 3);
    line(78, 110, 78, 138, "W", 1.5);
    for (const x of [71, 82]) { path([[x, 116], [x + 3, 113]], "W", 1); line(x, 124, x + 3, 124, "W", 1); line(x, 130, x + 3, 130, "W", 1); }
    dot(75, 125, "W"); dot(81, 125, "W");
    // 階段
    rrect(62, 139, 32, 3, 1, "W", 2);
  }
  function shutters(x, y, h, open) {
    rrect(x - 6, y, 12, h, 1, "K", 2);
    line(x, y + 2, x, y + h - 2, "W", 1);
    line(x - 4, y + h / 2, x + 4, y + h / 2, "W", 1);
    for (const s of [-1, 1]) {
      const x0 = x + s * 7, x1 = x + s * (7 + open);
      poly([[x0, y], [x1, y + 1], [x1, y + h - 1], [x0, y + h]], (u, v) => (v % 3 === 0 ? "K" : "W"), 2);
    }
  }
  function scene(t) {
    plants(1.8 * wave(t, 48));
    bake("house", house);
    const o = Math.round(6 + 2 * wave(t, 48));
    const o2 = Math.round(6 + 2 * wave(t, 48, 1.4));
    shutters(45, 68, 15, o); shutters(78, 68, 15, o2); shutters(111, 68, 15, o);
    shutters(45, 112, 20, o2); shutters(111, 112, 20, o2);
    // レースの軒飾り
    const sw = Math.round(wave(t, 24));
    for (const s of [-1, 1]) {
      for (let i = 1; i < 9; i++) {
        const u = i / 9, x = 78 + s * 56 * u, y = 20 + 47 * u;
        poly([[x - 3, y - 2], [x + 3, y + 1], [x + sw, y + 8 + (i % 2) * 2]], "W", 1);
        dot(x + sw * 0.5, y + 2, "K");
      }
    }
    for (let x = 34; x < 122; x += 8) {
      poly([[x - 3, 66], [x + 5, 66], [x + 4, 69], [x + 1 + sw, 73], [x - 2, 69]], "W", 1);
      dot(x + 1, 68, "K");
      poly([[x - 3, 104], [x + 5, 104], [x + 1 + sw, 109]], "W", 1);
    }
    spark(115, 30, 7 * pulse(t, 6, 11, 14, 20));
    spark(24, 86, 5 * pulse(t, 28, 32, 35, 42));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return caribbean_gingerbread_villa_mono;
}
]);
