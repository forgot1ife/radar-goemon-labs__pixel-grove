window.pixelBatch("8041-hi",[
function(){
const tufa_limestone_towers_hi = (() => {
  // 湖から白く突き出す石灰華の奇岩塔　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
    return out;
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const TUFA = M("6c6488 948ca8 bcb4c0 dcd4cc f2ece0 fffcf2", "stone", 0.2);
  const WATER = M("081c4c 0c3070 104a98 1a6cbc 2e96d4 62c4e4", "soft");

  // ごつごつした尖塔。cx,下端by,高さh,根元の半幅w
  function tower(cx, by, h, w, seed, lean) {
    const top = by - h;
    const half = y => {
      const v = (y - top) / h;
      return w * (0.14 + Math.pow(v, 0.78) * 0.86) + (noise(y * 0.2, seed) - 0.5) * 7 * Math.min(1, v * 2.5) + Math.sin(y * 0.55 + seed) * 1.4;
    };
    const mid = y => cx + lean * (1 - (y - top) / h) + (noise(y * 0.08, seed + 9) - 0.5) * 6;
    area(cx - w - 10, top, cx + w + 10, by, TUFA, (x, y) => {
      const hw = half(y), u = (x - mid(y)) / hw;
      if (Math.abs(u) > 1) return null;
      const groove = noise(x * 0.3 + seed, y * 0.09);
      let t = lit(u * 0.95, -0.15, Math.sqrt(1 - u * u), 0);
      t += (noise(x * 0.17, y * 0.21 + seed) - noise((x - 2) * 0.17, (y - 2) * 0.21 + seed)) * 1.15;
      if (groove > 0.66) t -= 0.17;
      if (y > by - 10) t -= (y - by + 10) * 0.022;
      return t + 0.06;
    });
    // こぶ状の結晶
    for (let i = 0; i < Math.round(h * 0.5); i++) {
      const v = 0.08 + hash(i, seed) * 0.86, y = top + v * h;
      const side = hash(seed, i) * 2 - 1, hw = half(y);
      const x = mid(y) + side * hw * 0.92, r = 2 + hash(i, seed + 3) * 3.2 * Math.min(1, v + 0.25);
      ell(x, y, r, r * 0.82, TUFA, 0, -side * 0.12 + (hash(i, 5) - 0.6) * 0.18);
      if (i % 4 === 0) px(x - 1, y - r * 0.5, "#fffcf2");
      if (i % 3 === 0) { rect(x - side * 5, y + 3, 2, 2, "#6c6488"); px(x - side * 5, y + 5, "#f2ece0"); }
    }
    const tx = mid(top + 6);
    tube([[tx + 3, top + 10], [tx + 7, top + 2]], 3, 1, TUFA, -0.04);
    tube([[tx - 1, top + 9], [tx - 1, top - 5]], 4.2, 0.8, TUFA, 0.1);
    ell(tx - 2, top + 6, 3.6, 3.2, TUFA, 0, 0.1);
  }

  function water(f, a) {
    part(null, () => {
      area(12, 104, 152, 154, WATER, (x, y) => {
        const u = (x - 82) / 70, v = (y - 130) / 22;
        const d = u * u + v * v;
        if (d > 1) return null;
        let t = 0.62 - (y - 108) * 0.008 - d * 0.22;
        const w = Math.sin(y * 0.9 + Math.sin(x * 0.11 + a * 2) * 2.2) + noise(x * 0.08 - f * 0.0, y * 0.2) * 0.5;
        if (w > 0.95) t += 0.2;
        else if (w < -0.8) t -= 0.12;
        return t;
      });
    });
  }
  function ripples(f, list) {
    list.forEach(([cx, cy, rx], i) => {
      for (let k = 0; k < 2; k++) {
        const p = wrap(f + i * 7 + k * 12, 24) / 24;
        const r = rx + p * 12;
        for (let s = 0; s < 120; s++) {
          const an = s / 120 * TAU;
          const x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * 0.24;
          if (Math.sin(an) < -0.2 || ((x - 82) / 67) ** 2 + ((y - 130) / 20) ** 2 > 1) continue;
          if (p > 0.55 && s % 6 < 3) continue;
          px(x, y, p < 0.4 ? "#f0fcff" : p < 0.7 ? "#a8e4f4" : "#62c4e4");
          if (p < 0.3) px(x, y + 1, "#a8e4f4");
        }
      }
    });
  }

  function scene(f, a) {
    water(f, a);
    // 水面の映り込み
    for (const [cx, w, n] of [[46, 14, 8], [87, 19, 9], [124, 13, 7]]) {
      for (let i = 0; i < n; i++) {
        const y = 131 + i * 2.2, sw = Math.sin(a * 4 + i * 1.3 + cx) * 2.5, hw = w * (1 - i / (n + 2));
        if (i % 3 !== 2) rect(cx - hw + sw, y, hw * 2, 1, i < 3 ? "#8cb8d8" : "#4c8cc4");
      }
    }
    ripples(f, [[46, 127, 19], [87, 131, 25], [125, 126, 17]]);
    part("tl", () => tower(45, 128, 82, 19, 3, -3));
    part("tr", () => tower(125, 127, 68, 17, 11, 4));
    part("tc", () => tower(86, 133, 116, 24, 7, -2));
    part("rocks", () => {
      for (const [x, y, rx, ry] of [[30, 128, 8, 5], [62, 132, 7, 4.4], [108, 133, 9, 5], [140, 128, 6, 4], [69, 136, 4, 2.6]]) {
        ell(x, y, rx, ry, TUFA, 0, -0.08);
        ell(x - rx * 0.3, y - ry * 0.3, rx * 0.45, ry * 0.4, TUFA, 0, 0.14);
      }
    });
    for (const [x, w, i] of [[45, 18, 0], [86, 22, 1], [125, 16, 2]]) {
      for (let s = -w; s <= w; s++) {
        const y = 128 + (i === 1 ? 5 : 0) - (i === 2 ? 1 : 0) + Math.round(Math.sin(s * 0.4 + a * 4 + i) * 1.2);
        if (hash(s, i + Math.floor(f / 4)) > 0.28) { px(x + s, y, "#f0fcff"); px(x + s, y + 1, "#a8e4f4"); }
      }
    }
    twinkle(f, 2, 85, 19, 10, "#bfe8ff");
    twinkle(f, 18, 43, 48, 8, "#bfe8ff");
    twinkle(f, 33, 128, 61, 8, "#bfe8ff");
    twinkle(f, 40, 104, 142, 6, "#bfe8ff");
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return tufa_limestone_towers_hi;
},
function(){
const bg_iceland_black_sand_basalt_hi = (() => {
  // 黒砂の浜と柱状岩に白波が砕ける景　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
    return out;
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const SKY = M("2e3450 444c6a 606a88 848ea8 aab2c6 d4d8e2", "none");
  const CLOUD = M("262a42 363c58 4a5270 6a7492 949cb4", "soft");
  const BASALT = M("0c0a14 181624 282638 3c3a50 56566e 7a7c92", "stone", 0.3);
  const FAR = M("363a56 484e6c 5e6482 767e9a", "stone");
  const SEA = M("0a1c2e 102e42 1a4458 2a5e70 44808c 6ca6a8", "none");
  const SAND = M("07060c 0e0c16 171522 221f30 34303f", "stone");
  const X0 = 12, X1 = 151;

  function frameClip(x, y) {
    const r = 9, dx = Math.max(X0 + r - x, x - (X1 - r), 0), dy = Math.max(X0 + r - y, y - (X1 - r), 0);
    return x >= X0 && x <= X1 && y >= X0 && y <= X1 && dx * dx + dy * dy <= r * r;
  }
  function sky(f) {
    part("sky", () => {
      area(X0, X0, X1, 92, SKY, (x, y) => {
        if (!frameClip(x, y)) return null;
        const glow = Math.max(0, 1 - Math.hypot((x - 108) / 46, (y - 50) / 26));
        return 0.34 + (y - 12) * 0.0046 + glow * 0.55;
      });
    }, true);
    // 流れる雲
    const shift = f / 48 * TAU;
    const drift = (f >> 1) / 24 * TAU;
    part("cloud" + (f >> 1), () => {
      area(X0, X0, X1, 58, CLOUD, (x, y) => {
        if (!frameClip(x, y)) return null;
        const n = noise(x * 0.045 + Math.cos(drift) * 0.7, y * 0.11 + Math.sin(drift) * 0.35) * 0.68 + noise(x * 0.12 - Math.cos(drift) * 0.6, y * 0.2) * 0.32;
        const d = n - (y - 12) * 0.0105 - Math.max(0, 1 - Math.hypot((x - 108) / 34, (y - 46) / 20)) * 0.24;
        if (d < 0.36) return null;
        return 0.8 - (d - 0.36) * 2.1;
      });
    }, true);
    // 雲間の光
    for (let k = 0; k < 3; k++) {
      const x = 98 + k * 14, w = 3 + Math.round(Math.sin(shift + k * 2) * 1.5) + 2;
      for (let y = 42 + k * 3; y < 90; y++) {
        for (let i = 0; i < w; i++) {
          const X = Math.round(x + i - (y - 42) * 0.42);
          if (B4[(y & 3) * 4 + (X & 3)] < 6 && frameClip(X, y)) px(X, y, "#eef0ee");
        }
      }
    }
  }
  function column(x, top, w, bot, light) {
    const h = w * 0.34;
    area(x - w / 2, top - h, x + w / 2, bot, BASALT, (i, j) => {
      const u = (i - x) / (w / 2);
      if (Math.abs(u) > 1 || j < top + h * (1 - Math.abs(u)) * 0.9 || !frameClip(i, j)) return null;
      const face = u < -0.34 ? 0.56 : u < 0.4 ? 0.4 : 0.2;
      const crack = wrap(j + Math.floor(hash(x | 0, 3) * 17), 19) < 1.5;
      return face + light - (j - top) * 0.0016 - (crack ? 0.2 : 0) + (Math.abs(u + 0.34) < 0.12 ? 0.15 : 0);
    });
    area(x - w / 2, top - h, x + w / 2, top + h, BASALT, (i, j) => {
      const d = Math.abs(i - x) / (w / 2) * 0.6 + Math.abs(j - top) / h;
      return d > 1 || Math.abs(i - x) > w / 2 || !frameClip(i, j) ? null : 0.76 + light - (i - x) * 0.008;
    });
  }
  function cliffs() {
    part("far", () => {
      for (const [cx, top, w] of [[118, 58, 9], [133, 68, 7]]) {
        area(cx - w, top, cx + w, 92, FAR, (x, y) => {
          const hw = w * (0.35 + (y - top) / (92 - top) * 0.65) + (noise(y * 0.2, cx) - 0.5) * 4;
          return Math.abs(x - cx) > hw ? null : x < cx - 1 ? 0.62 : 0.3;
        });
      }
    });
    part("cliffB", () => {
      for (const [x, t, w] of [[16, 30, 12], [27, 22, 13], [39, 27, 12], [50, 38, 12], [61, 47, 11], [71, 62, 11], [80, 74, 10]]) column(x, t, w, 106, -0.06);
    });
    part("cliffF", () => {
      for (const [x, t, w] of [[18, 62, 12], [30, 55, 13], [43, 68, 13], [55, 77, 12], [66, 88, 11]]) column(x, t, w, 112, 0.04);
    });
    part("talus", () => {
      for (const [x, t, w] of [[14, 101, 10], [25, 107, 11], [38, 104, 10], [48, 112, 10], [75, 108, 8]]) column(x, t, w, 120, 0.02);
    });
  }
  function sea(f, a) {
    part("sea" + (f % 12), () => {
      area(X0, 90, X1, 138, SEA, (x, y) => {
        if (!frameClip(x, y)) return null;
        const d = (y - 90) / 50;
        const w = Math.sin((y - 90) * (0.95 - d * 0.45) - a * 4 + noise(x * 0.06, y * 0.05) * 6) + (noise(x * 0.16, y * 0.3) - 0.5) * 1.2;
        return 0.62 - d * 0.34 + (w > 0.85 ? 0.3 : w < -0.7 ? -0.14 : 0);
      });
    }, true);
    rect(X0 + 40, 90, X1 - X0 - 39, 1, "#aab2c6");
  }
  function surf(f, a) {
    // 波打ち際：寄せて返す
    const reach = (1 - Math.cos(a * 2)) * 0.5;
    const edge = x => 131 - (x - X0) * 0.14 + reach * 13 + Math.sin(x * 0.11 + 1) * 3.4 + (noise(x * 0.16, 7) - 0.5) * 7;
    part("beach", () => {
      area(X0, 100, X1, X1, SAND, (x, y) => {
        if (!frameClip(x, y) || y < 133 - (x - X0) * 0.19 + Math.sin(x * 0.1) * 2) return null;
        return 0.34 + (noise(x * 0.05, y * 0.18) - 0.5) * 0.5 + (hash(x, y) > 0.965 ? 0.5 : 0);
      });
      for (const [x, y, rx] of [[34, 142, 6], [46, 146, 3.4], [128, 144, 4.6], [138, 137, 2.6]]) ell(x, y, rx, rx * 0.62, BASALT, 0, 0.08);
    }, true);
    for (let x = X0; x <= X1; x++) {
      const e = edge(x), top = 122 - (x - X0) * 0.2 + Math.sin(x * 0.09) * 2;
      for (let y = Math.floor(top); y <= e; y++) {
        if (!frameClip(x, y)) continue;
        const d = e - y;
        const n = noise(x * 0.22, y * 0.3 - reach * 5);
        if (d < 2.6) px(x, y, "#fbfdff");
        else if (d < 5) px(x, y, n > 0.42 ? "#e0e8f0" : "#8cb4bc");
        else if (n > 0.62) px(x, y, n > 0.72 ? "#e0e8f0" : "#8cb4bc");
        else if (d < 9) px(x, y, "#2a5e70");
      }
      if (frameClip(x, Math.round(e) + 2)) px(x, e + 1, "#4a4a62");
    }
    // 柱に砕ける白波
    const hit = wrap(f - 10, 48);
    const burst = hit < 24 ? Math.sin((hit + 1) / 25 * PI) : 0;
    for (let i = 0; i < 46; i++) {
      const u = hash(i, 90), v = hash(91, i);
      const x = 70 + u * 30 + (u - 0.5) * burst * 14, y = 112 - v * burst * 34 + (hit > 12 ? (hit - 12) * v * 1.2 : 0);
      const r = (1 + v * 2.4) * (0.4 + burst * 0.8) * (1 - v * burst * 0.35);
      if (burst > 0.05 && r > 0.8) ell(x, y, r, r, i % 3 ? "#f4f8fc" : "#c4d4e0");
    }
    for (let x = 58; x < 108; x++) {
      const h = noise(x * 0.24, Math.floor(f / 4)) * 11 - 2 + burst * 5;
      for (let y = 0; y < h; y++) px(x, 114 - y + (x - 82) * -0.06 + noise(x * 0.3, 5) * 4, y > h - 2.5 ? "#fbfdff" : "#8cb4bc");
    }
  }

  function scene(f, a) {
    sky(f);
    sea(f, a);
    cliffs();
    surf(f, a);
    // 額縁
    part("rim", () => {
      area(X0 - 2, X0 - 2, X1 + 2, X1 + 2, BASALT, (x, y) => {
        if (frameClip(x, y)) return null;
        const r = 11, dx = Math.max(X0 - 2 + r - x, x - (X1 + 2 - r), 0), dy = Math.max(X0 - 2 + r - y, y - (X1 + 2 - r), 0);
        return dx * dx + dy * dy > r * r ? null : x + y < 164 ? 0.62 : 0.24;
      });
    });
    // 海鳥
    const bx = 74 + Math.cos(a) * 14, by = 34 + Math.sin(a * 2) * 3, w = Math.round(Math.sin(a * 8) * 2);
    path([[bx - 5, by - w], [bx - 2, by - 1], [bx, by + 1], [bx + 2, by - 1], [bx + 5, by - w]], "#f4f8fc", 1);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return bg_iceland_black_sand_basalt_hi;
},
function(){
const curling_hack_rubber_hi = (() => {
  // 氷に埋め込むカーリングの蹴り台　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
    return out;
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const ICE = M("4c7cb4 74a4d0 a0c8e6 c6e2f4 e4f4fc fbfeff", "soft", 0.5);
  const PIT = M("1c3a68 2c5488 4474a8 6896c4", "soft");
  const RED = M("4c0812 7c101a b01c22 dc3428 f86048 ff9c80", "leather", 0.8);
  const BLACK = M("09070e 16121e 282232 40384e 605872 8c849e", "leather", 0.8);
  const STEEL = M("424a6c 6c769c 9ca6c4 d0d8ec fbfdff", "metal", 1.4);

  function sheet(f) {
    part("ice", () => {
      poly([[12, 128], [31, 34], [133, 34], [152, 128]], ICE, 0.7, 0.3);
      poly([[12, 128], [152, 128], [149, 146], [145, 149], [19, 149], [15, 146]], ICE, 0.28, 0.45);
      line(13, 129, 151, 129, "#fbfeff", 2);
      for (let i = 0; i < 17; i++) {
        const x = 18 + i * 8 + hash(i, 3) * 5;
        curve([[x, 132], [x + 3, 139], [x + 1, 146]], i % 2 ? "#74a4d0" : "#c6e2f4");
      }
      // ペブル（氷の粒）とエッジの跡
      for (let i = 0; i < 260; i++) {
        const y = 38 + hash(i, 4) * 86, half = 51 + (y - 34) * 0.2;
        const x = 82 + (hash(5, i) - 0.5) * 2 * (half - 3);
        px(x, y, "#fbfeff"); px(x + 1, y + 1, "#a0c8e6");
      }
      curve([[40, 46], [52, 70], [50, 96]], "#e4f4fc"); curve([[124, 50], [116, 78], [130, 116]], "#e4f4fc");
      curve([[100, 40], [108, 58], [104, 66]], "#a0c8e6");
    });
    part("hog", () => {
      poly([[27, 52], [137, 52], [139, 60], [25, 60]], RED, 0.66, 0.2);
      line(28, 53, 136, 53, "#ff9c80");
      line(82, 36, 82, 51, "#3c5c94", 2); line(82, 62, 82, 74, "#3c5c94", 2);
    }, true);
  }
  // 氷に埋めた蹴り台。s=-1は左（赤）、1は右（黒）
  function hack(s, m, press) {
    const cx = 82 + s * 30;
    const X = (u, y) => cx + u + s * (y - 96) * 0.12;
    part("pit" + s, () => {
      poly([[X(-21, 70), 70], [X(21, 70), 70], [X(25, 122), 122], [X(-25, 122), 122]], STEEL, 0.6, 0.35);
      poly([[X(-17, 75), 75], [X(17, 75), 75], [X(20, 117), 117], [X(-20, 117), 117]], PIT, 0.35, 0.3);
      for (const [u, y] of [[-20, 73], [20, 73], [-22, 119], [22, 119]]) { ell(X(u, y), y, 2.2, 2, STEEL); px(X(u, y), y, "#424a6c"); }
    });
    off(0, press, () => part("pad" + s, () => {
      const top = 80, front = 101;
      // 傾いた踏み面と前の厚み
      poly([[X(-15, top), top], [X(15, top), top], [X(17, front), front], [X(-17, front), front]], m, 0.62, 0.45);
      poly([[X(-17, front), front], [X(17, front), front], [X(16, 113), 113], [X(-16, 113), 113]], m, 0.26, 0.3);
      tube([[X(-13, top), top], [X(13, top), top]], 4.4, 4.4, m, 0.08);
      for (let y = 87; y <= 98; y += 5) {
        const w = 12 + (y - 80) * 0.09;
        tube([[X(-w, y), y], [X(w, y), y]], 1.9, 1.9, m, 0.14);
        line(X(-w, y + 3), y + 3, X(w, y + 3), y + 3, s < 0 ? "#4c0812" : "#09070e");
      }
      line(X(-16, 102), 102, X(16, 102), 102, s < 0 ? "#ff9c80" : "#8c849e");
      for (let u = -11; u <= 11; u += 5) line(X(u, 105), 105, X(u, 111), 111, s < 0 ? "#4c0812" : "#09070e", 2);
    }));
  }

  function scene(f, a) {
    sheet(f);
    const press = Math.round(Math.max(0, Math.sin(a * 2)) * 2);
    hack(-1, RED, press);
    hack(1, BLACK, Math.round(Math.max(0, Math.sin(a * 2 - PI)) * 2));
    // 冷たい白光
    const sweep = wrap(f, 48) * 7 - 80;
    spans([[31, 35], [133, 35], [151, 127], [13, 127]], (x, y) => {
      const d = x + y * 0.55 - sweep - 30;
      if (!((d > 0 && d < 9) || (d > 14 && d < 17))) return;
      const at = y * S + x, c = g[at];
      g[at] = mix(c, hex("#ffffff"), 0.42);
    });
    // 冷気
    for (let i = 0; i < 3; i++) {
      const p = wrap(f + i * 16, 48) / 48;
      const x = 32 + i * 46 + p * 10, y = 128 - p * 6;
      const r = Math.sin(p * PI) * 3.4;
      if (r > 1) cloud([[x, y, r], [x + 5, y + 1, r * 0.7], [x - 4, y + 1, r * 0.6]], "#f4fbff", "#cce4f8", "#7ca4d0");
    }
    twinkle(f, 4, 46, 44, 9, "#bfe0ff");
    twinkle(f, 20, 122, 66, 8, "#bfe0ff");
    twinkle(f, 34, 82, 122, 9, "#bfe0ff");
    twinkle(f, 42, 134, 40, 6, "#bfe0ff");
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return curling_hack_rubber_hi;
},
function(){
const scottish_sporran_pouch_hi = (() => {
  // 三本の房が揺れる革と毛皮の腰袋　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
    return out;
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const HIDE = M("2a0e08 4a1c0e 6c2e14 90461e b4662e d48c48", "leather", 0.7);
  const FUR = M("8c849c b4aec0 d8d4de f0ecf0 fffdf8", "fur");
  const SILVER = M("3c4264 666e92 969ebc c6cee2 f8fbff", "metal", 1.5);
  const CORD = M("1c0c0c 3a1a14 5c2c1c 80442a", "leather");

  function chain(x0, y0, x1, y1, sag, key) {
    part(key, () => {
      const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 6);
      for (let i = 0; i <= n; i++) {
        const p = i / n, x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p + Math.sin(p * PI) * sag;
        const an = Math.atan2(y1 - y0 + Math.cos(p * PI) * sag * PI, x1 - x0);
        if (i % 2) { ell(x, y, 5, 3.4, SILVER, an, 0.02); ell(x, y, 2.4, 1.2, "#3c4264", an); }
        else tube([[x - Math.cos(an) * 4, y - Math.sin(an) * 4], [x + Math.cos(an) * 4, y + Math.sin(an) * 4]], 2, 2, SILVER, 0.08);
      }
    });
  }
  // 房。(x,y)から垂れ、swは先端の振れ
  function tassel(x, y, len, swing) {
    const sw = Math.round(swing);
    part("t" + x + "_" + sw, () => {
      const nx = x + sw * 0.45, ny = y + len * 0.36;
      tube(spline([[x, y], [x + sw * 0.1, y + len * 0.18], [nx, ny]]), 1.8, 1.8, CORD);
      for (let i = 0; i < 17; i++) {
        const u = (i / 16 - 0.5) * 2;
        const ex = nx + sw * 0.75 + u * 10, ey = y + len - Math.abs(u) * 4 - hash(i, x) * 4;
        tube(spline([[nx + u * 4, ny + 7], [nx + sw * 0.25 + u * 9, (ny + ey) / 2 + 3], [ex, ey]], 5), 1.8, 0.7, FUR, 0.04 - u * 0.12 + (i % 3 === 0 ? 0.16 : 0));
      }
      poly([[nx - 4, ny - 2], [nx + 4, ny - 2], [nx + 7, ny + 10], [nx - 7, ny + 10]], SILVER, 0.6, 0.55);
      ell(nx, ny - 2, 4.4, 2.6, SILVER, 0, 0.14);
      line(nx - 6, ny + 7, nx + 6, ny + 7, "#3c4264");
      for (let i = -4; i <= 4; i += 4) px(nx + i, ny + 4, "#3c4264");
    });
  }
  function pouch() {
    part("fur", () => {
      for (let i = 0; i < 46; i++) {
        const an = -0.25 + i / 45 * (PI + 0.5);
        const x = 82 + Math.cos(an) * 45, y = 76 + Math.sin(an) * 47;
        tube([[x - Math.cos(an) * 8, y - Math.sin(an) * 8], [x + Math.cos(an) * (4 + hash(i, 2) * 5) + Math.cos(an) * 1, y + Math.sin(an) * (3 + hash(2, i) * 6) + 3]], 3.6, 0.8, FUR, -Math.cos(an) * 0.14 - 0.02);
      }
      ell(82, 77, 45, 45, FUR);
      for (let i = 0; i < 150; i++) {
        const x = 40 + hash(i, 20) * 84, y = 76 + hash(21, i) * 44;
        if (((x - 82) / 43) ** 2 + ((y - 76) / 44) ** 2 > 0.92) continue;
        curve([[x, y], [x + (x - 82) * 0.05, y + 4], [x + (x - 82) * 0.07, y + 8]], i % 3 ? "#fffdf8" : "#b4aec0");
      }
    });
    part("cantle", () => {
      const q = [[38, 52], [44, 43], [120, 43], [126, 52], [126, 66], [116, 76], [101, 72], [82, 82], [63, 72], [48, 76], [38, 66]];
      poly(q, HIDE, 0.56, 0.45);
      const inner = q.map(p => [82 + (p[0] - 82) * 0.89, 60 + (p[1] - 60) * 0.76]);
      path([...inner, inner[0]], "#2a0e08", 2);
      path([...inner, inner[0]].map(p => [p[0] + 1, p[1] + 1]), "#d48c48", 1);
      for (let i = 0; i < inner.length; i++) {
        const a = inner[i], b = inner[(i + 1) % inner.length];
        for (let t = 0.1; t < 1; t += 0.2) px(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 3, "#f0c080");
      }
      // 型押しの組紐文様
      for (const s of [-1, 1]) {
        for (const ph of [0, PI]) {
          const pts = [];
          for (let i = 0; i <= 24; i++) pts.push([82 + s * (14 + i), 59 + Math.sin(i / 24 * TAU * 1.5 + ph) * 6]);
          tube(pts, 2.2, 2.2, HIDE, 0.12);
          path(pts.map(p => [p[0], p[1] + 2.5]), "#2a0e08");
        }
      }
    });
    part("crest", () => {
      ell(82, 60, 12, 12, SILVER);
      ell(82, 60, 8.6, 8.6, SILVER, 0, -0.18);
      for (let i = 0; i < 8; i++) ell(82 + Math.cos(i * PI / 4) * 10.4, 60 + Math.sin(i * PI / 4) * 10.4, 1.4, 1.4, SILVER, 0, 0.2);
      poly([[82, 53], [88, 60], [82, 67], [76, 60]], M("0c3c34 12685c 1c9c84 5cd0b0 c8fce8", "soft", 1), 0.6, 0.5);
      px(80, 58, "#ffffff"); px(81, 57, "#ffffff");
      for (const x of [44, 120]) { ell(x, 47, 6, 6, SILVER); ell(x, 47, 2.8, 2.8, "#3c4264"); }
    });
  }

  function scene(f, a) {
    const s = Math.sin(a * 2);
    const sway = Math.round(s * 2);
    chain(18 + sway * 0.4, 17, 44, 46, 4 + s * 2, "cl" + sway);
    chain(146 + sway * 0.4, 17, 120, 46, 4 - s * 2, "cr" + sway);
    for (const x of [18, 146]) part(null, () => { ell(x + sway * 0.4, 17, 6, 6, SILVER); ell(x + sway * 0.4, 17, 2.6, 2.6, "#3c4264"); });
    pouch();
    tassel(55, 84, 59, Math.sin(a * 2 - 0.3) * 6);
    tassel(109, 84, 59, Math.sin(a * 2 - 1.5) * 6);
    tassel(82, 90, 58, Math.sin(a * 2 - 0.9) * 6);
    twinkle(f, 6, 76, 54, 7, "#bfe0ff");
    twinkle(f, 24, 120, 47, 8, "#bfe0ff");
    twinkle(f, 38, 27, 32, 6, "#bfe0ff");
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return scottish_sporran_pouch_hi;
},
function(){
const german_spezi_glass_hi = (() => {
  // コーラと橙の二層が美しい泡炭酸杯　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
    return out;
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const COLA = M("1c0806 36100a 561c0c 7c2e10 a44a18 cc7828", "soft", 0.6);
  const ORANGE = M("b84406 e06008 fa8410 ffa820 ffcc44 ffe888", "soft", 0.6);
  const PEEL = M("b84a00 e86c00 ff9408 ffbc30", "crumb", 0.6);
  const PULP = M("e07000 ff9a10 ffbc2c ffd858", "soft", 0.4);
  const STRAW = M("7a0c1c b41828 e8343c ff7468", "soft", 1);
  const CX = 76, TOP = 34, BOT = 146;
  const halfW = y => 38 - (y - TOP) / (BOT - TOP) * 9;

  function liquid() {
    part("liquid", () => {
      const wave = x => 91 + Math.sin(x * 0.17) * 2.2 + (noise(x * 0.2, 3) - 0.5) * 4;
      area(CX - 40, 44, CX + 40, BOT - 7, COLA, (x, y) => {
        const w = halfW(y) - 3, u = (x - CX) / w;
        if (Math.abs(u) > 1 || y > BOT - 10 + Math.sqrt(1 - u * u) * 4) return null;
        const split = wave(x);
        const edge = 1 - Math.sqrt(1 - u * u);
        const shine = (u > -0.8 && u < -0.5 ? 0.2 : 0) + (u > 0.55 && u < 0.85 ? 0.14 : 0) - edge * 0.25;
        if (y < split) return 0.28 + (y - 44) * 0.004 + shine + (y > split - 7 ? (y - split + 7) * 0.05 : 0);
        return null;
      });
      area(CX - 40, 84, CX + 40, BOT - 7, ORANGE, (x, y) => {
        const w = halfW(y) - 3, u = (x - CX) / w;
        if (Math.abs(u) > 1 || y > BOT - 10 + Math.sqrt(1 - u * u) * 4) return null;
        const split = wave(x);
        if (y < split) return null;
        const edge = 1 - Math.sqrt(1 - u * u);
        const shine = (u > -0.8 && u < -0.5 ? 0.22 : 0) + (u > 0.55 && u < 0.85 ? 0.12 : 0) - edge * 0.3;
        return 0.5 + (y - 91) * 0.002 + shine - (y < split + 5 ? (split + 5 - y) * 0.055 : 0);
      });
    });
  }
  function glassBack() {
    part("back", () => {
      area(CX - 40, TOP, CX + 40, BOT, M("a8c4dc c4daec dcecf8 f4fbff", "soft"), (x, y) => {
        const w = halfW(y), u = (x - CX) / w;
        if (Math.abs(u) > 1 || y > BOT - 5 + Math.sqrt(1 - u * u) * 5) return null;
        return y > BOT - 9 ? 0.3 + (u < -0.3 ? 0.5 : u > 0.5 ? 0.3 : 0) : 0.62 - u * 0.25;
      });
    });
  }
  function ice(x, y, ang) {
    const c = Math.cos(ang) * 11, s = Math.sin(ang) * 11;
    const q = [[x - c, y - s], [x + s, y - c], [x + c, y + s], [x - s, y + c]];
    part(null, () => {
      spans(q, (i, j) => { const at = j * S + i; px(i, j, mix(fb[at] || hex("#cc7828"), hex("#fff4dc"), 0.34)); });
      path([q[0], q[1], q[2]], "#fff0d0", 2);
      path([q[2], q[3], q[0]], "#cc7828", 1);
      line(x - c * 0.5, y - s * 0.5, x + s * 0.4, y - c * 0.4, "#ffffff");
    }, true);
  }
  function rim() {
    part("rim", () => {
      for (let i = 0; i <= 220; i++) {
        const an = i / 220 * TAU, x = CX + Math.cos(an) * halfW(TOP), y = TOP + Math.sin(an) * 8;
        rect(x - 1, y - 1, 2, 2, Math.sin(an) > 0 ? "#f4fbff" : "#a8c4dc");
      }
      for (let y = TOP + 6; y < BOT - 14; y++) {
        const w = halfW(y);
        if (y < 112 || y > 119) { px(CX - w + 6, y, "#ffffff"); px(CX - w + 7, y, "#ffffff"); }
        if (y < 66) px(CX - w + 10, y, "#e8f6ff");
        if (y > 52 && y < 126) px(CX + w - 6, y, "#e8f6ff");
      }
      curve([[CX - 22, BOT - 5], [CX, BOT - 2], [CX + 22, BOT - 5]], "#ffffff");
    }, true);
  }
  function slice() {
    part("slice", () => {
      const x = 118, y = 42;
      ell(x, y, 25, 25, PEEL);
      ell(x, y, 21, 21, M("ffd070 ffe4a0 fff4d0", "soft"));
      for (let k = 0; k < 9; k++) {
        const a0 = k * TAU / 9 + 0.06, a1 = (k + 1) * TAU / 9 - 0.06, am = (a0 + a1) / 2;
        poly([[x + Math.cos(am) * 3.4, y + Math.sin(am) * 3.4], [x + Math.cos(a0) * 18.4, y + Math.sin(a0) * 18.4], [x + Math.cos(am) * 19.4, y + Math.sin(am) * 19.4], [x + Math.cos(a1) * 18.4, y + Math.sin(a1) * 18.4]], PULP, 0.55, 0.4);
        line(x + Math.cos(am) * 7, y + Math.sin(am) * 7, x + Math.cos(am) * 14, y + Math.sin(am) * 14, "#ffe888");
      }
      ell(x, y, 2.6, 2.6, "#fff4d0");
    });
  }

  function scene(f, a) {
    part("straw", () => {
      tube([[66, 46], [42, 14]], 4.6, 4.6, STRAW);
      for (let k = 0; k < 3; k++) line(44 + k * 6, 22 + k * 8, 49 + k * 6, 18 + k * 8, "#fff0e8", 2);
      ell(42, 14, 3.6, 3, "#5a0814", -0.9);
    });
    glassBack();
    liquid();
    ice(62, 60 + Math.round(Math.sin(a * 2) * 2), 0.35 + Math.sin(a) * 0.08);
    ice(91, 66 + Math.round(Math.sin(a * 2 + 2) * 2), -0.3 - Math.sin(a) * 0.08);
    // 二層を突き抜けて昇る泡
    for (let i = 0; i < 40; i++) {
      const speed = 1 + i % 3 % 2, p = wrap(f * speed / 48 + hash(i, 33), 1);
      const y = BOT - 14 - p * 88;
      const x = CX + (hash(34, i) - 0.5) * 2 * (halfW(y) - 9) + Math.sin(p * TAU * 2 + i) * 2;
      const low = y > 91;
      if (i % 5 === 0) { ell(x, y, 2.4, 2.4, low ? "#fff4c0" : "#f0c890"); px(x, y, low ? "#ffa820" : "#561c0c"); px(x - 1, y - 1, "#ffffff"); }
      else if (i % 5 < 3) rect(x, y, 2, 2, low ? "#fff8d8" : "#e8b070");
      else px(x, y, "#ffffff");
    }
    // 液面の泡
    part("surf", () => {
      ell(CX, 45, halfW(45) - 3, 7, M("7c2e10 a44a18 cc7828 e8a860", "soft"));
      for (let i = 0; i < 46; i++) {
        const an = hash(i, 50) * TAU, r = Math.sqrt(hash(51, i));
        const x = CX + Math.cos(an) * r * (halfW(45) - 7), y = 45 + Math.sin(an) * r * 4.6;
        ell(x, y, 1.6 + hash(i, 52) * 1.6, 1.5, M("cc8c50 ecc08c fff0d8 fffcf4", "soft", 1), 0, 0.1);
      }
    }, true);
    rim();
    // 表面の水滴
    for (const [x, y, sp] of [[52, 68, 0], [99, 96, 17], [58, 114, 31], [92, 56, 9]]) {
      const p = wrap(f + sp, 48), dy = p > 34 ? (p - 34) * 1.6 : 0;
      part(null, () => { ell(x, y + dy, 2.2, 2.8, M("78a8d0 b4d8f0 e8f8ff ffffff", "soft", 1), 0, 0.1); px(x - 1, y + dy - 1, "#ffffff"); }, true);
      if (dy) line(x, y, x, y + dy - 3, "#ffe8c0");
    }
    slice();
    twinkle(f, 12, 49, 42, 7);
    twinkle(f, 32, 126, 28, 8);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return german_spezi_glass_hi;
},
function(){
const wooden_ball_cup_catapult_hi = (() => {
  // てこで木玉をカップへ飛ばす投玉玩具　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
    return out;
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const HINOKI = M("8a5a28 b4823c d8aa5c f0cc84 fce6b0", "wood", 0.5);
  const BEECH = M("5c2e14 844620 ac6630 ce8c48 e8b470", "wood", 0.6);
  const CUPW = M("52240e 7c3c18 a85c28 cc8440 e8b068 ffd898", "woodV", 1);
  const RED = M("62060c 96101a cc2224 ee4434 ff7c60 ffb4a0", "gloss", 1.6);
  const BLUE = M("10305c 1c4c8c 2c70bc 4c9ce0 8cc8f8", "soft", 0.8);

  function base() {
    part("base", () => {
      poly([[11, 134], [24, 122], [142, 122], [154, 134]], HINOKI, 0.74, 0.25);
      poly([[11, 134], [154, 134], [154, 143], [150, 147], [15, 147], [11, 143]], HINOKI, 0.42, 0.3);
      line(12, 135, 153, 135, "#fce6b0");
    });
    part("fulcrum", () => {
      poly([[57, 106], [65, 106], [76, 133], [46, 133]], BLUE, 0.55, 0.5);
      ell(61, 108, 6, 6, BLUE, 0, 0.08);
      ell(61, 130, 2, 2, "#10305c");
    });
  }
  // angは正で左上がり
  function seesaw(ang, key) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const T = (u, v) => [61 + u * ca - v * sa, 105 + u * sa + v * ca];
    part(key, () => {
      poly([T(-48, -5), T(44, -5), T(46, -2), T(46, 4), T(-48, 4), T(-50, 2), T(-50, -3)], BEECH, 0.62, 0.35);
      line(...T(-48, -4), ...T(43, -4), "#e8b470");
      // 玉の受け皿
      tube(spline([T(-49, -5), T(-49, -11), T(-46, -12)]), 2.6, 2.6, BEECH, 0.08);
      tube(spline([T(-23, -5), T(-23, -11), T(-26, -12)]), 2.6, 2.6, BEECH, 0.08);
      for (const u of [30, 38]) poly([T(u, -5), T(u + 3, -5), T(u + 3, 4), T(u, 4)], RED, 0.6, 0.2);
    });
    part(null, () => { ell(...T(0, 0), 4, 4, HINOKI, 0, 0.1); ell(...T(0, 0), 1.6, 1.6, "#5c2e14"); });
  }
  function cupBack() {
    part("cupB", () => {
      lathe(126, [[104, 7], [112, 4.6], [120, 7], [126, 16], [131, 17]], CUPW, 0, 3);
      lathe(126, [[76, 25], [84, 24], [94, 19], [102, 10], [106, 7]], CUPW, 0, 5);
      ell(126, 76, 25, 9, CUPW, 0, 0.14);
      ell(126, 76, 21, 7, M("2a0e06 4a1e0c 6c3414", "soft"), 0, 0);
    });
  }
  function cupFront() {
    part("cupF", () => {
      area(99, 76, 153, 92, CUPW, (x, y) => {
        const u = (x - 126) / 25;
        if (Math.abs(u) > 1) return null;
        const lip = 76 + 8.6 * Math.sqrt(1 - u * u);
        if (y < lip - 1.6 || y > lip + 6) return null;
        return lit(u, 0, Math.sqrt(1 - u * u), 1) + (y < lip + 0.8 ? 0.22 : 0);
      });
    }, true);
    for (let x = -23; x <= 23; x++) {
      const d = Math.sqrt(1 - (x / 25) ** 2);
      rect(126 + x, 85 + d * 8, 1, 3, x < 6 ? "#cc2224" : "#96101a");
      px(126 + x, 90 + d * 8, "#fce6b0");
    }
    curve([[106, 87], [110, 96], [118, 103]], "#ffd898", 2);
  }
  function ball(x, y, spin) {
    part(null, () => {
      ell(x, y, 12, 12, RED);
      const sx = Math.cos(spin) * 7, sy = Math.sin(spin) * 7;
      curve([[x - sy * 1.2, y + sx * 1.2], [x + sx * 0.5, y + sy * 0.5], [x + sy * 1.2, y - sx * 1.2]], "#f0cc84", 2);
      ell(x - 4.6, y - 5, 3, 2.4, "#ffd8cc", -0.7);
      px(x - 5, y - 6, "#ffffff"); px(x - 4, y - 6, "#ffffff");
    });
  }

  const REST = -0.3, FIRED = 0.3;
  const START = [27, 82], GOAL = [126, 71];
  function scene(f) {
    // 0-7:ため、8-10:跳ね上げ、9-26:放物線、27-35:カップで跳ねる、36-47:戻る
    let ang = REST, x = START[0], y = START[1], spin = -0.6, back = false;
    if (f >= 8) ang = f < 11 ? REST + (FIRED - REST) * (f - 7) / 3 : f < 36 ? FIRED : FIRED + (REST - FIRED) * Math.min(1, (f - 35) / 6);
    if (f >= 4 && f < 8) y += 1;
    if (f >= 9 && f < 27) {
      const p = (f - 8) / 19;
      x = START[0] + (GOAL[0] - START[0]) * p;
      y = START[1] + (GOAL[1] - START[1]) * p - Math.sin(p * PI) * 52;
      spin = p * TAU * 2;
    } else if (f >= 27 && f < 36) {
      x = GOAL[0]; y = GOAL[1] + [3, 6, 2, -3, -1, 3, 6, 5, 5][f - 27]; spin = 0.4;
    } else if (f >= 36) {
      const p = (f - 35) / 13;
      x = GOAL[0] + (START[0] - GOAL[0]) * p;
      y = GOAL[1] + 5 + (START[1] - GOAL[1] - 5) * p - Math.sin(p * PI) * 46;
      spin = 0.4 - p * (TAU + 1); back = true;
    }
    base();
    cupBack();
    seesaw(ang, ang === REST ? "rest" : ang === FIRED ? "fired" : null);
    ball(x, y, spin);
    cupFront();
    // 軌跡
    if ((f >= 11 && f < 27) || (back && f < 46)) {
      for (let k = 2; k <= 5; k++) {
        const p = back ? (f - 35 - k * 0.9) / 13 : (f - 8 - k * 0.9) / 19;
        if (p <= 0.03) continue;
        const tx = back ? GOAL[0] + (START[0] - GOAL[0]) * p : START[0] + (GOAL[0] - START[0]) * p;
        const ty = back ? GOAL[1] + 5 + (START[1] - GOAL[1] - 5) * p - Math.sin(p * PI) * 46 : START[1] + (GOAL[1] - START[1]) * p - Math.sin(p * PI) * 52;
        const s = k < 4 ? 3 : 2;
        if (Math.hypot(tx - x, ty - y) > 14) rect(tx - 1, ty - 1, s, s, k < 4 ? "#ee4434" : "#ff9c80");
      }
    }
    if (f >= 8 && f < 14) {
      const p = f - 8;
      for (const [sx, sy, dx, dy] of [[14, 72, -0.4, -1], [42, 68, 0.5, -1], [84, 132, 1, -0.4]]) line(sx + dx * p, sy + dy * p, sx + dx * (p + 7 - p), sy + dy * (p + 7 - p), "#f0a020", 2);
    }
    if (f >= 27 && f < 35) {
      const p = f - 27;
      for (let i = 0; i < 7; i++) {
        const an = -PI * (0.12 + i * 0.127), d = 16 + p * 1.5;
        line(126 + Math.cos(an) * d, 70 + Math.sin(an) * d, 126 + Math.cos(an) * (d + 7 - p * 0.7), 70 + Math.sin(an) * (d + 7 - p * 0.7), i % 2 ? "#ffd020" : "#ff8a20", 2);
      }
    }
    twinkle(f, 40, 143, 80, 7);
    twinkle(f, 2, 22, 76, 6);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return wooden_ball_cup_catapult_hi;
},
function(){
const ceramic_swallow_wall_vase_hi = (() => {
  // 小花を挿す燕型の青い陶器壁掛け花器　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
    return out;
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const COBALT = M("0a1050 101c7c 1830ac 2450d8 3c7cf0 78b0ff c8e4ff", "gloss", 1.6);
  const DEEP = M("08083a 0e1460 16248c 2038b4 3054d0", "gloss", 1);
  const WHITE = M("9c9cc0 c8c8e0 eaeaf6 fffffc", "soft", 1);
  const RUSTY = M("7a2410 ac3c18 d86028 f8904c", "soft", 1);
  const LEAF = M("10482a 1c6c36 309444 58bc50 98e070", "soft", 0.6);
  const POLLEN = M("b06800 e09400 ffc418 ffec70", "crumb", 0.6);

  // 一枚の面の翼に、羽の境目を彫る。outは外形、quillsは羽の筋
  function wing(out, quills, m, key, base) {
    part(key, () => {
      poly(out, m, base, 0.45);
      for (const q of quills) {
        const pts = spline(q, 8);
        path(pts.map(p => [p[0], p[1] + 2]), "#0a1050", 1);
        path(pts, "#3c7cf0", 2);
        path(pts.slice(3, -5).map(p => [p[0], p[1] - 1]), "#78b0ff", 1);
      }
    });
  }
  function hook() {
    part("hook", () => {
      tube(spline([[104, 98], [112, 84], [108, 76], [102, 80]]), 2.2, 2.2, M("5a3c10 8c6418 c09828 ecc848 fff088", "metal", 1.4));
    });
  }
  function tail() {
    part("tail", () => {
      tube(spline([[104, 104], [128, 116], [153, 123]]), 8, 1.4, DEEP);
      tube(spline([[96, 112], [112, 132], [126, 150]]), 8, 1.4, DEEP, -0.04);
      poly([[94, 100], [118, 110], [112, 120], [92, 116]], COBALT, 0.45, 0.4);
      curve([[104, 102], [130, 115], [150, 122]], "#3c7cf0");
      curve([[99, 112], [112, 130], [124, 147]], "#3c7cf0");
    });
  }
  function body() {
    part("body", () => {
      tube(spline([[44, 92], [66, 100], [90, 108], [108, 110]]), 18, 9, COBALT);
      // 白い腹
      area(36, 92, 112, 126, WHITE, (x, y) => {
        const u = (x - 72) / 33, v = (y - 110 - (x - 72) * 0.14) / 9.5;
        const d = u * u + v * v;
        if (d > 1 || y < 101 + (x - 72) * 0.24) return null;
        return 0.82 - v * 0.34 - u * 0.12;
      });
      curve([[52, 103], [70, 108], [92, 113]], "#0a1050", 1);
    });
    part("head", () => {
      ell(40, 86, 21, 19, COBALT);
      ell(36, 97, 13, 8.6, RUSTY, 0.25);
      ell(33, 80, 7.4, 5, "#78b0ff", -0.6);
      ell(31, 79, 4, 2.6, "#c8e4ff", -0.6);
      ell(48, 75, 2.4, 1.6, "#c8e4ff", -0.4);
    });
    part("beak", () => {
      poly([[22, 83], [9, 90], [22, 92]], M("14101c 2c2438 4c4260", "soft", 1), 0.55, 0.5);
      line(10, 90, 22, 89, "#6c6484");
    });
    part(null, () => {
      ell(32, 87, 5.4, 5.8, "#fffefd");
      ell(31.6, 87.4, 4, 4.4, "#140c1c");
      ell(30.4, 85.6, 1.7, 1.6, "#ffffff");
      px(33, 89, "#78b0ff");
    }, true);
    // 背の花挿し口
    part("mouth", () => {
      ell(70, 89, 15, 7, COBALT, 0.2, 0.16);
      ell(70, 89, 10.6, 4.4, "#08083a", 0.2);
    });
  }
  function flower(sway) {
    part(null, () => {
      const hx = 66 + sway, hy = 45 + Math.abs(sway) * 0.25;
      const stem = spline([[70, 89], [71 + sway * 0.2, 72], [hx + 1, hy + 8]]);
      tube(stem, 2.4, 2, LEAF);
      for (const [s, y, len] of [[-1, 74, 17], [1, 70, 19]]) {
        const bx = 70.5 + sway * 0.25, tx = bx + s * len + sway * 0.4, ty = y - 13;
        tube(spline([[bx, y], [bx + s * len * 0.6, y - 4], [tx, ty]]), 1.6, 1, LEAF);
        ell(bx + s * len * 0.62 + sway * 0.25, y - 7, len * 0.46, 5, LEAF, s * -0.55);
        line(bx + s * 3, y - 2, tx - s * 3, ty + 3, "#98e070");
      }
      for (let k = 0; k < 5; k++) {
        const an = -PI / 2 + k * TAU / 5 + sway * 0.03;
        ell(hx + Math.cos(an) * 12, hy + Math.sin(an) * 11, 11, 8.6, WHITE, an, 0.06);
      }
      for (let k = 0; k < 5; k++) {
        const an = -PI / 2 + k * TAU / 5 + sway * 0.03;
        line(hx + Math.cos(an) * 6, hy + Math.sin(an) * 6, hx + Math.cos(an) * 15, hy + Math.sin(an) * 14, "#c8c8e0");
      }
      ell(hx, hy, 6.4, 6, POLLEN);
      px(hx - 2, hy - 2, "#fff8c0"); px(hx - 1, hy - 3, "#fff8c0");
    });
    // 蕾
    part(null, () => {
      const x = 90 + sway * 0.8, y = 52;
      tube(spline([[72, 82], [83, 66], [x, y]]), 1.4, 1.2, LEAF);
      ell(x, y - 2, 4.4, 6, WHITE, 0.5);
      ell(x - 1, y + 2, 3.6, 2.8, LEAF, 0.5);
    });
  }

  function scene(f, a) {
    const sway = Math.round(Math.sin(a * 2) * 5);
    wing([[52, 98], [96, 106], [90, 118], [82, 119], [78, 129], [68, 130], [62, 140], [52, 139], [34, 150], [40, 132], [44, 116]],
      [[[70, 104], [56, 122], [39, 143]], [[78, 106], [70, 122], [58, 134]], [[86, 108], [82, 118], [73, 126]]], DEEP, "wingL", 0.46);
    tail();
    hook();
    wing([[62, 92], [76, 70], [96, 48], [122, 30], [154, 18], [148, 34], [151, 38], [140, 50], [142, 56], [129, 65], [131, 72], [116, 78], [116, 86], [100, 96], [78, 100]],
      [[[72, 84], [100, 54], [148, 23]], [[80, 88], [108, 64], [145, 40]], [[86, 91], [110, 76], [136, 57]], [[90, 95], [106, 86], [125, 70]]], COBALT, "wingR", 0.56);
    body();
    part("cover", () => {
      ell(86, 95, 16, 10, COBALT, -0.45, 0.04);
      for (let i = 0; i < 4; i++) curve([[78 + i * 6, 101 - i * 3], [86 + i * 6, 98 - i * 4], [92 + i * 6, 91 - i * 4]], "#101c7c");
    });
    flower(sway);
    // 釉薬の艶が翼を走る
    const p = wrap(f, 48) / 24;
    if (p < 1) {
      const d0 = 80 + p * 90;
      for (let y = 18; y < 100; y++) {
        for (let k = 0; k < 6; k++) {
          const x = Math.round(d0 + k - (y - 60) * 0.5);
          if (x < 78 || x > 158 || (k > 2 && k < 4)) continue;
          const at = y * S + x, c = g[at];
          if (c && (c >> 16 & 255) > 110 && (c & 255) < 100) g[at] = mix(c, hex("#e8f4ff"), 0.6);
        }
      }
    }
    twinkle(f, 14, 33, 79, 7, "#bfe0ff");
    twinkle(f, 30, 134, 45, 9, "#bfe0ff");
    twinkle(f, 42, 62, 36, 6);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return ceramic_swallow_wall_vase_hi;
},
function(){
const raw_cobalt_glass_cullet_hi = (() => {
  // 深い群青に透けるコバルト硝子原塊　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
    return out;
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const G = M("04063a 081068 0c1c9c 1430d0 2c58f4 5890ff 98c4ff d8ecff", "none");
  // 頂点
  const V = {
    a: [62, 18], b: [103, 26], c: [132, 57], d: [141, 103], e: [116, 134], f: [62, 140], h: [28, 118], i: [20, 74], j: [38, 40],
    p: [69, 50], q: [106, 62], r: [56, 88], s: [101, 103]
  };
  // [頂点の並び, 明るさ, 光る順, 明るさの傾き]
  const FACES = [
    ["a b p", 0.82, 0.0, 0.2], ["a p j", 0.66, 0.5, 0.25], ["b q p", 0.6, 1.1, 0.35], ["b c q", 0.74, 1.7, 0.3],
    ["j p r i", 0.52, 2.3, 0.4], ["p q s r", 0.4, 2.9, 0.55], ["c d s q", 0.34, 3.5, 0.45], ["i r h", 0.3, 4.1, 0.3],
    ["r s f", 0.55, 4.7, 0.4], ["r f h", 0.18, 5.2, 0.25], ["s e f", 0.24, 5.8, 0.3], ["s d e", 0.14, 0.8, 0.25]
  ];

  function facet(pts, base, fall) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    spans(pts, (x, y) => {
      const v = (x - x0) / (x1 - x0) * 0.5 + (y - y0) / (y1 - y0) * 0.5;
      // 貝殻状の割れ模様と内側の濁り
      const ring = Math.sin(Math.hypot(x - x0 + 6, (y - y1 - 4) * 1.2) * 0.42);
      const depth = noise(x * 0.05, y * 0.05) - 0.5;
      px(x, y, tone(G, base + (0.5 - v) * fall + (ring > 0.9 ? 0.07 : ring < -0.95 ? -0.05 : 0) + depth * 0.22, x, y));
    });
  }
  function shard(key, pts, mid, phase, k) {
    part(key + k, () => {
      const n = pts.length;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        const light = -((a[0] + b[0]) / 2 - mid[0]) - ((a[1] + b[1]) / 2 - mid[1]);
        facet([a, b, mid], clamp(0.45 + light * 0.02 + k * 0.05, 0.1, 0.9), 0.3);
        line(a[0], a[1], mid[0], mid[1], light > 0 ? "#98c4ff" : "#1430d0");
      }
    });
  }

  function scene(f, a) {
    const frame = f >> 1;
    part("chunk" + frame, () => {
      const t = frame / 24 * TAU;
      for (const [keys, base, ph, fall] of FACES) {
        const glow = Math.pow(Math.max(0, Math.cos(t * 2 - ph)), 6);
        facet(keys.split(" ").map(k => V[k]), base + glow * 0.28, fall);
      }
      // 稜線
      const edge = (s, col, w) => { const q = s.split(" ").map(k => V[k]); path(q, col, w); };
      edge("a p r f", "#98c4ff"); edge("j p q c", "#5890ff"); edge("b p", "#d8ecff"); edge("b q s e", "#5890ff");
      edge("i r s d", "#2c58f4"); edge("f s", "#98c4ff"); edge("h r", "#1430d0");
      edge("i j a b", "#d8ecff", 2); edge("b c d", "#5890ff"); edge("h f e d", "#2c58f4");
      // 欠け跡と気泡
      curve([[75, 58], [86, 66], [88, 80]], "#98c4ff"); curve([[72, 61], [82, 70], [83, 83]], "#2c58f4");
      curve([[36, 62], [44, 66], [46, 76]], "#98c4ff"); curve([[112, 78], [122, 88], [122, 100]], "#1430d0");
      for (const [x, y, r] of [[84, 90, 2.4], [74, 112, 1.6], [50, 64, 1.4], [113, 46, 1.8], [96, 76, 1.2]]) {
        ell(x, y, r, r, "#98c4ff"); px(x - 1, y - 1, "#ffffff");
      }
      line(64, 23, 96, 29, "#ffffff", 2); line(27, 70, 41, 44, "#ffffff"); line(72, 52, 90, 58, "#d8ecff");
    });
    const k = Math.round(Math.max(0, Math.sin(a * 2)));
    shard("s1", [[120, 118], [139, 112], [153, 130], [146, 148], [124, 146], [112, 134]], [134, 128], 1, k);
    shard("s2", [[13, 132], [27, 121], [44, 132], [40, 148], [20, 149]], [28, 135], 2, 1 - k);
    part("chips", () => {
      facet([[52, 148], [60, 141], [68, 150]], 0.6, 0.4);
      facet([[98, 146], [106, 142], [108, 151], [101, 152]], 0.42, 0.4);
    });
    twinkle(f, 0, 63, 21, 14, "#bfe0ff");
    twinkle(f, 12, 106, 62, 11, "#bfe0ff");
    twinkle(f, 24, 30, 46, 9, "#bfe0ff");
    twinkle(f, 33, 101, 103, 10, "#bfe0ff");
    twinkle(f, 40, 138, 114, 7, "#bfe0ff");
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return raw_cobalt_glass_cullet_hi;
},
function(){
const korean_gayageum_zither_hi = (() => {
  // 十二本の雁足と絹弦が並ぶ韓国の伽耶琴　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
    return out;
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const PAUL = M("7a4418 a46428 c8883c e4ac58 f8d080", "soft", 0.4);
  const DARK = M("240c08 40160c 602414 843a1e a8562c", "wood", 0.8);
  const BRIDGE = M("2c0e08 4c1c0e 723018 9c4a24 c86c38", "soft", 1);
  const RED = M("640818 9c1022 d42030 f84c48 ff908c", "soft", 1);
  const GOLD = M("7a5010 b08018 e0b030 ffdc60 fff4a0", "soft", 1.2);
  // 胴の長さ方向(u)と幅方向(v)を画面座標へ
  const AN = -0.5, CA = Math.cos(AN), SA = Math.sin(AN);
  const K = 0.88, X0 = 81, Y0 = 76;
  const P = (u, v) => [X0 + (u * CA - v * SA) * K, Y0 + (u * SA + v * CA) * K];
  const inv = (x, y) => [((x - X0) * CA + (y - Y0) * SA) / K, ((y - Y0) * CA - (x - X0) * SA) / K];

  function body() {
    part("body", () => {
      // 側板の厚み
      poly([P(-66, 23), P(72, 23), P(72, 33), P(-66, 33)], DARK, 0.45, 0.35);
      poly([P(72, -23), P(78, -16), P(78, 28), P(72, 33)], DARK, 0.3, 0.2);
      const top = [P(-66, -23), P(72, -23), P(72, 23), P(-66, 23)];
      spans(top, (x, y) => {
        const [u, v] = inv(x, y);
        const grain = v * 0.62 + noise(u * 0.035, v * 0.12) * 6;
        let t = 0.68 - (v / 23) * (v / 23) * 0.2 - v * 0.004 + (noise(u * 0.07, v * 0.5) - 0.5) * 0.14;
        if (wrap(grain, 3.2) < 0.7) t -= 0.12;
        if (Math.abs(v + 17) < 2) t += 0.14;
        px(x, y, tone(PAUL, t, x, y));
      });
      line(...P(-66, -23), ...P(72, -23), "#f8d080");
      line(...P(-66, 23), ...P(72, 23), "#40160c", 2);
      line(...P(-66, 28), ...P(72, 28), "#a8562c");
    });
    part("head", () => {
      poly([P(52, -24), P(73, -24), P(73, 24), P(52, 24)], DARK, 0.5, 0.35);
      poly([P(48, -24), P(53, -24), P(53, 24), P(48, 24)], GOLD, 0.6, 0.3);
      for (const v of [-13, 0, 13]) {
        const c = P(64, v);
        for (let k = 0; k < 6; k++) ell(c[0] + Math.cos(k * PI / 3) * 3.4, c[1] + Math.sin(k * PI / 3) * 3.4, 1.8, 1.8, GOLD);
        ell(c[0], c[1], 1.8, 1.8, "#d42030");
      }
    });
    // 羊耳頭（尾の飾り板）
    part("tail", () => {
      tube(spline([P(-64, -22), P(-70, -28), P(-75, -23), P(-72, -17), P(-68, -20)]), 4, 3, DARK, 0.08);
      tube(spline([P(-64, 22), P(-70, 29), P(-75, 25), P(-72, 19), P(-68, 21)]), 4, 3, DARK, 0.08);
      poly([P(-71, -21), P(-60, -23), P(-60, 23), P(-71, 21)], DARK, 0.62, 0.4);
      poly([P(-59, -23), P(-56, -23), P(-56, 23), P(-59, 23)], GOLD, 0.6, 0.3);
    });
  }

  const STR = i => -19.5 + i * 3.55;
  const BU = i => -38 + i * 7;
  function strings(f) {
    for (let i = 0; i < 12; i++) {
      const v = STR(i), bu = BU(i);
      const t = wrap(f - i * 4, 48);
      const amp = t < 14 ? (1 - t / 14) * 2.8 : 0;
      const osc = t % 2 ? -1 : 1;
      const top = P(bu, v);
      const lift = [top[0], top[1] - 4];
      const pts = [P(-58, v)];
      for (let k = 1; k <= 12; k++) {
        const s = k / 12, a = P(-58, v), q = [a[0] + (lift[0] - a[0]) * s, a[1] + (lift[1] - a[1]) * s];
        const w = Math.sin(s * PI) * amp * osc;
        pts.push([q[0] - SA * w, q[1] + CA * w]);
      }
      pts.push(P(52, v));
      path(pts.map(p => [p[0], p[1] + 1]), "#8a5424");
      path(pts, amp > 1 ? "#fffbe0" : i % 2 ? "#e8e4f0" : "#ffffff");
      if (amp > 0.6) path(pts.slice(1, 13).map(p => [p[0] + SA * amp * osc * 2, p[1] - CA * amp * osc * 2]), "#fff0b0");
      if (t < 10) {
        const m = P((-58 + bu) / 2, v);
        star(m[0], m[1], 5, 1 - t / 10, "#ffe070");
      }
    }
  }
  function bridges() {
    for (let i = 0; i < 12; i++) {
      part("br" + i, () => {
        const c = P(BU(i), STR(i));
        poly([[c[0] - 4, c[1] + 3], [c[0] - 1, c[1] - 6], [c[0] + 1, c[1] - 6], [c[0] + 4, c[1] + 3], [c[0] + 2, c[1] + 3], [c[0], c[1]], [c[0] - 2, c[1] + 3]], BRIDGE, 0.62, 0.5);
      });
      const c = P(BU(i), STR(i));
      rect(c[0] - 2, c[1] - 6, 5, 1, "#fffbe8");
    }
  }
  function cords(a) {
    // 尾に巻いた紅の紐と房
    part("coil", () => {
      for (let i = 0; i < 12; i++) {
        const v = STR(i);
        tube([P(-58, v), P(-67, v * 0.92)], 1.6, 1.6, RED, i % 2 ? 0.1 : -0.06);
        ell(...P(-58, v), 1.8, 1.8, "#ffffff");
      }
      tube([P(-66, -20), P(-66, 20)], 2.6, 2.6, RED);
    });
    for (const [v, len, ph] of [[-6, 36, 0], [9, 33, 1.4], [20, 24, 2.6]]) {
      part(null, () => {
        const s = P(-69, v), sw = Math.sin(a * 2 + ph) * 3;
        const bottom = Math.min(146, s[1] + len);
        const knot = [s[0] - 5 + sw * 0.5, bottom - 15];
        tube(spline([s, [s[0] - 7, s[1] + (knot[1] - s[1]) * 0.45], knot]), 1.8, 1.8, RED);
        for (let i = 0; i < 9; i++) {
          const u = (i / 8 - 0.5) * 2;
          tube(spline([[knot[0] + u * 2, knot[1] + 3], [knot[0] + u * 4.6 + sw * 0.4, knot[1] + 9], [knot[0] + u * 6 + sw, bottom + 2 - Math.abs(u) * 2]], 4), 1.4, 0.9, RED, -u * 0.16);
        }
        ell(knot[0], knot[1], 4.2, 4.2, RED, 0, 0.08);
        line(knot[0] - 4, knot[1] + 4, knot[0] + 4, knot[1] + 4, "#ffdc60", 2);
      });
    }
  }

  function scene(f, a) {
    body();
    strings(f);
    bridges();
    cords(a);
    twinkle(f, 10, 134, 33, 7);
    twinkle(f, 34, 110, 92, 6);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return korean_gayageum_zither_hi;
},
function(){
const linen_banneton_basket_hi = (() => {
  // 渦巻き粉模様が残る籐のパン発酵かご　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
    return out;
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const CANE = M("62381a 8c5a2a b4803e d4a458 ecc678 fce4a4 fff4cc", "soft", 0.6);
  const FLOUR = M("c8b498 dccab0 ecdec6 f8f0e0 fffdf6", "stone");
  const LINEN = M("8c7c70 b4a494 d4c6b4 ece2d0 fcf6e8", "cloth");
  const CX = 82, CY = 82;

  function ringPts(cx, cy, rx, ry, from, to) {
    const n = Math.max(8, Math.round((to - from) * rx / 4)), pts = [];
    for (let i = 0; i <= n; i++) {
      const an = from + (to - from) * i / n;
      pts.push([cx + Math.cos(an) * rx, cy + Math.sin(an) * ry]);
    }
    return pts;
  }
  // 籐の一巻き。斜めの巻き目を重ねる
  function coil(cx, cy, rx, ry, r, from, to, bias, seed) {
    tube(ringPts(cx, cy, rx, ry, from, to), r, r, CANE, bias);
    const step = 6.5 / rx;
    for (let an = from + seed * step * 0.37; an < to; an += step) {
      const x = cx + Math.cos(an) * rx, y = cy + Math.sin(an) * ry;
      const tx = -Math.sin(an) * rx, ty = Math.cos(an) * ry, l = Math.hypot(tx, ty) || 1;
      const ux = tx / l, uy = ty / l, k = r * 0.75;
      line(x - uy * -k - ux * 2, y - ux * k - uy * 2, x + uy * -k + ux * 2, y + ux * k + uy * 2, bias < -0.05 ? "#8c5a2a" : "#b4803e");
    }
  }
  function cloth() {
    part("cloth", () => {
      poly([[15, 116], [40, 96], [128, 100], [150, 126], [112, 150], [38, 146]], LINEN, 0.62, 0.35);
      for (let i = 4; i < 26; i += 5) {
        line(15 + i * 0.9, 116 + i * 1.02, 40 + i * 2.8, 96 + i * 0.3, "#b4a494");
      }
      path([[18, 117], [39, 144], [111, 148], [146, 126]], "#a84438", 1);
      path([[22, 118], [40, 141], [110, 144], [142, 126]], "#a84438", 1);
      for (let i = 0; i < 24; i++) { const x = 40 + i * 3; line(x, 147 + i * 0.05, x - 1, 151, "#d4c6b4"); }
      curve([[30, 126], [52, 134], [60, 145]], "#8c7c70"); curve([[134, 120], [122, 134], [126, 140]], "#8c7c70");
    });
  }
  function basket() {
    part("outer", () => {
      // 側面の巻き
      for (let k = 4; k >= 1; k--) {
        coil(CX, CY + k * 8.4, 63 - k * k * 0.9, 40 - k * 1.3, 5.6, -0.05, PI + 0.05, -0.02 * k + 0.02, k);
      }
      for (const an of [0.35, 1.05, 1.75, 2.45, 2.9]) {
        const pts = [];
        for (let k = 0; k <= 4; k++) pts.push([CX + Math.cos(an) * (63 - k * k * 0.9), CY + k * 8.4 + Math.sin(an) * (41 - k * 1.3)]);
        path(pts, "#62381a", 2);
        path(pts.map(p => [p[0] + 2, p[1]]), "#fce4a4", 1);
      }
    });
    part("inner", () => {
      ell(CX, CY, 63, 40, CANE, 0, -0.14);
      const rings = [[55, 34, 0], [48, 29, 1.6], [41, 24.5, 3], [34, 20, 4.2], [26, 15, 5.2], [18, 10.4, 6], [10, 6, 6.6]];
      rings.forEach(([rx, ry, dy], i) => coil(CX, CY + dy, rx, ry, 3.6, 0, TAU + 0.02, i < 2 ? -0.02 : 0.03, i));
      ell(CX, CY + 7, 4.6, 2.8, CANE, 0, 0.08);
    });
    part("flour", () => {
      // 溝にたまった打ち粉
      for (let i = 0; i < 520; i++) {
        const an = hash(i, 80) * TAU, q = [54, 46, 38, 30, 22, 14, 6][i % 7], dy = [0.6, 2.2, 3.6, 4.6, 5.6, 6.4, 7][i % 7];
        const x = CX + Math.cos(an) * q * (1 + (hash(81, i) - 0.5) * 0.04), y = CY + dy + Math.sin(an) * q * 0.61;
        if (noise(x * 0.07 + 2, y * 0.09) < 0.34) continue;
        const c = i % 3 ? "#fffdf6" : "#f0e4cc";
        rect(x, y, i % 4 === 0 ? 3 : 2, 1 + (i % 9 === 0 ? 1 : 0), c);
      }
      area(CX - 36, CY - 14, CX + 40, CY + 28, FLOUR, (x, y) => {
        const d = ((x - CX - 6) / 30) ** 2 + ((y - CY - 9) / 15) ** 2 + (noise(x * 0.14, y * 0.18) - 0.5) * 1.5;
        if (d > 0.62) return null;
        if (d > 0.4 && hash(x, y) > 0.55) return null;
        return 0.86 - d * 0.3 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.3;
      });
    }, true);
    part("rim", () => {
      coil(CX, CY, 63, 40, 6.6, 0, TAU + 0.02, 0.05, 9);
      for (let i = 0; i < 60; i++) {
        const an = PI * (1.05 + hash(i, 83) * 0.7);
        rect(CX + Math.cos(an) * 63 + (hash(i, 84) - 0.5) * 6, CY + Math.sin(an) * 40 + (hash(85, i) - 0.5) * 6, 2, 1, "#fffdf6");
      }
    });
  }

  function scene(f) {
    cloth();
    basket();
    // 舞い上がる小麦粉
    for (let i = 0; i < 40; i++) {
      const p = wrap(f / 48 + hash(i, 95), 1);
      const an = PI * (0.9 + hash(96, i) * 1.2);
      const bx = CX + Math.cos(an) * (28 + hash(i, 97) * 34), by = CY + Math.sin(an) * (16 + hash(98, i) * 14);
      const x = bx + Math.sin(p * TAU + i) * 5 + Math.cos(an) * p * 7;
      const y = by - p * (18 + hash(i, 99) * 20);
      const s = Math.sin(p * PI);
      if (s < 0.25) continue;
      if (i % 4 === 0 && s > 0.6) cloud([[x, y, 2.4]], "#fffdf6", "#ecdcc0", "#a89478");
      else {
        const big = s > 0.65 ? 2 : 1;
        rect(x, y, big, big, "#fffdf6");
        rect(x + big, y + big, 1, 1, "#a89478");
      }
    }
    cloud([[CX - 46, CY - 36 + Math.round(Math.sin(f * PI / 24) * 3), 3], [CX - 41, CY - 38, 2], [CX - 50, CY - 33, 1.8]], "#fffdf6", "#ecdcc0", "#a89478");
    twinkle(f, 8, 36, 56, 7);
    twinkle(f, 30, 130, 98, 6);
    twinkle(f, 40, 108, 46, 6);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return linen_banneton_basket_hi;
}
]);
