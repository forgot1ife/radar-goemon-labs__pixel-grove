window.pixelBatch("7981-mono",[
function(){
const ceramic_match_striker_mono = (() => {
  // 擦り面とマッチが一体化した小さな陶器壺　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  const glaze = (x, y, l) => (l > 0.9 ? "W" : l > 0.72 ? 0.5 : l > 0.45 ? 0.19 : l < 0.14 ? 0.25 : "K");
  const HEADS = [[46, 34, 62], [62, 20, 70], [80, 28, 77], [97, 18, 86], [111, 36, 94]];
  function match(i, sway) {
    const m = HEADS[i], hx = m[0] + sway, hy = m[1], bx = m[2];
    cap(bx, 66, hx, hy + 6, 3, 3, (x, y, l) => (l > 0.45 ? "W" : 0.45), { line: 2.5 });
    const dx = hx - bx, dy = hy + 6 - 66, L = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    ell(hx + dx / L * 2, hy + dy / L * 2 + 4, 10, 7, (x, y, l) => (l > 0.86 ? "W" : l > 0.68 ? 0.55 : 0.08 + l * 0.25), { line: 3, a });
  }
  function pot() {
    // 台皿
    ell(78, 134, 40, 8, (x, y, l) => 0.25 + l * 0.6, { line: 3, tex: "d" });
    // 胴
    ell(78, 96, 48, 40, glaze, { line: 3 });
    // 素焼きの擦り帯
    area(28, 102, 128, 122, (x, y) => {
      const nx = (x - 78) / 48, ny = (y - 96) / 40;
      if (nx * nx + ny * ny > 1) return null;
      const bow = Math.sqrt(Math.max(0, 1 - nx * nx)) * 6;
      return y >= 101 + bow && y <= 116 + bow ? clamp(1 - Math.abs(nx + 0.35) * 0.8) : null;
    }, (x, y, l) => {
      const h = hash(x, y);
      if (h < 0.12) return "K";
      if (h > 0.93) return "W";
      return 0.18 + l * 0.68;
    }, { line: 2, tex: "n" });
    // 擦った跡
    path([[44, 115], [62, 118]], "W", 1.5); path([[52, 120], [72, 121]], "K", 1); path([[86, 117], [104, 113]], "W", 1.5);
    // 底の高台
    box(60, 130, 36, 5, "K", { line: 1 });
    // 釉薬の照り
    path(arc(78, 96, 40, 32, Math.PI * 1.04, Math.PI * 1.3, 12), "W", 3);
    ell(48, 98, 2, 2, "W", { line: 0 });
    // 絵付けの星
    for (const s of [[78, 79, 6], [97, 88, 4], [61, 89, 4]]) {
      path([[s[0] - s[2], s[1]], [s[0] + s[2], s[1]]], "W", 1.6);
      path([[s[0], s[1] - s[2]], [s[0], s[1] + s[2]]], "W", 1.6);
      ell(s[0], s[1], s[2] / 2.6, s[2] / 2.6, "W", { line: 0 });
    }
  }
  function draw(f, u) {
    // 口の奥
    ell(78, 62, 29, 9, "K", { line: 3 });
    const sw = i => Math.round(Math.sin(u * TAU + i * 1.4) * 1.6);
    for (const i of [1, 3, 0, 2, 4]) match(i, sw(i));
    bake("pot", pot);
    // 口の縁（手前側）
    area(46, 56, 110, 78, (x, y) => {
      const a = ((x - 78) / 31) ** 2 + ((y - 63) / 11) ** 2, b = ((x - 78) / 24) ** 2 + ((y - 61) / 6) ** 2;
      return a <= 1 && b > 1 && y >= 62 ? clamp(1 - Math.abs(x - 62) / 45) : null;
    }, (x, y, l) => (l > 0.8 ? "W" : 0.08 + l * 0.55), { line: 2.5 });
    // 先端のきらめき
    const m = HEADS[3], p = Math.sin(u * TAU);
    spark(m[0] + sw(3) + 10, m[1] - 2, 5 + 4 * Math.max(0, p));
    if (p > 0.2) for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.4, r = 13 + p * 4;
      dot(m[0] + sw(3) + Math.cos(a) * r, m[1] + 4 + Math.sin(a) * r, "K");
      dot(m[0] + sw(3) + Math.cos(a) * (r + 1), m[1] + 4 + Math.sin(a) * (r + 1), "K");
    }
    // 胴を流れる照り
    const gx = 100 + 9 * Math.sin(u * TAU);
    path([[gx, 72], [gx + 8, 80], [gx + 12, 91]], "W", 2);
    spark(28, 58, 4 - 3 * p);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_match_striker_mono;
},
function(){
const fx_dandelion_wish_drift_mono = (() => {
  // 柔らかな光粒と白い綿毛がふわりと舞う癒やし風　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  function seed(x, y, s, a) {
    if (s < 0.25) return;
    const c = Math.cos(a), n = Math.sin(a);
    const R = (px, py) => [x + (px * c - py * n) * s, y + (px * n + py * c) * s];
    const top = R(0, -5), bottom = R(0, 11);
    path([top, bottom], "W", 1.4, 1.5);
    const tips = [];
    for (let i = 0; i < 9; i++) {
      const g1 = -Math.PI * 1.04 + i * Math.PI * 1.08 / 8;
      tips.push(R(Math.cos(g1) * 15, -5 + Math.sin(g1) * 13));
    }
    for (const t of tips) path([top, t], "K", 3.4);
    for (const t of tips) path([top, t], "W", 1.2);
    for (const t of tips) ell(t[0], t[1], 2.2 * s, 2.2 * s, "W", { line: 1.4 });
    ell(top[0], top[1], 2.6 * s, 2.6 * s, "K", { line: 1 });
    const b = R(0, 14);
    ell(b[0], b[1], 2.6 * s, 4.8 * s, 0.3, { line: 1.5, a });
  }
  function wind(u, y0, amp, phase, x0, x1) {
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30, x = x0 + (x1 - x0) * t;
      pts.push([x, y0 - t * 46 + Math.sin(t * 7.5 - u * TAU + phase) * amp]);
    }
    for (let i = 1; i < pts.length; i++) {
      const w = 1.2 + 3.2 * Math.sin(Math.PI * i / pts.length);
      path([pts[i - 1], pts[i]], "K", w + 3);
    }
    for (let i = 1; i < pts.length; i++) {
      const flow = ((i / 30 - u * 2 - phase) % 0.5 + 0.5) % 0.5;
      path([pts[i - 1], pts[i]], flow < 0.3 ? "W" : 0.5, 1.2 + 3.2 * Math.sin(Math.PI * i / pts.length));
    }
  }
  function draw(f, u) {
    wind(u, 76, 7, 0, 13, 118);
    wind(u, 119, 8, 2.1, 25, 137);
    wind(u, 137, 5, 4.2, 64, 132);
    const base = [[36, 52], [82, 41], [122, 53], [42, 100], [85, 80], [113, 112]];
    base.forEach((b, i) => {
      const p = (u + [0, 0.5, 0.2, 0.7, 0.35, 0.85][i]) % 1;
      const s = Math.min(1, p * 4 + 0.25, (1 - p) * 4 + 0.25) * [1, 0.9, 0.85, 0.95, 1.1, 0.85][i];
      seed(b[0] + (p - 0.5) * 22, b[1] - (p - 0.5) * 18 + Math.sin(p * TAU) * 2, s, Math.sin(u * TAU + i * 1.9) * 0.5 + 0.25);
    });
    // 温かな光の粒
    [[20, 66], [62, 56], [105, 22], [136, 88], [66, 122], [24, 126], [134, 130]].forEach((p, i) => {
      const k = Math.sin(u * TAU * 2 + i * 2.1);
      const y = p[1] - 3 * Math.sin(u * TAU + i);
      if (k > -0.2) spark(p[0], y, 3 + 3 * k);
      else ell(p[0], y, 2.2, 2.2, "W", { line: 1.8 });
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_dandelion_wish_drift_mono;
},
function(){
const toy_popcorn_popper_walker_mono = (() => {
  // 押すと透明ドームで玉が跳ねる手押し玩具　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 24;
  const DX = 92, DY = 74, DR = 41;
  function ball(x, y, kind) {
    const fill = [
      (X, Y, l) => (l > 0.45 ? "W" : 0.4 + l),
      (X, Y, l) => (l > 0.85 ? "W" : 0.04 + l * 0.22),
      (X, Y, l) => (((X + Y) % 5 < 2) ? "K" : "W"),
      (X, Y, l) => 0.2 + l * 0.75,
    ][kind];
    ell(x, y, 8, 8, fill, { line: 2 });
    dot(x - 3, y - 3, "W"); dot(x - 4, y - 3, "W"); dot(x - 3, y - 4, "W");
  }
  function handle() {
    cap(21, 24, 60, 94, 3.5, 3.5, (x, y, l) => (l > 0.3 ? "W" : 0.35), { line: 3 });
    cap(16, 24, 30, 17, 8, 8, (x, y, l) => (l > 0.85 ? "W" : 0.08 + l * 0.5), { line: 3 });
    ell(60, 94, 7, 7, [0.1, 0.9], { line: 2.5 });
  }
  function draw(f, u) {
    bake("handle", handle);
    // 透明ドーム
    ell(DX, DY, DR, DR, (x, y) => {
      const d = Math.hypot(x - DX, y - DY) / DR;
      return d > 0.82 ? 1.12 - (d - 0.82) * 2.6 * clamp((x - DX + y - DY) / DR + 0.6) : "W";
    }, { line: 3 });
    // 跳ねる玉
    const hop = (ph, h) => Math.abs(Math.sin((u + ph) * Math.PI)) * h;
    [[76, 97, 0, 0.0, 8], [92, 100, 1, 0.33, 14], [109, 97, 2, 0.66, 10],
     [68, 82, 3, 0.5, 16], [85, 79, 2, 0.8, 30], [104, 82, 0, 0.15, 34], [117, 82, 1, 0.45, 12]].forEach(b => {
      ball(b[0], b[1] - hop(b[3], b[4]), b[2]);
    });
    path(arc(DX, DY, DR - 6, DR - 6, Math.PI * 1.08, Math.PI * 1.38, 12), "W", 3);
    path(arc(DX, DY, DR - 6, DR - 6, Math.PI * 1.45, Math.PI * 1.49, 3), "W", 3);
    path(arc(DX, DY, DR - 6, DR - 6, Math.PI * 0.06, Math.PI * 0.2, 6), "K", 1.5);
    ell(DX, DY - DR - 3, 6, 4, [0.2, 1], { line: 2.5 });
    // 台車
    box(50, 107, 84, 12, (x, y) => (y < 110 ? "W" : y > 115 ? 0.12 : ((x + 2) % 12 < 6 ? 0.8 : 0.3)), { line: 3 });
    box(58, 119, 68, 7, 0.2, { line: 2.5, tex: "d" });
    // 車輪
    for (const wx of [62, 122]) {
      ell(wx, 126, 16, 16, (x, y, l) => (l > 0.82 ? "W" : 0.06 + l * 0.35), { line: 3 });
      ell(wx, 126, 9, 9, "W", { line: 1.5 });
      for (let i = 0; i < 4; i++) {
        const a = i * TAU / 4 + u * TAU / 4 * 2;
        path([[wx, 126], [wx + Math.cos(a) * 9, 126 + Math.sin(a) * 9]], "K", 2.5);
      }
      ell(wx, 126, 3.5, 3.5, [0.2, 1], { line: 1.5 });
    }
    // 弾む線と走る線
    for (let i = 0; i < 3; i++) {
      const p = (u + i / 3) % 1;
      const x = 44 - p * 26, y = 118 + i * 9;
      path([[x, y], [x + 10 * (1 - p) + 3, y]], "K", 2);
    }
    spark(132, 30, 3 + 4 * Math.abs(Math.sin(u * Math.PI)));
    spark(60, 30, 3 + 3 * Math.abs(Math.cos(u * Math.PI)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_popcorn_popper_walker_mono;
},
function(){
const orient_control_flag_mono = (() => {
  // 紅白の三角旗が立つオリエンテーリング点　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  const dark = (x, y) => ((x + y) % 5 < 1 ? 0.6 : 0.1);
  function ground() {
    ell(78, 134, 48, 9, (x, y, l) => 0.2 + l * 0.7, { line: 3, tex: "n" });
    for (let i = 0; i < 17; i++) {
      const x = 36 + i * 5.2, h = 7 + hash(i, 5) * 9;
      if (Math.abs(x - 78) < 5) continue;
      poly([[x - 3, 134], [x + (hash(i, 9) - 0.5) * 8, 134 - h], [x + 3, 134]], i & 1 ? "W" : 0.3, { line: 2 });
    }
    ell(108, 134, 9, 5, [0.25, 1], { line: 2 });
    ell(48, 138, 6, 3.5, [0.3, 1], { line: 2 });
  }
  function draw(f, u) {
    // 支柱
    cap(78, 20, 78, 133, 3.5, 3.5, (x, y) => (x < 78 ? "W" : x > 79 ? 0.3 : 0.8), { line: 3 });
    bake("ground", ground);
    ell(78, 18, 6, 6, [0.15, 1.15], { line: 3 });
    const w = k => Math.sin(u * TAU * 2 - k);
    const A = [36 + w(0) * 2, 38 + w(0.5) * 1.5], B = [78, 48], C = [121 + w(1.6) * 3, 37 + w(2.1) * 2];
    const D = [36 + w(1) * 4, 89 + w(1.4) * 2], E = [78 + w(0.8), 101], F = [120 + w(2.6) * 5, 88 + w(3) * 3];
    // 上の口
    poly([A, [78, 29], C, B], (x, y) => (y < 37 ? "K" : 0.35), { line: 3, tex: "d" });
    // 左面（影側を少し濃く）
    poly([A, B, E, D], "W", { line: 3 });
    poly([B, E, D], dark, { line: 1.5 });
    poly([A, B, D], (x, y) => (x > 68 ? 0.7 : x < 41 ? 0.75 : "W"), { line: 0 });
    // 右面
    poly([B, C, F, E], "W", { line: 3 });
    poly([C, F, E], dark, { line: 1.5 });
    poly([B, C, E], (x, y) => 1.02 - (x - 78) / 120, { line: 0 });
    path([A, D], "K", 1); path([B, E], "K", 3);
    // 布のしわ
    path(curve([54, 52], [58 + w(1) * 3, 62], [52, 70], 8), "K", 1);
    path(curve([101, 50], [97 + w(2) * 3, 60], [104, 66], 8), "K", 1);
    path([[A[0], A[1]], [78, 21], [C[0], C[1]]], "K", 1.5);
    // パンチ具（紐で揺れる）
    const sw = Math.sin(u * TAU) * 4;
    path([[79, 101], [92 + sw, 112]], "K", 2);
    box(86 + sw, 111, 16, 14, (x, y) => (x < 89 + sw ? "W" : 0.3 + (y < 115 ? 0.5 : 0)), { line: 3 });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) ell(91 + sw + i * 4, 118 + j * 4, 1.3, 1.3, "K", { line: 0 });
    // 森の風
    for (let k = 0; k < 2; k++) {
      const p = (u + k * 0.5) % 1, x = 12 + p * 14, y = 104 + k * 12;
      path(curve([x, y], [x + 12, y - 5], [x + 24, y], 10), "K", 1.5);
    }
    const p = u % 1, lx = 134 - p * 12, ly = 56 + p * 34, a = Math.sin(u * TAU * 3);
    ell(lx, ly, 6 * Math.sin(Math.PI * p) + 1, 3 * Math.sin(Math.PI * p) + 0.6, 0.4, { line: 2, a });
    spark(30, 24, 4 + 3 * Math.sin(u * TAU));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return orient_control_flag_mono;
},
function(){
const knitted_fingerless_mitts_mono = (() => {
  // 指先が自由な編み込み柄のアームカバー　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  // 北欧の八角雪模様
  function flake(x, y) {
    const i = ((x + 10) % 21 + 21) % 21 - 10, j = y + 40, a = Math.abs(i), b = Math.abs(j);
    if (a + b <= 2) return a + b === 2;
    if ((a <= 1 && b <= 10) || (b <= 1 && a <= 9)) return true;
    if (Math.abs(a - b) <= 1 && a <= 7 && b <= 7) return true;
    return (b === 7 && a <= 4) || (a === 7 && b <= 3) || a + b === 17;
  }
  // m: -1=左手 / 1=右手
  function mitt(m, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const R = (x, y) => [cx - x * m * c - y * s, cy - x * m * s + y * c];
    const L = (X, Y) => { const dx = X - cx, dy = Y - cy; return [-(dx * c + dy * s) * m, -dx * s + dy * c]; };
    const skin = (x, y, l) => (l > 0.5 ? "W" : 0.5 + l);
    // 指（内側ほど長い）
    [[-15, -92, 6.3], [-4, -100, 6.8], [8, -98, 6.6]].reverse().forEach(d => {
      const p = R(d[0], -68), q = R(d[0] * 1.05, d[1]);
      cap(p[0], p[1], q[0], q[1], d[2] + 0.4, d[2] - 0.6, skin, { line: 2.5 });
      const n = R(d[0] * 1.05, d[1] + 2);
      ell(n[0], n[1], 2.6, 3.4, 0.82, { line: 1, a });
    });
    const t0 = R(16, -44), t1 = R(29, -68);
    cap(t0[0], t0[1], t1[0], t1[1], 8.5, 6, skin, { line: 3 });
    const tn = R(28, -66);
    ell(tn[0], tn[1], 2.6, 3.4, 0.82, { line: 1, a: a - 0.6 * m });
    // 手袋本体
    const shape = [R(-23, -74), R(19, -74), R(21, -54), R(27, -54), R(30, -48), R(22, -34), R(17, -22), R(16, 6), R(-18, 6), R(-19, -30), R(-23, -52)];
    poly(shape, (X, Y) => {
      const p = L(X, Y), x = Math.round(p[0]), y = Math.round(p[1]);
      const shade = x < -16 || x > 18;
      let v; // 1=濃い毛糸
      if (y < -68) v = (x + 60) % 5 < 2;
      else if (y < -64) v = false;
      else if (y < -59) v = ((x + 60 + Math.abs(y + 61)) % 6) < 3;
      else if (y < -52) v = true;
      else if (y < -28) {
        if (flake(x, y)) return shade ? 0.6 : "W";
        return "K";
      } else if (y < -22) v = true;
      else if (y < -18) v = ((x + 60 + Math.abs(y + 20)) % 6) < 3;
      else if (y < -12) v = false;
      else v = (x + 60) % 6 < 3;
      if (v) return shade ? "K" : ((x + y) & 3) === 0 && (y & 1) ? "W" : "K";
      return shade ? 0.6 : (y > -12 && (x + 60) % 6 === 5 ? 0.6 : "W");
    }, { line: 3 });
    path([R(-18, -12), R(16, -12)], "K", 2);
    path([R(19, -74), R(-23, -74)], "K", 2);
  }
  function draw(f, u) {
    const s = Math.sin(u * TAU), bob = Math.sin(u * TAU * 2);
    mitt(-1, 45 + s * 2, 132 - Math.max(0, bob) * 2, 0.07 + s * 0.05);
    mitt(1, 111 - s * 2, 132 - Math.max(0, bob) * 2, -0.07 - s * 0.05);
    // 温もりのハート
    const r = 1 + 0.14 * Math.max(0, bob);
    const hy = 21 - s * 2, pts = [];
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * TAU;
      pts.push([78 + 0.62 * r * 16 * Math.pow(Math.sin(t), 3), hy - 0.62 * r * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]);
    }
    poly(pts, (x, y, l) => (l > 0.55 ? "K" : 0.18), { line: 2 });
    ell(73, hy - 4, 2.6, 2, "W", { line: 0 });
    spark(17, 30, 4 + 2 * s);
    spark(138, 30, 4 - 2 * s);
    spark(78, 122, 3 + 2 * bob);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return knitted_fingerless_mitts_mono;
},
function(){
const chrysanthemum_flower_tea_mono = (() => {
  // 黄色い菊花が開く透き通るガラス菊花茶　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  const rimY = 66;
  function saucer() {
    ell(78, 126, 60, 15, (x, y) => {
      const grain = Math.sin((y - 126) * 1.1 + Math.sin(x * 0.07) * 3);
      return grain > 0.75 ? 0.08 : 0.55 - (x - 30) / 260;
    }, { line: 3 });
    ell(78, 123, 46, 10, 0.16, { line: 1, tex: "d" });
  }
  function cupTest(x, y) {
    const nx = (x - 78) / 51;
    if (Math.abs(nx) > 1) return null;
    const bottom = rimY + 57 * Math.pow(1 - Math.pow(Math.abs(nx), 2.6), 0.5);
    return y >= rimY && y <= bottom ? nx : null;
  }
  function flower(x, y, r, spin, u, k) {
    ell(x, y, r + 3, r * 0.82 + 3, "K", { line: 0 });
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + spin + 0.07 * Math.sin(u * TAU * 2 + i + k);
      const c = Math.cos(a), s = Math.sin(a) * 0.8;
      cap(x + c * 5, y + s * 5, x + c * r, y + s * r, 0.8, 2.3, "W", { line: 0 });
    }
    ell(x, y, r * 0.46, r * 0.38, "K", { line: 0 });
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU - spin * 1.3;
      ell(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.24, 1.7, 1.5, "W", { line: 0 });
    }
    ell(x, y, 2.4, 2, (X, Y) => ((X + Y) & 1 ? "K" : "W"), { line: 0 });
  }
  function draw(f, u) {
    bake("saucer", saucer);
    // ガラスの器と茶
    area(27, rimY, 129, 124, cupTest, (x, y, nx) => {
      const d = Math.abs(nx);
      if (d > 0.9) return "W";
      if (y > 115 - d * d * 26) return ((x + y) % 5 === 0 ? 0.3 : 0.9);
      const wave = Math.sin(x * 0.12 + y * 0.3 - u * TAU) * 0.05;
      return 0.74 - (y - rimY) / 160 + wave - Math.max(0, nx) * 0.25;
    }, { line: 3 });
    ell(78, rimY, 51, 14, "W", { line: 3 });
    ell(78, rimY + 1, 45, 10.5, (x, y) => 0.6 + (y - rimY) / 40 + 0.08 * Math.sin(x * 0.2 + u * TAU), { line: 1 });
    // 三輪の菊
    const bob = k => Math.sin(u * TAU + k * 2.1) * 2.5;
    flower(53, 89 + bob(0), 16, u * TAU / 13, u, 0);
    flower(105, 88 + bob(1), 15, 0.4 - u * TAU / 10, u, 1);
    flower(79, 105 + bob(2), 15, 0.2 + u * TAU / 13, u, 2);
    // ガラスの照り
    path(curve([35, 76], [35, 100], [50, 113], 12), "W", 4, 1);
    path([[36, 71], [37, 72]], "W", 4);
    path(curve([121, 80], [120, 94], [113, 105], 10), "W", 2, 1);
    path(arc(78, rimY, 48, 12, 0.25, 1.2, 14), "W", 2);
    // 湯気
    [[56, 0], [78, 0.35], [101, 0.65]].forEach((s, k) => {
      const pts = [];
      const rise = (u + s[1]) % 1;
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        pts.push([s[0] + Math.sin(t * 6.5 - u * TAU * 2 + k * 2) * (2 + t * 3), 56 - t * (k === 1 ? 40 : 30) - rise * 3]);
      }
      for (let i = 1; i < pts.length; i++) path([pts[i - 1], pts[i]], "K", 5 - 3 * i / 14 + 1.6);
      for (let i = 1; i < pts.length; i++) path([pts[i - 1], pts[i]], "W", 4.4 - 3 * i / 14);
    });
    spark(122, 42, 4 + 3 * Math.sin(u * TAU));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return chrysanthemum_flower_tea_mono;
},
function(){
const brass_crescent_hairpin_mono = (() => {
  // 揺れる小さな星鎖が付いた三日月の簪飾り　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  const CX = 76, CY = 58, R = 46;
  function moonTest(x, y) {
    const a = Math.hypot(x - CX, y - CY), b = Math.hypot(x - CX + 24, y - CY + 8);
    if (a > R || b < 37) return null;
    return clamp((b - 37) / (b - 37 + R - a + 0.01));
  }
  function moon() {
    // 簪の脚
    cap(70, 92, 18, 138, 4.5, 1, (x, y, l) => (l > 0.75 ? "W" : l > 0.4 ? 0.55 : 0.1), { line: 3 });
    cap(62, 99, 58, 102.5, 6.5, 6.5, [0.15, 1.1], { line: 2.5 });
    area(CX - R, CY - R, CX + R, CY + R, moonTest, (x, y, k) => {
      // k: 内側=0 外側=1
      const sheen = Math.sin(Math.atan2(y - CY, x - CX) * 3.2 + 0.7);
      if (k > 0.91) return sheen > -0.2 ? "W" : 0.6;
      if (k > 0.82) return "K";
      if (k < 0.09) return 0.95;
      if (k < 0.18) return "K";
      return 0.52 + sheen * 0.4 + (k - 0.5) * 0.25;
    }, { line: 3 });
    // 打ち出しの点飾り
    for (let i = 0; i < 9; i++) {
      const a = -1.25 + i * 0.36, x = CX + Math.cos(a) * (R - 13), y = CY + Math.sin(a) * (R - 13);
      ell(x, y, 2.4, 2.4, "W", { line: 1.5 });
    }
    ell(CX + 25, CY + 18, 9, 9, (x, y, l) => (l > 0.82 ? "W" : l * 0.6), { line: 3 });
    ell(CX + 22, CY + 15, 2.2, 2.2, "W", { line: 0 });
  }
  function star(x, y, r, a) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const t = a - Math.PI / 2 + i * Math.PI / 5, rr = i & 1 ? r * 0.48 : r;
      p.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr]);
    }
    poly(p, "W", { line: 3 });
    for (let i = 0; i < 10; i += 2) poly([[x, y], p[i], p[(i + 1) % 10]], 0.45, { line: 0 });
    ell(x, y, 2, 2, "W", { line: 0 });
  }
  function chain(x, y, len, a, r) {
    const n = Math.floor(len / 5);
    for (let i = 0; i <= n; i++) {
      const d = i * 5 + 2, bend = a * (0.5 + 0.5 * i / n);
      const px = x + Math.sin(bend) * d, py = y + Math.cos(bend) * d;
      ell(px, py, i & 1 ? 1.6 : 2.8, 3, "W", { line: 1.6 });
      if (!(i & 1)) dot(px, py, "K");
    }
    const sx = x + Math.sin(a) * (len + r), sy = y + Math.cos(a) * (len + r);
    star(sx, sy, r, -a);
    return [sx, sy];
  }
  function draw(f, u) {
    bake("moon", moon);
    const a = Math.sin(u * TAU) * 0.22, b = Math.sin(u * TAU - 0.9) * 0.2, c = Math.sin(u * TAU - 1.7) * 0.26;
    const s1 = chain(106, 88, 27, a, 11);
    const s2 = chain(87, 101, 17, b, 8.5);
    const s3 = chain(118, 70, 20, c, 7);
    ell(106, 88, 3.5, 3.5, [0.2, 1], { line: 2 });
    ell(87, 101, 3.5, 3.5, [0.2, 1], { line: 2 });
    ell(118, 70, 3.5, 3.5, [0.2, 1], { line: 2 });
    const t = Math.sin(u * TAU * 2);
    spark(s1[0] + 10, s1[1] - 6, 3 + 4 * Math.max(0, t));
    spark(115, 22, 5 + 3 * Math.sin(u * TAU));
    spark(27, 64, 4 - 2 * Math.sin(u * TAU));
    if (t < -0.3) spark(s2[0], s2[1], 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_crescent_hairpin_mono;
},
function(){
const dragonfly_wing_foil_mono = (() => {
  // 虹色に透き通る精霊の薄い羽根膜素材　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N), rings = {};
  function ring(lw) {
    if (!rings[lw]) {
      const n = Math.ceil(lw), r = [];
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= lw * lw + 0.4) r.push(b * S + a);
      rings[lw] = Int32Array.from(r);
    }
    return rings[lw];
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let count = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx[count] = i; val[count++] = ink(t, x, y, tex); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const off = ring(lw), pad = Math.ceil(lw);
      for (let k = 0; k < count; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        const safe = x > pad && y > pad && x < S - 1 - pad && y < S - 1 - pad;
        for (let q = 0; q < off.length; q++) {
          const j = i + off[q];
          if (!safe) {
            const X = (j + S * S) % S, Y = Math.floor(j / S);
            if (X <= 0 || Y <= 0 || X >= S - 1 || Y >= S - 1 || Math.abs(X - x) > pad) continue;
          }
          if (!msk[j]) g[j] = 1;
        }
      }
    }
    for (let k = 0; k < count; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  const ROOT_X = 34, ROOT_Y = 122;
  const VEINS = [-0.55, -0.08, 0.42];
  const WIDTH = Float64Array.from({ length: 2049 }, (_, i) => Math.pow(Math.sin(Math.PI * Math.pow(i / 2048, 1.15) * 0.93 + 0.03), 0.62));
  function wing(a, len, wid, u, phase) {
    const c = Math.cos(a), s = Math.sin(a);
    const R = (d, w) => [ROOT_X + c * d - s * w, ROOT_Y + s * d + c * w];
    const half = t => wid * WIDTH[(clamp(t) * 2048 + 0.5) | 0];
    const ends = [R(7, -wid), R(7, wid), R(7 + len, -wid), R(7 + len, wid)];
    const xs = ends.map(p => p[0]), ys = ends.map(p => p[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - ROOT_X, dy = y - ROOT_Y, d = dx * c + dy * s, w = -dx * s + dy * c;
      const t = (d - 7) / len;
      if (t < 0 || t > 1) return null;
      return Math.abs(w) <= half(t) ? w / (half(t) || 1) : null;
    }, (x, y, k) => {
      const dx = x - ROOT_X, dy = y - ROOT_Y, d = dx * c + dy * s, w = -dx * s + dy * c;
      // 縦脈
      const h = half((d - 7) / len);
      for (const v of VEINS) if (Math.abs(w - h * v - 2 * Math.sin(d * 0.06 + v * 7)) < 0.7) return "K";
      // 網目の横脈
      const lane = k < -0.55 ? 0 : k < -0.08 ? 1 : k < 0.42 ? 2 : 3;
      if (((d + w * (lane & 1 ? 0.7 : -0.7) + lane * 4) % 10 + 10) % 10 < 1.15) return "K";
      if (Math.abs(k) > 0.9) return "W";
      // 干渉色のうつろい
      const band = Math.sin(d * 0.085 + w * 0.11 - u * TAU + phase);
      return 0.68 + band * 0.42;
    }, { line: 3 });
    const e0 = R(7 + len * 0.72, -half(0.72) * 0.7), e1 = R(7 + len * 0.84, -half(0.84) * 0.66);
    path([e0, e1], "K", 5);
    const sh = (u + phase / TAU) % 1;
    const g0 = 20 + sh * (len - 28);
    path([R(g0, wid * 0.55), R(g0 + 7, wid * 0.1), R(g0 + 12, -wid * 0.35)], "W", 3);
    path([R(10, 0), R(30, -1)], "K", 2.5);
  }
  function draw(f, u) {
    const tr = Math.sin(u * TAU * 3) * 0.018, br = Math.sin(u * TAU) * 0.035;
    wing(-1.31 - br - tr, 106, 17, u, 2.2);
    wing(-0.46 + br + tr, 102, 19, u, 0);
    // 金の留め具
    bake("clasp", () => {
      ell(ROOT_X - 2, ROOT_Y + 3, 14, 14, (x, y, l) => (l > 0.78 ? "W" : l > 0.5 ? 0.6 : l > 0.25 ? 0.12 : 0.45), { line: 3 });
      ell(ROOT_X - 2, ROOT_Y + 3, 7, 7, [0.15, 1.15], { line: 2 });
      ell(ROOT_X - 4, ROOT_Y + 1, 2, 2, "W", { line: 0 });
    });
    spark(118, 34, 7 + 3 * Math.sin(u * TAU));
    spark(135, 54, 4 - 2 * Math.sin(u * TAU));
    spark(20, 62, 4 + 2 * Math.cos(u * TAU * 2));
    spark(122, 128, 4 - 2 * Math.cos(u * TAU));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dragonfly_wing_foil_mono;
},
function(){
const waterphone_metal_bowl_mono = (() => {
  // 周囲に金属棒が並ぶ幻想的な水鳴楽器ウォーターフォン　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  const CX = 78, CY = 110;
  const steel = (x, y, l) => (l > 0.88 ? "W" : l > 0.66 ? 0.7 : l > 0.42 ? 0.32 : l > 0.2 ? "K" : 0.5);
  function rod(i, u) {
    const a = i / 16 * TAU + 0.2, len = [52, 66, 42, 76, 58, 36, 70, 48, 62, 40, 78, 54, 44, 68, 50, 60][i];
    const bx = CX + Math.cos(a) * 53, by = CY + Math.sin(a) * 17;
    const sw = Math.sin(u * TAU * 3 + i * 1.7) * 1.8;
    const tx = bx + Math.cos(a) * 9 + sw, ty = by - len * (Math.sin(a) > 0.3 ? 0.55 : 1) + Math.sin(a) * 5;
    path([[bx, by], [tx, ty]], "K", 6);
    path([[bx - 0.5, by], [tx - 0.5, ty]], "W", 2);
    ell(tx, ty, 3.6, 3.6, [0.2, 1.2], { line: 2 });
    ell(bx, by, 3, 2, 0.6, { line: 1.5 });
  }
  function bowl() {
    // 脚元の影と胴
    ell(CX, CY + 16, 52, 19, (x, y, l) => {
      const band = Math.sin((x - CX) * 0.11 + 1.2);
      return band > 0.82 ? "W" : 0.1 + l * 0.35 + band * 0.12;
    }, { line: 3 });
    ell(CX, CY + 5, 60, 22, steel, { line: 3 });
    ell(CX, CY, 60, 20, (x, y) => {
      const d = Math.hypot((x - CX) / 60, (y - CY) / 20);
      const an = Math.atan2((y - CY) * 3, x - CX);
      const shine = Math.sin(an * 2 + 0.9);
      if (d > 0.9) return "W";
      if (d > 0.82) return "K";
      return clamp(0.55 + shine * 0.45 + Math.sin(d * 30) * 0.08);
    }, { line: 3 });
  }
  function neck() {
    ell(CX, CY - 2, 24, 9, [0.1, 0.8], { line: 3 });
    area(CX - 15, 42, CX + 15, CY, (x, y) => (Math.abs(x - CX) <= 14 && y <= CY - 4 + 3 * Math.sqrt(Math.max(0, 1 - ((x - CX) / 14) ** 2)) ? (x - CX) / 14 : null),
      (x, y, k) => (k < -0.8 ? 0.55 : k < -0.55 ? "W" : k < -0.3 ? 0.75 : k < 0.3 ? 0.4 : k < 0.55 ? "K" : k < 0.82 ? 0.15 : 0.7), { line: 3 });
    for (const y of [56, 96]) box(CX - 16, y, 32, 5, (x) => (x < CX - 6 ? "W" : x > CX + 6 ? 0.2 : 0.7), { line: 2 });
    ell(CX, 42, 18, 7, [0.35, 1.2], { line: 3 });
    ell(CX, 42, 11, 4, "K", { line: 0 });
    path(arc(CX, 42, 10, 3, 0.3, 2.4, 8), 0.5, 1);
  }
  function draw(f, u) {
    // 音の波紋
    for (let i = 0; i < 2; i++) {
      const p = (u * 2 + i / 2) % 1, r = 26 + p * 36;
      const w = 4 * (1 - p) + 1;
      for (const a of [Math.PI * 1.17, Math.PI * 1.62]) {
        const pts = arc(CX, 58, r * 1.1, r * 0.8, a, a + Math.PI * 0.21, 10);
        path(pts, "K", w + 3);
        path(pts, "W", w);
      }
    }
    bake("bowl", bowl);
    for (let i = 8; i < 16; i++) rod(i, u);
    bake("neck", neck);
    for (let i = 0; i < 8; i++) rod(i, u);
    const gx = CX - 40 + 12 * Math.sin(u * TAU);
    path([[gx, CY + 15], [gx + 12, CY + 18]], "W", 2);
    spark(30, 34, 4 + 3 * Math.sin(u * TAU));
    spark(127, 30, 4 - 3 * Math.sin(u * TAU));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return waterphone_metal_bowl_mono;
},
function(){
const train_departure_flap_board_mono = (() => {
  // 羽根板がぱたぱた回る駅の反転フラップ表示　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  const TW = 19, TH = 24;
  // タイルの色（模様で描き分ける）
  function color(k, x, y) {
    if (k === 0) return "W";
    if (k === 1) return (x + y) % 6 < 3 ? "K" : "W";
    if (k === 2) return ((x & 3) === 1 && (y & 3) === 1) ? "K" : "W";
    if (k === 3) return ((x + y) & 1) ? "K" : "W";
    return ((x & 3) === 1 && (y & 3) === 1) ? "W" : "K";
  }
  function half(x0, y0, h, k, top) {
    if (h < 1) return;
    box(x0, top ? y0 + TH / 2 - h : y0 + TH / 2, TW - 1, h - 1, (x, y) => {
      if (x === x0 || (top && y <= y0 + TH / 2 - h + 1)) return "W";
      return color(k, x, y);
    }, { line: 0 });
  }
  function tile(x0, y0, idx, f) {
    const t = f + (idx * 5) % 12;
    const n = Math.floor(t / 12) % 4, p = (t % 12) / 7;
    const seq = i => (idx * 3 + Math.floor(idx / 5) + i + (i === 2 && idx % 2 ? 1 : 0)) % 5;
    const cur = seq(n), next = seq((n + 1) % 4);
    box(x0 - 1, y0 - 1, TW + 1, TH + 1, "K", { line: 0 });
    const H = TH / 2;
    if (p >= 1) { half(x0, y0, H, next, true); half(x0, y0, H, next, false); }
    else {
      half(x0, y0, H, next, true);
      half(x0, y0, H, cur, false);
      if (p < 0.5) half(x0, y0, Math.round(H * (1 - p * 2)), cur, true);
      else half(x0, y0, Math.round(H * (p * 2 - 1)), next, false);
    }
    path([[x0 - 1, y0 + H - 0.5], [x0 + TW - 1, y0 + H - 0.5]], "K", 1.4);
  }
  function frame() {
    // 吊り金具
    for (const x of [40, 116]) {
      box(x - 4, 16, 8, 20, (X) => (X < x - 1 ? "W" : 0.25), { line: 3 });
      box(x - 10, 11, 20, 7, (X, Y) => (Y < 14 ? 0.85 : 0.3), { line: 3 });
    }
    poly([[18, 32], [138, 32], [145, 39], [145, 131], [138, 138], [18, 138], [11, 131], [11, 39]], (x, y) => {
      if (y < 36 || x < 15) return 0.6;
      return (x + y) % 7 === 0 ? 0.3 : "K";
    }, { line: 3 });
    path([[16, 37], [140, 37]], "W", 1);
    path([[16, 133], [140, 133]], 0.5, 2);
    box(21, 43, 114, 79, "K", { line: 1.5 });
    path([[20, 123], [136, 123], [136, 44]], "W", 1.5);
    for (const p of [[17, 38], [139, 38], [17, 132], [139, 132]]) { ell(p[0], p[1], 2.5, 2.5, "W", { line: 1 }); dot(p[0], p[1], "K"); }
  }
  function draw(f, u) {
    bake("frame", frame);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) tile(24 + c * 22, 45 + r * 26, r * 5 + c, f);
    // 案内ランプ
    for (let i = 0; i < 5; i++) {
      const on = Math.floor(f / 4) % 5 === i;
      ell(56 + i * 11, 129, 3, 3, on ? "W" : 0.2, { line: 1.5 });
      if (on) { dot(55 + i * 11, 128, "W"); path(arc(56 + i * 11, 129, 5, 5, 0, TAU, 12), 0.5, 1); }
    }
    spark(138, 20, 4 + 3 * Math.sin(u * TAU));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return train_departure_flap_board_mono;
}
]);
