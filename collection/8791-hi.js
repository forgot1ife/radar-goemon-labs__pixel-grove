window.pixelBatch("8791-hi",[
function(){
const terr_river_step_pool_cascade_hi = (() => {
  // 渓流の段滝　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N), seen = new Uint8Array(N);
  const hexCache = {}, cache = new Map(), pool = [], post = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const md = (a, b) => ((a % b) + b) % b;
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    knit: (x, y) => { const u = md(x, 4), v = md(y + (u < 2 ? u : 4 - u), 4); return v < 1 ? -0.15 : v > 2.6 ? 0.07 : 0; },
    cloth: (x, y) => (md(x + y, 3) < 1 ? -0.05 : 0.02) + (noise(x * 0.1, y * 0.18) - 0.5) * 0.12,
    weave: (x, y) => { const c = (Math.floor(x / 4) + Math.floor(y / 4)) & 1, u = c ? md(x, 4) : md(y, 4); return u < 1 ? -0.17 : u < 2 ? 0.1 : 0; },
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.13 : hash(x, y) < 0.04 ? -0.13 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.24) - 0.5) * 0.3 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    metal: (x, y) => (noise(x * 0.05, y * 0.8) - 0.5) * 0.13,
    brush: (x, y) => (noise(x * 0.8, y * 0.05) - 0.5) * 0.13,
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.2); return w > 0.62 ? (w - 0.62) * 0.6 : 0; },
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.5, y * 0.5 - 0.5)) * 0.28,
    scale: (x, y) => { const row = Math.floor(y / 5), u = md(x / 6 + (row & 1) * 0.5, 1) - 0.5, v = md(y / 5, 1); return u * u * 4 + v * v > 1.02 ? -0.15 : v < 0.25 ? 0.08 : 0; }
  };
  // 材質: 暗い順の色列。前後に影色と照り色を足して多段階にする
  function M(list, tex, sh) {
    const src = list.split(" ").map(c => hex("#" + c));
    src.unshift(mix(src[0], hex("#1c0c30"), 0.3));
    src.push(mix(src[src.length - 1], hex("#fffdf2"), 0.45));
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045;
    const k = Math.round(t * (n - 3)) + 1;
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x += ox; y += oy;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 多角形: 左上が明るい面。縁に面取りの明暗を入れる。lift で面全体の明るさを調整
  function poly(p, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const [a, b, c, d] = bounds(p);
    scan(a, b, c, d, (x, y) => {
      const qx = x + 0.01, qy = y + 0.02;
      if (!inside(p, qx, qy)) return 0;
      if (flat) return flat;
      let t = 0.14 + (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) * 0.66 + (lift || 0);
      if (!inside(p, qx - 1.4, qy - 1.6)) t += 0.22;
      else if (!inside(p, qx + 1.7, qy + 1.9)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  // fn が明るさ(0〜1)を返す自由な面。null は塗らない
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 角丸の板
  function rr(x, y, w, h, r, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const d = (px1, py1) => {
      const qx = Math.max(x + r - px1, px1 - (x + w - 1 - r), 0), qy = Math.max(y + r - py1, py1 - (y + h - 1 - r), 0);
      return px1 >= x && py1 >= y && px1 <= x + w - 1 && py1 <= y + h - 1 && qx * qx + qy * qy <= r * r + 0.5;
    };
    scan(x, y, x + w, y + h, (i, j) => {
      if (!d(i, j)) return 0;
      if (flat) return flat;
      let t = 0.2 + (1 - ((i - x) / w * 0.4 + (j - y) / h * 0.6)) * 0.55 + (lift || 0);
      if (!d(i - 2, j - 2)) t += 0.22;
      else if (!d(i + 2, j + 2)) t -= 0.22;
      return shade(m, t, i, j);
    });
  }
  // 縦置きの円筒（上下は楕円の丸み）
  function cyl(cx, y0, y1, rx, ry, m, lift) {
    area(cx - rx, y0 - ry, cx + rx, y1 + ry, m, (x, y) => {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return null;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < y0 + e || y > y1 + e) return null;
      const h = Math.exp(-((u + 0.45) ** 2) * 30);
      return 0.2 + 0.55 * Math.max(0, Math.sqrt(1 - u * u) * 0.75 - u * 0.45) + h * (m.sh || 0.12) * 0.3 + (u > 0.88 ? 0.12 : 0) + (lift || 0);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], n = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の紐・尾・管
  function tube(p, r0, r1, m) {
    const q = spline(p, 8), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { ell(x, y, r || 1, r || 1, c); }
  function clearBox() { bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  // 層を描いて {画素, 輪郭, 落ち影} に分解する
  function bake(fn, line0) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N);
    g = buf; ox = 0; oy = 0; clearBox(); fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = by0; y <= by1; y++)
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    const near = [-1, 1, -S, S], far = [S * 2 + 1, S * 3 + 2];
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 4; n++) { const j = idx[k] + near[n]; if (!buf[j] && !seen[j]) { seen[j] = 1; ol.push(j); } }
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 2; n++) { const j = idx[k] + far[n]; if (j < N && !buf[j] && !seen[j]) { seen[j] = 1; sh.push(j); } }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    for (let k = 0; k < ol.length; k++) seen[ol[k]] = 0;
    for (let k = 0; k < sh.length; k++) seen[sh[k]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line0 === "" ? 0 : hex(line0 || "#2a1730") };
  }
  function blit(L, dx, dy) {
    const d = Math.round(dy || 0) * S + Math.round(dx || 0), idx = L.idx, col = L.col;
    if (L.line) {
      const sh = L.sh, ol = L.ol;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 名前を付けた層は一度だけ描いて使い回す
  function P(key, fn, line0, dx, dy) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn, line0));
    blit(L, dx, dy);
  }
  function fx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) post.push(x, y, hex(c)); }
  // 十字のきらめき（最前面）
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffd84a", edge = "#7a5a8a";
    for (let k = 1; k <= r + 1; k++) for (const s of [-1, 1]) { if (k > r) { fx(x + s * k, y, edge); fx(x, y + s * k, edge); } }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) === 2 && i && j) fx(x + i, y + j, edge);
    for (let k = 1; k <= r; k++) { const col = k > r * 0.55 ? C : "#ffffff"; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = md(f - at, 48);
    if (t < 12) star(x, y, Math.round(Math.sin((t + 0.5) / 12 * Math.PI) * (big || 6)), c);
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 2 && j > 2 && i < S - 3 && j < S - 3 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * S + i] = 1; misted = true; }
  }
  // 立ちのぼる湯気（48コマで一周）
  function steam(x, y, h, f, seed, w) {
    for (let k = 0; k < h; k += 1) {
      const ph = md(k - f * 1.0 + seed * 7, 24);
      if (ph >= 16) continue;
      puff(x + Math.sin(k * 0.19 - f * TAU / 48 * 2 + seed) * 4, y - k, (0.5 + (w || 2.2) * Math.sin((ph + 0.5) / 16.5 * Math.PI)) * (k > h - 8 ? 0.65 : 1));
    }
  }
  function ink(c) { return pack(22 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 32 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2]; c = n ? ink(n) : 0; }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f7f8ff"), low = hex("#d6daf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + S] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) data[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const ROCK = M("2c3040 484e60 687084 8c94a8 b8c0d0", TX.stone, 0.3);
  const ROCK2 = M("3c3430 5c524c 7c726a a0968c c4bcae", TX.stone, 0.3);
  const MOSS = M("0c3c14 185c1c 2c8428 54ac34 98d448", TX.speck);
  const WATER = M("08589c 0c80c4 18acdc 48d0ec 98ecf8", TX.flat, 0.5);
  const FOAM = M("8cd0ec c4ecfc eefcff ffffff", TX.flat);
  function rock(x, y, rx, ry, m, moss) {
    ell(x, y, rx, ry, m);
    curve([[x - rx * 0.5, y + ry * 0.1], [x - rx * 0.1, y + ry * 0.35], [x, y + ry * 0.7]], "#2c3040", 1);
    if (moss) {
      ell(x - rx * 0.12, y - ry * 0.55, rx * 0.72, ry * 0.42, MOSS);
      for (let i = 0; i < 7; i++) ell(x - rx * 0.75 + i * rx * 0.22, y - ry * 0.34 + hash(i, x) * ry * 0.22, 2.6, 2.2 + hash(x, i) * 2, MOSS);
    }
  }
  const POOLS = [[72, 40, 30, 10], [90, 78, 36, 12], [72, 120, 56, 18]];
  const FALLS = [[78, 43, 68, 22], [86, 82, 76, 26]];
  function basin(i, f) {
    const [cx, cy, rx, ry] = POOLS[i];
    area(cx - rx, cy - ry, cx + rx, cy + ry, WATER, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      const ring = md(Math.sqrt(d) * 26 - f * 0.5 + noise(x * 0.14, y * 0.3) * 4, 8);
      return 0.42 - v * 0.14 + (ring < 1.4 ? 0.34 : 0) - (d > 0.82 && v < 0 ? 0.24 : 0);
    });
  }
  function fall(i, f) {
    const [cx, y0, w, h] = [FALLS[i][0], FALLS[i][1], i ? 30 : 24, FALLS[i][3]];
    area(cx - w / 2 - 4, y0, cx + w / 2 + 4, y0 + h, WATER, (x, y) => {
      const q = (y - y0) / h, half = w / 2 * (0.78 + q * q * 0.35);
      if (Math.abs(x - cx) > half) return null;
      const s = md(y - f * 2 + hash(Math.floor((x - cx) / 3) + i * 40, 3) * 24, 24);
      return 0.55 + (s < 7 ? 0.45 : s < 10 ? 0.22 : 0) - (Math.abs(x - cx) > half - 2 ? 0.2 : 0) + (q < 0.12 ? 0.35 : 0);
    });
  }
  function foam(x, y, w, f, seed) {
    for (let i = 0; i < 9; i++) {
      const u = i / 8 - 0.5;
      const r = 3 + Math.sin((f / 12 + hash(i, seed)) * TAU) * 1.5;
      ell(x + u * w, y + Math.abs(u) * 3, r + 1, r, FOAM);
    }
    for (let i = 0; i < 14; i++) {
      const q = md(f + hash(seed, i) * 24, 24) / 24;
      const dx = (hash(i, seed + 3) - 0.5) * (w + 22), dy = -Math.sin(q * Math.PI) * (6 + hash(i + seed, 5) * 14);
      if (q < 0.85) { const r = q < 0.4 ? 1.8 : 1; ell(x + dx * (0.4 + q * 0.7), y + dy + q * 4, r, r, "#ffffff"); px(x + dx * (0.4 + q * 0.7) + 2, y + dy + q * 4 + 1, "#3ca0d8"); }
    }
  }
  function scene(f, t) {
    P("back", () => {
      rock(34, 46, 19, 20, ROCK, true); rock(116, 42, 24, 21, ROCK2, true); rock(72, 30, 17, 13, ROCK, true);
      rock(38, 82, 20, 22, ROCK2, true); rock(128, 82, 18, 22, ROCK, true);
      rock(46, 62, 14, 12, ROCK, false); rock(112, 62, 13, 12, ROCK, false);
      for (const [x, y, s] of [[33, 24, -1], [126, 20, 1], [134, 60, 1], [30, 62, -1]]) for (let k = 0; k < 5; k++) { const a = -1.6 + (k - 2) * 0.45 + s * 0.3; curve([[x, y + 8], [x + Math.cos(a) * 7, y + 8 + Math.sin(a) * 9], [x + Math.cos(a) * 12 + s * 2, y + 8 + Math.sin(a) * 12 + 4]], k & 1 ? "#54ac34" : "#2c8428", 3); }
    }, "#14202c");
    basin(0, f);
    rock(49, 46, 11, 10, ROCK, true); rock(103, 45, 12, 11, ROCK2, true);
    fall(0, f);
    P("mid", () => { rock(52, 74, 13, 14, ROCK2, true); rock(128, 68, 12, 12, ROCK, true); }, "#14202c");
    basin(1, f);
    foam(78, 71, 34, f, 2);
    P("lip", () => { rock(48, 92, 15, 13, ROCK, true); rock(124, 90, 17, 14, ROCK2, true); }, "#14202c");
    basin(2, f);
    fall(1, f);
    foam(76, 111, 40, f, 9);
    P("front", () => {
      rock(33, 122, 17, 16, ROCK, true); rock(128, 120, 18, 18, ROCK, true);
      rock(48, 138, 18, 11, ROCK2, true); rock(109, 138, 19, 11, ROCK2, true); rock(78, 143, 17, 8, ROCK, true);
    }, "#14202c");
    twinkle(f, 4, 98, 120, "#8ce4ff", 5);
    twinkle(f, 20, 66, 76, "#8ce4ff", 4);
    twinkle(f, 33, 56, 122, "#8ce4ff", 5);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return terr_river_step_pool_cascade_hi;
},
function(){
const bg_spice_bazaar_lanterns_hi = (() => {
  // 香辛料バザールの灯　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N), seen = new Uint8Array(N);
  const hexCache = {}, cache = new Map(), pool = [], post = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const md = (a, b) => ((a % b) + b) % b;
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    knit: (x, y) => { const u = md(x, 4), v = md(y + (u < 2 ? u : 4 - u), 4); return v < 1 ? -0.15 : v > 2.6 ? 0.07 : 0; },
    cloth: (x, y) => (md(x + y, 3) < 1 ? -0.05 : 0.02) + (noise(x * 0.1, y * 0.18) - 0.5) * 0.12,
    weave: (x, y) => { const c = (Math.floor(x / 4) + Math.floor(y / 4)) & 1, u = c ? md(x, 4) : md(y, 4); return u < 1 ? -0.17 : u < 2 ? 0.1 : 0; },
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.13 : hash(x, y) < 0.04 ? -0.13 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.24) - 0.5) * 0.3 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    metal: (x, y) => (noise(x * 0.05, y * 0.8) - 0.5) * 0.13,
    brush: (x, y) => (noise(x * 0.8, y * 0.05) - 0.5) * 0.13,
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.2); return w > 0.62 ? (w - 0.62) * 0.6 : 0; },
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.5, y * 0.5 - 0.5)) * 0.28,
    scale: (x, y) => { const row = Math.floor(y / 5), u = md(x / 6 + (row & 1) * 0.5, 1) - 0.5, v = md(y / 5, 1); return u * u * 4 + v * v > 1.02 ? -0.15 : v < 0.25 ? 0.08 : 0; }
  };
  // 材質: 暗い順の色列。前後に影色と照り色を足して多段階にする
  function M(list, tex, sh) {
    const src = list.split(" ").map(c => hex("#" + c));
    src.unshift(mix(src[0], hex("#1c0c30"), 0.3));
    src.push(mix(src[src.length - 1], hex("#fffdf2"), 0.45));
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045;
    const k = Math.round(t * (n - 3)) + 1;
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x += ox; y += oy;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 多角形: 左上が明るい面。縁に面取りの明暗を入れる。lift で面全体の明るさを調整
  function poly(p, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const [a, b, c, d] = bounds(p);
    scan(a, b, c, d, (x, y) => {
      const qx = x + 0.01, qy = y + 0.02;
      if (!inside(p, qx, qy)) return 0;
      if (flat) return flat;
      let t = 0.14 + (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) * 0.66 + (lift || 0);
      if (!inside(p, qx - 1.4, qy - 1.6)) t += 0.22;
      else if (!inside(p, qx + 1.7, qy + 1.9)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  // fn が明るさ(0〜1)を返す自由な面。null は塗らない
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 角丸の板
  function rr(x, y, w, h, r, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const d = (px1, py1) => {
      const qx = Math.max(x + r - px1, px1 - (x + w - 1 - r), 0), qy = Math.max(y + r - py1, py1 - (y + h - 1 - r), 0);
      return px1 >= x && py1 >= y && px1 <= x + w - 1 && py1 <= y + h - 1 && qx * qx + qy * qy <= r * r + 0.5;
    };
    scan(x, y, x + w, y + h, (i, j) => {
      if (!d(i, j)) return 0;
      if (flat) return flat;
      let t = 0.2 + (1 - ((i - x) / w * 0.4 + (j - y) / h * 0.6)) * 0.55 + (lift || 0);
      if (!d(i - 2, j - 2)) t += 0.22;
      else if (!d(i + 2, j + 2)) t -= 0.22;
      return shade(m, t, i, j);
    });
  }
  // 縦置きの円筒（上下は楕円の丸み）
  function cyl(cx, y0, y1, rx, ry, m, lift) {
    area(cx - rx, y0 - ry, cx + rx, y1 + ry, m, (x, y) => {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return null;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < y0 + e || y > y1 + e) return null;
      const h = Math.exp(-((u + 0.45) ** 2) * 30);
      return 0.2 + 0.55 * Math.max(0, Math.sqrt(1 - u * u) * 0.75 - u * 0.45) + h * (m.sh || 0.12) * 0.3 + (u > 0.88 ? 0.12 : 0) + (lift || 0);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], n = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の紐・尾・管
  function tube(p, r0, r1, m) {
    const q = spline(p, 8), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { ell(x, y, r || 1, r || 1, c); }
  function clearBox() { bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  // 層を描いて {画素, 輪郭, 落ち影} に分解する
  function bake(fn, line0) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N);
    g = buf; ox = 0; oy = 0; clearBox(); fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = by0; y <= by1; y++)
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    const near = [-1, 1, -S, S], far = [S * 2 + 1, S * 3 + 2];
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 4; n++) { const j = idx[k] + near[n]; if (!buf[j] && !seen[j]) { seen[j] = 1; ol.push(j); } }
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 2; n++) { const j = idx[k] + far[n]; if (j < N && !buf[j] && !seen[j]) { seen[j] = 1; sh.push(j); } }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    for (let k = 0; k < ol.length; k++) seen[ol[k]] = 0;
    for (let k = 0; k < sh.length; k++) seen[sh[k]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line0 === "" ? 0 : hex(line0 || "#2a1730") };
  }
  function blit(L, dx, dy) {
    const d = Math.round(dy || 0) * S + Math.round(dx || 0), idx = L.idx, col = L.col;
    if (L.line) {
      const sh = L.sh, ol = L.ol;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 名前を付けた層は一度だけ描いて使い回す
  function P(key, fn, line0, dx, dy) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn, line0));
    blit(L, dx, dy);
  }
  function fx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) post.push(x, y, hex(c)); }
  // 十字のきらめき（最前面）
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffd84a", edge = "#7a5a8a";
    for (let k = 1; k <= r + 1; k++) for (const s of [-1, 1]) { if (k > r) { fx(x + s * k, y, edge); fx(x, y + s * k, edge); } }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) === 2 && i && j) fx(x + i, y + j, edge);
    for (let k = 1; k <= r; k++) { const col = k > r * 0.55 ? C : "#ffffff"; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = md(f - at, 48);
    if (t < 12) star(x, y, Math.round(Math.sin((t + 0.5) / 12 * Math.PI) * (big || 6)), c);
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 2 && j > 2 && i < S - 3 && j < S - 3 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * S + i] = 1; misted = true; }
  }
  // 立ちのぼる湯気（48コマで一周）
  function steam(x, y, h, f, seed, w) {
    for (let k = 0; k < h; k += 1) {
      const ph = md(k - f * 1.0 + seed * 7, 24);
      if (ph >= 16) continue;
      puff(x + Math.sin(k * 0.19 - f * TAU / 48 * 2 + seed) * 4, y - k, (0.5 + (w || 2.2) * Math.sin((ph + 0.5) / 16.5 * Math.PI)) * (k > h - 8 ? 0.65 : 1));
    }
  }
  function ink(c) { return pack(22 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 32 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2]; c = n ? ink(n) : 0; }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f7f8ff"), low = hex("#d6daf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + S] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) data[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const STONE = M("6c3420 94502c bc7440 dc9c5c f4c484", TX.stone);
  const DEEP = M("1c0c28 341844 4c2458 6c3464", TX.soft);
  const BRASS = M("6a3a0c 9a6214 c89420 eec44c ffe898", TX.metal, 1);
  const BOWL = M("58240c 7c3814 a45420 cc7830 eca45c", TX.wood, 0.8);
  const SPICE = [M("a86c00 d89800 fcc400 ffdc30 fff07c", TX.speck), M("6c0808 9c1410 cc281c f04c2c ff7c48", TX.speck), M("9c3000 cc4c00 f47008 ff9828 ffc060", TX.speck)];
  function cone(cx, base, w, h, m) {
    area(cx - w, base - h, cx + w, base + 3, m, (x, y) => {
      const q = (y - (base - h)) / h;
      const half = w * Math.pow(Math.max(0, Math.min(1, q)), 0.82) + 1;
      if (Math.abs(x - cx) > half || y > base + 3 - ((x - cx) / w) ** 2 * 3) return null;
      const u = (x - cx) / half;
      return 0.55 - u * 0.34 + (1 - q) * 0.14 + (noise(x * 0.5, y * 0.2) - 0.5) * 0.14;
    });
  }
  function bowl(cx, y, w, m, h) {
    cone(cx, y, w - 3, h, m);
    area(cx - w, y, cx + w, y + 18, BOWL, (x, j) => { const u = (x - cx) / w, v = (j - y) / 17; return j >= y + 2 - (1 - u * u) * 0 && u * u + v * v <= 1 ? 0.6 - u * 0.36 - v * 0.2 : null; });
    rr(cx - w - 1, y, w * 2 + 3, 4, 2, BOWL, 0.16);
    for (let k = -2; k <= 2; k++) { dot(cx + k * w * 0.32, y + 9 - Math.abs(k), "#ffd870", 1.2); px(cx + k * w * 0.32 + 4, y + 10 - Math.abs(k), "#58240c"); }
  }
  function lantern(x, y, r, glow) {
    const lit = glow ? M("e88c10 ffb828 ffe060 fff8c0") : M("c86408 f49418 ffc438 ffe880");
    line(x, 22, x, y - r - 7, "#8a5a14", 1);
    for (let k = 24; k < y - r - 8; k += 5) ell(x, k, 1.4, 2, BRASS);
    poly([[x - 3, y - r - 8], [x + 3, y - r - 8], [x + r * 0.8, y - r + 1], [x - r * 0.8, y - r + 1]], BRASS);
    ell(x, y, r, r + 1, lit);
    rr(x - r - 1, y - r - 1, r * 2 + 3, 4, 1, BRASS, 0.1); rr(x - r - 1, y + r - 2, r * 2 + 3, 4, 1, BRASS);
    for (const u of [-1, -0.4, 0.4, 1]) curve([[x + u * r * 0.8, y - r + 1], [x + u * r * 1.05, y], [x + u * r * 0.8, y + r - 1]], "#9a6214", 1);
    line(x - r, y, x + r, y, "#c89420");
    for (let u = -r + 3; u < r - 2; u += 5) { px(x + u, y - 4, "#8a3a04"); px(x + u, y + 4, "#8a3a04"); }
    poly([[x - r * 0.6, y + r + 2], [x + r * 0.6, y + r + 2], [x, y + r + 9]], BRASS);
    dot(x, y + r + 10, "#ffe898", 1.4);
  }
  function scene(f, t) {
    const fl = Math.floor(f / 3) % 4;
    P("arch", () => {
      rr(14, 60, 136, 88, 2, STONE); ell(82, 74, 68, 62, STONE);
      rr(26, 70, 112, 70, 0, DEEP); ell(82, 74, 56, 52, DEEP);
      // 要石の目地
      for (let k = 0; k <= 10; k++) { const a = Math.PI + k * Math.PI / 10; line(82 + Math.cos(a) * 57, 74 + Math.sin(a) * 53, 82 + Math.cos(a) * 67, 74 + Math.sin(a) * 61, "#6c3420", 2); }
      for (let y = 80; y < 140; y += 13) { line(15, y, 25, y, "#6c3420", 2); line(139, y, 148, y, "#6c3420", 2); }
      // 奥の通り
      ell(82, 86, 24, 30, M("341844 542c5c 7c4464 a4686c")); rr(58, 86, 49, 34, 0, M("341844 542c5c 7c4464 a4686c"));
      ell(82, 90, 11, 15, M("a4686c d09078 f4c08c")); rr(71, 90, 23, 22, 0, M("a4686c d09078 f4c08c"));
      for (const x of [32, 122]) { rr(x, 88, 11, 36, 1, DEEP, 0.2); for (let y = 92; y < 120; y += 9) rr(x + 2, y, 7, 5, 1, "#8c4c34"); }
      rr(20, 130, 124, 18, 2, BOWL);
      for (let x = 24; x < 144; x += 14) line(x, 133, x, 146, "#58240c", 2);
      line(21, 132, 142, 132, "#eca45c", 2);
    }, "#280c18");
    // 灯りの暈
    for (const [lx, ly, ph] of [[50, 58, 0], [82, 48, 1.7], [114, 58, 3.4]]) {
      const r = 21 + Math.sin(t * 4 + ph) * 3;
      for (let y = Math.floor(ly - r); y <= ly + r; y++) for (let x = Math.floor(lx - r); x <= lx + r; x++) {
        const d = Math.hypot(x - lx, y - ly), i = y * S + x;
        if (d < r && g[i] && (B4[(y & 3) * 4 + (x & 3)] / 16 < 1.1 - d / r)) g[i] = mix(g[i], hex("#ffb848"), 0.3);
      }
    }
    P("lan" + fl, () => { lantern(50, 58, 11, fl === 1); lantern(82, 48, 13, fl === 2); lantern(114, 58, 11, fl === 3); }, "#3c1c04");
    P("spice", () => {
      bowl(45, 122, 20, SPICE[0], 30);
      bowl(119, 122, 20, SPICE[2], 30);
      bowl(82, 128, 23, SPICE[1], 38);
    }, "#380c08");
    for (let i = 0; i < 14; i++) {
      const q = md(f + i * 11, 48) / 48, x = 34 + hash(i, 6) * 96 + Math.sin(q * TAU * 2 + i) * 4, y = 108 - q * 62 - hash(6, i) * 10;
      if (q > 0.08 && q < 0.86) { if (q < 0.55) { px(x, y, "#ffffff"); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a, y + b, "#ffd850"); } else px(x, y, "#ffb850"); }
    }
    twinkle(f, 5, 45, 96, "#ffd84a", 4);
    twinkle(f, 21, 82, 94, "#ff9070", 4);
    twinkle(f, 37, 119, 96, "#ffb050", 4);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return bg_spice_bazaar_lanterns_hi;
},
function(){
const sport_badminton_shuttle_tube_hi = (() => {
  // シャトル筒　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N), seen = new Uint8Array(N);
  const hexCache = {}, cache = new Map(), pool = [], post = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const md = (a, b) => ((a % b) + b) % b;
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    knit: (x, y) => { const u = md(x, 4), v = md(y + (u < 2 ? u : 4 - u), 4); return v < 1 ? -0.15 : v > 2.6 ? 0.07 : 0; },
    cloth: (x, y) => (md(x + y, 3) < 1 ? -0.05 : 0.02) + (noise(x * 0.1, y * 0.18) - 0.5) * 0.12,
    weave: (x, y) => { const c = (Math.floor(x / 4) + Math.floor(y / 4)) & 1, u = c ? md(x, 4) : md(y, 4); return u < 1 ? -0.17 : u < 2 ? 0.1 : 0; },
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.13 : hash(x, y) < 0.04 ? -0.13 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.24) - 0.5) * 0.3 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    metal: (x, y) => (noise(x * 0.05, y * 0.8) - 0.5) * 0.13,
    brush: (x, y) => (noise(x * 0.8, y * 0.05) - 0.5) * 0.13,
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.2); return w > 0.62 ? (w - 0.62) * 0.6 : 0; },
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.5, y * 0.5 - 0.5)) * 0.28,
    scale: (x, y) => { const row = Math.floor(y / 5), u = md(x / 6 + (row & 1) * 0.5, 1) - 0.5, v = md(y / 5, 1); return u * u * 4 + v * v > 1.02 ? -0.15 : v < 0.25 ? 0.08 : 0; }
  };
  // 材質: 暗い順の色列。前後に影色と照り色を足して多段階にする
  function M(list, tex, sh) {
    const src = list.split(" ").map(c => hex("#" + c));
    src.unshift(mix(src[0], hex("#1c0c30"), 0.3));
    src.push(mix(src[src.length - 1], hex("#fffdf2"), 0.45));
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045;
    const k = Math.round(t * (n - 3)) + 1;
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x += ox; y += oy;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 多角形: 左上が明るい面。縁に面取りの明暗を入れる。lift で面全体の明るさを調整
  function poly(p, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const [a, b, c, d] = bounds(p);
    scan(a, b, c, d, (x, y) => {
      const qx = x + 0.01, qy = y + 0.02;
      if (!inside(p, qx, qy)) return 0;
      if (flat) return flat;
      let t = 0.14 + (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) * 0.66 + (lift || 0);
      if (!inside(p, qx - 1.4, qy - 1.6)) t += 0.22;
      else if (!inside(p, qx + 1.7, qy + 1.9)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  // fn が明るさ(0〜1)を返す自由な面。null は塗らない
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 角丸の板
  function rr(x, y, w, h, r, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const d = (px1, py1) => {
      const qx = Math.max(x + r - px1, px1 - (x + w - 1 - r), 0), qy = Math.max(y + r - py1, py1 - (y + h - 1 - r), 0);
      return px1 >= x && py1 >= y && px1 <= x + w - 1 && py1 <= y + h - 1 && qx * qx + qy * qy <= r * r + 0.5;
    };
    scan(x, y, x + w, y + h, (i, j) => {
      if (!d(i, j)) return 0;
      if (flat) return flat;
      let t = 0.2 + (1 - ((i - x) / w * 0.4 + (j - y) / h * 0.6)) * 0.55 + (lift || 0);
      if (!d(i - 2, j - 2)) t += 0.22;
      else if (!d(i + 2, j + 2)) t -= 0.22;
      return shade(m, t, i, j);
    });
  }
  // 縦置きの円筒（上下は楕円の丸み）
  function cyl(cx, y0, y1, rx, ry, m, lift) {
    area(cx - rx, y0 - ry, cx + rx, y1 + ry, m, (x, y) => {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return null;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < y0 + e || y > y1 + e) return null;
      const h = Math.exp(-((u + 0.45) ** 2) * 30);
      return 0.2 + 0.55 * Math.max(0, Math.sqrt(1 - u * u) * 0.75 - u * 0.45) + h * (m.sh || 0.12) * 0.3 + (u > 0.88 ? 0.12 : 0) + (lift || 0);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], n = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の紐・尾・管
  function tube(p, r0, r1, m) {
    const q = spline(p, 8), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { ell(x, y, r || 1, r || 1, c); }
  function clearBox() { bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  // 層を描いて {画素, 輪郭, 落ち影} に分解する
  function bake(fn, line0) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N);
    g = buf; ox = 0; oy = 0; clearBox(); fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = by0; y <= by1; y++)
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    const near = [-1, 1, -S, S], far = [S * 2 + 1, S * 3 + 2];
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 4; n++) { const j = idx[k] + near[n]; if (!buf[j] && !seen[j]) { seen[j] = 1; ol.push(j); } }
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 2; n++) { const j = idx[k] + far[n]; if (j < N && !buf[j] && !seen[j]) { seen[j] = 1; sh.push(j); } }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    for (let k = 0; k < ol.length; k++) seen[ol[k]] = 0;
    for (let k = 0; k < sh.length; k++) seen[sh[k]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line0 === "" ? 0 : hex(line0 || "#2a1730") };
  }
  function blit(L, dx, dy) {
    const d = Math.round(dy || 0) * S + Math.round(dx || 0), idx = L.idx, col = L.col;
    if (L.line) {
      const sh = L.sh, ol = L.ol;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 名前を付けた層は一度だけ描いて使い回す
  function P(key, fn, line0, dx, dy) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn, line0));
    blit(L, dx, dy);
  }
  function fx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) post.push(x, y, hex(c)); }
  // 十字のきらめき（最前面）
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffd84a", edge = "#7a5a8a";
    for (let k = 1; k <= r + 1; k++) for (const s of [-1, 1]) { if (k > r) { fx(x + s * k, y, edge); fx(x, y + s * k, edge); } }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) === 2 && i && j) fx(x + i, y + j, edge);
    for (let k = 1; k <= r; k++) { const col = k > r * 0.55 ? C : "#ffffff"; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = md(f - at, 48);
    if (t < 12) star(x, y, Math.round(Math.sin((t + 0.5) / 12 * Math.PI) * (big || 6)), c);
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 2 && j > 2 && i < S - 3 && j < S - 3 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * S + i] = 1; misted = true; }
  }
  // 立ちのぼる湯気（48コマで一周）
  function steam(x, y, h, f, seed, w) {
    for (let k = 0; k < h; k += 1) {
      const ph = md(k - f * 1.0 + seed * 7, 24);
      if (ph >= 16) continue;
      puff(x + Math.sin(k * 0.19 - f * TAU / 48 * 2 + seed) * 4, y - k, (0.5 + (w || 2.2) * Math.sin((ph + 0.5) / 16.5 * Math.PI)) * (k > h - 8 ? 0.65 : 1));
    }
  }
  function ink(c) { return pack(22 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 32 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2]; c = n ? ink(n) : 0; }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f7f8ff"), low = hex("#d6daf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + S] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) data[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const TUBE = M("c4c8d8 dce0ec f0f2fa ffffff", TX.cloth, 0.8);
  const GREEN = M("04502c 087840 10a058 38c878 80e8a8", TX.gloss, 1);
  const FEATHER = M("a8b4cc ccd4e6 eaf0fa ffffff", TX.flat);
  const CORK = M("8c5424 b87c3c dca864 f4d094", TX.speck, 0.5);
  // (x,y) はコルク先端、angle は羽根の向き（0 で上向き）
  function shuttle(x, y, a, s) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const at = (u, v) => [x + (u * ca + v * sa) * s, y + (u * sa - v * ca) * s];
    ell(...at(0, 4), 9 * s, 8 * s, CORK);
    poly([at(-9, 6), at(9, 6), at(8, 11), at(-8, 11)], GREEN, 0.1);
    poly([at(-8, 11), at(8, 11), at(22, 40), at(-22, 40)], FEATHER, 0.1);
    for (let i = -5; i <= 5; i++) {
      const top = at(i * 4.4, 40 + (i & 1 ? 0 : 2.5));
      ell(...top, 3.2 * s, 4.6 * s, FEATHER, a + i * 0.09);
      const p = at(i * 1.55, 12), q = at(i * 4.3, 41);
      line(p[0], p[1], q[0], q[1], "#8c9cbc");
    }
    for (const v of [20, 29]) { const w = 8 + (v - 11) / 29 * 14; const p = at(-w, v), m = at(0, v - 2.5), q = at(w, v); curve([p, m, q], "#6c7ca4", 1); }
  }
  function scene(f, t) {
    const hop = Math.round(Math.max(0, Math.sin(t * 2)) * 10);
    P("inside", () => { ell(58, 66, 27, 8, M("041c10 0c3420 184c30")); }, "#052c18");
    P("top" + hop, () => { shuttle(58, 74 - hop, 0, 1); }, "#3c4468");
    P("tube", () => {
      cyl(58, 66, 142, 27, 8, TUBE);
      // 上の半分の口は空けておく
      area(31, 56, 85, 67, M("041c10 0c3420 184c30"), (x, y) => null);
      for (let x = 31; x <= 85; x++) { const e = 8 * Math.sqrt(Math.max(0, 1 - ((x - 58) / 27) ** 2)); line(x, 66 + e, x, 68 + e, x < 44 ? "#80e8a8" : "#10a058"); }
      area(31, 82, 85, 132, GREEN, (x, y) => {
        const u = (x - 58) / 27, e = 8 * Math.sqrt(Math.max(0, 1 - u * u));
        const top = 82 + e + Math.sin(u * 2.4) * 6, bot = 124 + e - Math.sin(u * 2.4) * 4;
        if (Math.abs(u) > 1 || y < top || y > bot) return null;
        return 0.58 - u * 0.3 + Math.exp(-((u + 0.45) ** 2) * 30) * 0.3 - (y > bot - 3 ? 0.1 : 0);
      });
      curve([[33, 92], [46, 98], [62, 100], [83, 92]], "#ffffff", 2);
      curve([[33, 122], [50, 130], [66, 130], [83, 122]], "#ffe048", 3);
      // 羽根球の紋章
      ell(56, 113, 9, 8, TUBE);
      ell(52, 117, 3.4, 3.4, CORK); poly([[53, 115], [55, 106], [64, 108], [63, 114], [55, 118]], FEATHER, 0.1); line(55, 115, 62, 108, "#8c9cbc"); line(54, 114, 57, 107, "#8c9cbc"); line(56, 117, 63, 113, "#8c9cbc");
      for (let x = 33; x <= 83; x++) { const e = 8 * Math.sqrt(Math.max(0, 1 - ((x - 58) / 27) ** 2)); px(x, 138 + e - 3, "#10a058"); px(x, 138 + e - 2, "#087840"); }
    }, "#2c3458");
    P("loose", () => shuttle(122, 76, 2.55, 0.9), "#3c4468");
    P("cap", () => {
      cyl(120, 122, 134, 26, 9, GREEN);
      ell(120, 122, 26, 9, GREEN);
      ell(120, 122, 20, 6, M("04502c 087840 10a058", TX.soft));
      curve([[102, 121], [110, 118], [122, 117]], "#80e8a8", 2);
      for (let x = 98; x <= 143; x += 4) line(x, 132 + 6 * Math.sqrt(Math.max(0, 1 - ((x - 120) / 26) ** 2)), x, 137 + 6 * Math.sqrt(Math.max(0, 1 - ((x - 120) / 26) ** 2)), "#04502c");
    }, "#052c18");
    if (hop > 3) for (const s of [-1, 1]) line(58 + s * 28, 40 - hop, 58 + s * 34, 34 - hop, "#10a058", 2);
    twinkle(f, 6, 72, 28, "#ffd84a", 7);
    twinkle(f, 30, 40, 40, "#8cd8ff", 5);
    twinkle(f, 18, 140, 96, "#8cd8ff", 5);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return sport_badminton_shuttle_tube_hi;
},
function(){
const cloth_victorian_lace_collar_hi = (() => {
  // 白いレースの付け襟　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N), seen = new Uint8Array(N);
  const hexCache = {}, cache = new Map(), pool = [], post = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const md = (a, b) => ((a % b) + b) % b;
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    knit: (x, y) => { const u = md(x, 4), v = md(y + (u < 2 ? u : 4 - u), 4); return v < 1 ? -0.15 : v > 2.6 ? 0.07 : 0; },
    cloth: (x, y) => (md(x + y, 3) < 1 ? -0.05 : 0.02) + (noise(x * 0.1, y * 0.18) - 0.5) * 0.12,
    weave: (x, y) => { const c = (Math.floor(x / 4) + Math.floor(y / 4)) & 1, u = c ? md(x, 4) : md(y, 4); return u < 1 ? -0.17 : u < 2 ? 0.1 : 0; },
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.13 : hash(x, y) < 0.04 ? -0.13 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.24) - 0.5) * 0.3 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    metal: (x, y) => (noise(x * 0.05, y * 0.8) - 0.5) * 0.13,
    brush: (x, y) => (noise(x * 0.8, y * 0.05) - 0.5) * 0.13,
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.2); return w > 0.62 ? (w - 0.62) * 0.6 : 0; },
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.5, y * 0.5 - 0.5)) * 0.28,
    scale: (x, y) => { const row = Math.floor(y / 5), u = md(x / 6 + (row & 1) * 0.5, 1) - 0.5, v = md(y / 5, 1); return u * u * 4 + v * v > 1.02 ? -0.15 : v < 0.25 ? 0.08 : 0; }
  };
  // 材質: 暗い順の色列。前後に影色と照り色を足して多段階にする
  function M(list, tex, sh) {
    const src = list.split(" ").map(c => hex("#" + c));
    src.unshift(mix(src[0], hex("#1c0c30"), 0.3));
    src.push(mix(src[src.length - 1], hex("#fffdf2"), 0.45));
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045;
    const k = Math.round(t * (n - 3)) + 1;
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x += ox; y += oy;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 多角形: 左上が明るい面。縁に面取りの明暗を入れる。lift で面全体の明るさを調整
  function poly(p, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const [a, b, c, d] = bounds(p);
    scan(a, b, c, d, (x, y) => {
      const qx = x + 0.01, qy = y + 0.02;
      if (!inside(p, qx, qy)) return 0;
      if (flat) return flat;
      let t = 0.14 + (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) * 0.66 + (lift || 0);
      if (!inside(p, qx - 1.4, qy - 1.6)) t += 0.22;
      else if (!inside(p, qx + 1.7, qy + 1.9)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  // fn が明るさ(0〜1)を返す自由な面。null は塗らない
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 角丸の板
  function rr(x, y, w, h, r, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const d = (px1, py1) => {
      const qx = Math.max(x + r - px1, px1 - (x + w - 1 - r), 0), qy = Math.max(y + r - py1, py1 - (y + h - 1 - r), 0);
      return px1 >= x && py1 >= y && px1 <= x + w - 1 && py1 <= y + h - 1 && qx * qx + qy * qy <= r * r + 0.5;
    };
    scan(x, y, x + w, y + h, (i, j) => {
      if (!d(i, j)) return 0;
      if (flat) return flat;
      let t = 0.2 + (1 - ((i - x) / w * 0.4 + (j - y) / h * 0.6)) * 0.55 + (lift || 0);
      if (!d(i - 2, j - 2)) t += 0.22;
      else if (!d(i + 2, j + 2)) t -= 0.22;
      return shade(m, t, i, j);
    });
  }
  // 縦置きの円筒（上下は楕円の丸み）
  function cyl(cx, y0, y1, rx, ry, m, lift) {
    area(cx - rx, y0 - ry, cx + rx, y1 + ry, m, (x, y) => {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return null;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < y0 + e || y > y1 + e) return null;
      const h = Math.exp(-((u + 0.45) ** 2) * 30);
      return 0.2 + 0.55 * Math.max(0, Math.sqrt(1 - u * u) * 0.75 - u * 0.45) + h * (m.sh || 0.12) * 0.3 + (u > 0.88 ? 0.12 : 0) + (lift || 0);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], n = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の紐・尾・管
  function tube(p, r0, r1, m) {
    const q = spline(p, 8), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { ell(x, y, r || 1, r || 1, c); }
  function clearBox() { bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  // 層を描いて {画素, 輪郭, 落ち影} に分解する
  function bake(fn, line0) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N);
    g = buf; ox = 0; oy = 0; clearBox(); fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = by0; y <= by1; y++)
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    const near = [-1, 1, -S, S], far = [S * 2 + 1, S * 3 + 2];
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 4; n++) { const j = idx[k] + near[n]; if (!buf[j] && !seen[j]) { seen[j] = 1; ol.push(j); } }
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 2; n++) { const j = idx[k] + far[n]; if (j < N && !buf[j] && !seen[j]) { seen[j] = 1; sh.push(j); } }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    for (let k = 0; k < ol.length; k++) seen[ol[k]] = 0;
    for (let k = 0; k < sh.length; k++) seen[sh[k]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line0 === "" ? 0 : hex(line0 || "#2a1730") };
  }
  function blit(L, dx, dy) {
    const d = Math.round(dy || 0) * S + Math.round(dx || 0), idx = L.idx, col = L.col;
    if (L.line) {
      const sh = L.sh, ol = L.ol;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 名前を付けた層は一度だけ描いて使い回す
  function P(key, fn, line0, dx, dy) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn, line0));
    blit(L, dx, dy);
  }
  function fx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) post.push(x, y, hex(c)); }
  // 十字のきらめき（最前面）
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffd84a", edge = "#7a5a8a";
    for (let k = 1; k <= r + 1; k++) for (const s of [-1, 1]) { if (k > r) { fx(x + s * k, y, edge); fx(x, y + s * k, edge); } }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) === 2 && i && j) fx(x + i, y + j, edge);
    for (let k = 1; k <= r; k++) { const col = k > r * 0.55 ? C : "#ffffff"; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = md(f - at, 48);
    if (t < 12) star(x, y, Math.round(Math.sin((t + 0.5) / 12 * Math.PI) * (big || 6)), c);
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 2 && j > 2 && i < S - 3 && j < S - 3 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * S + i] = 1; misted = true; }
  }
  // 立ちのぼる湯気（48コマで一周）
  function steam(x, y, h, f, seed, w) {
    for (let k = 0; k < h; k += 1) {
      const ph = md(k - f * 1.0 + seed * 7, 24);
      if (ph >= 16) continue;
      puff(x + Math.sin(k * 0.19 - f * TAU / 48 * 2 + seed) * 4, y - k, (0.5 + (w || 2.2) * Math.sin((ph + 0.5) / 16.5 * Math.PI)) * (k > h - 8 ? 0.65 : 1));
    }
  }
  function ink(c) { return pack(22 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 32 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2]; c = n ? ink(n) : 0; }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f7f8ff"), low = hex("#d6daf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + S] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) data[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const LACE = M("a8a4c8 ccc8e0 eae6f4 faf8ff ffffff", TX.flat);
  const BAND = M("9c94bc c0b8d8 e4def0 fcfaff", TX.weave);
  const RIB = M("1c6490 3090bc 54bce0 8cdcf4 c8f4ff", TX.cloth, 0.6);
  const PEARL = M("a89cac d8ccd4 f4ecee ffffff", TX.soft, 1);
  const HOLE = "#8c84b4";
  function flower(x, y, r) {
    for (let a = 0; a < 6; a++) { const u = a * TAU / 6 + 0.3; ell(x + Math.cos(u) * r, y + Math.sin(u) * r, r * 0.66, r * 0.66, LACE); px(x + Math.cos(u) * r * 1.1, y + Math.sin(u) * r * 1.1, HOLE); }
    ell(x, y, r * 0.55, r * 0.55, HOLE); ell(x, y, r * 0.3, r * 0.3, "#ffffff");
  }
  // 片側の身頃。s=-1 左 / 1 右、sway は裾の揺れ
  function half(s, sway) {
    const X = (dx, y) => 82 + s * dx * 0.92 + Math.round(sway * Math.max(0, (y - 60) / 70));
    const outer = [[20, 30], [42, 36], [58, 52], [66, 76], [62, 100], [48, 118], [28, 126], [10, 112], [3, 88]];
    const inner = [[3, 70], [14, 66], [23, 55], [24, 40]];
    const shape = spline(outer.concat(inner), 5).map(([dx, y]) => [X(dx, y), y]);
    // 縁の扇形フリル
    const edge = spline(outer, 40);
    for (let i = 4; i < edge.length; i += 22) { const [dx, y] = edge[i]; ell(X(dx, y), y, 8, 8, LACE); ell(X(dx, y), y, 3, 3, HOLE); ell(X(dx, y), y, 1.4, 1.4, LACE); }
    poly(shape, LACE, 0.18);
    // 透かし網目
    for (let y = 40; y < 122; y += 5) for (let dx = 8 + (y % 10 ? 3 : 0); dx < 62; dx += 6) {
      const x = X(dx, y);
      if (inside(shape, x, y) && inside(shape, x + s * 4, y + 3) && inside(shape, x - s * 3, y - 3)) { px(x, y, HOLE); px(x + 1, y, HOLE); px(x, y + 1, "#c8c0e0"); px(x + 1, y + 1, "#c8c0e0"); }
    }
    for (const [dx, y, r] of [[38, 54, 7], [50, 76, 7.6], [40, 100, 8], [20, 106, 6], [22, 82, 6.4]]) flower(X(dx, y), y, r);
    curve([[X(38, 62), 62], [X(36, 72), 74], [X(26, 80), 80]], "#b4acd4", 2);
    curve([[X(50, 86), 86], [X(52, 94), 96], [X(43, 100), 100]], "#b4acd4", 2);
    const ring = spline(outer.map(([dx, y]) => [dx - 4, y + (y < 60 ? 3 : -3)]), 12);
    for (let i = 2; i < ring.length; i += 4) { const [dx, y] = ring[i]; px(X(dx, y), y, HOLE); }
  }
  function tail(x, y, ex, ey, w) {
    poly([[x - 4, y], [x + 4, y], [ex + w, ey], [ex, ey - 6], [ex - w, ey + 2]], RIB, 0.02);
    line(x, y + 3, ex, ey - 9, "#c8f4ff");
  }
  function scene(f, t) {
    const sway = Math.round(Math.sin(t * 2) * 3);
    P("l" + sway, () => half(-1, sway), "#4c4474");
    P("r" + sway, () => half(1, sway), "#4c4474");
    P("band", () => {
      const q = [];
      for (let i = 0; i <= 24; i++) { const a = -0.25 + i / 24 * (Math.PI + 0.5); q.push([82 - Math.cos(a) * 24, 36 + Math.sin(a) * 27]); }
      for (let i = 0; i < 24; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], 6.5, 6.5, BAND);
      for (let i = 1; i < 24; i += 2) { ell(q[i][0], q[i][1], 1.6, 1.6, HOLE); }
      for (let i = 0; i <= 24; i += 2) { const a = -0.25 + i / 24 * (Math.PI + 0.5); ell(82 - Math.cos(a) * 17, 36 + Math.sin(a) * 20, 3, 3, LACE); }
    }, "#4c4474");
    P("tails" + sway, () => {
      tail(78, 74, 66 + sway, 134, 7);
      tail(86, 74, 98 + sway * 2, 138, 7);
    }, "#0c3454");
    P("bow" + sway, () => {
      for (const s of [-1, 1]) {
        poly(spline([[82, 71], [82 + s * 16, 60 - s * sway * 0.3], [82 + s * 25, 66], [82 + s * 22, 78 + s * sway * 0.3], [82 + s * 12, 80], [82, 75]], 6), RIB, 0.08);
        poly([[82 + s * 6, 72], [82 + s * 19, 66], [82 + s * 18, 74]], M("14507c 1c6490 3090bc"));
        curve([[82 + s * 8, 66], [82 + s * 17, 63], [82 + s * 23, 68]], "#c8f4ff", 1);
      }
      rr(76, 67, 13, 13, 4, RIB, 0.1);
    }, "#0c3454");
    P("pearls", () => {
      ell(82, 61, 5.5, 5.5, PEARL); dot(80, 59, "#ffffff", 1.6);
      ell(82, 73.5, 4, 4, PEARL); dot(81, 72, "#ffffff", 1);
    }, "#5c4c74");
    twinkle(f, 3, 80, 59, "#8cd8ff", 5);
    twinkle(f, 19, 30, 46, "#b0a0ff", 6);
    twinkle(f, 34, 132, 108, "#b0a0ff", 6);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return cloth_victorian_lace_collar_hi;
},
function(){
const drink_austrian_melange_tray_hi = (() => {
  // ウィーンのメランジェ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N), seen = new Uint8Array(N);
  const hexCache = {}, cache = new Map(), pool = [], post = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const md = (a, b) => ((a % b) + b) % b;
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    knit: (x, y) => { const u = md(x, 4), v = md(y + (u < 2 ? u : 4 - u), 4); return v < 1 ? -0.15 : v > 2.6 ? 0.07 : 0; },
    cloth: (x, y) => (md(x + y, 3) < 1 ? -0.05 : 0.02) + (noise(x * 0.1, y * 0.18) - 0.5) * 0.12,
    weave: (x, y) => { const c = (Math.floor(x / 4) + Math.floor(y / 4)) & 1, u = c ? md(x, 4) : md(y, 4); return u < 1 ? -0.17 : u < 2 ? 0.1 : 0; },
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.13 : hash(x, y) < 0.04 ? -0.13 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.24) - 0.5) * 0.3 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    metal: (x, y) => (noise(x * 0.05, y * 0.8) - 0.5) * 0.13,
    brush: (x, y) => (noise(x * 0.8, y * 0.05) - 0.5) * 0.13,
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.2); return w > 0.62 ? (w - 0.62) * 0.6 : 0; },
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.5, y * 0.5 - 0.5)) * 0.28,
    scale: (x, y) => { const row = Math.floor(y / 5), u = md(x / 6 + (row & 1) * 0.5, 1) - 0.5, v = md(y / 5, 1); return u * u * 4 + v * v > 1.02 ? -0.15 : v < 0.25 ? 0.08 : 0; }
  };
  // 材質: 暗い順の色列。前後に影色と照り色を足して多段階にする
  function M(list, tex, sh) {
    const src = list.split(" ").map(c => hex("#" + c));
    src.unshift(mix(src[0], hex("#1c0c30"), 0.3));
    src.push(mix(src[src.length - 1], hex("#fffdf2"), 0.45));
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045;
    const k = Math.round(t * (n - 3)) + 1;
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x += ox; y += oy;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 多角形: 左上が明るい面。縁に面取りの明暗を入れる。lift で面全体の明るさを調整
  function poly(p, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const [a, b, c, d] = bounds(p);
    scan(a, b, c, d, (x, y) => {
      const qx = x + 0.01, qy = y + 0.02;
      if (!inside(p, qx, qy)) return 0;
      if (flat) return flat;
      let t = 0.14 + (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) * 0.66 + (lift || 0);
      if (!inside(p, qx - 1.4, qy - 1.6)) t += 0.22;
      else if (!inside(p, qx + 1.7, qy + 1.9)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  // fn が明るさ(0〜1)を返す自由な面。null は塗らない
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 角丸の板
  function rr(x, y, w, h, r, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const d = (px1, py1) => {
      const qx = Math.max(x + r - px1, px1 - (x + w - 1 - r), 0), qy = Math.max(y + r - py1, py1 - (y + h - 1 - r), 0);
      return px1 >= x && py1 >= y && px1 <= x + w - 1 && py1 <= y + h - 1 && qx * qx + qy * qy <= r * r + 0.5;
    };
    scan(x, y, x + w, y + h, (i, j) => {
      if (!d(i, j)) return 0;
      if (flat) return flat;
      let t = 0.2 + (1 - ((i - x) / w * 0.4 + (j - y) / h * 0.6)) * 0.55 + (lift || 0);
      if (!d(i - 2, j - 2)) t += 0.22;
      else if (!d(i + 2, j + 2)) t -= 0.22;
      return shade(m, t, i, j);
    });
  }
  // 縦置きの円筒（上下は楕円の丸み）
  function cyl(cx, y0, y1, rx, ry, m, lift) {
    area(cx - rx, y0 - ry, cx + rx, y1 + ry, m, (x, y) => {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return null;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < y0 + e || y > y1 + e) return null;
      const h = Math.exp(-((u + 0.45) ** 2) * 30);
      return 0.2 + 0.55 * Math.max(0, Math.sqrt(1 - u * u) * 0.75 - u * 0.45) + h * (m.sh || 0.12) * 0.3 + (u > 0.88 ? 0.12 : 0) + (lift || 0);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], n = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の紐・尾・管
  function tube(p, r0, r1, m) {
    const q = spline(p, 8), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { ell(x, y, r || 1, r || 1, c); }
  function clearBox() { bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  // 層を描いて {画素, 輪郭, 落ち影} に分解する
  function bake(fn, line0) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N);
    g = buf; ox = 0; oy = 0; clearBox(); fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = by0; y <= by1; y++)
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    const near = [-1, 1, -S, S], far = [S * 2 + 1, S * 3 + 2];
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 4; n++) { const j = idx[k] + near[n]; if (!buf[j] && !seen[j]) { seen[j] = 1; ol.push(j); } }
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 2; n++) { const j = idx[k] + far[n]; if (j < N && !buf[j] && !seen[j]) { seen[j] = 1; sh.push(j); } }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    for (let k = 0; k < ol.length; k++) seen[ol[k]] = 0;
    for (let k = 0; k < sh.length; k++) seen[sh[k]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line0 === "" ? 0 : hex(line0 || "#2a1730") };
  }
  function blit(L, dx, dy) {
    const d = Math.round(dy || 0) * S + Math.round(dx || 0), idx = L.idx, col = L.col;
    if (L.line) {
      const sh = L.sh, ol = L.ol;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 名前を付けた層は一度だけ描いて使い回す
  function P(key, fn, line0, dx, dy) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn, line0));
    blit(L, dx, dy);
  }
  function fx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) post.push(x, y, hex(c)); }
  // 十字のきらめき（最前面）
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffd84a", edge = "#7a5a8a";
    for (let k = 1; k <= r + 1; k++) for (const s of [-1, 1]) { if (k > r) { fx(x + s * k, y, edge); fx(x, y + s * k, edge); } }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) === 2 && i && j) fx(x + i, y + j, edge);
    for (let k = 1; k <= r; k++) { const col = k > r * 0.55 ? C : "#ffffff"; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = md(f - at, 48);
    if (t < 12) star(x, y, Math.round(Math.sin((t + 0.5) / 12 * Math.PI) * (big || 6)), c);
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 2 && j > 2 && i < S - 3 && j < S - 3 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * S + i] = 1; misted = true; }
  }
  // 立ちのぼる湯気（48コマで一周）
  function steam(x, y, h, f, seed, w) {
    for (let k = 0; k < h; k += 1) {
      const ph = md(k - f * 1.0 + seed * 7, 24);
      if (ph >= 16) continue;
      puff(x + Math.sin(k * 0.19 - f * TAU / 48 * 2 + seed) * 4, y - k, (0.5 + (w || 2.2) * Math.sin((ph + 0.5) / 16.5 * Math.PI)) * (k > h - 8 ? 0.65 : 1));
    }
  }
  function ink(c) { return pack(22 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 32 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2]; c = n ? ink(n) : 0; }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f7f8ff"), low = hex("#d6daf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + S] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) data[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const TRAY = M("4c5878 74849c a4b4cc d4e0f0 ffffff", TX.brush, 1);
  const CHINA = M("9ca4c8 c4cce4 e8ecf8 fbfcff ffffff", TX.flat, 1);
  const FOAM = M("c89458 e4bc84 f8dcac fff0d4 fffcf0", TX.speck);
  const COFFEE = M("3c1808 5c2c10 84481c a86830", TX.soft, 1);
  const WATER = M("5c9cd0 84c0e8 b0dcf8 dcf4ff", TX.flat, 1);
  function scene(f, t) {
    P("tray", () => {
      ell(82, 118, 70, 30, TRAY);
      ell(82, 115, 62, 24, M("8c9cbc b0c0d8 d0ddf0 eaf2fc", TX.brush, 0.6));
      for (let a = 0; a < 72; a++) { const u = a / 72 * TAU; ell(82 + Math.cos(u) * 66, 117 + Math.sin(u) * 27, 1.4, 1.2, "#f4f8ff"); }
      curve([[30, 105], [48, 96], [72, 93]], "#ffffff", 2);
      curve([[96, 136], [116, 132], [132, 124]], "#ffffff", 1);
    }, "#242c48");
    P("cup", () => {
      ell(64, 118, 40, 13, CHINA);
      ell(64, 116, 28, 8, M("8c94b8 b0b8d8 d0d6ec"));
      // 取っ手
      for (let a = -1.6; a <= 1.7; a += 0.1) ell(31 - Math.cos(a) * 12, 90 + Math.sin(a) * 13, 4, 4, CHINA);
      area(32, 76, 96, 120, CHINA, (x, y) => {
        const u = (x - 64) / 31;
        if (Math.abs(u) > 1 || y < 78) return null;
        const bot = 90 + 27 * Math.sqrt(Math.max(0, 1 - u * u * 0.82));
        if (y > bot) return null;
        return 0.62 - u * 0.32 + Math.exp(-((u + 0.5) ** 2) * 36) * 0.35 - (y > bot - 5 ? 0.16 : 0);
      });
      curve([[34, 88], [48, 93], [64, 94], [80, 93], [94, 88]], "#d8a830", 2);
      curve([[36, 93], [50, 98], [64, 99], [78, 98], [92, 93]], "#2c5cb8", 1);
      for (const x of [48, 64, 80]) { for (let a = 0; a < 5; a++) dot(x + Math.cos(a * TAU / 5) * 3, 104 + Math.sin(a * TAU / 5) * 3, "#4878d0", 1.4); dot(x, 104, "#f0c040", 1.3); }
      ell(64, 78, 31, 9, CHINA);
      ell(64, 78, 27, 6.5, COFFEE);
    }, "#2c3458");
    P("foam", () => {
      for (const [x, y, rx, ry] of [[46, 75, 10, 6], [81, 75, 10, 6], [55, 72, 13, 9], [73, 72, 13, 9], [64, 66, 14, 11], [62, 78, 16, 5], [78, 77, 8, 4], [50, 78, 8, 4], [66, 58, 7, 6]]) ell(x, y, rx, ry, FOAM);
      for (let i = 0; i < 46; i++) { const x = 46 + hash(i, 8) * 36, y = 60 + hash(8, i) * 18; px(x, y, i % 3 ? "#9c5c24" : "#c88848"); if (i % 4 === 0) px(x + 1, y, "#7c4014"); }
      curve([[55, 74], [64, 70], [72, 73], [69, 77], [63, 75]], "#c89458", 1);
    }, "#6c3c1c");
    P("glass", () => {
      cyl(125, 78, 112, 15, 4.5, M("8cb4d8 b4d4ec d4ecfc f0fcff", TX.flat, 1));
      cyl(125, 88, 110, 12.5, 3.6, WATER);
      ell(125, 88, 12.5, 3.6, M("b0e0fc d4f2ff f4fdff"));
      ell(125, 78, 15, 4.5, M("c4e0f4 e4f4ff ffffff"));
      ell(125, 79, 12.5, 3, M("8cb4d8 a8c8e4 c4dcf0"));
      line(114, 82, 114, 108, "#ffffff", 2); line(118, 92, 118, 100, "#ffffff"); line(136, 84, 136, 104, "#e4f4ff");
    }, "#2c4c78");
    P("spoon", () => {
      cap(83, 132, 122, 122, 2, 3, TRAY);
      ell(77, 133.5, 9, 5, TRAY, -0.2); ell(76, 133, 6, 3, M("6c7c98 8c9cb8 b4c4dc"), -0.2);
      ell(125, 121, 4.5, 3, TRAY, -0.25);
      for (const [x, y] of [[104, 116], [115, 112]]) { poly([[x, y], [x + 4, y - 3], [x + 11, y - 2], [x + 7, y + 1]], M("e0d8c8 f8f2e4 ffffff"), 0.2); rr(x, y, 8, 7, 1, M("c8bca8 e8dcc8 fcf4e4", TX.speck)); poly([[x + 7, y + 1], [x + 11, y - 2], [x + 11, y + 4], [x + 7, y + 7]], M("b4a890 d0c4ac e8dcc8")); }
    }, "#2c3458");
    for (let k = 0; k < 2; k++) { const by = 106 - md(f + k * 24, 48) / 48 * 16; px(121 + k * 7, by, "#ffffff"); px(122 + k * 7, by, "#ffffff"); px(121 + k * 7, by + 1, "#5c9cd0"); }
    steam(54, 50, 32, f, 0, 2.4);
    steam(74, 50, 36, f, 2, 2.4);
    twinkle(f, 8, 135, 82, "#8cd8ff", 6);
    twinkle(f, 26, 115, 92, "#8cd8ff", 4);
    twinkle(f, 40, 38, 118, "#8cd8ff", 5);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return drink_austrian_melange_tray_hi;
},
function(){
const toy_pop_tube_accordion_ring_hi = (() => {
  // 虹色ポップチューブ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N), seen = new Uint8Array(N);
  const hexCache = {}, cache = new Map(), pool = [], post = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const md = (a, b) => ((a % b) + b) % b;
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    knit: (x, y) => { const u = md(x, 4), v = md(y + (u < 2 ? u : 4 - u), 4); return v < 1 ? -0.15 : v > 2.6 ? 0.07 : 0; },
    cloth: (x, y) => (md(x + y, 3) < 1 ? -0.05 : 0.02) + (noise(x * 0.1, y * 0.18) - 0.5) * 0.12,
    weave: (x, y) => { const c = (Math.floor(x / 4) + Math.floor(y / 4)) & 1, u = c ? md(x, 4) : md(y, 4); return u < 1 ? -0.17 : u < 2 ? 0.1 : 0; },
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.13 : hash(x, y) < 0.04 ? -0.13 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.24) - 0.5) * 0.3 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    metal: (x, y) => (noise(x * 0.05, y * 0.8) - 0.5) * 0.13,
    brush: (x, y) => (noise(x * 0.8, y * 0.05) - 0.5) * 0.13,
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.2); return w > 0.62 ? (w - 0.62) * 0.6 : 0; },
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.5, y * 0.5 - 0.5)) * 0.28,
    scale: (x, y) => { const row = Math.floor(y / 5), u = md(x / 6 + (row & 1) * 0.5, 1) - 0.5, v = md(y / 5, 1); return u * u * 4 + v * v > 1.02 ? -0.15 : v < 0.25 ? 0.08 : 0; }
  };
  // 材質: 暗い順の色列。前後に影色と照り色を足して多段階にする
  function M(list, tex, sh) {
    const src = list.split(" ").map(c => hex("#" + c));
    src.unshift(mix(src[0], hex("#1c0c30"), 0.3));
    src.push(mix(src[src.length - 1], hex("#fffdf2"), 0.45));
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045;
    const k = Math.round(t * (n - 3)) + 1;
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x += ox; y += oy;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 多角形: 左上が明るい面。縁に面取りの明暗を入れる。lift で面全体の明るさを調整
  function poly(p, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const [a, b, c, d] = bounds(p);
    scan(a, b, c, d, (x, y) => {
      const qx = x + 0.01, qy = y + 0.02;
      if (!inside(p, qx, qy)) return 0;
      if (flat) return flat;
      let t = 0.14 + (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) * 0.66 + (lift || 0);
      if (!inside(p, qx - 1.4, qy - 1.6)) t += 0.22;
      else if (!inside(p, qx + 1.7, qy + 1.9)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  // fn が明るさ(0〜1)を返す自由な面。null は塗らない
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 角丸の板
  function rr(x, y, w, h, r, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const d = (px1, py1) => {
      const qx = Math.max(x + r - px1, px1 - (x + w - 1 - r), 0), qy = Math.max(y + r - py1, py1 - (y + h - 1 - r), 0);
      return px1 >= x && py1 >= y && px1 <= x + w - 1 && py1 <= y + h - 1 && qx * qx + qy * qy <= r * r + 0.5;
    };
    scan(x, y, x + w, y + h, (i, j) => {
      if (!d(i, j)) return 0;
      if (flat) return flat;
      let t = 0.2 + (1 - ((i - x) / w * 0.4 + (j - y) / h * 0.6)) * 0.55 + (lift || 0);
      if (!d(i - 2, j - 2)) t += 0.22;
      else if (!d(i + 2, j + 2)) t -= 0.22;
      return shade(m, t, i, j);
    });
  }
  // 縦置きの円筒（上下は楕円の丸み）
  function cyl(cx, y0, y1, rx, ry, m, lift) {
    area(cx - rx, y0 - ry, cx + rx, y1 + ry, m, (x, y) => {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return null;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < y0 + e || y > y1 + e) return null;
      const h = Math.exp(-((u + 0.45) ** 2) * 30);
      return 0.2 + 0.55 * Math.max(0, Math.sqrt(1 - u * u) * 0.75 - u * 0.45) + h * (m.sh || 0.12) * 0.3 + (u > 0.88 ? 0.12 : 0) + (lift || 0);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], n = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の紐・尾・管
  function tube(p, r0, r1, m) {
    const q = spline(p, 8), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { ell(x, y, r || 1, r || 1, c); }
  function clearBox() { bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  // 層を描いて {画素, 輪郭, 落ち影} に分解する
  function bake(fn, line0) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N);
    g = buf; ox = 0; oy = 0; clearBox(); fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = by0; y <= by1; y++)
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    const near = [-1, 1, -S, S], far = [S * 2 + 1, S * 3 + 2];
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 4; n++) { const j = idx[k] + near[n]; if (!buf[j] && !seen[j]) { seen[j] = 1; ol.push(j); } }
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 2; n++) { const j = idx[k] + far[n]; if (j < N && !buf[j] && !seen[j]) { seen[j] = 1; sh.push(j); } }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    for (let k = 0; k < ol.length; k++) seen[ol[k]] = 0;
    for (let k = 0; k < sh.length; k++) seen[sh[k]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line0 === "" ? 0 : hex(line0 || "#2a1730") };
  }
  function blit(L, dx, dy) {
    const d = Math.round(dy || 0) * S + Math.round(dx || 0), idx = L.idx, col = L.col;
    if (L.line) {
      const sh = L.sh, ol = L.ol;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 名前を付けた層は一度だけ描いて使い回す
  function P(key, fn, line0, dx, dy) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn, line0));
    blit(L, dx, dy);
  }
  function fx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) post.push(x, y, hex(c)); }
  // 十字のきらめき（最前面）
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffd84a", edge = "#7a5a8a";
    for (let k = 1; k <= r + 1; k++) for (const s of [-1, 1]) { if (k > r) { fx(x + s * k, y, edge); fx(x, y + s * k, edge); } }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) === 2 && i && j) fx(x + i, y + j, edge);
    for (let k = 1; k <= r; k++) { const col = k > r * 0.55 ? C : "#ffffff"; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = md(f - at, 48);
    if (t < 12) star(x, y, Math.round(Math.sin((t + 0.5) / 12 * Math.PI) * (big || 6)), c);
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 2 && j > 2 && i < S - 3 && j < S - 3 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * S + i] = 1; misted = true; }
  }
  // 立ちのぼる湯気（48コマで一周）
  function steam(x, y, h, f, seed, w) {
    for (let k = 0; k < h; k += 1) {
      const ph = md(k - f * 1.0 + seed * 7, 24);
      if (ph >= 16) continue;
      puff(x + Math.sin(k * 0.19 - f * TAU / 48 * 2 + seed) * 4, y - k, (0.5 + (w || 2.2) * Math.sin((ph + 0.5) / 16.5 * Math.PI)) * (k > h - 8 ? 0.65 : 1));
    }
  }
  function ink(c) { return pack(22 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 32 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2]; c = n ? ink(n) : 0; }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f7f8ff"), low = hex("#d6daf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + S] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) data[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const RAIN = ["8c0c24 c41c34 f03c44 ff7c70", "a43c04 d86008 ff8c1c ffbc58", "a87c00 dcac04 ffd820 fff278", "146c14 24a424 4cd03c 98f070", "046c6c 0c9c98 24ccc0 84f0e0", "0c3c9c 1c60d4 3c8cfc 88bcff", "4c148c 6c24bc 984ce4 c490ff", "941464 c42c8c ec54b0 ff98d4"].map(c => M(c, TX.gloss, 1));
  function scene(f, t) {
    const q = (1 - Math.cos(t * 2)) / 2, k = Math.round(q * 12);
    const spread = k / 12;
    P("u" + k, () => {
      const rx = 36 + spread * 18, top = 48 - spread * 20, cy = 82 + spread * 4, ry = 45 + spread * 8;
      const at = u => {
        const L1 = cy - top, L2 = Math.PI * (rx + ry) / 2, total = L1 * 2 + L2, d = u * total;
        if (d < L1) return [82 - rx, top + d, 0, 1];
        if (d > L1 + L2) return [82 + rx, cy - (d - L1 - L2), 0, -1];
        const a = Math.PI - (d - L1) / L2 * Math.PI;
        const tx = Math.sin(a) * rx, ty = -Math.cos(a) * ry, n = Math.hypot(tx, ty);
        return [82 + Math.cos(a) * rx, cy + Math.sin(a) * ry, tx / n, ty / n];
      };
      const n = 34;
      // 内側の芯
      for (let i = 0; i < 90; i++) { const p = at(i / 89); ell(p[0], p[1], 8.5, 8.5, RAIN[Math.min(7, Math.floor(i / 90 * 8))]); }
      // 蛇腹の山
      for (let i = 0; i < n; i++) {
        const [x, y, tx, ty] = at((i + 0.5) / n), m = RAIN[Math.min(7, Math.floor(i / n * 8))];
        const nx = -ty, ny = tx, w = 2.3 + spread * 0.5;
        const L = 14.5;
        cap(x - nx * (L - w), y - ny * (L - w), x + nx * (L - w), y + ny * (L - w), w, w, m);
        line(x + tx * (w + 0.4) - nx * 8, y + ty * (w + 0.4) - ny * 8, x + tx * (w + 0.4) + nx * 8, y + ty * (w + 0.4) + ny * 8, "#301030");
        px(x - nx * 7 - 1, y - ny * 7 - 1, "#ffffff"); px(x - nx * 7, y - ny * 7 - 1, "#ffffff");
      }
      // 両端の継ぎ口
      for (const [s, m] of [[-1, RAIN[0]], [1, RAIN[7]]]) {
        const x = 82 + s * rx;
        cyl(x, top - 8, top, 11, 3.5, m);
        ell(x, top - 8, 11, 3.5, m, 0); ell(x, top - 8, 7, 2.2, "#3c0c2c");
        cyl(x, top + 1, top + 3, 15.5, 4, m, 0.14);
      }
    }, "#2a0c28");
    const pop = md(f, 12);
    if (pop < 6 && q > 0.25 && q < 0.9) {
      for (const [x, y, dx, dy] of [[70, 62, -1, -1], [94, 68, 1, -1], [82, 54, 0, -1]]) line(x + dx * pop, y + dy * pop, x + dx * (pop + 5), y + dy * (pop + 5), "#ffb020", 2);
    }
    // 音符
    const ny = 92 - Math.round(Math.sin(t * 4) * 4);
    P("note", () => { ell(77, 92, 6, 4.5, RAIN[7], -0.4); rr(81, 70, 3, 22, 1, RAIN[7]); poly([[83, 70], [94, 76], [93, 86], [90, 79], [83, 77]], RAIN[7], 0.1); }, "#3c0830", 0, ny - 92);
    twinkle(f, 6, 30, 126, "#ffd84a", 6);
    twinkle(f, 22, 134, 132, "#60d0ff", 6);
    twinkle(f, 38, 82, 26, "#ff80c0", 6);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return toy_pop_tube_accordion_ring_hi;
},
function(){
const deco_korean_norigae_pendant_hi = (() => {
  // ノリゲ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N), seen = new Uint8Array(N);
  const hexCache = {}, cache = new Map(), pool = [], post = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const md = (a, b) => ((a % b) + b) % b;
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    knit: (x, y) => { const u = md(x, 4), v = md(y + (u < 2 ? u : 4 - u), 4); return v < 1 ? -0.15 : v > 2.6 ? 0.07 : 0; },
    cloth: (x, y) => (md(x + y, 3) < 1 ? -0.05 : 0.02) + (noise(x * 0.1, y * 0.18) - 0.5) * 0.12,
    weave: (x, y) => { const c = (Math.floor(x / 4) + Math.floor(y / 4)) & 1, u = c ? md(x, 4) : md(y, 4); return u < 1 ? -0.17 : u < 2 ? 0.1 : 0; },
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.13 : hash(x, y) < 0.04 ? -0.13 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.24) - 0.5) * 0.3 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    metal: (x, y) => (noise(x * 0.05, y * 0.8) - 0.5) * 0.13,
    brush: (x, y) => (noise(x * 0.8, y * 0.05) - 0.5) * 0.13,
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.2); return w > 0.62 ? (w - 0.62) * 0.6 : 0; },
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.5, y * 0.5 - 0.5)) * 0.28,
    scale: (x, y) => { const row = Math.floor(y / 5), u = md(x / 6 + (row & 1) * 0.5, 1) - 0.5, v = md(y / 5, 1); return u * u * 4 + v * v > 1.02 ? -0.15 : v < 0.25 ? 0.08 : 0; }
  };
  // 材質: 暗い順の色列。前後に影色と照り色を足して多段階にする
  function M(list, tex, sh) {
    const src = list.split(" ").map(c => hex("#" + c));
    src.unshift(mix(src[0], hex("#1c0c30"), 0.3));
    src.push(mix(src[src.length - 1], hex("#fffdf2"), 0.45));
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045;
    const k = Math.round(t * (n - 3)) + 1;
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x += ox; y += oy;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 多角形: 左上が明るい面。縁に面取りの明暗を入れる。lift で面全体の明るさを調整
  function poly(p, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const [a, b, c, d] = bounds(p);
    scan(a, b, c, d, (x, y) => {
      const qx = x + 0.01, qy = y + 0.02;
      if (!inside(p, qx, qy)) return 0;
      if (flat) return flat;
      let t = 0.14 + (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) * 0.66 + (lift || 0);
      if (!inside(p, qx - 1.4, qy - 1.6)) t += 0.22;
      else if (!inside(p, qx + 1.7, qy + 1.9)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  // fn が明るさ(0〜1)を返す自由な面。null は塗らない
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 角丸の板
  function rr(x, y, w, h, r, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const d = (px1, py1) => {
      const qx = Math.max(x + r - px1, px1 - (x + w - 1 - r), 0), qy = Math.max(y + r - py1, py1 - (y + h - 1 - r), 0);
      return px1 >= x && py1 >= y && px1 <= x + w - 1 && py1 <= y + h - 1 && qx * qx + qy * qy <= r * r + 0.5;
    };
    scan(x, y, x + w, y + h, (i, j) => {
      if (!d(i, j)) return 0;
      if (flat) return flat;
      let t = 0.2 + (1 - ((i - x) / w * 0.4 + (j - y) / h * 0.6)) * 0.55 + (lift || 0);
      if (!d(i - 2, j - 2)) t += 0.22;
      else if (!d(i + 2, j + 2)) t -= 0.22;
      return shade(m, t, i, j);
    });
  }
  // 縦置きの円筒（上下は楕円の丸み）
  function cyl(cx, y0, y1, rx, ry, m, lift) {
    area(cx - rx, y0 - ry, cx + rx, y1 + ry, m, (x, y) => {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return null;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < y0 + e || y > y1 + e) return null;
      const h = Math.exp(-((u + 0.45) ** 2) * 30);
      return 0.2 + 0.55 * Math.max(0, Math.sqrt(1 - u * u) * 0.75 - u * 0.45) + h * (m.sh || 0.12) * 0.3 + (u > 0.88 ? 0.12 : 0) + (lift || 0);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], n = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の紐・尾・管
  function tube(p, r0, r1, m) {
    const q = spline(p, 8), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { ell(x, y, r || 1, r || 1, c); }
  function clearBox() { bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  // 層を描いて {画素, 輪郭, 落ち影} に分解する
  function bake(fn, line0) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N);
    g = buf; ox = 0; oy = 0; clearBox(); fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = by0; y <= by1; y++)
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    const near = [-1, 1, -S, S], far = [S * 2 + 1, S * 3 + 2];
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 4; n++) { const j = idx[k] + near[n]; if (!buf[j] && !seen[j]) { seen[j] = 1; ol.push(j); } }
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 2; n++) { const j = idx[k] + far[n]; if (j < N && !buf[j] && !seen[j]) { seen[j] = 1; sh.push(j); } }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    for (let k = 0; k < ol.length; k++) seen[ol[k]] = 0;
    for (let k = 0; k < sh.length; k++) seen[sh[k]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line0 === "" ? 0 : hex(line0 || "#2a1730") };
  }
  function blit(L, dx, dy) {
    const d = Math.round(dy || 0) * S + Math.round(dx || 0), idx = L.idx, col = L.col;
    if (L.line) {
      const sh = L.sh, ol = L.ol;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 名前を付けた層は一度だけ描いて使い回す
  function P(key, fn, line0, dx, dy) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn, line0));
    blit(L, dx, dy);
  }
  function fx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) post.push(x, y, hex(c)); }
  // 十字のきらめき（最前面）
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffd84a", edge = "#7a5a8a";
    for (let k = 1; k <= r + 1; k++) for (const s of [-1, 1]) { if (k > r) { fx(x + s * k, y, edge); fx(x, y + s * k, edge); } }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) === 2 && i && j) fx(x + i, y + j, edge);
    for (let k = 1; k <= r; k++) { const col = k > r * 0.55 ? C : "#ffffff"; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = md(f - at, 48);
    if (t < 12) star(x, y, Math.round(Math.sin((t + 0.5) / 12 * Math.PI) * (big || 6)), c);
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 2 && j > 2 && i < S - 3 && j < S - 3 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * S + i] = 1; misted = true; }
  }
  // 立ちのぼる湯気（48コマで一周）
  function steam(x, y, h, f, seed, w) {
    for (let k = 0; k < h; k += 1) {
      const ph = md(k - f * 1.0 + seed * 7, 24);
      if (ph >= 16) continue;
      puff(x + Math.sin(k * 0.19 - f * TAU / 48 * 2 + seed) * 4, y - k, (0.5 + (w || 2.2) * Math.sin((ph + 0.5) / 16.5 * Math.PI)) * (k > h - 8 ? 0.65 : 1));
    }
  }
  function ink(c) { return pack(22 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 32 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2]; c = n ? ink(n) : 0; }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f7f8ff"), low = hex("#d6daf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + S] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) data[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const JADE = M("0c5c4c 188870 34b490 6cd8ac b4f4d4", TX.soft, 1);
  const RED = M("6c0814 a01420 d42830 f45448 ff9080", TX.cloth, 0.3);
  const BLUE = M("0c1c64 18309c 2c50cc 4c7cf0 90b4ff", TX.cloth, 0.3);
  const YEL = M("a06c00 d09c04 f8c818 ffe458 fff6a8", TX.cloth, 0.3);
  const GOLD = M("6a4210 9a6a1a c89628 eec04a ffe48c", TX.metal, 1);
  function tassel(x, y, m, swing) {
    // 房の頭と組紐巻き
    const X = (dy, u) => x + u + swing * Math.pow(dy / 52, 1.6);
    poly([[x - 3.5, y], [x + 3.5, y], [x + 6, y + 9], [x - 6, y + 9]], m, 0.14);
    rr(x - 6, y + 9, 13, 5, 2, GOLD);
    const shape = [];
    for (let d = 14; d <= 46; d += 8) shape.push([X(d, -5.5 - (d - 14) * 0.13), y + d]);
    for (let d = 46; d >= 14; d -= 8) shape.push([X(d, 5.5 + (d - 14) * 0.13), y + d - (d === 46 ? 2 : 0)]);
    poly(shape, m, 0.02);
    for (let u = -5; u <= 5; u += 2) {
      const c = u < -2 ? m.r[m.r.length - 4] : u > 2 ? m.r[3] : (u & 2 ? m.r[m.r.length - 6] : m.r[5]);
      for (let d = 15; d < 48 + (u & 2); d++) px(X(d, u * (1 + (d - 14) * 0.022)), y + d, c);
    }
  }
  function wingPiece(s, x, y, rx, ry, a) {
    ell(82 + s * x, y, rx, ry, JADE, s * a);
    ell(82 + s * x, y, rx * 0.62, ry * 0.58, M("188870 34b490 6cd8ac", TX.stone), s * a);
    ell(82 + s * (x + 2), y - 1, rx * 0.24, ry * 0.26, "#c8f8e0");
    for (let k = -1; k <= 1; k++) curve([[82 + s * 5, 64], [82 + s * x * 0.7, y + k * ry * 0.25], [82 + s * (x + rx * 0.55), y + k * ry * 0.55]], "#0c5c4c", 1);
  }
  function scene(f, t) {
    const a = Math.round(Math.sin(t * 2) * 6), b = Math.round(Math.sin(t * 2 - 0.9) * 6), c = Math.round(Math.sin(t * 2 - 1.8) * 6);
    P("tL" + a, () => tassel(61, 98, RED, a), "#380818");
    P("tR" + c, () => tassel(103, 98, YEL, c), "#4a2c00");
    P("tM" + b, () => tassel(82, 102, BLUE, b), "#080c34");
    P("cords", () => {
      for (const x of [61, 82, 103]) { tube([[82, 84], [(82 + x) / 2, 91], [x, 99]], 2.4, 2.4, x === 61 ? RED : x === 82 ? BLUE : YEL); }
      // 上の輪と結び
      for (let i = 0; i < 30; i++) { const u = i / 30 * TAU; ell(82 + Math.cos(u) * 9, 20 + Math.sin(u) * 8, 3, 3, RED); }
      cap(82, 28, 82, 46, 3, 3, RED);
      for (const [x, y] of [[74, 37], [90, 37], [82, 32], [82, 42]]) { ell(x, y, 6, 5, RED); ell(x, y, 2.2, 1.8, "#580410"); }
      ell(82, 37, 5.5, 5.5, RED); line(79, 34, 85, 40, "#ff9080"); line(85, 34, 79, 40, "#6c0814");
      rr(76, 46, 13, 5, 2, GOLD);
      ell(82, 87, 8, 6, RED); line(76, 86, 88, 90, "#ff9080"); line(76, 90, 88, 85, "#6c0814");
    }, "#380818");
    P("jade", () => {
      for (const s of [-1, 1]) { wingPiece(s, 24, 57, 20, 13, -0.4); wingPiece(s, 17, 76, 13, 10, 0.55); }
      cap(82, 55, 82, 82, 6, 4.5, JADE);
      ell(82, 56, 6.5, 6.5, JADE);
      for (const y of [65, 71, 77]) line(78, y, 86, y, "#0c5c4c", 1);
      for (const s of [-1, 1]) { curve([[82 + s * 3, 51], [82 + s * 8, 45], [82 + s * 13, 47]], "#c89628", 2); ell(82 + s * 13, 47, 2.4, 2.4, GOLD); dot(82 + s * 3, 55, "#08382c", 1.4); }
      ell(82, 66, 4, 4, M("6c0814 c41c34 ff5860 ffb0b0", TX.flat, 1)); dot(81, 65, "#ffffff", 1);
    }, "#06342c");
    // 翡翠の艶
    const sweep = md(f, 48) * 5 - 30;
    for (let y = 40; y < 90; y++) for (let x = 36; x < 130; x++) {
      const d = x + y - sweep - 60;
      if (d >= 0 && d < 7) { const i = y * S + x, v = g[i]; if (v && ((v >> 8) & 255) > (v & 255) + 30) g[i] = mix(v, hex("#f4fff8"), d < 3 ? 0.55 : 0.28); }
    }
    twinkle(f, 4, 52, 52, "#8cf4d0", 6);
    twinkle(f, 20, 114, 62, "#8cf4d0", 6);
    twinkle(f, 36, 92, 16, "#ffd84a", 4);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return deco_korean_norigae_pendant_hi;
},
function(){
const mat_raw_stained_glass_frit_hi = (() => {
  // 硝子フリットの小瓶　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N), seen = new Uint8Array(N);
  const hexCache = {}, cache = new Map(), pool = [], post = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const md = (a, b) => ((a % b) + b) % b;
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    knit: (x, y) => { const u = md(x, 4), v = md(y + (u < 2 ? u : 4 - u), 4); return v < 1 ? -0.15 : v > 2.6 ? 0.07 : 0; },
    cloth: (x, y) => (md(x + y, 3) < 1 ? -0.05 : 0.02) + (noise(x * 0.1, y * 0.18) - 0.5) * 0.12,
    weave: (x, y) => { const c = (Math.floor(x / 4) + Math.floor(y / 4)) & 1, u = c ? md(x, 4) : md(y, 4); return u < 1 ? -0.17 : u < 2 ? 0.1 : 0; },
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.13 : hash(x, y) < 0.04 ? -0.13 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.24) - 0.5) * 0.3 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    metal: (x, y) => (noise(x * 0.05, y * 0.8) - 0.5) * 0.13,
    brush: (x, y) => (noise(x * 0.8, y * 0.05) - 0.5) * 0.13,
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.2); return w > 0.62 ? (w - 0.62) * 0.6 : 0; },
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.5, y * 0.5 - 0.5)) * 0.28,
    scale: (x, y) => { const row = Math.floor(y / 5), u = md(x / 6 + (row & 1) * 0.5, 1) - 0.5, v = md(y / 5, 1); return u * u * 4 + v * v > 1.02 ? -0.15 : v < 0.25 ? 0.08 : 0; }
  };
  // 材質: 暗い順の色列。前後に影色と照り色を足して多段階にする
  function M(list, tex, sh) {
    const src = list.split(" ").map(c => hex("#" + c));
    src.unshift(mix(src[0], hex("#1c0c30"), 0.3));
    src.push(mix(src[src.length - 1], hex("#fffdf2"), 0.45));
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045;
    const k = Math.round(t * (n - 3)) + 1;
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x += ox; y += oy;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 多角形: 左上が明るい面。縁に面取りの明暗を入れる。lift で面全体の明るさを調整
  function poly(p, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const [a, b, c, d] = bounds(p);
    scan(a, b, c, d, (x, y) => {
      const qx = x + 0.01, qy = y + 0.02;
      if (!inside(p, qx, qy)) return 0;
      if (flat) return flat;
      let t = 0.14 + (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) * 0.66 + (lift || 0);
      if (!inside(p, qx - 1.4, qy - 1.6)) t += 0.22;
      else if (!inside(p, qx + 1.7, qy + 1.9)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  // fn が明るさ(0〜1)を返す自由な面。null は塗らない
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 角丸の板
  function rr(x, y, w, h, r, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const d = (px1, py1) => {
      const qx = Math.max(x + r - px1, px1 - (x + w - 1 - r), 0), qy = Math.max(y + r - py1, py1 - (y + h - 1 - r), 0);
      return px1 >= x && py1 >= y && px1 <= x + w - 1 && py1 <= y + h - 1 && qx * qx + qy * qy <= r * r + 0.5;
    };
    scan(x, y, x + w, y + h, (i, j) => {
      if (!d(i, j)) return 0;
      if (flat) return flat;
      let t = 0.2 + (1 - ((i - x) / w * 0.4 + (j - y) / h * 0.6)) * 0.55 + (lift || 0);
      if (!d(i - 2, j - 2)) t += 0.22;
      else if (!d(i + 2, j + 2)) t -= 0.22;
      return shade(m, t, i, j);
    });
  }
  // 縦置きの円筒（上下は楕円の丸み）
  function cyl(cx, y0, y1, rx, ry, m, lift) {
    area(cx - rx, y0 - ry, cx + rx, y1 + ry, m, (x, y) => {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return null;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < y0 + e || y > y1 + e) return null;
      const h = Math.exp(-((u + 0.45) ** 2) * 30);
      return 0.2 + 0.55 * Math.max(0, Math.sqrt(1 - u * u) * 0.75 - u * 0.45) + h * (m.sh || 0.12) * 0.3 + (u > 0.88 ? 0.12 : 0) + (lift || 0);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], n = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の紐・尾・管
  function tube(p, r0, r1, m) {
    const q = spline(p, 8), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { ell(x, y, r || 1, r || 1, c); }
  function clearBox() { bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  // 層を描いて {画素, 輪郭, 落ち影} に分解する
  function bake(fn, line0) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N);
    g = buf; ox = 0; oy = 0; clearBox(); fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = by0; y <= by1; y++)
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    const near = [-1, 1, -S, S], far = [S * 2 + 1, S * 3 + 2];
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 4; n++) { const j = idx[k] + near[n]; if (!buf[j] && !seen[j]) { seen[j] = 1; ol.push(j); } }
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 2; n++) { const j = idx[k] + far[n]; if (j < N && !buf[j] && !seen[j]) { seen[j] = 1; sh.push(j); } }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    for (let k = 0; k < ol.length; k++) seen[ol[k]] = 0;
    for (let k = 0; k < sh.length; k++) seen[sh[k]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line0 === "" ? 0 : hex(line0 || "#2a1730") };
  }
  function blit(L, dx, dy) {
    const d = Math.round(dy || 0) * S + Math.round(dx || 0), idx = L.idx, col = L.col;
    if (L.line) {
      const sh = L.sh, ol = L.ol;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 名前を付けた層は一度だけ描いて使い回す
  function P(key, fn, line0, dx, dy) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn, line0));
    blit(L, dx, dy);
  }
  function fx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) post.push(x, y, hex(c)); }
  // 十字のきらめき（最前面）
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffd84a", edge = "#7a5a8a";
    for (let k = 1; k <= r + 1; k++) for (const s of [-1, 1]) { if (k > r) { fx(x + s * k, y, edge); fx(x, y + s * k, edge); } }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) === 2 && i && j) fx(x + i, y + j, edge);
    for (let k = 1; k <= r; k++) { const col = k > r * 0.55 ? C : "#ffffff"; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = md(f - at, 48);
    if (t < 12) star(x, y, Math.round(Math.sin((t + 0.5) / 12 * Math.PI) * (big || 6)), c);
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 2 && j > 2 && i < S - 3 && j < S - 3 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * S + i] = 1; misted = true; }
  }
  // 立ちのぼる湯気（48コマで一周）
  function steam(x, y, h, f, seed, w) {
    for (let k = 0; k < h; k += 1) {
      const ph = md(k - f * 1.0 + seed * 7, 24);
      if (ph >= 16) continue;
      puff(x + Math.sin(k * 0.19 - f * TAU / 48 * 2 + seed) * 4, y - k, (0.5 + (w || 2.2) * Math.sin((ph + 0.5) / 16.5 * Math.PI)) * (k > h - 8 ? 0.65 : 1));
    }
  }
  function ink(c) { return pack(22 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 32 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2]; c = n ? ink(n) : 0; }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f7f8ff"), low = hex("#d6daf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + S] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) data[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const GLASS = M("7cacc8 a4cce0 c4e4f0 e0f6fc", TX.flat, 1);
  const LID = M("34547c 4c749c 7498bc a4c0dc e0f0ff", TX.metal, 1);
  const FRIT = ["8c0820 c41830 f43848 ff8c88", "b88400 e8b400 ffdc20 fff690", "0c6c20 189c30 34cc44 8cf488", "0c34a4 1854dc 3480ff 8cc0ff", "4c0c8c 701cc0 9c40ec d090ff"].map(c => c.split(" ").map(h => "#" + h));
  function chip(x, y, r, c, seed) {
    const n = 3 + Math.floor(hash(seed, 3) * 3), a0 = hash(seed, 5) * TAU, p = [];
    for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, d = r * (0.8 + hash(seed, i + 9) * 0.6); p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
    scan(x - r * 2, y - r * 2, x + r * 2, y + r * 2, (i, j) => {
      if (!inside(p, i + 0.01, j + 0.02)) return 0;
      if (!inside(p, i - 1, j - 1)) return hex(c[3]);
      if (!inside(p, i + 1.2, j + 1.2)) return hex(c[0]);
      return hex((i - x) + (j - y) * 1.3 < 0 ? c[2] : c[1]);
    });
  }
  function scene(f, t) {
    P("jar", () => {
      rr(32, 36, 100, 112, 20, GLASS);
      rr(48, 26, 68, 16, 3, GLASS, -0.05);
    }, "#244468");
    P("frit", () => {
      let n = 0;
      for (let row = 0; row < 20; row++) {
        const y = 138 - row * 4.3;
        for (let k = 0; k < 16; k++) {
          const x = 40 + k * 5.6 + (row & 1) * 2.8 + (hash(row, k) - 0.5) * 3;
          if (x > 125 || (y > 126 && (x < 46 || x > 118))) continue;
          const layer = Math.max(0, Math.min(4, Math.floor((138 - y + Math.sin(x * 0.11) * 4) / 17.4)));
          chip(x, y + (hash(k, row) - 0.5) * 3, 3.8, FRIT[layer], n++);
        }
      }
      for (let k = 0; k < 14; k++) chip(46 + k * 5.6, 54 + Math.sin(k * 1.7) * 3 + Math.abs(k - 7) * 0.5, 3.4, FRIT[4], 900 + k);
    }, "#1c1038");
    P("shine", () => {
      line(38, 56, 38, 128, "#e0f6fc", 3); line(38, 56, 38, 90, "#ffffff", 3); line(44, 60, 44, 76, "#ffffff", 1);
      line(127, 62, 127, 122, "#c4e4f0", 2);
      curve([[42, 45], [48, 40], [58, 39]], "#ffffff", 2);
      line(50, 143, 112, 143, "#c4e4f0", 2);
      line(52, 33, 112, 33, "#a4cce0", 1); line(54, 29, 70, 29, "#ffffff", 2);
    }, "");
    P("lid", () => {
      cyl(82, 18, 26, 37, 6, LID);
      ell(82, 18, 37, 6, LID);
      ell(82, 18, 28, 3.6, M("4c749c 7498bc a4c0dc"));
      for (let x = 49; x < 118; x += 5) line(x, 25 + 5 * Math.sqrt(Math.max(0, 1 - ((x - 82) / 37) ** 2)) - 4, x, 25 + 5 * Math.sqrt(Math.max(0, 1 - ((x - 82) / 37) ** 2)), "#34547c");
    }, "#14284c");
    P("loose", () => { chip(22, 141, 6, FRIT[0], 41); chip(31, 147, 4, FRIT[2], 42); chip(143, 139, 7, FRIT[3], 43); chip(137, 148, 4, FRIT[1], 44); chip(148, 148, 3, FRIT[4], 45); }, "#1c1038");
    // ばらばらの瞬き
    for (const [at, x, y, r] of [[0, 56, 126, 6], [6, 100, 66, 5], [12, 110, 112, 6], [18, 62, 78, 5], [24, 84, 98, 7], [30, 114, 84, 4], [36, 58, 100, 6], [42, 90, 132, 5]]) twinkle(f, at, x, y, "#ffe870", r);
    for (let i = 0; i < 26; i++) {
      const x = 42 + hash(i, 12) * 82, y = 54 + hash(12, i) * 84;
      if (md(f + i * 7, 24) < 5) { px(x, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return mat_raw_stained_glass_frit_hi;
},
function(){
const inst_african_caxixi_basket_hi = (() => {
  // カシシ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N), seen = new Uint8Array(N);
  const hexCache = {}, cache = new Map(), pool = [], post = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const md = (a, b) => ((a % b) + b) % b;
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    knit: (x, y) => { const u = md(x, 4), v = md(y + (u < 2 ? u : 4 - u), 4); return v < 1 ? -0.15 : v > 2.6 ? 0.07 : 0; },
    cloth: (x, y) => (md(x + y, 3) < 1 ? -0.05 : 0.02) + (noise(x * 0.1, y * 0.18) - 0.5) * 0.12,
    weave: (x, y) => { const c = (Math.floor(x / 4) + Math.floor(y / 4)) & 1, u = c ? md(x, 4) : md(y, 4); return u < 1 ? -0.17 : u < 2 ? 0.1 : 0; },
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.13 : hash(x, y) < 0.04 ? -0.13 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.24) - 0.5) * 0.3 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    metal: (x, y) => (noise(x * 0.05, y * 0.8) - 0.5) * 0.13,
    brush: (x, y) => (noise(x * 0.8, y * 0.05) - 0.5) * 0.13,
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.2); return w > 0.62 ? (w - 0.62) * 0.6 : 0; },
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.5, y * 0.5 - 0.5)) * 0.28,
    scale: (x, y) => { const row = Math.floor(y / 5), u = md(x / 6 + (row & 1) * 0.5, 1) - 0.5, v = md(y / 5, 1); return u * u * 4 + v * v > 1.02 ? -0.15 : v < 0.25 ? 0.08 : 0; }
  };
  // 材質: 暗い順の色列。前後に影色と照り色を足して多段階にする
  function M(list, tex, sh) {
    const src = list.split(" ").map(c => hex("#" + c));
    src.unshift(mix(src[0], hex("#1c0c30"), 0.3));
    src.push(mix(src[src.length - 1], hex("#fffdf2"), 0.45));
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045;
    const k = Math.round(t * (n - 3)) + 1;
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x += ox; y += oy;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 多角形: 左上が明るい面。縁に面取りの明暗を入れる。lift で面全体の明るさを調整
  function poly(p, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const [a, b, c, d] = bounds(p);
    scan(a, b, c, d, (x, y) => {
      const qx = x + 0.01, qy = y + 0.02;
      if (!inside(p, qx, qy)) return 0;
      if (flat) return flat;
      let t = 0.14 + (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) * 0.66 + (lift || 0);
      if (!inside(p, qx - 1.4, qy - 1.6)) t += 0.22;
      else if (!inside(p, qx + 1.7, qy + 1.9)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  // fn が明るさ(0〜1)を返す自由な面。null は塗らない
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 角丸の板
  function rr(x, y, w, h, r, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const d = (px1, py1) => {
      const qx = Math.max(x + r - px1, px1 - (x + w - 1 - r), 0), qy = Math.max(y + r - py1, py1 - (y + h - 1 - r), 0);
      return px1 >= x && py1 >= y && px1 <= x + w - 1 && py1 <= y + h - 1 && qx * qx + qy * qy <= r * r + 0.5;
    };
    scan(x, y, x + w, y + h, (i, j) => {
      if (!d(i, j)) return 0;
      if (flat) return flat;
      let t = 0.2 + (1 - ((i - x) / w * 0.4 + (j - y) / h * 0.6)) * 0.55 + (lift || 0);
      if (!d(i - 2, j - 2)) t += 0.22;
      else if (!d(i + 2, j + 2)) t -= 0.22;
      return shade(m, t, i, j);
    });
  }
  // 縦置きの円筒（上下は楕円の丸み）
  function cyl(cx, y0, y1, rx, ry, m, lift) {
    area(cx - rx, y0 - ry, cx + rx, y1 + ry, m, (x, y) => {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return null;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < y0 + e || y > y1 + e) return null;
      const h = Math.exp(-((u + 0.45) ** 2) * 30);
      return 0.2 + 0.55 * Math.max(0, Math.sqrt(1 - u * u) * 0.75 - u * 0.45) + h * (m.sh || 0.12) * 0.3 + (u > 0.88 ? 0.12 : 0) + (lift || 0);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], n = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の紐・尾・管
  function tube(p, r0, r1, m) {
    const q = spline(p, 8), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { ell(x, y, r || 1, r || 1, c); }
  function clearBox() { bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  // 層を描いて {画素, 輪郭, 落ち影} に分解する
  function bake(fn, line0) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N);
    g = buf; ox = 0; oy = 0; clearBox(); fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = by0; y <= by1; y++)
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    const near = [-1, 1, -S, S], far = [S * 2 + 1, S * 3 + 2];
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 4; n++) { const j = idx[k] + near[n]; if (!buf[j] && !seen[j]) { seen[j] = 1; ol.push(j); } }
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 2; n++) { const j = idx[k] + far[n]; if (j < N && !buf[j] && !seen[j]) { seen[j] = 1; sh.push(j); } }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    for (let k = 0; k < ol.length; k++) seen[ol[k]] = 0;
    for (let k = 0; k < sh.length; k++) seen[sh[k]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line0 === "" ? 0 : hex(line0 || "#2a1730") };
  }
  function blit(L, dx, dy) {
    const d = Math.round(dy || 0) * S + Math.round(dx || 0), idx = L.idx, col = L.col;
    if (L.line) {
      const sh = L.sh, ol = L.ol;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 名前を付けた層は一度だけ描いて使い回す
  function P(key, fn, line0, dx, dy) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn, line0));
    blit(L, dx, dy);
  }
  function fx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) post.push(x, y, hex(c)); }
  // 十字のきらめき（最前面）
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffd84a", edge = "#7a5a8a";
    for (let k = 1; k <= r + 1; k++) for (const s of [-1, 1]) { if (k > r) { fx(x + s * k, y, edge); fx(x, y + s * k, edge); } }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) === 2 && i && j) fx(x + i, y + j, edge);
    for (let k = 1; k <= r; k++) { const col = k > r * 0.55 ? C : "#ffffff"; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = md(f - at, 48);
    if (t < 12) star(x, y, Math.round(Math.sin((t + 0.5) / 12 * Math.PI) * (big || 6)), c);
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 2 && j > 2 && i < S - 3 && j < S - 3 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * S + i] = 1; misted = true; }
  }
  // 立ちのぼる湯気（48コマで一周）
  function steam(x, y, h, f, seed, w) {
    for (let k = 0; k < h; k += 1) {
      const ph = md(k - f * 1.0 + seed * 7, 24);
      if (ph >= 16) continue;
      puff(x + Math.sin(k * 0.19 - f * TAU / 48 * 2 + seed) * 4, y - k, (0.5 + (w || 2.2) * Math.sin((ph + 0.5) / 16.5 * Math.PI)) * (k > h - 8 ? 0.65 : 1));
    }
  }
  function ink(c) { return pack(22 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 32 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2]; c = n ? ink(n) : 0; }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f7f8ff"), low = hex("#d6daf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + S] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) data[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const CANE = M("6c3c0c 9c6418 c8902c e8b850 ffe08c", TX.weave, 0.3);
  const GOURD = M("2c1006 4c200c 743814 9c5424 c87c3c", TX.speck, 0.8);
  const DYE = [M("6c0c10 a01c18 d03420 f4603c", TX.weave), M("0c4c18 187828 2ca438 60cc50", TX.weave), M("a07400 d0a004 f8cc18 ffe858", TX.weave)];
  function basket() {
    // 頂点(0,0)を持ち手の根元にした縦長のかご
    const half = y => 10 + 23 * Math.pow(Math.max(0, (y - 26) / 82), 0.85);
    const body = [CANE, DYE[0], DYE[2], DYE[1], DYE[0], CANE];
    for (let y = 26; y <= 108; y++) {
      const w = half(y);
      for (let x = -Math.round(w); x <= w; x++) {
        const u = x / w, curveY = y - Math.sqrt(Math.max(0, 1 - u * u)) * 6;
        let k = Math.max(0, Math.min(5, Math.floor((curveY - 24) / 13)));
        const zig = md(x + 4, 12), edge = (curveY - 24) % 13;
        if (edge < (zig < 6 ? zig : 12 - zig) * 0.9 && k > 0) k--;
        const m = body[k];
        const rib = md(Math.asin(Math.max(-1, Math.min(1, u))) * 9, 2) < 0.45;
        const t = 0.6 - u * 0.32 - (Math.abs(u) > 0.88 ? 0.18 : 0) + (rib ? -0.16 : 0.04);
        put(x, y, shade(m, t, x, y));
      }
    }
    // 編み目の横筋
    for (let y = 37; y < 106; y += 13) { const w = half(y); curve([[-w + 1, y - 2], [-w * 0.5, y + 3], [0, y + 4], [w * 0.5, y + 3], [w - 1, y - 2]], "#4c2408", 1); }
    // ひょうたんの底
    ell(0, 108, 34, 10, GOURD);
    curve([[-30, 108], [-12, 113], [8, 114]], "#e8a860", 2);
    for (let x = -30; x <= 30; x += 6) line(x, 104 + Math.sqrt(1 - (x / 34) ** 2) * 4, x + 2, 108 + Math.sqrt(1 - (x / 34) ** 2) * 4, "#e8c078", 1);
    // 縁と持ち手
    cap(-13, 27, 13, 27, 4.5, 4.5, CANE);
    tube([[-10, 25], [-15, 12], [-7, 2], [7, 2], [15, 12], [10, 25]], 4, 4, CANE);
    const q = spline([[-10, 25], [-15, 12], [-7, 2], [7, 2], [15, 12], [10, 25]], 5);
    for (let i = 2; i < q.length - 1; i += 3) line(q[i][0] - 2, q[i][1] - 2, q[i][0] + 2, q[i][1] + 2, "#6c3c0c", 1);
  }
  function scene(f, t) {
    const s = Math.sin(t * 4), a = Math.round(s * 5), bob = Math.round(Math.abs(Math.cos(t * 4)) * 3);
    // 左右が交互に上下する
    P("L", () => { ox = 46; oy = 22; basket(); ox = 0; oy = 0; }, "#240c04", -Math.round(s * 2), a);
    P("R", () => { ox = 117; oy = 22; basket(); ox = 0; oy = 0; }, "#240c04", Math.round(-s * 2), -a);
    // 砂音の線
    const burst = md(f, 6) < 4;
    if (burst) for (const [x, y, d] of [[15, 96, -1], [149, 96, 1]]) {
      for (let k = 0; k < 3; k++) { const yy = y - 16 + k * 14 + (d < 0 ? a : -a); line(x + d * 0, yy, x - d * 1, yy + 6, "#e88c20", 2); }
    }
    for (let i = 0; i < 10; i++) {
      const q = md(f + i * 5, 12) / 12, side = i & 1 ? 1 : -1;
      const x = 82 + (hash(i, 2) - 0.5) * 12 + side * q * 6, y = 62 + i * 6 + q * 8 - 4;
      if (q < 0.7) { px(x, y, "#c87c20"); px(x + 1, y, "#c87c20"); px(x, y + 1, "#8c5414"); }
    }
    // 音符
    const n = md(f, 24) / 24, ny = 40 - n * 20, nx = 82 + Math.sin(n * TAU) * 4;
    ell(nx - 3, ny + 8, 4, 3, "#c8285c", -0.4); line(nx, ny - 5, nx, ny + 8, "#c8285c", 2); curve([[nx, ny - 5], [nx + 6, ny - 1], [nx + 6, ny + 4]], "#c8285c", 2);
    twinkle(f, 10, 26, 56, "#ffd84a", 5);
    twinkle(f, 34, 140, 62, "#ffd84a", 5);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return inst_african_caxixi_basket_hi;
},
function(){
const daily_japanese_hinoki_bath_tray_hi = (() => {
  // ひのきのバストレー　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N), seen = new Uint8Array(N);
  const hexCache = {}, cache = new Map(), pool = [], post = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const md = (a, b) => ((a % b) + b) % b;
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; return (md(w, 2.4) < 0.45 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    knit: (x, y) => { const u = md(x, 4), v = md(y + (u < 2 ? u : 4 - u), 4); return v < 1 ? -0.15 : v > 2.6 ? 0.07 : 0; },
    cloth: (x, y) => (md(x + y, 3) < 1 ? -0.05 : 0.02) + (noise(x * 0.1, y * 0.18) - 0.5) * 0.12,
    weave: (x, y) => { const c = (Math.floor(x / 4) + Math.floor(y / 4)) & 1, u = c ? md(x, 4) : md(y, 4); return u < 1 ? -0.17 : u < 2 ? 0.1 : 0; },
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.13 : hash(x, y) < 0.04 ? -0.13 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.24) - 0.5) * 0.3 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    metal: (x, y) => (noise(x * 0.05, y * 0.8) - 0.5) * 0.13,
    brush: (x, y) => (noise(x * 0.8, y * 0.05) - 0.5) * 0.13,
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.2); return w > 0.62 ? (w - 0.62) * 0.6 : 0; },
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.5, y * 0.5 - 0.5)) * 0.28,
    scale: (x, y) => { const row = Math.floor(y / 5), u = md(x / 6 + (row & 1) * 0.5, 1) - 0.5, v = md(y / 5, 1); return u * u * 4 + v * v > 1.02 ? -0.15 : v < 0.25 ? 0.08 : 0; }
  };
  // 材質: 暗い順の色列。前後に影色と照り色を足して多段階にする
  function M(list, tex, sh) {
    const src = list.split(" ").map(c => hex("#" + c));
    src.unshift(mix(src[0], hex("#1c0c30"), 0.3));
    src.push(mix(src[src.length - 1], hex("#fffdf2"), 0.45));
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.045;
    const k = Math.round(t * (n - 3)) + 1;
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x += ox; y += oy;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  // 多角形: 左上が明るい面。縁に面取りの明暗を入れる。lift で面全体の明るさを調整
  function poly(p, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const [a, b, c, d] = bounds(p);
    scan(a, b, c, d, (x, y) => {
      const qx = x + 0.01, qy = y + 0.02;
      if (!inside(p, qx, qy)) return 0;
      if (flat) return flat;
      let t = 0.14 + (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) * 0.66 + (lift || 0);
      if (!inside(p, qx - 1.4, qy - 1.6)) t += 0.22;
      else if (!inside(p, qx + 1.7, qy + 1.9)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  // fn が明るさ(0〜1)を返す自由な面。null は塗らない
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 角丸の板
  function rr(x, y, w, h, r, m, lift) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const d = (px1, py1) => {
      const qx = Math.max(x + r - px1, px1 - (x + w - 1 - r), 0), qy = Math.max(y + r - py1, py1 - (y + h - 1 - r), 0);
      return px1 >= x && py1 >= y && px1 <= x + w - 1 && py1 <= y + h - 1 && qx * qx + qy * qy <= r * r + 0.5;
    };
    scan(x, y, x + w, y + h, (i, j) => {
      if (!d(i, j)) return 0;
      if (flat) return flat;
      let t = 0.2 + (1 - ((i - x) / w * 0.4 + (j - y) / h * 0.6)) * 0.55 + (lift || 0);
      if (!d(i - 2, j - 2)) t += 0.22;
      else if (!d(i + 2, j + 2)) t -= 0.22;
      return shade(m, t, i, j);
    });
  }
  // 縦置きの円筒（上下は楕円の丸み）
  function cyl(cx, y0, y1, rx, ry, m, lift) {
    area(cx - rx, y0 - ry, cx + rx, y1 + ry, m, (x, y) => {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return null;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < y0 + e || y > y1 + e) return null;
      const h = Math.exp(-((u + 0.45) ** 2) * 30);
      return 0.2 + 0.55 * Math.max(0, Math.sqrt(1 - u * u) * 0.75 - u * 0.45) + h * (m.sh || 0.12) * 0.3 + (u > 0.88 ? 0.12 : 0) + (lift || 0);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], n = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の紐・尾・管
  function tube(p, r0, r1, m) {
    const q = spline(p, 8), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { ell(x, y, r || 1, r || 1, c); }
  function clearBox() { bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  // 層を描いて {画素, 輪郭, 落ち影} に分解する
  function bake(fn, line0) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N);
    g = buf; ox = 0; oy = 0; clearBox(); fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = by0; y <= by1; y++)
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    const near = [-1, 1, -S, S], far = [S * 2 + 1, S * 3 + 2];
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 4; n++) { const j = idx[k] + near[n]; if (!buf[j] && !seen[j]) { seen[j] = 1; ol.push(j); } }
    for (let k = 0; k < idx.length; k++) for (let n = 0; n < 2; n++) { const j = idx[k] + far[n]; if (j < N && !buf[j] && !seen[j]) { seen[j] = 1; sh.push(j); } }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    for (let k = 0; k < ol.length; k++) seen[ol[k]] = 0;
    for (let k = 0; k < sh.length; k++) seen[sh[k]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line0 === "" ? 0 : hex(line0 || "#2a1730") };
  }
  function blit(L, dx, dy) {
    const d = Math.round(dy || 0) * S + Math.round(dx || 0), idx = L.idx, col = L.col;
    if (L.line) {
      const sh = L.sh, ol = L.ol;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 名前を付けた層は一度だけ描いて使い回す
  function P(key, fn, line0, dx, dy) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn, line0));
    blit(L, dx, dy);
  }
  function fx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) post.push(x, y, hex(c)); }
  // 十字のきらめき（最前面）
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffd84a", edge = "#7a5a8a";
    for (let k = 1; k <= r + 1; k++) for (const s of [-1, 1]) { if (k > r) { fx(x + s * k, y, edge); fx(x, y + s * k, edge); } }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) === 2 && i && j) fx(x + i, y + j, edge);
    for (let k = 1; k <= r; k++) { const col = k > r * 0.55 ? C : "#ffffff"; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = md(f - at, 48);
    if (t < 12) star(x, y, Math.round(Math.sin((t + 0.5) / 12 * Math.PI) * (big || 6)), c);
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 2 && j > 2 && i < S - 3 && j < S - 3 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * S + i] = 1; misted = true; }
  }
  // 立ちのぼる湯気（48コマで一周）
  function steam(x, y, h, f, seed, w) {
    for (let k = 0; k < h; k += 1) {
      const ph = md(k - f * 1.0 + seed * 7, 24);
      if (ph >= 16) continue;
      puff(x + Math.sin(k * 0.19 - f * TAU / 48 * 2 + seed) * 4, y - k, (0.5 + (w || 2.2) * Math.sin((ph + 0.5) / 16.5 * Math.PI)) * (k > h - 8 ? 0.65 : 1));
    }
  }
  function ink(c) { return pack(22 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 32 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2]; c = n ? ink(n) : 0; }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f7f8ff"), low = hex("#d6daf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + S] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) data[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const HINOKI = M("a86c30 cc9450 e8bc7c f8d8a0 ffecc4", TX.wood, 0.3);
  const TUB = M("8ca0c8 b8cae4 dce8f8 f4f9ff ffffff", TX.soft, 1);
  const BATH = M("1c84b4 2cacd0 54d0e4 98ecf0", TX.flat);
  const CUP = M("14305c 1c4c84 2c6cac 4c94d0 8cc4f0", TX.speck, 1);
  const SOAP = M("b4bcd4 d8e0f0 f4f8ff ffffff", TX.flat, 1);
  function scene(f, t) {
    P("tub", () => {
      area(14, 100, 150, 154, TUB, (x, y) => {
        const u = (x - 82) / 66;
        if (Math.abs(u) > 1 || y < 108) return null;
        const bot = 112 + 37 * Math.sqrt(Math.max(0, 1 - u * u));
        return y > bot ? null : 0.62 - u * 0.3 - (y - 108) / 130 + Math.exp(-((u + 0.55) ** 2) * 40) * 0.25;
      });
      ell(82, 110, 66, 22, TUB);
      ell(82, 110, 58, 17, BATH);
    }, "#2c3c68");
    // 湯の波紋
    for (let k = 0; k < 2; k++) {
      const r = md(f + k * 24, 48) / 48;
      for (let a = 0.15; a < Math.PI - 0.15; a += 0.02) { const x = 82 + Math.cos(a) * (30 + r * 24), y = 114 + Math.sin(a) * (6 + r * 9); if (md(a * 9, 3) < 2.2 && y > 120) px(x, y, "#d4fcff"); }
    }
    P("board", () => {
      poly([[24, 82], [140, 82], [155, 110], [9, 110]], HINOKI, 0.22);
      rr(9, 109, 147, 10, 2, HINOKI, -0.12);
      // すのこの溝
      for (const [a, b] of [[88, 89], [95, 96], [102, 103]]) {
        const inset = (110 - a) * 0.54 + 4;
        line(9 + inset + 4, a, 155 - inset - 4, a, "#8c5424", 2);
        line(9 + inset + 4, b + 1, 155 - inset - 4, b + 1, "#fff0d0", 1);
      }
      for (const x of [20, 145]) { rr(x - 5, 92, 10, 14, 5, M("6c3c14 8c5424 a86c30")); }
      ell(56, 98, 25, 8, M("8c5424 a86c30 cc9450")); ell(56, 97, 22, 6.5, HINOKI);
      for (const x of [15, 149]) { ell(x, 114, 2.4, 2.4, "#8c5424"); }
    }, "#4c2408");
    P("cup", () => {
      for (let a = -1.5; a <= 1.6; a += 0.12) ell(73 + Math.cos(a) * 9, 76 + Math.sin(a) * 10, 3, 3, CUP);
      area(36, 60, 78, 100, CUP, (x, y) => {
        const u = (x - 56) / 19;
        if (Math.abs(u) > 1 || y < 66) return null;
        const bot = 89 + 8 * Math.sqrt(Math.max(0, 1 - u * u));
        return y > bot ? null : 0.6 - u * 0.34 + Math.exp(-((u + 0.45) ** 2) * 30) * 0.3 - (y > bot - 4 ? 0.14 : 0);
      });
      for (let x = 40; x <= 72; x += 8) { curve([[x - 3, 82], [x, 78], [x + 3, 82]], "#e8f4ff", 1); px(x, 85, "#e8f4ff"); }
      curve([[38, 73], [56, 77], [74, 73]], "#e8f4ff", 2);
      ell(56, 66, 19, 6, M("8cc4f0 c4e4fc f0faff")); ell(56, 66.5, 16, 4.4, M("4c7810 7ca420 a8cc40 d4e878", TX.soft, 1));
      line(47, 66, 53, 65, "#e8f8a0");
    }, "#08183c");
    P("soap", () => {
      ell(116, 97, 25, 7, M("8c5424 a86c30 cc9450"));
      ell(116, 88, 20, 11, SOAP);
      ell(110, 84, 7, 3, "#ffffff", -0.25);
      curve([[104, 92], [116, 96], [130, 91]], "#b4bcd4", 1);
      rr(108, 88, 16, 4, 2, M("c4cce0 dce4f4 eef4ff"));
    }, "#3c3c6c");
    for (let k = 0; k < 5; k++) {
      const q = md(f + k * 10, 48) / 48, x = 126 + Math.sin(q * TAU + k * 2) * 8 + (k - 2) * 3, y = 76 - q * 40, r = 2.4 + (k % 3);
      if (q < 0.82) { for (let a = 0; a < TAU; a += 0.2) px(x + Math.cos(a) * r, y + Math.sin(a) * r, "#5cb4e8"); px(x - 1, y - 1, "#ffffff"); px(x - 1, y - r + 1, "#c4ecff"); }
      else for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) line(x + dx * 2, y + dy * 2, x + dx * 4, y + dy * 4, "#5cb4e8");
    }
    steam(48, 56, 34, f, 0);
    steam(65, 56, 30, f, 2);
    twinkle(f, 6, 130, 82, "#8cd8ff", 6);
    twinkle(f, 30, 30, 128, "#8cd8ff", 5);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return daily_japanese_hinoki_bath_tray_hi;
}
]);
