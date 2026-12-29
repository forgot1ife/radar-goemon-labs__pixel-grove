window.pixelBatch("7641-hi",[
function(){
const bg_cranberry_harvest_bog_hi = (() => {
  // 真っ赤な実が一面に浮かぶ秋の収穫湿地　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const sky = M("3470c4 5898e0 88bef0 bcdcfa e8f4ff", "soft");
  const bog = M("0c2450 14386c 205488 3878a8 6ca4c8", "soft");
  const wood = M("2c140c 562a12 85461c b06c2c d89c50", "wood");
  P("frame", () => {
    rr(12, 14, 141, 137, 8, wood, 5);
  });
  P("land", () => {
    for (let y = 19; y <= 145; y++) for (let x = 17; x <= 147; x++) {
      put(x, y, y < 62 ? tone(sky, (y - 19) / 46, x, y) : tone(bog, (y - 62) / -150 + 0.62 + (noise(x * 0.05, y * 0.35) - 0.5) * 0.4, x, y));
    }
    // 遠くの紅葉林
    const trees = ["52140c 8c2410 c83c14 f06c20 ffa844", "6a3804 a86408 e09c10 ffcc30 ffee80", "4c0818 801024 b41c2c e04038 ff8060", "20380c 3c5c14 608420 90ac30 c8d460"];
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 17; i++) {
        const x = 18 + i * 8.2 + (row ? 4 : 0) + hash(i, row) * 3, y = 54 + row * 6 + hash(row, i) * 3, r = 5 + hash(i, 9 + row) * 3;
        const m = M(trees[(i * 3 + row * 2) % (hash(i, row + 4) > 0.8 ? 4 : 3)], "fluff");
        for (const [dx, dy, k] of [[0, 0, 1], [-0.5, 0.35, 0.7], [0.55, 0.3, 0.7], [0.1, -0.55, 0.65]]) {
          const cx = x + dx * r, cy = y + dy * r, rad = r * k;
          if (cx - rad > 17 && cx + rad < 147) ell(cx, cy, rad, rad, m);
          else ell(Math.max(17 + rad, Math.min(147 - rad, cx)), cy, rad, rad, m);
        }
      }
    }
    // 赤い納屋
    poly([104, 49, 115, 40, 126, 49, 126, 63, 104, 63], M("52061c 96101e d82a28 ff5c40", "woodv"), 2);
    curve([101, 50, 115, 38, 129, 50], "#f4f0e8", 2);
    box(111, 52, 8, 11, "#3c0810"); line(111, 52, 118, 62, "#f4f0e8", 1); line(118, 52, 111, 62, "#f4f0e8", 1);
    box(113, 44, 4, 4, "#ffe080");
    // 岸と水面の映り込み
    for (let x = 17; x <= 147; x++) {
      const h = Math.round(Math.sin(x * 0.11) * 1.5);
      box(x, 64 + h, 1, 3, hash(x, 1) > 0.5 ? "#6c8c28" : "#4c6c1c");
      box(x, 67 + h, 1, 1, "#20380c");
    }
    for (let i = 0; i < 150; i++) {
      const x = 19 + hash(i, 31) * 122, y = 69 + hash(31, i) * 11;
      box(x, y, 3 + hash(i, i) * 4, 1, ["#c85428", "#e0a428", "#a02c30", "#d06c20"][i % 4]);
    }
  });
  // 流れる雲
  P(null, () => {
    const cloud = M("9cbcec c8dcf8 ecf4ff ffffff", "soft");
    for (const [x, y, ph] of [[42, 30, 0], [96, 26, 2.4]]) {
      const cx = x + Math.round(Math.sin(a + ph) * 7);
      ell(cx, y + 2, 16, 4.5, cloud); ell(cx - 5, y - 1, 7, 6, cloud); ell(cx + 4, y - 2, 8, 7, cloud);
    }
  });
  // 浮かぶ赤い実（奥から手前へ、波でゆらぐ）
  const reds = [C("#4c0414"), C("#8c0c1c"), C("#c41c24"), C("#f03c2c"), C("#ff8864"), C("#ffe4d8")];
  let list = cache.berries;
  if (!list) {
    list = cache.berries = [];
    let row = 0;
    for (let y = 82; y < 145; y += 2.4 + row * 0.22, row++) {
      const r = 1 + row * 0.19, step = r * 2.05 + 0.6;
      for (let x = 18 + (row % 2) * r, i = 0; x < 147; x += step, i++) {
        if (noise(x * 0.055 + 3, y * 0.12) > 0.69) continue;
        const R = Math.ceil(r), tint = hash(i * 3, row) > 0.8 ? -1 : 0, stamp = [];
        for (let dy = -R; dy <= R + 1; dy++) for (let dx = -R; dx <= R; dx++) {
          const q = (dx * dx + dy * dy) / (r * r + 0.5);
          if (q <= 1) {
            const l = -dx * 0.5 - dy * 0.7, k = q > 0.62 && l < 0 ? 1 : l > r * 0.45 ? 4 : l > -r * 0.2 ? 3 : 2;
            stamp.push(dx, dy, Math.max(0, k + tint));
          } else if ((dx * dx + (dy - 1) * (dy - 1)) / (r * r + 0.5) <= 1) stamp.push(dx, dy, 0);
        }
        if (r > 2) stamp.push(-1, -1, 5);
        list.push([x + (hash(i, row) - 0.5) * 2, y + (hash(row, i) - 0.5) * 2, stamp]);
      }
    }
  }
  for (const b of list) {
    const px = Math.round(b[0] + Math.sin(a + b[1] * 0.11) * 1.2), py = Math.round(b[1] + Math.sin(a - b[0] * 0.085 + b[1] * 0.05) * 1.7), st = b[2];
    for (let k = 0; k < st.length; k += 3) {
      const X = px + st[k], Y = py + st[k + 1];
      if (X >= 17 && X <= 147 && Y <= 145) fb[Y * S + X] = reds[st[k + 2]];
    }
  }
  // 実を寄せる黄色い浮き柵
  P(null, () => {
    const p = [];
    for (let i = 0; i <= 10; i++) { const x = 18 + i * 12.8; p.push(x, 101 - Math.sin(i / 10 * Math.PI) * 17 + Math.sin(a - i * 0.8) * 1.6); }
    tube(p, 2.6, 2.6, M("7a4a04 bc8408 f0bc14 ffe03c fff6a4", "soft", 1));
    for (let i = 2; i < p.length - 2; i += 2) box(p[i] - 1, p[i + 1] - 3, 2, 6, "#8c5c04");
  });
  fx(() => {
    for (let i = 0; i < 5; i++) spark([34, 70, 128, 52, 104][i], [90, 110, 96, 132, 126][i], 4 * pulse(f, i * 10, 12), "#ffffff", "#8c0c1c");
    // 舞う落ち葉
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48, x = 34 + i * 30 + Math.sin(t * TAU + i) * 7, y = 36 + t * 40;
      box(x, y, 3, 2, i % 2 ? "#f08c20" : "#d03c18"); dot(x + 1, y - 1, "#ffc040"); dot(x + 3, y + 1, "#8c2410");
    }
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cranberry_harvest_bog_hi;
},
function(){
const person_snow_globe_artisan_hi = (() => {
  // 小さな雪球に粉雪を封じる笑顔の硝子細工師　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const skin = M("8c4434 bc6c50 e49874 f8bc94 ffd8b8 ffecd8", "soft");
  const hair = M("1c0a08 3c1a10 6a3418 9c5428 cc8040", "streak", 1);
  const shirt = M("8c7c70 bcaa98 e4d4bc f8ecd8 ffffff", "weave");
  const apron = M("081840 10306c 1c509c 3478c8 68a8e8", "weave");
  const brass = M("6a3c08 a8701a dca830 ffd860 fff4b0", "soft", 1.2);
  const shake = Math.round(Math.sin(a * 4) * 2.4 * (f < 24 ? 1 : 0.35));
  const nod = Math.round(Math.sin(a) * 1.2);
  P("torso", () => {
    poly([54, 66, 110, 66, 128, 80, 134, 112, 130, 150, 34, 150, 30, 112, 36, 80], shirt, 10);
    poly([60, 72, 104, 72, 110, 98, 122, 108, 120, 150, 44, 150, 42, 108, 54, 98], apron, 5);
    tube([61, 74, 68, 62], 3, 3, apron); tube([103, 74, 96, 62], 3, 3, apron);
    ell(63, 77, 2.4, 2.4, brass); ell(101, 77, 2.4, 2.4, brass);
    poly([68, 62, 82, 76, 96, 62, 90, 58, 74, 58], shirt, 2);
  });
  // 頭
  P("head", () => {
    ell(82, 37, 29, 25, hair);
    ell(56, 47, 5, 6, skin); ell(108, 47, 5, 6, skin);
    ell(82, 43, 25, 23, skin);
    poly([57, 42, 58, 25, 70, 17, 94, 17, 106, 25, 107, 42, 100, 30, 92, 35, 86, 27, 76, 34, 68, 29, 62, 36], hair, 4);
    curve([66, 23, 76, 19, 88, 20], "#e8a060", 1);
    // 額の拡大ゴーグル
    curve([54, 29, 82, 22, 110, 29], "#3c1a10", 4);
    for (const x of [71, 93]) { ell(x, 25, 8, 7, brass); ell(x, 25, 5, 4.4, M("14485c 2c88a4 68c8d8 c8f4f8", "soft", 1.5)); box(x - 3, 23, 2, 2, "#ffffff"); }
    // にっこり顔
    curve([66, 46, 71, 41, 76, 46], "#2c100c", 2);
    curve([88, 46, 93, 41, 98, 46], "#2c100c", 2);
    ell(63, 52, 5, 3, "#f8908c"); ell(101, 52, 5, 3, "#f8908c");
    poly([73, 54, 91, 54, 87, 61, 82, 63, 77, 61], M("52101c 8c2030 b43844", "soft"), 0);
    line(75, 55, 89, 55, "#ffffff", 2);
    ell(82, 61, 4, 1.6, "#f07080");
    box(81, 49, 3, 2, "#bc6c50");
  }, 0, nod);
  // 両腕
  P("arms", () => {
    for (const s of [-1, 1]) {
      tube([82 + s * 40, 80, 82 + s * 55, 100, 82 + s * 52, 118], 11, 9, shirt);
      tube([82 + s * 52, 118, 82 + s * 40, 126, 82 + s * 30, 122], 7.5, 6, skin);
      curve([82 + s * 58, 112, 82 + s * 50, 116, 82 + s * 45, 122], "#bcaa98", 2);
    }
  });
  // スノードーム
  P("base", () => {
    poly([56, 125, 108, 125, 116, 142, 116, 150, 48, 150, 48, 142], M("2c140c 562a12 85461c b06c2c d89c50 f2c880", "wood", 0.5), 5);
    rr(52, 123, 61, 8, 3, brass, 3);
    rr(68, 136, 29, 9, 2, brass, 2);
    for (let k = 0; k < 4; k++) box(72 + k * 6, 140, 3, 2, "#6a3c08");
  }, shake, 0);
  P("globe", () => {
    ell(82, 100, 31, 29, (x, y, t) => tone(M("1c3c70 2c609c 4890c4 80c0e0 c4ecf8", "soft"), (y - 70) / 90 + 0.2 + (Math.hypot(x - 82, y - 100) > 27 ? 0.34 : 0), x, y));
    // 雪の地面と小さな家
    poly([56, 114, 66, 110, 80, 113, 96, 109, 108, 114, 103, 122, 92, 127, 72, 127, 61, 122], M("8ca4d0 bcd0ec e4f0fc ffffff", "soft"), 4);
    rr(72, 98, 21, 16, 1, M("8c3c04 c4701c e8a048 f8cc80", "woodv"), 2);
    poly([68, 100, 82, 86, 96, 100], M("52061c 96101e d82a28 ff5c40", "soft"), 2);
    curve([68, 99, 82, 86, 96, 99], "#ffffff", 3);
    box(88, 89, 4, 7, "#6a3418"); box(87, 88, 6, 2, "#ffffff");
    box(76, 102, 6, 6, "#ffe878"); line(79, 102, 79, 107, "#8c3c04", 1); line(76, 105, 81, 105, "#8c3c04", 1);
    box(85, 104, 5, 10, "#4c2008");
    for (const [x, y, s] of [[64, 110, 1], [101, 109, 0.8]]) for (let k = 0; k < 3; k++) poly([x - (8 - k * 2) * s, y - k * 6 * s, x, y - (9 + k * 6) * s, x + (8 - k * 2) * s, y - k * 6 * s], M("08241c 104430 1c6c44 34985c", "fluff"), 1);
  }, shake, 0);
  // 舞う粉雪
  for (let i = 0; i < 40; i++) {
    const t = ((f + hash(i, 3) * 48) % 48) / 48, swirl = f < 24 ? Math.sin(a * 2 + i) * 4 : Math.sin(a + i) * 2;
    const x = 82 + (hash(i, 1) - 0.5) * 46 + swirl + shake, y = 75 + t * 46;
    if ((x - 82 - shake) * (x - 82 - shake) / 800 + (y - 100) * (y - 100) / 700 < 1) {
      if (i % 3 === 0) box(x, y, 2, 2, "#ffffff"); else dot(x, y, i % 3 === 1 ? "#ffffff" : "#e0f0ff");
    }
  }
  P("shine", () => {
    curve([57, 98, 61, 84, 72, 76], "#ffffff", 3);
    curve([58, 108, 59, 112], "#ffffff", 2);
    curve([106, 104, 101, 116, 92, 124], "#c4ecf8", 1);
  }, shake, 0);
  P("fingers", () => {
    for (const s of [-1, 1]) {
      ell(82 + s * 32, 117, 6, 8, skin, s * 0.4);
      for (let k = 0; k < 4; k++) cap(82 + s * 33, 108 + k * 5.5, 82 + s * 25, 109 + k * 6, 3, 2.6, skin);
    }
  }, shake, 0);
  fx(() => {
    spark(128, 46, 6 * pulse(f, 6, 16), "#fff6b0", "#a8701a");
    spark(34, 58, 5 * pulse(f, 28, 16), "#fff6b0", "#a8701a");
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return person_snow_globe_artisan_hi;
},
function(){
const wooden_spaghetti_measure_hi = (() => {
  // 一人前から四人前を測る穴あきパスタ計り板　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const wood = M("6c3c1c a4682c d09854 eec484 fce4b4 fff6dc", "wood", 0.3);
  const side = M("3c1c0c 6c3818 9c5c28 c4844c", "wood");
  const pasta = M("8c5408 c48814 ecb830 ffdc60 fff4ac", "soft");
  const sw = Math.sin(a) * 4;
  const holes = [[37, 82, 6, 4], [57, 81, 9, 6], [85, 80, 16, 11], [119, 81, 11.5, 8]];
  // 板より下に抜ける麺
  const strands = [];
  for (let i = 0; i < 46; i++) {
    const u = hash(i, 41) * 2 - 1, v = hash(41, i) * 2 - 1, k = Math.sqrt(Math.max(0, 1 - u * u * 0.9));
    strands.push([85 + u * 14, 80 + v * 9 * k, u, v]);
  }
  strands.sort((p, q) => p[1] - q[1]);
  P(null, () => {
    for (const s of strands) {
      const x = s[0] - sw * 0.35 + s[2] * 2, y = 140 + s[3] * 5 + hash(s[0] | 0, 3) * 5;
      line(s[0], 92, x, y, pasta.r[4 + (hash(s[0] * 7 | 0, 5) * 7 | 0)], 2);
      box(x - 1, y, 2, 2, "#fff4ac");
    }
  });
  P("side", () => {
    poly([12, 82, 20, 68, 40, 62, 128, 61, 146, 69, 153, 84, 146, 99, 128, 108, 40, 107, 22, 101, 12, 93], side, 4);
  }, 0, 9);
  P("board", () => {
    poly([12, 82, 20, 68, 40, 62, 128, 61, 146, 69, 153, 84, 146, 99, 128, 108, 40, 107, 22, 101, 12, 93], wood, 5);
    curve([24, 72, 52, 66, 96, 68, 140, 72], "#c48c48", 1);
    curve([26, 98, 60, 102, 110, 100, 142, 93], "#c48c48", 1);
    ell(20, 85, 4.5, 3.5, "#3c1c0c"); ell(20, 86, 3, 2, "#1c0c04");
    for (const [x, y, rx, ry] of holes) {
      ell(x, y, rx + 2.5, ry + 2, "#a4682c");
      ell(x, y, rx + 1, ry + 0.8, "#fce4b4");
      ell(x, y - 0.6, rx, ry, "#4c2408");
      ell(x, y + 1.4, rx - 1.5, ry - 2, "#200c04");
    }
    // 目盛りの焼き印（人数ぶんの点）
    for (let i = 0; i < 4; i++) for (let k = 0; k <= i; k++) box(holes[i][0] - i * 3 + k * 6 - 1, i === 2 ? 99 : 97, 3, 3, "#6c3818");
  });
  // 穴を通る麺束
  P(null, () => {
    for (const s of strands) {
      const tx = s[0] + sw + s[2] * 4, ty = 16 + s[3] * 6 + hash(s[1] * 9 | 0, 2) * 7;
      const shade = 4 + (hash(s[0] * 7 | 0, 5) * 7 | 0) - (s[2] > 0.5 ? 2 : 0);
      line(tx, ty, s[0], s[1], pasta.r[Math.max(0, shade)], 2);
      line(tx - 1, ty + 2, s[0] - 1, s[1] - 2, pasta.r[Math.max(0, shade - 3)], 1);
      box(tx - 1, ty - 1, 2, 2, "#fff8cc");
    }
  });
  P("lipfront", () => {
    const p = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI; p.push(85 + Math.cos(t) * 17, 80 + Math.sin(t) * 11.5); }
    tube(p, 2.2, 2.2, wood);
  });
  fx(() => {
    spark(136, 66, 5 * pulse(f, 8, 16), "#ffffff", "#a4682c");
    spark(68, 28, 4 * pulse(f, 30, 14), "#ffffff", "#c48814");
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_spaghetti_measure_hi;
},
function(){
const fx_honey_splash_drop_hi = (() => {
  // 黄金の蜂蜜がとろりと王冠状に跳ねる甘味飛沫　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const honey = M("5c2400 8c3c00 c05c00 e88800 ffb41c ffd850 fff6b8", "flat", 1.4);
  const pool = M("6c2c00 a44c00 d87400 f8a010 ffc838 ffec80", "soft", 0.8), well = M("5c2400 8c3c00 c05c00 e88800 ffb41c", "flat", 1);
  const t = (f + 24) % 48;
  const H = t >= 14 && t < 40 ? Math.round(Math.sin((t - 14) / 26 * Math.PI) * 8) / 8 : 0;
  const rest = t >= 40 || t < 14;
  P("puddle", () => {
    poly([14, 124, 22, 112, 38, 109, 46, 101, 66, 100, 84, 96, 104, 101, 122, 99, 134, 108, 148, 113, 151, 126, 140, 136, 122, 138, 110, 147, 90, 144, 72, 150, 56, 143, 34, 144, 24, 135], pool, 9);
    curve([22, 122, 30, 135, 52, 138], "#ffec80", 2);
    curve([116, 106, 136, 112, 143, 122], "#ffec80", 2);
    ell(36, 127, 5, 2.4, "#fff6b8"); ell(126, 132, 3, 1.6, "#fff6b8");
  });
  // 広がる波紋
  P(null, () => {
    for (let r = 0; r < 3; r++) {
      const u = ((t + 48 - 14 - r * 9) % 48) / 30;
      if (u > 1) continue;
      const rx = 24 + u * 34, ry = 8 + u * 12;
      for (let k = 0; k < 110; k++) {
        const th = k / 110 * TAU;
        box(82 + Math.cos(th) * rx, 122 + Math.sin(th) * ry, 2, 1, u < 0.6 ? "#ffd850" : "#e88800");
        dot(82 + Math.cos(th) * rx, 124 + Math.sin(th) * ry, "#8c3c00");
      }
    }
  });
  const spikes = 11;
  const drawSpike = (i) => {
    const th = i / spikes * TAU + 0.28, c = Math.cos(th), s = Math.sin(th);
    const bx = 82 + c * 30, by = 119 + s * 12;
    const h = 8 + H * (32 + hash(i, 4) * 18) * (s < 0 ? 1.05 : 0.72);
    const tx = bx + c * (5 + H * 16), ty = by - h;
    tube([bx, by, bx + c * 3, by - h * 0.55, tx, ty], 9.5, 2.6, honey);
    const br = 2.6 + H * (2.4 + hash(4, i) * 1.6);
    ell(tx + c * 1.5, ty - 1, br, br * 1.08, honey);
    box(tx + c * 1.5 - br * 0.5, ty - br * 0.6, 2, 2, "#fff6b8");
  };
  const ring = (front) => {
    for (let i = 0; i < spikes; i++) {
      const s = Math.sin(i / spikes * TAU + 0.28);
      if (front ? s >= 0 : s < 0) drawSpike(i);
    }
  };
  const pose = Math.round(H * 200);
  P("back" + pose, () => { ring(false); });
  P("well", () => {
    ell(82, 119, 33, 13, honey);
    ell(82, 118, 27, 10, well);
  });
  P("front" + pose, () => {
    // 王冠の壁
    const wh = 5 + H * 27;
    for (let x = 49; x <= 115; x++) {
      const u = (x - 82) / 33, d = Math.sqrt(Math.max(0, 1 - u * u)), y1 = 119 + d * 13;
      const top = y1 - wh * (0.62 + Math.abs(Math.sin(x * 0.29)) * 0.38) * (0.4 + d * 0.6);
      for (let y = Math.round(top); y <= y1; y++) put(x, y, tone(honey, 0.58 - u * 0.3 + (y - top < 2 ? 0.34 : 0) - (y1 - y < 2 ? 0.14 : 0) + Math.sin(x * 0.42) * 0.09, x, y));
    }
    ring(true);
  });
  // 中央の雫
  P(null, () => {
    if (rest) {
      const u = (t + 8) % 48 / 22, y = 38 + u * u * 70;
      const r = 11;
      poly([82 - r * 0.86, y - r * 0.45, 82 - r * 0.3, y - r * 1.5, 82, y - r * 2.1, 82 + r * 0.3, y - r * 1.5, 82 + r * 0.86, y - r * 0.45], honey, 4);
      ell(82, y, r, r, honey);
      ell(78, y - 3, 2.6, 3.6, "#fff6b8", 0.5);
      box(87, y + 4, 2, 2, "#ffd850");
    } else {
      const u = (t - 14) / 26, y = 104 - Math.sin(u * Math.PI) * 62;
      cap(82, 118, 82, y + 12, 6 - u * 4, 2.2, honey);
      ell(82, y, 7.5, 8.5, honey);
      box(78, y - 4, 3, 3, "#fff6b8");
    }
  });
  fx(() => {
    if (!rest) {
      const u = (t - 14) / 26;
      for (let i = 0; i < 9; i++) {
        const dir = (i - 4) / 4, x = 82 + dir * (22 + u * 46), y = 92 - Math.sin(u * Math.PI * 0.92) * (40 + hash(i, 6) * 30) + u * 16, r = (2 + hash(6, i) * 2.6) * (1 - u * 0.4);
        P(null, () => { ell(x, y, r, r * 1.1, honey); dot(x - 1, y - 1, "#fff6b8"); });
      }
    }
    spark(40, 74, 6 * pulse(f, 2, 16), "#fff6b0", "#c05c00");
    spark(128, 66, 5 * pulse(f, 20, 16), "#fff6b0", "#c05c00");
    spark(108, 128, 4 * pulse(f, 34, 14), "#ffffff", "#c05c00");
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_honey_splash_drop_hi;
},
function(){
const ui_game_bounty_stars_hi = (() => {
  // 手配度を示す五連の輝く黄金警戒星UI　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const crim = M("20040c 400814 6c0c1c 9c1824 c83434", "grain", 0.5);
  const gold = M("5c3004 9c6008 d89c10 ffcc28 ffec70 fffbd0", "soft", 1.2);
  const iron = M("0c0810 1c1420 2c2030 443448", "grain");
  P("ribbon", () => {
    for (const s of [-1, 1]) {
      poly([82 + s * 40, 74, 82 + s * 71, 74, 82 + s * 66, 96, 82 + s * 71, 122, 82 + s * 57, 118, 82 + s * 40, 118], M("20040c 400814 6c0c1c 9c1824", "weave"), 5);
      path([82 + s * 48, 113, 82 + s * 62, 113], "#d89c10", 2);
      poly([82 + s * 40, 104, 82 + s * 52, 104, 82 + s * 40, 118], M("08000a 20040c 400814", "soft"), 0);
    }
  });
  P("plate", () => {
    rr(18, 60, 129, 44, 9, gold, 4);
    rr(21, 63, 123, 38, 6, crim, 5);
    rr(23, 68, 119, 28, 4, iron, 0);
    path([23, 95, 23, 68, 141, 68], "#08040c", 2);
    path([24, 96, 141, 96, 141, 69], "#6c5468", 1);
    for (const x of [19, 144]) for (const y of [70, 94]) ell(x, y, 2.6, 2.6, gold);
    for (let x = 31; x < 134; x += 9) { box(x, 61, 3, 2, "#fff4a0"); box(x, 101, 3, 2, "#9c6008"); }
  });
  // 回転灯
  const lamp = Math.floor(f / 6) % 2;
  P("lampbase", () => {
    rr(62, 52, 41, 10, 3, gold, 3);
    rr(68, 47, 29, 7, 2, M("2c3450 626e8c a4b0c8 e4ecfa", "brush", 1), 2);
  });
  P("lamp" + lamp, () => {
    const lit = M(lamp ? "96101e d82a28 ff5c40 ffaa80 ffe8d8" : "10307a 2868d4 40a0f4 a8e0ff f0faff", "soft", 1.5);
    const unlit = M(lamp ? "0c1658 14349a 2064d4" : "52061c 8a0f1c c42020", "soft", 1.2);
    for (let y = 26; y <= 47; y++) for (let x = 69; x <= 95; x++) {
      const u = (x - 82) / 13.4, v = (y - 47) / 21, d = u * u + v * v;
      if (d <= 1) put(x, y, tone((x < 82) === (lamp === 1) ? lit : unlit, 0.3 + 0.65 * light(u, v, Math.sqrt(1 - d)), x, y));
    }
    line(82, 28, 82, 47, "#1c1420", 1);
    box(73, 34, 3, 5, "#ffffff");
  });
  // 五つの警戒星
  for (let i = 0; i < 5; i++) {
    const x = 34 + i * 24, start = i * 7;
    const heat = f >= start && f < start + 11, flash = f >= 39 && f < 45 && f % 4 < 2;
    const grow = heat ? Math.round(Math.sin((f - start) / 11 * Math.PI) * 3) : flash ? 2 : 0;
    const mode = heat ? (f - start < 6 ? 1 : 2) : flash ? 3 : 0;
    P("star" + mode + "_" + grow, () => {
      const m = mode === 1 ? M("6a0408 b00c10 f02c18 ff7430 ffc070 fff0d0", "soft", 1) : mode === 2 ? M("9c2c04 e05c08 ff9418 ffc440 fff0a0 ffffff", "soft", 1) : mode === 3 ? M("d89c10 ffcc28 ffec70 fffbd0 ffffff", "soft") : gold;
      const R = 14 + grow, pts = [];
      for (let k = 0; k < 10; k++) {
        const th = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? R * 0.46 : R;
        pts.push([82 + Math.cos(th) * r, 82 + Math.sin(th) * r]);
      }
      // 面ごとに明暗を変えた立体の星
      const lv = [0.95, 0.5, 0.72, 0.22, 0.34, 0.46, 0.18, 0.7, 0.62, 0.86];
      for (let k = 0; k < 10; k++) {
        const p = pts[k], q = pts[(k + 1) % 10];
        poly([82, 82, p[0], p[1], q[0], q[1]], (X, Y) => tone(m, lv[k], X, Y), 0);
        line(82, 82, pts[k][0], pts[k][1], m.r[k % 2 ? 4 : m.r.length - 2], 1);
      }
      box(80, 80, 3, 3, "#ffffff");
    }, x - 82, 0);
  }
  fx(() => {
    for (let i = 0; i < 5; i++) {
      const x = 34 + i * 24, start = i * 7;
      spark(x + 8, 69, 7 * pulse(f, start + 3, 12), "#fff6b0", "#c83434");
      if (f >= start && f < start + 9) for (let k = 0; k < 6; k++) {
        const u = (f - start) / 9, th = -Math.PI * (0.08 + k * 0.17);
        box(x + Math.cos(th) * (9 + u * 8), 112 + Math.sin(-th) * (u * 14), 2, 3, k % 2 ? "#ff7430" : "#ffcc28");
      }
    }
    const on = f % 12 < 6, col = lamp ? "#ff5c40" : "#40a0f4";
    if (on) for (const s of [-1, 1]) for (const [dx, dy] of [[18, 2], [16, -9], [9, -18]]) line(82 + s * dx, 40 + dy, 82 + s * (dx + dx * 0.4), 40 + dy * 1.4, col, 2);
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_game_bounty_stars_hi;
},
function(){
const concrete_pump_boom_truck_hi = (() => {
  // 折り畳み腕が高く伸びるコンクリート圧送車　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const white = M("5c6890 98a8c8 ccd8ec eef4fc ffffff", "soft", 0.9);
  const yellow = M("5c3404 9c6400 d89c00 f8c81c ffe450 fff8b0", "soft", 1);
  const iron = M("0c0a12 1c1a26 34323e 54525e 807e8c", "brush", 1);
  const steel = M("2c3450 626e8c a4b0c8 e4ecfa ffffff", "brush", 1.4);
  const tire = M("04040a 101018 201e28 36343e 54525c", "grain");
  const red = M("6a0814 b81a24 ee3f2a ff8a68", "soft", 0.8);
  // アウトリガー
  P("legs", () => {
    for (const [x0, x1] of [[62, 50], [138, 148]]) {
      tube([x0, 114, x1, 122], 4, 4, iron);
      rr(x1 - 3, 120, 7, 24, 1, steel, 3);
      rr(x1 - 8, 142, 17, 7, 2, iron, 2);
      box(x1 - 4, 126, 9, 3, "#f8c81c");
    }
  });
  P("bed", () => {
    rr(46, 106, 104, 18, 3, iron, 4);
    rr(52, 100, 90, 12, 2, white, 3);
    for (let x = 56; x < 138; x += 10) poly([x, 108, x + 5, 101, x + 9, 101, x + 4, 108], red, 0);
    poly([120, 74, 146, 72, 151, 84, 146, 102, 124, 102], M("5c6890 98a8c8 ccd8ec eef4fc", "stone"), 5);
    line(124, 82, 148, 80, "#5c6890", 2);
    rr(134, 66, 12, 8, 2, iron, 2);
  });
  P("cab", () => {
    poly([13, 122, 13, 94, 19, 76, 25, 72, 48, 72, 50, 76, 50, 122], white, 5);
    poly([18, 94, 23, 79, 27, 77, 43, 77, 43, 94], M("103c68 1c6498 34a0cc 80d4ec d8f8ff", "soft", 1.5), 2);
    line(23, 91, 30, 79, "#e8fcff", 2); line(28, 92, 33, 84, "#80d4ec", 1);
    line(46, 78, 46, 118, "#98a8c8", 1); line(16, 98, 46, 98, "#98a8c8", 1);
    box(38, 101, 6, 2, "#34323e");
    rr(14, 106, 36, 5, 1, red, 1);
    rr(10, 114, 14, 10, 3, iron, 3);
    rr(14, 100, 5, 7, 2, M("9c6400 f8c81c fff8b0", "soft", 1), 2);
    rr(28, 66, 14, 7, 3, M("8a3a04 ee7a10 ffd040", "soft", 1), 2);
  });
  for (const [i, x] of [[0, 30], [1, 100], [2, 125]]) {
    P("wheel" + i, () => {
      ell(x, 128, 15, 15, "#34323e");
      ell(x, 128, 13, 13, tire);
      for (let k = 0; k < 20; k++) { const th = k / 20 * TAU; line(x + Math.cos(th) * 11, 128 + Math.sin(th) * 11, x + Math.cos(th) * 13, 128 + Math.sin(th) * 13, "#04040a", 2); }
      ell(x, 128, 7, 7, steel);
      for (let k = 0; k < 6; k++) { const th = k / 6 * TAU; box(x + Math.cos(th) * 4 - 0.5, 128 + Math.sin(th) * 4 - 0.5, 2, 2, "#2c3450"); }
      ell(x, 128, 2, 2, yellow);
    });
  }
  // Z字の圧送ブーム
  const dy = Math.round(Math.sin(a) * 9), elbow = Math.round(Math.sin(a - 0.7) * 3);
  const arm = (x0, y0, x1, y1, w0, w1) => {
    const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    poly([x0 + nx * w0, y0 + ny * w0, x1 + nx * w1, y1 + ny * w1, x1 - nx * w1, y1 - ny * w1, x0 - nx * w0, y0 - ny * w0], yellow, 4);
    line(x0 + nx * (w0 + 3), y0 + ny * (w0 + 3), x1 + nx * (w1 + 3), y1 + ny * (w1 + 3), "#54525e", 2);
    for (let k = 1; k < 5; k++) { const x = x0 + (x1 - x0) * k / 5, y = y0 + (y1 - y0) * k / 5; line(x - nx * 3, y - ny * 3, x + nx * 3, y + ny * 3, "#d89c00", 1); }
  };
  const joint = (x, y, r) => { ell(x, y, r, r, iron); ell(x, y, r * 0.55, r * 0.55, steel); dot(x - 1, y - 1, "#ffffff"); };
  P("turret", () => {
    poly([106, 101, 110, 84, 128, 84, 134, 101], iron, 4);
  });
  P("boom1_" + elbow, () => {
    tube([114, 98, 92, 88, 76, 74 + elbow], 3, 3, steel);
    arm(119, 86, 52, 60 + elbow, 7, 6);
    joint(119, 86, 7);
  });
  P("boom2_" + elbow, () => {
    arm(52, 60 + elbow, 134, 33, 6, 5);
    tube([64, 70 + elbow, 84, 64, 92, 48], 2.5, 2.5, steel);
    joint(52, 60 + elbow, 8);
  });
  P("boom3_" + dy, () => {
    arm(134, 33, 50, 22 + dy, 5, 4);
    joint(134, 33, 7.5);
    joint(50, 22 + dy, 5.5);
  });
  // 先端ホース
  const sway = Math.sin(a - 1.4) * 3;
  P(null, () => {
    tube([50, 22 + dy, 35, 23 + dy, 30 + sway * 0.4, 34 + dy, 31 + sway, 47 + dy], 3.6, 3.2, tire);
    rr(27 + sway, 45 + dy, 9, 6, 1, steel, 2);
  });
  fx(() => {
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 6) % 24) / 24;
      ell(31 + sway + Math.sin(k * 2.4) * 2, 54 + dy + t * 10, 2.2 - t, 2.4 - t, "#8c8a9c");
    }
    if (f % 16 < 8) for (const [dx2, dy2] of [[-9, -3], [0, -8], [9, -3]]) line(35 + dx2 * 0.7, 66 + dy2 * 0.7, 35 + dx2, 66 + dy2, "#f08010", 2);
    spark(24, 80, 4 * pulse(f, 20, 14), "#ffffff", "#34a0cc");
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return concrete_pump_boom_truck_hi;
},
function(){
const lighthouse_foghorn_station_hi = (() => {
  // 巨大な真鍮ラッパが突き出た岬の霧笛舎　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const wall = M("5c6488 98a0bc ccd2e0 f0f0f0 ffffff", "grain");
  const roof = M("3c040c 6a0814 a81c1c d83828 f86848 ffa080", "soft", 0.5);
  const brass = M("4c2404 8c5404 c88c0c f0bc28 ffe468 fffcd8", "soft", 1.6);
  const rock = M("14121e 282636 444254 686474 948e9c", "stone");
  const blow = f % 24, sq = pulse(blow, 0, 8), kick = Math.round(sq * 2);
  P("rock", () => {
    poly([12, 147, 14, 132, 26, 124, 40, 127, 56, 121, 82, 125, 96, 122, 106, 132, 120, 138, 122, 148, 90, 152, 40, 151], rock, 7);
    for (const [x, y] of [[30, 136], [52, 141], [76, 134], [98, 140]]) line(x - 7, y - 3, x + 6, y + 3, "#282636", 1);
  });
  P("chimney", () => {
    rr(64, 30, 11, 26, 1, M("52200e 723014 9c4c1e c87830", "stone"), 2);
    rr(62, 27, 15, 6, 2, rock, 2);
  });
  P("house", () => {
    poly([22, 70, 86, 70, 86, 126, 22, 126], wall, 4);
    for (let y = 80; y < 122; y += 8) line(24, y, 84, y, "#ccd2e0", 1);
    box(23, 71, 62, 4, "#98a0bc");
    rr(20, 121, 68, 8, 2, rock, 2);
    // 扉
    rr(58, 92, 20, 32, 9, M("08244c 104080 1c60a8 3888c8", "woodv"), 3);
    line(68, 95, 68, 121, "#08244c", 1); ell(63, 108, 2, 2, brass);
    // 窓
    rr(29, 87, 22, 22, 3, M("52200e 723014 9c4c1e", "wood"), 2);
    rr(32, 90, 16, 16, 1, M("c87c10 ffc030 ffec80 fffce0", "soft"), 0);
    box(39, 90, 2, 16, "#723014"); box(32, 97, 16, 2, "#723014");
    rr(27, 108, 26, 4, 1, wall, 1);
  });
  P("roof", () => {
    poly([12, 73, 54, 36, 96, 73, 90, 78, 54, 48, 18, 78], roof, 3);
    poly([18, 76, 54, 46, 90, 76], (x, y, t) => {
      const row = Math.floor((y - 46) / 7), u = ((x + (row & 1) * 5) % 10 + 10) % 10, v = (y - 46) % 7;
      return tone(roof, 0.64 - (v > 4 && (u < 2 || u > 7) ? 0.3 : v === 6 ? 0.34 : v === 0 ? -0.16 : 0) - (x - 54) / 160, x, y);
    }, 0);
    ell(54, 63, 8, 8, wall); ell(54, 63, 5, 5, M("103c68 2c80b4 80d4ec e8fcff", "soft", 1.5));
    line(54, 58, 54, 68, "#f0f0f0", 1); line(49, 63, 59, 63, "#f0f0f0", 1);
    ell(54, 35, 4, 4, brass);
    line(54, 32, 54, 20, "#444254", 2); ell(54, 19, 2.5, 2.5, brass);
  });
  // 二連の真鍮ラッパ
  const horn = (y, key) => {
    P(key + kick, () => {
      tube([84, y, 98, y], 5, 5, brass);
      const top = [], bot = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, x = 94 + t * (28 + kick), r = 5 + Math.pow(t, 2.4) * (16 + kick);
        top.push(x, y - r); bot.unshift(x, y + r);
      }
      poly(top.concat(bot), (X, Y, t) => {
        const q = (X - 94) / 30, r = 5 + Math.pow(Math.max(0, Math.min(1, q)), 2.4) * 16, v = (Y - y) / r;
        return tone(brass, 0.24 + 0.72 * Math.max(0, -v * 0.6 + Math.sqrt(Math.max(0, 1 - v * v)) * 0.6) + (v > 0.8 ? 0.16 : 0), X, Y);
      }, 0);
      for (const x of [88, 99]) rr(x - 2, y - 7, 4, 15, 1, brass, 2);
      ell(122 + kick, y, 7.5, 21.5 + kick, brass);
      ell(123 + kick, y, 5, 18 + kick, M("1c0c04 3c1c04 6c3c04 a86c08", "soft"));
      ell(124 + kick, y + 2, 2.5, 9, "#1c0c04");
    });
  };
  horn(72, "hornA");
  horn(112, "hornB");
  // 寄せる波
  P(null, () => {
    for (let x = 12; x <= 140; x++) {
      const top = Math.round(144 + Math.sin(x * 0.17 - a * 2) * 2.4 + Math.sin(x * 0.07 + a) * 1.2);
      for (let y = top; y <= 152; y++) put(x, y, C(y < top + 2 ? "#e8fbff" : y < top + 4 ? "#70c8ec" : y < 150 ? "#2484c0" : "#14588c"));
    }
  });
  fx(() => {
    // 音波の輪
    for (let k = 0; k < 3; k++) {
      const t = ((blow + k * 8) % 24) / 24, x = 126 + t * 20;
      for (const y of [72, 112]) {
        const r = 9 + t * 11, pts = [];
        for (let i = -8; i <= 8; i++) { const th = i / 8 * 1.15; pts.push(x + Math.cos(th) * (5 + t * 3), y + Math.sin(th) * r); }
        curve(pts, t < 0.7 ? "#5c84bc" : "#98b4dc", t < 0.7 ? 4 : 3);
        curve(pts, "#ffffff", t < 0.7 ? 2 : 1);
      }
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48, x = 70 + t * 14 + Math.sin(t * 9) * 2, y = 24 - t * 12, r = 2.5 + t * 4;
      if (t < 0.85) { ell(x, y, r + 1, r * 0.8 + 1, "#8890ac"); ell(x, y, r, r * 0.8, "#e8ecf8"); }
    }
    spark(115, 58, 6 * pulse(f, 2, 14), "#ffffff", "#c88c0c");
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lighthouse_foghorn_station_hi;
},
function(){
const stained_glass_prism_sword_hi = (() => {
  // 刀身に色ガラスが嵌め込まれた教会の彩光剣　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const silver = M("343c64 6874a0 a4b0d0 dce4f8 ffffff", "brush", 1.8);
  const gold = M("5c3004 9c6008 d89c10 ffcc28 ffec70 fffbd0", "soft", 1.4);
  const grip = M("14082c 2c1454 442878 6444a0 9474c8", "weave");
  const bob = Math.round(Math.sin(a) * 2);
  // (s: 柄頭からの距離, w: 幅方向)
  const q = (arr) => { const out = []; for (let i = 0; i < arr.length; i += 2) out.push(24 + arr[i] * 0.707 + arr[i + 1] * 0.707, 142 - arr[i] * 0.707 + arr[i + 1] * 0.707); return out; };
  P("blade", () => {
    poly(q([44, -17, 152, -15, 180, 0, 152, 15, 44, 17]), silver, 5);
    path(q([48, -13, 150, -11, 172, 0]), "#ffffff", 2);
    path(q([48, 13, 150, 11, 172, 0]), "#6874a0", 1);
  }, 0, bob);
  // ステンドグラス（下から切っ先へ光が駆け抜ける）
  const glassM = [M("4c0414 8c0c20 d4202c ff5c50 ffb4a0", "soft"), M("081458 1030a0 2060e0 50a0ff b4dcff", "soft"), M("7a5004 b88408 f0bc10 ffe448 fffab0", "soft"), M("04401c 0c7030 1cac4c 58e07c c0ffc8", "soft")];
  const sweep = 30 + (f / 36) * 175;
  P(null, () => {
    const panes = [];
    for (let i = 0; i < 6; i++) {
      const s0 = 50 + i * 17, s1 = s0 + 17;
      panes.push([[s0, -9, s1, -9, s1 + 6, 0, s0 + 6, 0], (i * 2) % 4], [[s0 + 6, 0, s1 + 6, 0, s1, 9, s0, 9], (i * 2 + 1) % 4]);
    }
    panes.push([[152, -9, 171, 0, 158, 0], 0], [[158, 0, 171, 0, 152, 9], 1], [[50, -9, 56, 0, 50, 9], 2]);
    for (const [p, c] of panes) {
      const m = glassM[c], pts = q(p);
      poly(pts, (x, y) => {
        const s = ((x - 24) - (y - 142)) * 0.707, w = ((x - 24) + (y - 142)) * 0.707, d = Math.abs(s - sweep - w * 0.5);
        let t = 0.46 - w / 40 + noise(x * 0.3, y * 0.3) * 0.2;
        if (d < 5) return tone(m, 1.05 - d * 0.02, x, y);
        if (d < 14) t += (14 - d) / 20;
        return tone(m, t, x, y);
      }, 0);
      for (let i = 0; i < pts.length; i += 2) { const j = (i + 2) % pts.length; line(pts[i], pts[i + 1], pts[j], pts[j + 1], "#201c34", 2); }
    }
  }, 0, bob);
  P("hilt", () => {
    // 握りと柄頭
    poly(q([8, -6, 36, -6, 36, 6, 8, 6]), grip, 4);
    for (let s = 12; s < 36; s += 6) path(q([s, -6, s + 4, 6]), "#dce4f8", 1);
    const k = q([5, 0]);
    ell(k[0], k[1], 9, 9, silver); ell(k[0], k[1], 4.4, 4.4, M("4c0414 d4202c ff5c50 ffd0c0", "soft", 2));
    // 銀の細工鍔
    for (const sd of [-1, 1]) {
      tube(q([40, sd * 6, 38, sd * 20, 44, sd * 30, 55, sd * 31]), 6, 3.4, silver);
      tube(q([55, sd * 31, 60, sd * 27, 55, sd * 22, 51, sd * 25]), 3.4, 2, silver);
      path(q([39, sd * 9, 37, sd * 20, 43, sd * 28]), "#ffffff", 1);
      const b = q([38, sd * 19]);
      ell(b[0], b[1], 3.4, 3.4, M("081458 2060e0 50a0ff e0f4ff", "soft", 2));
    }
    poly(q([30, 0, 41, -11, 54, 0, 41, 11]), gold, 4);
    const c = q([42, 0]);
    ell(c[0], c[1], 5.4, 5.4, M("04401c 1cac4c 58e07c e0ffe4", "soft", 2));
    box(c[0] - 3, c[1] - 3, 2, 2, "#ffffff");
  }, 0, bob);
  fx(() => {
    const hues = ["#ff5c50", "#ffa428", "#ffe448", "#58e07c", "#50c8ff", "#5c74ff", "#b46cf0"];
    if (sweep < 185) for (let k = 0; k < 7; k++) {
      const s = sweep - k * 3;
      if (s < 52 || s > 160) continue;
      for (const sd of [-1, 1]) { const p = q([s, sd * 21, s + 3, sd * 26]); line(p[0], p[1] + bob, p[2], p[3] + bob, hues[k], 2); }
    }
    const tip = q([180, 0]);
    spark(tip[0] - 1, tip[1] + 2 + bob, 9 * pulse(f, 30, 14), "#fff6b0", "#7a58c0");
    spark(46, 62, 4 * pulse(f, 8, 16), "#b4dcff", "#2060e0");
    spark(128, 104, 5 * pulse(f, 22, 16), "#ffd0c0", "#8c0c20");
    spark(84, 34, 4 * pulse(f, 40, 14), "#fff6b0", "#9c6008");
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_prism_sword_hi;
},
function(){
const hair_ice_frost_twig_hi = (() => {
  // 枯れ枝から絹糸のように伸びる幻想の氷の花髪　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const bark = M("140804 2c140c 48241a 6c3c24 946038 c0905c", "wood", 0.7);
  P("branch", () => {
    tube([22, 131, 40, 126, 66, 128, 98, 118, 124, 116, 144, 103], 10, 7, bark);
    tube([42, 130, 34, 142, 24, 149], 5, 2.4, bark);
    tube([104, 120, 118, 134, 136, 140], 5.4, 2.6, bark);
    tube([118, 134, 122, 146], 2.6, 1.6, bark);
    tube([128, 112, 134, 96, 143, 89], 4, 1.8, bark);
    ell(145, 102, 4.4, 7, M("48241a 946038 d8ac74", "soft"), 0.6);
    ell(145, 102, 2, 3.6, "#6c3c24", 0.6);
    ell(66, 130, 5, 3.4, "#2c140c"); ell(66, 130, 2.6, 1.6, "#6c3c24");
    curve([24, 127, 46, 122, 70, 123], "#c0905c", 1);
    curve([86, 122, 108, 114, 134, 110], "#c0905c", 1);
    for (let i = 0; i < 40; i++) { const x = 24 + i * 3; dot(x, 128 - (x - 14) * 0.17 + hash(i, 3) * 9, i % 3 ? "#140804" : "#7c8c54"); }
  });
  // 枝の側面から房になって巻き上がる絹糸の氷（先端ほどくるりと丸まる）
  const tufts = [
    [56, 119, 48, 92, 47, 60, 36, 40, 22, 40, 19, 52, 28, 58, 34, 52],
    [100, 113, 106, 88, 119, 72, 135, 70, 143, 81, 137, 91, 128, 88, 129, 80],
    [78, 119, 74, 88, 78, 56, 89, 34, 106, 31, 114, 43, 106, 52, 98, 46],
    [40, 123, 31, 106, 22, 86, 24, 73, 35, 70, 42, 79, 36, 85, 32, 80],
    [74, 122, 67, 104, 59, 88, 62, 76, 73, 75, 76, 85, 69, 89, 67, 83]
  ];
  for (let n = 0; n < tufts.length; n++) {
    const sw = Math.round(Math.sin(a + n * 1.4) * 2);
    P("tuft" + n + "_" + sw, () => {
      const t = tufts[n], m = t.length / 2, strands = [];
      for (let i = 0; i < 9; i++) {
        const u = i / 4 - 1, pts = [];
        for (let j = 0; j < m; j++) {
          const i0 = Math.max(0, j - 1), i1 = Math.min(m - 1, j + 1);
          const tx = t[i1 * 2] - t[i0 * 2], ty = t[i1 * 2 + 1] - t[i0 * 2 + 1], L = Math.hypot(tx, ty) || 1;
          const k = j / (m - 1), w = (8.5 - k * 6.5 + Math.sin(k * 5 + i * 1.7) * 1.1) * (n > 2 ? 0.8 : 1);
          pts.push(t[j * 2] - ty / L * u * w + sw * k * k * 1.6, t[j * 2 + 1] + tx / L * u * w);
        }
        strands.push(spline(pts, 7));
      }
      for (const q of strands) path(q, "#6c84b8", 3);
      const cols = ["#ffffff", "#d4e4fc", "#ffffff", "#a8bce8", "#f0f6ff", "#d4e4fc", "#ffffff", "#98acdc", "#c4d4f8"];
      for (let i = 0; i < strands.length; i++) path(strands[i], cols[i], 1);
    });
  }
  P("rootfrost", () => {
    for (let i = 0; i < 46; i++) {
      const x = 36 + i * 1.9, y = 123 - (x - 40) * 0.14 + Math.sin(i * 1.7) * 2;
      ell(x, y - 2, 2.6, 2.4 + hash(i, 5) * 1.4, M("98b0dc d4e4fc ffffff", "fluff"));
      line(x, y, x + (hash(i, 8) - 0.5) * 4, y + 3 + hash(8, i) * 5, "#e4f0ff", 1);
    }
  });
  fx(() => {
    const spots = [[24, 36], [130, 46], [96, 24], [52, 84], [112, 90], [86, 62], [60, 108], [144, 62]];
    for (let i = 0; i < spots.length; i++) spark(spots[i][0], spots[i][1], 5 * pulse(f, i * 6, 14), "#e0f4ff", "#4868a8");
    for (let i = 0; i < 10; i++) {
      const t = ((f + i * 5) % 48) / 48, x = 18 + i * 13 + Math.sin(t * TAU + i) * 4, y = 26 + hash(i, 1) * 54 + t * 28;
      if (i % 2) { dot(x, y, "#8098c8"); dot(x + 1, y, "#8098c8"); dot(x, y + 1, "#8098c8"); dot(x + 1, y + 1, "#c8dcff"); }
    }
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hair_ice_frost_twig_hi;
},
function(){
const claw_capsule_arm_hi = (() => {
  // 景品を掴んで運ぶ三本爪のUFOアーム　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const silver = M("343c64 6874a0 a4b0d0 dce4f8 ffffff", "brush", 1.8);
  const red = M("42040c 8a0f1c c42020 ee3f2a ff7a4c ffc0a0", "soft", 1.5);
  const yellow = M("7a4a04 c8901c f8c820 ffe858 fffab8", "fluff");
  const blue = M("0c2870 1c58b8 3090e8 70c4ff c4ecff", "flat", 1.2), dome = M("5c94bc 90c4e0 c0e4f4 e8f8ff ffffff", "flat");
  // 閉じる → 持ち上げる → 揺れる → 下ろす
  const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const close = ease(f / 10) - ease((f - 40) / 8);
  const lift = Math.round((ease((f - 9) / 11) - ease((f - 30) / 11)) * 11);
  const sway = Math.round(Math.sin((f - 14) / 24 * TAU) * 4 * (ease((f - 12) / 8) - ease((f - 34) / 8)));
  const hx = 82 + sway, hy = 48 - lift + 6, open = Math.round((1 - close) * 9);
  const capY = 112 - lift + 6, capX = 82 + sway;
  P(null, () => {
    const top = 11;
    for (let y = top; y < hy - 14; y++) {
      const t = (y - top) / Math.max(1, hy - 14 - top), x = 82 + sway * t * t;
      const k = ((y + Math.floor(lift)) % 6);
      box(x - 3, y, 7, 1, k < 2 ? "#a4b0d0" : k < 4 ? "#6874a0" : "#dce4f8");
      dot(x - 3, y, "#343c64"); dot(x + 3, y, "#343c64");
    }
    rr(70, 9, 25, 8, 3, silver, 3);
  });
  // 奥の爪
  P("back" + open, () => {
    tube([82, 62, 80, 84, 82, 104, 82, 118 - open], 4, 3, M("2c0208 52060e 7a0a18 a4101c", "soft"));
  }, sway, -lift);
  // カプセル
  P("cap", () => {
    const capX = 82, capY = 118;
    ell(capX, capY, 31, 31, (x, y, t) => {
      const u = (x - capX) / 31, v = (y - capY) / 31, d = u * u + v * v, lit = light(u, v, Math.sqrt(Math.max(0, 1 - d)));
      if (y < capY) return tone(dome, 0.18 + lit * 0.5 + (d > 0.82 ? 0.28 : 0), x, y);
      return tone(blue, 0.14 + lit * 0.76 + (d > 0.8 && v > 0.4 ? 0.2 : 0), x, y);
    });
    // 中のひよこ
    ell(capX, capY - 1, 15, 13, yellow);
    ell(capX + 1, capY - 13, 11, 10, yellow);
    for (const s of [-1, 1]) { ell(capX + s * 13, capY - 2, 5, 7, yellow, s * -0.5); box(capX + 1 + s * 5 - 1, capY - 16, 3, 3, "#201018"); dot(capX + 1 + s * 5 - 1, capY - 16, "#ffffff"); ell(capX + 1 + s * 8, capY - 10, 2.4, 1.6, "#ff8c6c"); }
    poly([capX - 3, capY - 12, capX + 5, capY - 12, capX + 1, capY - 7], M("a83c04 f07810 ffb040", "soft"), 2);
    line(capX - 2, capY - 24, capX + 1, capY - 22, "#f8c820", 2); line(capX + 4, capY - 25, capX + 1, capY - 22, "#f8c820", 2);
    // 合わせ目
    for (let x = -30; x <= 30; x++) { const y = capY + 4 + Math.round(Math.sqrt(Math.max(0, 1 - x * x / 961)) * 7); box(capX + x, y, 1, 3, "#dce4f8"); dot(capX + x, y + 3, "#0c2870"); }
    for (let y = 16; y <= 31; y++) for (let x = -30; x <= 30; x++) if (x * x + y * y <= 940) put(capX + x, capY + y, tone(blue, 0.56 - x / 80 - (y - 16) / 44, capX + x, capY + y));
    curve([capX - 24, capY - 10, capX - 18, capY - 22, capX - 7, capY - 27], "#ffffff", 3);
    box(capX - 26, capY - 3, 3, 4, "#ffffff");
    curve([capX + 25, capY + 13, capX + 18, capY + 22, capX + 8, capY + 27], "#c4ecff", 2);
  }, sway, -lift);
  // 左右の爪
  P("claws" + open, () => {
    const hx = 82, hy = 54, capX = 82, capY = 118;
    for (const s of [-1, 1]) {
      const ex = hx + s * (41 + open), tipX = capX + s * (21 + open * 1.5), tipY = capY + 30 - open;
      tube([hx + s * 12, hy + 4, hx + s * (30 + open * 0.6), hy + 14, ex, hy + 38], 5.4, 5, red);
      tube([ex, hy + 38, capX + s * (38 + open * 1.4), capY + 14, tipX, tipY], 5, 2.4, red);
      ell(ex, hy + 38, 6.4, 6.4, silver);
      ell(ex, hy + 38, 2.4, 2.4, "#343c64");
      curve([hx + s * 14, hy + 2, hx + s * (29 + open * 0.6), hy + 11, ex - s, hy + 32], "#ffc0a0", 1);
    }
  }, sway, -lift);
  P("hub", () => {
    rr(68, 34, 29, 10, 4, silver, 4);
    rr(62, 42, 41, 17, 6, M("5c6890 98a8c8 ccd8ec eef4fc ffffff", "soft", 1.4), 6);
    rr(62, 50, 41, 5, 1, red, 2);
    ell(82, 61, 8, 6, red);
    for (const x of [69, 95]) ell(x, 58, 4, 4, silver);
    box(68, 45, 5, 2, "#ffffff");
  }, sway, 6 - lift);
  fx(() => {
    if (f >= 8 && f < 16) for (const s of [-1, 1]) for (let j = -1; j <= 1; j++) {
      const x = capX + s * 49, y = capY + j * 9;
      line(x, y, x + s * 6, y + j * 3, "#f0a818", 2);
    }
    spark(40, 40, 5 * pulse(f, 18, 16), "#fff6b0", "#b9701c");
    spark(128, 52, 6 * pulse(f, 24, 16), "#fff6b0", "#b9701c");
    spark(30, 130, 4 * pulse(f, 2, 14), "#c4ecff", "#1c58b8");
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return claw_capsule_arm_hi;
}
]);
