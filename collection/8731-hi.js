window.pixelBatch("8731-hi",[
function(){
const gui_magic_scroll_slot_hi = (() => {
  // 巻物を装備して構える紫枠の呪文スロットUI　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const GOLD = M("4a2408 7a420c ab6c14 d89c22 f5c93e ffe87a fff8c8", "soft", 1.3);
  const VOID = M("10082a 1c0f42 2c1860 40227e 5a329e", "soft");
  const PARCH = M("7a4a28 a87444 cfa066 e9c890 fae4b8 fff5da", "paper", 0.3);
  const BAND = M("0c2a6a 164aa4 2470d0 45a0ee 8ad2ff", "weave", 0.6);
  const GEM = M("4a0a2a 8a1038 cc2448 f4566a ffa4a8", "flat", 1.5);

  function frame() {
    poly([[22, 14], [142, 14], [150, 22], [150, 142], [142, 150], [22, 150], [14, 142], [14, 22]], GOLD, 0.56, 0.62, 0.7, 0.7, 0.3);
    poly([[24, 22], [140, 22], [142, 24], [142, 140], [140, 142], [24, 142], [22, 140], [22, 24]], GOLD, 0.34, -0.5, 0.7, 0.7, 0);
    for (let x = 36; x <= 128; x += 10) for (const y of [18, 146]) { ell(x, y, 2, 2, GOLD); px(x - 1, y - 1, "#fff8c8"); }
    for (let y = 36; y <= 128; y += 10) for (const x of [18, 146]) { ell(x, y, 2, 2, GOLD); px(x - 1, y - 1, "#fff8c8"); }
    area(27, 27, 137, 137, VOID, (x, y) => {
      const d = Math.hypot(x - 82, y - 82) / 74;
      return 0.86 - d * 1.02 - (x < 31 || y < 31 ? 0.3 : 0);
    });
    curve([[27, 137], [27, 27], [137, 27]], "#0a0420", 1);
    path([[28, 137], [137, 137], [137, 28]], "#8a5ac8");
    for (let i = 0; i < 46; i++) {
      const x = 31 + hash(i, 1) * 102, y = 31 + hash(2, i) * 102;
      if (Math.hypot(x - 82, y - 82) < 30) continue;
      px(x, y, i % 3 ? "#8a6ad8" : "#e8d8ff");
    }
    // 四隅の飾り金具
    for (const [x, y, sx, sy] of [[18, 18, 1, 1], [146, 18, -1, 1], [18, 146, 1, -1], [146, 146, -1, -1]]) {
      part(() => {
        poly([[x - 6 * sx, y - 6 * sy], [x + 18 * sx, y - 6 * sy], [x + 12 * sx, y + 4 * sy], [x + 4 * sx, y + 4 * sy], [x + 4 * sx, y + 12 * sy], [x - 6 * sx, y + 18 * sy]], GOLD, 0.66, 0.5);
        ell(x + 2 * sx, y + 2 * sy, 4.6, 4.6, GEM);
        px(x + 2 * sx - 2, y + 2 * sy - 2, "#ffffff");
      });
    }
  }

  function scroll() {
    const rod = (x0, y0, x1, y1) => tube([[x0, y0], [x1, y1]], 4, 4, M("2a100c 582414 8a3c1c b8602c e08c48", "wood"));
    part(() => { rod(42, 93, 57, 79); rod(71, 122, 57, 79); }, null, 0, 0);
    part(() => {
      tube([[55, 81], [71, 123]], 1, 1, GOLD);
    });
    part(() => {
      // 紙の胴
      area(40, 30, 126, 126, PARCH, (x, y) => {
        const u = ((x - 82) - (y - 82)) * 0.7071, v = ((x - 82) + (y - 82)) * 0.7071;
        if (Math.abs(u) > 36 || Math.abs(v) > 17) return null;
        const c = Math.sqrt(1 - Math.pow(v / 18.5, 2));
        return 0.16 + c * 0.6 - v / 17 * 0.24 + (Math.abs(v - 9) < 0.8 ? -0.2 : 0);
      });
    });
    // 両端の巻き口と軸頭
    for (const [cx, cy, s] of [[107.5, 56.5, 1], [56.5, 107.5, -1]]) {
      part(() => {
        ell(cx, cy, 8, 18, PARCH, Math.PI / 4 * -1 + Math.PI / 2 * 1 + Math.PI / 2);
        ell(cx + s, cy - s, 5, 12, M("7a4a28 a87444 cfa066", "soft"), -Math.PI / 4 + Math.PI);
        ell(cx + s * 2, cy - s * 2, 3, 6, "#6a3a22", -Math.PI / 4);
      });
      part(() => {
        tube([[cx + s * 3, cy - s * 3], [cx + s * 12, cy - s * 12]], 4, 4, GOLD);
        ell(cx + s * 14, cy - s * 14, 6, 6, GOLD);
        px(cx + s * 14 - 2, cy - s * 14 - 2, "#ffffff");
      });
    }
    part(() => {
      poly([[65, 75], [75, 65], [99, 89], [89, 99]], BAND, 0.55, 0.6);
      line(68, 73, 91, 96, "#f5c93e", 2);
      line(73, 68, 96, 91, "#f5c93e", 2);
    });
    part(() => {
      tube([[86, 92], [82, 104], [88, 114]], 2.4, 1.4, BAND);
      tube([[92, 88], [102, 98], [100, 112]], 2.4, 1.4, BAND);
      ell(88, 116, 2.6, 3.4, GOLD); ell(100, 114, 2.6, 3.4, GOLD);
    });
    part(() => {
      ell(82, 82, 10.5, 10.5, GOLD);
      ell(82, 82, 7, 7, GEM);
      rect(78, 77, 3, 3, "#ffffff");
      px(86, 86, "#ffa4a8");
    });
  }

  // 枠を周回する紫の魔力光
  function perimeter(s) {
    const L = 120;
    s = ((s % (L * 4)) + L * 4) % (L * 4);
    if (s < L) return [22 + s, 18];
    if (s < L * 2) return [146, 22 + s - L];
    if (s < L * 3) return [142 - (s - L * 2), 146];
    return [18, 142 - (s - L * 3)];
  }

  function scene(f) {
    part(frame, "frame", 0, 0, "#2a1208");
    const bob = Math.round(wave(f, 24) * 2);
    // 中央の魔法円
    for (let i = 0; i < 36; i++) {
      const a = i * TAU / 36 + f * TAU / 144;
      const r = 45 + (i % 3 === 0 ? 3 : 0);
      rect(82 + Math.cos(a) * r, 82 + Math.sin(a) * r, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? "#c89cff" : "#6e48b8");
    }
    part(scroll, "scroll", 0, bob);
    for (const head of [f * 10, f * 10 + 240]) {
      for (let k = 46; k >= 0; k -= 2) {
        const [x, y] = perimeter(head - k);
        const r = k < 4 ? 4 : k < 16 ? 3 : k < 30 ? 2 : 1;
        ell(x, y, r, r, k < 4 ? "#ffffff" : k < 16 ? "#e8c4ff" : k < 30 ? "#b474f4" : "#8444cc");
      }
      const [x, y] = perimeter(head);
      star(x, y, 8, "#d09cff", "#5a2a9a");
    }
    twinkle(f, 3, 106, 108, 8, "#d09cff");
    twinkle(f, 19, 52, 56, 7, "#9fd0ff");
    twinkle(f, 33, 116, 46, 6, "#d09cff");
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48;
      rect(42 + i * 16 + Math.sin(t * TAU + i) * 3, 132 - t * 84, t < 0.7 ? 2 : 1, t < 0.7 ? 2 : 1, i % 2 ? "#e8c4ff" : "#a8e0ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_magic_scroll_slot_hi;
},
function(){
const veh_kayak_sail_trimaran_hi = (() => {
  // 左右に細い浮き胴と三角帆が付く三胴カヤック　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const HULL = M("8a3f08 bd6a0a e79c10 ffc61c ffe04a fff39a", "soft", 1);
  const FLOAT = M("5c6c94 8797bc b9c6e0 e2eaf6 fbfdff ffffff", "soft", 0.8);
  const SAILR = M("6c0f26 a31a32 d42c3a f2524a ff8a72", "weave");
  const SAILW = M("8f9abc bcc6dd e2e8f4 f8faff ffffff", "weave");
  const ALU = M("2a3150 4c587c 7f8cac b4c0d8 eef3fb", "brush", 1);
  const SEA = M("0b2f60 104c88 1a72ac 309cc6 66c8da b8ecee", "soft");

  function sails(f) {
    const belly = 14 + wave(f, 24) * 4;
    const panel = (p0, p1, p2, bulge, bands) => {
      // p0=上端 p1=下前 p2=下後。後縁がふくらむ
      const edge = [], n = 24;
      for (let i = 0; i <= n; i++) {
        const u = i / n, k = Math.sin(u * Math.PI);
        edge.push([p0[0] + (p2[0] - p0[0]) * u - k * bulge, p0[1] + (p2[1] - p0[1]) * u + k * 2]);
      }
      const shape = [p0, p1].concat(edge.slice().reverse());
      const [a, b, c, d] = bounds(shape);
      for (let y = b; y <= d; y++) {
        for (let x = a; x <= c; x++) {
          if (!inside(shape, x + 0.01, y + 0.01)) continue;
          const lead = p0[0] + (p1[0] - p0[0]) * Math.max(0, Math.min(1, (y - p0[1]) / (p1[1] - p0[1])));
          const u = Math.max(0, Math.min(1, (lead - x) / Math.max(8, lead - a) * (bulge < 0 ? -1 : 1)));
          const sag = y + Math.sin(u * Math.PI) * 5;
          const red = Math.floor((sag - b) / bands) % 2 === 0;
          const t = 0.34 + Math.sin(u * Math.PI * 0.95 + 0.25) * 0.46 - (y - b) / (d - b) * 0.14;
          put(x, y, shade(red ? SAILR : SAILW, t, x, y));
        }
      }
      curve([p0, [(p0[0] + p2[0]) / 2 - bulge * 0.62, (p0[1] + p2[1]) / 2], p2], "#ffd8c8", 1);
    };
    part(() => panel([87, 20], [87, 92], [35, 93], belly, 14));
    part(() => panel([92, 34], [128, 98], [94, 94], -belly * 0.45, 12));
  }

  function hulls() {
    // 奥の浮き胴
    part(() => tube([[44, 106], [80, 103], [118, 104], [134, 101]], 4.6, 2, FLOAT));
  }

  function scene(f) {
    const dy = Math.round(wave(f, 24) * 1.6);
    part(() => {
      area(12, 112, 152, 152, SEA, (x, y) => {
        const top = 121 + Math.sin(x * 0.09 + f * TAU / 24) * 2.4;
        const depth = 151 - Math.pow(Math.abs(x - 82) / 72, 6) * 24;
        if (y < top || y > depth) return null;
        const r = Math.sin(x * 0.17 + y * 0.55 - f * TAU / 12) + Math.sin(x * 0.06 - y * 0.3 + f * TAU / 24);
        return 0.66 - (y - top) / 52 + (r > 1.25 ? 0.3 : r < -1.35 ? -0.16 : 0);
      });
    }, "sea" + f % 24);
    part(hulls, "back", 0, dy);
    part(() => sails(f % 24), "sail" + f % 24, 0, dy);
    // マストと帆桁
    part(() => {
      tube([[90, 14], [90, 108]], 2.2, 2.6, ALU);
      tube([[35, 95], [90, 94]], 1.8, 1.8, ALU);
      ell(90, 13, 3, 3, M("8a4a08 d8900c ffd23a fff6b0", "flat"));
    }, "mast", 0, dy);
    part(() => {
      const w = Math.round(wave(f, 12) * 2);
      poly([[92, 13], [112, 17 + w], [104, 19 + w / 2], [111, 25 + w], [92, 23]], SAILR, 0.62, 0.4);
    }, null, 0, dy);
    // 漕ぎ手
    part(() => {
      poly([[52, 96], [66, 95], [70, 114], [50, 115]], M("0f3b3a 17645a 24927a 48c09a", "weave"), 0.56, 0.6);
      poly([[54, 100], [65, 99], [66, 112], [53, 113]], M("8a2408 cc4a0c f87a18 ffac48", "soft"), 0.62, 0.6);
      line(59, 100, 60, 112, "#7a2008");
      ell(60, 86, 8.4, 9, M("8a4630 c87a54 eeaa80 ffd2a8", "soft"));
      poly([[50, 84], [53, 77], [61, 74], [69, 78], [70, 84], [60, 82]], FLOAT, 0.66, 0.5);
      rect(63, 85, 2, 3, "#251728"); line(64, 91, 67, 90, "#8a3a30");
      tube([[62, 101], [72, 108], [80, 105]], 3.4, 2.6, M("8a4630 c87a54 eeaa80 ffd2a8", "soft"));
    }, "crew", 0, dy);
    // 主船体
    part(() => {
      poly([[16, 107], [40, 111], [104, 111], [134, 106], [153, 103], [140, 119], [120, 127], [48, 128], [28, 121]], HULL, 0.6, 0.9, 0.1, 1, 0.2);
      curve([[18, 109], [42, 114], [104, 114], [150, 105]], "#fff7b8", 2);
      curve([[26, 119], [50, 122], [112, 122], [139, 117]], "#b05c06", 1);
      curve([[30, 122], [52, 125], [112, 125], [134, 121]], "#e0242e", 2);
      ell(61, 112, 14, 3, "#3a2410");
      curve([[47, 112], [61, 115], [75, 112]], "#ffe86a", 2);
      for (const x of [86, 116]) { ell(x, 112, 6, 2.2, "#c4760a"); ell(x, 111, 4, 1.2, "#ffd830"); }
    }, "hull", 0, dy);
    // 腕木と手前の浮き胴
    part(() => {
      tube([[50, 116], [44, 131]], 2.8, 2.8, ALU);
      tube([[108, 116], [116, 131]], 2.8, 2.8, ALU);
    }, "aka", 0, dy);
    part(() => {
      tube([[26, 132], [42, 134], [104, 134], [132, 131], [145, 128]], 5.6, 2, FLOAT);
      curve([[30, 136], [60, 138], [110, 137], [136, 131]], "#d42c3a", 2);
      rect(40, 129, 10, 3, "#4c587c"); rect(112, 129, 10, 3, "#4c587c");
    }, "ama", 0, dy);
    // 船首の波紋と航跡
    part(() => {
      for (let i = 0; i < 3; i++) {
        const t = ((f + i * 8) % 24) / 24, r = 5 + t * 14;
        curve([[145 - r * 0.9, 134 - r * 0.2], [145 + r * 0.28, 134 + r * 0.25], [145 - r * 0.7, 134 + r * 0.95]], t < 0.6 ? "#f2feff" : "#9ee0ea", t < 0.4 ? 2 : 1);
      }
      for (let i = 0; i < 12; i++) {
        const x = 26 + ((i * 11 - f * 33 / 12) % 110 + 110) % 110;
        ell(x, 141 + Math.sin(x * 0.2) * 1.6, 3.4, 1.2, i % 2 ? "#e8fcff" : "#a8e4ee");
      }
    }, "wake" + f % 24, 0, 0, "");
    for (let i = 0; i < 5; i++) {
      const t = ((f + i * 5) % 12) / 12;
      ell(143 + t * 9, 128 - Math.sin(t * Math.PI) * (7 + i * 2), t < 0.5 ? 1.4 : 0.8, t < 0.5 ? 1.4 : 0.8, "#eafcff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_kayak_sail_trimaran_hi;
},
function(){
const med_ophthalmic_prism_bar_hi = (() => {
  // 斜視を測る階段状の透明プリズム棒　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const FACE = M("3f7ca8 62a6c8 8cc8de b8e4ee def6fa ffffff", "flat", 1);
  const SIDE = M("17385e 265a86 3f7fa8 5ca0c4 8cc4da", "flat");
  const TOP = M("78b4d0 a6d8e8 d0f0f6 f0fcff ffffff", "flat");
  const HANDLE = M("4c5578 7e88aa b4bcd4 dfe4f0 ffffff", "soft", 1);

  function bar() {
    for (let i = 7; i >= 0; i--) {
      const x = 32 + i * 13, bot = 138 - i * 4.4, h = 24 + i * 9.5, top = bot - h, th = 4 + i * 1.25;
      part(() => {
        // 右の厚み面
        poly([[x + 13, top + 4], [x + 13 + th, top - th * 0.55], [x + 13 + th, bot - th * 0.55 - 4], [x + 13, bot - 4]], SIDE, 0.55, 0.6, 0, 1, 0);
        poly([[x, top + 8], [x + 13, top + 4], [x + 13, bot - 4], [x, bot]], FACE, 0.56, 0.5, 0.5, 0.8, 0.16);
        poly([[x, top + 8], [x + th, top + 8 - th * 0.8], [x + 13 + th, top - th * 0.55], [x + 13, top + 4]], TOP, 0.7, 0.3, 1, 0, 0);
        line(x + 1, top + 10, x + 1, bot - 2, "#ffffff");
        line(x + 4, top + 16, x + 4, bot - h * 0.4, "#eefcff");
        line(x + 7, top + 12, x + 7, top + 22, "#eefcff");
        line(x + 10, bot - 14, x + 10, bot - 7, "#d8f4fa");
        line(x, top + 8, x + 13, top + 4, "#ffffff");
        line(x + 12, top + 6, x + 12, bot - 5, "#3f7ca8");
      }, null, 0, 0, "#163458");
    }
  }

  function scene(f) {
    part(() => {
      part(() => {
        tube([[19, 139], [32, 133]], 6, 6, HANDLE);
        tube([[19, 139], [17, 149]], 4.6, 3.6, HANDLE);
        ell(17, 147, 1.8, 1.8, "#4c5578");
        line(21, 135, 30, 131, "#ffffff");
      });
      bar();
      part(() => {
        poly([[28, 137], [141, 101], [146, 105], [31, 144]], HANDLE, 0.66, 0.6);
        for (let i = 0; i < 8; i++) { const x = 38 + i * 13, y = 138 - i * 4.4; ell(x, y, 2, 2, "#2c4a74"); px(x - 1, y - 1, "#bfe8ff"); }
      });
    }, "bar", 0, 0, "");
    // 虹色の光線。各プリズムで少しずつ屈折する
    const colors = ["#ff4d6d", "#ff9a2e", "#ffe640", "#4ee06a", "#3cc4ff", "#8a6cff"];
    const beamY = x => {
      let y = 122 - (x - 12) * 0.56;
      for (let i = 0; i < 8; i++) if (x > 32 + i * 13 + 6) y += 1.3;
      return y;
    };
    for (let x = 16; x <= 149; x++) {
      const spread = 0.35 + Math.max(0, x - 24) / 130 * 1.35;
      const y0 = beamY(x) - spread * 4;
      const lead = ((x - f * 7) % 56 + 56) % 56;
      for (let k = 0; k < 6; k++) {
        const y = Math.round(y0 + k * spread * 1.55);
        const c = x < 31 ? "#fffef0" : colors[k];
        const h = x < 31 ? 1 : Math.ceil(spread * 1.3);
        for (let j = 0; j < h; j++) {
          const yy = y + j;
          if (lead < 7) put(x, yy, mix(hex(c), hex("#ffffff"), 0.7));
          else if (fb[yy * N + x] && (x + yy) % 3 === 0) put(x, yy, mix(hex(c), hex("#ffffff"), 0.4));
          else put(x, yy, hex(c));
        }
      }
    }
    twinkle(f, 0, 45, 104, 7, "#aee4ff");
    twinkle(f, 12, 87, 76, 8, "#aee4ff");
    twinkle(f, 24, 129, 40, 9, "#aee4ff");
    twinkle(f, 36, 116, 104, 6, "#aee4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_ophthalmic_prism_bar_hi;
},
function(){
const body_bird_hollow_bone_hi = (() => {
  // 格子柱が組まれた鳥の軽い中空骨　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const BONE = M("5c3f34 8a6650 b7936c dbc096 f0ddb8 fbf0d6 fffcf0", "grain", 0.8);
  const CUT = M("a8805c cda878 e8cc9c f8e6c0 fff6de", "grain");
  const CAV = M("1e0d18 341824 4e2830 6c3c38 8e5844", "stone");
  const STRUT = M("8a6248 b8906a dcbc8e f2dcb0 fff4d8", "soft", 0.8);

  // 骨の軸座標（u=長さ方向, v=太さ方向）
  const AX = 0.7071;
  const at = (u, v) => [82 + u * AX + v * AX, 82 - u * AX + v * AX];
  const halfW = u => {
    const a = Math.abs(u);
    return 15.5 + Math.pow(Math.max(0, (a - 30) / 34), 2) * 11 + Math.sin(u * 0.05) * 0.8;
  };
  function isBone(u, v) {
    if (Math.abs(u) <= 58 && Math.abs(v) <= halfW(u)) return true;
    for (const [cu, cv, r] of [[-61, -10, 14], [-60, 12, 13], [60, -11, 12.5], [62, 9, 14.5]]) {
      if ((u - cu) * (u - cu) + (v - cv) * (v - cv) <= r * r) return true;
    }
    return false;
  }

  function bone() {
    area(8, 8, 156, 156, BONE, (x, y) => {
      const u = (x - y) * AX, v = (x + y - 164) * AX;
      if (!isBone(u, v)) return null;
      let t = 0.66 - v / halfW(u) * 0.36;
      for (const [cu, cv, r] of [[-61, -10, 14], [-60, 12, 13], [60, -11, 12.5], [62, 9, 14.5]]) {
        const d = Math.hypot(u - cu, v - cv) / r;
        if (d < 1) { t = 0.34 - (u - cu) / r * 0.18 - (v - cv) / r * 0.3 + Math.sqrt(1 - d * d) * 0.34; break; }
      }
      if (!isBone(u - 1.6, v - 1.6)) t += 0.14;
      else if (!isBone(u + 1.8, v + 1.8)) t -= 0.2;
      if (Math.abs(u) > 50 && hash(x, y) > 0.9) t -= 0.2;
      return t;
    });
    // 切り開いた断面
    const cutW = u => (halfW(u) - 4.2) * Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(u / 44, 6))));
    area(30, 30, 134, 134, CUT, (x, y) => {
      const u = (x - y) * AX, v = (x + y - 164) * AX;
      if (Math.abs(u) > 44 || Math.abs(v) > cutW(u) + 1.2) return null;
      return v < 0 ? 0.5 : 0.82;
    });
    area(30, 30, 134, 134, CAV, (x, y) => {
      const u = (x - y) * AX, v = (x + y - 164) * AX;
      const w = cutW(u) - 2.6;
      if (Math.abs(u) > 42 || Math.abs(v) > w) return null;
      return 0.24 + (v + w) / (2 * w) * 0.55 - (v < -w + 3 ? 0.2 : 0);
    });
    // 網目状の骨梁（奥は暗く、手前は明るい）
    const strut = (u0, v0, u1, v1, r, m) => tube([at(u0, v0), at(u1, v1)], r, r, m);
    const DIM = M("4e2c28 6e4638 8e634a ad825f", "flat");
    for (let i = 0; i < 9; i++) {
      const u = -38 + i * 9;
      strut(u, -10, u + 12 > 40 ? 40 : u + 12, 10, 0.9, DIM);
      strut(u + 7, -10, u - 3 < -40 ? -40 : u - 3, 10, 0.7, DIM);
    }
    const nodes = [];
    for (let i = 0; i <= 8; i++) nodes.push([-38 + i * 9.5 + (hash(i, 1) - 0.5) * 3, (i % 2 ? 1 : -1) * (cutW(-38 + i * 9.5) - 2.6)]);
    for (let i = 0; i < 8; i++) {
      strut(nodes[i][0], nodes[i][1], nodes[i + 1][0], nodes[i + 1][1], 1.9, STRUT);
      const mu = (nodes[i][0] + nodes[i + 1][0]) / 2, mv = (nodes[i][1] + nodes[i + 1][1]) / 2;
      strut(mu, mv, mu + (i % 2 ? 3 : -2), (i % 2 ? -1 : 1) * (cutW(mu) - 3), 1.1, STRUT);
    }
    for (const [u, v] of nodes) { const p = at(u, v); ell(p[0], p[1], 3, 3, STRUT); }
    for (const u of [-28, -9, 10, 29]) { const p = at(u + (hash(u, 2) - 0.5) * 4, (hash(u, 3) - 0.5) * 6); ell(p[0], p[1], 2.4, 2.4, STRUT); }
    // 端の節のくびれと栄養孔
    curve([at(-50, -16), at(-46, -2), at(-52, 14)], "#8a6650", 1);
    curve([at(52, -16), at(48, -1), at(54, 13)], "#8a6650", 1);
    for (const [u, v] of [[-54, 5], [55, -3]]) { const p = at(u, v); ell(p[0], p[1], 1.6, 1.2, "#5c3f34"); }
    path([at(-44, -16), at(-20, -14.4), at(8, -14), at(30, -14.6)], "#fffcf0", 1);
  }

  function scene(f) {
    part(bone, "bone", 0, 0, "#2c1620");
    sheen("bone", -40 + (f / 48) * 330, 22, 0.75, 1);
    twinkle(f, 4, 44, 108, 6, "#ffe9a8");
    twinkle(f, 22, 92, 56, 7, "#ffe9a8");
    twinkle(f, 36, 136, 38, 7, "#ffe9a8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_bird_hollow_bone_hi;
},
function(){
const play_alquerque_board_hi = (() => {
  // 斜め線と格子が並ぶ古盤アルケルク　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const SKIN = M("9a6c38 c2965a ddb87a eed29a f9e6ba", "paper");
  const EDGE = M("32160c 57280f 7c3e16 a45a22 c87e38", "wood");
  const WHITE = M("7c6a78 ab9aa0 d8cbc4 f2e9dc fffaf0 ffffff", "wood", 1);
  const BLACK = M("0e0a14 1c1622 2e2634 483c4c 6e5e70", "wood", 1.2);

  // 盤上の交点（奥ほど少し狭い）
  function spot(i, j) {
    const v = j / 4, w = 104 + v * 18;
    return [82 + (i / 4 - 0.5) * w, 34 + v * 92 + v * v * 4];
  }
  function board() {
    part(() => {
      poly([[21, 22], [143, 22], [153, 138], [11, 138]], EDGE, 0.62, 0.45);
      poly([[11, 138], [153, 138], [151, 151], [13, 151]], EDGE, 0.26, 0.2, 0, 1, 0);
      line(12, 138, 152, 138, "#e29a4c");
      poly([[26, 26], [138, 26], [147, 134], [17, 134]], SKIN, 0.62, 0.34);
      curve([[30, 29], [134, 29]], "#8a5a2c", 1);
      for (let i = 0; i < 70; i++) px(30 + hash(i, 21) * 104, 30 + hash(22, i) * 100, "#b8884c");
      for (const [x, y] of [[21.5, 30], [142.5, 30], [14.5, 143], [149.5, 143]]) { ell(x, y, 2.6, 2.6, M("8a5a14 c8902c e8c050 fff0a0", "flat", 1)); }
    });
    const ink = "#5a2e1a";
    const seg = (a, b) => { const p = spot(a[0], a[1]), q = spot(b[0], b[1]); line(p[0], p[1], q[0], q[1], ink); line(p[0] + 1, p[1], q[0] + 1, q[1], ink); };
    for (let k = 0; k <= 4; k++) { seg([0, k], [4, k]); seg([k, 0], [k, 4]); }
    seg([0, 0], [4, 4]); seg([4, 0], [0, 4]); seg([2, 0], [4, 2]); seg([4, 2], [2, 4]); seg([2, 4], [0, 2]); seg([0, 2], [2, 0]);
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) { const p = spot(i, j); ell(p[0], p[1] + 0.5, 2, 1.6, ink); }
  }
  function piece(x, y, m, key, lift) {
    part(() => {
      ell(x, y + 3, 9, 6.6, m);
      rect(x - 9, y - 1, 19, 4, m.r[2]);
      ell(x, y - 1, 9, 6.6, m);
      curve([[x - 5, y - 1], [x, y + 2], [x + 5, y - 1]], m.r[2], 1);
      curve([[x - 4.5, y - 2.5], [x, y - 4.5], [x + 4.5, y - 2.5]], m.r[m.r.length - 3], 1);
      rect(x - 4, y - 4, 2, 2, m === BLACK ? "#b8a8c0" : "#ffffff");
    }, key, 0, -(lift || 0), "#170c18");
  }

  function scene(f) {
    part(board, "board", 0, 0, "");
    // 白が黒を飛び越えて取り、ひと息おいて元へ戻る
    const go = Math.max(0, Math.min(1, (f - 8) / 14)), back = Math.max(0, Math.min(1, (f - 36) / 10));
    const k = go - back;
    const from = spot(3, 3), to = spot(1, 1);
    const wx = Math.round(from[0] + (to[0] - from[0]) * k), wy = Math.round(from[1] + (to[1] - from[1]) * k);
    const lift = Math.round(Math.sin((back > 0 ? back : go) * Math.PI) * 20);
    const taken = f >= 22 && f < 40;
    for (let j = 0; j <= 4; j++) {
      for (let i = 0; i <= 4; i++) {
        const p = spot(i, j), x = Math.round(p[0]), y = Math.round(p[1]) - 1;
        if (i === 2 && j === 2) { if (!taken) piece(x, y, BLACK, "c"); continue; }
        if ((i === 1 && j === 1) || (i === 3 && j === 3)) continue;
        const black = j < 2 || (j === 2 && i < 2);
        piece(x, y, black ? BLACK : WHITE, "p" + i + j);
      }
    }
    if (lift > 0) part(() => ell(wx + 2, wy + 4, 9 - lift / 7, 5 - lift / 10, "#8a5e34"), null, 0, 0, "");
    piece(wx, wy - 1, WHITE, null, lift);
    if (f >= 22 && f < 32) {
      const c = spot(2, 2), t = f - 22;
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.4, r = 8 + t * 2.6;
        part(() => ell(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.75, 3 - t * 0.25, 3 - t * 0.25, i % 2 ? BLACK.r[5] : "#fff0a0"), null, 0, 0, "#3a2030");
      }
    }
    if (f >= 40 && f < 46) { const c = spot(2, 2); star(c[0], c[1] - 2, 11 - (f - 40) * 1.6, "#ffd94a"); }
    twinkle(f, 22, to[0] + 6, to[1] - 8, 8, "#ffd94a");
    twinkle(f, 2, from[0] + 5, from[1] - 6, 5, "#ffd94a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_alquerque_board_hi;
},
function(){
const appl_electric_bath_heater_bar_hi = (() => {
  // 浴槽の水を温め直す投げ込み湯沸かし棒　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const GRIP = M("66729a 929fc2 c0cae2 e6ecf8 ffffff", "soft", 1);
  const CHROME = M("1f2845 3a4872 66769e 9cadcc d0dcee ffffff", "brush", 1.4);
  const CORD = M("14121e 262334 3c3850 5a5672", "soft", 0.8);
  const HEAT = M("8a1c08 cc3a08 f8660c ff9a1c ffd050 fff4b0", "flat");
  const LAMP = M("4a0410 90081c e01828 ff5050 ffb0a0", "flat", 2);

  function cordAll() {
    part(() => tube([[84, 24], [82, 13], [66, 10], [46, 18], [34, 36], [34, 60], [40, 80], [34, 100], [26, 106]], 3.6, 3.6, CORD));
    part(() => {
      tube([[27, 106], [23, 116]], 7, 6.4, CORD);
      tube([[20, 122], [18, 130]], 1.8, 1.8, CHROME);
      tube([[27, 124], [25, 132]], 1.8, 1.8, CHROME);
      ell(23, 119, 8, 4, CORD, 0.45);
    });
  }
  const XS = 86;
  function cageBack() {
    part(() => {
      for (const x of [XS - 12, XS, XS + 12]) tube([[x, 78], [x, 136]], 1.8, 1.8, M("1f2845 3a4872 56648c 7c8aae", "flat"));
      tube([[XS - 18, 106], [XS - 9, 102], [XS + 9, 102], [XS + 18, 106]], 1.6, 1.6, M("1f2845 3a4872 56648c", "flat"));
    });
  }
  function cageFront() {
    part(() => {
      for (const x of [XS - 19, XS - 7, XS + 7, XS + 19]) {
        tube([[x * 0.6 + XS * 0.4, 70], [x, 80], [x, 132], [x * 0.7 + XS * 0.3, 142]], 2.4, 2.4, CHROME);
      }
    });
    for (const y of [82, 108, 132]) {
      part(() => {
        tube([[XS - 21, y - 2], [XS - 12, y + 2.4], [XS, y + 4], [XS + 12, y + 2.4], [XS + 21, y - 2]], 2.6, 2.6, CHROME);
      });
    }
    part(() => {
      poly([[XS - 15, 139], [XS + 15, 139], [XS + 11, 149], [XS - 11, 149]], CHROME, 0.54, 0.8, 1, 0.2);
      ell(XS, 140, 15, 3.6, CHROME);
    });
  }
  function head() {
    part(() => {
      poly([[XS - 9, 17], [XS + 9, 17], [XS + 11, 28], [XS - 11, 28]], CORD, 0.6, 0.6, 1, 0.3);
      for (let y = 20; y <= 26; y += 3) line(XS - 10, y, XS + 10, y, "#14121e");
    });
    part(() => {
      area(XS - 18, 26, XS + 18, 66, GRIP, (x, y) => {
        const v = y - 26, w = v < 8 ? 11 + Math.sqrt(v / 8) * 6 : v > 34 ? 17 - (v - 34) * 0.6 : 17 - Math.sin((v - 8) / 26 * Math.PI) * 2.4;
        const u = (x - XS) / w;
        if (Math.abs(u) > 1) return null;
        return 0.34 + Math.sqrt(1 - u * u) * 0.34 - u * 0.34 + (v < 3 ? 0.2 : 0);
      });
      for (let y = 48; y <= 58; y += 4) { curve([[XS - 13, y], [XS, y + 2], [XS + 13, y]], "#929fc2", 1); curve([[XS - 13, y + 1], [XS, y + 3], [XS + 13, y + 1]], "#ffffff", 1); }
      line(XS - 11, 31, XS - 12, 44, "#ffffff", 2);
    });
    part(() => {
      poly([[XS - 19, 64], [XS + 19, 64], [XS + 17, 74], [XS - 17, 74]], CHROME, 0.56, 0.8, 1, 0.2);
      for (const x of [XS - 11, XS, XS + 11]) ell(x, 69, 1.6, 1.6, "#1f2845");
    });
  }

  function scene(f) {
    part(cordAll, "cord", 0, 0, "");
    part(cageBack, "back", 0, 0, "");
    // 発熱棒
    const glow = 0.5 + wave(f, 24) * 0.14;
    part(() => {
      tube([[XS - 5, 74], [XS - 5, 126], [XS, 133], [XS + 5, 126], [XS + 5, 74]], 3.4, 3.4, HEAT);
      for (let y = 80; y <= 124; y += 5) {
        const c = ((y - f * 5 / 4) % 15 + 15) % 15 < 5 ? "#fff4b0" : "#cc3a08";
        line(XS - 8, y + 2, XS - 2, y - 1, c); line(XS + 2, y + 2, XS + 8, y - 1, c);
      }
      line(XS - 6, 78, XS - 6, 122, glow > 0.5 ? "#ffd050" : "#ff9a1c");
    }, "element" + f % 24, 0, 0, "#7a1808");
    part(cageFront, "cage", 0, 0, "");
    part(head, "head", 0, 0, "");
    // 赤い電源灯
    const on = f % 24 < 16;
    part(() => {
      ell(XS, 40, 7, 7, CHROME);
      ell(XS, 40, 5, 5, on ? LAMP : M("2a040a 50060f 80101c a83038", "flat", 1));
      rect(XS - 3, 37, 2, 2, "#ffffff");
    });
    if (on) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.52; line(XS + Math.cos(a) * 10, 40 + Math.sin(a) * 10, XS + Math.cos(a) * 12.5, 40 + Math.sin(a) * 12.5, "#ff5050"); }
    // 昇る温気泡
    for (let i = 0; i < 22; i++) {
      const t = ((f + i * 48 / 22 * 7) % 48) / 48, side = i % 2 ? 1 : -1;
      const x = XS + side * (22 + hash(i, 1) * 20 + t * 8) + Math.sin(t * TAU * 2 + i) * 3;
      const y = 146 - t * (70 + hash(1, i) * 55);
      const r = t > 0.9 ? 1 : 1.6 + hash(i, 5) * 3.6 * Math.min(1, t * 3);
      part(() => {
        ell(x, y, r, r, "#bfe8ff");
        if (r > 2.4) { ell(x, y, r - 1.4, r - 1.4, "#f2fcff"); ell(x + 0.8, y + 0.8, r - 2.4, r - 2.4, "#8ccdf0"); px(x - r * 0.45, y - r * 0.45, "#ffffff"); }
      }, null, 0, 0, "#2f78b8");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return appl_electric_bath_heater_bar_hi;
},
function(){
const stat_arch_lever_binder_hi = (() => {
  // 金属のアーチ金具が開く厚手レバーファイル　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const COVER = M("07231c 0c382a 12503a 1c6c4c 2e8c62 58b488", "leather", 0.4);
  const SPINE = M("051a15 08291f 0e3e2e 175840 26744f", "leather");
  const STEEL = M("232a42 434f72 71809f a6b4cc d8e2f0 ffffff", "brush", 1.5);
  const RED = M("4a0612 861020 c42030 ee443c ff8a68", "soft", 1.3);
  const LBL = M("a89470 d0bc94 ecdcb4 fbf0d0 fffaea", "paper");

  function covers() {
    // 立ち上がる表紙と背
    part(() => {
      poly([[24, 30], [112, 14], [114, 108], [26, 126]], COVER, 0.54, 0.55, 0.8, 0.6, 0.2);
      poly([[30, 36], [106, 22], [108, 103], [32, 119]], COVER, 0.42, 0.35, 0.7, 0.7, 0);
      line(30, 36, 106, 22, "#051a15"); line(30, 36, 32, 119, "#051a15");
      line(32, 120, 108, 104, "#58b488");
    });
    part(() => {
      poly([[14, 39], [24, 30], [26, 126], [16, 140]], SPINE, 0.56, 0.5, 1, 0.2);
      poly([[16, 53], [22, 48], [23, 92], [17, 98]], LBL, 0.62, 0.4);
      line(15, 66, 20, 63, "#8a7450"); line(16, 72, 21, 68, "#8a7450");
      ell(20.5, 114, 3.6, 5, STEEL); ell(20.5, 114, 2, 3, "#051a15");
    });
    // 底の表紙
    part(() => {
      poly([[26, 122], [114, 104], [151, 124], [60, 147]], COVER, 0.62, 0.4, 0.2, 1, 0.2);
      poly([[16, 140], [26, 122], [60, 147], [56, 151], [19, 144]], SPINE, 0.5, 0.4);
      poly([[60, 147], [151, 124], [150, 129], [60, 153]], SPINE, 0.3, 0.2, 0, 1, 0);
      line(62, 146, 148, 124, "#58b488");
    });
    // 金具の台座
    part(() => {
      poly([[52, 122], [112, 108], [132, 120], [70, 137]], STEEL, 0.6, 0.7);
      poly([[70, 137], [132, 120], [132, 124], [70, 141]], STEEL, 0.28, 0.2, 0, 1, 0);
      for (const [x, y] of [[60, 123], [120, 119], [74, 133]]) { ell(x, y, 2.4, 1.8, STEEL); px(x, y, "#232a42"); }
    });
  }

  function rings(open) {
    for (const [bx, by] of [[64, 122], [94, 115]]) {
      // 固定側の支柱
      part(() => {
        ell(bx, by + 1, 4.6, 2.6, STEEL);
        tube([[bx, by], [bx, by - 44], [bx + 3, by - 56], [bx + 10, by - 61]], 3.6, 3.6, STEEL);
      });
      // 開く側の半円
      part(() => {
        const s = open;
        ell(bx + 24, by + 9, 4.6, 2.6, STEEL);
        tube([[bx + 24, by + 8], [bx + 24 + s * 4, by - 34 + s * 4], [bx + 21 + s * 11, by - 50 + s * 6], [bx + 12 + s * 17, by - 61 + s * 13]], 3.6, 3.6, STEEL);
        ell(bx + 12 + s * 17, by - 61 + s * 13, 2.4, 2.4, STEEL);
      });
    }
  }

  function scene(f) {
    const open = f < 10 ? 0 : f < 18 ? (f - 10) / 8 : f < 34 ? 1 : f < 40 ? 1 - (f - 34) / 6 : 0;
    const o = Math.round(open * 8) / 8;
    part(covers, "covers", 0, 0, "");
    part(() => rings(o), "rings" + o, 0, 0, "");
    // 赤い押さえレバー
    const a = -1.66 + o * 1.02;
    part(() => {
      ell(130, 120, 8, 6, STEEL);
      tube([[130, 118], [130 + Math.cos(a) * 30, 118 + Math.sin(a) * 30]], 3, 3, STEEL);
      tube([[130 + Math.cos(a) * 17, 118 + Math.sin(a) * 17], [130 + Math.cos(a) * 36, 118 + Math.sin(a) * 36]], 6, 6.4, RED);
      ell(130, 119, 3, 3, STEEL);
      const tx = 130 + Math.cos(a) * 28, ty = 118 + Math.sin(a) * 28;
      line(tx - 3, ty + 3, tx - 3 + Math.cos(a) * 6, ty + 3 + Math.sin(a) * 6, "#ff8a68");
    }, "lever" + o, 0, 0, "");
    if (f >= 40 && f < 45) {
      const t = f - 40;
      for (const cx of [74, 104]) {
        const cy = cx === 74 ? 61 : 54;
        for (let i = 0; i < 5; i++) { const an = -2.5 + i * 0.46; line(cx + Math.cos(an) * (8 + t * 2), cy + Math.sin(an) * (8 + t * 2), cx + Math.cos(an) * (13 + t), cy + Math.sin(an) * (13 + t), "#ffc83a", 2); }
      }
    }
    twinkle(f, 0, 70, 64, 8, "#cfe0ff");
    twinkle(f, 18, 118, 76, 6, "#cfe0ff");
    twinkle(f, 30, 68, 92, 5, "#cfe0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_arch_lever_binder_hi;
},
function(){
const furn_milk_glass_pendant_lamp_hi = (() => {
  // ひだ模様の乳白硝子が灯る吊り下げ照明　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const GLASS = M("8c7488 b8a0a4 ddcabc f4e8d4 fff8ea ffffff", "soft", 1);
  const WARM = M("a86428 d89438 f4bc54 ffdc80 fff0b4 fffbe4", "soft", 0.6);
  const BRASS = M("4a2a08 7c4a0c b07818 dca82c f8d458 fff2a8", "brush", 1.4);
  const BULB = M("e08408 ffae14 ffd23a ffec78 fffbc8 ffffff", "flat", 1);

  function cordPart() {
    part(() => { ell(82, 9, 11, 4, BRASS); ell(82, 12, 6, 3, BRASS); });
    for (let y = 16; y < 40; y += 5) {
      part(() => {
        if ((y / 5 | 0) % 2) { ell(82, y, 3.6, 3.6, BRASS); ell(82, y, 1, 1.8, "#4a2a08"); }
        else tube([[82, y - 3], [82, y + 3]], 1.8, 1.8, BRASS);
      });
    }
    part(() => {
      poly([[74, 40], [90, 40], [93, 56], [71, 56]], BRASS, 0.56, 0.85, 1, 0.1);
      ell(82, 40, 8, 3, BRASS);
      line(72, 52, 92, 52, "#7c4a0c"); line(73, 48, 91, 48, "#fff2a8");
    });
  }
  function shadePart() {
    const hemY = u => 104 + Math.abs(Math.sin((u + 1) * Math.PI * 3.5)) * 8 - u * u * 4;
    const halfW = v => 15 + Math.pow(v, 0.75) * 36 + Math.pow(v, 7) * 12;
    part(() => {
      area(16, 52, 148, 116, GLASS, (x, y) => {
        const v = Math.max(0, (y - 54) / 52), w = halfW(Math.min(1, v));
        const u = (x - 82) / w;
        if (Math.abs(u) > 1 || y > hemY(u) || y < 54 + u * u * 4) return null;
        const rib = Math.sin((Math.asin(u) / Math.PI + 0.5) * Math.PI * 13);
        return 0.6 - u * 0.3 + rib * 0.16 - (v > 0.82 ? 0.02 : 0) - Math.abs(u) * 0.12 + (v < 0.2 ? 0.1 : 0);
      });
      // 電球の光が透ける下半分
      area(22, 74, 142, 116, WARM, (x, y) => {
        const v = (y - 54) / 52, u = (x - 82) / halfW(Math.min(1, Math.max(0, v)));
        if (Math.abs(u) > 0.94 || y > hemY(u) - 2) return null;
        const d = Math.hypot((x - 82) / 46, (y - 112) / 34);
        if (d > 1 || (d > 0.72 && (x + y) % 2)) return null;
        const rib = Math.sin((Math.asin(u) / Math.PI + 0.5) * Math.PI * 13);
        return 1 - d * 0.72 + rib * 0.13;
      });
      const hem = [];
      for (let i = 0; i <= 70; i++) { const u = -1 + i / 35; hem.push([82 + u * (halfW(1) - 3), hemY(u) - 2]); }
      path(hem, "#fffbe4", 2);
      curve([[68, 58], [54, 68], [44, 84]], "#ffffff", 2);
      curve([[96, 58], [108, 68], [116, 82]], "#ddcabc", 1);
    });
    part(() => {
      ell(82, 56, 16, 4.6, BRASS);
      for (let x = 72; x <= 92; x += 5) px(x, 57, "#fff2a8");
    });
  }
  // 上端を支点に、下ほど大きく横へずらして貼る
  function swing(key, s) {
    const sp = cache.get(key);
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], y = i / N | 0;
      fb[i + Math.round(s * (y - 8) / 130)] = sp.val[k];
    }
  }
  function lamp() {
    cordPart();
    part(() => {
      ell(82, 116, 15, 17, BULB);
      rect(75, 107, 3, 5, "#ffffff");
      curve([[77, 114], [79, 122], [82, 117], [85, 122], [87, 114]], "#e86c08", 1);
    }, null, 0, 0, "#a85808");
    shadePart();
    part(() => {
      for (let y = 108; y <= 138; y += 4) ell(112 - (y - 108) * 0.08, y, 1.5, 1.8, BRASS);
      ell(109.4, 143, 4.6, 5.4, BRASS); px(108, 141, "#ffffff");
    });
  }

  function scene(f) {
    const s = wave(f, 48) * 7;
    if (!cache.has("lamp")) {
      const keep = g.slice();
      part(lamp, "lamp", 0, 0, "");
      g.set(keep);
    }
    swing("lamp", s);
    // 蜂蜜色の光のこぼれ
    const cx = 82 + Math.round(s * 0.83), beat = wave(f, 16);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.14 + i * 0.12);
      const r0 = 25 + beat, r1 = r0 + (i % 2 ? 6 : 10) + beat;
      for (let r = r0; r <= r1; r += 1) {
        const x = cx + Math.cos(a) * r * 1.25, y = 116 + Math.sin(a) * r;
        if (x > 103 && x < 120 && y < 150) continue;
        rect(x, y, 2, 2, r > r1 - 4 ? "#f4a81c" : "#ffd862");
      }
    }
    twinkle(f, 6, 48 + Math.round(s * 0.55), 74, 7, "#ffd862");
    twinkle(f, 26, 132, 58, 6, "#ffd862");
    twinkle(f, 38, 30, 126, 5, "#ffd862");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_milk_glass_pendant_lamp_hi;
},
function(){
const dev_digital_torque_wrench_hi = (() => {
  // 締め付け力を光で知らせる電子トルクレンチ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const STEEL = M("202842 3e4a6e 6a7898 9cabc6 d2dcec ffffff", "brush", 1.6);
  const GRIP = M("0c0b14 17151f 262432 3c3a4e 605d76", "flat", 0.8);
  const BODY = M("101c48 1a3074 2a4ea8 4478d4 80b0f0", "soft", 1);
  const LCD = M("123428 1f5a40 3f9060 7cd090 c4f8c0", "flat");

  function scene(f) {
    // ヘッドを支点にした柄のわずかな回転
    const turn = Math.max(0, Math.sin(Math.min(f, 36) / 36 * Math.PI)) * 0.085;
    const q = Math.round(turn * 90) / 90;
    const ang = 2.36 + 0.02 - q * 1.2;
    const hx = 118, hy = 46, ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux;
    const P = (u, v) => [hx + ux * u + vx * (v || 0), hy + uy * u + vy * (v || 0)];
    part(() => {
      part(() => tube([P(14), P(60)], 7.4, 6.6, STEEL));
      part(() => {
        tube([P(94), P(134)], 9.6, 9.6, GRIP);
        for (let u = 100; u <= 128; u += 4) {
          const a = P(u, -8), b = P(u + 4, 8), c = P(u, 8), d = P(u + 4, -8);
          line(a[0], a[1], b[0], b[1], "#0c0b14"); line(c[0], c[1], d[0], d[1], "#4c4a62");
        }
      });
      part(() => { tube([P(90), P(96)], 9, 10.6, STEEL); });
      part(() => { tube([P(133), P(141)], 10.4, 8, STEEL); const p = P(141); ell(p[0], p[1], 3, 3, "#202842"); });
      part(() => {
        poly([P(44, -9), P(50, -13), P(88, -12), P(92, -8), P(92, 9), P(86, 13), P(50, 13), P(44, 9)], BODY, 0.56, 0.6);
        const a = P(50, -9), b = P(84, -9);
        line(a[0], a[1], b[0], b[1], "#a8ccff");
      });
      // 表示窓とボタン
      part(() => {
        poly([P(50, -6), P(72, -6), P(72, 8), P(50, 8)], LCD, 0.66, 0.4, 0.7, 0.7, 0);
      }, null, 0, 0, "#0a1020");
      for (const v of [-7, 0]) { const p = P(80, v + 4); part(() => { ell(p[0], p[1], 2.6, 2.6, STEEL); }); }
      part(() => {
        ell(hx, hy, 23, 23, STEEL);
        ell(hx, hy, 16, 16, M("2c3658 4a587e 7886a8 aebcd4 e2eaf6", "brush", 1));
        for (let i = 0; i < 24; i++) {
          const a = i * TAU / 24;
          line(hx + Math.cos(a) * 19, hy + Math.sin(a) * 19, hx + Math.cos(a) * 22, hy + Math.sin(a) * 22, "#3e4a6e");
        }
      });
      part(() => {
        const a = ang - 2.36 + q * 2;
        const sq = [0, 1, 2, 3].map(i => [hx + Math.cos(a + 0.785 + i * TAU / 4) * 11.4, hy + Math.sin(a + 0.785 + i * TAU / 4) * 11.4]);
        poly(sq, STEEL, 0.5, 0.8, 0.7, 0.7, 0.34);
        ell(hx - 2, hy - 2, 2.2, 2.2, "#ffffff");
      });
    }, "w" + q, 0, 0, "");
    // 液晶の目盛り（締め付け量）
    const level = Math.max(0, Math.min(6, Math.floor((f - 4) / 4) + 1));
    for (let i = 0; i < 6; i++) {
      const h = 2 + i * 1.6;
      const a = P(68 - i * 3, 6), b = P(68 - i * 3, 6 - h);
      line(a[0], a[1], b[0], b[1], i < level ? "#0e3a24" : "#4f9c6c", 2);
    }
    // 緑→黄→赤の順に点くLED
    const lamps = [["#1a4a28", "#36f46a", "#c4ffd0"], ["#5a4408", "#ffd420", "#fff7b0"], ["#5a1018", "#ff3040", "#ffc0b8"]];
    const lit = f < 8 ? 0 : f < 18 ? 1 : f < 28 ? 2 : f < 44 ? 3 : 0;
    for (let i = 0; i < 3; i++) {
      const p = P(34 - i * -0 + 0, 0), c = P(22 + i * 9.5, -0);
      const on = i < lit && !(lit === 3 && f % 6 >= 4);
      part(() => {
        ell(c[0], c[1], 4.2, 4.2, on ? lamps[i][1] : lamps[i][0]);
        if (on) { ell(c[0] - 1, c[1] - 1, 1.6, 1.6, lamps[i][2]); px(c[0] - 2, c[1] - 2, "#ffffff"); }
        else px(c[0] - 1, c[1] - 1, "#8a8aa0");
      }, null, 0, 0, "#0c1024");
      if (on && i === lit - 1) {
        for (const s of [-1, 1]) for (const k of [-0.5, 0, 0.5]) {
          const bx = vx * s + ux * k, by = vy * s + uy * k, n = Math.hypot(bx, by);
          line(c[0] + bx / n * 12, c[1] + by / n * 12, c[0] + bx / n * 17, c[1] + by / n * 17, lamps[i][1], 2);
        }
      }
    }
    twinkle(f, 30, hx - 10, hy - 14, 9, "#cfe0ff");
    const t = P(116, -6);
    twinkle(f, 6, t[0], t[1], 6, "#cfe0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_digital_torque_wrench_hi;
},
function(){
const street_city_bottle_reverse_kiosk_hi = (() => {
  // 空き瓶を入れると音が鳴る街角の回収機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const WHITE = M("5e6c8c 8c9ab6 bcc8da e4eaf2 fbfdff ffffff", "soft", 0.5);
  const GREEN = M("053820 0a5a30 128442 22ac54 48d070 98f0a8", "soft", 0.6);
  const METAL = M("202842 434f72 76849f aab8ce e0e8f4 ffffff", "brush", 1.4);
  const GLASS = M("06402c 0c6a44 189a5c 34c478 7ce8a8 d8ffe8", "flat", 1.6);
  const PAVE = M("43475c 63687e 868ba0 a9aec0", "stone");

  function machine() {
    part(() => {
      poly([[15, 142], [34, 134], [128, 134], [145, 142], [128, 151], [32, 151]], PAVE, 0.55, 0.4);
    });
    // 側面
    part(() => {
      poly([[110, 24], [128, 14], [128, 136], [110, 146]], GREEN, 0.34, 0.4, 0.3, 1, 0.14);
      for (let y = 100; y <= 124; y += 5) line(114, y, 124, y - 5, "#053820", 2);
    });
    // 屋根
    part(() => {
      poly([[20, 24], [38, 13], [129, 13], [111, 24]], GREEN, 0.74, 0.3);
    });
    part(() => {
      poly([[20, 24], [111, 24], [111, 146], [20, 146]], WHITE, 0.64, 0.45, 0.6, 0.8, 0.2);
      line(24, 143, 107, 143, "#8c9ab6", 2);
    });
    part(() => {
      poly([[25, 29], [106, 29], [106, 58], [25, 58]], GREEN, 0.6, 0.45, 0.4, 0.9, 0.2);
    });
    // 三つの矢印の循環マーク
    part(() => {
      const cx = 46, cy = 44;
      for (let k = 0; k < 3; k++) {
        const a = k * TAU / 3 - 1.3, pts = [];
        for (let i = 0; i <= 8; i++) { const t = a + i / 8 * 1.45; pts.push([cx + Math.cos(t) * 9, cy + Math.sin(t) * 9]); }
        path(pts, "#f4fff6", 3);
        const e = a + 1.5, ex = cx + Math.cos(e) * 9, ey = cy + Math.sin(e) * 9;
        const tx = -Math.sin(e), ty = Math.cos(e), nx = Math.cos(e), ny = Math.sin(e);
        poly([[ex + nx * 4.4, ey + ny * 4.4], [ex + tx * 5.6, ey + ty * 5.6], [ex - nx * 4.4, ey - ny * 4.4]], "#f4fff6");
      }
    }, null, 0, 0, "#0a5a30");
    part(() => {
      for (let i = 0; i < 3; i++) {
        const x = 66 + i * 13;
        poly([[x, 39], [x + 3, 39], [x + 3, 36], [x + 6, 36], [x + 6, 39], [x + 9, 43], [x + 9, 52], [x, 52], [x, 43]], WHITE, 0.82, 0.3);
        line(x + 1, 47, x + 8, 47, "#22ac54", 2);
      }
    });
    // 投入口の金属リング
    part(() => {
      ell(60, 88, 25, 25, METAL);
      ell(60, 88, 21, 21, M("1c2440 3a466a 66749a 98a6c4", "brush"));
      ell(60, 88, 17.6, 17.6, "#070b16");
      ell(62, 91, 13, 13, "#10172a");
      ell(64, 94, 6, 5, "#1a2440");
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ell(60 + Math.cos(a) * 23, 88 + Math.sin(a) * 23, 1.6, 1.6, "#2a3454"); }
    });
    // 取り出し口
    part(() => {
      poly([[32, 120], [90, 120], [90, 136], [32, 136]], GREEN, 0.42, 0.3);
      poly([[36, 124], [86, 124], [86, 132], [36, 132]], "#04180e");
      for (let x = 40; x <= 82; x += 7) line(x, 126, x, 131, "#128442", 2);
      line(36, 123, 86, 123, "#98f0a8");
    });
  }

  // 首を左に向けた瓶
  function bottle(cx, cy, s) {
    const p = (u, v) => [cx + u * s, cy + v * s];
    tube([p(-6, 0), p(22, 0)], 11 * s, 11 * s, GLASS);
    poly([p(-18, -4), p(-7, -11), p(-7, 11), p(-18, 4)], GLASS, 0.6, 0.7, 0.1, 1, 0.14);
    tube([p(-31, 0), p(-16, 0)], 4.4 * s, 4.4 * s, GLASS);
    tube([p(-33, 0), p(-30, 0)], 5.6 * s, 5.6 * s, METAL);
    poly([p(1, -10), p(15, -10), p(15, 10), p(1, 10)], M("a89468 d8c494 f4e6bc fff8dc", "paper"), 0.6, 0.6, 0.1, 1, 0);
    const a = p(-4, -7), b = p(24, -7), c = p(-28, -2), d = p(-16, -2);
    line(a[0], a[1], b[0], b[1], "#e8fff0", 2);
    line(c[0], c[1], d[0], d[1], "#e8fff0");
    const e = p(6, 0), h = p(10, -4), i = p(10, 4);
    poly([e, h, i], "#22ac54");
  }

  function scene(f) {
    part(machine, "machine", 0, 0, "");
    // 瓶が手前から穴へ吸い込まれる
    if (f < 26 || f >= 38) {
      const k = f >= 38 ? 0 : Math.max(0, (f - 6) / 20);
      const e = k * k, s = 1.06 - e * 0.5;
      const cx = Math.round(111 - e * 63), cy = Math.round(91 - e * 3 + (k === 0 ? wave(f, 12) * 2 : 0));
      const appear = f >= 38 ? (f - 38) / 10 : 1;
      part(() => {
        const keep = g.slice();
        bottle(cx + Math.round((1 - appear) * 12), cy, s);
        // 穴より奥へ入った部分は隠れる
        for (let y = 60; y < 120; y++) {
          for (let x = 2; x < 76; x++) {
            const i = y * N + x;
            if (k > 0 && (x - 60) * (x - 60) + (y - 88) * (y - 88) > 300) g[i] = keep[i];
          }
        }
      }, null, 0, 0, "#03261a");
      if (k > 0.1) for (let i = 0; i < 4; i++) {
        const x = cx + 36 * s + i * 2, y = cy - 9 + i * 6;
        line(x, y, x + 7 + (i % 2) * 5, y, "#48d070", 2);
      }
    }
    // 完了ランプ
    const done = f >= 26 && f < 40;
    part(() => {
      ell(96, 72, 8, 8, METAL);
      ell(96, 72, 5.6, 5.6, done ? M("10a040 34f060 a8ffb0 ffffff", "flat", 1) : M("04301a 0a5a30 128442 22ac54", "flat", 1));
      px(93, 69, "#ffffff"); px(94, 69, "#ffffff");
    });
    if (done) {
      const t = f - 26;
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(96 + Math.cos(a) * 11, 72 + Math.sin(a) * 11, 96 + Math.cos(a) * (14 + (t % 4)), 72 + Math.sin(a) * (14 + (t % 4)), "#22d858", 2); }
      // 音の輪
      for (let k = 0; k < 2; k++) {
        const r = 27 + ((t * 2 + k * 9) % 18);
        for (const side of [-0.45, 0, 0.45]) {
          const a = Math.PI + side;
          ell(60 + Math.cos(a) * r, 88 + Math.sin(a) * r, 1.4, 1.4, "#ffc020");
          ell(60 + Math.cos(a + 0.12) * r, 88 + Math.sin(a + 0.12) * r, 1.4, 1.4, "#ffc020");
        }
      }
    }
    twinkle(f, 27, 101, 67, 9, "#7cffa0");
    twinkle(f, 2, 44, 72, 6, "#cfe0ff");
    twinkle(f, 40, 104, 34, 6, "#cfe0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_city_bottle_reverse_kiosk_hi;
}
]);
