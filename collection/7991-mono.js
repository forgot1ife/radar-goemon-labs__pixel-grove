window.pixelBatch("7991-mono",[
function(){
const wind_sculpted_sastrugi_mono = (() => {
  // 極地の風が雪面に刻んだ波紋の雪丘床　1-bit 12fps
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
  const iso = (a, b, h) => [78 + (a - b) * 62, 62 + (a + b) * 31 - h];
  // 雪の尾根1本: 鋭い稜線の下を風がえぐり、三日月の影が落ちる
  function ridge(a0, a1, b, hmax, wob) {
    const crest = [], foot = [], under = [];
    const n = 18;
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = a0 + (a1 - a0) * t;
      const h = hmax * Math.pow(Math.sin(Math.PI * Math.pow(t, 1.7) * 0.97), 0.8);
      const bb = b + 0.04 * Math.sin(t * 9 + wob);
      const p = iso(a, bb, h);
      crest.push(p);
      under.push([p[0], p[1] + h * 0.52]);
      foot.push(iso(a, bb + 0.13 * Math.sin(Math.PI * t), 0));
    }
    poly(crest.concat(foot.slice().reverse()), (x, y, l) => (hash(x, y) < 0.04 ? 0.3 : 0.86 + l * 0.2), { line: 2 });
    poly(crest.concat(under.slice().reverse()), (x, y) => ((x + y) % 4 === 0 ? "W" : (x & 1) && (y & 1) ? "W" : "K"), { line: 0 });
    path(under.slice(3, n - 1).map(p => [p[0], p[1] + 2]), 0.5, 1.4);
    path(crest.slice(1, n), "K", 4);
    path(crest.slice(2, n).map(p => [p[0], p[1] - 0.6]), "W", 2);
    // 尾根先の鋭いひさし
    const tip = crest[n - 3];
    poly([[tip[0] - 3, tip[1] - 2], [tip[0] + 11, tip[1] + 2], [tip[0], tip[1] + 3]], "W", { line: 2 });
  }
  function block() {
    const top = [iso(0, 0, 0), iso(1, 0, 0), iso(1, 1, 0), iso(0, 1, 0)];
    const down = (p, d) => [p[0], p[1] + d];
    // 側面の氷の層
    for (const face of [[top[3], top[2], 0], [top[2], top[1], 1]]) {
      const p = face[0], q = face[1], right = face[2];
      poly([p, q, down(q, 29), down(p, 29)], (x, y) => {
        const d = y - (p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]));
        if (d < 4) return "W";
        const layer = (d + 2.6 * Math.sin(x * 0.11) + 40) % 10;
        if (layer < 1.3) return "K";
        return right ? 0.36 - d / 120 : 0.8 - d / 75;
      }, { line: 3 });
    }
    poly(top, (x, y) => (hash(x, y) < 0.06 ? 0.2 : 0.94), { line: 3 });
    ridge(0.1, 0.8, 0.2, 17, 0);
    ridge(0.35, 0.98, 0.42, 22, 2);
    ridge(0.02, 0.62, 0.6, 19, 4);
    ridge(0.3, 0.95, 0.83, 20, 1);
    // 雪面の細い風紋
    path(curve(iso(0.06, 0.82, 0), iso(0.14, 0.9, 0), iso(0.27, 0.93, 0), 8), "K", 1);
    path(curve(iso(0.75, 0.13, 0), iso(0.85, 0.2, 0), iso(0.95, 0.22, 0), 8), "K", 1);
    path([iso(0.08, 1, -9), iso(0.4, 1, -10)], "W", 2);
  }
  function draw(f, u) {
    bake("block", block);
    // 稜線に沿って走る地吹雪
    for (let i = 0; i < 18; i++) {
      const p = (u + hash(i, 1)) % 1;
      const x = 12 + p * 126, y = 30 + hash(i, 2) * 80 + p * 18 + Math.sin(p * TAU * 2 + i) * 4;
      const len = 3 + hash(i, 3) * 9, fade = Math.sin(Math.PI * p);
      if (fade < 0.25) continue;
      path([[x, y], [x + len * fade, y + len * 0.18]], "W", i % 3 ? 1 : 2.4, 1.2);
    }
    for (let i = 0; i < 3; i++) {
      const pts = [], p = (u + i / 3) % 1;
      for (let j = 0; j <= 10; j++) {
        const x = 16 + p * 84 + j * 3.6;
        pts.push([x, 36 + i * 11 + p * 8 + Math.sin(j * 0.6 + u * TAU * 2 + i) * 3 - (j > 7 ? (j - 7) * 2.2 : 0)]);
      }
      if (Math.sin(Math.PI * p) > 0.35) path(pts, "W", 2, 1.5);
    }
    spark(30, 40, 4 + 3 * Math.sin(u * TAU));
    spark(128, 64, 4 - 3 * Math.sin(u * TAU));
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
return wind_sculpted_sastrugi_mono;
},
function(){
const bg_subterranean_crystal_bridge_mono = (() => {
  // 発光結晶が天井を彩る地底渓谷の石橋景　1-bit 12fps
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
    if (t === "S") return 3;
    if (t === "M") return 4;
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
    if (oy === null) return L;
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  // 結晶: 根元(x, y)・向き・長さ・太さ・脈の位相
  const GEMS = [
    [40, 20, 1.72, 34, 8, 0], [54, 18, 1.5, 22, 6, 1.3], [27, 24, 1.15, 23, 6, 2.6],
    [104, 19, 1.45, 30, 8, 3.4], [119, 22, 1.95, 38, 9, 4.6], [90, 17, 1.62, 17, 5, 5.5],
    [17, 82, -0.35, 24, 7, 0.8], [17, 92, 0.25, 17, 5, 2.0], [139, 76, 3.5, 25, 7, 3.0], [139, 87, 2.85, 16, 5, 5.0],
    [34, 140, -1.75, 25, 7, 1.0], [42, 142, -1.0, 15, 5, 4.0], [120, 141, -1.4, 27, 7, 2.3], [110, 143, -2.1, 14, 5, 0.4]];
  function rockWalls() {
    const frameTest = (x, y) => {
      const dx = Math.max(0, Math.abs(x - 78) - 52), dy = Math.max(0, Math.abs(y - 78) - 54);
      return dx * dx + dy * dy <= 196 ? 1 : null;
    };
    area(12, 10, 144, 146, frameTest, (x, y) => {
      // 奥の空間: 下ほど霧が明るい
      const far = Math.max(0, 1 - Math.hypot((x - 78) / 52, (y - 82) / 58));
      return hash(x, y) < 0.012 ? "W" : y > 100 ? far * 0.14 : far * 0.5;
    }, { line: 4 });
    // 遠くの岩柱
    for (const s of [[50, 62, 9], [66, 76, 6], [97, 66, 8], [110, 82, 5]]) {
      poly([[s[0] - s[2], 144], [s[0] - s[2] * 0.4, s[1] + 8], [s[0], s[1]], [s[0] + s[2] * 0.5, s[1] + 10], [s[0] + s[2], 144]],
        (x, y) => 0.12 + clamp((y - 110) / 80) * 0.4, { line: 1 });
    }
    const rock = (x, y) => {
      const fx = Math.floor((x + y * 0.45) / 13), fy = Math.floor((y - x * 0.25) / 11);
      const t = hash(fx, fy);
      if (Math.floor((x + 1 + y * 0.45) / 13) !== fx || Math.floor((y + 1 - x * 0.25) / 11) !== fy) return 0.55;
      return t < 0.4 ? "K" : t * 0.34;
    };
    poly([[13, 12], [143, 12], [143, 30], [131, 24], [122, 34], [108, 21], [94, 27], [82, 17], [68, 25], [52, 20], [41, 33], [30, 23], [13, 36]], rock, { line: 2 });
    poly([[13, 66], [22, 72], [30, 88], [37, 90], [36, 101], [27, 112], [33, 128], [42, 144], [13, 144]], rock, { line: 2 });
    poly([[143, 60], [133, 70], [126, 88], [118, 91], [121, 102], [130, 110], [122, 128], [112, 144], [143, 144]], rock, { line: 2 });
    // 谷底の石筍
    for (const s of [[50, 130, 6], [63, 137, 4], [95, 134, 5], [108, 128, 4]]) {
      poly([[s[0] - s[2], 145], [s[0], s[1]], [s[0] + s[2], 145]], (x) => (x < s[0] ? 0.55 : 0.18), { line: 2 });
    }
  }
  function bridge() {
    const deck = x => 93 - 7 * Math.sin(Math.PI * (x - 30) / 96);
    const arch = x => deck(x) + 14 + 30 * Math.pow(Math.abs(x - 78) / 48, 2.6);
    area(28, 70, 128, 130, (x, y) => (x >= 29 && x <= 127 && y >= deck(x) && y <= arch(x) ? 1 : null), (x, y) => {
      const d = y - deck(x);
      if (d < 3) return "W";
      if (d < 5) return "K";
      const row = Math.floor((d - 5) / 6);
      if ((d - 5) % 6 < 1.2 || (x + row * 6) % 13 === 0) return "K";
      return clamp(1.05 - d / 70 - Math.abs(x - 62) / 260);
    }, { line: 2.5 });
    // 欄干
    for (let x = 32; x <= 124; x += 11.5) cap(x, deck(x) - 1, x, deck(x) - 8, 1.7, 1.7, "W", { line: 1.6 });
    const rail = [];
    for (let x = 30; x <= 126; x += 4) rail.push([x, deck(x) - 9]);
    path(rail, "W", 1.8, 1.5);
  }
  function gem(n, u) {
    const [x, y, ang, l0, w0, ph] = GEMS[n], len = l0 * 1.2, w = w0 * 1.25;
    const c = Math.cos(ang), s = Math.sin(ang);
    const R = (d, v) => [x + c * d - s * v, y + s * d + c * v];
    const pulse = 0.5 + 0.5 * Math.sin(u * TAU * 2 + ph);
    // 淡い光の輪（描画済みの岩肌にだけ乗せる）
    const m = R(len * 0.55, 0), rad = len * 0.62 + pulse * 5, lim = 2 + pulse * 6;
    const xa = Math.max(1, Math.floor(m[0] - rad)), xb = Math.min(S - 2, Math.ceil(m[0] + rad));
    const ya = Math.max(1, Math.floor(m[1] - rad)), yb = Math.min(S - 2, Math.ceil(m[1] + rad));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!g[i]) continue;
        const d = Math.sqrt((X - m[0]) * (X - m[0]) + (Y - m[1]) * (Y - m[1])) / rad;
        if (d <= 1 && BM[(Y & 3) * 4 + (X & 3)] + 0.5 < (1 - d) * lim) g[i] = 2;
      }
    }
    const L = bake("gem" + n, () => {
      const tip = R(len, 0);
      poly([R(0, -w), R(len * 0.72, -w * 0.85), tip, R(len * 0.72, w * 0.85), R(0, w)], "W", { line: 2.5 });
      poly([R(0, w * 0.25), R(len * 0.72, w * 0.2), tip, R(len * 0.72, w * 0.85), R(0, w)], "S", { line: 0 });
      poly([R(0, -w * 0.3), R(len * 0.72, -w * 0.25), tip, R(len * 0.72, w * 0.2), R(0, w * 0.25)], "M", { line: 0 });
      path([R(2, w * 0.25), R(len * 0.72, w * 0.2), tip], "K", 1);
      path([R(1, -w * 0.3), R(len * 0.72, -w * 0.25), tip], "K", 1);
    }, 0, null);
    const shade = 0.22 + pulse * 0.4, mid = 0.62 + pulse * 0.3;
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], v = L.c[k];
      g[i] = v < 3 ? v : ink(v === 3 ? shade : mid, i % S, (i / S) | 0);
    }
  }
  // 角丸の額縁で切り抜く
  const rim = new Uint8Array(N);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(Math.max(0, Math.abs(x - 78) - 50), Math.max(0, Math.abs(y - 78) - 52));
    rim[y * S + x] = d > 17 ? 2 : d > 13 ? 1 : 0;
  }
  function draw(f, u) {
    bake("walls", rockWalls);
    for (let n = 0; n < GEMS.length; n++) gem(n, u);
    bake("bridge", bridge);
    // 舞い落ちる光の粉
    for (let i = 0; i < 24; i++) {
      const p = (u + hash(i, 4)) % 1;
      const x = 30 + hash(i, 5) * 96 + Math.sin(p * TAU * 2 + i) * 4, y = 34 + p * 102;
      if (i % 4 === 0) {
        const r = 1 + 2.5 * Math.sin(Math.PI * p);
        path([[x - r - 1, y], [x + r + 1, y]], "K", 2.6); path([[x, y - r - 1], [x, y + r + 1]], "K", 2.6);
        path([[x - r, y], [x + r, y]], "W", 1); path([[x, y - r], [x, y + r]], "W", 1);
      } else { dot(x, y, "W"); dot(x + 1, y, "K"); dot(x, y + 1, "K"); }
    }
    for (let i = 0; i < N; i++) if (rim[i]) g[i] = rim[i] === 2 ? 0 : 1;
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
return bg_subterranean_crystal_bridge_mono;
},
function(){
const card_shuffler_hand_mono = (() => {
  // 二束のカードが交差するリフル切り　1-bit 12fps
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
  // カード1枚（中心・傾き・裏面の菱模様）
  function card(cx, cy, a, w, h) {
    const c = Math.cos(a), s = Math.sin(a);
    const R = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
    poly([R(-w, -h), R(w, -h), R(w, h), R(-w, h)], (X, Y) => {
      const dx = X - cx, dy = Y - cy, x = dx * c + dy * s, y = -dx * s + dy * c;
      const ex = w - Math.abs(x), ey = h - Math.abs(y);
      if (ex < 2.6 || ey < 2.6) return "W";
      if (ex < 4 || ey < 4) return "K";
      const d = Math.abs(x) / (w - 4) + Math.abs(y) / (h - 4);
      if (d < 0.3) return "K";
      if (d < 0.66) return "W";
      return ((Math.round(x) + Math.round(y) + 60) % 5 === 0 || (Math.round(x) - Math.round(y) + 60) % 5 === 0) ? "W" : "K";
    }, { line: 2 });
  }
  const skin = (x, y, l) => (l > 0.52 ? "W" : 0.45 + l);
  function side(m) {
    const X = x => 78 + m * (x - 74);
    // 袖と手のひら
    cap(X(20), 134, X(27), 116, 11, 11, (x, y, l) => (l > 0.7 ? 0.6 : (x + y) % 4 === 0 ? 0.5 : "K"), { line: 3 });
    cap(X(27), 116, X(29), 112, 12.5, 12.5, (x, y, l) => (l > 0.3 ? "W" : 0.4), { line: 3 });
    cap(X(31), 104, X(31), 82, 11, 10, skin, { line: 3 });
    // 手に残る束
    for (let i = 4; i >= 0; i--) card(X(43 + i * 1.4), 74 - i * 3.2, m * (0.5 + i * 0.025), 14, 20);
    // 外側から回り込む指先
    for (let i = 0; i < 3; i++) {
      const y = 70 + i * 11;
      cap(X(24 + i * 2), y + 5, X(37 + i * 3), y, 5.4, 4.4, skin, { line: 2.5 });
      ell(X(36 + i * 3), y, 2.4, 1.8, 0.8, { line: 1, a: -0.35 * m });
    }
    // 下を支える親指
    cap(X(31), 107, X(46), 96, 8.5, 6, skin, { line: 3 });
    cap(X(46), 96, X(53), 93, 6, 4.8, skin, { line: 3 });
  }
  function draw(f, u) {
    bake("left", () => side(1));
    bake("right", () => side(-1));
    // 中央に積もった山
    for (let i = 3; i >= 0; i--) card(78, 118 + i * 3.6, 0, 22, 13);
    // アーチを描いて落ちる札（左右交互）
    const flying = [];
    for (let i = 0; i < 6; i++) flying.push({ p: (u * 2 + i / 6) % 1, m: i & 1 ? -1 : 1 });
    flying.sort((a, b) => b.p - a.p);
    for (const c of flying) {
      const p = c.p, q = p * p * 0.35 + p * 0.65, s = 1 - q;
      const x0 = 78 - c.m * 27, x1 = 78 - c.m * 2;
      const x = s * s * x0 + 2 * s * q * (78 - c.m * 7) + q * q * x1;
      const y = s * s * 57 + 2 * s * q * 26 + q * q * 113;
      card(x, y, c.m * (0.6 - q * 0.6) + c.m * Math.sin(q * Math.PI) * 0.45, 13 + q * 7, 4 + 7 * Math.abs(Math.cos(q * Math.PI * 0.85)));
    }
    spark(78, 20, 5 + 3 * Math.sin(u * TAU * 2));
    spark(18, 44, 4 - 2 * Math.sin(u * TAU * 2));
    spark(138, 44, 4 + 2 * Math.cos(u * TAU * 2));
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
return card_shuffler_hand_mono;
},
function(){
const folding_mini_washer_mono = (() => {
  // 渦巻く水が回る折りたたみ小型洗濯機　1-bit 12fps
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
  const TOPY = 62;
  const plastic = (x, y, l) => (l > 0.86 ? "W" : 0.1 + l * 0.95);
  function tier(y0, y1, rxTop, rxBot, fill) {
    area(78 - 64, y0 - 14, 78 + 64, y1 + 18, (x, y) => {
      const nx0 = Math.abs(x - 78) / Math.max(rxTop, rxBot);
      if (nx0 > 1) return null;
      const bow = Math.sqrt(1 - nx0 * nx0) * 15;
      const t = (y - y0 - bow) / (y1 - y0);
      if (t < 0 || t > 1) return null;
      return Math.abs(x - 78) <= rxTop + (rxBot - rxTop) * t ? clamp(1 - Math.abs((x - 78) / rxTop + 0.42) * 0.72) : null;
    }, fill, { line: 3 });
  }
  function tub() {
    // 脚
    for (const x of [38, 118]) cap(x, 124, x, 134, 7, 6, [0.1, 0.8], { line: 3 });
    cap(78, 133, 78, 139, 6, 5, [0.1, 0.8], { line: 3 });
    // 下から: 底 → 蛇腹 → 縁
    tier(105, 120, 48, 42, plastic);
    tier(95, 106, 43, 54, (x, y, l) => 0.06 + l * 0.42);
    tier(87, 96, 55, 46, plastic);
    tier(77, 88, 47, 58, (x, y, l) => 0.06 + l * 0.42);
    tier(TOPY, 76, 61, 59, plastic);
    // 前面の操作つまみ
    ell(78, 126, 10, 9, (x, y, l) => (l > 0.82 ? "W" : l * 0.7), { line: 3 });
    ell(78, 126, 4.5, 4, "W", { line: 1.5 });
    path([[78, 126], [81, 122]], "K", 2);
    ell(78, TOPY, 61, 20, (x, y, l) => (y < TOPY ? 0.85 : "W"), { line: 3 });
    // 持ち手
    for (const m of [-1, 1]) cap(78 + m * 60, TOPY - 2, 78 + m * 61, TOPY + 9, 5, 5, [0.15, 1], { line: 3 });
  }
  function draw(f, u) {
    bake("tub", tub);
    // 渦巻く水
    ell(78, TOPY + 1, 52, 15, (x, y) => {
      const dx = (x - 78) / 52, dy = (y - TOPY - 1) / 15, r = Math.hypot(dx, dy);
      const s = Math.sin(Math.atan2(dy, dx) * 2 + r * 11 - u * TAU * 2);
      if (r < 0.12) return "K";
      if (s > 0.35) return "W";
      if (s > 0.05) return 0.55;
      return s > -0.5 ? 0.12 : "K";
    }, { line: 2 });
    // 回る泡
    for (let i = 0; i < 6; i++) {
      const a = u * TAU + i * TAU / 6, r = 0.5 + (i % 3) * 0.17;
      const x = 78 + Math.cos(a) * r * 50, y = TOPY + Math.sin(a) * r * 14;
      const rr = 2 + (i % 3) * 1.2;
      ell(x, y, rr, rr * 0.8, "W", { line: 1.5 });
      dot(x + 1, y + 1, "K");
    }
    // 立ちのぼるシャボン
    [[40, 0.0, 6], [70, 0.55, 4], [101, 0.3, 7], [120, 0.8, 4.5]].forEach((b, i) => {
      const p = (u + b[1]) % 1, x = b[0] + Math.sin(p * TAU + i) * 5, y = 50 - p * 26;
      const r = b[2] * Math.min(1, Math.sin(Math.PI * p) * 2.2);
      if (r < 1.2) return;
      ell(x, y, r, r, "W", { line: 2 });
      path(arc(x, y, r * 0.55, r * 0.55, 0.2, 1.6, 6), 0.4, 1);
    });
    spark(134, 36, 4 + 3 * Math.sin(u * TAU));
    spark(20, 34, 4 - 3 * Math.sin(u * TAU));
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
return folding_mini_washer_mono;
},
function(){
const envelope_moistener_roller_mono = (() => {
  // 封筒の糊を濡らす青いスポンジローラー　1-bit 12fps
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
  function envelope() {
    poly([[78, 98], [142, 90], [145, 128], [83, 137]], (x, y) => 0.98 - (y - 90) / 190, { line: 3 });
    path([[79, 99], [113, 118], [141, 91]], "K", 2);
    path([[84, 136], [105, 113]], "K", 1);
    path([[144, 127], [121, 111]], "K", 1);
    ell(113, 118, 6, 6, (x, y, l) => (l > 0.8 ? "W" : l * 0.45), { line: 2 });
    for (let i = 0; i < 7; i++) path([[86 + i * 8, 131 - i], [89 + i * 8, 130.6 - i]], i & 1 ? "K" : 0.3, 3);
  }
  function bottleShape(x, y) {
    if (x < 26 || x > 90 || y < 70 || y > 138) return null;
    const dx = Math.max(0, Math.abs(x - 58) - 21), dy = Math.max(0, 81 - y, y - 127);
    return dx * dx + dy * dy <= 121 ? (x - 58) / 32 : null;
  }
  function draw(f, u) {
    // 瓶と水
    box(44, 57, 28, 16, (x) => (x < 50 ? "W" : x > 64 ? 0.25 : 0.7), { line: 3 });
    area(26, 70, 90, 138, bottleShape, (x, y, k) => {
      const lv = 93 + 2.2 * Math.sin(x * 0.17 + u * TAU * 2);
      if (Math.abs(k) > 0.86) return "W";
      if (y < lv) return "W";
      if (y < lv + 2) return "K";
      return clamp(0.66 - (y - lv) / 110 - Math.max(0, k) * 0.35);
    }, { line: 3 });
    // 水中の吸い芯
    box(54, 72, 8, 50, (x, y) => (((y + x) % 6) < 2 ? "K" : "W"), { line: 1.5 });
    for (let i = 0; i < 4; i++) {
      const p = (u + i / 4) % 1, x = [40, 74, 47, 69][i] + Math.sin(p * TAU * 2) * 2, y = 126 - p * 28;
      ell(x, y, 2.4, 2.4, "W", { line: 1.3 });
    }
    path([[35, 82], [35, 120]], "W", 5);
    path([[35, 126], [37, 129]], "W", 4);
    path([[82, 86], [82, 118]], "W", 2);
    box(40, 68, 36, 9, (x) => (x < 48 ? "W" : x > 66 ? 0.2 : 0.6), { line: 2.5 });
    bake("envelope", envelope);
    // 青いスポンジローラー
    box(30, 26, 56, 32, (x, y) => {
      const v = y - 26 + u * 72, row = Math.floor(v / 9);
      const px = (x + (row % 2) * 6) % 12, py = v % 9;
      const light = 1 - Math.abs((y - 26) / 32 - 0.3) * 1.35;
      const hole = Math.hypot(px - 5, py - 4);
      if (hole < 2.6) return "K";
      if (hole < 3.8 && py > 4) return "W";
      return clamp(light * 0.85 + (hash(x, Math.floor(v)) - 0.5) * 0.4);
    }, { line: 3 });
    for (const x of [30, 86]) {
      ell(x, 42, 7, 16, (X, Y, l) => (l > 0.75 ? "W" : 0.1 + l * 0.75), { line: 3 });
      box(x - 3, 42, 7, 28, (X) => (X < x - 1 ? "W" : 0.45), { line: 2 });
      ell(x, 42, 5, 5, [0.2, 1.2], { line: 2 });
    }
    // しずく
    const t = (u * 2) % 1, y = 54 + t * t * 38, r = 4.6 * Math.min(1, t * 3) * (t > 0.85 ? (1 - t) * 6.6 : 1);
    if (r > 1.2) {
      poly([[101, y - r * 2.4], [101 + r * 0.95, y], [101 - r * 0.95, y]], "W", { line: 2.5 });
      ell(101, y, r, r, [0.45, 1.2], { line: 0 });
      path([[99, y - 2], [99, y + 1]], "W", 1.5);
    }
    if (t > 0.8) for (const m of [-1, 1]) {
      const q = (t - 0.8) / 0.2;
      ell(101 + m * (4 + q * 9), 92 - Math.sin(q * Math.PI) * 7, 1.6, 1.6, "W", { line: 1.3 });
    }
    spark(108, 40, 6 + 3 * Math.sin(u * TAU * 2));
    spark(134, 68, 4 - 2 * Math.sin(u * TAU));
    spark(17, 70, 4 + 2 * Math.cos(u * TAU));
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
return envelope_moistener_roller_mono;
},
function(){
const wall_mounted_drop_desk_mono = (() => {
  // 壁からぱたんと開く折りたたみ書き机　1-bit 12fps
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
  const HY = 92;
  const wood = (base, step) => (x, y) => {
    const g_ = Math.sin(y * 0.8 + Math.sin(x * 0.075 + step) * 2.6);
    return g_ > 0.82 ? base * 0.3 : base + (hash(x >> 3, y) < 0.04 ? -0.25 : 0);
  };
  function cabinet() {
    // 箱の厚み（右側面と天板）
    poly([[122, 24], [134, 16], [134, 90], [122, 101]], wood(0.34, 1), { line: 3, tex: "a" });
    poly([[24, 24], [36, 16], [134, 16], [122, 24]], wood(0.88, 2), { line: 3 });
    box(24, 24, 98, 77, wood(0.62, 0), { line: 3 });
    // 内部
    box(31, 31, 84, 61, (x, y) => (y < 36 || x < 35 ? "K" : (x % 14 === 0 ? 0.08 : 0.24)), { line: 2 });
    box(31, 59, 84, 4, (x, y) => (y < 61 ? "W" : 0.4), { line: 1.5 });
    box(72, 63, 4, 29, (x) => (x < 74 ? "W" : 0.4), { line: 1.5 });
    // 本
    let x = 38;
    [[7, 20, 0], [6, 24, 1], [8, 18, 2], [6, 22, 0], [7, 21, 3]].forEach(b => {
      box(x, 59 - b[1], b[0], b[1], (X, Y) => {
        if (Y < 59 - b[1] + 5 && Y > 59 - b[1] + 2) return b[2] === 0 ? "K" : "W";
        if (b[2] === 0) return "W";
        if (b[2] === 1) return 0.45;
        if (b[2] === 2) return (X + Y) % 4 < 2 ? "W" : "K";
        return 0.75;
      }, { line: 1.8 });
      x += b[0] + 2;
    });
    poly([[80, 58], [85, 40], [92, 41], [87, 59]], 0.85, { line: 1.8 });
    // 鉢植え
    poly([[97, 49], [111, 49], [108, 59], [100, 59]], [0.2, 0.9], { line: 1.8 });
    [[99, 44, -0.7], [104, 40, 0], [110, 44, 0.7]].forEach(l => ell(l[0], l[1], 3.4, 6.5, [0.45, 1.2], { a: l[2], line: 1.8 }));
    // ペン立てと手紙
    box(40, 76, 13, 16, (X) => (X < 44 ? "W" : 0.5), { line: 1.8 });
    path([[43, 76], [40, 66]], "W", 2.6, 1.3); path([[48, 76], [50, 65]], "W", 2.6, 1.3); path([[51, 76], [58, 69]], "W", 2.6, 1.3);
    poly([[56, 80], [69, 79], [70, 91], [57, 91]], "W", { line: 1.8 });
    path([[56, 80], [63, 86], [69, 79]], "K", 1);
    box(82, 68, 26, 5, "W", { line: 1.8 });
    box(84, 76, 22, 5, 0.6, { line: 1.8 });
    box(80, 84, 30, 8, (X) => (X % 5 === 0 ? "K" : 0.85), { line: 1.8 });
  }
  function ease(t) { return t * t * (3 - 2 * t); }
  function draw(f, u) {
    // 0=閉じる 1=開ききる
    const t = f / P;
    let o = t < 0.14 ? 0 : t < 0.36 ? ease((t - 0.14) / 0.22) : t < 0.42 ? 1 - Math.sin((t - 0.36) / 0.06 * Math.PI) * 0.07 : t < 0.72 ? 1 : t < 0.94 ? 1 - ease((t - 0.72) / 0.22) : 0;
    const th = o * Math.PI / 2, L = 62;
    const up = L * Math.cos(th), fwd = L * Math.sin(th);
    const ex = -fwd * 0.12, ey = HY - up + fwd * 0.6, grow = fwd * 0.1;
    bake("cabinet", cabinet);
    // 脚の小さな支え
    for (const x of [36, 110]) poly([[x - 5, 101], [x + 5, 101], [x + 2, 114], [x - 3, 108]], (X) => (X < x ? 0.75 : 0.25), { line: 3 });
    const A = [31, HY], B = [115, HY], C = [115 + grow + ex, ey], D = [31 - grow + ex, ey];
    const inner = o > 0.45;
    poly([D, C, B, A], wood(inner ? 0.9 : 0.62, 3), { line: 3 });
    // 天板の枠
    const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    const i0 = mix(mix(D, A, 0.14), mix(C, B, 0.14), 0.08), i1 = mix(mix(D, A, 0.14), mix(C, B, 0.14), 0.92);
    const i2 = mix(mix(D, A, 0.86), mix(C, B, 0.86), 0.92), i3 = mix(mix(D, A, 0.86), mix(C, B, 0.86), 0.08);
    if (Math.abs(ey - HY) > 16) {
      path([i0, i1, i2, i3, i0], "K", 1.2);
      // 開くと現れる便せん
      if (o > 0.92) {
        poly([[52, HY + 10], [80, HY + 9], [82, HY + 28], [50, HY + 29]], "W", { line: 2 });
        for (let k = 0; k < 4; k++) path([[56, HY + 14 + k * 4], [75 - (k % 2) * 6, HY + 14 + k * 4]], "K", 1);
        cap(88, HY + 26, 104, HY + 12, 2.2, 2.2, [0.1, 0.8], { line: 2 });
      }
    }
    // 天板の厚みと取っ手
    const edge = [[D[0], D[1]], [C[0], C[1]]];
    const th2 = 2 + Math.round(o * 5);
    poly([edge[0], edge[1], [C[0], C[1] + th2], [D[0], D[1] + th2]], wood(0.45, 4), { line: 2 });
    const kx = 73 + ex;
    ell(kx, o < 0.45 ? ey + 9 : ey + th2 / 2 + 2, 5, 4.5, [0.25, 1.2], { line: 2.5 });
    // 吊り鎖
    if (o > 0.05) for (const s of [[31, D], [115, C]]) {
      const top = [s[0], 62], end = mix(s[1], s[0] === 31 ? A : B, 0.2);
      const n = Math.round(Math.hypot(end[0] - top[0], end[1] - top[1]) / 5);
      for (let k = 0; k <= n; k++) {
        const p = mix(top, end, k / n);
        ell(p[0], p[1], k & 1 ? 1.4 : 2.2, 2.6, "W", { line: 1.4 });
      }
    }
    // ぱたんと開いた瞬間
    if (t >= 0.35 && t < 0.5) {
      const q = (t - 0.35) / 0.15;
      for (const m of [-1, 1]) for (let k = 0; k < 3; k++) {
        const x = 75 + m * (50 + q * 6), y = ey - 8 + k * 9;
        path([[x, y], [x + m * (7 - q * 4), y + (k - 1) * 3]], "K", 2.5);
      }
    }
    spark(141, 34, 4 + 3 * Math.sin(u * TAU));
    spark(20, 48, 4 - 3 * Math.sin(u * TAU));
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
return wall_mounted_drop_desk_mono;
},
function(){
const broadcast_field_monitor_mono = (() => {
  // 日除けフード付きの撮影現場モニター機　1-bit 12fps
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
  const hoodFill = (x, y) => ((x + y) % 6 === 0 || (x - y + 156) % 6 === 0 ? 0.4 : "K");
  function body() {
    // 脚とスタンド
    ell(78, 133, 36, 8, (x, y, l) => (l > 0.75 ? "W" : 0.08 + l * 0.45), { line: 3 });
    cap(78, 112, 78, 132, 8, 8, (x, y) => (x < 74 ? "W" : x > 81 ? 0.15 : 0.5), { line: 3 });
    ell(78, 123, 11, 5, [0.2, 1], { line: 2.5 });
    // 日除けフード（左・右・上）
    poly([[26, 42], [10, 30], [12, 108], [26, 112]], (x, y) => (x < 15 ? 0.55 : hoodFill(x, y)), { line: 3 });
    poly([[130, 42], [146, 30], [144, 108], [130, 112]], (x, y) => (x > 141 ? 0.3 : hoodFill(x, y)), { line: 3 });
    poly([[26, 42], [10, 30], [30, 20], [126, 20], [146, 30], [130, 42]], (x, y) => (y < 24 ? 0.7 : hoodFill(x, y)), { line: 3 });
    path([[11, 30], [30, 21], [126, 21], [145, 30]], "W", 1.5);
    path([[25, 43], [11, 32]], "W", 1.5); path([[131, 43], [145, 32]], "W", 1.5);
    // 本体
    box(24, 41, 108, 74, (x, y) => (y < 44 ? "W" : x < 27 ? 0.75 : 0.22), { line: 3 });
    box(30, 47, 96, 56, "K", { line: 1 });
    for (let i = 0; i < 4; i++) box(36 + i * 10, 107, 6, 4, i ? 0.6 : "W", { line: 1.2 });
    for (const x of [99, 111, 122]) { ell(x, 109, 4, 4, [0.25, 1.2], { line: 1.5 }); path([[x, 109], [x + 1, 106]], "K", 1); }
  }
  function draw(f, u) {
    bake("body", body);
    // 色帯バー（模様の濃淡で色を表現）
    const bars = ["W", 0.86, 0.68, 0.52, 0.36, 0.2, 0.08];
    box(33, 50, 90, 50, (x, y) => {
      const i = Math.min(6, Math.floor((x - 33) / 13));
      if ((x - 33) % 13 === 0) return "K";
      if (y > 89) {
        if (y < 91) return "K";
        const k = Math.floor((x - 33 + f * 15 / 8) / 15) % 6;
        return [0.05, 0.6, 0.25, 0.95, 0.4, 0.75][k];
      }
      let t = bars[i];
      const sweep = (y - 50 - u * 80 + 160) % 80;
      if (sweep < 6) t = t === "W" ? 0.75 : Math.min(1, t + 0.28);
      if (i === 1) return (x + y) % 6 < 1 ? "K" : "W";
      if (i === 3) return (y & 3) < 2 ? "K" : "W";
      if (i === 5) return (x - y + 156) % 5 === 0 ? "W" : "K";
      return t;
    }, { line: 0 });
    // 画面の枠取り表示
    for (const p of [[36, 53, 1, 1], [119, 53, -1, 1], [36, 86, 1, -1], [119, 86, -1, -1]]) {
      path([[p[0], p[1] + p[3] * 7], [p[0], p[1]], [p[0] + p[2] * 7, p[1]]], "W", 1.6, 1);
    }
    path([[73, 70], [83, 70]], "K", 3); path([[78, 65], [78, 75]], "K", 3);
    path([[74, 70], [82, 70]], "W", 1); path([[78, 66], [78, 74]], "W", 1);
    // 収録ランプ
    const on = f % 24 < 16;
    box(70, 17, 16, 6, 0.4, { line: 2.5 });
    ell(78, 14, 6.5, 6.5, (x, y, l) => (on ? (l > 0.3 ? "W" : 0.7) : (l > 0.82 ? "W" : 0.1)), { line: 2.5 });
    if (on) {
      const r = 10 + (f % 8 < 4 ? 0 : 1);
      for (const a of [-2.85, -2.45, -0.7, -0.29]) {
        path([[78 + Math.cos(a) * r, 14 + Math.sin(a) * r * 0.7], [78 + Math.cos(a) * (r + 6), 14 + Math.sin(a) * (r + 6) * 0.7]], "K", 2.4);
      }
    }
    // 音量の目盛り
    for (let i = 0; i < 6; i++) {
      const lv = 3 + 2.4 * Math.sin(u * TAU * 3) + Math.sin(u * TAU * 5);
      box(16, 92 - i * 7, 5, 4, i < lv ? "W" : 0.15, { line: 1 });
    }
    spark(138, 126, 4 + 3 * Math.sin(u * TAU));
    spark(20, 128, 4 - 3 * Math.sin(u * TAU));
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
return broadcast_field_monitor_mono;
},
function(){
const kepler_ellipse_orbit_mono = (() => {
  // 焦点の太陽を回る楕円軌道の惑星模型　1-bit 12fps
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
  const CX = 78, CY = 70, A = 55, B = 37, TILT = -0.16, E = 0.6;
  const ct = Math.cos(TILT), st = Math.sin(TILT);
  const place = (x, y) => [CX + x * ct - y * st, CY + x * st + y * ct];
  // 平均近点角から位置を求める（太陽の近くほど速い）
  function orbit(phase) {
    const M = phase * TAU;
    let an = M;
    for (let i = 0; i < 8; i++) an -= (an - E * Math.sin(an) - M) / (1 - E * Math.cos(an));
    return place(-A * Math.cos(an), -B * Math.sin(an));
  }
  const FOCUS = place(-A * E, 0);
  function stand() {
    ell(78, 137, 36, 9, (x, y, l) => (l > 0.8 ? "W" : l > 0.5 ? 0.6 : 0.12 + l * 0.4), { line: 3 });
    ell(78, 133, 24, 6, (x, y, l) => 0.2 + l * 0.8, { line: 2.5 });
    cap(78, 108, 78, 131, 5, 7, (x, y) => (x < 76 ? "W" : x > 80 ? 0.12 : 0.55), { line: 3 });
    ell(78, 120, 9, 6, [0.15, 1.15], { line: 2.5 });
  }
  function ring() {
    const pts = arc(0, 0, A, B, 0, TAU, 90).map(p => place(p[0], p[1]));
    path(pts, "K", 11);
    path(pts, "W", 5);
    path(pts.map(p => [p[0] + 0.6, p[1] + 1.4]), 0.45, 2.2);
    for (let i = 0; i < 24; i++) {
      const p = pts[Math.round(i * 90 / 24)];
      dot(p[0], p[1] - 1, "K"); dot(p[0], p[1], "K");
    }
    // 長軸と中心・もう一方の焦点
    const l = place(-A + 6, 0), r = place(A - 6, 0);
    for (let i = 0; i <= 18; i += 2) {
      const a = [l[0] + (r[0] - l[0]) * i / 19, l[1] + (r[1] - l[1]) * i / 19];
      const b = [l[0] + (r[0] - l[0]) * (i + 1) / 19, l[1] + (r[1] - l[1]) * (i + 1) / 19];
      path([a, b], "W", 1.4, 1.2);
    }
    const o = place(A * E, 0);
    ell(o[0], o[1], 3.5, 3.5, "W", { line: 2 });
    dot(o[0], o[1], "K");
  }
  function draw(f, u) {
    bake("stand", stand);
    cap(78, 109, 78, 110, 7, 7, [0.2, 1], { line: 3 });
    bake("ring", ring);
    // 太陽
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 + u * TAU / 10 * 2, long = (i & 1) ? 20 : 24 + 2 * Math.sin(u * TAU * 3);
      poly([[FOCUS[0] + Math.cos(a - 0.22) * 14, FOCUS[1] + Math.sin(a - 0.22) * 14],
        [FOCUS[0] + Math.cos(a) * long, FOCUS[1] + Math.sin(a) * long],
        [FOCUS[0] + Math.cos(a + 0.22) * 14, FOCUS[1] + Math.sin(a + 0.22) * 14]], "W", { line: 2.5 });
    }
    ell(FOCUS[0], FOCUS[1], 15, 15, (x, y, l) => (l > 0.55 ? "W" : 0.4 + l), { line: 2.5 });
    for (const s of [[-4, -1], [4, -1]]) ell(FOCUS[0] + s[0], FOCUS[1] + s[1], 1.6, 2.2, "K", { line: 0 });
    path(arc(FOCUS[0], FOCUS[1] + 3, 4, 3, 0.4, 2.7, 6), "K", 1.4);
    // 同じ時間ごとの足あと（間隔が速さを表す）
    for (let i = 5; i >= 1; i--) {
      const p = orbit((u - i * 0.035 + 1) % 1);
      const r = 4 - i * 0.5;
      ell(p[0], p[1], r, r, "W", { line: 2 });
    }
    const p = orbit(u);
    // 太陽と惑星を結ぶ線
    for (let i = 3; i < 10; i++) {
      const k = i / 11;
      const x = FOCUS[0] + (p[0] - FOCUS[0]) * k, y = FOCUS[1] + (p[1] - FOCUS[1]) * k;
      if (Math.hypot(x - FOCUS[0], y - FOCUS[1]) > 24) ell(x, y, 1.2, 1.2, "W", { line: 1.3 });
    }
    ell(p[0], p[1], 11, 11, (x, y, l) => {
      const land = Math.sin((x - p[0]) * 0.55 + 1) + Math.sin((y - p[1]) * 0.7 - (x - p[0]) * 0.2);
      return land > 0.7 ? (l > 0.6 ? 0.45 : "K") : l > 0.6 ? "W" : 0.12 + l;
    }, { line: 3 });
    path(arc(p[0], p[1], 7.5, 7.5, Math.PI * 1.1, Math.PI * 1.4, 5), "W", 1.6);
    spark(128, 22, 6 + 3 * Math.sin(u * TAU));
    spark(24, 22, 4 - 2 * Math.sin(u * TAU));
    spark(136, 112, 4 + 2 * Math.cos(u * TAU));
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
return kepler_ellipse_orbit_mono;
},
function(){
const scapula_wing_bone_mono = (() => {
  // 背中で滑る左右の肩甲骨　1-bit 12fps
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
  const bone = (x, y, l) => (l > 0.55 ? "W" : hash(x, y) < 0.04 ? "K" : 0.42 + l);
  function spine() {
    // 肋骨
    for (let i = 0; i < 6; i++) for (const m of [-1, 1]) {
      const y = 42 + i * 15;
      const pts = curve([78 + m * 8, y], [78 + m * 42, y - 4], [78 + m * (50 - Math.abs(i - 2) * 3), y + 22], 14);
      path(pts, "K", 8);
      path(pts, 0.5, 3.5);
    }
    // 椎骨
    for (let i = 0; i < 10; i++) {
      const y = 22 + i * 12.6, w = 8 + i * 0.6;
      for (const m of [-1, 1]) cap(78, y, 78 + m * (w + 5), y + 2, 3.2, 2.8, bone, { line: 2.5 });
      ell(78, y, w, 6.2, bone, { line: 2.5 });
      cap(78, y - 1, 78, y + 4, 2.4, 1.4, [0.3, 1.2], { line: 1.6 });
    }
    ell(78, 147 - 4, 6, 4, bone, { line: 2.5 });
  }
  function scapula(m, a) {
    // 肩の関節を軸に下角が外へ回る
    const c = Math.cos(a), s = Math.sin(a);
    const R = p => {
      const dx = p[0] - 46, dy = p[1] - 10;
      const x = 46 + dx * c - dy * s, y = 10 + dx * s + dy * c;
      return [78 + m * x, 37 + y];
    };
    const map = list => list.map(R);
    const outline = map([[11, 6], [20, 1], [33, 4], [45, 2], [51, 12], [47, 23], [38, 34], [31, 52], [25, 68], [20, 76], [15, 74], [12, 58], [9, 36], [8, 18]]);
    poly(outline, (x, y, l) => {
      const h = hash(x, y);
      if (h < 0.025) return "K";
      return clamp(0.56 + (m < 0 ? l : l * 0.75) * 0.62);
    }, { line: 3 });
    // くぼみと縁の盛り上がり
    poly(map([[14, 27], [30, 24], [33, 32], [27, 49], [19, 66], [16, 50]]), (x, y, l) => 0.36 + l * 0.5, { line: 0 });
    path(map([[13, 14], [13, 36], [16, 58], [19, 70]]), "K", 1.2);
    path(map([[42, 20], [33, 36], [27, 56], [22, 71]]), "W", 3, 1.2);
    // 肩甲棘
    const sp = map([[9, 22], [24, 16], [40, 10], [50, 3]]);
    path(sp, "K", 10);
    path(sp, "W", 5.5);
    path(sp.map(p => [p[0], p[1] + 2]), 0.45, 1.6);
    // 肩峰と関節のくぼみ
    const ac = R([50, 3]), ac2 = R([57, 8]);
    cap(ac[0], ac[1], ac2[0], ac2[1], 6, 5, bone, { line: 3 });
    const gl = R([49, 17]);
    ell(gl[0], gl[1], 6, 9, bone, { line: 3, a: -m * 0.4 });
    ell(gl[0] + m, gl[1], 2.6, 5, 0.3, { line: 1, a: -m * 0.4 });
    const cor = R([37, 6]), cor2 = R([39, -6]);
    cap(cor[0], cor[1], cor2[0], cor2[1], 4, 3, bone, { line: 2.5 });
  }
  function draw(f, u) {
    const open = (1 - Math.cos(u * TAU)) / 2;
    const a = -open * 0.34;
    bake("spine", spine);
    scapula(-1, a);
    scapula(1, a);
    // 動きを示す弧
    const moving = Math.sin(u * TAU);
    if (Math.abs(moving) > 0.3) for (const m of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const pts = arc(78, 46, 44 + k * 9, 76 + k * 8, Math.PI / 2 - m * (0.66 - open * 0.12), Math.PI / 2 - m * (0.86 - open * 0.12), 8);
        path(pts, "K", 4);
        path(pts, "W", 1.6);
      }
    }
    spark(20, 24, 4 + 3 * Math.sin(u * TAU));
    spark(136, 24, 4 - 3 * Math.sin(u * TAU));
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
return scapula_wing_bone_mono;
},
function(){
const vaccine_vial_carrier_mono = (() => {
  // 小瓶が整然と並ぶ保冷ワクチン運搬箱　1-bit 12fps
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
  const shell = (x, y, l) => (l > 0.9 ? "W" : 0.14 + l * 0.36);
  function lid() {
    // 開いた蓋と内張り
    poly([[34, 16], [130, 16], [136, 22], [134, 80], [28, 80], [28, 22]], (x, y) => (y < 20 ? "W" : 0.34 - (x - 28) / 600), { line: 3 });
    poly([[36, 23], [126, 23], [125, 76], [37, 76]], (x, y) => {
      if (x < 40 || y < 27) return "K";
      return (x + y) % 9 === 0 || (x - y + 156) % 9 === 0 ? 0.55 : 0.93;
    }, { line: 2 });
    // 箱の内側
    poly([[28, 80], [134, 80], [142, 96], [16, 96]], "K", { line: 3 });
  }
  function vial(x, y, k) {
    cap(x, y + 8, x, y + 40, 8, 8, (X) => {
      const d = X - x;
      if (d < -5) return "W";
      if (d > 4) return 0.45;
      return "W";
    }, { line: 2.5 });
    // 薬液
    box(x - 6, y + 29, 12, 14, (X, Y) => (X < x - 3 ? "W" : (Y === Math.round(y + 29) ? "K" : 0.62 - (X - x) / 30)), { line: 0 });
    // ラベル
    box(x - 8, y + 16, 16, 11, (X, Y) => {
      if (Y < y + 18 || Y > y + 25) return "K";
      if (k % 3 === 0) return X % 3 ? "W" : "K";
      if (k % 3 === 1) return (X + Y) % 4 < 2 ? "W" : "K";
      return Y > y + 20 && Y < y + 23 ? "K" : "W";
    }, { line: 0 });
    box(x - 5, y + 3, 10, 5, 0.75, { line: 2 });
    box(x - 7, y - 4, 14, 8, (X) => (X < x - 3 ? "W" : X > x + 2 ? 0.2 : 0.65), { line: 2.5 });
    path([[x - 4, y + 10], [x - 4, y + 14]], "W", 2);
  }
  function front() {
    // 箱の手前
    box(16, 96, 126, 39, (x, y) => {
      if (y < 101) return y < 99 ? "W" : "K";
      return x < 20 ? 0.72 : 0.42 - (x - 16) / 520 - Math.max(0, y - 126) / 40;
    }, { line: 3 });
    for (const x of [24, 134]) box(x - 4, 92, 8, 14, (X) => (X < x - 1 ? "W" : 0.5), { line: 2.5 });
    box(22, 136, 16, 4, "K", { line: 1 });
    box(120, 136, 16, 4, "K", { line: 1 });
    // 雪の結晶マーク
    ell(79, 117, 15, 15, "W", { line: 3 });
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      path([[79, 117], [79 + c * 12, 117 + s * 12]], "K", 2);
      for (const m of [-1, 1]) path([[79 + c * 7, 117 + s * 7], [79 + c * 7 + Math.cos(a + m * 0.9) * 4.5, 117 + s * 7 + Math.sin(a + m * 0.9) * 4.5]], "K", 1.4);
    }
  }
  function draw(f, u) {
    bake("lid", lid);
    for (let i = 0; i < 3; i++) vial(52 + i * 28, 40, i + 1);
    for (let i = 0; i < 3; i++) vial(38 + i * 28, 56, i);
    bake("front", front);
    // 縁から溢れる冷気
    const puffs = [[29, 0.0, -1], [44, 0.45, -1], [60, 0.8, -1], [98, 0.25, 1], [113, 0.65, 1], [128, 0.1, 1]];
    for (const q of puffs) {
      const p = (u + q[1]) % 1;
      const x = q[0] + q[2] * p * 6 + Math.sin(p * TAU) * 2, y = 96 + p * p * 30;
      const r = 8.5 * Math.min(1, Math.sin(Math.PI * p) * 1.7);
      if (r < 1.5) continue;
      for (const c of [[-r * 0.8, 1, 0.65], [r * 0.8, 1.5, 0.6], [0, -1, 0.95]]) {
        ell(x + c[0], y + c[1], r * c[2], r * c[2] * 0.75, (X, Y, l) => (l > 0.45 ? "W" : 0.55 + l * 0.6), { line: 1.2 });
      }
    }
    // 薬瓶のきらめき
    const gl = [[38, 56], [80, 40], [94, 56], [108, 40]];
    const n = Math.floor(f / 12), k = Math.sin((f % 12) / 12 * Math.PI);
    spark(gl[n][0] - 5, gl[n][1] + 2, 8 * k);
    spark(18, 56, 4 + 3 * Math.sin(u * TAU));
    spark(139, 30, 4 - 3 * Math.sin(u * TAU));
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
return vaccine_vial_carrier_mono;
}
]);
