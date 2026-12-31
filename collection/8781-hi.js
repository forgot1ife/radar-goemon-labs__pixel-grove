window.pixelBatch("8781-hi",[
function(){
const food_korean_gimbap_rolls_hi = (() => {
  // 韓国のり巻き　12fps・48コマ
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

  const NORI = M("08140e 10241a 1c3a2a 2e563c 4c7a54", TX.speck, 0.5);
  const RICE = M("cfc4ac e8e0cc fbf7ea ffffff", TX.flat);
  const DISH = M("7c8cb4 a8b8d8 d0dcf0 eef4fd ffffff", TX.soft, 1);
  const FILL = [M("c88c00 f0b800 ffd818 fff070", TX.soft, 1), M("b83c00 e86008 ff8c24 ffb860", TX.grain), M("104c14 20741c 3c9c28 74c440", TX.speck), M("b8485c e07084 fc9ca4 ffc8c8", TX.speck), M("6c3414 98501c c47430 e8a050", TX.speck)];
  function roll(cx, cy, rx, ry, depth, seed) {
    // 側面の海苔
    cyl(cx, cy, cy + depth, rx, ry, NORI);
    for (let i = 0; i < 26; i++) px(cx - rx + 3 + hash(i, seed) * (rx * 2 - 6), cy + ry * 0.7 + hash(seed, i) * depth, "#5c8c68");
    ell(cx, cy, rx, ry, NORI);
    ell(cx, cy, rx - 3, ry - 2.5, RICE);
    const n = Math.round(rx * 5);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = Math.sqrt(i / n);
      const x = cx + Math.cos(a) * r * (rx - 4.5), y = cy + Math.sin(a) * r * (ry - 3.5);
      ell(x, y, 1.7, 1.2, i % 4 === 0 ? "#dcd2bc" : i % 4 === 1 ? "#ffffff" : "#f4efe0", a);
    }
    // 具
    const s = rx / 26;
    const at = (dx, dy) => [cx + dx * s, cy + dy * s * ry / rx * 1.15];
    const bar = (dx, dy, w, h, m) => { const [x, y] = at(dx, dy); poly([[x - w * s, y - h * s], [x + w * s * 0.7, y - h * s * 1.15], [x + w * s, y + h * s * 0.8], [x - w * s * 0.8, y + h * s]], m, 0.12); };
    bar(-8, -5, 5, 5, FILL[0]);
    bar(5, -8, 6, 4.5, FILL[1]);
    const [gx, gy] = at(9, 3);
    for (let i = 0; i < 14; i++) ell(gx + (hash(i, seed + 1) - 0.5) * 11 * s, gy + (hash(seed + 1, i) - 0.5) * 9 * s, 3.4 * s, 2.2 * s, FILL[2], hash(i, i) * 3);
    bar(-7, 7, 5.5, 4, FILL[3]);
    bar(3, 9, 4.5, 3.5, FILL[4]);
    bar(0, 0, 3.6, 3.6, FILL[0]);
    curve([[cx - rx + 4, cy - 3], [cx - rx * 0.6, cy - ry + 4], [cx - 2, cy - ry + 1]], "#7ca884", 1);
  }
  function seeds(list) {
    for (const [x, y, a] of list) { ell(x, y, 2, 1.1, "#fff6d0", a); px(x - 1, y - 1, "#ffffff"); px(x + 1, y + 1, "#a88c50"); }
  }
  function scene(f, t) {
    P("dish", () => {
      ell(82, 110, 71, 36, DISH);
      ell(82, 108, 62, 29, M("a8b8dc c4d2ec dfe9f8 f2f7fe", TX.soft, 0.4));
      curve([[22, 116], [46, 132], [82, 139], [120, 131], [142, 115]], "#2c5cb0", 2);
      curve([[30, 126], [52, 137], [82, 142], [114, 136], [134, 126]], "#6c94d8", 1);
    }, "#2c3864");
    P("rolls", () => {
      roll(52, 66, 25, 17, 20, 3);
      roll(108, 62, 25, 17, 20, 7);
    }, "#06140c");
    P("front", () => {
      roll(40, 96, 25, 18, 19, 11);
      roll(122, 94, 25, 18, 19, 13);
      roll(81, 94, 29, 21, 21, 5);
      seeds([[77, 74, 0.4], [90, 77, -0.6], [34, 80, 1], [51, 49, -0.3], [112, 46, 0.7], [128, 79, -0.8], [103, 52, 0.1], [68, 130, 0.6], [99, 133, -0.4]]);
    }, "#06140c");
    // ごま油の照りが斜めに流れる
    const sweep = md(f, 48) * 6 - 60;
    for (let y = 40; y < 118; y++) for (let x = 16; x < 148; x++) {
      const d = x + y * 0.6 - sweep - 40;
      if (d >= 0 && d < 9) { const c = g[y * S + x]; if (c && (c & 255) < 120 + 140 * (d < 3)) g[y * S + x] = mix(c, hex("#f4ffd0"), d < 3 ? 0.45 : 0.22); }
    }
    twinkle(f, 2, 34, 82, "#ffe66c", 5);
    twinkle(f, 14, 93, 80, "#ffe66c", 6);
    twinkle(f, 27, 118, 50, "#ffe66c", 5);
    twinkle(f, 39, 62, 57, "#ffe66c", 4);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return food_korean_gimbap_rolls_hi;
},
function(){
const med_pharmacy_balance_hi = (() => {
  // ガラス箱の調剤天秤　12fps・48コマ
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

  const WOOD = M("2e100a 4c1c10 6e2e16 944620 b86430", TX.wood, 0.6);
  const GLASS = M("7ca8c4 a0c8dc c0e0ec dcf2f6", TX.flat);
  const BRASS = M("6a4210 9a6a1a c89628 eec04a ffe48c", TX.metal, 1);
  const SILVER = M("586884 8494b0 b4c2d8 dce6f2 ffffff", TX.metal, 1);
  const POWDER = M("c8c0a8 e4dec8 faf6e6 ffffff", TX.speck);
  function pan(x, y, load) {
    for (const s of [-1, 1]) line(x, y - 31, x + s * 17, y - 2, "#8a6418", 1);
    line(x, y - 31, x, y - 4, "#c89628", 1);
    ell(x, y - 32, 2.4, 2.4, BRASS);
    area(x - 19, y - 2, x + 19, y + 10, SILVER, (i, j) => { const u = (i - x) / 19, v = (j - y + 2) / 11; return j >= y && u * u + v * v <= 1 ? 0.62 - u * 0.4 - v * 0.25 : null; });
    ell(x, y, 19, 4.5, SILVER);
    ell(x, y + 0.5, 15, 2.6, M("7484a0 98a8c4 b8c6dc"));
    if (load) { poly([[x - 12, y], [x - 5, y - 6], [x + 1, y - 9], [x + 7, y - 5], [x + 12, y]], POWDER, 0.2); }
    else { rr(x - 9, y - 8, 9, 8, 2, BRASS); rr(x - 7, y - 11, 5, 4, 1, BRASS, 0.1); rr(x + 2, y - 5, 7, 5, 2, BRASS); }
  }
  function scene(f, t) {
    const tilt = Math.round(Math.sin(t * 2) * 4 * (f < 36 ? Math.min(1, (36 - f) / 12) : f > 40 ? (f - 40) / 8 : 0));
    P("case", () => {
      poly([[20, 30], [32, 18], [132, 18], [144, 30]], WOOD, 0.18);
      rr(18, 28, 128, 10, 2, WOOD, 0.08);
      area(24, 38, 139, 118, GLASS, (x, y) => 0.75 - (y - 38) / 160 + (md(x + y * 0.9, 74) < 12 ? 0.22 : md(x + y * 0.9, 74) < 18 && md(x + y * 0.9, 74) > 15 ? 0.2 : 0));
      for (const x of [20, 137]) { rr(x, 36, 7, 84, 2, WOOD); line(x + 3, 40, x + 3, 116, "#b86430"); }
      rr(27, 38, 110, 3, 0, WOOD, -0.1);
      rr(16, 118, 132, 28, 3, WOOD);
      rr(14, 116, 136, 7, 2, WOOD, 0.2);
      for (const x of [30, 85]) {
        rr(x, 127, 50, 15, 2, WOOD, -0.12); rr(x + 2, 129, 46, 11, 1, WOOD, 0.06);
        ell(x + 25, 134, 6, 3.6, BRASS); dot(x + 23, 133, "#fff6c0", 1);
      }
      for (const [x, y] of [[22, 33], [141, 33], [22, 140], [141, 140]]) { ell(x, y, 2.4, 2.4, BRASS); }
      // 支柱と目盛
      ell(82, 113, 20, 5, BRASS);
      cap(82, 112, 82, 54, 3.5, 3, BRASS);
      ell(82, 105, 7, 3, BRASS); ell(82, 90, 5, 2.4, BRASS);
      area(68, 90, 96, 106, M("c8c0a4 ece6d0 fffcee"), (x, y) => ((x - 82) ** 2) / 196 + ((y - 98) ** 2) / 49 <= 1 && y >= 96 ? 0.6 : null);
      for (let i = -3; i <= 3; i++) line(82 + i * 3.6, 101 - Math.abs(i) * 0.6, 82 + i * 3.6, 104 - Math.abs(i) * 0.6, "#4a2a10");
    }, "#1c0804");
    P("beam" + tilt, () => {
      const lx = 47, rx = 117;
      cap(lx, 58 - tilt, 82, 56, 2.4, 3.6, BRASS);
      cap(82, 56, rx, 58 + tilt, 3.6, 2.4, BRASS);
      for (const [x, y] of [[lx, 58 - tilt], [rx, 58 + tilt]]) ell(x, y, 3.6, 3.6, BRASS);
      line(82, 56, 82 + tilt * 1.6, 99, "#a81c24", 2);
      ell(82, 56, 7, 7, BRASS); dot(82, 56, "#4a2a10", 2); dot(81, 55, "#fff6c0", 0.8);
      cap(82, 49, 82, 45, 2, 2, BRASS); ell(82, 45, 4, 4, BRASS);
    }, "#3a2008");
    P("panL" + tilt, () => pan(47, 92 - tilt, true), "#2a2c48");
    P("panR" + tilt, () => pan(117, 92 + tilt, false), "#2a2c48");
    if (!tilt) { fx(82, 107, "#ffffff"); line(79, 109, 85, 109, "#ffe48c"); }
    twinkle(f, 36, 82, 99, "#ffd84a", 5);
    twinkle(f, 6, 38, 46, "#8cd8ff", 5);
    twinkle(f, 24, 128, 108, "#8cd8ff", 4);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return med_pharmacy_balance_hi;
},
function(){
const body_hand_shadow_rabbit_hi = (() => {
  // 手影絵のうさぎ　12fps・48コマ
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

  const SKIN = M("9c4838 c06a4c e08e68 f4b088 ffd0aa", TX.soft, 0.3);
  const SHADE = M("1c1238 2a1c50 3a2a68 4c3c80", TX.soft);
  const LIGHT = M("e0b458 f4d074 ffe494 fff2bc", TX.soft);
  const CUFF = M("1c4c8c 2c6cb4 4490d8 74b4f0", TX.cloth);
  const CUFF2 = M("8c2440 b43c54 dc5c6c f88c90", TX.cloth);
  function ears(a, b, m) {
    for (const [x0, y0, x1, y1, x2, y2] of [[62, 80, 56 + a, 52, 54 + a * 2, 22], [78, 78, 86 + b, 50, 92 + b * 2, 24]]) {
      cap(x0, y0, x1, y1, 9.5, 8.5, m); cap(x1, y1, x2, y2, 8.5, 7, m);
    }
  }
  function scene(f, t) {
    const a = Math.round(Math.sin(t * 3) * 3), b = Math.round(Math.sin(t * 3 + Math.PI) * 3);
    P("glow", () => {
      ell(106, 70, 46, 56, LIGHT);
    }, "#a8741c");
    P("sh" + a + "_" + b, () => {
      // 壁に映る影（右へ大きく外して、うさぎの横顔が読めるようにする）
      for (const [x0, y0, x1, y1, x2, y2] of [[116, 66, 110 + a, 44, 110 + a * 2, 24], [130, 66, 138 + b, 46, 140 + b * 2, 28]]) { cap(x0, y0, x1, y1, 9, 8.5, SHADE); cap(x1, y1, x2, y2, 8.5, 7, SHADE); }
      ell(124, 76, 22, 20, SHADE);
      ell(138, 86, 12, 10, SHADE);
      cap(116, 90, 120, 114, 16, 19, SHADE);
      ell(132, 72, 4, 4.6, "#fff2bc"); dot(133, 72, "#2a1c50", 1.6);
      dot(148, 84, "#f88cb0", 2);
      for (const dy of [-3, 3]) line(142, 89 + dy, 150, 89 + dy * 2, "#3a2a68");
    }, "");
    P("arms", () => {
      cap(48, 108, 32, 132, 14, 15, SKIN);
      cap(92, 108, 112, 132, 14, 15, SKIN);
      cap(34, 129, 28, 136, 15, 14, CUFF); cap(110, 129, 118, 136, 15, 14, CUFF2);
      line(27, 119, 46, 135, "#a8d4ff", 3); line(98, 135, 117, 119, "#ffc0c0", 3);
      ell(37, 133, 2.6, 2.6, "#fff6e0"); ell(108, 133, 2.6, 2.6, "#fff6e0");
    }, "#3a1020");
    P("ear" + a + "_" + b, () => {
      ears(a, b, SKIN);
      for (const [x, y] of [[54 + a * 2, 22], [92 + b * 2, 24]]) { ell(x, y + 1, 3.6, 5, M("e88c8c f8b4ac ffd8d0"), x < 70 ? -0.2 : 0.25); }
      curve([[55 + a, 47], [59 + a, 49], [63 + a, 47]], "#a85440", 1);
      curve([[80 + b, 46], [85 + b, 48], [90 + b, 45]], "#a85440", 1);
    }, "#4a1a20");
    P("hands", () => {
      // 奥の手
      cap(88, 108, 82, 86, 16, 15, SKIN);
      // 手前の手：顔になる丸まった指
      cap(48, 110, 60, 92, 16, 17, SKIN);
      ell(70, 88, 20, 17, SKIN);
      cap(84, 86, 104, 92, 8, 6.5, SKIN);
      cap(80, 98, 100, 102, 8, 6, SKIN);
      cap(76, 108, 93, 113, 7.5, 5.5, SKIN);
      cap(58, 100, 86, 96, 8, 6.5, SKIN);
      ell(104, 92, 4, 3.4, M("e88c8c f8b4ac ffd8d0"), 0.2);
      ell(86, 96, 3, 4, M("e8a090 f8c4b4 ffe0d4"), 0.1);
      curve([[82, 93], [92, 96], [104, 97]], "#8c3c30", 1);
      curve([[78, 104], [88, 108], [98, 107]], "#8c3c30", 1);
      curve([[54, 90], [62, 84], [72, 80]], "#a85440", 1);
      curve([[50, 104], [56, 110], [66, 112]], "#a85440", 1);
    }, "#4a1a20");
    twinkle(f, 4, 26, 52, "#ffc030");
    twinkle(f, 20, 140, 104, "#ffc030", 5);
    twinkle(f, 36, 28, 84, "#ffc030", 4);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return body_hand_shadow_rabbit_hi;
},
function(){
const play_soma_cube_puzzle_hi = (() => {
  // ソーマキューブ　12fps・48コマ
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

  const COL = [
    M("7c1420 a8222c d4383c f06058", TX.wood, 0.3), M("123c8c 1c5cbc 3080e0 60a8f8", TX.wood, 0.3),
    M("a87404 d89c0c fcc41c ffe058", TX.wood, 0.3), M("10601c 1c8828 30ac38 60d058", TX.wood, 0.3),
    M("4c1c7c 6c2ca4 9048c8 b474e4", TX.wood, 0.3), M("9c4408 cc640c f48c1c ffb448", TX.wood, 0.3),
    M("0c6470 108c98 20b4bc 54d8d8", TX.wood, 0.3)];
  const U = 22, VH = 11, H = 25, CX = 82, CY = 56;
  // 小立方体 (x,y,z): x は右手前、y は左手前、z は上
  function corner(x, y, z) { return [CX + (x - y) * U, CY + (x + y) * VH - (z - 2) * H]; }
  function cube(x, y, z, m) {
    const c = corner;
    const top = [c(x, y, z + 1), c(x + 1, y, z + 1), c(x + 1, y + 1, z + 1), c(x, y + 1, z + 1)];
    const left = [c(x, y + 1, z + 1), c(x + 1, y + 1, z + 1), c(x + 1, y + 1, z), c(x, y + 1, z)];
    const right = [c(x + 1, y + 1, z + 1), c(x + 1, y, z + 1), c(x + 1, y, z), c(x + 1, y + 1, z)];
    poly(top, m, 0.24); poly(left, m, -0.04); poly(right, m, -0.3);
  }
  // 同じ片どうしは線を入れず、違う片の境目だけ濃くする
  const OWNER = ["000", "100", "010", "001"];
  function owner(x, y, z) {
    const key = "" + x + y + z;
    const map = { "000": 0, "100": 0, "200": 1, "010": 0, "110": 2, "210": 1, "020": 3, "120": 3, "220": 1,
      "001": 4, "101": 2, "201": 2, "011": 4, "111": 2, "211": 5, "021": 3, "121": 5, "221": 5,
      "002": 4, "102": 6, "202": 0, "012": 4, "112": 6, "212": 1, "022": 3, "122": 6, "222": 5 };
    return map[key];
  }
  const LIFT = ["202", "102", "212"];
  function layerCubes(lifted) {
    for (let z = 0; z < 3; z++) for (let s = 0; s <= 4; s++) for (let x = 0; x < 3; x++) {
      const y = s - x;
      if (y < 0 || y > 2) continue;
      const isUp = LIFT.includes("" + x + y + z);
      if (isUp !== lifted) continue;
      const o = isUp ? 1 : owner(x, y, z) === 1 && z === 2 ? 0 : owner(x, y, z);
      cube(x, y, z, COL[o]);
      // 稜線の照り
      const a = corner(x, y + 1, z + 1), b = corner(x + 1, y + 1, z + 1), d = corner(x + 1, y, z + 1);
      line(a[0] + 2, a[1], b[0], b[1] - 1, "#ffffff"); line(b[0], b[1] - 1, d[0] - 2, d[1], "#ffe8c8");
      line(b[0], b[1] + 1, b[0], b[1] + H - 2, "#2a1020");
      line(a[0] + 1, a[1] + 1, b[0], b[1] + 1, "#2a1020");
    }
  }
  function scene(f, t) {
    const q = f < 6 ? 0 : f < 18 ? (f - 6) / 12 : f < 30 ? 1 : f < 42 ? (42 - f) / 12 : 0;
    const up = Math.round(q * q * (3 - 2 * q) * 24) + (f >= 18 && f < 30 ? Math.round(Math.sin((f - 18) / 12 * TAU) * 2) : 0);
    P("base", () => layerCubes(false), "#1c0818", 0, 14);
    if (up > 0) {
      // 抜けた穴の中
      P("hole", () => { for (const k of LIFT) { const x = +k[0], y = +k[1]; poly([corner(x, y, 2), corner(x + 1, y, 2), corner(x + 1, y + 1, 2), corner(x, y + 1, 2)], M("34101c 4c1c24 6c2c30", TX.wood), -0.1); } }, "#1c0818", 0, 14);
    }
    P("part", () => layerCubes(true), "#1c0818", 0, 14 - up);
    if (q > 0.3) for (const [x, y] of [[112, 64], [134, 74], [92, 54]]) line(x, y + 14 - up + 12, x, y + 14 - up + 18 + up / 4, "#60a8f8", 2);
    twinkle(f, 42, 126, 40, "#ffd84a", 7);
    twinkle(f, 20, 30, 34, "#60c0ff", 5);
    twinkle(f, 30, 140, 22, "#60c0ff", 4);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return play_soma_cube_puzzle_hi;
},
function(){
const appl_electric_pet_dryer_box_hi = (() => {
  // ペット乾燥ハウス　12fps・48コマ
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

  const BODY = M("8c98bc b4c0dc d8e0f0 f0f4fc ffffff", TX.soft, 0.6);
  const INNER = M("c88c68 e4ac80 f8cc9c ffe4bc", TX.soft);
  const RING = M("56688c 7c90b4 a8bcd8 d4e2f4 ffffff", TX.brush, 1);
  const DOG = M("7c3c14 a85a1c d08028 ecA44c ffc878".toLowerCase(), TX.fur);
  const CREAM = M("c89c70 e8c498 fce4c0 fff4e0", TX.fur);
  const PANEL = M("243054 34446c 4c608c 6c84b0", TX.soft);
  function scene(f, t) {
    P("body", () => {
      for (const x of [32, 116]) rr(x, 142, 16, 9, 3, PANEL);
      rr(18, 18, 128, 128, 34, BODY);
      rr(18, 108, 128, 38, 16, M("7c8cb4 a4b4d4 c8d6ec e4ecf8", TX.soft, 0.4));
      line(24, 108, 140, 108, "#66749c", 2); line(26, 110, 138, 110, "#ffffff");
      rr(36, 117, 70, 22, 6, PANEL);
      for (let k = 0; k < 4; k++) { rr(41, 120 + k * 5, 60, 2, 1, "#141c38"); line(42, 122 + k * 5, 99, 122 + k * 5, "#8ca0c8"); }
      ell(126, 128, 10, 10, M("9c4c08 d8700c ff9c24 ffc860", TX.soft, 1)); line(126, 128, 130, 122, "#ffffff", 2);
      curve([[34, 36], [44, 26], [60, 23]], "#ffffff", 3);
    }, "#2c3458");
    P("ring", () => {
      ell(82, 66, 45, 45, RING);
      ell(82, 66, 38, 38, M("7c5c60 9c7c78 bc9c90"));
      ell(82, 67, 36, 36, INNER);
      for (let a = 0; a < 8; a++) { const x = 82 + Math.cos(a * TAU / 8 + 0.4) * 41.5, y = 66 + Math.sin(a * TAU / 8 + 0.4) * 41.5; ell(x, y, 2, 2, RING); }
    }, "#2c3458");
    const happy = f >= 20 && f < 34, sway = Math.round(Math.sin(t * 4));
    P("dog" + happy + sway, () => {
      ell(82, 93, 24, 15, DOG);
      ell(82, 95, 13, 11, CREAM);
      for (const s of [-1, 1]) { ell(82 + s * 13, 100, 7, 4.5, CREAM); line(82 + s * 13, 100, 82 + s * 13, 103, "#8c5c3c"); }
      ell(82, 65, 22, 20, DOG);
      for (const s of [-1, 1]) { ell(82 + s * (22 + sway * 0.5), 65 + sway, 8, 16, M("5c2810 84401a a85c24 c87c38", TX.fur), -s * 0.35); }
      ell(82, 74, 14, 11, CREAM);
      cap(82, 49, 82, 62, 3, 5, CREAM);
      for (const s of [-1, 1]) {
        const x = 82 + s * 10;
        if (happy) curve([[x - 4, 64], [x, 60], [x + 4, 64]], "#2c1408", 2);
        else { ell(x, 62, 3, 3.6, "#241008"); dot(x - 1, 60, "#ffffff", 1); }
        ell(82 + s * 16, 72, 3.6, 2.4, "#f08878");
      }
      ell(82, 70, 4.4, 3.2, "#2c1410"); dot(80, 69, "#8c6c68", 1);
      curve([[76, 76], [79, 78], [82, 74], [85, 78], [88, 76]], "#6c3420", 1);
      ell(82, 80, 3.6, 3.8, "#f4687c"); line(82, 78, 82, 82, "#c83c54");
    }, "#4a2010");
    // 温風の渦
    for (let k = 0; k < 3; k++) {
      const base = t * 2 + k * TAU / 3;
      for (let i = 0; i < 24; i++) {
        const a = base - i * 0.05, r = 33 - i * 0.12, x = 82 + Math.cos(a) * r, y = 67 + Math.sin(a) * r;
        const c = i < 7 ? "#ffffff" : i < 16 ? "#fff0b0" : "#ffb860";
        px(x, y, c); if (i < 15) px(x + Math.cos(a), y + Math.sin(a), c);
        if (i === 2) for (let j = 1; j < 5; j++) px(x - Math.cos(a) * j - Math.sin(a) * j * 0.3, y - Math.sin(a) * j + Math.cos(a) * j * 0.3, "#fff6d8");
      }
    }
    // ガラスの反射
    curve([[52, 62], [56, 46], [68, 36]], "#ffffff", 3);
    line(50, 70, 50, 74, "#ffffff", 3);
    curve([[108, 86], [102, 94], [94, 98]], "#fff4e4", 2);
    // 吹き出し口から出る風
    for (let k = 0; k < 3; k++) {
      const p = md(f + k * 8, 24) / 24, x = 52 + k * 19, y = 115 - p * 4;
      if (p < 0.8) curve([[x - 5, y], [x, y - 2], [x + 5, y]], "#ffb860", 2);
    }
    if (md(f, 16) < 10) dot(114, 118, "#40e880", 2.4); else dot(114, 118, "#1c8c50", 2.4);
    twinkle(f, 8, 134, 32, "#8cd8ff", 6);
    twinkle(f, 30, 28, 96, "#8cd8ff", 4);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return appl_electric_pet_dryer_box_hi;
},
function(){
const stat_japanese_origami_case_hi = (() => {
  // 折り紙の仕切りケース　12fps・48コマ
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

  const CASE = M("6c9cc4 94bcdc bcdcf0 dcf0fa ffffff", TX.flat);
  const PAPER = ["a81830 d83044 f4545c ff8c88", "b85004 e87810 ffa02c ffc870", "b08c00 e0bc08 ffe030 fff488", "1c7c24 30a834 58cc4c 94e878", "0c6ca0 1894cc 38bcec 84dcfc", "1c309c 2c4cc8 4c74ec 88a8fc", "5c1c94 7c30bc a054dc c48cf4"].map(c => M(c, TX.speck, 0.3));
  function sheet(i, curl) {
    const x = 28 + i * 3.4, y = 30 + i * 11.6, m = PAPER[i];
    poly([[x, y], [x + 92, y], [x + 92, y + 22], [x, y + 22]], m, 0.02);
    // 千代紙の柄
    for (let k = 0; k < 9; k++) {
      const cx = x + 8 + k * 10, cy = y + 6;
      if (i % 3 === 0) { for (let a = 0; a < 5; a++) dot(cx + Math.cos(a * TAU / 5) * 2.4, cy + Math.sin(a * TAU / 5) * 2.4, "#ffd8e0", 1.2); px(cx, cy, "#fff4a0"); }
      else if (i % 3 === 1) { line(cx - 3, cy + 2, cx, cy - 2, "#fff4d0"); line(cx, cy - 2, cx + 3, cy + 2, "#fff4d0"); }
      else { dot(cx, cy, "#e8fcff", 1.3); dot(cx + 5, cy + 3, "#e8fcff", 0.8); }
    }
    line(x + 1, y, x + 91, y, "#ffffff");
    // 右上の角がめくれる
    const c = Math.max(0, curl);
    if (c > 0) {
      poly([[x + 92 - c * 2, y - 1], [x + 93, y - 1], [x + 93, y + c + 2]], CASE, -0.05);
      poly([[x + 92 - c * 2, y], [x + 92, y + c + 2], [x + 92 - c * 2.3, y + c * 1.7 + 1]], M("d8d0c4 f0ece0 fffcf4"), 0.1);
      line(x + 92 - c * 2, y, x + 92, y + c + 2, "#8c6c78");
    }
  }
  function scene(f, t) {
    P("back", () => {
      poly([[20, 40], [126, 40], [126, 134], [20, 134]], CASE, -0.12);
      // 開いた蓋
      poly([[20, 40], [42, 14], [146, 14], [126, 40]], CASE, 0.18);
      poly([[28, 36], [45, 18], [136, 18], [120, 36]], CASE, -0.02);
      line(52, 34, 66, 20, "#ffffff", 3); line(62, 34, 76, 20, "#ffffff", 1);
      poly([[126, 40], [146, 26], [146, 128], [126, 146]], CASE, -0.2);
    }, "#2c4c7c");
    for (let i = 0; i < 7; i++) {
      const c = Math.round(Math.max(0, Math.sin(t * 2 - i * 0.7)) * 7);
      P("s" + i + "_" + c, () => sheet(i, c), "#3a1830");
    }
    P("front", () => {
      rr(16, 112, 114, 38, 4, CASE, 0.06);
      for (let i = 0; i < 7; i++) {
        const x = 22 + i * 15;
        rr(x, 116, 12, 24, 1, PAPER[6 - i], -0.02); rr(x, 116, 12, 4, 1, PAPER[6 - i], 0.3);
      }
      for (let x = 35; x < 120; x += 15) { line(x, 114, x, 143, "#dcf0fa", 2); line(x + 2, 114, x + 2, 143, "#6c9cc4"); }
      line(19, 113, 127, 113, "#ffffff", 2);
      line(20, 118, 20, 144, "#ffffff", 2);
      rr(56, 127, 36, 16, 3, M("c8c4bc eceae0 ffffff"));
      for (let i = 0; i < 4; i++) rr(60 + i * 8, 131, 5, 5, 1, PAPER[i * 2]);
      rr(62, 139, 24, 2, 1, "#7c8cac");
    }, "#2c4c7c");
    twinkle(f, 5, 134, 40, "#8cd8ff", 6);
    twinkle(f, 24, 24, 142, "#8cd8ff", 5);
    twinkle(f, 38, 72, 22, "#8cd8ff", 4);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return stat_japanese_origami_case_hi;
},
function(){
const furn_tansu_chest_iron_hi = (() => {
  // 仙台箪笥　12fps・48コマ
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

  const LAC = M("2e0806 50120c 761e12 9c2e18 c04824", TX.wood, 1);
  const IRON = M("0c0c14 1c1c28 323244 50506a 8084a4", TX.stone, 1);
  function scrollwork(x, y, sx, sy) {
    const at = a => a.map(([u, v]) => [x + u * sx, y + v * sy]);
    poly(at([[0, 0], [24, 0], [22, 5], [14, 5], [13, 10], [6, 11], [5, 22], [0, 24]]), IRON, 0.05);
    for (const [u, v] of [[3, 3], [17, 2.5], [3, 16]]) { ell(x + u * sx, y + v * sy, 1.6, 1.6, "#9ca0c0"); px(x + u * sx - 1, y + v * sy - 1, "#ffffff"); }
    ell(x + 8.5 * sx, y + 7 * sy, 2.2, 1.8, "#7c1c10");
    curve(at([[9, 3], [13, 3], [12, 6]]), "#8084a4", 1);
  }
  function handle(x, y, sw) {
    for (const s of [-1, 1]) { ell(x + s * 10, y, 4.4, 4.4, IRON); dot(x + s * 10 - 1, y - 1, "#b4b8d8", 0.8); }
    curve([[x - 10, y + 1], [x - 8 + sw, y + 7], [x + sw, y + 9], [x + 8 + sw, y + 7], [x + 10, y + 1]], "#14141e", 3);
    curve([[x - 8 + sw, y + 6], [x + sw, y + 8], [x + 6 + sw, y + 6]], "#8084a4", 1);
  }
  function scene(f, t) {
    P("case", () => {
      for (const x of [18, 126]) rr(x, 134, 20, 14, 3, IRON);
      poly([[16, 34], [28, 20], [136, 20], [148, 34]], LAC, 0.2);
      rr(16, 33, 132, 106, 3, LAC);
      rr(14, 31, 136, 7, 2, LAC, 0.18);
      for (const [y, h] of [[41, 32], [77, 28], [108, 27]]) {
        rr(21, y - 1, 122, h + 2, 2, "#1c0404");
        rr(23, y, 118, h, 2, LAC, 0.04);
        line(25, y + 2, 138, y + 2, "#e06830");
      }
      line(82, 108, 82, 134, "#1c0404", 2);
      scrollwork(16, 32, 1, 1); scrollwork(147, 32, -1, 1);
      scrollwork(16, 138, 1, -1); scrollwork(147, 138, -1, -1);
      scrollwork(28, 22, 0.6, 0.4); scrollwork(135, 22, -0.6, 0.4);
      for (const x of [23, 120]) for (const y of [77, 108]) { rr(x, y, 21, 7, 2, IRON); for (const u of [3, 10, 17]) dot(x + u, y + 3, "#9ca0c0", 1); }
      // 中央の丸錠前
      const cx = 82, cy = 56;
      for (let a = 0; a < 12; a++) ell(cx + Math.cos(a * TAU / 12) * 17, cy + Math.sin(a * TAU / 12) * 14, 4.4, 4, IRON);
      ell(cx, cy, 17, 14, IRON);
      for (let a = 0; a < 8; a++) ell(cx + Math.cos(a * TAU / 8 + 0.39) * 10.5, cy + Math.sin(a * TAU / 8 + 0.39) * 8.5, 2.4, 2.2, "#8c2414");
      ell(cx, cy, 6, 6, M("6a4210 a87820 e0b038 ffe488", TX.metal, 1));
      rr(cx - 1, cy - 3, 3, 7, 1, "#241404"); dot(cx, cy - 2, "#241404", 2);
      for (const x of [62, 102]) { ell(x, 52, 3.4, 3.4, IRON); dot(x - 1, 51, "#c8ccec", 0.8); }
    }, "#140202");
    const sw = Math.round(Math.sin(t * 2) * 2);
    P("h" + sw, () => {
      handle(48, 88, sw); handle(116, 88, sw);
      handle(52, 118, sw); handle(112, 118, sw);
    }, "#08080e");
    P("ring" + sw, () => {
      ell(82, 68, 3.4, 3.4, IRON);
      for (let a = 0; a < 28; a++) { const u = a / 28 * TAU; ell(82 + sw + Math.cos(u) * 9, 77 + Math.sin(u) * 8, 2, 2, IRON); }
      dot(79 + sw, 70, "#c8ccec", 1);
    }, "#08080e");
    // 漆の艶が走る
    const sweep = md(f, 48) * 7 - 40;
    for (let y = 33; y < 138; y++) for (let x = 17; x < 147; x++) {
      const d = x + y * 0.7 - sweep - 40;
      if (d >= 0 && d < 12) { const c = g[y * S + x]; if (c && (c & 255) > 45) g[y * S + x] = mix(c, hex("#ffd8b0"), d < 4 ? 0.34 : d > 7 && d < 10 ? 0.26 : 0.1); }
    }
    twinkle(f, 6, 92, 72, "#ffd84a", 6);
    twinkle(f, 22, 34, 24, "#ffb060", 5);
    twinkle(f, 36, 134, 112, "#ffb060", 5);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return furn_tansu_chest_iron_hi;
},
function(){
const dev_pipe_inspection_camera_hi = (() => {
  // 管内点検カメラ　12fps・48コマ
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

  const RED = M("6c0c10 981618 c42824 e84c38 ff8460", TX.gloss, 1);
  const YEL = M("9c6000 cc8c04 f4bc10 ffdc3c fff08c", TX.soft, 1);
  const STEEL = M("3c4864 5c6c8c 8c9cbc bcc8e0 eef4ff", TX.metal, 1);
  const DARK = M("141826 242a3e 3a425c 58627e", TX.speck, 0.6);
  function scene(f, t) {
    P("stand", () => {
      cap(42, 98, 22, 142, 4, 4, STEEL); cap(62, 98, 82, 142, 4, 4, STEEL);
      cap(16, 143, 90, 143, 4.5, 4.5, DARK);
      cap(52, 96, 52, 48, 3, 3, STEEL);
      cap(38, 44, 66, 44, 5, 5, DARK);
    }, "#10101c");
    P("reel", () => {
      ell(52, 96, 40, 40, RED);
      ell(52, 96, 32, 32, M("2c0408 48080c 6c1014"));
      for (let r = 29; r > 12; r -= 4.2) for (let a = 0; a < 120; a++) {
        const u = a / 120 * TAU;
        ell(52 + Math.cos(u) * r, 96 + Math.sin(u) * r, 2.2, 2.2, YEL);
      }
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.25; cap(52, 96, 52 + Math.cos(a) * 36, 96 + Math.sin(a) * 36, 4.5, 3.5, RED); }
      ell(52, 96, 13, 13, RED);
      ell(52, 96, 7, 7, STEEL); dot(52, 96, "#28304a", 2.4);
      for (let k = 0; k < 8; k++) dot(52 + Math.cos(k * TAU / 8) * 36, 96 + Math.sin(k * TAU / 8) * 36, "#ffc8b0", 1);
    }, "#280408");
    P("cable", () => {
      const pts = [[72, 120], [88, 134], [108, 138], [122, 128], [124, 114], [120, 104]];
      tube(pts, 4, 4, YEL);
      const q = spline(pts, 5);
      for (let i = 3; i < q.length - 2; i += 4) line(q[i][0] - 2, q[i][1] + 2, q[i][0] + 2, q[i][1] - 2, "#9c6000", 2);
      cap(120, 106, 121, 99, 6, 6, DARK);
    }, "#3a2004");
    const lamp = md(f, 24) < 17;
    P("head" + lamp, () => {
      cap(121, 100, 126, 90, 9, 12, STEEL);
      ell(127, 86, 17, 17, STEEL);
      ell(128, 85, 12.5, 12.5, DARK);
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ell(128 + Math.cos(a) * 9, 85 + Math.sin(a) * 9, 2.2, 2.2, lamp ? "#fff8c0" : "#8c8c70"); if (lamp) px(128 + Math.cos(a) * 9 - 1, 85 + Math.sin(a) * 9 - 1, "#ffffff"); }
      ell(128, 85, 6, 6, M("041c40 0c3c70 1c6cb0 60b4f0", TX.soft, 1));
      dot(126, 83, "#e0f8ff", 1.6);
    }, "#10182c");
    P("monitor", () => {
      cap(115, 56, 115, 62, 4, 4, STEEL); cap(102, 66, 128, 66, 3, 3, DARK);
      rr(80, 14, 70, 48, 6, STEEL);
      rr(85, 19, 60, 36, 3, M("04181c 083030 0c4444", TX.flat));
      ell(90, 58, 1.8, 1.8, "#40e880"); ell(98, 58, 1.8, 1.8, "#ffb030"); rr(126, 57, 16, 3, 1, "#3c4864");
    }, "#10182c");
    for (let x = 89; x < 143; x += 9) line(x, 21, x, 53, "#10545c");
    for (let y = 28; y < 52; y += 9) line(87, y, 142, y, "#10545c");
    let prev = null;
    for (let x = 87; x <= 142; x++) {
      const u = md(x - f * 1.0 * 1, 48);
      const y = Math.round(37 + Math.sin((x + f * 2) * TAU / 48 * 3) * 2 - (u > 18 && u < 30 ? Math.sin((u - 18) / 12 * TAU) * 13 : 0));
      if (prev !== null) { line(x - 1, prev + 1, x, y + 1, "#14a860"); line(x - 1, prev, x, y, "#7cffb0"); }
      prev = y;
    }
    line(88, 22, 98, 22, "#8cf0e8"); line(88, 22, 88, 29, "#8cf0e8");
    if (md(f, 16) < 9) dot(140, 24, "#ff4858", 2);
    if (lamp) for (const a of [-2.5, -1.5, -0.6, 0.15, 0.9]) { const r0 = 20, r1 = 25 + (md(f, 8) < 4 ? 2 : 0); line(127 + Math.cos(a) * r0, 86 + Math.sin(a) * r0, 127 + Math.cos(a) * r1, 86 + Math.sin(a) * r1, "#f0b820", 2); }
    twinkle(f, 2, 123, 79, "#fff070", 6);
    twinkle(f, 26, 28, 68, "#ff9070", 5);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return dev_pipe_inspection_camera_hi;
},
function(){
const street_ski_lift_ticket_gate_hi = (() => {
  // リフト改札機　12fps・48コマ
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

  const YEL = M("a86400 d49004 fcc010 ffdc40 fff094", TX.gloss, 1);
  const STEEL = M("3c4c6c 647898 94a8c8 c8d6ec f8fcff", TX.metal, 1);
  const SNOW = M("8ca4cc b4cae8 d8e8f8 f0f7ff ffffff", TX.speck);
  const BLUE = M("08388c 1058c4 2484ec 58b4ff a8e0ff", TX.soft, 1);
  const DARK = M("1c2034 2c3450 444e6c 606c8c", TX.soft);
  function arms(k) {
    const a0 = k / 48 * TAU / 3;
    const list = [0, 1, 2].map(i => { const a = a0 + i * TAU / 3 + 0.12; return { x: 78 + Math.cos(a) * 58, y: 90 + Math.sin(a) * 22, z: Math.sin(a) }; }).sort((a, b) => a.z - b.z);
    for (const e of list) {
      cap(78, 90, e.x, e.y, 5, 4.2, STEEL);
      ell(e.x, e.y, 6, 6, M("8c1018 c42428 f0483c ff8c70", TX.gloss, 1));
      line(78 + (e.x - 78) * 0.55, 90 + (e.y - 90) * 0.55 - 4, 78 + (e.x - 78) * 0.55 + 3, 90 + (e.y - 90) * 0.55 + 4, "#e8a000", 3);
    }
  }
  function scene(f, t) {
    P("snow", () => {
      ell(80, 137, 66, 14, SNOW);
      ell(36, 136, 20, 9, SNOW); ell(122, 134, 24, 10, SNOW);
    }, "#4a5c8c");
    P("post", () => {
      rr(52, 28, 50, 108, 9, YEL);
      poly([[100, 36], [112, 30], [112, 126], [100, 134]], YEL, -0.3);
      rr(56, 100, 42, 26, 3, DARK);
      for (let k = -2; k < 6; k++) poly([[60 + k * 9, 103], [65 + k * 9, 103], [53 + k * 9, 123], [48 + k * 9, 123]].map(p => [Math.max(58, Math.min(95, p[0])), p[1]]), YEL, 0.1);
      rr(60, 74, 34, 9, 3, DARK); rr(64, 77, 26, 2, 1, "#0c0e1c");
      ell(77, 53, 19, 19, STEEL);
      rr(50, 24, 54, 9, 4, DARK);
      for (const [x, y] of [[57, 37], [97, 37], [57, 95], [97, 95]]) { ell(x, y, 2, 2, STEEL); }
    }, "#3c2000");
    P("cap", () => {
      ell(78, 22, 29, 8, SNOW); ell(68, 19, 15, 8, SNOW); ell(90, 20, 13, 6, SNOW);
      for (const [x, l] of [[56, 9], [63, 5], [92, 7], [99, 11]]) poly([[x - 2.4, 28], [x + 2.4, 28], [x, 28 + l + 4]], M("78b4e4 a8d8f8 e4f6ff"), 0.2);
    }, "#4a5c8c");
    const on = md(f, 48) < 18, pulse = md(f, 48) < 6 ? md(f, 48) : 0;
    P("panel" + on, () => {
      ell(77, 53, 14.5, 14.5, on ? M("1478d8 38b4fc 80e4ff d8fcff", TX.soft, 1) : BLUE);
      for (let r = 4; r <= 10; r += 3) { const q = []; for (let a = -0.9; a <= 0.91; a += 0.3) q.push([72 + Math.cos(a) * r, 54 + Math.sin(a) * r]); path(q, "#ffffff", 2); }
      dot(72, 54, "#ffffff", 2);
    }, "#08244c");
    if (pulse) for (let a = 0; a < 16; a++) line(77 + Math.cos(a * TAU / 16) * (20 + pulse), 53 + Math.sin(a * TAU / 16) * (20 + pulse), 77 + Math.cos(a * TAU / 16) * (24 + pulse * 1.5), 53 + Math.sin(a * TAU / 16) * (24 + pulse * 1.5), "#30c4ff", 2);
    const spin = md(f - 8, 48), k = spin < 24 ? Math.round((1 - Math.cos(spin / 24 * Math.PI)) * 12) * 2 : 0;
    P("arm" + (k % 48), () => { arms(k % 48); ell(78, 90, 11, 11, STEEL); ell(78, 90, 5, 5, DARK); dot(76, 88, "#ffffff", 1.2); }, "#141c34");
    for (let i = 0; i < 12; i++) {
      const y = 20 + md(f * 2.5 + i * 37, 120), x = 14 + hash(i, 9) * 132 + Math.sin(t * 2 + i) * 4;
      if (x < 46 || x > 116) { dot(x, y, "#ffffff", i % 3 ? 1 : 1.8); px(x + 2, y + 1, "#8cb4e4"); px(x - 1, y + 2, "#8cb4e4"); }
    }
    twinkle(f, 0, 90, 42, "#60d8ff", 7);
    twinkle(f, 24, 34, 134, "#8cd8ff", 4);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return street_ski_lift_ticket_gate_hi;
},
function(){
const sci_seismic_wave_globe_hi = (() => {
  // 地震波の地球断面　12fps・48コマ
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

  const SEA = M("0c2c6c 14489c 2070cc 3c98e8 78c4f8", TX.soft, 0.8);
  const LAND = M("145c28 24843c 40a848 74c858", TX.speck);
  const LAYERS = [
    [60, M("5c2c14 7c3c1c 9c5024 b86830", TX.stone)],
    [56, M("8c2408 b4380c d85014 f07424", TX.stone)],
    [44, M("a83c04 d45808 f47c10 ff9c28", TX.speck)],
    [31, M("c87404 f09c08 ffc020 ffdc50", TX.soft)],
    [15, M("f0b830 ffd858 fff098 fffce0", TX.soft)]];
  const CX = 82, CY = 87;
  function scene(f, t) {
    P("globe", () => {
      ell(CX, CY, 66, 66, SEA);
      ell(34, 62, 9, 17, LAND, 0.5); ell(30, 100, 7, 14, LAND, -0.4); ell(134, 70, 8, 19, LAND, -0.45); ell(132, 112, 7, 10, LAND, 0.6); ell(46, 36, 12, 6, LAND, -0.6);
      for (const [r, m] of LAYERS) area(CX - r, CY - r, CX + r, CY + r, m, (x, y) => {
        const d = Math.hypot(x - CX, y - CY);
        if (d > r) return null;
        return 0.62 - (x - CX + y - CY) / r * 0.16 + (d > r - 3 ? -0.24 : d > r - 6 ? 0.1 : 0);
      });
    }, "#08163c");
    const p = md(f, 24) / 24;
    // P波（黄）：核で屈折しながら反対側へ
    const sx = CX, sy = CY - 58;
    for (const [off, c, c2] of [[0, "#fff870", "#c84c00"], [0.34, "#fff870", "#c84c00"], [0.67, "#fffff0", "#e07000"]]) {
      const r = 8 + md(p + off, 1) * 112;
      for (let a = 0.02; a < Math.PI - 0.02; a += 0.008) {
        let x = sx + Math.cos(a) * r, y = sy + Math.sin(a) * r;
        const inCore = Math.hypot(x - CX, y - CY) < 31;
        if (inCore) y -= (1 - Math.hypot(x - CX, y - CY) / 31) * 13;
        if (Math.hypot(x - CX, y - CY) > 57) continue;
        px(x, y, c); px(x, y + 1, c); px(x, y + 2, c2);
      }
    }
    // S波（赤）：液体の外核は通れない
    for (const off of [0.17, 0.67]) {
      const r = 6 + md(p + off, 1) * 66;
      for (let a = -0.1; a < Math.PI + 0.1; a += 0.01) {
        const w = Math.sin(a * 26) * 2, x = sx + Math.cos(a) * (r + w), y = sy + Math.sin(a) * (r + w);
        const d = Math.hypot(x - CX, y - CY);
        if (d > 56 || d < 32) continue;
        px(x, y, "#ff2848"); px(x, y + 1, "#ff2848"); px(x, y - 1, "#ffc0c0"); px(x, y + 2, "#8c0828");
      }
    }
    const beat = md(f, 12) < 6;
    P("epi" + beat, () => {
      const pts = [];
      for (let i = 0; i < 16; i++) { const r = i % 2 ? 5 : beat ? 14 : 11; pts.push([CX + Math.sin(i * TAU / 16) * r, 28 - Math.cos(i * TAU / 16) * r]); }
      poly(pts, M("c80c20 f02c30 ff6050", TX.flat), 0.1);
      ell(CX, 28, 4.5, 4.5, M("ffb020 ffe050 fffcc0"));
    }, "#480010");
    for (const s of [-1, 1]) { const x = CX + s * (21 + (beat ? 2 : 0)); curve([[x - s * 2, 19], [x + s * 2, 25], [x - s * 2, 31]], "#ff4858", 2); }
    twinkle(f, 12, 128, 38, "#8cd8ff", 6);
    twinkle(f, 34, 30, 138, "#8cd8ff", 5);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return sci_seismic_wave_globe_hi;
}
]);
