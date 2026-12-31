window.pixelBatch("8771-hi",[
function(){
const gui_auction_gavel_btn_hi = (() => {
  // 競売の入札ボタン　12fps・48コマ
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

  const AMBER = M("3c1404 6c2a06 a04a0a d07414 f4a424 ffc844 ffe680 fff8c8", TX.soft, 0.8);
  const FACE = M("24060a 3c0c10 58141a 742024 903030 ac443c", TX.soft);
  const WOOD = M("2c0c04 54200a 803a12 ac5c1e d48834 f0b458 ffdc94", TX.woodV, 0.8);
  const GOLD = M("6c3c04 a06808 d89814 fcc828 ffe660 fff8b4 ffffff", null, 1);

  function rrect(x0, y0, x1, y1, r) {
    return [[x0 + r, y0], [x1 - r, y0], [x1 - r * 0.3, y0 + r * 0.3], [x1, y0 + r], [x1, y1 - r], [x1 - r * 0.3, y1 - r * 0.3], [x1 - r, y1], [x0 + r, y1], [x0 + r * 0.3, y1 - r * 0.3], [x0, y1 - r], [x0, y0 + r], [x0 + r * 0.3, y0 + r * 0.3]];
  }
  function button() {
    poly(rrect(13, 30, 151, 150, 20), AMBER, () => 0.2);
    poly(rrect(13, 22, 151, 140, 20), AMBER, (u, v) => 0.92 - u * 0.3 - v * 0.42);
    poly(rrect(20, 29, 144, 133, 15), AMBER, (u, v) => 0.24 + u * 0.3 + v * 0.42);
    poly(rrect(24, 33, 140, 129, 12), FACE, (u, v) => 0.74 - Math.hypot(u - 0.42, v - 0.38) * 0.8);
    line(30, 34, 134, 34, "#24060a", 2);
    line(30, 24, 112, 24, "#fff8c8", 1); line(15, 42, 15, 108, "#ffe680", 1);
    for (const [x, y] of [[24, 33], [140, 33], [24, 129], [140, 129]]) ball(x, y, 4, 4, GOLD);
  }
  function block() {
    ball(62, 118, 28, 9, WOOD);
    poly([[34, 110], [90, 110], [90, 118], [34, 118]], WOOD, (u) => 0.66 - Math.abs(u - 0.35) * 0.7);
    ball(62, 110, 28, 8, WOOD);
    ring(62, 110, 19, 5, "#803a12", 1); ring(62, 110, 10, 2.6, "#803a12", 1);
  }
  // 支点(px0,py0)まわりに振り下ろす木槌
  function gavel(a) {
    const px0 = 126, py0 = 70;
    const R = p => spin(p, px0, py0, a);
    part(() => {
      const h = R([[128, 70], [112, 74], [78, 83], [66, 87]]);
      tube(h, 5.6, 4.2, WOOD);
      ball(h[0][0], h[0][1], 7, 7, WOOD);
      const g1 = R([[118, 72.6], [111, 74.6]]);
      cap(g1[0][0], g1[0][1], g1[1][0], g1[1][1], 6.4, 6.4, GOLD);
    }, "#1c0802");
    part(() => {
      const c = R([[56, 72], [68, 104]]);
      cap(c[0][0], c[0][1], c[1][0], c[1][1], 12, 12, WOOD);
      for (const k of [0.12, 0.8]) {
        const b = R([[56 + 12 * k, 72 + 32 * k], [56 + 12 * (k + 0.1), 72 + 32 * (k + 0.1)]]);
        const dx = b[1][0] - b[0][0], dy = b[1][1] - b[0][1], L = Math.hypot(dx, dy), nx = -dy / L * 13, ny = dx / L * 13;
        poly([[b[0][0] + nx, b[0][1] + ny], [b[1][0] + nx, b[1][1] + ny], [b[1][0] - nx, b[1][1] - ny], [b[0][0] - nx, b[0][1] - ny]], GOLD);
      }
      const e = R([[68.5, 105.5]])[0], f = R([[55.5, 70.5]])[0];
      ball(e[0], e[1], 10.5, 5, M("54200a 803a12 ac5c1e", TX.wood), a - 0.36);
      line(f[0] - 6, f[1] + 1, f[0] + 3, f[1] - 3, "#ffdc94", 2);
    }, "#1c0802");
  }
  function coin(x, y, turn) {
    const w = Math.max(0.25, Math.abs(Math.cos(turn)));
    part(() => {
      ball(x + 3 * (1 - w), y + 1, 16 * w, 16, M("6c3c04 a06808 d89814", null));
      ball(x, y, 16 * w, 16, GOLD);
      ring(x, y, 12 * w, 12, "#a06808", 1); ring(x + 1, y + 1, 11 * w, 11, "#fff8b4", 1, 0, 1.8);
      poly([[x, y - 7], [x + 6 * w, y], [x, y + 7], [x - 6 * w, y]], GOLD, (u, v) => 0.95 - u * 0.5 - v * 0.3);
    }, "#4c2404");
  }
  function art(t) {
    keep("button", button, "#2c0c02");
    keep("block", block, "#1c0802");
    const k = t % 24;
    // 振り上げてから打つ
    const up = k < 10 ? Math.sin(k / 10 * Math.PI / 2) : k < 14 ? 1 : k < 17 ? 1 - ((k - 13) / 3) ** 2 : 0;
    const bounce = k >= 2 && k < 12 ? Math.sin((k - 2) / 10 * Math.PI) : 0;
    coin(102, 108 - 14 * bounce, k >= 2 && k < 12 ? (k - 2) / 10 * Math.PI * 2 : 0);
    coin(122, 114 - 9 * Math.max(0, Math.sin((k - 4) / 10 * Math.PI)) * (k >= 4 && k < 14 ? 1 : 0), 0.35);
    gavel(0.58 * up - 0.02);
    if (k >= 17 && k < 21) {
      const d = k - 17;
      for (const [dx, dy] of [[-1, -0.3], [-0.85, -0.8], [1, -0.55], [-0.9, 0.3]]) {
        line(68 + dx * (20 + d * 3), 106 + dy * (15 + d * 3), 68 + dx * (27 + d * 4), 106 + dy * (21 + d * 4), "#fff8c8", 2);
      }
    }
    if (k >= 16) spark(36, 100, [3, 8, 10, 9, 7, 5, 3, 2][k - 16]);
    spark(132, 90, 8 * pulse(k, 5, 8, 10, 14), "#ffe660", "#8c4c08");
    spark(46, 46, 6 * pulse(t, 6, 11, 15, 21));
    const sh = (t * 4) % 192;
    for (let j = 0; j < 7; j++) { const x = sh + 14 - j; if (x > 30 && x < 130) rect(x, 23 + j, 6, 1, "#ffffff"); }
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
return gui_auction_gavel_btn_hi;
},
function(){
const veh_dutch_tjalk_sailboat_hi = (() => {
  // オランダの平底帆船　12fps・48コマ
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

  const SAIL = M("3c0e06 601a0a 882a10 ac3e18 cc5a24 e47c3c f4a464", TX.cloth);
  const HULL = M("240c04 40180a 602a10 843e18 a85824 cc7c38 eca85c", TX.wood, 0.4);
  const TRIM = M("06402c 0c6444 189060 30bc80 84e8b4", null, 0.5);
  const CREAM = M("8c7450 b8a074 dccc9c f8ecc4 fffbe8", null);
  const BLACK = M("05050a 101018 20202e 36384a 585c74 8c92ac", TX.woodV, 0.6);
  const SPAR = M("3c1c08 6c3c14 a06428 cc9048 f0c078", TX.wood, 0.5);
  const WATER = M("052c58 0a4680 1064a8 1c88c8 3cb0dc 80d8ec d4f8ff", TX.soft);

  function hull() {
    poly([[18, 104], [28, 112], [52, 116], [108, 116], [138, 108], [148, 98], [150, 116], [142, 132], [128, 140], [44, 140], [26, 132], [17, 118]], HULL, (u, v) => 0.82 - v * 0.62 - u * 0.12 + 0.12 * Math.sin(v * 9));
    for (const [dy, c] of [[0, "#40180a"], [8, "#40180a"]]) curve([[20, 120 + dy], [46, 128 + dy * 0.7], [100, 129 + dy * 0.6], [148, 114 + dy]], c, 1);
    tube(spline([[18, 106], [34, 115], [60, 119], [104, 119], [136, 112], [148, 101]]), 3.4, 3.4, TRIM);
    tube(spline([[19, 113], [34, 121], [60, 125], [104, 125], [136, 119], [149, 108]]), 2, 2, CREAM);
    tube(spline([[17, 102], [32, 110], [58, 114], [106, 113], [136, 105], [149, 95]]), 2.6, 2.6, SPAR);
    // 船室と舵
    poly([[108, 100], [134, 96], [136, 110], [108, 114]], CREAM, (u, v) => 0.85 - u * 0.3 - v * 0.3);
    poly([[105, 96], [136, 91], [138, 98], [106, 103]], TRIM);
    for (const x of [112, 124]) { rect(x, 103, 7, 6, "#40180a"); rect(x + 1, 104, 5, 4, "#80d8ec"); px(x + 2, 105, "#ffffff"); }
    tube(spline([[134, 92], [144, 84], [150, 86]]), 2.2, 2.2, SPAR);
    for (const x of [30, 44, 130]) { ball(x, 122 + (x < 100 ? (x - 30) * 0.18 : -5), 2.4, 2.4, "#240c04"); px(x - 1, 121 + (x < 100 ? (x - 30) * 0.18 : -5), "#cc7c38"); }
  }
  function leeboard() {
    part(() => {
      const p = spline([[88, 98], [93, 103], [97, 114], [105, 126], [104, 137], [92, 143], [79, 138], [76, 127], [82, 114], [83, 103], [88, 98]], 8);
      poly(p, BLACK, (u, v) => 0.86 - u * 0.5 - v * 0.2);
      path(p, "#8c92ac", 2);
      for (const x of [86, 92]) curve([[x, 108], [x + (x - 89) * 1.6, 126], [x + (x - 89) * 1.8, 139]], "#05050a", 1);
      curve([[78, 128], [91, 132], [104, 128]], "#585c74", 3);
      for (const x of [82, 91, 100]) ball(x, 129 + (x === 91 ? 2 : 1), 1.6, 1.6, "#ccd4e8");
      ball(88, 103, 3.6, 3.6, M("3c4460 8890a8 e8ecf8", null, 1));
    }, "#05050a");
    line(88, 100, 104, 94, "#c8a870", 1);
  }
  function art(t) {
    const ph = t / 48 * Math.PI * 2;
    const b = Math.sin(ph), bob = Math.round(1.6 * Math.sin(ph + 1));
    // 帆柱と支索
    cap(68, 17 + bob, 68, 112 + bob, 3, 3.6, SPAR);
    line(68, 20 + bob, 20, 101 + bob, "#6c5030", 1);
    line(68, 20 + bob, 142, 92 + bob, "#6c5030", 1);
    // ふくらむ帆
    const q = Math.round(b * 2) / 2;
    keep("sail" + q + "_" + bob, () => {
      const gaff = [[68, 34 + bob], [108, 23 + bob]];
      const leech = spline([gaff[1], [122 + q * 3, 48 + bob], [128 + q * 4, 72 + bob], [126, 95 + bob]], 8);
      const foot = spline([[126, 95 + bob], [98, 100 + bob + q * 2], [69, 96 + bob]], 8);
      poly([gaff[0]].concat(leech, foot), SAIL, (u, v) => 0.34 + 0.6 * Math.max(0, 1 - Math.hypot(u - 0.42 - q * 0.06, (v - 0.45) * 0.9) * 1.25) - u * 0.08);
      for (let k = 1; k < 5; k++) {
        const x = 68 + k * 11.4;
        curve([[x, 34 + bob - k * 2.4], [x + 5 + q * 3 + k, 64 + bob], [x + 2 + k, 97 + bob]], "#601a0a", 1);
        curve([[x + 2, 36 + bob - k * 2.4], [x + 7 + q * 3 + k, 64 + bob], [x + 4 + k, 96 + bob]], "#e47c3c", 1);
      }
      for (let x = 76; x < 122; x += 7) line(x, 80 + bob, x, 83 + bob, "#f8ecc4", 1);
    }, "#2c0804");
    keep("yard" + bob, () => {
      cap(66, 35 + bob, 111, 22 + bob, 3, 2.4, SPAR);
      cap(66, 99 + bob, 131, 96 + bob, 3, 2.6, SPAR);
    }, "#240c04");
    // 前の三角帆
    keep("jib" + q + "_" + bob, () => {
      const p = spline([[64, 26 + bob], [50 - q * 3, 58 + bob], [30 - q * 2, 92 + bob]], 8);
      poly(p.concat([[62, 94 + bob]]), SAIL, (u, v) => 0.8 - u * 0.4 - v * 0.2);
      curve([[62, 34 + bob], [52 - q * 2, 66 + bob], [48, 92 + bob]], "#601a0a", 1);
    }, "#2c0804");
    // 三色旗
    part(() => {
      for (let i = 0; i < 26; i++) {
        const x = 70 + i, y = 14 + bob + Math.round(2 * Math.sin(i * 0.36 - ph * 2) * Math.min(1, i / 8));
        rect(x, y, 1, 3, "#e0343c"); rect(x, y + 3, 1, 3, "#fffaf0"); rect(x, y + 6, 1, 3, "#2450c0");
      }
    }, "#240c10", false);
    ball(68, 15 + bob, 2.8, 2.8, M("8c5c0c d89814 ffe660 ffffff", null, 1));
    keep("hull", hull, "#1c0802", true, 0, bob);
    keep("lee", leeboard, "", true, 0, bob);
    // 波
    part(() => {
      area(12, 132, 152, 151, (x, y) => {
        const top = 142 + 2.2 * Math.sin(x * 0.16 - ph * 2) + 1.2 * Math.sin(x * 0.37 + ph);
        const u = (x - 82) / 70;
        if (y < top || y > 151 - Math.pow(Math.abs(u), 4) * 9 || Math.abs(u) > 1) return 0;
        if (y < top + 2) return hex("#d4f8ff");
        return shade(WATER, 0.72 - (y - top) * 0.055 + 0.14 * Math.sin((x + y * 3) * 0.2 - ph * 2), x, y);
      });
    }, "#052c58", false);
    for (let i = 0; i < 6; i++) {
      const q = ((t + i * 8) % 48) / 48;
      const x = 24 + i * 22 + q * 8, y = 144 + (i & 1) * 3;
      if (q > 0.15 && q < 0.75) line(x, y, x + 7, y, "#80d8ec", 1);
    }
    for (let i = 0; i < 5; i++) { const q = ((t + i * 5) % 16) / 16; ball(17 + i * 4 - q * 3, 134 - Math.sin(q * Math.PI) * 7, 1.7, 1.7, "#ffffff"); }
    spark(30, 40, 6 * pulse(t, 8, 13, 17, 23), "#d4f8ff", "#1064a8");
    spark(140, 60, 5 * pulse(t, 30, 35, 39, 45));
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
return veh_dutch_tjalk_sailboat_hi;
},
function(){
const bld_swiss_salt_graduation_tower_hi = (() => {
  // 枝垂れ製塩塔　12fps・48コマ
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

  const BEAM = M("2c1006 4c2008 743614 9c5420 c47830 e8a04c ffcc80", TX.wood, 0.4);
  const ROOF = M("3c0c08 641810 8c2a18 b44024 d86038 f48c58", TX.wood, 0.4);
  const TWIG = M("1c0c04 341806 50280a 703c10 90561c b4762c d89c48", TX.grain);
  const BRINE = M("0c5078 1874a4 30a0cc 68c8e4 b4ecf8 ffffff", TX.soft);

  function brush() {
    area(30, 46, 134, 130, (x, y) => shade(TWIG, 0.3 - (x - 30) / 600, x, y));
    // 小枝の束
    for (let i = 0; i < 520; i++) {
      const x = 33 + hash(i, 71) * 98, y = 49 + hash(73, i) * 78;
      const a = (hash(i, 75) - 0.5) * 1.3 + (i % 5 === 0 ? 1.1 : 0), L = 4 + hash(i, i) * 6;
      const tone = hash(77, i) * 0.7 + 0.2 - ((y - 49) % 27 > 18 ? 0.25 : 0);
      const c = TWIG.r[Math.max(0, Math.min(TWIG.r.length - 1, Math.round(tone * (TWIG.r.length - 1))))];
      const x0 = Math.max(31, x - Math.cos(a) * L), x1 = Math.min(132, x + Math.cos(a) * L);
      line(x0, y - Math.sin(a) * L * 0.6, x1, y + Math.sin(a) * L * 0.6, c, 1);
      if (i % 3 === 0) line(x, y, x + 3, y - 3, c, 1);
    }
  }
  function beam(x, y, w, h) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], BEAM, (u, v) => w > h ? 0.8 - v * 0.5 - u * 0.1 : 0.76 - u * 0.5 - v * 0.08); }
  function timber() {
    for (const y of [72, 100]) beam(24, y, 116, 7);
    for (const x of [24, 78, 132]) beam(x, 44, 8, 92);
    for (const [a, b, c, d] of [[34, 72, 52, 50], [130, 72, 112, 50], [34, 128, 52, 108], [130, 128, 112, 108]]) cap(a, b, c, d, 2.4, 2.4, BEAM);
    for (const x of [28, 82, 136]) for (const y of [75, 103]) { ball(x, y, 2, 2, "#2c1006"); px(x - 1, y - 1, "#ffcc80"); }
    beam(20, 42, 124, 8);
  }
  function roof() {
    poly([[40, 17], [124, 17], [152, 43], [12, 43]], ROOF, (u, v) => 0.82 - u * 0.25 - v * 0.2);
    for (let row = 0; row < 4; row++) {
      const y = 22 + row * 6, lo = 40 - (y - 17) * 1.08 + 3, hi = 124 + (y - 17) * 1.08 - 3;
      line(lo, y, hi, y, "#641810", 1);
      line(lo, y + 1, hi, y + 1, "#f48c58", 1);
      for (let x = lo + (row & 1) * 5; x < hi; x += 10) line(x, y - 4, x, y - 1, "#641810", 1);
    }
    cap(40, 17, 124, 17, 3.4, 3.4, BEAM);
    cap(14, 43, 150, 43, 2.6, 2.6, BEAM);
  }
  function trough() {
    poly([[14, 130], [150, 130], [144, 151], [20, 151]], BEAM, (u, v) => 0.74 - v * 0.4 - u * 0.15);
    poly([[19, 130], [145, 130], [142, 137], [22, 137]], BRINE, (u, v) => 0.75 - v * 0.3);
    line(14, 129, 150, 129, "#ffcc80", 2);
    for (const x of [44, 82, 120]) { line(x, 138, x - (x - 82) * 0.04, 150, "#2c1006", 2); ball(x - 6, 144, 1.8, 1.8, "#2c1006"); }
  }
  function art(t) {
    keep("brush", brush, "#1c0802");
    // 小枝を伝う塩水
    for (let i = 0; i < 34; i++) {
      const x = 35 + Math.floor(hash(i, 81) * 94);
      const q = ((t / 48 * (i % 3 === 0 ? 2 : 1)) + hash(83, i)) % 1;
      const y = 50 + q * 78 + Math.sin(q * 40 + i) * 0.6;
      const xx = x + Math.round(Math.sin(q * 18 + i) * 1.4);
      line(xx, y - 6, xx, y - 3, "#30a0cc", 1);
      rect(xx, y - 2, 2, 3, "#b4ecf8");
      px(xx, y - 2, "#ffffff");
    }
    keep("timber", timber, "#1c0802");
    keep("roof", roof, "#240604");
    // 樋から落ちる雫
    for (let i = 0; i < 7; i++) {
      const x = 40 + i * 14 + (i > 2 ? 4 : 0), q = ((t + i * 7) % 24) / 24;
      const y = 51 + q * q * 18;
      rect(x, y, 2, 3 + q * 2, "#68c8e4"); px(x, y + 1, "#ffffff");
    }
    keep("trough", trough, "#1c0802");
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 12) % 48) / 48, x = 36 + k * 31;
      line(x - q * 9, 133, x - q * 9 + 3, 133, "#ffffff", 1);
      line(x + q * 9, 133, x + q * 9 + 3, 133, "#b4ecf8", 1);
    }
    // 漂う涼しい霧
    const mist = [];
    for (let k = 0; k < 2; k++) {
      const q = ((t + k * 24) % 48) / 48, s = Math.sin(q * Math.PI);
      for (const [x0, y0, d] of [[34, 122, -1], [128, 124, 1], [78, 132, -1]]) {
        const x = x0 + d * q * 14, y = y0 - q * 12;
        mist.push([x, y, 7.5 * s], [x + 8, y + 2, 5.5 * s], [x - 8, y + 2.5, 4.6 * s]);
      }
    }
    puffs(mist, "#f4fcff", "#cce4f4", "#7ca4c4");
    spark(138, 20, 6 * pulse(t, 4, 9, 13, 19), "#d4f8ff", "#30609c");
    spark(56, 88, 4 * pulse(t, 18, 22, 26, 31), "#d4f8ff", "#1874a4");
    spark(108, 62, 4 * pulse(t, 33, 37, 41, 46), "#d4f8ff", "#1874a4");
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
return bld_swiss_salt_graduation_tower_hi;
},
function(){
const eq_cloud_feather_boots_hi = (() => {
  // 雲羽根の空駆け靴　12fps・48コマ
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

  const WHITE = M("5c6894 8c98c0 bcc8e4 e0e8f8 f8fbff ffffff", TX.leather, 0.8);
  const FAR = M("40507c 66749c 8c9cc0 b4c4e0 d4e0f4", TX.leather);
  const SKY = M("08346c 1058a0 2084d0 40acf0 80d0ff c4ecff", null, 1);
  const SILVER = M("4c587c 7c8cac acbcd4 d4e0f0 f4f8ff ffffff", TX.brushed, 1.2);
  const GOLD = M("8c5408 c88c10 f8c428 ffe870 fffad0", null, 1);

  // 原点は靴底の踵寄り
  function boot(x, y, m) {
    const P = p => p.map(q => [x + q[0], y + q[1]]);
    part(() => {
      poly(P([[-8, -68], [28, -70], [30, -44], [36, -22], [34, -6], [-38, -6], [-52, -12], [-50, -24], [-36, -32], [-16, -38], [-6, -50]]), m, (u, v) => 0.9 - u * 0.3 - v * 0.3);
      ball(x - 37, y - 17, 16, 12.5, m);
      poly(P([[-54, -9], [37, -9], [36, -1], [28, 1], [8, 0], [2, -3], [-40, 1], [-50, -2]]), SKY, (u, v) => 0.82 - v * 0.55);
      line(x - 52, y - 9, x + 36, y - 9, "#c4ecff", 1);
      // 履き口の折り返し
      poly(P([[-11, -72], [31, -74], [32, -62], [-10, -60]]), SKY, (u, v) => 0.85 - v * 0.4 - u * 0.2);
      ball(x + 10, y - 73, 20, 4.4, SKY);
      ball(x + 10, y - 73, 15, 2.6, "#08244c");
      // 編み上げひも
      curve(P([[-5, -58], [-6, -46], [-15, -36], [-28, -29]]), "#8c98c0", 1);
      curve(P([[9, -59], [7, -44], [-4, -30], [-20, -22]]), "#8c98c0", 1);
      for (const [a, b, c, d] of [[-4, -55, 8, -50], [-5, -47, 6, -41], [-12, -39, 0, -33], [-22, -32, -10, -26]]) {
        line(x + a, y + b, x + c, y + d, "#2084d0", 2); line(x + a, y + d + 1, x + c, y + b + 1, "#40acf0", 2);
        ball(x + a, y + b, 1.8, 1.8, GOLD); ball(x + c, y + d, 1.8, 1.8, GOLD);
      }
      curve(P([[-48, -20], [-40, -28], [-28, -28]]), "#ffffff", 2);
      curve(P([[16, -58], [18, -34], [32, -18]]), "#8c98c0", 1);
      for (let i = -48; i < 32; i += 6) rect(x + i, y - 12, 2, 1, "#5c6894");
      // 蝶結び
      ball(x - 4, y - 62, 6, 3.6, SKY, 0.4); ball(x + 7, y - 63, 6, 3.6, SKY, -0.4); ball(x + 1.5, y - 61, 2.6, 2.6, GOLD);
    }, "#1c2450");
  }
  function wing(x, y, flap, s) {
    const feathers = [[-1.15, 34], [-0.82, 39], [-0.5, 36], [-0.18, 29], [0.14, 22]];
    for (let i = 0; i < feathers.length; i++) {
      const [a0, L] = feathers[i], a = a0 + flap * (1.15 - i * 0.16);
      const ex = x + Math.cos(a) * L * s, ey = y + Math.sin(a) * L * s;
      part(() => {
        const p = spline([[x, y], [(x + ex) / 2 + Math.sin(a) * 3, (y + ey) / 2 - Math.cos(a) * 3], [ex, ey]], 7);
        tube(p, 4.4 * s, 2, SILVER);
        ball((x + ex * 2) / 3, (y + ey * 2) / 3, L * 0.27 * s, 4.2 * s, SILVER, a);
        path(p.slice(2, p.length - 1), "#7c8cac", 1);
      }, "#34406c", false);
    }
    part(() => { ball(x, y, 7 * s, 7 * s, GOLD); ball(x, y, 3 * s, 3 * s, SKY); }, "#4c2c04");
  }
  function cloud(x, y, k) {
    part(() => {
      const M0 = M("9cb0e0 c0d4f4 e4f0ff ffffff", TX.soft);
      ball(x - 11 - k, y + 3, 9, 7.6, M0);
      ball(x + 11 + k, y + 2, 10, 8.4, M0);
      ball(x, y - 3 - k, 12.5, 11, M0);
      ball(x + 1, y + 6, 12, 7, M0);
      curve([[x - 6, y + 1], [x - 1, y - 2], [x + 4, y + 1], [x + 2, y + 4]], "#9cb0e0", 1);
    }, "#44588c");
  }
  function art(t) {
    const b = Math.round(4 * wave(t, 48)), b2 = Math.round(4 * wave(t, 48, -1.1));
    const flap = 0.2 * wave(t, 24), flap2 = 0.2 * wave(t, 24, -1);
    const puff = Math.max(0, wave(t, 24, 1)) * 1.6;
    const f1 = Math.round(flap * 15), f2 = Math.round(flap2 * 15), pk = Math.round(puff);
    keep("wingB" + f2, () => wing(117, 49, f2 / 15, 0.82), "", false, 0, b2);
    keep("bootB", () => boot(84, 90, FAR), "", false, 0, b2);
    keep("cloudB" + pk, () => cloud(120, 76, pk), "", false, 0, b2);
    keep("wingA" + f1, () => wing(108, 102, f1 / 15, 1.08), "", false, 0, b);
    keep("bootA", () => boot(68, 138, WHITE), "#1c2450", true, 0, b);
    keep("cloudA" + pk, () => cloud(108, 130, pk), "#44588c", false, 0, b);
    // 下に漂う浮き雲と風
    const list = [];
    for (let i = 0; i < 3; i++) {
      const q = ((t + i * 16) % 48) / 48, s = Math.sin(q * Math.PI);
      const x = 24 + q * 104, y = 145 - 2 * Math.sin(q * 6);
      list.push([x, y, 5 * s], [x + 6, y + 1.5, 3.6 * s], [x - 6, y + 2, 3 * s]);
    }
    puffs(list, "#ffffff", "#d4e4fc", "#6c84bc");
    for (let i = 0; i < 4; i++) {
      const q = ((t + i * 12) % 24) / 24;
      const x = 120 + q * 16, y = [92, 112, 56, 140][i];
      if (q < 0.7) line(x, y, x + 12 * (1 - q), y, "#80d0ff", 2);
    }
    spark(30, 40, 8 * pulse(t, 4, 10, 14, 20), "#c4ecff", "#2084d0");
    spark(20, 102, 5 * pulse(t, 22, 27, 31, 37));
    spark(132, 22, 5 * pulse(t, 32, 37, 41, 47), "#c4ecff", "#2084d0");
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
return eq_cloud_feather_boots_hi;
},
function(){
const nat_milkweed_pod_fluff_hi = (() => {
  // 弾ける唐綿の実　12fps・48コマ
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

  const POD = M("0e2c0c 1c4814 30681c 4c8c28 70ac38 9ccc50 cce87c ecfcb0", TX.leather, 0.6);
  const INNER = M("5c7c3c 8cac5c bcd488 e4eeb8 fcfce0", TX.soft);
  const SILK = M("8c8cb0 b4b4d0 d4d4e8 ecebf8 ffffff", TX.fur, 1);
  const SEED = M("2c1004 4c2008 74360e a05418 c87a2c eca850", null, 1);

  function backShell() {
    const p = spline([[34, 138], [44, 104], [66, 72], [96, 46], [128, 30], [147, 20], [130, 40], [104, 66], [76, 100], [54, 130], [34, 138]], 8);
    poly(p, POD, (u, v) => 0.32 - u * 0.1);
  }
  function frontShell() {
    const p = spline([[34, 138], [52, 122], [74, 106], [100, 90], [124, 68], [147, 20], [149, 50], [140, 84], [118, 114], [88, 136], [60, 146], [34, 138]], 8);
    poly(p, POD, (u, v, x, y) => {
      const d = (x - 34) * 0.707 - (138 - y) * 0.707;
      return 0.86 - Math.abs(d - 30) * 0.012 - u * 0.2 - v * 0.14;
    });
    // 内側の白い縁
    tube(spline([[40, 135], [56, 122], [76, 108], [100, 92], [124, 70], [138, 44], [145, 25]]), 3.4, 1.6, INNER);
    // 鞘の筋と粒々
    curve([[40, 141], [76, 134], [114, 108], [138, 74], [147, 36]], "#1c4814", 2);
    curve([[46, 134], [80, 122], [112, 98], [132, 70], [144, 40]], "#cce87c", 1);
    curve([[62, 142], [94, 128], [122, 100], [140, 68]], "#30681c", 1);
    for (let i = 0; i < 34; i++) {
      const x = 62 + hash(i, 91) * 76, y = 136 - (x - 62) * 0.82 - hash(93, i) * 20;
      if (x > 138) continue;
      px(x, y, "#ecfcb0"); px(x + 1, y + 1, "#30681c");
    }
    tube(spline([[36, 137], [26, 142], [19, 151 - 3]]), 4.4, 3.4, POD);
  }
  function seed(x, y, a) {
    ball(x, y, 7.6, 4.8, SEED, a);
    ring(x, y, 4.6, 2.6, "#4c2008", 1, 0.2, 2.9);
    px(x - 2, y - 2, "#fff0c8"); px(x - 1, y - 2, "#fff0c8");
  }
  // 輪郭を付けない細い絹毛（薄紫の縁で軽さを出す）
  function hair(p, c) {
    const s = spline(p, 8);
    for (let i = 0; i < s.length - 1; i++) {
      const n = Math.ceil(Math.max(Math.abs(s[i + 1][0] - s[i][0]), Math.abs(s[i + 1][1] - s[i][1]))) || 1;
      for (let k = 0; k < n; k++) dot(s[i][0] + (s[i + 1][0] - s[i][0]) * k / n, s[i][1] + (s[i + 1][1] - s[i][1]) * k / n, c);
    }
  }
  // 放射状に広がる絹毛
  function tuft(x, y, r, a, open) {
    if (r < 3) return;
    for (let i = 0; i < 15; i++) {
      const q = a + (i - 7) * open + Math.sin(i * 7) * 0.08;
      const L = r * (0.75 + 0.25 * hash(i, 95));
      const ex = x + Math.cos(q) * L, ey = y + Math.sin(q) * L + L * 0.08;
      const mx = x + Math.cos(q - 0.12) * L * 0.55, my = y + Math.sin(q - 0.12) * L * 0.55;
      hair([[x, y], [mx, my], [ex, ey]], i % 3 === 0 ? "#7c7cac" : i % 3 === 1 ? "#a4a4d0" : "#c8c8ec");
      dot(ex, ey, "#ffffff"); dot(ex + 1, ey, "#ffffff"); dot(ex, ey + 1, "#8c8cbc"); dot(ex + 1, ey + 1, "#8c8cbc");
    }
  }
  function cloudBody(t) {
    const b = k => Math.round(1.6 * wave(t, 48, k));
    part(() => {
      for (const [x, y, r, k] of [[60, 110, 10, 0], [66, 96, 13, 1], [52, 88, 9, 2], [74, 80, 15, 3], [62, 72, 10, 4], [82, 62, 14, 1.5], [70, 56, 9, 2.5], [96, 56, 15, 0.5], [92, 40, 11, 3.5], [110, 42, 13, 5], [126, 34, 9, 4.5], [88, 82, 13, 2], [104, 66, 11, 3]]) {
        keep("puff" + x + "_" + y, () => ball(x, y, r, r * 0.86, SILK, -0.7), "", false, 0, b(k));
      }
      for (let i = 0; i < 26; i++) {
        const x = 54 + i * 3.1, y = 112 - i * 3.3 + b(i * 0.5) + (i % 3) * 4;
        curve([[x, y], [x - 6, y - 7 - (i % 3) * 3], [x - 15 - (i % 4) * 2, y - 9 - (i % 5) * 2]], i % 2 ? "#ffffff" : "#b4b4d0", 1);
      }
    }, "#8484b4");
    for (const [x, y, a, k] of [[46, 92, 3.3, 2], [56, 72, 3.8, 4], [68, 52, 4.1, 2.5], [88, 34, 4.6, 3.5], [108, 30, 4.9, 5], [52, 112, 2.9, 0]]) tuft(x, y + b(k), 16, a, 0.13);
  }
  function art(t) {
    keep("back", backShell, "#0a1c08");
    cloudBody(t);
    for (const [x, y, a] of [[66, 104, -1.3], [85, 96, -0.3], [76, 82, -0.9], [96, 76, 0.2], [72, 66, -1.6], [103, 60, -0.8], [96, 45, -0.2], [118, 48, -1.2]]) keep("seed" + x + "_" + y, () => seed(x, y, a), "#2c1004", true, 0, Math.round(1.6 * wave(t, 48, x * 0.05)));
    keep("frontShell", frontShell, "#0a1c08");
    // 風に飛び立つ綿毛
    for (let i = 0; i < 4; i++) {
      const q = ((t / 48 + i / 4) % 1);
      const sx = [78, 96, 66, 110][i], sy = [70, 58, 92, 44][i];
      const x = sx - q * [52, 62, 44, 70][i] + Math.sin(q * 7 + i) * 4;
      const y = sy - q * [44, 36, 56, 18][i] - Math.sin(q * Math.PI) * 6;
      const s = Math.min(1, q * 5) * Math.min(1, (1 - q) * 3.2);
      const cx = Math.max(30, x), cy = Math.max(30, y);
      tuft(cx, cy, 17 * s, -1.9 + 0.3 * Math.sin(q * 9 + i), 0.3);
      if (s > 0.4) {
        part(() => { line(cx, cy, cx + 3, cy + 5 * s, "#8c8cb0", 1); ball(cx + 4, cy + 8 * s, 3.8 * s, 2.6 * s, SEED, 1.1); }, "#2c1004", false);
      }
    }
    spark(48, 34, 6 * pulse(t, 6, 11, 15, 21), "#d8d8ff", "#62628c");
    spark(142, 112, 6 * pulse(t, 22, 27, 31, 37));
    spark(30, 90, 5 * pulse(t, 34, 39, 42, 47), "#d8d8ff", "#62628c");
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
return nat_milkweed_pod_fluff_hi;
},
function(){
const mon_mosaic_tile_gecko_hi = (() => {
  // 青白タイルのタイルヤモリ　12fps・48コマ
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

  const SKIN = M("2c5f9e 5c94cc 9cc4ea cfe4f8 f0f7ff", TX.soft, 0.8);
  const BLUE = M("102c66 1a4796 2868c4 4a94e4 8cc8f8", TX.gloss, 1);
  const TILE = M("7f9cc4 aec4e2 d8e6f6 f2f8ff ffffff", TX.soft, 0.6);
  const EYE = M("8a5a10 d09a20 f6c83c ffe680", TX.soft, 1);
  // 花タイル: 体の上だけを13px角の目地模様で塗り替える
  function tiles(f) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      if (!g[y * S + x]) continue;
      const tx = md(x - 82 + 7, 15) - 7, ty = md(y - 70 + 7, 15) - 7, ax = Math.abs(tx), ay = Math.abs(ty);
      const light = 0.72 - (x - 82) * 0.006 - (y - 66) * 0.004;
      const id = Math.floor((x - 75) / 15) * 3 + Math.floor((y - 63) / 15) * 5;
      const lit = md(f - (x + y) * 0.35, 48) < 6;
      let m = null, t = light;
      if (ax === 7 || ay === 7) { m = TILE; t = light - 0.35; }
      else if (ax * ax + ay * ay <= 3) { m = EYE; t = light + (lit ? 0.3 : 0); }
      else {
        const petal = ((ax - 3.4) ** 2 / 5.5 + ay * ay / 3.4 <= 1) || ((ay - 3.4) ** 2 / 5.5 + ax * ax / 3.4 <= 1);
        if (petal) { m = BLUE; t = (md(id, 2) ? 0.62 : 0.42) + (light - 0.7) + (lit ? 0.38 : 0) - (ax + ay < 3 ? 0.18 : 0); }
        else if (ax >= 5 && ay >= 5 && ax + ay >= 11) { m = BLUE; t = 0.35 + (lit ? 0.45 : 0); }
      }
      if (m) g[y * S + x] = shade(m, t, x, y);
    }
  }
  function toe(x, y, dir) {
    for (const a of [-0.85, 0, 0.85]) {
      const ex = x + Math.cos(dir + a) * 10, ey = y + Math.sin(dir + a) * 10;
      cap(x, y, ex, ey, 2.2, 1.8, SKIN);
      ell(ex, ey, 3.4, 3.4, SKIN); dot(ex - 1, ey - 1, "#e6f4ff", 0.8);
    }
  }
  function leg(key, a, b, c) {
    P(key, () => {
      cap(a[0], a[1], b[0], b[1], 7, 5.5, SKIN);
      cap(b[0], b[1], c[0], c[1], 5.5, 4, SKIN);
      toe(c[0], c[1], Math.atan2(c[1] - b[1], c[0] - b[0]));
      ell(b[0], b[1], 3, 3, BLUE); dot(b[0], b[1], "#ffe680", 1);
    }, "#122450");
  }
  function scene(f, t) {
    const k = Math.round(md(f, 24) / 2);
    P("tail" + k, () => {
      const w = Math.sin(k / 12 * TAU), pts = [[82, 100], [83 + w * 2, 116], [92 + w * 5, 128]];
      const cx = 108 + w * 7, cy = 125;
      for (let i = 0; i <= 22; i++) {
        const q = i / 22, a = Math.PI * 0.82 - q * Math.PI * 2.15, r = 20 - q * 14;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.86]);
      }
      tube(pts.filter((p, i) => i < 3 || i % 2 === 0), 9, 2, SKIN);
      const q = spline(pts, 4);
      for (let i = 6; i < q.length - 16; i += 9) { const r = 3.6 * (1 - i / q.length) + 1; ell(q[i][0], q[i][1], r, r, BLUE); dot(q[i][0], q[i][1], "#ffe680", 0.8); }
    }, "#122450");
    leg("l1", [70, 68], [44, 72], [33, 52]);
    leg("l2", [94, 68], [120, 72], [131, 52]);
    leg("l3", [72, 96], [46, 100], [40, 120]);
    leg("l4", [92, 92], [118, 90], [131, 104]);
    P("body" + Math.floor(f / 3), () => {
      ell(82, 82, 21, 29, SKIN);
      ell(82, 62, 17, 14, SKIN);
      tiles(Math.floor(f / 3) * 3);
    }, "#122450");
    P("head", () => {
      ell(82, 43, 27, 21, SKIN);
      ell(82, 29, 15, 11, SKIN);
      tiles(0);
      ell(82, 50, 17, 10, TILE);
      for (const [x, y] of [[82, 29], [72, 33], [92, 33]]) { for (let a = 0; a < 6; a++) ell(x + Math.cos(a * TAU / 6) * 3.6, y + Math.sin(a * TAU / 6) * 3.6, 2.2, 2.2, BLUE); ell(x, y, 2, 2, EYE); }
    }, "#122450");
    for (const s of [-1, 1]) {
      const ex = 82 + s * 23, shut = f >= 33 && f <= 35;
      P("eye" + s + shut, () => {
        ell(ex, 38, 12, 12, BLUE);
        if (shut) { curve([[ex - 8, 39], [ex, 43], [ex + 8, 39]], "#12204a", 2); return; }
        ell(ex, 38, 8.6, 9, EYE);
        ell(ex - s, 39, 4.6, 7, "#1c1030");
        dot(ex - s - 2, 35, "#ffffff", 2.4); dot(ex - s + 2, 43, "#fff0c0", 1.2);
      }, "#122450");
    }
    P("face", () => {
      dot(77, 45, "#2a4a80", 1.2); dot(87, 45, "#2a4a80", 1.2);
      curve([[68, 51], [74, 55], [82, 56], [90, 55], [96, 51]], "#122450", 2);
      ell(64, 49, 4, 2.6, "#ff9cb8"); ell(100, 49, 4, 2.6, "#ff9cb8");
      ell(82, 58.5, 3, 2, "#ff7c98");
    }, "");
    twinkle(f, 2, 22, 84, "#66d0ff");
    twinkle(f, 18, 134, 26, "#66d0ff");
    twinkle(f, 34, 46, 138, "#ffd84a");
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return mon_mosaic_tile_gecko_hi;
},
function(){
const char_ice_harvester_saw_hi = (() => {
  // 氷切り職人　12fps・48コマ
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

  const COAT = M("5e101c 8c1a26 b82a30 d84a40 ee7458", TX.cloth, 0.2);
  const FUR = M("a89a90 d0c6ba ece6dc fffaf2", TX.fur);
  const HAT = M("0c4a54 14707a 22979a 48bcb2 8cdccc", TX.knit);
  const FACE = M("a85a48 cc7c60 e8a07c f6bc94 ffd8b4", TX.soft);
  const BEARD = M("4a2414 6e381c 945026 b87034 d8964c", TX.fur);
  const GLOVE = M("2a1a18 4a2c22 6c4230 8e5a40", TX.leather, 0.4);
  const PANTS = M("161c34 26304e 3a4870 536494", TX.cloth);
  const BOOT = M("2a160e 4a2818 6e3e22 945830", TX.leather, 0.6);
  const STEEL = M("46566e 6c809a 9cb0c6 ccdcea f4fbff", TX.metal, 1);
  const WOOD = M("5a3014 84491e ac682c d08c44 eab064", TX.wood, 0.3);
  const ICE = M("2a6a9c 3c92c4 5cb8dc 8cd8ec c4f0f8 eefcff", TX.soft, 1);
  function iceBlock() {
    poly([[14, 100], [28, 86], [70, 86], [56, 100]], ICE, 0.25);
    poly([[56, 100], [70, 86], [70, 126], [56, 142]], ICE, -0.22);
    rr(14, 100, 43, 43, 3, ICE, -0.02);
    line(18, 104, 18, 136, "#eefcff", 2); line(23, 104, 23, 116, "#eefcff", 1);
    path([[30, 110], [38, 118], [35, 126], [44, 137]], "#d8f6fc"); path([[38, 118], [47, 114], [52, 120]], "#b0e4f4");
    path([[32, 93], [52, 92]], "#eefcff"); path([[60, 108], [66, 118], [63, 128]], "#8cd8ec");
    for (const [x, y, r] of [[42, 129, 2], [25, 130, 1], [49, 107, 1], [31, 119, 1]]) ell(x, y, r, r, "#eefcff");
  }
  function scene(f, t) {
    const s = Math.sin(t * 2), pull = Math.round(s * 7);
    P("snow", () => {
      ell(82, 142, 70, 9, M("8ca4c8 b4c8e4 d8e6f6 f4f9ff", TX.speck));
    }, "#4a5a84");
    P("ice", iceBlock, "#14406a");
    P("legs", () => {
      cap(104, 110, 90, 134, 11, 8, PANTS);
      cap(122, 112, 131, 134, 11, 8, PANTS);
      for (const x of [86, 130]) {
        poly([[x - 12, 144], [x - 11, 134], [x - 5, 128], [x + 9, 128], [x + 10, 144]], BOOT);
        rr(x - 8, 126, 18, 6, 3, FUR);
        line(x - 11, 142, x + 9, 142, "#1c0c10", 2);
        line(x - 4, 134, x + 4, 137, "#d8b070"); line(x + 4, 134, x - 4, 137, "#d8b070");
      }
    }, "#10101e");
    const lean = Math.round(s * 3);
    P("torso", () => {
      poly([[92, 62], [126, 62], [136, 90], [138, 118], [94, 120], [88, 90]], COAT);
      cap(105, 66, 108, 112, 13, 15, COAT);
      rr(92, 114, 48, 8, 3, FUR);
      rr(91, 99, 47, 8, 2, BOOT, 0.08);
      rr(102, 97, 13, 12, 2, M("8a5a10 c89424 f0c440 ffe890", TX.metal, 1));
      rr(106, 101, 5, 4, 1, "#4a2a10");
      curve([[101, 66], [100, 84], [102, 96]], "#6e1420", 2);
      for (const y of [72, 84]) { ell(107, y, 3, 3, GLOVE); line(96, y, 104, y, "#f0c470", 2); }
    }, "#380a18", lean, 0);
    P("head", () => {
      ell(110, 48, 17, 16, FACE);
      ell(126, 50, 4, 5, FACE);
      poly([[90, 52], [97, 54], [105, 58], [115, 56], [126, 52], [125, 66], [117, 76], [106, 79], [95, 72], [89, 63]], BEARD);
      for (let i = 0; i < 26; i++) { const x = 93 + hash(i, 4) * 30, y = 58 + hash(5, i) * 16; line(x, y, x - 1, y + 3, i & 1 ? "#d8964c" : "#5a2a16"); }
      curve([[91, 56], [99, 54], [103, 57]], "#e8b060", 3); curve([[104, 57], [111, 54], [119, 57]], "#c88038", 3);
      line(100, 61, 108, 61, "#3a1810", 2);
      ell(94, 50, 6, 5, FACE); dot(92, 48, "#ffd8b4", 1);
      ell(90, 52, 3, 2, "#e86a60");
      ell(99, 44, 2.2, 2.8, "#241020"); dot(98, 43, "#ffffff", 0.8);
      ell(113, 44, 2.2, 2.8, "#241020"); dot(112, 43, "#ffffff", 0.8);
      line(95, 39, 102, 38, "#6e381c", 2); line(110, 38, 117, 39, "#6e381c", 2);
      ell(117, 51, 4, 2.5, "#ee8468");
      ell(110, 27, 19, 14, HAT);
      rr(89, 29, 43, 10, 4, HAT, 0.1);
      for (let x = 93; x < 130; x += 5) line(x, 31, x, 37, "#0e5a62");
      line(92, 33, 128, 33, "#f4f0e4", 1);
      ell(113, 14, 8, 7, FUR);
    }, "#2a1020", lean, 0);
    // 氷鋸と両腕は一緒に前後する
    P("saw", () => {
      poly([[62, 70], [70, 68], [46, 138], [36, 136]], STEEL, 0.08);
      for (let i = 0; i < 11; i++) {
        const x = 61 - i * 2.35, y = 74 + i * 6;
        poly([[x, y], [x - 7, y + 4], [x - 2.5, y + 7]], STEEL, -0.1);
      }
      line(66, 72, 42, 134, "#f4fbff", 1);
      cap(66, 72, 72, 50, 4, 3.5, WOOD);
      cap(60, 46, 86, 56, 4.5, 4.5, WOOD);
      ell(66, 72, 3.5, 3.5, STEEL); dot(66, 72, "#2a3448", 1);
    }, "#1c2440", Math.round(-pull * 0.35), pull);
    const hx = Math.round(-pull * 0.35);
    for (const [key, sx, sy, ex, ey, px1, py1] of [["armB", 118, 70, 108, 80, 82, 55], ["armF", 97, 74, 84, 92, 68, 66]]) {
      const x = px1 + hx, y = py1 + pull, mx = ex + Math.round(hx / 2), my = ey + Math.round(pull / 2);
      P(key + pull, () => {
        cap(sx + lean, sy, mx, my, 9, 7.5, COAT);
        cap(mx, my, x + 5, y + 2, 7.5, 6, COAT);
        ell(x + 7, y + 2.5, 5, 6.5, FUR);
        ell(x, y, 7, 6.5, GLOVE); cap(x - 1, y - 4, x - 5, y - 2, 2.6, 2.4, GLOVE);
        line(x - 3, y + 1, x + 2, y + 3, "#b07c58"); line(x - 3, y - 2, x + 3, y, "#b07c58");
      }, "#380a18");
    }
    for (let i = 0; i < 16; i++) {
      const a = md(f + i * 5, 24) / 24;
      const x = 52 + (hash(i, 1) - 0.65) * 48 * a, y = 92 - Math.sin(a * Math.PI) * (8 + hash(i, 2) * 18) + a * 10 + hash(2, i) * 8;
      if (a < 0.8) puff(x, y, a < 0.45 ? 2.2 : 1.2);
    }
    twinkle(f, 6, 22, 108, "#8cd8ff");
    twinkle(f, 28, 60, 130, "#8cd8ff", 4);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return char_ice_harvester_saw_hi;
},
function(){
const tool_leather_edge_creaser_hi = (() => {
  // 真鍮の念引き　12fps・48コマ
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

  const WOOD = M("34140c 562314 7c3a1c a25826 c47c38", TX.wood, 0.9);
  const BRASS = M("6a4210 9a6a1a c89628 eec04a ffe48c", TX.metal, 1);
  const HIDE = M("5a2a10 824018 a85c24 c67c34 e0a052", TX.leather, 0.2);
  const HOT = M("b84a18 e87820 ffb030 ffe070", TX.soft, 1);
  function scene(f, t) {
    const move = Math.round(Math.sin(t) * 13);
    P("hide", () => {
      poly([[14, 112], [126, 92], [150, 108], [38, 132]], HIDE, 0.12);
      poly([[38, 132], [150, 108], [150, 122], [38, 148]], HIDE, -0.2);
      poly([[14, 112], [38, 132], [38, 148], [14, 126]], HIDE, -0.05);
      for (let k = 1; k <= 2; k++) line(15, 112 + k * 5, 37, 132 + k * 5, "#5a2a10");
      line(39, 139, 149, 114, "#5a2a10"); line(39, 140, 149, 115, "#d89448");
      for (let i = 0; i < 12; i++) { const x = 31 + i * 8.6, y = 119 - i * 1.55; cap(x, y, x + 4, y - 0.8, 1.2, 1.2, M("c8b48c e8d8b4 fff4d8")); dot(x - 1.5, y + 0.5, "#4a1e0c", 0.9); }
    }, "#2c1006");
    // 引いた跡の飾り溝
    const tip = 64 + move;
    line(28, 128, tip + 4, 128 - (tip - 24) * 0.19, "#4a1e0c", 2);
    line(29, 130, tip + 4, 130 - (tip - 24) * 0.19, "#eeb060", 1);
    const dy = Math.round(-move * 0.19);
    P("tool", () => {
      // 柄
      cap(108, 62, 134, 33, 10, 16, WOOD);
      ell(134, 33, 17, 17, WOOD);
      ell(139, 27, 7, 7, M("7c3a1c a25826 c47c38 e8ac64", TX.soft, 1));
      curve([[115, 50], [124, 37], [134, 24]], "#e8ac64", 2);
      for (const r of [0, 1]) curve([[103 + r * 7, 58 - r * 8], [110 + r * 7, 63 - r * 8], [115 + r * 7, 70 - r * 8]], "#34140c", 2);
      // 口金と首
      cap(98, 73, 110, 60, 9.5, 10, BRASS);
      line(93, 70, 104, 80, "#6a4210", 2); line(105, 57, 116, 67, "#6a4210", 2); line(96, 68, 106, 78, "#ffe48c");
      cap(82, 92, 99, 73, 4.5, 6, BRASS);
      // 二股の溝ヘッド
      poly([[76, 86], [90, 97], [84, 106], [78, 108], [80, 101], [75, 101], [69, 114], [64, 110], [68, 96]], BRASS, 0.05);
      line(77, 98, 72, 106, "#6a4210"); line(70, 97, 77, 89, "#fff6c0", 2);
      ell(84, 93, 2.4, 2.4, BRASS); dot(84, 93, "#6a4210", 1);
    }, "#2c1006", move - 8, dy);
    const glow = (Math.sin(t * 3) + 1) / 2;
    ell(58 + move, 112 + dy, 3.5 + glow * 1.5, 3 + glow, HOT);
    for (let i = 0; i < 3; i++) {
      const a = md(f * 2 + i * 16, 48) / 48, x = 58 + move - i * 8 - a * 6, y = 100 + dy - a * 34;
      for (let k = 0; k < 10; k++) px(x + Math.sin(k * 0.7 + a * 8) * 2.4, y - k, a < 0.55 ? "#ff9030" : "#ffc060");
    }
    twinkle(f, 4, 55 + move, 108 + dy, "#ffb030");
    twinkle(f, 20, 133, 24, "#ffd84a", 5);
    twinkle(f, 34, 88, 74, "#ffd84a", 5);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return tool_leather_edge_creaser_hi;
},
function(){
const ui_sticky_drawer_slide_hi = (() => {
  // 引き出しドロワーUI　12fps・48コマ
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

  const FRAME = M("8c9cc0 b4c2de d8e2f2 f4f7fd ffffff", TX.flat);
  const PANE = M("b8c4dc d0daec e4ebf6 f2f6fc", TX.flat);
  const DRAW = M("0e3c9c 1656c8 2476e8 4a98fc 80bcff", TX.soft, 0.6);
  const ease = q => q * q * (3 - 2 * q);
  function scene(f, t) {
    const open = f < 16 ? ease(f / 16) : f < 30 ? 1 : f < 44 ? 1 - ease((f - 30) / 14) : 0;
    P("frame", () => {
      rr(14, 24, 136, 116, 10, FRAME, 0.15);
      rr(19, 42, 126, 93, 5, PANE, 0.1);
      for (const [x, c] of [[24, "#f4585c"], [33, "#fcbc34"], [42, "#48c46c"]]) { ell(x, 33, 3, 3, c); dot(x - 1, 32, "#ffffff", 0.8); }
      rr(56, 29, 72, 9, 4, PANE, -0.1); dot(62, 33, "#8c9cc0", 2); rr(68, 32, 34, 3, 1, "#aab8d4");
      rr(25, 49, 116, 24, 4, FRAME, 0.2); ell(37, 61, 8, 8, M("7c94c4 a4b8dc c8d6ee")); rr(50, 55, 48, 4, 2, "#9cacd0"); rr(50, 64, 70, 3, 1, "#c4d0e6");
      for (const x of [25, 85]) {
        rr(x, 80, 56, 48, 4, FRAME, 0.2);
        rr(x + 5, 85, 46, 22, 2, M("a8c4e8 c0d8f4 dcecfc", TX.flat));
        poly([[x + 8, 106], [x + 19, 93], [x + 27, 101], [x + 34, 95], [x + 48, 106]], M("6c8cc4 8cacdc b0ccf0"));
        ell(x + 40, 91, 3.5, 3.5, "#ffdc6c");
        rr(x + 6, 112, 36, 3, 1, "#9cacd0"); rr(x + 6, 119, 26, 3, 1, "#c4d0e6");
      }
    }, "#34406c");
    const x = Math.round(145 - 10 - open * 66);
    // 背景を暗くする
    if (open > 0.02) for (let j = 42; j < 135; j++) for (let i = 19; i < x; i++) {
      if ((i + j) & 1 ? open > 0.25 : open > 0.6 && (i & 1)) { const c = g[j * S + i]; if (c) g[j * S + i] = mix(c, hex("#28345c"), 0.28); }
    }
    const w = 145 - x;
    P("dr" + w, () => {
      rr(x, 42, w + 1, 93, 5, DRAW);
      line(x + 2, 46, x + 2, 130, "#a8d4ff", 2);
      if (w < 30) return;
      const cut = v => Math.max(1, Math.min(v, 143 - l));
      const l = x + 8;
      if (w > 24) {
        ell(l + 7, 55, 7, 7, M("7cacf0 b0d0fc e4f0ff", TX.soft, 1));
        ell(l + 7, 53, 2.6, 2.6, "#2458b8"); ell(l + 7, 59, 4.6, 2.6, "#2458b8");
      }
      rr(l + 19, 51, cut(28), 4, 2, "#ffffff"); rr(l + 19, 59, cut(19), 3, 1, "#a8d4ff");
      rr(l, 68, cut(52), 2, 1, "#0e3c9c");
      for (let k = 0; k < 3; k++) {
        const y = 77 + k * 17;
        rr(l - 2, y - 3, cut(54), 13, 4, DRAW, k === 0 ? 0.28 : 0.1);
        rr(l + 2, y, cut(8), 7, 2, ["#ffdc6c", "#ffffff", "#8cf0c4"][k]);
        rr(l + 15, y + 2, cut([32, 26, 29][k]), 4, 2, "#ffffff");
      }
      rr(l, 125, cut(48), 2, 1, "#0e3c9c");
    }, "#0a2460");
    P("grip" + x, () => { rr(x - 6, 76, 8, 26, 3, DRAW, 0.15); for (const y of [84, 89, 94]) line(x - 4, y, x - 1, y, "#e4f0ff"); }, "#0a2460");
    // 指先カーソル
    const cx = x - 14 + Math.round(Math.sin(t * 2) * 1), press = f < 4 || (f >= 26 && f < 32) ? 2 : 0;
    P("cur" + press, () => {
      poly([[0, 0], [0, 27], [7, 21], [12, 32], [19, 29], [14, 18], [23, 17]].map(p => [p[0] + 20, p[1] + 20]), FRAME, 0.3);
    }, "#1c2040", cx - 20 - press, 88 + press - 20);
    if (press) { for (const [dx, dy] of [[-9, -2], [-6, -9], [2, -10]]) line(cx + dx, 88 + dy, cx + Math.round(dx / 2), 88 + Math.round(dy / 2), "#ffb030", 2); }
    twinkle(f, 17, 142, 46, "#66c4ff");
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return ui_sticky_drawer_slide_hi;
},
function(){
const ani_rosy_maple_moth_hi = (() => {
  // モモイロヤママユ　12fps・48コマ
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

  const PINK = M("9c1c5c cc2e78 ee4c94 ff76b0 ffa6cc ffd0e4", TX.fur);
  const LEMON = M("b8801c e4ac24 fcd434 ffe96c fff6b0", TX.fur);
  const EYE = M("180c24 2c1a3c 4c3060 765890", TX.soft, 1);
  const LEG = M("8c2a5c c04880 e874a4 ffa8c8", TX.soft);
  function wing(pts, k, cx, cy) { return pts.map(p => [cx + (p[0] - cx) * k, p[1] + (p[0] === cx ? 0 : (1 - k) * -Math.abs(p[0] - cx) * 0.28)]); }
  function wings(k) {
    for (const s of [-1, 1]) {
      const X = v => 82 + s * v * k, Y = (v, y) => y - (1 - k) * v * 0.3;
      const map = a => a.map(([v, y]) => [X(v), Y(v, y)]);
      // 後翅
      const hind = map([[8, 82], [34, 84], [50, 100], [48, 118], [36, 132], [22, 128], [10, 108]]);
      poly(spline(hind.concat([hind[0]]), 6), LEMON, 0.02);
      for (let i = 0; i < 24; i++) { const a = -0.3 + i / 23 * 2.4; line(X(28 + Math.cos(a) * 17), Y(30, 106 + Math.sin(a) * 19), X(28 + Math.cos(a) * 25), Y(30, 106 + Math.sin(a) * 28), i & 1 ? "#ff76b0" : "#ffa6cc", 2); }
      // 前翅
      const fore = map([[8, 68], [28, 46], [52, 32], [68, 30], [66, 48], [56, 70], [42, 84], [20, 90], [9, 84]]);
      poly(spline(fore.concat([fore[0]]), 6), PINK, 0.04);
      const band = map([[14, 70], [30, 56], [48, 45], [53, 53], [46, 66], [34, 76], [18, 82], [12, 78]]);
      poly(spline(band.concat([band[0]]), 6), LEMON, 0.08);
      for (const [v, y] of [[52, 36], [58, 44], [44, 68], [36, 78]]) curve(map([[12, 78], [(v + 12) / 2, (y + 74) / 2], [v, y]]), "#ffd0e4", 1);
      for (let i = 0; i < 46; i++) { const v = 14 + hash(i, 2) * 44, y = 82 - v * 0.82 + hash(3, i) * 26 - 6; line(X(v), Y(v, y), X(v + 3), Y(v + 3, y - 2), i % 3 ? "#ff9cc4" : "#d83880"); }
      for (let i = 0; i <= 10; i++) { const v = 24 + i * 4.2, y = 49 - i * 2 + (i > 8 ? 2 : 0); ell(X(v), Y(v, y), 2.6, 2.4, PINK); }
    }
  }
  function scene(f, t) {
    const flap = Math.round(md(f, 16) / 2), k = [1, 0.95, 0.85, 0.74, 0.68, 0.74, 0.85, 0.95, 1][flap];
    const bob = Math.round(Math.sin(t * 3) * 2);
    P("w" + k, () => wings(k), "#6a1040", 0, bob);
    P("body", () => {
      for (const s of [-1, 1]) {
        for (const [a, b, c] of [[[8, 82], [20, 92], [20, 103]], [[9, 92], [18, 108], [16, 122]], [[6, 100], [9, 120], [6, 136]]]) {
          cap(82 + s * a[0], a[1], 82 + s * b[0], b[1], 3.4, 2.8, LEG); cap(82 + s * b[0], b[1], 82 + s * c[0], c[1], 2.8, 2, LEG);
          ell(82 + s * c[0], c[1], 3, 2.4, PINK);
        }
      }
      ell(82, 108, 14, 24, LEMON);
      for (let j = 0; j < 4; j++) curve([[70 + j, 104 + j * 7], [82, 109 + j * 7], [94 - j, 104 + j * 7]], "#e4ac24", 2);
      ell(82, 84, 18, 16, LEMON);
      for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, x = 82 + Math.cos(a) * 17, y = 85 + Math.sin(a) * 15; line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 4, i & 1 ? "#ffe96c" : "#fcd434", 2); }
      ell(82, 61, 22, 19, LEMON);
      ell(82, 47, 13, 7, PINK);
      for (let i = 0; i < 15; i++) { const x = 70 + i * 1.7, y = 49 + Math.abs(i - 7) * 0.5; line(x, y, x + (i - 7) * 0.4, y + 5 + (i & 1) * 3, i & 1 ? "#ff76b0" : "#ffa6cc", 2); }
      for (const s of [-1, 1]) {
        const ex = 82 + s * 11;
        ell(ex, 63, 8, 9.5, EYE); dot(ex - 3, 59, "#ffffff", 2.6); dot(ex + 3, 68, "#ffd0e4", 1.4);
        ell(82 + s * 20, 72, 4.5, 3, "#ff8cb0");
      }
      curve([[78, 73], [80, 76], [82, 74], [84, 76], [86, 73]], "#7a3410", 1);
    }, "#6a1040", 0, bob);
    const sway = Math.round(Math.sin(t * 2) * 3);
    P("ant" + sway, () => {
      for (const s of [-1, 1]) {
        const q = spline([[82 + s * 8, 45], [82 + s * 14, 30], [82 + s * (26 + sway), 19]], 10);
        for (let i = 3; i < q.length; i += 2) { const l = 8 * Math.sin(i / q.length * Math.PI) + 2; line(q[i][0], q[i][1], q[i][0] + s * l, q[i][1] + l * 0.15, "#ee4c94", 1); line(q[i][0], q[i][1], q[i][0] - s * l * 0.5, q[i][1] - l * 0.75, "#ff76b0", 1); }
        path(q, "#9c1c5c", 2);
      }
    }, "#6a1040", 0, bob);
    twinkle(f, 3, 26, 122, "#ff76b0");
    twinkle(f, 19, 140, 112, "#ffd84a");
    twinkle(f, 35, 82, 18, "#ffd84a", 4);
  }

  return function(frame = 0) {
    return render(md(Math.floor(frame), 48));
  };
})();
return ani_rosy_maple_moth_hi;
}
]);
