window.pixelBatch("8751-hi",[
function(){
const med_moxa_roller_rod_hi = (() => {
  // 温灸ローラー棒　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), mask = new Uint8Array(N);
  const pool = [], cache = {}, hexes = {}, post = [];
  let g = fb, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function col(c) { return typeof c === "string" ? hex(c) : c; }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色並びに中間色を足して階調を増やす
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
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
  // 質感は明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.22 + noise(x * 0.035, y * 0.09) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.16; },
    woodV: (x, y) => { const w = x * 0.22 + noise(x * 0.09, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.16; },
    leather: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? -0.09 : 0),
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.14,
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.09,
    fur: (x, y) => (noise(x * 0.9 + y * 0.2, y * 0.32) - 0.5) * 0.3
  };
  function M(s, tex, sh) { return { r: ramp(s), tex: tex || null, sh: sh || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const r = m.r, n = r.length;
    const k = Math.floor(t * (n - 1) + 0.18 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.64);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (nz < 0.5 && nx + ny > 0.6) t += 0.13;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return t;
  }
  // 楕円の立体（球の陰影）。色文字列なら平塗り
  function ball(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "object" ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return shade(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // なめらかな曲線を点列にする
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      const n = step || 8;
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const near = new Float32Array(N), nox = new Float32Array(N), noy = new Float32Array(N);
  // 太さが r0→r1 に変わる丸棒を点列に沿って描く
  function tube(p, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : col(m);
    const R = Math.max(r0, r1) + 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of p) { ax = Math.min(ax, q[0] - R); ay = Math.min(ay, q[1] - R); cx = Math.max(cx, q[0] + R); cy = Math.max(cy, q[1] + R); }
    ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); cx = Math.min(S - 1, Math.ceil(cx)); cy = Math.min(S - 1, Math.ceil(cy));
    for (let y = ay; y <= cy; y++) near.fill(9, y * S + ax, y * S + cx + 1);
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i + 0.5) / n + 0.3;
      const xa = Math.max(ax, Math.floor(Math.min(x0, x0 + dx) - w)), xb = Math.min(cx, Math.ceil(Math.max(x0, x0 + dx) + w));
      const ya = Math.max(ay, Math.floor(Math.min(y0, y0 + dy) - w)), yb = Math.min(cy, Math.ceil(Math.max(y0, y0 + dy) + w));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey, k = y * S + x;
        if (d <= 1 && d < near[k]) { near[k] = d; nox[k] = ex; noy[k] = ey; }
      }
    }
    for (let y = ay; y <= cy; y++) for (let x = ax; x <= cx; x++) {
      const k = y * S + x, d = near[k];
      if (d <= 1) put(x, y, flat || shade(m, lit(nox[k], noy[k], Math.sqrt(1 - d), m), x, y));
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るく、縁に面取りの光と影が付く
  function poly(p, m, fn) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "object" ? 0 : col(m);
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) mask[y * S + x] = 1;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      if (flat) { put(x, y, flat); continue; }
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = fn ? fn(u, v, x, y) : 0.84 - 0.24 * u - 0.42 * v;
      if (!mask[i - S * 2] || !mask[i - 2]) t += 0.17;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= 0.2;
      put(x, y, shade(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(x + j, y + k, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function oval(cx, cy, rx, ry, c) { ball(cx, cy, rx, ry, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const p = [], A = a0 === undefined ? 0 : a0, B = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(6, Math.ceil(Math.abs(B - A) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) { const t = A + (B - A) * i / n; p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
    path(p, c, w);
  }
  // 重ね合わせ。edgeは下の部品との境界線色、castは落ち影
  function compile(buf, x0, y0, x1, y1, cast) {
    const L = { i: [], c: [], o: [], s: [] };
    const s2 = S * 3 + 2;
    for (let y = Math.max(1, y0 - 1); y <= Math.min(S - 2, y1 + 4); y++) for (let x = Math.max(1, x0 - 1); x <= Math.min(S - 2, x1 + 3); x++) {
      const i = y * S + x;
      if (buf[i]) { L.i.push(i); L.c.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) L.o.push(i);
      else if (cast && (buf[i - s2] || buf[i - S * 2 - 1] || buf[i - S - 2])) L.s.push(i);
    }
    return L;
  }
  function stamp(L, d, edge) {
    const s = L.s, o = L.o, ix = L.i, c = L.c;
    for (let k = 0; k < s.length; k++) { const j = s[k] + d, v = g[j]; if (v) g[j] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) for (let k = 0; k < o.length; k++) { const j = o[k] + d; if (g[j]) g[j] = edge; }
    for (let k = 0; k < ix.length; k++) g[ix[k] + d] = c[k];
    if (ix.length && g !== fb) {
      for (let k = 0; k < ix.length; k++) { const j = ix[k] + d, x = j % S, y = (j / S) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    }
  }
  function render(fn, cast) {
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++; g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const L = bx1 >= bx0 ? compile(buf, bx0, by0, bx1, by1, cast) : null;
    if (L) for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--; g = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return L;
  }
  // 動く部品
  function part(fn, edge, cast) {
    const L = render(fn, cast !== false);
    if (L) stamp(L, 0, edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  // 動かない部品は一度だけ描いて使い回す
  function keep(key, fn, edge, cast, dx, dy) {
    let L = cache[key];
    if (L === undefined) L = cache[key] = render(fn, cast !== false);
    if (L) stamp(L, (dy || 0) * S + (dx || 0), edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spin(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function dot(x, y, c) { post.push(Math.round(x), Math.round(y), col(c)); }
  // 輪郭処理の後に重ねるきらめき
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe46a", E = edge || "#b4701c", w = r > 5 ? 2 : 1;
    const pts = [];
    for (let k = -r; k <= r; k++) {
      const h = Math.max(0, Math.round((w) * (1 - Math.abs(k) / r)));
      for (let j = -h; j <= h; j++) pts.push([x + k, y + j], [x + j, y + k]);
    }
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + o[0], q[1] + o[1], E);
    for (const q of pts) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) > r * 0.55 ? C : "#ffffff");
  }
  // 煙や雲。丸の集まりを一つの塊として縁取る
  function puffs(list, body, low, edge) {
    const B = col(body), L = col(low), E = col(edge);
    let a = S, b = S, c = 0, d = 0;
    for (const q of list) {
      const x = q[0], y = q[1], r = q[2];
      if (r < 0.5) continue;
      for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 3 || j < 3 || i > S - 4 || j > S - 4 || (i - x) * (i - x) + (j - y) * (j - y) > r * r) continue;
        const k = j * S + i, v = (i - x) + (j - y) > r * 0.55 ? 2 : 1;
        if (mask[k] !== 1) mask[k] = v;
        a = Math.min(a, i); b = Math.min(b, j); c = Math.max(c, i); d = Math.max(d, j);
      }
    }
    for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++) {
      const k = y * S + x;
      if (mask[k]) post.push(x, y, mask[k] === 1 ? B : L);
      else if (mask[k - 1] || mask[k + 1] || mask[k - S] || mask[k + S]) post.push(x, y, E);
    }
    for (let y = b; y <= d; y++) mask.fill(0, y * S + a, y * S + c + 1);
  }
  function ink(c) {
    return (0xff000000 | ((30 + ((c >> 16) & 255) * 0.2 | 0) << 16) | ((10 + ((c >> 8) & 255) * 0.15 | 0) << 8) | (22 + (c & 255) * 0.2 | 0)) >>> 0;
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
          c = n ? ink(n) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) screen[y * S + x] = post[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const BRASS = M("4a2408 7a4410 a86c1a cc9628 ecc04a fbe488 fff8d0", TX.brushed, 1);
  const WOOD = M("3c1a0e 602e16 8a4a22 b06c34 d29452 eec07c", TX.wood, 0.5);
  const DARK = M("3a1c0a 5c3410 84541a a8782c c89c44", null, 0.4);

  function barrel(x, y) {
    const v = (y - 108) / 26;
    let t = 0.52 - 0.5 * v + 0.2 * Math.sqrt(Math.max(0, 1 - v * v));
    if (v > 0.8) t += 0.18;
    if (Math.abs(v + 0.45) < 0.09) t = 0.98;
    return shade(BRASS, t, x, y);
  }
  function body() {
    area(26, 82, 98, 134, (x, y) => barrel(x, y));
    area(14, 82, 26, 134, (x, y) => {
      const u = (x - 26) / 12, v = (y - 108) / 26;
      return u * u + v * v <= 1 ? shade(BRASS, 0.55 - 0.5 * v + 0.25 * u, x, y) : 0;
    });
    // 両端の帯と鋲
    for (const x0 of [28, 84]) {
      area(x0, 80, x0 + 9, 136, (x, y) => shade(DARK, 0.62 - 0.46 * (y - 108) / 28 + (x === x0 + 1 ? 0.3 : x === x0 + 8 ? -0.25 : 0), x, y));
      for (const y of [88, 100, 112, 124]) { ball(x0 + 4.5, y, 1.8, 1.8, BRASS); }
    }
  }
  function art(t) {
    keep("barrel", body, "#3a1c08");
    // 回転する通気穴
    const step = Math.PI / 5, roll = t / 48 * step * 2;
    for (let k = 0; k < 10; k++) {
      const th = k * step + roll;
      const c = Math.cos(th);
      if (c < 0.12) continue;
      const y = 108 + Math.sin(th) * 23, h = Math.max(1, 3.4 * c);
      for (let x = 45 + (k % 2) * 6; x <= 79; x += 12) {
        ball(x, y, 3.2, h, "#2c1406");
        ring(x, y, 3.6, h + 0.6, "#fff0a8", 1, 0.25, 2.9);
        if (c > 0.7) px(x, y - h + 1, "#8a3c10");
      }
    }
    // 右の端面
    keep("face", () => {
      ball(98, 108, 10, 26, BRASS);
      ring(98, 108, 7, 20, "#8c5a14", 1);
      ring(98, 108, 6, 18, "#fbe488", 1, 1.4, 4.4);
      ball(99, 108, 4, 11, DARK);
      ball(100, 107, 2.4, 6, BRASS);
    }, "#3a1c08");
    // 軸受けの腕
    keep("arm", () => {
      tube(spline([[101, 108], [112, 110], [119, 101], [116, 88], [113, 80]]), 4, 4, BRASS);
      ball(101, 108, 5.5, 5.5, BRASS);
      line(99, 108, 103, 108, "#5c3410", 2);
    }, "#3a1c08");
    // 木の握り柄
    keep("grip", () => {
      tube(spline([[115, 74], [123, 60], [134, 43], [143, 29]]), 7, 10, WOOD);
      ball(143, 28, 10, 10, WOOD);
      for (const d of [[121, 62], [128, 51]]) curve([[d[0] - 5, d[1] - 4], [d[0], d[1] - 1], [d[0] + 6, d[1] + 3]], "#602e16", 1);
      cap(112, 81, 118, 70, 7.5, 7.5, BRASS);
      line(108, 77, 118, 84, "#7a4410", 1);
      line(111, 72, 121, 78, "#fff8d0", 1);
      ring(146, 25, 3, 3, "#f4cc88", 1, 2.6, 4.9);
    }, "#34180c");
    // ころがる光
    const gx = 40 + (t % 24) * 1.8;
    line(gx, 94, gx + 5, 94, "#ffffff", 2);
    // 温かな白煙
    const list = [];
    for (let s = 0; s < 3; s++) {
      const x0 = [46, 62, 76][s], age = ((t + s * 16) % 48) / 48;
      const top = 78 - age * 46, len = Math.min(34, age * 90);
      for (let k = 0; k < len; k += 1.5) {
        const y = top + k;
        if (y > 80) break;
        const x = x0 + Math.sin(y * 0.16 + s * 2 + t * Math.PI / 24) * (3 + (80 - y) * 0.09);
        const r = (2.6 - age * 1.5) * Math.sin((k + 2) / (len + 4) * Math.PI) + 0.5;
        list.push([x, y, r]);
      }
    }
    puffs(list, "#fbf9ff", "#d8d4ee", "#938cb4");
    spark(24, 72, 6 * pulse(t, 8, 14, 18, 24));
    spark(122, 128, 5 * pulse(t, 28, 33, 37, 44));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    g = fb;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return med_moxa_roller_rod_hi;
},
function(){
const body_snake_heat_pit_hi = (() => {
  // 蛇の熱感知孔　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), mask = new Uint8Array(N);
  const pool = [], cache = {}, hexes = {}, post = [];
  let g = fb, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function col(c) { return typeof c === "string" ? hex(c) : c; }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色並びに中間色を足して階調を増やす
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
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
  // 質感は明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.22 + noise(x * 0.035, y * 0.09) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.16; },
    woodV: (x, y) => { const w = x * 0.22 + noise(x * 0.09, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.16; },
    leather: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? -0.09 : 0),
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.14,
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.09,
    fur: (x, y) => (noise(x * 0.9 + y * 0.2, y * 0.32) - 0.5) * 0.3
  };
  function M(s, tex, sh) { return { r: ramp(s), tex: tex || null, sh: sh || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const r = m.r, n = r.length;
    const k = Math.floor(t * (n - 1) + 0.18 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.64);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (nz < 0.5 && nx + ny > 0.6) t += 0.13;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return t;
  }
  // 楕円の立体（球の陰影）。色文字列なら平塗り
  function ball(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "object" ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return shade(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // なめらかな曲線を点列にする
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      const n = step || 8;
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const near = new Float32Array(N), nox = new Float32Array(N), noy = new Float32Array(N);
  // 太さが r0→r1 に変わる丸棒を点列に沿って描く
  function tube(p, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : col(m);
    const R = Math.max(r0, r1) + 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of p) { ax = Math.min(ax, q[0] - R); ay = Math.min(ay, q[1] - R); cx = Math.max(cx, q[0] + R); cy = Math.max(cy, q[1] + R); }
    ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); cx = Math.min(S - 1, Math.ceil(cx)); cy = Math.min(S - 1, Math.ceil(cy));
    for (let y = ay; y <= cy; y++) near.fill(9, y * S + ax, y * S + cx + 1);
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i + 0.5) / n + 0.3;
      const xa = Math.max(ax, Math.floor(Math.min(x0, x0 + dx) - w)), xb = Math.min(cx, Math.ceil(Math.max(x0, x0 + dx) + w));
      const ya = Math.max(ay, Math.floor(Math.min(y0, y0 + dy) - w)), yb = Math.min(cy, Math.ceil(Math.max(y0, y0 + dy) + w));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey, k = y * S + x;
        if (d <= 1 && d < near[k]) { near[k] = d; nox[k] = ex; noy[k] = ey; }
      }
    }
    for (let y = ay; y <= cy; y++) for (let x = ax; x <= cx; x++) {
      const k = y * S + x, d = near[k];
      if (d <= 1) put(x, y, flat || shade(m, lit(nox[k], noy[k], Math.sqrt(1 - d), m), x, y));
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るく、縁に面取りの光と影が付く
  function poly(p, m, fn) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "object" ? 0 : col(m);
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) mask[y * S + x] = 1;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      if (flat) { put(x, y, flat); continue; }
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = fn ? fn(u, v, x, y) : 0.84 - 0.24 * u - 0.42 * v;
      if (!mask[i - S * 2] || !mask[i - 2]) t += 0.17;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= 0.2;
      put(x, y, shade(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(x + j, y + k, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function oval(cx, cy, rx, ry, c) { ball(cx, cy, rx, ry, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const p = [], A = a0 === undefined ? 0 : a0, B = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(6, Math.ceil(Math.abs(B - A) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) { const t = A + (B - A) * i / n; p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
    path(p, c, w);
  }
  // 重ね合わせ。edgeは下の部品との境界線色、castは落ち影
  function compile(buf, x0, y0, x1, y1, cast) {
    const L = { i: [], c: [], o: [], s: [] };
    const s2 = S * 3 + 2;
    for (let y = Math.max(1, y0 - 1); y <= Math.min(S - 2, y1 + 4); y++) for (let x = Math.max(1, x0 - 1); x <= Math.min(S - 2, x1 + 3); x++) {
      const i = y * S + x;
      if (buf[i]) { L.i.push(i); L.c.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) L.o.push(i);
      else if (cast && (buf[i - s2] || buf[i - S * 2 - 1] || buf[i - S - 2])) L.s.push(i);
    }
    return L;
  }
  function stamp(L, d, edge) {
    const s = L.s, o = L.o, ix = L.i, c = L.c;
    for (let k = 0; k < s.length; k++) { const j = s[k] + d, v = g[j]; if (v) g[j] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) for (let k = 0; k < o.length; k++) { const j = o[k] + d; if (g[j]) g[j] = edge; }
    for (let k = 0; k < ix.length; k++) g[ix[k] + d] = c[k];
    if (ix.length && g !== fb) {
      for (let k = 0; k < ix.length; k++) { const j = ix[k] + d, x = j % S, y = (j / S) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    }
  }
  function render(fn, cast) {
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++; g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const L = bx1 >= bx0 ? compile(buf, bx0, by0, bx1, by1, cast) : null;
    if (L) for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--; g = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return L;
  }
  // 動く部品
  function part(fn, edge, cast) {
    const L = render(fn, cast !== false);
    if (L) stamp(L, 0, edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  // 動かない部品は一度だけ描いて使い回す
  function keep(key, fn, edge, cast, dx, dy) {
    let L = cache[key];
    if (L === undefined) L = cache[key] = render(fn, cast !== false);
    if (L) stamp(L, (dy || 0) * S + (dx || 0), edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spin(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function dot(x, y, c) { post.push(Math.round(x), Math.round(y), col(c)); }
  // 輪郭処理の後に重ねるきらめき
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe46a", E = edge || "#b4701c", w = r > 5 ? 2 : 1;
    const pts = [];
    for (let k = -r; k <= r; k++) {
      const h = Math.max(0, Math.round((w) * (1 - Math.abs(k) / r)));
      for (let j = -h; j <= h; j++) pts.push([x + k, y + j], [x + j, y + k]);
    }
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + o[0], q[1] + o[1], E);
    for (const q of pts) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) > r * 0.55 ? C : "#ffffff");
  }
  // 煙や雲。丸の集まりを一つの塊として縁取る
  function puffs(list, body, low, edge) {
    const B = col(body), L = col(low), E = col(edge);
    let a = S, b = S, c = 0, d = 0;
    for (const q of list) {
      const x = q[0], y = q[1], r = q[2];
      if (r < 0.5) continue;
      for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 3 || j < 3 || i > S - 4 || j > S - 4 || (i - x) * (i - x) + (j - y) * (j - y) > r * r) continue;
        const k = j * S + i, v = (i - x) + (j - y) > r * 0.55 ? 2 : 1;
        if (mask[k] !== 1) mask[k] = v;
        a = Math.min(a, i); b = Math.min(b, j); c = Math.max(c, i); d = Math.max(d, j);
      }
    }
    for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++) {
      const k = y * S + x;
      if (mask[k]) post.push(x, y, mask[k] === 1 ? B : L);
      else if (mask[k - 1] || mask[k + 1] || mask[k - S] || mask[k + S]) post.push(x, y, E);
    }
    for (let y = b; y <= d; y++) mask.fill(0, y * S + a, y * S + c + 1);
  }
  function ink(c) {
    return (0xff000000 | ((30 + ((c >> 16) & 255) * 0.2 | 0) << 16) | ((10 + ((c >> 8) & 255) * 0.15 | 0) << 8) | (22 + (c & 255) * 0.2 | 0)) >>> 0;
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
          c = n ? ink(n) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) screen[y * S + x] = post[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const SKIN = M("06281e 0c4228 14602e 258436 45a83c 76c846 b4e65c e4fa9c");
  const BELLY = M("6a4c18 9c7a24 c8a836 e8d054 f8ea84 fffabc", TX.soft);
  const HEAD = [[30, 84], [31, 74], [38, 66], [52, 58], [64, 46], [78, 36], [96, 32], [116, 36], [132, 46], [143, 62], [149, 84], [150, 110], [149, 140], [138, 148], [112, 148], [108, 128], [98, 116], [84, 112], [64, 110], [46, 106], [34, 98]];

  // 重なり合ううろこ。下側の縁が暗く、上側が光る
  function scales(u, v, x, y) {
    const big = x < 66 ? 6.4 : 8.4, h = big * 0.72;
    const row = Math.floor(y / h), off = (row & 1) * big / 2;
    let cx = (Math.floor((x + off) / big) + 0.5) * big - off, cy = (row + 0.5) * h;
    const dx = (x - cx) / (big * 0.55), dy = (y - cy) / (h * 0.75);
    const d = dx * dx + dy * dy;
    let s = d > 0.95 && dy > -0.2 ? -0.2 : (-dy - dx) * 0.11;
    if (d < 0.14 && dy < 0) s += 0.1;
    const nx = (x - 92) / 66, ny = (y - 82) / 56;
    return 0.66 - 0.2 * nx - 0.36 * ny - 0.12 * Math.max(0, nx * nx + ny * ny - 0.5) + s;
  }
  function headArt() {
    // のど（下あご）
    poly([[33, 96], [52, 104], [84, 108], [104, 112], [116, 126], [122, 148], [112, 149], [100, 130], [80, 124], [58, 120], [42, 112], [34, 104]], BELLY);
    for (let k = 0; k < 8; k++) curve([[46 + k * 9, 106 + Math.max(0, k - 4) * 4], [50 + k * 9, 114 + Math.max(0, k - 4) * 5], [50 + k * 9 + Math.max(0, k - 4) * 2, 123 + Math.max(0, k - 3) * 4]], "#9c7a24", 1);
    poly(HEAD, SKIN, scales);
    // 背の濃い縞
    for (const [a, b] of [[[104, 34], [118, 56]], [[126, 44], [136, 72]], [[140, 92], [150, 100]], [[136, 118], [150, 130]]]) {
      curve([a, [(a[0] + b[0]) / 2 + 4, (a[1] + b[1]) / 2], b], "#0c4228", 4);
      curve([[a[0] - 3, a[1] + 3], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3], [b[0] - 3, b[1] + 2]], "#b4e65c", 1);
    }
    // 上唇の大きなうろこ
    for (let k = 0; k < 8; k++) {
      const x = 33 + k * 9.4, y = 93 + Math.min(k, 4) * 2.4 - Math.max(0, k - 5) * 4.5;
      poly([[x, y - 1], [x + 8, y], [x + 9, y + 9], [x + 1, y + 8]], BELLY);
    }
    curve([[31, 96], [48, 106], [70, 110], [92, 106], [106, 92], [110, 84]], "#06281e", 2);
    curve([[33, 101], [52, 110], [74, 113], [92, 110]], "#fffabc", 1);
    // まぶたの張り出し
    tube(spline([[60, 56], [72, 48], [88, 46], [100, 54]]), 3, 4.5, SKIN);
    // 鼻孔
    ball(39, 76, 3.8, 2.8, "#14101c", -0.4);
    ring(39, 76, 5, 4, "#b4e65c", 1, 3.3, 5.6);
  }
  function art(t) {
    const beat = 0.5 + 0.5 * Math.sin(t / 24 * Math.PI * 2 - 1.4);
    // 舌
    const f = pulse(t, 30, 33, 37, 41);
    if (f > 0) {
      part(() => {
        const ex = 34 - 15 * f, ey = 100 + 16 * f;
        tube(spline([[40, 101], [34 - 8 * f, 104 + 6 * f], [ex, ey]]), 2.6, 1.8, M("7a0c34 b81c48 ee4468 ff8c9c"));
        line(ex, ey, ex - 7 * f, ey + 1, "#e83458", 2);
        line(ex, ey, ex - 2 * f, ey + 8 * f, "#e83458", 2);
      }, "#4a0820");
    }
    keep("head", headArt, "#06281e", false);
    // 目
    keep("eye", () => {
      ball(80, 63, 13, 12, "#06281e");
      ball(80, 63, 11, 10, M("7a3c04 b86a08 e89c10 ffcc24 ffe85c fff8b0", TX.grain, 0.6));
      ring(80, 63, 8, 7.5, "#e8900c", 1);
    }, "#06281e", false);
    if (t >= 20 && t < 23) {
      ball(80, 63, 12, 11, SKIN);
      curve([[69, 64], [80, 68], [91, 63]], "#06281e", 2);
    } else {
      ball(79, 63, 2.6, 9.4, "#160a10");
      rect(73, 57, 4, 3, "#ffffff"); rect(74, 56, 2, 5, "#ffffff"); rect(85, 68, 2, 2, "#fff8c8");
    }
    // 熱に反応する赤い窪み
    const glow = ["#6a0c1a", "#9c1422", "#d42428", "#ff4a34", "#ff8c50"][Math.round(beat * 4)];
    const rim = ["#14602e", "#4a6428", "#8c6420", "#cc6424", "#ff8c38"][Math.round(beat * 4)];
    [[46, 87, 3.8], [57, 90, 4.6], [70, 91, 5]].forEach(([x, y, r], i) => {
      ball(x, y, r + 2.4, r + 1.6, rim);
      ball(x, y, r + 1, r + 0.4, "#2a0610");
      ball(x, y + 1, r - 0.8, r - 1.4, glow);
      ring(x, y, r + 2.4, r + 1.6, "#06281e", 1, 3.5, 5.9);
      ring(x, y, r + 2.4, r + 1.6, "#e4fa9c", 1, 0.5, 2.6);
      if (beat > 0.55 + i * 0.1) rect(x - 1, y, 2, 2, "#ffe4a8");
    });
    // 近づいてくる熱の波
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 8) % 24) / 24;
      const cx = 3 + q * 15;
      part(() => ring(cx - 2, 80, 14 + q * 2, 24 - q * 9, q < 0.33 ? "#ffb060" : q < 0.7 ? "#ff6440" : "#e82c3c", q > 0.8 ? 1 : 2, -0.75, 0.75), "#6a1020", false);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    g = fb;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return body_snake_heat_pit_hi;
},
function(){
const play_pentomino_frame_hi = (() => {
  // 五連マスの詰めパズル　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), mask = new Uint8Array(N);
  const pool = [], cache = {}, hexes = {}, post = [];
  let g = fb, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function col(c) { return typeof c === "string" ? hex(c) : c; }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色並びに中間色を足して階調を増やす
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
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
  // 質感は明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.22 + noise(x * 0.035, y * 0.09) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.16; },
    woodV: (x, y) => { const w = x * 0.22 + noise(x * 0.09, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.16; },
    leather: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? -0.09 : 0),
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.14,
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.09,
    fur: (x, y) => (noise(x * 0.9 + y * 0.2, y * 0.32) - 0.5) * 0.3
  };
  function M(s, tex, sh) { return { r: ramp(s), tex: tex || null, sh: sh || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const r = m.r, n = r.length;
    const k = Math.floor(t * (n - 1) + 0.18 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.64);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (nz < 0.5 && nx + ny > 0.6) t += 0.13;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return t;
  }
  // 楕円の立体（球の陰影）。色文字列なら平塗り
  function ball(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "object" ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return shade(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // なめらかな曲線を点列にする
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      const n = step || 8;
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const near = new Float32Array(N), nox = new Float32Array(N), noy = new Float32Array(N);
  // 太さが r0→r1 に変わる丸棒を点列に沿って描く
  function tube(p, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : col(m);
    const R = Math.max(r0, r1) + 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of p) { ax = Math.min(ax, q[0] - R); ay = Math.min(ay, q[1] - R); cx = Math.max(cx, q[0] + R); cy = Math.max(cy, q[1] + R); }
    ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); cx = Math.min(S - 1, Math.ceil(cx)); cy = Math.min(S - 1, Math.ceil(cy));
    for (let y = ay; y <= cy; y++) near.fill(9, y * S + ax, y * S + cx + 1);
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i + 0.5) / n + 0.3;
      const xa = Math.max(ax, Math.floor(Math.min(x0, x0 + dx) - w)), xb = Math.min(cx, Math.ceil(Math.max(x0, x0 + dx) + w));
      const ya = Math.max(ay, Math.floor(Math.min(y0, y0 + dy) - w)), yb = Math.min(cy, Math.ceil(Math.max(y0, y0 + dy) + w));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey, k = y * S + x;
        if (d <= 1 && d < near[k]) { near[k] = d; nox[k] = ex; noy[k] = ey; }
      }
    }
    for (let y = ay; y <= cy; y++) for (let x = ax; x <= cx; x++) {
      const k = y * S + x, d = near[k];
      if (d <= 1) put(x, y, flat || shade(m, lit(nox[k], noy[k], Math.sqrt(1 - d), m), x, y));
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るく、縁に面取りの光と影が付く
  function poly(p, m, fn) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "object" ? 0 : col(m);
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) mask[y * S + x] = 1;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      if (flat) { put(x, y, flat); continue; }
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = fn ? fn(u, v, x, y) : 0.84 - 0.24 * u - 0.42 * v;
      if (!mask[i - S * 2] || !mask[i - 2]) t += 0.17;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= 0.2;
      put(x, y, shade(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(x + j, y + k, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function oval(cx, cy, rx, ry, c) { ball(cx, cy, rx, ry, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const p = [], A = a0 === undefined ? 0 : a0, B = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(6, Math.ceil(Math.abs(B - A) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) { const t = A + (B - A) * i / n; p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
    path(p, c, w);
  }
  // 重ね合わせ。edgeは下の部品との境界線色、castは落ち影
  function compile(buf, x0, y0, x1, y1, cast) {
    const L = { i: [], c: [], o: [], s: [] };
    const s2 = S * 3 + 2;
    for (let y = Math.max(1, y0 - 1); y <= Math.min(S - 2, y1 + 4); y++) for (let x = Math.max(1, x0 - 1); x <= Math.min(S - 2, x1 + 3); x++) {
      const i = y * S + x;
      if (buf[i]) { L.i.push(i); L.c.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) L.o.push(i);
      else if (cast && (buf[i - s2] || buf[i - S * 2 - 1] || buf[i - S - 2])) L.s.push(i);
    }
    return L;
  }
  function stamp(L, d, edge) {
    const s = L.s, o = L.o, ix = L.i, c = L.c;
    for (let k = 0; k < s.length; k++) { const j = s[k] + d, v = g[j]; if (v) g[j] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) for (let k = 0; k < o.length; k++) { const j = o[k] + d; if (g[j]) g[j] = edge; }
    for (let k = 0; k < ix.length; k++) g[ix[k] + d] = c[k];
    if (ix.length && g !== fb) {
      for (let k = 0; k < ix.length; k++) { const j = ix[k] + d, x = j % S, y = (j / S) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    }
  }
  function render(fn, cast) {
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++; g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const L = bx1 >= bx0 ? compile(buf, bx0, by0, bx1, by1, cast) : null;
    if (L) for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--; g = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return L;
  }
  // 動く部品
  function part(fn, edge, cast) {
    const L = render(fn, cast !== false);
    if (L) stamp(L, 0, edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  // 動かない部品は一度だけ描いて使い回す
  function keep(key, fn, edge, cast, dx, dy) {
    let L = cache[key];
    if (L === undefined) L = cache[key] = render(fn, cast !== false);
    if (L) stamp(L, (dy || 0) * S + (dx || 0), edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spin(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function dot(x, y, c) { post.push(Math.round(x), Math.round(y), col(c)); }
  // 輪郭処理の後に重ねるきらめき
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe46a", E = edge || "#b4701c", w = r > 5 ? 2 : 1;
    const pts = [];
    for (let k = -r; k <= r; k++) {
      const h = Math.max(0, Math.round((w) * (1 - Math.abs(k) / r)));
      for (let j = -h; j <= h; j++) pts.push([x + k, y + j], [x + j, y + k]);
    }
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + o[0], q[1] + o[1], E);
    for (const q of pts) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) > r * 0.55 ? C : "#ffffff");
  }
  // 煙や雲。丸の集まりを一つの塊として縁取る
  function puffs(list, body, low, edge) {
    const B = col(body), L = col(low), E = col(edge);
    let a = S, b = S, c = 0, d = 0;
    for (const q of list) {
      const x = q[0], y = q[1], r = q[2];
      if (r < 0.5) continue;
      for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 3 || j < 3 || i > S - 4 || j > S - 4 || (i - x) * (i - x) + (j - y) * (j - y) > r * r) continue;
        const k = j * S + i, v = (i - x) + (j - y) > r * 0.55 ? 2 : 1;
        if (mask[k] !== 1) mask[k] = v;
        a = Math.min(a, i); b = Math.min(b, j); c = Math.max(c, i); d = Math.max(d, j);
      }
    }
    for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++) {
      const k = y * S + x;
      if (mask[k]) post.push(x, y, mask[k] === 1 ? B : L);
      else if (mask[k - 1] || mask[k + 1] || mask[k - S] || mask[k + S]) post.push(x, y, E);
    }
    for (let y = b; y <= d; y++) mask.fill(0, y * S + a, y * S + c + 1);
  }
  function ink(c) {
    return (0xff000000 | ((30 + ((c >> 16) & 255) * 0.2 | 0) << 16) | ((10 + ((c >> 8) & 255) * 0.15 | 0) << 8) | (22 + (c & 255) * 0.2 | 0)) >>> 0;
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
          c = n ? ink(n) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) screen[y * S + x] = post[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const GRID = ["LLLLIIIIIF", "LTTTWWNFFF", "ZZTWWXNNFY", "VZTWXXXNYY", "VZZPPXUNUY", "VVVPPPUUUY"];
  const HUES = { F: "8c1030 c42444 ee4458 ff8890", I: "142c84 2454c0 3c80e8 8cc0ff", L: "94380a d05c10 fa8c24 ffc664", N: "0c5424 1c8434 38b848 8ce874", P: "8c6408 cc9c0c f8cc24 fff484", T: "48146c 7430a0 a454d8 d09cff", U: "065064 0c8490 20bcc4 8cf0e8", V: "8c1c58 cc3c84 f468a8 ffb0d4", W: "3c5c08 649410 98cc24 d8f874", X: "62040c a0101c d82c2c ff7060", Y: "201c5c 383498 5c58cc a09cf8", Z: "54300f 885020 b87838 ecb470" };
  const MAT = {};
  for (const k in HUES) MAT[k] = M(HUES[k], TX.soft);
  const WOOD = M("24100a 401c10 602c18 844222 a86030 cc8444 e8ac68", TX.wood, 0.3);
  const C = 12, OX = 22, OY = 52;
  const at = (x, y) => y >= 0 && y < 6 && x >= 0 && x < 10 ? GRID[y][x] : "";

  function piece(k, dx, dy) {
    const m = MAT[k];
    for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) {
      if (at(x, y) !== k) continue;
      const nl = at(x - 1, y) !== k, nr = at(x + 1, y) !== k, nu = at(x, y - 1) !== k, nd = at(x, y + 1) !== k;
      const X = OX + x * C + dx, Y = OY + y * C + dy;
      area(X, Y, X + C - 1, Y + C - 1, (px0, py0) => {
        const i = px0 - X, j = py0 - Y;
        if ((nr && i === C - 1) || (nd && j === C - 1)) return hex("#1e0e16");
        let v = 0.6 - (i + j) * 0.006;
        if ((nu && j < 2) || (nl && i < 2)) v = 0.95;
        else if ((nd && j > C - 5) || (nr && i > C - 5)) v = 0.22;
        else if (i > 1 && j > 1 && i < 5 && j < 4) v += 0.18;
        return shade(m, v, px0, py0);
      });
    }
  }
  function frameArt() {
    poly([[14, 126], [150, 126], [150, 138], [146, 144], [18, 144], [14, 138]], WOOD, (u, v) => 0.3 - v * 0.15);
    poly([[18, 40], [146, 40], [152, 46], [152, 130], [146, 136], [18, 136], [12, 130], [12, 46]], WOOD, (u, v) => 0.72 - u * 0.12 - v * 0.2);
    rect(20, 50, 124, 76, "#1c0a08");
    area(21, 51, 143, 125, (x, y) => shade(WOOD, x < 24 || y < 55 ? 0.08 : 0.24, x, y));
    line(14, 46, 20, 50, "#cc8444", 1); line(150, 46, 144, 50, "#602c18", 1);
    line(14, 130, 20, 126, "#602c18", 1); line(150, 130, 144, 126, "#401c10", 1);
    for (const [x, y] of [[18, 46], [146, 46], [18, 130], [146, 130]]) {
      ball(x, y, 3.6, 3.6, M("6c4808 b08410 e8bc30 fff090", null, 1));
      line(x - 2, y + 1, x + 2, y - 1, "#6c4808", 1);
    }
  }
  function art(t) {
    keep("frame", frameArt, "#24100a");
    keep("pieces", () => { for (const k of "FINPTUVWXYZ") piece(k, 0, 0); }, "", false);
    let lift;
    if (t < 8) lift = 30;
    else if (t < 24) lift = Math.round(30 * (1 - Math.pow((t - 8) / 16, 2)));
    else if (t < 34) lift = 0;
    else lift = Math.round(30 * (0.5 - 0.5 * Math.cos((t - 34) / 14 * Math.PI)));
    const hover = lift > 24 ? Math.round(2 * wave(t, 16)) : 0;
    if (lift > 2) {
      for (let x = 0; x < 4; x++) area(OX + x * C + 2, OY + 2, OX + x * C + C - 1, OY + C - 3, (i, j) => (i + j) & 1 ? hex("#100404") : 0);
      area(OX + 2, OY + C - 2, OX + C - 3, OY + C * 2 - 3, (i, j) => (i + j) & 1 ? hex("#100404") : 0);
    }
    part(() => piece("L", 0, hover - lift), "#1e0e16", lift > 2);
    // 天面のつや
    for (let k = 0; k < 3; k++) {
      const x = OX + 8 + k * 42 + ((t * 1) % 48) / 4;
      line(x, OY + 70, x + 4, OY + 66, "#fff8f0", 1);
    }
    if (t >= 24 && t < 33) {
      const r = [3, 6, 9, 8, 6, 5, 3, 2, 1][t - 24];
      spark(24, 46, r); spark(72, 56, r - 2); spark(148, 70, r - 3, "#ffffff", "#8c5a20");
    }
    spark(132, 26, 7 * pulse(t, 2, 8, 12, 18));
    spark(148, 36, 4 * pulse(t, 36, 40, 43, 47));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    g = fb;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return play_pentomino_frame_hi;
},
function(){
const appl_electric_baby_swing_hi = (() => {
  // 電動ゆりかごバウンサー　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), mask = new Uint8Array(N);
  const pool = [], cache = {}, hexes = {}, post = [];
  let g = fb, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function col(c) { return typeof c === "string" ? hex(c) : c; }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色並びに中間色を足して階調を増やす
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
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
  // 質感は明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.22 + noise(x * 0.035, y * 0.09) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.16; },
    woodV: (x, y) => { const w = x * 0.22 + noise(x * 0.09, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.16; },
    leather: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? -0.09 : 0),
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.14,
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.09,
    fur: (x, y) => (noise(x * 0.9 + y * 0.2, y * 0.32) - 0.5) * 0.3
  };
  function M(s, tex, sh) { return { r: ramp(s), tex: tex || null, sh: sh || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const r = m.r, n = r.length;
    const k = Math.floor(t * (n - 1) + 0.18 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.64);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (nz < 0.5 && nx + ny > 0.6) t += 0.13;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return t;
  }
  // 楕円の立体（球の陰影）。色文字列なら平塗り
  function ball(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "object" ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return shade(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // なめらかな曲線を点列にする
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      const n = step || 8;
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const near = new Float32Array(N), nox = new Float32Array(N), noy = new Float32Array(N);
  // 太さが r0→r1 に変わる丸棒を点列に沿って描く
  function tube(p, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : col(m);
    const R = Math.max(r0, r1) + 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of p) { ax = Math.min(ax, q[0] - R); ay = Math.min(ay, q[1] - R); cx = Math.max(cx, q[0] + R); cy = Math.max(cy, q[1] + R); }
    ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); cx = Math.min(S - 1, Math.ceil(cx)); cy = Math.min(S - 1, Math.ceil(cy));
    for (let y = ay; y <= cy; y++) near.fill(9, y * S + ax, y * S + cx + 1);
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i + 0.5) / n + 0.3;
      const xa = Math.max(ax, Math.floor(Math.min(x0, x0 + dx) - w)), xb = Math.min(cx, Math.ceil(Math.max(x0, x0 + dx) + w));
      const ya = Math.max(ay, Math.floor(Math.min(y0, y0 + dy) - w)), yb = Math.min(cy, Math.ceil(Math.max(y0, y0 + dy) + w));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey, k = y * S + x;
        if (d <= 1 && d < near[k]) { near[k] = d; nox[k] = ex; noy[k] = ey; }
      }
    }
    for (let y = ay; y <= cy; y++) for (let x = ax; x <= cx; x++) {
      const k = y * S + x, d = near[k];
      if (d <= 1) put(x, y, flat || shade(m, lit(nox[k], noy[k], Math.sqrt(1 - d), m), x, y));
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るく、縁に面取りの光と影が付く
  function poly(p, m, fn) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "object" ? 0 : col(m);
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) mask[y * S + x] = 1;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      if (flat) { put(x, y, flat); continue; }
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = fn ? fn(u, v, x, y) : 0.84 - 0.24 * u - 0.42 * v;
      if (!mask[i - S * 2] || !mask[i - 2]) t += 0.17;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= 0.2;
      put(x, y, shade(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(x + j, y + k, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function oval(cx, cy, rx, ry, c) { ball(cx, cy, rx, ry, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const p = [], A = a0 === undefined ? 0 : a0, B = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(6, Math.ceil(Math.abs(B - A) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) { const t = A + (B - A) * i / n; p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
    path(p, c, w);
  }
  // 重ね合わせ。edgeは下の部品との境界線色、castは落ち影
  function compile(buf, x0, y0, x1, y1, cast) {
    const L = { i: [], c: [], o: [], s: [] };
    const s2 = S * 3 + 2;
    for (let y = Math.max(1, y0 - 1); y <= Math.min(S - 2, y1 + 4); y++) for (let x = Math.max(1, x0 - 1); x <= Math.min(S - 2, x1 + 3); x++) {
      const i = y * S + x;
      if (buf[i]) { L.i.push(i); L.c.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) L.o.push(i);
      else if (cast && (buf[i - s2] || buf[i - S * 2 - 1] || buf[i - S - 2])) L.s.push(i);
    }
    return L;
  }
  function stamp(L, d, edge) {
    const s = L.s, o = L.o, ix = L.i, c = L.c;
    for (let k = 0; k < s.length; k++) { const j = s[k] + d, v = g[j]; if (v) g[j] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) for (let k = 0; k < o.length; k++) { const j = o[k] + d; if (g[j]) g[j] = edge; }
    for (let k = 0; k < ix.length; k++) g[ix[k] + d] = c[k];
    if (ix.length && g !== fb) {
      for (let k = 0; k < ix.length; k++) { const j = ix[k] + d, x = j % S, y = (j / S) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    }
  }
  function render(fn, cast) {
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++; g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const L = bx1 >= bx0 ? compile(buf, bx0, by0, bx1, by1, cast) : null;
    if (L) for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--; g = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return L;
  }
  // 動く部品
  function part(fn, edge, cast) {
    const L = render(fn, cast !== false);
    if (L) stamp(L, 0, edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  // 動かない部品は一度だけ描いて使い回す
  function keep(key, fn, edge, cast, dx, dy) {
    let L = cache[key];
    if (L === undefined) L = cache[key] = render(fn, cast !== false);
    if (L) stamp(L, (dy || 0) * S + (dx || 0), edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spin(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function dot(x, y, c) { post.push(Math.round(x), Math.round(y), col(c)); }
  // 輪郭処理の後に重ねるきらめき
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe46a", E = edge || "#b4701c", w = r > 5 ? 2 : 1;
    const pts = [];
    for (let k = -r; k <= r; k++) {
      const h = Math.max(0, Math.round((w) * (1 - Math.abs(k) / r)));
      for (let j = -h; j <= h; j++) pts.push([x + k, y + j], [x + j, y + k]);
    }
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + o[0], q[1] + o[1], E);
    for (const q of pts) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) > r * 0.55 ? C : "#ffffff");
  }
  // 煙や雲。丸の集まりを一つの塊として縁取る
  function puffs(list, body, low, edge) {
    const B = col(body), L = col(low), E = col(edge);
    let a = S, b = S, c = 0, d = 0;
    for (const q of list) {
      const x = q[0], y = q[1], r = q[2];
      if (r < 0.5) continue;
      for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 3 || j < 3 || i > S - 4 || j > S - 4 || (i - x) * (i - x) + (j - y) * (j - y) > r * r) continue;
        const k = j * S + i, v = (i - x) + (j - y) > r * 0.55 ? 2 : 1;
        if (mask[k] !== 1) mask[k] = v;
        a = Math.min(a, i); b = Math.min(b, j); c = Math.max(c, i); d = Math.max(d, j);
      }
    }
    for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++) {
      const k = y * S + x;
      if (mask[k]) post.push(x, y, mask[k] === 1 ? B : L);
      else if (mask[k - 1] || mask[k + 1] || mask[k - S] || mask[k + S]) post.push(x, y, E);
    }
    for (let y = b; y <= d; y++) mask.fill(0, y * S + a, y * S + c + 1);
  }
  function ink(c) {
    return (0xff000000 | ((30 + ((c >> 16) & 255) * 0.2 | 0) << 16) | ((10 + ((c >> 8) & 255) * 0.15 | 0) << 8) | (22 + (c & 255) * 0.2 | 0)) >>> 0;
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
          c = n ? ink(n) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) screen[y * S + x] = post[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const WHITE = M("5c6490 8c96bc b8c2de dce4f4 f4f8ff ffffff", null, 0.8);
  const BLUE = M("24406c 3a6498 548cc0 78b4dc a4d4f0 ccecff eefaff", TX.cloth);
  const PINK = M("8c4468 c46c8c ec98ac ffc4cc ffe8ec", TX.soft);
  const GOLD = M("94580c d89418 ffc830 ffe870 fffac8", null, 0.8);

  function baseArt() {
    poly([[18, 136], [40, 128], [124, 128], [146, 136], [150, 144], [140, 150], [24, 150], [14, 144]], WHITE, (u, v) => 0.82 - v * 0.55);
    line(18, 142, 146, 142, "#8c96bc", 1);
    poly([[52, 126], [112, 126], [120, 148], [44, 148]], WHITE, (u, v) => 0.9 - u * 0.3 - v * 0.15);
    for (const x of [30, 134]) { ball(x, 146, 6, 2.6, "#5c6490"); }
  }
  function frameArt() {
    for (const s of [-1, 1]) {
      const p = spline([[82, 18], [82 + s * 24, 21], [82 + s * 45, 38], [82 + s * 57, 66], [82 + s * 61, 100], [82 + s * 54, 138]]);
      tube(p, 5, 6.5, WHITE);
      curve([[82 + s * 56, 74], [82 + s * 59, 98], [82 + s * 55, 122]], "#b8c2de", 1);
      ball(82 + s * 56, 130, 8, 6, BLUE);
    }
    ball(82, 20, 11, 10, WHITE);
    ball(82, 20, 5, 5, BLUE);
    ring(82, 20, 7, 7, "#8c96bc", 1);
  }
  function art(t) {
    const a = 0.24 * wave(t, 48);
    const R = p => spin(p, 82, 20, a);
    keep("base", baseArt, "#343a60");
    // 吊りひもと座面
    part(() => {
      const s = R([[79, 26], [45, 80], [85, 26], [119, 80]]);
      cap(s[0][0], s[0][1], s[1][0], s[1][1], 2.2, 2.6, BLUE);
      cap(s[2][0], s[2][1], s[3][0], s[3][1], 2.2, 2.6, BLUE);
    }, "#24406c");
    // 揺れる星のおもちゃ
    const hook = R([[82, 48]])[0];
    const sx = hook[0] - a * 24, sy = hook[1] + 14;
    line(82 + (hook[0] - 82) * 0.3, 30, sx, sy - 8, "#8c96bc", 1);
    part(() => {
      const p = [];
      for (let i = 0; i < 10; i++) { const r = i & 1 ? 4.6 : 10.5, q = i * Math.PI / 5 - Math.PI / 2 - a * 0.6; p.push([sx + Math.cos(q) * r, sy + Math.sin(q) * r]); }
      poly(p, GOLD);
      rect(sx - 4, sy - 1, 2, 2, "#5c2c10"); rect(sx + 3, sy - 1, 2, 2, "#5c2c10");
      line(sx - 2, sy + 3, sx + 2, sy + 3, "#c4641c", 1);
    }, "#6c3c08");
    const seat = R([[36, 76], [47, 72], [56, 84], [66, 93], [84, 96], [100, 92], [114, 82], [123, 74], [130, 80], [126, 98], [112, 112], [92, 119], [70, 118], [52, 108], [40, 92]]);
    const mid = R([[82, 100]])[0];
    part(() => {
      poly(seat, BLUE, (u, v) => 0.82 - 0.22 * u - 0.45 * v + 0.14 * Math.sin(u * 9 + v * 3) * v);
      curve(R([[43, 82], [58, 100], [80, 106], [104, 100], [122, 82]]), "#f4f8ff", 4);
      curve(R([[43, 85], [58, 103], [80, 109], [104, 103], [122, 85]]), "#548cc0", 1);
      curve(R([[52, 106], [70, 115], [92, 116], [112, 108]]), "#3a6498", 1);
      for (let k = 0; k < 7; k++) { const q = R([[55 + k * 9, 109 + Math.sin(k / 6 * Math.PI) * 4]])[0]; rect(q[0], q[1], 2, 1, "#eefaff"); }
      // 腰ベルトと留め具
      curve(R([[62, 94], [72, 99], [86, 100], [98, 95]]), "#3a6498", 3);
      const b = R([[81, 99]])[0];
      ball(b[0], b[1], 4.5, 3.8, GOLD);
    }, "#24406c");
    const pil = R([[53, 84]])[0];
    part(() => {
      ball(pil[0], pil[1], 12, 9, PINK, a + 0.55);
      curve([[pil[0] - 7, pil[1] - 1], [pil[0], pil[1] + 3], [pil[0] + 7, pil[1] + 2]], "#c46c8c", 1);
    }, "#6c2c50");
    keep("frame", frameArt, "#343a60");
    // 前面の操作ダイヤル
    keep("dial", () => {
      ball(82, 138, 12, 10.5, "#343a60");
      ball(82, 137, 10.5, 9.5, BLUE);
      for (let k = 0; k < 7; k++) { const q = Math.PI * (0.9 + k * 0.2); px(82 + Math.cos(q) * 14, 137 + Math.sin(q) * 11.5, "#343a60"); }
    }, "#24406c");
    const d = -Math.PI / 2 + 0.9 * wave(t, 48, 1.2);
    line(82, 137, 82 + Math.cos(d) * 7, 137 + Math.sin(d) * 6.5, "#ffffff", 2);
    const on = t % 24 < 15;
    ball(62, 138, 3, 3, on ? "#48e078" : "#247044"); px(61, 137, on ? "#e0ffe8" : "#60b080");
    ball(102, 138, 3, 3, "#ff7c94"); px(101, 137, "#ffe0e4");
    spark(130, 24, 6 * pulse(t, 6, 12, 16, 22));
    spark(34, 34, 5 * pulse(t, 28, 33, 37, 43), "#c4e8ff", "#4a78b0");
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    g = fb;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return appl_electric_baby_swing_hi;
},
function(){
const stat_paper_clips_chain_hi = (() => {
  // ゼムクリップの鎖　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), mask = new Uint8Array(N);
  const pool = [], cache = {}, hexes = {}, post = [];
  let g = fb, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function col(c) { return typeof c === "string" ? hex(c) : c; }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色並びに中間色を足して階調を増やす
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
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
  // 質感は明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.22 + noise(x * 0.035, y * 0.09) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.16; },
    woodV: (x, y) => { const w = x * 0.22 + noise(x * 0.09, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.16; },
    leather: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? -0.09 : 0),
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.14,
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.09,
    fur: (x, y) => (noise(x * 0.9 + y * 0.2, y * 0.32) - 0.5) * 0.3
  };
  function M(s, tex, sh) { return { r: ramp(s), tex: tex || null, sh: sh || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const r = m.r, n = r.length;
    const k = Math.floor(t * (n - 1) + 0.18 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.64);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (nz < 0.5 && nx + ny > 0.6) t += 0.13;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return t;
  }
  // 楕円の立体（球の陰影）。色文字列なら平塗り
  function ball(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "object" ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return shade(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // なめらかな曲線を点列にする
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      const n = step || 8;
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const near = new Float32Array(N), nox = new Float32Array(N), noy = new Float32Array(N);
  // 太さが r0→r1 に変わる丸棒を点列に沿って描く
  function tube(p, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : col(m);
    const R = Math.max(r0, r1) + 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of p) { ax = Math.min(ax, q[0] - R); ay = Math.min(ay, q[1] - R); cx = Math.max(cx, q[0] + R); cy = Math.max(cy, q[1] + R); }
    ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); cx = Math.min(S - 1, Math.ceil(cx)); cy = Math.min(S - 1, Math.ceil(cy));
    for (let y = ay; y <= cy; y++) near.fill(9, y * S + ax, y * S + cx + 1);
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i + 0.5) / n + 0.3;
      const xa = Math.max(ax, Math.floor(Math.min(x0, x0 + dx) - w)), xb = Math.min(cx, Math.ceil(Math.max(x0, x0 + dx) + w));
      const ya = Math.max(ay, Math.floor(Math.min(y0, y0 + dy) - w)), yb = Math.min(cy, Math.ceil(Math.max(y0, y0 + dy) + w));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey, k = y * S + x;
        if (d <= 1 && d < near[k]) { near[k] = d; nox[k] = ex; noy[k] = ey; }
      }
    }
    for (let y = ay; y <= cy; y++) for (let x = ax; x <= cx; x++) {
      const k = y * S + x, d = near[k];
      if (d <= 1) put(x, y, flat || shade(m, lit(nox[k], noy[k], Math.sqrt(1 - d), m), x, y));
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るく、縁に面取りの光と影が付く
  function poly(p, m, fn) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "object" ? 0 : col(m);
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) mask[y * S + x] = 1;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      if (flat) { put(x, y, flat); continue; }
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = fn ? fn(u, v, x, y) : 0.84 - 0.24 * u - 0.42 * v;
      if (!mask[i - S * 2] || !mask[i - 2]) t += 0.17;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= 0.2;
      put(x, y, shade(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(x + j, y + k, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function oval(cx, cy, rx, ry, c) { ball(cx, cy, rx, ry, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const p = [], A = a0 === undefined ? 0 : a0, B = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(6, Math.ceil(Math.abs(B - A) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) { const t = A + (B - A) * i / n; p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
    path(p, c, w);
  }
  // 重ね合わせ。edgeは下の部品との境界線色、castは落ち影
  function compile(buf, x0, y0, x1, y1, cast) {
    const L = { i: [], c: [], o: [], s: [] };
    const s2 = S * 3 + 2;
    for (let y = Math.max(1, y0 - 1); y <= Math.min(S - 2, y1 + 4); y++) for (let x = Math.max(1, x0 - 1); x <= Math.min(S - 2, x1 + 3); x++) {
      const i = y * S + x;
      if (buf[i]) { L.i.push(i); L.c.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) L.o.push(i);
      else if (cast && (buf[i - s2] || buf[i - S * 2 - 1] || buf[i - S - 2])) L.s.push(i);
    }
    return L;
  }
  function stamp(L, d, edge) {
    const s = L.s, o = L.o, ix = L.i, c = L.c;
    for (let k = 0; k < s.length; k++) { const j = s[k] + d, v = g[j]; if (v) g[j] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) for (let k = 0; k < o.length; k++) { const j = o[k] + d; if (g[j]) g[j] = edge; }
    for (let k = 0; k < ix.length; k++) g[ix[k] + d] = c[k];
    if (ix.length && g !== fb) {
      for (let k = 0; k < ix.length; k++) { const j = ix[k] + d, x = j % S, y = (j / S) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    }
  }
  function render(fn, cast) {
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++; g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const L = bx1 >= bx0 ? compile(buf, bx0, by0, bx1, by1, cast) : null;
    if (L) for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--; g = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return L;
  }
  // 動く部品
  function part(fn, edge, cast) {
    const L = render(fn, cast !== false);
    if (L) stamp(L, 0, edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  // 動かない部品は一度だけ描いて使い回す
  function keep(key, fn, edge, cast, dx, dy) {
    let L = cache[key];
    if (L === undefined) L = cache[key] = render(fn, cast !== false);
    if (L) stamp(L, (dy || 0) * S + (dx || 0), edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spin(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function dot(x, y, c) { post.push(Math.round(x), Math.round(y), col(c)); }
  // 輪郭処理の後に重ねるきらめき
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe46a", E = edge || "#b4701c", w = r > 5 ? 2 : 1;
    const pts = [];
    for (let k = -r; k <= r; k++) {
      const h = Math.max(0, Math.round((w) * (1 - Math.abs(k) / r)));
      for (let j = -h; j <= h; j++) pts.push([x + k, y + j], [x + j, y + k]);
    }
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + o[0], q[1] + o[1], E);
    for (const q of pts) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) > r * 0.55 ? C : "#ffffff");
  }
  // 煙や雲。丸の集まりを一つの塊として縁取る
  function puffs(list, body, low, edge) {
    const B = col(body), L = col(low), E = col(edge);
    let a = S, b = S, c = 0, d = 0;
    for (const q of list) {
      const x = q[0], y = q[1], r = q[2];
      if (r < 0.5) continue;
      for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 3 || j < 3 || i > S - 4 || j > S - 4 || (i - x) * (i - x) + (j - y) * (j - y) > r * r) continue;
        const k = j * S + i, v = (i - x) + (j - y) > r * 0.55 ? 2 : 1;
        if (mask[k] !== 1) mask[k] = v;
        a = Math.min(a, i); b = Math.min(b, j); c = Math.max(c, i); d = Math.max(d, j);
      }
    }
    for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++) {
      const k = y * S + x;
      if (mask[k]) post.push(x, y, mask[k] === 1 ? B : L);
      else if (mask[k - 1] || mask[k + 1] || mask[k - S] || mask[k + S]) post.push(x, y, E);
    }
    for (let y = b; y <= d; y++) mask.fill(0, y * S + a, y * S + c + 1);
  }
  function ink(c) {
    return (0xff000000 | ((30 + ((c >> 16) & 255) * 0.2 | 0) << 16) | ((10 + ((c >> 8) & 255) * 0.15 | 0) << 8) | (22 + (c & 255) * 0.2 | 0)) >>> 0;
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
          c = n ? ink(n) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) screen[y * S + x] = post[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const WIRE = [
    M("6c0c28 a8142c e03444 ff7478 ffc8c4", null, 1),
    M("8c3404 c85c08 f8871c ffb454 ffe4b4", null, 1),
    M("7c5c04 b88c08 ecc414 ffec5c fffccc", null, 1),
    M("085428 108438 30b44c 7ce474 d4ffc4", null, 1),
    M("0c2c74 1850ac 2c7cdc 6cb4ff ccecff", null, 1)
  ];
  // クリップ1本分の針金の道すじ（上端が原点）
  const SHAPE = (() => {
    const p = [];
    const seg = (x0, y0, x1, y1) => { for (let i = 0; i < 6; i++) p.push([x0 + (x1 - x0) * i / 6, y0 + (y1 - y0) * i / 6]); };
    const turn = (cx, cy, r, a0, a1) => { for (let i = 0; i < 12; i++) { const a = a0 + (a1 - a0) * i / 12; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
    seg(5, 11, 5, 27);
    turn(0, 27, 5, 0, Math.PI);
    seg(-5, 27, -5, 9);
    turn(2.5, 9, 7.5, Math.PI, Math.PI * 2);
    seg(10, 9, 10, 30);
    turn(-0.5, 30, 10.5, 0, Math.PI);
    seg(-11, 30, -11, 13);
    p.push([-11, 13]);
    return p;
  })();

  function clip(cx, cy, m, a, sq) {
    const pts = spin(SHAPE.map(q => [cx + q[0] * sq, cy + q[1] * 0.93]), cx, cy + 18, a);
    part(() => {
      tube(pts, 2.7, 2.7, m);
      const hi = pts.slice(pts.length - 18, pts.length - 6);
      path(hi.map(q => [q[0] - 1, q[1]]), m.r[m.r.length - 1], 1);
    }, "#24102c");
  }
  function art(t) {
    const swing = i => 17 * Math.pow(Math.max(0, i) / 4.6, 1.35) * wave(t, 48, -i * 0.42);
    // 上の画びょう
    keep("pin", () => {
      ball(82, 17, 8, 7, M("4c5474 8890ac c0c8dc eef2ff ffffff", null, 1));
      ball(82, 16, 3.4, 3, M("6c0c28 c4243c ff6470 ffd0d0", null, 1));
    }, "#24283c");
    for (let i = 0; i < 5; i++) {
      const x0 = 82 + swing(i), x1 = 82 + swing(i + 1);
      const tilt = -Math.atan2(x1 - x0, 30) + (i & 1 ? -0.07 : 0.07);
      clip((x0 + x1) / 2, 19 + i * 24, WIRE[i], tilt, i & 1 ? 1.15 : 1.55);
    }
    const g = t % 24;
    const r = g < 8 ? [2, 4, 6, 7, 6, 4, 3, 1][g] : 0;
    if (t < 24) spark(114, 28, r); else spark(48, 62, r);
    spark(120 + swing(3) * 0.4, 96, 5 * pulse(t, 14, 19, 22, 28), "#c4ecff", "#3c74b4");
    spark(44 + swing(4) * 0.4, 128, 5 * pulse(t, 32, 37, 40, 46));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    g = fb;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return stat_paper_clips_chain_hi;
},
function(){
const furn_cobbler_bench_table_hi = (() => {
  // 靴職人のベンチ机　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), mask = new Uint8Array(N);
  const pool = [], cache = {}, hexes = {}, post = [];
  let g = fb, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function col(c) { return typeof c === "string" ? hex(c) : c; }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色並びに中間色を足して階調を増やす
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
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
  // 質感は明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.22 + noise(x * 0.035, y * 0.09) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.16; },
    woodV: (x, y) => { const w = x * 0.22 + noise(x * 0.09, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.16; },
    leather: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? -0.09 : 0),
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.14,
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.09,
    fur: (x, y) => (noise(x * 0.9 + y * 0.2, y * 0.32) - 0.5) * 0.3
  };
  function M(s, tex, sh) { return { r: ramp(s), tex: tex || null, sh: sh || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const r = m.r, n = r.length;
    const k = Math.floor(t * (n - 1) + 0.18 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.64);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (nz < 0.5 && nx + ny > 0.6) t += 0.13;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return t;
  }
  // 楕円の立体（球の陰影）。色文字列なら平塗り
  function ball(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "object" ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return shade(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // なめらかな曲線を点列にする
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      const n = step || 8;
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const near = new Float32Array(N), nox = new Float32Array(N), noy = new Float32Array(N);
  // 太さが r0→r1 に変わる丸棒を点列に沿って描く
  function tube(p, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : col(m);
    const R = Math.max(r0, r1) + 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of p) { ax = Math.min(ax, q[0] - R); ay = Math.min(ay, q[1] - R); cx = Math.max(cx, q[0] + R); cy = Math.max(cy, q[1] + R); }
    ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); cx = Math.min(S - 1, Math.ceil(cx)); cy = Math.min(S - 1, Math.ceil(cy));
    for (let y = ay; y <= cy; y++) near.fill(9, y * S + ax, y * S + cx + 1);
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i + 0.5) / n + 0.3;
      const xa = Math.max(ax, Math.floor(Math.min(x0, x0 + dx) - w)), xb = Math.min(cx, Math.ceil(Math.max(x0, x0 + dx) + w));
      const ya = Math.max(ay, Math.floor(Math.min(y0, y0 + dy) - w)), yb = Math.min(cy, Math.ceil(Math.max(y0, y0 + dy) + w));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey, k = y * S + x;
        if (d <= 1 && d < near[k]) { near[k] = d; nox[k] = ex; noy[k] = ey; }
      }
    }
    for (let y = ay; y <= cy; y++) for (let x = ax; x <= cx; x++) {
      const k = y * S + x, d = near[k];
      if (d <= 1) put(x, y, flat || shade(m, lit(nox[k], noy[k], Math.sqrt(1 - d), m), x, y));
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るく、縁に面取りの光と影が付く
  function poly(p, m, fn) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "object" ? 0 : col(m);
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) mask[y * S + x] = 1;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      if (flat) { put(x, y, flat); continue; }
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = fn ? fn(u, v, x, y) : 0.84 - 0.24 * u - 0.42 * v;
      if (!mask[i - S * 2] || !mask[i - 2]) t += 0.17;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= 0.2;
      put(x, y, shade(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(x + j, y + k, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function oval(cx, cy, rx, ry, c) { ball(cx, cy, rx, ry, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const p = [], A = a0 === undefined ? 0 : a0, B = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(6, Math.ceil(Math.abs(B - A) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) { const t = A + (B - A) * i / n; p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
    path(p, c, w);
  }
  // 重ね合わせ。edgeは下の部品との境界線色、castは落ち影
  function compile(buf, x0, y0, x1, y1, cast) {
    const L = { i: [], c: [], o: [], s: [] };
    const s2 = S * 3 + 2;
    for (let y = Math.max(1, y0 - 1); y <= Math.min(S - 2, y1 + 4); y++) for (let x = Math.max(1, x0 - 1); x <= Math.min(S - 2, x1 + 3); x++) {
      const i = y * S + x;
      if (buf[i]) { L.i.push(i); L.c.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) L.o.push(i);
      else if (cast && (buf[i - s2] || buf[i - S * 2 - 1] || buf[i - S - 2])) L.s.push(i);
    }
    return L;
  }
  function stamp(L, d, edge) {
    const s = L.s, o = L.o, ix = L.i, c = L.c;
    for (let k = 0; k < s.length; k++) { const j = s[k] + d, v = g[j]; if (v) g[j] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) for (let k = 0; k < o.length; k++) { const j = o[k] + d; if (g[j]) g[j] = edge; }
    for (let k = 0; k < ix.length; k++) g[ix[k] + d] = c[k];
    if (ix.length && g !== fb) {
      for (let k = 0; k < ix.length; k++) { const j = ix[k] + d, x = j % S, y = (j / S) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    }
  }
  function render(fn, cast) {
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++; g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const L = bx1 >= bx0 ? compile(buf, bx0, by0, bx1, by1, cast) : null;
    if (L) for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--; g = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return L;
  }
  // 動く部品
  function part(fn, edge, cast) {
    const L = render(fn, cast !== false);
    if (L) stamp(L, 0, edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  // 動かない部品は一度だけ描いて使い回す
  function keep(key, fn, edge, cast, dx, dy) {
    let L = cache[key];
    if (L === undefined) L = cache[key] = render(fn, cast !== false);
    if (L) stamp(L, (dy || 0) * S + (dx || 0), edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spin(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function dot(x, y, c) { post.push(Math.round(x), Math.round(y), col(c)); }
  // 輪郭処理の後に重ねるきらめき
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe46a", E = edge || "#b4701c", w = r > 5 ? 2 : 1;
    const pts = [];
    for (let k = -r; k <= r; k++) {
      const h = Math.max(0, Math.round((w) * (1 - Math.abs(k) / r)));
      for (let j = -h; j <= h; j++) pts.push([x + k, y + j], [x + j, y + k]);
    }
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + o[0], q[1] + o[1], E);
    for (const q of pts) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) > r * 0.55 ? C : "#ffffff");
  }
  // 煙や雲。丸の集まりを一つの塊として縁取る
  function puffs(list, body, low, edge) {
    const B = col(body), L = col(low), E = col(edge);
    let a = S, b = S, c = 0, d = 0;
    for (const q of list) {
      const x = q[0], y = q[1], r = q[2];
      if (r < 0.5) continue;
      for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 3 || j < 3 || i > S - 4 || j > S - 4 || (i - x) * (i - x) + (j - y) * (j - y) > r * r) continue;
        const k = j * S + i, v = (i - x) + (j - y) > r * 0.55 ? 2 : 1;
        if (mask[k] !== 1) mask[k] = v;
        a = Math.min(a, i); b = Math.min(b, j); c = Math.max(c, i); d = Math.max(d, j);
      }
    }
    for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++) {
      const k = y * S + x;
      if (mask[k]) post.push(x, y, mask[k] === 1 ? B : L);
      else if (mask[k - 1] || mask[k + 1] || mask[k - S] || mask[k + S]) post.push(x, y, E);
    }
    for (let y = b; y <= d; y++) mask.fill(0, y * S + a, y * S + c + 1);
  }
  function ink(c) {
    return (0xff000000 | ((30 + ((c >> 16) & 255) * 0.2 | 0) << 16) | ((10 + ((c >> 8) & 255) * 0.15 | 0) << 8) | (22 + (c & 255) * 0.2 | 0)) >>> 0;
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
          c = n ? ink(n) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) screen[y * S + x] = post[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const OAK = M("2c1408 4a2610 6c3c1a 8e5428 b07036 cc8c48 e8b066 ffd690", TX.wood, 0.3);
  const LEG = M("24100a 40200e 603418 844c22 a86830 c8883e e4ac60", TX.woodV, 0.3);
  const HIDE = M("3a0c10 5c1a1a 84281e b04028 d46438 f49460", TX.leather, 0.7);
  const IRON = M("20243a 3c4460 646e8c 98a2bc ccd4e8 ffffff", TX.brushed, 1);
  const RED = M("4a0c0c 7c1c14 b03022 e05438 ff9470", null, 1);

  function legs() {
    poly([[30, 108], [40, 108], [36, 140], [28, 140]], LEG, (u) => 0.34 - u * 0.1);
    poly([[124, 108], [134, 108], [136, 140], [128, 140]], LEG, (u) => 0.34 - u * 0.1);
    poly([[24, 126], [140, 126], [140, 133], [24, 133]], OAK, (u, v) => 0.5 - v * 0.2);
    for (const [a, b] of [[18, 14], [134, 138]]) {
      poly([[a, 108], [a + 13, 108], [b + 12, 151], [b, 151]], LEG, (u) => 0.72 - Math.abs(u - 0.35) * 0.6);
      line(b + 2, 145, b + 10, 145, "#40200e", 1);
      ball(a + 6, 114, 2.4, 2.4, "#2c1408"); px(a + 5, 113, "#e4ac60");
    }
  }
  function top() {
    poly([[22, 78], [142, 78], [153, 100], [11, 100]], OAK, (u, v) => 0.82 - u * 0.18 - v * 0.08);
    poly([[11, 100], [153, 100], [152, 113], [12, 113]], OAK, (u, v) => 0.52 - v * 0.26);
    line(12, 100, 152, 100, "#ffd690", 1);
    for (const y of [83, 93]) curve([[26, y], [52, y + 2], [80, y - 1], [112, y + 1], [140, y]], "#8e5428", 1);
    for (const [x, y] of [[20, 96], [144, 96], [80, 81]]) { ball(x, y, 2, 1.4, "#40200e"); px(x - 1, y - 1, "#ffd690"); }
    ring(70, 106, 5, 2.4, "#40200e", 1); ball(70, 106, 2, 1, "#2c1408");
    // 革の座面
    poly([[30, 79], [68, 79], [73, 97], [20, 97]], HIDE, (u, v) => 0.66 - 0.5 * Math.hypot(u - 0.36, v - 0.34) + (v > 0.86 ? -0.15 : 0));
    curve([[31, 83], [48, 85], [66, 83]], "#b04028", 1);
    for (let x = 28; x < 68; x += 5) { rect(x, 94, 2, 1, "#ffd690"); }
    for (let x = 33; x < 66; x += 5) { rect(x, 81, 2, 1, "#f49460"); }
    for (let x = 24; x < 72; x += 8) ball(x + 1, 98.5, 1.6, 1.6, IRON);
  }
  function tray() {
    // 道具差しの仕切り箱
    poly([[87, 62], [141, 62], [145, 72], [83, 72]], "#24100a");
    // ハンマー
    cap(104, 70, 96, 30, 3, 3.4, LEG);
    poly([[82, 27], [107, 19], [112, 30], [88, 38]], IRON);
    poly([[78, 31], [84, 27], [89, 37], [83, 40]], IRON);
    // きり
    cap(128, 70, 132, 50, 4.6, 5.4, RED);
    cap(133, 46, 134, 42, 3, 3, IRON);
    line(134, 40, 137, 22, "#8890a8", 2); line(134, 40, 137, 22, "#eef2ff", 1);
    // ペンチ
    tube(spline([[116, 70], [113, 56], [117, 48]]), 2, 2, IRON);
    tube(spline([[121, 70], [122, 56], [116, 48]]), 2, 2, IRON);
    cap(116, 46, 113, 38, 2.6, 1.6, IRON); cap(118, 46, 120, 38, 2.6, 1.6, IRON);
    ball(117, 48, 2.6, 2.6, IRON);
    // 箱の手前
    poly([[83, 70], [145, 70], [145, 89], [83, 89]], OAK, (u, v) => 0.78 - u * 0.2 - v * 0.3);
    line(83, 70, 145, 70, "#ffd690", 2);
    for (const x of [103, 124]) { line(x, 72, x, 88, "#4a2610", 2); line(x + 2, 72, x + 2, 88, "#e8b066", 1); }
    for (const x of [93, 113, 134]) {
      ball(x, 80, 5, 4.4, "#2c1408"); ring(x, 80, 6, 5.4, "#e8b066", 1, 0.3, 2.8);
    }
    ball(113, 80, 3, 2.4, M("6c4808 b08410 e8bc30 fff090", null, 1));
    ball(87, 85, 1.4, 1.4, IRON); ball(141, 85, 1.4, 1.4, IRON);
    // 靴型
    ball(58, 66, 9, 6, OAK);
    cap(52, 68, 36, 70, 5.6, 4.6, OAK);
    cap(62, 62, 61, 52, 5, 4.6, OAK);
    ball(61, 52, 4.6, 2.4, "#40200e"); ball(61, 52, 1.6, 1, "#ffd690");
    line(36, 76, 68, 74, "#4a2610", 2);
    cap(52, 72, 52, 79, 3.4, 3.4, IRON);
    ball(52, 80, 8, 2.6, IRON);
  }
  function art(t) {
    const out = Math.round(8 * pulse(t, 8, 18, 30, 42));
    keep("legs", legs, "#24100a");
    keep("top", top, "#2c1408");
    keep("tray", tray, "#24100a");
    // 小引き出し
    rect(78, 113, 44, 8, "#1c0a06");
    part(() => {
      if (out > 0) {
        poly([[82, 114], [118, 114], [120, 113 + out], [80, 113 + out]], "#40200e");
        area(84, 115, 116, 112 + out, (x, y) => shade(OAK, 0.2 + (y - 115) * 0.012, x, y));
        line(86, 114 + Math.max(1, out - 3), 100, 113 + Math.max(1, out - 4), "#c8d0e4", 2);
      }
      poly([[79, 113 + out], [121, 113 + out], [121, 126 + out], [79, 126 + out]], OAK, (u, v) => 0.8 - u * 0.2 - v * 0.3);
      line(81, 115 + out, 119, 115 + out, "#ffd690", 1);
      ball(100, 120 + out, 4.4, 3.4, M("6c4808 b08410 e8bc30 fff090 fffce0", null, 1));
    }, "#24100a");
    spark(108, 16, 7 * pulse(t, 2, 8, 12, 18), "#c8e4ff", "#44649c");
    spark(137, 22, 5 * pulse(t, 22, 26, 30, 36));
    spark(28, 58, 6 * pulse(t, 32, 37, 41, 47));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    g = fb;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return furn_cobbler_bench_table_hi;
},
function(){
const dev_cable_reel_extension_hi = (() => {
  // 電工ドラムの延長コード　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), mask = new Uint8Array(N);
  const pool = [], cache = {}, hexes = {}, post = [];
  let g = fb, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function col(c) { return typeof c === "string" ? hex(c) : c; }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色並びに中間色を足して階調を増やす
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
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
  // 質感は明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.22 + noise(x * 0.035, y * 0.09) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.16; },
    woodV: (x, y) => { const w = x * 0.22 + noise(x * 0.09, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.16; },
    leather: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? -0.09 : 0),
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.14,
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.09,
    fur: (x, y) => (noise(x * 0.9 + y * 0.2, y * 0.32) - 0.5) * 0.3
  };
  function M(s, tex, sh) { return { r: ramp(s), tex: tex || null, sh: sh || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const r = m.r, n = r.length;
    const k = Math.floor(t * (n - 1) + 0.18 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.64);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (nz < 0.5 && nx + ny > 0.6) t += 0.13;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return t;
  }
  // 楕円の立体（球の陰影）。色文字列なら平塗り
  function ball(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "object" ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return shade(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // なめらかな曲線を点列にする
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      const n = step || 8;
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const near = new Float32Array(N), nox = new Float32Array(N), noy = new Float32Array(N);
  // 太さが r0→r1 に変わる丸棒を点列に沿って描く
  function tube(p, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : col(m);
    const R = Math.max(r0, r1) + 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of p) { ax = Math.min(ax, q[0] - R); ay = Math.min(ay, q[1] - R); cx = Math.max(cx, q[0] + R); cy = Math.max(cy, q[1] + R); }
    ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); cx = Math.min(S - 1, Math.ceil(cx)); cy = Math.min(S - 1, Math.ceil(cy));
    for (let y = ay; y <= cy; y++) near.fill(9, y * S + ax, y * S + cx + 1);
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i + 0.5) / n + 0.3;
      const xa = Math.max(ax, Math.floor(Math.min(x0, x0 + dx) - w)), xb = Math.min(cx, Math.ceil(Math.max(x0, x0 + dx) + w));
      const ya = Math.max(ay, Math.floor(Math.min(y0, y0 + dy) - w)), yb = Math.min(cy, Math.ceil(Math.max(y0, y0 + dy) + w));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey, k = y * S + x;
        if (d <= 1 && d < near[k]) { near[k] = d; nox[k] = ex; noy[k] = ey; }
      }
    }
    for (let y = ay; y <= cy; y++) for (let x = ax; x <= cx; x++) {
      const k = y * S + x, d = near[k];
      if (d <= 1) put(x, y, flat || shade(m, lit(nox[k], noy[k], Math.sqrt(1 - d), m), x, y));
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るく、縁に面取りの光と影が付く
  function poly(p, m, fn) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "object" ? 0 : col(m);
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) mask[y * S + x] = 1;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      if (flat) { put(x, y, flat); continue; }
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = fn ? fn(u, v, x, y) : 0.84 - 0.24 * u - 0.42 * v;
      if (!mask[i - S * 2] || !mask[i - 2]) t += 0.17;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= 0.2;
      put(x, y, shade(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(x + j, y + k, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function oval(cx, cy, rx, ry, c) { ball(cx, cy, rx, ry, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const p = [], A = a0 === undefined ? 0 : a0, B = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(6, Math.ceil(Math.abs(B - A) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) { const t = A + (B - A) * i / n; p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
    path(p, c, w);
  }
  // 重ね合わせ。edgeは下の部品との境界線色、castは落ち影
  function compile(buf, x0, y0, x1, y1, cast) {
    const L = { i: [], c: [], o: [], s: [] };
    const s2 = S * 3 + 2;
    for (let y = Math.max(1, y0 - 1); y <= Math.min(S - 2, y1 + 4); y++) for (let x = Math.max(1, x0 - 1); x <= Math.min(S - 2, x1 + 3); x++) {
      const i = y * S + x;
      if (buf[i]) { L.i.push(i); L.c.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) L.o.push(i);
      else if (cast && (buf[i - s2] || buf[i - S * 2 - 1] || buf[i - S - 2])) L.s.push(i);
    }
    return L;
  }
  function stamp(L, d, edge) {
    const s = L.s, o = L.o, ix = L.i, c = L.c;
    for (let k = 0; k < s.length; k++) { const j = s[k] + d, v = g[j]; if (v) g[j] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) for (let k = 0; k < o.length; k++) { const j = o[k] + d; if (g[j]) g[j] = edge; }
    for (let k = 0; k < ix.length; k++) g[ix[k] + d] = c[k];
    if (ix.length && g !== fb) {
      for (let k = 0; k < ix.length; k++) { const j = ix[k] + d, x = j % S, y = (j / S) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    }
  }
  function render(fn, cast) {
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++; g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const L = bx1 >= bx0 ? compile(buf, bx0, by0, bx1, by1, cast) : null;
    if (L) for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--; g = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return L;
  }
  // 動く部品
  function part(fn, edge, cast) {
    const L = render(fn, cast !== false);
    if (L) stamp(L, 0, edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  // 動かない部品は一度だけ描いて使い回す
  function keep(key, fn, edge, cast, dx, dy) {
    let L = cache[key];
    if (L === undefined) L = cache[key] = render(fn, cast !== false);
    if (L) stamp(L, (dy || 0) * S + (dx || 0), edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spin(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function dot(x, y, c) { post.push(Math.round(x), Math.round(y), col(c)); }
  // 輪郭処理の後に重ねるきらめき
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe46a", E = edge || "#b4701c", w = r > 5 ? 2 : 1;
    const pts = [];
    for (let k = -r; k <= r; k++) {
      const h = Math.max(0, Math.round((w) * (1 - Math.abs(k) / r)));
      for (let j = -h; j <= h; j++) pts.push([x + k, y + j], [x + j, y + k]);
    }
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + o[0], q[1] + o[1], E);
    for (const q of pts) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) > r * 0.55 ? C : "#ffffff");
  }
  // 煙や雲。丸の集まりを一つの塊として縁取る
  function puffs(list, body, low, edge) {
    const B = col(body), L = col(low), E = col(edge);
    let a = S, b = S, c = 0, d = 0;
    for (const q of list) {
      const x = q[0], y = q[1], r = q[2];
      if (r < 0.5) continue;
      for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 3 || j < 3 || i > S - 4 || j > S - 4 || (i - x) * (i - x) + (j - y) * (j - y) > r * r) continue;
        const k = j * S + i, v = (i - x) + (j - y) > r * 0.55 ? 2 : 1;
        if (mask[k] !== 1) mask[k] = v;
        a = Math.min(a, i); b = Math.min(b, j); c = Math.max(c, i); d = Math.max(d, j);
      }
    }
    for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++) {
      const k = y * S + x;
      if (mask[k]) post.push(x, y, mask[k] === 1 ? B : L);
      else if (mask[k - 1] || mask[k + 1] || mask[k - S] || mask[k + S]) post.push(x, y, E);
    }
    for (let y = b; y <= d; y++) mask.fill(0, y * S + a, y * S + c + 1);
  }
  function ink(c) {
    return (0xff000000 | ((30 + ((c >> 16) & 255) * 0.2 | 0) << 16) | ((10 + ((c >> 8) & 255) * 0.15 | 0) << 8) | (22 + (c & 255) * 0.2 | 0)) >>> 0;
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
          c = n ? ink(n) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) screen[y * S + x] = post[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const ORANGE = M("5c1402 8c2804 bc4206 e86010 ff8420 ffac44 ffd488 fff0c8", TX.soft, 0.8);
  const IRON = M("0e0e18 1c1c2a 303044 4a4c64 6c7088 9ca2b8 d8dcec", TX.brushed, 0.8);
  const RUBBER = M("06060c 12121c 222230 36384a 54586c 80869c", null, 0.6);
  const PLATE = M("5c6078 8c90a8 b8bcd0 dce0ee f6f8ff ffffff", null, 0.4);
  const CX = 74, CY = 84;

  function stand() {
    tube([[76, 86], [32, 145]], 4.4, 4.4, IRON); tube([[82, 86], [128, 145]], 4.4, 4.4, IRON);
    tube([[46, 127], [112, 127]], 3, 3, IRON);
    tube([[18, 147], [50, 147]], 4, 4, IRON); tube([[108, 147], [142, 147]], 4, 4, IRON);
  }
  function back() {
    ball(CX + 18, CY - 6, 54, 56, M("3c0c02 6c1c04 982e06 bc4206 d8560c", TX.soft));
    ball(CX + 12, CY - 4, 46, 48, "#0a0a12");
    for (let k = 0; k < 6; k++) ring(CX + 14 - k * 1.8, CY - 5 + k * 0.5, 45 + (k & 1), 47 + (k & 1), k & 1 ? "#36384a" : "#222230", 2, -1.9, 2.0);
    for (let k = 0; k < 4; k++) ring(CX + 11 - k * 2.4, CY - 4 + k, 47, 49, "#80869c", 1, -1.25 + k * 0.07, -0.55);
    // 持ち手
    tube(spline([[52, 36], [54, 18], [64, 13], [98, 13], [106, 20], [108, 34]]), 4, 4, IRON);
    cap(68, 13, 94, 13, 6, 6, RUBBER);
    for (let x = 72; x < 94; x += 5) line(x, 9, x, 17, "#06060c", 1);
  }
  function front() {
    ball(CX, CY, 52, 54, ORANGE);
    ring(CX, CY, 49, 51, "#ffd488", 1, 2.6, 4.6);
    ring(CX, CY, 49, 51, "#8c2804", 2, -0.5, 1.6);
    ring(CX, CY, 46, 48, "#bc4206", 1);
  }
  function art(t) {
    const a = 0.42 * wave(t, 48);
    keep("stand", stand, "#0e0e18");
    keep("back", back, "#14040a");
    keep("front", front, "#4a1002");
    // 肉抜き穴
    for (let k = 0; k < 6; k++) {
      const th = a + k * Math.PI / 3 + 0.25, pts = [];
      for (const [r, d] of [[29, -0.3], [36, -0.32], [43, -0.29], [45, 0], [43, 0.29], [36, 0.32], [29, 0.3], [30, 0]]) pts.push([CX + Math.cos(th + d) * r, CY + Math.sin(th + d) * r]);
      part(() => {
        poly(pts, "#14101a");
        ring(CX + 2, CY - 1, 37, 39, "#36384a", 3, th - 0.22, th + 0.22);
        ring(CX + 2, CY - 1, 33, 35, "#222230", 3, th - 0.22, th + 0.22);
      }, "#8c2804", false);
      ring(CX, CY, 46, 46, "#ffd488", 1, th - 0.24, th + 0.24);
      ball(CX + Math.cos(th + 0.524) * 39, CY + Math.sin(th + 0.524) * 39, 2.6, 2.6, IRON);
    }
    // 差し込み口の盤
    keep("plate", () => {
      ball(CX, CY, 28, 29, M("3c0c02 8c2804 e86010 ffac44", null));
      ball(CX, CY, 25, 26, PLATE);
      for (const [dx, dy] of [[-17, -14], [2, -14], [-17, 4], [2, 4]]) {
        const X = CX + dx, Y = CY + dy;
        poly([[X + 2, Y], [X + 13, Y], [X + 15, Y + 2], [X + 15, Y + 13], [X + 13, Y + 15], [X + 2, Y + 15], [X, Y + 13], [X, Y + 2]], PLATE, (u, v) => 0.95 - v * 0.2 - u * 0.1);
        ring(X + 7.5, Y + 7.5, 9, 9, "#8c90a8", 1, 0.2, 2.4);
        rect(X + 3, Y + 4, 2, 6, "#1c1c2a"); rect(X + 10, Y + 4, 2, 6, "#1c1c2a");
        ball(X + 7.5, Y + 11, 1.6, 1.6, "#1c1c2a");
      }
    }, "#4a1002");
    // 通電灯
    const lit = t % 24 < 15;
    part(() => {
      ball(CX, CY - 36, 6, 6, IRON);
      ball(CX, CY - 36, 4, 4, lit ? M("a80c20 ee2036 ff5860 ffb0b0", null, 1) : M("3c040c 6c0c18 941828 b83844", null, 1));
    }, "#2a0408");
    if (lit) for (let k = 0; k < 6; k++) { const q = k * Math.PI / 3; line(CX + Math.cos(q) * 8.5, CY - 36 + Math.sin(q) * 8.5, CX + Math.cos(q) * 11, CY - 36 + Math.sin(q) * 11, "#ff5860", 1); }
    // 垂れたコードとプラグ
    const sw = Math.round(3 * wave(t, 48, 1));
    part(() => {
      tube(spline([[112, 112], [126, 110], [138 + sw * 0.4, 112], [140 + sw, 122]]), 3.4, 3.4, RUBBER);
      poly([[133 + sw, 121], [148 + sw, 121], [149 + sw, 132], [145 + sw, 136], [136 + sw, 136], [132 + sw, 132]], RUBBER);
      line(135 + sw, 124, 146 + sw, 124, "#80869c", 1);
      for (const x of [137, 143]) { rect(x + sw, 137, 2, 8, "#e8bc30"); rect(x + sw, 137, 1, 8, "#fff090"); }
    }, "#06060c");
    spark(36, 34, 6 * pulse(t, 4, 10, 14, 20));
    spark(144, 56, 4 * pulse(t, 26, 30, 34, 40));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    g = fb;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return dev_cable_reel_extension_hi;
},
function(){
const street_venice_water_gate_post_hi = (() => {
  // 運河の縞模様の繋ぎ杭　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), mask = new Uint8Array(N);
  const pool = [], cache = {}, hexes = {}, post = [];
  let g = fb, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function col(c) { return typeof c === "string" ? hex(c) : c; }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色並びに中間色を足して階調を増やす
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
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
  // 質感は明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.22 + noise(x * 0.035, y * 0.09) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.16; },
    woodV: (x, y) => { const w = x * 0.22 + noise(x * 0.09, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.16; },
    leather: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? -0.09 : 0),
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.14,
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.09,
    fur: (x, y) => (noise(x * 0.9 + y * 0.2, y * 0.32) - 0.5) * 0.3
  };
  function M(s, tex, sh) { return { r: ramp(s), tex: tex || null, sh: sh || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const r = m.r, n = r.length;
    const k = Math.floor(t * (n - 1) + 0.18 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.64);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (nz < 0.5 && nx + ny > 0.6) t += 0.13;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return t;
  }
  // 楕円の立体（球の陰影）。色文字列なら平塗り
  function ball(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "object" ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return shade(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // なめらかな曲線を点列にする
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      const n = step || 8;
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const near = new Float32Array(N), nox = new Float32Array(N), noy = new Float32Array(N);
  // 太さが r0→r1 に変わる丸棒を点列に沿って描く
  function tube(p, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : col(m);
    const R = Math.max(r0, r1) + 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of p) { ax = Math.min(ax, q[0] - R); ay = Math.min(ay, q[1] - R); cx = Math.max(cx, q[0] + R); cy = Math.max(cy, q[1] + R); }
    ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); cx = Math.min(S - 1, Math.ceil(cx)); cy = Math.min(S - 1, Math.ceil(cy));
    for (let y = ay; y <= cy; y++) near.fill(9, y * S + ax, y * S + cx + 1);
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i + 0.5) / n + 0.3;
      const xa = Math.max(ax, Math.floor(Math.min(x0, x0 + dx) - w)), xb = Math.min(cx, Math.ceil(Math.max(x0, x0 + dx) + w));
      const ya = Math.max(ay, Math.floor(Math.min(y0, y0 + dy) - w)), yb = Math.min(cy, Math.ceil(Math.max(y0, y0 + dy) + w));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey, k = y * S + x;
        if (d <= 1 && d < near[k]) { near[k] = d; nox[k] = ex; noy[k] = ey; }
      }
    }
    for (let y = ay; y <= cy; y++) for (let x = ax; x <= cx; x++) {
      const k = y * S + x, d = near[k];
      if (d <= 1) put(x, y, flat || shade(m, lit(nox[k], noy[k], Math.sqrt(1 - d), m), x, y));
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るく、縁に面取りの光と影が付く
  function poly(p, m, fn) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "object" ? 0 : col(m);
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) mask[y * S + x] = 1;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      if (flat) { put(x, y, flat); continue; }
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = fn ? fn(u, v, x, y) : 0.84 - 0.24 * u - 0.42 * v;
      if (!mask[i - S * 2] || !mask[i - 2]) t += 0.17;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= 0.2;
      put(x, y, shade(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(x + j, y + k, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function oval(cx, cy, rx, ry, c) { ball(cx, cy, rx, ry, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const p = [], A = a0 === undefined ? 0 : a0, B = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(6, Math.ceil(Math.abs(B - A) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) { const t = A + (B - A) * i / n; p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
    path(p, c, w);
  }
  // 重ね合わせ。edgeは下の部品との境界線色、castは落ち影
  function compile(buf, x0, y0, x1, y1, cast) {
    const L = { i: [], c: [], o: [], s: [] };
    const s2 = S * 3 + 2;
    for (let y = Math.max(1, y0 - 1); y <= Math.min(S - 2, y1 + 4); y++) for (let x = Math.max(1, x0 - 1); x <= Math.min(S - 2, x1 + 3); x++) {
      const i = y * S + x;
      if (buf[i]) { L.i.push(i); L.c.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) L.o.push(i);
      else if (cast && (buf[i - s2] || buf[i - S * 2 - 1] || buf[i - S - 2])) L.s.push(i);
    }
    return L;
  }
  function stamp(L, d, edge) {
    const s = L.s, o = L.o, ix = L.i, c = L.c;
    for (let k = 0; k < s.length; k++) { const j = s[k] + d, v = g[j]; if (v) g[j] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) for (let k = 0; k < o.length; k++) { const j = o[k] + d; if (g[j]) g[j] = edge; }
    for (let k = 0; k < ix.length; k++) g[ix[k] + d] = c[k];
    if (ix.length && g !== fb) {
      for (let k = 0; k < ix.length; k++) { const j = ix[k] + d, x = j % S, y = (j / S) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    }
  }
  function render(fn, cast) {
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++; g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const L = bx1 >= bx0 ? compile(buf, bx0, by0, bx1, by1, cast) : null;
    if (L) for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--; g = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return L;
  }
  // 動く部品
  function part(fn, edge, cast) {
    const L = render(fn, cast !== false);
    if (L) stamp(L, 0, edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  // 動かない部品は一度だけ描いて使い回す
  function keep(key, fn, edge, cast, dx, dy) {
    let L = cache[key];
    if (L === undefined) L = cache[key] = render(fn, cast !== false);
    if (L) stamp(L, (dy || 0) * S + (dx || 0), edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spin(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function dot(x, y, c) { post.push(Math.round(x), Math.round(y), col(c)); }
  // 輪郭処理の後に重ねるきらめき
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe46a", E = edge || "#b4701c", w = r > 5 ? 2 : 1;
    const pts = [];
    for (let k = -r; k <= r; k++) {
      const h = Math.max(0, Math.round((w) * (1 - Math.abs(k) / r)));
      for (let j = -h; j <= h; j++) pts.push([x + k, y + j], [x + j, y + k]);
    }
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + o[0], q[1] + o[1], E);
    for (const q of pts) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) > r * 0.55 ? C : "#ffffff");
  }
  // 煙や雲。丸の集まりを一つの塊として縁取る
  function puffs(list, body, low, edge) {
    const B = col(body), L = col(low), E = col(edge);
    let a = S, b = S, c = 0, d = 0;
    for (const q of list) {
      const x = q[0], y = q[1], r = q[2];
      if (r < 0.5) continue;
      for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 3 || j < 3 || i > S - 4 || j > S - 4 || (i - x) * (i - x) + (j - y) * (j - y) > r * r) continue;
        const k = j * S + i, v = (i - x) + (j - y) > r * 0.55 ? 2 : 1;
        if (mask[k] !== 1) mask[k] = v;
        a = Math.min(a, i); b = Math.min(b, j); c = Math.max(c, i); d = Math.max(d, j);
      }
    }
    for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++) {
      const k = y * S + x;
      if (mask[k]) post.push(x, y, mask[k] === 1 ? B : L);
      else if (mask[k - 1] || mask[k + 1] || mask[k - S] || mask[k + S]) post.push(x, y, E);
    }
    for (let y = b; y <= d; y++) mask.fill(0, y * S + a, y * S + c + 1);
  }
  function ink(c) {
    return (0xff000000 | ((30 + ((c >> 16) & 255) * 0.2 | 0) << 16) | ((10 + ((c >> 8) & 255) * 0.15 | 0) << 8) | (22 + (c & 255) * 0.2 | 0)) >>> 0;
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
          c = n ? ink(n) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) screen[y * S + x] = post[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const WHITE = M("5c6488 8c94b4 bcc4da e4e8f4 fffaf0 ffffff", TX.woodV);
  const RED = M("4c0410 80101c b81c28 e83c38 ff7460 ffac90", TX.woodV);
  const BLUE = M("081448 102878 1c48ac 3474dc 64a8f8 a8d4ff", TX.woodV);
  const GOLD = M("6c3c04 a86c0c e0a41c ffd444 fff094 fffce0", null, 1);
  const WATER = M("063058 0a4a7c 1068a4 1c8cc4 3cb0d8 74d4e8 bcf0f8", TX.soft);
  const ROPE = M("4c2c0c 7c5020 ac7c34 d8a850 f4d488", TX.grain);

  function pole(cx, top, r, c, lean) {
    const bot = 136;
    area(cx - r - 4, top, cx + r + 4, bot, (x, y) => {
      const mid = cx + lean * (bot - y) / (bot - top);
      const u = (x - mid) / r;
      if (u < -1 || u > 1) return 0;
      const around = Math.asin(u) / Math.PI;
      const phase = ((y / 24 + around * 0.85) % 1 + 1) % 1;
      const z = Math.sqrt(1 - u * u);
      let v = 0.12 + 0.86 * Math.max(0, -0.55 * u + 0.72 * z);
      if (u > 0.82) v += 0.14;
      if (y < top + 5) v -= 0.22;
      return shade(phase < 0.5 ? c : WHITE, v, x, y);
    });
    const tx = cx + lean;
    ball(tx, top, r + 2.4, 5, GOLD);
    ball(tx, top - 5, r - 1, 4, GOLD);
    ball(tx, top - 11, 4.6, 4.6, GOLD);
    line(tx - r, top + 4, tx + r, top + 4, "#a86c0c", 2);
  }
  function water() {
    ball(82, 136, 70, 15, "#0a4a7c");
    area(12, 121, 152, 151, (x, y) => {
      const u = (x - 82) / 68, v = (y - 135) / 13.6;
      if (u * u + v * v > 1) return 0;
      return shade(WATER, 0.62 - v * 0.18 - u * 0.2 + 0.1 * Math.sin(x * 0.17 + y * 0.9), x, y);
    });
  }
  function art(t) {
    const ph = t / 48 * Math.PI * 2;
    keep("water", water, "#041c3c", false);
    // 水に映る杭
    for (let y = 134; y < 149; y++) {
      for (const [cx, c, w] of [[46, "#b81c28", 9], [82, "#1c48ac", 11], [118, "#b81c28", 9]]) {
        const dx = Math.round(2.4 * Math.sin(y * 0.8 - ph * 2 + cx));
        if (y % 3 === 0) continue;
        line(cx - w + dx + 2, y, cx + w + dx - 2, y, ((y + 2) % 8) < 4 ? c : "#74d4e8", 1);
      }
    }
    keep("poleL", () => pole(46, 50, 10, RED, -5), "#1c0c20");
    keep("poleR", () => pole(118, 46, 10, RED, 5), "#1c0c20");
    keep("poleC", () => pole(82, 28, 12.5, BLUE, 0), "#081030");
    keep("rope", () => {
      for (let k = 0; k < 3; k++) {
        tube(spline([[33, 91 + k * 5], [50, 95 + k * 5], [66, 90 + k * 5], [82, 96 + k * 5], [98, 90 + k * 5], [114, 95 + k * 5], [131, 91 + k * 5]]), 2.8, 2.8, ROPE);
      }
      ball(82, 102, 6, 7, ROPE);
      tube(spline([[80, 106], [78, 114], [80, 119]]), 2, 1.4, ROPE);
      tube(spline([[85, 106], [89, 112], [88, 116]]), 2, 1.4, ROPE);
    }, "#3a1c08");
    // 根元の波紋と泡
    for (const [cx, rx, off] of [[46, 12, 0], [82, 15, 16], [118, 12, 32]]) {
      ring(cx, 135, rx, 3.4, "#e8fcff", 2, 0.1, Math.PI - 0.1);
      for (let k = 0; k < 2; k++) {
        const q = ((t + off + k * 24) % 48) / 48;
        const r = rx + 2 + q * 12;
        ring(cx, 136, r, 3.6 + q * 7, q < 0.5 ? "#bcf0f8" : "#74d4e8", 1, 0.2 + q * 0.6, Math.PI - 0.2 - q * 0.6);
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = 20 + i * 15.5 + 3 * Math.sin(ph + i * 2), y = 126 + (i * 7) % 20;
      if (Math.sin(ph * 2 + i * 1.7) > 0.2 && Math.abs(x - 46) > 14 && Math.abs(x - 82) > 16 && Math.abs(x - 118) > 14) line(x - 3, y, x + 3, y, "#e8fcff", 1);
    }
    spark(78, 16, 7 * pulse(t, 4, 10, 14, 20));
    spark(124, 33, 5 * pulse(t, 24, 29, 33, 39));
    spark(30, 40, 5 * pulse(t, 34, 39, 42, 47));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    g = fb;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return street_venice_water_gate_post_hi;
},
function(){
const sci_drosophila_genetics_vial_hi = (() => {
  // ショウジョウバエの飼育管　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), mask = new Uint8Array(N);
  const pool = [], cache = {}, hexes = {}, post = [];
  let g = fb, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function col(c) { return typeof c === "string" ? hex(c) : c; }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色並びに中間色を足して階調を増やす
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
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
  // 質感は明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.22 + noise(x * 0.035, y * 0.09) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.16; },
    woodV: (x, y) => { const w = x * 0.22 + noise(x * 0.09, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.16; },
    leather: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? -0.09 : 0),
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.14,
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.09,
    fur: (x, y) => (noise(x * 0.9 + y * 0.2, y * 0.32) - 0.5) * 0.3
  };
  function M(s, tex, sh) { return { r: ramp(s), tex: tex || null, sh: sh || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const r = m.r, n = r.length;
    const k = Math.floor(t * (n - 1) + 0.18 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.64);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (nz < 0.5 && nx + ny > 0.6) t += 0.13;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return t;
  }
  // 楕円の立体（球の陰影）。色文字列なら平塗り
  function ball(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "object" ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return shade(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // なめらかな曲線を点列にする
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      const n = step || 8;
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const near = new Float32Array(N), nox = new Float32Array(N), noy = new Float32Array(N);
  // 太さが r0→r1 に変わる丸棒を点列に沿って描く
  function tube(p, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : col(m);
    const R = Math.max(r0, r1) + 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of p) { ax = Math.min(ax, q[0] - R); ay = Math.min(ay, q[1] - R); cx = Math.max(cx, q[0] + R); cy = Math.max(cy, q[1] + R); }
    ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); cx = Math.min(S - 1, Math.ceil(cx)); cy = Math.min(S - 1, Math.ceil(cy));
    for (let y = ay; y <= cy; y++) near.fill(9, y * S + ax, y * S + cx + 1);
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i + 0.5) / n + 0.3;
      const xa = Math.max(ax, Math.floor(Math.min(x0, x0 + dx) - w)), xb = Math.min(cx, Math.ceil(Math.max(x0, x0 + dx) + w));
      const ya = Math.max(ay, Math.floor(Math.min(y0, y0 + dy) - w)), yb = Math.min(cy, Math.ceil(Math.max(y0, y0 + dy) + w));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey, k = y * S + x;
        if (d <= 1 && d < near[k]) { near[k] = d; nox[k] = ex; noy[k] = ey; }
      }
    }
    for (let y = ay; y <= cy; y++) for (let x = ax; x <= cx; x++) {
      const k = y * S + x, d = near[k];
      if (d <= 1) put(x, y, flat || shade(m, lit(nox[k], noy[k], Math.sqrt(1 - d), m), x, y));
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るく、縁に面取りの光と影が付く
  function poly(p, m, fn) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "object" ? 0 : col(m);
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) mask[y * S + x] = 1;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      if (flat) { put(x, y, flat); continue; }
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = fn ? fn(u, v, x, y) : 0.84 - 0.24 * u - 0.42 * v;
      if (!mask[i - S * 2] || !mask[i - 2]) t += 0.17;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= 0.2;
      put(x, y, shade(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(x + j, y + k, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function oval(cx, cy, rx, ry, c) { ball(cx, cy, rx, ry, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const p = [], A = a0 === undefined ? 0 : a0, B = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(6, Math.ceil(Math.abs(B - A) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) { const t = A + (B - A) * i / n; p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
    path(p, c, w);
  }
  // 重ね合わせ。edgeは下の部品との境界線色、castは落ち影
  function compile(buf, x0, y0, x1, y1, cast) {
    const L = { i: [], c: [], o: [], s: [] };
    const s2 = S * 3 + 2;
    for (let y = Math.max(1, y0 - 1); y <= Math.min(S - 2, y1 + 4); y++) for (let x = Math.max(1, x0 - 1); x <= Math.min(S - 2, x1 + 3); x++) {
      const i = y * S + x;
      if (buf[i]) { L.i.push(i); L.c.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) L.o.push(i);
      else if (cast && (buf[i - s2] || buf[i - S * 2 - 1] || buf[i - S - 2])) L.s.push(i);
    }
    return L;
  }
  function stamp(L, d, edge) {
    const s = L.s, o = L.o, ix = L.i, c = L.c;
    for (let k = 0; k < s.length; k++) { const j = s[k] + d, v = g[j]; if (v) g[j] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) for (let k = 0; k < o.length; k++) { const j = o[k] + d; if (g[j]) g[j] = edge; }
    for (let k = 0; k < ix.length; k++) g[ix[k] + d] = c[k];
    if (ix.length && g !== fb) {
      for (let k = 0; k < ix.length; k++) { const j = ix[k] + d, x = j % S, y = (j / S) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    }
  }
  function render(fn, cast) {
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++; g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const L = bx1 >= bx0 ? compile(buf, bx0, by0, bx1, by1, cast) : null;
    if (L) for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--; g = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return L;
  }
  // 動く部品
  function part(fn, edge, cast) {
    const L = render(fn, cast !== false);
    if (L) stamp(L, 0, edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  // 動かない部品は一度だけ描いて使い回す
  function keep(key, fn, edge, cast, dx, dy) {
    let L = cache[key];
    if (L === undefined) L = cache[key] = render(fn, cast !== false);
    if (L) stamp(L, (dy || 0) * S + (dx || 0), edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spin(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function dot(x, y, c) { post.push(Math.round(x), Math.round(y), col(c)); }
  // 輪郭処理の後に重ねるきらめき
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe46a", E = edge || "#b4701c", w = r > 5 ? 2 : 1;
    const pts = [];
    for (let k = -r; k <= r; k++) {
      const h = Math.max(0, Math.round((w) * (1 - Math.abs(k) / r)));
      for (let j = -h; j <= h; j++) pts.push([x + k, y + j], [x + j, y + k]);
    }
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + o[0], q[1] + o[1], E);
    for (const q of pts) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) > r * 0.55 ? C : "#ffffff");
  }
  // 煙や雲。丸の集まりを一つの塊として縁取る
  function puffs(list, body, low, edge) {
    const B = col(body), L = col(low), E = col(edge);
    let a = S, b = S, c = 0, d = 0;
    for (const q of list) {
      const x = q[0], y = q[1], r = q[2];
      if (r < 0.5) continue;
      for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 3 || j < 3 || i > S - 4 || j > S - 4 || (i - x) * (i - x) + (j - y) * (j - y) > r * r) continue;
        const k = j * S + i, v = (i - x) + (j - y) > r * 0.55 ? 2 : 1;
        if (mask[k] !== 1) mask[k] = v;
        a = Math.min(a, i); b = Math.min(b, j); c = Math.max(c, i); d = Math.max(d, j);
      }
    }
    for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++) {
      const k = y * S + x;
      if (mask[k]) post.push(x, y, mask[k] === 1 ? B : L);
      else if (mask[k - 1] || mask[k + 1] || mask[k - S] || mask[k + S]) post.push(x, y, E);
    }
    for (let y = b; y <= d; y++) mask.fill(0, y * S + a, y * S + c + 1);
  }
  function ink(c) {
    return (0xff000000 | ((30 + ((c >> 16) & 255) * 0.2 | 0) << 16) | ((10 + ((c >> 8) & 255) * 0.15 | 0) << 8) | (22 + (c & 255) * 0.2 | 0)) >>> 0;
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
          c = n ? ink(n) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) screen[y * S + x] = post[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const AGAR = M("8c5c14 b48420 d8ac34 f4d050 ffe880 fff8bc", TX.grain);
  const COTTON = M("8890b4 b4bcd8 d8dcee f0f2fc ffffff", TX.soft);
  const BODY = M("2c1408 54280c 844414 b46824 dc9844 f8c474", null, 1);
  const EYE = M("5c040c a0101c e82830 ff7468", null, 1);

  function glass() {
    // 管の内側の淡い色
    area(48, 34, 116, 144, (x, y) => {
      const u = (x - 82) / 33;
      if (Math.abs(u) > 1 || (y > 126 && u * u + ((y - 126) / 24) ** 2 > 1)) return 0;
      const e = Math.abs(u);
      const c = e > 0.9 ? "#8cc0dc" : e > 0.78 ? "#bcdcee" : u < -0.5 ? "#f2faff" : u > 0.55 ? "#cfe6f4" : "#e2f2fb";
      return hex(c);
    });
    // 培地
    area(51, 112, 113, 147, (x, y) => {
      const u = (x - 82) / 31;
      const top = 116 + 4 * Math.sqrt(Math.max(0, 1 - u * u)) * (u > 0 ? 0.4 : 0.6);
      if (y < 112 + 2 * noise(x * 0.2, 3) || Math.abs(u) > 1 || (y > 126 && u * u + ((y - 126) / 21) ** 2 > 1)) return 0;
      return shade(AGAR, (y < top + 3 ? 0.88 : 0.64) - u * 0.3 - Math.max(0, y - 134) * 0.014, x, y);
    });
    for (const [x, y, r] of [[64, 128, 3], [96, 134, 2.4], [80, 138, 1.8], [102, 123, 1.8], [72, 120, 1.4]]) { ball(x, y, r, r * 0.8, "#b48420"); px(x - 1, y - 1, "#fff8bc"); }
  }
  function front() {
    line(56, 40, 56, 108, "#ffffff", 3);
    line(56, 114, 56, 128, "#ffffff", 3);
    line(62, 40, 62, 70, "#ffffff", 1);
    line(108, 52, 108, 104, "#f4fcff", 2);
    curve([[60, 138], [68, 146], [78, 149]], "#ffffff", 1);
    for (let k = 0; k < 7; k++) { const y = 60 + k * 8; line(k % 3 === 0 ? 100 : 105, y, 113, y, "#5890b4", 1); }
  }
  function plug() {
    for (const [x, y, rx, ry] of [[60, 28, 14, 11], [104, 28, 14, 11], [72, 21, 16, 12], [93, 22, 16, 12], [82, 27, 22, 13]]) ball(x, y, rx, ry, COTTON);
    area(52, 34, 112, 46, (x, y) => shade(COTTON, 0.62 - (x - 52) / 140 - (y - 34) * 0.012, x, y));
    for (let i = 0; i < 46; i++) { const x = 54 + hash(i, 5) * 54, y = 15 + hash(9, i) * 28; line(x, y, x + 2, y + (i & 1 ? 1 : -1), i % 3 ? "#b4bcd8" : "#ffffff", 1); }
  }
  function fly(x, y, dir, flap, tilt) {
    part(() => {
      // 羽
      const wa = flap ? -0.75 : -0.2;
      ball(x - dir * 6, y - 7 + (flap ? -2 : 1), 8.5, 3.6, M("7ca4cc a8ccec d4ecff ffffff"), dir * -wa);
      line(x - dir * 2, y - 3, x - dir * 11, y - 8 - (flap ? 4 : 0), "#7ca4cc", 1);
      // 腹・胸・頭
      ball(x - dir * 6, y + 2, 7.5, 5.4, BODY, dir * -0.3);
      for (let k = 0; k < 3; k++) curve([[x - dir * (4 + k * 3), y - 2 + k], [x - dir * (6 + k * 3), y + 3], [x - dir * (5 + k * 3), y + 6 - k * 0.5]], "#54280c", 1);
      ball(x + dir * 1, y - 0.5, 5, 4.8, BODY);
      ball(x + dir * 7, y - 1, 4.6, 4.4, BODY);
      ball(x + dir * 8.5, y - 2, 3.2, 3.2, EYE);
      px(x + dir * 8, y - 3, "#ffffff"); px(x + dir * 8 - 1, y - 3, "#ffffff");
      line(x + dir * 9, y - 5, x + dir * 12, y - 9, "#2c1408", 1);
      for (let k = -1; k <= 1; k++) path([[x + k * 3, y + 4], [x + k * 4 + dir, y + 8 + tilt], [x + k * 5 + dir * 2, y + 10 + tilt]], "#2c1408", 1);
    }, "#1c0804", false);
  }
  function art(t) {
    const ph = t / 48 * Math.PI * 2;
    keep("glass", glass, "#386c94", false);
    const flap = (t >> 1) & 1;
    fly(78 + 13 * Math.sin(ph), 67 + 7 * Math.sin(ph * 2), Math.cos(ph) >= 0 ? 1 : -1, flap, 0);
    fly(86 - 12 * Math.sin(ph + 1.4), 88 + 6 * Math.cos(ph * 2), Math.cos(ph + 1.4) >= 0 ? -1 : 1, !flap, 0);
    const hop = Math.abs(Math.sin(ph * 2)) * 14;
    fly(76, 104 - hop, 1, hop > 3 && flap, hop > 2 ? 1 : 0);
    keep("front", front, "", false);
    keep("plug", plug, "#54608c");
    // ガラスの口
    keep("lip", () => {
      tube(spline([[47, 41], [58, 45], [82, 47], [106, 45], [117, 41]]), 3.2, 3.2, M("386c94 5c9cc4 9cd0ec e0f4ff ffffff", null, 1));
    }, "#244c70");
    spark(122, 62, 7 * pulse(t, 6, 12, 16, 22), "#c4ecff", "#3c74b4");
    spark(40, 96, 5 * pulse(t, 28, 33, 37, 43));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    g = fb;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sci_drosophila_genetics_vial_hi;
},
function(){
const terr_beaver_dam_pond_hi = (() => {
  // ビーバーの堰と池　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), mask = new Uint8Array(N);
  const pool = [], cache = {}, hexes = {}, post = [];
  let g = fb, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function col(c) { return typeof c === "string" ? hex(c) : c; }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色並びに中間色を足して階調を増やす
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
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
  // 質感は明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.22 + noise(x * 0.035, y * 0.09) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.16; },
    woodV: (x, y) => { const w = x * 0.22 + noise(x * 0.09, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.16; },
    leather: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? -0.09 : 0),
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.14,
    cloth: (x, y) => (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.09,
    fur: (x, y) => (noise(x * 0.9 + y * 0.2, y * 0.32) - 0.5) * 0.3
  };
  function M(s, tex, sh) { return { r: ramp(s), tex: tex || null, sh: sh || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const r = m.r, n = r.length;
    const k = Math.floor(t * (n - 1) + 0.18 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.64);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (nz < 0.5 && nx + ny > 0.6) t += 0.13;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return t;
  }
  // 楕円の立体（球の陰影）。色文字列なら平塗り
  function ball(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "object" ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return shade(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // なめらかな曲線を点列にする
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      const n = step || 8;
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const near = new Float32Array(N), nox = new Float32Array(N), noy = new Float32Array(N);
  // 太さが r0→r1 に変わる丸棒を点列に沿って描く
  function tube(p, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : col(m);
    const R = Math.max(r0, r1) + 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of p) { ax = Math.min(ax, q[0] - R); ay = Math.min(ay, q[1] - R); cx = Math.max(cx, q[0] + R); cy = Math.max(cy, q[1] + R); }
    ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); cx = Math.min(S - 1, Math.ceil(cx)); cy = Math.min(S - 1, Math.ceil(cy));
    for (let y = ay; y <= cy; y++) near.fill(9, y * S + ax, y * S + cx + 1);
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i + 0.5) / n + 0.3;
      const xa = Math.max(ax, Math.floor(Math.min(x0, x0 + dx) - w)), xb = Math.min(cx, Math.ceil(Math.max(x0, x0 + dx) + w));
      const ya = Math.max(ay, Math.floor(Math.min(y0, y0 + dy) - w)), yb = Math.min(cy, Math.ceil(Math.max(y0, y0 + dy) + w));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey, k = y * S + x;
        if (d <= 1 && d < near[k]) { near[k] = d; nox[k] = ex; noy[k] = ey; }
      }
    }
    for (let y = ay; y <= cy; y++) for (let x = ax; x <= cx; x++) {
      const k = y * S + x, d = near[k];
      if (d <= 1) put(x, y, flat || shade(m, lit(nox[k], noy[k], Math.sqrt(1 - d), m), x, y));
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るく、縁に面取りの光と影が付く
  function poly(p, m, fn) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "object" ? 0 : col(m);
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) mask[y * S + x] = 1;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      if (flat) { put(x, y, flat); continue; }
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = fn ? fn(u, v, x, y) : 0.84 - 0.24 * u - 0.42 * v;
      if (!mask[i - S * 2] || !mask[i - 2]) t += 0.17;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= 0.2;
      put(x, y, shade(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = Math.floor(W / 2);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(x + j, y + k, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function oval(cx, cy, rx, ry, c) { ball(cx, cy, rx, ry, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const p = [], A = a0 === undefined ? 0 : a0, B = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(6, Math.ceil(Math.abs(B - A) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) { const t = A + (B - A) * i / n; p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
    path(p, c, w);
  }
  // 重ね合わせ。edgeは下の部品との境界線色、castは落ち影
  function compile(buf, x0, y0, x1, y1, cast) {
    const L = { i: [], c: [], o: [], s: [] };
    const s2 = S * 3 + 2;
    for (let y = Math.max(1, y0 - 1); y <= Math.min(S - 2, y1 + 4); y++) for (let x = Math.max(1, x0 - 1); x <= Math.min(S - 2, x1 + 3); x++) {
      const i = y * S + x;
      if (buf[i]) { L.i.push(i); L.c.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) L.o.push(i);
      else if (cast && (buf[i - s2] || buf[i - S * 2 - 1] || buf[i - S - 2])) L.s.push(i);
    }
    return L;
  }
  function stamp(L, d, edge) {
    const s = L.s, o = L.o, ix = L.i, c = L.c;
    for (let k = 0; k < s.length; k++) { const j = s[k] + d, v = g[j]; if (v) g[j] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) for (let k = 0; k < o.length; k++) { const j = o[k] + d; if (g[j]) g[j] = edge; }
    for (let k = 0; k < ix.length; k++) g[ix[k] + d] = c[k];
    if (ix.length && g !== fb) {
      for (let k = 0; k < ix.length; k++) { const j = ix[k] + d, x = j % S, y = (j / S) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    }
  }
  function render(fn, cast) {
    const prev = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++; g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const L = bx1 >= bx0 ? compile(buf, bx0, by0, bx1, by1, cast) : null;
    if (L) for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--; g = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return L;
  }
  // 動く部品
  function part(fn, edge, cast) {
    const L = render(fn, cast !== false);
    if (L) stamp(L, 0, edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  // 動かない部品は一度だけ描いて使い回す
  function keep(key, fn, edge, cast, dx, dy) {
    let L = cache[key];
    if (L === undefined) L = cache[key] = render(fn, cast !== false);
    if (L) stamp(L, (dy || 0) * S + (dx || 0), edge === "" ? 0 : hex(edge || "#2a1a2e"));
  }
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spin(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function dot(x, y, c) { post.push(Math.round(x), Math.round(y), col(c)); }
  // 輪郭処理の後に重ねるきらめき
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe46a", E = edge || "#b4701c", w = r > 5 ? 2 : 1;
    const pts = [];
    for (let k = -r; k <= r; k++) {
      const h = Math.max(0, Math.round((w) * (1 - Math.abs(k) / r)));
      for (let j = -h; j <= h; j++) pts.push([x + k, y + j], [x + j, y + k]);
    }
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + o[0], q[1] + o[1], E);
    for (const q of pts) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) > r * 0.55 ? C : "#ffffff");
  }
  // 煙や雲。丸の集まりを一つの塊として縁取る
  function puffs(list, body, low, edge) {
    const B = col(body), L = col(low), E = col(edge);
    let a = S, b = S, c = 0, d = 0;
    for (const q of list) {
      const x = q[0], y = q[1], r = q[2];
      if (r < 0.5) continue;
      for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 3 || j < 3 || i > S - 4 || j > S - 4 || (i - x) * (i - x) + (j - y) * (j - y) > r * r) continue;
        const k = j * S + i, v = (i - x) + (j - y) > r * 0.55 ? 2 : 1;
        if (mask[k] !== 1) mask[k] = v;
        a = Math.min(a, i); b = Math.min(b, j); c = Math.max(c, i); d = Math.max(d, j);
      }
    }
    for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++) {
      const k = y * S + x;
      if (mask[k]) post.push(x, y, mask[k] === 1 ? B : L);
      else if (mask[k - 1] || mask[k + 1] || mask[k - S] || mask[k + S]) post.push(x, y, E);
    }
    for (let y = b; y <= d; y++) mask.fill(0, y * S + a, y * S + c + 1);
  }
  function ink(c) {
    return (0xff000000 | ((30 + ((c >> 16) & 255) * 0.2 | 0) << 16) | ((10 + ((c >> 8) & 255) * 0.15 | 0) << 8) | (22 + (c & 255) * 0.2 | 0)) >>> 0;
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
          c = n ? ink(n) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) screen[y * S + x] = post[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const SOIL = M("24100c 401c10 602c18 804020 a05a2c bc7840", TX.grain);
  const GRASS = M("10401c 1c6424 2c8c2c 4cb434 84d844 c4f46c", TX.fur);
  const WATER = M("08386c 0c5490 1474b4 2498d0 4cbce4 90dcf4 d4f8ff", TX.soft);
  const LOG = M("2c1206 4c240c 703a14 965420 bc7430 dc9848 f4c070", TX.wood, 0.3);
  const END = M("8c5420 bc8034 e0ac58 f8d488 ffecb8");
  const STONE = M("343850 545a74 7c829c a8aec4 d4d8e8", TX.grain);
  const PINE = M("06281c 0c4428 146434 248840 48b050 84d464", TX.fur);

  function land() {
    // 土の断面
    poly([[12, 74], [152, 74], [150, 120], [134, 140], [106, 150], [58, 150], [30, 140], [14, 120]], SOIL, (u, v) => 0.72 - u * 0.25 - v * 0.42);
    for (let i = 0; i < 16; i++) ball(20 + hash(i, 2) * 124, 118 + hash(3, i) * 24 - Math.abs(hash(i, 2) - 0.5) * 12, 2 + hash(i, i) * 3, 1.6 + hash(i, 4) * 2, STONE);
    // 草の地面
    ball(82, 74, 70, 30, GRASS);
    // 上流の池
    area(18, 50, 146, 100, (x, y) => {
      const u = (x - 82) / 60, v = (y - 74) / 24;
      if (u * u + v * v > 1) return 0;
      if (u * u + v * v > 0.86 && v < 0.2) return hex("#602c18");
      return shade(WATER, 0.46 + v * 0.34 - u * 0.12, x, y);
    });
  }
  function lower() {
    // 下流の水面
    poly([[44, 116], [120, 116], [130, 128], [120, 146], [104, 150], [60, 150], [42, 142], [36, 128]], WATER, (u, v) => 0.62 - v * 0.2 - u * 0.12);
  }
  function pine(x, y, h) {
    cap(x, y - 6, x, y, 3, 3, LOG);
    for (let k = 0; k < 3; k++) {
      const yy = y - 6 - k * h * 0.25, w = (h * 0.34) * (1 - k * 0.2);
      poly([[x, yy - h * 0.42], [x + w, yy], [x + w * 0.4, yy - 2], [x, yy + 2], [x - w * 0.4, yy - 2], [x - w, yy]], PINE, (u, v) => 0.82 - u * 0.6 - v * 0.1);
    }
  }
  function log(x0, y0, x1, y1, r) {
    cap(x0, y0, x1, y1, r, r, LOG);
    for (let k = 1; k < 4; k++) { const s = k / 4; const x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s; line(x - 4, y - 1, x + 3, y - 1 + (y1 - y0) / (x1 - x0) * 6, "#4c240c", 1); }
    ball(x1, y1, r * 0.75, r, "#2c1206");
    ball(x1, y1, r * 0.6, r * 0.8, END);
    ring(x1, y1, r * 0.34, r * 0.45, "#8c5420", 1);
  }
  function dam() {
    log(24, 90, 76, 100, 6.5);
    log(138, 88, 86, 101, 6.5);
    log(20, 101, 66, 112, 7);
    log(146, 100, 98, 112, 7);
    log(46, 96, 112, 93, 6);
    log(30, 114, 70, 121, 6);
    log(134, 114, 94, 122, 6);
    // 小枝
    for (let i = 0; i < 22; i++) {
      let x = 26 + hash(i, 21) * 112, y = 88 + hash(22, i) * 26;
      if (x > 68 && x < 96 && y > 102) y -= 14;
      const dx = (hash(i, 23) - 0.5) * 30, dy = -4 - hash(24, i) * 10;
      cap(x, y, x + dx, y + dy, 1.8, 1, LOG);
      if (i % 4 === 0) { ball(x + dx, y + dy - 2, 3, 2, GRASS, 0.5); }
    }
    for (const [x, y, r] of [[18, 112, 7], [146, 112, 7], [28, 122, 5], [136, 124, 5.6]]) ball(x, y, r, r * 0.75, STONE);
  }
  function art(t) {
    keep("land", land, "#1c0c08");
    // 池のさざ波
    for (let i = 0; i < 8; i++) {
      const q = ((t + i * 13) % 48) / 48;
      const x = 34 + (i * 37) % 94 + q * 8, y = 62 + (i * 11) % 24;
      const w = 7 * Math.sin(q * Math.PI);
      if (w > 1) line(x - w, y, x + w, y, "#d4f8ff", 1);
    }
    keep("trees", () => { pine(30, 66, 42); pine(46, 56, 32); pine(134, 66, 40); pine(116, 54, 30); }, "#041c14");
    keep("lower", lower, "#08386c");
    keep("dam", dam, "#1c0a04");
    // 隙間から落ちる小滝
    for (const [x0, x1, top, bot, s] of [[72, 92, 100, 130, 0], [38, 46, 116, 132, 9], [116, 124, 116, 134, 17]]) {
      part(() => {
        area(x0 - 3, top, x1 + 3, bot, (x, y) => {
          const k = (y - top) / (bot - top), sp = k * k * 3;
          if (x < x0 - sp || x > x1 + sp) return 0;
          const flow = (y - t * 2 + Math.floor(hash(x, s) * 16) * 3 + 480) % 16;
          return hex(flow < 4 ? "#ffffff" : flow < 8 ? "#d4f8ff" : flow < 12 ? "#90dcf4" : "#4cbce4");
        });
      }, "#1474b4", false);
      for (let i = 0; i < 6; i++) {
        const q = ((t + i * 8 + s) % 24) / 24;
        const mid = (x0 + x1) / 2, w = (x1 - x0) / 2 + 3;
        ball(mid + (i - 2.5) / 2.5 * w * (1 + q * 0.5), bot + 1 + q * 3, 3.4 * (1 - q) + 0.8, 2.4 * (1 - q) + 0.8, q < 0.5 ? "#ffffff" : "#d4f8ff");
      }
    }
    for (let k = 0; k < 2; k++) {
      const q = ((t + k * 24) % 48) / 48;
      ring(82, 134, 16 + q * 22, 4 + q * 9, q < 0.5 ? "#d4f8ff" : "#90dcf4", 1, 0.3, Math.PI - 0.3);
    }
    // ガマの穂
    const sway = 2 * wave(t, 48);
    part(() => {
      for (const [x, h, o] of [[18, 30, 1], [25, 22, -1], [145, 26, -1]]) {
        curve([[x, 96], [x + sway * 0.4, 96 - h * 0.5], [x + sway * o, 96 - h]], "#4cb434", 2);
        cap(x + sway * o, 96 - h, x + sway * o * 0.8, 96 - h + 10, 2.6, 2.6, LOG);
      }
    }, "#10401c");
    spark(60, 66, 5 * pulse(t, 6, 11, 14, 20), "#d4f8ff", "#1474b4");
    spark(108, 74, 5 * pulse(t, 28, 33, 36, 42), "#d4f8ff", "#1474b4");
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    g = fb;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return terr_beaver_dam_pond_hi;
}
]);
