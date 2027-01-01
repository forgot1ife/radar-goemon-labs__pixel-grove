window.pixelBatch("9711-hi",[
function(){
const food_melonpan_crispy_hi = (() => {
  // クッキーメロンパン　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexes = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 色と階調
  function C(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16 | Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8 | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function R(list) {
    const s = list.split(" ").map(h => C("#" + h)), o = [];
    for (let i = 0; i < s.length - 1; i++) o.push(s[i], mix(s[i], s[i + 1], 0.5));
    o.push(s[s.length - 1]);
    return o;
  }
  function tone(r, t, x, y) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 凹凸の質感（左上からの光）
  const bump = (s, k) => (x, y) => (noise(x * s, y * s) - noise((x + 1.3) * s, (y + 1.3) * s)) * k;

  // 基本図形
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function at(x, y) { return g[Math.round(y) * N + Math.round(x)]; }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 丸みのある立体
  // 平らな楕円面
  function face(cx, cy, rx, ry, r, base, tex, grad) {
    const gr = grad === undefined ? 0.13 : grad;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return tone(r, base - gr * (u * 0.7 + v) + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // ふちに面取りのある多角形
  function poly(p, r, base, o) {
    o = o || {};
    const bev = o.bev === undefined ? 3 : o.bev, k = o.k === undefined ? 0.28 : o.k, gr = o.g === undefined ? 0.18 : o.g;
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const sign = area > 0 ? 1 : -1;
    scan(a, b, c, d, (x, y) => {
      let inside = false, best = 1e9, lit = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, L = ex * ex + ey * ey || 1;
        let s = ((x - xj) * ex + (y - yj) * ey) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = x - xj - ex * s, qy = y - yj - ey * s, dist = qx * qx + qy * qy;
        if (dist < best) { best = dist; const len = Math.sqrt(L); lit = sign * (ey * -0.55 - ex * -0.83) / len; }
      }
      if (!inside) return 0;
      let t = base - gr * ((x - (a + c) / 2) / (c - a || 1) * 0.7 + (y - (b + d) / 2) / (d - b || 1));
      const e = Math.sqrt(best);
      if (e < bev) t += k * lit * (1 - e / bev);
      if (o.tex) t += o.tex(x, y);
      return tone(r, t, x, y);
    });
  }
  // 太さのある曲がった棒
  // ふちが不規則な塊
  function blob(cx, cy, rx, ry, wob, seed, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) * (1 + wob * 1.3) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const th = Math.atan2(v, u);
      const f = 1 + wob * (0.55 * Math.sin(3 * th + seed) + 0.4 * Math.sin(5 * th + seed * 2.3) + 0.3 * Math.sin(9 * th + seed * 4.1));
      u /= f; v /= f;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 回転体（器の外側）。w(s)=半幅, e(s)=手前のふくらみ, fn(u,s,x,y)=色
  const lit = u => 0.52 - 0.3 * u + 0.24 * (Math.sqrt(1 - u * u) - 0.62) + (u > 0.82 ? (u - 0.82) * 0.9 : 0);
  // 皿（側面・ふち・くぼみ）
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a - h, y + b - h, c);
    }
  }
  // 部品（輪郭と落ち影を持つ層）
  function sprite(fn, edge, shadow) {
    const prev = g, keep = [bx0, by0, bx1, by1], buf = new Uint32Array(A);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) idx.push(i);
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (shadow && (buf[i - N * 2 - 1] || buf[i - N * 3 - 2])) sh.push(i);
      }
    }
    g = prev; [bx0, by0, bx1, by1] = keep;
    return { buf, idx: Int32Array.from(idx), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge === 0 ? 0 : C(edge || "#2b1426") };
  }
  function shade(c) {
    return (0xff000000 | ((c >> 16 & 255) * 0.76) << 16 | ((c >> 8 & 255) * 0.66) << 8 | ((c & 255) * 0.72)) >>> 0;
  }
  function blit(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, sh = s.sh, ol = s.ol, buf = s.buf;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d; if (g[j]) g[j] = shade(g[j]); }
    if (s.line) for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = s.line; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = buf[idx[i]];
    if (idx.length) {
      for (let i = 0; i < idx.length; i += 7) {
        const j = idx[i] + d, x = j % N, y = (j / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
      const first = idx[0] + d, last = idx[idx.length - 1] + d;
      by0 = Math.min(by0, (first / N) | 0); by1 = Math.max(by1, (last / N) | 0);
      bx0 = Math.max(1, bx0 - 6); bx1 = Math.min(N - 2, bx1 + 6);
    }
  }
  function part(fn, edge, shadow) { blit(sprite(fn, edge, shadow)); }
  // 斜めに流れる照り返し
  function shine(s, pos, w, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), white = C("#fffbe6");
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + d, x = j % N, y = (j / N) | 0, k = x + y * 0.6 - pos;
      if (k < 0 || k >= w || g[j] !== s.buf[s.idx[i]]) continue;
      const c = g[j];
      if ((c & 255) * 0.3 + (c >> 8 & 255) * 0.6 + (c >> 16 & 255) * 0.1 < 48) continue;
      g[j] = mix(c, white, k > w * 0.3 && k < w * 0.7 ? 0.55 : 0.28);
    }
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? (0xff000000 | (30 + (n >> 16 & 255) * 0.2) << 16 | (10 + (n >> 8 & 255) * 0.15) << 8 | (26 + (n & 255) * 0.22)) >>> 0 : 0;
        }
        out[i] = c;
      }
    }
  }
  function set(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 湯気（輪郭の後に重ねる。物の上は市松で透ける）
  // 十字のきらめき
  function star(x, y, f, when, col, size) {
    const t = (f - when + 48) % 48;
    if (t >= 10) return;
    const r = Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (size || 1));
    const white = C("#ffffff"), tip = C(col || "#ffd43c"), rim = C("#b97a1c");
    const pts = [[0, 0, white], [1, 1, tip], [-1, -1, tip], [1, -1, tip], [-1, 1, tip]];
    for (let n = 1; n <= r; n++) {
      const c = n > r * 0.55 ? tip : white;
      pts.push([n, 0, c], [-n, 0, c], [0, n, c], [0, -n, c]);
    }
    for (const [a, b] of pts) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + a + i, py = y + b + j;
      if (!out[py * N + px]) set(px, py, rim);
    }
    for (const [a, b, c] of pts) set(x + a, y + b, c);
  }

  const CRUST = R("6c2c00 924400 b86204 d8840c eea418 fcc02c ffd850 ffe880 fff6b8");
  const DOUGH = R("7a4410 9c621c bc8430 d8a648 ecc468 f8dc90 fff0bc");
  const PAPER = R("8c88ac b4b0cc d8d6e8 efeef8 ffffff");

  // ドーム上の斜め格子。戻り値は明るさの増減
  function grid(nx, ny, nz, x, y) {
    const ca = Math.cos(0.72), sa = Math.sin(0.72);
    const a = Math.atan2(nx, nz + 0.12), b = Math.asin(Math.max(-1, Math.min(1, ny * 0.92 + 0.14)));
    const wob = (noise(x * 0.16, y * 0.16) - 0.5) * 0.1;
    const p = (a * ca + b * sa) / 0.31 + wob, q = (b * ca - a * sa) / 0.31 + wob;
    const fp = p - Math.floor(p), fq = q - Math.floor(q);
    const edge = Math.min(fp, 1 - fp, fq, 1 - fq);
    if (edge < 0.075) return -0.3;
    if (fp < 0.2 || fq < 0.2) return 0.16;
    if (fp > 0.82 || fq > 0.82) return -0.1;
    return 0.04 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14;
  }

  function build() {
    const bun = sprite(() => {
      // パン生地の底
      part(() => {
        blob(82, 114, 65, 30, 0.012, 2, DOUGH, bump(0.3, 0.35), 0, 0.5);
        for (let i = 0; i < 34; i++) {
          const x = 30 + hash(i, 7) * 104, y = 122 + hash(i, 9) * 18;
          if (at(x, y)) { put(x, y, DOUGH[3]); put(x + 1, y, DOUGH[10]); }
        }
      }, "#4a2000", true);
      // クッキー生地
      part(() => {
        scan(14, 30, 150, 138, (x, y) => {
          const u = (x - 82) / 67, v = (y - 99) / (y < 99 ? 64 : 32);
          const wav = 1 + 0.008 * Math.sin(Math.atan2(v, u) * 17);
          const d = (u * u + v * v) / (wav * wav);
          if (d > 1) return 0;
          const nx = u, ny = y < 99 ? v * 0.96 : v * 0.62, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          let t = 0.55 - nx * 0.24 - ny * 0.3 + (nz - 0.6) * 0.2;
          t += grid(nx, ny, nz, x, y) + bump(0.55, 0.3)(x, y);
          if (d > 0.82 && v > 0.25) t -= 0.12;
          const h = -0.42 * nx - 0.54 * ny + 0.72 * nz;
          if (h > 0.95) t += (h - 0.95) * 3;
          return tone(CRUST, t, x, y);
        });
      }, "#5a2200", true);
      // ザラメ
      for (let i = 0; i < 120; i++) {
        const x = 24 + hash(i, 13) * 116, y = 38 + hash(i, 17) * 84;
        if (!at(x, y) || !at(x + 3, y + 3) || !at(x - 3, y - 3) || y > 120) continue;
        if (i % 4 === 0) {
          put(x, y, C("#ffffff")); put(x + 1, y, C("#fff6c8")); put(x, y + 1, C("#fff6c8"));
          put(x + 1, y + 1, C("#d8c890")); put(x, y + 2, CRUST[4]); put(x + 1, y + 2, CRUST[4]);
        } else { put(x, y, C("#fffbe0")); put(x, y + 1, CRUST[5]); }
      }
    }, "#2e1000");
    const paper = sprite(() => {
      part(() => {
        poly([[12, 131], [44, 122], [128, 121], [153, 133], [122, 148], [40, 149]], PAPER, 0.74, { bev: 3 });
        line(42, 146, 120, 145, PAPER[3], 1);
        line(17, 131, 46, 124, PAPER[8], 1);
        line(128, 123, 149, 133, PAPER[4], 1);
      }, "#4c4478");
      // 落ち影
      face(82, 139, 56, 6.5, PAPER, 0.28, null, 0.08);
      for (const [x, y] of [[24, 135], [31, 142], [138, 138], [128, 144], [141, 130]]) { put(x, y, CRUST[11]); put(x + 1, y, CRUST[9]); put(x, y + 1, CRUST[5]); }
    }, "#1a0c18");
    return { bun, paper };
  }

  // ふっくら弾む（下端を固定して伸び縮み）
  function bounce(s, sx, sy) {
    const base = 141, cx = 82, ol = C("#2e1000");
    for (let y = Math.floor(base - 108 * sy); y <= base; y++) {
      const v = Math.round(base - (base - y) / sy);
      if (v < 2 || v > N - 3) continue;
      for (let x = 8; x < N - 8; x++) {
        const u = Math.round(cx + (x - cx) / sx);
        if (u < 2 || u > N - 3) continue;
        const c = s.buf[v * N + u];
        if (c) g[y * N + x] = c;
        else if (g[y * N + x] && (s.buf[v * N + u - 1] || s.buf[v * N + u + 1] || s.buf[v * N + u - N] || s.buf[v * N + u + N])) g[y * N + x] = ol;
      }
    }
  }
  const SQ = [0, -2, -3, -2, 0, 2, 3, 4, 3, 2, 1, 0, -1, -1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0];
  function draw(S, f) {
    blit(S.paper);
    const k = SQ[f % 24] * 0.011;
    bounce(S.bun, 1 - k * 0.7, 1 + k);
    shine({ idx: S.bun.idx.filter(i => (i / N | 0) < 118), buf: fb }, 30 + f * 6, 7);
  }
  function fx(f) {
    const lift = y => Math.round(141 - (141 - y) * (1 + SQ[f % 24] * 0.011));
    star(56, lift(56), f, 2, "#ffd43c", 1.2);
    star(104, lift(64), f, 11, "#ffd43c");
    star(76, lift(90), f, 19, "#ffd43c", 0.9);
    star(120, lift(94), f, 28, "#ffd43c", 0.9);
    star(40, lift(86), f, 35, "#ffd43c", 0.8);
    star(90, lift(48), f, 42, "#ffd43c", 0.9);
    [[18, 56, 0], [146, 60, 16], [132, 36, 32]].forEach(([x, y, o]) => {
      const t = (f + o) % 48;
      if (t > 28) return;
      const yy = y - (t >> 2);
      set(x, yy, C("#ffd43c")); set(x + 1, yy, C("#fff6b0")); set(x, yy + 1, C("#e89420")); set(x + 1, yy + 1, C("#ffd43c"));
    });
  }

  let S = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!S) S = build();
    g = fb;
    fb.fill(0);
    draw(S, f);
    finish();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_melonpan_crispy_hi;
},
function(){
const food_cream_puff_big_hi = (() => {
  // カスタードシュー　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexes = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 色と階調
  function C(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16 | Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8 | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function R(list) {
    const s = list.split(" ").map(h => C("#" + h)), o = [];
    for (let i = 0; i < s.length - 1; i++) o.push(s[i], mix(s[i], s[i + 1], 0.5));
    o.push(s[s.length - 1]);
    return o;
  }
  function tone(r, t, x, y) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 凹凸の質感（左上からの光）
  const bump = (s, k) => (x, y) => (noise(x * s, y * s) - noise((x + 1.3) * s, (y + 1.3) * s)) * k;

  // 基本図形
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function at(x, y) { return g[Math.round(y) * N + Math.round(x)]; }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 丸みのある立体
  function ball(cx, cy, rx, ry, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 平らな楕円面
  function face(cx, cy, rx, ry, r, base, tex, grad) {
    const gr = grad === undefined ? 0.13 : grad;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return tone(r, base - gr * (u * 0.7 + v) + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // ふちに面取りのある多角形
  // 太さのある曲がった棒
  function tube(p, rad, r, tex, gloss) {
    const seg = [];
    let a = 999, b = 999, c = -999, d = -999, len = 0;
    for (let i = 0; i < p.length - 1; i++) {
      const r0 = Array.isArray(rad) ? rad[i] : rad, r1 = Array.isArray(rad) ? rad[i + 1] : rad;
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], L = Math.hypot(dx, dy) || 1;
      seg.push([p[i][0], p[i][1], dx, dy, r0, r1, len, L]);
      len += L;
      const m = Math.max(r0, r1) + 1;
      a = Math.min(a, p[i][0] - m, p[i + 1][0] - m); c = Math.max(c, p[i][0] + m, p[i + 1][0] + m);
      b = Math.min(b, p[i][1] - m, p[i + 1][1] - m); d = Math.max(d, p[i][1] + m, p[i + 1][1] + m);
    }
    scan(a, b, c, d, (x, y) => {
      let best = 1, nx = 0, ny = 0, at = 0;
      let hit = false;
      for (const s of seg) {
        let q = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[7] * s[7]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = x - s[0] - q * s[2], ey = y - s[1] - q * s[3], w = s[4] + (s[5] - s[4]) * q + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w);
        if (dd <= best) { best = dd; nx = ex / w; ny = ey / w; at = s[6] + q * s[7]; hit = true; }
      }
      if (!hit) return 0;
      const nz = Math.sqrt(1 - best);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (best > 0.65 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y, at);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // ふちが不規則な塊
  function blob(cx, cy, rx, ry, wob, seed, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) * (1 + wob * 1.3) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const th = Math.atan2(v, u);
      const f = 1 + wob * (0.55 * Math.sin(3 * th + seed) + 0.4 * Math.sin(5 * th + seed * 2.3) + 0.3 * Math.sin(9 * th + seed * 4.1));
      u /= f; v /= f;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 回転体（器の外側）。w(s)=半幅, e(s)=手前のふくらみ, fn(u,s,x,y)=色
  function vessel(cx, top, bot, w, e, fn) {
    const H = bot - top;
    for (let x = Math.floor(cx - 80); x <= cx + 80; x++) {
      for (let s = 0; s <= 1; s += 0.5 / H) {
        const u = (x - cx) / w(s);
        if (u < -1 || u > 1) continue;
        const y = Math.round(top + s * H + e(s) * Math.sqrt(1 - u * u));
        put(x, y, fn(u, s, x, y));
      }
    }
  }
  const lit = u => 0.52 - 0.3 * u + 0.24 * (Math.sqrt(1 - u * u) - 0.62) + (u > 0.82 ? (u - 0.82) * 0.9 : 0);
  // 皿（側面・ふち・くぼみ）
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a - h, y + b - h, c);
    }
  }
  function curve(p, c, w) {
    let px = p[0][0], py = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3));
        line(px, py, q[0], q[1], c, w);
        px = q[0]; py = q[1];
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(x, y, x, y, c, w);
    }
  }
  function dot(x, y, rx, ry, c) {
    scan(x - rx, y - ry, x + rx, y + ry, (i, j) => {
      const u = (i - x) / (rx + 0.3), v = (j - y) / (ry + 0.3);
      return u * u + v * v <= 1 ? c : 0;
    });
  }
  // とがった葉（中央の筋つき）
  // 部品（輪郭と落ち影を持つ層）
  function sprite(fn, edge, shadow) {
    const prev = g, keep = [bx0, by0, bx1, by1], buf = new Uint32Array(A);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) idx.push(i);
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (shadow && (buf[i - N * 2 - 1] || buf[i - N * 3 - 2])) sh.push(i);
      }
    }
    g = prev; [bx0, by0, bx1, by1] = keep;
    return { buf, idx: Int32Array.from(idx), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge === 0 ? 0 : C(edge || "#2b1426") };
  }
  function shade(c) {
    return (0xff000000 | ((c >> 16 & 255) * 0.76) << 16 | ((c >> 8 & 255) * 0.66) << 8 | ((c & 255) * 0.72)) >>> 0;
  }
  function blit(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, sh = s.sh, ol = s.ol, buf = s.buf;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d; if (g[j]) g[j] = shade(g[j]); }
    if (s.line) for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = s.line; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = buf[idx[i]];
    if (idx.length) {
      for (let i = 0; i < idx.length; i += 7) {
        const j = idx[i] + d, x = j % N, y = (j / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
      const first = idx[0] + d, last = idx[idx.length - 1] + d;
      by0 = Math.min(by0, (first / N) | 0); by1 = Math.max(by1, (last / N) | 0);
      bx0 = Math.max(1, bx0 - 6); bx1 = Math.min(N - 2, bx1 + 6);
    }
  }
  function part(fn, edge, shadow) { blit(sprite(fn, edge, shadow)); }
  // 斜めに流れる照り返し
  function shine(s, pos, w, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), white = C("#fffbe6");
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + d, x = j % N, y = (j / N) | 0, k = x + y * 0.6 - pos;
      if (k < 0 || k >= w || g[j] !== s.buf[s.idx[i]]) continue;
      const c = g[j];
      if ((c & 255) * 0.3 + (c >> 8 & 255) * 0.6 + (c >> 16 & 255) * 0.1 < 48) continue;
      g[j] = mix(c, white, k > w * 0.3 && k < w * 0.7 ? 0.55 : 0.28);
    }
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? (0xff000000 | (30 + (n >> 16 & 255) * 0.2) << 16 | (10 + (n >> 8 & 255) * 0.15) << 8 | (26 + (n & 255) * 0.22)) >>> 0 : 0;
        }
        out[i] = c;
      }
    }
  }
  function set(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 湯気（輪郭の後に重ねる。物の上は市松で透ける）
  // 十字のきらめき
  function star(x, y, f, when, col, size) {
    const t = (f - when + 48) % 48;
    if (t >= 10) return;
    const r = Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (size || 1));
    const white = C("#ffffff"), tip = C(col || "#ffd43c"), rim = C("#b97a1c");
    const pts = [[0, 0, white], [1, 1, tip], [-1, -1, tip], [1, -1, tip], [-1, 1, tip]];
    for (let n = 1; n <= r; n++) {
      const c = n > r * 0.55 ? tip : white;
      pts.push([n, 0, c], [-n, 0, c], [0, n, c], [0, -n, c]);
    }
    for (const [a, b] of pts) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + a + i, py = y + b + j;
      if (!out[py * N + px]) set(px, py, rim);
    }
    for (const [a, b, c] of pts) set(x + a, y + b, c);
  }

  const CHOUX = R("4a1a00 6e2c02 943e04 b65a0a d27a14 e89a24 f8ba40 ffd668 ffeca0");
  const CUSTARD = R("a86800 cc8c04 eab010 fccc2c ffe050 ffee84 fff8bc");
  const PAPER = R("8c88ac b4b0cc d8d6e8 efeef8 ffffff");

  const rough = (x, y) => bump(0.2, 0.75)(x, y) + bump(0.6, 0.3)(x, y);

  // ひび割れ
  function crack(p) {
    curve(p, CHOUX[2], 2);
    curve(p.map(([a, b]) => [a, b + 2]), CHOUX[13], 1);
    curve(p.map(([a, b]) => [a + 1, b]), CHOUX[9], 1);
  }
  function sugar(n, x0, y0, w, h, seed) {
    for (let i = 0; i < n; i++) {
      const x = x0 + hash(i, seed) * w, y = y0 + Math.pow(hash(seed, i), 1.6) * h;
      if (!at(x, y)) continue;
      put(x, y, C(i % 3 ? "#fffdf4" : "#ffffff"));
      if (i % 4 === 0) put(x + 1, y, C("#f4ecd8"));
    }
  }

  function build() {
    const doily = sprite(() => {
      part(() => {
        for (let i = 0; i < 34; i++) {
          const a = i * TAU / 34;
          ball(82 + Math.cos(a) * 66, 130 + Math.sin(a) * 18, 5.6, 3.8, PAPER, () => 0.2);
        }
        face(82, 130, 66, 18.5, PAPER, 0.82, null, 0.1);
      }, "#4c4478");
      for (let i = 0; i < 34; i++) {
        const a = i * TAU / 34, x = 82 + Math.cos(a) * 65, y = 130 + Math.sin(a) * 17.6;
        dot(x, y, 1.2, 0.8, PAPER[1]);
        put(82 + Math.cos(a + 0.09) * 58, 130 + Math.sin(a + 0.09) * 14.8, PAPER[1]);
      }
      arc(82, 130, 61, 15.8, 0, TAU, PAPER[2], 1);
      face(82, 132, 54, 11, PAPER, 0.3, null, 0.05);
    }, "#1a0c18");
    const bottom = sprite(() => {
      part(() => {
        vessel(82, 104, 120, s => 57 - s * s * s * 17, s => 17 - s * 4, (u, s, x, y) => tone(CHOUX, lit(u) + 0.02 - s * 0.2 + rough(x, y), x, y));
        face(82, 105, 56, 16, CHOUX, 0.36, rough);
        for (const [x, y, rx] of [[34, 117, 9], [55, 126, 10], [86, 129, 11], [113, 124, 9], [131, 115, 7]]) ball(x, y, rx, 6, CHOUX, rough);
        crack([[42, 122], [52, 119], [58, 122]]);
        crack([[96, 124], [104, 127], [114, 119]]);
        crack([[70, 130], [76, 125], [84, 127]]);
      }, "#2e0e00", true);
    }, "#1a0c18", true);
    const cream = sprite(() => {
      part(() => {
        blob(82, 101, 59, 14, 0.04, 2.1, CUSTARD, (x, y) => (noise(x * 0.12, y * 0.2) - 0.5) * 0.18, 0, 0.8);
        for (const [x, y, rx, ry] of [[35, 102, 14, 10], [55, 106, 17, 11], [82, 108, 19, 11], [109, 105, 17, 11], [130, 100, 12, 9]]) {
          ball(x, y, rx, ry, CUSTARD, (i, j) => (noise(i * 0.14, j * 0.2) - 0.5) * 0.14 - 0.02, 0, 1.1);
        }
        tube([[62, 110], [60, 118], [61, 122]], [5, 3.2, 3.8], CUSTARD, null, 1);
        curve([[24, 103], [32, 97], [42, 100]], CUSTARD[11], 2);
        curve([[68, 105], [80, 99], [94, 103]], CUSTARD[11], 2);
        curve([[102, 102], [110, 97], [119, 100]], CUSTARD[11], 2);
        curve([[46, 113], [58, 114], [68, 110]], CUSTARD[3], 1);
        curve([[94, 112], [108, 114], [122, 108]], CUSTARD[3], 1);
        // バニラビーンズ
        for (let i = 0; i < 110; i++) {
          const x = 26 + hash(i, 21) * 112, y = 94 + hash(i, 23) * 24;
          if (at(x, y)) { put(x, y, C(i % 3 ? "#5a3408" : "#8a5a14")); if (i % 7 === 0) put(x + 1, y, C("#3a2004")); }
        }
      }, "#6a3c00", true);
    }, "#3a1a00", true);
    const top = sprite(() => {
      part(() => {
        blob(82, 66, 57, 31, 0.035, 5.2, CHOUX, (x, y) => rough(x, y) - 0.02);
        for (const [x, y, rx, ry, s] of [[49, 72, 22, 17, 1], [113, 73, 23, 17, 4], [64, 53, 24, 18, 7], [101, 52, 22, 18, 2], [82, 68, 27, 18, 9], [83, 42, 21, 14, 3]]) {
          part(() => blob(x, y, rx, ry, 0.05, s, CHOUX, (i, j) => rough(i, j) + 0.03), "#8a3c04", true);
        }
        blob(82, 86, 54, 10, 0.06, 1.2, CHOUX, (x, y) => rough(x, y) - 0.14);
        crack([[36, 76], [47, 66], [55, 68], [62, 62]]);
        crack([[70, 49], [80, 56], [91, 53], [98, 60]]);
        crack([[96, 82], [106, 74], [118, 78], [128, 72]]);
        crack([[62, 82], [72, 78], [82, 84]]);
      }, "#2e0e00", true);
      sugar(190, 36, 30, 94, 38, 31);
      for (const [x, y] of [[58, 45], [86, 36], [104, 46], [72, 62], [45, 62]]) { dot(x, y, 2, 1, C("#fffbe8")); put(x + 3, y + 1, C("#fff0c8")); }
    }, "#1a0c18", true);
    return { doily, bottom, cream, top };
  }

  const PURU = [0, 0, 1, 2, 2, 1, 0, -1, -1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  function draw(S, f) {
    blit(S.doily);
    blit(S.bottom);
    const j = PURU[f % 24];
    blit(S.cream, 0, j);
    shine(S.cream, 20 + f * 5.8, 9, 0, j);
    blit(S.top, 0, PURU[(f + 22) % 24] * 2);
  }
  function fx(f) {
    star(46, 100, f, 4, "#ffd43c");
    star(101, 45, f, 14, "#ffd43c", 1.1);
    star(118, 104, f, 24, "#ffe98a", 0.9);
    star(74, 108, f, 33, "#ffd43c");
    star(22, 58, f, 40, "#ffd43c", 0.9);
    star(145, 80, f, 9, "#ffd43c", 0.8);
  }

  let S = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!S) S = build();
    g = fb;
    fb.fill(0);
    draw(S, f);
    finish();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_cream_puff_big_hi;
},
function(){
const food_strawberry_short_hi = (() => {
  // 苺のホールケーキ　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexes = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 色と階調
  function C(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16 | Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8 | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function R(list) {
    const s = list.split(" ").map(h => C("#" + h)), o = [];
    for (let i = 0; i < s.length - 1; i++) o.push(s[i], mix(s[i], s[i + 1], 0.5));
    o.push(s[s.length - 1]);
    return o;
  }
  function tone(r, t, x, y) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 凹凸の質感（左上からの光）
  // 基本図形
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function at(x, y) { return g[Math.round(y) * N + Math.round(x)]; }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 丸みのある立体
  function ball(cx, cy, rx, ry, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 平らな楕円面
  function face(cx, cy, rx, ry, r, base, tex, grad) {
    const gr = grad === undefined ? 0.13 : grad;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return tone(r, base - gr * (u * 0.7 + v) + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // ふちに面取りのある多角形
  // 太さのある曲がった棒
  function tube(p, rad, r, tex, gloss) {
    const seg = [];
    let a = 999, b = 999, c = -999, d = -999, len = 0;
    for (let i = 0; i < p.length - 1; i++) {
      const r0 = Array.isArray(rad) ? rad[i] : rad, r1 = Array.isArray(rad) ? rad[i + 1] : rad;
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], L = Math.hypot(dx, dy) || 1;
      seg.push([p[i][0], p[i][1], dx, dy, r0, r1, len, L]);
      len += L;
      const m = Math.max(r0, r1) + 1;
      a = Math.min(a, p[i][0] - m, p[i + 1][0] - m); c = Math.max(c, p[i][0] + m, p[i + 1][0] + m);
      b = Math.min(b, p[i][1] - m, p[i + 1][1] - m); d = Math.max(d, p[i][1] + m, p[i + 1][1] + m);
    }
    scan(a, b, c, d, (x, y) => {
      let best = 1, nx = 0, ny = 0, at = 0;
      let hit = false;
      for (const s of seg) {
        let q = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[7] * s[7]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = x - s[0] - q * s[2], ey = y - s[1] - q * s[3], w = s[4] + (s[5] - s[4]) * q + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w);
        if (dd <= best) { best = dd; nx = ex / w; ny = ey / w; at = s[6] + q * s[7]; hit = true; }
      }
      if (!hit) return 0;
      const nz = Math.sqrt(1 - best);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (best > 0.65 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y, at);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // ふちが不規則な塊
  // 回転体（器の外側）。w(s)=半幅, e(s)=手前のふくらみ, fn(u,s,x,y)=色
  function vessel(cx, top, bot, w, e, fn) {
    const H = bot - top;
    for (let x = Math.floor(cx - 80); x <= cx + 80; x++) {
      for (let s = 0; s <= 1; s += 0.5 / H) {
        const u = (x - cx) / w(s);
        if (u < -1 || u > 1) continue;
        const y = Math.round(top + s * H + e(s) * Math.sqrt(1 - u * u));
        put(x, y, fn(u, s, x, y));
      }
    }
  }
  const lit = u => 0.52 - 0.3 * u + 0.24 * (Math.sqrt(1 - u * u) - 0.62) + (u > 0.82 ? (u - 0.82) * 0.9 : 0);
  // 皿（側面・ふち・くぼみ）
  function plate(cx, cy, rx, ry, depth, r, lip, wellT) {
    for (let k = depth; k >= 1; k--) face(cx, cy + k, rx - (k === depth ? 5 : k > depth - 3 ? 2 : 0), ry - (k === depth ? 2 : 0), r, 0.18 + (depth - k) * 0.035, null, 0.1);
    face(cx, cy, rx, ry, r, 0.8, null, 0.14);
    const ix = rx - lip, iy = ry - lip * 0.7;
    scan(cx - ix, cy - iy, cx + ix, cy + iy + 1, (x, y) => {
      const u = (x - cx) / ix, v = (y - cy - 1) / iy, d = u * u + v * v;
      if (d > 1) return 0;
      return tone(r, (wellT === undefined ? 0.7 : wellT) + 0.3 * d * d * (u * 0.5 + v * 0.8) - (d > 0.9 && v < 0 ? 0.12 : 0), x, y);
    });
    arc(cx, cy, rx - 2, ry - 1.5, Math.PI * 1.02, Math.PI * 1.42, r[r.length - 1], 1);
    arc(cx, cy, rx - 2, ry - 1.5, Math.PI * 0.18, Math.PI * 0.42, r[r.length - 1], 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a - h, y + b - h, c);
    }
  }
  function curve(p, c, w) {
    let px = p[0][0], py = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3));
        line(px, py, q[0], q[1], c, w);
        px = q[0]; py = q[1];
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(x, y, x, y, c, w);
    }
  }
  function dot(x, y, rx, ry, c) {
    scan(x - rx, y - ry, x + rx, y + ry, (i, j) => {
      const u = (i - x) / (rx + 0.3), v = (j - y) / (ry + 0.3);
      return u * u + v * v <= 1 ? c : 0;
    });
  }
  // とがった葉（中央の筋つき）
  function leaf(x, y, len, wid, ang, r, serr) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    scan(x - len, y - len, x + len, y + len, (i, j) => {
      const a = ((i - x) * ca + (j - y) * sa) / len, b = (j - y) * ca - (i - x) * sa;
      if (a < 0 || a > 1) return 0;
      const half = wid * Math.sin(Math.PI * Math.pow(a, 0.75)) * (serr ? 0.82 + 0.3 * Math.abs(Math.sin(a * 17)) : 1) + 0.3;
      if (Math.abs(b) > half) return 0;
      const side = b / half;
      let t = 0.55 - side * (ca > 0 ? 0.24 : -0.24) + a * 0.14;
      if (Math.abs(b) < 0.6 && a < 0.82) t += 0.3;
      else if (Math.abs(((a * len - Math.abs(b) * 0.9) % 5 + 5) % 5) < 1 && Math.abs(side) < 0.75) t += 0.14;
      return tone(r, t, i, j);
    });
  }

  // 部品（輪郭と落ち影を持つ層）
  function sprite(fn, edge, shadow) {
    const prev = g, keep = [bx0, by0, bx1, by1], buf = new Uint32Array(A);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) idx.push(i);
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (shadow && (buf[i - N * 2 - 1] || buf[i - N * 3 - 2])) sh.push(i);
      }
    }
    g = prev; [bx0, by0, bx1, by1] = keep;
    return { buf, idx: Int32Array.from(idx), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge === 0 ? 0 : C(edge || "#2b1426") };
  }
  function shade(c) {
    return (0xff000000 | ((c >> 16 & 255) * 0.76) << 16 | ((c >> 8 & 255) * 0.66) << 8 | ((c & 255) * 0.72)) >>> 0;
  }
  function blit(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, sh = s.sh, ol = s.ol, buf = s.buf;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d; if (g[j]) g[j] = shade(g[j]); }
    if (s.line) for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = s.line; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = buf[idx[i]];
    if (idx.length) {
      for (let i = 0; i < idx.length; i += 7) {
        const j = idx[i] + d, x = j % N, y = (j / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
      const first = idx[0] + d, last = idx[idx.length - 1] + d;
      by0 = Math.min(by0, (first / N) | 0); by1 = Math.max(by1, (last / N) | 0);
      bx0 = Math.max(1, bx0 - 6); bx1 = Math.min(N - 2, bx1 + 6);
    }
  }
  function part(fn, edge, shadow) { blit(sprite(fn, edge, shadow)); }
  // 斜めに流れる照り返し
  function shine(s, pos, w, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), white = C("#fffbe6");
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + d, x = j % N, y = (j / N) | 0, k = x + y * 0.6 - pos;
      if (k < 0 || k >= w || g[j] !== s.buf[s.idx[i]]) continue;
      const c = g[j];
      if ((c & 255) * 0.3 + (c >> 8 & 255) * 0.6 + (c >> 16 & 255) * 0.1 < 48) continue;
      g[j] = mix(c, white, k > w * 0.3 && k < w * 0.7 ? 0.55 : 0.28);
    }
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? (0xff000000 | (30 + (n >> 16 & 255) * 0.2) << 16 | (10 + (n >> 8 & 255) * 0.15) << 8 | (26 + (n & 255) * 0.22)) >>> 0 : 0;
        }
        out[i] = c;
      }
    }
  }
  function set(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 湯気（輪郭の後に重ねる。物の上は市松で透ける）
  // 十字のきらめき
  function star(x, y, f, when, col, size) {
    const t = (f - when + 48) % 48;
    if (t >= 10) return;
    const r = Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (size || 1));
    const white = C("#ffffff"), tip = C(col || "#ffd43c"), rim = C("#b97a1c");
    const pts = [[0, 0, white], [1, 1, tip], [-1, -1, tip], [1, -1, tip], [-1, 1, tip]];
    for (let n = 1; n <= r; n++) {
      const c = n > r * 0.55 ? tip : white;
      pts.push([n, 0, c], [-n, 0, c], [0, n, c], [0, -n, c]);
    }
    for (const [a, b] of pts) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + a + i, py = y + b + j;
      if (!out[py * N + px]) set(px, py, rim);
    }
    for (const [a, b, c] of pts) set(x + a, y + b, c);
  }

  const CREAM = R("908ab4 b4b0d0 d4d0e8 ebe8f6 fbf9ff ffffff");
  const PINK = R("a02c5c cc4a7c ec729c fc9cbc ffc4d8");
  const BERRY = R("4c0208 7c0610 b00c18 da1c20 f43828 ff6040 ff9470");
  const LEAF = R("0c3614 18581c 2c7c24 4ca42c 7ccc3c b4ec68");
  const SILVER = R("5c5a7c 807ea0 a8a6c4 cccbe0 ebeaf6 ffffff");

  function berry(x, y, s) {
    part(() => {
      scan(x - 14 * s, y - 16 * s, x + 14 * s, y + 13 * s, (i, j) => {
        const v = (j - y) / (12.5 * s);
        const half = v < -0.45 ? 10.5 * s * Math.sqrt(Math.max(0, 1 - Math.pow((v + 0.45) / 0.62, 2))) : 10.5 * s * Math.sqrt(Math.max(0, 1 - Math.pow((v + 0.45) / 1.45, 2))) * (v > 0.55 ? 1 - (v - 0.55) * 0.5 : 1);
        const u = (i - x) / (half + 0.4);
        if (v < -1.07 || v > 1 || Math.abs(u) > 1) return 0;
        let t = 0.56 - u * 0.28 - v * 0.18 - u * u * 0.14;
        if (u < -0.2 && u > -0.62 && v > -0.75 && v < -0.15) t += 0.2;
        return tone(BERRY, t, i, j);
      });
      // 種
      for (let r = 0; r < 4; r++) {
        for (let k = -2; k <= 2; k++) {
          const px = x + (k * 4.6 + (r & 1) * 2.3) * s, py = y + (-4.5 + r * 4.4) * s;
          if (at(px, py) && at(px + 2, py + 2) && at(px - 2, py)) { put(px, py, C("#ffd454")); put(px, py + 1, BERRY[1]); put(px + 1, py, BERRY[9]); }
        }
      }
      put(x - 4 * s, y - 6 * s, C("#ffffff")); put(x - 4 * s + 1, y - 6 * s, C("#ffd8d0")); put(x - 4 * s, y - 6 * s + 1, C("#ffd8d0"));
    }, "#2a0006", true);
    part(() => {
      for (const a of [3.02, 3.9, 4.75, 5.6, 0.12]) leaf(x, y - 11.5 * s, 8.5 * s, 2.6 * s, a, LEAF);
      line(x, y - 12 * s, x + 1, y - 16 * s, LEAF[6], 2);
    }, "#062408", true);
  }
  function swirl(x, y, r) {
    part(() => {
      ball(x, y, r, r * 0.72, CREAM, () => 0.1);
      ball(x, y - r * 0.42, r * 0.66, r * 0.5, CREAM, () => 0.14);
      ball(x + 0.5, y - r * 0.82, r * 0.34, r * 0.34, CREAM, () => 0.18);
      curve([[x - r * 0.7, y], [x - r * 0.1, y - r * 0.3], [x + r * 0.55, y - r * 0.15]], CREAM[3], 1);
    }, "#6a5c94", true);
  }

  function build() {
    const base = sprite(() => {
      // ケーキ皿
      part(() => plate(82, 122, 70, 26, 6, SILVER, 8, 0.66), "#242040");
      arc(82, 122, 66, 23, 0, TAU, SILVER[9], 1);
      for (let i = 0; i < 26; i++) { const a = i * TAU / 26; dot(82 + Math.cos(a) * 63.5, 122 + Math.sin(a) * 22, 1, 0.7, SILVER[2]); }
      // 本体
      part(() => {
        vessel(82, 79, 114, () => 58, () => 21, (u, s, x, y) => {
          const t = lit(u) + 0.3 - s * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.07;
          if (s > 0.46 && s < 0.66) return tone(PINK, lit(u) + 0.24, x, y);
          if ((s > 0.42 && s <= 0.46) || (s >= 0.66 && s < 0.7)) return tone(CREAM, t + 0.2, x, y);
          return tone(CREAM, t, x, y);
        });
        // リボンの水玉
        for (let i = -6; i <= 6; i++) {
          const a = i * 0.23, x = 82 + Math.sin(a) * 57, y = 79 + 35 * 0.56 + Math.cos(a) * 21;
          dot(x, y, 1.6 * Math.cos(a) + 0.2, 1.4, CREAM[9]);
        }
        // 垂れるクリーム
        for (let i = -8; i <= 8; i++) {
          const a = i * 0.185, x = 82 + Math.sin(a) * 57, y = 79 + Math.cos(a) * 21;
          const len = 3 + hash(i, 3) * 7;
          tube([[x, y - 1], [x, y + len]], [3.4 * Math.cos(a) + 0.6, 2.4 * Math.cos(a) + 0.6], CREAM, () => 0.12);
        }
        face(82, 79, 58, 21, CREAM, 0.84, (x, y) => (noise(x * 0.14, y * 0.3) - 0.5) * 0.1, 0.14);
        arc(82, 79, 50, 16.5, 0, TAU, CREAM[5], 1);
      }, "#4c4078", true);
      // 下の縁取り
      for (let i = -9; i <= 9; i++) {
        const a = i * 0.167;
        swirl(82 + Math.sin(a) * 57, 114 + Math.cos(a) * 21, 3.4 + Math.cos(a) * 2.6);
      }
      // 上の飾り絞り
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16 + 4.71;
        const k = i <= 8 ? i : 16 - i;
        const b = 4.71 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * TAU / 16;
        swirl(82 + Math.cos(b) * 50, 80 + Math.sin(b) * 17, 5 + k * 0);
        if (a && k < 0) return;
      }
      // いちごの冠
      berry(82, 59, 0.9);
      berry(58, 64, 0.95);
      berry(106, 64, 0.95);
      berry(43, 76, 1);
      berry(121, 76, 1);
      swirl(82, 79, 10);
      berry(82, 68, 1.05);
      berry(61, 83, 1.05);
      berry(103, 83, 1.05);
      berry(82, 89, 1.1);
      // ミント
      part(() => { leaf(92, 78, 14, 4.6, -0.5, LEAF, true); leaf(72, 79, 13, 4.4, 3.5, LEAF, true); }, "#062408", true);
    }, "#1a0c18");
    const reds = { idx: base.idx.filter(i => { const c = base.buf[i]; return (c & 255) > 150 && (c >> 8 & 255) < 80; }), buf: base.buf };
    return { base, reds };
  }

  function draw(S, f) {
    blit(S.base);
    shine(S.reds, 40 + f * 5.2, 7);
  }
  function fx(f) {
    star(58, 56, f, 2, "#ffd43c");
    star(106, 56, f, 12, "#ffd43c", 0.9);
    star(82, 85, f, 21, "#ffe98a");
    star(122, 70, f, 30, "#ffd43c", 0.9);
    star(34, 105, f, 39, "#cfc4ff");
    // 舞う幸せの光粒
    [[20, 72, 0], [34, 46, 10], [58, 32, 22], [104, 28, 4], [130, 46, 30], [146, 76, 18], [82, 24, 38]].forEach(([x, y, o], i) => {
      const t = (f + o) % 48;
      if (t > 30) return;
      const yy = y - (t >> 2), xx = x + Math.round(Math.sin((f + o) * TAU / 24) * 2);
      const c = C(i % 3 === 0 ? "#ff9cc0" : "#ffd43c"), d = C(i % 3 === 0 ? "#c04078" : "#c8861c");
      set(xx, yy, C("#ffffff"));
      if (t > 4 && t < 26) { set(xx - 1, yy, c); set(xx + 1, yy, c); set(xx, yy - 1, c); set(xx, yy + 1, c); set(xx - 2, yy, d); set(xx + 2, yy, d); set(xx, yy - 2, d); set(xx, yy + 2, d); }
    });
  }

  let S = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!S) S = build();
    g = fb;
    fb.fill(0);
    draw(S, f);
    finish();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_strawberry_short_hi;
},
function(){
const food_pancake_butter_hi = (() => {
  // 二段バターパンケーキ　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexes = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 色と階調
  function C(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16 | Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8 | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function R(list) {
    const s = list.split(" ").map(h => C("#" + h)), o = [];
    for (let i = 0; i < s.length - 1; i++) o.push(s[i], mix(s[i], s[i + 1], 0.5));
    o.push(s[s.length - 1]);
    return o;
  }
  function tone(r, t, x, y) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 凹凸の質感（左上からの光）
  const bump = (s, k) => (x, y) => (noise(x * s, y * s) - noise((x + 1.3) * s, (y + 1.3) * s)) * k;

  // 基本図形
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function at(x, y) { return g[Math.round(y) * N + Math.round(x)]; }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 丸みのある立体
  // 平らな楕円面
  function face(cx, cy, rx, ry, r, base, tex, grad) {
    const gr = grad === undefined ? 0.13 : grad;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return tone(r, base - gr * (u * 0.7 + v) + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // ふちに面取りのある多角形
  function poly(p, r, base, o) {
    o = o || {};
    const bev = o.bev === undefined ? 3 : o.bev, k = o.k === undefined ? 0.28 : o.k, gr = o.g === undefined ? 0.18 : o.g;
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const sign = area > 0 ? 1 : -1;
    scan(a, b, c, d, (x, y) => {
      let inside = false, best = 1e9, lit = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, L = ex * ex + ey * ey || 1;
        let s = ((x - xj) * ex + (y - yj) * ey) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = x - xj - ex * s, qy = y - yj - ey * s, dist = qx * qx + qy * qy;
        if (dist < best) { best = dist; const len = Math.sqrt(L); lit = sign * (ey * -0.55 - ex * -0.83) / len; }
      }
      if (!inside) return 0;
      let t = base - gr * ((x - (a + c) / 2) / (c - a || 1) * 0.7 + (y - (b + d) / 2) / (d - b || 1));
      const e = Math.sqrt(best);
      if (e < bev) t += k * lit * (1 - e / bev);
      if (o.tex) t += o.tex(x, y);
      return tone(r, t, x, y);
    });
  }
  // 太さのある曲がった棒
  function tube(p, rad, r, tex, gloss) {
    const seg = [];
    let a = 999, b = 999, c = -999, d = -999, len = 0;
    for (let i = 0; i < p.length - 1; i++) {
      const r0 = Array.isArray(rad) ? rad[i] : rad, r1 = Array.isArray(rad) ? rad[i + 1] : rad;
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], L = Math.hypot(dx, dy) || 1;
      seg.push([p[i][0], p[i][1], dx, dy, r0, r1, len, L]);
      len += L;
      const m = Math.max(r0, r1) + 1;
      a = Math.min(a, p[i][0] - m, p[i + 1][0] - m); c = Math.max(c, p[i][0] + m, p[i + 1][0] + m);
      b = Math.min(b, p[i][1] - m, p[i + 1][1] - m); d = Math.max(d, p[i][1] + m, p[i + 1][1] + m);
    }
    scan(a, b, c, d, (x, y) => {
      let best = 1, nx = 0, ny = 0, at = 0;
      let hit = false;
      for (const s of seg) {
        let q = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[7] * s[7]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = x - s[0] - q * s[2], ey = y - s[1] - q * s[3], w = s[4] + (s[5] - s[4]) * q + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w);
        if (dd <= best) { best = dd; nx = ex / w; ny = ey / w; at = s[6] + q * s[7]; hit = true; }
      }
      if (!hit) return 0;
      const nz = Math.sqrt(1 - best);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (best > 0.65 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y, at);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // ふちが不規則な塊
  function blob(cx, cy, rx, ry, wob, seed, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) * (1 + wob * 1.3) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const th = Math.atan2(v, u);
      const f = 1 + wob * (0.55 * Math.sin(3 * th + seed) + 0.4 * Math.sin(5 * th + seed * 2.3) + 0.3 * Math.sin(9 * th + seed * 4.1));
      u /= f; v /= f;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 回転体（器の外側）。w(s)=半幅, e(s)=手前のふくらみ, fn(u,s,x,y)=色
  function vessel(cx, top, bot, w, e, fn) {
    const H = bot - top;
    for (let x = Math.floor(cx - 80); x <= cx + 80; x++) {
      for (let s = 0; s <= 1; s += 0.5 / H) {
        const u = (x - cx) / w(s);
        if (u < -1 || u > 1) continue;
        const y = Math.round(top + s * H + e(s) * Math.sqrt(1 - u * u));
        put(x, y, fn(u, s, x, y));
      }
    }
  }
  const lit = u => 0.52 - 0.3 * u + 0.24 * (Math.sqrt(1 - u * u) - 0.62) + (u > 0.82 ? (u - 0.82) * 0.9 : 0);
  // 皿（側面・ふち・くぼみ）
  function plate(cx, cy, rx, ry, depth, r, lip, wellT) {
    for (let k = depth; k >= 1; k--) face(cx, cy + k, rx - (k === depth ? 5 : k > depth - 3 ? 2 : 0), ry - (k === depth ? 2 : 0), r, 0.18 + (depth - k) * 0.035, null, 0.1);
    face(cx, cy, rx, ry, r, 0.8, null, 0.14);
    const ix = rx - lip, iy = ry - lip * 0.7;
    scan(cx - ix, cy - iy, cx + ix, cy + iy + 1, (x, y) => {
      const u = (x - cx) / ix, v = (y - cy - 1) / iy, d = u * u + v * v;
      if (d > 1) return 0;
      return tone(r, (wellT === undefined ? 0.7 : wellT) + 0.3 * d * d * (u * 0.5 + v * 0.8) - (d > 0.9 && v < 0 ? 0.12 : 0), x, y);
    });
    arc(cx, cy, rx - 2, ry - 1.5, Math.PI * 1.02, Math.PI * 1.42, r[r.length - 1], 1);
    arc(cx, cy, rx - 2, ry - 1.5, Math.PI * 0.18, Math.PI * 0.42, r[r.length - 1], 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a - h, y + b - h, c);
    }
  }
  function curve(p, c, w) {
    let px = p[0][0], py = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3));
        line(px, py, q[0], q[1], c, w);
        px = q[0]; py = q[1];
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(x, y, x, y, c, w);
    }
  }
  // とがった葉（中央の筋つき）
  // 部品（輪郭と落ち影を持つ層）
  function sprite(fn, edge, shadow) {
    const prev = g, keep = [bx0, by0, bx1, by1], buf = new Uint32Array(A);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) idx.push(i);
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (shadow && (buf[i - N * 2 - 1] || buf[i - N * 3 - 2])) sh.push(i);
      }
    }
    g = prev; [bx0, by0, bx1, by1] = keep;
    return { buf, idx: Int32Array.from(idx), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge === 0 ? 0 : C(edge || "#2b1426") };
  }
  function shade(c) {
    return (0xff000000 | ((c >> 16 & 255) * 0.76) << 16 | ((c >> 8 & 255) * 0.66) << 8 | ((c & 255) * 0.72)) >>> 0;
  }
  function blit(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, sh = s.sh, ol = s.ol, buf = s.buf;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d; if (g[j]) g[j] = shade(g[j]); }
    if (s.line) for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = s.line; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = buf[idx[i]];
    if (idx.length) {
      for (let i = 0; i < idx.length; i += 7) {
        const j = idx[i] + d, x = j % N, y = (j / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
      const first = idx[0] + d, last = idx[idx.length - 1] + d;
      by0 = Math.min(by0, (first / N) | 0); by1 = Math.max(by1, (last / N) | 0);
      bx0 = Math.max(1, bx0 - 6); bx1 = Math.min(N - 2, bx1 + 6);
    }
  }
  function part(fn, edge, shadow) { blit(sprite(fn, edge, shadow)); }
  // 斜めに流れる照り返し
  function shine(s, pos, w, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), white = C("#fffbe6");
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + d, x = j % N, y = (j / N) | 0, k = x + y * 0.6 - pos;
      if (k < 0 || k >= w || g[j] !== s.buf[s.idx[i]]) continue;
      const c = g[j];
      if ((c & 255) * 0.3 + (c >> 8 & 255) * 0.6 + (c >> 16 & 255) * 0.1 < 48) continue;
      g[j] = mix(c, white, k > w * 0.3 && k < w * 0.7 ? 0.55 : 0.28);
    }
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? (0xff000000 | (30 + (n >> 16 & 255) * 0.2) << 16 | (10 + (n >> 8 & 255) * 0.15) << 8 | (26 + (n & 255) * 0.22)) >>> 0 : 0;
        }
        out[i] = c;
      }
    }
  }
  function set(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 湯気（輪郭の後に重ねる。物の上は市松で透ける）
  function steam(x, y, h, f, seed, wide) {
    const core = C("#ffffff"), mid = C("#e3e1f3"), edge = C("#a49fc6");
    for (let k = 0; k < h; k++) {
      const q = k / h;
      let ph = (q * 1.4 - f / 24 + seed * 0.37) % 1;
      if (ph < 0) ph += 1;
      if (ph > 0.76) continue;
      const w = Math.sin(Math.PI * ph / 0.76) * (1 + (wide || 2.2) * Math.sin(Math.PI * Math.min(1, q * 0.85 + 0.12)));
      if (w < 0.9) continue;
      const cx = x + Math.sin(k * 0.17 - f * Math.PI / 12 + seed * 2.1) * (1.4 + q * 3.6);
      const lo = Math.round(cx - w), hi = Math.round(cx + w), yy = y - k;
      for (let px = lo; px <= hi; px++) {
        if (fb[yy * N + px] && ((px + yy) & 1)) continue;
        set(px, yy, px === lo || px === hi ? edge : px < cx ? core : mid);
      }
    }
  }
  // 十字のきらめき
  function star(x, y, f, when, col, size) {
    const t = (f - when + 48) % 48;
    if (t >= 10) return;
    const r = Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (size || 1));
    const white = C("#ffffff"), tip = C(col || "#ffd43c"), rim = C("#b97a1c");
    const pts = [[0, 0, white], [1, 1, tip], [-1, -1, tip], [1, -1, tip], [-1, 1, tip]];
    for (let n = 1; n <= r; n++) {
      const c = n > r * 0.55 ? tip : white;
      pts.push([n, 0, c], [-n, 0, c], [0, n, c], [0, -n, c]);
    }
    for (const [a, b] of pts) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + a + i, py = y + b + j;
      if (!out[py * N + px]) set(px, py, rim);
    }
    for (const [a, b, c] of pts) set(x + a, y + b, c);
  }

  const DISH = R("6c688e 8e8bb0 b2b0cc d2d1e4 e9e9f4 f8f8fd ffffff");
  const CAKE = R("5c2402 843a04 ac540a ce7412 e8981e f6b834 fed45c ffe88c fff6c0");
  const SYRUP = R("3c1000 642000 8c3400 b44e02 d46c06 ec9012 fcb830 ffdc70");
  const BUTTER = R("c48404 e4a80c f8c824 ffde48 ffee80 fff8bc fffee8");

  const spongy = (x, y) => bump(0.45, 0.34)(x, y) + (hash(x, y) > 0.975 ? -0.16 : 0);

  function pancake(top, seed) {
    part(() => {
      vessel(82, top, top + 15, s => 53 + Math.sin(s * Math.PI) * 4.5 - (s > 0.9 ? (s - 0.9) * 30 : 0), () => 17, (u, s, x, y) => {
        const w = (noise(x * 0.2, seed) - 0.5) * 0.18;
        let t = lit(u) - 0.04 + spongy(x, y);
        if (s < 0.2 + w) t -= 0.2;
        else if (s > 0.82 + w) t -= 0.26;
        else t += 0.2;
        return tone(CAKE, t, x, y);
      });
      face(82, top, 53, 17, CAKE, 0.42, (x, y) => (noise(x * 0.11, y * 0.2) - 0.5) * 0.24 + spongy(x, y), 0.14);
      arc(82, top, 50, 15.5, 0, TAU, CAKE[10], 1);
      arc(82, top, 47, 14.2, 0.2, 2.9, CAKE[8], 1);
    }, "#3a1600", true);
  }
  function drip(x, y, len, r) {
    tube([[x, y - 1], [x, y + len * 0.35], [x + 0.5, y + len * 0.7], [x + 0.5, y + len]], [r * 1.1, r * 0.5, r * 0.38, r * 0.82], SYRUP, null, 1.6);
    line(x - 1, y + 2, x - 1, y + len * 0.4, SYRUP[11], 1);
    put(x - 1, y + len - 1, SYRUP[14]);
  }

  function build() {
    const base = sprite(() => {
      part(() => plate(82, 124, 70, 24, 7, DISH, 10, 0.68), "#2c2448");
      arc(82, 124, 65, 20.5, 0, TAU, C("#d06888"), 1);
      arc(82, 124, 62, 19, 0, TAU, C("#eeb0c0"), 1);
      // 皿に広がるシロップ
      part(() => {
        blob(88, 132, 52, 10.5, 0.1, 3.1, SYRUP, (x, y) => (noise(x * 0.1, y * 0.3) - 0.5) * 0.2, 0, 1);
        curve([[48, 136], [66, 140], [90, 141]], SYRUP[12], 1);
      }, "#3a1000");
      pancake(113, 3);
      // 段の間のシロップ
      part(() => {
        drip(46, 110, 14, 4.2);
        drip(124, 110, 18, 4.6);
      }, "#3a1000", true);
      pancake(93, 8);
      // 天面のシロップと垂れ
      part(() => {
        blob(82, 92, 40, 12.5, 0.14, 1.4, SYRUP, (x, y) => (noise(x * 0.09, y * 0.2) - 0.5) * 0.16, 0, 1.2);
        drip(40, 94, 19, 5);
        drip(58, 101, 27, 5.4);
        drip(96, 103, 17, 4.6);
        drip(116, 98, 25, 5.2);
        drip(132, 93, 12, 4);
        curve([[48, 92], [54, 85], [66, 82]], SYRUP[12], 2);
        curve([[52, 93], [58, 88], [66, 86]], SYRUP[14], 1);
        curve([[96, 101], [110, 98], [119, 92]], SYRUP[12], 1);
      }, "#4a1600", true);
      for (const [x, y] of [[50, 87], [63, 82], [108, 96], [118, 90], [71, 100]]) { put(x, y, C("#fff4c0")); put(x + 1, y, SYRUP[13]); }
    }, "#1a0c18");
    const butter = sprite(() => {
      // 溶けたバター
      part(() => blob(83, 89, 25, 8, 0.16, 2.8, BUTTER, () => -0.16, 0, 1), "#a85c00");
      // 角バター
      part(() => {
        poly([[63, 74], [86, 82], [86, 93], [83, 94], [64, 87], [63, 84]], BUTTER, 0.46, { bev: 3, k: 0.2 });
        poly([[86, 82], [104, 71], [103, 82], [101, 84], [86, 93]], BUTTER, 0.3, { bev: 3, k: 0.2 });
        poly([[63, 74], [81, 64], [104, 71], [86, 82]], BUTTER, 0.76, { bev: 4, k: 0.3, tex: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 });
        curve([[65, 74], [75, 78], [85, 82]], BUTTER[11], 1);
        curve([[71, 73], [80, 69], [90, 70]], BUTTER[12], 1);
        put(69, 73, BUTTER[12]); put(70, 73, BUTTER[12]);
      }, "#8a4c00", true);
    }, "#5a2c00", true);
    const syrups = { idx: base.idx.filter(i => { const c = base.buf[i]; return (c & 255) > 110 && (c & 255) < 250 && (c >> 16 & 255) < 24; }), buf: base.buf };
    return { base, butter, syrups };
  }

  function draw(S, f) {
    blit(S.base);
    shine(S.syrups, 34 + f * 5.6, 9);
    const sink = f % 48 < 24 ? (f % 24 < 12 ? 0 : 1) : (f % 24 < 12 ? 1 : 0);
    blit(S.butter, 0, sink);
    // とろりと伸びるしずく
    [[58, 126, 0], [116, 121, 20], [40, 111, 34]].forEach(([x, y, o]) => {
      const t = (f + o) % 48;
      if (t > 30) return;
      const len = Math.min(9, t * 0.34), fall = t > 24 ? (t - 24) * 1.2 : 0;
      tube([[x, y + fall - 1], [x, y + len + fall - 1]], [1.6, 2.8], SYRUP, null, 1.4);
      put(x - 1, y + len + fall - 2, C("#fff4c0"));
    });
  }
  function fx(f) {
    steam(52, 64, 40, f, 0);
    steam(84, 54, 38, f, 1, 2.6);
    steam(116, 64, 40, f, 2);
    star(76, 71, f, 3, "#ffd43c");
    star(48, 92, f, 17, "#ffd43c", 0.9);
    star(115, 108, f, 29, "#ffd43c", 0.9);
    star(98, 75, f, 39, "#ffe98a", 0.8);
  }

  let S = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!S) S = build();
    g = fb;
    fb.fill(0);
    draw(S, f);
    finish();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_pancake_butter_hi;
},
function(){
const food_dango_sanshoku_hi = (() => {
  // 三色花見だんご　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexes = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 色と階調
  function C(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16 | Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8 | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function R(list) {
    const s = list.split(" ").map(h => C("#" + h)), o = [];
    for (let i = 0; i < s.length - 1; i++) o.push(s[i], mix(s[i], s[i + 1], 0.5));
    o.push(s[s.length - 1]);
    return o;
  }
  function tone(r, t, x, y) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 凹凸の質感（左上からの光）
  // 基本図形
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function at(x, y) { return g[Math.round(y) * N + Math.round(x)]; }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 丸みのある立体
  // 平らな楕円面
  // 太さのある曲がった棒
  function tube(p, rad, r, tex, gloss) {
    const seg = [];
    let a = 999, b = 999, c = -999, d = -999, len = 0;
    for (let i = 0; i < p.length - 1; i++) {
      const r0 = Array.isArray(rad) ? rad[i] : rad, r1 = Array.isArray(rad) ? rad[i + 1] : rad;
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], L = Math.hypot(dx, dy) || 1;
      seg.push([p[i][0], p[i][1], dx, dy, r0, r1, len, L]);
      len += L;
      const m = Math.max(r0, r1) + 1;
      a = Math.min(a, p[i][0] - m, p[i + 1][0] - m); c = Math.max(c, p[i][0] + m, p[i + 1][0] + m);
      b = Math.min(b, p[i][1] - m, p[i + 1][1] - m); d = Math.max(d, p[i][1] + m, p[i + 1][1] + m);
    }
    scan(a, b, c, d, (x, y) => {
      let best = 1, nx = 0, ny = 0, at = 0;
      let hit = false;
      for (const s of seg) {
        let q = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[7] * s[7]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = x - s[0] - q * s[2], ey = y - s[1] - q * s[3], w = s[4] + (s[5] - s[4]) * q + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w);
        if (dd <= best) { best = dd; nx = ex / w; ny = ey / w; at = s[6] + q * s[7]; hit = true; }
      }
      if (!hit) return 0;
      const nz = Math.sqrt(1 - best);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (best > 0.65 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y, at);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // ふちが不規則な塊
  function blob(cx, cy, rx, ry, wob, seed, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) * (1 + wob * 1.3) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const th = Math.atan2(v, u);
      const f = 1 + wob * (0.55 * Math.sin(3 * th + seed) + 0.4 * Math.sin(5 * th + seed * 2.3) + 0.3 * Math.sin(9 * th + seed * 4.1));
      u /= f; v /= f;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 回転体（器の外側）。w(s)=半幅, e(s)=手前のふくらみ, fn(u,s,x,y)=色
  // 皿（側面・ふち・くぼみ）
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a - h, y + b - h, c);
    }
  }
  function curve(p, c, w) {
    let px = p[0][0], py = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3));
        line(px, py, q[0], q[1], c, w);
        px = q[0]; py = q[1];
      }
    }
  }
  function dot(x, y, rx, ry, c) {
    scan(x - rx, y - ry, x + rx, y + ry, (i, j) => {
      const u = (i - x) / (rx + 0.3), v = (j - y) / (ry + 0.3);
      return u * u + v * v <= 1 ? c : 0;
    });
  }
  // とがった葉（中央の筋つき）
  // 部品（輪郭と落ち影を持つ層）
  function sprite(fn, edge, shadow) {
    const prev = g, keep = [bx0, by0, bx1, by1], buf = new Uint32Array(A);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) idx.push(i);
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (shadow && (buf[i - N * 2 - 1] || buf[i - N * 3 - 2])) sh.push(i);
      }
    }
    g = prev; [bx0, by0, bx1, by1] = keep;
    return { buf, idx: Int32Array.from(idx), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge === 0 ? 0 : C(edge || "#2b1426") };
  }
  function shade(c) {
    return (0xff000000 | ((c >> 16 & 255) * 0.76) << 16 | ((c >> 8 & 255) * 0.66) << 8 | ((c & 255) * 0.72)) >>> 0;
  }
  function blit(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, sh = s.sh, ol = s.ol, buf = s.buf;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d; if (g[j]) g[j] = shade(g[j]); }
    if (s.line) for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = s.line; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = buf[idx[i]];
    if (idx.length) {
      for (let i = 0; i < idx.length; i += 7) {
        const j = idx[i] + d, x = j % N, y = (j / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
      const first = idx[0] + d, last = idx[idx.length - 1] + d;
      by0 = Math.min(by0, (first / N) | 0); by1 = Math.max(by1, (last / N) | 0);
      bx0 = Math.max(1, bx0 - 6); bx1 = Math.min(N - 2, bx1 + 6);
    }
  }
  function part(fn, edge, shadow) { blit(sprite(fn, edge, shadow)); }
  // 斜めに流れる照り返し
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? (0xff000000 | (30 + (n >> 16 & 255) * 0.2) << 16 | (10 + (n >> 8 & 255) * 0.15) << 8 | (26 + (n & 255) * 0.22)) >>> 0 : 0;
        }
        out[i] = c;
      }
    }
  }
  function set(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 湯気（輪郭の後に重ねる。物の上は市松で透ける）
  // 十字のきらめき
  function star(x, y, f, when, col, size) {
    const t = (f - when + 48) % 48;
    if (t >= 10) return;
    const r = Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (size || 1));
    const white = C("#ffffff"), tip = C(col || "#ffd43c"), rim = C("#b97a1c");
    const pts = [[0, 0, white], [1, 1, tip], [-1, -1, tip], [1, -1, tip], [-1, 1, tip]];
    for (let n = 1; n <= r; n++) {
      const c = n > r * 0.55 ? tip : white;
      pts.push([n, 0, c], [-n, 0, c], [0, n, c], [0, -n, c]);
    }
    for (const [a, b] of pts) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + a + i, py = y + b + j;
      if (!out[py * N + px]) set(px, py, rim);
    }
    for (const [a, b, c] of pts) set(x + a, y + b, c);
  }

  const PINK = R("a8346a cc5284 e8749e f894b4 ffb4cc ffd2e0 ffeaf0 fffafc");
  const WHITE = R("8a86b0 aca8cc ccc9e2 e2e0f0 f2f0fa fbfaff ffffff");
  const YOMOGI = R("1c4410 30601a 4a8026 66a034 86bc48 a8d464 cceb90 eafac0");
  const BAMBOO = R("5a3410 8a5a1e b48432 d4a850 ecc878 fae4a8");
  const SAKURA = R("b83c74 e0689c f894bc ffbcd6 ffdcea");

  function mochi(x, y, ramp, seed) {
    scan(x - 27, y - 27, x + 27, y + 27, (i, j) => {
      const dx = i - x, dy = j - y;
      const sag = dy > 0 ? 1.04 : 1;
      const u = dx / (24.5 * sag), v = dy / 23.5, d = u * u + v * v;
      if (d > 1) return 0;
      const nz = Math.sqrt(1 - d);
      let t = 0.55 + 0.3 * (-0.55 * u - 0.68 * v) + 0.34 * (nz - 0.55);
      if (d > 0.68 && u * 0.5 + v * 0.8 > 0.34) t += 0.13;
      t += (noise(i * 0.24 + seed, j * 0.24) - 0.5) * 0.07;
      const h = -0.4 * u - 0.5 * v + 0.77 * nz;
      if (h > 0.955) t += (h - 0.955) * 5;
      return tone(ramp, t, i, j);
    });
    // もちの照り
    curve([[x - 17, y - 4], [x - 14, y - 12], [x - 7, y - 17]], C("#ffffff"), 2);
    dot(x - 17, y + 2, 1, 1.4, C("#ffffff"));
    curve([[x + 4, y + 19], [x + 13, y + 14], [x + 18, y + 6]], ramp[ramp.length - 4], 1);
  }
  // 五弁の桜
  function blossom(x, y, s, rot) {
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = rot + k * TAU / 5;
        blob(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.56, s * 0.46, 0, 0, SAKURA, () => 0.1, a);
        put(x + Math.cos(a) * s * 1.12, y + Math.sin(a) * s * 1.12, SAKURA[2]);
      }
      dot(x, y, s * 0.3, s * 0.3, SAKURA[1]);
      for (let k = 0; k < 5; k++) {
        const a = rot + k * TAU / 5 + 0.6;
        put(x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, C("#ffd43c"));
      }
    }, "#8a2454", true);
  }
  function petal(x, y, a, flip) {
    part(() => {
      blob(x, y, 5, 3 * flip + 0.6, 0.05, 1, SAKURA, () => 0.12, a);
      put(x + Math.cos(a) * 4, y + Math.sin(a) * 4, SAKURA[0]);
      line(x - Math.cos(a) * 3, y - Math.sin(a) * 3, x, y, SAKURA[2], 1);
    }, "#9c3060");
  }

  function build() {
    const stick = sprite(() => {
      part(() => {
        tube([[17, 148], [147, 18]], [3.4, 2.4], BAMBOO, (x, y) => (noise((x - y) * 0.06, (x + y) * 0.5) - 0.5) * 0.3, 1);
        line(19, 144, 36, 127, BAMBOO[9], 1);
        line(132, 31, 144, 19, BAMBOO[9], 1);
        line(26, 138, 29, 141, BAMBOO[2], 2);
      }, "#3c1c04", true);
    }, "#1a0c18");
    const green = sprite(() => {
      mochi(51, 113, YOMOGI, 3);
      for (let i = 0; i < 210; i++) {
        const a = hash(i, 1) * TAU, d = Math.sqrt(hash(i, 2)) * 21.5;
        const x = 51 + Math.cos(a) * d, y = 113 + Math.sin(a) * d * 0.96;
        const dark = x - 51 + (y - 113) > 6;
        if (i % 4 === 0) { put(x, y, YOMOGI[dark ? 1 : 3]); put(x + 1, y, YOMOGI[dark ? 2 : 4]); if (i % 8 === 0) put(x, y + 1, YOMOGI[1]); }
        else if (i % 4 === 1) put(x, y, YOMOGI[dark ? 3 : 6]);
        else if (i % 9 === 2) put(x, y, YOMOGI[12]);
      }
    }, "#10300a", true);
    const white = sprite(() => mochi(82, 82, WHITE, 9), "#4c4478", true);
    const pink = sprite(() => {
      mochi(113, 51, PINK, 17);
      for (let i = 0; i < 24; i++) {
        const a = hash(i, 5) * TAU, d = Math.sqrt(hash(i, 6)) * 20;
        put(113 + Math.cos(a) * d, 51 + Math.sin(a) * d, i % 2 ? PINK[11] : PINK[4]);
      }
    }, "#6a1440", true);
    const flowers = sprite(() => {
      blossom(36, 46, 11, -1.5);
      blossom(126, 116, 9.5, -1.1);
      blossom(57, 28, 6, -0.4);
    }, "#1a0c18");
    return { stick, green, white, pink, flowers };
  }

  function draw(S, f) {
    blit(S.stick);
    const wob = k => Math.round(Math.sin(f * TAU / 24 - k * 1.3) * 1.7);
    const a = wob(0), b = wob(1), c = wob(2);
    blit(S.green, a, a);
    blit(S.white, b, b);
    blit(S.pink, c, c);
    blit(S.flowers, 0, Math.round(Math.sin(f * TAU / 48) * 2));
    // 舞い散る花びら
    [[28, 74, 0], [96, 118, 16], [136, 66, 32], [70, 140, 8], [116, 22, 24]].forEach(([x, y, o], i) => {
      const t = ((f + o) % 48) / 48;
      const px = x + Math.sin(t * TAU + i) * 6 - 3 + t * 6, py = y - 12 + t * 22;
      petal(px, Math.min(148, py), t * TAU + i * 2, Math.abs(Math.cos(t * TAU * 2 + i)));
    });
  }
  function fx(f) {
    star(106, 40, f, 4, "#ffd43c");
    star(75, 71, f, 16, "#cfc4ff");
    star(44, 102, f, 28, "#ffd43c");
    star(138, 40, f, 38, "#ff9cc0", 0.9);
    star(20, 108, f, 10, "#ff9cc0", 0.8);
  }

  let S = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!S) S = build();
    g = fb;
    fb.fill(0);
    draw(S, f);
    finish();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_dango_sanshoku_hi;
},
function(){
const drink_hot_coffee_cup_hi = (() => {
  // ホットコーヒー　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexes = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 色と階調
  function C(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16 | Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8 | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function R(list) {
    const s = list.split(" ").map(h => C("#" + h)), o = [];
    for (let i = 0; i < s.length - 1; i++) o.push(s[i], mix(s[i], s[i + 1], 0.5));
    o.push(s[s.length - 1]);
    return o;
  }
  function tone(r, t, x, y) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 凹凸の質感（左上からの光）
  // 基本図形
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function at(x, y) { return g[Math.round(y) * N + Math.round(x)]; }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 丸みのある立体
  function ball(cx, cy, rx, ry, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 平らな楕円面
  function face(cx, cy, rx, ry, r, base, tex, grad) {
    const gr = grad === undefined ? 0.13 : grad;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return tone(r, base - gr * (u * 0.7 + v) + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // ふちに面取りのある多角形
  function poly(p, r, base, o) {
    o = o || {};
    const bev = o.bev === undefined ? 3 : o.bev, k = o.k === undefined ? 0.28 : o.k, gr = o.g === undefined ? 0.18 : o.g;
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const sign = area > 0 ? 1 : -1;
    scan(a, b, c, d, (x, y) => {
      let inside = false, best = 1e9, lit = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, L = ex * ex + ey * ey || 1;
        let s = ((x - xj) * ex + (y - yj) * ey) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = x - xj - ex * s, qy = y - yj - ey * s, dist = qx * qx + qy * qy;
        if (dist < best) { best = dist; const len = Math.sqrt(L); lit = sign * (ey * -0.55 - ex * -0.83) / len; }
      }
      if (!inside) return 0;
      let t = base - gr * ((x - (a + c) / 2) / (c - a || 1) * 0.7 + (y - (b + d) / 2) / (d - b || 1));
      const e = Math.sqrt(best);
      if (e < bev) t += k * lit * (1 - e / bev);
      if (o.tex) t += o.tex(x, y);
      return tone(r, t, x, y);
    });
  }
  // 太さのある曲がった棒
  function tube(p, rad, r, tex, gloss) {
    const seg = [];
    let a = 999, b = 999, c = -999, d = -999, len = 0;
    for (let i = 0; i < p.length - 1; i++) {
      const r0 = Array.isArray(rad) ? rad[i] : rad, r1 = Array.isArray(rad) ? rad[i + 1] : rad;
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], L = Math.hypot(dx, dy) || 1;
      seg.push([p[i][0], p[i][1], dx, dy, r0, r1, len, L]);
      len += L;
      const m = Math.max(r0, r1) + 1;
      a = Math.min(a, p[i][0] - m, p[i + 1][0] - m); c = Math.max(c, p[i][0] + m, p[i + 1][0] + m);
      b = Math.min(b, p[i][1] - m, p[i + 1][1] - m); d = Math.max(d, p[i][1] + m, p[i + 1][1] + m);
    }
    scan(a, b, c, d, (x, y) => {
      let best = 1, nx = 0, ny = 0, at = 0;
      let hit = false;
      for (const s of seg) {
        let q = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[7] * s[7]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = x - s[0] - q * s[2], ey = y - s[1] - q * s[3], w = s[4] + (s[5] - s[4]) * q + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w);
        if (dd <= best) { best = dd; nx = ex / w; ny = ey / w; at = s[6] + q * s[7]; hit = true; }
      }
      if (!hit) return 0;
      const nz = Math.sqrt(1 - best);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (best > 0.65 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y, at);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // ふちが不規則な塊
  // 回転体（器の外側）。w(s)=半幅, e(s)=手前のふくらみ, fn(u,s,x,y)=色
  function vessel(cx, top, bot, w, e, fn) {
    const H = bot - top;
    for (let x = Math.floor(cx - 80); x <= cx + 80; x++) {
      for (let s = 0; s <= 1; s += 0.5 / H) {
        const u = (x - cx) / w(s);
        if (u < -1 || u > 1) continue;
        const y = Math.round(top + s * H + e(s) * Math.sqrt(1 - u * u));
        put(x, y, fn(u, s, x, y));
      }
    }
  }
  const lit = u => 0.52 - 0.3 * u + 0.24 * (Math.sqrt(1 - u * u) - 0.62) + (u > 0.82 ? (u - 0.82) * 0.9 : 0);
  // 皿（側面・ふち・くぼみ）
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a - h, y + b - h, c);
    }
  }
  function curve(p, c, w) {
    let px = p[0][0], py = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3));
        line(px, py, q[0], q[1], c, w);
        px = q[0]; py = q[1];
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(x, y, x, y, c, w);
    }
  }
  function dot(x, y, rx, ry, c) {
    scan(x - rx, y - ry, x + rx, y + ry, (i, j) => {
      const u = (i - x) / (rx + 0.3), v = (j - y) / (ry + 0.3);
      return u * u + v * v <= 1 ? c : 0;
    });
  }
  // とがった葉（中央の筋つき）
  // 部品（輪郭と落ち影を持つ層）
  function sprite(fn, edge, shadow) {
    const prev = g, keep = [bx0, by0, bx1, by1], buf = new Uint32Array(A);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) idx.push(i);
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (shadow && (buf[i - N * 2 - 1] || buf[i - N * 3 - 2])) sh.push(i);
      }
    }
    g = prev; [bx0, by0, bx1, by1] = keep;
    return { buf, idx: Int32Array.from(idx), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge === 0 ? 0 : C(edge || "#2b1426") };
  }
  function shade(c) {
    return (0xff000000 | ((c >> 16 & 255) * 0.76) << 16 | ((c >> 8 & 255) * 0.66) << 8 | ((c & 255) * 0.72)) >>> 0;
  }
  function blit(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, sh = s.sh, ol = s.ol, buf = s.buf;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d; if (g[j]) g[j] = shade(g[j]); }
    if (s.line) for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = s.line; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = buf[idx[i]];
    if (idx.length) {
      for (let i = 0; i < idx.length; i += 7) {
        const j = idx[i] + d, x = j % N, y = (j / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
      const first = idx[0] + d, last = idx[idx.length - 1] + d;
      by0 = Math.min(by0, (first / N) | 0); by1 = Math.max(by1, (last / N) | 0);
      bx0 = Math.max(1, bx0 - 6); bx1 = Math.min(N - 2, bx1 + 6);
    }
  }
  function part(fn, edge, shadow) { blit(sprite(fn, edge, shadow)); }
  // 斜めに流れる照り返し
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? (0xff000000 | (30 + (n >> 16 & 255) * 0.2) << 16 | (10 + (n >> 8 & 255) * 0.15) << 8 | (26 + (n & 255) * 0.22)) >>> 0 : 0;
        }
        out[i] = c;
      }
    }
  }
  function set(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 湯気（輪郭の後に重ねる。物の上は市松で透ける）
  function steam(x, y, h, f, seed, wide) {
    const core = C("#ffffff"), mid = C("#e3e1f3"), edge = C("#a49fc6");
    for (let k = 0; k < h; k++) {
      const q = k / h;
      let ph = (q * 1.4 - f / 24 + seed * 0.37) % 1;
      if (ph < 0) ph += 1;
      if (ph > 0.76) continue;
      const w = Math.sin(Math.PI * ph / 0.76) * (1 + (wide || 2.2) * Math.sin(Math.PI * Math.min(1, q * 0.85 + 0.12)));
      if (w < 0.9) continue;
      const cx = x + Math.sin(k * 0.17 - f * Math.PI / 12 + seed * 2.1) * (1.4 + q * 3.6);
      const lo = Math.round(cx - w), hi = Math.round(cx + w), yy = y - k;
      for (let px = lo; px <= hi; px++) {
        if (fb[yy * N + px] && ((px + yy) & 1)) continue;
        set(px, yy, px === lo || px === hi ? edge : px < cx ? core : mid);
      }
    }
  }
  // 十字のきらめき
  function star(x, y, f, when, col, size) {
    const t = (f - when + 48) % 48;
    if (t >= 10) return;
    const r = Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (size || 1));
    const white = C("#ffffff"), tip = C(col || "#ffd43c"), rim = C("#b97a1c");
    const pts = [[0, 0, white], [1, 1, tip], [-1, -1, tip], [1, -1, tip], [-1, 1, tip]];
    for (let n = 1; n <= r; n++) {
      const c = n > r * 0.55 ? tip : white;
      pts.push([n, 0, c], [-n, 0, c], [0, n, c], [0, -n, c]);
    }
    for (const [a, b] of pts) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + a + i, py = y + b + j;
      if (!out[py * N + px]) set(px, py, rim);
    }
    for (const [a, b, c] of pts) set(x + a, y + b, c);
  }

  const MUG = R("807ca4 a29ebc c4c1d8 dfddec f2f1f8 fdfdff ffffff");
  const TERRA = R("5a1408 84240c ae3a12 d2541c ec742c f89a50 ffc084");
  const COFFEE = R("100402 1e0a03 321306 4a1f0a 662e10 884618 ac6a2c d09858");
  const WOOD = R("381408 52200a 70320e 8e4616 aa5e22 c47a34 dc9a4c");
  const BEAN = R("1c0802 381204 56200a 763010 964818 bc6c2c");

  function bean(x, y, a) {
    part(() => {
      ball(x, y, 8.4, 6, BEAN, null, a, 1.2);
      const c = Math.cos(a), s = Math.sin(a);
      curve([[x - c * 7, y - s * 7], [x - c * 2 - s * 1.6, y - s * 2 + c * 1.6], [x + c * 2 + s * 1.6, y + s * 2 - c * 1.6], [x + c * 7, y + s * 7]], BEAN[0], 1);
      curve([[x - c * 5, y - s * 5 + 1], [x + c * 1 + s, y + s * 1], [x + c * 5, y + s * 5 + 1]], BEAN[7], 1);
    }, "#100400", true);
  }

  function build() {
    const base = sprite(() => {
      // 木のコースター
      part(() => {
        vessel(76, 131, 138, () => 63, () => 17, (u, s, x, y) => tone(WOOD, lit(u) - 0.2 - s * 0.16, x, y));
        face(76, 131, 63, 17, WOOD, 0.62, (x, y) => {
          const d = Math.hypot((x - 58) / 3.7, y - 133) * 0.34 + noise(x * 0.1, y * 0.2) * 1.3;
          return (d - Math.floor(d) < 0.22 ? -0.15 : 0) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.08;
        });
        arc(76, 131, 60, 15, 0, TAU, WOOD[10], 1);
      }, "#1c0802");
      face(79, 133, 45, 11, WOOD, 0.14, null, 0.06);
      // 取っ手
      part(() => {
        const p = [[112, 68], [128, 67], [141, 76], [141, 91], [132, 104], [113, 111]];
        tube(p, 6.6, MUG, null, 1.2);
        curve([[117, 65], [129, 65], [138, 72]], MUG[11], 2);
        curve([[137, 93], [130, 100], [118, 105]], MUG[3], 1);
      }, "#2c2448", true);
      // マグ本体
      part(() => {
        vessel(74, 55, 121, s => 45 - s * s * s * 8, s => 14 - s * 2, (u, s, x, y) => {
          let t = lit(u) + 0.18 - s * 0.1;
          if (u > -0.66 && u < -0.54) t += 0.22;
          if ((s > 0.36 && s < 0.66)) return tone(TERRA, lit(u) + 0.02 + (u > -0.66 && u < -0.54 ? 0.22 : 0), x, y);
          if ((s > 0.3 && s < 0.33) || (s > 0.69 && s < 0.72)) return tone(TERRA, lit(u) + 0.14, x, y);
          return tone(MUG, t, x, y);
        });
        // ハートの印
        const hx = 74, hy = 101;
        dot(hx - 5, hy - 3, 5.4, 5, MUG[11]);
        dot(hx + 5, hy - 3, 5.4, 5, MUG[11]);
        poly([[hx - 10.4, hy - 1.5], [hx + 10.4, hy - 1.5], [hx, hy + 10]], MUG, 0.86, { bev: 0, g: 0.14 });
        dot(hx - 6, hy - 5, 1.6, 1.4, C("#ffffff"));
        face(74, 55, 45, 14, MUG, 0.9, null, 0.1);
        face(74, 55.5, 40.5, 11.6, MUG, 0.34, null, -0.34);
        face(74, 58, 37.5, 9, COFFEE, 0.3, null, 0.26);
        arc(74, 58, 36, 8.2, 0.1, 3.05, COFFEE[11], 1);
        arc(74, 58, 36, 8.2, 3.3, 6.1, COFFEE[8], 1);
      }, "#241c40", true);
      curve([[34, 66], [35, 92], [39, 112]], C("#ffffff"), 2);
      line(40, 117, 41, 119, C("#ffffff"), 2);
      arc(74, 55, 43, 13, 3.4, 4.5, C("#ffffff"), 1);
      bean(127, 136, -0.5);
      bean(141, 127, 0.9);
      bean(22, 136, 0.5);
    }, "#1a0c18");
    return { base };
  }

  function draw(S, f) {
    blit(S.base);
    // クレマの渦と映り込み
    const a = f * TAU / 48;
    for (let k = 0; k < 3; k++) {
      const s = a + k * TAU / 3;
      arc(74, 58.5, 25 - k * 6, 6 - k * 1.5, s, s + 1.5, COFFEE[9 + k], 1);
    }
    for (let i = 0; i < 9; i++) {
      const s = a * (i % 2 ? 1 : -1) + i * 2.4, r = 0.35 + hash(i, 5) * 0.6;
      put(74 + Math.cos(s) * 34 * r, 58.5 + Math.sin(s) * 7.4 * r, COFFEE[i % 3 === 0 ? 14 : 11]);
    }
    const sx = 56 + Math.round(Math.sin(a * 2) * 2);
    line(sx, 55, sx + 9, 54, C("#f4dcb8"), 1);
    put(sx + 12, 54, C("#f4dcb8"));
  }
  function fx(f) {
    steam(54, 50, 36, f, 0, 2.6);
    steam(75, 48, 37, f, 1, 3);
    steam(96, 50, 36, f, 2, 2.6);
    star(38, 74, f, 6, "#cfc4ff");
    star(130, 71, f, 22, "#cfc4ff", 0.8);
    star(131, 133, f, 36, "#ffb46a", 0.8);
  }

  let S = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!S) S = build();
    g = fb;
    fb.fill(0);
    draw(S, f);
    finish();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_hot_coffee_cup_hi;
},
function(){
const drink_cafe_au_lait_hi = (() => {
  // カフェオレボウル　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexes = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 色と階調
  function C(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16 | Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8 | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function R(list) {
    const s = list.split(" ").map(h => C("#" + h)), o = [];
    for (let i = 0; i < s.length - 1; i++) o.push(s[i], mix(s[i], s[i + 1], 0.5));
    o.push(s[s.length - 1]);
    return o;
  }
  function tone(r, t, x, y) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 凹凸の質感（左上からの光）
  // 基本図形
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 丸みのある立体
  function ball(cx, cy, rx, ry, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 平らな楕円面
  function face(cx, cy, rx, ry, r, base, tex, grad) {
    const gr = grad === undefined ? 0.13 : grad;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return tone(r, base - gr * (u * 0.7 + v) + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // ふちに面取りのある多角形
  function poly(p, r, base, o) {
    o = o || {};
    const bev = o.bev === undefined ? 3 : o.bev, k = o.k === undefined ? 0.28 : o.k, gr = o.g === undefined ? 0.18 : o.g;
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const sign = area > 0 ? 1 : -1;
    scan(a, b, c, d, (x, y) => {
      let inside = false, best = 1e9, lit = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, L = ex * ex + ey * ey || 1;
        let s = ((x - xj) * ex + (y - yj) * ey) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = x - xj - ex * s, qy = y - yj - ey * s, dist = qx * qx + qy * qy;
        if (dist < best) { best = dist; const len = Math.sqrt(L); lit = sign * (ey * -0.55 - ex * -0.83) / len; }
      }
      if (!inside) return 0;
      let t = base - gr * ((x - (a + c) / 2) / (c - a || 1) * 0.7 + (y - (b + d) / 2) / (d - b || 1));
      const e = Math.sqrt(best);
      if (e < bev) t += k * lit * (1 - e / bev);
      if (o.tex) t += o.tex(x, y);
      return tone(r, t, x, y);
    });
  }
  // 太さのある曲がった棒
  // ふちが不規則な塊
  function blob(cx, cy, rx, ry, wob, seed, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) * (1 + wob * 1.3) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const th = Math.atan2(v, u);
      const f = 1 + wob * (0.55 * Math.sin(3 * th + seed) + 0.4 * Math.sin(5 * th + seed * 2.3) + 0.3 * Math.sin(9 * th + seed * 4.1));
      u /= f; v /= f;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 回転体（器の外側）。w(s)=半幅, e(s)=手前のふくらみ, fn(u,s,x,y)=色
  function vessel(cx, top, bot, w, e, fn) {
    const H = bot - top;
    for (let x = Math.floor(cx - 80); x <= cx + 80; x++) {
      for (let s = 0; s <= 1; s += 0.5 / H) {
        const u = (x - cx) / w(s);
        if (u < -1 || u > 1) continue;
        const y = Math.round(top + s * H + e(s) * Math.sqrt(1 - u * u));
        put(x, y, fn(u, s, x, y));
      }
    }
  }
  const lit = u => 0.52 - 0.3 * u + 0.24 * (Math.sqrt(1 - u * u) - 0.62) + (u > 0.82 ? (u - 0.82) * 0.9 : 0);
  // 皿（側面・ふち・くぼみ）
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a - h, y + b - h, c);
    }
  }
  function curve(p, c, w) {
    let px = p[0][0], py = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3));
        line(px, py, q[0], q[1], c, w);
        px = q[0]; py = q[1];
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(x, y, x, y, c, w);
    }
  }
  function dot(x, y, rx, ry, c) {
    scan(x - rx, y - ry, x + rx, y + ry, (i, j) => {
      const u = (i - x) / (rx + 0.3), v = (j - y) / (ry + 0.3);
      return u * u + v * v <= 1 ? c : 0;
    });
  }
  // とがった葉（中央の筋つき）
  // 部品（輪郭と落ち影を持つ層）
  function sprite(fn, edge, shadow) {
    const prev = g, keep = [bx0, by0, bx1, by1], buf = new Uint32Array(A);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) idx.push(i);
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (shadow && (buf[i - N * 2 - 1] || buf[i - N * 3 - 2])) sh.push(i);
      }
    }
    g = prev; [bx0, by0, bx1, by1] = keep;
    return { buf, idx: Int32Array.from(idx), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge === 0 ? 0 : C(edge || "#2b1426") };
  }
  function shade(c) {
    return (0xff000000 | ((c >> 16 & 255) * 0.76) << 16 | ((c >> 8 & 255) * 0.66) << 8 | ((c & 255) * 0.72)) >>> 0;
  }
  function blit(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, sh = s.sh, ol = s.ol, buf = s.buf;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d; if (g[j]) g[j] = shade(g[j]); }
    if (s.line) for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = s.line; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = buf[idx[i]];
    if (idx.length) {
      for (let i = 0; i < idx.length; i += 7) {
        const j = idx[i] + d, x = j % N, y = (j / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
      const first = idx[0] + d, last = idx[idx.length - 1] + d;
      by0 = Math.min(by0, (first / N) | 0); by1 = Math.max(by1, (last / N) | 0);
      bx0 = Math.max(1, bx0 - 6); bx1 = Math.min(N - 2, bx1 + 6);
    }
  }
  function part(fn, edge, shadow) { blit(sprite(fn, edge, shadow)); }
  // 斜めに流れる照り返し
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? (0xff000000 | (30 + (n >> 16 & 255) * 0.2) << 16 | (10 + (n >> 8 & 255) * 0.15) << 8 | (26 + (n & 255) * 0.22)) >>> 0 : 0;
        }
        out[i] = c;
      }
    }
  }
  function set(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 湯気（輪郭の後に重ねる。物の上は市松で透ける）
  function steam(x, y, h, f, seed, wide) {
    const core = C("#ffffff"), mid = C("#e3e1f3"), edge = C("#a49fc6");
    for (let k = 0; k < h; k++) {
      const q = k / h;
      let ph = (q * 1.4 - f / 24 + seed * 0.37) % 1;
      if (ph < 0) ph += 1;
      if (ph > 0.76) continue;
      const w = Math.sin(Math.PI * ph / 0.76) * (1 + (wide || 2.2) * Math.sin(Math.PI * Math.min(1, q * 0.85 + 0.12)));
      if (w < 0.9) continue;
      const cx = x + Math.sin(k * 0.17 - f * Math.PI / 12 + seed * 2.1) * (1.4 + q * 3.6);
      const lo = Math.round(cx - w), hi = Math.round(cx + w), yy = y - k;
      for (let px = lo; px <= hi; px++) {
        if (fb[yy * N + px] && ((px + yy) & 1)) continue;
        set(px, yy, px === lo || px === hi ? edge : px < cx ? core : mid);
      }
    }
  }
  // 十字のきらめき
  function star(x, y, f, when, col, size) {
    const t = (f - when + 48) % 48;
    if (t >= 10) return;
    const r = Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (size || 1));
    const white = C("#ffffff"), tip = C(col || "#ffd43c"), rim = C("#b97a1c");
    const pts = [[0, 0, white], [1, 1, tip], [-1, -1, tip], [1, -1, tip], [-1, 1, tip]];
    for (let n = 1; n <= r; n++) {
      const c = n > r * 0.55 ? tip : white;
      pts.push([n, 0, c], [-n, 0, c], [0, n, c], [0, -n, c]);
    }
    for (const [a, b] of pts) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + a + i, py = y + b + j;
      if (!out[py * N + px]) set(px, py, rim);
    }
    for (const [a, b, c] of pts) set(x + a, y + b, c);
  }

  const POT = R("8c6c4c ac8c68 ccae88 e4caa4 f4e0bc fcefd4 fffaec");
  const BAND = R("101c50 1c3074 2c489c 4668bc 6c90d8 9cbcf0");
  const CLAY = R("5c2408 84380e ac5018 cc6c24 e48c3c f4b064");
  const LAIT = R("5a2c0c 7c421a 9e5c28 bc783a d29452 e2ac6c eec48c f8dcae");
  const FOAM = R("b89064 d4b084 e8cca4 f6e2c0 fdf0da fffaf0 ffffff");
  const LINEN = R("5c6c8c 7c8cac a0aec8 c0cce0 dce4f0 f0f4fc");

  const R0 = 68;
  const half = s => R0 * Math.sqrt(1 - s * s * 0.7);
  const curveY = s => 23 * Math.sqrt(1 - s * s * 0.7);

  function body(u, s, x, y) {
    let t = lit(u) + 0.1 - s * 0.14 + (hash(x, y) > 0.95 ? -0.14 : 0);
    if (u > -0.7 && u < -0.58) t += 0.2;
    const th = Math.asin(u);
    if (s > 0.09 && s < 0.15) return tone(BAND, lit(u) + 0.02, x, y);
    if (s > 0.19 && s < 0.44) {
      const a = (th * 6.8 % 2 + 2) % 2 - 1, v = (s - 0.19) / 0.25;
      if (Math.abs(a) < 0.62 * (1 - Math.abs(v - 0.5) * 1.5)) return tone(CLAY, lit(u) + 0.12, x, y);
      if (Math.abs(a) > 0.9 && Math.abs(v - 0.5) < 0.14) return tone(BAND, lit(u) + 0.1, x, y);
    }
    if (s > 0.48 && s < 0.54) return tone(BAND, lit(u) + 0.02, x, y);
    if (s > 0.57 && s < 0.59) return tone(CLAY, lit(u), x, y);
    if (s > 0.84) return tone(CLAY, lit(u) - 0.14, x, y);
    return tone(POT, t, x, y);
  }

  function build() {
    const base = sprite(() => {
      // 麻の敷き布
      part(() => {
        const tex = (x, y) => ((x + y) % 4 === 0 ? -0.1 : (x - y) % 4 === 0 ? 0.08 : 0);
        poly([[13, 132], [50, 120], [130, 121], [153, 134], [115, 150], [37, 149]], LINEN, 0.66, { bev: 3, tex });
        line(23, 133, 52, 124, LINEN[9], 1);
        line(36, 147, 115, 148, LINEN[9], 1);
        line(118, 144, 144, 133, LINEN[2], 1);
        for (let i = 0; i < 9; i++) line(38 + i * 9.4, 149, 37 + i * 9.4, 153, LINEN[6], 1);
      }, "#283450");
      face(84, 138, 49, 9.5, LINEN, 0.2, null, 0.05);
      // 高台
      part(() => vessel(82, 129, 134, s => 34 - s * 3, () => 9, (u, s, x, y) => tone(CLAY, lit(u) - 0.18, x, y)), "#2c0c00");
      // ボウル
      part(() => {
        vessel(82, 72, 120, half, curveY, body);
        face(82, 72, 68, 23, POT, 0.82, null, 0.16);
        arc(82, 72, 66.5, 22, 0, TAU, CLAY[6], 1);
        face(82, 73, 61, 18.8, POT, 0.4, null, -0.26);
        face(82, 76, 56, 15.6, LAIT, 0.62, (x, y) => (noise(x * 0.09, y * 0.18) - 0.5) * 0.24, 0.2);
        arc(82, 76, 54.5, 14.8, 0, TAU, LAIT[13], 1);
        arc(82, 76, 52.5, 13.8, 3.3, 6.1, LAIT[5], 1);
      }, "#4a2408", true);
      curve([[20, 85], [27, 100], [40, 112]], C("#ffffff"), 2);
      line(44, 115, 47, 117, C("#ffffff"), 2);
      arc(82, 72, 64, 21, 3.4, 4.4, C("#ffffff"), 1);
      // ふわふわの泡とハート
      part(() => {
        blob(82, 76, 36, 11, 0.09, 2.3, FOAM, (x, y) => (noise(x * 0.3, y * 0.4) - 0.5) * 0.16 - 0.06);
      }, "#a86c30");
      for (let i = 0; i < 46; i++) {
        const a = hash(i, 4) * TAU, r = 0.85 + hash(i, 6) * 0.5;
        const x = 82 + Math.cos(a) * 36 * r, y = 76 + Math.sin(a) * 11 * r;
        const k = 1 + hash(i, 8) * 1.6;
        ball(x, y, k, k * 0.7, FOAM, null, 0, 1);
      }
      part(() => {
        const p = [];
        for (let i = 0; i < 26; i++) {
          const t = i * TAU / 26;
          const hx = 16 * Math.pow(Math.sin(t), 3), hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
          p.push([82 + hx * 1.15, 75.5 - hy * 0.55]);
        }
        poly(p, LAIT, 0.34, { bev: 2, k: -0.2 });
        dot(75, 72, 5, 2.4, LAIT[7]);
        dot(75, 72, 2.6, 1.2, FOAM[10]);
      }, "#f6e2c0");
    }, "#1a0c18");
    return { base };
  }

  const POPS = [[53, 76, 0], [111, 80, 9], [95, 66, 17], [64, 86, 26], [116, 71, 33], [47, 70, 40]];
  function draw(S, f) {
    blit(S.base);
    // ぷくっと浮かんで弾ける小さな泡
    for (const [x, y, o] of POPS) {
      const t = (f + o) % 48;
      if (t < 18) {
        const r = 1 + t * 0.13;
        ball(x, y - r * 0.3, r, r * 0.8, FOAM, () => 0.05, 0, 1.4);
        arc(x, y - r * 0.3, r + 0.6, r * 0.8 + 0.6, 0.2, 2.9, LAIT[4], 1);
      } else if (t < 22) {
        arc(x, y, t - 14, (t - 14) * 0.45, 0, TAU, FOAM[9], 1);
      }
    }
  }
  function fx(f) {
    steam(54, 62, 46, f, 0, 2.6);
    steam(82, 56, 46, f, 1, 3);
    steam(110, 62, 46, f, 2, 2.6);
    star(30, 90, f, 7, "#ffd43c");
    star(70, 71, f, 21, "#ffd43c", 0.8);
    star(132, 70, f, 37, "#ffd43c", 0.8);
  }

  let S = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!S) S = build();
    g = fb;
    fb.fill(0);
    draw(S, f);
    finish();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_cafe_au_lait_hi;
},
function(){
const drink_green_tea_hot_hi = (() => {
  // 熱い緑茶の湯呑み　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexes = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 色と階調
  function C(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16 | Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8 | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function R(list) {
    const s = list.split(" ").map(h => C("#" + h)), o = [];
    for (let i = 0; i < s.length - 1; i++) o.push(s[i], mix(s[i], s[i + 1], 0.5));
    o.push(s[s.length - 1]);
    return o;
  }
  function tone(r, t, x, y) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 凹凸の質感（左上からの光）
  // 基本図形
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function at(x, y) { return g[Math.round(y) * N + Math.round(x)]; }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 丸みのある立体
  // 平らな楕円面
  function face(cx, cy, rx, ry, r, base, tex, grad) {
    const gr = grad === undefined ? 0.13 : grad;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return tone(r, base - gr * (u * 0.7 + v) + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // ふちに面取りのある多角形
  // 太さのある曲がった棒
  function tube(p, rad, r, tex, gloss) {
    const seg = [];
    let a = 999, b = 999, c = -999, d = -999, len = 0;
    for (let i = 0; i < p.length - 1; i++) {
      const r0 = Array.isArray(rad) ? rad[i] : rad, r1 = Array.isArray(rad) ? rad[i + 1] : rad;
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], L = Math.hypot(dx, dy) || 1;
      seg.push([p[i][0], p[i][1], dx, dy, r0, r1, len, L]);
      len += L;
      const m = Math.max(r0, r1) + 1;
      a = Math.min(a, p[i][0] - m, p[i + 1][0] - m); c = Math.max(c, p[i][0] + m, p[i + 1][0] + m);
      b = Math.min(b, p[i][1] - m, p[i + 1][1] - m); d = Math.max(d, p[i][1] + m, p[i + 1][1] + m);
    }
    scan(a, b, c, d, (x, y) => {
      let best = 1, nx = 0, ny = 0, at = 0;
      let hit = false;
      for (const s of seg) {
        let q = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[7] * s[7]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = x - s[0] - q * s[2], ey = y - s[1] - q * s[3], w = s[4] + (s[5] - s[4]) * q + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w);
        if (dd <= best) { best = dd; nx = ex / w; ny = ey / w; at = s[6] + q * s[7]; hit = true; }
      }
      if (!hit) return 0;
      const nz = Math.sqrt(1 - best);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (best > 0.65 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y, at);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // ふちが不規則な塊
  // 回転体（器の外側）。w(s)=半幅, e(s)=手前のふくらみ, fn(u,s,x,y)=色
  function vessel(cx, top, bot, w, e, fn) {
    const H = bot - top;
    for (let x = Math.floor(cx - 80); x <= cx + 80; x++) {
      for (let s = 0; s <= 1; s += 0.5 / H) {
        const u = (x - cx) / w(s);
        if (u < -1 || u > 1) continue;
        const y = Math.round(top + s * H + e(s) * Math.sqrt(1 - u * u));
        put(x, y, fn(u, s, x, y));
      }
    }
  }
  const lit = u => 0.52 - 0.3 * u + 0.24 * (Math.sqrt(1 - u * u) - 0.62) + (u > 0.82 ? (u - 0.82) * 0.9 : 0);
  // 皿（側面・ふち・くぼみ）
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a - h, y + b - h, c);
    }
  }
  function curve(p, c, w) {
    let px = p[0][0], py = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3));
        line(px, py, q[0], q[1], c, w);
        px = q[0]; py = q[1];
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(x, y, x, y, c, w);
    }
  }
  // とがった葉（中央の筋つき）
  function leaf(x, y, len, wid, ang, r, serr) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    scan(x - len, y - len, x + len, y + len, (i, j) => {
      const a = ((i - x) * ca + (j - y) * sa) / len, b = (j - y) * ca - (i - x) * sa;
      if (a < 0 || a > 1) return 0;
      const half = wid * Math.sin(Math.PI * Math.pow(a, 0.75)) * (serr ? 0.82 + 0.3 * Math.abs(Math.sin(a * 17)) : 1) + 0.3;
      if (Math.abs(b) > half) return 0;
      const side = b / half;
      let t = 0.55 - side * (ca > 0 ? 0.24 : -0.24) + a * 0.14;
      if (Math.abs(b) < 0.6 && a < 0.82) t += 0.3;
      else if (Math.abs(((a * len - Math.abs(b) * 0.9) % 5 + 5) % 5) < 1 && Math.abs(side) < 0.75) t += 0.14;
      return tone(r, t, i, j);
    });
  }

  // 部品（輪郭と落ち影を持つ層）
  function sprite(fn, edge, shadow) {
    const prev = g, keep = [bx0, by0, bx1, by1], buf = new Uint32Array(A);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) idx.push(i);
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (shadow && (buf[i - N * 2 - 1] || buf[i - N * 3 - 2])) sh.push(i);
      }
    }
    g = prev; [bx0, by0, bx1, by1] = keep;
    return { buf, idx: Int32Array.from(idx), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge === 0 ? 0 : C(edge || "#2b1426") };
  }
  function shade(c) {
    return (0xff000000 | ((c >> 16 & 255) * 0.76) << 16 | ((c >> 8 & 255) * 0.66) << 8 | ((c & 255) * 0.72)) >>> 0;
  }
  function blit(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, sh = s.sh, ol = s.ol, buf = s.buf;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d; if (g[j]) g[j] = shade(g[j]); }
    if (s.line) for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = s.line; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = buf[idx[i]];
    if (idx.length) {
      for (let i = 0; i < idx.length; i += 7) {
        const j = idx[i] + d, x = j % N, y = (j / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
      const first = idx[0] + d, last = idx[idx.length - 1] + d;
      by0 = Math.min(by0, (first / N) | 0); by1 = Math.max(by1, (last / N) | 0);
      bx0 = Math.max(1, bx0 - 6); bx1 = Math.min(N - 2, bx1 + 6);
    }
  }
  function part(fn, edge, shadow) { blit(sprite(fn, edge, shadow)); }
  // 斜めに流れる照り返し
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? (0xff000000 | (30 + (n >> 16 & 255) * 0.2) << 16 | (10 + (n >> 8 & 255) * 0.15) << 8 | (26 + (n & 255) * 0.22)) >>> 0 : 0;
        }
        out[i] = c;
      }
    }
  }
  function set(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 湯気（輪郭の後に重ねる。物の上は市松で透ける）
  function steam(x, y, h, f, seed, wide) {
    const core = C("#ffffff"), mid = C("#e3e1f3"), edge = C("#a49fc6");
    for (let k = 0; k < h; k++) {
      const q = k / h;
      let ph = (q * 1.4 - f / 24 + seed * 0.37) % 1;
      if (ph < 0) ph += 1;
      if (ph > 0.76) continue;
      const w = Math.sin(Math.PI * ph / 0.76) * (1 + (wide || 2.2) * Math.sin(Math.PI * Math.min(1, q * 0.85 + 0.12)));
      if (w < 0.9) continue;
      const cx = x + Math.sin(k * 0.17 - f * Math.PI / 12 + seed * 2.1) * (1.4 + q * 3.6);
      const lo = Math.round(cx - w), hi = Math.round(cx + w), yy = y - k;
      for (let px = lo; px <= hi; px++) {
        if (fb[yy * N + px] && ((px + yy) & 1)) continue;
        set(px, yy, px === lo || px === hi ? edge : px < cx ? core : mid);
      }
    }
  }
  // 十字のきらめき
  function star(x, y, f, when, col, size) {
    const t = (f - when + 48) % 48;
    if (t >= 10) return;
    const r = Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (size || 1));
    const white = C("#ffffff"), tip = C(col || "#ffd43c"), rim = C("#b97a1c");
    const pts = [[0, 0, white], [1, 1, tip], [-1, -1, tip], [1, -1, tip], [-1, 1, tip]];
    for (let n = 1; n <= r; n++) {
      const c = n > r * 0.55 ? tip : white;
      pts.push([n, 0, c], [-n, 0, c], [0, n, c], [0, -n, c]);
    }
    for (const [a, b] of pts) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + a + i, py = y + b + j;
      if (!out[py * N + px]) set(px, py, rim);
    }
    for (const [a, b, c] of pts) set(x + a, y + b, c);
  }

  const CUP = R("7c80a4 9ea4c2 c2c6dc dee1ee f1f3f9 fcfdff ffffff");
  const AI = R("080c34 101850 1a2872 283c96 3c58b2 5c7ccc 8cacea");
  const TEA = R("46640a 648808 86ac0e a8cc18 c6e42c dcf456 eefc92 fbffc8");
  const LACQ = R("240804 3c1006 581c0a 762a0e 963e16 b45822 d47c38");
  const LEAF = R("0a3012 12501c 207026 349430 56b63c 8cd458 c4ee88");

  // 染付の模様
  function body(u, s, x, y) {
    const th = Math.asin(u), t = lit(u) + 0.14 - s * 0.1 + (u > -0.68 && u < -0.56 ? 0.22 : 0);
    if ((s > 0.09 && s < 0.13) || (s > 0.15 && s < 0.165)) return tone(AI, lit(u) + 0.08, x, y);
    if (s > 0.46 && s < 0.485) return tone(AI, lit(u) + 0.1, x, y);
    if (s >= 0.5 && s < 0.86) {
      const a = th * 5.6, row = (s - 0.5) * 11.5;
      let ring = 9;
      for (let k = Math.floor(row) + 2; k >= Math.floor(row); k--) {
        const off = (k & 1) * 0.5, c = Math.floor(a + off) + 0.5 - off;
        const d = Math.hypot((a - c) * 1.9, (row - k) * 1.5);
        if (d < 1.12) ring = d;
      }
      const q = ring * 3;
      if (ring !== 9 && q - Math.floor(q) < 0.42) return tone(AI, lit(u) + 0.02, x, y);
      return tone(CUP, t, x, y);
    }
    if (s >= 0.86 && s < 0.9) return tone(AI, lit(u), x, y);
    if (s > 0.22 && s < 0.4) {
      const a = (th * 2.6 % 2 + 2) % 2 - 1, v = (s - 0.31) / 0.09;
      const petal = Math.hypot(a * 2.1, v) * (1 + 0.32 * Math.cos(Math.atan2(v, a * 2.1) * 5));
      if (petal < 0.3) return tone(CUP, t + 0.1, x, y);
      if (petal < 1.05) return tone(AI, lit(u) + 0.2 - (petal > 0.8 ? 0.14 : 0), x, y);
    }
    return tone(CUP, t, x, y);
  }

  function build() {
    const base = sprite(() => {
      // 茶托
      part(() => {
        vessel(74, 130, 139, s => 62 - s * s * 14, s => 19 - s * 3, (u, s, x, y) => tone(LACQ, lit(u) - 0.16 - s * 0.14 + (noise(x * 0.08, y * 0.6) - 0.5) * 0.2, x, y));
        face(74, 130, 62, 19, LACQ, 0.7, (x, y) => (noise(x * 0.05, y * 0.55) - 0.5) * 0.3);
        face(74, 130, 51, 14.5, LACQ, 0.46, (x, y) => (noise(x * 0.05, y * 0.55) - 0.5) * 0.26, -0.12);
        arc(74, 130, 60, 17.6, 3.4, 4.6, LACQ[12], 1);
        arc(74, 130, 60, 17.6, 0.4, 1.5, LACQ[11], 1);
      }, "#140400");
      face(77, 131, 39, 11, LACQ, 0.12, null, 0.05);
      // 湯呑み
      part(() => {
        vessel(73, 127, 131, () => 27, () => 8, (u, s, x, y) => tone(CUP, lit(u) - 0.14, x, y));
      }, "#1c2044");
      part(() => {
        vessel(73, 52, 118, s => 39 - s * 3 - (s > 0.82 ? Math.pow(s - 0.82, 2) * 190 : 0), () => 12, body);
        face(73, 52, 39, 12.5, CUP, 0.88, null, 0.1);
        face(73, 52.5, 35, 10.2, CUP, 0.4, null, -0.32);
        face(73, 55, 32.5, 8, TEA, 0.56, (x, y) => (noise(x * 0.12, y * 0.25) - 0.5) * 0.16, 0.22);
        arc(73, 55, 31, 7.2, 0.15, 3, TEA[12], 1);
      }, "#1c2044", true);
      curve([[38, 62], [38, 88], [40, 110]], C("#ffffff"), 2);
      arc(73, 52, 37, 11.4, 3.4, 4.5, C("#ffffff"), 1);
      // 茶葉
      part(() => {
        leaf(120, 138, 31, 10, -0.52, LEAF, true);
        leaf(120, 138, 27, 8.5, 0.12, LEAF, true);
        tube([[113, 142], [121, 138]], 1.4, LEAF);
      }, "#052008", true);
      part(() => leaf(22, 137, 21, 7, 0.34, LEAF, true), "#052008", true);
    }, "#1a0c18");
    return { base };
  }

  function draw(S, f) {
    blit(S.base);
    // 茶面のきらめき
    const a = f * TAU / 48;
    arc(73, 55.5, 22, 5, a, a + 1.2, TEA[10], 1);
    arc(73, 55.5, 13, 3, a + 3, a + 4, TEA[11], 1);
    for (let i = 0; i < 7; i++) put(73 + Math.cos(i * 2.4 + a) * (9 + i * 2.6), 55.5 + Math.sin(i * 2.4 + a) * (2 + i * 0.7), TEA[13]);
    // 茶柱
    const bob = Math.round(Math.sin(f * TAU / 24));
    arc(79, 57, 6 + bob, 2, 0, TAU, TEA[11], 1);
    part(() => {
      tube([[79 + bob * 0.5, 57 + bob], [80, 47 + bob]], [2.2, 1.5], LEAF);
      put(79, 49 + bob, LEAF[11]);
    }, "#1c3404");
  }
  function fx(f) {
    steam(56, 46, 33, f, 0, 2.6);
    steam(75, 42, 30, f, 1, 2.8);
    steam(96, 46, 33, f, 2, 2.4);
    star(60, 54, f, 5, "#d8ff60", 0.9);
    star(40, 76, f, 19, "#cfc4ff");
    star(137, 124, f, 33, "#d8ff60", 0.8);
  }

  let S = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!S) S = build();
    g = fb;
    fb.fill(0);
    draw(S, f);
    finish();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_green_tea_hot_hi;
},
function(){
const drink_black_tea_lemon_hi = (() => {
  // ホットレモンティー　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexes = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 色と階調
  function C(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16 | Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8 | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function R(list) {
    const s = list.split(" ").map(h => C("#" + h)), o = [];
    for (let i = 0; i < s.length - 1; i++) o.push(s[i], mix(s[i], s[i + 1], 0.5));
    o.push(s[s.length - 1]);
    return o;
  }
  function tone(r, t, x, y) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 凹凸の質感（左上からの光）
  // 基本図形
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function at(x, y) { return g[Math.round(y) * N + Math.round(x)]; }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 丸みのある立体
  function ball(cx, cy, rx, ry, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 平らな楕円面
  function face(cx, cy, rx, ry, r, base, tex, grad) {
    const gr = grad === undefined ? 0.13 : grad;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return tone(r, base - gr * (u * 0.7 + v) + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // ふちに面取りのある多角形
  function poly(p, r, base, o) {
    o = o || {};
    const bev = o.bev === undefined ? 3 : o.bev, k = o.k === undefined ? 0.28 : o.k, gr = o.g === undefined ? 0.18 : o.g;
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const sign = area > 0 ? 1 : -1;
    scan(a, b, c, d, (x, y) => {
      let inside = false, best = 1e9, lit = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, L = ex * ex + ey * ey || 1;
        let s = ((x - xj) * ex + (y - yj) * ey) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = x - xj - ex * s, qy = y - yj - ey * s, dist = qx * qx + qy * qy;
        if (dist < best) { best = dist; const len = Math.sqrt(L); lit = sign * (ey * -0.55 - ex * -0.83) / len; }
      }
      if (!inside) return 0;
      let t = base - gr * ((x - (a + c) / 2) / (c - a || 1) * 0.7 + (y - (b + d) / 2) / (d - b || 1));
      const e = Math.sqrt(best);
      if (e < bev) t += k * lit * (1 - e / bev);
      if (o.tex) t += o.tex(x, y);
      return tone(r, t, x, y);
    });
  }
  // 太さのある曲がった棒
  function tube(p, rad, r, tex, gloss) {
    const seg = [];
    let a = 999, b = 999, c = -999, d = -999, len = 0;
    for (let i = 0; i < p.length - 1; i++) {
      const r0 = Array.isArray(rad) ? rad[i] : rad, r1 = Array.isArray(rad) ? rad[i + 1] : rad;
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], L = Math.hypot(dx, dy) || 1;
      seg.push([p[i][0], p[i][1], dx, dy, r0, r1, len, L]);
      len += L;
      const m = Math.max(r0, r1) + 1;
      a = Math.min(a, p[i][0] - m, p[i + 1][0] - m); c = Math.max(c, p[i][0] + m, p[i + 1][0] + m);
      b = Math.min(b, p[i][1] - m, p[i + 1][1] - m); d = Math.max(d, p[i][1] + m, p[i + 1][1] + m);
    }
    scan(a, b, c, d, (x, y) => {
      let best = 1, nx = 0, ny = 0, at = 0;
      let hit = false;
      for (const s of seg) {
        let q = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[7] * s[7]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = x - s[0] - q * s[2], ey = y - s[1] - q * s[3], w = s[4] + (s[5] - s[4]) * q + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w);
        if (dd <= best) { best = dd; nx = ex / w; ny = ey / w; at = s[6] + q * s[7]; hit = true; }
      }
      if (!hit) return 0;
      const nz = Math.sqrt(1 - best);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (best > 0.65 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y, at);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // ふちが不規則な塊
  function blob(cx, cy, rx, ry, wob, seed, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) * (1 + wob * 1.3) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const th = Math.atan2(v, u);
      const f = 1 + wob * (0.55 * Math.sin(3 * th + seed) + 0.4 * Math.sin(5 * th + seed * 2.3) + 0.3 * Math.sin(9 * th + seed * 4.1));
      u /= f; v /= f;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 回転体（器の外側）。w(s)=半幅, e(s)=手前のふくらみ, fn(u,s,x,y)=色
  function vessel(cx, top, bot, w, e, fn) {
    const H = bot - top;
    for (let x = Math.floor(cx - 80); x <= cx + 80; x++) {
      for (let s = 0; s <= 1; s += 0.5 / H) {
        const u = (x - cx) / w(s);
        if (u < -1 || u > 1) continue;
        const y = Math.round(top + s * H + e(s) * Math.sqrt(1 - u * u));
        put(x, y, fn(u, s, x, y));
      }
    }
  }
  const lit = u => 0.52 - 0.3 * u + 0.24 * (Math.sqrt(1 - u * u) - 0.62) + (u > 0.82 ? (u - 0.82) * 0.9 : 0);
  // 皿（側面・ふち・くぼみ）
  function plate(cx, cy, rx, ry, depth, r, lip, wellT) {
    for (let k = depth; k >= 1; k--) face(cx, cy + k, rx - (k === depth ? 5 : k > depth - 3 ? 2 : 0), ry - (k === depth ? 2 : 0), r, 0.18 + (depth - k) * 0.035, null, 0.1);
    face(cx, cy, rx, ry, r, 0.8, null, 0.14);
    const ix = rx - lip, iy = ry - lip * 0.7;
    scan(cx - ix, cy - iy, cx + ix, cy + iy + 1, (x, y) => {
      const u = (x - cx) / ix, v = (y - cy - 1) / iy, d = u * u + v * v;
      if (d > 1) return 0;
      return tone(r, (wellT === undefined ? 0.7 : wellT) + 0.3 * d * d * (u * 0.5 + v * 0.8) - (d > 0.9 && v < 0 ? 0.12 : 0), x, y);
    });
    arc(cx, cy, rx - 2, ry - 1.5, Math.PI * 1.02, Math.PI * 1.42, r[r.length - 1], 1);
    arc(cx, cy, rx - 2, ry - 1.5, Math.PI * 0.18, Math.PI * 0.42, r[r.length - 1], 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a - h, y + b - h, c);
    }
  }
  function curve(p, c, w) {
    let px = p[0][0], py = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3));
        line(px, py, q[0], q[1], c, w);
        px = q[0]; py = q[1];
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(x, y, x, y, c, w);
    }
  }
  function dot(x, y, rx, ry, c) {
    scan(x - rx, y - ry, x + rx, y + ry, (i, j) => {
      const u = (i - x) / (rx + 0.3), v = (j - y) / (ry + 0.3);
      return u * u + v * v <= 1 ? c : 0;
    });
  }
  // とがった葉（中央の筋つき）
  function leaf(x, y, len, wid, ang, r, serr) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    scan(x - len, y - len, x + len, y + len, (i, j) => {
      const a = ((i - x) * ca + (j - y) * sa) / len, b = (j - y) * ca - (i - x) * sa;
      if (a < 0 || a > 1) return 0;
      const half = wid * Math.sin(Math.PI * Math.pow(a, 0.75)) * (serr ? 0.82 + 0.3 * Math.abs(Math.sin(a * 17)) : 1) + 0.3;
      if (Math.abs(b) > half) return 0;
      const side = b / half;
      let t = 0.55 - side * (ca > 0 ? 0.24 : -0.24) + a * 0.14;
      if (Math.abs(b) < 0.6 && a < 0.82) t += 0.3;
      else if (Math.abs(((a * len - Math.abs(b) * 0.9) % 5 + 5) % 5) < 1 && Math.abs(side) < 0.75) t += 0.14;
      return tone(r, t, i, j);
    });
  }

  // 部品（輪郭と落ち影を持つ層）
  function sprite(fn, edge, shadow) {
    const prev = g, keep = [bx0, by0, bx1, by1], buf = new Uint32Array(A);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) idx.push(i);
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (shadow && (buf[i - N * 2 - 1] || buf[i - N * 3 - 2])) sh.push(i);
      }
    }
    g = prev; [bx0, by0, bx1, by1] = keep;
    return { buf, idx: Int32Array.from(idx), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge === 0 ? 0 : C(edge || "#2b1426") };
  }
  function shade(c) {
    return (0xff000000 | ((c >> 16 & 255) * 0.76) << 16 | ((c >> 8 & 255) * 0.66) << 8 | ((c & 255) * 0.72)) >>> 0;
  }
  function blit(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, sh = s.sh, ol = s.ol, buf = s.buf;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d; if (g[j]) g[j] = shade(g[j]); }
    if (s.line) for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = s.line; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = buf[idx[i]];
    if (idx.length) {
      for (let i = 0; i < idx.length; i += 7) {
        const j = idx[i] + d, x = j % N, y = (j / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
      const first = idx[0] + d, last = idx[idx.length - 1] + d;
      by0 = Math.min(by0, (first / N) | 0); by1 = Math.max(by1, (last / N) | 0);
      bx0 = Math.max(1, bx0 - 6); bx1 = Math.min(N - 2, bx1 + 6);
    }
  }
  function part(fn, edge, shadow) { blit(sprite(fn, edge, shadow)); }
  // 斜めに流れる照り返し
  function shine(s, pos, w, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), white = C("#fffbe6");
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + d, x = j % N, y = (j / N) | 0, k = x + y * 0.6 - pos;
      if (k < 0 || k >= w || g[j] !== s.buf[s.idx[i]]) continue;
      const c = g[j];
      if ((c & 255) * 0.3 + (c >> 8 & 255) * 0.6 + (c >> 16 & 255) * 0.1 < 48) continue;
      g[j] = mix(c, white, k > w * 0.3 && k < w * 0.7 ? 0.55 : 0.28);
    }
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? (0xff000000 | (30 + (n >> 16 & 255) * 0.2) << 16 | (10 + (n >> 8 & 255) * 0.15) << 8 | (26 + (n & 255) * 0.22)) >>> 0 : 0;
        }
        out[i] = c;
      }
    }
  }
  function set(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 湯気（輪郭の後に重ねる。物の上は市松で透ける）
  function steam(x, y, h, f, seed, wide) {
    const core = C("#ffffff"), mid = C("#e3e1f3"), edge = C("#a49fc6");
    for (let k = 0; k < h; k++) {
      const q = k / h;
      let ph = (q * 1.4 - f / 24 + seed * 0.37) % 1;
      if (ph < 0) ph += 1;
      if (ph > 0.76) continue;
      const w = Math.sin(Math.PI * ph / 0.76) * (1 + (wide || 2.2) * Math.sin(Math.PI * Math.min(1, q * 0.85 + 0.12)));
      if (w < 0.9) continue;
      const cx = x + Math.sin(k * 0.17 - f * Math.PI / 12 + seed * 2.1) * (1.4 + q * 3.6);
      const lo = Math.round(cx - w), hi = Math.round(cx + w), yy = y - k;
      for (let px = lo; px <= hi; px++) {
        if (fb[yy * N + px] && ((px + yy) & 1)) continue;
        set(px, yy, px === lo || px === hi ? edge : px < cx ? core : mid);
      }
    }
  }
  // 十字のきらめき
  function star(x, y, f, when, col, size) {
    const t = (f - when + 48) % 48;
    if (t >= 10) return;
    const r = Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (size || 1));
    const white = C("#ffffff"), tip = C(col || "#ffd43c"), rim = C("#b97a1c");
    const pts = [[0, 0, white], [1, 1, tip], [-1, -1, tip], [1, -1, tip], [-1, 1, tip]];
    for (let n = 1; n <= r; n++) {
      const c = n > r * 0.55 ? tip : white;
      pts.push([n, 0, c], [-n, 0, c], [0, n, c], [0, -n, c]);
    }
    for (const [a, b] of pts) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + a + i, py = y + b + j;
      if (!out[py * N + px]) set(px, py, rim);
    }
    for (const [a, b, c] of pts) set(x + a, y + b, c);
  }

  const CHINA = R("807ea6 a4a2c2 c6c5da e0dfee f3f3f9 fdfdff ffffff");
  const GOLD = R("6a3e04 9a6408 c88e10 e8b424 fcd848 fff090 fffcd8");
  const TEA = R("3c0c00 601a00 8a2e00 b44600 d86204 f08010 fca42c ffc858");
  const LEMON = R("b87a00 dc9c00 f4bc00 ffd814 ffe84c fff48c fffcd0");
  const BLUE = R("1a2c7c 2c48a8 4a6cd0 7898ec aac4fc");
  const GREEN = R("14481c 24702a 3c983a 64bc50 9cdc74");

  function blossom(x, y, s) {
    leaf(x, y, s * 2.6, s * 0.9, 0.35, GREEN);
    leaf(x, y, s * 2.4, s * 0.9, 2.9, GREEN);
    for (let k = 0; k < 5; k++) dot(x + Math.cos(k * TAU / 5 - 1.57) * s * 0.85, y + Math.sin(k * TAU / 5 - 1.57) * s * 0.85, s * 0.62, s * 0.62, BLUE[k === 0 || k === 4 ? 6 : 3]);
    dot(x, y, s * 0.45, s * 0.45, GOLD[9]);
  }

  function build() {
    const base = sprite(() => {
      // ソーサー
      part(() => plate(79, 123, 70, 24, 7, CHINA, 13, 0.7), "#242048");
      arc(79, 123, 69, 23.4, 0, TAU, GOLD[6], 1);
      arc(79, 123, 56, 18, 0, TAU, GOLD[7], 1);
      for (let i = 0; i < 22; i++) {
        const a = i * TAU / 22;
        dot(79 + Math.cos(a) * 62.5, 123 + Math.sin(a) * 20.6, 1.2, 0.8, BLUE[i % 2 ? 4 : 2]);
      }
      face(80, 126, 38, 10, CHINA, 0.24, null, 0.06);
      // 取っ手
      part(() => {
        const p = [[112, 80], [126, 72], [139, 76], [141, 89], [131, 100], [106, 109]];
        tube(p, [4.6, 5, 5.2, 4.8, 4.4, 4], CHINA, null, 1.2);
        curve([[114, 77], [127, 69], [138, 72], [144, 82]], GOLD[8], 1);
        curve([[137, 87], [129, 95], [113, 102]], CHINA[3], 1);
      }, "#242048", true);
      // 高台
      part(() => vessel(74, 117, 123, s => 23 + s * 3, () => 7, (u, s, x, y) => tone(s > 0.6 ? GOLD : CHINA, lit(u) + 0.02, x, y)), "#2c1c40", true);
      // カップ
      part(() => {
        vessel(74, 71, 106, s => 50 * Math.sqrt(1 - s * s * 0.72), s => 17 * Math.sqrt(1 - s * s * 0.66), (u, s, x, y) => {
          if (s < 0.055) return tone(GOLD, lit(u) + 0.14, x, y);
          if (s > 0.12 && s < 0.14) return tone(GOLD, lit(u) + 0.04, x, y);
          return tone(CHINA, lit(u) + 0.18 - s * 0.16 + (u > -0.68 && u < -0.56 ? 0.22 : 0), x, y);
        });
        blossom(70, 108, 5.4);
        blossom(41, 100, 3.8);
        blossom(103, 100, 3.8);
        for (const [x, y] of [[55, 109], [87, 112], [56, 99], [89, 99], [31, 92], [114, 92]]) { dot(x, y, 1, 1, BLUE[4]); put(x, y, BLUE[8]); }
        face(74, 71, 50, 17, CHINA, 0.9, null, 0.1);
        arc(74, 71, 49.5, 16.6, 0, TAU, GOLD[8], 1);
        face(74, 71.5, 45.5, 14.4, CHINA, 0.4, null, -0.3);
        face(74, 74, 42.5, 11.8, TEA, 0.58, (x, y) => (noise(x * 0.08, y * 0.2) - 0.5) * 0.16, 0.26);
        arc(74, 74, 41, 11, 0.15, 3, TEA[13], 1);
        arc(74, 74, 41, 11, 3.4, 6, TEA[5], 1);
      }, "#242048", true);
      curve([[29, 82], [34, 96], [43, 106]], C("#ffffff"), 2);
      arc(74, 71, 47.5, 15.6, 3.4, 4.4, C("#ffffff"), 1);
      // 金のスプーン
      part(() => {
        tube([[104, 138], [120, 133], [138, 125], [146, 119]], [1.6, 1.8, 2.4, 3.2], GOLD, null, 1);
        blob(99, 139, 11, 6, 0.02, 1, GOLD, null, -0.28, 1.2);
        ball(98, 139, 7.4, 3.6, GOLD, (x, y) => (x + y > 238 ? 0.2 : -0.22), -0.28);
        put(94, 136, C("#fffcd8")); put(95, 136, C("#fffcd8"));
      }, "#3c2000", true);
    }, "#1a0c18");
    const lemon = sprite(() => {
      part(() => {
        face(77, 75, 26, 9.6, LEMON, 0.34, null, 0.12);
        face(77, 73, 26, 9.4, LEMON, 0.56);
        face(77, 73, 23, 8, LEMON, 0.96, null, 0.04);
        for (let k = 0; k < 9; k++) {
          const a0 = k * TAU / 9 + 0.1, a1 = a0 + TAU / 9 - 0.12, am = (a0 + a1) / 2;
          poly([[77 + Math.cos(am) * 3, 73 + Math.sin(am) * 1], [77 + Math.cos(a0) * 20.5, 73 + Math.sin(a0) * 6.9], [77 + Math.cos(am) * 21.5, 73 + Math.sin(am) * 7.3], [77 + Math.cos(a1) * 20.5, 73 + Math.sin(a1) * 6.9]], LEMON, 0.6, { bev: 1.5, k: 0.2 });
          put(77 + Math.cos(am) * 13, 73 + Math.sin(am) * 4.4, LEMON[12]);
          put(77 + Math.cos(am) * 16, 73 + Math.sin(am) * 5.4, LEMON[11]);
        }
        dot(77, 73, 2.4, 1, LEMON[12]);
        put(66, 68, C("#ffffff")); put(67, 68, C("#ffffff")); put(65, 69, C("#ffffff"));
      }, "#7a3c00", true);
    }, "#8a3c00");
    const cup = { idx: base.idx.filter(i => { const y = i / N | 0, x = i % N, u = (x - 74) / 50; return u > -1 && u < 1 && y > 56 && y < 72 + 36 * Math.sqrt(1 - u * u); }), buf: base.buf };
    return { base, lemon, cup };
  }

  function draw(S, f) {
    blit(S.base);
    const a = f * TAU / 48;
    arc(74, 74.5, 37, 9.4, a, a + 1.1, TEA[10], 1);
    arc(74, 74.5, 34, 8.4, a + 3.1, a + 3.9, TEA[12], 1);
    for (let i = 0; i < 6; i++) put(74 + Math.cos(i * 1.9 - a) * 35, 74.5 + Math.sin(i * 1.9 - a) * 9, TEA[14]);
    const t = f * TAU / 24;
    const dx = Math.round(Math.sin(a) * 3), dy = Math.round(Math.sin(t) * 1.2);
    arc(77 + dx, 75.5, 28.5, 10, 0.2, 2.9, TEA[11], 1);
    blit(S.lemon, dx, dy);
    shine(S.cup, 24 + f * 6.2, 6);
  }
  function fx(f) {
    steam(54, 66, 46, f, 0, 2.4);
    steam(76, 58, 46, f, 1, 2.8);
    steam(98, 66, 46, f, 2, 2.4);
    star(30, 80, f, 4, "#ffd43c", 0.9);
    star(122, 70, f, 18, "#ffd43c");
    star(94, 72, f, 30, "#ffd43c", 0.8);
    star(130, 128, f, 40, "#ffd43c", 0.8);
  }

  let S = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!S) S = build();
    g = fb;
    fb.fill(0);
    draw(S, f);
    finish();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_black_tea_lemon_hi;
},
function(){
const drink_strawberry_smoothie_hi = (() => {
  // いちごスムージー　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexes = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 色と階調
  function C(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16 | Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8 | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function R(list) {
    const s = list.split(" ").map(h => C("#" + h)), o = [];
    for (let i = 0; i < s.length - 1; i++) o.push(s[i], mix(s[i], s[i + 1], 0.5));
    o.push(s[s.length - 1]);
    return o;
  }
  function tone(r, t, x, y) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 凹凸の質感（左上からの光）
  // 基本図形
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function at(x, y) { return g[Math.round(y) * N + Math.round(x)]; }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 丸みのある立体
  function ball(cx, cy, rx, ry, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 平らな楕円面
  function face(cx, cy, rx, ry, r, base, tex, grad) {
    const gr = grad === undefined ? 0.13 : grad;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return tone(r, base - gr * (u * 0.7 + v) + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // ふちに面取りのある多角形
  // 太さのある曲がった棒
  function tube(p, rad, r, tex, gloss) {
    const seg = [];
    let a = 999, b = 999, c = -999, d = -999, len = 0;
    for (let i = 0; i < p.length - 1; i++) {
      const r0 = Array.isArray(rad) ? rad[i] : rad, r1 = Array.isArray(rad) ? rad[i + 1] : rad;
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], L = Math.hypot(dx, dy) || 1;
      seg.push([p[i][0], p[i][1], dx, dy, r0, r1, len, L]);
      len += L;
      const m = Math.max(r0, r1) + 1;
      a = Math.min(a, p[i][0] - m, p[i + 1][0] - m); c = Math.max(c, p[i][0] + m, p[i + 1][0] + m);
      b = Math.min(b, p[i][1] - m, p[i + 1][1] - m); d = Math.max(d, p[i][1] + m, p[i + 1][1] + m);
    }
    scan(a, b, c, d, (x, y) => {
      let best = 1, nx = 0, ny = 0, at = 0;
      let hit = false;
      for (const s of seg) {
        let q = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[7] * s[7]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = x - s[0] - q * s[2], ey = y - s[1] - q * s[3], w = s[4] + (s[5] - s[4]) * q + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w);
        if (dd <= best) { best = dd; nx = ex / w; ny = ey / w; at = s[6] + q * s[7]; hit = true; }
      }
      if (!hit) return 0;
      const nz = Math.sqrt(1 - best);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (best > 0.65 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y, at);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // ふちが不規則な塊
  function blob(cx, cy, rx, ry, wob, seed, r, tex, rot, gloss) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), M = Math.max(rx, ry) * (1 + wob * 1.3) + 1;
    scan(cx - M, cy - M, cx + M, cy + M, (x, y) => {
      const dx = x - cx, dy = y - cy;
      let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const th = Math.atan2(v, u);
      const f = 1 + wob * (0.55 * Math.sin(3 * th + seed) + 0.4 * Math.sin(5 * th + seed * 2.3) + 0.3 * Math.sin(9 * th + seed * 4.1));
      u /= f; v /= f;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.5 + 0.34 * (-0.55 * nx - 0.68 * ny) + 0.36 * (nz - 0.5);
      if (d > 0.72 && ny > 0.3) t += 0.09;
      if (tex) t += tex(x, y);
      if (gloss) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 9 * gloss; }
      return tone(r, t, x, y);
    });
  }
  // 回転体（器の外側）。w(s)=半幅, e(s)=手前のふくらみ, fn(u,s,x,y)=色
  function vessel(cx, top, bot, w, e, fn) {
    const H = bot - top;
    for (let x = Math.floor(cx - 80); x <= cx + 80; x++) {
      for (let s = 0; s <= 1; s += 0.5 / H) {
        const u = (x - cx) / w(s);
        if (u < -1 || u > 1) continue;
        const y = Math.round(top + s * H + e(s) * Math.sqrt(1 - u * u));
        put(x, y, fn(u, s, x, y));
      }
    }
  }
  const lit = u => 0.52 - 0.3 * u + 0.24 * (Math.sqrt(1 - u * u) - 0.62) + (u > 0.82 ? (u - 0.82) * 0.9 : 0);
  // 皿（側面・ふち・くぼみ）
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a - h, y + b - h, c);
    }
  }
  function curve(p, c, w) {
    let px = p[0][0], py = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3));
        line(px, py, q[0], q[1], c, w);
        px = q[0]; py = q[1];
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(x, y, x, y, c, w);
    }
  }
  function dot(x, y, rx, ry, c) {
    scan(x - rx, y - ry, x + rx, y + ry, (i, j) => {
      const u = (i - x) / (rx + 0.3), v = (j - y) / (ry + 0.3);
      return u * u + v * v <= 1 ? c : 0;
    });
  }
  // とがった葉（中央の筋つき）
  function leaf(x, y, len, wid, ang, r, serr) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    scan(x - len, y - len, x + len, y + len, (i, j) => {
      const a = ((i - x) * ca + (j - y) * sa) / len, b = (j - y) * ca - (i - x) * sa;
      if (a < 0 || a > 1) return 0;
      const half = wid * Math.sin(Math.PI * Math.pow(a, 0.75)) * (serr ? 0.82 + 0.3 * Math.abs(Math.sin(a * 17)) : 1) + 0.3;
      if (Math.abs(b) > half) return 0;
      const side = b / half;
      let t = 0.55 - side * (ca > 0 ? 0.24 : -0.24) + a * 0.14;
      if (Math.abs(b) < 0.6 && a < 0.82) t += 0.3;
      else if (Math.abs(((a * len - Math.abs(b) * 0.9) % 5 + 5) % 5) < 1 && Math.abs(side) < 0.75) t += 0.14;
      return tone(r, t, i, j);
    });
  }

  // 部品（輪郭と落ち影を持つ層）
  function sprite(fn, edge, shadow) {
    const prev = g, keep = [bx0, by0, bx1, by1], buf = new Uint32Array(A);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) idx.push(i);
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (shadow && (buf[i - N * 2 - 1] || buf[i - N * 3 - 2])) sh.push(i);
      }
    }
    g = prev; [bx0, by0, bx1, by1] = keep;
    return { buf, idx: Int32Array.from(idx), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge === 0 ? 0 : C(edge || "#2b1426") };
  }
  function shade(c) {
    return (0xff000000 | ((c >> 16 & 255) * 0.76) << 16 | ((c >> 8 & 255) * 0.66) << 8 | ((c & 255) * 0.72)) >>> 0;
  }
  function blit(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, sh = s.sh, ol = s.ol, buf = s.buf;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d; if (g[j]) g[j] = shade(g[j]); }
    if (s.line) for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = s.line; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = buf[idx[i]];
    if (idx.length) {
      for (let i = 0; i < idx.length; i += 7) {
        const j = idx[i] + d, x = j % N, y = (j / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
      const first = idx[0] + d, last = idx[idx.length - 1] + d;
      by0 = Math.min(by0, (first / N) | 0); by1 = Math.max(by1, (last / N) | 0);
      bx0 = Math.max(1, bx0 - 6); bx1 = Math.min(N - 2, bx1 + 6);
    }
  }
  function part(fn, edge, shadow) { blit(sprite(fn, edge, shadow)); }
  // 斜めに流れる照り返し
  function shine(s, pos, w, dx, dy) {
    const d = (dy || 0) * N + (dx || 0), white = C("#fffbe6");
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + d, x = j % N, y = (j / N) | 0, k = x + y * 0.6 - pos;
      if (k < 0 || k >= w || g[j] !== s.buf[s.idx[i]]) continue;
      const c = g[j];
      if ((c & 255) * 0.3 + (c >> 8 & 255) * 0.6 + (c >> 16 & 255) * 0.1 < 48) continue;
      g[j] = mix(c, white, k > w * 0.3 && k < w * 0.7 ? 0.55 : 0.28);
    }
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? (0xff000000 | (30 + (n >> 16 & 255) * 0.2) << 16 | (10 + (n >> 8 & 255) * 0.15) << 8 | (26 + (n & 255) * 0.22)) >>> 0 : 0;
        }
        out[i] = c;
      }
    }
  }
  function set(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 湯気（輪郭の後に重ねる。物の上は市松で透ける）
  // 十字のきらめき
  function star(x, y, f, when, col, size) {
    const t = (f - when + 48) % 48;
    if (t >= 10) return;
    const r = Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (size || 1));
    const white = C("#ffffff"), tip = C(col || "#ffd43c"), rim = C("#b97a1c");
    const pts = [[0, 0, white], [1, 1, tip], [-1, -1, tip], [1, -1, tip], [-1, 1, tip]];
    for (let n = 1; n <= r; n++) {
      const c = n > r * 0.55 ? tip : white;
      pts.push([n, 0, c], [-n, 0, c], [0, n, c], [0, -n, c]);
    }
    for (const [a, b] of pts) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + a + i, py = y + b + j;
      if (!out[py * N + px]) set(px, py, rim);
    }
    for (const [a, b, c] of pts) set(x + a, y + b, c);
  }

  const PINK = R("8c1446 b4245c d83c72 f05c8a fa80a4 ffa4be ffc6d6 ffe4ec");
  const GLASS = R("6c78a8 90a0c8 b8c8e4 d8e6f6 eef6fd ffffff");
  const CREAM = R("9c8cb0 c0b0cc dcd0e2 f2eaf2 fdf9fb ffffff");
  const BERRY = R("4c0208 7c0610 b00c18 da1c20 f43828 ff6040 ff9470");
  const LEAF = R("0c3614 18581c 2c7c24 4ca42c 7ccc3c b4ec68");
  const WOOD = R("381408 52200a 70320e 8e4616 aa5e22 c47a34 dc9a4c");

  const width = s => 37 - s * 10;

  function berry(x, y) {
    part(() => {
      scan(x - 16, y - 16, x + 16, y + 16, (i, j) => {
        const v = (j - y) / 14.5;
        if (v < -1 || v > 1) return 0;
        const half = v < -0.4 ? 13 * Math.sqrt(Math.max(0, 1 - Math.pow((v + 0.4) / 0.62, 2))) : 13 * Math.sqrt(Math.max(0, 1 - Math.pow((v + 0.4) / 1.45, 2))) * (v > 0.5 ? 1 - (v - 0.5) * 0.45 : 1);
        const u = (i - x) / (half + 0.4);
        if (Math.abs(u) > 1) return 0;
        let t = 0.56 - u * 0.28 - v * 0.18 - u * u * 0.14;
        if (u < -0.2 && u > -0.62 && v > -0.7 && v < -0.1) t += 0.22;
        return tone(BERRY, t, i, j);
      });
      for (let r = 0; r < 5; r++) for (let k = -2; k <= 2; k++) {
        const px = x + k * 5.2 + (r & 1) * 2.6, py = y - 6 + r * 4.6;
        if (at(px, py) && at(px + 2, py + 2) && at(px - 2, py)) { put(px, py, C("#ffd454")); put(px, py + 1, BERRY[1]); put(px + 1, py, BERRY[9]); }
      }
      dot(x - 6, y - 6, 1.4, 2, C("#ffd8d0"));
      put(x - 6, y - 7, C("#ffffff"));
    }, "#2a0006", true);
    part(() => {
      for (const a of [3.0, 3.9, 4.75, 5.6, 0.15]) leaf(x, y - 13, 11, 3.2, a, LEAF);
      tube([[x, y - 13], [x - 2, y - 20]], 1.2, LEAF);
    }, "#062408", true);
  }
  function drop(x, y, r) {
    dot(x, y, r, r * 1.25, PINK[11]);
    put(x + r * 0.4, y + r * 1.2, PINK[3]); put(x - r * 0.2, y + r * 1.4, PINK[3]); put(x + r, y + r * 0.6, PINK[3]);
    put(x - r * 0.4, y - r * 0.5, C("#ffffff"));
    if (r > 1.4) put(x - r * 0.4 + 1, y - r * 0.5, C("#ffffff"));
  }

  function build() {
    const base = sprite(() => {
      part(() => {
        vessel(82, 137, 144, () => 52, () => 13, (u, s, x, y) => tone(WOOD, lit(u) - 0.2 - s * 0.16, x, y));
        face(82, 137, 52, 13, WOOD, 0.62, (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.34);
        arc(82, 137, 49, 11.4, 0, TAU, WOOD[10], 1);
      }, "#1c0802");
      face(84, 139, 33, 8, WOOD, 0.14, null, 0.05);
      // ストロー
      part(() => {
        tube([[89, 72], [110.5, 20]], 4.4, BERRY, null, 1.2);
        for (let k = 0; k < 5; k++) {
          const x = 93 + k * 3.7, y = 62.5 - k * 9;
          tube([[x, y], [x + 1.3, y - 3.2]], 4.2, CREAM, null, 1);
        }
        face(110.8, 19.6, 4.2, 2.3, BERRY, 0.3);
      }, "#2a0008", true);
      // グラス
      part(() => {
        vessel(82, 66, 131, width, s => 11 - s * 3, (u, s, x, y) => {
          let t = lit(u) + 0.04 - s * 0.1;
          if (s > 0.9) return tone(GLASS, lit(u) + 0.14 + (Math.abs(((x % 9) + 9) % 9 - 4) < 1 ? 0.22 : 0), x, y);
          const n = noise(x * 0.17, y * 0.17);
          t += (n - 0.5) * 0.2 + (hash(x, y) > 0.975 ? -0.22 : 0) + (s < 0.16 ? 0.14 : 0) + (s > 0.74 ? -0.08 : 0);
          if (u > -0.74 && u < -0.56) t += 0.26;
          if (u > 0.9) return tone(GLASS, 0.5, x, y);
          if (u < -0.9) return tone(GLASS, 0.82, x, y);
          return tone(PINK, t, x, y);
        });
        face(82, 66, 37, 11.4, GLASS, 0.86, null, 0.1);
        face(82, 66.5, 33.5, 9.2, PINK, 0.66, null, 0.2);
      }, "#241440", true);
      // ガラスの映り込み
      curve([[55, 80], [57, 100], [60, 122]], C("#ffffff"), 3);
      line(61, 126, 62, 128, C("#ffffff"), 3);
      curve([[65, 82], [67, 98]], PINK[13], 1);
      curve([[108, 84], [105, 104], [102, 120]], GLASS[8], 1);
      // いちごのつぶつぶ
      for (let i = 0; i < 40; i++) {
        const x = 66 + hash(i, 61) * 38, y = 88 + hash(i, 63) * 40;
        put(x, y, i % 3 ? PINK[3] : BERRY[6]);
        if (i % 4 === 0) put(x + 1, y, PINK[3]);
      }
    }, "#1a0c18");
    const whip = sprite(() => {
      part(() => {
        const ring = (y, rx, ry, n, r) => {
          for (let i = 0; i < n; i++) {
            const a = i * TAU / n + y;
            ball(82 + Math.cos(a) * rx, y + Math.sin(a) * ry, r, r * 0.75, CREAM, () => 0.1);
          }
        };
        blob(82, 64, 33, 9, 0.05, 1, CREAM, () => 0.08);
        ring(62, 27, 6, 12, 8);
        ring(53, 19, 4.5, 9, 9);
        ring(44, 11, 3, 6, 8.5);
        ball(82, 37, 9, 8, CREAM, () => 0.1);
        tube([[82, 35], [85, 29], [91, 27]], [5, 2.8, 0.6], CREAM);
        curve([[55, 62], [68, 58], [84, 59], [100, 54]], CREAM[3], 1);
        curve([[65, 52], [78, 47], [90, 48], [99, 43]], CREAM[3], 1);
        curve([[73, 42], [83, 37], [92, 36]], CREAM[3], 1);
        curve([[56, 60], [68, 56], [83, 57]], CREAM[10], 1);
        curve([[66, 50], [77, 45], [88, 46]], CREAM[10], 1);
        tube([[60, 68], [59, 75], [59.5, 78]], [3.6, 2.2, 2.8], CREAM, () => 0.08);
        tube([[104, 67], [105, 73]], [3.2, 2.4], CREAM, () => 0.05);
      }, "#6a4a78", true);
      // 果肉ソース
      for (const [x, y] of [[72, 54], [92, 57], [80, 45], [66, 62], [98, 49], [86, 65]]) { dot(x, y, 1.6, 1, PINK[5]); put(x - 1, y - 1, PINK[10]); }
      berry(52, 55);
    }, "#1a0c18", true);
    const glass = { idx: base.idx.filter(i => { const y = i / N | 0, x = i % N; return y > 66 && y < 130 && x > 44 && x < 120; }), buf: base.buf };
    return { base, whip, glass };
  }

  const DROPS = [[64, 92, 2], [72, 112, 1.4], [97, 88, 1.8], [103, 100, 1.2], [88, 118, 2], [69, 76, 1.2], [94, 126, 1.2], [78, 97, 1]];
  function draw(S, f) {
    blit(S.base);
    for (const [x, y, r] of DROPS) drop(x, y, r);
    // すべり落ちる水滴
    const t = f % 48;
    const y = 80 + (t < 14 ? 0 : (t - 14) * 1.35);
    if (y < 124) {
      if (t >= 16) line(95, 80, 95, y - 3, PINK[11], 1);
      drop(95, y, t < 14 ? 1 + t * 0.11 : 2.4);
    }
    const bob = f % 24 < 12 ? 0 : -1;
    blit(S.whip, 0, bob);
    shine(S.glass, 40 + f * 5.6, 6);
  }
  function fx(f) {
    star(56, 108, f, 2, "#ffb4d0", 1.1);
    star(96, 45, f, 12, "#ffd43c");
    star(48, 49, f, 22, "#ffd43c", 0.9);
    star(111, 92, f, 32, "#ffb4d0");
    star(74, 30, f, 41, "#ffd43c", 0.8);
    star(132, 56, f, 7, "#ff9cc0", 0.8);
    star(30, 90, f, 27, "#ff9cc0", 0.8);
  }

  let S = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!S) S = build();
    g = fb;
    fb.fill(0);
    draw(S, f);
    finish();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_strawberry_smoothie_hi;
}
]);
