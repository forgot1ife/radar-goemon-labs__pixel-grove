window.pixelBatch("8741-hi",[
function(){
const sci_sea_urchin_cleavage_hi = (() => {
  // 球体が二・四・八へ割れるウニ卵の初期発生　12fps・48コマ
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

  const YOLK = M("8a4c14 bc7a20 e0a834 f6cc54 ffe47e fff3b4 fffbe0", "flat", 1);
  const FIELD = M("29507e 3f74a0 64a0c0 94c8da c4e6ee e4f6f8", "soft");
  const RIM = M("1e2a4a 3c4c74 6c7ea4 a8b8d4 e8f0fc", "brush", 1.4);

  function slide() {
    part(() => {
      ell(82, 82, 70, 70, RIM);
    });
    part(() => {
      area(16, 16, 148, 148, FIELD, (x, y) => {
        const d = Math.hypot(x - 82, y - 82) / 64;
        if (d > 1) return null;
        return 0.94 - d * d * 0.5 + ((x - 82) + (y - 82)) / 500;
      });
      for (let i = 0; i < 24; i++) {
        const a = i * TAU / 24;
        line(82 + Math.cos(a) * 58, 82 + Math.sin(a) * 58, 82 + Math.cos(a) * (i % 6 ? 61 : 55), 82 + Math.sin(a) * (i % 6 ? 61 : 55), "#3f74a0");
      }
    });
    curve([[36, 52], [50, 34], [70, 26]], "#ffffff", 2);
  }

  // 各段階の細胞 [x, y, 半径, 奥行き]
  const ONE = [], TWO = [], FOUR = [], EIGHT = [];
  for (let i = 0; i < 8; i++) {
    const sx = i & 1 ? 1 : -1, sy = i & 2 ? 1 : -1, front = i & 4;
    ONE.push([82, 82, 38, 0]);
    TWO.push([82 + sx * 19, 82, 27, 0]);
    FOUR.push([82 + sx * 18, 82 + sy * 18, 22.5, 0]);
    EIGHT.push([82 + sx * 17 + (front ? 6 : -6), 82 + sy * 17 + (front ? 6 : -6), 18, front ? 1 : 0]);
  }

  function cells(list) {
    let lx = 999, ly = 999, hx = 0, hy = 0;
    for (const c of list) { lx = Math.min(lx, c[0] - c[2]); ly = Math.min(ly, c[1] - c[2]); hx = Math.max(hx, c[0] + c[2]); hy = Math.max(hy, c[1] + c[2]); }
    const same8 = list === ONE, uniq = same8 ? [list[0]] : list;
    for (let y = Math.floor(ly); y <= hy; y++) {
      for (let x = Math.floor(lx); x <= hx; x++) {
        let best = -1, d1 = 9, d2 = 9, layer = -1;
        for (let i = 0; i < uniq.length; i++) {
          const c = uniq[i];
          const ex = x - c[0], ey = y - c[1], qq = ex * ex + ey * ey;
          if (qq > c[2] * c[2] || c[3] < layer) continue;
          const d = Math.sqrt(qq) / c[2];
          if (c[3] > layer) { layer = c[3]; best = i; d1 = d; d2 = 9; }
          else if (d < d1) { d2 = d1; d1 = d; best = i; }
          else if (d < d2) d2 = d;
        }
        if (best < 0) continue;
        const c = list[best];
        const nx = (x - c[0]) / c[2], ny = (y - c[1]) / c[2], nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let t = 0.3 - 0.3 * nx - 0.36 * ny + 0.44 * nz;
        const same = d2 < 9 && Math.abs(d2 - d1) < 1e-6;
        if (d2 < 9 && !same) {
          const gap = (d2 - d1) * c[2];
          if (gap < 1.4) t = 0.02;
          else if (gap < 4) t -= 0.2;
        }
        if (d1 > 0.9) t -= 0.12;
        const h = hash(x - Math.round(c[0]) + 60, y - Math.round(c[1]) + 60);
        if (h > 0.9) t -= 0.17; else if (h < 0.07) t += 0.2;
        put(x, y, shade(YOLK, t, x, y));
      }
    }
    // 核と照り
    const seen = new Set();
    for (const c of list) {
      const key = c[0] + "," + c[1];
      if (seen.has(key)) continue;
      seen.add(key);
      if (c[3] === 0 && list === EIGHT) continue;
      ell(c[0] + 1, c[1] + 1, c[2] * 0.22, c[2] * 0.22, M("a86418 d0922a ecb844", "flat"));
      ell(c[0] - c[2] * 0.42, c[1] - c[2] * 0.46, c[2] * 0.17, c[2] * 0.11, "#fffbe0", -0.6);
    }
  }

  function scene(f) {
    part(slide, "slide", 0, 0, "#141c34");
    const p = (f + 28) % 48;
    const stages = [ONE, TWO, FOUR, EIGHT, ONE];
    const marks = [8, 20, 32, 44];
    let s = 0;
    for (let i = 0; i < 4; i++) if (p >= marks[i]) s = i + 1;
    let k = 0;
    for (let i = 0; i < 4; i++) if (p >= marks[i] - 6 && p < marks[i]) { s = i; k = (p - marks[i] + 7) / 7; }
    const e = k * k * (3 - 2 * k);
    part(() => {
      const a = stages[s], b = stages[Math.min(4, s + 1)];
      // 8細胞からの戻りは、中央から次の受精卵がふくらんで入れ替わる
      if (s === 3 && e) { cells(EIGHT); part(() => cells(ONE.map(c => [c[0], c[1], 10 + 28 * e, 0])), null, 0, 0, "#7a4410"); return; }
      cells(e ? a.map((c, i) => [c[0] + (b[i][0] - c[0]) * e, c[1] + (b[i][1] - c[1]) * e, c[2] + (b[i][2] - c[2]) * e, e > 0.5 ? b[i][3] : c[3]]) : a);
    }, "egg" + s + "_" + Math.round(e * 100), 0, 0, "#7a4410");
    // 受精膜
    for (let i = 0; i < 150; i++) {
      const a = i * TAU / 150, r = 51 + Math.sin(a * 5 + f * TAU / 24) * 0.9;
      const x = 82 + Math.cos(a) * r, y = 82 + Math.sin(a) * r;
      rect(x, y, 2, 2, a > 3.4 && a < 4.9 ? "#ffffff" : "#5c8cb4");
    }
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + f * TAU / 432, r = 55 + (i % 3) * 2;
      ell(82 + Math.cos(a) * r, 82 + Math.sin(a) * r, 1.2, 1.2, "#e4f6f8");
    }
    twinkle(f, 6, 40, 40, 7, "#bfe4ff");
    twinkle(f, 30, 122, 116, 6, "#bfe4ff");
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
return sci_sea_urchin_cleavage_hi;
},
function(){
const terr_lava_hornito_chimney_hi = (() => {
  // 溶岩原に立つ小さな煙突状の噴気岩丘　12fps・48コマ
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

  const ROCK = M("0e0a12 1b1520 2b2230 423440 604a50 86686a", "stone", 0.4);
  const CRUST = M("140e16 231a24 362a34 504050 746070", "stone");
  const LAVA = M("7a0c08 bc1c06 ee4204 ff7808 ffb41c ffe860 fffcd0", "flat");
  const SMOKE = M("8f8a9c b0abba cfcbd6 e8e6ee fdfcff", "soft");

  function land() {
    part(() => {
      poly([[10, 138], [24, 126], [44, 128], [60, 121], [108, 122], [122, 128], [142, 125], [155, 138], [142, 148], [112, 146], [90, 153], [58, 149], [34, 152], [16, 147]], CRUST, 0.5, 0.5);
      for (let i = 0; i < 34; i++) {
        const x = 20 + hash(i, 31) * 124, y = 130 + hash(32, i) * 16;
        ell(x, y, 3 + hash(i, 33) * 5, 2 + hash(34, i) * 2, CRUST);
      }
    });
    // 岩丘：下から積み重なる溶岩塊
    const rows = [[126, 38], [115, 31], [104, 26], [93, 22], [82, 19], [72, 16.5], [63, 15]];
    rows.forEach(([y, w], j) => {
      const n = Math.max(2, Math.round(w / 9));
      for (let i = 0; i <= n; i++) {
        const u = i / n - 0.5;
        const x = 82 + u * w * 1.75 + (hash(i, j) - 0.5) * 6;
        const rx = 9 + hash(j, i) * 5 - j * 0.5, ry = 7 + hash(i + 9, j) * 3;
        part(() => {
          ell(x, y + (hash(j + 3, i) - 0.5) * 5, rx, ry, ROCK, (hash(i, j + 5) - 0.5) * 0.9);
          curve([[x - rx * 0.6, y - ry * 0.1], [x - 1, y - ry * 0.6], [x + rx * 0.5, y - ry * 0.4]], "#86686a", 1);
        }, null, 0, 0, "#0a060c");
      }
    });
    // 垂れた飛沫
    for (const [x, y, l] of [[68, 66, 18], [96, 70, 13], [88, 84, 10], [60, 98, 9]]) {
      part(() => { tube([[x, y], [x - 1, y + l * 0.6], [x + 1, y + l]], 3.4, 2.4, ROCK); ell(x + 1, y + l, 3.2, 3.2, ROCK); }, null, 0, 0, "#0a060c");
    }
    // 頂上の丸穴
    part(() => {
      ell(82, 57, 20, 9, ROCK);
      ell(82, 56, 15, 6, "#0a060c");
    }, null, 0, 0, "#0a060c");
  }

  function scene(f) {
    part(land, "land", 0, 0, "");
    const flare = 0.5 + wave(f, 16) * 0.2 + wave(f, 12, 1) * 0.1;
    // 穴の中の照り返し
    part(() => {
      area(68, 50, 96, 62, LAVA, (x, y) => {
        const d = Math.hypot((x - 82) / 13, (y - 57) / 4.6);
        if (d > 1) return null;
        return (1 - d) * 0.8 + flare * 0.42 + (noise(x * 0.4 + f * TAU / 48, y * 0.6) - 0.5) * 0.4;
      });
    }, null, 0, 0, "#8a1c08");
    // 縁と裂け目の赤熱
    const glow = (pts, phase) => {
      const s = spline(pts, 8);
      for (let i = 0; i < s.length; i++) {
        const v = 0.42 + Math.sin(i * 0.5 - f * TAU / 16 + phase) * 0.24;
        rect(s[i][0], s[i][1], 2, 2, LAVA.r[Math.round(v * (LAVA.r.length - 1))]);
      }
    };
    glow([[66, 58], [72, 63], [82, 65], [93, 62], [98, 58]], 0);
    glow([[74, 66], [70, 76], [75, 84], [72, 94]], 1);
    glow([[91, 64], [94, 78], [89, 90], [97, 104], [94, 116]], 2);
    glow([[72, 94], [64, 108], [68, 118]], 3);
    glow([[20, 141], [34, 136], [44, 141], [58, 135], [66, 142], [82, 136]], 1.5);
    glow([[88, 144], [102, 137], [112, 141], [126, 133], [146, 138]], 4);
    glow([[46, 143], [52, 148]], 2);
    // 跳ねる火の粉
    for (let i = 0; i < 9; i++) {
      const t = ((f + i * 16) % 24) / 24, side = (hash(i, 40) - 0.5) * 2;
      const x = 82 + side * (6 + t * 34), y = 54 - Math.sin(t * Math.PI * 0.8) * (20 + hash(40, i) * 16) + t * t * 22;
      part(() => ell(x, y, t < 0.6 ? 2 : 1.2, t < 0.6 ? 2 : 1.2, t < 0.4 ? "#ffe860" : t < 0.7 ? "#ff7808" : "#bc1c06"), null, 0, 0, "#5a0c08");
    }
    // 細い白煙
    part(() => {
      for (let i = 11; i >= 0; i--) {
        const t = ((i + (f % 8) / 8) / 12);
        const x = 82 + Math.sin(t * 7 - f * TAU / 24) * (2 + t * 9) + t * 10, y = 50 - t * 38;
        const r = 3 + Math.sin(Math.min(1, t * 1.15) * Math.PI) * 6 + t * 1.6 - (t > 0.85 ? (t - 0.85) * 20 : 0);
        ell(x, y, r, r * 0.86, SMOKE);
      }
    }, null, 0, 0, "#57506a");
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
return terr_lava_hornito_chimney_hi;
},
function(){
const bg_venice_bookshop_gondola_hi = (() => {
  // 古い本が山積みになった運河沿い書店の小景　12fps・48コマ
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

  const BRICK = M("4c1c18 743024 9c4830 c06a40 dc9058", "stone");
  const STONE = M("5c4c4c 887670 b4a290 d8c8ae f0e4c8", "stone");
  const WOOD = M("1e0c0a 381810 58280f 7c3e16 a45c24 cc8638", "wood", 0.4);
  const SKY = M("5a9cd0 80bce4 aad8f0 d6f0f8 fff6dc", "soft");
  const WATER = M("0a2c3e 104a58 1a6e72 2e9488 62bca4 c0ead0", "soft");
  const PAGE = M("a8906c d0b890 ecd8b0 fbeccc fffaea", "paper");
  const BOOKS = ["3a0a14 7a1424 b8243a e04c50 ff8a80", "0a1c48 143484 2458bc 4a8ae0 8cc0ff", "0a3820 146038 248c4c 48b868 90e8a0", "4a2804 8a5408 c8880c f0b828 ffe478", "22104a 3e2080 6438b0 9060d8 c4a0ff"].map(c => M(c, "leather", 0.5));

  function yard() {
    // 壁（上は半円アーチ）
    const wall = (x, y) => x >= 12 && x <= 152 && y <= 122 && (y >= 44 || Math.hypot((x - 82) / 70, (y - 44) / 34) <= 1);
    part(() => {
      area(12, 10, 152, 122, BRICK, (x, y) => {
        if (!wall(x, y)) return null;
        const row = Math.floor(y / 7), bx = x + (row % 2) * 7, cell = Math.floor(bx / 14);
        if (y % 7 === 0 || bx % 14 === 0) return 0.82;
        return 0.34 + hash(cell, row) * 0.34 - (y % 7 === 6 ? 0.16 : 0) + (y % 7 === 1 ? 0.12 : 0);
      });
    });
    // 運河へ開く扉口
    const door = (x, y, m) => x >= 56 - m && x <= 108 + m && y <= 100 && (y >= 52 || Math.hypot((x - 82) / (26 + m), (y - 52) / (24 + m)) <= 1);
    part(() => {
      area(50, 22, 114, 100, STONE, (x, y) => {
        if (!door(x, y, 5)) return null;
        const a = Math.atan2(y - 52, x - 82);
        if (y < 52 ? Math.abs((a * 5.1) % 1) < 0.1 : y % 10 === 0) return 0.34;
        return 0.66 - (x - 82) / 130;
      });
    });
    part(() => {
      area(56, 28, 108, 100, SKY, (x, y) => door(x, y, 0) ? (y - 28) / 68 : null);
      // 対岸の家並み
      for (const [x, y, w, c] of [[57, 58, 15, "#e08858"], [73, 50, 13, "#f0c470"], [87, 62, 21, "#d46c5c"]]) {
        poly([[x, y], [x + w, y], [x + w, 80], [x, 80]], c);
        poly([[x - 1, y], [x + w / 2, y - 6], [x + w, y]], "#a8483c");
        for (let yy = y + 4; yy < 76; yy += 8) for (let xx = x + 3; xx < x + w - 2; xx += 6) rect(xx, yy, 3, 4, "#4a5c80");
      }
      poly([[97, 40], [103, 40], [103, 62], [97, 62]], "#f4dcae");
      poly([[96, 40], [100, 31], [104, 40]], "#8a3830");
      area(56, 80, 108, 100, WATER, (x, y) => 0.7 - (y - 80) / 44 + (Math.sin(x * 0.4 + y * 1.4) > 0.6 ? 0.24 : 0));
    });
    // 開いた扉板と灯り
    part(() => {
      poly([[44, 50], [57, 58], [57, 100], [44, 106]], WOOD, 0.55, 0.4);
      poly([[107, 58], [120, 50], [120, 106], [107, 100]], WOOD, 0.45, 0.4);
      for (const x of [48, 52, 111, 115]) line(x, 58, x, 100, "#381810");
      ell(54, 80, 1.8, 1.8, "#f0b828"); ell(110, 80, 1.8, 1.8, "#f0b828");
    });
    for (const x of [28, 136]) {
      part(() => {
        line(x, 40, x, 46, "#2a1c20", 2);
        poly([[x - 7, 48], [x, 44], [x + 7, 48], [x + 5, 64], [x - 5, 64]], M("b86808 f0a018 ffcc40 fff0a0", "flat"), 0.6, 0.8);
        line(x, 47, x, 64, "#4a2c18"); line(x - 6, 55, x + 6, 55, "#4a2c18");
        rect(x - 6, 64, 13, 3, "#2a1c20"); rect(x - 7, 46, 15, 2, "#2a1c20");
      });
    }
    part(() => {
      poly([[12, 100], [152, 100], [152, 106], [12, 106]], STONE, 0.68, 0.3, 0, 1, 0.2);
    });
  }

  function stack(x, y, n, w, seed) {
    for (let i = 0; i < n; i++) {
      const bw = w - (hash(seed, i) * 7 | 0), bx = x + (hash(i, seed) * 6 - 3 | 0), by = y - (i + 1) * 7;
      const m = BOOKS[(seed + i * 2) % 5];
      part(() => {
        poly([[bx, by], [bx + bw, by], [bx + bw, by + 6], [bx, by + 6]], m, 0.6, 0.6, 0.2, 1, 0.18);
        rect(bx + bw - 5, by + 1, 4, 5, PAGE.r[6]);
        line(bx + bw - 5, by + 3, bx + bw - 2, by + 3, PAGE.r[2]);
        rect(bx + 3, by + 1, 2, 5, "#f0cc58"); rect(bx + 7, by + 1, 1, 5, "#f0cc58");
      });
    }
  }
  function upright(x, y, seed, count) {
    for (let i = 0; i < count; i++) {
      const h = 18 + (hash(seed, i + 3) * 10 | 0), m = BOOKS[(seed + i) % 5], bx = x + i * 6;
      part(() => {
        poly([[bx, y - h], [bx + 5, y - h], [bx + 5, y], [bx, y]], m, 0.58, 0.7, 1, 0.1, 0.18);
        rect(bx + 1, y - h + 3, 4, 2, "#f0cc58"); rect(bx + 1, y - 8, 4, 1, "#f0cc58");
      });
    }
  }
  function cargo() {
    upright(30, 121, 0, 4);
    stack(54, 122, 4, 24, 1);
    stack(80, 122, 3, 26, 3);
    upright(108, 121, 2, 4);
    stack(34, 101, 2, 20, 4);
    stack(108, 100, 2, 20, 0);
  }
  function boat() {
    part(() => {
      poly([[11, 105], [18, 108], [28, 120], [132, 120], [144, 108], [153, 100], [148, 120], [136, 137], [114, 143], [44, 143], [24, 134], [14, 119]], WOOD, 0.58, 0.8, 0.1, 1, 0.24);
      curve([[14, 109], [30, 124], [82, 125], [132, 124], [150, 103]], "#e8a850", 2);
      curve([[16, 122], [40, 134], [90, 135], [130, 134], [148, 118]], "#381810", 1);
      curve([[22, 130], [44, 140], [110, 140], [136, 132]], "#381810", 1);
      for (let x = 34; x <= 130; x += 16) { ell(x, 129, 1.6, 1.6, "#f0cc58"); px(x - 1, 128, "#fff0a0"); }
    });
  }
  function openBook(phase) {
    part(() => {
      poly([[64, 92], [82, 96], [100, 92], [101, 96], [82, 101], [63, 96]], BOOKS[0], 0.6, 0.5);
      poly([[65, 84], [74, 81], [82, 87], [82, 97], [74, 92], [65, 93]], PAGE, 0.78, 0.4);
      poly([[82, 87], [90, 81], [99, 84], [99, 93], [90, 92], [82, 97]], PAGE, 0.62, 0.4);
      for (let i = 0; i < 3; i++) {
        curve([[68, 85 + i * 2.6], [73, 84 + i * 2.6], [79, 88 + i * 2.6]], "#8a7458", 1);
        curve([[85, 88 + i * 2.6], [91, 84 + i * 2.6], [96, 85 + i * 2.6]], "#8a7458", 1);
      }
    });
    if (phase >= 0) {
      const a = 0.25 + phase * (Math.PI - 0.5), x = 82 + Math.cos(a) * 17, y = 87 - Math.sin(a) * 17;
      part(() => {
        poly([[82, 87], [(82 + x) / 2 + 2, (87 + y) / 2 - 5], [x, y], [x, y + 8], [(82 + x) / 2 + 1, (97 + y) / 2 + 1], [82, 97]], PAGE, 0.88, 0.4);
        curve([[82, 90], [(82 + x) / 2 + 1, (90 + y) / 2 - 1], [x - 1, y + 3]], "#a8906c", 1);
      });
    }
  }

  function scene(f) {
    part(yard, "yard", 0, 0, "#241018");
    const bob = Math.round(wave(f, 24) * 1.2);
    // 運河の水面と光の反射
    part(() => {
      area(11, 134, 153, 154, WATER, (x, y) => {
        if (y > 154 - Math.pow(Math.abs(x - 82) / 74, 6) * 12) return null;
        const r = Math.sin(x * 0.2 + y * 0.9 - f * TAU / 12) + Math.sin(x * 0.07 - y * 0.5 + f * TAU / 24);
        return 0.54 - (y - 134) / 60 + (r > 1.2 ? 0.42 : r < -1.2 ? -0.2 : 0);
      });
    }, "water" + f % 24);
    part(cargo, "cargo", 0, bob, "");
    const flip = f >= 8 && f < 32 ? Math.round((f - 8) / 2) / 12 : -1;
    part(() => openBook(flip), "book" + flip, 0, bob - 12, "");
    part(boat, "boat", 0, bob, "");
    for (let i = 0; i < 10; i++) {
      const x = 16 + i * 14 + Math.sin(f * TAU / 24 + i * 2) * 3, y = 146 + (i % 3) * 2;
      rect(x, y, 6 - (i % 2) * 2, 1, i % 3 ? "#c0ead0" : "#ffe890");
    }
    // 舞う頁の紙片
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const x = 98 + t * 30 + Math.sin(t * TAU * 2) * 5, y = 72 - Math.sin(t * Math.PI) * 26 - t * 6, w = Math.abs(Math.cos(t * TAU * 2 + i)) * 4 + 1;
      if (t < 0.9) part(() => poly([[x - w, y - 2], [x + w, y - 3], [x + w, y + 3], [x - w, y + 4]], PAGE, 0.84, 0.3));
    }
    twinkle(f, 12, 28, 52, 6, "#ffd862");
    twinkle(f, 34, 136, 52, 6, "#ffd862");
    twinkle(f, 22, 92, 92, 5, "#bff0ff");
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
return bg_venice_bookshop_gondola_hi;
},
function(){
const sport_kendo_shinai_bag_hi = (() => {
  // 藍染めに桜紋が映える剣道の竹刀袋　12fps・48コマ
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

  const AI = M("070c24 0f1a46 182a6a 233e8e 3658ae 5c80cc", "twill", 0.3);
  const CORD = M("4c0414 8c0c24 c81c34 ee3c44 ff8070", "soft", 0.6);
  const BAMBOO = M("6c3c10 9c6420 c89438 e8bc5c fcdc8c fff2bc", "woodv", 1);
  const LEATHER = M("8c7c6c b8a890 dcd0b4 f4ecd4 fffcee", "leather", 0.5);
  const PINK = M("a83c68 d86090 f890b4 ffc0d4 ffe4ee", "flat");

  // 袋の軸座標（u=口からの長さ, v=幅）
  const TX0 = 106, TY0 = 46, DX = -0.4384, DY = 0.8988;
  const at = (u, v) => [TX0 + DX * u + DY * v, TY0 + DY * u - DX * v];

  function blossom(u, v, r) {
    const [x, y] = at(u, v);
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - 1.57;
      const tx = x + Math.cos(a) * r * 0.62, ty = y + Math.sin(a) * r * 0.62;
      ell(tx, ty, r * 0.5, r * 0.42, PINK, a);
      px(x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * 1.02, "#182a6a");
    }
    ell(x, y, r * 0.24, r * 0.24, "#ffe040");
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 0.94; px(x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.46, "#a83c68"); }
  }

  function bag() {
    // 二本の竹刀の柄頭
    for (const [v, len, tilt] of [[-7, 34, -4], [7, 27, 3]]) {
      part(() => {
        tube([at(6, v), at(-len, v + tilt)], 6, 6, BAMBOO);
        tube([at(-len + 12, v + tilt * 0.75), at(-len - 1, v + tilt)], 6.6, 6.6, LEATHER);
        const a = at(-len - 3, v + tilt);
        ell(a[0], a[1], 6, 4.4, LEATHER, -0.45);
        ell(a[0], a[1], 2.4, 1.6, "#b8a890", -0.45);
        const b = at(-len + 12, v + tilt * 0.75 - 6), c = at(-len + 12, v + tilt * 0.75 + 6);
        line(b[0], b[1], c[0], c[1], "#8c0c24", 2);
        const d = at(-len + 22, v + tilt * 0.4 - 5), e = at(-len + 22, v + tilt * 0.4 + 5);
        line(d[0], d[1], e[0], e[1], "#6c3c10", 2);
      });
    }
    part(() => {
      area(30, 30, 140, 155, AI, (x, y) => {
        const u = (x - TX0) * DX + (y - TY0) * DY, v = (x - TX0) * DY - (y - TY0) * DX;
        const w = 17 - u * 0.022;
        if (u < 0 || u > 110 || Math.abs(v) > w - Math.pow(Math.max(0, u - 100) / 10, 2) * 7) return null;
        const q = v / w;
        return 0.3 + Math.sqrt(Math.max(0, 1 - q * q)) * 0.4 - q * 0.28 + Math.sin(u * 0.11 + q * 2) * 0.05;
      });
      const a = at(12, -10), b = at(104, -9);
      line(a[0], a[1], b[0], b[1], "#5c80cc");
      for (let u = 32; u < 108; u += 6) { const p = at(u, 11), q = at(u + 3, 11); line(p[0], p[1], q[0], q[1], "#8ca8e0"); }
      blossom(46, -2, 10);
      blossom(74, 6, 7.5);
      blossom(93, -5, 6);
      for (const [u, v] of [[60, -10], [62, 9], [83, -11], [102, 6], [34, 9]]) { const p = at(u, v); ell(p[0], p[1], 2, 1.2, PINK, u); }
    });
    // 折り返した口
    part(() => {
      poly([at(-4, -19), at(-1, -6), at(-5, 6), at(-3, 19), at(17, 18.4), at(21, 0), at(17, -18.4)], AI, 0.66, 0.6);
      curve([at(14, -17), at(18, 0), at(14, 17)], "#e8c860", 1);
      curve([at(0, -17), at(2, 0), at(0, 17)], "#5c80cc", 1);
    });
  }
  function ties(f) {
    const s = wave(f, 24) * 4;
    part(() => tube([at(23, -18.5), at(26, -6), at(26, 6), at(23, 18.5)], 3, 3, CORD), "band");
    const k = at(27, -14);
    for (const [dx, dy, len, ph] of [[-12, 30, 1, 0], [-24, 22, 0.8, 1.2]]) {
      const bend = s * len + Math.sin(f * TAU / 24 + ph) * 2;
      const end = [k[0] + dx + bend, k[1] + dy];
      part(() => {
        tube([k, [k[0] + dx * 0.55, k[1] + dy * 0.2], [k[0] + dx * 0.85 + bend * 0.4, k[1] + dy * 0.65], end], 2.2, 2.2, CORD);
        ell(end[0], end[1], 3.6, 3, CORD);
        for (let i = -3; i <= 3; i++) line(end[0] + i * 0.6, end[1] + 2, end[0] + i * 1.7 + bend * 0.5, end[1] + 14 - Math.abs(i), i % 2 ? "#c81c34" : "#ee3c44");
        line(end[0] - 3, end[1] + 2, end[0] + 3, end[1] + 2, "#f0c848", 2);
      }, null, 0, 0, "#3a0410");
    }
    part(() => {
      ell(k[0] + 7, k[1] - 6, 6, 3.6, CORD, -0.5);
      ell(k[0] - 6, k[1] - 3, 6, 3.6, CORD, 0.8);
      ell(k[0], k[1], 4.6, 4.6, CORD);
      ell(k[0] + 7, k[1] - 6, 2.4, 1.2, "#4c0414", -0.5);
    });
  }

  function scene(f) {
    part(bag, "bag", 0, 0, "");
    part(() => ties(f % 24), "ties" + f % 24, 0, 0, "");
    twinkle(f, 6, 116, 18, 7, "#ffe9a0");
    twinkle(f, 24, 88, 96, 6, "#ffc0d4");
    twinkle(f, 38, 68, 136, 5, "#a8c8ff");
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48;
      const x = 138 - t * 22 + Math.sin(t * TAU + i) * 6 + (i % 2) * 8, y = 58 + t * 84;
      part(() => ell(x, y, 3.4, 2, PINK, t * TAU + i), null, 0, 0, "#8c2c54");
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
return sport_kendo_shinai_bag_hi;
},
function(){
const cloth_mexican_charro_jacket_hi = (() => {
  // 銀の飾りボタンが並ぶ黒の短丈マリアッチ上着　12fps・48コマ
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

  const CLOTH = M("07060d 100e19 1b1827 2a2639 3f3a52 5c5672", "twill", 0.3);
  const LINING = M("2a0a18 4c1022 74182c 9c2638", "soft");
  const SILVER = M("3a4264 6c7898 a4b0c8 d8e0ee ffffff", "soft", 2);
  const SHIRT = M("8890ac b4bcd0 dce2ee f8faff ffffff", "soft");
  const RED = M("4a0610 8a0e20 c81c30 ee4040 ff8874", "soft", 0.8);
  const WHITE = "#e8ecf6", DIMW = "#9aa2c0";

  function button(x, y, r) {
    part(() => {
      ell(x, y, r, r, SILVER);
      if (r > 3) { ell(x, y, r - 1.8, r - 1.8, "#8a96b4"); ell(x - 0.5, y - 0.5, r - 2.6, r - 2.6, "#e8eef8"); }
      px(x - r * 0.45, y - r * 0.45, "#ffffff");
    }, null, 0, 0, "#10142a");
  }
  // 唐草の刺繍：曲線に沿って葉と渦を付ける
  function vine(p) {
    const s = spline(p, 12);
    path(s, WHITE, 1);
    for (let i = 5, k = 0; i < s.length - 3; i += 7, k++) {
      const [x, y] = s[i], [nx, ny] = s[i + 2];
      const a = Math.atan2(ny - y, nx - x) + (k % 2 ? 1.25 : -1.25);
      const ex = x + Math.cos(a) * 4.6, ey = y + Math.sin(a) * 4.6;
      ell((x + ex) / 2, (y + ey) / 2, 2.6, 1.3, k % 2 ? WHITE : DIMW, a);
      px(ex + Math.cos(a + 1.6) * 2, ey + Math.sin(a + 1.6) * 2, WHITE);
    }
  }
  function sleeve(s) {
    const X = x => 82 + s * x * 0.93;
    part(() => {
      tube([[X(36), 46], [X(52), 70], [X(58), 100], [X(60), 122]], 15, 10.4, CLOTH);
      curve([[X(44), 74], [X(52), 82], [X(62), 82]], "#07060d", 2);
      curve([[X(48), 90], [X(56), 96], [X(64), 96]], "#4a4462", 1);
      vine([[X(33), 40], [X(46), 50], [X(50), 66], [X(56), 76]]);
    });
    part(() => {
      tube([[X(60), 112], [X(60.5), 131]], 11.4, 11, CLOTH);
      path([[X(50), 113], [X(70), 111]], WHITE, 2);
      vine([[X(51), 119], [X(57), 124], [X(55), 131]]);
      path([[X(50), 135], [X(71), 133]], WHITE, 2);
    });
    for (let i = 0; i < 4; i++) button(X(66 - i * 0.3), 112 + i * 7, 3.4);
    part(() => {
      tube([[X(60), 137], [X(60), 141]], 8, 7, SHIRT);
    });
  }
  function half(s) {
    const X = x => 82 + s * x * 0.93;
    part(() => {
      poly([[X(12), 27], [X(30), 32], [X(46), 44], [X(38), 66], [X(36), 118], [X(20), 123], [X(5), 112], [X(8), 70], [X(14), 48]], CLOTH, s < 0 ? 0.62 : 0.42, 0.5, 0.5, 0.8, 0.24);
      curve([[X(34), 70], [X(28), 90], [X(32), 108]], "#07060d", 2);
      vine([[X(34), 112], [X(24), 116], [X(12), 111], [X(12), 100], [X(19), 98]]);
      vine([[X(14), 52], [X(12), 72], [X(10), 92], [X(8), 110]]);
      vine([[X(22), 38], [X(32), 44], [X(34), 56], [X(27), 60], [X(26), 52]]);
      path([[X(6), 111], [X(20), 121], [X(35), 116]], WHITE, 1);
    });
    part(() => {
      poly([[X(10), 27], [X(24), 32], [X(27), 48], [X(20), 46], [X(22), 52], [X(9), 76]], CLOTH, 0.74, 0.4);
      path([[X(10), 29], [X(23), 33], [X(26), 46], [X(20), 45], [X(21), 52], [X(10), 72]], WHITE, 1);
    });
    for (let i = 0; i < 5; i++) button(X(15 - i * 1.5), 62 + i * 11.5, 3.8);
  }
  function jacket() {
    part(() => poly([[62, 24], [102, 24], [96, 80], [90, 112], [74, 112], [68, 80]], LINING, 0.5, 0.4, 0, 1, 0));
    part(() => {
      poly([[70, 24], [94, 24], [92, 76], [86, 108], [78, 108], [72, 76]], SHIRT, 0.72, 0.5, 0.8, 0.4);
      line(82, 42, 82, 104, "#b4bcd0");
      for (let y = 52; y <= 100; y += 12) ell(84, y, 1.4, 1.4, "#8890ac");
      for (const x of [76, 79, 86, 89]) line(x, 46, x + (x < 82 ? 1 : -1), 90, "#dce2ee");
    });
    sleeve(-1); sleeve(1);
    half(-1); half(1);
    part(() => {
      poly([[68, 18], [82, 30], [74, 38], [64, 26]], SHIRT, 0.82, 0.3);
      poly([[96, 18], [82, 30], [90, 38], [100, 26]], SHIRT, 0.68, 0.3);
    });
    part(() => {
      tube([[80, 36], [74, 48], [70, 62]], 3.6, 4.6, RED);
      tube([[84, 36], [91, 47], [93, 60]], 3.6, 4.6, RED);
      poly([[82, 34], [66, 26], [63, 34], [66, 42]], RED, 0.62, 0.6);
      poly([[82, 34], [98, 26], [101, 34], [98, 42]], RED, 0.52, 0.6);
      ell(82, 34, 5, 5.4, RED);
      line(68, 31, 76, 34, "#8a0e20"); line(96, 31, 88, 34, "#8a0e20");
    });
  }

  function scene(f) {
    if (!cache.has("jacket")) {
      const keep = g.slice();
      part(jacket, "jacket", 0, 0, "");
      g.set(keep);
    }
    // 裾ほど大きく揺れる
    const sp = cache.get("jacket"), s = wave(f, 24) * 3, hop = Math.round(-Math.abs(wave(f, 24)) * 2);
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], y = i / N | 0;
      fb[i + Math.round(s * (y - 20) / 120) + hop * N] = sp.val[k];
    }
    const glints = [[68, 62], [96, 74], [21, 112], [143, 126], [62, 108], [103, 85], [22, 126], [141, 112]];
    for (let i = 0; i < glints.length; i++) {
      const [x, y] = glints[i];
      twinkle(f, i * 6, x + Math.round(s * (y - 20) / 120), y + hop, 7, "#bcd0ff", 10);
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
return cloth_mexican_charro_jacket_hi;
},
function(){
const drink_spanish_clara_lemon_beer_hi = (() => {
  // ビールとレモン炭酸を半々で割る涼やか杯　12fps・48コマ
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

  const BEER = M("a85a04 d68a0a f2b414 ffd430 ffe866 fff6a8 fffcdc", "flat", 1);
  const FOAM = M("a89070 cdb894 e8dcc0 f8f2e2 ffffff", "soft", 0.4);
  const GLASS = M("3a5c86 6690b4 98c0d8 c8e6f2 f4ffff", "flat", 1);
  const RIND = M("a86c00 d89c00 ffcc10 ffe438 fff680", "grain", 0.8);
  const PULP = M("d8a418 f8d038 ffe870 fff6b0 fffce0", "soft");

  // グラス内側の半幅
  const PROFILE = [[40, 33], [50, 30], [58, 29], [68, 33], [80, 36], [92, 33], [102, 25], [110, 13], [114, 5]];
  function half(y) {
    for (let i = 1; i < PROFILE.length; i++) {
      const [y0, w0] = PROFILE[i - 1], [y1, w1] = PROFILE[i];
      if (y <= y1) return w0 + (w1 - w0) * (y - y0) / (y1 - y0);
    }
    return 4;
  }
  function glassBody() {
    part(() => {
      // 台座と脚
      ell(80, 147, 30, 6.4, GLASS);
      ell(80, 145, 17, 3, "#e8fcff");
      poly([[76, 112], [84, 112], [83, 138], [87, 145], [73, 145], [77, 138]], GLASS, 0.6, 1, 1, 0, 0.1);
      line(78, 118, 78, 137, "#ffffff");
      ell(80, 120, 5.6, 4, GLASS);
    });
    part(() => {
      area(40, 40, 120, 116, BEER, (x, y) => {
        const w = half(y), u = (x - 80) / w;
        if (Math.abs(u) > 1) return null;
        let t = 0.58 + Math.pow(Math.abs(u), 3) * -0.34 + (u > 0.3 && u < 0.72 ? 0.2 : 0) - (u < -0.6 ? 0.06 : 0);
        t += (y - 78) / 190;
        return t;
      });
      for (const s of [-1, 1]) {
        const p = [];
        for (let y = 40; y <= 114; y += 2) p.push([80 + s * (half(y) + 1.6), y]);
        path(p, s < 0 ? "#dff6ff" : "#7aa8cc", 3);
      }
    }, null, 0, 0, "#27466e");
    part(() => {
      const p = [];
      for (let y = 52; y <= 100; y += 3) p.push([80 - half(y) + 6, y]);
      path(p, "#fffce0", 3);
      path([[80 + half(62) - 7, 62], [80 + half(74) - 7, 74]], "#fff6a8", 2);
      line(80 - half(104) + 5, 103, 74, 109, "#fffce0", 2);
    }, null, 0, 0, "");
  }
  function foam(f) {
    const b = wave(f, 16);
    const puffs = [[55, 42, 11], [105, 42, 10], [66, 34, 13], [92, 33, 12], [79, 29, 14], [74, 43, 11], [90, 44, 11]];
    for (let i = 0; i < puffs.length; i++) {
      const [x, y, r] = puffs[i];
      part(() => ell(x, y - b * (i > 1 && i < 5 ? 2.4 : 1), r + Math.sin(f * TAU / 16 + i) * 0.7, r * 0.8, FOAM), null, 0, 0, "#9a7c58");
    }
    part(() => {
      area(46, 40, 114, 56, FOAM, (x, y) => {
        const low = 51 + Math.sin(x * 0.33) * 2.6 + Math.sin(x * 0.13 + 1) * 2;
        if (Math.abs(x - 80) > half(y) + 1 || y > low || y < 42) return null;
        return 0.78 - (y - 42) / 24 - (x - 80) / 150;
      });
      for (let i = 0; i < 46; i++) {
        const x = 50 + hash(i, 51) * 60, y = 28 + hash(52, i) * 24;
        const r = 0.7 + hash(i, 53) * 1.3;
        ell(x, y - b, r, r, "#e8dcc0"); px(x, y - b - 1, "#ffffff");
      }
    }, null, 0, 0, "");
  }
  function lemon() {
    const cx = 113, cy = 36;
    part(() => {
      area(cx - 26, cy - 26, cx + 26, cy + 26, RIND, (x, y) => {
        const d = Math.hypot(x - cx, y - cy) / 24;
        if (d > 1 || (x - cx) * 0.55 + (y - cy) * 0.84 > 6) return null;
        return 0.6 - (x - cx) / 70 - (y - cy) / 60;
      });
      area(cx - 22, cy - 22, cx + 22, cy + 22, PULP, (x, y) => {
        const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx);
        if (d > 19.5 || (x - cx) * 0.55 + (y - cy) * 0.84 > 3.4) return null;
        if (d > 17 || d < 2.6) return 0.95;
        const seg = ((a * 9 / TAU) % 1 + 1) % 1;
        if (seg < 0.1) return 0.95;
        return 0.36 + Math.sin(d * 0.9 + seg * 9) * 0.1 + (hash(x, y) > 0.86 ? 0.28 : 0);
      });
    }, null, 0, 0, "#7a4c00");
  }

  function scene(f) {
    part(glassBody, "glass", 0, 0, "");
    // 昇る泡
    for (let i = 0; i < 24; i++) {
      const t = ((f + i * 7) % 24) / 24;
      const base = 108 - hash(i, 61) * 16, y = base - t * (base - 54);
      const x = 80 + (hash(61, i) - 0.5) * 1.5 * half(y) + Math.sin(t * TAU + i) * 1.4;
      const r = i % 4 === 0 ? 2.4 : i % 2 ? 1.5 : 0.8;
      ell(x, y, r, r, "#fffbe0");
      if (r > 2) { ell(x + 0.5, y + 0.5, 1.2, 1.2, "#ffd430"); px(x - 1, y - 1, "#ffffff"); }
    }
    part(() => foam(f % 16), "foam" + f % 16, 0, 0, "");
    part(lemon, "lemon", 0, Math.round(-wave(f, 16)), "");
    // ふちから落ちる水滴
    const t = f % 48;
    const dy = t < 24 ? 0 : (t - 24) * (t - 24) * 0.12;
    if (dy < 56) part(() => { const x = 80 - half(62 + dy * 0.6) - 3, y = 62 + dy; ell(x, y + 2, 2.4, 3, "#c8eeff"); line(x, y - 3, x, y, "#c8eeff"); px(x - 1, y + 1, "#ffffff"); }, null, 0, 0, "#3a5c86");
    twinkle(f, 4, 54, 72, 8, "#fff0a0");
    twinkle(f, 22, 104, 92, 6, "#fff0a0");
    twinkle(f, 36, 134, 64, 5, "#fff0a0");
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
return drink_spanish_clara_lemon_beer_hi;
},
function(){
const toy_rubber_band_paddle_boat_hi = (() => {
  // 輪ゴムのねじれで進む木製外輪お風呂ボート　12fps・48コマ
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

  const WOOD = M("4a2008 7a3c10 a86018 d08828 eeb050 ffd484 ffeab4", "wood", 0.5);
  const DARK = M("34160a 582810 7c3c18 a05824", "wood");
  const ROOF = M("5a0810 941420 cc2830 f04c40 ff9478", "soft", 0.8);
  const BAND = M("9a6400 d89800 ffd418 fff27a", "flat", 1);
  const WATER = M("0c3a78 1660a8 228cc8 40b4de 80d8ee d4f6fc", "soft");
  const BRASS = M("7a4a08 c08414 f0c030 fff29a", "flat", 1.4);

  const WX = 42, WY = 112;
  function paddle(a) {
    for (let k = 0; k < 6; k++) {
      const an = a + k * TAU / 6, c = Math.cos(an), s = Math.sin(an);
      const q = (r, w) => [WX + c * r - s * w, WY + s * r + c * w];
      part(() => {
        poly([q(5, -2.6), q(14, -2.6), q(14, 2.6), q(5, 2.6)], DARK, 0.6, 0.5);
        poly([q(13, -7), q(25, -7), q(25, 7), q(13, 7)], WOOD, 0.56 - s * 0.14, 0.5, 0.6, 0.8, 0.28);
        const a0 = q(16, -5), a1 = q(16, 5);
        line(a0[0], a0[1], a1[0], a1[1], "#a86018");
      });
    }
    part(() => {
      ell(WX, WY, 8.4, 8.4, WOOD);
      ell(WX, WY, 3, 3, "#4a2008");
      px(WX - 1, WY - 1, "#ffd484");
    });
  }
  function hull() {
    part(() => {
      poly([[52, 98], [124, 98], [151, 101], [144, 116], [128, 130], [68, 132], [62, 124], [52, 122]], WOOD, 0.6, 0.75, 0.15, 1, 0.22);
      curve([[56, 108], [96, 110], [130, 108], [149, 105]], "#7a3c10", 1);
      curve([[62, 118], [96, 121], [128, 118], [142, 115]], "#7a3c10", 1);
      line(53, 100, 150, 102, "#ffeab4", 2);
      for (const x of [68, 96, 124]) { ell(x, 114, 2.2, 2.2, BRASS); px(x - 1, 113, "#fffce0"); }
      curve([[68, 128], [98, 129], [126, 126], [142, 118]], "#d02830", 3);
    });
    // 船室
    part(() => {
      poly([[78, 74], [112, 74], [112, 98], [78, 98]], WOOD, 0.74, 0.5, 0.8, 0.4);
      for (let y = 80; y < 98; y += 6) line(79, y, 111, y, "#d08828");
      ell(95, 85, 8.6, 8.6, BRASS);
      ell(95, 85, 5.8, 5.8, M("0c3a78 2478c0 60c0ee c8f4ff", "flat", 1));
      line(95, 80, 95, 90, "#c08414"); line(90, 85, 100, 85, "#c08414");
      px(92, 82, "#ffffff"); px(93, 82, "#ffffff");
    });
    part(() => {
      poly([[72, 74], [82, 61], [110, 61], [120, 74]], ROOF, 0.58, 0.6, 0.3, 1, 0.24);
      line(73, 73, 119, 73, "#ff9478");
      for (let x = 82; x <= 110; x += 7) line(x, 63, x + (x - 96) * 0.35, 72, "#941420");
    });
    part(() => {
      tube([[124, 98], [124, 80]], 4.4, 4, DARK);
      tube([[124, 82], [124, 79]], 6, 6, ROOF);
    });
  }
  function scene(f) {
    const dy = Math.round(wave(f, 24) * 1.6);
    // 煙突から出る丸い湯気
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const r = 2 + Math.sin(t * Math.PI) * 5;
      if (t < 0.92) part(() => ell(124 - t * 4 + Math.sin(t * TAU) * 3, 72 - t * 40, r, r * 0.86, M("9aa8c8 c8d4ea eef4ff ffffff", "soft")), null, 0, 0, "#64749c");
    }
    // 旗竿と旗
    part(() => {
      tube([[95, 62], [95, 22]], 2, 2, DARK);
      ell(95, 20, 3.4, 3.4, BRASS);
    }, "pole", 0, dy);
    part(() => {
      const q = f % 12;
      area(62, 22, 94, 46, ROOF, (x, y) => {
        const u = (94 - x) / 30, sh = Math.sin(u * 6 - q * TAU / 12) * 3 * u;
        const v = y - 24 - sh - u * 2;
        if (u < 0 || u > 1 || v < 0 || v > 17 - u * 5) return null;
        return (Math.floor(v / 4.4) % 2 ? 0.9 : 0.55) + Math.cos(u * 6 - q * TAU / 12) * 0.18;
      });
    }, "flag" + f % 12, 0, dy);
    part(hull, "hull", 0, dy, "");
    // 軸受けの腕と輪ゴム
    part(() => {
      tube([[56, 101], [WX, WY - 2]], 3.6, 3.6, DARK);
    }, "arm", 0, dy);
    part(() => paddle((f % 8) * TAU / 48), "wheel" + f % 8, 0, dy, "");
    part(() => {
      const tw = (f % 8) / 8;
      for (const s of [-1, 1]) {
        curve([[60, 98 + s * 2], [52, 105 + s * 4], [WX + 2, WY + s * 3]], "#ffd418", 2);
        for (let i = 0; i < 4; i++) {
          const u = (i + tw) / 4;
          px(60 - u * 17, 98 + u * 13 + s * (2 + Math.sin(u * Math.PI) * 3), "#fff27a");
        }
      }
      ell(WX, WY, 4, 4, BAND);
      ell(60, 98, 3.4, 3.4, BAND);
    }, "band" + f % 8, 0, dy, "#7a4c00");
    // 水面
    part(() => {
      area(11, 122, 153, 154, WATER, (x, y) => {
        const top = 127 + Math.sin(x * 0.13 - f * TAU / 24) * 2.6;
        if (y < top || y > 152 - Math.pow(Math.abs(x - 82) / 74, 6) * 18) return null;
        if (y < top + 2) return 0.95;
        const r = Math.sin(x * 0.2 + y * 0.7 + f * TAU / 12) + Math.sin(x * 0.08 - y * 0.4);
        return 0.6 - (y - 128) / 58 + (r > 1.2 ? 0.34 : r < -1.3 ? -0.16 : 0);
      });
    }, "water" + f % 24);
    // ばしゃばしゃ跳ねる水しぶき
    for (let i = 0; i < 16; i++) {
      const t = ((f + i * 5) % 16) / 16;
      const vx = -4 - hash(i, 71) * 22, h = 14 + hash(71, i) * 30;
      const x = 40 + vx * t + (i % 4) * 4, y = 128 - Math.sin(t * Math.PI) * h;
      const r = t < 0.5 ? 2.4 - (i % 3) * 0.5 : 1.2;
      part(() => { ell(x, y, r, r * 1.15, "#d4f6fc"); px(x - 1, y - 1, "#ffffff"); }, null, 0, 0, "#1660a8");
    }
    part(() => {
      for (let i = 0; i < 8; i++) ell(22 + i * 6, 129 + Math.sin(f * TAU / 8 + i * 2) * 2, 4.6, 2.6, i % 2 ? "#ffffff" : "#b8ecf8");
    }, "churn" + f % 8, 0, 0, "#228cc8");
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 6) % 24) / 24;
      curve([[147 - t * 2, 132 + i], [151, 136 + i + t * 4], [144 - t * 10, 139 + t * 6]], t < 0.5 ? "#d4f6fc" : "#80d8ee", 1);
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
return toy_rubber_band_paddle_boat_hi;
},
function(){
const deco_japanese_sensu_stand_hi = (() => {
  // 金地に波と松が描かれた飾り扇子と黒塗台　12fps・48コマ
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

  const GOLD = M("6c3c06 9c5e0a c8881a e6ac2c f8d04c ffe880 fff8c8", "paper", 0.6);
  const LAC = M("07050a 100c14 1e1824 342a3c 5a4a66", "soft", 1.5);
  const BONE = M("120a10 2a1820 482830 6c4040", "soft", 1);
  const WAVE = M("06204c 0c3c80 1660b0 2c8cd0 5cb8e8", "flat");
  const PINE = M("062414 0c3c20 185a30 2a7c40 48a050 7cc468", "grain");
  const BARK = M("2a140c 4a2414 6c3820 8e5030", "wood");
  const RED = M("6c0a14 b01c20 e4402c ff7a50", "flat", 0.8);
  const TRIM = M("8a5a14 d0982c f8d058 fff4b0", "flat", 1.3);

  const CX = 82, CY = 124, R0 = 38, R1 = 72, A0 = Math.PI * 1.08, A1 = Math.PI * 1.92;
  const polar = (a, r) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r];

  function paper() {
    area(8, 40, 156, 118, GOLD, (x, y) => {
      const r = Math.hypot(x - CX, y - CY);
      let a = Math.atan2(y - CY, x - CX); if (a < 0) a += TAU;
      if (r < R0 || r > R1 || a < A0 || a > A1) return null;
      const k = (a - A0) / (A1 - A0) * 18, fold = k - Math.floor(k);
      return 0.66 - (Math.floor(k) % 2 ? 0.14 : 0) - (fold < 0.08 ? 0.16 : 0) - (a - A0) / 12 + (r > R1 - 2 ? 0.2 : 0) + (hash(x >> 1, y >> 1) > 0.95 ? 0.22 : 0);
    });
    // 扇面の中だけに描く波
    const clip = (x, y) => {
      const r = Math.hypot(x - CX, y - CY);
      let a = Math.atan2(y - CY, x - CX); if (a < 0) a += TAU;
      return r > R0 + 1 && r < R1 - 2 && a > A0 + 0.03 && a < A1 - 0.03;
    };
    const wet = (x, y, c) => { if (clip(x, y)) px(x, y, c); };
    for (const [wx, wy, wr] of [[30, 92, 12], [50, 87, 14], [71, 90, 11], [42, 100, 12], [62, 101, 10]]) {
      for (let y = wy - wr; y <= wy + 14; y++) {
        for (let x = wx - wr; x <= wx + wr; x++) {
          const d = Math.hypot(x - wx, y - wy);
          if (d > wr || !clip(x, y)) continue;
          const ring = Math.floor((wr - d) / 3);
          put(x, y, ring === 0 ? hex("#f4fcff") : shade(WAVE, ring % 2 ? 0.34 + (wx - x) / 40 : 0.78, x, y));
        }
      }
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * 1.05 + i * 0.24;
        for (const [dr, s] of [[2.4, 1.6], [4.6, 0.8]]) {
          const x = wx + Math.cos(a) * (wr + dr), y = wy + Math.sin(a) * (wr + dr);
          if (clip(x, y)) ell(x, y, s, s, "#f4fcff");
        }
      }
    }
    // 松
    for (let y = 56; y < 96; y += 1) for (let x = 100; x < 142; x += 1) {
      const t = (y - 58) / 36, bx = 132 - t * 14 + Math.sin(t * 5) * 3;
      if (Math.abs(x - bx) < 1.4 + t * 2.4 && clip(x, y)) put(x, y, shade(BARK, x < bx ? 0.8 : 0.35, x, y));
    }
    for (const [px0, py0, rx] of [[98, 62, 17], [120, 60, 15], [109, 76, 18], [133, 83, 13], [118, 91, 14]]) {
      part(() => {
        for (let y = py0 - 8; y <= py0 + 3; y++) {
          for (let x = px0 - rx; x <= px0 + rx; x++) {
            const u = (x - px0) / rx, v = (y - py0) / (y < py0 ? 8 : 3);
            if (u * u + v * v > 1 || !clip(x, y)) continue;
            const needle = ((x + (y >> 1)) % 3 === 0 ? 0.2 : (x - (y >> 1)) % 4 === 0 ? -0.18 : 0);
            put(x, y, shade(PINE, 0.54 - v * 0.34 - u * 0.14 + needle, x, y));
          }
        }
      }, null, 0, 0, "#04180c");
    }
    // 旭日
    part(() => { ell(84, 66, 10, 10, RED); curve([[78, 64], [80, 60], [85, 58]], "#ffb088", 1); }, null, 0, 0, "#7a2408");
  }
  function fan() {
    // 中骨
    for (let i = 0; i <= 12; i++) {
      const a = A0 + 0.02 + (A1 - A0 - 0.04) * i / 12;
      part(() => tube([[CX, CY], polar(a, R0 + 2)], 2.2, 1.6, BONE));
    }
    part(paper);
    part(() => {
      const top = [], low = [];
      for (let i = 0; i <= 40; i++) { const a = A0 + (A1 - A0) * i / 40; top.push(polar(a, R1)); low.push(polar(a, R0)); }
      path(top, "#fff4b0", 2);
      path(low, "#9c5e0a", 2);
    }, null, 0, 0, "");
    // 親骨
    for (const a of [A0 - 0.015, A1 + 0.015]) part(() => tube([[CX, CY], polar(a, R1 + 1)], 3, 2.6, BONE));
    part(() => { ell(CX, CY, 5.4, 5.4, TRIM); ell(CX, CY, 1.8, 1.8, "#4a2a08"); });
  }
  function stand() {
    part(() => {
      tube([[52, 112], [56, 126], [60, 138]], 4.4, 4.4, LAC);
      tube([[112, 112], [108, 126], [104, 138]], 4.4, 4.4, LAC);
    });
    part(() => {
      poly([[58, 124], [106, 124], [102, 134], [62, 134]], LAC, 0.56, 0.6);
      line(64, 129, 100, 129, "#d0982c", 2);
      for (const x of [70, 82, 94]) ell(x, 129, 2.4, 2.4, TRIM);
    });
    part(() => {
      poly([[36, 136], [128, 136], [138, 144], [26, 144]], LAC, 0.74, 0.3);
      poly([[26, 144], [138, 144], [138, 150], [26, 150]], LAC, 0.32, 0.4, 1, 0, 0.16);
      line(30, 144, 134, 144, "#8a74a0");
      line(30, 147, 134, 147, "#d0982c", 2);
      line(48, 138, 90, 138, "#8a74a0");
      for (const x of [34, 130]) ell(x, 147, 2.6, 2, TRIM);
    });
    part(() => {
      poly([[30, 150], [44, 150], [41, 155], [32, 155]], LAC, 0.4, 0.4);
      poly([[120, 150], [134, 150], [132, 155], [123, 155]], LAC, 0.3, 0.4);
    });
  }

  function scene(f) {
    part(fan, "fan", 0, 0, "");
    sheen("fan", -20 + f * 5.4, 20, 0.7, 0.7);
    part(stand, "stand", 0, 0, "");
    part(() => { ell(CX, CY, 5.4, 5.4, TRIM); ell(CX, CY, 1.8, 1.8, "#4a2a08"); }, "pivot");
    sheen("stand", -10 + f * 5.4, 8, 0.6, 0.7);
    twinkle(f, 8, 38, 70, 7, "#ffe880");
    twinkle(f, 20, 90, 54, 8, "#ffe880");
    twinkle(f, 32, 142, 84, 6, "#ffe880");
    twinkle(f, 42, 100, 147, 5, "#ffe880");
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
return deco_japanese_sensu_stand_hi;
},
function(){
const mat_raw_leather_brass_eyelets_hi = (() => {
  // 靴紐や鞄に打つ真鍮と銀のハトメ金具粒　12fps・48コマ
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

  const HIDE = M("2e1208 4e2410 713818 955022 b86c32 d89050 f0b478", "leather", 0.3);
  const INNER = M("4a2410 6a3818 8a5024 a86a34 c28648", "leather");
  const BR = M("4a2604 804a08 b87810 e4a820 ffd448 fff08c fffbe0", "flat", 1);
  const SV = M("262c48 4a5478 78849e a8b4c8 d4dce8 f4f8ff ffffff", "flat", 1);

  // 寝かせた平たい輪（ドーナツ型の金具）
  function ring(x, y, r, m, tilt) {
    const ry = r * tilt, hole = 0.46, n = m.r.length - 1;
    part(() => {
      ell(x, y + 2.6, r, ry, m.r[2]);
      ell(x, y + 1.4, r, ry, m.r[3]);
      for (let j = Math.floor(y - ry); j <= y + ry; j++) {
        for (let i = Math.floor(x - r); i <= x + r; i++) {
          const u = (i - x) / (r + 0.3), v = (j - y) / (ry + 0.3), d = Math.hypot(u, v);
          if (d > 1 || d < hole) continue;
          const q = (d - hole) / (1 - hole) * 2 - 1;
          const a = Math.atan2(v, u), nx = Math.cos(a) * q * 0.8, ny = Math.sin(a) * q * 0.8;
          let t = 0.54 - 0.34 * nx - 0.42 * ny + Math.cos(a + 2.2) * 0.14;
          if (q > -0.35 && q < 0.1 && Math.cos(a - 4.1) > 0.7) t += 0.34;
          if (q > 0.1 && Math.cos(a - 0.9) > 0.86) t += 0.3;
          put(i, j, m.r[Math.max(0, Math.min(n, Math.round(t * n)))]);
        }
      }
      // 穴の奥の内壁
      for (let j = Math.floor(y - ry); j <= y + ry; j++) {
        for (let i = Math.floor(x - r); i <= x + r; i++) {
          const u = (i - x) / (r * hole + 0.3), v = (j - y) / (ry * hole + 0.3);
          if (u * u + v * v > 1) continue;
          const low = Math.hypot(u, (j - y - 3) / (ry * hole + 0.3));
          put(i, j, low > 1 ? m.r[u > 0 ? 2 : 1] : hex("#3a1c0c"));
        }
      }
    }, null, 0, 0, "#1c0c08");
  }
  const LIST = [
    [54, 60, 13, 0, 0.72], [79, 52, 11, 1, 0.66], [104, 58, 14, 0, 0.7], [126, 72, 11, 1, 0.74],
    [35, 77, 12, 1, 0.7], [62, 78, 15, 1, 0.68], [91, 74, 10, 0, 0.8], [113, 85, 15, 1, 0.64],
    [44, 98, 14, 0, 0.7], [78, 92, 13, 0, 0.66], [97, 97, 9, 1, 0.82], [128, 99, 12, 0, 0.7],
    [64, 108, 11, 1, 0.76], [87, 112, 15, 0, 0.66], [112, 111, 12, 1, 0.72]
  ];

  function dish() {
    part(() => {
      ell(82, 96, 72, 52, HIDE);
    });
    part(() => {
      ell(82, 86, 72, 50, HIDE);
    });
    part(() => {
      area(16, 40, 148, 132, INNER, (x, y) => {
        const d = Math.hypot((x - 82) / 63, (y - 87) / 42);
        if (d > 1) return null;
        const top = Math.hypot((x - 82) / 63, (y - 96) / 42);
        return top > 1 ? 0.14 : 0.62 - (1 - (y - 45) / 84) * 0.3 + (x - 82) / 500;
      });
    }, null, 0, 0, "#3a1a0a");
    // 縁の手縫い
    for (let i = 0; i < 52; i++) {
      const a = i * TAU / 52, b = a + 0.055;
      line(82 + Math.cos(a) * 67.6, 86.4 + Math.sin(a) * 46, 82 + Math.cos(b) * 67.6, 86.4 + Math.sin(b) * 46, "#ffe0a8", 2);
    }
    curve([[18, 74], [32, 52], [60, 39], [84, 37]], "#f0b478", 2);
    for (let i = 0; i < LIST.length; i++) {
      const [x, y, r, k, t] = LIST[i];
      part(() => ell(x + 3, y + 5, r, r * t, "#4a2410"), null, 0, 0, "");
      ring(x, y, r, k ? SV : BR, t);
    }
  }

  function scene(f) {
    part(dish, "dish", 0, 0, "");
    // 真鍮→銀の順に交互に光る
    const phase = Math.floor(f / 12) % 4, t = f % 12;
    const kind = phase % 2;
    let n = 0;
    for (let i = 0; i < LIST.length; i++) {
      const [x, y, r, k, tl] = LIST[i];
      if (k !== kind) continue;
      if (n++ % 2 !== (phase >> 1)) continue;
      star(x - r * 0.55, y - r * tl * 0.55, 10 * Math.sin((t + 0.8) / 12.6 * Math.PI), k ? "#b8d4ff" : "#ffd448", k ? "#3a4470" : "#8a4a08");
      const sw = -2.9 + t * 0.34;
      for (let j = 0; j < 7; j++) {
        const a = sw + j * 0.11;
        rect(x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * tl * 0.76, 2, 2, "#ffffff");
      }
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
return mat_raw_leather_brass_eyelets_hi;
},
function(){
const inst_orchestra_anvil_bar_hi = (() => {
  // 金床を鉄槌で打って響かせる吹奏楽のアンビル　12fps・48コマ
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

  const IRON = M("12121c 1f2130 33374a 4c5268 6e768e 9aa2b8 d0d8e6", "stone", 1);
  const FACE = M("4c5268 747c94 a2aac0 ccd4e2 f4f8ff", "brush", 1.4);
  const WOOD = M("2e1408 52280e 7c4416 a86424 d08c3c eeb664", "woodv");
  const END = M("7c4416 a86424 d08c3c eeb664 ffd896", "grain");
  const HANDLE = M("4a0410 860c1c c41c2c ee4038 ff8a6c", "woodv", 1);
  const STEEL = M("1a1e30 343c58 56607e 8a94ae c4ccdc ffffff", "brush", 1.6);
  const GOLD = M("8a4a04 cc800c ffb818 ffe050 fff6b0", "flat");

  function anvil() {
    // 木の台
    part(() => {
      poly([[34, 128], [126, 128], [130, 151], [30, 151]], WOOD, 0.56, 0.6, 1, 0.2, 0.18);
      for (const x of [56, 82, 106]) line(x, 132, x + (x - 82) * 0.06, 149, "#2e1408", 2);
      poly([[31, 143], [129, 143], [129, 147], [31, 147]], IRON, 0.5, 0.8, 1, 0, 0);
      for (const x of [40, 68, 94, 120]) ell(x, 145, 1.6, 1.6, "#d0d8e6");
    });
    part(() => {
      poly([[42, 122], [118, 122], [126, 128], [34, 128]], END, 0.66, 0.4);
    });
    // 金床の脚と胴
    part(() => {
      poly([[52, 108], [108, 108], [112, 118], [122, 122], [122, 127], [96, 127], [90, 122], [70, 122], [64, 127], [40, 127], [40, 122], [50, 118]], IRON, 0.54, 0.75, 0.6, 0.8, 0.26);
    });
    part(() => {
      poly([[62, 94], [100, 94], [96, 102], [104, 110], [56, 110], [66, 102]], IRON, 0.46, 0.7, 1, 0.3, 0.2);
    });
    part(() => {
      // 角（左の尖り）と後ろの張り出し
      area(14, 78, 62, 98, IRON, (x, y) => {
        const u = (x - 14) / 46, top = 80 + Math.pow(1 - Math.min(1, u), 2) * 4, bot = 82 + Math.sqrt(Math.min(1, u)) * 15;
        if (y < top || y > bot) return null;
        return 0.86 - (y - top) / (bot - top + 1) * 0.7;
      });
      poly([[58, 80], [138, 80], [138, 90], [112, 92], [100, 97], [62, 97], [58, 94]], IRON, 0.54, 0.7, 0.3, 1, 0.24);
      line(62, 93, 100, 93, "#1f2130");
    });
    part(() => {
      poly([[56, 72], [130, 72], [138, 80], [58, 80]], FACE, 0.66, 0.6, 1, 0.3, 0.14);
      line(59, 79, 136, 79, "#f4f8ff");
      rect(118, 74, 5, 4, "#12121c"); ell(128, 76, 2, 1.6, "#12121c");
      for (let i = 0; i < 22; i++) px(66 + hash(i, 81) * 48, 73 + hash(82, i) * 5, "#747c94");
    });
    part(() => { ell(81, 104, 5.4, 5.4, STEEL); ell(81, 104, 2.4, 2.4, "#1f2130"); });
  }

  function scene(f) {
    const beat = f % 24;
    // 0:打撃 → 持ち上げ → 振り下ろし
    const lift = [0, 0.14, 0.3, 0.2, 0.28, 0.4, 0.5, 0.6, 0.7, 0.78, 0.86, 0.92, 0.97, 1, 1, 1, 1, 1, 0.96, 0.88, 0.72, 0.52, 0.3, 0.1][beat];
    part(anvil, "anvil", 0, beat < 3 ? beat % 2 : 0, "");
    // 金槌
    const px0 = 146, py0 = 66, a = Math.PI + 0.02 + lift * 0.68, len = 60;
    const hx = px0 + Math.cos(a) * len, hy = py0 + Math.sin(a) * len;
    const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    part(() => {
      part(() => {
        tube([[px0, py0], [hx, hy]], 4.6, 3.6, HANDLE);
        const g0 = [px0 + ux * 3, py0 + uy * 3], g1 = [px0 + ux * 19, py0 + uy * 19];
        tube([g0, g1], 5.4, 5, M("1a1420 2e2436 4a3a52 6c5a74", "weave"));
      });
      part(() => {
        const q = (u, v) => [hx + ux * u + vx * v, hy + uy * u + vy * v];
        poly([q(-8, -14), q(8, -14), q(9, -8), q(9, 9), q(10, 12), q(-10, 12), q(-9, 9), q(-9, -8)], STEEL, 0.56, 0.85, 1, 0.3, 0.3);
        const b = q(-9, 7), c = q(9, 7), d = q(-9, -7), e = q(9, -7), h = q(-4, -10), i = q(-4, 4);
        line(b[0], b[1], c[0], c[1], "#1a1e30"); line(d[0], d[1], e[0], e[1], "#1a1e30");
        line(h[0], h[1], i[0], i[1], "#ffffff", 2);
      });
    }, "hammer" + beat, 0, 0, "");
    // 火花と音輪
    if (beat < 14) {
      const t = beat, cx = 84, cy = 72;
      part(() => {
        for (let k = 0; k < 3; k++) {
          const r = 16 + t * 4.4 - k * 11;
          if (r < 14 || r > 56) continue;
          for (let an = Math.PI * 1.02; an < Math.PI * 1.98; an += 0.02) {
            if (Math.cos(an) > 0.42 || Math.abs(Math.cos(an)) < 0.1) continue;
            rect(cx + Math.cos(an) * r, cy + Math.sin(an) * r, r < 36 ? 3 : 2, r < 36 ? 3 : 2, k ? "#ffb818" : "#ffe050");
          }
        }
      }, "ring" + t, 0, 0, "#9a5204");
      for (let i = 0; i < 16; i++) {
        const an = Math.PI * (0.96 + hash(i, 91) * 1.08), sp = 3 + hash(91, i) * 4;
        const x = cx + Math.cos(an) * (7 + t * sp), y = cy + Math.sin(an) * (7 + t * sp) + t * t * 0.3;
        const tail = Math.max(1, 8 - t * 0.6);
        if (t > 7 + i % 6 || x < 12 || x > 152 || y < 14 || y > 120) continue;
        part(() => line(x, y, x - Math.cos(an) * tail, y - Math.sin(an) * tail, t < 4 ? "#fff6b0" : t < 8 ? "#ffe050" : "#ff8a18", 2), null, 0, 0, "#8a3a04");
      }
      if (t < 6) {
        part(() => {
          const r = 17 - t * 2.4, p = [];
          for (let i = 0; i < 16; i++) { const an = i * TAU / 16 + t * 0.2, q = i % 2 ? r * 0.42 : r; p.push([cx + Math.cos(an) * q, cy + Math.sin(an) * q * 0.82]); }
          poly(p, GOLD, 0.7, 0.4, 0, 1, 0);
          ell(cx, cy, r * 0.32, r * 0.26, "#ffffff");
        }, null, 0, 0, "#9a4a04");
      }
    }
    twinkle(f, 14, 40, 86, 7, "#cfe0ff");
    twinkle(f, 18, 124, 75, 6, "#cfe0ff");
    twinkle(f, 40, 70, 75, 5, "#cfe0ff");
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
return inst_orchestra_anvil_bar_hi;
}
]);
