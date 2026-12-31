window.pixelBatch("8011-mono",[
function(){
const bg_moroccan_blue_alley_mono = (() => {
  // 壁も階段も澄んだ青に染まる路地景　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  // 左寄りにハイライトがある円柱の陰影
  const cyl = (cx, r, dark, light) => x => dark + (light - dark) * Math.max(0, Math.cos((clamp((x - cx) / r, -1, 1) + 0.4) * 1.25));
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  // 青い壁は網点の濃さで描き分ける
  const plaster = d => (x, y) => d + (hash(x >> 2, y >> 1) > 0.86 ? 0.14 : 0) - (y < 46 ? 0.1 : 0);
  function alley() {
    rr(14, 12, 128, 134, 6, "W", 3);
    // 奥の壁とアーチ戸口
    rr(42, 16, 72, 84, 0, plaster(0.32), 1);
    rr(54, 56, 40, 44, 0, "W", 1);
    ell(74, 58, 20, 20, "W", 1);
    rr(60, 60, 28, 40, 0, G(0.95, 0.6), 1);
    ell(74, 60, 14, 14, G(0.95, 0.6), 1);
    rr(60, 62, 28, 38, 0, 0.82, 0);
    seg(74, 47, 74, 99, "K", 2);
    for (let y = 68; y < 98; y += 9) for (const x of [65, 70, 79, 84]) dot(x, y, 2);
    ell(70, 80, 2, 2, "W", 1);
    // 左の壁
    poly([[17, 14], [43, 20], [43, 100], [17, 140]], plaster(0.6), 1);
    poly([[22, 50], [27, 42], [32, 40], [37, 46], [37, 86], [22, 98]], "W", 1);
    poly([[24, 52], [28, 46], [32, 45], [35, 49], [35, 83], [24, 92]], 0.9, 1);
    seg(29, 48, 29, 86, "W", 1);
    seg(25, 62, 34, 60, "W", 1);
    // 右の壁と格子窓
    poly([[113, 20], [139, 14], [139, 140], [113, 100]], plaster(0.72), 1);
    poly([[119, 44], [123, 38], [128, 36], [133, 41], [133, 74], [119, 68]], "W", 1);
    poly([[121, 46], [124, 42], [128, 41], [131, 45], [131, 70], [121, 66]], 0.92, 1);
    seg(126, 42, 126, 68, "W", 1);
    seg(121, 54, 131, 57, "W", 1);
    // 石段
    let y = 100;
    for (let i = 0; i < 5; i++) {
      const th = [4, 4, 5, 6, 6][i], rh = [3, 3, 3, 4, 4][i], l = 44 - i * 6, r = 112 + i * 6;
      poly([[l, y], [r, y], [r + 4, y + th], [l - 4, y + th]], (x) => (x > 104 + i * 4 ? 0.2 : 0), 1);
      rr(l - 4, y + th, r - l + 9, rh, 0, 0.62 + i * 0.06, 1);
      y += th + rh;
    }
    // 吊りランプの鎖
    for (let yy = 17; yy < 30; yy += 3) ell(98, yy, 1, 2, "W", 1);
    // 日差しの筋
    for (let i = 0; i < 3; i++) seg(46 + i * 7, 20, 44, 28 + i * 10, "W", 1);
  }
  function pot(x, y, s, sway) {
    // 葉
    for (let i = 0; i < 7; i++) {
      const t = -Math.PI * (0.08 + i * 0.14), len = s * (1.25 + (i % 2) * 0.35);
      const ex = x + Math.cos(t) * len + sway * (1 + (i % 3) * 0.4), ey = y - s * 0.6 + Math.sin(t) * len;
      path([[x, y - s * 0.6], [ex, ey]], "K", 1);
      ell(ex, ey, s * 0.46, s * 0.27, i % 2 ? 0.5 : 0.12, 2, t);
      seg(ex - Math.cos(t) * s * 0.3, ey - Math.sin(t) * s * 0.3, ex + Math.cos(t) * s * 0.2, ey + Math.sin(t) * s * 0.2, "K", 1);
    }
    poly([[x - s, y - s * 0.3], [x + s, y - s * 0.3], [x + s * 0.65, y + s * 1.2], [x - s * 0.65, y + s * 1.2]], cyl(x, s, 0.95, 0.4), 2);
    rr(x - s - 1, y - s * 0.55, s * 2 + 3, s * 0.45, 1, cyl(x, s, 0.9, 0.15), 2);
    seg(x - s * 0.55, y + 1, x - s * 0.4, y + s * 0.8, "W", 2);
  }
  function scene(f, a) {
    bake("alley", alley);
    const w = Math.sin(a * 2);
    const lx = 98 + Math.sin(a) * 2;
    poly([[lx - 3, 30], [lx + 3, 30], [lx + 7, 36], [lx + 5, 46], [lx, 50], [lx - 5, 46], [lx - 7, 36]], "K", 2);
    poly([[lx - 4, 36], [lx + 4, 36], [lx + 3, 44], [lx - 3, 44]], (x, y) => ((x + y + (f >> 2)) % 4 ? "W" : "K"), 0);
    seg(lx, 36, lx, 44, "K", 1);
    pot(47, 90, 7, w * 1.5);
    pot(109, 97, 6, Math.sin(a * 2 - 1) * 1.5);
    pot(33, 122, 11, Math.sin(a * 2 - 2) * 2.4);
    pot(123, 126, 10, Math.sin(a * 2 - 3) * 2.2);
    // そよ風に舞う花びら
    for (let i = 0; i < 3; i++) {
      const s = (f + i * 16) % 48;
      const x = 54 + i * 20 + Math.sin(s * 0.26 + i) * 6, y = 24 + s * 2.3;
      ell(x, y, 2, 1, "W", 2, s * 0.4);
    }
    twinkle(f, 6, 92, 104, 5);
    twinkle(f, 30, 56, 120, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_moroccan_blue_alley_mono;
},
function(){
const discus_throwing_cage_mono = (() => {
  // 緑の防護網が囲む陸上円盤投げ場　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  // 左寄りにハイライトがある円柱の陰影
  const cyl = (cx, r, dark, light) => x => dark + (light - dark) * Math.max(0, Math.cos((clamp((x - cx) / r, -1, 1) + 0.4) * 1.25));
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  const POSTS = [[21, 112, 56], [30, 80, 34], [57, 66, 26], [99, 66, 26], [126, 80, 34], [135, 112, 56]];
  function field() {
    ell(78, 112, 65, 31, (x, y) => clamp(0.22 + (y - 110) / 120) + (hash(x, y >> 1) > 0.85 ? 0.3 : 0), 3);
    for (let i = 0; i < 40; i++) {
      const x = 22 + (i * 47) % 112, y = 96 + (i * 29) % 40;
      path([[x - 1, y - 2], [x, y], [x + 2, y - 3]], "K", 1);
    }
    // 落下区域の線
    seg(70, 122, 36, 140, "W", 3);
    seg(86, 122, 120, 140, "W", 3);
    // 投擲サークル
    ell(78, 112, 35, 18, "W", 2);
    ell(78, 112, 31, 15, (x, y) => clamp(0.42 + (x - 78) / 140 - (y - 112) / 80) + (hash(x, y) > 0.9 ? 0.2 : 0), 1);
    seg(48, 111, 63, 111, "W", 2);
    seg(93, 111, 108, 111, "W", 2);
  }
  function discus() {
    ell(90, 119, 11, 5, G(0.7, -0.1), 2);
    ell(90, 118, 6, 2, 0.6, 1);
    ell(90, 118, 2, 1, "W", 0);
  }
  function net(f, a) {
    for (let s = 0; s < POSTS.length - 1; s++) {
      const [x0, b0, t0] = POSTS[s], [x1, b1, t1] = POSTS[s + 1];
      const P = (u, v) => {
        const bulge = Math.sin(v * Math.PI) * Math.sin(u * Math.PI) * Math.sin(a * 2 - s * 1.1 - v * 2) * 3.4;
        return [x0 + (x1 - x0) * u + bulge, t0 + (t1 - t0) * u + ((b0 - t0) + (b1 - b0 - t1 + t0) * u) * v + bulge * 0.6];
      };
      const run = (fn, t) => {
        const p = [];
        for (let i = 0; i <= 8; i++) p.push(P.apply(null, fn(i / 8)));
        path(p, t, 1);
      };
      for (let i = 1; i < 6; i++) {
        run(k => [i / 6, k], "K");
        run(k => [k, i / 6], "K");
      }
      run(k => [k, k], "K");
      run(k => [1 - k, k], "K");
      run(k => [k, 0.035], "W");
      run(k => [k, 0], "K");
      run(k => [k, 0.965], "K");
    }
    for (const [x, b, t] of POSTS) {
      rr(x - 3, t - 2, 7, b - t + 6, 3, cyl(x, 4, 0.9, 0.05), 2);
      rr(x - 4, b + 1, 9, 5, 2, 0.8, 2);
      ell(x, t - 3, 3, 3, "W", 2);
    }
  }
  function flag(x, y, a, ph, tone) {
    seg(x, y - 2, x, y - 18, "K", 3);
    seg(x, y - 3, x, y - 17, "W", 1);
    const top = [], bot = [];
    for (let i = 0; i <= 8; i++) {
      const dx = i * 2.5, w = Math.sin(a * 3 + ph - i * 0.8) * (i / 8) * 3;
      top.push([x + 1 + dx, y - 18 + w]);
      bot.push([x + 1 + dx, y - 8 + w - i * 0.6]);
    }
    poly(top.concat(bot.reverse()), tone, 2);
    path(top.map(p => [p[0], p[1] + 3]), tone === "W" ? "K" : "W", 1);
  }
  function scene(f, a) {
    bake("field", field);
    net(f, a);
    flag(57, 29, a, 0, "W");
    flag(99, 29, a, 2.1, 0.7);
    bake("discus", discus);
    twinkle(f, 12, 94, 116, 5);
    twinkle(f, 34, 30, 32, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return discus_throwing_cage_mono;
},
function(){
const japanese_hanten_padded_mono = (() => {
  // 藍染め格子が温かな冬の中綿半纏　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  // 藍地の格子
  const kasuri = shade => (x, y) => {
    if (x % 9 === 0 || y % 9 === 0) return (x % 9 === 0 && y % 9 === 0) || shade < 0.8 || (x + y) % 2 ? "W" : 0.5;
    if (x % 9 === 1 || y % 9 === 1) return "K";
    return shade;
  };
  function sleeves(a) {
    const w = Math.sin(a * 2), l = Math.round(w * 2.5), r = Math.round(Math.sin(a * 2 - 1.4) * 2.5);
    // 袖
    poly([[46, 26], [24, 34], [10, 90 + l], [20, 98 + l], [36, 96 + l * 0.6], [50, 56]], kasuri(0.72), 3);
    poly([[110, 26], [132, 34], [146, 90 + r], [136, 98 + r], [120, 96 + r * 0.6], [106, 56]], kasuri(0.84), 3);
    poly([[10, 90 + l], [20, 98 + l], [36, 96 + l * 0.6], [35, 88 + l * 0.6], [20, 90 + l], [12, 83 + l]], "K", 1);
    poly([[146, 90 + r], [136, 98 + r], [120, 96 + r * 0.6], [121, 88 + r * 0.6], [136, 90 + r], [144, 83 + r]], "K", 1);
    seg(14, 87 + l, 34, 92 + l * 0.6, "W", 1);
    seg(142, 87 + r, 122, 92 + r * 0.6, "W", 1);
  }
  function bodice() {
    // 身頃
    poly([[46, 24], [62, 18], [94, 18], [110, 24], [113, 80], [118, 136], [98, 141], [78, 137], [58, 141], [38, 136], [43, 80]], kasuri(0.74), 3);
    // 中綿のふくらみ
    path(bez([46, 30], [40, 50], [40, 60], [46, 76]), "K", 2);
    path(bez([110, 30], [116, 50], [116, 60], [110, 76]), "K", 2);
    path(bez([43, 40], [42, 60], [45, 100], [41, 130]), "W", 1);
    path(bez([50, 128], [56, 122], [64, 124], [68, 130]), "K", 2);
    path(bez([90, 130], [96, 124], [104, 122], [110, 128]), "K", 2);
    seg(40, 133, 58, 137, "W", 2);
    seg(116, 133, 98, 137, "W", 2);
  }
  function collar() {
    // 内側の裏地
    poly([[63, 19], [93, 19], [78, 52]], G(0.2, 0), 1);
    // 黒別珍の衿
    poly([[58, 18], [68, 16], [86, 62], [87, 139], [73, 140], [72, 66]], "K", 2);
    poly([[98, 18], [88, 16], [72, 52], [78, 66], [86, 58]], "K", 2);
    seg(61, 20, 75, 66, 0.55, 1);
    path([[76, 68], [76, 137]], 0.55, 1);
    path([[95, 20], [82, 46]], 0.55, 1);
    for (let y = 70; y < 136; y += 6) seg(83, y, 83, y + 2, "W", 1);
    for (let i = 0; i < 7; i++) seg(64 + i * 2.9, 21 + i * 6, 65 + i * 2.9, 23 + i * 6, "W", 1);
    path([[60, 17], [78, 15], [96, 17]], "W", 2, 1);
  }
  function ties(a) {
    const s = Math.sin(a * 2), t = Math.sin(a * 2 - 1.2);
    const cord = (p, hl) => {
      path(p, "K", 10);
      path(p, hl, 6);
      path(p, "W", 2);
    };
    cord(bez([78, 80], [68 + s * 2, 90], [72 + s * 5, 104], [62 + s * 7, 116]), 0.3);
    cord(bez([80, 80], [92 + t * 2, 92], [86 + t * 5, 106], [96 + t * 6, 118]), 0.45);
    for (const [x, y] of [[62 + s * 7, 118], [96 + t * 6, 120]]) {
      poly([[x - 4, y - 3], [x + 4, y - 3], [x + 6, y + 7], [x - 6, y + 7]], 0.35, 2);
      for (let k = -3; k <= 3; k += 3) seg(x + k, y + 2, x + k * 1.3, y + 8, "K", 1);
    }
    for (const sg of [-1, 1]) {
      ell(79 + sg * 13, 76 + sg * s * 1.2, 11, 6, G(0.55, -0.1), 2, sg * 0.45);
      ell(79 + sg * 14, 76 + sg * s * 1.2, 5, 2, "K", 0, sg * 0.45);
      path([[79 + sg * 6, 74], [79 + sg * 17, 75 + sg * 5]], "W", 1);
    }
    rr(73, 73, 13, 11, 4, G(0.5, -0.2), 2);
    seg(76, 79, 82, 79, "K", 1);
  }
  function scene(f, a) {
    sleeves(a);
    bake("bodice", bodice);
    bake("collar", collar);
    ties(a);
    // ぬくもりの印
    for (const [x, ph] of [[26, 0], [130, 24]]) {
      const s = (f + ph) % 48, y = 30 - s * 0.35, p = [];
      for (let i = 0; i <= 6; i++) p.push([x + Math.sin(i * 1.1 + a * 2) * 2.5, y - i * 2]);
      if (s < 36) path(p, "W", 2, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_hanten_padded_mono;
},
function(){
const mexican_champurrado_mug_mono = (() => {
  // とうもろこしとチョコの濃厚温飲料　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, t, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      return ink(t, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  // 左寄りにハイライトがある円柱の陰影
  const cyl = (cx, r, dark, light) => x => dark + (light - dark) * Math.max(0, Math.cos((clamp((x - cx) / r, -1, 1) + 0.4) * 1.25));
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  function beads(list, edge = 1.6) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + edge)) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 96) % 24 >= 16) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.2, y - k, k < h - 7 ? 1.6 : 0.8]);
    }
    beads(list, 1.5);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  function mug() {
    ell(72, 140, 48, 6, 0.55, 2);
    // 取っ手
    const h = bez([108, 76], [146, 66], [146, 126], [104, 120], 24);
    path(h, "K", 19);
    path(h, 0.55, 13);
    path(bez([112, 74], [138, 70], [142, 98], [134, 110], 16), "W", 3);
    // 胴
    const body = [[28, 68], [118, 68]].concat(bez([118, 68], [120, 112], [112, 138], [92, 140], 14), bez([54, 140], [34, 138], [26, 112], [28, 68], 14));
    poly(body, (x, y) => clamp(cyl(72, 46, 0.86, 0.14)(x) + (y - 100) / 260 + (hash(x, y) > 0.92 ? 0.2 : 0)), 3);
    // ジグザグの帯
    const bow = x => Math.round(Math.sqrt(Math.max(0, 1 - (x - 73) * (x - 73) / 2500)) * 6);
    area(29, 86, 117, 114, (x, y) => {
      const v = y - 89 - bow(x);
      if (v < 0 || v > 18 || !g[y * S + x]) return 0;
      if (v < 2 || v > 16) return 1;
      const z = Math.abs((x % 14) - 7);
      return Math.abs(v - 5 - z) <= 2 ? 1 : (v > 12 + (7 - z) / 2 ? ink(0.5, x, y) : 2);
    }, 0);
    path([[35, 76], [35, 84]], "W", 4);
    seg(37, 118, 41, 127, "W", 3);
    // 口と中身
    ell(73, 68, 47, 17, cyl(73, 47, 0.7, 0.05), 3);
    ell(73, 69, 40, 12, 0.93, 2);
    path(bez([36, 72], [44, 82], [100, 83], [112, 71]), "W", 1);
  }
  const BUBBLES = [[50, 68, 4], [57, 72, 3], [63, 66, 5], [73, 73, 4], [79, 65, 3], [47, 73, 2], [68, 74, 2], [58, 62, 2], [101, 71, 3], [95, 75, 2], [72, 60, 2], [39, 68, 2]];
  function cinnamon() {
    cap(88, 68, 122, 24, 7, 7, G(0.72, 0.18), 3);
    path([[87, 62], [118, 23]], "W", 1);
    path([[93, 67], [123, 28]], "K", 2);
    for (let i = 0; i < 4; i++) seg(93 + i * 7, 57 - i * 9, 98 + i * 7, 60 - i * 9, "K", 1);
    ell(122, 24, 6, 5, "W", 2, 0.65);
    ell(122, 24, 3, 2, "K", 0, 0.65);
    dot(123, 24, 2);
  }
  function scene(f, a) {
    bake("mug", mug);
    bake("cinnamon", cinnamon);
    // ふくらんでは消える泡
    BUBBLES.forEach(([x, y, r], i) => {
      const s = Math.sin(a * 2 + i * 2.1);
      const rr0 = r + (s > 0.5 ? 1 : s < -0.6 ? -1 : 0);
      ell(x, y, rr0, rr0 * 0.75, G(0.45, -0.3), 1);
      if (rr0 > 2) dot(x - 1, y - 1, 2);
    });
    ell(88, 71, 9, 3, 0.93, 0);
    path([[82, 70], [95, 70]], "W", 1);
    steam(44, 54, 42, f, 0);
    steam(64, 52, 42, f, 1.9);
    steam(83, 48, 28, f, 3.4);
    twinkle(f, 14, 36, 98, 5);
    twinkle(f, 36, 134, 92, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mexican_champurrado_mug_mono;
},
function(){
const tin_sparkling_wheel_gyro_mono = (() => {
  // 紐を引くと鉄輪で火花が散る円盤ゴマ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  // 左寄りにハイライトがある円柱の陰影
  const cyl = (cx, r, dark, light) => x => dark + (light - dark) * Math.max(0, Math.cos((clamp((x - cx) / r, -1, 1) + 0.4) * 1.25));
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  const CX = 78, CY = 72;
  function stand() {
    ell(78, 139, 25, 5, G(0.8, 0.1), 2);
    seg(66, 137, 90, 137, "W", 1);
    poly([[74, 122], [82, 122], [87, 137], [69, 137]], cyl(78, 9, 0.9, 0.1), 2);
    ell(78, 131, 9, 4, G(0.6, -0.1), 2);
    // 引き紐
    const s = bez([78, 16], [52, 7], [20, 16], [15, 46], 20).concat(bez([15, 46], [12, 66], [24, 94], [14, 118], 16));
    path(s, "K", 5);
    path(s, "W", 2);
    ell(17, 126, 9, 9, "K", 2);
    ell(17, 126, 5, 5, "W", 0);
    ell(17, 126, 3, 3, "K", 0);
  }
  function ringArc(r, t0, t1, c, w) {
    const p = [];
    for (let i = 0; i <= 24; i++) {
      const t = t0 + (t1 - t0) * i / 24;
      p.push([CX + Math.cos(t) * r, CY + Math.sin(t) * r]);
    }
    path(p, c, w);
  }
  function frame() {
    ell(CX, CY, 56, 56, G(0.88, 0.2), 3);
    ell(CX, CY, 46, 46, (x, y) => clamp(0.1 + ((x - 40) + (y - 34)) / 190), 2);
    ringArc(51, Math.PI * 1.02, Math.PI * 1.45, "W", 3);
    ringArc(51, Math.PI * 0.1, Math.PI * 0.36, "W", 1);
    ringArc(46, 0, Math.PI * 2, "K", 2);
  }
  function scene(f, a) {
    bake("stand", stand);
    bake("frame", frame);
    // 回る赤い円盤（1周48コマ×3）
    const rot = f / 48 * Math.PI * 2 * 3;
    ell(CX, CY, 37, 37, 0.62, 3);
    for (let i = 0; i < 6; i++) {
      const t = rot + i * Math.PI / 3;
      const P = (d, r) => [CX + Math.cos(t + d) * r, CY + Math.sin(t + d) * r];
      poly([P(-0.1, 8), P(0.02, 34), P(0.3, 35), P(0.62, 33), P(0.4, 20), P(0.2, 8)], i % 2 ? 0.92 : 0.18, 1);
      const q = P(0.82, 27);
      ell(q[0], q[1], 3, 3, "W", 1);
    }
    ringArc(32, -2.7, -1.7, "W", 2);
    ringArc(32, 0.5, 1.2, "W", 1);
    // 軸
    for (const [y0, h] of [[14, 24], [106, 22]]) {
      rr(CX - 4, y0, 9, h, 3, cyl(CX, 5, 0.85, 0), 2);
      seg(CX - 1, y0 + 3, CX - 1, y0 + h - 4, "W", 1);
    }
    ell(CX, CY, 11, 11, G(0.65, -0.25), 2);
    ell(CX, CY, 4, 4, G(0.9, 0.3), 1);
    dot(CX - 2, CY - 2, 2);
    // ぱちぱち跳ねる火花
    for (let i = 0; i < 9; i++) {
      const s = (f + i * 7) % 16, base = i * 2.39996 + Math.floor((f + i * 7) / 16) % 3 * 0.7;
      if (s > 10) continue;
      const r = 46 + s * 1.4, t = base + s * 0.025;
      const x = CX + Math.cos(t) * r, y = CY + Math.sin(t) * r + s * s * 0.06;
      path([[CX + Math.cos(base) * (r - 8), CY + Math.sin(base) * (r - 8) + s * s * 0.03], [x, y]], "W", 1, 1);
      if (s < 7) spark(x, y, s < 4 ? 3 : 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_sparkling_wheel_gyro_mono;
},
function(){
const murano_glass_candy_ornament_mono = (() => {
  // 縞がねじれるヴェネツィア硝子飴飾り　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  const C = Math.cos(-0.56), D = Math.sin(-0.56);
  const P = (u, v) => [78 + u * C - v * D, 78 + u * D + v * C];
  function ends() {
    for (const s of [-1, 1]) {
      const Q = (u, v) => P(Math.sign(u) * (40 + (Math.abs(u) - 40) * 0.72), v * 0.85);
      const fan = [Q(s * 40, -7), Q(s * 55, -18), Q(s * 68, -27), Q(s * 65, -13), Q(s * 72, -5), Q(s * 66, 4), Q(s * 72, 14), Q(s * 65, 17), Q(s * 66, 28), Q(s * 53, 19), Q(s * 40, 7)];
      poly(fan, (x, y, l) => 0.34 - l * 0.45, 3);
      for (const v of [-19, -8, 4, 17]) {
        path(bez(Q(s * 43, v * 0.25), Q(s * 50, v * 0.3), Q(s * 56, v * 0.9), Q(s * 66, v * 1.1)), "K", 2);
        path(bez(Q(s * 46, v * 0.25 + 3), Q(s * 52, v * 0.4 + 3), Q(s * 57, v * 0.85 + 3), Q(s * 63, v + 4)), "W", 1);
      }
      const n = Q(s * 40, 0);
      ell(n[0], n[1], 6, 11, G(0.75, 0), 2, -0.56);
      path([Q(s * 40, -8), Q(s * 41, 8)], "W", 1);
    }
  }
  function scene(f, a) {
    bake("ends", ends);
    const shift = f / 48 * 48;
    // ねじれ縞の胴（縞模様が回って見える）
    area(30, 30, 126, 126, (x, y) => {
      const u = (x - 78) * C + (y - 78) * D, v = -(x - 78) * D + (y - 78) * C;
      const d = u * u / (41 * 41) + v * v / (29 * 29);
      if (d > 1) return 0;
      const lat = Math.asin(clamp(v / (29 * Math.sqrt(Math.max(0.02, 1 - u * u / 1681))), -1, 1));
      let s = ((lat * 15 + u * 0.55 + shift) % 24 + 24) % 24;
      const rim = d > 0.72 ? (d - 0.72) * 1.4 : 0;
      const shade = clamp(v / 52 + u / 190);
      if (s < 2 || (s >= 8 && s < 9)) return 1;
      if (s < 8) return ink(0.82 + rim, x, y);
      if (s < 14) return ink(clamp(rim + shade * 0.5), x, y);
      if (s < 15) return 1;
      if (s < 19) return ink(0.45 + shade * 0.6 + rim, x, y);
      return ink(clamp(0.1 + rim + shade), x, y);
    }, 3);
    // 曲面を走る光沢
    path(bez(P(-31, -10), P(-22, -23), P(8, -28), P(27, -17)), "W", 4, 1);
    path(bez(P(-20, 21), P(-4, 26), P(16, 25), P(27, 17)), "W", 2);
    const u = -34 + (f % 24) * 3;
    if (u < 34) {
      const h = 29 * Math.sqrt(1 - u * u / 1681) - 4;
      path(bez(P(u + 4, -h), P(u - 5, -h * 0.4), P(u - 5, h * 0.4), P(u + 1, h)), "W", 3);
    }
    const hl = P(-18, -14);
    ell(hl[0], hl[1], 7, 4, "W", 1, -0.56);
    twinkle(f, 0, 30, 36, 9);
    twinkle(f, 16, 116, 118, 7);
    twinkle(f, 30, 64, 57, 6);
    twinkle(f, 38, 104, 130, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return murano_glass_candy_ornament_mono;
},
function(){
const raw_indigo_vat_foam_mono = (() => {
  // 紫青の泡の花が咲く藍甕の染液素材　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  // 左寄りにハイライトがある円柱の陰影
  const cyl = (cx, r, dark, light) => x => dark + (light - dark) * Math.max(0, Math.cos((clamp((x - cx) / r, -1, 1) + 0.4) * 1.25));
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  function vat() {
    ell(78, 137, 56, 8, 0.6, 2);
    const body = [[16, 66], [140, 66]].concat(bez([140, 66], [150, 98], [132, 132], [108, 139], 16), bez([48, 139], [24, 132], [6, 98], [16, 66], 16));
    poly(body, (x, y) => clamp(cyl(78, 68, 0.9, 0.2)(x) + (y - 98) / 200 + (hash(x >> 1, y >> 1) > 0.86 ? 0.18 : 0)), 3);
    // 藍の帯と垂れた染み
    path(bez([14, 92], [34, 116], [122, 116], [142, 92], 30), "K", 5);
    path(bez([15, 98], [36, 122], [120, 122], [141, 98], 30), "W", 1);
    for (const [x, h] of [[40, 14], [47, 8], [110, 19]]) {
      seg(x, 82, x, 82 + h, "K", 4);
      ell(x, 83 + h, 3, 4, "K", 0);
      dot(x - 1, 82 + h, 2);
    }
    path(bez([20, 80], [22, 98], [28, 112], [38, 124]), "W", 3);
    // 口縁
    ell(78, 66, 65, 24, cyl(78, 65, 0.65, 0), 3);
    ell(78, 67, 55, 18, "K", 2);
    ell(78, 70, 52, 15, 0.9, 0);
    path(bez([32, 76], [48, 88], [108, 88], [124, 75], 24), "W", 1);
    for (const x of [30, 56, 100]) seg(x, 74, x + 9, 74, "W", 1);
  }
  // 藍の花（泡の盛り上がり） [x, y, 半径]
  const FOAM = [
    [78, 34, 9], [66, 40, 10], [91, 40, 10], [55, 50, 9], [78, 47, 12], [101, 51, 9],
    [65, 56, 11], [92, 57, 11], [47, 60, 8], [109, 61, 8], [78, 63, 11], [56, 67, 9],
    [101, 68, 9], [68, 72, 8], [89, 72, 8], [40, 68, 5], [117, 69, 5]
  ];
  function bubble(x, y, r) {
    ell(x, y, r, r, (px, py, l) => clamp(0.95 - l * 1.02), 2);
    if (r > 3) {
      ell(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.18, "W", 0);
      dot(x + r * 0.45, y + r * 0.4, 2);
      dot(x + r * 0.25, y + r * 0.6, 2);
    }
  }
  function scene(f, a) {
    bake("vat", vat);
    FOAM.forEach(([x, y, r], i) => {
      const s = Math.sin(a * 2 + i * 1.7);
      bubble(x, y - (s > 0.3 ? 1 : 0), r + (s > 0.7 ? 1 : 0));
    });
    // 縁でふつふつ湧く泡
    [[33, 72], [125, 71], [46, 78], [112, 78], [60, 81], [96, 81], [78, 80], [28, 65], [128, 62]].forEach(([x, y], i) => {
      const s = (f + i * 11) % 24;
      if (s < 17) {
        const r = 1 + Math.min(4, s / 3.5);
        ell(x, y - r * 0.5, r, r, G(0.6, -0.4), 1);
        dot(x - 1, y - r * 0.5 - 1, 2);
      } else if (s < 21) {
        const d = s - 14;
        for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1.4], [-1.3, 0], [1.3, 0]]) dot(x + dx * d, y - 3 + dy * d, 2);
      }
    });
    twinkle(f, 6, 72, 42, 5);
    twinkle(f, 22, 97, 53, 4);
    twinkle(f, 38, 58, 62, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_indigo_vat_foam_mono;
},
function(){
const indian_bansuri_flute_mono = (() => {
  // 赤金糸を巻いたインドの竹横笛バンスリ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  function beads(list, edge = 1.6) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + edge)) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  const X0 = 30, Y0 = 115, X1 = 122, Y1 = 42;
  const L = Math.hypot(X1 - X0, Y1 - Y0), UX = (X1 - X0) / L, UY = (Y1 - Y0) / L;
  const P = (s, v) => [X0 + UX * s - UY * v, Y0 + UY * s + UX * v];
  function band(s0, s1, r, tone) {
    poly([P(s0, -r), P(s1, -r), P(s1, r), P(s0, r)], tone, 2);
  }
  function flute() {
    // 竹の管（軸に沿った円柱の陰影）
    area(14, 30, 134, 136, (x, y) => {
      const s = (x - X0) * UX + (y - Y0) * UY, v = -(x - X0) * UY + (y - Y0) * UX;
      if (s < 0 || s > L || Math.abs(v) > 10) return 0;
      let d = v < -6 ? 0.22 : v < -2 ? 0 : v < 4 ? 0.24 : v < 7 ? 0.55 : 0.82;
      if (hash(Math.round(s / 6), Math.round(v)) > 0.84 && v > -2) d += 0.3;
      return ink(d, x, y);
    }, 3);
    // 節
    for (const s of [34, 92]) {
      path([P(s, -10), P(s + 1.5, 0), P(s, 10)], "K", 2);
      path([P(s + 3, -9), P(s + 4.5, 0), P(s + 3, 9)], "W", 1);
    }
    // 指孔
    for (let i = 0; i < 7; i++) {
      const p = P(38 + i * 8.4 + (i > 5 ? 1 : 0), -0.5);
      ell(p[0], p[1], 3, 3, "K", 0);
      dot(p[0] + 1, p[1] + 2, 2);
      dot(p[0] + 2, p[1] + 1, 2);
    }
    // 吹き口
    const m = P(108, -0.5);
    ell(m[0], m[1], 5, 4, "K", 0, -0.7);
    ell(m[0], m[1] - 1, 2, 1, "W", 0, -0.7);
    // 赤金の飾り糸
    for (const [s, w] of [[0, 7], [14, 10], [99, 4], [115, 10]]) {
      band(s, s + w, 11, 0.85);
      for (let k = 1.5; k < w; k += 3) path([P(s + k, -10), P(s + k + 1, 0), P(s + k, 10)], "W", 1);
    }
    const e = P(L, 0);
    ell(e[0], e[1], 5, 11, "W", 2, Math.atan2(UY, UX));
    ell(e[0], e[1], 2, 7, "K", 0, Math.atan2(UY, UX));
  }
  function tassel(a) {
    const [kx, ky] = P(19, 11);
    const sw = Math.sin(a * 2) * 5;
    const bx = kx + 4 + sw, by = ky + 12;
    path(bez([kx, ky], [kx + 3, ky + 5], [bx, by - 9], [bx, by]), "K", 4);
    path(bez([kx, ky], [kx + 3, ky + 5], [bx, by - 9], [bx, by]), "W", 1);
    poly([[bx - 3, by + 2], [bx + 3, by + 2], [bx + 9 + sw * 0.4, by + 16], [bx - 8 + sw * 0.4, by + 16]], 0.6, 2);
    for (let i = -2; i <= 2; i++) seg(bx + i, by + 7, bx + i * 3.4 + sw * 0.4, by + 15, i % 2 ? "W" : "K", 1);
    ell(bx, by + 1, 5, 4, G(0.8, -0.1), 2);
    seg(bx - 3, by + 5, bx + 3, by + 5, "K", 2);
  }
  function note(x, y, double) {
    const head = (hx, hy) => { ell(hx, hy, 5, 4, "K", 0, -0.4); ell(hx - 1, hy - 1, 1, 1, "W", 0); };
    const halo = (x0, y0, x1, y1, w) => path([[x0, y0], [x1, y1]], "W", w + 4);
    const w = double ? 14 : 0;
    halo(x, y, x, y, 7); halo(x + 4, y - 1, x + 4, y - 17, 2);
    if (double) { halo(x + w, y - 3, x + w, y - 3, 7); halo(x + w + 4, y - 4, x + w + 4, y - 20, 2); halo(x + 4, y - 17, x + w + 4, y - 20, 3); }
    else halo(x + 4, y - 17, x + 10, y - 10, 2);
    head(x, y);
    seg(x + 4, y - 1, x + 4, y - 17, "K", 2);
    if (double) {
      head(x + w, y - 3);
      seg(x + w + 4, y - 4, x + w + 4, y - 20, "K", 2);
      seg(x + 4, y - 17, x + w + 4, y - 20, "K", 4);
    } else path([[x + 4, y - 17], [x + 9, y - 13], [x + 9, y - 8]], "K", 2);
  }
  function scene(f, a) {
    bake("flute", flute);
    tassel(a);
    // 吹き口から漂う音の粒
    [[72, 62, 0, true], [44, 74, 16, false], [92, 50, 32, false]].forEach(([x, y, lag, dbl]) => {
      const s = (f + lag) % 48;
      const nx = x - s * 0.4 + Math.sin(s * 0.22) * 4, ny = y - s * 0.42;
      if (s > 2 && s < 42) note(nx, ny, dbl);
      else spark(nx, ny, 3);
    });
    const list = [];
    for (let i = 0; i < 7; i++) {
      const s = (f + i * 7) % 48, t = s / 48;
      list.push([92 - t * 70 + Math.sin(t * 9 + i) * 6, 52 - t * 30 + (i % 3) * 7, s < 36 ? 2 : 1]);
    }
    beads(list, 1.4);
    twinkle(f, 10, 118, 49, 5);
    twinkle(f, 34, 48, 103, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return indian_bansuri_flute_mono;
},
function(){
const copper_egg_whisk_bowl_mono = (() => {
  // 銅の丸ボウルと泡立つメレンゲ鉢　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, t, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      return ink(t, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  // 左寄りにハイライトがある円柱の陰影
  const cyl = (cx, r, dark, light) => x => dark + (light - dark) * Math.max(0, Math.cos((clamp((x - cx) / r, -1, 1) + 0.4) * 1.25));
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  function bowlBody() {
    ell(76, 138, 40, 5, 0.55, 2);
    rr(55, 127, 44, 12, 4, cyl(76, 22, 0.92, 0.2), 2);
    const body = [[12, 82], [142, 82]].concat(bez([142, 82], [138, 116], [110, 134], [77, 134], 18), bez([77, 134], [44, 134], [16, 116], [12, 82], 18));
    poly(body, (x, y) => {
      const u = (x - 77) / 65, v = (y - 82) / 52;
      let d = cyl(77, 66, 0.88, 0.22)(x) + Math.max(0, u * u + v * v - 0.55) * 0.45;
      if (hash(x >> 2, y >> 2) > 0.8) d += 0.12;
      return clamp(d);
    }, 3);
    // 銅の鋭い反射と槌目
    path(bez([22, 90], [27, 112], [40, 124], [56, 129]), "W", 4);
    path(bez([33, 92], [36, 104], [42, 112], [50, 118]), "W", 1);
    path(bez([134, 92], [128, 110], [116, 122], [102, 128]), "W", 1);
    for (let i = 0; i < 16; i++) {
      const x = 46 + (i * 23) % 72, y = 94 + (i * 13) % 30;
      path([[x - 2, y], [x, y - 2], [x + 2, y - 2]], "W", 1);
      path([[x - 1, y + 2], [x + 2, y + 1]], "K", 1);
    }
    // 口の奥
    ell(77, 82, 65, 16, "K", 3);
    ell(77, 83, 60, 12, 0.6, 0);
  }
  function lip() {
    const p = [];
    for (let i = 0; i <= 30; i++) {
      const t = Math.PI * i / 30;
      p.push([77 + Math.cos(t) * 64, 83 + Math.sin(t) * 15]);
    }
    path(p, "K", 9);
    path(p, 0.25, 5);
    path(p.slice(14, 28), "W", 3);
  }
  function peak(x, y, w, h, lean) {
    const tipx = x + lean, tipy = y - h;
    const shape = bez([x - w, y], [x - w * 0.9, y - h * 0.55], [x - w * 0.1, y - h * 0.5], [tipx, tipy], 12)
      .concat(bez([tipx, tipy], [x + w * 0.35, y - h * 0.75], [x + w, y - h * 0.45], [x + w, y], 12));
    shape.push([x + w * 0.6, y + 7], [x - w * 0.6, y + 7]);
    poly(shape, (px, py) => clamp((px - x) / w * 0.42 - 0.05 + (py - y + 4) / 40), 3);
    path(bez([x - w * 0.5, y - 2], [x - w * 0.45, y - h * 0.45], [x, y - h * 0.5], [tipx - 1, tipy + 4]), "W", 2);
    path(bez([x + w * 0.45, y], [x + w * 0.45, y - h * 0.35], [x + w * 0.15, y - h * 0.55], [tipx, tipy + 3]), "K", 1);
  }
  function whisk(a) {
    const bx = 96 + Math.sin(a * 2) * 4, by = 74;
    const hx = 132 - Math.sin(a * 2) * 3, hy = 22 + Math.cos(a * 2) * 2;
    const L = Math.hypot(hx - bx, hy - by), ux = (hx - bx) / L, uy = (hy - by) / L;
    const P = (s, v) => [bx + ux * s - uy * v, by + uy * s + ux * v];
    // 回転する針金の輪
    for (let i = 0; i < 4; i++) {
      const w = Math.cos(a * 3 + i * Math.PI / 4) * 16;
      const wire = bez(P(36, 0), P(24, w * 1.3), P(-8, w * 1.1), P(-8, 0), 18);
      path(wire, "K", 4);
      path(wire, "W", 1);
    }
    const [sx, sy] = P(36, 0), [ex, ey] = P(48, 0);
    cap(sx, sy, ex, ey, 4, 5, G(0.6, -0.2), 2);
    cap(ex, ey, hx, hy, 6, 6, G(0.9, 0.15), 3);
    path([P(52, -3), P(L - 2, -3)], "W", 1);
    for (let k = 0; k < 3; k++) path([P(51 + k * 4, -5), P(51 + k * 4, 5)], "K", 2);
    ell(hx + ux * 2, hy + uy * 2, 4, 4, "W", 2);
    ell(hx + ux * 2, hy + uy * 2, 1, 1, "K", 0);
  }
  function scene(f, a) {
    bake("bowl", bowlBody);
    const w = k => Math.sin(a * 3 + k) * 2.5;
    peak(104, 72, 19, 24, 3 + w(0));
    peak(52, 74, 22, 36, -2 + w(1.5));
    peak(78, 76, 23, 46, 5 + w(3));
    whisk(a);
    peak(30, 82, 17, 20, -1 + w(4));
    peak(62, 86, 20, 22, 3 + w(2));
    peak(96, 87, 19, 18, -3 + w(5));
    peak(122, 83, 14, 16, 2 + w(0.7));
    bake("lip", lip);
    twinkle(f, 4, 40, 110, 6);
    twinkle(f, 20, 68, 45, 5);
    twinkle(f, 36, 116, 112, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return copper_egg_whisk_bowl_mono;
},
function(){
const fx_prism_shard_shatter_mono = (() => {
  // 虹色の菱形結晶片が弾け散る破砕光　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }

  // 結晶片の面の模様（虹の色味を網点・線で描き分ける）
  const FACES = [
    ["W", 0.5], [0.25, 0.88], [(x, y) => ((x + y) % 4 === 0 ? "K" : "W"), "K"], [(x, y) => (x % 3 === 0 && y % 3 === 0 ? "W" : "K"), 0.35],
    [(x, y) => (y % 3 === 0 ? "K" : "W"), 0.65], [0.12, (x, y) => ((x - y + 160) % 3 === 0 ? "K" : "W")]
  ];
  function shard(cx, cy, len, wid, rot, kind) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    const tip = P(len, 0), tail = P(-len * 0.7, 0), l = P(-len * 0.1, -wid), r = P(len * 0.1, wid);
    const [a, b] = FACES[kind % FACES.length];
    poly([tip, r, tail, l], a, 3);
    poly([tip, r, tail], b, 0);
    path([tail, P(0, 0), tip], "K", 1);
    path([l, P(0, 0), r], "K", 1);
    path([P(len * 0.7, -wid * 0.12), P(-len * 0.05, -wid * 0.62), P(-len * 0.45, -wid * 0.2)], "W", 1);
  }
  function burst(r0, r1, n, rot, short) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const t = rot + i * Math.PI / n, r = i % 2 ? r1 : (i % 4 ? r0 * short : r0);
      p.push([78 + Math.cos(t) * r, 78 + Math.sin(t) * r]);
    }
    return p;
  }
  function scene(f, a) {
    // 衝撃の輪
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48, r = 24 + p * 36;
      const n = Math.ceil(r * 6);
      for (let i = 0; i < n; i++) {
        const t = i / n * Math.PI * 2;
        if ((i >> 3) % (p > 0.5 ? 3 : 2) === 0) continue;
        const x = 78 + Math.cos(t) * r, y = 78 + Math.sin(t) * r;
        dot(x, y, 1);
        if (p < 0.6) dot(x, y + 1, 1);
      }
    }
    // 放射状に飛ぶ大きな破片
    for (let i = 0; i < 9; i++) {
      const p = ((f + i * 21) % 48) / 48;
      const t = i * Math.PI * 2 / 9 + 0.25;
      const r = 20 + p * 44;
      const size = Math.sin(Math.min(1, p * 1.25 + 0.14) * Math.PI);
      if (size < 0.22) { spark(78 + Math.cos(t) * r, 78 + Math.sin(t) * r, 2 + size * 12); continue; }
      shard(78 + Math.cos(t) * r, 78 + Math.sin(t) * r, 9 + size * 13, 3 + size * 8, t + Math.sin(p * Math.PI * 2 + i) * 0.9, i);
    }
    // 小さなかけら
    for (let i = 0; i < 12; i++) {
      const p = ((f * 2 + i * 29) % 48) / 48, t = i * 2.39996, r = 20 + p * 46;
      const x = 78 + Math.cos(t) * r, y = 78 + Math.sin(t) * r;
      if (p < 0.75) shard(x, y, 5, 2.5, t + p * 7, i + 2);
      else spark(x, y, 2);
    }
    // 中央の閃光
    const beat = 0.5 - 0.5 * Math.cos(a * 4);
    poly(burst(24 + beat * 7, 8, 8, a * 0.25, 0.64), "W", 3);
    poly(burst(17 + beat * 4, 7, 8, -a * 0.25 + 0.39, 0.7), (x, y) => clamp((Math.hypot(x - 78, y - 78) - 7) / 18), 0);
    ell(78, 78, 7 + beat * 2, 7 + beat * 2, "W", 1);
    ell(78, 78, 3, 3, (x, y) => ((x + y) % 2 ? "K" : "W"), 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_prism_shard_shatter_mono;
}
]);
