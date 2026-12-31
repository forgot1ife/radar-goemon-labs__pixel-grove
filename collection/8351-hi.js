window.pixelBatch("8351-hi",[
function(){
const desert_nebka_shrub_mound_hi = (() => {
  // 砂漠の低木根元に砂が積もる小砂丘　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲線に沿う管。pick(長さ位置, 横位置, 明るさ)で模様の材質を選べる
  function tube(p, rad, m, pick) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = lens[lens.length - 1] || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0, L = dx * dx + dy * dy || 1;
      const r0 = rad(lens[i - 1] / total), r1 = rad(lens[i] / total), R = Math.max(r0, r1), len = Math.sqrt(L);
      scan(Math.min(x0, x0 + dx) - R, Math.min(y0, y0 + dy) - R, Math.max(x0, x0 + dx) + R, Math.max(y0, y0 + dy) + R, (x, y) => {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) return 0;
        const tt = light(ex / w, ey / w, Math.sqrt(1 - d), m);
        if (pick) {
          const side = (dx * (y - y0) - dy * (x - x0)) / (len * w);
          const alt = pick(lens[i - 1] + s * len, side, tt, x, y);
          if (alt) return alt;
        }
        return shade(m, tt, x, y);
      });
    }
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 逆写像で変形して重ねる。inv(x,y)は元座標[x,y]を返す
  function warp(L, inv, edge, pad) {
    pad = pad === undefined ? 10 : pad;
    scratch.fill(0);
    const W = { d: scratch, x0: Math.max(1, L.x0 - pad), y0: Math.max(1, L.y0 - pad), x1: Math.min(N - 2, L.x1 + pad), y1: Math.min(N - 2, L.y1 + pad) };
    for (let y = W.y0; y <= W.y1; y++) for (let x = W.x0; x <= W.x1; x++) {
      const p = inv(x, y);
      const sx = Math.round(p[0]), sy = Math.round(p[1]);
      if (sx > 0 && sy > 0 && sx < N - 1 && sy < N - 1) scratch[y * N + x] = L.d[sy * N + sx];
    }
    blit(W, 0, 0, edge);
  }

  const E = "#4a2a22", LE = "#14301f";
  const sand = mat("8a4a2a b56b32 d98f3f efb353 f9d478 ffeaa6", (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.09 + (hash(x, y) > 0.93 ? 0.11 : hash(x, y) < 0.06 ? -0.11 : 0));
  const leaf = mat("153823 1f5a2e 2f7d38 4ea043 82c24f b9dc6c", (x, y) => (noise(x * 0.9, y * 0.9) - 0.5) * 0.14);
  const bark = mat("3a1f1e 5c3326 835034 a87448", (x, y) => (noise(x * 0.4, y * 1.6) - 0.5) * 0.3);
  const stone = mat("5a3a34 84584a ad7c60 d3a67c");

  const crest = spline([[46, 97], [66, 90], [84, 93], [104, 106], [126, 118], [153, 131]], 10);
  function crestY(x) {
    for (let i = 1; i < crest.length; i++) if (crest[i][0] >= x) {
      const a = crest[i - 1], b = crest[i];
      return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1);
    }
    return 131;
  }
  const mound = layer(() => {
    const top = spline([[12, 134], [24, 118], [46, 98], [66, 90], [84, 93], [104, 106], [126, 118], [153, 131]], 10);
    const low = spline([[153, 131], [136, 140], [104, 145], [70, 147], [36, 145], [12, 134]], 8);
    poly(top.concat(low), sand, (x, y) => {
      const c = x < 46 ? 88 + Math.max(0, 46 - x) : crestY(x) + 8 + Math.sin(x * 0.09) * 4;
      const ripple = Math.sin((y - x * 0.22 + noise(x * 0.06, y * 0.06) * 9) * 0.85);
      let v = 0.72 - (x - 20) / 420 - (y - 90) / 360;
      if (x > 56 && y < c) v = 0.9 - (y - crestY(x)) * 0.012 - (x - 56) / 600;
      else if (x > 56 && y < c + 13) v -= 0.2 - (y - c) * 0.012;
      return v + (ripple > 0.8 ? -0.12 : ripple < -0.85 ? 0.07 : 0);
    });
    for (let i = 1; i < crest.length; i++) line(crest[i - 1][0], crest[i - 1][1], crest[i][0], crest[i][1], i % 9 < 6 ? "#fff3c4" : "#ffe394", 1);
    for (const s of [[[26, 136], [52, 138], [76, 133]], [[82, 140], [108, 137], [128, 132]], [[34, 126], [48, 127], [60, 122]]]) path(spline(s, 8), "#c47a37");
    for (const p of [[28, 143, 5, 3], [142, 139, 4, 2.5], [122, 145, 3, 2], [52, 146, 3.5, 2]]) ell(p[0], p[1], p[2], p[3], stone);
  });

  const shrub = layer(() => {
    for (const s of [[[58, 102], [50, 86], [34, 76]], [[60, 102], [60, 78], [50, 52]], [[62, 102], [72, 80], [72, 48]], [[64, 102], [80, 92], [98, 74]]]) {
      tube(spline(s, 8), u => 3.6 - u * 2.4, bark);
    }
    const clumps = [[52, 50, 17], [74, 46, 18], [34, 70, 18], [92, 68, 16], [60, 66, 21], [40, 87, 15], [80, 83, 15], [58, 90, 12]];
    let k = 0;
    for (const c of clumps) {
      ell(c[0], c[1] + 1, c[2] - 4, c[2] - 6, leaf, 0, -0.24);
      for (let i = 0; i < c[2] * 3.6; i++, k++) {
        const a = hash(k, 3) * TAU, r = Math.sqrt(hash(k, 7)) * c[2];
        const x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r * 0.78;
        const lit = -((x - c[0]) * 0.5 + (y - c[1]) * 0.75) / c[2] * 0.3;
        const rot = hash(k, 11) * 3.14;
        ell(x + 1, y + 1, 3.6, 2, LE, rot);
        ell(x, y, 3.6, 2, leaf, rot, lit);
      }
    }
    for (const p of [[46, 44], [72, 36], [88, 60], [30, 64], [62, 58]]) { dot(p[0], p[1], "#fff0a0"); dot(p[0] + 1, p[1], "#e8a93a"); dot(p[0], p[1] + 1, "#e8a93a"); }
  });

  function sway(x, y) {
    const k = Math.max(0, (104 - y) / 70);
    return [x - Math.round(Math.sin(sway.t * TAU) * 2.4 * k + Math.sin(sway.t * TAU * 2 + y * 0.08) * k), y];
  }

  function render(t) {
    blit(mound, 0, 0, E);
    sway.t = t;
    warp(shrub, sway, LE, 4);
    // 根元に寄せる砂
    ell(66, 103, 22, 6, sand, 0.08, 0.06);
    arc(66, 103, 22, 6, 3.3, 5.6, "#fff0b8");
    // 稜線を越えて流れ落ちる砂粒
    for (let i = 0; i < 46; i++) {
      const u = (t * (1 + (i % 2)) + hash(i, 1)) % 1;
      const x = 70 + u * 82;
      const fall = (hash(i, 2) - 0.25) * 18 * u;
      const y = crestY(x) - 3 - Math.sin(u * Math.PI) * 5 * hash(i, 5) + Math.max(0, fall);
      const c = i % 3 ? "#ffe9a0" : "#c87a30";
      dot(x, y, c);
      if (i % 4 === 0) { dot(x - 1, y - 1, "#fff6d0"); dot(x - 2, y - 1, "#f4c25c"); }
    }
    // 風の筋
    for (let i = 0; i < 3; i++) {
      const u = (t + i / 3) % 1, x = 100 + u * 30, y = 66 + i * 14, len = Math.round(16 * Math.sin(u * Math.PI));
      if (len > 2) { line(x, y, x + len, y, "#f2b85a"); line(x + 3, y - 1, x + len - 3, y - 1, "#ffe7a8"); dot(x + len + 2, y - 1, "#f2b85a"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return desert_nebka_shrub_mound_hi;
},
function(){
const bg_carp_streamer_valley_hi = (() => {
  // 渓谷の上空に無数の鯉のぼりが泳ぐ景　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }

  const X0 = 13, X1 = 150, Y0 = 18, Y1 = 146;
  function inside(x, y) {
    const r = 12;
    const qx = Math.max(X0 + r - x, 0, x - (X1 - r)), qy = Math.max(Y0 + r - y, 0, y - (Y1 - r));
    return x >= X0 && x <= X1 && y >= Y0 && y <= Y1 && qx * qx + qy * qy <= r * r;
  }
  const sky = mat("2f6fd0 4590e4 63b1f2 8fd0f8 c3ebfb eaf9fb");
  const far = mat("3f6f8e 5a92a2 78b2ac 9ccdb4");
  const mid = mat("1f5548 2d7450 439455 6db45c 9fd070");
  const near = mat("123528 1c5030 2d6f34 4a9238 7cb642 b4d656");
  const water = mat("14558c 1f7ab4 32a2cc 66c8da b4ecec");

  function ridge(base, amp, seed) {
    return x => base - noise(x * 0.045 + seed, seed) * amp - noise(x * 0.14, seed * 3) * amp * 0.25;
  }
  function riverC(y) { return 82 + Math.sin((y - 100) * 0.09) * 12; }
  function riverW(y) { return 3 + (y - 104) * 0.62; }

  const scene = layer(() => {
    const r1 = ridge(92, 30, 2.3), r2 = x => ridge(108, 26, 7.1)(x) - Math.abs(x - 80) * 0.3 + 6, r3 = x => ridge(146, 12, 4.4)(x) - Math.max(0, Math.abs(x - 80) - 16) * 0.62;
    scan(X0, Y0, X1, Y1, (x, y) => {
      if (!inside(x, y)) return 0;
      const tree = (m, v, s) => {
        const cx = Math.floor((x + (Math.floor(y / 4) % 2) * 3) / 6), u = ((x + (Math.floor(y / 4) % 2) * 3) % 6) / 6 - 0.45, w = (y % 4) / 4;
        return shade(m, v - (u * u + (w - 0.3) * (w - 0.3)) * s + (u + w < 0.4 ? 0.1 : 0) + (hash(cx, Math.floor(y / 4)) - 0.5) * 0.22, x, y);
      };
      if (y >= 104 && Math.abs(x - riverC(y)) < riverW(y)) return shade(water, 0.3 + (y - 104) / 130, x, y);
      if (y >= 103 && Math.abs(x - riverC(y)) < riverW(y) + 3) return rgb(hash(x, y) > 0.5 ? "#d8d2b0" : "#a9a48c");
      if (y > r3(x)) return tree(near, 0.66 - (y - r3(x)) / 90, 0.9);
      if (y > r2(x)) return tree(mid, 0.72 - (y - r2(x)) / 100, 0.6);
      if (y > r1(x)) return shade(far, 0.7 - (y - r1(x)) / 80 + noise(x * 0.3, y * 0.3) * 0.2, x, y);
      const cl = noise(x * 0.05, y * 0.11 + 4) + noise(x * 0.16, y * 0.22) * 0.35;
      if (cl > 0.86) return rgb(cl > 0.95 ? "#ffffff" : "#e4f4fc");
      return shade(sky, (y - Y0) / 92, x, y);
    });
  });

  const kinds = [
    ["#2a2a44", "#4a4c72", "#8588ae", "#ffffff"],
    ["#a8182c", "#e2383a", "#ff8266", "#ffe9d0"],
    ["#1a47a8", "#2e78dc", "#70bcf6", "#e8f8ff"],
    ["#1c7a44", "#33ac58", "#84dc70", "#efffd8"],
    ["#a8286c", "#e4509a", "#ff9ec6", "#fff0f6"],
    ["#b85a10", "#f28c1e", "#ffc450", "#fff6d8"]
  ].map(k => k.map(rgb));
  const INK = rgb("#181028");

  function carp(x0, y0, len, hgt, k, t, ph) {
    const c = kinds[k], tops = [], bots = [];
    for (let i = 0; i <= len; i++) {
      const s = i / len;
      const yc = y0 + Math.round(Math.sin(s * 5.6 - t * TAU * 2 + ph) * s * 3.2);
      let h = s < 0.1 ? hgt * (0.72 + s * 2.8) : s < 0.74 ? hgt * (1 - (s - 0.1) * 0.86) : hgt * (0.45 + (s - 0.74) * 2.5);
      h = Math.max(2, Math.round(h));
      const notch = s > 0.83 ? Math.round((s - 0.83) * h * 6) : 0;
      for (let j = -h; j <= h; j++) {
        if (Math.abs(j) < notch) continue;
        const v = j / h;
        let col;
        if (i < 2) col = rgb("#ffd850");
        else if (s < 0.27) col = v > 0.35 ? c[3] : v < -0.4 ? c[2] : c[1];
        else if (s < 0.3) col = c[3];
        else if (s > 0.76) col = (j + 40) % 3 === 0 ? c[3] : v < 0 ? c[1] : c[0];
        else {
          const row = Math.floor((j + 42) / 4), u = (i + (row % 2) * 3) % 6, w = (j + 42) % 4;
          col = (u === 0 && w > 0 && w < 3) || (u === 1 && (w === 0 || w === 3)) ? c[0] : v > 0.45 ? c[3] : v < -0.35 ? c[2] : c[1];
          if (v > 0.45 && u === 1) col = c[2];
        }
        put(x0 + i, yc + j, col);
      }
      tops.push(yc - h - 1); bots.push(yc + h + 1);
      put(x0 + i, yc - h - 1, INK);
      put(x0 + i, yc + h + 1, INK);
      if (notch) { put(x0 + i, yc - notch, INK); put(x0 + i, yc + notch, INK); }
      if (i === 0 || i === len) for (let j = -h; j <= h; j++) if (Math.abs(j) >= notch) put(x0 + i + (i ? 1 : -1), yc + j, INK);
    }
    const ex = x0 + Math.round(len * 0.14), ey = tops[Math.round(len * 0.14)] + Math.round(hgt * 0.85);
    ell(ex, ey, 3.4, 3.4, "#181028");
    ell(ex, ey, 2.6, 2.6, "#ffffff");
    box(ex - 1, ey - 1, 2, 2, "#181028");
  }

  const poles = [
    { a: [13, 34], b: [150, 46], carps: [[20, 34, 7, 0], [62, 36, 7, 1], [105, 34, 6, 2]] },
    { a: [13, 66], b: [150, 62], carps: [[30, 32, 6, 4], [74, 34, 7, 5], [118, 24, 5, 3]] },
    { a: [13, 90], b: [150, 98], carps: [[18, 24, 5, 3], [52, 26, 5, 2], [100, 30, 6, 1]] }
  ];

  function render(t) {
    blit(scene, 0, 0, "#1b2a4a");
    // 流れる水面の光
    for (let i = 0; i < 34; i++) {
      const y = 106 + ((hash(i, 4) + t) % 1) * 38;
      const x = riverC(y) + (hash(i, 9) - 0.5) * riverW(y) * 1.6;
      const len = 1 + Math.round((y - 104) / 12);
      for (let j = 0; j < len; j++) if (inside(x + j, y)) dot(x + j, y, i % 3 ? "#aeeaf2" : "#ffffff");
    }
    for (const p of poles) {
      const at = x => p.a[1] + (p.b[1] - p.a[1]) * (x - p.a[0]) / (p.b[0] - p.a[0]) + Math.sin((x - p.a[0]) / 137 * Math.PI) * 4;
      for (let x = X0; x <= X1; x++) { dot(x, at(x), "#f4e6c0"); dot(x, at(x) + 1, "#6a4a38"); }
    }
    let k = 0;
    for (const p of poles) {
      const at = x => p.a[1] + (p.b[1] - p.a[1]) * (x - p.a[0]) / (p.b[0] - p.a[0]) + Math.sin((x - p.a[0]) / 137 * Math.PI) * 4;
      for (const c of p.carps) {
        const y = Math.round(at(c[0]) + c[2] + 4);
        line(c[0] - 3, at(c[0] - 3), c[0], y - 3, "#fff2c8");
        line(c[0] - 3, at(c[0] - 3), c[0], y + 3, "#fff2c8");
        carp(c[0], y, c[1], c[2], c[3], t, k * 1.7);
        dot(c[0] - 3, at(c[0] - 3) - 1, "#ffd850");
        k++;
      }
    }
    // 舞う若葉
    for (let i = 0; i < 9; i++) {
      const u = (t + hash(i, 21)) % 1, x = 18 + u * 126, y = 24 + hash(i, 22) * 108 + Math.sin(u * TAU * 2 + i) * 5;
      box(x, y, 2, 1, "#c8f060"); dot(x + 1, y + 1, "#4a9a34");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_carp_streamer_valley_hi;
},
function(){
const fanorona_diagonal_board_hi = (() => {
  // 斜め線が交差するファノロナ盤　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#321a1c";
  const wood = mat("7a3a1e a0562a bd7234 d69244 e9b35e f7d183", (x, y) => {
    const w = y * 0.55 + noise(x * 0.03, y * 0.09) * 9;
    return (Math.abs((w % 2 + 2) % 2 - 1) < 0.25 ? -0.11 : 0.02) + (noise(x * 0.18, y * 1.3) - 0.5) * 0.12;
  });
  const dark = mat("3c1a14 5e2c18 85441f a85e2a c47c38", (x, y) => (noise(x * 0.12, y * 1.1) - 0.5) * 0.28);
  const black = mat("0d0a18 1d1830 342d4c 54486e 8478a0", (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.08, 1);
  const white = mat("7e7488 aaa0ae d2cac6 ece6da fbf8ee ffffff", (x, y) => (noise(x * 0.6, y * 0.3) - 0.5) * 0.08, 0.7);

  const PX = i => 22 + i * 15, PY = j => 46 + j * 16;

  const board = layer(() => {
    poly([[12, 33], [152, 33], [153, 126], [11, 126]], wood, (x, y) => 0.74 - (x - 12) / 700 - (y - 33) / 500);
    poly([[11, 126], [153, 126], [151, 137], [13, 137]], dark, (x, y) => 0.66 - (y - 126) / 24);
    line(12, 33, 152, 33, "#ffe2a0"); line(12, 34, 12, 125, "#f4c470"); line(12, 126, 152, 126, "#ffd88c");
    for (const q of [[17, 38, 147, 38], [147, 38, 147, 121], [17, 121, 147, 121], [17, 38, 17, 121]]) {
      line(q[0], q[1], q[2], q[3], "#6a2e18");
      line(q[0] + 1, q[1] + 1, q[2] + (q[0] === q[2] ? 1 : 0), q[3] + (q[1] === q[3] ? 1 : 0), "#f3c778");
    }
    const groove = (x0, y0, x1, y1) => { line(x0 + 1, y0 + 1, x1 + 1, y1 + 1, "#f6cc7c"); line(x0, y0, x1, y1, "#5a2818"); };
    for (let j = 0; j < 5; j++) groove(PX(0), PY(j), PX(8), PY(j));
    for (let i = 0; i < 9; i++) groove(PX(i), PY(0), PX(i), PY(4));
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
      if ((i + j) % 2 === 0) groove(PX(i), PY(j), PX(i + 1), PY(j + 1));
      else groove(PX(i + 1), PY(j), PX(i), PY(j + 1));
    }
    for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) ell(PX(i), PY(j), 2, 2, "#4a1e14");
    for (const p of [[15, 36], [149, 36], [15, 123], [149, 123]]) ell(p[0], p[1], 2.4, 2.4, mat("6a4010 b47c20 f0c040 fff0a0"));
  });

  const stoneB = layer(() => { ell(40, 40, 6.6, 6.4, black); box(37, 37, 2, 1, "#c8c0e4"); dot(37, 38, "#c8c0e4"); });
  const stoneW = layer(() => { ell(40, 40, 6.6, 6.4, white); box(37, 37, 2, 2, "#ffffff"); });
  function stone(s, x, y) {
    ell(x + 2, y + 3, 6.4, 5.6, "#8a4a26");
    blit(s, x - 40, y - 40, "#22101c");
  }

  // 0=空 1=黒 2=白。中央の白が右上へ進み、その先の黒を取る
  const rows = ["111111111", "111111101", "1212002 1", "222220222", "222222222"].map(r => r.replace(" ", "1"));
  const fixed = [];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) {
    const v = +rows[j][i];
    const mover = i === 4 && j === 3;
    const taken = (i === 6 && j === 1) || (i === 7 && j === 0);
    if (v && !mover && !taken) fixed.push([i, j, v]);
  }
  const from = [PX(4), PY(3)], to = [PX(5), PY(2)], taken = [[PX(6), PY(1)], [PX(7), PY(0)]];

  function ease(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }

  function render(t, f) {
    blit(board, 0, 0, E);
    for (const s of fixed) stone(s[2] === 1 ? stoneB : stoneW, PX(s[0]), PY(s[1]));
    const go = f < 38 ? ease((f - 7) / 9) : 1 - ease((f - 38) / 8);
    taken.forEach((p, i) => {
      const out = ease((f - 16 - i * 3) / 8), back = ease((f - 40) / 7);
      const u = f < 40 ? out : 1 - back;
      if (u <= 0) { stone(stoneB, p[0], p[1]); return; }
      if (u < 1) {
        const r = 6.6 * (1 - u * 0.75);
        ell(p[0] + u * 8, p[1] - u * 9, r + 1, r + 1, "#22101c");
        ell(p[0] + u * 8, p[1] - u * 9, r, r, black);
      }
      const d = f - 18 - i * 3;
      if (d >= 0 && d < 14) {
        for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8 + i, r = 6 + d * 0.9;
          box(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.8, d < 8 ? 2 : 1, d < 8 ? 2 : 1, k % 2 ? "#fff6c0" : "#ffcc4a");
        }
        glint(p[0], p[1], 5 * Math.sin(d / 14 * Math.PI));
      }
    });
    const x = from[0] + (to[0] - from[0]) * go, y = from[1] + (to[1] - from[1]) * go - Math.sin(go * Math.PI) * 3;
    if (f > 8 && f < 21) {
      for (let k = 1; k <= 7; k++) { const tx = x - k * 2.4, ty = y + k * 2.5; line(tx - 4, ty + 1, tx - 3, ty, "#fff4cc"); line(tx + 3, ty + 7, tx + 4, ty + 6, "#fff4cc"); }
    }
    stone(stoneW, Math.round(x), Math.round(y));
    glint(x - 2, y - 3, 1 + 2 * pulse(t, 0.64, 0.25));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fanorona_diagonal_board_hi;
},
function(){
const beeswax_fabric_food_wrap_hi = (() => {
  // 蜜蝋を染み込ませた花柄の布ラップ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 逆写像で変形して重ねる。inv(x,y)は元座標[x,y]を返す
  function warp(L, inv, edge, pad) {
    pad = pad === undefined ? 10 : pad;
    scratch.fill(0);
    const W = { d: scratch, x0: Math.max(1, L.x0 - pad), y0: Math.max(1, L.y0 - pad), x1: Math.min(N - 2, L.x1 + pad), y1: Math.min(N - 2, L.y1 + pad) };
    for (let y = W.y0; y <= W.y1; y++) for (let x = W.x0; x <= W.x1; x++) {
      const p = inv(x, y);
      const sx = Math.round(p[0]), sy = Math.round(p[1]);
      if (sx > 0 && sy > 0 && sx < N - 1 && sy < N - 1) scratch[y * N + x] = L.d[sy * N + sx];
    }
    blit(W, 0, 0, edge);
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const cloth = mat("a85c0c cc8010 eaa416 fac72a ffe04c fff08a fffac4", (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.045 : 0.02) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.06);
  const petal = mat("c49a70 ecd8b4 fbf2da ffffff");
  const amber = mat("8a4408 c87008 f4a418 ffd444 fff2a0", null, 0.8);
  const wing = mat("7aa0c0 b4d4e4 e2f4f8 ffffff");

  const flat = layer(() => {
    const edge = spline([[22, 29], [52, 24], [82, 28], [112, 23], [141, 26], [145, 54], [139, 84], [144, 112], [140, 140], [112, 143], [82, 137], [52, 142], [24, 139], [20, 112], [25, 82], [19, 54], [22, 29]], 8);
    poly(edge, cloth, (x, y) => 0.62 + Math.sin((x + y) * 0.075) * 0.12 + Math.sin((x * 0.5 - y) * 0.11) * 0.07 - (x + y - 164) / 700);
    path(edge, "#fff3a8", 2);
    for (let i = 4; i < edge.length - 1; i += 2) {
      const a = edge[i], b = edge[i + 1], x = a[0] + (82 - a[0]) * 0.07, y = a[1] + (83 - a[1]) * 0.07;
      line(x, y, x + (b[0] - a[0]) * 0.5, y + (b[1] - a[1]) * 0.5, "#c87c10");
    }
    const flower = (x, y, r, rot) => {
      for (let k = 0; k < 5; k++) { const a = rot + k * TAU / 5; ell(x + Math.cos(a) * r + 1, y + Math.sin(a) * r + 1, r * 0.82, r * 0.6, "#d8900c", a); }
      for (let k = 0; k < 5; k++) { const a = rot + k * TAU / 5; ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.82, r * 0.6, petal, a, 0.14); }
      ell(x, y, r * 0.55, r * 0.55, amber);
      dot(x - 1, y - 1, "#fff6b0");
    };
    const bee = (x, y, flip) => {
      const d = flip ? -1 : 1;
      ell(x - d * 1 + 1, y + 2, 10, 7, "#c87c10", d * 0.2);
      ell(x - d * 3, y - 7, 5, 7, "#5a3418", -d * 0.6);
      ell(x - d * 3, y - 7, 4, 6, wing, -d * 0.6);
      ell(x, y, 10, 7, "#2a1420", d * 0.15);
      ell(x, y, 9, 6, amber, d * 0.15);
      for (const s of [-3, 2]) for (let j = -5; j <= 5; j++) { const xx = x + d * s + Math.round(j * j * 0.06) * -d; if (Math.abs(j) < 6 - Math.abs(s) / 3) box(xx - 1, y + j, 3, 1, j < -2 ? "#6a4030" : "#2a1420"); }
      ell(x + d * 9, y - 1, 4.6, 4.6, "#2a1420");
      box(x + d * 10 - 1, y - 3, 2, 2, "#ffffff");
      line(x + d * 9, y - 5, x + d * 11, y - 9, "#2a1420"); box(x + d * 11, y - 10, 2, 2, "#2a1420");
      line(x - d * 10, y + 1, x - d * 13, y + 2, "#2a1420");
      ell(x + d * 1, y - 8, 3.6, 6, "#5a3418", d * 0.5);
      ell(x + d * 1, y - 8, 2.7, 5, wing, d * 0.5);
      for (let k = 1; k < 6; k++) { dot(x - d * (13 + k * 3), y + 4 + Math.sin(k) * 3, "#b86c0c"); }
    };
    for (const p of [[42, 46, 6, 0.3], [117, 50, 7, 1.1], [79, 75, 7.5, 0], [40, 108, 6.5, 0.8], [116, 117, 6, 0.2], [86, 36, 3.6, 0.5], [130, 88, 4, 0.1], [32, 76, 3.8, 1], [70, 126, 4.6, 0.9]]) flower(p[0], p[1], p[2], p[3]);
    bee(80, 50, false); bee(52, 81, true); bee(112, 86, false); bee(76, 105, true);
    // 折り返した右下の角
    poly([[140, 112], [140, 140], [112, 143], [118, 122]], mat("b87a20 e0a83c f6cc68 ffe49c fff4cc"), (x, y) => 0.95 - (x + y - 240) / 50);
    path([[112, 143], [118, 122], [140, 112]], "#8a4a0c");
    path([[114, 141], [119, 123], [138, 114]], "#fffbe0");
  });

  const corners = [[20, 26, 0], [143, 24, 1.6], [141, 141, 3.1], [21, 140, 4.7]];
  const off = [[0, 0], [0, 0], [0, 0], [0, 0]], src = [0, 0];
  function inv(x, y) {
    let dx = 0, dy = 0;
    for (let i = 0; i < 4; i++) {
      const cx = corners[i][0] - x, cy = corners[i][1] - y, d = cx * cx + cy * cy;
      if (d < 4900) { let w = 1 - d / 4900; w *= w; dx += off[i][0] * w; dy += off[i][1] * w; }
    }
    src[0] = x - dx + Math.sin(y * 0.07 + inv.t) * 1.2;
    src[1] = y - dy + Math.sin(x * 0.07 - inv.t) * 1.4;
    return src;
  }

  function render(t) {
    const a = t * TAU;
    inv.t = a;
    for (let i = 0; i < 4; i++) {
      const s = Math.sin(a + corners[i][2]);
      off[i][0] = (corners[i][0] < 82 ? 1 : -1) * s * 4.5;
      off[i][1] = (corners[i][1] < 82 ? 1 : -1) * s * 4.5 - Math.cos(a + corners[i][2]) * 2;
    }
    warp(flat, inv, "#4a2410", 8);
    // 蜜蝋の艶が斜めに流れる
    const band = -30 + t * 340;
    for (let y = 20; y < 146; y++) for (let x = 18; x < 147; x++) {
      const k = x + y - band;
      if (k < -12 || k > 7 || (k > -7 && k < 2)) continue;
      const i = y * N + x, p = g[i];
      if (!p || (p & 255) < 190) continue;
      if ((x + y) % 2 && k !== 4) continue;
      g[i] = rgb("#fffde0");
    }
    glint(36, 36, 6 * pulse(t, 0.05, 0.35));
    glint(128, 68, 5 * pulse(t, 0.4, 0.35));
    glint(62, 122, 4 * pulse(t, 0.7, 0.3));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return beeswax_fabric_food_wrap_hi;
},
function(){
const fx_snowflake_lace_bloom_hi = (() => {
  // 繊細な雪のレース紋が広がる氷華効果　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    bias = bias || 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(ex / w, ey / w, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const CX = 82, CY = 82;
  const ice = mat("2f6fb8 4f9ad8 7cc4ec aee4f8 dcf6ff ffffff", (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.24, 0.9);
  const core = mat("4a86c8 82bce8 b8e2f8 e4f8ff ffffff", null, 1);

  function ease(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }

  // 1本の枝に並ぶ線分 [始点距離, 横ずれ, 終点距離, 横ずれ, 太さ, 出現時期]
  const segs = [
    [8, 0, 64, 0, 3, 0],
    [22, 0, 33, 14, 2, 0.2], [28.5, 8, 37, 8, 1, 0.45],
    [37, 0, 52, 19, 2.3, 0.35], [43, 7.5, 54, 7, 1.2, 0.6], [48, 14, 46, 21, 1, 0.7],
    [53, 0, 63, 12, 1.8, 0.55], [57, 5, 64, 4, 1, 0.75],
    [58, 0, 64, 7, 1.2, 0.8],
    [14, 0, 19, 9, 1.4, 0.1]
  ];

  function render(t, f0) {
    const f = (f0 + 26) % 48; // 1コマ目を満開にする
    let grow;
    if (f < 24) grow = 0.3 + 0.7 * ease(f / 23);
    else if (f < 38) grow = 1;
    else grow = 1 - 0.7 * ease((f - 37) / 11);
    const list = [];
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      for (const q of segs) {
        for (const side of q[1] || q[3] ? [1, -1] : [1]) {
          let p;
          if (q[5] === 0) p = Math.min(1, grow * 1.02);
          else p = ease((grow - 0.3 - q[5] * 0.5) / 0.22);
          if (p <= 0) continue;
          const x0 = CX + c * q[0] - s * q[1] * side, y0 = CY + s * q[0] + c * q[1] * side;
          const ex = q[5] === 0 ? q[0] + (q[2] - q[0]) * p : q[0] + (q[2] - q[0]) * p;
          const ey = q[1] + (q[3] - q[1]) * p;
          list.push([x0, y0, CX + c * ex - s * ey * side, CY + s * ex + c * ey * side, q[4], p, k]);
        }
      }
    }
    for (const l of list) cap(l[0], l[1], l[2], l[3], l[4] + 1.2, Math.max(1.4, l[4] * 0.6 + 1.1), "#153a78");
    for (const l of list) cap(l[0], l[1], l[2], l[3], l[4], Math.max(0.6, l[4] * 0.55), ice, 0.12);
    for (const l of list) if (l[4] >= 2) line(l[0], l[1], l[2], l[3], "#f4fdff");
    // 枝先の結晶
    for (const l of list) {
      if (l[4] < 1.5 || l[5] < 0.6) continue;
      const r = (l[4] === 3 ? 5.5 : 3.2) * l[5], dx = l[2] - l[0], dy = l[3] - l[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      const hexp = [[l[2] + ux * r * 1.5, l[3] + uy * r * 1.5], [l[2] - uy * r, l[3] + ux * r], [l[2] - ux * r, l[3] - uy * r], [l[2] + uy * r, l[3] - ux * r]];
      poly(hexp, ice, (x, y) => (x - l[2]) * uy - (y - l[3]) * ux > 0 ? 0.86 : 0.55);
      path(hexp.concat([hexp[0]]), "#153a78");
      line(l[2] - ux * r, l[3] - uy * r, l[2] + ux * r, l[3] + uy * r, "#ffffff");
    }
    // 中央の白い結晶核
    const hx = [], hi = [];
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 - Math.PI / 2;
      hx.push([CX + Math.cos(a) * 17, CY + Math.sin(a) * 17]);
      hi.push([CX + Math.cos(a) * 9, CY + Math.sin(a) * 9]);
    }
    for (let k = 0; k < 6; k++) {
      const n = (k + 1) % 6, a = (k + 0.5) * TAU / 6 - Math.PI / 2;
      const lit = 0.55 - (Math.cos(a) * 0.5 + Math.sin(a) * 0.62) * 0.4 + 0.12 * Math.sin(t * TAU * 2 - k * TAU / 6);
      poly([hx[k], hx[n], hi[n], hi[k]], core, lit);
      line(hx[k][0], hx[k][1], hx[n][0], hx[n][1], "#153a78", 2);
      line(hx[k][0], hx[k][1], hi[k][0], hi[k][1], "#e8faff");
    }
    poly(hi, core, (x, y) => 0.92 - (x - CX + y - CY) / 36);
    for (let k = 0; k < 6; k++) { const n = (k + 1) % 6; line(hi[k][0], hi[k][1], hi[n][0], hi[n][1], "#4f8fd0"); }
    glint(CX - 3, CY - 3, 3 + 4 * pulse(t, 0.45, 0.4), "#d8f4ff");
    // 舞い散る粉雪
    for (let i = 0; i < 26; i++) {
      const u = (t + hash(i, 31)) % 1, a = hash(i, 32) * TAU + u * 0.6, r = 22 + u * 48;
      const x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r + u * u * 5;
      if (u < 0.12 || u > 0.92) continue;
      if (i % 3 === 0) { box(x - 1, y - 1, 3, 3, "#3c78c0"); box(x, y - 1, 1, 3, "#dff6ff"); box(x - 1, y, 3, 1, "#dff6ff"); }
      else { box(x, y, 2, 2, "#8ed0f0"); dot(x, y, "#e8fbff"); }
    }
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 - Math.PI / 2, r = 44 * grow;
      glint(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 4 * pulse(t, k / 6, 0.22));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_snowflake_lace_bloom_hi;
},
function(){
const cat_tapetum_night_eye_hi = (() => {
  // 暗闇で翠に光る猫の夜光瞳　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const fur = mat("0c0814 171022 241a34 352850 4c3c6c 6c5a90", (x, y) => {
    const a = Math.atan2(y - 96, x - 82), d = Math.hypot(x - 82, y - 96);
    return (noise(a * 34, d * 0.13) - 0.5) * 0.36;
  });
  const pink = mat("40182c 6c2c44 a04c66 cc7c90", (x, y) => (noise(x * 0.6, y * 0.2) - 0.5) * 0.2);
  const nose = mat("5a2440 8c3c5c c46c88 eca0b4", null, 0.6);

  const head = layer(() => {
    for (const s of [-1, 1]) {
      const X = dx => 82 + s * dx;
      poly([[X(20), 56], [X(40), 30], [X(58), 14], [X(64), 36], [X(64), 76]], fur, (x, y) => 0.56 - (x - 40) / 500 - (y - 30) / 500);
      poly([[X(33), 54], [X(56), 24], [X(58), 66]], pink, (x, y) => 0.75 - (y - 24) / 75);
      for (let i = 0; i < 9; i++) line(X(56 - i * 1.6), 58 - i * 1.4, X(46 - i * 1.3 + (i % 3)), 44 - i * 2, i % 2 ? "#4c3c6c" : "#6c5a90");
    }
    ell(82, 94, 63, 50, fur);
    ell(82, 114, 40, 32, fur, 0, 0.02);
    for (let i = 0; i < 90; i++) {
      const a = i / 90 * TAU, x = 82 + Math.cos(a) * 61, y = 94 + Math.sin(a) * 48;
      if (y < 62) continue;
      line(x, y, x + Math.cos(a) * (3 + hash(i, 2) * 6), y + Math.sin(a) * 3 + hash(i, 3) * 4, i % 3 ? "#241a34" : "#352850");
    }
    for (let i = 0; i < 260; i++) {
      const x = 30 + hash(i, 41) * 104, y = 52 + hash(i, 42) * 88;
      if ((x - 82) * (x - 82) / 3600 + (y - 94) * (y - 94) / 2200 > 1) continue;
      const dx = (x - 82) * 0.07, dy = (y - 100) * 0.07, d = Math.hypot(dx, dy) || 1;
      line(x, y, x + dx / d * 3, y + dy / d * 3, y < 80 ? "#584878" : "#3a2c56");
    }
    ell(70, 122, 14, 10, fur, 0, 0.14);
    ell(94, 122, 14, 10, fur, 0, 0.08);
    poly([[75, 110], [89, 110], [84, 118], [80, 118]], nose, (x, y) => 0.85 - (y - 110) / 14 - (x - 75) / 40);
    path([[82, 118], [82, 124]], "#0c0814", 2);
    path(spline([[70, 127], [76, 129], [82, 124], [88, 129], [94, 127]], 8), "#0c0814");
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) dot(82 + s * (9 + i * 4), 121 + (i % 2) * 3, "#8c78ac");
  });

  function half(u) { return Math.pow(Math.max(0, 1 - u * u), 0.72); }

  function eye(cx, s, open, pw, glow) {
    const cy = 87, W = 22, rim = rgb("#06040c"), skin = rgb("#5c4c80");
    for (let x = cx - W - 2; x <= cx + W + 2; x++) {
      const u = (x - cx) / W, tilt = -s * u * 4.5;
      const top = cy + tilt - 14.5 * half(u) * open, bot = cy + tilt + 12.5 * half(u) * open;
      for (let y = Math.floor(top) - 4; y <= Math.ceil(bot) + 3; y++) {
        if (Math.abs(u) > 1) { if (Math.abs(y - cy - tilt) < 2) put(x, y, rim); continue; }
        if (y < top - 3 || y > bot + 2) continue;
        if (y < top - 1 || y > bot + 1) { put(x, y, y < top ? skin : rim); continue; }
        if (y <= top || y >= bot) { put(x, y, rim); continue; }
        const dx = x - cx, dy = y - cy - tilt * 0.3, r = Math.hypot(dx / 20, dy / 14);
        const streak = noise(Math.atan2(dy, dx) * 9, r * 2.5) - 0.5;
        let col;
        const v = r + streak * 0.42;
        if (v < 0.38) col = "#f4ffb0";
        else if (v < 0.56) col = glow ? "#d4fa78" : "#b8ee58";
        else if (v < 0.74) col = "#6ed658";
        else if (v < 0.9) col = "#28aa68";
        else col = "#127058";
        if (y - top < 4) col = y - top < 2 ? "#0c3c38" : "#127058";
        else if (dy > 5 && v < 0.8 && (x + y) % 2) col = "#e8d850";
        const q = dx * dx / (pw * pw) + dy * dy / 182;
        if (q < 1) col = q > 0.72 ? "#0c3c30" : "#05030a";
        put(x, y, rgb(col));
      }
    }
    if (open > 0.6) {
      ell(cx - 7, cy - 6 - s, 3.6, 3.2, "#ffffff");
      box(cx + 6, cy + 4, 2, 2, "#e8fff0");
      dot(cx - 2, cy - 3, "#ffffff");
    }
  }

  function render(t, f) {
    blit(head, 0, 0, "#05030a");
    const open = f === 40 || f === 44 ? 0.55 : f === 41 || f === 43 ? 0.2 : f === 42 ? 0.04 : 1;
    const wide = Math.pow(Math.max(0, Math.sin(t * TAU * 1.0)), 0.6);
    const pw = 2.2 + wide * 7.5;
    eye(54, -1, open, pw, wide < 0.2);
    eye(110, 1, open, pw, wide < 0.2);
    // 眼の周りに漏れる翠の反射
    for (const cx of [54, 110]) for (let i = 0; i < 9; i++) {
      const a = 0.35 + i * 0.3;
      if ((i + f) % 3 === 0) dot(cx + Math.cos(a) * 24, 87 + Math.sin(a) * 18, "#3c8c6c");
    }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const lift = Math.sin(t * TAU + i * 0.8) * 1.6;
      path(spline([[82 + s * 18, 119 + i * 3], [82 + s * 44, 113 + i * 6], [82 + s * (68 - i), 110 + i * 9 + lift]], 10), i % 2 ? "#9c8cc0" : "#d8d0f0");
    }
    glint(42, 76, 7 * pulse(t, 0.25, 0.25), "#c8ff90");
    glint(123, 96, 6 * pulse(t, 0.62, 0.25), "#c8ff90");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cat_tapetum_night_eye_hi;
},
function(){
const web_rate_limit_hourglass_hi = (() => {
  // 通信流量を砂粒で調整する流量制御UI　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }

  const CX = 82, CY = 66;
  const rim = mat("14246c 1c3ca4 2c62d8 4c92f4 8cc4ff d4ecff", null, 1);
  const panel = mat("cdddf6 e2edfc f2f8ff ffffff");
  const brass = mat("7a4a10 b47c1c e8b438 ffdc6c fff4bc", null, 1);
  const glass = mat("84b8e0 aad6f4 d0ecfc ecfaff ffffff");
  const data = mat("0c4cb0 1478dc 28acf4 6cdcff c8f8ff", (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.36);
  const bar = mat("101c50 18286c 22388c 3450a8 5874cc", null, 0.5);

  function half(y) {
    const d = Math.abs(y - CY), u = Math.min(1, d / 31);
    return 3 + 22 * Math.pow(Math.sin(u * Math.PI / 2), 1.5) - (d > 31 ? (d - 31) * 0.6 : 0);
  }

  const base = layer(() => {
    ell(CX, CY, 55, 55, rim);
    ell(CX, CY, 46, 46, "#16307c");
    ell(CX, CY, 44, 44, panel, 0, 0.04);
    arc(CX, CY, 50, 50, 0, TAU, "#14287c");
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24, r = i % 6 === 0 ? 35 : 38;
      line(CX + Math.cos(a) * r, CY + Math.sin(a) * r, CX + Math.cos(a) * 41, CY + Math.sin(a) * 41, i % 6 === 0 ? "#3c68c0" : "#9cb8e4", i % 6 === 0 ? 2 : 1);
    }
    for (let y = CY - 34; y <= CY + 34; y++) {
      const w = half(y);
      for (let x = Math.round(CX - w - 1); x <= Math.round(CX + w + 1); x++) {
        const u = (x - CX) / w;
        put(x, y, Math.abs(u) > 0.9 ? rgb("#2c60b0") : shade(glass, 0.6 - u * 0.3, x, y));
      }
    }
    for (const s of [-1, 1]) {
      const y = CY + s * 37;
      poly([[CX - 30, y - 4], [CX + 30, y - 4], [CX + 30, y + 4], [CX - 30, y + 4]], brass, (x, yy) => 0.75 - Math.abs(x - CX + 9) / 70 - (yy - y + 4) / 22);
      path([[CX - 30, y - 5], [CX + 30, y - 5], [CX + 30, y + 5], [CX - 30, y + 5], [CX - 30, y - 5]], "#4a2808");
      for (const x of [-25, 25]) ell(CX + x, y, 1.8, 1.8, "#7a4a10");
    }
    poly([[30, 130], [134, 130], [140, 136], [140, 147], [134, 152], [30, 152], [24, 147], [24, 136]], bar, (x, y) => 0.78 - (y - 130) / 40);
    path([[31, 131], [133, 131]], "#7c98ec");
    box(32, 135, 100, 13, "#080c30");
  });

  function render(t, f) {
    blit(base, 0, 0, "#0c1440");
    const beat = (f % 12) / 12;
    // 上の砂は一定量を保ちつつ中央がくぼむ
    for (let x = CX - 23; x <= CX + 23; x++) {
      const dip = Math.max(0, 1 - Math.abs(x - CX) / 13) * (5 + Math.sin(beat * TAU) * 1.5);
      const top = Math.round(CY - 20 + dip + Math.sin(x * 0.4 + t * TAU * 3) * 0.7);
      for (let y = top; y < CY - 2; y++) if (Math.abs(x - CX) < half(y) - 2) put(x, y, shade(data, y === top ? 0.95 : 0.66 - (x - CX) / 90 - (y - top) / 60, x, y));
    }
    for (let x = CX - 24; x <= CX + 24; x++) {
      const top = Math.round(CY + 17 + Math.abs(x - CX) * 0.55 + Math.sin(beat * TAU + x) * 0.5);
      for (let y = top; y < CY + 34; y++) if (Math.abs(x - CX) < half(y) - 2) put(x, y, shade(data, y === top ? 0.92 : 0.6 - (x - CX) / 90 - (y - top) / 50, x, y));
    }
    for (let y = CY - 3; y < CY + 18; y += 1) if ((y - f * 2 + 96) % 6 < 3) box(CX - 1, y, 2, 1, "#28acf4");
    // ぽとりと落ちる光粒（12コマ間隔）
    const dy = CY - 1 + beat * beat * 19;
    ell(CX, dy, 4.4, 5, "#0c4cb0");
    ell(CX, dy, 3.2, 3.8, data, 0, 0.2);
    box(CX - 2, dy - 2, 2, 2, "#ffffff");
    if (beat > 0.66 || beat < 0.15) {
      const k = (beat + 0.34) % 1;
      for (const s of [-1, 1]) { box(CX + s * (5 + k * 14), CY + 15 - Math.sin(k * Math.PI) * 4, 2, 2, "#28acf4"); box(CX + s * (3 + k * 9), CY + 13 - k * 6, 1, 1, "#6cdcff"); }
    }
    // ガラスの反射
    for (let y = CY - 30; y <= CY + 30; y++) if (Math.abs(y - CY) > 7) { const x = CX - Math.round(half(y)) + 3; dot(x, y, "#ffffff"); if (Math.abs(y - CY) > 16 && Math.abs(y - CY) < 27) dot(x + 1, y, "#ffffff"); }
    // 外枠を回る光
    const a = t * TAU - Math.PI / 2;
    for (let i = 0; i < 26; i++) {
      const q = a - i * 0.045;
      const c = i < 5 ? "#ffffff" : i < 14 ? "#aee4ff" : "#62b4ff";
      box(CX + Math.cos(q) * 50.5 - 1, CY + Math.sin(q) * 50.5 - 1, i < 14 ? 3 : 2, i < 14 ? 3 : 2, c);
    }
    glint(CX + Math.cos(a) * 50.5, CY + Math.sin(a) * 50.5, 5);
    // 流量ゲージ
    const level = 6 + 3.4 * Math.sin(t * TAU);
    for (let i = 0; i < 10; i++) {
      const x = 34 + i * 10, on = i < Math.round(level);
      const c = !on ? ["#1a2660", "#243274", "#101848"] : i > 7 ? ["#ffb430", "#ffe488", "#c86c10"] : ["#28c4f4", "#a8f4ff", "#1470c8"];
      box(x, 137, 8, 9, c[0]); box(x, 137, 8, 2, c[1]); box(x, 144, 8, 2, c[2]); box(x + 1, 139, 1, 4, c[1]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_rate_limit_hourglass_hi;
},
function(){
const animal_emerald_tree_boa_hi = (() => {
  // 鮮やかな翠に白い稲妻模様が巻く樹上蛇　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲線に沿う管。pick(長さ位置, 横位置, 明るさ)で模様の材質を選べる
  function tube(p, rad, m, pick) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = lens[lens.length - 1] || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0, L = dx * dx + dy * dy || 1;
      const r0 = rad(lens[i - 1] / total), r1 = rad(lens[i] / total), R = Math.max(r0, r1), len = Math.sqrt(L);
      scan(Math.min(x0, x0 + dx) - R, Math.min(y0, y0 + dy) - R, Math.max(x0, x0 + dx) + R, Math.max(y0, y0 + dy) + R, (x, y) => {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) return 0;
        const tt = light(ex / w, ey / w, Math.sqrt(1 - d), m);
        if (pick) {
          const side = (dx * (y - y0) - dy * (x - x0)) / (len * w);
          const alt = pick(lens[i - 1] + s * len, side, tt, x, y);
          if (alt) return alt;
        }
        return shade(m, tt, x, y);
      });
    }
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#08261c";
  const skin = mat("0a3c28 0e5c34 148040 28a648 54c850 98e468", (x, y) => {
    const u = ((x + y * 0.9) % 6 + 6) % 6, v = ((x - y * 0.9) % 6 + 6) % 6;
    return u < 1.2 || v < 1.2 ? -0.1 : u < 2.4 && v < 2.4 ? 0.09 : 0;
  }, 0.7);
  const belly = mat("7c7c18 b0b028 dcd840 f4f070 fcfcb0", (x, y) => ((x + y) % 5 === 0 ? -0.18 : 0));
  const bolt = mat("5c9c88 9ccfb8 d4f4e0 f8fff4 ffffff");
  const bark = mat("2c1618 4a2820 6e422c 946040 b88456", (x, y) => {
    const w = noise(x * 0.06, y * 0.55);
    return (Math.abs(w - 0.5) < 0.07 ? -0.22 : 0) + (noise(x * 0.5, y * 0.8) - 0.5) * 0.22;
  });
  const leaf = mat("123c24 1c5c30 2c8038 56a844 94cc58");

  function marks(s, side, tt, x, y) {
    if (side > 0.48) return shade(belly, tt + 0.06, x, y);
    const u = ((s / 17) % 1 + 1) % 1, z = Math.abs(u - 0.5) * 2;
    if (side < -0.1 && side > -0.98 && Math.abs(side + 0.3 + z * 0.55) < 0.17 && u > 0.1 && u < 0.9) return shade(bolt, tt + 0.1, x, y);
    if (side < -0.6 && u > 0.44 && u < 0.58) return shade(bolt, tt, x, y);
    return 0;
  }

  const branch = layer(() => {
    tube(spline([[24, 110], [42, 105], [80, 108], [114, 101], [143, 96]], 8), u => 9.5 - u * 2.5, bark);
    tube(spline([[122, 101], [133, 90], [137, 78]], 6), u => 3.6 - u * 1.6, bark);
    tube(spline([[24, 110], [18, 122], [20, 134]], 6), u => 3.6 - u * 2, bark);
    ell(52, 106, 3.4, 2.4, "#2c1618"); ell(52, 106, 1.4, 1, "#6e422c");
    for (const p of [[140, 72, -0.9], [129, 74, -2.2], [144, 84, 0.1], [21, 137, 2.2], [30, 132, 0.4], [141, 106, 0.8]]) {
      ell(p[0], p[1], 8, 4.2, leaf, p[2], 0.05);
      line(p[0] - Math.cos(p[2]) * 7, p[1] - Math.sin(p[2]) * 7, p[0] + Math.cos(p[2]) * 6, p[1] + Math.sin(p[2]) * 6, "#94cc58");
    }
  });

  const back = layer(() => {
    for (const s of [[[40, 108], [46, 90], [58, 100], [66, 118]], [[70, 112], [80, 90], [96, 96], [100, 116]], [[104, 108], [116, 88], [126, 96], [124, 112]]]) {
      tube(spline(s, 10), () => 8.5, skin, (p, side, tt, x, y) => marks(p, side, tt - 0.25, x, y) || shade(skin, tt - 0.24, x, y));
    }
  });

  const coils = [
    spline([[20, 88], [27, 101], [34, 93], [38, 104], [32, 126], [44, 141], [60, 134], [62, 112], [56, 92]], 10),
    spline([[56, 96], [68, 104], [66, 128], [78, 144], [96, 138], [99, 114], [90, 94]], 10),
    spline([[92, 98], [102, 108], [101, 126], [113, 136], [128, 126], [129, 106], [121, 90], [104, 82], [86, 82]], 10)
  ];
  const front = layer(() => {
    tube(coils[0], u => 3 + Math.min(1, u * 1.7) * 7, skin, marks);
    const c1 = layer(() => tube(coils[1], () => 10, skin, marks));
    blit(c1, 0, 0, E);
    const c2 = layer(() => tube(coils[2], () => 10, skin, marks));
    blit(c2, 0, 0, E);
  });

  function render(t, f) {
    blit(back, 0, 0, E);
    blit(branch, 0, 0, "#1c0c10");
    blit(front, 0, 0, E);
    const bob = Math.round(Math.sin(t * TAU) * 3), lean = Math.round(Math.sin(t * TAU - 1) * 2);
    const hx = 62 + lean, hy = 50 + bob;
    const neck = layer(() => {
      tube(spline([[92, 83], [78, 80], [74, 68], [80, 57], [hx + 8, hy]], 8), u => 9.6 - u * 2.6, skin, marks);
      ell(hx - 3, hy, 17, 11, skin, 0.14, 0.03);
      ell(hx - 14, hy + 1, 10, 7.5, skin, 0.1, 0.05);
      poly([[hx - 23, hy + 3], [hx - 8, hy + 6], [hx + 8, hy + 5], [hx + 4, hy + 10], [hx - 10, hy + 10], [hx - 21, hy + 7]], belly, (x, y) => 0.86 - (y - hy - 3) / 14);
    });
    blit(neck, 0, 0, E);
    path(spline([[hx - 23, hy + 3], [hx - 14, hy + 5], [hx - 4, hy + 5], [hx + 7, hy + 2]], 8), E);
    ell(hx - 9, hy - 4, 4.6, 4.2, "#0a2018");
    ell(hx - 9, hy - 4, 3.4, 3.1, "#ffd838");
    box(hx - 10, hy - 6, 2, 5, "#140c10");
    dot(hx - 11, hy - 6, "#ffffff");
    path([[hx - 14, hy - 9], [hx - 8, hy - 10], [hx - 3, hy - 7]], "#c8f080");
    dot(hx - 21, hy - 1, E); dot(hx - 20, hy - 1, E);
    for (let i = 0; i < 4; i++) box(hx - 18 + i * 5, hy + 1 + (i % 2), 2, 1, E);
    for (let i = 0; i < 3; i++) { dot(hx + i * 5 - 1, hy - 6 + i, "#e8fff0"); dot(hx + i * 5, hy - 7 + i, "#e8fff0"); }
    // ちろりと出る舌
    const q = (f % 24) - 6;
    if (q >= 0 && q < 10) {
      const len = Math.round(Math.sin((q + 1) / 11 * Math.PI) * 14), flick = q % 2 ? 2 : -1;
      const x0 = hx - 23, y0 = hy + 4;
      const x1 = x0 - len * 0.8, y1 = y0 + len * 0.35 + flick;
      line(x0, y0, x1, y1, "#e0283c", 2);
      if (len > 5) { line(x1, y1, x1 - 5, y1 - 2, "#e0283c"); line(x1, y1 + 1, x1 - 4, y1 + 5, "#e0283c"); }
    }
    glint(46, 120, 4 * pulse(t, 0.15, 0.25), "#d8fff0");
    glint(116, 118, 4 * pulse(t, 0.6, 0.25), "#d8fff0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_emerald_tree_boa_hi;
},
function(){
const food_swedish_kanelbulle_hi = (() => {
  // パールシュガーが輝く北欧カルダモンパン　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲線に沿う管。pick(長さ位置, 横位置, 明るさ)で模様の材質を選べる
  function tube(p, rad, m, pick) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = lens[lens.length - 1] || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0, L = dx * dx + dy * dy || 1;
      const r0 = rad(lens[i - 1] / total), r1 = rad(lens[i] / total), R = Math.max(r0, r1), len = Math.sqrt(L);
      scan(Math.min(x0, x0 + dx) - R, Math.min(y0, y0 + dy) - R, Math.max(x0, x0 + dx) + R, Math.max(y0, y0 + dy) + R, (x, y) => {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) return 0;
        const tt = light(ex / w, ey / w, Math.sqrt(1 - d), m);
        if (pick) {
          const side = (dx * (y - y0) - dy * (x - x0)) / (len * w);
          const alt = pick(lens[i - 1] + s * len, side, tt, x, y);
          if (alt) return alt;
        }
        return shade(m, tt, x, y);
      });
    }
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#4a1c14";
  const dough = mat("6c2a10 964010 bc5c14 da801e eca438 fac864 ffe298", (x, y) => (noise(x * 0.22, y * 0.3) - 0.5) * 0.2 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.1, 0.9);
  const crumb = mat("8c4410 b86418 da8c2c f0b450 fcd47c", (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.34);
  const paper = mat("8c6450 b48c6c d8b890 f0dab4 fcf0d8", (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.08);
  const sugar = mat("a8a4c4 d4d4e8 f4f4fc ffffff");

  const bun = layer(() => {
    ell(82, 100, 64, 38, crumb, 0, -0.08);
    const strands = [
      [[24, 104], [30, 80], [52, 64], [82, 58], [112, 64], [134, 82], [138, 104]],
      [[30, 118], [22, 96], [34, 76], [58, 66]],
      [[136, 116], [142, 98], [132, 76], [108, 64]],
      [[40, 124], [66, 132], [98, 132], [126, 120], [136, 104]],
      [[34, 108], [50, 122], [82, 124], [110, 114], [118, 94], [104, 78], [80, 74], [58, 82], [52, 98], [64, 110], [86, 112], [100, 102], [96, 90], [82, 86], [72, 94], [78, 102]],
      [[40, 84], [50, 104], [44, 122]],
      [[96, 60], [88, 76], [62, 78]],
      [[126, 80], [112, 90], [114, 116]]
    ];
    for (const s of strands) {
      const p = spline(s, 10);
      const L = layer(() => tube(p, u => 6 + Math.min(1, Math.min(u, 1 - u) * 5) * 4.5, dough, (d, side, tt, x, y) => {
        const k = ((d + side * 7) / 9 % 1 + 1) % 1;
        if (k < 0.1) return shade(dough, tt - 0.3, x, y);
        if (k < 0.24) return shade(dough, tt + 0.14, x, y);
        return 0;
      }));
      blit(L, 0, 0, "#6c2a10");
    }
    ell(80, 96, 7, 6, dough, 0, 0.1);
    path(spline([[76, 97], [80, 93], [85, 96]], 8), "#8a3c10", 2);
  });

  const cup = layer(() => {
    poly([[18, 108], [28, 116], [44, 122], [64, 126], [82, 127], [102, 126], [122, 121], [138, 114], [146, 108], [134, 142], [120, 149], [44, 149], [30, 142]], paper, (x, y) => {
      const u = (x - 82) / 64, pleat = ((u * (1 + (149 - y) * 0.004) * 11) % 1 + 1) % 1;
      return 0.68 - u * 0.18 + (pleat < 0.18 ? -0.3 : pleat < 0.4 ? 0.2 : pleat > 0.82 ? -0.1 : 0.02) - (y < 130 ? (130 - y) / 90 : 0);
    });
    for (let i = 0; i < 22; i++) {
      const u = i / 21, x = 18 + u * 128, y = 108 + Math.sin(u * Math.PI) * 19;
      ell(x, y, 3.4, 2.4, paper, 0, 0.18);
    }
  });

  const pearls = [[48, 82, 4], [66, 68, 3.4], [88, 66, 4], [108, 74, 3.2], [122, 92, 3.8], [36, 100, 3.4], [58, 94, 3], [74, 80, 3.2], [100, 86, 4.2], [92, 100, 3], [66, 118, 3.8], [96, 120, 3.2], [118, 110, 3], [46, 114, 2.6], [80, 58, 2.6], [130, 104, 2.4], [70, 104, 2.4], [106, 100, 2.4], [56, 74, 2.4], [86, 118, 2.2]];
  const sprinkles = layer(() => {
    pearls.forEach((p, i) => {
      const r = p[2], a = hash(i, 5) * 1.5;
      const pts = [];
      for (let k = 0; k < 5; k++) { const q = a + k * TAU / 5, rr = r * (0.85 + hash(i, k) * 0.35); pts.push([p[0] + Math.cos(q) * rr, p[1] + Math.sin(q) * rr * 0.85]); }
      const L = layer(() => poly(pts, sugar, (x, y) => 0.85 - (x - p[0] + y - p[1]) / (r * 4)));
      ell(p[0] + 1.5, p[1] + 2, r, r * 0.7, "#8c3c10");
      blit(L, 0, 0, "#a4602c");
      dot(p[0] - 1, p[1] - 1, "#ffffff");
    });
  });

  function render(t) {
    blit(bun, 0, 0, E);
    blit(sprinkles);
    blit(cup, 0, 0, E);
    // 立ちのぼる甘い湯気
    for (let k = 0; k < 3; k++) {
      const bx = 56 + k * 27, ph = t * TAU + k * 2.1;
      for (let i = 0; i < 40; i++) {
        const u = i / 39, y = 57 - u * 40 - (k === 1 ? 0 : -5);
        const x = bx + Math.sin(u * 7 - ph) * (2 + u * 4);
        const w = Math.round(Math.sin(u * Math.PI) * (2.6 + Math.sin(u * 11 - t * TAU * 2 + k) * 1.4));
        if (w < 1) continue;
        box(x - w / 2, y, w + 1, 1, "#d4cce4");
        if (w > 1) box(x - w / 2 + 1, y, w - 1, 1, "#fbf8ff");
        dot(x + w / 2 + 1, y, "#a8a0c4");
      }
    }
    pearls.forEach((p, i) => { if (i % 3 === 0) glint(p[0] - 1, p[1] - 1, 4.6 * pulse(t, i * 0.13, 0.22), "#fff2c0"); });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_swedish_kanelbulle_hi;
},
function(){
const stained_lead_knife_hi = (() => {
  // 鉛線を美しく切る半月刃のステンド小刀　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    bias = bias || 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(ex / w, ey / w, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲線に沿う管。pick(長さ位置, 横位置, 明るさ)で模様の材質を選べる
  function tube(p, rad, m, pick) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = lens[lens.length - 1] || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0, L = dx * dx + dy * dy || 1;
      const r0 = rad(lens[i - 1] / total), r1 = rad(lens[i] / total), R = Math.max(r0, r1), len = Math.sqrt(L);
      scan(Math.min(x0, x0 + dx) - R, Math.min(y0, y0 + dy) - R, Math.max(x0, x0 + dx) + R, Math.max(y0, y0 + dy) + R, (x, y) => {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) return 0;
        const tt = light(ex / w, ey / w, Math.sqrt(1 - d), m);
        if (pick) {
          const side = (dx * (y - y0) - dy * (x - x0)) / (len * w);
          const alt = pick(lens[i - 1] + s * len, side, tt, x, y);
          if (alt) return alt;
        }
        return shade(m, tt, x, y);
      });
    }
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 逆写像で変形して重ねる。inv(x,y)は元座標[x,y]を返す
  function warp(L, inv, edge, pad) {
    pad = pad === undefined ? 10 : pad;
    scratch.fill(0);
    const W = { d: scratch, x0: Math.max(1, L.x0 - pad), y0: Math.max(1, L.y0 - pad), x1: Math.min(N - 2, L.x1 + pad), y1: Math.min(N - 2, L.y1 + pad) };
    for (let y = W.y0; y <= W.y1; y++) for (let x = W.x0; x <= W.x1; x++) {
      const p = inv(x, y);
      const sx = Math.round(p[0]), sy = Math.round(p[1]);
      if (sx > 0 && sy > 0 && sx < N - 1 && sy < N - 1) scratch[y * N + x] = L.d[sy * N + sx];
    }
    blit(W, 0, 0, edge);
  }
  function spin(L, cx, cy, ang, edge) {
    const c = Math.cos(ang), s = Math.sin(ang), p = [0, 0];
    warp(L, (x, y) => { p[0] = cx + (x - cx) * c + (y - cy) * s; p[1] = cy - (x - cx) * s + (y - cy) * c; return p; }, edge, 100);
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#22182c";
  const wood = mat("4a1c14 76301a a04c22 c87430 e8a250 fccc80", (x, y) => {
    const a = (x + y) * 0.5, b = (x - y) * 0.5;
    const w = a * 0.55 + noise(b * 0.05, a * 0.13) * 7;
    return (Math.abs((w % 2 + 2) % 2 - 1) < 0.24 ? -0.13 : 0.01) + (noise(b * 0.2, a * 1.1) - 0.5) * 0.13;
  }, 1);
  const steel = mat("3c4464 5c688c 8894b4 b4c0d8 dce6f4 ffffff", (x, y) => (noise((x + y) * 0.04, (x - y) * 0.9) - 0.5) * 0.14, 1);
  const brass = mat("6c3c0c a46c14 dca428 fcd458 fff2a8", null, 1.2);
  const chrome = mat("343a54 5c6480 949cb4 ccd4e4 f4f8ff", null, 1.4);
  const lead = mat("464a62 666a82 8e92a8 b8bccc dcdee8", (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.14);
  const blue = mat("14407c 1c68b4 2c98e0 64c8f4 c0f0ff", (x, y) => (noise(x * 0.09, y * 0.2) - 0.5) * 0.45);
  const CX = 101, CY = 59, R = 43, A0 = -Math.PI * 0.8, A1 = Math.PI * 0.3;

  const knife = layer(() => {
    const blade = [];
    for (let i = 0; i <= 44; i++) { const a = A0 + (A1 - A0) * i / 44; blade.push([CX + Math.cos(a) * R, CY + Math.sin(a) * R]); }
    blade.push([111, 66], [103, 68], [96, 61], [94, 53]);
    const b = layer(() => {
      poly(blade, steel, (x, y) => {
        const d = Math.hypot(x - CX, y - CY), a = Math.atan2(y - CY, x - CX);
        if (d > R - 3) return 0.97;
        if (d > R - 9) return 0.74 + Math.sin(a * 2.2) * 0.14;
        if (d > R - 11) return 0.3;
        return 0.52 + Math.sin((x + y) * 0.07) * 0.16 - d / 300;
      });
      for (let i = 0; i < 70; i++) {
        const a = A0 + 0.1 + hash(i, 1) * (A1 - A0 - 0.2), d = 12 + hash(i, 2) * (R - 23);
        arc(CX, CY, d, d, a, a + 0.12, i % 2 ? "#c4cee4" : "#7884a8");
      }
    });
    blit(b, 0, 0, E);
    const tang = layer(() => cap(87, 75, 104, 58, 7, 5.6, steel));
    blit(tang, 0, 0, E);
    ell(99, 63, 2.6, 2.6, brass); dot(99, 63, "#6c3c0c");
    const h = layer(() => tube(spline([[39, 123], [47, 115], [58, 106], [72, 91], [83, 80]], 8), u => 9 + Math.sin(u * Math.PI * 1.15) * 3.6 - u, wood));
    blit(h, 0, 0, E);
    const f = layer(() => {
      cap(80, 82, 90, 72, 10.4, 9.4, brass);
      for (const k of [0, 6]) line(75 + k, 76 - k, 87 + k, 88 - k, "#7a4808", 1);
      cap(40, 122, 44, 118, 10, 10, brass);
    });
    blit(f, 0, 0, E);
    const ball = layer(() => ell(31, 131, 12.5, 12.5, chrome));
    blit(ball, 0, 0, E);
    ell(27, 126, 3, 2.4, "#ffffff", -0.7);
    path(spline([[25, 138], [32, 141], [39, 137]], 8), "#b4bcd0");
  });

  const scraps = layer(() => {
    const strip = layer(() => {
      tube(spline([[68, 143], [92, 136], [118, 138], [148, 128]], 10), () => 5, lead);
      path(spline([[68, 143], [92, 136], [118, 138], [148, 128]], 10), "#464a62", 2);
      path(spline([[68, 139], [92, 132], [118, 134], [146, 125]], 10), "#e8eaf4");
    });
    blit(strip, 0, 0, E);
    const shard = layer(() => {
      poly([[104, 127], [124, 105], [147, 113], [139, 128]], blue, (x, y) => 0.6 - (x + y - 244) / 90);
      poly([[104, 127], [139, 128], [138, 132], [106, 131]], blue, 0.2);
      line(110, 124, 124, 109, "#e8fcff", 2); line(117, 124, 130, 112, "#a0e4ff");
    });
    blit(shard, 0, 0, "#0c2450");
  });

  function render(t, f) {
    blit(scraps);
    const rock = Math.sin(t * TAU) * 0.055;
    const c = Math.cos(rock), s = Math.sin(rock);
    const moved = (x, y) => [70 + (x - 70) * c - (y - 92) * s, 92 + (x - 70) * s + (y - 92) * c];
    spin(knife, 70, 92, rock, null);
    // 刃の曲線を走る白い光
    const u = Math.min(1, ((t * 1.6) % 1.6));
    if (t < 0.625) {
      for (let i = -13; i <= 13; i++) {
        const a = A0 + (A1 - A0) * u + i * 0.022;
        if (a < A0 + 0.04 || a > A1 - 0.04) continue;
        const k = 1 - Math.abs(i) / 14;
        for (let d = 0; d < 1 + k * 8; d++) {
          const p = moved(CX + Math.cos(a) * (R - 1 - d), CY + Math.sin(a) * (R - 1 - d));
          dot(p[0], p[1], d < 3 ? "#ffffff" : "#e4f4ff");
        }
      }
      const a = A0 + (A1 - A0) * u, p = moved(CX + Math.cos(a) * (R - 3), CY + Math.sin(a) * (R - 3));
      glint(p[0], p[1], 8 * Math.sin(u * Math.PI));
    }
    const tip = moved(CX + Math.cos(A0) * R, CY + Math.sin(A0) * R);
    glint(tip[0], tip[1], 6 * pulse(t, 0.68, 0.3));
    glint(126, 112, 4 * pulse(t, 0.3, 0.25), "#c0f0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stained_lead_knife_hi;
}
]);
