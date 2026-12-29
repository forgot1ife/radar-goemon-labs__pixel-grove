window.pixelBatch("7631-hi",[
function(){
const plinko_peg_board_hi = (() => {
  // 釘の三角盤をチップが落ちる抽選板　12fps・48コマ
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
  const wood = M("2c140c 562a12 85461c b06c2c d89c50 f2c880", "wood", 0.4);
  const felt = M("062028 0a3440 104c58 186470 248088", "weave");
  const steel = M("2c3450 626e8c a4b0c8 e4ecfa ffffff", "soft", 1.5);
  const slots = ["7a0c20 d02838 ff6a5c", "8a3a04 ee7a10 ffb040", "8a6a04 f0bc14 ffea60", "0e5028 28a448 80e070", "10307a 2868d4 68b4ff", "3c1470 7a40c0 c08cf4"];
  const landed = f >= 42 || f < 2;
  P("board", () => {
    poly([48, 12, 116, 12, 142, 36, 142, 150, 22, 150, 22, 36], wood, 7);
    poly([52, 20, 112, 20, 133, 40, 133, 141, 31, 141, 31, 40], felt, 0);
    path([31, 141, 31, 40, 52, 20, 112, 20], "#041418", 3);
    path([133, 41, 133, 141, 32, 141], "#4c98a0", 1);
    for (const [x, y] of [[50, 16], [114, 16], [26, 40], [138, 40], [26, 145], [138, 145]]) ell(x, y, 2.4, 2.4, steel);
    // 投入口
    rr(72, 14, 21, 9, 3, M("04080c 10181c 2c383c", "soft"), 2);
  });
  P("slots", () => {
    for (let i = 0; i < 6; i++) {
      const x = 33 + i * 17, m = M(slots[i], "soft", 0.6);
      rr(x, 122, 15, 18, 2, m, 3);
      box(x + 6, 129, 3, 3, "#ffffff");
      box(x + 4, 134, 7, 1, "#fff0c0");
    }
    for (let i = 0; i <= 6; i++) rr(31 + i * 17 - (i === 6 ? 2 : 0), 114, 4, 27, 2, wood, 1);
  });
  // ピンの三角盤
  P("pins", () => {
    for (let r = 0; r < 7; r++) {
      for (let i = 0; i < r + 2; i++) {
        const x = 82 + (i - (r + 1) / 2) * 13, y = 36 + r * 12;
        ell(x + 2, y + 3, 2.6, 2.6, "#041a20");
        ell(x, y, 3, 3, steel);
        dot(x - 1, y - 1, "#ffffff");
      }
    }
  });
  if (landed) {
    const on = (f % 4) < 2;
    P(null, () => {
      rr(84, 122, 15, 18, 2, M(on ? "ee7a10 ffd040 fff6a0 ffffff" : "8a6a04 f0bc14 ffea60", "soft"), 3);
    });
  }
  // 赤いチップ（ピンに弾みながら落ちる）
  const keys = [[82, 24], [82, 29], [75.5, 41], [82, 53], [88.5, 65], [82, 77], [88.5, 89], [95, 101], [91.5, 129]];
  let x = 91.5, y = 130;
  if (f >= 2 && f < 42) {
    const u = (f - 2) / 40 * (keys.length - 1), i = Math.floor(u), t = u - i, p = keys[i], q = keys[i + 1];
    x = p[0] + (q[0] - p[0]) * t;
    y = p[1] + (q[1] - p[1]) * t * t - Math.sin(t * Math.PI) * 6;
  }
  P("chip", () => {
    ell(30, 30, 7.4, 7.4, M("52061c 96101e d82a28 ff5c40 ffaa80", "soft", 1.2));
    ell(30, 30, 4.4, 4.4, M("6a0818 b81a24 ee3f2a ff8a68", "soft"));
    for (let k = 0; k < 6; k++) box(29 + Math.round(Math.cos(k * TAU / 6) * 5.8), 29 + Math.round(Math.sin(k * TAU / 6) * 5.8), 2, 2, "#fff0e0");
    box(28, 28, 3, 2, "#ffd0c0");
  }, x - 30, y - 30);
  fx(() => {
    if (landed) {
      for (let k = 0; k < 5; k++) {
        const t = ((f - 42 + 48) % 48) / 8, ang = Math.PI * (1.1 + k * 0.2);
        spark(91 + Math.cos(ang) * (10 + t * 14), 122 + Math.sin(ang) * (8 + t * 14), 3 - t * 2, "#fff6a0", "#8a6a04");
      }
    }
    spark(44, 52, 4 * pulse(f, 10, 14), "#ffffff", "#186470");
    spark(120, 96, 4 * pulse(f, 28, 14), "#ffffff", "#186470");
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
return plinko_peg_board_hi;
},
function(){
const electric_foot_spa_tub_hi = (() => {
  // 泡と温水が湧く電気フットバス桶　12fps・48コマ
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
  const white = M("6878a8 9cb0d4 cadcee ecf6fc ffffff", "soft", 0.9);
  const sky = M("10447a 1c74b4 2ca4dc 64d0f0 b4f0fc", "soft", 0.8);
  const water = M("0c5c94 1488bc 28b0d8 58d0ec a0ecf8 e4fcff", "soft");
  const nub = M("08346c 0c509c 1c74c4 3ca0e4 8cd4fc", "soft", 1);
  P("cord", () => {
    tube([138, 118, 150, 126, 152, 140, 142, 148, 126, 146], 3, 3, M("14101c 2c2838 4c485c 8c88a0", "soft", 0.8));
  });
  P("tub", () => {
    poly([13, 76, 17, 100, 24, 124, 34, 138, 52, 146, 82, 149, 112, 146, 130, 138, 140, 124, 147, 100, 151, 76], (x, y, t) => {
      const u = (x - 82) / 70;
      return tone(white, 0.34 + 0.66 * Math.max(0, -u * 0.55 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.68) - (y > 134 ? (y - 134) / 60 : 0), x, y);
    }, 0);
    // 水色の帯
    for (let x = 17; x <= 147; x++) {
      const u = (x - 82) / 67, d = Math.sqrt(Math.max(0, 1 - u * u)), y = 96 + d * 27;
      for (let k = 0; k < 9; k++) dot(x, y + k, tone(sky, 0.66 - u * 0.34 - k * 0.028 + (k === 0 ? 0.3 : 0), x, Math.round(y + k)));
    }
    // 脚
    rr(36, 143, 16, 8, 3, sky, 2);
    rr(112, 143, 16, 8, 3, sky, 2);
  });
  P("rim", () => {
    ell(82, 76, 70, 32, white);
    ell(82, 76, 66, 29, M("9cb0d4 cadcee ecf6fc ffffff", "soft"));
    ell(82, 77, 58, 23, M("6878a8 9cb0d4 cadcee ecf6fc", "soft"));
  });
  P("panel", () => {
    rr(62, 124, 41, 16, 5, M("10182c 1c2844 2c4064 48648c", "soft", 1), 3);
    ell(72, 132, 4, 4, M("52061c d82a28 ff8a68", "soft", 1));
    ell(93, 132, 4, 4, M("0e5028 28a448 a0f080", "soft", 1));
    box(79, 129, 8, 5, "#0a3440");
  });
  P(null, () => {
    // 水面
    ell(82, 79, 55, 20, (x, y, t) => tone(water, 0.45 + (y - 60) / -200 + (y > 74 ? 0.18 : -0.1) + Math.sin(Math.hypot(x - 82, (y - 79) * 2.4) * 0.34 - a * 2) * 0.09, x, y));
    // 底の突起
    for (const [x, y] of [[56, 74], [72, 69], [92, 69], [108, 74], [46, 82], [64, 84], [82, 80], [100, 84], [118, 82], [70, 92], [94, 92]]) {
      const wx = Math.round(Math.sin(a * 2 + y * 0.3));
      ell(x + wx, y + 1, 5.4, 3, "#0c6ca4");
      ell(x + wx, y - 1, 4, 3, nub);
    }
  });
  // 泡
  for (let i = 0; i < 26; i++) {
    const t = ((f + i * 11) % 24) / 24, ang = hash(i, 1) * TAU, rad = Math.sqrt(hash(i, 2));
    const x = 82 + Math.cos(ang) * rad * 48, y = 81 + Math.sin(ang) * rad * 14 - t * 4, r = 0.8 + Math.sin(t * Math.PI) * (1.4 + hash(i, 3) * 2.4);
    ell(x, y, r, r, "#d8f8ff");
    if (r > 1.6) { ell(x + 0.5, y + 0.5, r - 1.2, r - 1.2, "#8ce0f4"); dot(x - 1, y - 1, "#ffffff"); }
  }
  // 湯気
  fx(() => {
    for (let k = 0; k < 3; k++) {
      const bx = [50, 84, 116][k];
      for (let s = 0; s < 2; s++) {
        const t = ((f + k * 9 + s * 24) % 48) / 48;
        const y = 62 - t * 40, len = 14 * Math.sin(t * Math.PI) + 2, pts = [];
        for (let i = 0; i <= 8; i++) pts.push(bx + Math.sin(i * 0.7 - a * 2 + k * 2) * 4, y - len / 2 + i * len / 8);
        curve(pts, "#7c94bc", 4);
        curve(pts, "#eef6ff", 2);
      }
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
return electric_foot_spa_tub_hi;
},
function(){
const carpenter_flat_pencil_hi = (() => {
  // 転がらない平たい赤い大工鉛筆　12fps・48コマ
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
  const red = M("42040c 7a0a18 b81420 e62c2a ff5c48 ffa088", "soft", 0.9);
  const wood = M("6c3c1c a4682c d09854 eec484 fce4b4", "woodv");
  const lead = M("0c0c14 24242e 444452 70707e b4b4c4", "brush", 1);
  const paper = M("9c94a4 c8c0c8 e8e2e0 faf6f0", "grain");
  const move = Math.sin(a * 2);
  // (s: 芯先からの距離, w: 幅方向)
  const q = (arr) => { const out = []; for (let i = 0; i < arr.length; i += 2) out.push(36 + arr[i] * 0.707 + arr[i + 1] * 0.707, 122 - arr[i] * 0.707 + arr[i + 1] * 0.707); return out; };
  // 紙と力強い線
  P("paper", () => {
    poly([30, 120, 140, 118, 152, 148, 14, 150], paper, 2);
    line(22, 144, 144, 142, "#c8c0c8", 1);
  });
  P(null, () => {
    const tip = 40 + Math.round(move * 9);
    curve([22, 138, 30, 133, tip, 132], "#3a3a48", 3);
    curve([24, 140, 34, 137, tip - 4, 136], "#70707e", 1);
    curve([52, 143, 74, 138, 92, 142, 112, 136 + Math.round(move), 136, 139], "#444452", 3);
    for (let i = 0; i < 9; i++) dot(tip + hash(i, f >> 2) * 16 - 6, 128 + hash(f >> 2, i) * 12, "#24242e");
  });
  const dx = Math.round(move * 9), dy = Math.round(move * 3) - 1;
  P("pencil", () => {
    // 削り出した木部
    poly(q([13, -9, 40, -20, 46, -18, 40, -8, 50, -2, 40, 6, 47, 13, 39, 20, 13, 9]), wood, 3);
    poly(q([14, -9, 38, -16, 40, -8, 14, -3]), M("a4682c d09854 eec484 fce4b4 fff6dc", "woodv"), 0);
    poly(q([14, 3, 40, 6, 39, 19, 14, 9]), M("5a2c14 8a5424 b47c3c d09854", "woodv"), 0);
    // 平たい芯
    poly(q([0, -7, 14, -10, 18, -3, 14, 0, 19, 4, 14, 10, 0, 7]), lead, 3);
    path(q([1, -6, 12, -8]), "#d8d8e8", 2);
    // 赤い軸：上面・側面・下面
    poly(q([46, -20, 130, -20, 132, -8, 46, -8]), M("b81420 e62c2a ff5c48 ffa088 ffd0b8", "streak"), 2);
    poly(q([40, -8, 132, -8, 132, 8, 40, 6, 50, -2]), red, 0);
    poly(q([47, 8, 132, 8, 130, 20, 41, 20]), M("2c0208 52060e 7a0a18 a4101c", "streak"), 2);
    path(q([47, -8, 128, -8]), "#ff8a68", 1);
    path(q([48, 8, 129, 8]), "#42040c", 1);
    path(q([46, -18, 126, -18]), "#ffe0d0", 1);
    // 金の帯と刻印風の模様
    for (const s of [112, 119]) poly(q([s, -20, s + 4, -20, s + 4, 20, s, 20]), M("6a3c08 a8701a dca830 ffd860 fff4b0", "brush", 1), 1);
    for (let i = 0; i < 7; i++) path(q([60 + i * 6, -3, 63 + i * 6, -3, 63 + i * 6, 3]), "#ffd860", 2);
    // 後端の切り口
    poly(q([130, -20, 140, -17, 143, 0, 140, 17, 130, 20, 132, 0]), wood, 3);
    poly(q([134, -10, 139, -9, 139, 9, 134, 10]), lead, 1);
  }, dx, dy);
  // 削りくず
  P("curl", () => {
    for (const [x, y, r] of [[124, 126, 9], [138, 112, 6]]) {
      const sp = [];
      for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU * 1.7, k = 1 - i / 70; sp.push(x + Math.cos(t) * r * k, y + Math.sin(t) * r * k * 0.8); }
      path(sp, "#d09854", 3);
      path(sp, "#fce4b4", 1);
      line(x + r, y, x + r + 5, y + 3, "#e62c2a", 2);
    }
  }, 0, Math.round(pulse(f, 6, 12) * -2));
  fx(() => {
    const s = pulse(f, 2, 14);
    for (let k = 0; k < 3; k++) {
      const x = 16 + k * 3 - s * 4, y = 108 + k * 9;
      if (s > 0.2) line(x, y, x + 10 * s, y + 3 * s, "#444452", 2);
    }
    spark(132 + dx, 32 + dy, 5 * pulse(f, 24, 14), "#ffffff", "#b81420");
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
return carpenter_flat_pencil_hi;
},
function(){
const plant_terrarium_table_hi = (() => {
  // ガラス天板の下に苔が育つ温室ロー卓　12fps・48コマ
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
  const wood = M("240c08 481a0c 723014 9c4c1e c87830 eaa858", "wood", 0.5);
  const woodv = M("240c08 481a0c 723014 9c4c1e c87830 eaa858", "woodv", 0.5);
  const glass = M("2c7c8c 4cacb8 7cd0d4 b4ece8 e8fffc", "soft", 1);
  const moss = M("0c2c14 1a5020 2c7428 4c9c2c 7cc43c b8e460", "fluff");
  const fern = ["#1c6428", "#32903a", "#5cbc44", "#a4e05c"];
  P("legs", () => {
    for (const x of [20, 135]) poly([x, 122, x + 10, 122, x + 8, 149, x + 2, 149], woodv, 3);
    for (const x of [38, 117]) poly([x, 122, x + 8, 122, x + 7, 140, x + 2, 140], M("1c0806 34140a 52200e 723014", "woodv"), 2);
  });
  P("case", () => {
    rr(16, 68, 132, 58, 4, wood, 5);
    rr(23, 76, 118, 42, 2, (x, y, t) => tone(M("081418 0e2428 16363a 20484a", "soft"), (y - 76) / 60 + Math.sin((x - y) * 0.05) * 0.1 + 0.15, x, y), 0);
    // 土と小石
    poly([23, 111, 46, 107, 70, 112, 96, 108, 120, 111, 141, 106, 141, 118, 23, 118], M("1c0c08 3c2014 5c341c 7c502c", "stone"), 1);
    for (let i = 0; i < 16; i++) ell(27 + i * 7.4, 115 + hash(i, 4) * 2, 2 + hash(i, 6) * 1.5, 1.6, M("5c5864 8c8894 bcb8c0 e4e0e4", "soft"));
  });
  P("moss", () => {
    for (const [x, y, rx, ry] of [[35, 108, 13, 9], [52, 111, 11, 7], [84, 109, 16, 10], [68, 112, 9, 6], [117, 108, 14, 9], [132, 111, 9, 7]]) {
      ell(x, y, rx, ry, moss);
      for (let i = 0; i < rx * 2; i++) {
        const t = Math.PI + hash(i, x) * Math.PI, r = hash(x, i) * 0.25 + 0.82;
        ell(x + Math.cos(t) * rx * r, y + Math.sin(t) * ry * r, 1.6, 1.6, moss);
      }
    }
    // 小さなきのこ
    tube([101, 112, 100, 101], 2.2, 1.8, M("b8a890 e4dac4 fffaf0", "soft"));
    poly([92, 102, 94, 96, 100, 93, 107, 96, 109, 102], M("52061c 96101e d82a28 ff5c40 ffaa80", "soft"), 3);
    for (const [x, y] of [[97, 97], [104, 99], [100, 100]]) box(x, y, 2, 2, "#fff0e0");
  });
  // そよぐシダ
  P(null, () => {
    const frond = (x0, y0, mx, my, x1, y1, ph) => {
      const sw = Math.sin(a + ph) * 3, p = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, u = 1 - t;
        p.push(u * u * x0 + 2 * u * t * (mx + sw * 0.5) + t * t * (x1 + sw), u * u * y0 + 2 * u * t * my + t * t * y1);
      }
      for (let i = 2; i < 12; i++) {
        const x = p[i * 2], y = p[i * 2 + 1], tx = p[i * 2 + 2] - p[i * 2 - 2], ty = p[i * 2 + 3] - p[i * 2 - 1], l = Math.hypot(tx, ty) || 1;
        const sz = (1 - i / 14) * 7;
        for (const s of [-1, 1]) {
          const ex = x + (-ty / l * s + tx / l * 0.7) * sz, ey = y + (tx / l * s + ty / l * 0.7) * sz;
          line(x, y, ex, ey, fern[s < 0 ? 2 : 1], 2);
          dot(ex, ey, fern[3]);
        }
      }
      path(p, fern[0], 1);
    };
    frond(44, 110, 36, 80, 27, 88, 0);
    frond(44, 110, 50, 76, 64, 83, 1.1);
    frond(44, 110, 42, 84, 46, 79, 0.6);
    frond(123, 110, 112, 78, 98, 85, 2.2);
    frond(123, 110, 132, 80, 138, 90, 3.1);
    frond(70, 112, 70, 94, 80, 90, 4);
  });
  // 前面ガラスの反射と枠
  P(null, () => {
    const s = Math.round(Math.sin(a) * 3);
    line(34 + s, 115, 60 + s, 80, "#8cd4d8", 1);
    line(39 + s, 115, 62 + s, 84, "#4c98a0", 1);
    line(120 + s, 112, 137 + s, 90, "#8cd4d8", 1);
  });
  P("front", () => {
    rr(77, 74, 9, 46, 2, woodv, 3);
    box(79, 92, 5, 8, "#dca830"); box(80, 93, 2, 3, "#fff4b0");
  });
  // ガラス天板
  P("top", () => {
    poly([30, 40, 134, 40, 153, 63, 11, 63], (x, y, t) => {
      const d = (x + (y - 40) * 1.3) % 62;
      return tone(glass, 0.42 + (y - 40) / 90 + (d < 9 ? 0.3 : d < 13 ? 0.12 : 0) - (y < 45 ? 0.1 : 0), x, y);
    }, 2);
    // 天板越しに透ける緑
    for (const [x, y, r] of [[46, 56, 10], [60, 58, 6], [110, 55, 12], [124, 58, 7]]) ell(x, y, r, r * 0.4, (px, py, t) => ((px + py) & 1) ? C("#4ca474") : C("#7cc4a0"));
    poly([11, 63, 153, 63, 153, 71, 11, 71], M("0e4c5c 1c7482 34a0a8 68ccc8 c8fcf4", "streak"), 2);
    line(31, 41, 133, 41, "#e8fffc", 1);
    line(12, 63, 152, 63, "#ffffff", 2);
  });
  fx(() => {
    const t = f / 48;
    spark(30 + t * 104, 49 + Math.sin(a) * 3, 6 * pulse(f, 4, 40), "#ffffff", "#2c7c8c");
    spark(139, 67, 4 * pulse(f, 30, 14), "#ffffff", "#0e4c5c");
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
return plant_terrarium_table_hi;
},
function(){
const logic_analyzer_probes_hi = (() => {
  // 虹色のクリップ線が並ぶ信号解析ユニット　12fps・48コマ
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
  const body = M("08060e 16121e 28222e 423a4a 6c6478", "grain", 0.7);
  const steel = M("2c3450 626e8c a4b0c8 e4ecfa ffffff", "brush", 1.5);
  const hues = ["6a0814 c01c24 f8443a ffa890", "8a3a04 e06c08 ff9c20 ffd488", "7a5804 d0a008 ffd820 fff6a4", "0a5028 188c40 44c454 bcf49c", "0c1c68 1c4cbc 3488f0 a8dcff"];
  const base = [52, 67, 82, 97, 112], tx = [31, 55, 83, 111, 135], ty = [66, 50, 43, 50, 66];
  P("usb", () => {
    tube([126, 136, 140, 138, 146, 130, 145, 116], 3, 3, M("14101c 2c2838 4c485c 8c88a0", "soft", 0.8));
    rr(140, 104, 11, 14, 2, steel, 2);
  });
  for (let i = 0; i < 5; i++) {
    const m = M(hues[i], "soft", 1);
    const sw = Math.round(Math.sin(a + i * 1.3) * 3), x = tx[i] + sw, y = ty[i] + Math.round(Math.cos(a + i * 1.3));
    const lean = (i - 2) * 0.2 + sw * 0.02, ux = Math.sin(lean), uy = -Math.cos(lean);
    P("wire" + i + "_" + x + "_" + y, () => {
      tube([base[i], 108, base[i] + (tx[i] - base[i]) * 0.1, 86, x - ux * 16, y - uy * 16 + 8, x, y], 2.6, 2.6, m);
      cap(x, y, x + ux * 14, y + uy * 14, 6.2, 5, m);
      for (let k = 0; k < 3; k++) line(x + ux * (3 + k * 3) - 4, y + uy * (3 + k * 3), x + ux * (3 + k * 3) + 1, y + uy * (3 + k * 3), m.r[1], 1);
      cap(x - ux * 2, y - uy * 2, x, y, 4.5, 6, body);
      cap(x + ux * 14, y + uy * 14, x + ux * 18, y + uy * 18, 3.4, 3, body);
      const hx = x + ux * 22, hy = y + uy * 22;
      line(x + ux * 18, y + uy * 18, hx, hy, "#a4b0c8", 2);
      curve([hx, hy, hx + 1, hy - 4, hx + 5, hy - 3, hx + 4, hy + 1], "#626e8c", 2);
    });
  }
  P("unit", () => {
    poly([42, 101, 122, 101, 136, 112, 28, 112], M("28222e 423a4a 6c6478 9c94a8", "grain"), 3);
    rr(28, 112, 109, 37, 5, body, 4);
    for (let i = 0; i < 5; i++) {
      rr(base[i] - 6, 101, 13, 9, 2, M("04020a 0c0a14 1c1824", "soft"), 2);
      box(base[i] - 3, 103, 7, 2, M(hues[i]).r[6]);
    }
    rr(36, 119, 58, 23, 2, M("041410 08281c 0c3c28", "soft"), 0);
    path([36, 141, 36, 119, 93, 119], "#000000", 2);
    for (let x = 46; x < 92; x += 10) line(x, 121, x, 140, "#104c34", 1);
    for (const [x, y] of [[32, 116], [132, 116], [32, 144], [132, 144]]) ell(x, y, 1.6, 1.6, steel);
    for (let k = 0; k < 4; k++) line(105 + k * 6, 134, 108 + k * 6, 142, "#08060e", 2);
  });
  // 波形（流れる信号）
  P(null, () => {
    for (let ch = 0; ch < 3; ch++) {
      const y0 = 126 + ch * 7, per = [12, 16, 24][ch];
      let prev = null;
      for (let x = 39; x <= 91; x++) {
        const hi = ((x + f * (ch === 1 ? 2 : 1)) % per) < per / 2, y = hi ? y0 - 4 : y0;
        if (prev !== null && prev !== y) line(x, prev, x, y, ["#70ff90", "#ffe860", "#70d8ff"][ch], 1);
        dot(x, y, ["#70ff90", "#ffe860", "#70d8ff"][ch]);
        prev = y;
      }
    }
  });
  const on = f % 4 < 2;
  P(on ? "led1" : "led0", () => {
    ell(116, 123, 7, 7, M("04020a 1c1824 423a4a", "soft"));
    ell(116, 123, 5, 5, M(on ? "1c74e4 48c0ff b8f4ff ffffff" : "081c48 0c2c6c 1c4c9c", "soft", 1));
  });
  fx(() => {
    if (on) for (let k = 0; k < 8; k++) {
      const t = k * TAU / 8;
      line(116 + Math.cos(t) * 9, 123 + Math.sin(t) * 9, 116 + Math.cos(t) * 11, 123 + Math.sin(t) * 11, "#60d0ff", 1);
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
return logic_analyzer_probes_hi;
},
function(){
const marangoni_soap_boat_hi = (() => {
  // 石鹸一滴で水面を走る表面張力小舟　12fps・48コマ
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
  const bowl = M("34406c 5c70a4 8ca4d0 c0d4ee ecf4ff ffffff", "soft", 1);
  const water = M("0c4484 1464a8 2088c8 34acdc 68ccec a8e8f8", "soft");
  const paper = M("52061c 96101e d82a28 ff5c40 ffaa80", "grain");
  P("bowl", () => {
    poly([12, 82, 16, 100, 30, 118, 52, 130, 82, 135, 112, 130, 134, 118, 148, 100, 152, 82], (x, y, t) => {
      const u = (x - 82) / 70;
      return tone(bowl, 0.18 + 0.68 * Math.max(0, -u * 0.6 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.66), x, y);
    }, 0);
    curve([22, 106, 48, 124, 82, 129, 116, 124, 142, 106], "#2868b0", 4);
    curve([23, 104, 48, 121, 82, 126, 116, 121, 141, 104], "#68a8e0", 1);
    ell(82, 80, 70, 47, bowl);
    ell(82, 80, 64, 42, M("5c70a4 8ca4d0 c0d4ee ecf4ff", "soft"));
    rr(58, 134, 49, 10, 4, bowl, 3);
  });
  P("water", () => {
    ell(82, 82, 61, 38, (x, y, t) => tone(water, 0.3 + (y - 44) / 130 + (x - 82) / -500 + (noise(x * 0.07, y * 0.18) - 0.5) * 0.16, x, y));
    curve([26, 70, 42, 54, 64, 46], "#08346c", 3);
    curve([98, 45, 122, 54, 137, 70], "#08346c", 2);
    curve([40, 112, 66, 119, 98, 119, 124, 112], "#a8e8f8", 1);
  });
  // 舟の軌道と虹色の石鹸膜
  const orbit = (th, off) => [82 + Math.cos(th) * (35 + off), 83 + Math.sin(th) * (20 + off * 0.62)];
  const inWater = (x, y) => (x - 82) * (x - 82) / 3600 + (y - 82) * (y - 82) / 1370 < 1;
  P(null, () => {
    const hues = ["#ff7aa8", "#ffb05c", "#ffe868", "#8cf08c", "#70e0f4", "#a48cf8"];
    for (let i = 92; i >= 8; i--) {
      const th = a - i * 0.042, spread = 3 + i * 0.13;
      for (let k = 0; k < 6; k++) {
        const o = (k - 2.5) / 2.5 * spread + Math.sin(i * 0.23 - a * 6) * 1.2;
        const p = orbit(th, o), x = Math.round(p[0]), y = Math.round(p[1]);
        if (!inWater(x, y)) continue;
        const thin = i < 50 ? true : i < 74 ? ((x + y) & 1) === 0 : (x & 1) === 0 && (y & 1) === 0;
        if (thin) box(x, y, 2, 2, hues[k]);
      }
    }
    // 波紋
    for (let r = 0; r < 2; r++) {
      const t = ((f + r * 12) % 24) / 24, p = orbit(a, 0);
      for (let k = 0; k < 40; k++) {
        const th = k / 40 * TAU, x = p[0] + Math.cos(th) * (17 + t * 10), y = p[1] + Math.sin(th) * (10 + t * 6);
        if (inWater(x, y) && Math.cos(th - a) < 0.4) dot(x, y, t < 0.5 ? "#d8f8ff" : "#68ccec");
      }
    }
  });
  // 切り欠きのある紙の小舟
  const c = orbit(a, 0), hx = -Math.sin(a) * 35, hy = Math.cos(a) * 20, hl = Math.hypot(hx, hy);
  const fwx = hx / hl, fwy = hy / hl;
  const at = (s, w, h) => [c[0] + (fwx * s - fwy * w) * 1.25, c[1] + (fwy * s + fwx * w) * 0.85 - (h || 0) * 1.25];
  const pts = (list) => { const out = []; for (const q of list) out.push(...at(q[0], q[1], q[2])); return out; };
  P(null, () => {
    poly(pts([[25, 0], [-6, 16], [-21, 13], [-10, 0], [-21, -13], [-6, -16]]), "#063060", 0);
  });
  P(null, () => {
    poly(pts([[24, 0, 6], [-6, 15, 6], [-20, 12, 6], [-10, 0, 6], [-20, -12, 6], [-6, -15, 6]]), paper, 3);
    path(pts([[-20, 12, 6], [-6, 15, 6], [24, 0, 6], [-6, -15, 6], [-20, -12, 6]]), "#ffd0c0", 1);
    poly(pts([[14, 0, 6], [-5, 8, 6], [-9, 0, 6], [-5, -8, 6]]), "#6a0814", 0);
    const tip = at(1, 0, 27), fore = at(15, 0, 6), aft = at(-9, 0, 6), l = at(0, 7, 6), r = at(0, -7, 6);
    poly([fore[0], fore[1], tip[0], tip[1], l[0], l[1]], M("d82a28 ff5c40 ffaa80 ffe0d0", "grain"), 2);
    poly([tip[0], tip[1], aft[0], aft[1], l[0], l[1]], paper, 2);
    poly([fore[0], fore[1], tip[0], tip[1], r[0], r[1]], M("6a0814 96101e d82a28 ff5c40", "grain"), 1);
    line(tip[0], tip[1], l[0], l[1], "#ffd0c0", 1);
  });
  // 石鹸の一滴
  P("soap", () => {
    ell(142, 34, 9, 9, M("3c7a9c 68b8d0 a8e4f0 e8fcff ffffff", "soft", 1.5));
    poly([136, 29, 143, 14, 149, 30], M("68b8d0 a8e4f0 e8fcff", "soft"), 2);
    box(137, 30, 3, 3, "#ffffff");
    ell(144, 37, 3, 2, "#ffb0d0");
  }, 0, Math.round(Math.sin(a) * 2));
  fx(() => {
    const p = at(-22, 0, 4);
    spark(p[0], p[1], 2 + 2 * pulse(f % 12, 0, 12), "#fff0fa", "#7a58c0");
    spark(46, 66, 5 * pulse(f, 10, 14), "#ffffff", "#1464a8");
    spark(120, 104, 4 * pulse(f, 30, 14), "#ffffff", "#1464a8");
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
return marangoni_soap_boat_hi;
},
function(){
const walrus_ivory_tusks_hi = (() => {
  // 白く長いセイウチの二本牙　12fps・48コマ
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
  const hide = M("2c1410 4c241c 74402e a06448 c48c66 e0b48c", "skin");
  const pad = M("5c2c24 8c4c3c b87458 d89c78 f0c4a0 fce0c4", "skin");
  const ivory = M("6c5830 a08c58 d0bc88 ecdcb0 fcf4d8 ffffff", "streak", 1.4);
  const dark = M("0c0408 1c0c10 3c2024 6c4440", "soft", 1.4);
  P("head", () => {
    ell(82, 52, 56, 42, hide);
    curve([42, 26, 60, 19, 74, 18], "#e0b48c", 2);
    for (const y of [24, 31]) curve([62, y + 2, 72, y - 1, 82, y + 2, 92, y - 1, 102, y + 2], "#4c241c", 1);
    ell(33, 62, 9, 16, hide);
    ell(131, 62, 9, 16, hide);
  });
  P("eyes", () => {
    for (const x of [54, 110]) {
      ell(x, 40, 8, 6, M("4c241c 74402e a06448", "soft"));
      ell(x, 41, 4.6, 4.2, dark);
      box(x - 2, 39, 2, 2, "#ffffff");
      curve([x - 8, 37, x, 32, x + 8, 37], "#2c1410", 2);
    }
  });
  if (f >= 30 && f < 33) P(null, () => {
    for (const x of [54, 110]) { ell(x, 41, 6, 5, hide); curve([x - 5, 41, x, 43, x + 5, 41], "#1c0c10", 2); }
  });
  P("jaw", () => { ell(82, 93, 20, 13, M("1c0808 34140f 5c2c24 8c4c3c", "skin")); });
  // 二本の牙
  P("tuskL", () => {
    tube([64, 78, 56, 96, 53, 118, 56, 137, 63, 150], 9.5, 2.6, ivory);
    curve([59, 90, 52, 108, 51, 126, 55, 138], "#fffef2", 2);
    curve([66, 94, 60, 112, 60, 130], "#a08c58", 1);
  });
  P("tuskR", () => {
    tube([100, 78, 108, 96, 111, 118, 108, 137, 101, 150], 9.5, 2.6, ivory);
    curve([97, 90, 103, 108, 105, 126, 103, 138], "#fffef2", 1);
    curve([106, 94, 115, 112, 114, 130], "#a08c58", 1);
  });
  P("pads", () => {
    ell(58, 72, 29, 23, pad);
    ell(106, 72, 29, 23, pad);
    ell(82, 60, 17, 14, pad);
    curve([82, 66, 82, 78, 80, 90], "#5c2c24", 2);
    for (const s of [-1, 1]) {
      ell(82 + s * 8, 55, 4, 5.5, dark, s * 0.6);
      curve([82 + s * 3, 50, 82 + s * 10, 47, 82 + s * 15, 53], "#fce0c4", 1);
    }
    for (let i = 0; i < 42; i++) {
      const s = i % 2 ? 1 : -1, x = 82 + s * (7 + hash(i, 21) * 40), y = 60 + hash(21, i) * 28;
      box(x, y, 2, 2, "#6c342c");
      dot(x - 1, y - 1, "#fce0c4");
    }
  });
  // 剛毛ひげ
  P(null, () => {
    for (let i = 0; i < 44; i++) {
      const s = i % 2 ? 1 : -1, k = i >> 1, col = k % 6, row = Math.floor(k / 6);
      const x0 = 82 + s * (9 + col * 7 + (row & 1) * 3.5), y0 = 67 + row * 7.5 + col * col * 0.2;
      const jit = Math.round(Math.sin(a * 6 + i * 2.3) * (0.4 + pulse(f, (i % 4) * 12, 10) * 1.6));
      const len = 9 + hash(i, 8) * 7 + col;
      const x1 = x0 + s * (col * 1.5 - 1) + jit, y1 = y0 + len - col * 0.5;
      curve([x0, y0, x0 + s * col * 1.1, y0 + len * 0.45, x1, y1], row & 1 ? "#f8e8c0" : "#d0b080", 1);
      dot(x0, y0, "#8c5c3c");
    }
  });
  fx(() => {
    const t = (f % 24) / 24;
    spark(56 - Math.sin(t * Math.PI) * 4, 94 + t * 40, 6 * pulse(f % 24, 0, 24), "#ffffff", "#a08c58");
    spark(108 + Math.sin(t * Math.PI) * 4, 94 + ((t + 0.5) % 1) * 40, 5 * pulse((f + 12) % 24, 0, 24), "#ffffff", "#a08c58");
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
return walrus_ivory_tusks_hi;
},
function(){
const medicine_dropper_amber_hi = (() => {
  // 目盛りスポイト付きの茶色遮光薬瓶　12fps・48コマ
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
  const amber = M("2c0c04 5c2204 8c3c04 c0600c ec9424 ffc458 ffe8a8", "soft", 1.2);
  const rubber = M("06040a 14101a 282232 46405a 8880a0", "soft", 1);
  const glass = M("4c7c9c 84b4cc bce0ec e8faff ffffff", "soft", 1);
  const liquid = M("1c6ca0 38a0cc 70d0ec b8f0fc ffffff", "soft", 1);
  P("bottle", () => {
    rr(35, 30, 31, 22, 3, amber, 6);
    for (let k = 0; k < 3; k++) { rr(32, 33 + k * 7, 37, 4, 2, amber, 2); }
    rr(31, 25, 39, 8, 3, amber, 3);
    ell(50, 27, 14, 2.5, "#2c0c04");
    poly([34, 50, 67, 50, 86, 62, 90, 72, 90, 140, 84, 148, 17, 148, 11, 140, 11, 72, 15, 62], amber, 11);
    line(18, 72, 18, 138, "#ffc458", 3);
    line(23, 74, 23, 90, "#ffe8a8", 2);
    line(83, 80, 83, 136, "#c0600c", 2);
    curve([22, 64, 36, 56, 52, 55], "#ffd478", 2);
  });
  P("label", () => {
    rr(19, 82, 63, 46, 4, M("b4a884 e4dcc0 fbf6e4 ffffff", "grain"), 3);
    box(21, 86, 59, 3, "#20905c"); box(21, 121, 59, 3, "#20905c");
    box(28, 98, 17, 7, "#189458"); box(33, 93, 7, 17, "#189458");
    box(29, 99, 15, 2, "#58d490"); box(34, 94, 2, 15, "#58d490");
    for (let k = 0; k < 4; k++) box(50, 94 + k * 5, k === 3 ? 17 : 25, 2, "#8a7c68");
    for (let k = 0; k < 9; k++) box(30 + k * 5, 114, k % 3 ? 2 : 3, 4, "#4c4038");
  });
  // スポイト
  const sq = pulse(f, 2, 14);
  P(null, () => {
    ell(122, 33, 15 - sq * 3, 21 - sq, rubber);
    ell(122, 13 + sq, 6, 4, rubber);
    box(114 + sq * 2, 25, 3, 9, "#8880a0");
  });
  P("cap", () => {
    rr(108, 50, 29, 17, 3, rubber, 4);
    for (let x = 111; x < 135; x += 4) line(x, 53, x, 63, "#46405a", 1);
    rr(106, 64, 33, 6, 2, rubber, 2);
  });
  P("pipe", () => {
    poly([114, 70, 131, 70, 131, 100, 126, 113, 124, 120, 120, 120, 118, 113, 114, 100], glass, 4);
    poly([118, 80, 127, 80, 127, 100, 124, 110, 123, 117, 121, 117, 120, 110, 118, 100], liquid, 2);
    line(118, 80, 127, 80, "#ffffff", 1);
    for (let k = 0; k < 6; k++) line(k % 2 ? 126 : 123, 76 + k * 6, 130, 76 + k * 6, "#24506c", 1);
    line(116, 73, 116, 98, "#ffffff", 1);
  });
  // 一滴：ふくらんで落ちる
  const d = (f + 8) % 48;
  P(null, () => {
    let y, r;
    if (d < 26) { r = 1.5 + d / 26 * 4; y = 121 + r; }
    else if (d < 36) { const t = (d - 26) / 10; r = 5.2; y = 127 + t * t * 15; }
    else return;
    ell(122, y, r, r * 1.08, liquid);
    poly([122 - r * 0.7, y - r * 0.5, 122, y - r * 1.9, 122 + r * 0.7, y - r * 0.5], liquid, 1);
    box(122 - r * 0.5, y - r * 0.4, 2, 2, "#ffffff");
  });
  // 受け皿と波紋
  P("dish", () => {
    ell(123, 144, 28, 7, glass);
    ell(123, 143, 22, 4, M("84b4cc bce0ec e8faff", "soft"));
  });
  fx(() => {
    if (d >= 36) {
      const t = (d - 36) / 12;
      for (let k = 0; k < 40; k++) { const th = k / 40 * TAU; dot(123 + Math.cos(th) * (5 + t * 17), 143 + Math.sin(th) * (1.5 + t * 3), "#1c6ca0"); }
      for (const s of [-1, 1]) if (t < 0.6) { ell(123 + s * (5 + t * 20), 137 - Math.sin(t / 0.6 * Math.PI) * 9, 2, 2.4, liquid); }
    }
    spark(27, 68, 5 * pulse(f, 20, 16), "#ffffff", "#8c3c04");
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
return medicine_dropper_amber_hi;
},
function(){
const tram_ticket_punch_box_hi = (() => {
  // 路面電車の停留所に立つ黄色い切符刻印機　12fps・48コマ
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
  const yellow = M("5c3404 9c6400 d89c00 f8c81c ffe450 fff8b0", "soft", 0.9);
  const iron = M("08060c 16121c 2c2834 4c4858 7c7890", "brush", 1);
  const red = M("52061c 96101e d82a28 ff5c40 ffaa80", "soft", 1);
  const steel = M("2c3450 626e8c a4b0c8 e4ecfa ffffff", "brush", 1.2);
  P("post", () => {
    rr(72, 104, 21, 40, 3, iron, 7);
    rr(67, 104, 31, 7, 2, iron, 2);
    rr(68, 132, 29, 7, 2, iron, 2);
    poly([62, 140, 102, 140, 118, 147, 118, 151, 46, 151, 46, 147], iron, 3);
    for (const x of [54, 110]) ell(x, 148, 2.6, 2, steel);
  });
  P("box", () => {
    rr(35, 13, 95, 96, 18, yellow, 9);
    rr(43, 21, 79, 80, 11, M("9c6400 d89c00 f8c81c ffe450 fff8b0", "grain"), 3);
    // 電車の絵記号
    rr(62, 26, 41, 23, 5, M("8c8070 c8bca8 f4ecdc ffffff", "soft"), 2);
    rr(70, 31, 25, 13, 3, red, 2);
    box(73, 34, 8, 4, "#bce4f8"); box(84, 34, 8, 4, "#bce4f8");
    box(73, 44, 4, 3, "#24202c"); box(88, 44, 4, 3, "#24202c");
    line(82, 27, 82, 30, "#24202c", 1); line(76, 27, 89, 27, "#24202c", 1);
    // 投入口の枠
    rr(52, 55, 61, 25, 6, steel, 4);
    rr(58, 60, 49, 14, 3, M("020204 08080c 14141c", "soft"), 0);
    for (const [x, y] of [[48, 26], [116, 26], [48, 95], [116, 95]]) { ell(x, y, 2.5, 2.5, steel); line(x - 1, y - 1, x + 1, y + 1, "#2c3450", 1); }
    for (let k = 0; k < 4; k++) rr(52, 86 + k * 4, 26, 2, 1, M("9c6400 c48800", "soft"), 0);
    line(40, 34, 40, 84, "#fff8b0", 2);
  });
  const punch = pulse(f % 24, 10, 6), green = punch > 0.3;
  // 緑に光る口
  P(null, () => {
    box(61, 62, 43, 3, green ? "#b8ffb0" : "#2cc060");
    box(61, 65, 43, 2, green ? "#40e868" : "#127838");
    box(64, 72, 37, 1, green ? "#2cc060" : "#0a4824");
  });
  P("button", () => {
    ell(109, 90, 10, 10, steel);
    ell(109, 90, 7, 7, red);
    box(105, 86, 3, 2, "#ffd0c0");
  });
  // 差し込まれた切符
  P(null, () => {
    const dy = Math.round(punch * -7), sw = Math.round(Math.sin(a * 2) * 1.5);
    poly([68, 67 + dy, 97, 67 + dy, 97 + sw, 100 + dy, 93 + sw, 97 + dy, 89 + sw, 100 + dy, 85 + sw, 97 + dy, 81 + sw, 100 + dy, 77 + sw, 97 + dy, 73 + sw, 100 + dy, 68 + sw, 97 + dy], M("a8a0b0 d8d4dc f8f6f2 ffffff", "grain"), 2);
    box(72, 72 + dy, 21, 3, "#d82a28");
    for (let k = 0; k < 3; k++) box(72, 79 + k * 4 + dy, k === 2 ? 12 : 21, 1, "#706880");
    for (let k = 0; k < 7; k++) box(72 + k * 3 + (sw >> 1), 91 + dy, k % 2 ? 1 : 2, 4, "#24202c");
    if (f % 48 >= 12) ell(91 + sw, 84 + dy, 2, 2, "#24202c");
  });
  fx(() => {
    if (green) for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) {
      const x = 82 + s * 50;
      line(x, 67 + k * 9, x + s * (4 + punch * 5), 67 + k * 14, "#20b050", 2);
    }
    spark(119, 20, 5 * pulse(f, 30, 16), "#ffffff", "#9c6400");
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
return tram_ticket_punch_box_hi;
},
function(){
const waterfall_plunge_ledge_hi = (() => {
  // 滝の裏側に歩いて入れる秘密の岩棚通路　12fps・48コマ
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
  const rock = M("0c0c18 1c1c2c 302e42 4a485c 6c687a 948e9a", "stone");
  const deep = M("04040c 0a0a16 141424 222234", "stone");
  const ledge = M("2c2430 4c3c40 74605c a08c7c ccb8a0", "stone");
  const moss = M("08240c 14481c 24701c 48981c 80c02c c0e454", "fluff");
  const white = M("3c94d0 70bcec a4dcf8 d4f2ff ffffff", "soft");
  P("cliff", () => {
    poly([16, 144, 14, 96, 19, 64, 16, 46, 30, 26, 46, 28, 58, 18, 106, 18, 118, 28, 136, 24, 149, 46, 147, 70, 150, 104, 148, 144], rock, 8);
    for (const [x, y, r] of [[24, 54, 11], [22, 86, 12], [29, 116, 13], [138, 52, 11], [138, 84, 12], [135, 118, 13], [38, 36, 9], [126, 38, 10]]) {
      poly([x - r, y, x - r * 0.4, y - r * 0.9, x + r * 0.7, y - r * 0.6, x + r, y + r * 0.3, x + r * 0.2, y + r, x - r * 0.7, y + r * 0.7], rock, 5);
      line(x - r * 0.3, y, x + r * 0.4, y + r * 0.6, "#1c1c2c", 1);
    }
  });
  P("cave", () => {
    poly([40, 132, 38, 80, 44, 58, 60, 44, 82, 39, 104, 44, 120, 58, 126, 80, 124, 132], deep, 6);
    // 隠れ岩棚の通路と灯り
    poly([36, 110, 128, 108, 130, 114, 34, 116], M("74605c a08c7c ccb8a0 ece0c4", "stone"), 1);
    poly([34, 116, 130, 114, 126, 126, 40, 128], ledge, 3);
    for (let x = 48; x < 122; x += 14) line(x, 116, x - 2, 126, "#2c2430", 1);
    for (const x of [46, 62, 100, 116]) rr(x, 96, 4, 15, 1, M("3c1c0c 6c3818 9c5c28", "woodv"), 1);
    curve([47, 99, 55, 103, 63, 99], "#9c5c28", 2);
    curve([101, 99, 109, 103, 117, 99], "#9c5c28", 2);
    rr(77, 82, 11, 14, 3, M("8c3c04 e87c10 ffc030 fff4a0", "soft"), 2);
    box(76, 80, 13, 3, "#2c2430");
    line(82, 68, 82, 80, "#4c3c40", 1);
  });
  // 落ちる水の幕（中央は薄く奥が透ける）
  let fall = cache["fall" + (f % 24)];
  if (!fall) {
    fall = cache["fall" + (f % 24)] = [];
    for (let x = 45; x <= 119; x++) {
      const edge = Math.min(x - 45, 119 - x), per = hash(x, 7) > 0.5 ? 24 : 16, ph = hash(x, 3) * per;
      const open = Math.max(0, Math.min(1, (27 - Math.abs(x - 82)) / 8));
      const base = noise(x * 0.35, 2.2) * 0.55 - (edge < 3 ? 0.15 : 0);
      const thread = hash(x, 11) > 0.76;
      for (let y = 30; y <= 134; y++) {
        const q = ((y - f * 2 + ph) % per + per) % per / per;
        if (open > 0 && y > 56 && y < 124) {
          // 中央は水の筋だけを残して奥の岩棚を見せる
          const fade = Math.min(1, (y - 56) / 10);
          if (thread ? q < 0.3 * fade * open : q < 0.985 - (1 - open * fade) * 0.9) continue;
        }
        const v = base + q * 0.6 + (y < 40 ? 0.35 : 0) + (y > 122 ? (y - 122) / 24 : 0) - 0.12;
        const k = Math.floor(v * 12 + B4[(y & 3) * 4 + (x & 3)] / 20 + 0.1);
        fall.push(y * S + x, white.r[k < 0 ? 0 : k > 12 ? 12 : k]);
      }
    }
  }
  for (let i = 0; i < fall.length; i += 2) fb[fall[i]] = fall[i + 1];
  P("lip", () => {
    for (const [x, y, rx] of [[45, 29, 13], [66, 25, 11], [99, 25, 12], [120, 29, 13]]) ell(x, y, rx, 7, rock);
    curve([46, 31, 62, 28, 82, 31, 100, 28, 118, 31], "#ffffff", 3);
  });
  // 滝壺
  P("pool" + (f % 16), () => {
    ell(82, 140, 62, 12, M("0c3c6c 14609c 248cc4 48b4dc 90dcf0", "soft"));
    for (let i = 0; i < 18; i++) {
      const x = 46 + i * 4.3, p = Math.sin(a * 3 + i * 1.9);
      ell(x, 134 + p * 1.5 + (i % 3), 4.5 + p * 1.5, 4 + p, white);
    }
  });
  P("moss", () => {
    for (const [x, y, rx, ry] of [[28, 28, 15, 7], [52, 19, 13, 6], [112, 20, 14, 6], [136, 28, 14, 8], [19, 48, 6, 9], [145, 50, 6, 10], [28, 138, 14, 8], [136, 138, 13, 9], [32, 72, 7, 4], [134, 98, 8, 4]]) {
      ell(x, y, rx, ry, moss);
      for (let i = 0; i < rx; i++) ell(x - rx + i * 2.1, y - ry * 0.6 + hash(i, x) * ry * 0.8, 2.2, 2, moss);
    }
    for (const [x, y, n] of [[20, 52, 9], [34, 33, 6], [134, 33, 8], [146, 58, 7]]) for (let k = 0; k < n; k++) ell(x + Math.sin(k) * 2, y + k * 4, 2, 2.4, moss);
  });
  {
    for (let i = 0; i < 12; i++) {
      const x = i < 6 ? 20 + i * 3.4 : 126 + (i - 6) * 3.6, sw = Math.sin(a + i) * 2.5;
      curve([x, 136, x + sw * 0.4, 129, x + sw + (i % 3 - 1) * 4, 122 + (i % 4)], i % 2 ? "#80c02c" : "#c0e454", 1);
    }
  }
  fx(() => {
    for (let i = 0; i < 16; i++) {
      const t = ((f + i * 3) % 24) / 24, x = 48 + hash(i, 2) * 68 + Math.sin(i + t * 4) * 3, y = 130 - t * 16 * (0.5 + hash(i, 5));
      if (t < 0.75) { box(x, y, 2, 2, "#e8fbff"); dot(x + 1, y + 2, "#70bcec"); }
    }
    spark(84, 90, 3 * pulse(f, 6, 20), "#fff4a0", "#8c3c04");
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
return waterfall_plunge_ledge_hi;
}
]);
