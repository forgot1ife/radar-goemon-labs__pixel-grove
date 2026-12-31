window.pixelBatch("8761-hi",[
function(){
const bg_aurora_icebreaker_sea_hi = (() => {
  // 極光と砕氷船の夜の海　12fps・48コマ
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

  const SKY = M("04061c 080c2c 0c1640 142454 203c6c 2c5480");
  const SEA = M("02081a 041028 081c3c 0c2a50 143c64 20547c", TX.soft);
  const ICE = M("3c5484 5c7cac 88a8cc b4d0e8 dcecf8 ffffff", TX.grain);
  const HULL = M("4c0810 80141c b82428 e84838 ff8060 ffb894", TX.brushed, 0.5);
  const CABIN = M("586084 8890b0 bcc4da e8ecf6 ffffff", null, 0.5);
  const X0 = 12, X1 = 152, Y0 = 16, Y1 = 148;

  function inFrame(x, y) {
    const dx = Math.max(X0 + 10 - x, 0, x - (X1 - 10)), dy = Math.max(Y0 + 10 - y, 0, y - (Y1 - 10));
    return x >= X0 && x <= X1 && y >= Y0 && y <= Y1 && dx * dx + dy * dy <= 104;
  }
  function backdrop() {
    area(X0, Y0, X1, Y1, (x, y) => {
      if (!inFrame(x, y)) return 0;
      if (y < 84) return shade(SKY, (y - Y0) / 70, x, y);
      return shade(SEA, 0.72 - (y - 84) / 110, x, y);
    });
    for (let i = 0; i < 46; i++) {
      const x = 16 + hash(i, 31) * 130, y = 20 + hash(33, i) * 58;
      px(x, y, i % 3 ? "#8ca0d8" : "#ffffff");
    }
    // 遠くの氷山
    for (const [x, w, h] of [[34, 22, 13], [66, 14, 7], [134, 20, 10]]) {
      poly([[x - w, 85], [x - w * 0.3, 85 - h], [x, 85 - h * 0.6], [x + w * 0.3, 85 - h * 0.9], [x + w * 0.8, 85]], ICE, (u, v) => 0.58 - u * 0.4 - v * 0.15);
    }
    line(14, 85, 150, 85, "#3c5484", 1);
  }
  function aurora(t) {
    const ph = t / 48 * Math.PI * 2;
    for (let x = X0 + 2; x <= X1 - 2; x++) {
      for (const [base, amp, len, k, o] of [[38, 8, 26, 0.055, 0], [52, 6, 18, 0.075, 2.4]]) {
        const bot = base + amp * Math.sin(x * k + ph + o) + 3 * Math.sin(x * 0.13 - ph * 2 + o);
        const ray = 0.6 + 0.4 * Math.sin(x * 0.45 + Math.sin(x * 0.11 + ph) * 3 + o);
        const L = len * (0.55 + 0.45 * ray);
        for (let y = Math.round(bot - L); y <= bot; y++) {
          if (!inFrame(x, y)) continue;
          const q = (bot - y) / L;
          if (q > 0.62 && ((x + y) & 1)) continue;
          if (q > 0.84 && ((x | y) & 1)) continue;
          px(x, y, q < 0.07 ? "#e4ffd8" : q < 0.2 ? "#8cfcac" : q < 0.42 ? (ray > 0.6 ? "#38e0a0" : "#20bc94") : q < 0.68 ? "#149488" : q < 0.84 ? "#346c9c" : "#6850a0");
        }
      }
    }
  }
  function floe(pts) {
    poly(pts.map(q => [q[0], q[1] + 5]), "#3c5484");
    poly(pts, ICE, (u, v) => 0.86 - u * 0.2 - v * 0.2);
  }
  function floes() {
    floe([[14, 92], [34, 89], [48, 93], [40, 98], [22, 99], [14, 97]]);
    floe([[120, 90], [144, 89], [150, 95], [138, 99], [124, 97]]);
    floe([[14, 112], [28, 108], [36, 116], [30, 126], [14, 128]]);
    floe([[17, 133], [44, 130], [58, 137], [46, 142], [22, 140]]);
    floe([[128, 122], [146, 116], [150, 130], [140, 136], [130, 132]]);
    floe([[88, 136], [108, 133], [124, 139], [112, 143], [92, 142]]);
    path([[20, 114], [27, 117], [26, 122]], "#5c7cac", 1);
    path([[28, 135], [38, 137], [44, 135]], "#5c7cac", 1);
  }
  function ship() {
    // 船体
    poly([[40, 100], [56, 104], [112, 103], [132, 98], [128, 112], [118, 122], [58, 123], [46, 116]], HULL, (u, v) => 0.86 - v * 0.62 - u * 0.1);
    line(42, 102, 56, 105, "#ffb894", 1); line(56, 105, 130, 100, "#ffb894", 1);
    line(48, 115, 122, 114, "#ffffff", 2);
    poly([[52, 118], [120, 117], [118, 122], [58, 123]], "#1c0c1c");
    for (let x = 62; x <= 110; x += 9) { ball(x, 109, 2.2, 2.2, "#4c0810"); rect(x - 1, 108, 2, 2, "#ffe884"); }
    // 船橋
    poly([[68, 86], [106, 86], [108, 104], [66, 104]], CABIN, (u, v) => 0.85 - u * 0.35 - v * 0.15);
    poly([[74, 74], [100, 74], [102, 86], [72, 86]], CABIN, (u, v) => 0.95 - u * 0.35);
    line(70, 86, 108, 86, "#586084", 1); line(72, 73, 102, 73, "#b82428", 2);
    for (let x = 76; x <= 96; x += 7) { rect(x, 77, 5, 5, "#ffc830"); rect(x, 77, 5, 2, "#fff4a8"); }
    for (let x = 71; x <= 101; x += 8) { rect(x, 91, 5, 6, "#ffc830"); rect(x, 91, 5, 2, "#fff4a8"); line(x + 2, 91, x + 2, 96, "#8c5410", 1); }
    // 煙突とマスト
    poly([[106, 82], [117, 82], [119, 103], [107, 103]], HULL);
    rect(106, 82, 12, 4, "#1c0c1c"); rect(108, 90, 11, 3, "#ffffff");
    line(86, 73, 86, 54, "#bcc4da", 2); line(78, 61, 95, 61, "#8890b0", 1);
    line(86, 56, 110, 82, "#586084", 1); line(86, 56, 56, 104, "#586084", 1);
    ball(86, 53, 2.6, 2.6, "#ff5850");
  }
  function art(t) {
    const ph = t / 48 * Math.PI * 2;
    keep("backdrop", backdrop, "#02040f", false);
    aurora(t);
    for (let i = 0; i < 6; i++) if ((t + i * 8) % 48 < 12) spark(24 + (i * 47) % 116, 22 + (i * 13) % 30, (t + i * 8) % 48 < 6 ? 2 : 1, "#c4d4ff", "#203c6c");
    // 水面の反射
    for (let i = 0; i < 26; i++) {
      const x = 22 + (i * 43) % 118, y = 90 + (i * 17) % 52;
      const w = 2 + 3 * Math.max(0, Math.sin(ph * 2 + i));
      line(x, y, x + w, y, i % 4 === 0 ? "#28a090" : "#20547c", 1);
    }
    keep("floes", floes, "#14244c", false);
    // サーチライト
    const tilt = 5 * wave(t, 48);
    area(14, 70, 68, 108, (x, y) => {
      const k = (68 - x) / 54, mid = 88 + k * (6 + tilt), w = 1 + k * 11, d = Math.abs(y - mid) / w;
      if (d > 1 || k < 0) return 0;
      if (d > 0.45 && ((x + y) & 1)) return 0;
      if (k > 0.66 && ((x | y) & 1)) return 0;
      return hex(d < 0.3 && k < 0.5 ? "#fff8c4" : "#e0d488");
    });
    const bob = Math.round(1.4 * wave(t, 24));
    keep("ship", ship, "#14081c", true, 0, bob);
    ball(68, 88 + bob, 3.2, 3.2, "#fffce0");
    // 煙
    const smoke = [];
    for (let i = 0; i < 4; i++) { const q = ((t + i * 12) % 48) / 48; smoke.push([113 + q * 28, 77 - q * 20, 2.5 + 3.5 * Math.sin(q * Math.PI)]); }
    puffs(smoke, "#8894bc", "#646c98", "#343c68");
    // 船首の白波
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48;
      curve([[52 + q * 6, 121 + q * 3], [42 - q * 10, 121 + q * 7], [30 - q * 12, 117 + q * 10]], q < 0.5 ? "#dcecf8" : "#88a8cc", q < 0.35 ? 2 : 1);
      curve([[58, 125 + q * 3], [86, 127 + q * 9], [122 + q * 14, 122 + q * 8]], q < 0.5 ? "#b4d0e8" : "#5c7cac", 1);
    }
    for (let i = 0; i < 8; i++) { const q = ((t + i * 6) % 24) / 24; ball(48 - q * 14 + (i % 3) * 3, 121 - Math.sin(q * Math.PI) * (5 + i % 4), 1.6 * (1 - q) + 0.5, 1.6 * (1 - q) + 0.5, "#ffffff"); }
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
return bg_aurora_icebreaker_sea_hi;
},
function(){
const sport_kyudo_yugake_glove_hi = (() => {
  // 弓道の三つ弽　12fps・48コマ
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

  const DEER = M("381408 5c2810 844018 ac5c24 cc7c34 e89c4c f8bc70 ffdca0", TX.leather, 0.8);
  const CUFF = M("2c1006 4c200c 703414 944c1c b86c2c d88c44", TX.leather, 0.5);
  const CORD = M("24084c 40147c 6428ac 8c44d8 b470f4 dcacff", null, 1);
  const WHITE = M("8c7c90 bcacb8 e4d8d8 fff8ec", TX.cloth);

  function glove() {
    // 手首の筒
    poly([[58, 106], [116, 104], [124, 148], [112, 151], [68, 151], [52, 148]], CUFF, (u, v) => 0.75 - Math.abs(u - 0.34) * 0.9 - v * 0.1);
    line(56, 143, 120, 143, "#d88c44", 1);
    for (let x = 58; x < 120; x += 6) rect(x, 146, 3, 1, "#f8bc70");
    // 人差し指と中指
    tube(spline([[82, 84], [80, 58], [76, 36], [74, 22]]), 12, 8.6, DEER);
    tube(spline([[104, 86], [106, 60], [107, 40], [109, 27]]), 12, 8.6, DEER);
    // 手の甲
    poly([[62, 78], [78, 70], [100, 72], [118, 76], [122, 92], [116, 112], [58, 114], [50, 98]], DEER, (u, v) => 0.72 - Math.hypot(u - 0.4, v - 0.34) * 0.5);
    tube([[112, 82], [116, 96], [112, 108]], 8, 8, DEER);
    // 堅い帽子の親指
    tube(spline([[62, 106], [46, 94], [34, 76], [28, 56]]), 15, 9.5, DEER);
    ball(28, 56, 9.4, 9.6, DEER);
    // 縫い目
    const stitch = (p, c) => { const s = spline(p, 10); for (let i = 0; i < s.length; i++) if (i % 4 < 2) px(s[i][0], s[i][1], c); };
    stitch([[86, 24], [82, 30], [84, 42], [88, 62], [92, 76]], "#ffdca0");
    stitch([[72, 30], [74, 46], [78, 70]], "#ffdca0");
    stitch([[105, 30], [102, 56], [100, 78]], "#ffdca0");
    stitch([[36, 52], [40, 70], [52, 86], [68, 96]], "#ffdca0");
    // 関節のしわ
    for (const [x, y] of [[79, 50], [81, 64], [106, 52], [105, 68]]) { curve([[x - 8, y], [x, y + 3], [x + 8, y]], "#844018", 1); curve([[x - 6, y + 2], [x, y + 5], [x + 6, y + 2]], "#f8bc70", 1); }
    curve([[34, 72], [44, 74], [52, 68]], "#844018", 1);
    curve([[40, 86], [52, 86], [60, 80]], "#844018", 1);
    curve([[92, 78], [90, 92], [78, 104]], "#844018", 1);
    // 弦を掛ける溝
    curve([[20, 62], [30, 66], [39, 61]], "#381408", 2);
    curve([[21, 65], [30, 69], [38, 65]], "#f8bc70", 1);
    // 手首の切り替え
    poly([[56, 108], [118, 106], [119, 112], [56, 115]], WHITE);
  }
  function art(t) {
    keep("glove", glove, "#2c0c04");
    // 紫の組み紐
    keep("wrap", () => {
      for (let k = 0; k < 3; k++) {
        const y = 117 + k * 8;
        const p = spline([[55 + k, y - 1], [72, y + 3], [90, y + 3], [106, y + 1], [119 + k * 1.5, y - 3]]);
        tube(p, 3.8, 3.8, CORD);
        for (let i = 2; i < p.length - 2; i += 3) line(p[i][0] - 2, p[i][1] - 2, p[i][0] + 1, p[i][1] + 2, "#40147c", 1);
      }
    }, "#1c043c");
    const s = wave(t, 48), s2 = wave(t, 48, -1);
    for (const [dx, len, q] of [[0, 30, s], [10, 36, s2]]) {
      part(() => {
        const ex = 122 + dx + q * 5;
        const p = spline([[117, 124], [126 + dx * 0.6, 126], [128 + dx + q * 2, 136], [ex, 118 + len]]);
        tube(p, 3.2, 3.2, CORD);
        for (let i = 3; i < p.length - 2; i += 3) line(p[i][0] - 2, p[i][1] - 1, p[i][0] + 1, p[i][1] + 1, "#40147c", 1);
        const e = 118 + len;
        ball(ex, e - 4, 4, 3, M("8c5c0c c49418 f4cc38 fff094", null, 1));
        for (let k = -2; k <= 2; k++) line(ex + k, e - 2, ex + k * 2 + q, e + 2, k & 1 ? "#6428ac" : "#b470f4", 1);
      }, "#1c043c");
    }
    keep("knot", () => {
      tube(spline([[116, 122], [128, 110], [138, 114], [130, 124], [116, 124]]), 3.2, 3.2, CORD);
      ball(117, 124, 6, 5.6, CORD);
      curve([[113, 121], [117, 124], [121, 122]], "#40147c", 1);
    }, "#1c043c");
    // 鹿革の艶
    const k = t % 48;
    if (k < 24) {
      const y = 76 - k * 2;
      if (y > 30) { line(73 + (y - 30) * 0.12, y, 73 + (y - 30) * 0.12, y + 5, "#fff0c8", 2); }
    }
    spark(132, 30, 7 * pulse(t, 6, 12, 16, 22));
    spark(48, 30, 5 * pulse(t, 22, 27, 31, 37));
    spark(136, 72, 5 * pulse(t, 34, 39, 42, 47));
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
return sport_kyudo_yugake_glove_hi;
},
function(){
const cloth_medieval_turnshoe_poulaine_hi = (() => {
  // 中世のとがり靴　12fps・48コマ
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

  const GREEN = M("04180e 08301c 0e4a2a 186438 28844a 44a462 74c884", TX.leather, 0.9);
  const BACK = M("020e0a 052014 0a341e 10482a 1a6038 2a7848", TX.leather, 0.5);
  const SOLE = M("24100a 401e10 643418 8c5024 b87838", TX.wood);
  const GOLD = M("6c3c04 a86c0c e0a41c ffd444 fff094 fffce0", null, 1);
  const LINE = M("2c0c0c 4c1814 74281c 9c3c28", TX.cloth);

  // 靴一足分。原点は通常の位置
  function shoe(m, dx, dy) {
    const P = p => p.map(q => [q[0] + dx, q[1] + dy]);
    // 靴底
    poly(P([[50, 118], [146, 116], [147, 127], [136, 131], [98, 126], [68, 129], [48, 125]]), SOLE, (u, v) => 0.7 - v * 0.45);
    // 長いつま先
    tube(spline(P([[68, 115], [48, 118], [32, 112], [20, 98], [20, 84], [28, 77], [36, 80]])), 11.5, 3, m);
    // 甲から踵
    poly(P([[56, 108], [76, 102], [92, 92], [102, 76], [140, 74], [146, 96], [150, 112], [144, 122], [100, 120], [70, 126], [56, 124]]), m, (u, v) => 0.82 - u * 0.3 - v * 0.36 + 0.16 * Math.max(0, 1 - Math.hypot(u - 0.42, v - 0.5) * 2.6));
    // 履き口
    ball(dx + 121, dy + 75, 21, 8, m);
    ball(dx + 121, dy + 75, 17, 5.6, "#1c0806");
    ball(dx + 123, dy + 77, 13, 3.4, LINE);
  }
  function detail(dx, dy) {
    const P = p => p.map(q => [q[0] + dx, q[1] + dy]);
    curve(P([[58, 119], [80, 121], [100, 115], [124, 116], [146, 112]]), "#04180e", 1);
    const s = spline(P([[24, 92], [34, 108], [50, 112], [72, 108], [92, 100], [103, 84]]), 14);
    for (let i = 0; i < s.length; i++) if (i % 5 < 3) rect(s[i][0], s[i][1], 1, 1, "#c4ec94");
    for (let x = 62; x < 144; x += 6) rect(dx + x, dy + (x < 100 ? 122 - (x - 62) * 0.12 : 119), 2, 1, "#f4d488");
    // 甲のベルトと尾錠
    tube(spline(P([[96, 86], [106, 98], [110, 112], [108, 120]])), 4.6, 4.6, SOLE);
    poly(P([[99, 93], [113, 90], [117, 104], [103, 107]]), GOLD);
    poly(P([[103, 96], [110, 95], [112, 101], [105, 103]]), "#401e10");
    line(dx + 101, dy + 101, dx + 111, dy + 98, "#fff094", 2);
    // 踵の縫い合わせと飾り穴
    curve(P([[136, 82], [134, 100], [140, 116]]), "#0e4a2a", 2);
    curve(P([[139, 82], [137, 100], [143, 115]]), "#74c884", 1);
    for (const [x, y] of [[72, 112], [79, 110], [86, 107], [76, 117], [83, 114]]) { ball(dx + x, dy + y, 1.6, 1.6, "#04180e"); px(dx + x + 1, dy + y + 2, "#74c884"); }
    curve(P([[62, 112], [80, 104], [96, 90], [104, 80]]), "#74c884", 1);
  }
  function bell(x, y, a) {
    part(() => {
      const bx = x + Math.sin(a) * 13, by = y + Math.cos(a) * 13;
      line(x, y, bx, by - 6, "#e0a41c", 2);
      ring(bx, by - 7, 2.6, 2.6, "#ffd444", 1);
      ball(bx, by + 1, 8.6, 8.4, GOLD);
      line(bx - 8, by + 3, bx + 8, by + 3, "#a86c0c", 2);
      line(bx - 7, by + 2, bx + 6, by + 2, "#fff094", 1);
      ball(bx, by + 7, 4.4, 1.6, "#3c2004");
      line(bx, by + 6, bx, by + 9, "#3c2004", 2);
      rect(bx - 5, by - 3, 3, 3, "#ffffff");
    }, "#4c2804");
  }
  function art(t) {
    const a = 0.45 * wave(t, 24), b = 0.45 * wave(t, 24, -1.3);
    keep("back", () => { shoe(BACK, 2, -44); detail(2, -44); }, "#020c08");
    bell(39, 37, b);
    keep("front", () => { shoe(GREEN, 0, 14); detail(0, 14); }, "#04180e");
    bell(37, 95, a);
    // 鈴の音
    for (const [x, y, o] of [[20, 108, 0], [22, 50, 12]]) {
      const k = (t + o) % 24;
      if (k < 12) {
        const r = 8 + k;
        ring(x + 18, y + 4, r, r, "#e0a41c", 1, 2.5, 3.0);
        ring(x + 18, y + 4, r, r, "#e0a41c", 1, 3.4, 3.8);
      }
    }
    const sh = (t * 2) % 96;
    if (sh < 40) line(66 + sh, 116 - sh * 0.62, 70 + sh, 113 - sh * 0.62, "#d8fcd0", 2);
    spark(20, 82, 6 * pulse(t, 4, 9, 13, 19));
    spark(132, 46, 6 * pulse(t, 18, 23, 27, 33), "#d8fcd0", "#186438");
    spark(56, 72, 4 * pulse(t, 34, 38, 42, 47));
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
return cloth_medieval_turnshoe_poulaine_hi;
},
function(){
const drink_french_diabolo_menthe_hi = (() => {
  // ミントの仏炭酸　12fps・48コマ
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

  const SYRUP = M("022c24 045438 087c4c 10a45c 28c870 64e490 a4f4b4 d4fcd8 f0fff0", TX.soft);
  const LEAF = M("08380c 14601c 28902c 48bc3c 80dc54 c4f47c", TX.soft, 0.6);
  const GLASS = M("3c84a4 68acc8 a0d4e4 d4f0f8 ffffff", null, 1);
  const ICE = M("58b4a4 8cd8c4 c0f0e0 e8fff4 ffffff", null, 0.8);
  const STRAW = M("8c1024 c42438 f4485c ff8c98", null, 0.8);
  const half = y => 35 - (y - 36) * 0.085;

  function liquid() {
    area(44, 38, 120, 146, (x, y) => {
      const w = half(y), u = (x - 82) / w;
      if (Math.abs(u) > 1) return 0;
      if (y < 50) return hex(Math.abs(u) > 0.88 ? "#8cc4d4" : u < -0.5 ? "#f0fcff" : "#dcf2f8");
      if (y > 138 + Math.sqrt(Math.max(0, 1 - u * u)) * 4) return shade(GLASS, 0.62 - u * 0.4, x, y);
      let v = 0.98 - (y - 50) / 94 + 0.05 * Math.sin(x * 0.11 + y * 0.07) * 2;
      v += -0.1 * u;
      if (Math.abs(u) > 0.86) v -= 0.2;
      return shade(SYRUP, v, x, y);
    });
  }
  function cube(cx, cy, r, a) {
    const p = spin([[cx - r, cy - r + 3], [cx - r + 3, cy - r], [cx + r - 3, cy - r], [cx + r, cy - r + 3], [cx + r, cy + r - 3], [cx + r - 3, cy + r], [cx - r + 3, cy + r], [cx - r, cy + r - 3]], cx, cy, a);
    part(() => {
      poly(p, ICE, (u, v) => 0.72 - u * 0.25 - v * 0.3);
      const q = spin([[cx - r + 3, cy - r + 3], [cx + r - 5, cy - r + 3], [cx - r + 3, cy + r - 5]], cx, cy, a);
      path([q[2], q[0], q[1]], "#ffffff", 2);
    }, "#28946c", false);
  }
  function mint() {
    const leaf = (x, y, rx, ry, a) => {
      const c = Math.cos(a), s = Math.sin(a), pts = [];
      for (let i = 0; i < 14; i++) {
        const q = i / 14 * Math.PI * 2;
        const u = Math.cos(q) * rx, v = Math.sin(q) * ry * (1 - 0.3 * Math.max(0, Math.cos(q))) * (i & 1 ? 0.86 : 1);
        pts.push([x + u * c - v * s, y + u * s + v * c]);
      }
      part(() => {
        poly(pts, LEAF, (u, v) => 0.9 - u * 0.25 - v * 0.45);
        line(x - rx * c * 0.8, y - rx * s * 0.8, x + rx * c * 0.8, y + rx * s * 0.8, "#c4f47c", 1);
        for (const k of [-0.3, 0.2]) {
          const mx = x + rx * c * k, my = y + rx * s * k;
          line(mx, my, mx + Math.cos(a - 0.8) * ry * 0.7, my + Math.sin(a - 0.8) * ry * 0.7, "#14601c", 1);
          line(mx, my, mx + Math.cos(a + 0.8) * ry * 0.7, my + Math.sin(a + 0.8) * ry * 0.7, "#14601c", 1);
        }
      }, "#08380c");
    };
    leaf(36, 29, 18, 10, 3.6);
    leaf(52, 22, 14, 8, 4.5);
    leaf(58, 36, 13, 8, 2.8);
  }
  function art(t) {
    keep("liquid", liquid, "#285c78", false);
    keep("straw", () => {
      tube([[92, 124], [112, 30]], 3.8, 3.8, STRAW);
      tube([[112, 30], [114, 20], [126, 15]], 3.8, 3.8, STRAW);
      for (let k = 0; k < 8; k++) { const y = 114 - k * 12, x = 92 + (124 - y) * 0.213; line(x - 3, y, x + 3, y + 3, "#ffffff", 2); }
    }, "#4c0814", false);
    const b = Math.round(2 * wave(t, 48));
    cube(68, 62 + b, 12, 0.25 + 0.06 * wave(t, 48, 1));
    cube(94, 72 - b, 11, -0.3);
    cube(78, 84 + Math.round(b / 2), 9, 0.6);
    // 液面
    ring(82, 50, half(50) - 1, 6, "#e8fff4", 2);
    // 立ちのぼる泡
    for (let i = 0; i < 26; i++) {
      const q = ((t + i * 11) % 48) / 48;
      const y = 136 - q * 84 * (i % 3 === 0 ? 1 : 0.92);
      const x = 82 + (hash(i, 41) - 0.5) * half(y) * 1.65 + Math.sin(q * 12 + i) * 1.8;
      const r = i % 5 === 0 ? 2.8 : i % 2 ? 1.6 : 1;
      if (r > 2) { ring(x, y, r, r, "#d4fcd8", 1); px(x - 1, y - 1, "#ffffff"); }
      else if (r > 1.2) { rect(x, y, 2, 2, "#c4fccc"); px(x, y, "#ffffff"); }
      else px(x, y, "#ecfff0");
    }
    // グラスの反射と結露
    keep("shine", () => {
      line(53, 46, 58, 134, "#ffffff", 3);
      line(61, 46, 62, 62, "#ffffff", 1);
      line(109, 62, 105, 124, "#d4f0f8", 2);
      for (const [x, y] of [[66, 100], [99, 96], [72, 122], [104, 70], [92, 130], [60, 74]]) { ball(x, y, 1.6, 2.2, GLASS); px(x - 1, y - 1, "#ffffff"); px(x + 1, y + 2, "#045438"); }
    }, "", false);
    const dy = ((t * 1.5) % 72) | 0;
    if (dy < 40) { ball(101, 92 + dy * 0.9, 1.8, 2.8, GLASS); line(101, 86 + dy * 0.7, 101, 90 + dy * 0.9, "#d4fcd8", 1); }
    // 飲み口
    keep("rim", () => {
      ring(82, 37, 36, 7, "#3c84a4", 3, 0, Math.PI);
      ring(82, 36, 35.4, 6.4, "#d4f0f8", 2, 0, Math.PI);
      ring(82, 36, 35.4, 6.4, "#68acc8", 1, Math.PI, Math.PI * 2);
      line(47, 38, 48, 44, "#a0d4e4", 2); line(117, 38, 116, 44, "#68acc8", 2);
    }, "", false);
    keep("mint", mint, "#08380c");
    spark(36, 72, 7 * pulse(t, 4, 10, 14, 20), "#c4fccc", "#10845c");
    spark(132, 58, 6 * pulse(t, 22, 27, 31, 37), "#c4fccc", "#10845c");
    spark(128, 126, 5 * pulse(t, 32, 37, 41, 47));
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
return drink_french_diabolo_menthe_hi;
},
function(){
const toy_felt_finger_theater_box_hi = (() => {
  // フェルト指人形の小劇場　12fps・48コマ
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

  const WOOD = M("3c1a08 62300e 8c4c18 b46c26 d88c3a f4b05c ffd48c", TX.wood, 0.4);
  const RED = M("3c0410 680818 981020 c81c2c ec3c40 ff6c64", TX.cloth);
  const BEAR = M("3c1c08 603010 86481a ac6428 cc8840 e8ac64", TX.fur);
  const RABBIT = M("8c849c b4accc d8d0e8 f4f0fc ffffff", TX.fur);
  const CREAM = M("b4885c d8b080 f4d4a4 fff0cc", TX.fur);
  const GOLD = M("6c3c04 a86c0c e0a41c ffd444 fff094", null, 1);
  const NIGHT = M("0c0620 160c34 24144c 341c60");

  function inner() {
    area(32, 40, 132, 112, (x, y) => shade(NIGHT, 0.8 - Math.hypot((x - 82) / 60, (y - 66) / 56) * 0.6, x, y));
    for (let i = 0; i < 16; i++) { const x = 40 + hash(i, 51) * 84, y = 52 + hash(53, i) * 32; px(x, y, "#ffe884"); if (i % 4 === 0) { px(x - 1, y, "#b49438"); px(x + 1, y, "#b49438"); px(x, y - 1, "#b49438"); px(x, y + 1, "#b49438"); } }
  }
  function frameArt() {
    // 柱
    for (const x of [18, 130]) poly([[x, 30], [x + 16, 30], [x + 16, 116], [x, 116]], WOOD, (u) => 0.72 - Math.abs(u - 0.35) * 0.6);
    // 上の看板板
    poly([[16, 30], [148, 30], [148, 46], [16, 46]], WOOD, (u, v) => 0.82 - v * 0.4 - u * 0.1);
    poly([[24, 22], [140, 22], [150, 31], [14, 31]], WOOD, (u, v) => 0.95 - u * 0.15 - v * 0.2);
    ball(82, 22, 7, 7, GOLD);
    for (const x of [26, 138]) ball(x, 38, 3.6, 3.6, GOLD);
    // 舞台と台座
    poly([[14, 110], [150, 110], [152, 118], [12, 118]], WOOD, () => 0.86);
    poly([[14, 118], [150, 118], [148, 147], [16, 147]], WOOD, (u, v) => 0.66 - v * 0.3 - u * 0.12);
    poly([[24, 125], [140, 125], [140, 141], [24, 141]], WOOD, (u, v) => 0.34 + v * 0.2);
    line(24, 142, 140, 142, "#f4b05c", 1);
    const p = [];
    for (let i = 0; i < 10; i++) { const r = i & 1 ? 4 : 9, q = i * Math.PI / 5 - Math.PI / 2; p.push([82 + Math.cos(q) * r, 133 + Math.sin(q) * r]); }
    poly(p, GOLD);
    for (const x of [40, 56, 108, 124]) ball(x, 133, 2.6, 2.6, GOLD);
  }
  function curtain(sway) {
    for (const s of [-1, 1]) {
      const X = d => 82 + s * d;
      const p = [[X(49), 45], [X(27 - sway), 45], [X(31 - sway), 66], [X(38), 82], [X(45), 90], [X(40 + sway), 110], [X(49), 110]];
      part(() => {
        poly(p, RED, (u, v, x) => 0.52 + 0.3 * Math.sin((x - 82) * s * 0.55 + v * 2.4) - v * 0.1);
        curve([[X(49), 87], [X(45), 91], [X(39), 87]], "#e0a41c", 4);
        ball(X(45), 92, 3, 3, GOLD);
      }, "#2c0410");
    }
  }
  function valance() {
    for (let i = 0; i < 7; i++) {
      const x = 39 + i * 14.4;
      ball(x, 50, 8.4, 8.4, RED);
      ring(x, 50, 7, 7, "#ffd444", 1, 0.3, 2.84);
      ball(x, 60, 1.8, 2.2, GOLD);
    }
    poly([[32, 45], [132, 45], [132, 52], [32, 52]], RED, (u, v, x) => 0.6 + 0.24 * Math.sin(x * 0.65) - v * 0.2);
    line(32, 46, 132, 46, "#ffd444", 2);
  }
  function eyes(x, y, gap, blink) {
    for (const s of [-1, 1]) {
      if (blink) curve([[x + s * gap - 3, y], [x + s * gap, y + 2], [x + s * gap + 3, y]], "#1c0c14", 2);
      else { ball(x + s * gap, y, 2.6, 3.2, "#1c0c14"); rect(x + s * gap - 1, y - 2, 2, 2, "#ffffff"); }
    }
  }
  function bear(x, y, blink, wag) {
    part(() => {
      tube([[x, y + 14], [x, y + 36]], 13, 12, BEAR);
      ball(x + 14 + wag, y + 18, 5.6, 5, BEAR, -0.5);
      ball(x - 14, y + 22, 5.6, 5, BEAR, 0.5);
      for (const s of [-1, 1]) { ball(x + s * 13, y - 13, 7, 7, BEAR); ball(x + s * 13, y - 12, 3.8, 3.8, CREAM); }
      ball(x, y, 18, 16.5, BEAR);
      ball(x, y + 6.5, 9, 7, CREAM);
      eyes(x, y - 3, 8, blink);
      ball(x, y + 3, 3.4, 2.4, "#2c140c"); px(x - 1, y + 2, "#c49478");
      path([[x, y + 5], [x, y + 8]], "#60301a", 1); curve([[x - 3, y + 9], [x, y + 8], [x + 3, y + 9]], "#60301a", 1);
      for (const s of [-1, 1]) ball(x + s * 12, y + 4, 3, 2, "#f08468");
      // 蝶ネクタイと縫い目
      poly([[x - 9, y + 16], [x, y + 20], [x - 9, y + 25]], RED); poly([[x + 9, y + 16], [x, y + 20], [x + 9, y + 25]], RED);
      ball(x, y + 20, 2.8, 2.8, GOLD);
      for (let yy = y + 26; yy < y + 44; yy += 4) rect(x - 9, yy, 1, 2, "#ffd48c");
    }, "#2c1004");
  }
  function rabbit(x, y, blink, wag) {
    part(() => {
      for (const s of [-1, 1]) {
        const tip = s * 9 + wag * 0.6;
        tube(spline([[x + s * 6, y - 10], [x + s * 8, y - 24], [x + tip, y - 34]]), 6, 5, RABBIT);
        tube([[x + s * 7, y - 17], [x + tip * 0.95, y - 31]], 2.4, 2, M("c4607c ec8ca4 ffb8c8", TX.fur));
      }
      tube([[x, y + 14], [x, y + 36]], 12, 11, RABBIT);
      ball(x - 13 - wag, y + 18, 5.4, 4.8, RABBIT, 0.5);
      ball(x + 13, y + 22, 5.4, 4.8, RABBIT, -0.5);
      ball(x, y, 16.5, 15, RABBIT);
      eyes(x, y - 2, 7, blink);
      ball(x, y + 3, 2.4, 1.8, "#e8607c");
      path([[x, y + 5], [x, y + 7]], "#8c5c74", 1);
      curve([[x - 3, y + 8], [x, y + 7], [x + 3, y + 8]], "#8c5c74", 1);
      for (const s of [-1, 1]) { ball(x + s * 11, y + 4, 3.2, 2.2, "#ff9cb0"); line(x + s * 7, y + 5, x + s * 16, y + 3, "#b4accc", 1); }
      curve([[x - 12, y + 15], [x, y + 20], [x + 12, y + 15]], "#3c80d8", 3);
      ball(x, y + 21, 3, 3, GOLD);
    }, "#54486c");
  }
  function art(t) {
    keep("inner", inner, "#0c0620", false);
    const a = Math.round(7 * wave(t, 48)), w = Math.round(2 * wave(t, 12));
    bear(62, 87 - a, t >= 36 && t < 39, a > 2 ? w : 0);
    rabbit(103, 87 + a, t >= 12 && t < 15, a < -2 ? w : 0);
    curtain(wave(t, 48, 1));
    keep("valance", valance, "#2c0410");
    keep("frame", frameArt, "#2c1004");
    const k = (t / 4) | 0;
    for (let i = 0; i < 9; i++) {
      const x = 42 + i * 10, on = (i + k) % 3 === 0;
      ball(x, 38, 2.6, 2.6, on ? M("e0a41c ffe870 fffce0", null) : M("6c3c04 a86c0c e0a41c", null));
    }
    spark(138, 24, 6 * pulse(t, 6, 11, 15, 21));
    spark(26, 66, 5 * pulse(t, 28, 33, 37, 43));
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
return toy_felt_finger_theater_box_hi;
},
function(){
const deco_portuguese_rooster_statue_hi = (() => {
  // ポルトガルの雄鶏の置物　12fps・48コマ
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

  const BLACK = M("05050c 0c0c1a 16162a 26263e 3e405c 646a8c a4acd0 e8ecff", TX.soft, 1.2);
  const RED = M("4c0410 80081a bc1424 e82c30 ff5c48 ff9c80 ffd8c8", null, 1.2);
  const YEL = M("7c4404 c07c0c f0b41c ffdc3c fff484", null, 1);
  const BLUE = M("0c1c68 1c3cac 3068e0 54a0ff b4dcff", null, 1);
  const WHITE = M("8890b4 bcc4dc e8ecf8 ffffff", null, 1);
  const GREEN = M("063820 0c6434 189c4c 38c864 8cec94 d8ffd0", null, 1);

  function heart(x, y, r, m) {
    part(() => {
      ball(x - r * 0.48, y - r * 0.25, r * 0.6, r * 0.58, m);
      ball(x + r * 0.48, y - r * 0.25, r * 0.6, r * 0.58, m);
      poly([[x - r * 1.06, y - r * 0.12], [x, y - r * 0.2], [x + r * 1.06, y - r * 0.12], [x, y + r * 1.05]], m, (u, v) => 0.75 - u * 0.25 - v * 0.3);
      px(x - r * 0.5, y - r * 0.5, "#ffffff"); px(x - r * 0.5 + 1, y - r * 0.5, "#ffffff");
    }, "#f8f0e0", false);
  }
  function flower(x, y, r, petal, core) {
    for (let k = 0; k < 6; k++) { const q = k * Math.PI / 3 + 0.3; ball(x + Math.cos(q) * r, y + Math.sin(q) * r, r * 0.62, r * 0.62, petal); }
    ball(x, y, r * 0.66, r * 0.66, core);
  }
  function dots(p, c) { const s = spline(p, 10); for (let i = 0; i < s.length; i += 4) rect(s[i][0], s[i][1], 2, 2, c); }
  function tail() {
    const f = [[[100, 92], [110, 52], [126, 24], [146, 20], 10, BLACK], [[106, 96], [124, 62], [142, 42], [152, 52], 9, BLUE], [[108, 100], [130, 76], [146, 70], [150, 86], 9, BLACK], [[108, 106], [130, 94], [142, 94], [144, 108], 8, RED]];
    for (const [a, b, c, d, r, m] of f) {
      part(() => {
        const s = spline([a, b, c, d], 10);
        tube(s, r, 3, m);
        path(s.slice(4, s.length - 3), m.r[m.r.length - 3], 1);
      }, "#02020a");
    }
    curve([[106, 84], [116, 56], [130, 34], [142, 28]], "#e82c30", 2);
    curve([[114, 92], [130, 72], [142, 62]], "#ffdc3c", 2);
  }
  function body() {
    // 脚と台座
    for (const x of [68, 92]) { cap(x, 118, x, 136, 4, 3.4, YEL); for (const d of [-8, 0, 8]) cap(x, 136, x + d, 140, 2.4, 2, YEL); }
    ball(80, 144, 46, 8, GREEN);
    poly([[34, 143], [126, 143], [122, 150], [38, 150]], GREEN, (u, v) => 0.5 - u * 0.3 - v * 0.1);
    ball(80, 140, 41, 4, GREEN);
    for (let x = 44; x < 120; x += 9) ball(x, 146, 1.8, 1.8, x % 2 ? YEL : RED);
  }
  function bird() {
    ball(83, 98, 37, 29, BLACK);
    tube(spline([[72, 100], [58, 78], [54, 56], [56, 44]]), 22, 14, BLACK);
    ball(56, 44, 17, 16.5, BLACK);
  }
  function paint() {
    // 翼
    ring(91, 96, 24, 17, "#fff8e8", 1, 0, Math.PI * 2);
    dots([[68, 98], [78, 114], [100, 115], [116, 102], [122, 90]], "#ffdc3c");
    heart(83, 92, 9, RED);
    heart(103, 98, 6.6, BLUE);
    flower(69, 109, 4.4, WHITE, YEL);
    flower(102, 82, 3.8, YEL, RED);
    heart(63, 90, 5, YEL);
    for (const [a, b, c] of [[[88, 104], [94, 112], [104, 110]], [[70, 82], [80, 76], [92, 78]]]) curve([a, b, c], "#38c864", 2);
    // 首の羽模様
    dots([[46, 62], [56, 72], [70, 72]], "#ffffff");
    dots([[48, 70], [58, 80], [72, 80]], "#e82c30");
    dots([[52, 78], [60, 86]], "#54a0ff");
    curve([[46, 56], [56, 63], [70, 60]], "#ffdc3c", 2);
    // とさか・肉ひげ・くちばし
    part(() => {
      ball(48, 26, 6, 8, RED, -0.4); ball(58, 20, 6.4, 10, RED); ball(69, 24, 6, 9, RED, 0.4); ball(74, 33, 4.6, 6, RED, 0.8);
      tube(spline([[44, 34], [56, 29], [72, 35]]), 4.6, 4.6, RED);
    }, "#300008");
    part(() => { ball(43, 62, 5.4, 9, RED, 0.25); ball(50, 63, 4.6, 7.4, RED, -0.2); }, "#300008");
    part(() => {
      poly([[42, 41], [22, 49], [40, 50], [45, 48]], YEL, (u, v) => 0.95 - v * 0.3);
      poly([[30, 52], [44, 51], [43, 56]], YEL, () => 0.45);
      line(24, 49, 44, 50, "#7c4404", 1);
    }, "#3c1c04");
    ball(55, 43, 6.4, 6.4, "#ffdc3c");
    ball(55, 43, 4.6, 4.6, "#ffffff");
    ball(54, 43.6, 3.2, 3.4, "#0c0814");
    rect(52, 41, 2, 2, "#ffffff");
    ring(55, 43, 8.6, 8.6, "#e82c30", 1, 2.4, 5.4);
  }
  function art(t) {
    keep("tail", tail, "#02020a");
    keep("stand", body, "#04180c");
    keep("bird", bird, "#02020a");
    keep("paint", paint, "#02020a", false);
    // 艶の走り
    const k = t % 48;
    if (k < 30) {
      const x = 56 + k * 2;
      for (let j = 0; j < 14; j++) { const y = 80 + j * 2, xx = x - j; if (((xx - 83) / 34) ** 2 + ((y - 98) / 26) ** 2 < 0.9) rect(xx, y, 2, 2, "#e8ecff"); }
    }
    spark(30, 22, 8 * pulse(t, 2, 8, 13, 19));
    spark(130, 128, 6 * pulse(t, 14, 19, 23, 29));
    spark(96, 40, 6 * pulse(t, 26, 31, 35, 41));
    spark(70, 18, 4 * pulse(t, 36, 40, 43, 47), "#ffd8c8", "#bc1424");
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
return deco_portuguese_rooster_statue_hi;
},
function(){
const mat_raw_copper_foil_tape_hi = (() => {
  // 赤銅の銅箔テープ巻き　12fps・48コマ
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

  const CU = M("2c0a04 54180a 84301a b04c28 d46c3a f09058 ffb880 ffe0bc fff8e8", TX.brushed, 1);
  const PAPER = M("8c7454 b8a078 dcc8a0 f4e8c8 fffcf0", TX.grain);
  const CX = 68, CY = 76;

  const FLAT = { r: CU.r, tex: null }, face = [];

  function side() {
    // 巻きの厚み
    for (let k = 26; k >= 1; k -= 1) {
      const x = CX + k, y = CY + k * 0.34;
      area(x - 56, y - 58, x + 56, y + 58, (i, j) => {
        const u = (i - x) / 53, v = (j - y) / 55, d = u * u + v * v;
        if (d > 1 || ((i - CX) / 52) ** 2 + ((j - CY) / 54) ** 2 < 1) return 0;
        const n = Math.atan2(v, u);
        return shade(CU, 0.34 - 0.3 * Math.sin(n + 0.5) + 0.42 * Math.pow(Math.max(0, Math.cos(n + 1.25)), 8) - (k > 23 ? 0.18 : 0) + (k === 13 ? -0.14 : 0), i, j);
      });
    }
  }
  function art(t) {
    const spin0 = t / 48 * Math.PI * 2;
    keep("side", side, "#2c0a04");
    // 正面の渦巻き状の層（光の帯が回る）
    if (!face.length) {
      for (let y = CY - 56; y <= CY + 56; y++) for (let x = CX - 54; x <= CX + 54; x++) {
        const u = (x - CX) / 53, v = (y - CY) / 55, r = Math.sqrt(u * u + v * v);
        if (r > 1 || r < 0.46) continue;
        const a = Math.atan2(v, u);
        const base = 0.5 - 0.22 * (u + v) + TX.brushed(x, y) + (r > 0.965 ? 0.2 : 0) - (r < 0.5 ? 0.3 : 0);
        face.push({ i: y * S + x, x, y, a, base, turn: r * 17 + a / (Math.PI * 2), edge: r > 0.982 });
      }
    }
    for (const q of face) {
      const c = Math.max(0, Math.cos(2 * q.a - spin0 + 1.9)), c2 = c * c;
      const layer = ((q.turn - t / 48) % 1 + 1) % 1;
      const s = q.base + 0.36 * c2 * c2 * c2 + (layer < 0.22 ? -0.2 : layer > 0.82 ? 0.09 : 0);
      g[q.i] = q.edge ? hex("#3c1004") : shade(FLAT, s, q.x, q.y);
    }
    // 紙芯
    keep("core", () => {
      ball(CX, CY, 25, 26, "#54180a");
      ball(CX, CY, 23, 24, PAPER);
      ball(CX, CY, 15, 16, M("5c4428 8c7454 b8a078", TX.grain));
      ball(CX, CY, 13, 14, "#2c1c10");
      area(CX - 12, CY - 12, CX + 13, CY + 14, (x, y) => ((x - CX) / 13) ** 2 + ((y - CY) / 14) ** 2 < 1 && ((x - CX - 7) / 13) ** 2 + ((y - CY - 5) / 14) ** 2 < 1 ? shade(PAPER, 0.3 - (x - CX) * 0.012, x, y) : 0);
      ring(CX, CY, 19, 20, "#b8a078", 1, 0, Math.PI * 2);
    }, "#54280c", false);
    // 紙芯の目印が回る
    for (let k = 0; k < 3; k++) { const q = spin0 / 3 + k * Math.PI * 2 / 3; ball(CX + Math.cos(q) * 19, CY + Math.sin(q) * 20, 2, 2, "#b0582c"); }
    // ほどけた先端
    const lift = Math.round(3 * wave(t, 48));
    keep("tail" + lift, () => {
      const top = spline([[70, 118], [94, 122], [114, 116 - lift * 0.3], [130, 108 - lift], [142, 110 - lift * 1.5]], 8);
      const bottom = spline([[72, 134], [96, 142], [118, 140 - lift * 0.3], [136, 130 - lift], [147, 126 - lift * 1.5]], 8);
      poly(top.concat(bottom.slice().reverse()), CU, (u, v) => 0.62 - v * 0.2 + 0.36 * Math.pow(Math.max(0, Math.cos((u - 0.3) * Math.PI * 4)), 5) - 0.1 * u);
      path(top, "#ffe0bc", 1);
      path(bottom, "#84301a", 2);
      const curl = [[142, 110 - lift * 1.5], [150, 108 - lift * 2], [152, 118 - lift * 2], [147, 126 - lift * 1.5]];
      poly(curl, CU, (u, v) => 0.95 - v * 0.5);
      curve([[143, 112 - lift * 1.5], [149, 113 - lift * 2], [146, 124 - lift * 1.5]], "#54180a", 1);
    }, "#2c0a04");
    const gx = 78 + (t % 24) * 2.4;
    line(gx, 125 - (gx > 112 ? (gx - 112) * 0.3 : 0), gx + 3, 133 - (gx > 112 ? (gx - 112) * 0.3 : 0), "#ffe0bc", 2);
    spark(34, 34, 8 * pulse(t, 2, 8, 13, 19), "#ffd4a8", "#a8441c");
    spark(128, 58, 6 * pulse(t, 18, 23, 27, 33), "#ffd4a8", "#a8441c");
    spark(120, 128 - lift, 6 * pulse(t, 32, 37, 41, 47), "#ffd4a8", "#a8441c");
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
return mat_raw_copper_foil_tape_hi;
},
function(){
const inst_orchestra_wind_machine_hi = (() => {
  // 劇場の風音発生器　12fps・48コマ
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

  const WOOD = M("24100a 40200e 603418 844c22 aa6a30 cc8c48 e8b470", TX.wood, 0.4);
  const SLAT = M("34180a 5a3014 86501e b0742c d49c48 f0c474", TX.woodV, 0.4);
  const CANVAS = M("6c5838 948060 bcaa84 dcccA8 f0e4c4 fffaE4".toLowerCase(), TX.cloth);
  const IRON = M("20243a 3c4460 646e8c 98a2bc ccd4e8 ffffff", null, 1);
  const RED = M("4a0c0c 84201c c03a2c ec6448 ffa084", null, 1);
  const CX = 74, CY = 88;

  function stand() {
    for (const [a, b] of [[40, 20], [108, 128]]) { cap(a, CY, b, 144, 5, 6, WOOD); cap(a, CY, a + (a < CY ? 24 : -18), 144, 4, 5, WOOD); }
    poly([[12, 141], [140, 141], [140, 151], [12, 151]], WOOD, (u, v) => 0.7 - v * 0.45);
    cap(32, 122, 118, 122, 4, 4, WOOD);
    for (const x of [18, 76, 134]) { ball(x, 146, 2.2, 2.2, IRON); }
  }
  function drum(roll) {
    // 回る横板の胴
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8 + roll, b = a + Math.PI / 8 * 0.8;
      if (Math.cos((a + b) / 2) <= 0) continue;
      const y0 = CY + Math.sin(Math.max(-Math.PI / 2, a)) * 40, y1 = CY + Math.sin(Math.min(Math.PI / 2, b)) * 40;
      if (y1 - y0 < 1) continue;
      const tone = 0.58 - 0.4 * Math.sin((a + b) / 2);
      area(30, y0, 114, y1, (x, y) => shade(SLAT, tone + (y < y0 + 1.5 ? 0.2 : y > y1 - 1.5 ? -0.42 : 0), x, y));
    }
  }
  function end(x, roll) {
    ball(x, CY, 11, 43, WOOD);
    ring(x, CY, 8, 37, "#e8b470", 1, 0, Math.PI * 2);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + roll; line(x - Math.cos(a) * 7, CY - Math.sin(a) * 35, x + Math.cos(a) * 7, CY + Math.sin(a) * 35, "#40200e", 2); }
    ball(x, CY, 4.4, 8, IRON);
  }
  function art(t) {
    keep("stand", stand, "#1c0a04");
    keep("drum" + (t % 6), () => {
      area(28, CY - 41, 116, CY + 41, (x, y) => shade(WOOD, 0.12, x, y));
      drum((t % 6) / 48 * Math.PI);
    }, "#1c0a04");
    keep("leftEnd", () => { ball(31, CY, 8, 42, WOOD); ring(31, CY, 5, 36, "#aa6a30", 1, 0, Math.PI * 2); }, "#24100a");
    keep("end" + (t % 12), () => end(114, (t % 12) / 48 * Math.PI), "#1c0a04");
    // かぶせた帆布
    const f = (k) => Math.sin((t % 12) / 12 * Math.PI * 2 + k) * 1.3;
    keep("cloth" + (t % 12), () => {
      const top = spline([[30, 62], [42, 48 + f(1) * 0.4], [72, 42 + f(2) * 0.4], [100, 46], [110, 60]], 8);
      const hem = [[110, 60], [112, 82 + f(3)], [106, 102 + f(4)], [94, 97 + f(0)], [80, 106 + f(2)], [64, 98 + f(5)], [48, 105 + f(1)], [34, 96 + f(3)], [26, 104 + f(4)], [27, 82]];
      poly(top.concat(hem), CANVAS, (u, v, x) => 0.84 - v * 0.42 - u * 0.12 + 0.13 * Math.sin(x * 0.21 + v * 3 + f(0) * 0.4) * (0.3 + v));
      curve([[30, 66], [52, 55], [78, 52], [106, 62]], "#948060", 1);
      const s = spline(hem.slice(1, 10), 10);
      for (let i = 0; i < s.length; i += 4) rect(s[i][0], s[i][1] - 4, 2, 1, "#6c5838");
      for (const x of [44, 72, 98]) curve([[x, 56], [x - 3 + f(x), 76], [x + 1, 94]], "#948060", 1);
    }, "#3c2c14");
    keep("rail", () => {
      cap(22, 108, 30, 46, 3, 3, WOOD);
      ball(30, 45, 4.4, 4.4, IRON);
    }, "#1c0a04");
    // ハンドル
    const a = t / 48 * Math.PI * 4;
    const hx = 126 + Math.cos(a) * 10, hy = CY + Math.sin(a) * 24;
    part(() => {
      ball(120, CY, 6, 8, IRON);
      tube([[120, CY], [126, CY], [hx, hy]], 3.6, 3.6, IRON);
      cap(hx, hy, hx + 17, hy, 5.4, 5.4, RED);
      line(hx + 5, hy - 4, hx + 5, hy + 4, "#84201c", 1); line(hx + 12, hy - 4, hx + 12, hy + 4, "#84201c", 1);
      ball(hx, hy, 3, 3, IRON);
    }, "#14101c");
    // 風の線
    for (const [bx, by, len, o] of [[46, 34, 40, 0], [88, 26, 44, 16], [30, 20, 30, 32]]) {
      const q = ((t + o) % 48) / 48, L = len * Math.min(1, Math.sin(q * Math.PI) * 1.5);
      if (L < 6) continue;
      const x = bx + q * 26, pts = [];
      for (let i = 0; i <= 8; i++) pts.push([x - L / 2 + L * i / 8, by - q * 6 + Math.sin(i * 0.8 + q * 9) * 2.6]);
      pts.push([x + L / 2 + 4, by - q * 6 - 4], [x + L / 2 + 1, by - q * 6 - 7], [x + L / 2 - 3, by - q * 6 - 4]);
      part(() => curve(pts, "#ffffff", 2), "#8c9cc8", false);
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
return inst_orchestra_wind_machine_hi;
},
function(){
const daily_enamel_compost_caddy_hi = (() => {
  // ホーローの生ごみ缶　12fps・48コマ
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

  const MINT = M("0c4844 146c64 249488 44bca8 74dcc4 a8f0da d4fcee ffffff", TX.soft, 1.4);
  const IRON = M("20243a 3c4460 646e8c 98a2bc ccd4e8 ffffff", TX.brushed, 1);
  const WOOD = M("40200e 6c3c1a 9c6028 c8883e ecb46c ffdca0", TX.wood, 0.4);
  const LEAF = M("0c3c14 1c6824 34983c 5cc454 a0e880 e0ffc0", null, 0.8);

  function wall(x, y) {
    const u = (x - 82) / 46;
    let t = 0.12 + 0.82 * Math.max(0, Math.cos((u + 0.36) * 1.25));
    if (u > 0.84) t += 0.16;
    if (u > -0.62 && u < -0.5) t = 0.97;
    if (y > 138) t -= 0.12;
    return shade(MINT, t, x, y);
  }
  function pot() {
    area(34, 62, 130, 151, (x, y) => {
      const u = (x - 82) / 46;
      const w = y > 136 ? 1 - ((y - 136) / 24) ** 2 * 0.2 : 1;
      if (Math.abs(u) > w) return 0;
      const bottom = 140 + 9 * Math.sqrt(Math.max(0, 1 - u * u));
      return y <= bottom ? wall(x, y) : 0;
    });
    ring(82, 136, 45, 9, "#146c64", 1, 0.1, Math.PI - 0.1);
    ring(82, 138, 45, 9, "#d4fcee", 1, 0.25, Math.PI - 0.25);
    // 葉の飾り
    ball(82, 103, 19, 19, M("a8f0da d4fcee ffffff", null));
    ring(82, 103, 19, 19, "#249488", 1, 0, Math.PI * 2);
    part(() => {
      const p = spline([[70, 114], [68, 100], [78, 91], [96, 89], [94, 106], [84, 114], [70, 114]], 8);
      poly(p, LEAF, (u, v) => 0.92 - u * 0.3 - v * 0.4);
      curve([[68, 117], [78, 106], [90, 95]], "#e0ffc0", 1);
      for (const [a, b, c, d] of [[76, 108, 74, 99], [81, 103, 80, 95], [78, 106, 88, 108], [84, 100, 92, 101]]) line(a, b, c, d, "#1c6824", 1);
    }, "#0c3c14", false);
    // 取っ手の耳
    for (const x of [34, 130]) { ball(x, 72, 6, 7, IRON); ball(x, 72, 2.4, 2.4, "#20243a"); }
    // 欠けたホーロー
    ball(116, 128, 3, 2, "#20243a"); ring(116, 128, 4, 3, "#d4fcee", 1, 0.3, 2.8);
  }
  function rim() {
    ball(82, 63, 49, 11, MINT);
    ball(82, 62, 45, 8.6, "#0c2c2c");
  }
  function lid() {
    area(34, 30, 130, 70, (x, y) => {
      const u = (x - 82) / 47, top = 60 - 24 * Math.sqrt(Math.max(0, 1 - u * u)), bot = 58 + 9 * Math.sqrt(Math.max(0, 1 - u * u));
      if (Math.abs(u) > 1 || y < top || y > bot) return 0;
      const v = (y - 58) / 24;
      let t = 0.5 - u * 0.34 - v * 0.34;
      const h = Math.hypot((x - 60) / 15, (y - 47) / 6);
      if (h < 1) t = 1 - h * 0.14;
      return shade(MINT, t, x, y);
    });
    ring(82, 57, 46, 9.4, "#e8fff8", 2, 0.05, Math.PI - 0.05);
    ring(82, 58, 47, 10, "#146c64", 1, 0.05, Math.PI - 0.05);
    for (const [x, y] of [[82, 56], [94, 54], [70, 54], [88, 47], [76, 47], [104, 58], [60, 58]]) { ball(x, y, 3, 2, "#06201e"); ring(x, y, 3.6, 2.6, "#d4fcee", 1, 0.3, 2.8); }
    ball(82, 34, 11, 4, MINT);
    cap(82, 36, 82, 32, 5, 7, WOOD);
    ball(82, 29, 9, 5.4, WOOD);
  }
  function art(t) {
    keep("pot", pot, "#06302c");
    keep("rim", rim, "#06302c");
    const k = t % 48;
    const open = k < 18 ? Math.round(9 * Math.sin(k / 18 * Math.PI)) : k < 26 ? Math.round(3 * Math.sin((k - 18) / 8 * Math.PI)) : 0;
    if (open > 2) { ball(68, 62, 4, 3, "#f0a430"); ball(92, 63, 6, 3, LEAF); ball(80, 62, 3, 2.4, "#e85c48"); }
    keep("lid", lid, "#06302c", true, 0, -open);
    // 針金の持ち手
    const sw = Math.round(2 * wave(t, 48));
    part(() => {
      tube(spline([[34, 72], [30, 40], [46, 17], [82 + sw, 11], [118, 17], [134, 40], [130, 72]]), 2.6, 2.6, IRON);
      cap(66 + sw, 12, 98 + sw, 12, 6, 6, WOOD);
      for (const x of [68, 96]) line(x + sw, 7, x + sw, 17, "#646e8c", 2);
    }, "#14182c");
    if (k >= 4 && k < 28) {
      const y = 70 + (k - 4) * 3;
      if (y < 134) line(55, y, 55, y + 8, "#ffffff", 2);
    }
    spark(136, 100, 6 * pulse(t, 8, 13, 17, 23), "#d4fcee", "#146c64");
    spark(28, 112, 5 * pulse(t, 26, 31, 35, 41), "#d4fcee", "#146c64");
    spark(124, 36, 5 * pulse(t, 36, 40, 43, 47));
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
return daily_enamel_compost_caddy_hi;
},
function(){
const fx_golden_wheat_wind_hi = (() => {
  // 黄金の稲穂風　12fps・48コマ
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

  const GOLD = M("5c2c04 8c4c08 b8740c e0a01c fcc834 ffe668 fff6ac fffde0", null, 1);
  const EAR = M("4c2404 7c3c08 a86010 d08c1c f0b430 ffd858 fff094", TX.soft, 1);

  // 左から右へうねる帯の中心線
  function flow(x, ph, base, amp) { return base + amp * Math.sin((x - 82) * 0.055 - ph) - (x - 82) * 0.18; }
  // 平たい風の帯。筋と切れ目で流れを表す
  function ribbon(ph, t, base, amp, x0, x1, w, seed) {
    part(() => {
      for (let x = x0; x <= x1; x++) {
        const q = (x - x0) / (x1 - x0);
        const half = w * Math.pow(Math.sin(Math.PI * Math.min(1, q * 0.92 + 0.02)), 0.8) * (0.55 + 0.45 * q);
        const mid = flow(x, ph, base, amp);
        for (let y = Math.ceil(mid - half); y <= mid + half; y++) {
          const d = (y - mid) / (half || 1);
          const run = (x - t * 4 + seed * 17 + Math.floor((d + 1) * 2.5) * 23 + 960) % 48;
          if (q < 0.3 && Math.abs(d) > 0.15 && Math.abs(d) < 0.5 && run < 30) continue;
          let c = d < -0.62 ? "#fffde0" : d < -0.3 ? "#ffe668" : d < 0.12 ? "#fcc834" : d < 0.34 ? (run < 26 ? "#fff6ac" : "#fcc834") : d < 0.72 ? "#e0a01c" : "#b8740c";
          if (run > 40 && Math.abs(d) < 0.6) c = "#ffffff";
          px(x, y, c);
        }
      }
    }, "#7c4404", false);
  }
  function grain(x, y, a, s) {
    const c = Math.cos(a), sn = Math.sin(a);
    part(() => {
      ball(x, y, 7.4 * s, 3.8 * s, EAR, a);
      curve([[x - c * 5 * s, y - sn * 5 * s], [x, y], [x + c * 5 * s, y + sn * 5 * s]], "#a86010", 1);
      line(x + c * 7 * s, y + sn * 7 * s, x + c * 13 * s, y + sn * 13 * s - 1, "#e0a01c", 1);
      px(x - sn * 1.5 - c * 2, y + c * -1.5 - 1, "#fffde0");
    }, "#5c2c04", false);
  }
  function ear(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    part(() => curve([[x - c * 34, y - s * 34 + 6], [x - c * 16, y - s * 16 + 1], [x, y]], "#d08c1c", 2), "#5c2c04", false);
    for (let k = 0; k < 4; k++) {
      const bx = x + c * k * 6.5, by = y + s * k * 6.5;
      for (const side of [-1, 1]) grain(bx + Math.cos(a + side * 1.57) * 4.4, by + Math.sin(a + side * 1.57) * 4.4, a + side * 0.48, 0.82);
    }
    grain(x + c * 28, y + s * 28, a, 0.9);
    for (const d of [-0.5, 0, 0.5]) line(x + c * 28, y + s * 28, x + c * 28 + Math.cos(a + d) * 14, y + s * 28 + Math.sin(a + d) * 14, "#e0a01c", 1);
  }
  function art(t) {
    const ph = t / 48 * Math.PI * 2;
    ribbon(ph + 0.5, t, 62, 18, 30, 124, 4.6, 1);
    ribbon(ph, t, 88, 22, 13, 148, 11, 0);
    ribbon(ph - 0.5, t, 113, 19, 36, 142, 4.4, 2);
    const sw = 0.14 * Math.sin(ph);
    ear(52, 46 + Math.round(3 * Math.sin(ph)), -0.35 + sw);
    ear(92, 122 + Math.round(3 * Math.sin(ph + 2)), 0.15 - sw);
    // 風に乗って流れる穂粒
    for (let i = 0; i < 7; i++) {
      const q = ((t / 48 + i / 7) % 1);
      const x = 18 + q * 126;
      const y = flow(x, ph, [62, 118, 74, 108, 56, 124, 96][i], 14) + 3 * Math.sin(ph * 2 + i);
      const s = Math.min(1, Math.sin(q * Math.PI) * 2.2);
      if (s > 0.35) grain(x, y, q * Math.PI * 4 + i, s * 0.9);
    }
    for (let i = 0; i < 16; i++) {
      const q = (t / 48 + hash(i, 61)) % 1, x = 16 + q * 130;
      const y = flow(x, ph, 62 + hash(63, i) * 62, 12);
      if (i % 2) rect(x, y, 2, 2, "#e0a01c"); else { px(x, y, "#b8740c"); px(x + 1, y, "#fcc834"); }
    }
    spark(132, 40, 9 * pulse(t, 2, 9, 14, 21));
    spark(36, 122, 8 * pulse(t, 16, 23, 27, 34));
    spark(100, 46, 6 * pulse(t, 28, 33, 37, 43));
    spark(138, 108, 5 * pulse(t, 36, 40, 43, 47));
    spark(24, 76, 4 * pulse(t, 8, 12, 16, 22));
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
return fx_golden_wheat_wind_hi;
}
]);
