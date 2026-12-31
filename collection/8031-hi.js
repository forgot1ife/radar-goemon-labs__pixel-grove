window.pixelBatch("8031-hi",[
function(){
const food_korokke_cabbage_hi = (() => {
  // 揚げたて俵型コロッケと千切りキャベツ　12fps・48コマ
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

  const PLATE = M("8a86ac b4b2cc dcdcea f4f4f8 fffefa", "soft", 1);
  const BLUE = M("22346a 33549c 4c7cc8 80acea", "soft", 0.8);
  const CRUST = M("6a2a08 94440c bc6412 dc881c f2aa30 fccd58 ffe690", "crumb", 0.2);
  const CABB = M("3f7a30 68a83c 94cc50 c2e676 e6f8a8 f8ffd8", "soft", 0.3);
  const SAUCE = M("3a0a0c 681412 98221a c43a24 ea6a40", "gloss", 1);
  const TOMA = M("8a1018 c0201c e83c2a ff7048", "soft", 1);
  const LEMON = M("c89010 eebc18 ffe038 fff48c", "soft", 0.6);

  function plate() {
    part("plate", () => {
      ell(82, 118, 69, 29, PLATE, 0, -0.08);
      ell(82, 114, 68, 27, PLATE, 0, 0.08);
      ell(82, 113, 56, 20, M("9c9abc c4c2da e4e4ee f8f8fb", "soft"), 0, -0.02);
      ell(82, 114, 53, 18, PLATE, 0, 0.05);
      for (let i = 0; i < 40; i++) {
        const an = i / 40 * TAU, x = 82 + Math.cos(an) * 62, y = 114 + Math.sin(an) * 23.5;
        ell(x, y, 2.6, 1.3, BLUE, Math.atan2(Math.cos(an) * 23, -Math.sin(an) * 62));
      }
      curve([[32, 104], [54, 93], [80, 90]], "#ffffff", 2);
    });
  }
  function cabbage() {
    part("cabbage", () => {
      const mound = [[62, 88, 30, 23], [92, 82, 28, 21], [78, 99, 34, 15]];
      mound.forEach(q => ell(q[0], q[1], q[2] * 0.84, q[3] * 0.84, CABB, 0, -0.18));
      for (let i = 0; i < 135; i++) {
        const q = mound[i % 3];
        const r = Math.sqrt(hash(i, 70)) * 0.9, an = hash(71, i) * TAU;
        const x = q[0] + Math.cos(an) * r * q[2], y = q[1] + Math.sin(an) * r * q[3];
        const d = hash(i, 72) * TAU, len = 6 + hash(73, i) * 9;
        const bend = (hash(i, 74) - 0.5) * 9;
        const pts = spline([[x, y], [x + Math.cos(d) * len * 0.5 - Math.sin(d) * bend * 0.5, y + Math.sin(d) * len * 0.3 + Math.cos(d) * bend * 0.4], [x + Math.cos(d) * len, y + Math.sin(d) * len * 0.55]], 4);
        const light = 0.14 - (y - 90) * 0.012 - (x - 80) * 0.004 + (hash(i, 75) - 0.5) * 0.35;
        path(pts.map(p => [p[0] + 1, p[1] + 1]), "#3f7a30", 1);
        tube(pts, 1.5, 0.8, CABB, light);
      }
    });
  }
  function tawara(cx, cy, ang, rx, ry) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    const R = rx + 3;
    area(cx - R, cy - R, cx + R, cy + R, CRUST, (x, y) => {
      const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
      const lump = (noise(x * 0.24, y * 0.24) - 0.5) * 0.13;
      const d = Math.pow(Math.abs(u / rx), 3.2) + Math.pow(Math.abs(v / ry), 2.2) + lump;
      if (d > 1) return null;
      const nz = Math.sqrt(Math.max(0, 1 - d));
      let t = lit(Math.pow(u / rx, 3) * ca - (v / ry) * sa, Math.pow(u / rx, 3) * sa + (v / ry) * ca, nz, 0.3);
      return t + (noise(x * 0.09 + 4, y * 0.09) - 0.55) * 0.34;
    });
    for (let i = 0; i < 70; i++) {
      const u = (hash(i, cx) - 0.5) * 1.8 * rx, v = (hash(cy, i) - 0.5) * 1.8 * ry;
      if (Math.pow(Math.abs(u / rx), 3) + Math.pow(Math.abs(v / ry), 2) > 0.95) continue;
      const q = P(u, v);
      if (v < 0 && i % 2) { rect(q[0], q[1], 2, 1, "#ffe690"); px(q[0] + 1, q[1] + 1, "#94440c"); }
      else { px(q[0], q[1], i % 3 ? "#94440c" : "#fccd58"); }
    }
    const zig = [];
    for (let i = 0; i <= 8; i++) zig.push(P(-rx * 0.7 + i * rx * 0.175, (i % 2 ? 1 : -1) * ry * 0.36 - ry * 0.18));
    tube(spline(zig, 6), 2.7, 2.7, SAUCE);
    path(spline(zig.map(p => [p[0] - 1, p[1] - 1]), 6).filter((p, i) => i % 9 < 4).slice(0, 14), "#ff9a70");
  }
  function sides() {
    part("tomato", () => {
      ell(131, 113, 12, 11, TOMA);
      for (let k = 0; k < 5; k++) {
        const an = k * TAU / 5 - 0.5;
        poly([[131, 102], [131 + Math.cos(an - 0.35) * 4, 104 + Math.sin(an - 0.35) * 3], [131 + Math.cos(an) * 10, 103 + Math.sin(an) * 6], [131 + Math.cos(an + 0.35) * 4, 104 + Math.sin(an + 0.35) * 3]], CABB, 0.3, 0.3);
      }
      curve([[131, 102], [132, 97], [136, 95]], "#3f7a30", 2);
      ell(126, 109, 2.6, 2, "#ffd0c0", -0.6);
    });
    part("lemon", () => {
      poly([[20, 112], [42, 106], [40, 116], [34, 123], [25, 122]], LEMON, 0.62, 0.3);
      poly([[23, 113], [39, 109], [37, 115], [32, 119], [26, 119]], "#fffbe0");
      poly([[25, 114], [37, 111], [35, 115], [31, 117], [27, 117]], "#ffe86a");
      line(31, 112, 30, 118, "#fffbe0"); line(31, 112, 36, 115, "#fffbe0"); line(31, 112, 26, 117, "#fffbe0");
    });
  }

  function scene(f, a) {
    plate();
    cabbage();
    part("back", () => tawara(103, 101, 0.42, 30, 18));
    part("front", () => tawara(67, 112, -0.17, 33, 19));
    sides();
    steam(56, 84, 50, f, 0);
    steam(84, 72, 46, f, 1.3);
    steam(111, 80, 48, f, 2.4);
    twinkle(f, 4, 52, 104, 6);
    twinkle(f, 26, 112, 93, 5);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return food_korokke_cabbage_hi;
},
function(){
const olfactory_bulb_scent_hi = (() => {
  // 香りを捉える黄金の鼻腔嗅球　12fps・48コマ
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

  const MUCO = M("7a2a4c a83e62 d25c7c ee8496 ffb0b4 ffd4cc", "crumb", 0.4);
  const GOLD = M("6a3c08 9a600c ca8c14 eeb828 ffdc50 fff39c", "soft", 1.2);
  const GLOW = M("c89018 f4c830 ffe860 fff8a8 fffee4", "soft", 1);
  const BONE = M("9a7c5c c4a884 e6d0a8 fbeecc", "stone", 0.3);
  const AIR = M("14707c 20a4a0 48d4bc 98f4d8 e0fff4", "soft", 0.8);
  const BULBS = [[34, 49, 15, 17], [59, 41, 16, 19], [87, 39, 17, 20], [115, 45, 16, 18]];

  function tract() {
    part("tract", () => {
      tube(spline([[40, 34], [68, 21], [104, 20], [130, 30], [146, 24]]), 10, 8, GOLD, -0.06);
      for (let k = -2; k <= 2; k++) curve([[42, 34 + k * 3], [68, 21 + k * 3], [104, 20 + k * 3], [130, 30 + k * 2.6], [145, 24 + k * 2.4]], k < 0 ? "#fff39c" : "#9a600c");
      BULBS.forEach(q => cap(q[0], q[1] - 10, q[0] + (82 - q[0]) * 0.15, 25, 6, 5, GOLD, -0.08));
    });
  }
  function bulb(i, on) {
    const [x, y, rx, ry] = BULBS[i];
    part("bulb" + i + on, () => {
      const m = on === 2 ? GLOW : GOLD;
      ell(x, y, rx, ry, m, 0, on ? 0.1 : -0.02);
      // 糸球の房
      for (let k = 0; k < 22; k++) {
        const r = Math.sqrt((k + 0.5) / 22) * 0.82, an = k * 2.39996;
        const cx = x + Math.cos(an) * r * rx, cy = y + Math.sin(an) * r * ry;
        ell(cx, cy, 3.4, 3.2, m, 0, (on ? 0.12 : 0) - (Math.cos(an) * 0.14 + Math.sin(an) * 0.18) * r);
      }
      ell(x - rx * 0.4, y - ry * 0.45, 3.2, 2.4, "#fffdf0", -0.7);
    });
  }
  function plateBone() {
    part("bone", () => {
      poly([[16, 70], [24, 65], [140, 65], [149, 70], [146, 80], [20, 80]], BONE, 0.62, 0.35);
      for (let i = 0; i < 14; i++) {
        ell(25 + i * 9.1, 73, 2.6, 3.4, "#6a4c38");
        ell(25 + i * 9.1, 74, 1.6, 2.2, "#3c2430");
      }
    });
    part(null, () => {
      for (let i = 0; i < 14; i++) {
        const x = 25 + i * 9.1, b = BULBS[Math.min(3, Math.floor(i / 3.5))];
        curve([[x, 92], [x + Math.sin(i) * 2, 76], [(x + b[0]) / 2, 68], [b[0] + (i % 3 - 1) * 4, b[1] + b[3] - 4]], "#eeb828", 2);
      }
    });
  }
  function mucosa(f, a) {
    part("muco", () => {
      area(12, 82, 152, 118, MUCO, (x, y) => {
        const top = 85 + Math.sin(x * 0.16) * 2.6 + Math.pow((x - 82) / 70, 4) * 10;
        const bot = 115 - Math.pow((x - 82) / 70, 4) * 16 + Math.sin(x * 0.29 + 1) * 1.6;
        if (y < top || y > bot || Math.abs(x - 82) > 69) return null;
        const v = (y - top) / (bot - top);
        return 0.82 - v * 0.62 - (x - 82) * 0.0016 + (v < 0.14 ? 0.14 : 0);
      });
      for (let i = 0; i < 17; i++) {
        const x = 20 + i * 7.8, y = 99 + (i % 2) * 7 + hash(i, 4) * 3;
        ell(x, y, 3, 4.4, M("8a2c52 b4486c d86a84", "soft"), 0.2);
        ell(x - 0.6, y - 1.4, 1.2, 1.5, "#ffc4c4");
      }
    });
    part(null, () => {
      // 下向きの繊毛の束
      for (let i = 0; i < 33; i++) {
        const x = 18 + i * 4, base = 113 - Math.pow((x - 82) / 70, 4) * 16;
        const sw = Math.sin(a * 4 - i * 0.55) * 2.6;
        const len = 11 + hash(i, 12) * 7;
        tube(spline([[x, base], [x + sw * 0.3, base + len * 0.55], [x + sw, base + len]], 5), 1.7, 0.9, MUCO, i % 3 === 0 ? 0.22 : 0.02);
      }
    });
  }
  function scent(f) {
    for (let i = 0; i < 9; i++) {
      const p = wrap(f + i * 37 % 48, 48) / 48;
      const x = 26 + i * 14 + Math.sin(p * TAU + i) * 4;
      const y = 148 - p * 20;
      const r = 2 + Math.sin(PI * Math.min(1, p * 1.2)) * 2.8;
      part(null, () => {
        ell(x, y, r, r, AIR, 0, 0.05);
        px(x - 1, y - 1, "#f0fffa");
      });
      for (let k = 1; k < 3; k++) rect(x - Math.sin(p * TAU + i + 1) * k * 2, y + r + k * 3, 2, 2, "#48d4bc");
    }
  }

  function scene(f, a) {
    tract();
    plateBone();
    const lead = Math.floor(f / 12);
    for (let i = 0; i < 4; i++) bulb(i, lead === i ? 2 : (lead + 3) % 4 === i ? 1 : 0);
    mucosa(f, a);
    scent(f);
    // 神経を昇る信号
    const t = (f % 12) / 12, b = BULBS[lead];
    star(b[0] + (25 + lead * 30 - b[0]) * (1 - t) * 0.6, 78 - t * 24, 4, 1, "#fff39c");
    twinkle(f, lead * 12 + 4, b[0] + 8, b[1] - 12, 9);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return olfactory_bulb_scent_hi;
},
function(){
const orthodontic_palatal_expander_hi = (() => {
  // 歯列を広げる金属の歯列拡大器　12fps・48コマ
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

  const STEEL = M("333a58 535e80 7a88a8 a8b6cc d4def0 f6faff", "metal", 1.4);
  const DARK = M("22263c 363e5a 525c7c 7682a0", "metal", 1);
  const GEAR = M("6a4a1c 9a7426 c8a23a ecd060 fff2a4", "metal", 1.2);

  // 奥歯を囲むバンド
  function band(ex, y, side, gap) {
    off(side * gap, 0, () => part("band" + ex + "_" + y, () => {
      const x = ex;
      lathe(x, [[y - 9, 17], [y + 7, 17]], STEEL, -0.04, 7);
      ell(x, y - 9, 17, 11, STEEL, 0, 0.14);
      ell(x, y - 9, 12, 7.2, DARK, 0, -0.12);
      ell(x + 1, y - 7.4, 10, 5.4, "#1c1a30");
      curve([[x - 11, y - 9], [x - 6, y - 14], [x + 3, y - 15]], "#7682a0");
      curve([[x - 16, y - 7], [x - 14, y], [x - 9, y + 3]], "#f6faff", 2);
      for (let i = -15; i <= 15; i++) {
        const d = 7 * Math.sqrt(1 - (i / 17) ** 2);
        px(x + i, y - 3 + d, "#535e80"); px(x + i, y - 2 + d, "#f6faff");
      }
      // 脚を受けるつまみ
      ell(x - side * 12, y - (y > 80 ? 14 : -4), 6, 5, STEEL, 0, 0.1);
    }));
  }

  function scene(f, a) {
    // 1周で2回、カチッと段階的に開いて戻る
    const t = f % 24;
    const step = t < 4 ? 0 : t < 6 ? 0.5 : t < 9 ? 1.1 : t < 16 ? 1 : t < 20 ? 0.5 : 0;
    const gap = Math.round(step * 5);
    const turn = Math.floor(f / 24) * 6 + (t < 4 ? 0 : Math.min(6, t - 3));
    const cx = 82, cy = 82;
    const ends = [[34, 41, -1], [130, 41, 1], [34, 127, -1], [130, 127, 1]];

    // ガイド棒
    part("rod" + gap, () => {
      for (const y of [59, 105]) {
        tube([[cx - 22 - gap, y], [cx + 22 + gap, y]], 4.2, 4.2, STEEL);
        for (let x = cx - 12; x <= cx + 12; x += 4) line(x, y - 3, x, y + 3, "#535e80");
      }
    });
    for (const [ex, ey, s] of ends) {
      const up = ey < cy ? -1 : 1;
      const x = ex + s * gap;
      part("leg" + gap + "_" + ex + "_" + ey, () => {
        const root = [cx + s * (18 + gap), cy + up * 21];
        const pts = spline([root, [cx + s * (36 + gap), cy + up * 22], [cx + s * (30 + gap), cy + up * 36], [x - s * 10, ey - up * 2]], 10);
        tube(pts, 4.6, 4, STEEL);
        path(pts.filter((p, i) => i % 7 < 3).map(p => [p[0] - 1, p[1] - 1]).slice(0, 8), "#f6faff");
      });
      band(ex, ey, s, gap);
    }
    // 左右の胴体
    for (const s of [-1, 1]) {
      off(s * gap, 0, () => part("body" + s, () => {
        const x = cx + s * 16;
        const L = x - 10, R = x + 10;
        poly([[L + 4, 50], [R - 4, 50], [R, 56], [R, 108], [R - 4, 114], [L + 4, 114], [L, 108], [L, 56]], STEEL, s < 0 ? 0.62 : 0.5, 0.4);
        poly([[L + 4, 66], [R - 4, 66], [R - 4, 98], [L + 4, 98]], STEEL, s < 0 ? 0.74 : 0.62, 0.3);
        for (const y of [58, 106]) {
          ell(x, y, 5.4, 5.4, DARK);
          ell(x, y, 3.6, 3.6, STEEL, 0, 0.08);
          line(x - 2, y + 2, x + 2, y - 2, "#333a58", 2);
        }
        line(L + 6, 70, L + 6, 92, "#f6faff");
        for (let k = 0; k < 3; k++) rect(x - 3, 74 + k * 7, 7, 2, "#7a88a8");
      }));
    }
    // 中央のねじ軸と歯車
    part(null, () => {
      tube([[cx - 7 - gap, cy], [cx + 7 + gap, cy]], 9, 9, DARK, 0.05);
      for (let x = cx - 6 - gap; x <= cx + 6 + gap; x += 3) line(x, cy - 8, x + 2, cy + 8, "#a8b6cc");
    });
    part("gear" + (turn % 12), () => {
      for (let y = cy - 20; y <= cy + 20; y++) {
        const u = (y - cy) / 21;
        for (let x = cx - 8; x <= cx + 8; x++) {
          const an = Math.asin(u) * 3.6 - turn * 0.52;
          const tooth = Math.cos(an * 3) > 0 ? 1 : 0;
          if (Math.abs(x - cx) > 6 + tooth * 2) continue;
          px(x, y, tone(GEAR, lit((x - cx) / 16, u, Math.sqrt(1 - u * u * 0.9), 1) - (tooth ? 0 : 0.22), x, y));
        }
      }
      const h = Math.sin(turn * 0.52) * 9;
      ell(cx, cy + h, 3, 2.6, "#2a1a30");
      px(cx - 1, cy + h + 2, "#fff2a4");
    });
    if (t >= 4 && t < 11) {
      const r = 14 + (t - 4) * 1.5;
      for (const s of [-1, 1]) {
        line(cx + s * 4, cy - r - 8, cx + s * 7, cy - r - 14, "#f0b020", 2);
        line(cx + s * 4, cy + r + 8, cx + s * 7, cy + r + 14, "#f0b020", 2);
      }
      line(cx, cy - r - 9, cx, cy - r - 17, "#f0b020", 2);
      line(cx, cy + r + 9, cx, cy + r + 17, "#f0b020", 2);
    }
    twinkle(f, 2, 22, 30, 8, "#bfe0ff");
    twinkle(f, 18, 140, 118, 8, "#bfe0ff");
    twinkle(f, 34, 100, 52, 7, "#bfe0ff");
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return orthodontic_palatal_expander_hi;
},
function(){
const horseshoe_pit_stake_hi = (() => {
  // 鉄杭へ弧を描く蹄鉄投げ遊び　12fps・48コマ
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

  const WOOD = M("4a2614 74401e a0602c c4823e e0a85c", "wood", 0.3);
  const SAND = M("8c6034 b48650 d8ae6c efcc8a fce6b0", "stone");
  const RED = M("5a0c18 8c1a20 c22c28 e84a36 ff8a64", "metal", 1.2);
  const IRON = M("3a4060 5c6688 8892b0 b8c2d8 e4ecf8 ffffff", "metal", 1.4);

  function pit() {
    part("pit", () => {
      poly([[12, 122], [34, 106], [132, 106], [154, 122]], WOOD, 0.66, 0.3);
      poly([[21, 122], [38, 110], [128, 110], [145, 122]], M("5a3c24 7a5634 9a7244", "stone"), 0.4, 0.3);
    });
    part("sand", () => {
      area(24, 110, 142, 132, SAND, (x, y) => {
        const v = (y - 110) / 20, half = 45 + v * 20;
        if (Math.abs(x - 83) > half) return null;
        const hole = Math.max(0, 1 - (((x - 88) / 26) ** 2 + ((y - 123) / 7) ** 2));
        return 0.62 + noise(x * 0.07, y * 0.14) * 0.3 - (x - 83) * 0.0015 - (hole > 0 ? (y < 123 ? 0.28 : -0.12) * Math.sqrt(hole) : 0);
      });
      for (let i = 0; i < 70; i++) {
        const x = 30 + hash(i, 8) * 106, y = 113 + hash(9, i) * 16;
        ell(x, y, 0.8 + hash(i, 10) * 1.6, 0.9, SAND, 0, i % 2 ? 0.25 : -0.25);
      }
    });
  }
  function frontWall() {
    part("wall", () => {
      poly([[12, 122], [154, 122], [154, 127], [12, 127]], WOOD, 0.82, 0.2);
      poly([[12, 128], [154, 128], [152, 148], [14, 148]], WOOD, 0.46, 0.35);
      line(13, 138, 153, 138, "#4a2614", 2); line(13, 140, 153, 140, "#c4823e");
      for (const x of [22, 144]) {
        poly([[x - 6, 121], [x + 6, 121], [x + 6, 150], [x - 6, 150]], WOOD, 0.55, 0.3);
        for (const y of [127, 144]) { ell(x, y, 2.4, 2.4, IRON); px(x, y, "#3a4060"); }
      }
      for (const x of [54, 98]) ell(x, 133, 3.4, 2.4, M("3a1c0e 5a3018", "soft"));
    });
  }
  function stake(lean) {
    part(null, () => {
      const top = [91 + lean, 34];
      tube([[88, 121], top], 6, 5.6, RED);
      ell(top[0], top[1] - 1, 7.4, 4.6, RED, 0, 0.14);
      line(86 + lean * 0.9, 44, 83.6, 108, "#ffb498", 1);
      for (const v of [0.14, 0.24]) line(top[0] - 5 - v * 3, 34 + v * 87, top[0] + 5 - v * 3, 34 + v * 87 + 1, "#ffe8c8", 3);
    });
    part(null, () => {
      for (const [x, y, rx] of [[82, 122, 7], [96, 123, 6], [89, 125, 9]]) ell(x, y, rx, 3.6, SAND, 0, 0.05);
    });
  }
  // cx,cyを中心にした蹄鉄。spinは向き、flatは寝かせ具合
  function shoe(cx, cy, spin, flat) {
    const ca = Math.cos(spin), sa = Math.sin(spin);
    const T = (x, y) => [cx + x * ca - y * sa, cy + (x * sa + y * ca) * flat];
    part(null, () => {
      const pts = [T(-13, 23)];
      for (let i = 0; i <= 20; i++) {
        const an = PI * 0.86 + PI * 1.28 * i / 20;
        pts.push(T(Math.cos(an) * 21, Math.sin(an) * 20 - 1));
      }
      pts.push(T(13, 23));
      const s = spline(pts, 5);
      tube(s, 6.4, 6.4, IRON);
      path(s.slice(8, s.length - 8).map(p => [p[0], p[1] + 0.5]), "#5c6688", 2);
      for (let i = 3; i < pts.length - 3; i += 3) rect(pts[i][0] - 1, pts[i][1] - 1, 3, 3, "#2a2e48");
      for (const q of [T(-13, 23), T(13, 23)]) ell(q[0], q[1], 7.2, 5.4, IRON, spin, 0.08);
    });
  }

  function scene(f, a) {
    pit();
    // 0-19:飛来、20-23:掛かって回る、24-39:落ち着く、40-47:戻り
    let x, y, spin, flat, lean = 0;
    if (f < 20) {
      const p = f / 20;
      x = 40 + p * 50; y = 62 - Math.sin(p * PI) * 36 + p * p * 46; spin = p * TAU * 2; flat = 1 - p * 0.45;
    } else if (f < 36) {
      const p = f - 20, wob = Math.max(0, 1 - p / 12);
      x = 90 + Math.sin(p * 1.3) * 5 * wob; y = 108 + Math.min(p, 3) * 2; spin = Math.sin(p * 1.7) * 0.6 * wob; flat = 0.55;
      lean = Math.round(Math.sin(p * 2.2) * 3 * wob);
    } else {
      const p = (f - 36) / 12;
      x = 90 - p * 50; y = 114 - p * 52 - Math.sin(p * PI) * 22; spin = -p * TAU; flat = 0.55 + p * 0.45;
    }
    const hooked = f >= 20 && f < 36;
    if (!hooked) stake(lean);
    if (hooked) {
      shoe(x, y, spin + PI, flat);
      // 杭を手前に重ね直す
      part(null, () => {
        tube([[91 + lean, 40], [88.4, 110]], 6, 6, RED);
        line(86.6 + lean * 0.8, 46, 84, 106, "#ffb498", 1);
      });
      part(null, () => ell(91 + lean, 34, 7.4, 4.8, RED, 0, 0.14));
    } else {
      shoe(x, y, spin, flat);
      if (f < 20) for (let k = 1; k <= 3; k++) {
        const p = Math.max(0, f - k * 2) / 20;
        if (f > k) rect(40 + p * 50 - 2, 62 - Math.sin(p * PI) * 36 + p * p * 46 - 2, 4 - k + 1, 4 - k + 1, "#8892b0");
      }
    }
    frontWall();
    if (f >= 21 && f < 32) {
      const p = f - 21, r = 4.6 - p * 0.38;
      for (const s of [-1, 1]) cloud([[90 + s * (22 + p * 2.6), 122 - p * 1.3, r], [90 + s * (30 + p * 3), 126 - p * 0.6, r * 0.7], [90 + s * (14 + p * 2), 126 - p, r * 0.8]], "#f4dcae", "#c89c64", "#8c6034");
      for (let i = 0; i < 7; i++) {
        const an = -PI * (0.1 + i * 0.133), d = 8 + p * 4;
        line(90 + Math.cos(an) * d, 98 + Math.sin(an) * d, 90 + Math.cos(an) * (d + 7 - p * 0.5), 98 + Math.sin(an) * (d + 7 - p * 0.5), i % 2 ? "#ffd838" : "#ff8a20", 2);
      }
    }
    twinkle(f, 34, 92, 30, 9);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return horseshoe_pit_stake_hi;
},
function(){
const electric_rice_cake_grill_hi = (() => {
  // 網の上で切り餅が膨らむ電気餅焼き　12fps・48コマ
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

  const RED = M("5e0c18 8a1620 b82424 de3c2c f86448 ffa080", "soft", 1);
  const STEEL = M("424866 6a7290 98a2ba c8d0e0 f6f9ff", "metal", 1.2);
  const BLACK = M("17121e 262032 3a324a 564c68", "soft", 1);
  const MOCHI = M("b89c80 d8c4a8 eee2cc fbf5e6 fffefa", "soft", 0.3);
  const TOAST = M("6a3008 944c10 c07420 e4a040 f8cc74", "crumb", 0.2);
  const HEAT = M("9a1c0c d8380c ff6a14 ffa028 ffe068", "soft", 0.5);

  function base() {
    part("body", () => {
      poly([[20, 94], [144, 94], [150, 101], [146, 134], [138, 141], [26, 141], [18, 134], [14, 101]], RED, 0.52, 0.45);
      poly([[14, 101], [27, 79], [137, 79], [150, 101]], RED, 0.76, 0.25);
      poly([[24, 99], [34, 83], [130, 83], [140, 99]], BLACK, 0.3, 0.3);
      line(18, 104, 146, 104, "#8a1620", 2); line(18, 106, 146, 106, "#ff8a68");
      line(22, 112, 22, 130, "#ffb098", 2); line(22, 134, 22, 135, "#ffb098", 2);
      for (const x of [34, 130]) {
        poly([[x - 9, 141], [x + 9, 141], [x + 7, 150], [x - 7, 150]], BLACK, 0.45, 0.3);
      }
      for (const x of [17, 147]) {
        tube([[x, 103], [x, 115]], 5, 5, BLACK);
      }
    });
    part("panel", () => {
      poly([[36, 112], [128, 112], [132, 116], [128, 134], [36, 134], [32, 116]], STEEL, 0.66, 0.4);
      for (let x = 72; x <= 104; x += 4) line(x, 117, x, 129, "#6a7290", 1);
      for (const x of [38, 126]) { ell(x, 117, 2, 2, STEEL, 0, -0.2); line(x - 1, 118, x + 1, 116, "#424866"); }
    });
  }
  function knob(f) {
    part("knob", () => {
      ell(52, 123, 10.5, 10.5, BLACK);
      ell(52, 123, 7, 7, BLACK, 0, 0.14);
      for (let i = 0; i < 7; i++) {
        const an = PI * 0.75 + i * PI * 0.25;
        px(52 + Math.cos(an) * 13, 123 + Math.sin(an) * 12, i > 4 ? "#c02820" : "#424866");
      }
    });
    line(52, 123, 57, 118, "#f6f9ff", 2);
    const on = f % 24 < 18;
    part("lamp" + on, () => {
      ell(116, 123, 5.6, 5.6, STEEL, 0, -0.1);
      ell(116, 123, 3.8, 3.8, on ? "#ff7a20" : "#7a2418");
      if (on) { ell(116, 122, 2, 2, "#ffe070"); px(115, 121, "#ffffff"); }
    });
  }
  function grill(f) {
    part(null, () => {
      for (let x = 34; x <= 130; x += 8) {
        const top = 82 + (x - 82) * -0.02;
        for (let y = 84; y <= 98; y++) {
          const k = (x - 82) * (y - 91) * 0.011;
          const hot = hash(x, y >> 1) + Math.sin(f * PI / 8 + x) * 0.35 > 0.45;
          if (y >= top + 6) { px(x + k + 4, y, hot ? "#ff8a20" : "#c0300c"); px(x + k + 5, y, "#7a1808"); }
        }
      }
    }, true);
    part("net", () => {
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        tube([[34 + u * 96, 81], [24 + u * 116, 99]], 1.2, 1.4, STEEL);
      }
      for (const y of [84, 90, 96]) {
        const k = (y - 81) / 18;
        tube([[34 - k * 10, y], [130 + k * 10, y]], 1.2, 1.2, STEEL, 0.08);
      }
      tube([[34, 80], [130, 80], [141, 99], [23, 99], [34, 80]], 2.2, 2.2, STEEL);
    });
  }
  // 切り餅。puffは膨らみ(0〜1)
  function mochi(cx, cy, puff) {
    const lift = Math.round(puff * 4);
    part(null, () => {
      poly([[cx - 24, cy - 6], [cx - 19, cy - 15], [cx + 23, cy - 15], [cx + 24, cy - 5]], MOCHI, 0.9, 0.12);
      poly([[cx - 24, cy - 6], [cx + 20, cy - 6], [cx + 20, cy + 11], [cx - 22, cy + 11], [cx - 25, cy + 7]], MOCHI, 0.66, 0.3);
      poly([[cx + 20, cy - 6], [cx + 24, cy - 14], [cx + 25, cy + 3], [cx + 20, cy + 11]], MOCHI, 0.36, 0.2);
      // 焼き色
      for (const [dx, dy, rx, ry] of [[-10, -11, 9, 3.2], [9, -10, 7, 3], [-13, 7, 7, 3], [10, 8, 6, 2.4]]) {
        area(cx + dx - rx, cy + dy - ry, cx + dx + rx, cy + dy + ry, TOAST, (x, y) => {
          const d = ((x - cx - dx) / rx) ** 2 + ((y - cy - dy) / ry) ** 2 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.9;
          if (d > 0.9) return null;
          return 0.28 + d * 0.62;
        });
      }
    });
    if (puff > 0.08) part(null, () => {
      const r = 5 + puff * 9, h = 4 + puff * 13;
      const px0 = cx + 2, py = cy - 10 - lift;
      // 餅の面から丸くぷくっと盛り上がる
      const R = r + 4, dome = x => (h + lift) * Math.pow(Math.max(0, Math.cos((x - px0) / R * PI / 2)), 0.55);
      area(px0 - R, py - h * 1.2, px0 + R, cy - 9, MOCHI, (x, y) => {
        const top = cy - 10 - dome(x);
        if (y < top) return null;
        const v = (y - top) / (cy - 8 - top);
        return 0.96 - v * 0.26 - (x - px0) / R * 0.32;
      });
      const rim = [[px0 - R - 1, cy - 10]];
      for (let x = px0 - R + 1; x < px0 + R; x += 2) rim.push([x, cy - 11 - dome(x)]);
      rim.push([px0 + R + 1, cy - 10]);
      path(rim, "#9c7c64", 1);
      area(px0 - r, py - h * 1.1, px0 + r, py - h * 0.55, TOAST, (x, y) => {
        const d = ((x - px0) / (r * 0.66)) ** 2 + ((y - (py - h * 0.85)) / (h * 0.24)) ** 2 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.8;
        return d > 0.8 ? null : 0.45 + d * 0.5;
      });
      ell(px0 - r * 0.35, py - h * 0.5, 2.4, 1.8, "#ffffff", -0.7);
    }, true);
  }

  function scene(f, a) {
    base();
    grill(f);
    knob(f);
    mochi(56, 79, Math.max(0, Math.sin(a * 2)));
    mochi(108, 80, Math.max(0, Math.sin(a * 2 - 2.2)));
    steam(44, 56, 40, f, 0.4);
    steam(84, 62, 46, f, 1.7);
    steam(121, 56, 40, f, 2.9);
    twinkle(f, 20, 28, 108, 6);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return electric_rice_cake_grill_hi;
},
function(){
const japanese_mizuhiki_bundle_hi = (() => {
  // 紅白金銀が揃う祝儀の水引紐束　12fps・48コマ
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

  const CORDS = [
    { m: M("6e0a1c a0122a d01e34 f04448 ff8a80", "soft", 1), hi: "#ffb0a8", lo: "#6e0a1c" },
    { m: M("a8a2c0 ccc8dc ecebf4 fbfaff ffffff", "soft", 0.6), hi: "#ffffff", lo: "#a8a2c0" },
    { m: M("7a4c08 ae7610 dca420 f8cc40 fff08c", "soft", 1.4), hi: "#fffbd0", lo: "#7a4c08" },
    { m: M("48507a 6e78a0 9aa4c4 ccd4e8 f8faff", "soft", 1.4), hi: "#ffffff", lo: "#48507a" }
  ];
  const WRAP = M("b4a494 d8ccbc f0e8da fffaf0", "cloth");
  const RIB = M("8a101c bc1c2a e4383a ff7460", "soft", 1);

  // 1本の紐の道筋（左上の端、中央の結び目、右下の端）
  function route(i) {
    const col = i >> 1, k = (i - 3.5);
    const lane = k * 4.6;
    const list = [];
    const ends = [[14, 36], [18, 56]];
    const left = [ends[0][0] + i * 0.6 + (i % 2) * 3, 82 + lane * 1.9 + Math.abs(k) * 1.4];
    const right = [150 - i * 0.6 - (i % 2) * 3, 82 + lane * 1.9 - Math.abs(k) * 1.4];
    list.push(left, [42, 82 + lane * 1.25], [68, 82 + lane * 0.55], [82, 82 + lane * 0.5], [96, 82 + lane * 0.55], [122, 82 + lane * 1.25], right);
    return { col, pts: spline(list, 8) };
  }
  // 輪の結び（あわじ結び風）
  function loopPath(s, dir, grow) {
    return spline([
      [82 + s * 3, 80], [82 + s * 19, 80 + dir * (22 + grow)], [82 + s * 41, 80 + dir * (50 + grow)],
      [82 + s * 28, 80 + dir * (66 + grow)], [82 + s * 8, 80 + dir * (52 + grow)], [82 - s * 4, 80 + dir * 26], [82 - s * 5, 82]
    ], 10);
  }
  function strand(pts, c, r) {
    tube(pts, r, r, c.m);
  }

  function scene(f, a) {
    const bob = Math.round(Math.sin(a * 2) * 1.5);
    // 後ろの輪（金と銀）
    part("loopG", () => {
      strand(loopPath(1, -1, 0), CORDS[2], 3);
      strand(loopPath(1, -1, -9), CORDS[2], 2.4);
    });
    part("loopR", () => {
      strand(loopPath(-1, -1, 0), CORDS[0], 3);
      strand(loopPath(-1, -1, -9), CORDS[1], 2.4);
    });
    for (let i = 0; i < 8; i++) {
      part("cord" + i, () => {
        const r = route(i), c = CORDS[r.col];
        strand(r.pts, c, 2.6);
        // こより紙のねじれ目
        for (let k = 4; k < r.pts.length - 3; k += 5) {
          const p = r.pts[k];
          line(p[0] - 1, p[1] + 1, p[0] + 1, p[1] - 1, c.lo);
        }
      });
      part("tip" + i, () => {
        const r = route(i), c = CORDS[r.col];
        for (const p of [r.pts[0], r.pts[r.pts.length - 1]]) ell(p[0], p[1], 3.4, 3.4, c.m, 0, -0.1);
      });
    }
    // 下の垂れ紐
    for (const s of [-1, 1]) {
      part(null, () => {
        const sw = Math.sin(a * 2 + s) * 3;
        const c = s < 0 ? CORDS[0] : CORDS[1], d = s < 0 ? CORDS[2] : CORDS[3];
        strand(spline([[82 + s * 3, 96], [82 + s * 14, 118], [82 + s * 30 + sw, 134], [82 + s * 34 + sw, 150]], 10), c, 3);
        strand(spline([[82 - s * 1, 96], [82 + s * 5, 120], [82 + s * 14 + sw, 136], [82 + s * 17 + sw, 148]], 10), d, 2.6);
      });
    }
    off(0, bob, () => {
      part("wrap", () => {
        poly([[68, 57], [96, 57], [99, 62], [95, 104], [69, 104], [65, 62]], WRAP, 0.72, 0.4);
        poly([[68, 57], [82, 70], [96, 57]], WRAP, 0.9, 0.15);
        line(68, 58, 81, 70, "#b4a494"); line(96, 58, 83, 70, "#b4a494");
        for (const y of [92, 96]) line(70, y, 94, y, "#dca420", 2);
        line(70, 94, 94, 94, "#fff08c");
      });
      part("seal", () => {
        poly([[82, 68], [92, 78], [82, 88], [72, 78]], RIB, 0.6, 0.45);
        poly([[82, 72], [88, 78], [82, 84], [76, 78]], CORDS[2].m, 0.66, 0.4);
        ell(82, 78, 2.6, 2.6, "#fff8d0");
      });
    });
    // 金銀の紐を走る光
    const t = f / 48;
    for (let i = 4; i < 8; i++) {
      const pts = route(i).pts, k = Math.floor(wrap(t * 2 + (i - 4) * 0.07, 1) * (pts.length + 14)) - 7;
      for (let j = -4; j <= 4; j++) {
        const p = pts[k + j];
        if (p && Math.abs(p[0] - 82) > 18) rect(p[0] - 1, p[1] - 2, 2, Math.abs(j) < 2 ? 3 : 2, "#ffffff");
      }
    }
    const lp = loopPath(1, -1, 0), q = lp[Math.floor(wrap(t * 2 + 0.3, 1) * lp.length)];
    star(q[0], q[1], 8, 1, "#ffe070");
    twinkle(f, 6, 30, 66, 7);
    twinkle(f, 22, 136, 100, 7, "#c8dcff");
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return japanese_mizuhiki_bundle_hi;
},
function(){
const stained_glass_room_divider_hi = (() => {
  // 色ガラスが嵌まる三連の装飾衝立　12fps・48コマ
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

  const WOODV = M("261008 401c0e 5c2c14 7c401e 9e5a2c c07c42", "woodV", 0.5);
  const WOODH = M("261008 401c0e 5c2c14 7c401e 9e5a2c c07c42", "wood", 0.5);
  const BRASS = M("6a4210 a4741c d8a834 fcd864 fff4ac", "soft", 1.2);
  const GLASS = {
    r: M("6e0c22 a4122c d82838 f85048 ff9080", "soft"),
    b: M("14247c 1c3cb0 2c62e0 4c94f8 98ccff", "soft"),
    y: M("a86008 d88c10 fabc18 ffe040 fff6a0", "soft"),
    g: M("0c5444 10805c 20b070 58d890 b0f8c0", "soft")
  };
  // 3枚の衝立：左右の端の上端と下端
  const PANELS = [
    { x0: 14, x1: 57, y0: 34, y1: 24, b0: 146, b1: 134, light: 0.08 },
    { x0: 58, x1: 106, y0: 24, y1: 24, b0: 134, b1: 134, light: -0.08 },
    { x0: 107, x1: 150, y0: 24, y1: 34, b0: 134, b1: 146, light: 0.02 }
  ];
  const mapper = P => (u, v) => {
    const x = P.x0 + (P.x1 - P.x0) * u;
    const top = P.y0 + (P.y1 - P.y0) * u, bot = P.b0 + (P.b1 - P.b0) * u;
    return [x, top + (bot - top) * v];
  };

  function quad(m, u0, v0, u1, v1) { return [m(u0, v0), m(u1, v0), m(u1, v1), m(u0, v1)]; }
  function glass(m) {
    const lead = "#1c1020";
    const piece = (pts, c, base) => {
      const q = pts.map(p => m(p[0], p[1]));
      poly(q, GLASS[c], base || 0.55, 0.45);
      path([...q, q[0]], lead, 2);
    };
    const L = 0.14, R = 0.86, T = 0.07, B = 0.56, cu = 0.5, cv = 0.315;
    piece([[L, T], [cu, T], [L, cv]], "b"); piece([[cu, T], [R, T], [R, cv]], "g");
    piece([[R, cv], [R, B], [cu, B]], "b"); piece([[cu, B], [L, B], [L, cv]], "g");
    piece([[cu, T], [R, cv], [cu, B], [L, cv]], "r", 0.6);
    piece([[cu, 0.15], [0.72, cv], [cu, 0.48], [0.28, cv]], "y", 0.66);
    piece([[cu, 0.235], [0.6, cv], [cu, 0.395], [0.4, cv]], "b", 0.68);
    for (const [a, b] of [[[cu, T], [cu, 0.15]], [[cu, 0.48], [cu, B]], [[L, cv], [0.28, cv]], [[0.72, cv], [R, cv]]]) line(...m(...a), ...m(...b), lead, 2);
    for (const [u, v] of [[0.24, 0.13], [0.67, 0.12], [0.26, 0.45], [0.72, 0.42], [0.44, 0.22]]) {
      const p = m(u, v);
      line(p[0], p[1], p[0] + 4, p[1] - 4, "#ffffff");
      px(p[0] + 1, p[1], "#ffffff");
    }
  }
  function panel(i) {
    const P = PANELS[i], m = mapper(P);
    part("p" + i, () => {
      poly(quad(m, 0, 0, 1, 1), WOODV, 0.55 + P.light, 0.35);
      poly(quad(m, 0.1, 0.045, 0.9, 0.585), M("1c1020 2c1a2c", "soft"), 0.4, 0);
      glass(m);
      // 中段の桟と下の鏡板
      poly(quad(m, 0.02, 0.61, 0.98, 0.665), WOODH, 0.72 + P.light, 0.2);
      poly(quad(m, 0.13, 0.69, 0.87, 0.91), WOODH, 0.24 + P.light, 0.2);
      poly(quad(m, 0.19, 0.715, 0.81, 0.885), WOODH, 0.56 + P.light, 0.35);
      const c = m(0.5, 0.8);
      poly([[c[0], c[1] - 9], [c[0] + 7, c[1]], [c[0], c[1] + 9], [c[0] - 7, c[1]]], WOODH, 0.74 + P.light, 0.4);
      ell(c[0], c[1], 2.4, 2.4, BRASS);
      line(...m(0, 0), ...m(1, 0), "#e0a060", 1);
      for (const u of [0.05, 0.95]) for (const v of [0.028, 0.638, 0.95]) { const p = m(u, v); ell(p[0], p[1], 1.6, 1.6, BRASS); }
    });
    part("foot" + i, () => {
      for (const u of [0.1, 0.9]) {
        const p = m(u, 1);
        poly([[p[0] - 5, p[1] - 1], [p[0] + 5, p[1] - 1], [p[0] + 7, p[1] + 7], [p[0] + 2, p[1] + 7], [p[0], p[1] + 3], [p[0] - 2, p[1] + 7], [p[0] - 7, p[1] + 7]], WOODV, 0.42 + P.light, 0.3);
      }
    });
    part("crest" + i, () => {
      const pts = [];
      for (let k = 0; k <= 8; k++) pts.push(m(0.04 + k * 0.115, -0.012 - Math.sin(PI * k / 8) * 0.04));
      tube(pts, 3, 3, WOODH, 0.08);
      const c = m(0.5, -0.07);
      ell(c[0], c[1], 3.6, 3.6, BRASS);
    });
  }

  function scene(f) {
    for (let i = 0; i < 3; i++) panel(i);
    part("hinge", () => {
      for (const x of [57.5, 106.5]) for (const y of [38, 80, 120]) {
        tube([[x, y - 5], [x, y + 5]], 2.4, 2.4, BRASS);
        line(x - 2, y, x + 2, y, "#6a4210");
      }
    });
    // 色ガラスを斜めに渡る光
    const s = f * 7 - 40;
    for (let i = 0; i < 3; i++) {
      const m = mapper(PANELS[i]);
      const q = quad(m, 0.14, 0.07, 0.86, 0.56);
      spans(q, (x, y) => {
        const d = x + (y - 30) * 0.8 - s - 14;
        if (!((d > 0 && d < 7) || (d > 11 && d < 14))) return;
        const at = y * S + x, c = g[at];
        if (((c & 255) + (c >> 8 & 255) + (c >> 16 & 255)) > 130) g[at] = mix(c, hex("#fffbe0"), 0.58);
      });
    }
    twinkle(f, 8, 36, 52, 8);
    twinkle(f, 24, 82, 46, 8, "#bfe0ff");
    twinkle(f, 38, 128, 62, 8);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return stained_glass_room_divider_hi;
},
function(){
const timecode_smart_slate_hi = (() => {
  // 赤い電子光が走る電子カチンコ機　12fps・48コマ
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

  const CASE = M("17121e 262234 3a364c 565270 807c9c b4b0cc", "soft", 1);
  const FACE = M("0e0a14 18121e 241c2c 342a3e", "soft", 0.5);
  const WHITE = M("9a98b4 c8c8dc ececf6 ffffff", "soft", 0.4);
  const DARK = M("121018 201c2a 342e42", "soft", 0.4);
  const SILVER = M("424866 6a7290 98a2ba c8d0e0 f6f9ff", "metal", 1.2);
  const SEG = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];

  function digit(x, y, n, on, offc, glow) {
    const bits = SEG[n];
    const seg = [[1, 0, 9, 3], [9, 1, 3, 10], [9, 12, 3, 10], [1, 20, 9, 3], [-1, 12, 3, 10], [-1, 1, 3, 10], [1, 10, 9, 3]];
    seg.forEach((s, i) => {
      const lit_ = bits >> i & 1;
      const sk = Math.round((12 - s[1]) / 10);
      rect(x + s[0] + sk, y + s[1], s[2], s[3], lit_ ? on : offc);
      if (lit_) rect(x + s[0] + sk + (s[2] > 3 ? 1 : 1), y + s[1] + 1, s[2] > 3 ? s[2] - 2 : 1, s[3] > 3 ? s[3] - 2 : 1, glow);
    });
  }
  // 斜め縞の拍子木。angは開き角
  function stick(ang, key) {
    const hx = 22, hy = 54, ca = Math.cos(ang), sa = -Math.sin(ang);
    const T = (u, v) => [hx + u * ca - v * sa, hy + u * sa + v * ca];
    part(key, () => {
      const q = [T(-3, -15), T(122, -15), T(122, 0), T(-3, 0)];
      poly(q, DARK, 0.5, 0.3);
      for (let k = 0; k < 6; k++) {
        const u = 6 + k * 20;
        poly([T(u + 7, -14), T(u + 17, -14), T(u + 8, -1), T(u - 2, -1)], WHITE, 0.72, 0.3);
      }
      line(...T(-2, -14), ...T(121, -14), "#807c9c");
      line(...T(-2, -1), ...T(121, -1), "#0e0a14");
    });
  }
  function board() {
    part("board", () => {
      poly([[18, 68], [146, 68], [150, 72], [150, 141], [145, 146], [19, 146], [14, 141], [14, 72]], CASE, 0.48, 0.4);
      poly([[22, 74], [142, 74], [142, 138], [22, 138]], FACE, 0.45, 0.35);
      poly([[28, 79], [136, 79], [136, 110], [28, 110]], M("120408 1c080c 2a0c12", "soft"), 0.35, 0.3);
      for (let k = 0; k < 3; k++) {
        const x = 26 + k * 40;
        rect(x, 118, 32, 14, "#0e0a14");
        rect(x, 118, 32, 1, "#565270"); rect(x, 132, 32, 1, "#807c9c");
        rect(x + 3, 120, 10, 2, "#807c9c");
        for (let i = 0; i < 3; i++) { rect(x + 4 + i * 9, 125, 6, 4, "#c8d0e0"); rect(x + 4 + i * 9, 127, 6, 2, "#8890ac"); }
      }
      for (const [x, y] of [[18, 72], [146, 72], [18, 142], [146, 142]]) { ell(x, y, 2.4, 2.4, SILVER); line(x - 1, y + 1, x + 1, y - 1, "#424866"); }
    });
    part("bar", () => {
      poly([[14, 54], [141, 54], [141, 69], [14, 69]], DARK, 0.5, 0.3);
      for (let k = 0; k < 6; k++) {
        const x = 30 + k * 19;
        poly([[x, 55], [x + 10, 55], [x + 19, 68], [x + 9, 68]], WHITE, 0.66, 0.3);
      }
      line(16, 55, 140, 55, "#807c9c");
    });
    part("hinge", () => {
      poly([[11, 46], [27, 46], [30, 70], [11, 70]], SILVER, 0.6, 0.45);
      for (const y of [52, 63]) { ell(20, y, 3.6, 3.6, SILVER, 0, -0.14); line(18, y + 2, 22, y - 2, "#424866"); }
    });
  }

  function scene(f) {
    // 開く→ぱちん→光が瞬く
    const open = f < 6 ? 0 : f < 16 ? 0.36 * Math.sin((f - 6) / 10 * PI / 2) : f < 30 ? 0.36 : f < 34 ? 0.36 * (1 - ((f - 30) / 4) ** 2) : f < 38 ? [0.05, 0.03, 0.01, 0][f - 34] : 0;
    const clap = f >= 34 && f < 46;
    const flash = clap && Math.floor((f - 34) / 3) % 2 === 0;
    board();
    stick(open, open === 0 ? "s0" : open === 0.36 ? "s1" : null);
    part("pivot", () => { ell(20, 52, 4.4, 4.4, SILVER, 0, 0.1); ell(20, 52, 1.6, 1.6, "#424866"); });
    const count = 13 + (f < 34 ? Math.floor(f / 4) : 8);
    const nums = clap ? [1, 2, 3, 4] : [1, 2, Math.floor(count / 10) % 10, count % 10];
    const on = flash ? "#ff5a48" : "#e81c28", glow = flash ? "#ffe0c0" : "#ff6a50";
    nums.forEach((n, i) => digit(44 + i * 20 + (i > 1 ? 7 : 0), 83, n, on, "#3c0c14", glow));
    for (const y of [90, 99]) rect(84, y, 3, 3, f % 12 < 6 ? on : "#3c0c14");
    for (let i = 0; i < 9; i++) {
      const lamp = clap ? flash : (Math.floor(f / 2) % 9) === i;
      rect(30 + i * 12, 112, 8, 4, lamp ? "#ff4438" : "#4a141c");
      if (lamp) rect(31 + i * 12, 113, 6, 1, "#ffc0a8");
    }
    const rec = f % 16 < 10;
    ell(132, 82, 2.6, 2.6, rec ? "#40f070" : "#14582c");
    if (flash) {
      for (const x of [30, 134]) { rect(x - 2, 94, 4, 3, "#ff6a50"); }
      for (let k = 0; k < 3; k++) line(22 + k * 3, 80 + k * 2, 38 - k * 2, 77, "#ff8a70");
    }
    if (f >= 34 && f < 40) {
      const p = f - 34;
      for (const [x, y, dx, dy] of [[143, 46, 0.7, -1], [145, 56, 0.8, -0.2], [134, 40, 0.3, -1]]) {
        line(x + dx * p, y + dy * p, x + dx * (p + 6 - p * 0.6), y + dy * (p + 6 - p * 0.6), "#f0a818", 2);
      }
    }
    twinkle(f, 34, 138, 56, 10);
    twinkle(f, 12, 40, 126, 6, "#bfe0ff");
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return timecode_smart_slate_hi;
},
function(){
const trailhead_boot_brush_post_hi = (() => {
  // 登山口の靴泥を落とす木柱ブラシ台　12fps・48コマ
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

  const BARK = M("24120c 3e2214 5a341e 7a4c2a 9a6a3c", "woodV", 0.2);
  const WOOD = M("5a3216 82501f ac742e d29a48 f0c470", "wood", 0.3);
  const CUT = M("8a5a28 b8843c dcac5c f2cc80 ffe6a8", "soft", 0.3);
  const BRIS = M("100c14 1e1a26 322c3c 4c4658 6c667c", "soft", 0.5);
  const DIRT = M("3c2414 5c3a1e 7c542c a07848", "stone");
  const IRON = M("3a4060 5c6688 8892b0 c4cce0 f4f8ff", "metal", 1.2);
  const MOSS = M("24441a 3c6a24 60942e 92be44", "stone");

  function post() {
    part("post", () => {
      lathe(82, [[24, 19], [66, 20], [108, 21], [118, 24]], BARK, 0.04, 4);
      for (let i = 0; i < 22; i++) {
        const x = 65 + hash(i, 3) * 34, y = 30 + hash(5, i) * 80, h = 6 + hash(i, 7) * 14;
        curve([[x, y], [x + 1.5, y + h * 0.5], [x, y + h]], "#24120c");
        curve([[x + 1, y], [x + 2.5, y + h * 0.5], [x + 1, y + h]], "#9a6a3c");
      }
      ell(92, 62, 4.6, 7, "#24120c"); ell(92, 62, 2.6, 4, "#5a341e");
    });
    part("top", () => {
      ell(82, 24, 19, 8.4, CUT, 0, 0.05);
      for (let k = 3; k > 0; k--) {
        for (let i = 0; i < 90; i++) {
          const an = i / 90 * TAU, r = k / 4;
          px(81 + Math.cos(an) * 19 * r + noise(i * 0.2, k) * 2 - 1, 24 + Math.sin(an) * 8.4 * r, "#b8843c");
        }
      }
      ell(81, 24, 1.8, 1.2, "#8a5a28");
      line(84, 25, 98, 27, "#8a5a28");
    });
    part("plaque", () => {
      poly([[68, 40], [96, 40], [98, 43], [98, 68], [95, 71], [68, 71], [66, 68], [66, 43]], CUT, 0.55, 0.35);
      // 靴の絵文様
      poly([[74, 45], [83, 45], [83, 56], [91, 58], [92, 63], [74, 63]], "#3e2214");
      rect(74, 64, 18, 2, "#3e2214");
      for (let x = 75; x < 92; x += 4) rect(x, 66, 2, 2, "#3e2214");
      line(77, 49, 82, 49, "#f2cc80"); line(77, 53, 82, 53, "#f2cc80");
      for (const [x, y] of [[69, 43], [95, 43], [69, 68], [95, 68]]) ell(x, y, 1.4, 1.4, IRON);
    });
    part("moss", () => {
      for (let i = 0; i < 26; i++) ell(64 + hash(i, 15) * 14, 80 + hash(16, i) * 24 * hash(i, 15) + hash(i, 2) * 6, 2.2, 1.8, MOSS);
    }, true);
  }
  function deck() {
    part("deck", () => {
      poly([[12, 128], [30, 112], [134, 112], [152, 128]], WOOD, 0.6, 0.3);
      for (const x of [46, 64, 82, 100, 118]) { line(x, 113, x + (x - 82) * 0.28, 127, "#5a3216", 2); }
      poly([[12, 128], [152, 128], [152, 142], [148, 146], [16, 146], [12, 142]], WOOD, 0.4, 0.3);
      line(13, 129, 151, 129, "#f0c470");
      for (const x of [22, 82, 142]) { ell(x, 137, 2.8, 2.8, IRON); px(x, 137, "#3a4060"); }
    });
  }
  // 毛束の列。(x,y)から(dx,dy)へ伸びる
  function tuft(x, y, dx, dy, i) {
    const bend = (hash(i, 9) - 0.5) * 2;
    tube([[x, y], [x + dx, y + dy + bend]], 1.5, 0.9, BRIS, (i % 2 ? 0.16 : -0.08));
    px(x + dx * 1.05, y + dy * 1.05 + bend, "#8c86a0");
  }
  function sideBrush(s, shake) {
    part(null, () => {
      const X = u => 82 + s * u;
      for (let col = 0; col < 2; col++) {
        for (let i = 0; i < 14; i++) {
          const y = 82 + i * 3.4 - col * 2;
          tuft(X(48 - col * 3), y, -s * (17 + hash(i, col) * 3), 2 + shake, i + col * 11 + (s > 0 ? 40 : 0));
        }
      }
    });
    part("side" + s, () => {
      const q = [[82 + s * 46, 72], [82 + s * 60, 76], [82 + s * 62, 80], [82 + s * 62, 136], [82 + s * 46, 130]];
      poly(q, WOOD, s < 0 ? 0.64 : 0.46, 0.35);
      poly([[82 + s * 46, 72], [82 + s * 52, 68], [82 + s * 64, 72], [82 + s * 60, 76]], CUT, 0.66, 0.2);
      line(82 + s * 54, 82, 82 + s * 54, 128, "#5a3216");
      for (const y of [86, 122]) { ell(82 + s * 54, y, 3.2, 3.2, IRON); line(82 + s * 54 - 2, y + 2, 82 + s * 54 + 2, y - 2, "#3a4060"); }
    });
  }
  function soleBrush(shake) {
    part("sole", () => {
      poly([[42, 128], [122, 128], [126, 133], [124, 141], [40, 141], [38, 133]], WOOD, 0.62, 0.35);
      line(40, 134, 124, 134, "#f0c470");
    });
    part(null, () => {
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 26; i++) {
          const x = 44 + i * 3 + row * 1.5;
          tuft(x, 128 + row * 2, shake * (i % 2 ? 1 : -1) * 0.8 + (hash(i, row) - 0.5) * 3, -(12 + hash(row, i) * 3), i + row * 23);
        }
      }
    });
  }

  function scene(f) {
    deck();
    post();
    const shake = (f % 12) < 3 ? [1.5, -1.5, 1][f % 12] : 0;
    sideBrush(-1, shake);
    sideBrush(1, -shake);
    soleBrush(shake);
    // 跳ねて消える土ぼこり
    const spots = [[52, 112, -1], [112, 112, 1], [46, 92, 1], [118, 96, -1]];
    spots.forEach(([x, y, d], i) => {
      const p = wrap(f - i * 12, 48);
      if (p >= 14) return;
      const rise = Math.sin(p / 14 * PI * 0.8) * 16;
      for (let k = 0; k < 6; k++) {
        const an = -PI * (0.15 + k * 0.14);
        const gx = x + Math.cos(an) * p * (1.1 + k % 2 * 0.5) + d * p * 0.3, gy = y + Math.sin(an) * rise + p * p * 0.06;
        const r = (k % 2 ? 2.6 : 1.8) * (1 - p / 18);
        part(null, () => ell(gx, gy, r, r, DIRT, 0, 0.12));
      }
      if (p < 6) cloud([[x + d * 4, y - 2 - p, 3.4 - p * 0.4], [x - d * 3, y - p * 0.6, 2.6 - p * 0.3]], "#d8c0a0", "#b49474", "#7c6048");
    });
    twinkle(f, 20, 134, 80, 6);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return trailhead_boot_brush_post_hi;
},
function(){
const helmholtz_resonator_brass_hi = (() => {
  // 特定の音に共鳴する真鍮の共鳴球　12fps・48コマ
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

  const BRASS = M("4a2a06 7a4a08 ae740e d8a020 f4c838 ffe470 fff8c0", "metal", 1.6);
  const INNER = M("1c0c08 36180a 5a2c0c 824814", "soft", 0.5);
  const WOOD = M("2a100a 4a1e0e 6c3014 92481e b86a30", "wood", 0.5);
  const WAVE = ["#0e6c9c", "#20a8d0", "#78e0f0", "#d8fcff"];

  function stand() {
    part("stand", () => {
      poly([[52, 134], [116, 134], [124, 144], [124, 150], [44, 150], [44, 144]], WOOD, 0.5, 0.35);
      line(45, 145, 123, 145, "#b86a30");
      poly([[72, 112], [96, 112], [92, 122], [96, 134], [72, 134], [76, 122]], WOOD, 0.54, 0.45);
      poly([[50, 102], [62, 112], [84, 117], [106, 112], [118, 102], [120, 108], [108, 120], [84, 125], [60, 120], [48, 108]], WOOD, 0.66, 0.35);
    });
  }
  function neckWide() {
    part("wide", () => {
      tube([[34, 76], [52, 76]], 17, 17, BRASS);
      ell(31, 76, 9, 22, BRASS, 0, 0.1);
      ell(29.5, 76, 6.6, 17, INNER, 0, -0.05);
      ell(31.5, 76, 4.4, 13, "#1c0c08");
      curve([[28, 60], [24, 70], [24, 80]], "#fff8c0");
      for (const x of [40, 45]) { curve([[x, 59.5], [x - 4, 68], [x - 4, 84], [x, 92.5]], "#7a4a08"); curve([[x + 1, 59.5], [x - 3, 68], [x - 3, 84], [x + 1, 92.5]], "#ffe470"); }
    });
  }
  function neckNarrow() {
    part("narrow", () => {
      tube([[116, 76], [138, 76]], 7.6, 7, BRASS);
      for (const x of [128, 133]) line(x, 69, x, 83, "#7a4a08");
      ell(139, 76, 4.4, 9.4, BRASS, 0, 0.12);
      ell(140, 76, 2.2, 5.4, "#2a1408");
    });
  }
  function sphere() {
    part("sphere", () => {
      ell(84, 74, 43, 43, BRASS, 0, 0.02);
      // 映り込みと継ぎ目
      for (let i = 0; i <= 120; i++) {
        const u = -1 + i / 60, w = Math.sqrt(1 - u * u);
        px(84 + u * 42, 74 + w * 9, "#7a4a08");
        px(84 + u * 42, 75 + w * 9, "#ffe470");
        px(84 + u * 36, 96 + w * 8, "#ae740e");
      }
      curve([[60, 100], [80, 110], [104, 104], [118, 90]], "#f4c838", 3);
      curve([[68, 106], [86, 111], [102, 106]], "#ffe470", 1);
      ell(66, 54, 10, 7, "#fff8c0", -0.7);
      ell(64, 52, 5, 3.6, "#ffffff", -0.7);
      ell(79, 43, 2.6, 1.8, "#fff8c0", -0.4);
      for (let i = 0; i < 14; i++) {
        const an = i / 14 * TAU;
        ell(84 + Math.cos(an) * 37, 74 + Math.sin(an) * 37, 1.3, 1.3, BRASS, 0, 0.18);
      }
    });
    part("collar", () => {
      curve([[48, 56], [42, 68], [42, 84], [48, 96]], "#7a4a08", 3);
      curve([[46, 57], [40, 68], [40, 84], [46, 95]], "#fff8c0", 1);
      curve([[120, 64], [116, 72], [116, 80], [120, 88]], "#7a4a08", 3);
      tube([[77, 28], [91, 28]], 4.2, 4.2, BRASS);
      ell(84, 23, 3.6, 3.6, BRASS, 0, 0.1);
    }, true);
  }
  function arc(cx, cy, r, from, to, c, w) {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const an = from + (to - from) * i / 12;
      pts.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r]);
    }
    path(pts, c, w);
  }

  function scene(f) {
    const beat = f % 16;
    const hum = beat < 4 ? [0, 1, 0, -1][beat] : 0;
    stand();
    off(0, hum > 0 ? -1 : 0, () => {
      neckWide();
      neckNarrow();
      sphere();
    });
    // 広い口へ吸い込まれる淡い音波
    for (let i = 0; i < 3; i++) {
      const p = wrap(f + i * 8, 24) / 24;
      const x = 12 + p * 14, h = 30 - p * 16;
      const pts = [[x + 5, 76 - h], [x, 76 - h * 0.55], [x - 1.5, 76], [x, 76 + h * 0.55], [x + 5, 76 + h]];
      curve(pts, WAVE[p < 0.3 ? 2 : 1], 2);
      curve(pts.map(q => [q[0] + 2, q[1]]), WAVE[3], 1);
    }
    // 細い口から脈打つ共鳴波
    for (let i = 0; i < 3; i++) {
      const p = wrap(f - i * 8, 24) / 24;
      const r = 5 + p * 12;
      const w = p < 0.45 ? 3 : p < 0.75 ? 2 : 1;
      arc(139, 76, r, -1.0, 1.0, WAVE[p < 0.4 ? 0 : p < 0.7 ? 1 : 2], w);
      if (p < 0.5) arc(138, 76, r, -0.7, 0.7, WAVE[2], 1);
    }
    // 球の表面に伝わる響き
    if (beat < 10) {
      arc(84, 74, 47 + beat * 1.2, -2.35, -1.95, beat < 5 ? "#ffb820" : "#ffe470", 2);
      arc(84, 74, 47 + beat * 1.2, -1.15, -0.75, beat < 5 ? "#ffb820" : "#ffe470", 2);
    }
    const g_ = f / 48 * TAU;
    star(84 + Math.cos(g_) * 26, 66 - Math.abs(Math.sin(g_)) * 14, 7, Math.abs(Math.sin(g_ * 2)), "#fff39c");
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return helmholtz_resonator_brass_hi;
}
]);
