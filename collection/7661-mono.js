window.pixelBatch("7661-mono",[
function(){
const velvet_ring_cushion_mono = (() => {
  // 金の房が四隅に付いた赤い指輪の枕飾り　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const cyl = (cx, half, lo, hi) => x => {
    const u = clamp(((x - cx) / half + 1) / 2) * 2 - 1;
    return lo + (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.35));
  };
  const grad = (x0, y0, x1, y1, a, b) => (x, y) => {
    const dx = x1 - x0, dy = y1 - y0;
    return a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1));
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;

  const rim = () => bez([17, 96], [52, 88], [78, 68], 16)
    .concat(bez([78, 68], [104, 88], [139, 96], 16))
    .concat(bez([139, 96], [106, 105], [78, 124], 16))
    .concat(bez([78, 124], [50, 105], [17, 96], 16));

  function pillow() {
    const top = rim();
    // 厚み
    poly(bez([17, 96], [28, 116], [78, 135], 16).concat(bez([78, 135], [128, 116], [139, 96], 16)).concat(bez([139, 96], [106, 105], [78, 124], 12)).concat(bez([78, 124], [50, 105], [17, 96], 12)),
      (x, y) => (x < 78 ? 0.26 - (y - 110) * 0.006 : 0.1), 2);
    // ビロードの上面
    poly(top, (x, y) => {
      const u = (x - 78) / 61, v = (y - 96) / 28;
      const puff = Math.max(0, 1 - Math.hypot(u + 0.34, v + 0.28) * 1.5);
      const dip = Math.max(0, 1 - Math.hypot((x - 80) / 30, (y - 96) / 11));
      return 0.17 + puff * 0.6 - dip * 0.2 + (Math.hypot(u, v) > 0.82 ? 0.14 : 0) + (hash(x, y) > 0.94 ? 0.3 : 0);
    }, 2);
    path(top, "K", 3.4);
    path(top, (x, y) => ((x + y) % 4 < 2 ? "W" : 0.3), 1.6);
    // しわ
    for (const [a, b, c] of [[[30, 96], [44, 95], [52, 98]], [[126, 96], [112, 95], [104, 99]], [[78, 114], [76, 108], [70, 105]], [[78, 76], [77, 82], [72, 85]]]) path(bez(a, b, c, 8), "K", 1.6);
  }

  function tassel(x, y, sway, len) {
    const ex = x + sway, ey = y + len;
    seg(x, y, x + sway * 0.3, y + 6, "K", 2.4);
    poly([[x + sway * 0.3 - 4, y + 9], [x + sway * 0.3 + 4, y + 9], [ex + 8, ey], [ex - 8, ey]],
      (px, py) => {
        const u = px - x - sway * (py - y) / len;
        return ((Math.round(u) % 3) + 3) % 3 === 0 ? "K" : u < -1 ? 0.95 : 0.55;
      }, 2);
    ell(x + sway * 0.3, y + 7, 5, 4.5, ball(x - 2, y + 5, 7, 6, 0.3, 1.3), 2);
    seg(x + sway * 0.3 - 4, y + 11, x + sway * 0.3 + 4, y + 11, "K", 1.6);
  }

  function ribbon() {
    for (const s of [-1, 1]) {
      poly([[78, 97], [78 + s * 8, 98], [78 + s * 17, 112], [78 + s * 12, 111], [78 + s * 9, 116], [78, 100]], s < 0 ? 0.9 : 0.55, 2);
      poly([[78, 96], [78 + s * 11, 87], [78 + s * 23, 87], [78 + s * 24, 99], [78 + s * 13, 103]], grad(55, 84, 101, 104, 1.1, 0.45), 2);
      path([[78 + s * 5, 96], [78 + s * 17, 94]], "K", 1.6);
    }
    rr(72, 91, 13, 11, 3, ball(75, 94, 10, 9, 0.5, 1.2), 2);
  }

  function ring() {
    shape(52, 40, 104, 94, (x, y) => {
      const a = Math.hypot((x - 78) / 24.5, (y - 66) / 26), b = Math.hypot((x - 78) / 15.5, (y - 66) / 17.5);
      return a <= 1 && b >= 1;
    }, (x, y) => {
      const a = Math.atan2(y - 66, x - 78);
      const l = 0.5 + 0.55 * Math.cos(a * 2 + 2.3) + 0.2 * Math.cos(a * 5);
      return Math.hypot((x - 78) / 20, (y - 66) / 21.7) < 0.93 ? 1.05 - l * 0.7 : l;
    }, 2);
    // 石座と宝石
    poly([[68, 36], [88, 36], [84, 45], [72, 45]], cyl(78, 10, 0.2, 1.1), 2);
    poly([[63, 25], [70, 15], [86, 15], [93, 25], [78, 40]], "W", 2);
    poly([[63, 25], [73, 25], [78, 40]], 0.55, 0);
    poly([[73, 25], [83, 25], [78, 40]], 0.9, 0);
    poly([[83, 25], [93, 25], [78, 40]], 0.2, 0);
    poly([[70, 16], [73, 25], [63, 25]], 0.75, 0);
    poly([[86, 16], [93, 25], [83, 25]], 0.35, 0);
    seg(63, 25, 93, 25, "K", 1.2);
    for (const [a, b] of [[73, 25], [83, 25]]) seg(a, b, 78, 40, "K", 1.2), seg(a, b, a < 78 ? 70 : 86, 15, "K", 1.2), seg(a, b, 78, 15, "K", 1);
  }

  function art(t) {
    const sway = Math.sin(TAU * t / P) * 5;
    tassel(78, 70, sway * 0.5, 22);
    bake("pillow", pillow);
    // 指輪の落ち影
    ell(82, 93, 24, 5, 0.06, 0);
    bake("ribbon", ribbon);
    bake("ring", ring);
    tassel(23, 97, sway * 0.8, 30);
    tassel(133, 97, Math.sin(TAU * t / P - 0.7) * 4, 30);
    tassel(78, 123, Math.sin(TAU * t / P - 1.4) * 4, 20);
    twinkle(t, P, 2, 71, 20, 13, 14);
    twinkle(t, P, 24, 92, 29, 9, 12);
    twinkle(t, P, 36, 57, 60, 7, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return velvet_ring_cushion_mono;
},
function(){
const stained_veneer_sheets_mono = (() => {
  // 木目が鮮やかな薄板突板の三色シート束　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;
  const PX = 78, PY = 130, LEN = 100, HW = 17;

  const wood = [[], [], []];
  function grain(kind, u, v) {
      let l;
      if (kind === 0) {
        // 白木: 細い柾目と節
        const knot = Math.hypot((u - 72) / 2.6, v + 3);
        const w = v + Math.sin(u * 0.07) * 2.2 + Math.max(0, 1 - knot / 9) * 6 * Math.sign(v + 3);
        l = ((w % 6.5) + 6.5) % 6.5 < 1 ? 0.35 : 0.95;
        if (knot < 3.6) l = 0.15;
      } else if (kind === 1) {
        // 蜂蜜色: 山形の年輪
        const r = u + v * v * 0.13 + Math.sin(v * 0.7) * 1.6;
        const m = ((r % 12) + 12) % 12;
        l = m < 1.6 ? 0.12 : m < 4 ? 0.45 : 0.72;
        if (Math.abs(v) < 0.8 && u < 40) l = 0.3;
      } else {
        // 濃茶: うねる木目
        const w = v + Math.sin(u * 0.11) * 4 + Math.sin(u * 0.29 + v * 0.2) * 1.6;
        const m = ((w % 7) + 7) % 7;
        l = m < 1.3 ? 0.55 : m < 2.6 ? 0.22 : 0.08;
        if (hash(u | 0, v | 0) > 0.93) l = 0;
      }
      return l;
  }

  // 傾き th の薄板。bend は先端のしなり
  function sheet(th, bend, kind, gl) {
    const s = Math.sin(th), c = Math.cos(th);
    let u = 0, v = 0; // 板の上の座標
    const tip = [PX + s * LEN + c * bend, PY - c * LEN + s * bend];
    const ex = c * HW + 2, ey = Math.abs(s) * HW + 2;
    const xs = [PX - ex - 6, PX + ex + 6, tip[0] - ex, tip[0] + ex], ys = [PY + 14, tip[1] - ey];
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - PX, dy = y - PY;
      u = dx * s - dy * c;
      if (u < -10 || u > LEN) return false;
      const k = u > 0 ? u / LEN : 0;
      v = dx * c + dy * s - bend * k * k;
      return u >= -10 && u <= LEN && Math.abs(v) <= HW - Math.max(0, 14 - u) * 0.3;
    }, () => {
      const glow = Math.max(0, 1 - Math.abs(u - gl + v * 0.8) / 10);
      if (v > HW - 3.5) return kind === 2 ? 0.55 : 0.2;
      const k = (Math.round(u) + 12) * 48 + Math.round(v) + 24, tbl = wood[kind];
      const l = tbl[k] !== undefined ? tbl[k] : (tbl[k] = grain(kind, Math.round(u), Math.round(v)));
      return l + glow * glow * 0.5;
    }, 3);
  }

  function art(t) {
    const ph = TAU * t / P;
    const gl = -20 + (t * 170) / P;
    sheet(-0.46 - Math.sin(ph) * 0.015, -Math.sin(ph) * 7, 0, gl);
    sheet(0.02, Math.sin(ph - 1.2) * 5, 1, gl - 14);
    sheet(0.47 + Math.sin(ph - 2) * 0.015, Math.sin(ph - 2.2) * 6, 2, gl - 28);
    // 要の鋲
    ell(PX, PY, 8.5, 8.5, ball(PX - 3, PY - 3, 11, 11, 0.15, 1.25), 2);
    ell(PX, PY, 3.6, 3.6, 0.4, 1.5);
    seg(PX - 2, PY + 2, PX + 2, PY - 2, "K", 1.4);
    twinkle(t, P, 10, 37, 50, 7, 10);
    twinkle(t, P, 24, 79, 31, 7, 10);
    twinkle(t, P, 40, 75, 127, 6, 8);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_veneer_sheets_mono;
},
function(){
const taisho_koto_keys_mono = (() => {
  // 数字ボタンと弦が並ぶ大正生まれの大正琴　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const grad = (x0, y0, x1, y1, a, b) => (x, y) => {
    const dx = x1 - x0, dy = y1 - y0;
    return a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1));
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;

  // u: 長手方向 0..1, s: 奥→手前 0..1
  const at = (u, s) => [11 + 108 * u + 22 * s, 86 - 50 * u + 26 * s];
  const lacquer = (lo, hi) => (x, y) => {
    const v = y + x * 0.44 + Math.sin(x * 0.09) * 2.5;
    const l = grad(10, 90, 140, 40, lo, hi)(x, y);
    return ((v % 7) + 7) % 7 < 1.2 ? l + 0.3 : l;
  };

  function box() {
    const down = (p, h) => [p[0], p[1] + h];
    const A = at(0, 0), B = at(1, 0), C = at(1, 1), D = at(0, 1);
    poly([D, C, down(C, 22), down(D, 22)], lacquer(0.08, 0.34), 2);
    poly([A, D, down(D, 22), down(A, 22)], 0.06, 2);
    poly([A, B, C, D], lacquer(0.3, 0.6), 2);
    seg(D[0], D[1] + 1, C[0], C[1] + 1, "W", 1.6);
    path([at(0, 0.04), at(1, 0.04)], "W", 1);
    // 前面の飾り
    path([down(D, 17), down(C, 17)], "W", 1.2);
    for (let i = 1; i < 8; i++) {
      const p = down(at(i / 8, 1), 9);
      poly([[p[0], p[1] - 4], [p[0] + 4, p[1] - 2], [p[0], p[1] + 4], [p[0] - 4, p[1] + 2]], "W", 1);
      dot(p[0], p[1], "K");
    }
    // 両端の金具
    for (const u of [0.04, 0.93]) poly([at(u, 0.06), at(u + 0.045, 0.06), at(u + 0.045, 0.94), at(u, 0.94)], grad(10, 40, 150, 110, 1.1, 0.5), 2);
    // 脚
    for (const u of [0.04, 0.9]) {
      const p = down(at(u, 1), 23);
      rr(p[0], p[1], 9, 7, 2, 0.15, 2);
    }
  }

  function art(t) {
    bake("box", box);
    const n = Math.floor(t / 6), press = [0, 2, 4, 1, 5, 3, 6, 2][n];
    const push = [2, 5, 5, 4, 2, 0][t % 6];
    // 金属弦
    for (let k = 0; k < 4; k++) {
      const s = 0.38 + k * 0.15, p = [];
      const amp = (6 - (t % 6)) * 0.32 * (k % 2 ? 1 : -1);
      for (let i = 0; i <= 40; i++) {
        const u = 0.07 + i / 40 * 0.87, q = at(u, s);
        p.push([q[0], q[1] + Math.sin(i / 40 * Math.PI) * Math.sin(i * 1.3 + t * 2.4) * amp]);
      }
      path(p, "K", 3);
      path(p, "W", 1);
    }
    // キー台
    poly([at(0.14, 0.04), at(0.83, 0.04), at(0.83, 0.2), at(0.14, 0.2)], 0.1, 2);
    path([at(0.14, 0.06), at(0.83, 0.06)], "W", 1.4);
    // 番号ボタン（文字なしの白丸キー）
    for (let i = 0; i < 7; i++) {
      const u = 0.18 + i * 0.1, root = at(u, 0.12), head = at(u + 0.015, 0.34);
      const down = i === press ? push : 0;
      const x = head[0] + 2, y = head[1] - 19 + down;
      seg(root[0], root[1] - 2, x, y, "K", 5);
      seg(root[0], root[1] - 2, x, y, 0.75, 1.6);
      ell(x, y + 3, 5.2, 4, 0.2, 2);
      ell(x, y, 5.2, 4, ball(x - 2, y - 2, 8, 6, 0.7, 1.3), 1.5);
      ell(x, y, 2, 1.4, i === press ? 0.1 : 0.8, 0);
    }
    // 糸巻き
    for (let i = 0; i < 3; i++) {
      const p = at(0.97, 0.22 + i * 0.3);
      seg(p[0], p[1], p[0] + 8, p[1] - 8, "K", 4.6);
      seg(p[0], p[1], p[0] + 7, p[1] - 7, "W", 1.6);
      ell(p[0] + 10, p[1] - 10, 3.6, 3.6, ball(p[0] + 8, p[1] - 12, 5, 5, 0.3, 1.2), 1.5);
    }
    // 音の粒
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 12) % 24) / 24;
      const x = 34 + i * 30 + u * 8, y = 52 - i * 12 - u * 24;
      if (u < 0.8) {
        ell(x, y, 3.6, 2.8, "K", 0, -0.4);
        seg(x + 3, y, x + 3, y - 12, "K", 1.6);
        path([[x + 3, y - 12], [x + 8, y - 8], [x + 8, y - 5]], "K", 1.8);
      }
    }
    twinkle(t, P, 14, 122, 56, 6, 10);
    twinkle(t, P, 38, 34, 98, 6, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return taisho_koto_keys_mono;
},
function(){
const flamingo_curved_beak_mono = (() => {
  // 濾し取るフラミンゴの曲がり嘴　1bit 12fps 24コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 24;

  const beakTop = [ball(98, 40, 46, 42, 0.45, 1.25)], beakLow = ball(92, 68, 30, 30, 0.2, 0.9);
  const plume = (lo, hi, cx, cy) => (x, y) => {
    const l = ball(cx - 4, cy - 6, 44, 48, lo, hi)(x, y);
    // 羽の重なり
    const row = Math.floor(y / 7), u = ((x + (row % 2) * 4) % 8 + 8) % 8 - 4, v = y - row * 7;
    return Math.abs(v - 5 + u * u * 0.22) < 0.7 && l < 0.9 ? l - 0.4 : l;
  };

  function neck() {
    const spine = bez([30, 136], [2, 92], [34, 70], 14).concat(bez([34, 70], [44, 62], [58, 54], 8));
    const hit = (x, y) => spine.some((p, i) => Math.hypot(x - p[0], y - p[1]) <= 17 - Math.min(1, i / 14) * 5);
    shape(8, 40, 74, 144, (x, y) => y <= 142 && hit(x, y), plume(0.35, 1.2, 34, 92), 3);
    ell(64, 50, 30, 27, plume(0.45, 1.2, 64, 46), 3);
    // 首と頭の継ぎ目をならす
    shape(36, 40, 70, 80, (x, y) => spine.slice(10).some(p => Math.hypot(x - p[0], y - p[1]) <= 9), plume(0.5, 1.2, 56, 52), 0);
    path(spine.slice(2, 17).map(p => [p[0] - 8, p[1] - 2]), "W", 2.4);
  }

  function art(t) {
    const ph = TAU * t / P;
    const bob = Math.round(Math.sin(ph) * 1.5);
    const open = 0.5 - 0.5 * Math.cos(ph * 4);
    const gap = open * 0.17;
    bake("neck", neck, 0, bob);
    const move = p => [p[0], p[1] + bob];
    // 下の嘴（付け根を軸に開閉）
    const rot = p => {
      const dx = p[0] - 84, dy = p[1] - 66, c = Math.cos(gap), s = Math.sin(gap);
      return move([84 + dx * c - dy * s, 66 + dx * s + dy * c]);
    };
    const low = bez([84, 64], [106, 68], [112, 84], 10).concat(bez([112, 84], [116, 100], [122, 110], 8))
      .concat(bez([122, 110], [100, 108], [96, 88], 10)).concat([[82, 74]]).map(rot);
    poly(low, (x, y) => (y > 92 + bob ? (x < 104 ? 0.35 : 0.05) : beakLow(x, y)), 2);
    // 上の嘴
    const up = bez([82, 34], [116, 36], [132, 64], 14).concat(bez([132, 64], [142, 88], [130, 112], 12))
      .concat(bez([130, 112], [120, 98], [116, 80], 10)).concat(bez([116, 80], [108, 64], [84, 64], 10)).map(move);
    poly(up, (x, y) => {
      const edge = y - bob + (x - 120) * 0.45;
      if (edge > 76) return "K";
      if (edge > 72) return 0.3;
      return beakTop[0](x, y - bob);
    }, 3);
    // 嘴の筋と艶
    path(bez([86, 57], [112, 56], [122, 80], 12).map(move), "K", 1.6);
    path(bez([122, 80], [128, 92], [129, 106], 8).map(move), "W", 1.4);
    path(bez([92, 40], [110, 40], [122, 54], 8).map(move), "W", 2);
    path(bez([124, 72], [131, 86], [129, 96], 6).map(move), "W", 2.6);
    seg(96, 47 + bob, 105, 49 + bob, "K", 2.4);
    path(bez([83, 36], [90, 48], [84, 63], 10).map(move), "K", 2.6);
    // 目
    ell(73, 42 + bob, 7, 7, "W", 2);
    ell(73, 42 + bob, 5, 5, 0.7, 0);
    if (t === 17 || t === 18) seg(68, 42 + bob, 78, 42 + bob, "K", 2.6);
    else {
      ell(74, 42 + bob, 3, 3, "K", 0);
      dot(73, 41 + bob, "W"); dot(73, 40 + bob, "W");
    }
    path(bez([62, 34], [73, 28], [86, 36], 8).map(move), "K", 1.4);
    // 水面
    for (let i = 0; i < 4; i++) {
      const y = 119 + i * 7, p = [];
      for (let x = 58 + i * 4; x <= 142 - i * 2; x += 6) p.push([x, y + Math.sin(x * 0.2 - ph * 2 + i * 1.7) * 2.2]);
      path(p, "K", i ? 2 : 3);
      if (i === 0) path(p.map(q => [q[0], q[1] + 3]), "W", 1.4);
    }
    // こし出される水しぶき
    for (let i = 0; i < 5; i++) {
      const u = ((t + i * 5) % 12) / 12, side = i % 2 ? 1 : -1;
      const x = 122 + side * (4 + u * (12 + i * 2)), y = 116 - Math.sin(u * Math.PI) * (8 + i * 2);
      if (u < 0.85) ell(x, y, 1.6, 2, "W", 1.5);
    }
    twinkle(t, P, 6, 108, 45 + bob, 7, 9);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamingo_curved_beak_mono;
},
function(){
const hospital_bed_table_mono = (() => {
  // 車輪でベッド上へ伸びる介護用机　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const cyl = (cx, half, lo, hi) => x => {
    const u = clamp(((x - cx) / half + 1) / 2) * 2 - 1;
    return lo + (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.35));
  };
  const grad = (x0, y0, x1, y1, a, b) => (x, y) => {
    const dx = x1 - x0, dy = y1 - y0;
    return a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1));
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  function wisp(x, y, h, t, P, ph, w) {
    const p = [];
    const u = ((t / P + ph) % 1 + 1) % 1;
    const top = y - h * Math.min(1, u * 1.6 + 0.12), bot = y - h * Math.max(0, u * 1.6 - 0.6);
    for (let v = bot; v >= top - 0.01; v -= 2) p.push([x + Math.sin((y - v) * 0.22 - t * TAU * 2 / P + ph * 7) * 3.2, v]);
    if (p.length > 2) tube(p, w || 2.4, "W", 1.5);
  }
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;

  const wood = (lo, hi) => (x, y) => {
    const v = y + Math.sin(x * 0.06) * 3 + Math.sin(x * 0.17 + y * 0.4);
    const l = grad(10, 60, 146, 36, lo, hi)(x, y);
    return ((v % 5) + 5) % 5 < 1 ? l - 0.45 : l;
  };

  function caster(x, y) {
    poly([[x - 4, y - 5], [x + 4, y - 5], [x + 6, y + 3], [x - 2, y + 3]], 0.55, 2);
    ell(x + 1, y + 6, 6.5, 6.5, ball(x - 2, y + 3, 9, 9, 0, 0.7), 2);
    ell(x + 1, y + 6, 2.4, 2.4, "W", 1);
  }

  function base() {
    const rail = (p, w) => {
      path(p, "K", w + 4);
      path(p, 0.62, w);
      path(p.map(q => [q[0], q[1] - w / 4]), "W", w / 3);
    };
    caster(44, 112);
    caster(140, 109);
    rail([[42, 114], [128, 109], [140, 108]], 6);
    rail([[118, 111], [106, 125]], 7);
    caster(22, 129);
    caster(120, 126);
    rail([[20, 130], [118, 124]], 8);
    // 固定の外柱
    rr(108, 82, 17, 38, 3, cyl(116, 9, 0.2, 1.15), 2);
    rr(106, 80, 21, 8, 2, cyl(116, 11, 0.05, 0.75), 2);
    // 調整レバー
    seg(124, 84, 136, 90, "K", 4);
    ell(137, 91, 3.6, 3.6, 0.2, 1.5);
  }

  function art(t) {
    const k = 0.5 - 0.5 * Math.cos(TAU * t / P);
    const dy = Math.round(9 - 18 * k);
    bake("base", base);
    // 内柱
    rr(111, 58 + dy, 11, 24 - dy, 1, (x, y) => ((y - dy) % 8 === 0 ? 0.3 : cyl(116, 6, 0.3, 1.1)(x)), 2);
    // 支持板
    poly([[74, 62 + dy], [128, 58 + dy], [122, 70 + dy], [108, 70 + dy]], grad(74, 60, 128, 70, 0.95, 0.4), 2);
    // 天板
    const top = [[11, 57], [39, 38], [145, 38], [118, 57]].map(p => [p[0], p[1] + dy]);
    poly([[11, 57 + dy], [118, 57 + dy], [118, 67 + dy], [15, 67 + dy], [11, 64 + dy]], (x, y) => wood(0.25, 0.55)(x, y - dy), 2);
    poly([[118, 57 + dy], [145, 38 + dy], [145, 46 + dy], [118, 67 + dy]], 0.16, 2);
    poly(top, (x, y) => wood(0.7, 1.05)(x, y - dy), 2);
    seg(12, 58 + dy, 117, 58 + dy, "W", 1.4);
    // 本
    poly([[74, 46 + dy], [86, 40 + dy], [116, 40 + dy], [106, 46 + dy]], 0.95, 2);
    poly([[74, 46 + dy], [106, 46 + dy], [106, 51 + dy], [74, 51 + dy]], (x, y) => ((y - dy) % 2 ? "W" : 0.2), 2);
    poly([[74, 43 + dy], [86, 37 + dy], [116, 37 + dy], [106, 43 + dy]], grad(74, 37, 116, 46, 0.5, 0.12), 2);
    seg(84, 40 + dy, 100, 40 + dy, "W", 1.6);
    // カップ
    path([[55, 33 + dy], [62, 34 + dy], [61, 42 + dy], [54, 44 + dy]], "K", 6);
    path([[55, 33 + dy], [61, 35 + dy], [60, 42 + dy], [54, 44 + dy]], "W", 2);
    rr(34, 28 + dy, 22, 22, 5, cyl(45, 12, 0.25, 1.15), 2);
    ell(45, 29 + dy, 10.5, 3.6, "W", 2);
    ell(45, 30 + dy, 7.5, 2, 0.15, 0);
    seg(36, 40 + dy, 54, 40 + dy, "K", 3);
    wisp(41, 24 + dy, 12, t, P / 2, 0, 2.2);
    wisp(50, 23 + dy, 10, t, P / 2, 0.5, 2.2);
    twinkle(t, P, 10, 116, 94, 6, 10);
    twinkle(t, P, 30, 30, 55 + dy, 7, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hospital_bed_table_mono;
},
function(){
const mon_candle_wax_knight_mono = (() => {
  // 溶けた白蝋の兜に小さな炎を灯す蝋燭小騎士　1bit 12fps 36コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const hatch = (gap, sx, sy, w) => (x, y) => ((((x * sx + y * sy) % gap) + gap) % gap < (w || 1) ? "K" : "W");

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 36;

  const wax = (cx, cy, rx, ry) => ball(cx, cy, rx, ry, 0.34, 1.25);
  function drip(x, y0, len, w) {
    tube([[x, y0], [x, y0 + len]], w, "W", 1.5);
    ell(x, y0 + len, w / 2 + 0.6, w / 2 + 1.2, "W", 1.5);
    rr(x - Math.floor(w / 2) + 1, y0 - 2, w - 2, len, 0, "W", 0);
    seg(x + w / 2 - 1.5, y0 + 1, x + w / 2 - 1.5, y0 + len, 0.55, 1);
  }

  function torso() {
    // 足
    for (const x of [55, 89]) ell(x, 136, 13, 7, wax(x, 134, 16, 10), 2);
    // 胴（裾が溶けて広がる）
    poly([[52, 92], [92, 92], [101, 120], [108, 133], [97, 137], [88, 131], [80, 138], [68, 132], [57, 138], [47, 133], [36, 134], [44, 120]], wax(72, 110, 40, 36), 2);
    // ベルトと留め具
    path(bez([48, 118], [72, 126], [97, 118], 14), "K", 6);
    path(bez([49, 117], [72, 125], [96, 117], 14), 0.4, 2);
    poly([[72, 115], [78, 122], [72, 129], [66, 122]], "W", 2);
    dot(72, 122, "K"); dot(73, 122, "K"); dot(72, 123, "K");
    drip(58, 100, 8, 5);
    drip(88, 98, 13, 5);
  }

  function head() {
    // 兜
    ell(72, 72, 34, 30, wax(72, 72, 36, 32), 3);
    path(bez([46, 62], [50, 48], [66, 44], 10), "W", 3);
    // 面頬の闇
    poly([[47, 70], [58, 66], [72, 70], [86, 66], [97, 70], [94, 86], [82, 93], [72, 90], [62, 93], [50, 86]], "K", 2);
    seg(72, 71, 72, 89, "W", 4, 1);
    // 兜の縁から垂れる蝋
    poly([[40, 66], [48, 54], [64, 50], [84, 50], [97, 55], [104, 66], [98, 68], [90, 64], [80, 69], [66, 63], [56, 68], [48, 65]], wax(68, 54, 40, 22), 2);
    drip(48, 64, 9, 5);
    drip(99, 64, 12, 5);
    drip(77, 63, 3, 5);
    // 蝋燭の芯の受け
    ell(72, 43, 15, 5.5, "W", 2);
    ell(72, 43, 10, 3, 0.7, 0);
    drip(61, 45, 7, 4);
  }

  function spear(dy, lean) {
    const bx = 117, by = 134 + dy, tx = 128 + lean, ty = 42 + dy;
    tube([[bx, by], [tx, ty]], 6.5, (x, y) => ((x + y) % 9 === 0 ? 0.4 : x < bx + (tx - bx) * (by - y) / (by - ty) ? 0.95 : 0.55), 2);
    // マッチの頭
    ell(tx + 1, ty - 9, 7.5, 11, ball(tx - 2, ty - 13, 10, 14, 0.02, 0.75), 2, 0.12);
    dot(tx - 2, ty - 14, "W"); dot(tx - 2, ty - 13, "W"); dot(tx - 1, ty - 15, "W");
    // 握る手
    const gy = 108 + dy, gx = bx + (tx - bx) * (by - gy) / (by - ty);
    tube([[94, 100], [gx - 3, gy]], 10, wax(98, 98, 24, 16), 2);
    ell(gx, gy, 8, 7.5, wax(gx - 2, gy - 3, 10, 9), 2);
    seg(gx - 5, gy - 1, gx + 2, gy - 1, "K", 1);
    seg(gx - 5, gy + 3, gx + 2, gy + 3, "K", 1);
  }

  function flame(t) {
    const a = TAU * t / P;
    const tipX = 72 + Math.round(Math.sin(a * 3) * 4), tipY = 13 + Math.round(Math.sin(a * 4 + 1) * 3);
    const outer = bez([61, 33], [58, 24], [tipX, tipY], 10).concat(bez([tipX, tipY], [86, 25], [83, 33], 10))
      .concat(bez([83, 33], [81, 42], [72, 42], 6)).concat(bez([72, 42], [63, 42], [61, 33], 6));
    poly(outer, (x, y) => 0.35 + Math.max(0, 1 - Math.hypot(x - 72, (y - 35) * 0.8) / 17) * 0.5, 2.5);
    const mx = (tipX + 72) / 2;
    poly(bez([66, 35], [66, 29], [mx, 19], 8).concat(bez([mx, 19], [79, 29], [78, 35], 8)).concat(bez([78, 35], [72, 43], [66, 35], 8)), "W", 0);
    ell(72, 38, 2.6, 3.4, 0.45, 0);
  }

  function art(t) {
    const a = TAU * t / P;
    const hop = t < 12 ? -Math.round(Math.sin(t / 12 * Math.PI) * 9) : t < 18 ? Math.round(Math.sin((t - 12) / 6 * Math.PI) * 3) : 0;
    const bob = Math.round(Math.sin(a * 2));
    // 足元の蝋だまり
    ell(76, 140, 46, 5.5, hatch(3, 1, 2), 1.5);
    bake("torso", torso);
    bake("head", head, 0, bob);
    // 光る目
    const blink = t === 27 || t === 28;
    for (const x of [60, 84]) {
      if (blink) seg(x - 3, 79 + bob, x + 3, 79 + bob, "W", 1.6);
      else {
        ell(x, 78 + bob, 3.6, 5, "W", 0);
        rr(x - 1, 78 + bob, 2, 3, 0, "K", 0);
      }
    }
    spear(hop, -Math.round(hop * 0.7));
    // 丸盾
    ell(36, 108, 18, 19, ball(30, 100, 24, 26, 0.4, 1.2), 3);
    ell(36, 108, 13, 14, ball(32, 103, 18, 20, 0.05, 0.6), 1.5);
    poly([[36, 99], [39, 105], [45, 108], [39, 111], [36, 117], [33, 111], [27, 108], [33, 105]], "W", 1.5);
    for (const [x, y] of [[36, 92], [36, 124], [21, 108], [51, 108]]) dot(x, y, "K"), dot(x + 1, y, "K");
    flame(t);
    // 火の粉
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 12) % 36) / 36;
      const x = 72 + (i - 1) * 16 + Math.sin(u * 7 + i) * 4, y = 30 - u * 14;
      if (u < 0.7) ell(x, y, 1.4, 1.4, "W", 1.5);
    }
    // 構え直しの勢い線
    if (t >= 4 && t < 13) for (const [x, y] of [[138, 62], [141, 76], [106, 58]]) seg(x, y, x + 1, y + 12, "K", 1.8);
    twinkle(t, P, 16, 126, 30, 8, 11);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_candle_wax_knight_mono;
},
function(){
const park_hammock_posts_mono = (() => {
  // 二本の木柱と金具が立つ公園のハンモック柱　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const cyl = (cx, half, lo, hi) => x => {
    const u = clamp(((x - cx) / half + 1) / 2) * 2 - 1;
    return lo + (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.35));
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;

  function post(cx, inner) {
    const bark = (x, y) => {
      const u = x - cx;
      const v = u + Math.sin(y * 0.09 + cx) * 2 + Math.sin(y * 0.23) * 1.2;
      const l = cyl(cx, 13, 0.12, 0.9)(x);
      if (Math.hypot(u * 1.8, y - (cx < 78 ? 92 : 72)) < 7) return 0.1;
      return ((v % 7) + 7) % 7 < 1.3 ? l * 0.35 : l;
    };
    rr(cx - 12, 24, 25, 113, 3, bark, 2);
    // 年輪の見える天端
    ell(cx, 24, 13, 6, 0.95, 2);
    ell(cx, 24, 8, 3.6, "K", 0);
    ell(cx, 24, 6.4, 2.6, "W", 0);
    ell(cx, 24, 3, 1.2, "K", 0);
    // 金属バンド
    for (const y of [37, 110]) {
      rr(cx - 14, y, 29, 10, 2, cyl(cx, 15, 0.1, 1.2), 2);
      seg(cx - 12, y + 2, cx + 12, y + 2, "W", 1);
      for (const x of [cx - 8, cx, cx + 8]) ell(x, y + 5, 1.6, 1.6, "K", 0), dot(x - 1, y + 4, "W");
    }
    // 吊り金具の受け
    const hx = cx + inner * 23;
    rr(Math.min(cx + inner * 11, hx), 47, 13, 9, 1, 0.5, 2);
    ell(hx, 51, 5, 5, cyl(hx, 7, 0.3, 1.2), 2);
  }

  function grass(cx, t, ph) {
    for (let i = -4; i <= 4; i++) {
      const x = cx + i * 3.6, h = 10 + ((i * 7 + 29) % 9);
      const sway = Math.sin(TAU * t / P * 2 + ph + i * 0.5) * 3 + i * 1.1;
      poly([[x - 3, 141], [x + sway - 0.5, 141 - h], [x + 3, 141]], i % 2 ? 0.3 : 0.75, 1.5);
    }
  }

  function ringAt(x, y, sq) {
    shape(x - 14, y - 14, x + 14, y + 14, (px, py) => {
      const a = Math.hypot((px - x) / (12.5 * sq), (py - y) / 12.5), b = Math.hypot((px - x) / (7.5 * sq - 0.6), (py - y) / 7.5);
      return a <= 1 && b >= 1;
    }, (px, py) => {
      const a = Math.atan2(py - y, px - x);
      return 0.5 + 0.6 * Math.cos(a * 2 + 2.4);
    }, 2);
  }

  function posts() {
    post(30, 1);
    post(126, -1);
  }

  function art(t) {
    const ph = TAU * t / P;
    // 地面
    path(bez([18, 140], [78, 136], [138, 140], 20), "K", 2.4);
    for (let x = 22; x < 140; x += 11) seg(x, 143, x + 4, 143, "K", 1.6);
    bake("posts", posts);
    [[53, 1, 0], [103, -1, 1.1]].forEach(([hx, dir, off]) => {
      const sw = Math.sin(ph * 2 - off) * 0.2 + Math.sin(ph * 4 - off) * 0.05;
      const pt = d => [hx + Math.sin(sw) * d, 53 + Math.cos(sw) * d];
      // 鎖
      for (let i = 0; i < 3; i++) {
        const [x, y] = pt(5 + i * 8);
        if (i % 2) seg(x, y - 4, x + Math.sin(sw) * 5, y + 4, "K", 4), seg(x, y - 3, x + Math.sin(sw) * 4, y + 3, "W", 1.2);
        else { ell(x, y, 4, 6, "K", 0); ell(x, y, 2.4, 4.4, "W", 0); ell(x, y, 1, 2.6, "K", 0); }
      }
      const [x, y] = pt(38);
      ringAt(x, y, 0.94 + 0.06 * Math.cos(ph * 2 - off));
      // 吊り環の留め具
      const [ax, ay] = pt(27);
      rr(ax - 4, ay - 4, 8, 8, 2, ball(ax - 2, ay - 2, 6, 6, 0.2, 1.2), 2);
      // 触れ合う音
      if (Math.abs(t - (off ? 30 : 6)) < 3) for (const [a, b] of [[14, -7], [16, 0], [14, 7]]) seg(x + dir * a, y + b, x + dir * (a + 5), y + b * 1.4, "K", 1.8);
    });
    grass(32, t, 0);
    grass(124, t, 2);
    // 風と舞う葉
    for (const [y, off] of [[28, 0], [118, 24]]) {
      const u = ((t + off) % 48) / 48;
      const x = 50 + u * 42;
      path(bez([x, y], [x + 10, y - 5], [x + 20, y], 10), "K", 1.6);
    }
    const u = t / P;
    const lx = 78 + Math.cos(u * TAU) * 20 + Math.sin(u * TAU * 2) * 4, ly = 94 + Math.sin(u * TAU) * 15;
    const rot = Math.sin(u * TAU * 2) * 0.9;
    ell(lx, ly, 8, 4, ball(lx - 2, ly - 2, 10, 6, 0.4, 1.1), 1.5, rot);
    seg(lx - Math.cos(rot) * 10, ly - Math.sin(rot) * 10, lx + Math.cos(rot) * 6, ly + Math.sin(rot) * 6, "K", 1);
    twinkle(t, P, 12, 26, 40, 6, 10);
    twinkle(t, P, 34, 122, 112, 6, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_hammock_posts_mono;
},
function(){
const brick_aqueduct_channel_mono = (() => {
  // 澄んだ水が流れるレンガ造りの高架水路　1bit 12fps 24コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const hatch = (gap, sx, sy, w) => (x, y) => ((((x * sx + y * sy) % gap) + gap) % gap < (w || 1) ? "K" : "W");

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 24;

  const arch = (x, y) => [57, 111].some(cx => Math.abs(x - cx) <= 19 && y >= 98 ? y <= 140 : Math.hypot(x - cx, y - 98) <= 19);

  function wall() {
    // レンガ壁とアーチ
    shape(22, 66, 141, 136, (x, y) => x >= 25 && x <= 139 && y >= 68 && y <= 134 && !arch(x, y), (x, y) => {
      const row = Math.floor((y - 68) / 9), u = (x + (row % 2) * 9) % 18;
      if ((y - 68) % 9 === 0 || u === 0) return 0.95;
      const n = hash((x + (row % 2) * 9) / 18 | 0, row);
      const base = 0.2 + n * 0.3 - Math.max(0, x - 118) * 0.008 - (y > 124 ? 0.08 : 0);
      return (y - 68) % 9 === 1 || u === 1 ? base + 0.35 : base;
    }, 2);
    // アーチの楔石
    for (const cx of [57, 111]) {
      for (let i = 0; i <= 6; i++) {
        const a = Math.PI + i / 6 * Math.PI, b = 0.23;
        const q = (r, d) => [cx + Math.cos(a + d) * r, 98 + Math.sin(a + d) * r];
        poly([q(19, -b), q(27, -b), q(27, b), q(19, b)], i < 4 ? 0.82 : 0.55, 1.5);
      }
      // 開口部の奥行き
      path(bez([cx - 17, 134], [cx - 17, 100], [cx - 16, 96], 6), hatch(2, 1, 1), 4);
    }
    // 笠石と石溝
    rr(16, 54, 127, 15, 2, (x, y) => ((x + 6) % 26 === 0 ? "K" : y < 58 ? 1.1 : 0.72 - (y - 58) * 0.03 - hash(x, y) * 0.15), 2);
    // 足元の草と石
    for (const [x, w] of [[30, 9], [84, 11], [132, 8]]) ell(x, 137, w, 4.5, ball(x - 3, 135, w + 3, 7, 0.2, 1.1), 2);
  }

  function trough() {
    // 溝の奥の石壁
    poly([[26, 30], [142, 30], [142, 54], [16, 54]], (x, y) => (y < 35 ? 0.95 : 0.6), 2);
    for (let x = 40; x < 142; x += 22) seg(x, 30, x - 2, 35, "K", 1.2);
    poly([[142, 30], [142, 66], [139, 69], [139, 54]], 0.2, 2);
  }

  function art(t) {
    const f = t / P;
    bake("trough", trough);
    // 水面
    poly([[27, 36], [138, 36], [132, 53], [18, 53]], (x, y) => {
      const u = x + t * 2 + Math.sin(y * 0.8) * 5;
      const wave = Math.sin(u * TAU / 24 + y * 0.55);
      if (wave > 0.86) return "W";
      if (wave < -0.8) return 0.06;
      return 0.18 + (y - 36) * 0.022;
    }, 2);
    // 流れる光の粒
    for (let i = 0; i < 6; i++) {
      const x = 26 + ((i * 41 - t * 4) % 96 + 96) % 96 + (i % 2) * 6;
      const y = 40 + (i * 7) % 11;
      ell(x, y, 2.6, 1.2, "W", 1);
      seg(x + 4, y, x + 9, y, "W", 1);
    }
    bake("wall", wall);
    // 端からこぼれ落ちる水
    const fall = bez([24, 48], [13, 50], [15, 72], 8).concat([[16, 128]]);
    tube(fall, 9, (x, y) => {
      const v = ((y - t * 3 + (x % 4) * 5) % 12 + 12) % 12;
      return v < 4 ? "W" : v < 6 ? 0.6 : 0.25;
    }, 2);
    // 水しぶき
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 4) % 12) / 12, side = i % 2 ? 1 : -0.6;
      const x = 18 + side * u * (9 + i), y = 132 - Math.sin(u * Math.PI) * (7 + i);
      ell(x, y, 2, 2, "W", 1.5);
    }
    for (let i = 0; i < 2; i++) {
      const r = ((f * 2 + i / 2) % 1);
      path(bez([15 - r * 4, 139], [19, 143], [24 + r * 14, 139], 8), "K", 1.6);
    }
    // 壁の蔦
    path(bez([132, 68], [126, 82], [136, 96], 10), "K", 2);
    for (const [x, y, k] of [[129, 74, -1], [131, 82, 1], [130, 88, -1], [136, 94, 1]]) {
      ell(x + k * 4 + Math.round(Math.sin(TAU * f + y) * 1), y, 4, 2.8, 0.82, 1.5, k * 0.5);
    }
    twinkle(t, P, 3, 56, 44, 7, 9);
    twinkle(t, P, 15, 112, 42, 6, 9);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brick_aqueduct_channel_mono;
},
function(){
const bg_saffron_purple_field_mono = (() => {
  // 朝霧に紫の花が咲くサフランの段畑風景　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;
  const X0 = 11, X1 = 145, Y0 = 14, Y1 = 142;
  const view = (x, y) => x >= X0 + 2 && x <= X1 - 2 && y >= Y0 + 2 && y <= Y1 - 2;

  function land() {
    // 朝の空
    rr(X0, Y0, X1 - X0 + 1, Y1 - Y0 + 1, 7, (x, y) => 0.35 + (y - Y0) / 62 * 0.75, 3);
    // 太陽
    ell(112, 36, 12, 12, "W", 1.5);
    // 遠い山並み
    const ridge = (pts, tone) => poly([[X0 + 2, 80]].concat(pts).concat([[X1 - 2, 80]]), tone, 1.5);
    ridge([[13, 58], [34, 44], [48, 54], [66, 38], [88, 60], [104, 52], [120, 62], [143, 48]], (x, y) => (y < 46 && x > 56 && x < 74 ? 1 : 0.55 + (y - 40) * 0.008));
    ridge([[13, 66], [30, 60], [52, 70], [80, 58], [106, 68], [128, 60], [143, 68]], 0.3);
    // 段畑
    const terrace = (a, b, c, tone) => poly(bez(a, b, c, 24).concat([[X1 - 2, Y1 - 2], [X0 + 2, Y1 - 2]]), tone, 2);
    const rows = (cx, cy, lo) => (x, y) => {
      const ang = Math.atan2(y - cy, x - cx) * 34;
      return ((ang % 5) + 5) % 5 < 1.5 ? lo * 0.35 : lo + hash(x, y) * 0.12;
    };
    terrace([13, 74], [70, 66], [143, 78], rows(78, 30, 0.8));
    terrace([13, 92], [80, 76], [143, 90], rows(96, 40, 0.62));
    path(bez([13, 92], [80, 76], [143, 90], 24), "W", 2);
    terrace([13, 104], [66, 112], [143, 100], (x, y) => (hash(x >> 1, y >> 1) > 0.8 ? 0.35 : 0.12));
    path(bez([13, 104], [66, 112], [143, 100], 24), "W", 2);
    // 遠景の花
    for (let i = 0; i < 44; i++) {
      const x = 17 + (i * 37) % 122, y = 82 + (i * 13) % 24;
      ell(x, y, 2, 1.6, "W", 1.2);
      dot(x, y, "K");
    }
  }

  // サフランの花。s は大きさ
  function crocus(x, y, s, sway) {
    const hx = x + sway, hy = y - 18 * s;
    const stem = bez([x, y + 4], [x, y - 8 * s], [hx, hy + 7 * s], 8);
    path(stem, "K", 3.4);
    path(stem, "W", 1.2);
    for (const k of [-1, 1]) {
      path(bez([x + k * 2, y + 6], [x + k * 9 * s, y - 8 * s], [x + k * 12 * s + sway * 0.7, y - 16 * s], 8), "K", 3);
    }
    const petal = (dx, dy, a, tone, w) => {
      const c = Math.cos(a), sn = Math.sin(a);
      const p = [[0, 4], [-w, -2], [-w * 0.75, -9], [0, -14], [w * 0.75, -9], [w, -2]].map(q => [
        hx + dx * s + (q[0] * c - q[1] * sn) * s, hy + dy * s + 4 * s + (q[0] * sn + q[1] * c) * s]);
      poly(p, tone, 1.5);
      seg(p[0][0], p[0][1] - 3, (p[3][0] + p[0][0]) / 2, (p[3][1] + p[0][1]) / 2, "K", 1);
    };
    petal(-2, 0, -0.95, 0.7, 6);
    petal(2, 0, 0.95, 0.55, 6);
    petal(0, -2, 0, 0.82, 6);
    petal(-4, 4, -0.45, "W", 5.5);
    petal(4, 4, 0.45, 0.78, 5.5);
    // 赤いめしべ
    for (const [dx, dy] of [[-8, -12], [1, -16], [9, -10]]) {
      const ex = hx + dx * s + sway * 0.4, ey = hy + dy * s;
      const st = bez([hx, hy + 2 * s], [hx + dx * s * 0.2, ey], [ex, ey], 8);
      path(st, "W", 4.4);
      path(st, "K", 2);
      ell(ex, ey, 3, 3, "W", 0);
      ell(ex, ey, 1.9, 1.9, "K", 0);
    }
  }

  function art(t) {
    const ph = TAU * t / P;
    bake("land", land);
    // ゆっくり流れる朝霧
    for (const [y, h, sp, off] of [[72, 5, 1, 0], [58, 3, -1, 20], [94, 3, 1, 50]]) {
      for (let x = X0 + 2; x <= X1 - 2; x++) {
        const u = (x - sp * t * 134 / P / 2 + off) * TAU / 67;
        const th = h * (0.55 + 0.6 * Math.sin(u) + 0.25 * Math.sin(u * 2 + 1));
        for (let d = -Math.round(th); d <= th; d++) {
          if (view(x, y + d)) dot(x, y + d, Math.abs(d) > th - 1.5 ? 0.6 : 0.94);
        }
      }
    }
    // 鳥
    for (const [x, y] of [[40, 30], [56, 24]]) {
      const w = Math.round(Math.sin(ph * 3 + x) * 2);
      path([[x - 5, y - w], [x, y + 1], [x + 5, y - w]], "K", 1.6);
    }
    // 手前の花
    [[55, 115, 0.8, 0], [102, 114, 0.82, 1.4], [33, 133, 1.15, 2.4], [78, 135, 1.32, 3.3], [123, 132, 1.12, 4.6]].forEach(([x, y, s, off]) =>
      crocus(x, y, s, Math.round(Math.sin(ph - off) * 3)));
    twinkle(t, P, 6, 112, 36, 9, 14);
    twinkle(t, P, 28, 44, 112, 5, 9);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_saffron_purple_field_mono;
},
function(){
const animal_bearded_reedling_mono = (() => {
  // まんまる茶色の体に黒いひげ模様のヒゲガラ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const grad = (x0, y0, x1, y1, a, b) => (x, y) => {
    const dx = x1 - x0, dy = y1 - y0;
    return a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1));
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;

  function reed() {
    // 葦の茎
    path(bez([122, 144], [112, 90], [128, 22], 20), "K", 8);
    path(bez([122, 144], [112, 90], [128, 22], 20), 0.7, 3.6);
    // 穂
    for (let i = 0; i < 9; i++) {
      const x = 128 + (i % 2 ? 7 : -6) - i * 0.4, y = 18 + i * 5.4;
      ell(x, y, 4.2, 7, ball(x - 2, y - 2, 6, 9, 0.15, 1), 1.5, i % 2 ? 0.5 : -0.5);
    }
    poly(bez([118, 100], [128, 72], [144, 60], 10).concat(bez([144, 60], [140, 86], [118, 100], 10)), grad(120, 70, 142, 96, 0.9, 0.35), 2);
    path(bez([119, 99], [130, 80], [141, 65], 8), "K", 1.2);
    // 止まる小枝
    tube([[18, 132], [70, 127], [122, 122]], 7, (x, y) => (y < 126 + (78 - x) * 0.08 ? 0.85 : 0.3), 2);
  }

  function tail() {
    poly([[50, 100], [68, 110], [36, 143], [26, 144], [28, 136]], (x, y) => (((x + y) % 7) === 0 ? "K" : 0.62), 2);
    seg(30, 140, 58, 108, "K", 1.6);
    seg(38, 142, 62, 112, "W", 1.2);
  }

  function art(t) {
    const ph = TAU * t / P;
    const puff = 0.5 - 0.5 * Math.cos(ph * 2);
    const tilt = Math.sin(ph) * 0.24;
    bake("reed", reed);
    bake("tail", tail);
    // ふくらむ体
    const rx = 35 + puff * 3, ry = 31 + puff * 2.5, cy = 91 - puff;
    ell(70, cy, rx, ry, (x, y) => {
      const l = ball(66, cy - 6, rx + 8, ry + 10, 0.2, 1.05)(x, y);
      const belly = Math.max(0, 1 - Math.hypot((x - 82) / 20, (y - cy - 12) / 18));
      const row = Math.floor((y - cy) / 6), u = (((x + row * 5) % 10) + 10) % 10 - 5, v = y - cy - row * 6;
      const feather = Math.abs(v - 4 + u * u * 0.16) < 0.6;
      return l + belly * 0.45 - (feather && belly < 0.3 ? 0.3 : 0);
    }, 3);
    // 翼
    const wing = bez([42, cy - 8], [64, cy - 14], [78, cy + 6], 10).concat(bez([78, cy + 6], [62, cy + 24], [34, cy + 24], 10));
    poly(wing, (x, y) => {
      const u = y - cy - (x - 40) * -0.25;
      return ((u % 7) + 7) % 7 < 2 ? "K" : ((u % 7) + 7) % 7 < 3.5 ? "W" : 0.3;
    }, 2);
    // 足
    for (const x of [66, 84]) {
      seg(x, cy + ry - 3, x + 1, 124, "K", 4);
      for (const d of [-5, 0, 5]) seg(x + 1, 123, x + 1 + d, 128, "K", 2);
    }
    // 頭（左右に傾げる）
    const hx = 76 + Math.sin(ph) * 3, hy = 53 - puff;
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const R = (u, v) => [hx + u * c - v * s, hy + 8 + u * s + v * c - 8];
    const mv = list => list.map(q => R(q[0], q[1]));
    ell(hx, hy, 27 + puff, 24 + puff, (x, y) => {
      const l = ball(hx - 4, hy - 6, 32, 28, 0.2, 1.05)(x, y);
      return hash(x, y) > 0.92 ? l - 0.3 : l;
    }, 3);
    // 頭の毛束
    for (const [a, b] of [[[-6, -23], [-1, -30]], [[1, -23], [8, -29]]]) {
      const p = R(a[0], a[1]), q = R(b[0], b[1]);
      seg(p[0], p[1], q[0], q[1], "K", 3);
    }
    // 目から垂れる黒いひげ模様
    for (const k of [-1, 1]) {
      const ex = k < 0 ? -8 : 17;
      poly(mv(bez([ex - 5, -6], [ex + 1, -10], [ex + 5, -3], 6).concat(bez([ex + 5, -3], [ex + k * 2 + 5, 14], [ex + k * 7, 31], 10))
        .concat(bez([ex + k * 7, 31], [ex + k * 2 - 6, 16], [ex - 5, -6], 10))), "K", 1);
      const w = mv([[ex + k * 1, 6], [ex + k * 4, 20]]);
      seg(w[0][0], w[0][1], w[1][0], w[1][1], 0.3, 1);
      // 目
      const e = R(ex, -4);
      ell(e[0], e[1], 4.6, 4.6, "W", 2);
      if (t === 26 || t === 27) seg(e[0] - 4, e[1], e[0] + 4, e[1], "K", 2);
      else {
        ell(e[0] + 0.5, e[1] + 0.5, 3, 3, "K", 0);
        dot(e[0] - 0.5, e[1] - 1, "W");
      }
    }
    // くちばし
    poly(mv([[-1, -1], [6, -4], [12, 0], [6, 11]]), 0.9, 2);
    const m = mv([[0, 1], [6, 3], [11, 1]]);
    path(m, "K", 1.4);
    // 頬の艶
    const g1 = R(-19, -8), g2 = R(-11, -18);
    seg(g1[0], g1[1], g2[0], g2[1], "W", 3);
    // ふくらむときの羽毛
    if (puff > 0.75) for (const [x, y, dx] of [[30, 76, -1], [27, 92, -1], [112, 90, 1]]) seg(x, y, x + dx * 6, y - 2, "K", 1.8);
    twinkle(t, P, 8, 40, 36, 7, 11);
    twinkle(t, P, 32, 102, 30, 5, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_bearded_reedling_mono;
}
]);
