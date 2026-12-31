window.pixelBatch("8231-hi",[
function(){
const english_brick_folly_tower_hi = (() => {
  // 丘に建つ丸窓の小さな石造り装飾小塔　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 48;
  const stone = M("4a4054 6c6274 948a94 bcb2b0 ded6cc f4efe2", TX.stone);
  const brick = M("3c1010 5e1c14 842c1a a84224 c65e32 e08448", TX.speck);
  const turf = M("123018 1e4a20 30682a 4c8a34 74ac44 a8ce62", TX.fur);
  const leafA = M("0e3420 185028 287030 44943a 6cba48 a8dc66", TX.plain);
  const leafB = M("123a18 225820 367a26 569e2c 86c23a bce458", TX.plain);
  const vine = M("2c1c0c 4a3014 6c4a20", TX.plain);

  // 八角塔の三面（左・正面・右）を煉瓦で積む
  function faces() {
    const sh = x => (x < 66 ? 0.66 : x < 100 ? 0.54 : 0.3);
    area(52, 46, 112, 137, brick, (x, y) => {
      const u = (x - 82) / 30;
      if (Math.abs(u) > 1) return null;
      const edge = x < 66 ? (66 - x) * 0.35 : x > 99 ? (x - 99) * 0.35 : 0;
      const bottom = 137 - edge, top = 49 - edge * 0.6;
      if (y > bottom || y < top) return null;
      const yy = y + Math.round(edge * (y > 92 ? -1 : 0.6));
      const row = Math.floor(yy / 6), off = (row & 1) * 6;
      const mortar = yy % 6 === 0 || (x + off) % 12 === 0;
      let v = sh(x) + (hash(Math.floor((x + off) / 12), row) - 0.5) * 0.3;
      if (mortar) v += 0.24;
      else if (yy % 6 === 1) v += 0.1;
      if (y < 56) v -= 0.18;
      return v;
    });
    line(66, 50, 66, 137, "e08448");
    line(99, 50, 99, 137, "3c1010", 2);
  }

  function ivyLeaf(x, y, a, s, m) {
    const p = [[0, -s], [s * 0.45, -s * 0.35], [s, -s * 0.15], [s * 0.45, s * 0.3], [s * 0.3, s * 0.8], [0, s * 0.5], [-s * 0.3, s * 0.8], [-s * 0.45, s * 0.3], [-s, -s * 0.15], [-s * 0.45, -s * 0.35]];
    poly(rot(p.map(q => [q[0] + x, q[1] + y]), x, y, a), m, 2, 0.7);
    line(x, y - s * 0.6, x, y + s * 0.3, m.r[m.r.length - 2]);
  }

  const ivy = [[54, 134], [58, 127], [52, 121], [60, 117], [56, 109], [53, 100], [61, 101], [57, 92], [64, 87], [55, 83], [58, 74], [66, 70], [60, 64], [69, 60], [76, 56], [65, 132], [72, 135], [67, 123], [110, 132], [103, 134], [108, 123], [111, 114], [104, 118], [109, 104], [105, 96], [111, 90], [96, 134], [53, 67], [63, 55], [85, 58], [108, 80]];

  function scene(t, k) {
    layer("hill", () => {
      part(() => shape(14, 122, 150, 154, (x, y) => {
        const u = (x - 82) / 68, v = (y - 152) / 27;
        return u * u + v * v <= 1 && y <= 153;
      }, turf, 3, 0.68));
      for (let i = 0; i < 70; i++) {
        const x = 24 + hash(i, 1) * 116, y = 137 + hash(2, i) * 12;
        line(x, y, x - 1, y - 3, i % 2 ? "a8ce62" : "1e4a20");
      }
      for (let i = 0; i < 9; i++) {
        const x = 26 + i * 14 + (i % 2) * 5, y = 141 + (i * 7) % 9;
        ell(x, y, 2, 2, i % 3 ? "fff6d8" : "ffb0c8"); px(x, y, "e8a020");
      }
    });
    layer("tower", () => {
      part(faces);
      // 胸壁の張り出しと鋸歯
      part(() => {
        for (const [x, y] of [[47, 27], [63, 30], [79, 31], [95, 30], [109, 27]]) {
          box(x, y, 9, 17, 1, brick, 2, 0.66);
          box(x - 1, y - 3, 11, 5, 1, stone, 1, 0.8);
        }
        poly([[46, 41], [66, 44], [98, 44], [118, 41], [116, 50], [98, 54], [66, 54], [48, 50]], stone, 2, 0.7);
        for (let x = 54; x < 112; x += 10) line(x, 45, x, 52, "6c6274");
        for (let x = 52; x < 114; x += 7) box(x, 53, 4, 5, 1, stone, 1, 0.55);
      });
      // 腰帯と礎石
      part(() => poly([[50, 93], [66, 96], [99, 96], [114, 93], [114, 98], [99, 101], [66, 101], [50, 98]], stone, 1, 0.7));
      part(() => {
        for (let x = 48, i = 0; x < 114; x += 11, i++) box(x, 132 + (x > 62 && x < 100 ? 3 : 0), 10, 9, 2, stone, 2, 0.55 + (i % 3) * 0.07);
      });
      // 扉
      part(() => {
        ell(82, 118, 12, 12, stone);
        box(70, 118, 25, 22, 0, stone, 2, 0.66);
      });
      ell(82, 119, 8.5, 9, M("241008 3e1e0c 5c3010 7c461a 9c622a", TX.grainV));
      box(74, 119, 17, 21, 0, M("241008 3e1e0c 5c3010 7c461a 9c622a", TX.grainV), 1, 0.66);
      line(82, 111, 82, 139, "241008"); rect(85, 127, 2, 3, "ffd860");
      for (const y of [121, 133]) line(74, y, 80, y, "2a2430", 2);
      // 丸い飾り窓の石枠
      part(() => ell(82, 76, 15, 15, stone));
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(82 + Math.cos(a) * 11, 76 + Math.sin(a) * 11, 82 + Math.cos(a) * 15, 76 + Math.sin(a) * 15, "6c6274"); }
      // 矢狭間
      box(56, 66, 4, 14, 2, M("12081a 241430", TX.plain), 0);
      box(104, 66, 4, 14, 2, M("12081a 241430", TX.plain), 0);
    });
    const glow = 0.5 + 0.5 * Math.sin(k * TAU);
    ell(82, 76, 11, 11, "2a1830");
    for (let y = 66; y <= 86; y++) for (let x = 72; x <= 92; x++) {
      const dx = x - 82, dy = y - 76, d = Math.hypot(dx, dy);
      if (d > 10) continue;
      const seg = Math.floor((Math.atan2(dy, dx) / TAU + 0.5) * 8) % 8;
      let c = d < 4.5 ? "ffe060" : ["f08830", "58b4e8", "f0c040", "e05868"][seg % 4];
      c = mix(c, "fff4c8", Math.max(0, glow * 0.55 - d * 0.025));
      if (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy) || Math.abs(d - 5) < 0.6) c = d < 4.5 ? C("c07818") : C("3a2430");
      px(x, y, c);
    }
    rect(77, 70, 3, 2, "ffffff");
    // 旗竿と小旗
    line(82, 30, 82, 12, "8c8298", 2);
    ell(83, 12, 2.5, 2.5, "ffd444");
    part(() => {
      const w = i => Math.sin(k * TAU * 2 - i * 0.7) * 2.5;
      poly([[84, 15], [94, 15 + w(1)], [106, 19 + w(3)], [94, 23 + w(1)], [84, 24]], M("6c0c20 a8182c dc3840 ff6c5c", TX.weave), 2, 0.7);
    });
    // 蔦
    layer("stems", () => {
      curve([[56, 139], [57, 122], [54, 104], [60, 90], [57, 76], [66, 62], [78, 57]], vine.r[2], 2);
      curve([[108, 139], [110, 120], [105, 104], [110, 86]], vine.r[2], 2);
      curve([[58, 130], [70, 137]], vine.r[1], 2);
    });
    for (let i = 0; i < ivy.length; i++) {
      const [x, y] = ivy[i];
      const sway = Math.round(Math.sin(k * TAU * 2 + x * 0.09 + y * 0.05) * 1.4);
      const v = i % 3;
      layer("leaf" + v + (i % 2), () => ivyLeaf(40, 40, (v - 1) * 0.55, 6.5 + (i % 2), v === 1 ? leafB : leafA), x - 40 + sway, y - 40);
    }
    for (let i = 0; i < 4; i++) {
      const p = (k + i / 4) % 1;
      const x = 122 + Math.sin(p * TAU + i) * 8 + p * 14, y = 92 + p * 40 + i * 3;
      part(() => ell(x, y, 3.2, 1.8, leafB, p * TAU * 2), { shadow: false });
    }
    twinkle(t, LOOP, 4, 77, 71, 7);
    twinkle(t, LOOP, 28, 89, 82, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return english_brick_folly_tower_hi;
},
function(){
const volcanic_pumice_club_hi = (() => {
  // 赤熱の亀裂が走る黒溶岩の魔導戦棍　12fps・24コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 24;
  const rock = M("08060c 130f18 201a24 2f2834 433a48 5e5262 82748a", TX.pore, 0.5);
  const grip = M("1c0e0a 331a10 4e2a18 6c4024 8c5a32", TX.leather);
  const iron = M("181420 2e2838 4a4256 6c647a 9a92a8 cfc8dc", TX.brush, 1);
  const lava = ["7a0c06", "c4200a", "f04c0c", "ff8c14", "ffc830", "fff2a0"];

  // 多孔質の塊の輪郭
  function headShape(x, y) {
    const u = x - 100, v = y - 58, a = Math.atan2(v, u);
    const r = 40 + Math.sin(a * 7 + 1) * 2.6 + Math.sin(a * 11 + 4) * 1.8 + Math.sin(a * 3) * 2;
    return u * u + v * v <= r * r;
  }

  const cracks = [
    [[70, 82], [80, 74], [86, 64], [97, 60], [104, 48], [115, 44], [122, 32], [131, 30]],
    [[86, 64], [80, 52], [82, 42], [74, 33]],
    [[97, 60], [108, 68], [120, 68], [128, 76], [138, 74]],
    [[108, 68], [106, 80], [112, 88], [110, 96]],
    [[104, 48], [96, 37], [99, 27], [94, 20]],
    [[82, 42], [92, 37]],
    [[120, 68], [126, 56], [138, 52]],
    [[86, 64], [92, 78], [88, 90]]
  ];

  function scene(t, k) {
    const beat = Math.pow(0.5 + 0.5 * Math.sin(k * TAU), 1.6);
    layer("handle", () => {
      part(() => tube([[82, 78], [56, 104], [34, 130]], 7.5, 6.5, grip));
      for (let i = 0; i < 9; i++) {
        const x = 68 - i * 4.2, y = 92 + i * 4.4;
        line(x - 5, y - 5, x + 5, y + 5, "1c0e0a", 2);
        line(x - 5, y - 7, x + 4, y + 2, "b07c48");
      }
      part(() => cap(72, 85, 82, 96, 2, 2, iron));
      part(() => cap(66, 79, 88, 102, 4.5, 4.5, iron));
      part(() => { ell(31, 134, 11, 11, iron); ell(31, 134, 6, 6, M("2c0806 601008 a82010", TX.plain)); });
      for (const [x, y] of [[71, 84], [77, 91], [83, 97]]) ell(x, y, 2, 2, iron);
      tube([[28, 143], [20, 148], [15, 143]], 2.5, 1, M("5c0c10 9c1c1c d83c28", TX.weave));
    });
    layer("rock", () => {
      part(() => {
        for (const [x, y, ax, ay] of [[68, 30, -8, -7], [108, 18, 4, -8], [138, 44, 11, -4], [136, 88, 8, 7], [60, 58, -11, 0], [112, 98, 2, 9]]) {
          poly([[x - ay * 0.8, y + ax * 0.8], [x + ax, y + ay], [x + ay * 0.8, y - ax * 0.8], [x - ax, y - ay]], rock, 2, 0.6);
        }
      });
      part(() => area(56, 14, 144, 102, rock, (x, y) => {
        if (!headShape(x, y)) return null;
        const u = (x - 100) / 42, v = (y - 58) / 42, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // 凹凸の面ごとに明るさを変える
        const e = noise(x * 0.11, y * 0.11) - noise(x * 0.11 + 0.35, y * 0.11 + 0.4);
        return 0.1 + 0.72 * Math.max(0, -0.46 * u - 0.58 * v + 0.67 * z) + e * 1.1;
      }));
      for (let i = 0; i < 46; i++) {
        const x = 66 + hash(i, 21) * 68, y = 24 + hash(33, i) * 68, r = 1 + hash(i, 4) * 2.4;
        if (!headShape(x + r + 2, y + r + 2) || !headShape(x - r - 2, y - r - 2)) continue;
        ell(x, y, r, r * 0.8, "08060c");
        line(x - r * 0.5, y + r * 0.8 + 0.5, x + r, y + r * 0.6, "82748a");
      }
    });
    // 脈打つ亀裂
    for (let c = 0; c < cracks.length; c++) {
      const p = cracks[c], q = [];
      for (let i = 0; i < p.length - 1; i++) {
        const [x0, y0] = p[i], [x1, y1] = p[i + 1];
        q.push(p[i], [(x0 + x1) / 2 + (hash(c, i) - 0.5) * 5, (y0 + y1) / 2 + (hash(i, c) - 0.5) * 5]);
      }
      q.push(p[p.length - 1]);
      const thick = c < 3 ? 4 : 3;
      for (let i = 0; i < q.length - 1; i++) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], lava[1], thick + (beat > 0.55 ? 1 : 0));
      for (let i = 0; i < q.length - 1; i++) {
        const wave = 0.5 + 0.5 * Math.sin(k * TAU * 2 - i * 0.9 - c);
        line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], lava[2 + Math.round(wave * 2)], thick > 3 ? 2 : 1);
      }
    }
    // 亀裂の周りの照り返し
    const hot = C("ff5a10");
    for (let y = 15; y < 100; y++) for (let x = 58; x < 142; x++) {
      const i = y * N + x, c = fb[i];
      if (!c || (c & 255) > 140) continue;
      const near = r => [i - r, i + r, i - r * N, i + r * N].some(j => (fb[j] & 255) > 180);
      if (near(1)) fb[i] = mix(c, hot, 0.3 + beat * 0.35);
      else if (beat > 0.35 && near(3) && ((x + y) & 1)) fb[i] = mix(c, hot, beat * 0.45);
    }
    if (beat > 0.6) { blob(97, 60, 2, "fff8c8"); blob(108, 68, 1.5, "fff8c8"); blob(86, 64, 1.5, "fff8c8"); }
    // 火の粉
    for (let i = 0; i < 12; i++) {
      const p = (k + i * 0.29) % 1;
      const x = 58 + (i * 37) % 86 + Math.sin(p * TAU + i) * 5, y = 52 + (i * 23) % 44 - p * 38;
      if (p > 0.85 || y < 14) continue;
      const s = p < 0.55 ? 2 : 1;
      for (let j = -1; j <= s; j++) for (let l = -1; l <= s; l++) if (j >= 0 && j < s || l >= 0 && l < s) dotL(x + j, y + l, "8a1c08");
      for (let j = 0; j < s; j++) for (let l = 0; l < s; l++) dotL(x + j, y + l, p < 0.3 ? "ffd040" : "ff6a10");
    }
    twinkle(t, LOOP, 3, 31, 130, 4, "ffb060");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return volcanic_pumice_club_hi;
},
function(){
const porcelain_berry_twig_hi = (() => {
  // ターコイズと紫の磁器玉が実る野葡萄　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 48;
  const bark = M("2a140e 44241a 623a24 865632 aa7a48", TX.wood);
  const leaf = M("0c3024 14482c 20662e 348832 56aa38 88cc48 c4ea70", TX.soft);
  const leaf2 = M("10382e 1a5436 2a763a 449a3e 70bc44 a8da58 dcf288", TX.soft);
  const berries = [
    M("07546c 0c82a0 14b0c4 46d8dc 96f4ea e4fffa", TX.plain, 1.6),
    M("352268 553c9c 7c62c8 a68ce8 ccb8fc f4ecff", TX.plain, 1.6),
    M("6c1848 a0306a d25490 f482b2 ffb4d2 ffe8f2", TX.plain, 1.6),
    M("10307c 1c50b4 2c78e0 56a8f8 9cd4ff e8f8ff", TX.plain, 1.6)
  ];

  // 切れ込みのある葡萄の葉
  function grapeLeaf(x, y, a, s, m) {
    const shp = [[0, 1.0], [0.34, 0.72], [0.8, 0.8], [0.72, 0.42], [1.08, 0.04], [0.62, -0.02], [0.82, -0.5], [0.34, -0.42], [0.22, -0.74], [0, -1.12], [-0.22, -0.74], [-0.34, -0.42], [-0.82, -0.5], [-0.62, -0.02], [-1.08, 0.04], [-0.72, 0.42], [-0.8, 0.8], [-0.34, 0.72]];
    const at = p => rot([[x + p[0] * s, y + p[1] * s]], x, y, a)[0];
    poly(shp.map(at), m, 2, 0.68);
    const root = at([0, 0.72]);
    for (const tip of [[0, -0.9], [0.82, 0.04], [-0.82, 0.04], [0.56, -0.36], [-0.56, -0.36], [0.56, 0.6], [-0.56, 0.6]]) {
      const e = at(tip), mid = at([tip[0] * 0.4, tip[1] * 0.4 + 0.22]);
      curve([root, mid, e], m.r[m.r.length - 3], 1);
    }
    line(root[0], root[1], at([0, -0.5])[0], at([0, -0.5])[1], m.r[m.r.length - 2], 2);
  }

  function berry(x, y, r, v, seed) {
    layer("berry" + v + ":" + r, () => {
      ell(40, 40, r, r, berries[v]);
      rect(40 - r * 0.5, 40 - r * 0.55, Math.max(2, r * 0.3), 2, "ffffff");
      rect(40 - r * 0.55, 40 - r * 0.55 + 2, 2, 2, "ffffff");
      px(40 + r * 0.45, 40 + r * 0.45, "ffffff");
      // 磁器らしい細かな斑点
      for (let i = 0; i < 8; i++) {
        const a = i * 2.4 + v, q = Math.sqrt((i + 1) / 10) * r * 0.82;
        px(40 + Math.cos(a) * q, 40 + Math.sin(a) * q, berries[v].r[i % 2 ? 1 : 3]);
      }
      ell(40 + r * 0.12, 40 + r * 0.7, 1.3, 1, "4a2c1c");
    }, x - 40, y - 40);
  }

  const bunch = [
    [58, 80, 9, 1], [74, 74, 10, 0], [67, 94, 11, 2], [51, 94, 8, 3], [83, 89, 9, 1], [55, 109, 10, 0], [76, 110, 9, 3], [66, 124, 9, 1], [63, 137, 7, 2], [84, 103, 7, 0],
    [111, 78, 9, 2], [125, 87, 10, 0], [108, 95, 8, 1], [120, 103, 9, 3], [134, 101, 7, 2], [112, 114, 8, 0], [126, 117, 7, 1], [117, 128, 6, 2]
  ];

  function scene(t, k) {
    const sway = Math.sin(k * TAU);
    layer("vine", () => {
      part(() => tube([[14, 46], [34, 50], [52, 42], [74, 50], [96, 40], [118, 46], [136, 34], [146, 20]], 5.5, 2, bark));
      curve([[18, 45], [34, 48], [52, 40], [74, 47], [96, 37], [118, 43], [136, 31]], "c89a60", 1);
      tube([[68, 48], [66, 60], [66, 76]], 2.6, 1.6, bark);
      tube([[108, 42], [114, 56], [116, 76]], 2.6, 1.6, bark);
      // 巻きひげ
      const tendril = (x, y, dir) => {
        const p = [[x, y]];
        for (let i = 1; i <= 26; i++) { const a = i * 0.52, r = 11 - i * 0.37; p.push([x + dir * (i * 0.5 + Math.sin(a) * r), y - 9 + Math.cos(a) * r]); }
        curve(p, "6ca83c", 2);
      };
      tendril(36, 52, -1);
      tendril(120, 46, 1);
    });
    layer("leafA", () => grapeLeaf(36, 32, -0.5, 22, leaf), Math.round(sway * 1.4), 0);
    layer("leafB", () => grapeLeaf(92, 27, 0.12, 24, leaf2), Math.round(Math.sin(k * TAU + 1.6) * 1.4), 0);
    layer("leafC", () => grapeLeaf(133, 56, 0.9, 19, leaf), 0, Math.round(Math.sin(k * TAU + 3) * 1.3));
    layer("leafD", () => grapeLeaf(31, 73, -1.15, 17, leaf2), 0, Math.round(Math.sin(k * TAU + 4.2) * 1.3));
    layer("leafE", () => grapeLeaf(92, 62, 2.7, 14, leaf), Math.round(Math.sin(k * TAU + 2.4)), 0);
    const offset = i => {
      const [x, y] = bunch[i];
      return [Math.round(Math.sin(k * TAU + (x > 98 ? 2.2 : 0)) * 3.6 * (y - 60) / 70), Math.round(Math.sin(k * TAU * 2 + i * 1.3) * 0.7)];
    };
    // 房の軸は実の後ろに先に描く
    for (let i = 0; i < bunch.length; i++) {
      const [x, y] = bunch[i], [dx, dy] = offset(i);
      curve([[x > 98 ? 115 : 67, 70], [x + dx, y - 12 + dy], [x + dx, y + dy]], "5c8c30", 2);
    }
    for (let i = 0; i < bunch.length; i++) {
      const [x, y, r, v] = bunch[i];
      const [dx, dy] = offset(i);
      berry(x + dx, y + dy, r, v, i);
    }
    const at = (i, a, b) => { const [x, y, r] = bunch[i]; const d = Math.round(Math.sin(k * TAU + (x > 98 ? 2.2 : 0)) * 3.6 * (y - 60) / 70); twinkle(t, LOOP, a, x + d - r * 0.4, y - r * 0.4, b, "bff8ff"); };
    at(1, 2, 7); at(11, 14, 7); at(2, 24, 6); at(10, 34, 5); at(7, 40, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return porcelain_berry_twig_hi;
},
function(){
const mon_vinyl_record_phantom_hi = (() => {
  // 虹色音盤を体に宿すくるくる音盤精霊　12fps・24コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 24;
  const vinyl = M("06040c 0e0b18 1a1628 28223c 3c3456 564c76", TX.plain);
  const label = M("5c0818 8c0e20 c01c2c e83c40 ff6c60 ffa894", TX.soft, 1);
  const glove = M("8c88ac bcb8d8 e4e2f4 ffffff", TX.plain);
  const hues = ["ff4c6c", "ff9c30", "ffe040", "6cec5c", "30e4e0", "4c94ff", "a46cff", "ff66d0"];

  function note(x, y, double) {
    part(() => {
      ell(x, y, 4.6, 3.4, M("c4c8ec ffffff ffffff", TX.plain), -0.35);
      line(x + 4, y, x + 4, y - 15, "ffffff", 2);
      if (double) {
        ell(x + 13, y - 3, 4.6, 3.4, M("c4c8ec ffffff ffffff", TX.plain), -0.35);
        line(x + 17, y - 3, x + 17, y - 18, "ffffff", 2);
        line(x + 4, y - 15, x + 18, y - 18, "ffffff", 3);
      } else {
        curve([[x + 5, y - 15], [x + 10, y - 11], [x + 10, y - 6]], "ffffff", 3);
      }
    }, { shadow: false });
  }

  function scene(t, k) {
    const cx = 82, cy = 80 + Math.round(Math.sin(k * TAU) * 3);
    const spin = k * TAU;
    // くるくる回る風の帯
    for (let i = 0; i < 3; i++) {
      const a = spin + i * TAU / 3, p = [];
      for (let j = 0; j <= 10; j++) { const q = a - j * 0.085; p.push([cx + Math.cos(q) * (64 - j * 0.1), cy + Math.sin(q) * (64 - j * 0.1)]); }
      curve(p.slice(0, 6), "b8ecff", 3);
      curve(p.slice(5), "7cb4e8", 1);
    }
    // 盤の下の影
    ell(cx, 151, 30 - Math.sin(k * TAU) * 3, 4, "4a4468");
    // 小さな手足
    for (const s of [-1, 1]) {
      const w = Math.sin(k * TAU * 2 + (s > 0 ? Math.PI : 0)) * 5;
      part(() => {
        curve([[cx + s * 46, cy + 16], [cx + s * 58, cy + 16 + w * 0.4], [cx + s * 63, cy + 6 + w]], "28223c", 4);
      });
      part(() => { ell(cx + s * 64, cy + 3 + w, 7, 7, glove); ell(cx + s * 59, cy + 1 + w, 3, 3, glove); });
      part(() => {
        cap(cx + s * 16, cy + 50, cx + s * 20, cy + 61 + w * 0.3, 3, 3, vinyl);
        ell(cx + s * 24, cy + 63 + w * 0.3, 9, 5, label);
      });
    }
    // レコード盤
    layer("disc", () => ell(82, 80, 55, 55, vinyl), 0, cy - 80);
    layer("grooves", () => {
      for (let y = 25; y <= 135; y++) for (let x = 27; x <= 137; x++) {
        const dx = x - 82, dy = y - 80, d = Math.hypot(dx, dy);
        if (d > 53 || d < 29) continue;
        if (Math.floor(d) % 4 === 0) px(x, y, "06040c");
        else if (Math.floor(d) % 4 === 1 && dx + dy < -12) px(x, y, "564c76");
      }
    }, 0, cy - 80, { line: false, shadow: false });
    // 溝に走る虹色の反射（盤と一緒に回る）
    for (let y = -53; y <= 53; y++) {
      for (let x = -53; x <= 53; x++) {
        const d2 = x * x + y * y;
        if (d2 > 2809 || d2 < 841) continue;
        const d = Math.sqrt(d2), a = Math.atan2(y, x);
        const rel = ((a - spin) % Math.PI + Math.PI) % Math.PI;
        const w = Math.abs(rel - Math.PI / 2);
        if (w > 0.62 || Math.floor(d) % 4 === 0) continue;
        const hue = hues[((Math.floor((d - 29) / 3.2 + (rel - 0.9) * 5) % 8) + 8) % 8];
        if (w < 0.42 || ((x + y) & 1)) px(cx + x, cy + y, w < 0.12 ? mix(hue, "ffffff", 0.55) : mix(hue, "141028", w * 0.7));
      }
    }
    // 中央ラベル
    layer("label", () => {
      part(() => ell(82, 80, 28, 28, label));
      for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; px(82 + Math.cos(a) * 25, 80 + Math.sin(a) * 25, "ffd060"); }
    }, 0, cy - 80);
    for (let i = 0; i < 3; i++) {
      const a = spin + i * TAU / 3;
      const x = cx + Math.cos(a) * 21.5, y = cy + Math.sin(a) * 21.5;
      ell(x, y, 2.2, 2.2, i ? "ffd060" : "fff4d0");
    }
    const blink = t >= 17 && t < 19;
    for (const s of [-1, 1]) {
      const ex = cx + s * 10, ey = cy - 4;
      if (blink) { curve([[ex - 6, ey], [ex, ey + 3], [ex + 6, ey]], "2a0410", 2); continue; }
      part(() => ell(ex, ey, 6.5, 9, M("e4e0f4 ffffff ffffff", TX.plain)), { shadow: false });
      ell(ex - s, ey + 1, 4.5, 6.5, "1c0c2c");
      ell(ex - s, ey + 4, 2.5, 2.5, "5c3c8c");
      rect(ex - s - 3, ey - 4, 3, 3, "ffffff");
      px(ex - s + 2, ey + 4, "ffffff");
    }
    for (const s of [-1, 1]) ell(cx + s * 18, cy + 8, 4.5, 2.5, "ff9ca8");
    part(() => { poly(spline([[cx - 8, cy + 8], [cx, cy + 10], [cx + 8, cy + 8], [cx + 4, cy + 17], [cx - 4, cy + 17], [cx - 8, cy + 8]], 4), M("4a0414 6c0c20", TX.plain), 0); }, { shadow: false });
    ell(cx, cy + 15, 3.5, 2, "ff8494");
    // 飛び出す音符
    const starts = [[-54, -34, -1], [46, -44, 1], [56, 36, 1], [-58, 38, -1]];
    for (let i = 0; i < 4; i++) {
      const p = (k + i / 4) % 1;
      const [ox, oy, s] = starts[i];
      const x = cx + ox * (0.78 + p * 0.28) - (s > 0 ? 4 : 2), y = 80 + oy * (0.8 + p * 0.3) - p * 6;
      if (p < 0.88) note(Math.max(13, Math.min(132, x)), Math.max(27, y), i % 2 === 0);
      else star(x + 4, y - 6, 4, "d8e8ff");
    }
    twinkle(t, LOOP, 2, cx - 34, cy - 30, 7, "d0f0ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return mon_vinyl_record_phantom_hi;
},
function(){
const pendulum_frisbee_ride_hi = (() => {
  // 円盤が回り大揺れする振り子遊具　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 48;
  const white = M("5a5e8a 8a90b8 b6bcda dee3f4 f8faff ffffff", TX.brush, 0.8);
  const steel = M("26304e 3e4c74 5a6c98 8092bc b0c0e0", TX.brush, 1);
  const deck = M("28304c 3c4668 565f86 7880a6 a0a8c8", TX.speck);
  const red = M("5c0a20 96142c cc2434 f04a3c ff8c60", TX.soft, 1);
  const yellow = M("8a5000 c07c00 eca810 ffd430 fff29c", TX.soft, 1);
  const blue = M("0c2c6c 14489c 1c6cd0 3c9cf4 90d4ff", TX.soft, 1);

  function scene(t, k) {
    const a = Math.sin(k * TAU) * 0.48;
    const px0 = 82, py0 = 30, len = 76;
    const ex = px0 + Math.sin(a) * len, ey = py0 + Math.cos(a) * len;
    const P = (x, y) => rot([[ex + x, ey + y]], ex, ey, -a)[0];
    layer("towers", () => {
      part(() => { box(16, 138, 132, 12, 4, deck, 2); for (let x = 22; x < 142; x += 12) rect(x, 142, 6, 3, x % 24 === 22 ? "ffd430" : "20243c"); });
      for (const s of [-1, 1]) {
        part(() => cap(82 + s * 30, 30, 82 + s * 62, 138, 3.5, 4.5, M("5a5e8a 8a90b8 b6bcda dee3f4", TX.brush)));
        part(() => cap(82 + s * 40, 26, 82 + s * 53, 138, 6, 7, white));
        for (let y = 50; y < 130; y += 22) {
          const x = 82 + s * (40 + (y - 26) * 0.116);
          line(x - 6, y, x + 6, y, "e43444", 3);
        }
        part(() => box(82 + s * 56 - 9, 134, 19, 8, 3, steel, 2));
      }
      part(() => box(36, 23, 93, 12, 5, white, 2, 0.8));
      for (let x = 46; x < 122; x += 10) rect(x, 28, 4, 3, "8a90b8");
    });
    for (let i = 0; i < 9; i++) {
      const x = 45 + i * 9.3;
      ell(x, 19, 3, 3, (Math.floor(t / 4) + i) % 3 === 0 ? "fff6a0" : (i % 2 ? "f04a3c" : "3c9cf4"));
      px(x - 1, 18, "ffffff");
    }
    // 揺れの軌跡
    const v = Math.cos(k * TAU);
    if (Math.abs(v) > 0.55) {
      const d = v > 0 ? -1 : 1;
      for (let j = 0; j < 3; j++) {
        const p = [];
        for (let i = 0; i < 5; i++) { const q = a + d * (0.3 + i * 0.05); p.push([px0 + Math.sin(q) * (len - 16 + j * 16), py0 + Math.cos(q) * (len - 16 + j * 16)]); }
        curve(p, "9ab4e8", 2);
      }
    }
    // 振り子の腕
    part(() => {
      cap(px0, py0, ex, ey, 6, 5, red);
      for (let i = 1; i < 6; i++) {
        const f = i / 6, x = px0 + (ex - px0) * f, y = py0 + (ey - py0) * f;
        line(x - Math.cos(a) * 5, y + Math.sin(a) * 5, x + Math.cos(a) * 5, y - Math.sin(a) * 5, "ffd430", 2);
      }
    });
    layer("hub", () => { part(() => ell(82, 30, 11, 11, steel)); part(() => ell(82, 30, 6, 6, yellow)); ell(82, 30, 2, 2, "5c3400"); });
    // 回る座席円盤
    const spin = k * TAU * 2;
    const seat = i => {
      const q = spin + i * TAU / 8;
      return { x: Math.cos(q) * 30, y: Math.sin(q) * 8, z: Math.sin(q), i };
    };
    const seats = [];
    for (let i = 0; i < 8; i++) seats.push(seat(i));
    seats.sort((m, n) => m.z - n.z);
    const chair = s => {
      const m = [red, yellow, blue, M("10522c 1c8040 30b058 70dc7c", TX.soft, 1)][s.i % 4];
      const c = P(s.x, s.y + 2);
      part(() => {
        ell(c[0], c[1] - 3, 5.5, 7, m, -a);
        ell(c[0], c[1] - 11, 3.6, 3.6, M("a85c3c d8906c f8c4a0 ffe4cc", TX.plain));
        ell(c[0], c[1] - 13, 3.8, 2.2, s.i % 2 ? "5c2c14" : "e0a030", -a);
      });
      px(c[0] - 1, c[1] - 11, "2a1420"); px(c[0] + 2, c[1] - 11, "2a1420");
      line(c[0] - 4, c[1] - 3, c[0] + 4, c[1] - 1, "f8faff", 2);
    };
    seats.filter(s => s.z < 0).forEach(chair);
    part(() => {
      const at = (r, ry, dy) => { const p = []; for (let i = 0; i < 32; i++) { const q = i / 32 * TAU; p.push(P(Math.cos(q) * r, dy + Math.sin(q) * ry)); } return p; };
      poly(at(34, 9, 11), steel, 2, 0.5);
      poly(at(36, 10, 6), steel, 2, 0.6);
      poly(at(35, 9, 3), white, 2, 0.85);
      for (let i = 0; i < 8; i++) {
        const q = spin + i * TAU / 8;
        const tri = [P(0, 2)];
        for (let j = 0; j <= 4; j++) { const r = q + j / 4 * TAU / 8; tri.push(P(Math.cos(r) * 30, 2 + Math.sin(r) * 7.5)); }
        if (i % 2 === 0) poly(tri, [red, blue, yellow, blue][i / 2], 0, 0.72);
      }
    });
    for (let i = 0; i < 12; i++) {
      const q = spin + i * TAU / 12;
      if (Math.sin(q) < -0.1) continue;
      const c = P(Math.cos(q) * 34.5, 7 + Math.sin(q) * 9.6);
      ell(c[0], c[1], 2, 2, (i + Math.floor(t / 3)) % 2 ? "fff6a0" : "ff9c30");
    }
    const hubC = P(0, 0);
    part(() => ell(hubC[0], hubC[1] + 1, 9, 5, yellow, -a));
    seats.filter(s => s.z >= 0).forEach(chair);
    twinkle(t, LOOP, 9, 30, 54, 6, "fff6a0");
    twinkle(t, LOOP, 33, 136, 56, 6, "fff6a0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return pendulum_frisbee_ride_hi;
},
function(){
const electric_waffle_cone_iron_hi = (() => {
  // 格子柄を薄く焼くコーン焼き家電　12fps・36コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 36;
  const body = M("2c6c8c 45909e 6cb8c4 98d8dc c2eeee eafffc", TX.soft, 1);
  const bodyD = M("1c4860 2c6478 40849a 5ca4b4", TX.soft);
  const iron = M("141420 24242e 3a3844 56525e 7a7684", TX.speck, 0.8);
  const batter = M("8a4c10 b8741c dca038 f4c45c ffe08c fff0bc", TX.speck);
  const cone = M("8c88ac b8b6d4 dcdcee f4f4fc ffffff", TX.soft, 0.6);
  const chrome = M("3c4058 6a7090 9aa2c0 d0d8ec ffffff", TX.brush, 1.4);

  function disc(cx, cy, rx, ry, m, base) {
    const p = [];
    for (let i = 0; i < 40; i++) p.push([cx + Math.cos(i / 40 * TAU) * rx, cy + Math.sin(i / 40 * TAU) * ry]);
    poly(p, m, 2, base);
  }

  function scene(t, k) {
    const lift = Math.round((0.5 - 0.5 * Math.cos(k * TAU)) * 6);
    layer("base", () => {
      part(() => { for (const x of [24, 88]) box(x, 140, 14, 8, 3, iron, 2); });
      part(() => { disc(61, 130, 51, 16, bodyD, 0.6); box(10, 118, 103, 13, 3, body, 0, 0.6); });
      part(() => disc(61, 118, 51, 17, body, 0.82));
      part(() => disc(61, 117, 44, 14, chrome, 0.66));
      part(() => disc(61, 117, 40, 12.5, iron, 0.5));
      part(() => disc(61, 116, 35, 11, batter, 0.66), { shadow: false });
      // 格子柄
      for (let y = 104; y <= 128; y++) for (let x = 26; x <= 96; x++) {
        if (((x - 61) / 33) ** 2 + ((y - 116) / 10) ** 2 > 1) continue;
        const u = (x + y * 2 + 200) % 12, v = (x - y * 2 + 400) % 12;
        if (u < 2 || v < 2) px(x, y, "a8641c");
        else if (u === 2 || v === 2) px(x, y, "fff0bc");
      }
      part(() => box(46, 131, 30, 10, 4, chrome, 2));
      ell(54, 136, 2.5, 2.5, "ff5c4c"); ell(68, 136, 2.5, 2.5, "7cf08c");
      px(53, 135, "ffffff"); px(67, 135, "ffffff");
    });
    // 僅かに開いた上蓋
    layer("lid", () => {
      part(() => cap(16, 112, 14, 92, 5, 4, chrome));
      part(() => {
        const p = spline([[11, 92], [20, 78], [44, 68], [70, 64], [96, 68], [110, 77], [112, 84], [92, 93], [62, 97], [32, 97], [11, 92]], 6);
        poly(p, iron, 2, 0.5);
      });
      part(() => {
        const p = spline([[11, 89], [18, 72], [38, 58], [66, 52], [94, 56], [108, 68], [112, 80], [92, 88], [62, 92], [30, 92], [11, 89]], 6);
        poly(p, body, 3, 0.72);
        ell(60, 68, 36, 13, body, -0.07);
        curve([[20, 80], [30, 66], [48, 59]], "eafffc", 3);
        curve([[17, 86], [40, 88], [70, 87], [96, 81], [108, 76]], "2c6c8c", 2);
      });
      part(() => { ell(66, 66, 15, 6, chrome, -0.1); ell(66, 63, 9, 3.5, chrome, -0.1); });
      part(() => { cap(96, 85, 116, 90, 4, 4, chrome); cap(108, 88, 118, 90, 6, 6, M("3c2418 5c3a24 845834 ac7c4c", TX.wood, 0.6)); });
    }, 0, -lift);
    // 蓋の隙間の薄生地
    part(() => {
      const p = spline([[24, 106], [40, 102 - lift * 0.5], [62, 101 - lift * 0.5], [86, 102 - lift * 0.5], [100, 107], [92, 110], [62, 107], [32, 110], [24, 106]], 5);
      poly(p, batter, 1, 0.72);
    }, { shadow: false });
    // 円錐形の巻き成形コーン
    layer("cone", () => {
      part(() => { disc(133, 140, 19, 8, bodyD, 0.6); disc(133, 136, 19, 8, body, 0.82); });
      part(() => area(114, 44, 152, 138, cone, (x, y) => {
        if (y < 46) return null;
        const w = (y - 46) / 90 * 18 + 0.6, u = (x - 133) / w;
        if (Math.abs(u) > 1 || y > 134 + Math.sqrt(1 - u * u) * 4) return null;
        return 0.66 - 0.34 * u - 0.24 * u * u + (Math.abs(u + 0.45) < 0.13 ? 0.24 : 0);
      }));
      for (const [y, c] of [[112, "6cb8c4"], [121, "45909e"]]) {
        const w = (y - 46) / 90 * 18;
        curve([[133 - w, y], [133, y + 4], [133 + w, y]], c, 3);
      }
      part(() => ell(133, 45, 4, 5, chrome));
    });
    steam(34, 92 - lift, 62, k, 5);
    steam(90, 92 - lift, 46, (k + 0.4) % 1, 4);
    steam(60, 54 - lift, 34, (k + 0.7) % 1, 6);
    twinkle(t, LOOP, 6, 40, 66 - lift, 6, "d8fffc");
    twinkle(t, LOOP, 22, 129, 82, 6, "d8fffc");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return electric_waffle_cone_iron_hi;
},
function(){
const calligraphy_felt_mat_roll_hi = (() => {
  // 紺色の書道用フェルト下敷き巻き　12fps・36コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 36;
  const felt = M("080c28 101842 1a245e 26347c 344898 4c62b4", TX.felt);
  const feltIn = M("0c1234 162052 223072 304290 4258a8", TX.felt);
  const cord = M("4c040c 7e0a14 b4141c e02c28 ff5c48 ff9c80", TX.weave, 0.8);
  const paper = M("a89c8c d4c8b0 ece4cc faf6e4", TX.speck);

  function scene(t, k) {
    const w = Math.sin(k * TAU), w2 = Math.sin(k * TAU * 2);
    // ほどけた端
    part(() => {
      const top = [[60, 108], [42, 112 - w * 2], [28, 108 - w * 4], [17, 101 - w * 6]];
      const low = [[17, 112 - w * 6], [29, 124 - w * 4], [46, 134 - w * 2], [76, 139]];
      const p = spline(top, 6).concat(spline(low, 6), [[92, 122]]);
      poly(p, feltIn, 2, 0.72);
      curve([[19, 103 - w * 6], [27, 111 - w * 4], [44, 116 - w * 2], [66, 112]], "6c82cc", 2);
      curve([[22, 111 - w * 6], [30, 121 - w * 4], [50, 129 - w * 2]], "0c1234", 2);
      // 端の繊維
      for (let i = 0; i < 8; i++) {
        const y = 101 + i * 1.6 - w * 6;
        line(17, y, 13 + (i % 2), y + (i % 3) - 1, i % 2 ? "4c62b4" : "26347c");
      }
    });
    layer("roll", () => {
      part(() => {
        const hull = [[34, 74], [118, 34], [146, 66], [62, 122]];
        area(30, 30, 150, 132, felt, (x, y) => {
          // 円筒の軸方向と直交方向
          const dx = x - 48, dy = y - 100, ax = 0.874, ay = -0.486;
          const s = dx * ax + dy * ay, q = -dx * ay + dy * ax;
          if (s < 0 || s > 98 || Math.abs(q) > 30) return null;
          const u = q / 30;
          return 0.14 + 0.72 * Math.max(0, -0.8 * u + 0.6 * Math.sqrt(1 - u * u)) + (u > 0.82 ? 0.14 : 0) + (noise(s * 0.5, q * 0.09) - 0.5) * 0.12;
        });
        ell(134, 52.3, 21, 30, felt, -0.51);
      });
      // 巻き端の渦
      part(() => ell(134, 52.3, 17, 25.5, feltIn, -0.51), { line: true, shadow: false });
      const sp = [];
      for (let i = 0; i <= 90; i++) {
        const a = i * 0.21, r = 1 - i / 100;
        sp.push(rot([[134 + Math.cos(a) * 16 * r, 52.3 + Math.sin(a) * 24.5 * r]], 134, 52.3, -0.51)[0]);
      }
      for (let i = 1; i < sp.length; i++) line(sp[i - 1][0], sp[i - 1][1], sp[i][0], sp[i][1], "06081c", 2);
      for (let i = 1; i < sp.length; i++) line(sp[i - 1][0] - 2, sp[i - 1][1] - 1, sp[i][0] - 2, sp[i][1] - 1, "5a70bc");
      ell(48, 100, 16, 29.5, felt, -0.51);
      curve([[36, 84], [70, 62], [112, 36]], "7088d0", 2);
      curve([[42, 90], [80, 68], [118, 46]], "0c1234", 1);
      // 組み紐の帯
      for (const s of [30, 72]) {
        const cx = 48 + s * 0.874, cy = 100 - s * 0.486;
        part(() => {
          const p = [];
          for (let i = 0; i <= 12; i++) {
            const u = -1 + i / 6, bend = Math.sqrt(Math.max(0, 1 - u * u)) * 8;
            p.push([cx + u * 30 * 0.486 + bend * 0.874, cy + u * 30 * 0.874 - bend * 0.486]);
          }
          curve(p, cord.r[4], 6);
          for (let i = 1; i < p.length - 1; i++) { line(p[i][0] - 2, p[i][1] - 1, p[i][0] + 2, p[i][1] + 2, cord.r[1]); px(p[i][0] - 2, p[i][1] - 2, "ff9c80"); }
        });
      }
    });
    // 結び目と揺れる紐先
    const kx = 82, ky = 93;
    const sw = w2 * 3;
    part(() => {
      tube([[kx, ky], [kx + 8 + sw * 0.4, ky + 18], [kx + 6 + sw, ky + 34], [kx + 14 + sw * 1.6, ky + 45]], 2.8, 2.4, cord);
      tube([[kx, ky], [kx - 8 + sw * 0.3, ky + 20], [kx + sw * 0.8, ky + 32], [kx - 6 + sw * 1.4, ky + 44]], 2.8, 2.4, cord);
    });
    for (const [x, y] of [[kx + 14 + sw * 1.6, ky + 45], [kx - 6 + sw * 1.4, ky + 44]]) {
      part(() => {
        for (let i = -3; i <= 3; i++) line(x, y, x + i * 1.9 + sw * 0.3, y + 11 - Math.abs(i) * 0.5, i % 2 ? "b4141c" : "ff5c48", 2);
        ell(x, y, 3.6, 3, M("8a5a14 c8902c ffd864 fff4b0", TX.plain));
      });
    }
    part(() => {
      ell(kx - 9, ky - 3, 9, 5.5, cord, 0.5);
      ell(kx + 9, ky - 5, 9, 5.5, cord, -0.6);
    });
    ell(kx - 9, ky - 3, 4, 1.8, "4c040c", 0.5);
    ell(kx + 9, ky - 5, 4, 1.8, "4c040c", -0.6);
    part(() => ell(kx, ky - 2, 6, 6, cord));
    // 白い書道紙の端
    layer("tag", () => {
      part(() => { poly([[96, 126], [146, 108], [151, 119], [101, 138]], paper, 2, 0.8); });
      part(() => { cap(100, 141, 137, 127.5, 3.2, 3.2, M("3c1c0c 6c3818 9c5c28 cc8c48", TX.wood, 0.8)); });
      part(() => cap(137, 127.5, 141, 126, 3.8, 3.8, M("8c88ac e4e2f4 ffffff", TX.plain)));
      part(() => { poly([[141, 122], [148, 122], [154, 121], [148, 128], [143, 130]], M("08060c 1c1824 3c3648", TX.soft, 1), 1); });
      curve([[108, 130], [114, 123], [118, 128], [125, 119]], "2c2838", 3);
    }, -4, 0);
    for (let i = 0; i < 5; i++) {
      const p = (k + i / 5) % 1;
      const x = 20 + i * 5 + Math.sin(p * TAU) * 3, y = 92 - p * 20 - w * 5;
      if (p < 0.7) rect(x, y, 2, 2, "7088d0");
    }
    twinkle(t, LOOP, 8, 64, 62, 6, "c8d8ff");
    twinkle(t, LOOP, 24, 120, 30, 5, "c8d8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return calligraphy_felt_mat_roll_hi;
},
function(){
const canopy_reading_nook_pod_hi = (() => {
  // 丸窓とクッションの木製読書こもり棚　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 48;
  const wood = M("3a1c0c 5c3014 844a1e ac6a2c d08e42 ecb464 ffd890", TX.wood, 0.5);
  const woodV = M("2e160a 4c260f 703c18 965a26 bc7c38 dca054", TX.grainV);
  const inner = M("3a1808 5e2a0e 8a4616 b46a24 dc9438 f8c058", TX.wood);
  const cushion = M("8a4c00 c07800 eca414 ffcc30 ffe86c fff8b4", TX.weave);
  const books = ["a82c3c", "2c6ca8", "3c8c4c", "d09030", "7c4c9c", "d8d0c0", "1c8c8c", "c85c2c"];

  function bookRow(x0, x1, base, h, seed) {
    let x = x0, i = seed;
    while (x < x1 - 4) {
      const w = 4 + Math.floor(hash(i, 1) * 4), hh = h - Math.floor(hash(i, 2) * 6), c = books[i % books.length];
      const ww = Math.min(w, x1 - x);
      const lean = hash(i, 7) > 0.86 ? 3 : 0;
      part(() => poly([[x + lean, base - hh], [x + ww - 1 + lean, base - hh], [x + ww - 1, base], [x, base]],
        M([mix(c, "180a20", 0.5), C(c), mix(c, "ffffff", 0.35)], TX.soft), 1, 0.7), { shadow: false });
      line(x + 1 + lean * 0.7, base - hh + 4, x + ww - 2 + lean * 0.7, base - hh + 4, "ffe4a0");
      line(x + 1, base - 4, x + ww - 2, base - 4, mix(c, "ffffff", 0.55));
      x += ww + 1 + lean; i++;
    }
  }

  function scene(t, k) {
    layer("cabinet", () => {
      part(() => { box(14, 140, 12, 11, 2, woodV, 2); box(138, 140, 12, 11, 2, woodV, 2); });
      part(() => box(10, 14, 144, 130, 10, wood, 3, 0.66));
      part(() => box(11, 10, 142, 11, 4, woodV, 2, 0.78));
      // 左右の本棚
      for (const x of [15, 131]) {
        box(x, 26, 18, 112, 2, M("140804 240e06 38180a", TX.plain), 0);
        for (let i = 0; i < 4; i++) {
          const y = 50 + i * 28;
          bookRow(x + 1, x + 17, y, 19, i * 5 + x);
          part(() => box(x - 1, y + 1, 20, 4, 1, wood, 1, 0.8), { shadow: false });
        }
      }
      // くり抜きの丸枠
      part(() => ell(82, 76, 49, 52, woodV));
      part(() => ell(82, 76, 45, 48, wood));
    });
    const flick = 0.55 + 0.45 * Math.sin(k * TAU * 3) * Math.sin(k * TAU + 0.6);
    layer("hollow", () => {
      ell(82, 77, 40, 43, M("2a1008 44190a 5e2a0e", TX.plain));
      area(42, 34, 122, 120, inner, (x, y) => {
        const u = (x - 82) / 40, v = (y - 77) / 43, d = u * u + v * v;
        if (d > 0.93) return null;
        const lamp = Math.hypot(x - 100, y - 54);
        let val = 0.72 - lamp / 100 - Math.max(0, d - 0.55) * 0.6;
        if ((x - 42) % 11 === 0) val -= 0.18;
        return val;
      });
      // 小さな丸窓
      part(() => ell(63, 62, 13, 13, wood));
      ell(63, 62, 9.5, 9.5, "1c2c60");
      ell(63, 66, 8, 4, "2c4884");
      ell(66, 58, 3, 3, "fff4c0"); ell(68, 57, 2.5, 2.5, "1c2c60");
      line(63, 52, 63, 72, "844a1e", 2); line(53, 62, 73, 62, "844a1e", 2);
      part(() => { box(92, 80, 26, 4, 1, woodV, 1); box(96, 72, 6, 8, 1, M("1c5c5c 2c8c84 5cc4b0", TX.soft), 1); ell(111, 74, 5, 6, M("14481c 2c7c30 64b44c", TX.fur)); });
    });
    // 読書灯の光の輪
    for (let y = 40; y <= 82; y++) for (let x = 80; x <= 120; x++) {
      const d = Math.hypot(x - 100, y - 58);
      if (d > 15 + flick * 5) continue;
      const i = y * N + x;
      if (fb[i] && ((x + y) & 1 || d < 11)) fb[i] = mix(fb[i], "ffe890", (1 - d / 22) * (0.4 + flick * 0.35));
    }
    layer("lamp", () => {
      line(100, 34, 100, 46, "2a1a10", 2);
      part(() => poly([[94, 45], [106, 45], [111, 56], [89, 56]], M("1c5c50 2c8870 4cb490 90e4b8", TX.soft, 1), 2, 0.7));
    });
    ell(100, 58, 6, 3.5, mix("ffd860", "fffbe0", flick));
    rect(98, 57, 4, 2, "ffffff");
    layer("cushions", () => {
      part(() => {
        const p = spline([[46, 100], [60, 96], [82, 99], [104, 96], [118, 100], [110, 114], [96, 119], [68, 119], [52, 113], [46, 100]], 6);
        poly(p, cushion, 3, 0.72);
        curve([[52, 103], [68, 101], [82, 104], [96, 101], [112, 103]], "c07800", 1);
      });
      part(() => { poly(spline([[50, 98], [47, 78], [56, 75], [68, 78], [76, 76], [73, 90], [76, 101], [62, 98], [50, 101], [50, 98]], 5), cushion, 3, 0.76); });
      ell(62, 88, 2, 2, "8a4c00"); curve([[53, 80], [62, 87], [72, 80]], "eca414", 1);
      part(() => { poly(spline([[96, 86], [106, 84], [118, 82], [116, 94], [119, 103], [106, 101], [96, 104], [99, 95], [96, 86]], 5), M("6c1428 a42c38 d85048 f8846c", TX.weave), 3, 0.72); });
      part(() => { poly([[72, 98], [83, 101], [94, 98], [95, 108], [83, 111], [71, 108]], M("b8ac94 e8e0c8 fffaea", TX.soft), 1, 0.82); });
      line(83, 101, 83, 111, "8c7c68", 1);
      for (let i = 0; i < 3; i++) { line(74, 102 + i * 2, 80, 103 + i * 2, "8c7c68"); line(86, 103 + i * 2, 92, 102 + i * 2, "8c7c68"); }
    });
    layer("front", () => {
      part(() => shape(33, 76, 131, 128, (x, y) => {
        const u = (x - 82) / 49, v = (y - 76) / 52, w = (x - 82) / 41, z = (y - 75) / 43;
        return y > 101 && u * u + v * v <= 1 && (w * w + z * z > 1 || y > 115);
      }, wood, 2, 0.74));
      part(() => box(30, 126, 104, 15, 3, woodV, 2, 0.66));
      for (const x of [56, 108]) { box(x - 22, 129, 44, 9, 2, wood, 1, 0.6); ell(x, 133, 3, 2.5, "ffd864"); px(x - 1, 132, "ffffff"); }
    });
    // 枝葉の天蓋と豆電球
    layer("garland", () => {
      curve([[32, 34], [55, 22], [82, 30], [108, 22], [132, 34]], "3c5c20", 2);
      for (let i = 0; i < 18; i++) {
        const x = 34 + i * 5.6, y = 28 - Math.sin(i / 17 * TAU) * (i < 9 ? 5 : -5) + (i % 2) * 4;
        part(() => ell(x, y, 5, 2.8, M("14441c 24682a 3c9038 70bc4c a8e070", TX.soft), (i % 2 ? 0.7 : -0.7)), { shadow: false });
      }
    });
    for (let i = 0; i < 6; i++) {
      const x = 44 + i * 15.2, y = 33 - Math.abs(Math.sin(i * 1.25)) * 5 + 2;
      const on = 0.5 + 0.5 * Math.sin(k * TAU * 2 + i * 2.1);
      blob(x, y, 2, mix("e0a030", "fffbd8", on), "6c3c08");
      if (on > 0.85) { dotL(x - 5, y, "ffe890"); dotL(x + 5, y, "ffe890"); dotL(x, y + 5, "ffe890"); }
    }
    for (let i = 0; i < 4; i++) {
      const p = (k + i / 4) % 1;
      const x = 78 + i * 9 + Math.sin(p * TAU + i) * 5, y = 94 - p * 36;
      if (p < 0.8) { dotL(x, y, "fff4b0"); dotL(x + 1, y, "ffd860"); }
    }
    twinkle(t, LOOP, 12, 110, 48, 6, "ffe890");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return canopy_reading_nook_pod_hi;
},
function(){
const laser_tachometer_beam_hi = (() => {
  // 赤い光で回転を測る非接触回転計　12fps・24コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 24;
  const shell = M("081030 0e1c50 162c74 204098 3058bc 4c78d8 80a8f4", TX.leather, 0.8);
  const rubber = M("08080f 12121c 1e1e2c 2e2e40 444458", TX.weave);
  const trim = M("8c5000 c48004 f0b010 ffd83c fff090", TX.soft, 1);
  const steel = M("2c304c 505678 7c84a8 aeb8d8 e8eefc", TX.brush, 1.4);
  const reflect = M("5c6488 8c96b8 c0c8e0 eef2fc", TX.brush);

  function scene(t, k) {
    // 回転する測定対象の円盤
    layer("wheelBase", () => { box(126, 118, 24, 12, 3, rubber, 2); box(134, 82, 8, 40, 2, steel, 2); });
    part(() => {
      ell(138, 62, 13, 36, reflect);
      ell(138, 62, 9, 29, M("4a5274 6c7698 949ebc", TX.brush));
      for (let i = 0; i < 5; i++) {
        const a = k * TAU * 2 + i * TAU / 5;
        line(138, 62, 138 + Math.cos(a) * 8.5, 62 + Math.sin(a) * 28, "dce4f8", 3);
      }
      ell(138, 62, 4, 7, steel);
    });
    const ma = k * TAU * 2 + 0.3;
    if (Math.cos(ma) > -0.3) rect(128, 62 + Math.sin(ma) * 29 - 3, 4, 6, "fff6a0");
    // 本体
    layer("grip", () => {
      part(() => {
        poly(spline([[30, 78], [56, 80], [53, 104], [46, 136], [40, 143], [22, 141], [18, 134], [24, 108], [28, 90], [30, 78]], 6), shell, 3, 0.66);
      });
      part(() => poly(spline([[30, 98], [42, 99], [39, 118], [35, 134], [24, 133], [25, 118], [30, 98]], 5), rubber, 2, 0.7));
      for (let y = 104; y < 132; y += 5) line(28, y, 38 - (y - 104) * 0.12, y + 2, "08080f", 2);
      part(() => box(17, 139, 26, 10, 4, rubber, 2, 0.7));
      part(() => { curve([[53, 88], [68, 90], [68, 104], [58, 112], [50, 112]], "162c74", 4); });
      part(() => poly([[52, 90], [59, 91], [57, 103], [50, 104]], trim, 2, 0.7));
    });
    layer("body", () => {
      part(() => {
        poly(spline([[12, 48], [20, 36], [44, 32], [86, 34], [98, 42], [100, 62], [96, 76], [70, 84], [30, 86], [15, 76], [12, 48]], 6), shell, 3, 0.68);
        curve([[18, 42], [34, 35], [62, 35], [86, 37]], "80a8f4", 2);
        curve([[18, 76], [34, 80], [64, 79], [94, 72]], "0e1c50", 2);
      });
      part(() => box(93, 45, 14, 28, 4, rubber, 2, 0.7));
      part(() => { ell(107, 59, 5, 11, steel); ell(108, 59, 3, 7, M("400008 90000c e01020 ff6060", TX.plain)); });
      // 背面の計測画面（目盛りのみ）
      part(() => box(22, 44, 44, 26, 4, rubber, 2, 0.6));
      box(25, 47, 38, 20, 2, M("06241c 0a382c 10503c", TX.plain), 0);
      part(() => box(72, 42, 18, 6, 2, trim, 1));
      line(72, 56, 88, 56, "0e1c50", 2); line(72, 61, 88, 61, "0e1c50", 2); line(72, 66, 84, 66, "0e1c50", 2);
      ell(20, 58, 2, 2, steel); ell(86, 76, 2, 2, steel); ell(30, 79, 2, 2, steel);
    });
    // 画面の波形とメーター
    for (let x = 0; x < 34; x++) {
      const ph = (x + t * 3) % 12;
      const y = ph < 2 ? 51 : ph < 4 ? 58 : 55;
      line(27 + x, y, 27 + x, 55, ph < 4 ? "58f0a0" : "2cb878", 1);
    }
    for (let i = 0; i < 9; i++) rect(27 + i * 4, 61, 3, 4, i < 4 + Math.round(2.5 + 2.5 * Math.sin(k * TAU * 2)) ? "8cffb8" : "14503c");
    // 緑の表示灯
    const on = t % 8 < 4;
    part(() => ell(51, 36 - 3, 5, 4, on ? M("1c9c30 40e850 9cff9c e8ffe0", TX.plain, 1) : M("0c3414 145020 1c6c2c", TX.plain, 1)));
    if (on) { for (const [dx, dy] of [[-9, -2], [-6, -8], [0, -10], [6, -8], [9, -2]]) line(51 + dx, 33 + dy, 51 + dx * 1.35, 33 + dy * 1.35, "50f060", 2); }
    // 赤いレーザー光線
    const flash = t % 12 < 7;
    for (let x = 112; x <= 128; x++) {
      const n = (x - t * 4) % 8;
      const big = flash && ((n + 8) % 8) < 4;
      dotL(x, 56, "8c0414"); dotL(x, 57, big ? "ff7070" : "e0101c"); dotL(x, 58, "ffd8d0"); dotL(x, 59, "ff2030"); dotL(x, 60, "8c0414");
      if (big) { dotL(x, 55, "e0101c"); dotL(x, 61, "e0101c"); }
    }
    blob(128, 58, flash ? 4 : 2.5, "ff3040", "8c0414"); blob(128, 58, flash ? 2 : 1, "fff0e8");
    if (flash) {
      const r = 6 + (t % 12);
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * 0.62 + i * 0.3;
        line(128 + Math.cos(a) * r, 58 + Math.sin(a) * r, 128 + Math.cos(a) * (r + 3), 58 + Math.sin(a) * (r + 3), "ff5050", 2);
      }
    }
    twinkle(t, LOOP, 3, 40, 40, 5, "c0d8ff");
    twinkle(t, LOOP, 14, 141, 36, 5, "ffffff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return laser_tachometer_beam_hi;
},
function(){
const harbor_fish_cleaning_table_hi = (() => {
  // 蛇口と流し台が並ぶ港の魚さばき台　12fps・24コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 24;
  const steel = M("3a4462 586488 7c8aac a6b4d0 d0dcee f4faff", TX.brush, 1);
  const steelD = M("20263e 333c5a 4a5678 66749a", TX.brush);
  const blue = M("0c2460 123c94 1c5cc4 2c84e8 64b4fc c0e4ff", TX.soft, 1.2);
  const wood = M("2e1c14 4c3020 6c4830 8e6842 b08c5c d0b080", TX.wood);
  const stone = M("2c3244 434a5e 606880 808aa0 a4aec0", TX.stone);
  const fishM = M("2c4868 44708c 68a0ac a0ccc8 dcf0e8 ffffff", TX.soft, 1.2);

  function fish(x, y, s, m) {
    part(() => {
      poly([[x + 17 * s, y], [x + 27 * s, y - 7], [x + 24 * s, y], [x + 27 * s, y + 7]], m, 2, 0.6);
      poly([[x - 4 * s, y - 4], [x + 3 * s, y - 10], [x + 8 * s, y - 4]], m, 1, 0.5);
      ell(x, y, 20, 7.5, m);
      curve([[x - 17 * s, y + 2], [x, y + 4], [x + 15 * s, y + 1]], "f4fffa", 2);
      curve([[x - 18 * s, y - 3], [x, y - 6], [x + 17 * s, y - 1]], "2c4868", 3);
      curve([[x - 9 * s, y - 5], [x - 6 * s, y], [x - 9 * s, y + 5]], "44708c", 1);
      for (let i = 0; i < 9; i++) px(x + (i - 2) * 3 * s, y + (i % 2) * 3 - 1, "dcf0e8");
    });
    ell(x - 13 * s, y - 1, 2.6, 2.6, "fff0a0"); ell(x - 13 * s, y - 1, 1.3, 1.3, "100818");
  }

  function scene(t, k) {
    // 桟橋の板と海
    layer("pier", () => {
      part(() => box(14, 138, 136, 11, 2, wood, 2, 0.66));
      for (let x = 30; x < 144; x += 19) { line(x, 139, x, 147, "2e1c14", 2); ell(x - 4, 142, 1, 1, "2e1c14"); ell(x + 4, 145, 1, 1, "2e1c14"); }
      for (const x of [22, 142]) part(() => { cap(x, 118, x, 138, 5, 5, wood); ell(x, 117, 6, 3, stone); line(x - 4, 124, x + 4, 126, "d8c088", 3); });
    });
    layer("table", () => {
      for (const x of [34, 118]) part(() => box(x, 98, 8, 42, 2, steelD, 2, 0.8));
      part(() => box(40, 120, 80, 6, 2, steel, 2, 0.66));
      // 立ち上がりの背板
      part(() => box(22, 48, 120, 34, 4, steel, 2, 0.68));
      for (let y = 58; y < 80; y += 10) for (let x = 28; x < 140; x += 16) { line(x, y, x + 8, y - 4, "d0dcee"); }
      for (const x of [26, 136]) for (const y of [53, 76]) { ell(x, y, 2, 2, steelD); px(x - 1, y - 1, "ffffff"); }
      // 天板と側面
      part(() => poly([[22, 80], [142, 80], [154, 100], [10, 100]], steel, 0, 0.86));
      part(() => box(10, 100, 145, 10, 2, steel, 2, 0.56));
      line(12, 101, 152, 101, "f4faff");
      // 水抜き溝
      poly([[26, 83], [139, 83], [147, 97], [17, 97]], M("7c8aac a6b4d0 d0dcee", TX.brush), 0, 0.62);
      poly([[118, 84], [134, 84], [143, 96], [124, 96]], M("20263e 333c5a 4a5678", TX.plain), 1, 0.6);
      for (let i = 0; i < 4; i++) line(122 + i * 5, 85, 128 + i * 5, 95, "a6b4d0");
      // まな板
      part(() => poly([[30, 84], [92, 84], [95, 96], [25, 96]], wood, 2, 0.84));
      // 排水管と桶
      part(() => { cap(132, 110, 132, 122, 4, 4, steelD); });
      part(() => { poly([[120, 120], [146, 120], [142, 138], [124, 138]], blue, 2, 0.7); ell(133, 120, 13, 3, "0c2460"); });
      line(122, 126, 144, 126, "c0e4ff");
    });
    layer("fish", () => {
      fish(56, 88, 1, fishM);
      part(() => { poly([[83, 91], [103, 89], [105, 93], [86, 95]], M("8890b0 c8d0e4 ffffff", TX.brush, 1), 1, 0.8); cap(104, 91, 116, 93, 2.6, 2.6, wood); });
    });
    // 蛇口
    layer("tap", () => {
      part(() => { box(93, 72, 18, 7, 2, blue, 2); cap(102, 74, 102, 34, 5, 5, blue); });
      part(() => { tube([[102, 36], [100, 24], [90, 20], [80, 24], [78, 34]], 4.5, 4.5, blue); });
      part(() => box(73, 33, 11, 7, 2, steel, 2));
      part(() => { cap(105, 44, 116, 40, 2.5, 2.5, steel); ell(119, 38, 6, 6, M("8c0c18 c8242c f45040 ff9080", TX.soft, 1)); });
      line(100, 40, 100, 68, "c0e4ff");
    });
    // 流れる水
    for (let y = 40; y <= 88; y++) {
      const wob = Math.round(Math.sin(y * 0.28 - k * TAU * 2) * 0.8);
      const x = 78 + wob;
      dotL(x - 2, y, "2c74c8"); dotL(x + 2, y, "2c74c8");
      for (let i = -1; i <= 1; i++) dotL(x + i, y, ((y - t * 4) % 12 + 12) % 12 < 4 ? "ffffff" : i < 0 ? "c0ecff" : "64bcf8");
    }
    for (let i = 0; i < 7; i++) {
      const p = (k * 2 + i / 7) % 1;
      const dir = i % 2 ? 1 : -1;
      const x = 78 + dir * (3 + p * (8 + i * 1.6)), y = 89 - Math.sin(p * Math.PI) * (6 + i % 3 * 3);
      blob(x, y, p < 0.6 ? 1 : 0, "c0ecff", "2c74c8");
    }
    blob(76, 89, 2 + (t % 4 < 2 ? 1 : 0), "e8fbff", "4c94d8");
    blob(83, 90, 1.5, "ffffff", "4c94d8");
    // 桶へ落ちるしずく
    const d = (t % 12) / 12;
    blob(132, 111 + d * 7, d < 0.7 ? 1.5 : 0, "a8e0ff", "2c74c8");
    // 波
    for (let i = 0; i < 5; i++) {
      const x = 36 + i * 17 + Math.round(Math.sin(k * TAU + i) * 3);
      curve([[x, 134], [x + 4, 131], [x + 8, 134]], "58b0e8", 2);
    }
    twinkle(t, LOOP, 2, 40, 56, 7, "d0ecff");
    twinkle(t, LOOP, 9, 130, 66, 6, "d0ecff");
    twinkle(t, LOOP, 16, 108, 99, 5, "d0ecff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return harbor_fish_cleaning_table_hi;
}
]);
