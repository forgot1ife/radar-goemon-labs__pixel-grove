window.pixelBatch("8671-mono",[
function(){
const ui_mask_clipping_frame_mono = (() => {
  // 星形の枠で中の写真を切り抜くマスクUI　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const CX = 78, CY = 81;
  function board() {
    // 四角い画像枠（白地に点線）
    rect(19, 19, 119, 119, "W", 2.6);
    rect(23, 23, 111, 111, (x, y) => (((x >> 3) + (y >> 3)) % 2 && mod(x, 2) === 0 && mod(y, 2) === 0 ? "K" : "W"));
  }
  function dashes(off) {
    for (let i = 0; i < 4; i++) {
      for (let s = 0; s < 119; s++) {
        if (mod(s - off, 12) >= 7) continue;
        for (let w = 0; w < 3; w++) {
          const a = 19 + s, b = 19 + w, c = 135 + w;
          if (i === 0) dot(a, b, 1); else if (i === 1) dot(c, a, 1); else if (i === 2) dot(156 - a, c, 1); else dot(b, 156 - a, 1);
        }
      }
    }
  }
  function handles() {
    for (const [x, y] of [[20, 20], [137, 20], [20, 137], [137, 137], [78, 20], [78, 137], [20, 78], [137, 78]]) {
      const big = x !== 78 && y !== 78;
      const r = big ? 8 : 5;
      rect(x - r, y - r, r * 2 + 1, r * 2 + 1, "W", 2.2);
      rect(x - r + 3, y - r + 3, r * 2 - 5, r * 2 - 5, big ? hatch(3, 1, 1, 2) : "K");
    }
  }
  // 星の中の風景（動かない山と空）
  function land(pts) {
    poly(pts, (x, y) => {
      const hill = 108 + Math.sin(x * 0.09 + 1) * 4;
      if (y > hill) {
        if (y < hill + 2) return "W";
        return mod(x * 2 + y * 3, 7) < 2 ? "W" : "K";
      }
      const m1 = 71 + Math.abs(x - 67) * 0.95, m2 = 84 + Math.abs(x - 96) * 0.8;
      const m = Math.min(m1, m2);
      if (y > m) {
        const peak = m1 < m2 ? 67 : 96, top = m1 < m2 ? 71 : 84;
        if (y < top + 11 + Math.sin(x * 0.9) * 3) return "W";
        if (y < m + 1.5) return "K";
        return x < peak ? 0.45 : 0.1;
      }
      return clamp(0.2 + (y - 30) / 80);
    }, 0);
  }
  // 星の内側だけに丸を置く
  function clipDisc(mask, cx, cy, r, c) {
    for (const o of disc(r)) {
      const x = Math.round(cx) + o[0], y = Math.round(cy) + o[1];
      if (x > 0 && y > 0 && x < S && y < S && mask[y * S + x]) g[y * S + x] = c;
    }
  }
  // 太陽と雲
  function sky(f, mask) {
    const t = f * TAU / 48;
    clipDisc(mask, 93, 66, 10, 1);
    clipDisc(mask, 93, 66, 8, 2);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + t / 4;
      for (let d = 12; d <= 15; d += 1.5) clipDisc(mask, 93 + Math.cos(a) * d, 66 + Math.sin(a) * d, 0.8, 2);
    }
    for (const [off, y, s] of [[0, 62, 1], [48, 83, 0.8]]) {
      const x = 20 + mod(f * 2 + off, 96) * 1.25;
      const puffs = [[-7, 2, 4], [0, 0, 6], [7, 2, 4.5]];
      for (const [dx, dy, r] of puffs) clipDisc(mask, x + dx * s, y + dy * s, Math.round(r * s) + 1.5, 1);
      for (const [dx, dy, r] of puffs) clipDisc(mask, x + dx * s, y + dy * s, Math.round(r * s), 2);
    }
  }
  function scene(f, t) {
    bake("board", board);
    dashes(Math.floor(f / 2));
    bake("handles", handles);
    const pop = (1 - Math.cos(t * 2)) / 2;
    const lv = Math.round(pop * 4);
    const Ro = 57 + lv, ri = 30 + lv * 0.55;
    bake("frame" + lv, () => {
      poly(starPts(CX + 2, CY + 3, Ro, ri, 5), (x, y) => (mod(x + y, 2) ? "K" : "W"), 1);
      poly(starPts(CX, CY, Ro, ri, 5), (x, y) => {
        const d = mod(Math.atan2(y - CY, x - CX) + Math.PI / 2 + TAU / 10, TAU / 5) - TAU / 10;
        return d < 0 ? (mod(x, 3) === 0 && mod(y, 3) === 0 ? "K" : "W") : 0.55;
      }, 3);
    });
    const inner = starPts(CX, CY, Ro - 10, ri - 5.5, 5);
    bake("rim" + lv, () => path(inner.concat([inner[0]]), "K", 5));
    let mask = cache["mask" + lv];
    if (!mask) {
      mask = cache["mask" + lv] = new Uint8Array(N);
      for (let y = 20; y < 140; y++) for (let x = 14; x < 142; x++) if (inside(inner, x, y)) mask[y * S + x] = 1;
    }
    bake("land" + lv, () => land(inner));
    sky(f, mask);
    bake("line" + lv, () => path(inner.concat([inner[0]]), "W", 1.2));
    // 縁を走るきらめき
    const tips = starPts(CX, CY, Ro - 4, ri - 2, 5);
    const k = Math.floor(f / 6) % 8;
    const at = [0, 2, 4, 6, 8, 1, 5, 9][k];
    spark(tips[at][0], tips[at][1], [2, 4, 6, 6, 4, 2][f % 6]);
    twinkle(f, 14, 43, 45, 6);
    twinkle(f, 38, 116, 118, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return ui_mask_clipping_frame_mono;
},
function(){
const ani_red_lipped_batfish_mono = (() => {
  // 真っ赤な唇と胸びれ脚で歩くアカグツの仲間魚　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  // 砂色のざらついた皮膚
  function skin(base) {
    return (x, y, l) => {
      const h = hash(x >> 1, y >> 1);
      if (h < 0.05) return "K";
      if (h > 0.95) return "W";
      return clamp(base + (l - 0.5) * 0.7);
    };
  }
  function sand() {
    area(10, 122, 146, 145, (x, y) => {
      const u = (x - 78) / 66;
      if (u * u > 1) return 0;
      const top = 130 + u * u * 8 + Math.sin(x * 0.2) * 1.2, bot = 144 - u * u * 8;
      if (y < top || y > bot) return 0;
      if (y < top + 2) return 2;
      const h = hash(x, y);
      return h < 0.2 ? 1 : (mod(y + Math.round(Math.sin(x * 0.12) * 2), 5) === 0 ? 1 : 2);
    }, 2);
  }
  function tail() {
    poly([[104, 66], [128, 52], [126, 66], [139, 59], [134, 76], [140, 87], [128, 84], [112, 90]], skin(0.45), 2.8);
    for (const [x, y] of [[135, 63], [136, 83], [126, 57]]) seg(116, 76, x, y, "K", 1.2);
  }
  function body() {
    // 平たい体と尖った鼻
    poly([[61, 36], [72, 34], [76, 14], [81, 34], [92, 37], [108, 47], [119, 61], [128, 77], [131, 88], [122, 99], [104, 108], [78, 112], [52, 108], [34, 99], [25, 88], [28, 77], [37, 61], [47, 47]], skin(0.66), 2.8);
    // 腹
    ell(78, 96, 33, 15, (x, y, l) => (hash(x, y) < 0.1 ? "K" : clamp(0.8 + l * 0.35)), 0);
    // 鼻筋
    path(curve([76, 18], [73, 35], [71, 44], 8), "W", 1.8);
    path(curve([80, 20], [83, 36], [86, 44], 8), "K", 1.4);
    // いぼ
    for (const [x, y, r] of [[45, 61, 2.6], [39, 77, 2], [53, 49, 2], [106, 55, 2.6], [117, 73, 2.2], [97, 45, 1.8], [68, 43, 1.6], [113, 90, 1.8], [42, 92, 1.6]]) {
      ell(x, y, r, r, "W", 1.3);
      dot(x + 1, y + 1, 1);
    }
  }
  function eye(x, y, d, blink) {
    ell(x, y, 12, 12, skin(0.45), 2.4);
    if (blink) { path(curve([x - 8, y], [x, y + 7], [x + 8, y], 8), "K", 3); return; }
    ell(x, y + 0.5, 9, 9, "W", 2);
    ell(x - d * 1.5, y + 1.5, 5.8, 6.2, "K", 0);
    ell(x - d * 1.5 - 2, y - 1.5, 2.2, 2.4, "W", 0);
    dot(x - d * 1.5 + 2, y + 4, 2);
    path(curve([x - 12, y - 7], [x, y - 15], [x + 12, y - 7], 8), "K", 2.4);
  }
  // 真っ赤な唇（黒に近い濃色と強いつや）
  function lips(open) {
    const o = open;
    const lipTone = (x, y, l) => clamp(0.12 + l * 0.5);
    const upper = curve([50, 87], [58, 72], [72, 76], 8).concat(curve([72, 76], [78, 81], [84, 76], 6), curve([84, 76], [98, 72], [106, 87], 8), curve([106, 87], [78, 84 - o * 0.5], [50, 87], 10));
    const lower = curve([50, 87], [78, 88 + o], [106, 87], 12).concat(curve([106, 87], [98, 104 + o], [78, 106 + o], 8), curve([78, 106 + o], [58, 104 + o], [50, 87], 8));
    poly(upper.concat(lower), "W", 4.2);
    poly(upper, lipTone, 1.8);
    poly(lower, lipTone, 1.8);
    if (o > 1) {
      poly(curve([54, 87], [78, 84 - o * 0.5], [102, 87], 10).concat(curve([102, 87], [78, 89 + o], [54, 87], 10)), "K", 1);
      if (o > 4) ell(78, 87 + o * 0.35, 12, o * 0.22 + 0.6, hatch(3, 1, 1, 2), "in");
    }
    path(curve([54, 87], [78, 86 - o * 0.3], [102, 87], 12), "K", 2.6);
    path(curve([50, 87], [58, 72], [72, 76], 8).concat(curve([72, 76], [78, 81], [84, 76], 6), curve([84, 76], [98, 72], [106, 87], 8)), "K", 2.4);
    // つや
    path(curve([58, 82], [63, 76], [71, 78], 8), "W", 2.6);
    path(curve([87, 78], [92, 76], [96, 79], 6), "W", 1.6);
    path(curve([61, 97 + o], [72, 103 + o], [88, 101 + o], 10), "W", 3);
    dot(93, 99 + o, 2); dot(94, 99 + o, 2); dot(93, 98 + o, 2);
  }
  // 胸びれの脚
  function leg(d, step) {
    const sx = 78 + d * 38, sy = 96;
    const ex = 78 + d * (52 + step * 2), ey = 107 - Math.max(0, step) * 7;
    const fx = 78 + d * (43 + step * 6), fy = 131 - Math.max(0, step) * 9;
    cap(sx, sy, ex, ey, 9, 7, skin(0.55), 2.8);
    cap(ex, ey, fx, fy - 4, 7, 5.5, skin(0.55), 2.8);
    poly([[fx - 3, fy - 8], [fx + 3, fy - 8], [fx + d * 14, fy + 1], [fx + d * 8, fy], [fx + d * 9, fy + 6], [fx + d * 2, fy + 2], [fx - d * 2, fy + 7], [fx - d * 6, fy + 1], [fx - d * 11, fy + 2]], skin(0.42), 2.6);
    for (const [a, b] of [[12, 0], [6, 4], [-4, 3]]) seg(fx, fy - 5, fx + d * a, fy + b - 1, "K", 1);
  }
  function scene(f, t) {
    bake("sand", sand);
    const sway = Math.round(Math.sin(t * 2) * 2);
    bake("tail", tail, 0, -sway);
    const s = Math.sin(t * 2);
    leg(-1, s);
    leg(1, -s);
    const bob = Math.round(Math.abs(Math.cos(t * 2)) * -2.4);
    bake("body", body, 0, bob);
    const blink = f >= 36 && f < 39;
    bake(blink ? "shut" : "eyes", () => { eye(56, 62, -1, blink); eye(100, 62, 1, blink); }, 0, bob);
    const open = Math.round((1 - Math.cos(t * 4)) * 1.2) * 2;
    bake("lips" + open + "_" + bob, () => lips(open), 0, bob);
    // あぶく
    for (let i = 0; i < 4; i++) {
      const k = mod(f / 48 + i / 4, 1);
      const x = (i % 2 ? 125 : 30) + Math.sin(k * TAU * 2 + i) * 4;
      const y = 62 - k * 44;
      const r = 2 + (i % 3) + k;
      ell(x, y, r, r, "W", 1.6);
      if (r > 2.6) ell(x, y, r - 1.6, r - 1.6, (X, Y) => (X < x && Y < y ? "W" : 0.6), 0);
    }
    twinkle(f, 10, 64, 80, 5);
    twinkle(f, 30, 24, 36, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return ani_red_lipped_batfish_mono;
},
function(){
const food_italian_pesto_trofie_mono = (() => {
  // 鮮やかな緑のバジルソースが絡むねじりパスタ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function plate() {
    ell(78, 111, 67, 30, [0.2, 0.75], 2.8);
    ell(78, 106, 67, 30, [0.7, 1.15], 2.4);
    ell(78, 106, 53, 22, (x, y) => {
      const u = (x - 78) / 53, v = (y - 106) / 22;
      return v < 0 && u * u + v * v > 0.7 ? 0.55 : "W";
    }, 1.8);
    arc(78, 106, 60, 26, 0.35, 1.4, "K", 1.2);
    arc(78, 106, 60, 26, 3.5, 4.3, "W", 2);
    ell(80, 116, 41, 9, 0.4, 0);
  }
  // ねじれた短い麺
  function trofia(x, y, a, len, seed) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
    const top = [], bot = [];
    for (let i = 0; i <= 10; i++) {
      const k = i / 10, u = (k - 0.5) * len;
      const w = Math.sin(k * Math.PI) * 4.4 + 1.2, c = Math.sin(k * TAU + seed) * 2.6;
      top.push(P(u, c - w));
      bot.push(P(u, c + w));
    }
    poly(top.concat(bot.reverse()), (X, Y) => {
      const u = (X - x) * ca + (Y - y) * sa, v = -(X - x) * sa + (Y - y) * ca;
      const twist = mod(u + v * 0.9 + seed * 3, 7);
      if (twist < 1.1) return "K";
      if (twist < 4.4) return "W";
      return hash(X, Y) < 0.08 ? "K" : 0.7;
    }, 2.4);
  }
  function pile() {
    const list = [
      [52, 95, 0.3], [76, 90, -0.2], [101, 94, 2.8], [39, 108, 1.1], [116, 107, -1.0], [62, 108, -0.7], [92, 109, 0.6], [77, 116, 0.1],
      [52, 116, 0.5], [103, 117, -0.4], [64, 85, 0.9], [91, 83, -0.8], [78, 100, 1.4], [46, 100, -0.5], [108, 101, 0.4], [63, 96, 2.2],
      [92, 96, 1.9], [78, 78, 0.2], [66, 74, -0.6], [89, 73, 0.7], [78, 88, -1.3], [70, 107, 1.0], [88, 116, 2.4]
    ];
    list.sort((a, b) => a[1] - b[1]);
    list.forEach(([x, y, a], i) => trofia(x, y, a, 29, i * 1.7));
    // バジルソースの粒
    for (let i = 0; i < 36; i++) {
      const x = 44 + hash(i, 21) * 68, y = 74 + hash(i, 22) * 46;
      dot(x, y, 1); dot(x + 1, y, 1); dot(x, y + 1, 1);
      if (i % 3 === 0) { dot(x + 1, y + 1, 1); dot(x - 1, y - 1, 2); }
    }
    // 松の実
    for (const [x, y, a] of [[56, 101, 0.6], [86, 95, -0.5], [101, 108, 0.2], [71, 115, -0.3], [71, 82, 1.1], [96, 86, 0.9], [48, 112, -0.8]]) {
      ell(x, y, 4.4, 2.6, "W", 1.8, a);
    }
    // 削ったチーズ
    for (const [p] of [[[[58, 87], [68, 83], [64, 90]]], [[[92, 100], [103, 98], [97, 105]]], [[[74, 108], [83, 106], [81, 111]]]]) {
      poly(p, (x, y) => (mod(x + y, 4) === 0 ? "K" : "W"), 1.6);
    }
  }
  function basil(x, y, a, len, w) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
    poly([P(0, 0), P(len * 0.25, -w * 0.85), P(len * 0.6, -w), P(len * 0.85, -w * 0.55), P(len, 0), P(len * 0.85, w * 0.55), P(len * 0.6, w), P(len * 0.25, w * 0.85)], (X, Y) => {
      const v = -(X - x) * sa + (Y - y) * ca;
      return v < 0 ? (mod(X, 3) === 0 && mod(Y, 3) === 0 ? "W" : 0.3) : 0.1;
    }, 2.4);
    path([P(1, 0), P(len * 0.85, 0)], "W", 1.4);
    for (const k of [0.25, 0.45, 0.65]) {
      path([P(len * k, 0), P(len * (k + 0.15), -w * 0.6)], "W", 1);
      path([P(len * k, 0), P(len * (k + 0.15), w * 0.6)], "W", 1);
    }
  }
  function wisp(x, y, h, f, seed) {
    const p = [], rise = Math.sin(f * TAU / 48 + seed) * 3;
    for (let i = 0; i <= 14; i++) {
      const k = i / 14;
      p.push([x + Math.sin(k * 6 - f * TAU / 24 + seed) * (1.5 + k * 3.5), y - k * h - rise]);
    }
    path(p.slice(0, 11), "W", 3.2, 1.6);
    path(p.slice(10), "W", 1.6, 1.4);
  }
  function scene(f, t) {
    bake("dish", () => { plate(); pile(); });
    const lv = Math.round(Math.sin(t * 2) * 2);
    bake("basil" + lv, () => {
      basil(79, 73, -2.75 + lv * 0.02, 29, 11);
      basil(79, 73, -0.45 - lv * 0.02, 29, 11);
      basil(79, 73, -1.55 + lv * 0.02, 21, 8);
    });
    // 湯気
    wisp(34, 76, 34, f, 0);
    wisp(58, 47, 27, f, 1.7);
    wisp(102, 48, 29, f, 3.4);
    wisp(123, 77, 33, f, 5);
    // ソースのつや
    twinkle(f, 2, 54, 96, 6);
    twinkle(f, 14, 97, 112, 5);
    twinkle(f, 26, 84, 84, 5);
    twinkle(f, 38, 66, 114, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return food_italian_pesto_trofie_mono;
},
function(){
const med_urine_test_strip_mono = (() => {
  // 色見本が並ぶ健康診断の試験紙瓶　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const tube = (x0, x1) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    if (u < 0.62) return "W";
    if (u > 0.92) return 0.75;
    return 1 - (u - 0.62) * 1.9;
  };
  // 色見本の4種類の模様（黄・緑・青・橙）
  function swatch(x, y, w, h, kind) {
    rect(x, y, w, h, (X, Y) => {
      if (kind === 0) return mod(X, 3) === 0 && mod(Y, 3) === 0 ? "K" : "W";
      if (kind === 1) return mod(X + Y, 4) < 2 ? "K" : "W";
      if (kind === 2) return mod(X, 3) === 0 || mod(Y, 3) === 0 ? "K" : "W";
      return (X + Y) % 2 ? "K" : "W";
    }, 1.6);
  }
  function bottle() {
    // ふた（開けて立て掛け）
    ell(24, 134, 14, 7, [0.1, 0.7], 2.4);
    ell(24, 130, 14, 7, [0.5, 1.2], 2.2);
    ell(24, 130, 8, 3.6, hatch(3, 1, 1, 1), 1.2);
    // 中の試験紙
    for (const [x, a, k] of [[42, -0.22, 0], [52, -0.07, 1], [62, 0.05, 2], [72, 0.2, 3]]) {
      const tx = x + Math.sin(a) * 30, ty = 40 - Math.cos(a) * 26;
      seg(x, 46, tx, ty, "W", 6, 2);
      swatch(Math.round(tx) - 2, Math.round(ty) - 1, 5, 6, k);
    }
    // 本体
    poly([[31, 46], [83, 46], [85, 52], [85, 134], [79, 141], [35, 141], [29, 134], [29, 52]], tube(29, 85), 2.8);
    ell(57, 46, 27, 6, tube(30, 84), 2.4);
    ell(57, 46, 21, 4, "K", 0);
    arc(57, 52, 27, 5, 0.1, Math.PI - 0.1, "K", 1.4);
    arc(57, 133, 27, 5, 0.1, Math.PI - 0.1, "K", 1.4);
    // ラベルの比色表
    rect(29, 63, 56, 60, "K");
    rect(29, 65, 56, 56, "W");
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) swatch(39 + c * 14, 70 + r * 12, 9, 8, r);
      dot(34, 73 + r * 12, 1); dot(35, 73 + r * 12, 1); dot(34, 74 + r * 12, 1); dot(35, 74 + r * 12, 1);
    }
  }
  function stripBase() {
    // 試験紙
    poly([[108, 12], [132, 12], [134, 15], [134, 140], [131, 143], [109, 143], [106, 140], [106, 15]], (x, y) => (x > 127 ? 0.7 : "W"), 2.8);
    for (let y = 17; y < 26; y += 3) seg(113, y, 127, y, "K", 1);
  }
  function pad(i, lit, pop) {
    const y = 114 - i * 24;
    const x = 110;
    if (!lit) {
      rect(x, y, 21, 19, "W", 1.6);
      for (let a = x + 3; a < x + 19; a += 4) for (let b = y + 3; b < y + 17; b += 4) dot(a, b, 1);
      return;
    }
    const e = pop ? 2 : 0;
    swatch(x - e, y - e, 21 + e * 2, 19 + e * 2, i);
  }
  function scene(f) {
    bake("bottle", () => { bottle(); stripBase(); });
    // 下から順に色づく
    const step = Math.floor(f / 8);
    for (let i = 0; i < 4; i++) {
      const lit = step >= i && f < 44;
      const k = f - i * 8;
      pad(i, lit, lit && k < 4);
      if (lit && k < 12) {
        const y = 123 - i * 24;
        spark(138 - (k > 6 ? 1 : 0), y - 7, 5 - Math.abs(k - 4) * 0.5);
        for (let j = 0; j < 3; j++) {
          const q = 3 + k * 0.6;
          seg(103 - q, y + (j - 1) * 7, 100 - q, y + (j - 1) * 8, "W", 2, 1.4);
        }
      }
    }
    // 全部そろった合図
    if (f >= 30 && f < 44) {
      ell(94, 30, 9, 9, "W", 2.4);
      path([[89, 30], [93, 34], [99, 26]], "K", 2.8);
    }
    const g2 = mod(f, 24);
    seg(34, 54 + g2 * 3, 34, 62 + g2 * 3, 0.5, 2.6);
    twinkle(f, 6, 76, 56, 5);
    twinkle(f, 20, 20, 128, 5);
    twinkle(f, 36, 44, 20, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return med_urine_test_strip_mono;
},
function(){
const body_frog_sticky_pad_mono = (() => {
  // 枝に吸い付くアマガエルの丸吸盤指　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function branch() {
    const bark = (x, y) => {
      const s = y + (x - 78) * 0.2;
      if (mod(Math.round(s + Math.sin(x * 0.13) * 2.4), 5) === 0 && hash(x >> 3, y >> 1) > 0.25) return "K";
      if (s < 101) return 0.5;
      return s > 112 ? 0.04 : 0.22;
    };
    cap(27, 118, 134, 96, 12, 11, bark, 2.8);
    cap(108, 101, 130, 130, 7, 4, bark, 2.6);
    ell(134, 96, 6, 11, (x, y) => {
      const d = Math.hypot((x - 134) * 1.8, y - 96);
      return mod(Math.round(d), 4) === 0 ? "K" : "W";
    }, 2.4, -0.2);
    ell(46, 114, 5, 3.4, "K", 1.4, -0.2);
    // 葉
    path([[34, 112], [28, 96], [27, 84]], "W", 3, 2);
    poly([[27, 90], [15, 76], [16, 61], [25, 49], [35, 61], [39, 76]], (x, y) => (x < 27 ? (mod(x + y, 4) === 0 ? "K" : 0.55) : 0.22), 2.6);
    path([[27, 89], [26, 55]], "W", 1.6);
    for (const y of [63, 73]) { path([[26, y + 8], [19, y]], "W", 1); path([[27, y + 8], [34, y]], "W", 1); }
  }
  // 若緑の皮膚（明るい網点に濃い斑点）
  function skin(x, y, l) {
    const h = hash(x >> 1, y >> 1);
    if (h < 0.035) return "K";
    return clamp(0.55 + l * 0.6);
  }
  function arm() {
    cap(138, 134, 112, 120, 9, 12, skin, 2.8);
    cap(112, 120, 82, 98, 12, 14, skin, 2.8);
    path([[135, 129], [114, 115], [88, 96]], "W", 2);
  }
  function hand(open) {
    const px = 80, py = 90;
    // 指の角度と長さ（開き具合）
    const fingers = [
      [-3.2, -2.85, 36, 47], [-2.35, -2.12, 39, 58], [-1.45, -1.33, 39, 60], [-0.55, -0.45, 35, 47]
    ];
    const tips = fingers.map(([a0, a1, l0, l1]) => {
      const a = a0 + (a1 - a0) * (1 - open) + (a0 + 1.9) * 0.12 * open;
      const len = l0 - 8 + (l1 - l0 + 8) * open;
      const mid = [px + Math.cos(a - 0.1 * (1 - open)) * len * 0.55, py + Math.sin(a - 0.1 * (1 - open)) * len * 0.55];
      const tip = [px + Math.cos(a) * len, py + Math.sin(a) * len];
      return { mid, tip };
    });
    for (const { mid, tip } of tips) {
      cap(px, py, mid[0], mid[1], 8, 5.2, skin, 2.6);
      cap(mid[0], mid[1], tip[0], tip[1], 5.2, 4.2, skin, 2.6);
      path([[px, py - 2], [mid[0], mid[1] - 1], [tip[0], tip[1] - 1]], "W", 1.4);
    }
    ell(px, py, 14, 13, skin, 2.4);
    ell(px - 2, py - 1, 6, 5, (x, y) => (mod(x + y, 3) === 0 ? "K" : "W"), 0);
    // 丸い吸盤
    for (const { tip } of tips) {
      const [x, y] = tip;
      ell(x, y, 10, 10, "W", 2.6);
      ell(x, y, 7.5, 7.5, (X, Y, l) => clamp(0.12 + l * 0.85), 1.2);
      ell(x - 2.6, y - 2.8, 2.6, 2, "W", 0, -0.7);
      dot(x + 3, y + 3, 2);
    }
    return tips;
  }
  function drop(x, y, r) {
    poly([[x, y - r * 2.2], [x + r * 0.9, y - r * 0.5], [x + r, y + r * 0.3], [x + r * 0.5, y + r], [x - r * 0.5, y + r], [x - r, y + r * 0.3], [x - r * 0.9, y - r * 0.5]], "W", 2);
    dot(x + 1, y + r * 0.4, 1); dot(x + 2, y, 1); dot(x, y + r * 0.5, 1);
  }
  function scene(f, t) {
    bake("branch", () => { branch(); arm(); });
    const lv = Math.round(clamp(0.5 + Math.sin(t) * 0.8) * 8);
    let tips = cache["tips" + lv];
    bake("hand" + lv, () => { tips = cache["tips" + lv] = hand(lv / 8); });
    // ぱっと開いた瞬間の吸い付き
    if (f >= 8 && f < 20) {
      const k = f - 8;
      for (const { tip } of tips) {
        const r = 12 + k * 0.55;
        const a = Math.atan2(tip[1] - 90, tip[0] - 80);
        arc(tip[0], tip[1], r, r, a - 0.6, a + 0.6, "W", k < 7 ? 2.4 : 1.4, 1.4);
      }
    }
    // しずく
    const k = mod(f - 4, 48);
    if (k < 24) drop(52, 126 + k * k * 0.02, 2 + Math.min(4, k * 0.3));
    else if (k < 34) drop(52, 138 + (k - 24) * 0.2, 4 - (k - 24) * 0.35);
    twinkle(f, 14, 46, 66, 5);
    twinkle(f, 26, 134, 62, 6);
    twinkle(f, 40, 112, 76, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return body_frog_sticky_pad_mono;
},
function(){
const play_amusement_caterpillar_mono = (() => {
  // 緑の幌が閉じる遊園地の青虫列車遊具　1bit 12fps 48コマ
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

  const rail = (x, t) => Math.round(117 + 6 * Math.sin((x + t) * TAU / 48));
  function wheel(x, y, t) {
    ell(x, y, 6, 6, "K", 1);
    ell(x, y, 4, 4, ball(x, y, 4, 4, 0.4, 1.3), 0);
    for (let k = 0; k < 3; k++) {
      const a = t * TAU / 24 + k * TAU / 3;
      line([[x, y], [x + Math.cos(a) * 4, y + Math.sin(a) * 4]], 1);
    }
    dot(x, y, 2);
  }
  function face(x, y, r, blink) {
    const s = r / 24;
    for (const e of [-9 * s, 9 * s]) {
      if (blink) line([[x + e - 3 * s, y - 3 * s], [x + e, y - 4 * s], [x + e + 3 * s, y - 3 * s]], 1, 2);
      else { ell(x + e, y - 4 * s, 3.4 * s, 5 * s, "K", 1.5); dot(x + e - 1, y - 6 * s, 2); dot(x + e, y - 6 * s, 2); dot(x + e - 1, y - 6 * s + 1, 2); }
      for (let k = 0; k < 3; k++) line([[x + e * 1.55 - 2 + k * 2, y + 4 * s], [x + e * 1.55 - 3 + k * 2, y + 6 * s]], 1);
    }
    line(bez([x - 7 * s, y + 4 * s], [x - 4 * s, y + 11 * s], [x + 4 * s, y + 11 * s], [x + 7 * s, y + 4 * s]), 1, 2);
  }
  function car(x, y, r, t, blink) {
    ell(x, y, r, r - 1, ball(x, y, r, r, 0.12, 1.15), 2.5);
    ell(x, y + r * 0.62, r * 0.68, r * 0.24, ball(x - 3, y + r * 0.6, r * 0.8, r * 0.4, 0.55, 1.3), 1);
    face(x, y - 1, r, blink);
    wheel(x - r * 0.6, y + r - 1, t);
    wheel(x + r * 0.6, y + r - 1, t);
  }
  function scene(t) {
    for (const x of [20, 46, 74, 102, 132]) {
      const y = rail(x, t);
      rrect(x - 3, y + 4, 7, 138 - y - 4, 1, cyl(x - 3, x + 3), 1.5);
    }
    rrect(10, 136, 134, 7, 3, lin(0, 136, 0.9, 0, 143, 0.25), 1.5);
    const p = [], q = [];
    for (let x = 12; x <= 142; x += 3) { p.push([x, rail(x, t) + 2]); q.push([x, rail(x, t)]); }
    tube(p, 3.6, "W", 2);
    line(q, 1); line(p.map(a => [a[0], a[1] + 2]), 1);
    for (let x = 14 + ((48 - t) % 12); x < 142; x += 12) line([[x, rail(x, t)], [x, rail(x, t) + 4]], 1, 2);
    const sway = Math.round(2 * Math.sin(t * TAU / 24));
    for (const x of [17, 92]) tube([[x + sway, 52], [x + (x < 50 ? 6 : -4), rail(x, t) - 18]], 1.6, "W", 1.5);
    const y1 = rail(34, t) - 20, y2 = rail(67, t) - 21, y3 = rail(112, t) - 30;
    cap(34, y1 + 4, 67, y2 + 4, 6, 6, 0.3, 2);
    cap(67, y2 + 4, 108, y3 + 8, 6, 6, 0.3, 2);
    car(34, y1, 17, t, false);
    car(66, y2, 18, t, false);
    for (const d of [-1, 1]) {
      const bx = 116 + d * 17 + sway * d, by = y3 - 32 + Math.abs(sway);
      tube([[116 + d * 9, y3 - 20], [116 + d * 12, y3 - 28], [bx, by]], 1.8, "K", 1);
      ell(bx, by, 6, 6, ball(bx, by, 6, 6, 0.25, 1.3), 2);
    }
    car(116, y3, 26, t, t >= 30 && t < 34);
    // 緑の幌（縞と波形の裾）
    for (let i = 0; i < 6; i++) {
      const x0 = 11 + i * 14 + sway, x1 = x0 + 14;
      const top = x => 27 + Math.pow((x - sway - 53) / 42, 2) * 17;
      const pts = [[x0, top(x0)], [x0 + 7, top(x0 + 7)], [x1, top(x1)], [x1, top(x1) + 18]];
      for (let k = 1; k < 8; k++) pts.push([x1 - k * 2, top(x1 - k * 2) + 18 + Math.sin(k / 8 * Math.PI) * 6]);
      pts.push([x0, top(x0) + 18]);
      poly(pts, i % 2 ? lin(0, 28, 1.25, 0, 66, 0.55) : lin(0, 28, 0.65, 0, 66, 0.12), 2);
    }
    line(bez([14 + sway, 44], [30 + sway, 20], [76 + sway, 20], [92 + sway, 44]), 2, 2);
    ell(53 + sway, 23, 4, 4, ball(53 + sway, 23, 4, 4, 0.4, 1.4), 2);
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
return play_amusement_caterpillar_mono;
},
function(){
const appl_electric_carpet_cleaner_mono = (() => {
  // 布ソファの汚れを吸い上げる水洗い掃除機　1bit 12fps 48コマ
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

  const hose = bez([48, 58], [44, 4], [114, 6], [114, 62], 40);
  const base = sprite(() => {
    // 本体
    tube(bez([25, 72], [22, 48], [68, 48], [66, 72]), 4, lin(0, 50, 1, 0, 72, 0.45), 2.5);
    poly([[16, 78], [24, 68], [70, 68], [80, 78], [80, 122], [73, 130], [22, 130], [14, 122], [14, 84]], cyl(8, 90, 0.4, 1.25), 2.5);
    poly([[15, 111], [79, 111], [79, 121], [73, 129], [22, 129], [15, 121]], cyl(8, 90, 0.08, 0.75), 1.5);
    line([[20, 76], [26, 71], [66, 71]], 2, 2);
    for (let y = 116; y <= 124; y += 4) line([[48, y], [70, y]], 1, 2);
    ell(27, 119, 5, 5, ball(27, 119, 5, 5, 0.6, 1.4), 2);
    line([[27, 116], [27, 119]], 1, 2);
    for (const x of [28, 68]) { ell(x, 132, 8, 8, "K", 1); ell(x, 132, 4, 4, ball(x, 132, 4, 4, 0.3, 1.2), 0); }
    rrect(22, 74, 50, 33, 4, "W", 2);
    rrect(40, 62, 16, 7, 2, 0.3, 1.5);
  });
  function scene(t) {
    blit(base);
    // 汚水タンクの水面
    for (let x = 24; x <= 69; x++) {
      const top = Math.round(90 + 2.2 * Math.sin((x + t * 2) * TAU / 24));
      for (let y = top; y <= 104; y++) dot(x, y, (y - top) < 2 ? 1 : BM[(y & 3) * 4 + (x & 3)] < 9 - (y - top) * 0.45 ? 2 : 1);
    }
    for (let i = 0; i < 4; i++) {
      const y = 103 - ((t + i * 12) % 48) / 4, x = 30 + i * 11 + Math.round(Math.sin((t + i * 7) * TAU / 24) * 2);
      if (y > 93) { ell(x, y, 2.5, 2.5, "W", 1); }
    }
    line([[26, 77], [26, 88]], 1); line([[29, 77], [29, 82]], 1);
    for (let y = 80; y <= 98; y += 6) line([[64, y], [69, y]], 1);
    // 蛇腹ホース
    tube(hose, 7, "W", 2.5);
    for (let i = 0; i < hose.length - 1; i++) {
      const a = hose[i], b = hose[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      if (i % 2 === 0) line([[a[0] - dy / L * 6, a[1] + dx / L * 6], [a[0] + dy / L * 6, a[1] - dx / L * 6]], 1);
    }
    for (let k = 0; k < 4; k++) {
      const i = Math.round(((48 - t + k * 12) % 48) / 48 * 39);
      ell(hose[i][0], hose[i][1], 3.5, 3.5, 0.2, 1);
    }
    // 透明T字ノズル
    rrect(104, 58, 21, 10, 2, cyl(104, 125, 0.2, 1.2), 2);
    poly([[106, 68], [122, 68], [122, 100], [142, 112], [142, 124], [86, 124], [86, 112], [106, 100]], "W", 2.5);
    line([[110, 71], [110, 100], [94, 112]], 1); line([[119, 72], [119, 101], [136, 112]], 1);
    line([[121, 72], [121, 100]], 1);
    for (let x = 88; x <= 140; x++) for (let y = 119; y <= 123; y++) dot(x, y, BM[(y & 3) * 4 + (x & 3)] < 7 ? 1 : 2);
    line([[87, 118], [141, 118]], 1, 2);
    // 吸い上がる水と泡
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 24) / 24;
      const y = 116 - u * 48, x = 114 + Math.sin(u * 7 + i * 2) * 4 * (1 - u * 0.4);
      if (i % 2) { ell(x, y, 3.2, 3.2, "W", 1.3); dot(x - 1, y - 1, 1); }
      else cap(x, y, x, y + 4, 2.6, 0.8, 0.15, 1);
    }
    for (let i = 0; i < 8; i++) {
      const u = ((t + i * 6) % 16) / 16, side = i % 2 ? 1 : -1;
      const x = 114 + side * (28 - 16 * u) - side * (i % 3) * 3, y = 141 - u * 12 - Math.sin(u * Math.PI) * 4;
      if (i % 3) ell(x, y, 2.2, 2.2, "W", 1.5);
      else cap(x, y, x + side * 3, y + 3, 2.2, 0.8, "W", 1.5);
    }
    twinkle(t, 72, 82, 6);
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
return appl_electric_carpet_cleaner_mono;
},
function(){
const stat_magnetic_pushpin_pawn_mono = (() => {
  // チェス駒形の可愛い色とりどり磁石ピン　1bit 12fps 48コマ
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

  function pawn(x, base, kind, sq) {
    const top = base - 68 + sq * 3, w = sq * 2;
    const pat = (cx, cy, r) => {
      const s = ball(cx, cy, r + 2, r + 5, -0.1, 1.2);
      if (kind === 0) return (px, py) => { const v = s(px, py); return v > 1 ? "W" : v * 0.45; };
      if (kind === 1) return (px, py) => 0.45 + s(px, py) * 0.75;
      if (kind === 2) return (px, py) => { const v = s(px, py); return v > 0.95 ? "W" : (px + py) % 4 === 0 ? "K" : 0.25 + v * 0.7; };
      return (px, py) => { const v = s(px, py); return v > 0.95 ? "W" : py % 3 === 0 ? "K" : 0.15 + v * 0.8; };
    };
    // 磁石の金属底
    rrect(x - 13, base - 4, 27, 8, 3, cyl(x - 14, x + 14, 0.1, 1.1), 2);
    poly([[x - 5, top + 26], [x + 5, top + 26], [x + 7, base - 22], [x + 11 + w, base - 11], [x + 14 + w, base - 7], [x + 14 + w, base - 4],
      [x - 14 - w, base - 4], [x - 14 - w, base - 7], [x - 11 - w, base - 11], [x - 7, base - 22]], pat(x, base - 20, 13), 2);
    line([[x - 12 - w, base - 9], [x + 12 + w, base - 9]], 1);
    ell(x, top + 26, 11 + w, 4, pat(x, top + 26, 11), 2);
    ell(x, top + 12, 12 + w / 2, 12 - w / 2, pat(x, top + 12, 12), 2);
    ell(x - 5, top + 7, 3, 3.5, "W", 0, 0.6);
    dot(x - 6, top + 13, 2);
    line([[x - 3, top + 32], [x - 5, base - 20], [x - 8, base - 13]], 2, 2);
  }
  const plate = sprite(() => {
    rrect(13, 122, 131, 14, 5, lin(0, 122, 1.2, 0, 136, 0.35), 2);
    for (let x = 20; x < 136; x += 18) line([[x, 133], [x + 7, 125]], 2);
  });
  function scene(t) {
    blit(plate);
    let jump = 0, sq = 0;
    if (t >= 6 && t < 10) sq = 2;
    else if (t >= 10 && t < 30) jump = Math.round(36 * Math.sin((t - 10) / 20 * Math.PI));
    else if (t >= 30 && t < 33) sq = 2;
    else if (t >= 33 && t < 36) sq = 1;
    const nudge = t >= 30 && t < 34 ? 2 : 0;
    pawn(51, 119, 1, 0); pawn(101, 119 - nudge, 3, 0);
    pawn(29, 126, 0, 0); pawn(76, 126 - (nudge >> 1), 2, 0);
    const w = 13 - jump / 5;
    ell(125, 128, w, 2.2, "K", 0);
    pawn(125, 125 - jump, 0, sq);
    if (t >= 30 && t < 36) {
      const d = t - 30;
      for (const [a, b, c, e] of [[109, 112, 104, 106], [139, 110, 143, 105], [125, 50, 125, 42], [111, 56, 106, 50], [138, 56, 143, 50]]) {
        tube([[a + (c - a) * d / 10, b + (e - b) * d / 10], [c, e]], 1, "W", 1.5);
      }
    }
    twinkle(t, 24, 66, 2); twinkle(t, 72, 62, 18); twinkle(t, 96, 56, 36);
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
return stat_magnetic_pushpin_pawn_mono;
},
function(){
const furn_french_bistro_table_mono = (() => {
  // 大理石天板と黒鉄脚のパリ風カフェ丸卓　1bit 12fps 48コマ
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

  const table = sprite(() => {
    const iron = lin(30, 70, 0.3, 120, 140, 0.05);
    tube(bez([80, 108], [92, 112], [86, 124], [102, 128]), 3.5, 0.2, 2);
    for (const d of [-1, 1]) {
      const X = v => 78 + d * v;
      const leg = bez([X(5), 86], [X(20), 112], [X(-2), 122], [X(40), 134], 24);
      tube(leg, 4.5, iron, 2);
      line(leg.map(p => [p[0] - 2, p[1] - 1]), 2);
      const curl = bez([X(26), 128], [X(56), 116], [X(54), 90], [X(38), 100], 24).concat(bez([X(38), 100], [X(28), 108], [X(40), 118], [X(43), 108], 12));
      tube(curl, 2.2, "K", 1.5);
      line(curl.slice(2, 30).map(p => [p[0], p[1] - 1]), 2);
      ell(X(44), 136, 9, 4, ball(X(44), 135, 9, 5, 0.3, 1.4), 2);
    }
    rrect(72, 62, 13, 60, 2, cyl(70, 87, 0.02, 0.95), 2);
    for (const [y, rx, ry] of [[74, 12, 4], [92, 9, 9], [110, 11, 4], [122, 9, 5]]) {
      ell(78, y, rx, ry, ball(78, y, rx, ry, 0, 1.05), 2);
      dot(74, y - 2, 2); dot(75, y - 2, 2);
    }
    tube([[78, 124], [78, 136]], 4, cyl(73, 83, 0, 0.8), 2);
    // 真鍮の縁
    ell(78, 56, 63, 22, cyl(15, 141, 0.2, 1.25), 2.5);
    rrect(15, 46, 127, 11, 0, cyl(15, 141, 0.2, 1.25), 0);
    line([[15, 46], [15, 57]], 1, 2); line([[141, 46], [141, 57]], 1, 2);
    line(arc(78, 51, 63, 22, 0.05, Math.PI - 0.05, 40), 2);
    for (let k = 1; k < 12; k++) {
      const a = k / 12 * Math.PI, x = 78 + Math.cos(a) * 60, y = 53 + Math.sin(a) * 22;
      ell(x, y, 1.6, 1.6, "W", 1);
    }
  });
  const veins = [[[22, 45], [36, 50], [46, 47], [60, 54], [66, 64]], [[60, 29], [72, 37], [86, 36], [100, 46], [122, 44], [134, 49]],
    [[86, 36], [92, 28]], [[100, 46], [106, 58], [118, 62]], [[36, 50], [34, 60]], [[46, 47], [56, 38], [54, 30]]];
  function scene(t) {
    blit(table);
    const gx = -40 + t * 5;
    const shine = (x, y) => x + (y - 46) * 1.4 - gx;
    ell(78, 46, 63, 22, (x, y) => {
      const d = shine(x, y);
      if (d >= 0 && d < 14) return "W";
      if (d >= 19 && d < 22) return "W";
      return 0.82 + 0.16 * clamp((60 - y) / 30) - (hash(x >> 2, y >> 1) < 0.12 ? 0.2 : 0) - (x + y > 168 ? 0.1 : 0);
    }, 2);
    for (const v of veins) {
      for (let i = 1; i < v.length; i++) {
        const [a, b] = v[i - 1], [c, e] = v[i], m = Math.ceil(Math.hypot(c - a, e - b));
        for (let k = 0; k <= m; k++) {
          const x = a + (c - a) * k / m, y = b + (e - b) * k / m, d = shine(x, y);
          if (d < -2 || d > 14) { dot(x, y, 1); if (k % 5 < 2) dot(x, y + 1, 1); }
        }
      }
    }
    line(arc(78, 46, 57, 18, 3.5, 4.5), 2);
    twinkle(t, 40, 40, 8, 6); twinkle(t, 112, 52, 26, 6); twinkle(t, 38, 71, 36, 4);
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
return furn_french_bistro_table_mono;
},
function(){
const dev_barcode_price_gun_mono = (() => {
  // 値札シールを次々貼る赤い手動ラベラー機　1bit 12fps 48コマ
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

  const red = (x0, y0, x1, y1) => lin(x0, y0, 0.55, x1, y1, 0.08);
  const roll = sprite(() => {
    ell(58, 50, 29, 29, ball(58, 50, 34, 34, 0.55, 1.25), 2.5);
    for (const r of [23, 18, 13]) line(arc(58, 50, r, r, 0, TAU, 48), 1);
    ell(58, 50, 8, 8, ball(58, 50, 8, 8, 0.1, 1), 2);
  });
  function tag(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    poly([P(-14, -10), P(14, -10), P(14, 10), P(-14, 10)], "W", 2);
    for (let u = -10, i = 0; u <= 10; i++) {
      const w = i % 3 === 0 ? 2 : 1;
      for (let k = 0; k < w; k++) line([P(u + k, -3), P(u + k, 6)], 1);
      u += w + 2;
    }
    line([P(-10, -6), P(2, -6)], 1, 2);
  }
  function scene(t) {
    const sq = t < 4 ? 0 : t < 10 ? (t - 4) / 6 : t < 14 ? 1 : t < 24 ? 1 - (t - 14) / 10 : 0;
    const s = Math.round(sq * 11);
    blit(roll);
    line([[58, 50], [58 + Math.cos(sq * 2) * 7, 50 + Math.sin(sq * 2) * 7]], 2, 2);
    // 可動レバー
    poly([[64 - s, 92], [82 - s, 92], [78 - s, 110], [66 - s * 1.3, 140], [52 - s * 1.5, 136], [60 - s, 110]], red(54, 100, 82, 130), 2.5);
    line([[67 - s, 96], [65 - s, 110], [55 - s * 1.4, 133]], 2, 2);
    // 固定グリップ
    poly([[20, 82], [48, 82], [44, 110], [35, 141], [16, 137], [12, 120], [19, 101]], red(12, 90, 48, 135), 2.5);
    for (const y of [106, 114, 122]) line([[19, y], [36, y + 5]], 1, 2);
    line([[22, 90], [23, 102], [16, 122]], 2, 3);
    // 本体
    poly([[12, 76], [24, 66], [44, 76], [82, 76], [94, 64], [112, 64], [132, 80], [132, 95], [110, 102], [22, 98], [10, 89]], (x, y) => y < 79 - (x > 88 && x < 116 ? 10 : 0) ? 0.85 : y < 91 ? 0.45 : 0.18, 2.5);
    line([[17, 76], [25, 70], [42, 80]], 2, 2); line([[95, 68], [110, 68], [126, 80]], 2, 2);
    rrect(44, 82, 46, 12, 3, "K", 0);
    for (let i = 0; i < 6; i++) rrect(48 + i * 7, 85, 5, 6, 1, "W", 0);
    ell(26, 86, 6, 6, ball(26, 86, 6, 6, 0.4, 1.4), 2);
    ell(75 - s * 0.4, 97, 6, 6, ball(75, 97, 6, 6, 0.3, 1.3), 2);
    dot(75 - s * 0.4, 97, 1);
    // 先端ローラー
    rrect(116, 96, 16, 12, 2, cyl(116, 132, 0.2, 1.2), 2);
    ell(125, 112, 10, 10, ball(125, 112, 10, 10, 0.05, 1.15), 2.5);
    for (let k = 0; k < 6; k++) {
      const a = sq * 3 + k * TAU / 6;
      line([[125 + Math.cos(a) * 4, 112 + Math.sin(a) * 4], [125 + Math.cos(a) * 9, 112 + Math.sin(a) * 9]], 1);
    }
    ell(125, 112, 2.5, 2.5, "W", 1);
    // 値札の飛び出し
    if (t >= 9 && t < 36) {
      const u = (t - 9) / 26;
      tag(116 + 14 * Math.min(1, u * 2), 122 - 98 * Math.sin(u * Math.PI * 0.62), -0.5 * Math.sin(u * 7));
      if (t < 16) for (const d of [-9, 0, 9]) line([[138 + (t - 9) / 2, 108 + d], [144, 106 + d * 1.6]], 1, 2);
    } else if (t >= 36) {
      tag(130, 56 + (t - 36) * 5.6, 0.04 * (48 - t));
    } else if (t < 9) {
      tag(127, 120 + Math.min(2, t), 0.08);
    }
    twinkle(t, 40, 30, 16, 6); twinkle(t, 100, 72, 40, 4);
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
return dev_barcode_price_gun_mono;
}
]);
