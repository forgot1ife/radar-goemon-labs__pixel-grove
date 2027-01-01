window.pixelBatch("9701-hi",[
function(){
const food_hamburg_plate_hi = (() => {
  // デミグラスハンバーグ　12fps・48コマ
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

  const WOOD = R("43190f 5e2a14 7a3b1a 965022 b0672c c8823a dea04e f0c070");
  const IRON = R("0b0810 140f1c 1f1a2a 2b2538 39324a 4b4460 6e6888 b4b0c8");
  const MEAT = R("260d08 3d150a 57210d 722f11 8c3f16 a5521d bd6b29 d48a3c");
  const SAUCE = R("240708 3c0b0c 58120e 761d11 962c14 b6451a d46a2a f09a52");
  const EGG = R("9d93bc bfb7d4 dcd7e8 efecf6 fbfaff ffffff");
  const YOLK = R("a84400 cc5e00 e87a04 f89a0c ffb81c ffd23a ffe868 fff6b0");
  const GREEN = R("0b2a14 14431b 1f5f22 2e7b2a 449832 64b33c 8fcc4c c0e470");
  const CARROT = R("7a2206 a23406 c84a0a e66410 f88420 ffa438 ffc560");
  const CORN = R("b46a00 e09a08 f8c018 ffdc48 fff29a");

  const grain = (x, y) => {
    const w = y * 0.42 + noise(x * 0.045, y * 0.16) * 4.5;
    return (w - Math.floor(w) < 0.17 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.14;
  };
  const meatTex = (x, y) => bump(0.33, 0.55)(x, y) + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.07 ? -0.16 : 0);

  function floret(x, y, r) {
    part(() => {
      ball(x, y, r, r * 0.9, GREEN, (i, j) => bump(0.62, 0.8)(i, j) - 0.03);
      for (let i = 0; i < r * 2.4; i++) {
        const a = i * 2.4, d = Math.sqrt(i / (r * 2.4)) * r * 0.78;
        const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.85;
        const hi = px + py < x + y;
        put(px, py, GREEN[hi ? 13 : 3]);
        put(px + 1, py, GREEN[hi ? 11 : 4]);
      }
    }, "#082210", true);
  }
  function carrot(x, y) {
    part(() => {
      vessel(x, y, y + 6, s => 11 - s * s * 2, () => 6, (u, s, i, j) => tone(CARROT, lit(u) - 0.14 - s * 0.14, i, j));
      face(x, y, 11, 6.4, CARROT, 0.68, bump(0.4, 0.22));
      arc(x, y, 7, 4, 0, TAU, CARROT[5], 1);
      for (let a = 0; a < 6; a++) line(x, y, x + Math.cos(a * 1.047 + 0.4) * 5.5, y + Math.sin(a * 1.047 + 0.4) * 3, CARROT[10], 1);
      dot(x, y, 1.6, 1, CARROT[11]);
      arc(x, y, 9.5, 5.2, 3.5, 4.5, CARROT[12], 1);
    }, "#561602", true);
  }

  function build() {
    const base = sprite(() => {
      // 木の受け台
      part(() => {
        vessel(82, 118, 125, () => 72, () => 27, (u, s, x, y) => tone(WOOD, lit(u) - 0.2 - s * 0.16 + grain(x, y * 2) * 0.6, x, y));
        face(82, 118, 72, 27, WOOD, 0.62, grain);
        arc(82, 118, 70, 25.5, 3.4, 4.6, WOOD[12], 1);
      }, "#240c06");
      part(() => plate(82, 108, 65, 29, 5, IRON, 7, 0.34), "#05030a", true);
      arc(82, 108, 62, 27, 3.45, 4.35, IRON[13], 1);
      arc(82, 108, 62, 27, 0.35, 1.0, IRON[11], 1);
      // 鉄板に広がるソース
      part(() => {
        blob(66, 118, 42, 11.5, 0.07, 2.2, SAUCE, (x, y) => (y - 118) * -0.012 - 0.08);
        dot(115, 126, 4, 2, SAUCE[5]);
        dot(124, 123, 1.6, 1, SAUCE[5]);
      }, "#1a0406");
      // ブロッコリー
      part(() => {
        tube([[118, 100], [114, 88], [112, 80]], [4, 5, 6], R("3c6420 5c8c28 84b43c aed45c d0e888"));
        tube([[116, 92], [124, 82]], [3, 4], R("3c6420 5c8c28 84b43c aed45c d0e888"));
      }, "#14300c", true);
      floret(103, 76, 11);
      floret(128, 80, 10.5);
      floret(116, 68, 12.5);
      floret(117, 83, 8.5);
      // コーン
      for (const [x, y] of [[132, 97], [139, 102], [131, 105], [137, 110], [126, 99]]) {
        part(() => { ball(x, y, 4, 3.4, CORN, null, 0, 1); put(x - 1, y - 2, C("#fffbe0")); }, "#6a3a00", true);
      }
      carrot(123, 111);
      carrot(108, 121);
      // ハンバーグ
      part(() => {
        vessel(62, 91, 104, s => 37 - s * s * s * 4, s => 18 - s * 2, (u, s, x, y) => tone(MEAT, lit(u) - 0.2 - s * 0.16 + meatTex(x, y), x, y));
        blob(62, 91, 36.5, 18.5, 0.018, 1.3, MEAT, (x, y) => {
          const k = ((x * 0.55 + y) % 13 + 13) % 13;
          return meatTex(x, y) + (k < 2.4 ? -0.26 : k < 3.6 ? 0.1 : 0);
        });
        for (let i = 0; i < 9; i++) {
          const x = 30 + hash(i, 5) * 64, y = 100 + hash(i, 9) * 14;
          if (at(x, y)) curve([[x, y], [x + 2, y + 2], [x + 5, y + 1]], MEAT[2], 1);
        }
      }, "#1a0703", true);
    }, "#1a0c14");
    // デミグラスソース
    const sauce = sprite(() => {
      blob(62, 87, 29, 13.5, 0.09, 4.1, SAUCE, bump(0.12, 0.45), 0, 1.2);
      tube([[40, 90], [36, 98], [36, 106]], [5, 3.2, 3.6], SAUCE, null, 1);
      tube([[55, 97], [55, 107], [56, 113]], [5.5, 3, 3.8], SAUCE, null, 1);
      tube([[81, 94], [85, 101], [85, 108]], [5, 2.8, 3.4], SAUCE, null, 1);
      ball(56, 115, 7, 3.6, SAUCE, null, 0, 1);
      curve([[38, 87], [42, 80], [51, 76]], SAUCE[13], 2);
      curve([[40, 94], [37, 100]], SAUCE[12], 1);
      curve([[54, 100], [53, 107]], SAUCE[12], 1);
      curve([[78, 97], [82, 95], [86, 90]], SAUCE[11], 1);
      for (const [x, y] of [[46, 96], [70, 100], [35, 107], [84, 108], [54, 115], [88, 88]]) { put(x, y, C("#ffd9a0")); put(x + 1, y, SAUCE[13]); }
    }, "#1c0405", true);
    const white = sprite(() => {
      blob(65, 80, 27, 13.5, 0.085, 0.6, EGG, (x, y) => noise(x * 0.3, y * 0.3) * 0.14 - 0.02);
      for (let i = 0; i < 46; i++) {
        const a = -0.2 + i / 46 * 3.6, k = 0.93 + hash(i, 2) * 0.09;
        const x = 65 + Math.cos(a) * 27 * k * (1 + 0.05 * Math.sin(a * 5)), y = 80 + Math.sin(a) * 13.5 * k;
        if (at(x, y)) { put(x, y, C(i % 3 ? "#e8a840" : "#b8701c")); if (i % 2) put(x, y - 1, C("#f4cc74")); }
      }
      arc(69, 80, 14, 7.5, 0.3, 2.6, EGG[3], 1);
    }, "#6a4660", true);
    const yolk = sprite(() => {
      ball(68, 75, 12.5, 10, YOLK, null, 0, 0.8);
      arc(68, 75, 9.5, 7.5, 0.5, 2.0, YOLK[12], 1);
      dot(63, 70, 2.4, 1.6, C("#fffdf0"));
      dot(68, 68, 0.8, 0.6, C("#fffdf0"));
      put(73, 80, YOLK[13]);
    }, "#a04a04", true);
    const herb = sprite(() => {
      for (const [x, y] of [[47, 82], [87, 83], [81, 71], [52, 91], [44, 72]]) { put(x, y, GREEN[9]); put(x + 1, y, GREEN[12]); put(x, y + 1, GREEN[6]); }
      for (let i = 0; i < 22; i++) put(46 + hash(i, 31) * 40, 71 + hash(i, 37) * 17, C("#4a2a20"));
    }, 0);
    return { base, sauce, white, yolk, herb };
  }

  const JIG = [0, -1, -2, -1, 0, 1, 0, 0, 0, 0, 0, 0];
  function draw(S, f) {
    blit(S.base);
    blit(S.sauce);
    shine(S.sauce, 40 + f * 6, 9);
    blit(S.white);
    blit(S.yolk, 0, JIG[f % 24 % 12] * (f % 24 < 12 ? 1 : 0));
    blit(S.herb);
    // ふつふつ沸くソース
    [[30, 116, 0], [80, 122, 9], [96, 116, 17], [44, 123, 29], [70, 119, 38]].forEach(([x, y, o]) => {
      const t = (f + o) % 24;
      if (t > 8) return;
      if (t < 7) {
        const r = 1 + t * 0.4;
        dot(x, y, r, r * 0.75, SAUCE[8]);
        put(x - r * 0.5, y - r * 0.5, C("#ffd9a0"));
      } else arc(x, y, 4, 2.2, 0, TAU, SAUCE[10], 1);
    });
  }
  function fx(f) {
    // 鉄板の油はね
    [[21, 108, 0], [146, 104, 7], [30, 128, 13], [134, 128, 19], [70, 134, 4]].forEach(([x, y, o], i) => {
      const t = (f + o) % 16;
      if (t > 6) return;
      const h = [0, 3, 5, 6, 5, 3, 0][t], dx = (i % 2 ? 1 : -1) * (t >> 1);
      set(x + dx, y - h, C("#ffe66d"));
      set(x + dx, y - h + 1, C("#ff9a2c"));
      set(x - dx, y - (h >> 1), C("#ffc04a"));
    });
    steam(34, 70, 46, f, 0);
    steam(72, 58, 46, f, 1, 2.6);
    steam(140, 72, 40, f, 2);
    star(63, 71, f, 6, "#ffd43c");
    star(38, 100, f, 30, "#ffb46a", 0.8);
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
return food_hamburg_plate_hi;
},
function(){
const food_yakitori_set_hi = (() => {
  // たれ焼き鳥三本　12fps・48コマ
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
  const TARE = R("2e0c03 4e1804 702606 93390a b45010 d26c18 ea8e28 f8b444 ffdc88");
  const SKIN = R("5a2606 7c3a0a a25410 c46e1a de8c2a f0aa42 fac866 ffe29c");
  const NEGI = R("4c6a1c 74962c a0bc48 c6d870 e4eca4 f8f8d8 ffffee");
  const BAMBOO = R("5a3410 8a5a1e b48432 d4a850 ecc878 fae4a8");
  const SHISO = R("0c3018 154a20 22682a 348a34 50a840 7cc452 b4e078");

  const sear = seed => (x, y) => {
    const n = noise(x * 0.16 + seed, y * 0.22 - seed);
    return bump(0.3, 0.4)(x, y) + (n > 0.64 ? -(n - 0.64) * 1.5 : 0) + (hash(x + seed, y) > 0.965 ? 0.14 : 0);
  };
  function gleam(x, y, n) {
    curve([[x, y], [x + 2, y - 2], [x + n, y - 3]], C("#ffd98a"), 1);
    put(x + 1, y - 1, C("#fff6d8")); put(x + 2, y - 2, C("#fff6d8")); put(x + 3, y - 2, C("#fff6d8"));
  }
  function stick(x0, y0, x1, y1) {
    part(() => {
      tube([[x0, y0], [x0 + 7, y0 - 0.5], [x1, y1]], [0.6, 1.6, 1.7], BAMBOO);
      tube([[x1 - 14, y1 + 1.2], [x1, y1]], [2, 2.8], BAMBOO);
      line(x1 - 9, y1 - 1, x1 - 8, y1 + 2, BAMBOO[2], 1);
    }, "#3c1c04", true);
  }
  function onion(x, y) {
    part(() => {
      tube([[x - 1, y + 7], [x + 1, y - 7]], 6.6, NEGI, (i, j) => ((i + Math.round(j * 0.25)) % 4 === 0 ? -0.1 : 0));
      face(x + 1, y - 8, 6, 3, NEGI, 0.86);
      arc(x + 1, y - 8, 3.6, 1.8, 0, TAU, NEGI[6], 1);
      put(x + 1, y - 8, NEGI[5]);
      for (let i = 0; i < 3; i++) {
        const px = x - 3 + i * 3, py = y - 3 + hash(x, i) * 7;
        line(px, py, px + 2, py + 1, C("#a86414"), 1);
      }
    }, "#22340a", true);
  }
  function meat(x, y, rx, ry, seed) {
    part(() => {
      blob(x, y, rx, ry, 0.11, seed, TARE, sear(seed), -0.12, 1.1);
      gleam(x - rx * 0.55, y - ry * 0.2, 7);
      line(x - rx * 0.3, y + ry * 0.55, x + rx * 0.3, y + ry * 0.6, TARE[11], 1);
    }, "#240902", true);
  }
  function thigh(x, y, seed) {
    part(() => {
      const p = [];
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.3, k = 0.88 + hash(i, seed) * 0.3;
        p.push([x + Math.cos(a) * 13 * k, y + Math.sin(a) * 10.5 * k]);
      }
      poly(p, SKIN, 0.5, { bev: 6, k: 0.42, tex: sear(seed) });
      for (let i = 0; i < 3; i++) {
        const gx = x - 8 + i * 6 + (seed % 3);
        line(gx, y + 6, gx + 6, y - 5, TARE[3], 2);
        line(gx + 2, y + 6, gx + 8, y - 5, SKIN[10], 1);
      }
      gleam(x - 9, y - 3, 7);
    }, "#2a0e02", true);
  }
  function ball3(x, y, seed) {
    part(() => {
      ball(x, y, 12, 9, TARE, (i, j) => bump(0.55, 0.45)(i, j) + (noise(i * 0.2 + seed, j * 0.3) > 0.68 ? -0.17 : 0) - 0.04, -0.08, 1.4);
      gleam(x - 8, y - 2, 7);
      for (let i = 0; i < 7; i++) put(x - 7 + hash(i, seed) * 14, y - 4 + hash(seed, i) * 8, i % 2 ? TARE[13] : TARE[3]);
    }, "#1e0701", true);
  }

  function build() {
    const base = sprite(() => {
      // 白い長皿
      part(() => {
        poly([[12, 128], [152, 128], [147, 142], [138, 146], [26, 146], [17, 142]], DISH, 0.34, { bev: 4 });
        poly([[22, 74], [142, 74], [148, 78], [154, 128], [151, 134], [144, 137], [20, 137], [13, 134], [10, 128], [16, 78]], DISH, 0.82, { bev: 6, k: 0.32, g: 0.16 });
        poly([[25, 80], [139, 80], [146, 128], [142, 131], [22, 131], [18, 128]], DISH, 0.66, { bev: 4, k: -0.3, g: -0.2 });
        curve([[19, 82], [80, 76.5], [145, 82]], C("#3c5aa8"), 2);
        line(15, 131, 149, 131, C("#3c5aa8"), 2);
        line(18, 134, 146, 134, C("#7c96d0"), 1);
      }, "#2c2448");
      // 大葉とレモン
      part(() => {
        leaf(58, 92, 40, 17, Math.PI * 1.13, SHISO, true);
        leaf(52, 90, 26, 11, Math.PI * 1.34, SHISO, true);
      }, "#06200c", true);
      part(() => {
        poly([[122, 80], [146, 82], [142, 92], [132, 96], [123, 90]], R("c88a00 e8b000 fcd020 ffe858 fff6a0"), 0.6, { bev: 4 });
        poly([[124, 79], [145, 81], [139, 86], [126, 86]], R("f4d860 fcea90 fff6c4 ffffe8"), 0.7, { bev: 2 });
        for (let i = 0; i < 4; i++) line(135, 85, 127 + i * 5.5, 80 + (i % 2), C("#e8c030"), 1);
      }, "#6c4400", true);
      // たれのしずく
      for (const [x, y, r] of [[38, 128, 5], [90, 130, 3.5], [132, 124, 4], [58, 129, 2]]) {
        part(() => { dot(x, y, r, r * 0.45, TARE[5]); put(x - r * 0.5, y - 1, TARE[13]); }, "#5a2408");
      }
      // ねぎま
      stick(19, 92, 148, 84);
      meat(40, 90, 13, 10.5, 2.4);
      onion(60, 89);
      meat(79, 88, 12.5, 10.5, 5.1);
      onion(98, 87);
      meat(117, 85, 12.5, 10, 0.9);
      // つくね
      stick(17, 110, 148, 103);
      ball3(38, 109, 3);
      ball3(60, 108, 8);
      ball3(82, 107, 13);
      ball3(104, 106, 21);
      ball3(124, 105, 34);
      // もも
      stick(18, 128, 148, 121);
      thigh(40, 126, 3);
      thigh(63, 125, 11);
      thigh(86, 124, 19);
      thigh(108, 122, 27);
    }, "#1a0c18");
    // 白ごまと七味
    const spice = sprite(() => {
      for (let i = 0; i < 70; i++) {
        const x = 30 + hash(i, 61) * 100, y = 78 + hash(i, 67) * 52;
        if (!at(x, y)) continue;
        if (i % 3 === 0) { put(x, y, C("#c81c10")); put(x + 1, y, C("#ff5a2c")); }
        else if (i % 3 === 1) { put(x, y, C("#fff0c0")); put(x + 1, y, C("#d8a858")); }
      }
    }, 0);
    const meats = { idx: base.idx.filter(i => { const c = base.buf[i]; return (c & 255) > 90 && (c >> 16 & 255) < 90; }), buf: base.buf };
    return { base, spice, meats };
  }

  function draw(S, f) {
    blit(S.base);
    shine(S.meats, 40 + f * 5.5, 10);
    // 垂れ落ちるたれ
    [[46, 134, 0], [86, 132, 18], [110, 130, 33]].forEach(([x, y, o]) => {
      const t = (f + o) % 48;
      if (t > 22) return;
      const len = Math.min(5, t * 0.35);
      tube([[x, y - 2], [x, y - 2 + len]], [1, 1.8], TARE, null, 1);
      put(x - 1, y - 2 + len, C("#ffdc88"));
    });
    // シーグラスのような照り（たれの小さな光）
    blit(S.spice);
  }
  function fx(f) {
    steam(40, 68, 44, f, 0);
    steam(82, 64, 50, f, 1, 2.8);
    steam(120, 66, 44, f, 2);
    star(33, 107, f, 4, "#ffd43c", 0.9);
    star(105, 82, f, 20, "#ffd43c");
    star(82, 120, f, 34, "#ffb46a", 0.8);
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
return food_yakitori_set_hi;
},
function(){
const food_fried_shrimp_plate_hi = (() => {
  // エビフライ三本　12fps・48コマ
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

  const DISH = R("6c688e 8e8bb0 b2b0cc d2d1e4 e9e9f4 f8f8fd ffffff");
  const FRY = R("5a2402 7c3804 a4540a c87414 e29422 f4b438 fcd058 ffe488 fff4bc");
  const TAIL = R("4a0604 781008 a81c0c d43014 f04c22 ff7438 ffa868");
  const CAB = R("5c8a30 84ae44 a8cc62 c8e488 e0f2b0 f4fcd8");
  const LEMON = R("b87800 dc9e00 f4c000 ffdc20 ffee68 fff8b0");
  const TART = R("b4a070 d4c494 eee4bc faf4da fffdf0");
  const PARS = R("0e3416 1a5420 2c7828 449c30 68bc3c a0d858");

  const crumbs = (x, y) => bump(0.5, 0.75)(x, y) + (hash(x, y) > 0.9 ? 0.2 : hash(x, y) < 0.08 ? -0.2 : 0);

  // 衣をまとった海老（頭側 → 尾側）
  function shrimp(p, seed) {
    const [a, m, b] = p;
    const q = t => [
      (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * m[0] + t * t * b[0],
      (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * m[1] + t * t * b[1]
    ];
    part(() => {
      const [tx, ty] = b;
      leaf(tx - 3, ty + 2, 27, 7, -1.22, TAIL);
      leaf(tx - 2, ty + 2, 26, 7.5, -0.5, TAIL);
      leaf(tx - 3, ty + 3, 19, 5, 0.12, TAIL);
      line(tx + 2, ty - 3, tx + 7, ty - 15, TAIL[10], 1);
      line(tx + 5, ty - 1, tx + 17, ty - 9, TAIL[10], 1);
    }, "#2a0402", true);
    part(() => {
      const pts = [], rad = [];
      for (let i = 0; i <= 8; i++) {
        pts.push(q(i / 8));
        rad.push(i === 0 ? 7 : i === 8 ? 5.4 : 9.4 - Math.abs(i - 3.5) * 0.35);
      }
      tube(pts, rad, FRY, (x, y) => crumbs(x, y) - 0.02);
      // ふちのサクサクした衣
      for (let i = 0; i < 46; i++) {
        const t = i / 46, [x, y] = q(t), [x2, y2] = q(Math.min(1, t + 0.03));
        const dx = x2 - x || 1, dy = y2 - y, L = Math.hypot(dx, dy) || 1, side = i % 2 ? 1 : -1;
        const r = (t > 0.9 ? 5 : 8.8) + hash(i, seed) * 1.6;
        const px = x - dy / L * r * side, py = y + dx / L * r * side;
        ball(px, py, 1.6 + hash(seed, i) * 1.2, 1.4 + hash(i, i) * 1, FRY, null, 0);
      }
      for (let i = 0; i < 24; i++) {
        const [x, y] = q(0.04 + hash(i, seed + 3) * 0.9);
        const px = x + (hash(i, seed + 7) - 0.62) * 10, py = y + (hash(seed, i + 9) - 0.66) * 10;
        put(px, py, FRY[15]); put(px + 1, py, FRY[13]); put(px + 1, py + 1, FRY[5]); put(px, py + 1, FRY[6]);
      }
    }, "#3a1602", true);
  }

  function build() {
    const base = sprite(() => {
      part(() => plate(82, 111, 69, 34, 7, DISH, 11, 0.7), "#2c2448");
      arc(82, 111, 63, 29.5, 0, TAU, C("#e8b84a"), 1);
      // 千切りキャベツ
      part(() => {
        blob(46, 93, 29, 19, 0.09, 1.9, CAB, (x, y) => bump(0.4, 0.35)(x, y) - 0.08);
        for (let i = 0; i < 90; i++) {
          const a = hash(i, 1) * TAU, d = Math.sqrt(hash(i, 2));
          const x = 46 + Math.cos(a) * d * 27, y = 93 + Math.sin(a) * d * 18;
          const dir = hash(i, 3) * TAU;
          const pts = [[x, y], [x + Math.cos(dir) * 4, y + Math.sin(dir) * 3 - 2], [x + Math.cos(dir) * 9, y + Math.sin(dir) * 5]];
          curve(pts.map(([u, v]) => [u, v + 1]), CAB[2], 1);
          curve(pts, CAB[4 + Math.floor(hash(i, 4) * 6)], 1);
        }
      }, "#2c4a14", true);
      // パセリ
      part(() => {
        for (const [x, y, r] of [[27, 82, 8], [37, 76, 7.5], [22, 92, 6], [46, 74, 5.5]]) blob(x, y, r, r * 0.85, 0.22, x, PARS, bump(0.7, 0.8));
      }, "#06200a", true);
      shrimp([[39, 113], [66, 82], [106, 61]], 1);
      shrimp([[50, 123], [82, 99], [122, 76]], 5);
      shrimp([[66, 130], [99, 116], [133, 94]], 9);
      // レモン
      part(() => {
        poly([[18, 111], [47, 115], [46, 122], [38, 130], [27, 130], [19, 121]], LEMON, 0.52, { bev: 5, k: 0.3, tex: (x, y) => hash(x, y) > 0.88 ? 0.12 : 0 });
        poly([[18, 110], [47, 115], [36, 122], [25, 119]], R("f8e070 fcee98 fff8c8 fffff0"), 0.62, { bev: 2 });
        poly([[22, 112], [43, 115], [35, 119], [27, 117]], LEMON, 0.82, { bev: 1 });
        for (const [x, y] of [[24, 112], [28, 116], [34, 119], [39, 117], [42, 115]]) line(32, 113, x, y, C("#fff8d0"), 1);
      }, "#6a4200", true);
      // タルタルソース
      part(() => {
        blob(123, 119, 21, 11, 0.07, 3.3, TART, bump(0.3, 0.4), 0, 0.8);
        blob(122, 113, 14, 8, 0.1, 7.7, TART, bump(0.35, 0.35), 0, 0.8);
        ball(120, 108, 7, 5, TART, null, 0, 1);
        for (let i = 0; i < 17; i++) {
          const x = 108 + hash(i, 41) * 30, y = 110 + hash(i, 43) * 17;
          if (!at(x, y)) continue;
          if (i % 2) { dot(x, y, 1.6, 1.2, C("#ffc81c")); put(x - 1, y - 1, C("#ffee88")); }
          else { put(x, y, PARS[5]); put(x + 1, y, PARS[9]); put(x, y + 1, PARS[3]); }
        }
      }, "#6a5428", true);
    }, "#1a0c18");
    const fries = { idx: base.idx.filter(i => { const c = base.buf[i]; return (c & 255) > 150 && (c >> 8 & 255) > 80 && (c >> 16 & 255) < 110; }), buf: base.buf };
    return { base, fries };
  }

  function draw(S, f) {
    blit(S.base);
    shine(S.fries, 46 + f * 5.2, 8);
  }
  function fx(f) {
    steam(42, 68, 44, f, 0);
    steam(78, 56, 44, f, 1, 2.6);
    steam(104, 46, 32, f, 2);
    star(63, 92, f, 3, "#ffd43c", 0.9);
    star(97, 71, f, 17, "#ffd43c");
    star(101, 108, f, 31, "#ffd43c", 0.9);
    star(119, 106, f, 40, "#ffe98a", 0.7);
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
return food_fried_shrimp_plate_hi;
},
function(){
const food_chilled_soba_hi = (() => {
  // 冷たいおろしそば　12fps・48コマ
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

  const LAC = R("07060c 100d18 1b1726 272236 353048 484260 68617e 9a94b4");
  const GOLD = R("6a3e08 96600e c28a1c e4b030 fcd456 ffee9c");
  const SOBA = R("58462e 7a6440 9c8456 bca46e d4bf8a e8d6a6 f6e8c2 fff6dc");
  const DAIKON = R("9a98b8 bcbbd2 d9d9e8 eeeef6 fbfbff ffffff");
  const KATSU = R("8a4430 b06a4c d0906c e6b08c f4ccac ffe6cc");
  const NEGI = R("14501e 227028 369434 58b440 90d458 cdf090");
  const HASHI = R("3e0408 6c0a10 9c141a c42426 e44034 ff7454");

  // 鰹節の一片（ゆらぐ薄い帯）
  function flake(x, y, len, ang, curl, k) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const p = [];
    for (let i = 0; i <= 4; i++) {
      const a = i / 4 - 0.5, bend = Math.sin(i * 1.4 + k) * curl;
      p.push([x + ca * a * len - sa * bend, y + sa * a * len + ca * bend]);
    }
    tube(p, [0.5, 2.3, 1.2, 2.6, 0.4], KATSU, (i, j) => ((i * 2 + j) % 4 === 0 ? -0.22 : (i + j * 3) % 7 === 0 ? 0.2 : 0) + 0.1);
    curve(p, KATSU[8], 1);
    put(p[1][0], p[1][1] - 1, KATSU[10]);
    put(p[3][0], p[3][1] - 1, KATSU[10]);
  }

  function build() {
    const base = sprite(() => {
      // 黒い和皿
      part(() => plate(76, 108, 63, 36, 9, LAC, 8, 0.3), "#030207");
      arc(76, 108, 61.5, 34.8, 0, TAU, GOLD[4], 1);
      arc(76, 108, 61.5, 34.8, 3.2, 4.6, GOLD[8], 1);
      arc(76, 108, 55.5, 29.8, 0, TAU, GOLD[2], 1);
      for (let i = 0; i < 70; i++) {
        const a = hash(i, 71) * TAU, d = 0.96 + hash(i, 73) * 0.07;
        put(76 + Math.cos(a) * 59 * d, 108 + Math.sin(a) * 32.5 * d, i % 3 ? GOLD[4] : GOLD[9]);
      }
      // 脇の椀つゆの照り
      arc(76, 111, 50, 24, 0.5, 1.3, LAC[11], 1);
      arc(76, 111, 50, 24, 1.45, 1.6, LAC[13], 1);
      // そば
      part(() => {
        blob(74, 105, 48, 23.5, 0.05, 2.7, SOBA, (x, y) => bump(0.4, 0.4)(x, y) - 0.3);
        for (let i = 0; i < 150; i++) {
          const a = hash(i, 5) * TAU, d = Math.sqrt(hash(i, 6)) * 0.9;
          const cx = 74 + Math.cos(a) * d * 44, cy = 105 + Math.sin(a) * d * 21;
          const rx = 7 + hash(i, 7) * 13, ry = rx * 0.45, s = hash(i, 8) * TAU;
          const pts = [];
          for (let j = 0; j <= 4; j++) {
            const t = s + j * 0.52;
            let u = cx + Math.cos(t) * rx - Math.cos(s) * rx - 74, v = cy + Math.sin(t) * ry - Math.sin(s) * ry - 105;
            const over = Math.hypot(u / 50, v / 25);
            if (over > 1) { u /= over; v /= over; }
            pts.push([74 + u, 105 + v]);
          }
          const tn = 5 + Math.floor(hash(i, 9) * 7) + (d < 0.5 ? 1 : 0);
          curve(pts.map(([u, v]) => [u, v + 1]), SOBA[1], 1);
          curve(pts, SOBA[Math.min(14, tn + (i % 7 === 0 ? 3 : 1))], 1);
        }
      }, "#2a1c0c", true);
      // 大根おろし
      part(() => {
        blob(74, 91, 29, 17, 0.06, 0.8, DAIKON, (x, y) => bump(0.55, 0.5)(x, y) + 0.02);
        blob(73, 83, 21, 13, 0.07, 5.2, DAIKON, bump(0.6, 0.55));
        ball(72, 75, 12, 9, DAIKON, bump(0.7, 0.55));
        for (let i = 0; i < 130; i++) {
          const x = 46 + hash(i, 15) * 56, y = 68 + hash(i, 16) * 38;
          if (!at(x, y)) continue;
          put(x, y, i % 3 ? DAIKON[10] : DAIKON[3]);
          if (i % 3) put(x + 1, y + 1, DAIKON[4]);
        }
      }, "#4c4870", true);
      // わさび
      part(() => {
        blob(117, 103, 9, 7, 0.1, 1.1, NEGI, (x, y) => bump(0.7, 0.6)(x, y) + 0.14);
        ball(116, 98, 5, 4, NEGI, (x, y) => 0.18);
      }, "#0c300c", true);
      // 刻み海苔
      for (let i = 0; i < 14; i++) {
        const x = 90 + hash(i, 21) * 22, y = 80 + hash(i, 22) * 18, a = -0.6 + hash(i, 23) * 1.2;
        part(() => tube([[x, y], [x + Math.cos(a) * 9, y + Math.sin(a) * 9]], 1.1, R("06140e 0e2418 183422 2c5034 4c7a4c")), "#02080a", true);
      }
      // ねぎ
      for (const [x, y] of [[40, 101], [47, 95], [44, 110], [53, 104], [99, 112], [107, 116], [92, 118], [58, 113], [50, 87], [108, 92], [70, 122], [34, 108]]) {
        part(() => {
          dot(x, y + 1, 3.6, 2.6, NEGI[4]);
          dot(x, y, 3.6, 2.5, NEGI[x % 2 ? 8 : 7]);
          dot(x, y, 2, 1.3, NEGI[10]);
          dot(x, y + 0.3, 1, 0.6, NEGI[2]);
        }, "#082a10", true);
      }
    }, "#140a14");
    const sticks = sprite(() => {
      part(() => {
        tube([[88, 144], [146, 108]], [1.4, 2.9], HASHI, null, 1);
      }, "#1c0204", true);
      part(() => {
        tube([[95, 149], [148, 117]], [1.4, 2.9], HASHI, null, 1);
      }, "#1c0204", true);
      for (const [x, y] of [[132, 116.5], [136, 124]]) {
        line(x, y - 3, x + 2, y + 2, GOLD[7], 2);
        line(x + 4, y - 5.4, x + 6, y - 0.4, GOLD[5], 1);
      }
      line(96, 138, 125, 120, HASHI[9], 1);
      line(103, 143, 129, 127, HASHI[9], 1);
    }, "#1a0c18", true);
    return { base, sticks, flakes: [] };
  }

  const FLAKES = [[62, 73, 16, 0.5, 3.4], [82, 72, 15, -0.6, 3.2], [71, 67, 17, 0.1, 3.8], [88, 80, 12, 0.9, 2.6], [57, 80, 13, -0.9, 2.8], [72, 77, 14, -0.2, 3], [78, 63, 11, -1.1, 2.4], [65, 62, 11, 1, 2.4], [85, 65, 9, 0.3, 2.2], [68, 82, 10, 0.7, 2]];
  function draw(S, f) {
    blit(S.base);
    const k = f % 24;
    if (!S.flakes[k]) S.flakes[k] = sprite(() => FLAKES.forEach(([x, y, len, ang, curl], i) => {
      const w = Math.sin(k * TAU / 24 + i * 1.7);
      part(() => flake(x + w * 0.9, y + Math.sin(k * TAU / 24 + i) * 0.8, len, ang + w * 0.14, curl, i + w * 0.9), "#5a2a18", true);
    }), "#5a2a18", true);
    blit(S.flakes[k]);
    blit(S.sticks);
  }
  function fx(f) {
    // 冷気のしずくとつゆの光
    star(112, 97, f, 2, "#aef0ff", 0.9);
    star(36, 120, f, 14, "#aef0ff");
    star(94, 126, f, 26, "#fff0a0", 0.9);
    star(62, 84, f, 36, "#aef0ff", 0.8);
    star(132, 108, f, 8, "#ffd43c", 0.7);
    [[20, 66, 0], [136, 62, 20], [118, 48, 8], [32, 44, 30]].forEach(([x, y, o]) => {
      const t = (f + o) % 48;
      if (t > 20) return;
      const yy = y - (t >> 2), s = t > 4 && t < 16;
      set(x, yy, C("#bff4ff")); set(x, yy - 1, C("#8ccce8"));
      if (s) { set(x - 1, yy, C("#8ccce8")); set(x + 1, yy, C("#8ccce8")); set(x, yy + 1, C("#8ccce8")); }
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
return food_chilled_soba_hi;
},
function(){
const food_katsudon_bowl_hi = (() => {
  // 熱々カツ丼　12fps・48コマ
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

  const BLUE = R("0a0c30 121850 1c2670 2a3890 3c52ac 5674c4 7c9cdc b0c8f0");
  const WARE = R("8a86a8 aeacc6 cfcee0 e8e8f2 f8f8fc ffffff");
  const RICE = R("a89c88 cabfa8 e4dcc6 f4eede fffaf0 ffffff");
  const CRUST = R("5c2602 823c06 ac5a0c d07c18 ea9c28 f8bc40 ffd668 ffe89c");
  const PORK = R("a86a48 c88c64 e4b084 f4cca0 fce2bc fff2da");
  const EGG = R("c46a00 e48c04 f8ac0c ffc820 ffde48 ffee88 fff8c4");
  const WHITE = R("c8b490 e0d2b0 f2e8cc fcf6e4 fffdf6");
  const HERB = R("0e3c16 1c5c20 2e8028 4aa430 74c43c aee060 e0f8a0");

  // とんかつの一切れ
  function cutlet(x, y, h) {
    part(() => {
      const p = [[x, y + 4], [x + 3, y], [x + 10, y - 2], [x + 17, y + 1], [x + 19, y + 6], [x + 18, y + h], [x + 12, y + h + 4], [x + 3, y + h + 2], [x - 1, y + h - 3]];
      poly(p, CRUST, 0.58, { bev: 5, k: 0.34, tex: (i, j) => bump(0.55, 0.75)(i, j) + (hash(i, j) > 0.9 ? 0.2 : hash(i, j) < 0.08 ? -0.18 : 0) });
      // 切り口
      poly([[x + 2, y + 8], [x + 8, y + 5], [x + 15, y + 7], [x + 16, y + h - 4], [x + 11, y + h], [x + 3, y + h - 2]], PORK, 0.66, { bev: 2, k: 0.2, tex: (i, j) => noise(i * 0.5, j * 0.16) * 0.2 - 0.08 });
      curve([[x + 3, y + 11], [x + 8, y + 13], [x + 15, y + 11]], PORK[9], 1);
      curve([[x + 4, y + h - 6], [x + 9, y + h - 4], [x + 13, y + h - 6]], PORK[2], 1);
      line(x + 3, y + 3, x + 9, y, CRUST[14], 1);
    }, "#3a1600", true);
  }
  function mitsuba(x, y, s) {
    part(() => {
      tube([[x, y + 3], [x + 1, y + 10 * s]], 1, HERB);
      leaf(x, y + 2, 12 * s, 5 * s, -Math.PI / 2, HERB, true);
      leaf(x, y + 2, 12 * s, 5 * s, Math.PI * 0.91, HERB, true);
      leaf(x, y + 2, 12 * s, 5 * s, 0.09, HERB, true);
    }, "#06240c", true);
  }
  // 丼の模様（帯・青海波）
  function pattern(u, s, x, y) {
    const th = Math.asin(u);
    let t = lit(u) - s * 0.1;
    if (s < 0.07) return tone(WARE, t + 0.34, x, y);
    if (s < 0.16) return tone(BLUE, t + 0.14, x, y);
    if (s < 0.2) return tone(WARE, t + 0.3, x, y);
    if (s < 0.74) {
      const a = th * 8.4, row = (s - 0.2) * 7.4;
      let ring = 9;
      for (let k = Math.floor(row) + 2; k >= Math.floor(row); k--) {
        const off = (k & 1) * 0.5, cx = Math.floor(a + off) + 0.5 - off;
        const d = Math.hypot((a - cx) * 1.9, (row - k) * 1.55);
        if (d < 1.12) ring = d;
      }
      if (ring !== 9) {
        const q = ring * 3.3;
        if (q - Math.floor(q) < 0.36) return tone(BLUE, t + 0.44, x, y);
      }
      return tone(BLUE, t - 0.02, x, y);
    }
    if (s < 0.79) return tone(WARE, t + 0.26, x, y);
    return tone(BLUE, t - 0.06, x, y);
  }

  function build() {
    const base = sprite(() => {
      // 高台
      part(() => vessel(82, 132, 141, s => 32 - s * 3, s => 10, (u, s, x, y) => tone(BLUE, lit(u) - 0.16, x, y)), "#05061c");
      part(() => {
        vessel(82, 84, 132, s => 67 * Math.sqrt(1 - s * s * 0.72), s => 23 * Math.sqrt(1 - s * s * 0.72), pattern);
        face(82, 84, 67, 23, WARE, 0.8, null, 0.2);
        arc(82, 84, 65, 21.5, 0, TAU, C("#1c2670"), 1);
        face(82, 85, 61, 19, WARE, 0.42, null, -0.2);
      }, "#080a24", true);
      arc(82, 84, 66, 22, 3.3, 4.3, WARE[10], 1);
      curve([[22, 100], [27, 114], [37, 124]], BLUE[13], 2);
      put(41, 127, C("#ffffff")); put(20, 95, C("#ffffff"));
      // ご飯
      part(() => {
        blob(82, 82, 57, 17, 0.02, 1.1, RICE, bump(0.4, 0.3));
        for (let i = 0; i < 180; i++) {
          const a = hash(i, 1) * TAU, d = Math.sqrt(hash(i, 2));
          const x = 82 + Math.cos(a) * d * 55, y = 83 + Math.sin(a) * d * 16;
          ball(x, y, 2.3, 1.4, RICE, null, hash(i, 3) * 3);
        }
      }, "#6a5c48");
      // 卵とじ
      part(() => {
        blob(80, 80, 52, 17, 0.07, 3.9, EGG, (x, y) => (noise(x * 0.12, y * 0.2) - 0.5) * 0.5 + 0.06, 0, 1);
        for (const [x, y, rx, ry, s] of [[46, 85, 14, 6, 2], [108, 87, 17, 7, 5], [78, 93, 19, 5, 8], [116, 76, 9, 4.5, 3], [40, 75, 9, 4, 6]]) {
          blob(x, y, rx, ry, 0.2, s, WHITE, bump(0.3, 0.3), 0, 0.8);
        }
        tube([[34, 84], [33, 93], [34, 97]], [4.5, 2.6, 3], EGG, null, 1);
        tube([[121, 87], [124, 93], [124, 99]], [4, 2.4, 2.8], EGG, null, 1);
      }, "#7a3a00", true);
      // とんかつ
      cutlet(36, 55, 24);
      cutlet(53, 52, 27);
      cutlet(71, 51, 29);
      cutlet(89, 53, 28);
      cutlet(106, 58, 23);
      // 上にかかる半熟卵
      part(() => {
        blob(52, 79, 14, 6, 0.24, 2.2, EGG, (x, y) => (noise(x * 0.18, y * 0.3) - 0.5) * 0.4 + 0.08, -0.1, 1);
        blob(80, 82, 18, 5.5, 0.22, 6.1, EGG, (x, y) => (noise(x * 0.18, y * 0.3) - 0.5) * 0.4 + 0.04, 0.05, 1);
        blob(108, 80, 14, 6, 0.26, 1.4, EGG, (x, y) => (noise(x * 0.18, y * 0.3) - 0.5) * 0.4 + 0.08, 0.1, 1);
        blob(48, 79, 8, 3.4, 0.25, 4.4, WHITE, bump(0.3, 0.3), 0, 1);
        blob(85, 82, 10, 3.2, 0.28, 0.9, WHITE, bump(0.3, 0.3), 0, 1);
        blob(111, 79, 7, 3, 0.25, 2.1, WHITE, bump(0.3, 0.3), 0, 1);
        curve([[55, 77], [63, 80], [70, 79]], WHITE[6], 2);
        curve([[92, 80], [99, 83], [104, 82]], WHITE[6], 2);
        tube([[88, 85], [89, 91], [89, 93]], [3, 1.8, 2.4], EGG, null, 1);
      }, "#a85c00", true);
      for (const [x, y] of [[45, 76], [57, 82], [76, 79], [96, 81], [106, 76], [115, 82]]) { put(x, y, C("#ffffff")); put(x + 1, y, EGG[11]); put(x - 1, y + 1, EGG[11]); }
      for (let i = 0; i < 26; i++) {
        const x = 38 + hash(i, 51) * 88, y = 72 + hash(i, 53) * 22;
        const c = at(x, y);
        if ((c & 255) > 220) put(x, y, i % 2 ? C("#5a9c28") : C("#b86a10"));
      }
      // 三つ葉
      mitsuba(80, 57, 1);
      mitsuba(64, 66, 0.62);
    }, "#14081a");
    const egg = { idx: base.idx.filter(i => { const c = base.buf[i]; return (c & 255) > 200 && (c >> 8 & 255) > 110 && (c >> 16 & 255) < 180 && (i / N | 0) > 68; }), buf: base.buf };
    // とろりと落ちる黄身
    return { base, egg };
  }

  function draw(S, f) {
    blit(S.base);
    shine(S.egg, 52 + f * 5, 10);
    const t = f % 48;
    if (t < 30) {
      const len = Math.min(7, t * 0.3), y = 96 + (t > 22 ? (t - 22) * 1.4 : 0);
      tube([[89, y - 2], [89, y - 2 + len]], [1.2, 2.2], EGG, null, 1);
      put(88, y - 2 + len, C("#fff8c4"));
    }
  }
  function fx(f) {
    steam(36, 56, 40, f, 0);
    steam(80, 46, 36, f, 1, 2.8);
    steam(126, 58, 40, f, 2);
    star(72, 76, f, 5, "#ffd43c");
    star(104, 82, f, 22, "#ffe98a", 0.8);
    star(29, 100, f, 36, "#9cc4ff", 0.8);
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
return food_katsudon_bowl_hi;
},
function(){
const food_gyoza_plate_hi = (() => {
  // こんがり焼き餃子　12fps・48コマ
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
  const DOUGH = R("8c6840 b08c5c d0b07c e6cc9a f4e2b8 fcf0d4 fffbee");
  const SEAR = R("421802 682a02 923e06 b85a0a da7c14 f09e26 fcc04c ffe08c");
  const SOY = R("140402 260904 3c1006 56190a 74280e 9a4418 c87434");
  const RED = R("58040a 8c0c12 bc1a1c e03428 f8644a ffa084");

  function gyoza(x, seed) {
    const spine = [[x + 24, 66], [x + 19, 77], [x + 13, 91], [x + 8, 104], [x + 3, 116]];
    part(() => {
      // 焼き面
      tube(spine.map(([a, b]) => [a + 2.5, b + 2]), [4.5, 10, 12.5, 11.5, 6], SEAR, (i, j) => bump(0.45, 0.5)(i, j) + 0.08);
      // 皮
      tube(spine.map(([a, b]) => [a - 2.5, b - 2.5]), [3, 7.4, 9, 7.8, 3], DOUGH, (i, j) => (noise(i * 0.25 + seed, j * 0.25) - 0.5) * 0.14 + 0.06, 0.5);
      // 焼き色のにじみ
      for (let i = 0; i < 70; i++) {
        const px = x - 4 + hash(i, seed + 11) * 16, py = 96 + hash(seed + 13, i) * 20;
        const c = at(px, py);
        if ((c & 255) > 200 && (c >> 16 & 255) > 120 && (px - x) + (py - 96) > 6) put(px, py, SEAR[i % 3 ? 11 : 13]);
      }
      // 透ける餡
      for (let i = 0; i < 26; i++) {
        const k = hash(i, seed) * 3.6, j = Math.floor(k), q = k - j;
        const px = spine[j][0] + (spine[j + 1][0] - spine[j][0]) * q + (hash(seed, i) - 0.6) * 9;
        const py = spine[j][1] + (spine[j + 1][1] - spine[j][1]) * q;
        if (at(px, py) && i % 3 === 0) { put(px, py, C("#c4cc8c")); put(px + 1, py, C("#d8dca4")); }
      }
      // ひだ
      for (let i = 0; i < 6; i++) {
        const k = 0.35 + i * 0.6, j = Math.floor(k), q = k - j;
        const px = spine[j][0] + (spine[j + 1][0] - spine[j][0]) * q, py = spine[j][1] + (spine[j + 1][1] - spine[j][1]) * q;
        curve([[px - 9, py - 4], [px - 4, py - 3], [px, py + 1]], DOUGH[3], 1);
        curve([[px - 9, py - 3], [px - 5, py - 2], [px - 2, py + 1]], DOUGH[12], 1);
        line(px - 10, py - 5, px - 7, py - 4, DOUGH[2], 1);
      }
      curve(spine.map(([a, b]) => [a - 5, b - 3]), DOUGH[4], 1);
      curve(spine.map(([a, b]) => [a - 6, b - 3]), DOUGH[11], 1);
      // こげ目
      curve(spine.slice(1).map(([a, b]) => [a + 10, b + 3]), SEAR[3], 2);
      curve(spine.slice(1).map(([a, b]) => [a + 6, b + 2]), SEAR[11], 2);
    }, "#3a1804", true);
  }

  function build() {
    const base = sprite(() => {
      part(() => {
        poly([[9, 124], [155, 124], [148, 139], [16, 139]], DISH, 0.3, { bev: 4 });
        poly([[27, 66], [146, 66], [151, 70], [155, 123], [151, 130], [13, 130], [9, 123], [23, 70]], DISH, 0.82, { bev: 6, k: 0.3 });
        poly([[30, 72], [142, 72], [148, 121], [145, 125], [19, 125], [16, 121]], DISH, 0.64, { bev: 4, k: -0.3, g: -0.2 });
        line(14, 128, 150, 128, C("#b03028"), 2);
        line(16, 133, 148, 133, C("#8c1c18"), 1);
      }, "#2c2448");
      // 羽根
      part(() => {
        blob(78, 112, 62, 13, 0.07, 2.6, SEAR, (x, y) => {
          const n = noise(x * 0.42, y * 0.55);
          return n > 0.66 ? 0.28 : n < 0.3 ? -0.2 : 0.12;
        });
        for (let i = 0; i < 90; i++) {
          const x = 20 + hash(i, 81) * 116, y = 103 + hash(i, 83) * 20;
          if (at(x, y)) { put(x, y, C("#e9e9f4")); if (i % 2) put(x + 1, y, C("#f8f8fd")); put(x, y - 1, SEAR[13]); }
        }
      }, "#6a3404", true);
      [19, 39, 59, 79, 99].forEach((x, i) => gyoza(x, i * 7 + 2));
    }, "#1a0c18");
    // 醤油の小皿
    const sauce = sprite(() => {
      part(() => {
        vessel(127, 123, 137, s => 25 - s * s * 9, s => 12 - s * 3, (u, s, x, y) => tone(DISH, lit(u) + 0.12 - s * 0.16, x, y));
        face(127, 123, 25, 12, DISH, 0.86);
        face(127, 124, 21, 9, DISH, 0.5, null, -0.2);
        face(127, 125, 18.5, 7.2, SOY, 0.36, null, 0.3);
        arc(127, 125, 13, 4.6, 3.3, 4.4, SOY[10], 1);
        for (const [x, y] of [[135, 126], [133, 128], [121, 127]]) { dot(x, y, 1.6, 1, RED[6]); put(x - 1, y - 1, RED[10]); }
        curve([[104, 127], [108, 134], [118, 138]], C("#b03028"), 1);
        curve([[136, 137], [146, 133], [150, 127]], C("#b03028"), 1);
      }, "#241838", true);
    }, "#1a0c18", true);
    const skins = { idx: base.idx.filter(i => { const c = base.buf[i]; return (c & 255) > 190 && (c >> 16 & 255) < 200 && (i / N | 0) < 118; }), buf: base.buf };
    return { base, sauce, skins };
  }

  function draw(S, f) {
    blit(S.base);
    shine(S.skins, 40 + f * 5.4, 9);
    blit(S.sauce);
    // 醤油の波紋
    const t = f % 24;
    if (t < 12) arc(127, 125, 3 + t, 1 + t * 0.42, 0, TAU, SOY[t < 7 ? 8 : 6], 1);
  }
  function fx(f) {
    steam(44, 62, 46, f, 0);
    steam(82, 60, 48, f, 1, 2.6);
    steam(122, 62, 46, f, 2);
    star(40, 112, f, 3, "#ffd43c");
    star(83, 116, f, 17, "#ffd43c");
    star(114, 108, f, 30, "#ffd43c", 0.9);
    star(62, 88, f, 40, "#ffe98a", 0.7);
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
return food_gyoza_plate_hi;
},
function(){
const food_fried_rice_bowl_hi = (() => {
  // 黄金パラパラ炒飯　12fps・48コマ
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

  const REDW = R("2a0208 480610 6c0a14 981018 c41e1e e43828 f86040 ff9470");
  const GOLD = R("6a3e08 96600e c28a1c e4b030 fcd456 ffee9c");
  const WARE = R("9a94b8 bab6d0 d6d4e6 eceaf4 fbfaff ffffff");
  const RICE = R("8c4e06 b87008 da9410 f2b41c fccc34 ffe05c ffee90 fff8c8");
  const PORK = R("3c0c06 601808 882a0c ac4412 cc641c e48a2c f4b050");
  const EGG = R("c07800 e49c04 fcc010 ffd82c ffec6c fff8b4");
  const NEGI = R("0e4416 1c6422 2e8a2e 4cb03c 80d050 c0ec80");
  const BENI = R("70040c a40c18 d01c28 ee3c44 ff7078");

  function cube(x, y, s, r) {
    part(() => {
      poly([[x - s, y - 1], [x - 1, y + s * 0.5], [x - 1, y + s * 1.25], [x - s, y + s * 0.6]], r, 0.34, { bev: 1.5 });
      poly([[x - 1, y + s * 0.5], [x + s, y - 2], [x + s, y + s * 0.6], [x - 1, y + s * 1.25]], r, 0.52, { bev: 1.5 });
      poly([[x - s, y - 1], [x + 1, y - s * 0.7], [x + s, y - 2], [x - 1, y + s * 0.5]], r, 0.76, { bev: 2, tex: bump(0.6, 0.4) });
      put(x - 1, y - s * 0.4, r[r.length - 1]);
      put(x, y - s * 0.4, r[r.length - 1]);
    }, "#2c0a02", true);
  }
  const domeTex = (x, y) => bump(0.3, 0.3)(x, y) - 0.04;
  const within = (x, y) => {
    const u = (x - 79) / 58;
    return u > -1 && u < 1 && y <= 108 + 19 * Math.sqrt(1 - u * u);
  };

  function build() {
    const dish = sprite(() => {
      // 高台と外側
      part(() => vessel(80, 133, 141, s => 36 - s * 3, () => 10, (u, s, x, y) => tone(REDW, lit(u) - 0.2, x, y)), "#160004");
      part(() => {
        vessel(80, 109, 131, s => 72 * Math.sqrt(1 - s * s * 0.64), s => 26 - s * 14, (u, s, x, y) => {
          let t = lit(u) - s * 0.14;
          if (s > 0.2 && s < 0.56) {
            const a = ((Math.asin(u) * 22) % 8 + 8) % 8, b = Math.floor((s - 0.2) * 14);
            const on = b === 0 || b === 4 ? true : b === 1 ? a < 1.4 || a > 3 : b === 2 ? a < 1.4 || (a > 3 && a < 4.4) || a > 6 : a < 1.4 || a > 4.4;
            if (on) return tone(GOLD, t + 0.14, x, y);
          }
          return tone(REDW, t, x, y);
        });
        face(80, 109, 72, 26, REDW, 0.72, null, 0.24);
        arc(80, 109, 70.5, 24.8, 0, TAU, GOLD[6], 1);
        face(80, 110, 65, 22, REDW, 0.5, null, -0.2);
        arc(80, 110, 64, 21.4, 0, TAU, GOLD[4], 1);
        face(80, 111, 60, 19.5, WARE, 0.72, null, -0.16);
      }, "#1a0206", true);
      arc(80, 109, 69, 24, 3.3, 4.2, REDW[13], 1);
      curve([[18, 122], [26, 131], [38, 138]], REDW[13], 2);
    }, "#14060e");
    const rice = sprite(() => {
      scan(20, 56, 140, 132, (x, y) => {
        const u = (x - 79) / 54, v = (y - 108) / (y < 108 ? 47 : 22);
        const d = u * u + v * v + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1;
        if (d > 1 || !within(x, y)) return 0;
        return tone(RICE, 0.5 - u * 0.22 - v * 0.2 + domeTex(x, y), x, y);
      });
      // 米粒
      for (let i = 0; i < 520; i++) {
        const x = 26 + hash(i, 1) * 106, y = 60 + hash(i, 2) * 68;
        if (!at(x, y) || !at(x + 2, y + 1) || !at(x - 2, y - 1)) continue;
        const light = 0.66 - (x - 79) / 190 - (y - 96) / 130 + (hash(i, 3) - 0.5) * 0.5;
        const k = Math.max(3, Math.min(14, Math.round(light * 13)));
        const a = hash(i, 4) * 3.14, dx = Math.cos(a) * 1.6, dy = Math.sin(a) * 1.3;
        line(x - dx, y - dy + 1, x + dx, y + dy + 1, RICE[Math.max(0, k - 6)], 1);
        line(x - dx, y - dy, x + dx, y + dy, RICE[k], 2);
        if (k > 9) put(x, y - 1, RICE[14]);
      }
      // 焼豚
      cube(57, 86, 8, PORK);
      cube(96, 80, 7.5, PORK);
      cube(78, 103, 8, PORK);
      cube(111, 101, 6.5, PORK);
      cube(40, 108, 6.5, PORK);
      cube(83, 71, 6, PORK);
      // 卵
      for (const [x, y, rx] of [[70, 76, 6], [104, 92, 5.5], [50, 100, 5], [92, 113, 6], [64, 115, 4.5], [112, 80, 4]]) {
        part(() => blob(x, y, rx, rx * 0.65, 0.22, x, EGG, bump(0.55, 0.6)), "#8a5200", true);
      }
      // ねぎ
      for (const [x, y] of [[66, 92], [88, 88], [45, 93], [75, 68], [101, 108], [57, 108], [92, 70], [119, 91], [71, 115], [84, 117], [58, 72], [105, 72]]) {
        part(() => {
          dot(x, y + 1, 3.2, 2.2, NEGI[3]);
          dot(x, y, 3.2, 2.1, NEGI[7]);
          dot(x, y, 1.6, 1, NEGI[10]);
          put(x - 2, y - 1, NEGI[9]);
        }, "#06280c", true);
      }
    }, "#5a2c00", true);
    const extras = sprite(() => {
      // 紅生姜
      part(() => {
        for (let i = 0; i < 26; i++) {
          const x = 111 + hash(i, 91) * 22, y = 110 + hash(i, 92) * 12 - Math.max(0, 6 - Math.abs(x - 121)) * 0.6;
          const a = -0.9 + hash(i, 93) * 1.8;
          curve([[x, y], [x + Math.cos(a) * 4, y + Math.sin(a) * 2.5 - 1.6], [x + Math.cos(a) * 9, y + Math.sin(a) * 4.5]], BENI[1 + (i % 7)], 2);
        }
        for (const [x, y] of [[118, 111], [125, 113], [121, 118]]) { put(x, y, BENI[8]); put(x + 1, y, BENI[8]); }
      }, "#3a0006", true);
      // れんげ
      part(() => {
        tube([[34, 126], [23, 119], [12, 104], [10, 98]], [6, 3.6, 3.8, 3], WARE, null, 1);
        blob(40, 128, 17, 10, 0.02, 1, WARE, null, 0.36, 1);
        ball(42, 128, 12, 6.4, R("c4c0da d8d6e8 eceaf4 fbfaff"), (x, y) => (x + y > 172 ? 0.24 : -0.16), 0.36);
        curve([[24, 119], [14, 105], [12, 100]], WARE[10], 1);
        dot(44, 128, 2.4, 1.6, RICE[8]); put(43, 127, RICE[13]);
        dot(37, 126, 1.6, 1, NEGI[7]);
      }, "#2c2448", true);
    }, "#1a0c18", true);
    return { dish, rice, extras };
  }

  function draw(S, f) {
    blit(S.dish);
    blit(S.rice);
    shine(S.rice, 40 + f * 5.4, 8);
    blit(S.extras);
  }
  function fx(f) {
    steam(44, 62, 42, f, 0);
    steam(80, 56, 44, f, 1, 2.6);
    steam(118, 66, 42, f, 2);
    star(66, 80, f, 4, "#ffd43c");
    star(100, 87, f, 16, "#ffd43c", 0.9);
    star(52, 112, f, 29, "#ffe98a", 0.8);
    star(90, 66, f, 40, "#ffe98a", 0.8);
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
return food_fried_rice_bowl_hi;
},
function(){
const food_mapo_bowl_hi = (() => {
  // 石鍋の麻婆豆腐　12fps・48コマ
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

  const POT = R("08070b 121016 1e1b23 2c2832 3e3946 57515f 7a7486 a8a2b4");
  const WOOD = R("3c1608 58240c 783814 96501e b46c2a cc8a3c e2ac58");
  const SAUCE = R("3c0202 660604 920c06 bc1a08 de300a f4520e ff7a1c ffac38 ffd470");
  const TOFU = R("b4846c d0a88c e8caae f8e6cc fff6e4 fffdf6");
  const MINCE = R("2e0a04 4c1406 6e220a 90340e b04c14 cc6c20");
  const NEGI = R("0e4416 1c6422 2e8a2e 4cb03c 80d050 c8f088");

  function tofu(x, y, s) {
    const h = s * 0.55;
    part(() => {
      poly([[x - s, y], [x - 1, y + h], [x - 1, y + h + 7], [x - s, y + 7]], TOFU, 0.46, { bev: 2 });
      poly([[x - 1, y + h], [x + s, y - 1], [x + s, y + 6], [x - 1, y + h + 7]], TOFU, 0.3, { bev: 2 });
      poly([[x - s, y], [x + 1, y - h], [x + s, y - 1], [x - 1, y + h]], TOFU, 0.8, { bev: 2.5, k: 0.32, tex: bump(0.45, 0.22) });
      // 絡んだ餡
      blob(x + s * 0.35, y + h + 4, s * 0.55, 3.4, 0.25, x, SAUCE, null, -0.3, 1);
      blob(x - s * 0.65, y + 6, 4, 2.6, 0.2, y, SAUCE, null, 0.3, 1);
      blob(x + s * 0.55, y - 1, s * 0.34, 2.2, 0.35, x + y, SAUCE, () => 0.1, -0.5, 1);
      put(x - 5, y - 1, SAUCE[9]); put(x - 4, y - 1, SAUCE[11]); put(x + 1, y - 3, SAUCE[8]);
    }, "#5c0804", true);
  }

  function build() {
    const base = sprite(() => {
      // 木の鍋敷き
      part(() => {
        vessel(82, 126, 133, () => 62, () => 20, (u, s, x, y) => tone(WOOD, lit(u) - 0.18 - s * 0.14, x, y));
        face(82, 126, 62, 20, WOOD, 0.66, (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.3);
        arc(82, 126, 58, 17, 0, TAU, WOOD[3], 1);
      }, "#1c0804");
      // 取っ手
      part(() => {
        tube([[25, 82], [17, 85], [17, 94], [25, 97]], 4.2, POT, bump(0.5, 0.45), 1);
        tube([[139, 82], [147, 85], [147, 94], [139, 97]], 4.2, POT, bump(0.5, 0.45), 1);
      }, "#020104", true);
      // 土鍋
      part(() => {
        vessel(82, 84, 116, s => 64 - s * s * 20, s => 23 - s * 6, (u, s, x, y) => {
          let t = lit(u) - s * 0.16 + bump(0.34, 0.34)(x, y) + (hash(x, y) > 0.965 ? 0.24 : 0);
          if (s > 0.08 && s < 0.13) t += 0.22;
          return tone(POT, t - 0.06, x, y);
        });
        face(82, 84, 64, 23, POT, 0.64, bump(0.5, 0.35), 0.26);
        arc(82, 84, 62, 21.6, 3.2, 4.5, POT[13], 1);
        arc(82, 84, 62, 21.6, 0.3, 1.1, POT[11], 1);
        face(82, 85, 55, 18, POT, 0.12, null, -0.1);
      }, "#020104", true);
      curve([[26, 101], [31, 112], [40, 120]], POT[11], 2);
      // 麻婆の餡
      part(() => {
        face(82, 87, 52, 15.5, SAUCE, 0.46, (x, y) => (noise(x * 0.14, y * 0.26) - 0.5) * 0.55, 0.12);
        blob(78, 82, 36, 13, 0.08, 1.7, SAUCE, (x, y) => (noise(x * 0.2, y * 0.3) - 0.5) * 0.5 - 0.06, 0, 0.8);
      }, "#2a0000");
      // 豆腐
      tofu(56, 74, 11);
      tofu(86, 68, 12);
      tofu(111, 79, 10.5);
      tofu(70, 87, 12);
      tofu(99, 90, 11);
      tofu(45, 87, 9);
      // 流れる餡と挽き肉
      part(() => {
        tube([[34, 93], [48, 97], [62, 99], [80, 100], [96, 101], [112, 97], [130, 90]], [2, 4, 3, 4.5, 3, 4, 2], SAUCE, bump(0.3, 0.4), 1.2);
      }, 0);
      for (let i = 0; i < 46; i++) {
        const x = 36 + hash(i, 101) * 92, y = 74 + hash(i, 103) * 27;
        const c = at(x, y);
        if ((c >> 8 & 255) > 150) continue;
        part(() => ball(x, y, 2.4, 1.8, MINCE, null), "#3a0602");
      }
      for (const [x, y] of [[66, 79], [79, 81], [98, 76], [56, 92], [84, 96], [116, 90], [105, 98], [42, 80], [72, 70]]) {
        part(() => {
          tube([[x - 2.4, y + 1], [x + 2.4, y - 1]], 2.2, NEGI, null, 1);
          put(x + 2, y - 1, NEGI[10]); put(x - 1, y - 1, NEGI[9]);
        }, "#06280c", true);
      }
      for (let i = 0; i < 40; i++) {
        const x = 34 + hash(i, 111) * 96, y = 70 + hash(i, 113) * 32;
        if (at(x, y)) put(x, y, i % 4 === 0 ? C("#2a0c04") : i % 4 === 1 ? C("#ffd23c") : SAUCE[14]);
      }
    }, "#14060e");
    return { base };
  }

  const BUBBLES = [[38, 89, 0, 4.2], [60, 100, 7, 3.6], [92, 101, 15, 4.4], [122, 91, 3, 3.8], [101, 68, 19, 3.2], [68, 72, 11, 3], [85, 86, 22, 3.4]];
  function draw(S, f) {
    blit(S.base);
    // ぐつぐつ泡立つ
    for (const [x, y, o, m] of BUBBLES) {
      const t = (f + o) % 24;
      if (t < 12) {
        const r = 1 + (t / 11) * (m - 1);
        part(() => {
          ball(x, y - r * 0.3, r, r * 0.82, SAUCE, () => 0.08, 0, 1.6);
          put(x - r * 0.4, y - r * 0.7, C("#ffe8b0"));
        }, "#5a0402", true);
      } else if (t < 16) {
        arc(x, y, m + (t - 12) * 0.9, (m + (t - 12) * 0.9) * 0.5, 0, TAU, SAUCE[t < 14 ? 13 : 10], 1);
        if (t < 14) for (const [dx, dy] of [[-m, -4], [0, -6], [m, -3]]) put(x + dx, y + dy - (t - 12) * 2, SAUCE[11]);
      }
    }
  }
  function fx(f) {
    steam(40, 70, 46, f, 0, 2.4);
    steam(74, 58, 44, f, 1, 2.8);
    steam(104, 56, 42, f, 3, 2.4);
    steam(130, 72, 46, f, 2);
    star(83, 66, f, 6, "#ffd43c", 0.8);
    star(52, 72, f, 21, "#ffb46a", 0.8);
    star(139, 84, f, 34, "#cfc4ff", 0.8);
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
return food_mapo_bowl_hi;
},
function(){
const food_egg_sandwich_hi = (() => {
  // ふわふわ卵サンド　12fps・48コマ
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

  const DISH = R("6c688e 8e8bb0 b2b0cc d2d1e4 e9e9f4 f8f8fd ffffff");
  const BREAD = R("a8805c c8a47c e2c8a0 f2e2c0 fcf2da fffbee ffffff");
  const EGG = R("b46800 da8c00 f4ae08 ffc81c ffdc3c ffea6c fff4a8");
  const WHITE = R("c8b896 e4d8bc f6eed8 fffcf0 ffffff");
  const TOM = R("58040a 8c0c10 c01c14 e83820 fc6438 ffa074");
  const PARS = R("0e3416 1a5420 2c7828 449c30 68bc3c a0d858");

  const crumb = (x, y) => bump(0.55, 0.42)(x, y) + (hash(x, y) > 0.965 ? -0.22 : 0);

  // 三角サンド: a(左下) b(上) c(右下) の三角に奥行き d
  function sandwich(a, b, c, d) {
    const add = (p, k) => [p[0] + d[0] * k, p[1] + d[1] * k];
    const hx = c[0] - b[0], hy = c[1] - b[1], det = hx * d[1] - d[0] * hy;
    part(() => {
      // 手前のパン面
      poly([a, b, c], BREAD, 0.76, { bev: 5, k: 0.26, g: 0.2, tex: crumb });
    }, "#6a4420", true);
    part(() => {
      // 断面（パン・卵サラダ・パン）
      poly([b, c, add(c, 1), add(b, 1)], EGG, 0.56, { bev: 2, k: 0.16, tex: (x, y) => bump(0.2, 0.9)(x, y) + (noise(x * 0.33, y * 0.33) - 0.5) * 0.2 });
      scan(Math.min(b[0], c[0]), b[1] + d[1], c[0] + d[0], c[1], (x, y) => {
        const s = ((x - b[0]) * d[1] - d[0] * (y - b[1])) / det, w = (hx * (y - b[1]) - (x - b[0]) * hy) / det;
        if (s < 0 || s > 1 || w < 0 || w > 1) return 0;
        const wave = 0.035 * Math.sin(s * 23) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.08;
        if (w < 0.17 + wave) return tone(BREAD, 0.86 - s * 0.2 + crumb(x, y), x, y);
        if (w > 0.83 + wave) return tone(BREAD, 0.6 - s * 0.2 + crumb(x, y), x, y);
        if (w < 0.22 + wave || w > 0.78 + wave) return tone(EGG, 0.22, x, y);
        return 0;
      });
      // 白身のかけら
      for (let i = 0; i < 24; i++) {
        const s = 0.05 + hash(i, b[0]) * 0.9, w = 0.3 + hash(b[0], i) * 0.4;
        const x = b[0] + hx * s + d[0] * w, y = b[1] + hy * s + d[1] * w;
        blob(x, y, 2.4 + hash(i, 3) * 1.8, 1.8 + hash(i, 4), 0.2, i, WHITE, null, hash(i, 5) * 3);
      }
      for (let i = 0; i < 18; i++) {
        const s = 0.06 + hash(i, b[1]) * 0.88, w = 0.28 + hash(b[1], i) * 0.44;
        const x = b[0] + hx * s + d[0] * w, y = b[1] + hy * s + d[1] * w;
        put(x, y, i % 3 ? EGG[12] : C("#4a6c20"));
        put(x + 1, y, i % 3 ? EGG[11] : C("#7aa434"));
      }
      // はみ出す卵
      for (const [s, r] of [[0.2, 4.4], [0.48, 5.4], [0.74, 4.8], [0.92, 3.8]]) {
        const x = b[0] + hx * s + d[0] * 0.5, y = b[1] + hy * s + d[1] * 0.5;
        ball(x + 2, y - 1.5, r, r * 0.85, EGG, bump(0.5, 0.7), 0, 0.8);
        put(x + 1, y - r, EGG[12]); put(x + 2, y - r, EGG[12]);
      }
    }, "#5a2c00", true);
    line(b[0], b[1] + 1, a[0] + 1, a[1] - 3, BREAD[12], 1);
    line(b[0] + 2, b[1] - 1, add(b, 1)[0] - 1, add(b, 1)[1] + 1, BREAD[12], 1);
  }

  function build() {
    const plateS = sprite(() => {
      part(() => plate(82, 120, 71, 26, 7, DISH, 10, 0.68), "#2c2448");
      arc(82, 120, 66, 22.5, 0, TAU, C("#6888cc"), 1);
      arc(82, 120, 62.5, 20.5, 0, TAU, C("#a8c0e8"), 1);
    }, "#1a0c18");
    const back = sprite(() => sandwich([24, 117], [27, 45], [82, 114], [25, -13]), "#2a1204", true);
    const front = sprite(() => sandwich([66, 132], [68, 62], [121, 130], [25, -14]), "#2a1204", true);
    const sides = sprite(() => {
      part(() => {
        for (const [x, y, r] of [[30, 123, 8], [39, 130, 7], [23, 131, 5.5]]) blob(x, y, r, r * 0.75, 0.24, x, PARS, bump(0.7, 0.85));
      }, "#06200a", true);
      for (const [x, y] of [[47, 135], [60, 137]]) {
        part(() => {
          ball(x, y, 7.6, 7, TOM, null, 0, 1.2);
          put(x - 3, y - 4, C("#ffffff")); put(x - 2, y - 4, C("#ffd8c8")); put(x - 3, y - 3, C("#ffd8c8"));
          leaf(x, y - 6, 6, 2, -2.6, PARS);
          leaf(x, y - 6, 6, 2, -0.5, PARS);
          line(x, y - 7, x + 1, y - 9, PARS[7], 1);
        }, "#2a0004", true);
      }
    }, "#1a0c18", true);
    return { plateS, back, front, sides };
  }

  const HOP = [0, -1, -2, -3, -3, -2, -1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  function draw(S, f) {
    blit(S.plateS);
    const a = HOP[f % 24], b = HOP[(f + 18) % 24];
    blit(S.back, 0, a);
    shine(S.back, 30 + f * 5.6, 9, 0, a);
    blit(S.front, 0, b);
    shine(S.front, f * 5.6 - 10, 9, 0, b);
    blit(S.sides);
  }
  function fx(f) {
    star(118, 52, f, 2, "#ffd43c", 1.2);
    star(20, 62, f, 14, "#ffd43c");
    star(143, 92, f, 25, "#ffd43c", 0.9);
    star(61, 36, f, 36, "#ffd43c", 0.9);
    star(100, 82, f, 43, "#ffe98a", 0.7);
    // ふんわり光の粒
    [[132, 50, 0], [18, 92, 16], [126, 30, 32]].forEach(([x, y, o]) => {
      const t = (f + o) % 48;
      if (t > 26) return;
      const yy = y - (t >> 1);
      set(x, yy, C("#ffd43c")); set(x + 1, yy, C("#ffee88")); set(x, yy + 1, C("#e8a020")); set(x + 1, yy + 1, C("#ffd43c"));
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
return food_egg_sandwich_hi;
},
function(){
const food_club_sandwich_hi = (() => {
  // クラブハウスサンド　12fps・48コマ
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

  const DISH = R("6c688e 8e8bb0 b2b0cc d2d1e4 e9e9f4 f8f8fd ffffff");
  const TOAST = R("6a2c04 904208 b86010 d8821e eca234 f8c054 ffd878 ffeaa8");
  const CRUMB = R("b08858 d0ac78 e8cc9c f6e4bc fff2d6 fffbec");
  const LET = R("1a4c10 2c7018 449420 66b82c 92d440 c0ec6c e4fca8");
  const TOM = R("58040a 8c0c10 c01c14 e83820 fc6438 ffa074");
  const BACON = R("4a0c06 741808 9c2c10 c0481c dc6c34 f0a070 fcd4b0");
  const CHEESE = R("c46c00 e89000 fcb004 ffc818 ffdc48 ffee8c");
  const HAM = R("8c3440 b45460 d87880 f09ca0 fcc0c0 ffdcd8");

  const crumbTex = (x, y) => bump(0.6, 0.4)(x, y) + (hash(x, y) > 0.96 ? -0.2 : 0);

  // 厚切りトースト（手前面と右側面）
  function bread(y, h) {
    part(() => {
      poly([[32, y], [116, y + 1], [118, y + h - 2], [115, y + h], [33, y + h - 1], [30, y + h - 3]], CRUMB, 0.66, { bev: 2, k: 0.24, tex: crumbTex });
      poly([[116, y + 1], [138, y - 11], [140, y + h - 14], [118, y + h - 1]], CRUMB, 0.42, { bev: 2, k: 0.2, tex: crumbTex });
      line(31, y + 1, 116, y + 2, TOAST[6], 2);
      line(32, y + h - 1, 115, y + h, TOAST[5], 2);
      line(117, y + 1, 138, y - 10, TOAST[5], 2);
      line(118, y + h - 1, 139, y + h - 13, TOAST[3], 2);
      line(31, y + 1, 31, y + h - 2, TOAST[8], 2);
      line(117, y + 2, 117, y + h - 2, TOAST[4], 2);
    }, "#3c1a02", true);
  }
  function lettuce(y, seed) {
    part(() => {
      const top = [], bot = [];
      for (let i = 0; i <= 18; i++) {
        const x = 24 + i * 5.5;
        top.push([x, y - 2 + Math.sin(i * 2.1 + seed) * 2.4]);
        bot.unshift([x, y + 7 + Math.sin(i * 1.7 + seed * 2) * 3.4]);
      }
      top.push([144, y - 14]);
      poly(top.concat([[142, y - 8], [126, y + 3]], bot), LET, 0.6, { bev: 4, k: 0.34, tex: (x, y2) => bump(0.3, 0.8)(x, y2) });
      for (let i = 0; i < 15; i++) {
        const x = 28 + i * 6.6;
        curve([[x, y + 8], [x + 2, y + 3], [x + 1 + hash(i, seed) * 4, y]], LET[10], 1);
        put(x + 3, y + 5, LET[3]);
      }
    }, "#0c2c06", true);
  }
  function tomatoes(y) {
    for (const [x, w] of [[50, 20], [88, 21], [121, 17]]) {
      part(() => {
        const sk = x > 110 ? -6 : 0;
        tube([[x - w + 5, y], [x + w - 5, y + sk]], 5.4, TOM, null, 1);
        line(x - w + 5, y - 1 + 0, x + w - 5, y - 1 + sk, TOM[6], 3);
        for (let i = 0; i < 6; i++) {
          const px = x - w + 7 + i * (w * 2 - 14) / 5, py = y - 1 + sk * i / 5;
          dot(px, py, 2.4, 1.4, TOM[8]);
          put(px, py, C("#ffd070"));
        }
        line(x - w + 4, y - 4, x - 4, y - 4 + sk / 2, TOM[10], 1);
      }, "#2a0004", true);
    }
  }
  function bacon(y, seed) {
    part(() => {
      const p = [];
      for (let i = 0; i <= 8; i++) p.push([27 + i * 13.6, y + Math.sin(i * 1.9 + seed) * 2.6 - (i > 6 ? (i - 6) * 4 : 0)]);
      tube(p, 3.4, BACON, (x, y2) => (noise(x * 0.18, y2 * 0.4) - 0.5) * 0.45, 1);
      curve(p.map(([a, b]) => [a, b - 1]), BACON[10], 1);
      curve(p.map(([a, b]) => [a, b + 1.6]), BACON[2], 1);
    }, "#2a0400", true);
  }

  function build() {
    const base = sprite(() => {
      part(() => plate(82, 130, 71, 19, 6, DISH, 10, 0.66), "#2c2448");
      arc(82, 130, 66, 16, 0, TAU, C("#e8b84a"), 1);
      bread(117, 13);
      lettuce(108, 1.3);
      tomatoes(106);
      bacon(100, 0.6);
      bread(86, 12);
      // ハム
      part(() => {
        const p = [[30, 80], [42, 83], [54, 78], [68, 83], [82, 79], [96, 83], [110, 79], [122, 78], [140, 70]];
        tube(p, 4.4, HAM, bump(0.3, 0.5), 1);
        curve(p.map(([a, b]) => [a, b - 2]), HAM[9], 1);
      }, "#4a0c18", true);
      // とろけるチーズ
      part(() => {
        poly([[29, 82], [116, 83], [141, 72], [141, 76], [118, 88], [104, 88], [99, 97], [93, 88], [62, 87], [54, 98], [47, 87], [29, 86]], CHEESE, 0.66, { bev: 3, k: 0.3 });
        line(31, 83, 115, 84, CHEESE[10], 1);
        put(55, 92, CHEESE[10]); put(55, 93, CHEESE[10]); put(99, 91, CHEESE[10]);
        dot(76, 85, 2.4, 1, CHEESE[4]);
      }, "#7a3800", true);
      lettuce(71, 4.2);
      bread(62, 11);
      // 焼き目のついた天面
      part(() => {
        poly([[32, 61], [56, 47], [138, 49], [116, 62]], TOAST, 0.7, { bev: 4, k: 0.34, g: 0.12, tex: (x, y) => bump(0.35, 0.5)(x, y) + (noise(x * 0.09, y * 0.14) - 0.55) * 0.45 });
        for (let i = 0; i < 4; i++) {
          line(50 + i * 19, 59, 66 + i * 19, 50, TOAST[3], 2);
          line(52 + i * 19, 60, 68 + i * 19, 51, TOAST[12], 1);
        }
        line(34, 61, 115, 62, TOAST[14], 1);
      }, "#3c1a02", true);
      // ピクルス
      for (const [x, y] of [[21, 130], [32, 138]]) {
        part(() => {
          dot(x, y + 2, 11, 5.6, LET[2]);
          dot(x, y, 11, 5.4, LET[5]);
          dot(x, y, 8, 3.6, LET[10]);
          for (let i = 0; i < 6; i++) { const a = i * 1.05; put(x + Math.cos(a) * 4.5, y + Math.sin(a) * 2, LET[12]); put(x + Math.cos(a) * 3, y + Math.sin(a) * 1.3, LET[4]); }
        }, "#0c2c06", true);
      }
      part(() => {
        ball(141, 134, 8, 7.4, TOM, null, 0, 1.2);
        put(138, 131, C("#ffffff")); put(139, 130, C("#ffffff")); put(138, 132, C("#ffd8c8"));
        leaf(141, 128, 6, 2.2, -2.6, LET); leaf(141, 128, 6, 2.2, -0.6, LET);
        line(141, 127, 143, 124, LET[6], 1);
      }, "#2a0004", true);
    }, "#1a0c18");
    const juicy = { idx: base.idx.filter(i => { const c = base.buf[i]; return (c & 255) > 180 && (c >> 16 & 255) < 70 && (i / N | 0) > 62 && (i / N | 0) < 118; }), buf: base.buf };
    return { base, juicy };
  }

  function draw(S, f) {
    blit(S.base);
    shine(S.juicy, 20 + f * 6, 7);
    // 旗ピック
    const sway = Math.sin(f * TAU / 24);
    part(() => {
      tube([[85, 56], [85 + sway, 18]], 1.4, R("7a4c14 a87424 d0a044 f0cc70 ffe8a4"));
      ball(85 + sway, 17, 2.6, 2.6, TOAST, null, 0, 1);
    }, "#2c1402", true);
    part(() => {
      const x0 = 86 + sway * 0.9, top = [], bot = [];
      for (let i = 0; i <= 6; i++) {
        const q = i / 6, w = Math.sin(q * 4.2 - f * TAU / 12) * 2.6 * q;
        top.push([x0 + q * 30, 21 + w + q * 4]);
        bot.unshift([x0 + q * 30, 36 + w - q * 4]);
      }
      poly(top.concat(bot), TOM, 0.66, { bev: 3, k: 0.3, tex: x => Math.cos((x - x0) / 30 * 4.2 - f * TAU / 12) * 0.16 });
      const my = 28.5 + Math.sin(0.4 * 4.2 - f * TAU / 12);
      dot(x0 + 11, my, 2.4, 2.4, C("#fff6e0"));
    }, "#2a0004", true);
    // 露のきらめき
    [[58, 108], [96, 106], [126, 102]].forEach(([x, y], i) => {
      if ((f + i * 8) % 24 < 8) { put(x, y, C("#ffffff")); put(x + 1, y, C("#ffffff")); put(x, y + 1, C("#d8f8ff")); }
    });
  }
  function fx(f) {
    star(48, 52, f, 5, "#ffd43c");
    star(132, 86, f, 19, "#ffd43c", 0.9);
    star(26, 100, f, 31, "#ffd43c", 0.9);
    star(58, 122, f, 41, "#ffe98a", 0.7);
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
return food_club_sandwich_hi;
}
]);
