window.pixelBatch("9671-hi",[
function(){
const toy_plush_dog_brown_hi = (() => {
  // 子犬ぬいぐるみ　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), lay = new Uint32Array(N * N);
  const memo = [], baked = {};
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let tgt = fb, clip = false, m = [1, 0, 0, 1, 0, 0];
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の並びを3倍に補間した階調表
  function ramp(s) {
    const c = s.split(" ").map(h => parseInt(h, 16)), list = [];
    for (let i = 0; i < c.length; i++) {
      const n = i < c.length - 1 ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const f = k / 3, d = c[Math.min(i + 1, c.length - 1)];
        const ch = sh => Math.round(((c[i] >> sh) & 255) * (1 - f) + ((d >> sh) & 255) * f);
        list.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    return Uint32Array.from(list);
  }
  const INK = rgb("241428"), WHITE = rgb("ffffff");

  function tone(R, l, x, y) {
    const k = Math.floor(l * (R.length - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return R[k < 0 ? 0 : k >= R.length ? R.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const LAT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) LAT[i] = hash(i & 63, i >> 6);
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const p = xi & 63, q = (p + 1) & 63, r = (yi & 63) << 6, s = ((yi + 1) & 63) << 6;
    const a = LAT[r | p], b = LAT[r | q], c = LAT[s | p], d = LAT[s | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  // 左上の光に対する球面の明るさ
  function lamb(p, q) {
    let d = p * p + q * q;
    if (d > 1) { const s = 1 / Math.sqrt(d); p *= s; q *= s; d = 1; }
    return Math.max(0, -0.46 * p - 0.58 * q + 0.67 * Math.sqrt(1 - d));
  }
  function orb(cx, cy, rx, ry, R, base = 0.14, gain = 0.82) {
    return (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry;
      let l = base + gain * lamb(p, q);
      if (p * p + q * q > 0.66 && p + q > 0.5) l += 0.13;
      return tone(R, l, x, y);
    };
  }

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    const i = y * N + x;
    if (clip && !tgt[i]) return;
    tgt[i] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  // 座標変換（回転・拡大の中心は px,py）
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, hit, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    const sx = a * cx + c * cy + e, sy = b * cx + d * cy + f;
    const ex = Math.abs(a) * hw + Math.abs(c) * hh, ey = Math.abs(b) * hw + Math.abs(d) * hh;
    const i0 = Math.max(3, Math.floor(sx - ex)), i1 = Math.min(N - 4, Math.ceil(sx + ex));
    const j0 = Math.max(3, Math.floor(sy - ey)), j1 = Math.min(N - 4, Math.ceil(sy + ey));
    const det = a * d - b * c, flat = typeof col === "number";
    const ua = d / det, uc = -c / det, va = -b / det, vc = a / det;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const dx = i - e, dy = j - f, u = ua * dx + uc * dy, v = va * dx + vc * dy;
        if (hit(u, v)) put(i, j, flat ? col : col(u, v, i, j));
      }
    }
  }
  function ell(cx, cy, rx, ry, col, rot = 0) {
    const cs = Math.cos(rot), sn = Math.sin(rot), r = Math.max(rx, ry) + 1, ax = rx + 0.3, ay = ry + 0.3;
    raster(cx - r, cy - r, cx + r, cy + r, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / ax, q = ((v - cy) * cs - (u - cx) * sn) / ay;
      return p * p + q * q <= 1;
    }, col);
  }
  function inPoly(pts, u, v) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, col) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => inPoly(pts, u, v + 0.013), col);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let s = ((u - x0) * dx + (v - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = u - x0 - s * dx, ey = v - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, col);
  }
  function path(pts, r, col, r2 = r) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (r2 - r) * i / n, r + (r2 - r) * (i + 1) / n, col);
    }
  }
  // なめらかな曲線の通過点列
  function spline(p, closed, n = 6) {
    const out = [], L = p.length;
    const at = i => closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[L - 1]);
    return out;
  }
  function at(x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function line(x0, y0, x1, y1, col, w = 1) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + j, y + k, col);
    }
  }
  function curve(pts, col, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, w);
  }
  function dot(x, y, col, s = 1) {
    const p = at(x, y), px = Math.round(p[0]), py = Math.round(p[1]);
    for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) put(px + j, py + k, col);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(fn, edge = INK) {
    const prev = tgt;
    tgt = lay; lx0 = N; ly0 = N; lx1 = 0; ly1 = 0;
    fn();
    tgt = prev;
    if (lx1 < lx0) return;
    const x0 = lx0, y0 = ly0, x1 = lx1, y1 = ly1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) prev[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) prev[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // すでに塗った所の上にだけ描く
  function deco(fn) { const keep = clip; clip = true; fn(); clip = keep; }
  function outline(col = INK) {
    lay.set(fb);
    for (let i = N; i < N * N - N; i++) {
      if (!lay[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) fb[i] = col;
    }
    lay.fill(0);
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, fn, ox = 0, oy = 0) {
    let s = baked[key];
    if (!s) {
      const buf = new Uint32Array(N * N), keep = tgt, km = m, kc = clip;
      tgt = buf; m = [1, 0, 0, 1, 0, 0]; clip = false;
      fn();
      tgt = keep; m = km; clip = kc;
      s = baked[key] = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) s.push(i % N, (i / N) | 0, buf[i]);
    }
    for (let k = 0; k < s.length; k += 3) put(s[k] + ox, s[k + 1] + oy, s[k + 2]);
  }
  function gleam(pos, width, slope) {
    for (let y = 3; y < N - 3; y++) {
      const x0 = Math.round(pos - y * slope);
      for (let x = Math.max(3, x0); x < Math.min(N - 3, x0 + width); x++) {
        const c = fb[y * N + x];
        if (!c || c === INK) continue;
        const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        if (r + g + b < 90) continue;
        const pale = r > 224 && g > 212 && b > 224;
        const mix = (v, to) => Math.round(v + (to - v) * (pale ? 0.75 : 0.34));
        fb[y * N + x] = (0xff000000 | (mix(b, 255) << 16) | (mix(g, pale ? 214 : 255) << 8) | mix(r, pale ? 196 : 255)) >>> 0;
      }
    }
  }
  function spark(x, y, r, tip, edge = INK) {
    if (r < 1) return;
    const keep = m;
    m = [1, 0, 0, 1, 0, 0];
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.55 ? tip : WHITE;
        put(x + k, y, c);
        put(x, y + k, c);
      }
      const h = Math.floor(r / 2.5);
      for (let a = -h; a <= h; a++) for (let b = -h; b <= h; b++) if (Math.abs(a) + Math.abs(b) <= h) put(x + a, y + b, WHITE);
    }, edge);
    m = keep;
  }
  function twinkle(t, when, x, y, max, tip, edge = INK) {
    const k = mod(t - when, T);
    if (k < 10) spark(x, y, Math.round(max * [0.25, 0.45, 0.65, 0.85, 1, 0.9, 0.75, 0.55, 0.35, 0.2][k]), tip, edge);
  }

  const BRN = ramp("3e1a0a 5e2c12 82421c a65c2a c87a3c e49e58 f8c884");
  const EAR = ramp("2c1008 461c0c 642c14 843e1c a45428 c46e38 e09052");
  const CRM = ramp("946452 b88a6e d8b094 eed0b2 fce8cc fff8ea");
  const NOSE = ramp("0c060c 1c1018 30202c 4c3846 74606c");
  const BLUE = ramp("0a1c60 123090 1a4cc0 2874e4 48a0fc 94d0ff");
  const GOLD = ramp("8a5200 c48400 f2b414 ffd848 fff4a8");
  const PINK = ramp("a8305c d44c74 f4708c ff98a8");
  const E = rgb("2c1008");

  // もこもこの巻き毛
  function curl(R, u, v, x, y, l) {
    const gx = Math.floor(u / 6.5), gy = Math.floor(v / 6.5);
    const cx = (gx + 0.3 + hash(gx, gy) * 0.4) * 6.5, cy = (gy + 0.3 + hash(gy, gx + 9) * 0.4) * 6.5;
    const dx = u - cx, dy = v - cy, d = Math.hypot(dx, dy);
    if (d > 1.5 && d < 2.9) l += dy < -dx * 0.4 ? 0.13 : -0.12;
    l += (noise(u * 0.8, v * 0.8) - 0.5) * 0.14;
    return tone(R, l, x, y);
  }
  function puff(cx, cy, rx, ry, R, base = 0.26, bump = 0.07) {
    const lobes = Math.max(9, Math.round((rx + ry) / 3.6));
    const hit = (u, v) => {
      const p = (u - cx) / rx, q = (v - cy) / ry, d = Math.hypot(p, q);
      if (d < 0.93) return true;
      if (d > 1.08) return false;
      return d <= 0.95 + Math.abs(Math.sin(Math.atan2(q, p) * lobes / 2)) * bump;
    };
    part(() => raster(cx - rx * 1.1, cy - ry * 1.1, cx + rx * 1.1, cy + ry * 1.1, hit, (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry;
      let l = base + 0.7 * lamb(p * 0.9, q * 0.9);
      if (p * p + q * q > 0.7 && p + q > 0.5) l += 0.11;
      return curl(R, u, v, x, y, l);
    }), E);
  }

  function tail(ang) {
    tf({ r: ang, px: 108, py: 124 }, () => {
      const pts = spline([[104, 126], [122, 120], [132, 108], [136, 96]], false, 7);
      part(() => path(pts, 8, (u, v, x, y) => curl(BRN, u, v, x, y, 0.88 - (u - 108) * 0.008 - (v - 100) * 0.006), 5.4), E);
      puff(136, 96, 7.4, 7.4, CRM, 0.4, 0.1);
    });
  }

  function body() {
    puff(80, 113, 34, 31, BRN, 0.24);
    puff(80, 117, 19, 22, CRM, 0.42, 0.09);
    for (const s of [-1, 1]) {
      puff(80 + s * 28, 133, 17, 12.5, BRN, 0.3);
      part(() => ell(80 + s * 31, 135, 7, 5.4, orb(80 + s * 31, 135, 8, 6.4, PINK, 0.4, 0.62)), EAR[9]);
      for (let i = -1; i <= 1; i++) ell(80 + s * 31 + i * 6.4, 127.6 + Math.abs(i) * 1.4, 2.4, 2.2, PINK[6]);
      part(() => cap(80 + s * 17, 100, 80 + s * 13, 129, 9, 9.4, (u, v, x, y) =>
        curl(BRN, u, v, x, y, 0.92 - (u - 64) * 0.006 - (v - 100) * 0.008)), E);
      puff(80 + s * 13, 133, 10.6, 8.4, CRM, 0.46, 0.06);
      for (let i = -1; i <= 1; i += 2) curve([[80 + s * 13 + i * 3.4, 135], [80 + s * 13 + i * 3.6, 140]], CRM[3]);
    }
  }

  function collar(sw) {
    const band = spline([[53, 91], [64, 98], [80, 101], [96, 98], [107, 91]], false, 8);
    part(() => path(band, 4.6, (u, v, x, y) => {
      const mid = 101 - ((u - 80) / 27) ** 2 * 10;
      return tone(BLUE, 0.66 - (v - mid) * 0.09 - (u - 80) * 0.004, x, y);
    }), rgb("050c30"));
    curve(band.slice(3, -3).map(p => [p[0], p[1] - 2]), BLUE[13]);
    for (let i = 5; i < band.length - 4; i += 6) dot(band[i][0], band[i][1], GOLD[11], 2);
    tf({ r: sw, px: 80, py: 103 }, () => {
      part(() => ell(80, 104, 2.6, 2.6, GOLD[5]), rgb("4a2800"));
      part(() => ell(80, 111, 7, 7, orb(80, 111, 8, 8, GOLD, 0.3, 0.75)), rgb("4a2800"));
      // 骨の刻印
      line(77, 111, 83, 111, GOLD[1], 2);
      for (const x of [76, 84]) { dot(x, 110, GOLD[1]); dot(x, 113, GOLD[1]); }
      dot(76, 107, WHITE, 2);
    });
  }

  function ear(s, ang) {
    const px = 80 + s * 28, py = 37;
    tf({ r: ang * -s, px, py }, () => {
      const pts = spline([[px - s * 4, py - 6], [px + s * 14, py - 1], [px + s * 24, py + 22], [px + s * 25, py + 46],
        [px + s * 16, py + 57], [px + s * 6, py + 49], [px + s * 5, py + 26], [px - s * 6, py + 8]], true, 6);
      part(() => poly(pts, (u, v, x, y) => {
        let l = 0.76 - (v - py) * 0.0055 - (u - 60) * 0.0028;
        if (Math.abs(u - px - s * 17) < 4 && v > py + 12 && v < py + 44) l += 0.08;
        return curl(EAR, u, v, x, y, l);
      }), E);
      curve(spline([[px + s * 9, py + 12], [px + s * 13, py + 30], [px + s * 13, py + 46]], false), EAR[5]);
    });
  }

  function head(shut, pant) {
    puff(80, 60, 39, 34, BRN, 0.3, 0.05);
    // 頭頂のふさ毛
    part(() => {
      for (const [x, y, r] of [[72, 27, 7], [81, 23, 8.4], [90, 28, 6.4]]) ell(x, y, r, r, orb(x, y, r + 1, r + 1, BRN, 0.45, 0.65));
    }, EAR[5]);
    puff(80, 77, 23, 17.5, CRM, 0.42, 0.04);
    for (const s of [-1, 1]) {
      deco(() => ell(80 + s * 16, 44, 6.4, 3.8, (u, v, x, y) => tone(CRM, 0.6 - (v - 44) * 0.06, x, y), s * 0.28));
      const ex = 80 + s * 17;
      if (shut) {
        curve(spline([[ex - 6, 57], [ex, 53], [ex + 6, 57]], false), rgb("1c0808"), 2);
      } else {
        part(() => ell(ex, 56, 5.8, 6.8, (u, v, x, y) => {
          const q = (v - 56) / 6.8;
          return tone(NOSE, q < 0.3 ? 0.05 : (q - 0.3) * 1.3, x, y);
        }), rgb("2a0c08"));
        ell(ex - 2, 53, 2.3, 2.5, WHITE);
        dot(ex + 2, 58, WHITE, 2);
      }
      deco(() => ell(80 + s * 28, 71, 6, 3.6, (u, v, x, y) => (x + y) % 2 ? PINK[7] : 0));
    }
    const lip = rgb("4a1c20");
    if (pant) {
      part(() => poly(spline([[74, 82], [80, 84], [86, 82], [85, 92], [80, 95], [75, 92]], true, 4), (u, v, x, y) =>
        tone(PINK, 0.85 - (v - 82) * 0.035 - (u - 74) * 0.012, x, y)), lip);
      curve([[80, 85], [80, 91]], PINK[2]);
    }
    curve([[80, 74], [80, 79]], lip, 1);
    curve(spline([[69, 80], [73, 84], [78, 83], [80, 79], [82, 83], [87, 84], [91, 80]], false), lip, 2);
    part(() => ell(80, 69, 9, 6.6, (u, v, x, y) => tone(NOSE, 0.34 + 0.5 * lamb((u - 80) / 10, (v - 69) / 8) - 0.1, x, y)), rgb("140408"));
    ell(77, 66, 3, 1.6, rgb("b09ca8"));
    dot(76, 65, WHITE, 2);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) dot(80 + s * (9 + i * 4), 76 + (i % 2) * 3, CRM[2]);
  }

  function scene(t) {
    const a = t / 48 * TAU;
    const wag = Math.round(2 * Math.sin(t / 8 * TAU));
    const flap = Math.round(3 * Math.sin(t / 16 * TAU)) * 0.04 + 0.03;
    const bob = Math.round(Math.max(0, Math.sin(t / 16 * TAU + 0.6)) * 2);
    const shut = t >= 30 && t < 34, pant = t >= 8 && t < 26;
    stamp("tail" + wag, () => tail(wag * 0.13));
    stamp("body", body);
    stamp("head" + shut + pant, () => head(shut, pant), 0, bob);
    stamp("earL" + flap, () => ear(-1, flap), 0, bob);
    stamp("earR" + flap, () => ear(1, flap), 0, bob);
    collar(0.2 * Math.sin(a * 3));
    outline();
    const C = rgb("ffb060"), W = rgb("6a2c08");
    twinkle(t, 2, 22, 32, 8, C, W);
    twinkle(t, 18, 140, 56, 7, C, W);
    twinkle(t, 34, 30, 110, 6, C, W);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), T);
    let snap = memo[t];
    if (!snap) {
      fb.fill(0);
      tgt = fb; clip = false; m = [1, 0, 0, 1, 0, 0];
      scene(t);
      snap = memo[t] = fb.slice();
    }
    screen.set(snap);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_plush_dog_brown_hi;
},
function(){
const toy_toy_car_yellow_hi = (() => {
  // 黄色いミニカー　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), lay = new Uint32Array(N * N);
  const memo = [], baked = {};
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let tgt = fb, clip = false, m = [1, 0, 0, 1, 0, 0];
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の並びを3倍に補間した階調表
  function ramp(s) {
    const c = s.split(" ").map(h => parseInt(h, 16)), list = [];
    for (let i = 0; i < c.length; i++) {
      const n = i < c.length - 1 ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const f = k / 3, d = c[Math.min(i + 1, c.length - 1)];
        const ch = sh => Math.round(((c[i] >> sh) & 255) * (1 - f) + ((d >> sh) & 255) * f);
        list.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    return Uint32Array.from(list);
  }
  const INK = rgb("241428"), WHITE = rgb("ffffff");

  function tone(R, l, x, y) {
    const k = Math.floor(l * (R.length - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return R[k < 0 ? 0 : k >= R.length ? R.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const LAT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) LAT[i] = hash(i & 63, i >> 6);
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const p = xi & 63, q = (p + 1) & 63, r = (yi & 63) << 6, s = ((yi + 1) & 63) << 6;
    const a = LAT[r | p], b = LAT[r | q], c = LAT[s | p], d = LAT[s | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  // 左上の光に対する球面の明るさ
  function lamb(p, q) {
    let d = p * p + q * q;
    if (d > 1) { const s = 1 / Math.sqrt(d); p *= s; q *= s; d = 1; }
    return Math.max(0, -0.46 * p - 0.58 * q + 0.67 * Math.sqrt(1 - d));
  }
  function orb(cx, cy, rx, ry, R, base = 0.14, gain = 0.82) {
    return (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry;
      let l = base + gain * lamb(p, q);
      if (p * p + q * q > 0.66 && p + q > 0.5) l += 0.13;
      return tone(R, l, x, y);
    };
  }

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    const i = y * N + x;
    if (clip && !tgt[i]) return;
    tgt[i] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  // 座標変換（回転・拡大の中心は px,py）
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, hit, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    const sx = a * cx + c * cy + e, sy = b * cx + d * cy + f;
    const ex = Math.abs(a) * hw + Math.abs(c) * hh, ey = Math.abs(b) * hw + Math.abs(d) * hh;
    const i0 = Math.max(3, Math.floor(sx - ex)), i1 = Math.min(N - 4, Math.ceil(sx + ex));
    const j0 = Math.max(3, Math.floor(sy - ey)), j1 = Math.min(N - 4, Math.ceil(sy + ey));
    const det = a * d - b * c, flat = typeof col === "number";
    const ua = d / det, uc = -c / det, va = -b / det, vc = a / det;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const dx = i - e, dy = j - f, u = ua * dx + uc * dy, v = va * dx + vc * dy;
        if (hit(u, v)) put(i, j, flat ? col : col(u, v, i, j));
      }
    }
  }
  function ell(cx, cy, rx, ry, col, rot = 0) {
    const cs = Math.cos(rot), sn = Math.sin(rot), r = Math.max(rx, ry) + 1, ax = rx + 0.3, ay = ry + 0.3;
    raster(cx - r, cy - r, cx + r, cy + r, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / ax, q = ((v - cy) * cs - (u - cx) * sn) / ay;
      return p * p + q * q <= 1;
    }, col);
  }
  function inPoly(pts, u, v) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, col) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => inPoly(pts, u, v + 0.013), col);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let s = ((u - x0) * dx + (v - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = u - x0 - s * dx, ey = v - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, col);
  }
  function path(pts, r, col, r2 = r) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (r2 - r) * i / n, r + (r2 - r) * (i + 1) / n, col);
    }
  }
  // なめらかな曲線の通過点列
  function spline(p, closed, n = 6) {
    const out = [], L = p.length;
    const at = i => closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[L - 1]);
    return out;
  }
  function at(x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function line(x0, y0, x1, y1, col, w = 1) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + j, y + k, col);
    }
  }
  function curve(pts, col, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, w);
  }
  function dot(x, y, col, s = 1) {
    const p = at(x, y), px = Math.round(p[0]), py = Math.round(p[1]);
    for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) put(px + j, py + k, col);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(fn, edge = INK) {
    const prev = tgt;
    tgt = lay; lx0 = N; ly0 = N; lx1 = 0; ly1 = 0;
    fn();
    tgt = prev;
    if (lx1 < lx0) return;
    const x0 = lx0, y0 = ly0, x1 = lx1, y1 = ly1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) prev[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) prev[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // すでに塗った所の上にだけ描く
  function deco(fn) { const keep = clip; clip = true; fn(); clip = keep; }
  function outline(col = INK) {
    lay.set(fb);
    for (let i = N; i < N * N - N; i++) {
      if (!lay[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) fb[i] = col;
    }
    lay.fill(0);
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, fn, ox = 0, oy = 0) {
    let s = baked[key];
    if (!s) {
      const buf = new Uint32Array(N * N), keep = tgt, km = m, kc = clip;
      tgt = buf; m = [1, 0, 0, 1, 0, 0]; clip = false;
      fn();
      tgt = keep; m = km; clip = kc;
      s = baked[key] = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) s.push(i % N, (i / N) | 0, buf[i]);
    }
    for (let k = 0; k < s.length; k += 3) put(s[k] + ox, s[k + 1] + oy, s[k + 2]);
  }
  function gleam(pos, width, slope) {
    for (let y = 3; y < N - 3; y++) {
      const x0 = Math.round(pos - y * slope);
      for (let x = Math.max(3, x0); x < Math.min(N - 3, x0 + width); x++) {
        const c = fb[y * N + x];
        if (!c || c === INK) continue;
        const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        if (r + g + b < 90) continue;
        const pale = r > 224 && g > 212 && b > 224;
        const mix = (v, to) => Math.round(v + (to - v) * (pale ? 0.75 : 0.34));
        fb[y * N + x] = (0xff000000 | (mix(b, 255) << 16) | (mix(g, pale ? 214 : 255) << 8) | mix(r, pale ? 196 : 255)) >>> 0;
      }
    }
  }
  function spark(x, y, r, tip, edge = INK) {
    if (r < 1) return;
    const keep = m;
    m = [1, 0, 0, 1, 0, 0];
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.55 ? tip : WHITE;
        put(x + k, y, c);
        put(x, y + k, c);
      }
      const h = Math.floor(r / 2.5);
      for (let a = -h; a <= h; a++) for (let b = -h; b <= h; b++) if (Math.abs(a) + Math.abs(b) <= h) put(x + a, y + b, WHITE);
    }, edge);
    m = keep;
  }
  function twinkle(t, when, x, y, max, tip, edge = INK) {
    const k = mod(t - when, T);
    if (k < 10) spark(x, y, Math.round(max * [0.25, 0.45, 0.65, 0.85, 1, 0.9, 0.75, 0.55, 0.35, 0.2][k]), tip, edge);
  }

  const YEL = ramp("7a3a00 b46800 e29a00 ffc408 ffde30 fff078 fffcd0");
  const RED = ramp("50040e 8c0c1c c01c2a e8343a ff645a ffa090");
  const TYRE = ramp("08070c 121019 1e1b28 2e2a3a 444054 625e74");
  const CHR = ramp("2a3048 505a7a 8490b0 bac4dc e4eaf8 ffffff");
  const GLASS = ramp("3c78a8 64a8d0 98d0ec ccf0fc f4feff");
  const E = rgb("3a1a04");
  const BODY = spline([[20, 112], [15, 100], [17, 87], [25, 81], [38, 77], [52, 78], [57, 86], [74, 89], [94, 88], [102, 77],
    [116, 76], [132, 80], [143, 87], [148, 98], [147, 108], [139, 113], [100, 115], [60, 115]], true, 6);

  function seats() {
    const E2 = rgb("2c0208");
    for (const [x, y, k] of [[78, 66, -0.12], [62, 60, 0]]) {
      part(() => poly(spline([[x - 8, y + 4], [x - 3, y - 3], [x + 6, y - 2], [x + 10, y + 6], [x + 11, y + 28], [x - 7, y + 28]], true, 5), (u, v, i, j) => {
        let l = 0.72 - (u - x) * 0.018 - (v - y) * 0.008 + k;
        if (mod(u - x + 8, 6) < 1.2 && v > y + 5) l -= 0.18;
        return tone(RED, l, i, j);
      }), E2);
      curve(spline([[x - 5, y + 5], [x, y], [x + 6, y + 2]], false), RED[13], 2);
    }
    // ハンドル
    part(() => cap(99, 90, 95, 74, 1.8, 1.8, CHR[6]), rgb("14101c"));
    part(() => raster(84, 60, 104, 84, (u, v) => {
      const p = ((u - 93) * 0.92 - (v - 72) * 0.39) / 5.2, q = ((u - 93) * 0.39 + (v - 72) * 0.92) / 10.5;
      const d = p * p + q * q;
      return d <= 1 && d > 0.4;
    }, (u, v, i, j) => tone(TYRE, 0.9 - (v - 62) * 0.03, i, j)), rgb("06040a"));
  }

  function windshield() {
    part(() => poly([[101, 79], [93, 52], [98, 49], [115, 77]], (u, v, x, y) => {
      return tone(GLASS, 0.62 - (v - 50) * 0.008, x, y);
    }), rgb("14406c"));
    part(() => path([[101, 79], [93, 52], [98, 49]], 2.4, CHR[9]), rgb("14182c"));
    part(() => path([[98, 49], [115, 77]], 1.8, CHR[12]), rgb("14182c"));
  }

  function shell() {
    part(() => poly(BODY, (u, v, x, y) => {
      let l = 0.64 - (v - 92) * 0.012 - (u - 82) * 0.0014;
      if (v > 87 && v < 93) l += 0.12;
      if (v > 105) l -= 0.1;
      return tone(YEL, l, x, y);
    }), E);
    deco(() => {
      curve(spline([[21, 86], [30, 81], [42, 80], [51, 82]], false), YEL[17], 2);
      curve(spline([[105, 81], [118, 79], [132, 83], [141, 89]], false), YEL[17], 2);
      curve(spline([[57, 90], [74, 92], [96, 91]], false), YEL[15]);
      // ドアと白い帯
      curve(spline([[62, 90], [61, 106], [66, 111], [94, 111], [99, 104], [99, 89]], false), YEL[4]);
      line(18, 99, 146, 99, WHITE, 2);
      line(18, 101, 146, 101, rgb("e08c00"));
      for (let x = 122; x < 137; x += 4) line(x, 89, x + 3, 89, YEL[3], 2);
    });
    part(() => cap(67, 95, 76, 95, 1.6, 1.6, CHR[13]), rgb("5a3000"));
    // 前後の灯り
    part(() => ell(142.5, 93, 4.6, 5.4, orb(142.5, 93, 5.5, 6.4, GLASS, 0.45, 0.65)), rgb("5a3000"));
    dot(140, 90, WHITE, 2);
    part(() => ell(19, 91, 3.6, 4.6, orb(19, 91, 4.4, 5.4, RED, 0.3, 0.75)), rgb("3a0408"));
    // ゼッケン丸
    part(() => ell(80, 104, 0.1, 0.1, 0), 0);
    part(() => ell(81, 105, 5.6, 5.6, CHR[14]), rgb("8a5000"));
    part(() => ell(81, 105, 3, 3, orb(81, 105, 3.6, 3.6, RED, 0.35, 0.7)), RED[2]);
  }

  function arches() {
    for (const cx of [43, 121]) {
      part(() => raster(cx - 24, 88, cx + 24, 114, (u, v) => {
        const d = Math.hypot(u - cx, v - 113);
        return v <= 113 && d <= 23 && d > 18.6;
      }, (u, v, x, y) => tone(YEL, 0.8 - (u - cx) * 0.014 - (v - 92) * 0.014, x, y)), E);
      deco(() => raster(cx - 19, 94, cx + 19, 114, (u, v) => v <= 113 && Math.hypot(u - cx, v - 113) <= 18.6, rgb("1c0e14")));
    }
  }

  function bumpers() {
    for (const pts of [[[12, 108], [26, 111]], [[138, 112], [151, 106]]]) {
      part(() => path(pts, 3.8, (u, v, x, y) => tone(CHR, 0.9 - mod(v - 106, 9) * 0.09, x, y)), rgb("14182c"));
      line(pts[0][0], pts[0][1] - 2, pts[1][0], pts[1][1] - 2, WHITE);
    }
  }

  function wheel(cx, cy, a) {
    part(() => ell(cx, cy, 17.5, 17.5, (u, v, x, y) => {
      const p = (u - cx) / 17.5, q = (v - cy) / 17.5, d = Math.hypot(p, q);
      let l = 0.36 - (p + q) * 0.26;
      if (d > 0.8) {
        if (mod(Math.atan2(q, p) - a, TAU / 14) < TAU / 40) l -= 0.3;
      } else if (d > 0.68 && d < 0.75) l += 0.3;
      return tone(TYRE, l, x, y);
    }), rgb("040308"));
    part(() => ell(cx, cy, 10.4, 10.4, (u, v, x, y) => {
      const d = Math.hypot(u - cx, v - cy);
      return tone(CHR, (d > 8.4 ? 0.62 : 0.34) - (u - cx + v - cy) * 0.022, x, y);
    }), rgb("101020"));
    for (let k = 0; k < 5; k++) {
      const b = a + k * TAU / 5;
      cap(cx, cy, cx + Math.cos(b) * 8, cy + Math.sin(b) * 8, 2, 1.2, CHR[13]);
    }
    part(() => ell(cx, cy, 3.6, 3.6, orb(cx, cy, 4.4, 4.4, RED, 0.35, 0.75)), CHR[3]);
    dot(cx - 2, cy - 2, WHITE);
  }

  function scene(t) {
    const H = [0, 2, 4, 5, 5, 4, 2, 0, 0, 1, 1, 0, 0, 0, 0, 0];
    const h = H[t % 16], a = t * TAU / 24;
    stamp("body" + h, () => tf({ y: -14 - h, sx: 0.96, px: 82 }, () => {
      seats();
      windshield();
      shell();
      arches();
      bumpers();
    }));
    const sweep = mod(t, 24) * 12 - 20;
    gleam(sweep, 9, 0.7);
    gleam(sweep + 13, 2, 0.7);
    tf({ y: -13 - (h >> 2), sx: 0.96, px: 82 }, () => {
      wheel(43, 114, a);
      wheel(121, 114, a + 0.7);
    });
    outline();
    part(() => {
      for (let i = 0; i < 3; i++) {
        const p = mod(t + i * 4, 12);
        const x = 27 - p * 1.3 - i * 2, y = 43 + i * 9;
        line(Math.max(11, x - 9 + p * 0.5), y, x, y, rgb("b8e4ff"), 2);
      }
    }, rgb("2860b0"));
    part(() => {
      for (let i = 0; i < 4; i++) {
        const p = mod(t * 1 + i * 4, 16) / 16;
        const x = 24 - p * 11 + (i % 2) * 2, y = 118 - p * 9 + (i % 2) * 4;
        ell(x, y, 3 - p * 2.2, 2.4 - p * 1.8, rgb("f4eede"));
      }
    }, rgb("8a7c6c"));
    const C = rgb("ffe45c"), W = rgb("704000");
    twinkle(t, 4, 138, 50, 9, C, W);
    twinkle(t, 20, 44, 46, 7, C, W);
    twinkle(t, 35, 116, 130, 6, C, W);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), T);
    let snap = memo[t];
    if (!snap) {
      fb.fill(0);
      tgt = fb; clip = false; m = [1, 0, 0, 1, 0, 0];
      scene(t);
      snap = memo[t] = fb.slice();
    }
    screen.set(snap);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_toy_car_yellow_hi;
},
function(){
const toy_marbles_bag_hi = (() => {
  // ビー玉の集まり　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), lay = new Uint32Array(N * N);
  const memo = [], baked = {};
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let tgt = fb, clip = false, m = [1, 0, 0, 1, 0, 0];
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の並びを3倍に補間した階調表
  function ramp(s) {
    const c = s.split(" ").map(h => parseInt(h, 16)), list = [];
    for (let i = 0; i < c.length; i++) {
      const n = i < c.length - 1 ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const f = k / 3, d = c[Math.min(i + 1, c.length - 1)];
        const ch = sh => Math.round(((c[i] >> sh) & 255) * (1 - f) + ((d >> sh) & 255) * f);
        list.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    return Uint32Array.from(list);
  }
  const INK = rgb("241428"), WHITE = rgb("ffffff");

  function tone(R, l, x, y) {
    const k = Math.floor(l * (R.length - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return R[k < 0 ? 0 : k >= R.length ? R.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const LAT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) LAT[i] = hash(i & 63, i >> 6);
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const p = xi & 63, q = (p + 1) & 63, r = (yi & 63) << 6, s = ((yi + 1) & 63) << 6;
    const a = LAT[r | p], b = LAT[r | q], c = LAT[s | p], d = LAT[s | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  // 左上の光に対する球面の明るさ
  function lamb(p, q) {
    let d = p * p + q * q;
    if (d > 1) { const s = 1 / Math.sqrt(d); p *= s; q *= s; d = 1; }
    return Math.max(0, -0.46 * p - 0.58 * q + 0.67 * Math.sqrt(1 - d));
  }
  function orb(cx, cy, rx, ry, R, base = 0.14, gain = 0.82) {
    return (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry;
      let l = base + gain * lamb(p, q);
      if (p * p + q * q > 0.66 && p + q > 0.5) l += 0.13;
      return tone(R, l, x, y);
    };
  }

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    const i = y * N + x;
    if (clip && !tgt[i]) return;
    tgt[i] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  // 座標変換（回転・拡大の中心は px,py）
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, hit, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    const sx = a * cx + c * cy + e, sy = b * cx + d * cy + f;
    const ex = Math.abs(a) * hw + Math.abs(c) * hh, ey = Math.abs(b) * hw + Math.abs(d) * hh;
    const i0 = Math.max(3, Math.floor(sx - ex)), i1 = Math.min(N - 4, Math.ceil(sx + ex));
    const j0 = Math.max(3, Math.floor(sy - ey)), j1 = Math.min(N - 4, Math.ceil(sy + ey));
    const det = a * d - b * c, flat = typeof col === "number";
    const ua = d / det, uc = -c / det, va = -b / det, vc = a / det;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const dx = i - e, dy = j - f, u = ua * dx + uc * dy, v = va * dx + vc * dy;
        if (hit(u, v)) put(i, j, flat ? col : col(u, v, i, j));
      }
    }
  }
  function ell(cx, cy, rx, ry, col, rot = 0) {
    const cs = Math.cos(rot), sn = Math.sin(rot), r = Math.max(rx, ry) + 1, ax = rx + 0.3, ay = ry + 0.3;
    raster(cx - r, cy - r, cx + r, cy + r, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / ax, q = ((v - cy) * cs - (u - cx) * sn) / ay;
      return p * p + q * q <= 1;
    }, col);
  }
  function inPoly(pts, u, v) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, col) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => inPoly(pts, u, v + 0.013), col);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let s = ((u - x0) * dx + (v - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = u - x0 - s * dx, ey = v - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, col);
  }
  function path(pts, r, col, r2 = r) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (r2 - r) * i / n, r + (r2 - r) * (i + 1) / n, col);
    }
  }
  // なめらかな曲線の通過点列
  function spline(p, closed, n = 6) {
    const out = [], L = p.length;
    const at = i => closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[L - 1]);
    return out;
  }
  function at(x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function line(x0, y0, x1, y1, col, w = 1) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + j, y + k, col);
    }
  }
  function curve(pts, col, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, w);
  }
  function dot(x, y, col, s = 1) {
    const p = at(x, y), px = Math.round(p[0]), py = Math.round(p[1]);
    for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) put(px + j, py + k, col);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(fn, edge = INK) {
    const prev = tgt;
    tgt = lay; lx0 = N; ly0 = N; lx1 = 0; ly1 = 0;
    fn();
    tgt = prev;
    if (lx1 < lx0) return;
    const x0 = lx0, y0 = ly0, x1 = lx1, y1 = ly1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) prev[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) prev[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // すでに塗った所の上にだけ描く
  function deco(fn) { const keep = clip; clip = true; fn(); clip = keep; }
  function outline(col = INK) {
    lay.set(fb);
    for (let i = N; i < N * N - N; i++) {
      if (!lay[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) fb[i] = col;
    }
    lay.fill(0);
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, fn, ox = 0, oy = 0) {
    let s = baked[key];
    if (!s) {
      const buf = new Uint32Array(N * N), keep = tgt, km = m, kc = clip;
      tgt = buf; m = [1, 0, 0, 1, 0, 0]; clip = false;
      fn();
      tgt = keep; m = km; clip = kc;
      s = baked[key] = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) s.push(i % N, (i / N) | 0, buf[i]);
    }
    for (let k = 0; k < s.length; k += 3) put(s[k] + ox, s[k + 1] + oy, s[k + 2]);
  }
  function gleam(pos, width, slope) {
    for (let y = 3; y < N - 3; y++) {
      const x0 = Math.round(pos - y * slope);
      for (let x = Math.max(3, x0); x < Math.min(N - 3, x0 + width); x++) {
        const c = fb[y * N + x];
        if (!c || c === INK) continue;
        const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        if (r + g + b < 90) continue;
        const pale = r > 224 && g > 212 && b > 224;
        const mix = (v, to) => Math.round(v + (to - v) * (pale ? 0.75 : 0.34));
        fb[y * N + x] = (0xff000000 | (mix(b, 255) << 16) | (mix(g, pale ? 214 : 255) << 8) | mix(r, pale ? 196 : 255)) >>> 0;
      }
    }
  }
  function spark(x, y, r, tip, edge = INK) {
    if (r < 1) return;
    const keep = m;
    m = [1, 0, 0, 1, 0, 0];
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.55 ? tip : WHITE;
        put(x + k, y, c);
        put(x, y + k, c);
      }
      const h = Math.floor(r / 2.5);
      for (let a = -h; a <= h; a++) for (let b = -h; b <= h; b++) if (Math.abs(a) + Math.abs(b) <= h) put(x + a, y + b, WHITE);
    }, edge);
    m = keep;
  }
  function twinkle(t, when, x, y, max, tip, edge = INK) {
    const k = mod(t - when, T);
    if (k < 10) spark(x, y, Math.round(max * [0.25, 0.45, 0.65, 0.85, 1, 0.9, 0.75, 0.55, 0.35, 0.2][k]), tip, edge);
  }

  const BLUE = ramp("041050 0a2484 1244bc 1e6ce4 3c9cfc 80ccff d0f0ff");
  const GRN = ramp("022a18 065028 0c7a38 18ac4a 40d862 94f49c e0ffe0");
  const RED = ramp("3c0008 6c0414 a41022 d8282e fc5448 ff9880 ffe0d0");
  const YEL = ramp("5c2e00 8c5200 c47e00 eca808 ffd02c ffec78 fffcd4");
  const SKY = ramp("022c48 045070 0878a0 10a4c0 30d0d8 88f0ec dcfffc");

  // ガラス玉：下側に光が透け、内部にひねり模様
  function marble(cx, cy, r, R, S, tilt, twist) {
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    part(() => ell(cx, cy, r, r, (u, v, x, y) => {
      const p = (u - cx) / r, q = (v - cy) / r, d = p * p + q * q;
      const pass = p * 0.5 + q * 0.72;
      let l = 0.36 + pass * 0.4 - Math.max(0, d - 0.55) * 0.5;
      if (pass > 0.44 && d > 0.42 && d < 0.83) l = 0.74 + (pass - 0.44) * 0.5;
      const a = p * cs + q * sn, b = (q * cs - p * sn) * 1.18;
      const rr = Math.hypot(a, b);
      if (rr < 0.7) {
        const f = mod(Math.atan2(b, a) / Math.PI + rr * 1.55 - twist / TAU, 1);
        const wd = 0.44 * (1 - rr / 0.7) + 0.1;
        if (f < wd) return tone(S, 0.66 + pass * 0.3 + (f / wd) * 0.24 - rr * 0.14, x, y);
        if (f > wd + 0.2 && f < wd + 0.3 && rr > 0.16) return tone(R, 0.8 + pass * 0.2, x, y);
      }
      if (d > 0.84 && p + q < -0.3) l = 0.4;
      return tone(R, l, x, y);
    }), R[1]);
    deco(() => {
      ell(cx - r * 0.42, cy - r * 0.46, r * 0.23, r * 0.15, WHITE, -0.72);
      ell(cx - r * 0.66, cy - r * 0.14, r * 0.07, r * 0.07, WHITE);
      const arc = [];
      for (let i = 0; i <= 10; i++) {
        const a = 0.35 + i * 0.09;
        arc.push([cx + Math.cos(a) * r * 0.84, cy + Math.sin(a) * r * 0.84]);
      }
      curve(arc, R[18]);
      ell(cx + r * 0.36, cy + r * 0.54, r * 0.13, r * 0.08, R[17], -0.6);
      dot(cx - r * 0.12, cy - r * 0.7, R[15], 2);
    });
  }

  function scene(t) {
    const a = t / 48 * TAU;
    const hop = (start, h) => {
      const k = mod(t - start, 48);
      return k < 12 ? Math.round(h * Math.sin(k / 12 * Math.PI)) : 0;
    };
    const roll = Math.round(3 * Math.sin(a));
    const spin = a * 2, rock = 0.3 * Math.sin(a);
    marble(55, 58 - hop(9, 9), 28, GRN, YEL, -0.75 + rock, spin);
    marble(112, 63 - hop(18, 9), 26, RED, YEL, 0.8 - rock, spin + 2);
    marble(36, 108 - hop(0, 10), 25, BLUE, SKY, 0.55 + rock, 4 - spin);
    marble(125 + roll, 112 - hop(36, 10), 22.5, SKY, BLUE, -0.5 + a, spin + 1);
    marble(82, 105 - hop(27, 11), 30, YEL, RED, -0.9 - rock, spin + 3.4);
    outline();
    const C = rgb("8ce8ff"), E = rgb("103c80");
    twinkle(t, 2, 34, 34, 8, C, E);
    twinkle(t, 12, 84, 30, 9, rgb("ffe45c"), rgb("704000"));
    twinkle(t, 22, 137, 40, 8, rgb("ff9cb0"), rgb("801830"));
    twinkle(t, 30, 17, 137, 7, C, E);
    twinkle(t, 40, 109, 137, 7, rgb("ffe45c"), rgb("704000"));
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), T);
    let snap = memo[t];
    if (!snap) {
      fb.fill(0);
      tgt = fb; clip = false; m = [1, 0, 0, 1, 0, 0];
      scene(t);
      snap = memo[t] = fb.slice();
    }
    screen.set(snap);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_marbles_bag_hi;
},
function(){
const toy_windmill_stick_hi = (() => {
  // 赤い風車おもちゃ　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), lay = new Uint32Array(N * N);
  const memo = [], baked = {};
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let tgt = fb, clip = false, m = [1, 0, 0, 1, 0, 0];
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の並びを3倍に補間した階調表
  function ramp(s) {
    const c = s.split(" ").map(h => parseInt(h, 16)), list = [];
    for (let i = 0; i < c.length; i++) {
      const n = i < c.length - 1 ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const f = k / 3, d = c[Math.min(i + 1, c.length - 1)];
        const ch = sh => Math.round(((c[i] >> sh) & 255) * (1 - f) + ((d >> sh) & 255) * f);
        list.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    return Uint32Array.from(list);
  }
  const INK = rgb("241428"), WHITE = rgb("ffffff");

  function tone(R, l, x, y) {
    const k = Math.floor(l * (R.length - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return R[k < 0 ? 0 : k >= R.length ? R.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const LAT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) LAT[i] = hash(i & 63, i >> 6);
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const p = xi & 63, q = (p + 1) & 63, r = (yi & 63) << 6, s = ((yi + 1) & 63) << 6;
    const a = LAT[r | p], b = LAT[r | q], c = LAT[s | p], d = LAT[s | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  // 左上の光に対する球面の明るさ
  function lamb(p, q) {
    let d = p * p + q * q;
    if (d > 1) { const s = 1 / Math.sqrt(d); p *= s; q *= s; d = 1; }
    return Math.max(0, -0.46 * p - 0.58 * q + 0.67 * Math.sqrt(1 - d));
  }
  function orb(cx, cy, rx, ry, R, base = 0.14, gain = 0.82) {
    return (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry;
      let l = base + gain * lamb(p, q);
      if (p * p + q * q > 0.66 && p + q > 0.5) l += 0.13;
      return tone(R, l, x, y);
    };
  }

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    const i = y * N + x;
    if (clip && !tgt[i]) return;
    tgt[i] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  // 座標変換（回転・拡大の中心は px,py）
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, hit, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    const sx = a * cx + c * cy + e, sy = b * cx + d * cy + f;
    const ex = Math.abs(a) * hw + Math.abs(c) * hh, ey = Math.abs(b) * hw + Math.abs(d) * hh;
    const i0 = Math.max(3, Math.floor(sx - ex)), i1 = Math.min(N - 4, Math.ceil(sx + ex));
    const j0 = Math.max(3, Math.floor(sy - ey)), j1 = Math.min(N - 4, Math.ceil(sy + ey));
    const det = a * d - b * c, flat = typeof col === "number";
    const ua = d / det, uc = -c / det, va = -b / det, vc = a / det;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const dx = i - e, dy = j - f, u = ua * dx + uc * dy, v = va * dx + vc * dy;
        if (hit(u, v)) put(i, j, flat ? col : col(u, v, i, j));
      }
    }
  }
  function ell(cx, cy, rx, ry, col, rot = 0) {
    const cs = Math.cos(rot), sn = Math.sin(rot), r = Math.max(rx, ry) + 1, ax = rx + 0.3, ay = ry + 0.3;
    raster(cx - r, cy - r, cx + r, cy + r, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / ax, q = ((v - cy) * cs - (u - cx) * sn) / ay;
      return p * p + q * q <= 1;
    }, col);
  }
  function inPoly(pts, u, v) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, col) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => inPoly(pts, u, v + 0.013), col);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let s = ((u - x0) * dx + (v - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = u - x0 - s * dx, ey = v - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, col);
  }
  function path(pts, r, col, r2 = r) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (r2 - r) * i / n, r + (r2 - r) * (i + 1) / n, col);
    }
  }
  // なめらかな曲線の通過点列
  function spline(p, closed, n = 6) {
    const out = [], L = p.length;
    const at = i => closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[L - 1]);
    return out;
  }
  function at(x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function line(x0, y0, x1, y1, col, w = 1) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + j, y + k, col);
    }
  }
  function curve(pts, col, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, w);
  }
  function dot(x, y, col, s = 1) {
    const p = at(x, y), px = Math.round(p[0]), py = Math.round(p[1]);
    for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) put(px + j, py + k, col);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(fn, edge = INK) {
    const prev = tgt;
    tgt = lay; lx0 = N; ly0 = N; lx1 = 0; ly1 = 0;
    fn();
    tgt = prev;
    if (lx1 < lx0) return;
    const x0 = lx0, y0 = ly0, x1 = lx1, y1 = ly1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) prev[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) prev[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // すでに塗った所の上にだけ描く
  function deco(fn) { const keep = clip; clip = true; fn(); clip = keep; }
  function outline(col = INK) {
    lay.set(fb);
    for (let i = N; i < N * N - N; i++) {
      if (!lay[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) fb[i] = col;
    }
    lay.fill(0);
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, fn, ox = 0, oy = 0) {
    let s = baked[key];
    if (!s) {
      const buf = new Uint32Array(N * N), keep = tgt, km = m, kc = clip;
      tgt = buf; m = [1, 0, 0, 1, 0, 0]; clip = false;
      fn();
      tgt = keep; m = km; clip = kc;
      s = baked[key] = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) s.push(i % N, (i / N) | 0, buf[i]);
    }
    for (let k = 0; k < s.length; k += 3) put(s[k] + ox, s[k + 1] + oy, s[k + 2]);
  }
  function gleam(pos, width, slope) {
    for (let y = 3; y < N - 3; y++) {
      const x0 = Math.round(pos - y * slope);
      for (let x = Math.max(3, x0); x < Math.min(N - 3, x0 + width); x++) {
        const c = fb[y * N + x];
        if (!c || c === INK) continue;
        const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        if (r + g + b < 90) continue;
        const pale = r > 224 && g > 212 && b > 224;
        const mix = (v, to) => Math.round(v + (to - v) * (pale ? 0.75 : 0.34));
        fb[y * N + x] = (0xff000000 | (mix(b, 255) << 16) | (mix(g, pale ? 214 : 255) << 8) | mix(r, pale ? 196 : 255)) >>> 0;
      }
    }
  }
  function spark(x, y, r, tip, edge = INK) {
    if (r < 1) return;
    const keep = m;
    m = [1, 0, 0, 1, 0, 0];
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.55 ? tip : WHITE;
        put(x + k, y, c);
        put(x, y + k, c);
      }
      const h = Math.floor(r / 2.5);
      for (let a = -h; a <= h; a++) for (let b = -h; b <= h; b++) if (Math.abs(a) + Math.abs(b) <= h) put(x + a, y + b, WHITE);
    }, edge);
    m = keep;
  }
  function twinkle(t, when, x, y, max, tip, edge = INK) {
    const k = mod(t - when, T);
    if (k < 10) spark(x, y, Math.round(max * [0.25, 0.45, 0.65, 0.85, 1, 0.9, 0.75, 0.55, 0.35, 0.2][k]), tip, edge);
  }

  const RED = ramp("5c0418 90081e c41828 ec2e36 ff5a50 ff9484 ffd0c4");
  const PAPER = ramp("7c7ca8 a4a8cc c8cce4 e4e8f6 f8faff ffffff");
  const WOOD = ramp("4a220c 743a14 a45c22 d08838 eeb45c ffdc94");
  const GOLD = ramp("6c3800 a86400 e09800 ffc818 ffe458 fff8c0");
  const RIB = ramp("7a3800 b86400 f09a08 ffc420 ffe868");
  const CX = 82, CY = 66, R = 49;

  function stick() {
    part(() => cap(CX, CY, 89, 148, 4.2, 3.8, (u, v, x, y) => {
      const n = (u - CX - (v - CY) * 0.081) / 4.2;
      let l = 0.66 - n * 0.3 - n * n * 0.1;
      if (noise(u * 1.5, v * 0.09) > 0.62) l -= 0.16;
      if (n < -0.35 && n > -0.7) l += 0.2;
      return tone(WOOD, l, x, y);
    }), rgb("240e02"));
    for (const y of [128, 133, 138]) line(84.5, y + 1, 91, y - 1, rgb("e8303a"), 2);
  }

  function ribbon(f) {
    const E2 = rgb("4a2000");
    for (const s of [-1, 1]) {
      const pts = spline([[87, 118], [87 + s * 8, 126 + f * s * 0.3], [87 + s * 14 + f, 138], [87 + s * 19 + f * 1.6, 142]], false, 7);
      part(() => path(pts, 2.4, (u, v, x, y) => tone(RIB, 0.66 + Math.sin(v * 0.34 + s + f * 0.4) * 0.3, x, y), 3.6), E2);
    }
    part(() => ell(87, 117, 5, 4.4, orb(87, 117, 6, 5.4, RIB, 0.35, 0.7)), E2);
  }

  function blade(k, rot) {
    const ang = rot + k * TAU / 4;
    const P = (d, r) => [CX + Math.cos(ang + d) * r, CY + Math.sin(ang + d) * r];
    const ramp4 = k % 2 ? PAPER : RED;
    const light = 0.1 * Math.cos(ang + 0.7 + 2.3);
    const paint = base => (u, v, x, y) => {
      const r = Math.hypot(u - CX, v - CY) / R;
      let l = base + light + (r - 0.5) * 0.22 - ((u - CX) + (v - CY)) * 0.0018;
      l += (noise(u * 0.5, v * 0.5) - 0.5) * 0.07;
      return tone(ramp4, l, x, y);
    };
    const E2 = k % 2 ? rgb("303058") : rgb("3c0212");
    // 奥の面（紙の内側）
    part(() => poly([[CX, CY], P(0, R), P(0.38, R * 0.9), P(0.8, R * 0.78), P(1.2, R * 0.66), P(1.6, R * 0.58)], paint(0.3)), E2);
    // 中心へ丸めた手前の面
    part(() => poly(spline([[CX, CY], P(-0.04, R * 0.55), P(0, R), P(0.3, R * 0.88), P(0.6, R * 0.66), P(0.8, R * 0.42), P(0.9, R * 0.2)], true, 4), paint(0.66)), E2);
    curve(spline([P(0.04, R * 0.9), P(0.27, R * 0.8), P(0.52, R * 0.62), P(0.7, R * 0.42)], false), ramp4[k % 2 ? 15 : 14], 2);
    curve([P(1.56, R * 0.53), P(1.18, R * 0.61), P(0.86, R * 0.7)], ramp4[k % 2 ? 9 : 11]);
    const d = P(0.3, R * 0.6);
    ell(d[0], d[1], 3.2, 3.2, k % 2 ? RED[9] : PAPER[13]);
  }

  function scene(t) {
    const rot = t / 48 * TAU * 2;
    const flutter = 4 * Math.sin(t / 12 * TAU);
    stamp("stick", stick);
    ribbon(Math.round(flutter));
    for (let k = 0; k < 4; k++) blade(k, rot);
    part(() => ell(CX, CY, 9, 9, orb(CX, CY, 10, 10, GOLD, 0.2, 0.82)), rgb("3a1c00"));
    part(() => ell(CX, CY, 4.2, 4.2, orb(CX, CY, 5, 5, GOLD, 0.42, 0.66)), GOLD[5]);
    dot(CX - 3, CY - 4, WHITE, 2);
    outline();
    // 風の流れ
    part(() => {
      for (let i = 0; i < 3; i++) {
        const a0 = rot * 0.5 + i * TAU / 3 + 0.4;
        const pts = [];
        for (let k = 0; k <= 9; k++) {
          const a = a0 + k * 0.06;
          pts.push([CX + Math.cos(a) * (R + 8), CY + Math.sin(a) * (R + 8)]);
        }
        curve(pts, rgb("c4ecff"), 2);
      }
    }, rgb("3874c0"));
    const C = rgb("ffe45c"), W = rgb("704000");
    twinkle(t, 6, 28, 120, 8, C, W);
    twinkle(t, 22, 136, 126, 7, C, W);
    twinkle(t, 38, 46, 140, 6, C, W);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), T);
    let snap = memo[t];
    if (!snap) {
      fb.fill(0);
      tgt = fb; clip = false; m = [1, 0, 0, 1, 0, 0];
      scene(t);
      snap = memo[t] = fb.slice();
    }
    screen.set(snap);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_windmill_stick_hi;
},
function(){
const toy_stacking_rings_hi = (() => {
  // 輪投げ積みリング　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), lay = new Uint32Array(N * N);
  const memo = [], baked = {};
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let tgt = fb, clip = false, m = [1, 0, 0, 1, 0, 0];
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の並びを3倍に補間した階調表
  function ramp(s) {
    const c = s.split(" ").map(h => parseInt(h, 16)), list = [];
    for (let i = 0; i < c.length; i++) {
      const n = i < c.length - 1 ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const f = k / 3, d = c[Math.min(i + 1, c.length - 1)];
        const ch = sh => Math.round(((c[i] >> sh) & 255) * (1 - f) + ((d >> sh) & 255) * f);
        list.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    return Uint32Array.from(list);
  }
  const INK = rgb("241428"), WHITE = rgb("ffffff");

  function tone(R, l, x, y) {
    const k = Math.floor(l * (R.length - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return R[k < 0 ? 0 : k >= R.length ? R.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const LAT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) LAT[i] = hash(i & 63, i >> 6);
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const p = xi & 63, q = (p + 1) & 63, r = (yi & 63) << 6, s = ((yi + 1) & 63) << 6;
    const a = LAT[r | p], b = LAT[r | q], c = LAT[s | p], d = LAT[s | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  // 左上の光に対する球面の明るさ
  function lamb(p, q) {
    let d = p * p + q * q;
    if (d > 1) { const s = 1 / Math.sqrt(d); p *= s; q *= s; d = 1; }
    return Math.max(0, -0.46 * p - 0.58 * q + 0.67 * Math.sqrt(1 - d));
  }
  function orb(cx, cy, rx, ry, R, base = 0.14, gain = 0.82) {
    return (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry;
      let l = base + gain * lamb(p, q);
      if (p * p + q * q > 0.66 && p + q > 0.5) l += 0.13;
      return tone(R, l, x, y);
    };
  }

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    const i = y * N + x;
    if (clip && !tgt[i]) return;
    tgt[i] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  // 座標変換（回転・拡大の中心は px,py）
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, hit, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    const sx = a * cx + c * cy + e, sy = b * cx + d * cy + f;
    const ex = Math.abs(a) * hw + Math.abs(c) * hh, ey = Math.abs(b) * hw + Math.abs(d) * hh;
    const i0 = Math.max(3, Math.floor(sx - ex)), i1 = Math.min(N - 4, Math.ceil(sx + ex));
    const j0 = Math.max(3, Math.floor(sy - ey)), j1 = Math.min(N - 4, Math.ceil(sy + ey));
    const det = a * d - b * c, flat = typeof col === "number";
    const ua = d / det, uc = -c / det, va = -b / det, vc = a / det;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const dx = i - e, dy = j - f, u = ua * dx + uc * dy, v = va * dx + vc * dy;
        if (hit(u, v)) put(i, j, flat ? col : col(u, v, i, j));
      }
    }
  }
  function ell(cx, cy, rx, ry, col, rot = 0) {
    const cs = Math.cos(rot), sn = Math.sin(rot), r = Math.max(rx, ry) + 1, ax = rx + 0.3, ay = ry + 0.3;
    raster(cx - r, cy - r, cx + r, cy + r, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / ax, q = ((v - cy) * cs - (u - cx) * sn) / ay;
      return p * p + q * q <= 1;
    }, col);
  }
  function inPoly(pts, u, v) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, col) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => inPoly(pts, u, v + 0.013), col);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let s = ((u - x0) * dx + (v - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = u - x0 - s * dx, ey = v - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, col);
  }
  function path(pts, r, col, r2 = r) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (r2 - r) * i / n, r + (r2 - r) * (i + 1) / n, col);
    }
  }
  // なめらかな曲線の通過点列
  function spline(p, closed, n = 6) {
    const out = [], L = p.length;
    const at = i => closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[L - 1]);
    return out;
  }
  function at(x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function line(x0, y0, x1, y1, col, w = 1) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + j, y + k, col);
    }
  }
  function curve(pts, col, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, w);
  }
  function dot(x, y, col, s = 1) {
    const p = at(x, y), px = Math.round(p[0]), py = Math.round(p[1]);
    for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) put(px + j, py + k, col);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(fn, edge = INK) {
    const prev = tgt;
    tgt = lay; lx0 = N; ly0 = N; lx1 = 0; ly1 = 0;
    fn();
    tgt = prev;
    if (lx1 < lx0) return;
    const x0 = lx0, y0 = ly0, x1 = lx1, y1 = ly1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) prev[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) prev[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // すでに塗った所の上にだけ描く
  function deco(fn) { const keep = clip; clip = true; fn(); clip = keep; }
  function outline(col = INK) {
    lay.set(fb);
    for (let i = N; i < N * N - N; i++) {
      if (!lay[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) fb[i] = col;
    }
    lay.fill(0);
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, fn, ox = 0, oy = 0) {
    let s = baked[key];
    if (!s) {
      const buf = new Uint32Array(N * N), keep = tgt, km = m, kc = clip;
      tgt = buf; m = [1, 0, 0, 1, 0, 0]; clip = false;
      fn();
      tgt = keep; m = km; clip = kc;
      s = baked[key] = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) s.push(i % N, (i / N) | 0, buf[i]);
    }
    for (let k = 0; k < s.length; k += 3) put(s[k] + ox, s[k + 1] + oy, s[k + 2]);
  }
  function gleam(pos, width, slope) {
    for (let y = 3; y < N - 3; y++) {
      const x0 = Math.round(pos - y * slope);
      for (let x = Math.max(3, x0); x < Math.min(N - 3, x0 + width); x++) {
        const c = fb[y * N + x];
        if (!c || c === INK) continue;
        const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        if (r + g + b < 90) continue;
        const pale = r > 224 && g > 212 && b > 224;
        const mix = (v, to) => Math.round(v + (to - v) * (pale ? 0.75 : 0.34));
        fb[y * N + x] = (0xff000000 | (mix(b, 255) << 16) | (mix(g, pale ? 214 : 255) << 8) | mix(r, pale ? 196 : 255)) >>> 0;
      }
    }
  }
  function spark(x, y, r, tip, edge = INK) {
    if (r < 1) return;
    const keep = m;
    m = [1, 0, 0, 1, 0, 0];
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.55 ? tip : WHITE;
        put(x + k, y, c);
        put(x, y + k, c);
      }
      const h = Math.floor(r / 2.5);
      for (let a = -h; a <= h; a++) for (let b = -h; b <= h; b++) if (Math.abs(a) + Math.abs(b) <= h) put(x + a, y + b, WHITE);
    }, edge);
    m = keep;
  }
  function twinkle(t, when, x, y, max, tip, edge = INK) {
    const k = mod(t - when, T);
    if (k < 10) spark(x, y, Math.round(max * [0.25, 0.45, 0.65, 0.85, 1, 0.9, 0.75, 0.55, 0.35, 0.2][k]), tip, edge);
  }

  const WOOD = ramp("542a0c 824616 b06a26 d8943e f4bc66 ffe0a0 fff2cc");
  const RED = ramp("58040e 8c0a18 c01a24 ea3034 ff5c50 ff9480 ffd8cc");
  const ORG = ramp("6c2400 9c3c00 d05c00 f88008 ffa02c ffc468 ffe8bc");
  const YEL = ramp("704400 a26a00 d49800 fcc408 ffdc30 fff078 fffcd0");
  const GRN = ramp("043416 085c22 108830 22b442 48d85c 90f094 dcffd8");
  const BLU = ramp("041458 0a2a8c 1248c0 2070e8 3c9cfc 7cccff d0f0ff");
  const E = rgb("2a1206");
  const RINGS = [[119, 52, 11.4, RED], [99, 45, 11, ORG], [80.5, 38, 10.4, YEL], [63, 31, 10, GRN]];

  function base() {
    part(() => raster(20, 122, 144, 154, (u, v) => {
      const p = (u - 82) / 58;
      return Math.abs(p) <= 1 && v >= 129 && v <= 137 + 12 * Math.sqrt(1 - p * p);
    }, (u, v, x, y) => {
      const p = (u - 82) / 58;
      let l = 0.5 - p * 0.22 - p * p * 0.16;
      if (p < -0.3 && p > -0.62) l += 0.14;
      if (mod(v - 12 * Math.sqrt(Math.max(0, 1 - p * p)) + noise(u * 0.08, v * 0.2) * 5, 5) < 1.1) l -= 0.12;
      return tone(WOOD, l, x, y);
    }), E);
    part(() => ell(82, 129, 58, 12, (u, v, x, y) => {
      const r = Math.hypot((u - 82) / 58, (v - 129) / 12);
      let l = 0.8 - (u - 82) * 0.0017 - (v - 129) * 0.008;
      if (mod(r * 30 + noise(u * 0.1, v * 0.3) * 3.4, 5.4) < 1.2) l -= 0.13;
      if (r > 0.93) l += 0.1;
      return tone(WOOD, l, x, y);
    }), E);
  }

  function peg(y0, y1) {
    part(() => cap(82, y1, 82, y0, 6, 6, (u, v, x, y) => {
      const n = (u - 82) / 6;
      let l = 0.64 - n * 0.3 - n * n * 0.12;
      if (n < -0.3 && n > -0.66) l += 0.24;
      if (noise(u * 1.1, v * 0.1) > 0.64) l -= 0.14;
      return tone(WOOD, l, x, y);
    }), E);
  }

  function knob(y) {
    part(() => ell(82, y, 9.4, 9.4, (u, v, x, y2) => {
      let l = 0.16 + 0.82 * lamb((u - 82) / 9.4, (v - y) / 9.4);
      if (mod(v - y + noise(u * 0.2, v * 0.2) * 4, 4.6) < 0.9) l -= 0.1;
      return tone(WOOD, l, x, y2);
    }), E);
    dot(78, y - 5, WHITE, 2);
  }

  function ring(cy, hw, hh, R, shine) {
    const flat = hw - hh;
    part(() => raster(82 - hw, cy - hh, 82 + hw, cy + hh, (u, v) => {
      const dx = Math.max(Math.abs(u - 82) - flat, 0);
      return dx * dx + (v - cy) * (v - cy) <= (hh + 0.25) * (hh + 0.25);
    }, (u, v, x, y) => {
      const p = (u - 82) / hw, q = (v - cy) / hh;
      const end = Math.sign(u - 82) * Math.max(Math.abs(u - 82) - flat, 0) / hh;
      let l = 0.2 + 0.72 * lamb(end * 0.8 + p * 0.42, q * 0.94);
      if (q > 0.62) l += (q - 0.62) * 0.45;
      const s = u - shine + (v - cy) * 0.6;
      if (s > 0 && s < 7) l += 0.2;
      return tone(R, l, x, y);
    }), R[1]);
    deco(() => {
      curve(spline([[82 - hw + hh * 0.7, cy - hh * 0.3], [82 - hw * 0.45, cy - hh * 0.56], [82 - hw * 0.08, cy - hh * 0.58]], false), R[17], 2);
      ell(82 + hw * 0.1, cy - hh * 0.55, 2.2, 1.4, WHITE);
      dot(82 - hw + 4, cy, R[18], 2);
      curve(spline([[82 - hw * 0.6, cy + hh * 0.72], [82, cy + hh * 0.8], [82 + hw * 0.6, cy + hh * 0.72]], false), R[10]);
    });
  }

  function scene(t) {
    const k = t % 24;
    const h = k < 14 ? Math.round(12 * Math.sin(k / 14 * Math.PI)) : 0;
    const sq = k === 14 ? 2 : k === 15 || k === 13 ? 1 : 0;
    stamp("base", base);
    stamp("post", () => { peg(30, 120); });
    const shine = mod(t, 24) * 8 - 12;
    RINGS.forEach((r, i) => {
      const push = k >= 14 && k < 20 && i === 3 ? sq : 0;
      ring(r[0] + push, r[1] + push, r[2] - push * 0.5, r[3], shine + i * 6);
    });
    const top = 46 - h + sq, hw = 24.5 + sq * 1.4, hh = 9.6 - sq * 0.6;
    ring(top, hw, hh, BLU, shine + 24);
    // 上面の穴と、そこを通る軸
    const hole = top - hh + 3.4;
    part(() => ell(82, hole, 11, 3.4, (u, v, x, y) => tone(BLU, 0.1 + (v - hole + 3) * 0.05, x, y)), BLU[13]);
    if (hole > 24) {
      peg(22, hole - 1);
      knob(19);
    } else knob(19);
    outline();
    if (h > 6) {
      part(() => {
        for (const s of [-1, 1]) {
          line(82 + s * 27, top + 10, 82 + s * 31, top + 15, rgb("b8e8ff"), 2);
          line(82 + s * 16, top + 13, 82 + s * 17, top + 17, rgb("b8e8ff"), 2);
        }
      }, rgb("2860b8"));
    }
    const C = rgb("ffe45c"), W = rgb("704000");
    twinkle(t, 6, 126, 30, 9, C, W);
    twinkle(t, 19, 32, 52, 8, C, W);
    twinkle(t, 32, 140, 86, 7, C, W);
    twinkle(t, 42, 40, 24, 6, C, W);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), T);
    let snap = memo[t];
    if (!snap) {
      fb.fill(0);
      tgt = fb; clip = false; m = [1, 0, 0, 1, 0, 0];
      scene(t);
      snap = memo[t] = fb.slice();
    }
    screen.set(snap);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_stacking_rings_hi;
},
function(){
const toy_spring_clown_hi = (() => {
  // バネ飛び出しピエロ　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), lay = new Uint32Array(N * N);
  const memo = [], baked = {};
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let tgt = fb, clip = false, m = [1, 0, 0, 1, 0, 0];
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の並びを3倍に補間した階調表
  function ramp(s) {
    const c = s.split(" ").map(h => parseInt(h, 16)), list = [];
    for (let i = 0; i < c.length; i++) {
      const n = i < c.length - 1 ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const f = k / 3, d = c[Math.min(i + 1, c.length - 1)];
        const ch = sh => Math.round(((c[i] >> sh) & 255) * (1 - f) + ((d >> sh) & 255) * f);
        list.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    return Uint32Array.from(list);
  }
  const INK = rgb("241428"), WHITE = rgb("ffffff");

  function tone(R, l, x, y) {
    const k = Math.floor(l * (R.length - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return R[k < 0 ? 0 : k >= R.length ? R.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const LAT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) LAT[i] = hash(i & 63, i >> 6);
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const p = xi & 63, q = (p + 1) & 63, r = (yi & 63) << 6, s = ((yi + 1) & 63) << 6;
    const a = LAT[r | p], b = LAT[r | q], c = LAT[s | p], d = LAT[s | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  // 左上の光に対する球面の明るさ
  function lamb(p, q) {
    let d = p * p + q * q;
    if (d > 1) { const s = 1 / Math.sqrt(d); p *= s; q *= s; d = 1; }
    return Math.max(0, -0.46 * p - 0.58 * q + 0.67 * Math.sqrt(1 - d));
  }
  function orb(cx, cy, rx, ry, R, base = 0.14, gain = 0.82) {
    return (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry;
      let l = base + gain * lamb(p, q);
      if (p * p + q * q > 0.66 && p + q > 0.5) l += 0.13;
      return tone(R, l, x, y);
    };
  }

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    const i = y * N + x;
    if (clip && !tgt[i]) return;
    tgt[i] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  // 座標変換（回転・拡大の中心は px,py）
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, hit, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    const sx = a * cx + c * cy + e, sy = b * cx + d * cy + f;
    const ex = Math.abs(a) * hw + Math.abs(c) * hh, ey = Math.abs(b) * hw + Math.abs(d) * hh;
    const i0 = Math.max(3, Math.floor(sx - ex)), i1 = Math.min(N - 4, Math.ceil(sx + ex));
    const j0 = Math.max(3, Math.floor(sy - ey)), j1 = Math.min(N - 4, Math.ceil(sy + ey));
    const det = a * d - b * c, flat = typeof col === "number";
    const ua = d / det, uc = -c / det, va = -b / det, vc = a / det;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const dx = i - e, dy = j - f, u = ua * dx + uc * dy, v = va * dx + vc * dy;
        if (hit(u, v)) put(i, j, flat ? col : col(u, v, i, j));
      }
    }
  }
  function ell(cx, cy, rx, ry, col, rot = 0) {
    const cs = Math.cos(rot), sn = Math.sin(rot), r = Math.max(rx, ry) + 1, ax = rx + 0.3, ay = ry + 0.3;
    raster(cx - r, cy - r, cx + r, cy + r, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / ax, q = ((v - cy) * cs - (u - cx) * sn) / ay;
      return p * p + q * q <= 1;
    }, col);
  }
  function inPoly(pts, u, v) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, col) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => inPoly(pts, u, v + 0.013), col);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let s = ((u - x0) * dx + (v - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = u - x0 - s * dx, ey = v - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, col);
  }
  function path(pts, r, col, r2 = r) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (r2 - r) * i / n, r + (r2 - r) * (i + 1) / n, col);
    }
  }
  // なめらかな曲線の通過点列
  function spline(p, closed, n = 6) {
    const out = [], L = p.length;
    const at = i => closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[L - 1]);
    return out;
  }
  function at(x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function line(x0, y0, x1, y1, col, w = 1) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + j, y + k, col);
    }
  }
  function curve(pts, col, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, w);
  }
  function dot(x, y, col, s = 1) {
    const p = at(x, y), px = Math.round(p[0]), py = Math.round(p[1]);
    for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) put(px + j, py + k, col);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(fn, edge = INK) {
    const prev = tgt;
    tgt = lay; lx0 = N; ly0 = N; lx1 = 0; ly1 = 0;
    fn();
    tgt = prev;
    if (lx1 < lx0) return;
    const x0 = lx0, y0 = ly0, x1 = lx1, y1 = ly1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) prev[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) prev[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // すでに塗った所の上にだけ描く
  function deco(fn) { const keep = clip; clip = true; fn(); clip = keep; }
  function outline(col = INK) {
    lay.set(fb);
    for (let i = N; i < N * N - N; i++) {
      if (!lay[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) fb[i] = col;
    }
    lay.fill(0);
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, fn, ox = 0, oy = 0) {
    let s = baked[key];
    if (!s) {
      const buf = new Uint32Array(N * N), keep = tgt, km = m, kc = clip;
      tgt = buf; m = [1, 0, 0, 1, 0, 0]; clip = false;
      fn();
      tgt = keep; m = km; clip = kc;
      s = baked[key] = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) s.push(i % N, (i / N) | 0, buf[i]);
    }
    for (let k = 0; k < s.length; k += 3) put(s[k] + ox, s[k + 1] + oy, s[k + 2]);
  }
  function gleam(pos, width, slope) {
    for (let y = 3; y < N - 3; y++) {
      const x0 = Math.round(pos - y * slope);
      for (let x = Math.max(3, x0); x < Math.min(N - 3, x0 + width); x++) {
        const c = fb[y * N + x];
        if (!c || c === INK) continue;
        const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        if (r + g + b < 90) continue;
        const pale = r > 224 && g > 212 && b > 224;
        const mix = (v, to) => Math.round(v + (to - v) * (pale ? 0.75 : 0.34));
        fb[y * N + x] = (0xff000000 | (mix(b, 255) << 16) | (mix(g, pale ? 214 : 255) << 8) | mix(r, pale ? 196 : 255)) >>> 0;
      }
    }
  }
  function spark(x, y, r, tip, edge = INK) {
    if (r < 1) return;
    const keep = m;
    m = [1, 0, 0, 1, 0, 0];
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.55 ? tip : WHITE;
        put(x + k, y, c);
        put(x, y + k, c);
      }
      const h = Math.floor(r / 2.5);
      for (let a = -h; a <= h; a++) for (let b = -h; b <= h; b++) if (Math.abs(a) + Math.abs(b) <= h) put(x + a, y + b, WHITE);
    }, edge);
    m = keep;
  }
  function twinkle(t, when, x, y, max, tip, edge = INK) {
    const k = mod(t - when, T);
    if (k < 10) spark(x, y, Math.round(max * [0.25, 0.45, 0.65, 0.85, 1, 0.9, 0.75, 0.55, 0.35, 0.2][k]), tip, edge);
  }

  const RED = ramp("4c0418 80081e b21628 dc2a34 fc544c ff8c7c ffc8bc");
  const GOLD = ramp("704000 a86800 da9800 ffc40c ffde3c fff08c fffcd8");
  const BLUE = ramp("08185c 10308c 1a50bc 2a78e0 48a4f8 8cd0ff d8f4ff");
  const SKIN = ramp("a85860 d08478 eeaa94 ffccb0 ffe4d0 fff6ee");
  const HAIR = ramp("6c2000 9c3800 d05a00 fc8410 ffa834 ffd070");
  const STEEL = ramp("20243c 464e70 747c9e aab2cc dce2f0 ffffff");
  const E = rgb("2c0414");

  function starShape(cx, cy, r, col, edge) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r;
      pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    part(() => poly(pts, col), edge);
  }
  const panel = (R, base) => (u, v, x, y) => {
    let l = base - (u - 46) * 0.0036 - (v - 104) * 0.0045;
    if (mod(u * 0.8 + v, 24) < 7) l += 0.05;
    return tone(R, l, x, y);
  };

  function lid(flap) {
    tf({ r: flap, y: 8, px: 40, py: 103 }, () => {
      part(() => poly([[40, 103], [57, 93], [30, 61], [13, 71]], panel(RED, 0.82)), E);
      deco(() => {
        curve([[17, 71], [30, 64], [53, 93], [40, 101], [17, 71]], GOLD[11], 2);
        line(15, 70, 29, 62, GOLD[17]);
      });
      starShape(35, 82, 9, (u, v, x, y) => tone(GOLD, 0.9 - (u - 28) * 0.02 - (v - 74) * 0.015, x, y), GOLD[2]);
    });
  }

  function opening() {
    part(() => poly([[40, 112], [57, 101], [130, 101], [113, 112]], (u, v, x, y) =>
      tone(RED, v < 106 ? 0.02 : 0.02 + (v - 106) * 0.035, x, y)), E);
  }

  function crank(a) {
    part(() => cap(127, 128, 140, 128, 2.6, 2.6, STEEL[9]), rgb("10142c"));
    const hx = 140 + Math.cos(a) * 3, hy = 128 + Math.sin(a) * 9;
    part(() => cap(140, 128, hx, hy, 2.4, 2.4, STEEL[12]), rgb("10142c"));
    part(() => ell(hx + 2, hy, 4.8, 4.8, orb(hx + 2, hy, 5.6, 5.6, BLUE, 0.3, 0.75)), rgb("06102c"));
    dot(hx, hy - 3, WHITE, 2);
    part(() => ell(127, 128, 4, 4.6, orb(127, 128, 5, 5.6, GOLD, 0.25, 0.8)), GOLD[0]);
  }

  function box() {
    part(() => poly([[113, 112], [130, 101], [130, 139], [113, 150]], panel(RED, 0.66)), E);
    part(() => poly([[40, 112], [113, 112], [113, 150], [40, 150]], panel(RED, 0.82)), E);
    deco(() => {
      for (const y of [113, 115]) line(41, y, 112, y, GOLD[y === 113 ? 14 : 10], 2);
      for (const y of [146, 148]) line(41, y, 112, y, GOLD[y === 146 ? 11 : 6], 2);
      curve([[113, 113], [130, 102]], GOLD[9], 3);
      curve([[113, 147], [130, 136]], GOLD[6], 3);
      line(112, 113, 112, 149, GOLD[9], 2);
      line(41, 113, 41, 149, GOLD[13]);
    });
    const gold = (cx, cy) => (u, v, x, y) => tone(GOLD, 0.82 - (u - cx) * 0.028 - (v - cy) * 0.028, x, y);
    starShape(57, 131, 10.6, gold(57, 131), GOLD[0]);
    starShape(77, 125, 5.8, gold(77, 125), GOLD[0]);
    starShape(96, 133, 10.6, gold(96, 133), GOLD[0]);
    starShape(76, 140, 3.8, GOLD[12], GOLD[0]);
    starShape(122, 122, 5, GOLD[9], GOLD[0]);
    for (const x of [45, 108]) for (const y of [120, 142]) {
      part(() => ell(x, y, 2.2, 2.2, GOLD[13]), GOLD[1]);
      dot(x - 1, y - 1, WHITE);
    }
  }

  // らせん状のバネ（奥の半周は暗く、手前は明るく）
  function spring(hx, ny) {
    const pts = [], front = [];
    for (let i = 0; i <= 84; i++) {
      const s = i / 84, a = s * TAU * 3.5;
      pts.push([82 + (hx - 82) * s * s + Math.sin(a) * 14, 108 + (ny - 108) * s + Math.cos(a) * 3.2]);
      front.push(Math.cos(a) >= -0.1);
    }
    part(() => { for (let i = 0; i < 84; i++) if (!front[i]) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0.9, 0.9, STEEL[6]); }, rgb("0c1028"));
    part(() => { for (let i = 0; i < 84; i++) if (front[i]) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.4, 1.4, STEEL[11]); }, rgb("0c1028"));
    for (let i = 0; i < 84; i++) if (front[i] && front[i + 1]) line(pts[i][0], pts[i][1] - 1, pts[i + 1][0], pts[i + 1][1] - 1, STEEL[15]);
  }

  function head(happy) {
    // 髪
    for (const s of [-1, 1]) {
      part(() => {
        for (const [dx, dy, r] of [[21, -6, 8], [25, 3, 8.6], [21, 12, 7]]) {
          ell(s * dx, dy, r, r, orb(s * dx, dy, r + 1, r + 1, HAIR, 0.24, 0.8));
        }
      }, rgb("3a0c00"));
      curve(spline([[s * 22, -9], [s * 26, -6], [s * 24, -3]], false), HAIR[14]);
      curve(spline([[s * 27, 2], [s * 29, 6], [s * 25, 8]], false), HAIR[5]);
    }
    part(() => ell(0, 0, 21, 19.6, orb(0, 0, 25, 24, SKIN, 0.32, 0.72)), rgb("5a1c2c"));
    // 帽子
    const hat = spline([[-17, -13], [-8, -25], [2, -37], [6, -38], [10, -27], [17, -13], [9, -16], [-1, -17], [-10, -16]], true, 4);
    part(() => poly(hat, (u, v, x, y) => tone(BLUE, 0.78 - u * 0.02 - (v + 26) * 0.006, x, y)), rgb("040c30"));
    deco(() => {
      for (const [x, y, r] of [[-5, -21, 2.6], [5, -28, 2], [9, -19, 2.4]]) ell(x, y, r, r, GOLD[13]);
      curve([[-11, -20], [1, -34]], BLUE[16]);
    });
    part(() => cap(-16, -13.5, 16, -13.5, 2.6, 2.6, (u, v, x, y) => tone(GOLD, 0.72 - (v + 13.5) * 0.14, x, y)), GOLD[0]);
    part(() => ell(5, -39, 4.6, 4.6, orb(5, -39, 5.4, 5.4, RED, 0.34, 0.74)), E);
    dot(3, -42, WHITE, 2);
    // 顔
    const ink = rgb("241028");
    for (const s of [-1, 1]) {
      part(() => poly([[s * 8, -11], [s * 11, -4], [s * 8, 3], [s * 5, -4]], BLUE[10]), 0);
      if (happy) curve(spline([[s * 8 - 3.6, -3], [s * 8, -6], [s * 8 + 3.6, -3]], false), ink, 2);
      else {
        part(() => ell(s * 8, -4, 2.8, 3.8, ink), WHITE);
        dot(s * 8 - 2, -7, WHITE, 2);
      }
      curve(spline([[s * 8 - 4, -10], [s * 8, -12], [s * 8 + 4, -10]], false), HAIR[3]);
      part(() => ell(s * 14, 4, 4.6, 3, (u, v, x, y) => (x + y) % 2 ? RED[13] : RED[15]), 0);
    }
    part(() => poly(spline([[-12, 6], [-5, 8], [0, 7], [5, 8], [12, 6], [8, 14], [0, 17], [-8, 14]], true, 4), RED[3]), rgb("b01c30"));
    deco(() => {
      line(-8, 9, 8, 9, WHITE, 2);
      ell(0, 14, 5, 2.6, RED[13]);
    });
    part(() => ell(0, 2, 4.8, 4.4, orb(0, 2, 5.8, 5.4, RED, 0.36, 0.74)), E);
    dot(-3, -1, WHITE, 2);
  }

  function collar() {
    const E2 = rgb("10103c");
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 7;
      part(() => poly(spline([[x - 3, -2], [x + 3, -2], [x + 5 + (i - 3), 7], [x + (i - 3) * 1.4, 10 - Math.abs(i - 3)], [x - 5 + (i - 3), 7]], true, 4), (u, v, px, py) =>
        tone(i % 2 ? GOLD : PAPER_OR_BLUE(i), 0.86 - v * 0.04 - (u - x) * 0.02, px, py)), E2);
    }
    part(() => cap(-19, -1, 19, -1, 3, 3, (u, v, x, y) => tone(RED, 0.72 - v * 0.1 - u * 0.006, x, y)), E);
    part(() => ell(0, 2, 3.6, 3.6, orb(0, 2, 4.4, 4.4, GOLD, 0.3, 0.75)), GOLD[0]);
  }
  function PAPER_OR_BLUE(i) { return i % 4 === 0 ? BLUE : STEEL; }

  function hand(s, wave) {
    const x = s * 31, y = 18 - wave;
    part(() => path([[s * 12, 4], [s * 23, 16 - wave * 0.3], [x - s * 2, y]], 3.2, (u, v, px, py) => tone(BLUE, 0.6 - (v - 8) * 0.012, px, py)), rgb("040c30"));
    part(() => {
      ell(x, y - 2, 5, 5.2, orb(x, y - 2, 6.4, 6.6, STEEL, 0.6, 0.45));
      for (let i = -1; i <= 1; i++) cap(x + i * 3, y - 4, x + i * 4.4 + s * 1, y - 9 + Math.abs(i), 1.6, 1.6, STEEL[13]);
    }, rgb("242c54"));
  }

  function scene(t) {
    const a = t / 16 * TAU;
    const up = Math.round(6 * Math.sin(a));
    const hx = 82 + Math.round(6 * Math.sin(t / 48 * TAU * 2));
    const hy = 52 - up;
    const lean = 0.13 * Math.sin(t / 24 * TAU);
    const wave = Math.round(4 * Math.sin(a - 1));
    stamp("lid0", () => lid(0));
    stamp("open", opening);
    spring(hx, hy + 28);
    stamp("box", box);
    crank(t / 24 * TAU);
    tf({ x: hx, y: hy + 19, r: lean * 0.5, sx: 0.84, sy: 0.84 }, () => {
      hand(-1, wave);
      hand(1, -wave);
      collar();
    });
    tf({ x: hx, y: hy, r: lean, sx: 0.92, sy: 0.92 }, () => head(up > 3));
    outline();
    const C = rgb("ffe45c"), W = rgb("704000");
    twinkle(t, 3, 135, 36, 10, C, W);
    twinkle(t, 19, 30, 34, 8, rgb("8ce0ff"), rgb("103880"));
    twinkle(t, 35, 143, 72, 7, rgb("ff9cc0"), rgb("801840"));
    part(() => {
      for (let i = 0; i < 6; i++) {
        const p = mod(t + i * 8, 48) / 48;
        const s = i % 2 ? 1 : -1;
        const x = 82 + s * (32 + p * 30 + (i % 3) * 4), y = 92 - 100 * p * (1 - p) - (i % 3) * 8 + p * 20;
        if (t % 6 < 3) line(x, y, x + 3, y + 2, [RED, GOLD, BLUE][i % 3][12], 2);
        else line(x + 2, y, x, y + 3, [RED, GOLD, BLUE][i % 3][12], 2);
      }
    }, rgb("34143c"));
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), T);
    let snap = memo[t];
    if (!snap) {
      fb.fill(0);
      tgt = fb; clip = false; m = [1, 0, 0, 1, 0, 0];
      scene(t);
      snap = memo[t] = fb.slice();
    }
    screen.set(snap);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_spring_clown_hi;
},
function(){
const play_board_pawn_set_hi = (() => {
  // ゲームコマ四色　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), lay = new Uint32Array(N * N);
  const memo = [], baked = {};
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let tgt = fb, clip = false, m = [1, 0, 0, 1, 0, 0];
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の並びを3倍に補間した階調表
  function ramp(s) {
    const c = s.split(" ").map(h => parseInt(h, 16)), list = [];
    for (let i = 0; i < c.length; i++) {
      const n = i < c.length - 1 ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const f = k / 3, d = c[Math.min(i + 1, c.length - 1)];
        const ch = sh => Math.round(((c[i] >> sh) & 255) * (1 - f) + ((d >> sh) & 255) * f);
        list.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    return Uint32Array.from(list);
  }
  const INK = rgb("241428"), WHITE = rgb("ffffff");

  function tone(R, l, x, y) {
    const k = Math.floor(l * (R.length - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return R[k < 0 ? 0 : k >= R.length ? R.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const LAT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) LAT[i] = hash(i & 63, i >> 6);
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const p = xi & 63, q = (p + 1) & 63, r = (yi & 63) << 6, s = ((yi + 1) & 63) << 6;
    const a = LAT[r | p], b = LAT[r | q], c = LAT[s | p], d = LAT[s | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  // 左上の光に対する球面の明るさ
  function lamb(p, q) {
    let d = p * p + q * q;
    if (d > 1) { const s = 1 / Math.sqrt(d); p *= s; q *= s; d = 1; }
    return Math.max(0, -0.46 * p - 0.58 * q + 0.67 * Math.sqrt(1 - d));
  }
  function orb(cx, cy, rx, ry, R, base = 0.14, gain = 0.82) {
    return (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry;
      let l = base + gain * lamb(p, q);
      if (p * p + q * q > 0.66 && p + q > 0.5) l += 0.13;
      return tone(R, l, x, y);
    };
  }

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    const i = y * N + x;
    if (clip && !tgt[i]) return;
    tgt[i] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  // 座標変換（回転・拡大の中心は px,py）
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, hit, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    const sx = a * cx + c * cy + e, sy = b * cx + d * cy + f;
    const ex = Math.abs(a) * hw + Math.abs(c) * hh, ey = Math.abs(b) * hw + Math.abs(d) * hh;
    const i0 = Math.max(3, Math.floor(sx - ex)), i1 = Math.min(N - 4, Math.ceil(sx + ex));
    const j0 = Math.max(3, Math.floor(sy - ey)), j1 = Math.min(N - 4, Math.ceil(sy + ey));
    const det = a * d - b * c, flat = typeof col === "number";
    const ua = d / det, uc = -c / det, va = -b / det, vc = a / det;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const dx = i - e, dy = j - f, u = ua * dx + uc * dy, v = va * dx + vc * dy;
        if (hit(u, v)) put(i, j, flat ? col : col(u, v, i, j));
      }
    }
  }
  function ell(cx, cy, rx, ry, col, rot = 0) {
    const cs = Math.cos(rot), sn = Math.sin(rot), r = Math.max(rx, ry) + 1, ax = rx + 0.3, ay = ry + 0.3;
    raster(cx - r, cy - r, cx + r, cy + r, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / ax, q = ((v - cy) * cs - (u - cx) * sn) / ay;
      return p * p + q * q <= 1;
    }, col);
  }
  function inPoly(pts, u, v) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, col) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => inPoly(pts, u, v + 0.013), col);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let s = ((u - x0) * dx + (v - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = u - x0 - s * dx, ey = v - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, col);
  }
  function path(pts, r, col, r2 = r) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (r2 - r) * i / n, r + (r2 - r) * (i + 1) / n, col);
    }
  }
  // なめらかな曲線の通過点列
  function spline(p, closed, n = 6) {
    const out = [], L = p.length;
    const at = i => closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[L - 1]);
    return out;
  }
  function at(x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function line(x0, y0, x1, y1, col, w = 1) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + j, y + k, col);
    }
  }
  function curve(pts, col, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, w);
  }
  function dot(x, y, col, s = 1) {
    const p = at(x, y), px = Math.round(p[0]), py = Math.round(p[1]);
    for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) put(px + j, py + k, col);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(fn, edge = INK) {
    const prev = tgt;
    tgt = lay; lx0 = N; ly0 = N; lx1 = 0; ly1 = 0;
    fn();
    tgt = prev;
    if (lx1 < lx0) return;
    const x0 = lx0, y0 = ly0, x1 = lx1, y1 = ly1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) prev[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) prev[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // すでに塗った所の上にだけ描く
  function deco(fn) { const keep = clip; clip = true; fn(); clip = keep; }
  function outline(col = INK) {
    lay.set(fb);
    for (let i = N; i < N * N - N; i++) {
      if (!lay[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) fb[i] = col;
    }
    lay.fill(0);
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, fn, ox = 0, oy = 0) {
    let s = baked[key];
    if (!s) {
      const buf = new Uint32Array(N * N), keep = tgt, km = m, kc = clip;
      tgt = buf; m = [1, 0, 0, 1, 0, 0]; clip = false;
      fn();
      tgt = keep; m = km; clip = kc;
      s = baked[key] = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) s.push(i % N, (i / N) | 0, buf[i]);
    }
    for (let k = 0; k < s.length; k += 3) put(s[k] + ox, s[k + 1] + oy, s[k + 2]);
  }
  function gleam(pos, width, slope) {
    for (let y = 3; y < N - 3; y++) {
      const x0 = Math.round(pos - y * slope);
      for (let x = Math.max(3, x0); x < Math.min(N - 3, x0 + width); x++) {
        const c = fb[y * N + x];
        if (!c || c === INK) continue;
        const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        if (r + g + b < 90) continue;
        const pale = r > 224 && g > 212 && b > 224;
        const mix = (v, to) => Math.round(v + (to - v) * (pale ? 0.75 : 0.34));
        fb[y * N + x] = (0xff000000 | (mix(b, 255) << 16) | (mix(g, pale ? 214 : 255) << 8) | mix(r, pale ? 196 : 255)) >>> 0;
      }
    }
  }
  function spark(x, y, r, tip, edge = INK) {
    if (r < 1) return;
    const keep = m;
    m = [1, 0, 0, 1, 0, 0];
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.55 ? tip : WHITE;
        put(x + k, y, c);
        put(x, y + k, c);
      }
      const h = Math.floor(r / 2.5);
      for (let a = -h; a <= h; a++) for (let b = -h; b <= h; b++) if (Math.abs(a) + Math.abs(b) <= h) put(x + a, y + b, WHITE);
    }, edge);
    m = keep;
  }
  function twinkle(t, when, x, y, max, tip, edge = INK) {
    const k = mod(t - when, T);
    if (k < 10) spark(x, y, Math.round(max * [0.25, 0.45, 0.65, 0.85, 1, 0.9, 0.75, 0.55, 0.35, 0.2][k]), tip, edge);
  }

  const COLORS = [
    ramp("3c0410 6c0818 a41222 d8242e fc4c46 ff9084 ffe0da"),
    ramp("04104c 0a2080 1038b4 1c5ce0 3c8cfc 84c0ff dceeff"),
    ramp("5c3000 8c5400 c48200 f0ae00 ffd218 ffee70 fffcd4"),
    ramp("022c18 065028 0a7a34 16a844 34d05c 86ee92 deffe0")
  ];
  // 胴のくびれ（高さ0が底）
  const PROF = [[9, 14.6], [13, 11.6], [19, 8.8], [27, 6.8], [35, 6], [42, 6.4]];

  function waist(h) {
    for (let i = 1; i < PROF.length; i++) {
      const a = PROF[i - 1], b = PROF[i];
      if (h <= b[0]) return a[1] + (b[1] - a[1]) * Math.max(0, h - a[0]) / (b[0] - a[0]);
    }
    return 6.4;
  }
  const lathe = (R, cx, w, base) => (u, v, x, y) => {
    const n = (u - cx) / w;
    let l = base - 0.34 * n - 0.24 * n * n;
    if (n < -0.3 && n > -0.6) l += 0.26;
    if (n > 0.76) l += 0.15;
    return tone(R, l, x, y);
  };

  function pawn(cx, by, R, shine) {
    const E = R[1];
    // 台座
    part(() => raster(cx - 17, by - 12, cx + 17, by + 8, (u, v) => {
      const p = (u - cx) / 16.4;
      return Math.abs(p) <= 1 && v >= by - 6 && v <= by - 1 + 6 * Math.sqrt(1 - p * p);
    }, lathe(R, cx, 16.4, 0.56)), E);
    part(() => ell(cx, by - 6, 16.4, 6, (u, v, x, y) => tone(R, 0.74 - (u - cx) * 0.016 - (v - by + 6) * 0.02, x, y)), E);
    curve(spline([[cx - 14, by - 6], [cx - 9, by - 10], [cx - 2, by - 11]], false), R[16]);
    // 胴
    part(() => raster(cx - 16, by - 45, cx + 16, by - 7, (u, v) => {
      const h = by - v;
      return h >= 8 && h <= 43 && Math.abs(u - cx) <= waist(h);
    }, (u, v, x, y) => {
      const h = by - v, w = waist(h);
      const n = (u - cx) / w;
      let l = 0.6 - 0.34 * n - 0.24 * n * n + (h - 25) * 0.004;
      if (n < -0.3 && n > -0.62) l += 0.26;
      if (n > 0.74) l += 0.16;
      if (h < 12) l -= 0.14;
      return tone(R, l, x, y);
    }), E);
    // 首の輪
    part(() => ell(cx, by - 43, 12.6, 4.8, (u, v, x, y) => tone(R, 0.62 - (u - cx) * 0.024 - (v - by + 43) * 0.07, x, y)), E);
    curve(spline([[cx - 9, by - 45], [cx - 4, by - 47], [cx + 2, by - 47]], false), R[17]);
    // 丸い頭
    const hy = by - 59;
    part(() => ell(cx, hy, 14.6, 14.6, (u, v, x, y) => {
      const p = (u - cx) / 14.6, q = (v - hy) / 14.6;
      let l = 0.16 + 0.76 * lamb(p * 0.94, q * 0.94);
      if (p * p + q * q > 0.62 && p + q > 0.45 && p * p + q * q < 0.9) l += 0.2;
      return tone(R, l, x, y);
    }), E);
    ell(cx - 5.4, hy - 6, 4, 3, R[17], -0.7);
    ell(cx - 6, hy - 6.6, 2.4, 1.8, WHITE, -0.7);
    dot(cx + 0, hy - 10, WHITE, 2);
    dot(cx - 10, hy - 1, R[16], 2);
    deco(() => {
      const s = shine - cx;
      if (s > -16 && s < 16) {
        for (let y = by - 74; y < by + 6; y++) {
          const x = Math.round(cx + s - (y - by + 40) * 0.25);
          if (hash(y, 3) > 0.45 && Math.abs(x - cx) < 6) dot(x, y, R[18]);
        }
      }
    });
  }

  function scene(t) {
    const xs = [32, 65.5, 98.5, 131], bys = [137, 125, 137, 125];
    const order = [1, 3, 0, 2];
    order.forEach(i => {
      const k = mod(t - i * 12, 48);
      const h = k < 12 ? Math.round(30 * Math.sin(k / 12 * Math.PI)) : 0;
      const sq = k === 12 ? 1 : k === 13 ? 0.55 : k === 47 ? 0.6 : k === 14 ? 0.2 : 0;
      tf({ y: -h, px: xs[i], py: bys[i] + 5, sx: 1 + 0.1 * sq, sy: 1 - 0.13 * sq }, () => pawn(xs[i], bys[i], COLORS[i], mod(t * 9, 216) - 20));
    });
    outline();
    part(() => {
      for (let i = 0; i < 4; i++) {
        const k = mod(t - i * 12, 48) - 12;
        if (k < 0 || k >= 5) continue;
        for (const s of [-1, 1]) ell(xs[i] + s * (13 + k * 1.6), bys[i] + 8 - k * 0.6, 3 - k * 0.5, 2.2 - k * 0.35, rgb("f4f0ff"));
      }
    }, rgb("6c64a0"));
    part(() => {
      for (let i = 0; i < 4; i++) {
        const k = mod(t - i * 12, 48);
        if (k < 3 || k > 8) continue;
        const h = Math.round(30 * Math.sin(k / 12 * Math.PI));
        for (const dx of [-8, 0, 8]) line(xs[i] + dx, bys[i] + 8 - h * 0.4, xs[i] + dx, bys[i] + 10, rgb("c8e8ff"), 2);
      }
    }, rgb("4078c0"));
    const C = rgb("ffe45c"), W = rgb("704000");
    twinkle(t, 8, 32, 32, 9, C, W);
    twinkle(t, 20, 65, 22, 8, C, W);
    twinkle(t, 32, 98, 32, 9, C, W);
    twinkle(t, 44, 131, 22, 8, C, W);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), T);
    let snap = memo[t];
    if (!snap) {
      fb.fill(0);
      tgt = fb; clip = false; m = [1, 0, 0, 1, 0, 0];
      scene(t);
      snap = memo[t] = fb.slice();
    }
    screen.set(snap);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_board_pawn_set_hi;
},
function(){
const play_card_spade_ace_hi = (() => {
  // スペードのカード　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), lay = new Uint32Array(N * N);
  const memo = [], baked = {};
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let tgt = fb, clip = false, m = [1, 0, 0, 1, 0, 0];
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の並びを3倍に補間した階調表
  function ramp(s) {
    const c = s.split(" ").map(h => parseInt(h, 16)), list = [];
    for (let i = 0; i < c.length; i++) {
      const n = i < c.length - 1 ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const f = k / 3, d = c[Math.min(i + 1, c.length - 1)];
        const ch = sh => Math.round(((c[i] >> sh) & 255) * (1 - f) + ((d >> sh) & 255) * f);
        list.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    return Uint32Array.from(list);
  }
  const INK = rgb("241428"), WHITE = rgb("ffffff");

  function tone(R, l, x, y) {
    const k = Math.floor(l * (R.length - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return R[k < 0 ? 0 : k >= R.length ? R.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const LAT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) LAT[i] = hash(i & 63, i >> 6);
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const p = xi & 63, q = (p + 1) & 63, r = (yi & 63) << 6, s = ((yi + 1) & 63) << 6;
    const a = LAT[r | p], b = LAT[r | q], c = LAT[s | p], d = LAT[s | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  // 左上の光に対する球面の明るさ
  function lamb(p, q) {
    let d = p * p + q * q;
    if (d > 1) { const s = 1 / Math.sqrt(d); p *= s; q *= s; d = 1; }
    return Math.max(0, -0.46 * p - 0.58 * q + 0.67 * Math.sqrt(1 - d));
  }
  function orb(cx, cy, rx, ry, R, base = 0.14, gain = 0.82) {
    return (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry;
      let l = base + gain * lamb(p, q);
      if (p * p + q * q > 0.66 && p + q > 0.5) l += 0.13;
      return tone(R, l, x, y);
    };
  }

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    const i = y * N + x;
    if (clip && !tgt[i]) return;
    tgt[i] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  // 座標変換（回転・拡大の中心は px,py）
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, hit, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    const sx = a * cx + c * cy + e, sy = b * cx + d * cy + f;
    const ex = Math.abs(a) * hw + Math.abs(c) * hh, ey = Math.abs(b) * hw + Math.abs(d) * hh;
    const i0 = Math.max(3, Math.floor(sx - ex)), i1 = Math.min(N - 4, Math.ceil(sx + ex));
    const j0 = Math.max(3, Math.floor(sy - ey)), j1 = Math.min(N - 4, Math.ceil(sy + ey));
    const det = a * d - b * c, flat = typeof col === "number";
    const ua = d / det, uc = -c / det, va = -b / det, vc = a / det;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const dx = i - e, dy = j - f, u = ua * dx + uc * dy, v = va * dx + vc * dy;
        if (hit(u, v)) put(i, j, flat ? col : col(u, v, i, j));
      }
    }
  }
  function ell(cx, cy, rx, ry, col, rot = 0) {
    const cs = Math.cos(rot), sn = Math.sin(rot), r = Math.max(rx, ry) + 1, ax = rx + 0.3, ay = ry + 0.3;
    raster(cx - r, cy - r, cx + r, cy + r, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / ax, q = ((v - cy) * cs - (u - cx) * sn) / ay;
      return p * p + q * q <= 1;
    }, col);
  }
  function inPoly(pts, u, v) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, col) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => inPoly(pts, u, v + 0.013), col);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let s = ((u - x0) * dx + (v - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = u - x0 - s * dx, ey = v - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, col);
  }
  function path(pts, r, col, r2 = r) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (r2 - r) * i / n, r + (r2 - r) * (i + 1) / n, col);
    }
  }
  // なめらかな曲線の通過点列
  function spline(p, closed, n = 6) {
    const out = [], L = p.length;
    const at = i => closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[L - 1]);
    return out;
  }
  function at(x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function line(x0, y0, x1, y1, col, w = 1) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + j, y + k, col);
    }
  }
  function curve(pts, col, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, w);
  }
  function dot(x, y, col, s = 1) {
    const p = at(x, y), px = Math.round(p[0]), py = Math.round(p[1]);
    for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) put(px + j, py + k, col);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(fn, edge = INK) {
    const prev = tgt;
    tgt = lay; lx0 = N; ly0 = N; lx1 = 0; ly1 = 0;
    fn();
    tgt = prev;
    if (lx1 < lx0) return;
    const x0 = lx0, y0 = ly0, x1 = lx1, y1 = ly1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) prev[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) prev[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // すでに塗った所の上にだけ描く
  function deco(fn) { const keep = clip; clip = true; fn(); clip = keep; }
  function outline(col = INK) {
    lay.set(fb);
    for (let i = N; i < N * N - N; i++) {
      if (!lay[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) fb[i] = col;
    }
    lay.fill(0);
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, fn, ox = 0, oy = 0) {
    let s = baked[key];
    if (!s) {
      const buf = new Uint32Array(N * N), keep = tgt, km = m, kc = clip;
      tgt = buf; m = [1, 0, 0, 1, 0, 0]; clip = false;
      fn();
      tgt = keep; m = km; clip = kc;
      s = baked[key] = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) s.push(i % N, (i / N) | 0, buf[i]);
    }
    for (let k = 0; k < s.length; k += 3) put(s[k] + ox, s[k + 1] + oy, s[k + 2]);
  }
  function gleam(pos, width, slope) {
    for (let y = 3; y < N - 3; y++) {
      const x0 = Math.round(pos - y * slope);
      for (let x = Math.max(3, x0); x < Math.min(N - 3, x0 + width); x++) {
        const c = fb[y * N + x];
        if (!c || c === INK) continue;
        const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        if (r + g + b < 90) continue;
        const pale = r > 224 && g > 212 && b > 224;
        const mix = (v, to) => Math.round(v + (to - v) * (pale ? 0.75 : 0.34));
        fb[y * N + x] = (0xff000000 | (mix(b, 255) << 16) | (mix(g, pale ? 214 : 255) << 8) | mix(r, pale ? 196 : 255)) >>> 0;
      }
    }
  }
  function spark(x, y, r, tip, edge = INK) {
    if (r < 1) return;
    const keep = m;
    m = [1, 0, 0, 1, 0, 0];
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.55 ? tip : WHITE;
        put(x + k, y, c);
        put(x, y + k, c);
      }
      const h = Math.floor(r / 2.5);
      for (let a = -h; a <= h; a++) for (let b = -h; b <= h; b++) if (Math.abs(a) + Math.abs(b) <= h) put(x + a, y + b, WHITE);
    }, edge);
    m = keep;
  }
  function twinkle(t, when, x, y, max, tip, edge = INK) {
    const k = mod(t - when, T);
    if (k < 10) spark(x, y, Math.round(max * [0.25, 0.45, 0.65, 0.85, 1, 0.9, 0.75, 0.55, 0.35, 0.2][k]), tip, edge);
  }

  const CARD = ramp("8c8cb8 b0b0d4 d0d2ea e8eaf8 f8f8fe ffffff");
  const INKR = ramp("07040f 110a22 1e1438 302354 4a3a78 7462a4 a898d0");
  const GOLD = ramp("6c4000 a46c08 d49c18 f8c830 ffe468 fff8c4");
  const BLU = ramp("14205c 1c3490 2c54c0 4c84e4 8cbcfc");
  const E = rgb("1c1440");
  // 中心を原点にしたスペードの輪郭
  const SHAPE = [[0, -33], [7, -24], [18, -15], [26, -5], [29, 4], [27, 13], [20, 19], [12, 19], [6, 15], [3, 12],
    [4, 21], [7, 27], [13, 32], [-13, 32], [-7, 27], [-4, 21], [-3, 12], [-6, 15], [-12, 19], [-20, 19], [-27, 13],
    [-29, 4], [-26, -5], [-18, -15], [-7, -24]];

  function scaled(cx, cy, k) { return SHAPE.map(p => [cx + p[0] * k, cy + p[1] * k]); }

  function slab(x0, y0, x1, y1, r) {
    return (u, v) => {
      if (u < x0 || u > x1 || v < y0 || v > y1) return false;
      const dx = Math.max(x0 + r - u, 0, u - x1 + r), dy = Math.max(y0 + r - v, 0, v - y1 + r);
      return dx * dx + dy * dy <= r * r;
    };
  }

  function card() {
    part(() => raster(-42, -60, 48, 66, slab(-41, -59, 47, 65, 9), (u, v, x, y) =>
      tone(CARD, 0.3 - v * 0.0016, x, y)), E);
    part(() => raster(-45, -63, 45, 63, slab(-44, -62, 44, 62, 9), (u, v, x, y) => {
      let l = 0.9 - (u + v) * 0.0017 + (noise(u * 0.6, v * 0.6) - 0.5) * 0.06;
      return tone(CARD, l, x, y);
    }), E);
    deco(() => {
      // 二重の飾り枠
      const frame = slab(-38, -56, 38, 56, 6), inner = slab(-36.4, -54.4, 36.4, 54.4, 4.6);
      raster(-39, -57, 39, 57, (u, v) => frame(u, v) && !inner(u, v), (u, v, x, y) => tone(GOLD, 0.62 - (u + v) * 0.004, x, y));
      for (const [sx, sy] of [[1, -1], [-1, 1]]) {
        curve(spline([[sx * 33, sy * 33], [sx * 33, sy * 50], [sx * 17, sy * 50]], false, 2), GOLD[8]);
        ell(sx * 33, sy * 30, 1.6, 1.6, GOLD[7]);
        ell(sx * 14, sy * 50, 1.6, 1.6, GOLD[7]);
      }
    });
    // 四隅の小さなマーク（文字なし）
    for (const [x, y, k] of [[-28, -44, 0.3], [28, 44, -0.3]]) {
      part(() => poly(scaled(x, y, k), INKR[4]), INKR[1]);
      dot(x - 4, y, INKR[14], 2);
    }
  }

  function emblem() {
    // 周囲の装飾
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24;
      const x = Math.cos(a) * 33, y = Math.sin(a) * 42;
      if (i % 3 === 0) {
        part(() => poly([[x, y - 3], [x + 2.2, y], [x, y + 3], [x - 2.2, y]], GOLD[10]), GOLD[2]);
      } else dot(x - 0.5, y - 0.5, BLU[i % 2 ? 9 : 6], 2);
    }
    part(() => poly(scaled(0, -1, 1.02), GOLD[9]), 0);
    part(() => poly(scaled(0, -1, 0.93), (u, v, x, y) => {
      let l = 0.34 - (u + v) * 0.006;
      const lobe = Math.hypot((u + 10) / 19, (v + 4) / 19);
      if (lobe < 1) l += (1 - lobe) * 0.34;
      if (u + v > 24) l += 0.14;
      return tone(INKR, l, x, y);
    }), INKR[0]);
    curve(spline([[-2, -26], [-14, -13], [-22, -2], [-22, 8]], false), INKR[15], 2);
    curve(spline([[-18, 13], [-13, 14]], false), INKR[14], 2);
    curve(spline([[5, -19], [17, -8], [23, 3], [21, 12]], false), INKR[9]);
    ell(-18, -1, 2.4, 3.6, WHITE, 0.6);
    dot(-11, -13, WHITE, 2);
    // 内側の小さな模様
    part(() => poly(scaled(0, 1, 0.27), (u, v, x, y) => tone(GOLD, 0.82 - (u + v) * 0.035, x, y)), INKR[1]);
  }

  function scene(t) {
    const a = t / 48 * TAU, s = Math.sin(a);
    const bob = Math.round(3 * Math.sin(a * 2));
    const lean = Math.round(4 * s), q = lean / 4;
    stamp("c" + lean, () => tf({ x: 81, y: 82, r: q * 0.11, sx: 1.01 - 0.09 * q * q, sy: 1.01 }, () => { card(); emblem(); }), 0, bob);
    const sweep = mod(t, 24) * 11 - 10;
    gleam(sweep, 10, 0.55);
    gleam(sweep + 15, 3, 0.55);
    outline();
    const C = rgb("8cb8ff"), W = rgb("1c2870");
    twinkle(t, 2, 135, 33, 10, C, W);
    twinkle(t, 15, 25, 56, 8, C, W);
    twinkle(t, 27, 137, 112, 8, rgb("ffe45c"), rgb("704000"));
    twinkle(t, 38, 29, 132, 9, rgb("ffe45c"), rgb("704000"));
    twinkle(t, 21, 63, 68, 6, C, W);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), T);
    let snap = memo[t];
    if (!snap) {
      fb.fill(0);
      tgt = fb; clip = false; m = [1, 0, 0, 1, 0, 0];
      scene(t);
      snap = memo[t] = fb.slice();
    }
    screen.set(snap);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_card_spade_ace_hi;
},
function(){
const play_card_heart_ace_hi = (() => {
  // ハートのカード　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), lay = new Uint32Array(N * N);
  const memo = [], baked = {};
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let tgt = fb, clip = false, m = [1, 0, 0, 1, 0, 0];
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の並びを3倍に補間した階調表
  function ramp(s) {
    const c = s.split(" ").map(h => parseInt(h, 16)), list = [];
    for (let i = 0; i < c.length; i++) {
      const n = i < c.length - 1 ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const f = k / 3, d = c[Math.min(i + 1, c.length - 1)];
        const ch = sh => Math.round(((c[i] >> sh) & 255) * (1 - f) + ((d >> sh) & 255) * f);
        list.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    return Uint32Array.from(list);
  }
  const INK = rgb("241428"), WHITE = rgb("ffffff");

  function tone(R, l, x, y) {
    const k = Math.floor(l * (R.length - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return R[k < 0 ? 0 : k >= R.length ? R.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const LAT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) LAT[i] = hash(i & 63, i >> 6);
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const p = xi & 63, q = (p + 1) & 63, r = (yi & 63) << 6, s = ((yi + 1) & 63) << 6;
    const a = LAT[r | p], b = LAT[r | q], c = LAT[s | p], d = LAT[s | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  // 左上の光に対する球面の明るさ
  function lamb(p, q) {
    let d = p * p + q * q;
    if (d > 1) { const s = 1 / Math.sqrt(d); p *= s; q *= s; d = 1; }
    return Math.max(0, -0.46 * p - 0.58 * q + 0.67 * Math.sqrt(1 - d));
  }
  function orb(cx, cy, rx, ry, R, base = 0.14, gain = 0.82) {
    return (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry;
      let l = base + gain * lamb(p, q);
      if (p * p + q * q > 0.66 && p + q > 0.5) l += 0.13;
      return tone(R, l, x, y);
    };
  }

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    const i = y * N + x;
    if (clip && !tgt[i]) return;
    tgt[i] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  // 座標変換（回転・拡大の中心は px,py）
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, hit, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    const sx = a * cx + c * cy + e, sy = b * cx + d * cy + f;
    const ex = Math.abs(a) * hw + Math.abs(c) * hh, ey = Math.abs(b) * hw + Math.abs(d) * hh;
    const i0 = Math.max(3, Math.floor(sx - ex)), i1 = Math.min(N - 4, Math.ceil(sx + ex));
    const j0 = Math.max(3, Math.floor(sy - ey)), j1 = Math.min(N - 4, Math.ceil(sy + ey));
    const det = a * d - b * c, flat = typeof col === "number";
    const ua = d / det, uc = -c / det, va = -b / det, vc = a / det;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const dx = i - e, dy = j - f, u = ua * dx + uc * dy, v = va * dx + vc * dy;
        if (hit(u, v)) put(i, j, flat ? col : col(u, v, i, j));
      }
    }
  }
  function ell(cx, cy, rx, ry, col, rot = 0) {
    const cs = Math.cos(rot), sn = Math.sin(rot), r = Math.max(rx, ry) + 1, ax = rx + 0.3, ay = ry + 0.3;
    raster(cx - r, cy - r, cx + r, cy + r, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / ax, q = ((v - cy) * cs - (u - cx) * sn) / ay;
      return p * p + q * q <= 1;
    }, col);
  }
  function inPoly(pts, u, v) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, col) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => inPoly(pts, u, v + 0.013), col);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let s = ((u - x0) * dx + (v - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = u - x0 - s * dx, ey = v - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, col);
  }
  function path(pts, r, col, r2 = r) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (r2 - r) * i / n, r + (r2 - r) * (i + 1) / n, col);
    }
  }
  // なめらかな曲線の通過点列
  function spline(p, closed, n = 6) {
    const out = [], L = p.length;
    const at = i => closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[L - 1]);
    return out;
  }
  function at(x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function line(x0, y0, x1, y1, col, w = 1) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + j, y + k, col);
    }
  }
  function curve(pts, col, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, w);
  }
  function dot(x, y, col, s = 1) {
    const p = at(x, y), px = Math.round(p[0]), py = Math.round(p[1]);
    for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) put(px + j, py + k, col);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(fn, edge = INK) {
    const prev = tgt;
    tgt = lay; lx0 = N; ly0 = N; lx1 = 0; ly1 = 0;
    fn();
    tgt = prev;
    if (lx1 < lx0) return;
    const x0 = lx0, y0 = ly0, x1 = lx1, y1 = ly1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) prev[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) prev[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // すでに塗った所の上にだけ描く
  function deco(fn) { const keep = clip; clip = true; fn(); clip = keep; }
  function outline(col = INK) {
    lay.set(fb);
    for (let i = N; i < N * N - N; i++) {
      if (!lay[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) fb[i] = col;
    }
    lay.fill(0);
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, fn, ox = 0, oy = 0) {
    let s = baked[key];
    if (!s) {
      const buf = new Uint32Array(N * N), keep = tgt, km = m, kc = clip;
      tgt = buf; m = [1, 0, 0, 1, 0, 0]; clip = false;
      fn();
      tgt = keep; m = km; clip = kc;
      s = baked[key] = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) s.push(i % N, (i / N) | 0, buf[i]);
    }
    for (let k = 0; k < s.length; k += 3) put(s[k] + ox, s[k + 1] + oy, s[k + 2]);
  }
  function gleam(pos, width, slope) {
    for (let y = 3; y < N - 3; y++) {
      const x0 = Math.round(pos - y * slope);
      for (let x = Math.max(3, x0); x < Math.min(N - 3, x0 + width); x++) {
        const c = fb[y * N + x];
        if (!c || c === INK) continue;
        const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        if (r + g + b < 90) continue;
        const pale = r > 224 && g > 212 && b > 224;
        const mix = (v, to) => Math.round(v + (to - v) * (pale ? 0.75 : 0.34));
        fb[y * N + x] = (0xff000000 | (mix(b, 255) << 16) | (mix(g, pale ? 214 : 255) << 8) | mix(r, pale ? 196 : 255)) >>> 0;
      }
    }
  }
  function spark(x, y, r, tip, edge = INK) {
    if (r < 1) return;
    const keep = m;
    m = [1, 0, 0, 1, 0, 0];
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.55 ? tip : WHITE;
        put(x + k, y, c);
        put(x, y + k, c);
      }
      const h = Math.floor(r / 2.5);
      for (let a = -h; a <= h; a++) for (let b = -h; b <= h; b++) if (Math.abs(a) + Math.abs(b) <= h) put(x + a, y + b, WHITE);
    }, edge);
    m = keep;
  }
  function twinkle(t, when, x, y, max, tip, edge = INK) {
    const k = mod(t - when, T);
    if (k < 10) spark(x, y, Math.round(max * [0.25, 0.45, 0.65, 0.85, 1, 0.9, 0.75, 0.55, 0.35, 0.2][k]), tip, edge);
  }

  const CARD = ramp("9c8cac c0b0cc dcd2e8 efe8f6 fbf6fe ffffff");
  const HRT = ramp("4c0214 80061e b80c28 e41c34 ff4450 ff7c7c ffc4bc");
  const GOLD = ramp("6c4000 a46c08 d49c18 f8c830 ffe468 fff8c4");
  const PALE = ramp("f4c4d4 fadae4 fff0f4");
  const E = rgb("3c1030");

  function heart(cx, cy, k) {
    const pts = [];
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * TAU, s = Math.sin(a);
      pts.push([cx + 16 * s * s * s * k, cy - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * k]);
    }
    return pts;
  }
  function slab(x0, y0, x1, y1, r) {
    return (u, v) => {
      if (u < x0 || u > x1 || v < y0 || v > y1) return false;
      const dx = Math.max(x0 + r - u, 0, u - x1 + r), dy = Math.max(y0 + r - v, 0, v - y1 + r);
      return dx * dx + dy * dy <= r * r;
    };
  }

  function card() {
    part(() => raster(-41, -59, 48, 66, slab(-40, -58, 47, 65, 9), (u, v, x, y) => tone(HRT, 0.42 - v * 0.002, x, y)), E);
    part(() => raster(-45, -63, 45, 63, slab(-44, -62, 44, 62, 9), (u, v, x, y) => {
      let l = 0.92 - (u + v) * 0.0016 + (noise(u * 0.6, v * 0.6) - 0.5) * 0.05;
      return tone(CARD, l, x, y);
    }), E);
    deco(() => {
      const frame = slab(-38, -56, 38, 56, 6), inner = slab(-36, -54, 36, 54, 4.4), lattice = slab(-33, -51, 33, 51, 3);
      // 淡い菱格子の地模様
      raster(-34, -52, 34, 52, (u, v) => lattice(u, v) && (mod(u + v, 11) < 1 || mod(u - v, 11) < 1), (u, v, x, y) =>
        tone(PALE, 0.4 - (u + v) * 0.004, x, y));
      raster(-39, -57, 39, 57, (u, v) => frame(u, v) && !inner(u, v), (u, v, x, y) => tone(HRT, 0.52 - (u + v) * 0.003, x, y));
      raster(-34, -52, 34, 52, (u, v) => lattice(u, v) && !slab(-32, -50, 32, 50, 2.4)(u, v), GOLD[9]);
    });
    for (const [x, y, k] of [[-27, -43, 0.52], [27, 43, -0.52]]) {
      part(() => ell(x, y, 10.4, 10.4, CARD[15]), 0);
      part(() => poly(heart(x, y, k), (u, v, i, j) => tone(HRT, 0.62 - (u - x + v - y) * 0.035, i, j)), HRT[1]);
      dot(x - 4, y - 4, WHITE, 2);
    }
  }

  function centre(k) {
    part(() => ell(0, 2, 30, 34, (u, v, x, y) => tone(CARD, 0.97, x, y)), 0);
    // 後光の点
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16;
      const x = Math.cos(a) * 30, y = 1 + Math.sin(a) * 37;
      if (i % 4 === 2) {
        part(() => poly([[x, y - 3], [x + 2.2, y], [x, y + 3], [x - 2.2, y]], GOLD[10]), GOLD[2]);
      } else dot(x - 0.5, y - 0.5, HRT[i % 2 ? 12 : 9], 2);
    }
    part(() => poly(heart(0, -1, 1.72 * k), GOLD[9]), 0);
    part(() => poly(heart(0, -1.2, 1.57 * k), (u, v, x, y) => {
      const p = u / (27 * k), q = (v + 1) / (27 * k);
      let l = 0.55 - (p + q) * 0.3;
      const lobe = Math.hypot(u + 11 * k, v + 10 * k) / (20 * k);
      if (lobe < 1) l += (1 - lobe) * 0.3;
      if (p * 0.7 + q > 0.6) l += 0.12;
      return tone(HRT, l, x, y);
    }), HRT[0]);
    curve(spline([[-21 * k, -2 * k], [-22 * k, -12 * k], [-16 * k, -19 * k], [-8 * k, -19 * k]], false), HRT[17], 3);
    ell(-15 * k, -11 * k, 3.4 * k, 5.2 * k, WHITE, 0.72);
    ell(-18.5 * k, -1 * k, 1.6, 1.8, WHITE);
    curve(spline([[23 * k, -6 * k], [19 * k, 5 * k], [9 * k, 16 * k]], false), HRT[14], 2);
    dot(8 * k, -17 * k, HRT[16], 2);
  }

  function scene(t) {
    const k = t % 24;
    const h = k < 16 ? Math.round(8 * Math.sin(k / 16 * Math.PI)) : 0;
    const sq = k === 16 ? 1 : k === 17 ? 0.6 : k === 15 || k === 18 ? 0.25 : 0;
    const beat = [1, 1.07, 1.13, 1.06, 1, 1.05, 1.02][mod(t - 16, 24)] || 1;
    const lean = Math.round(3 * Math.sin(t / 48 * TAU));
    const pose = fn => () => tf({ x: 82, y: 84, r: 0.025 * lean }, () => tf({ py: 62, sx: 1.01 + 0.05 * sq, sy: 1.01 - 0.06 * sq }, fn));
    stamp("c" + lean + "_" + sq, pose(card), 0, -h);
    stamp("h" + lean + "_" + sq + "_" + beat, pose(() => centre(beat)), 0, -h);
    const sweep = mod(t, 24) * 11 - 10;
    gleam(sweep, 10, 0.55);
    gleam(sweep + 15, 3, 0.55);
    outline();
    // 舞い上がる小さなハート
    for (let i = 0; i < 4; i++) {
      const p = mod(t + i * 12, 48) / 48;
      const s = i % 2 ? 1 : -1;
      const x = 82 + s * (57 + Math.sin(p * TAU * 2 + i) * 4), y = 128 - p * 94 - (i > 1 ? 8 : 0);
      const r = 0.2 + 0.24 * Math.sin(p * Math.PI);
      if (p > 0.06 && p < 0.94) {
        part(() => poly(heart(x, y, r), HRT[i > 1 ? 14 : 10]), HRT[1]);
        dot(x - 3 * r * 3, y - 3 * r * 3, WHITE);
      }
    }
    const C = rgb("ff9cb0"), W = rgb("801030");
    twinkle(t, 4, 134, 30, 9, rgb("ffe45c"), rgb("704000"));
    twinkle(t, 18, 26, 60, 8, C, W);
    twinkle(t, 30, 137, 104, 8, C, W);
    twinkle(t, 42, 30, 136, 7, rgb("ffe45c"), rgb("704000"));
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), T);
    let snap = memo[t];
    if (!snap) {
      fb.fill(0);
      tgt = fb; clip = false; m = [1, 0, 0, 1, 0, 0];
      scene(t);
      snap = memo[t] = fb.slice();
    }
    screen.set(snap);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_card_heart_ace_hi;
},
function(){
const play_darts_three_hi = (() => {
  // 三本のダーツ矢　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), lay = new Uint32Array(N * N);
  const memo = [], baked = {};
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let tgt = fb, clip = false, m = [1, 0, 0, 1, 0, 0];
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の並びを3倍に補間した階調表
  function ramp(s) {
    const c = s.split(" ").map(h => parseInt(h, 16)), list = [];
    for (let i = 0; i < c.length; i++) {
      const n = i < c.length - 1 ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const f = k / 3, d = c[Math.min(i + 1, c.length - 1)];
        const ch = sh => Math.round(((c[i] >> sh) & 255) * (1 - f) + ((d >> sh) & 255) * f);
        list.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    return Uint32Array.from(list);
  }
  const INK = rgb("241428"), WHITE = rgb("ffffff");

  function tone(R, l, x, y) {
    const k = Math.floor(l * (R.length - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return R[k < 0 ? 0 : k >= R.length ? R.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const LAT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) LAT[i] = hash(i & 63, i >> 6);
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const p = xi & 63, q = (p + 1) & 63, r = (yi & 63) << 6, s = ((yi + 1) & 63) << 6;
    const a = LAT[r | p], b = LAT[r | q], c = LAT[s | p], d = LAT[s | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  // 左上の光に対する球面の明るさ
  function lamb(p, q) {
    let d = p * p + q * q;
    if (d > 1) { const s = 1 / Math.sqrt(d); p *= s; q *= s; d = 1; }
    return Math.max(0, -0.46 * p - 0.58 * q + 0.67 * Math.sqrt(1 - d));
  }
  function orb(cx, cy, rx, ry, R, base = 0.14, gain = 0.82) {
    return (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry;
      let l = base + gain * lamb(p, q);
      if (p * p + q * q > 0.66 && p + q > 0.5) l += 0.13;
      return tone(R, l, x, y);
    };
  }

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    const i = y * N + x;
    if (clip && !tgt[i]) return;
    tgt[i] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  // 座標変換（回転・拡大の中心は px,py）
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, hit, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    const sx = a * cx + c * cy + e, sy = b * cx + d * cy + f;
    const ex = Math.abs(a) * hw + Math.abs(c) * hh, ey = Math.abs(b) * hw + Math.abs(d) * hh;
    const i0 = Math.max(3, Math.floor(sx - ex)), i1 = Math.min(N - 4, Math.ceil(sx + ex));
    const j0 = Math.max(3, Math.floor(sy - ey)), j1 = Math.min(N - 4, Math.ceil(sy + ey));
    const det = a * d - b * c, flat = typeof col === "number";
    const ua = d / det, uc = -c / det, va = -b / det, vc = a / det;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const dx = i - e, dy = j - f, u = ua * dx + uc * dy, v = va * dx + vc * dy;
        if (hit(u, v)) put(i, j, flat ? col : col(u, v, i, j));
      }
    }
  }
  function ell(cx, cy, rx, ry, col, rot = 0) {
    const cs = Math.cos(rot), sn = Math.sin(rot), r = Math.max(rx, ry) + 1, ax = rx + 0.3, ay = ry + 0.3;
    raster(cx - r, cy - r, cx + r, cy + r, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / ax, q = ((v - cy) * cs - (u - cx) * sn) / ay;
      return p * p + q * q <= 1;
    }, col);
  }
  function inPoly(pts, u, v) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, col) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => inPoly(pts, u, v + 0.013), col);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let s = ((u - x0) * dx + (v - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = u - x0 - s * dx, ey = v - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, col);
  }
  function path(pts, r, col, r2 = r) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (r2 - r) * i / n, r + (r2 - r) * (i + 1) / n, col);
    }
  }
  // なめらかな曲線の通過点列
  function spline(p, closed, n = 6) {
    const out = [], L = p.length;
    const at = i => closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[L - 1]);
    return out;
  }
  function at(x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function line(x0, y0, x1, y1, col, w = 1) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + j, y + k, col);
    }
  }
  function curve(pts, col, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, w);
  }
  function dot(x, y, col, s = 1) {
    const p = at(x, y), px = Math.round(p[0]), py = Math.round(p[1]);
    for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) put(px + j, py + k, col);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(fn, edge = INK) {
    const prev = tgt;
    tgt = lay; lx0 = N; ly0 = N; lx1 = 0; ly1 = 0;
    fn();
    tgt = prev;
    if (lx1 < lx0) return;
    const x0 = lx0, y0 = ly0, x1 = lx1, y1 = ly1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) prev[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) prev[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // すでに塗った所の上にだけ描く
  function deco(fn) { const keep = clip; clip = true; fn(); clip = keep; }
  function outline(col = INK) {
    lay.set(fb);
    for (let i = N; i < N * N - N; i++) {
      if (!lay[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) fb[i] = col;
    }
    lay.fill(0);
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, fn, ox = 0, oy = 0) {
    let s = baked[key];
    if (!s) {
      const buf = new Uint32Array(N * N), keep = tgt, km = m, kc = clip;
      tgt = buf; m = [1, 0, 0, 1, 0, 0]; clip = false;
      fn();
      tgt = keep; m = km; clip = kc;
      s = baked[key] = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) s.push(i % N, (i / N) | 0, buf[i]);
    }
    for (let k = 0; k < s.length; k += 3) put(s[k] + ox, s[k + 1] + oy, s[k + 2]);
  }
  function gleam(pos, width, slope) {
    for (let y = 3; y < N - 3; y++) {
      const x0 = Math.round(pos - y * slope);
      for (let x = Math.max(3, x0); x < Math.min(N - 3, x0 + width); x++) {
        const c = fb[y * N + x];
        if (!c || c === INK) continue;
        const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        if (r + g + b < 90) continue;
        const pale = r > 224 && g > 212 && b > 224;
        const mix = (v, to) => Math.round(v + (to - v) * (pale ? 0.75 : 0.34));
        fb[y * N + x] = (0xff000000 | (mix(b, 255) << 16) | (mix(g, pale ? 214 : 255) << 8) | mix(r, pale ? 196 : 255)) >>> 0;
      }
    }
  }
  function spark(x, y, r, tip, edge = INK) {
    if (r < 1) return;
    const keep = m;
    m = [1, 0, 0, 1, 0, 0];
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.55 ? tip : WHITE;
        put(x + k, y, c);
        put(x, y + k, c);
      }
      const h = Math.floor(r / 2.5);
      for (let a = -h; a <= h; a++) for (let b = -h; b <= h; b++) if (Math.abs(a) + Math.abs(b) <= h) put(x + a, y + b, WHITE);
    }, edge);
    m = keep;
  }
  function twinkle(t, when, x, y, max, tip, edge = INK) {
    const k = mod(t - when, T);
    if (k < 10) spark(x, y, Math.round(max * [0.25, 0.45, 0.65, 0.85, 1, 0.9, 0.75, 0.55, 0.35, 0.2][k]), tip, edge);
  }

  const STEEL = ramp("1c2038 3c4468 646e94 949ebe c4cce2 ecf0fc ffffff");
  const BRASS = ramp("4c2c04 7c5008 b07c14 dca828 fcd050 fff0a0");
  const COLORS = [
    ramp("480414 80081e b81428 e42c38 ff5c52 ff9a8c ffd8d0"),
    ramp("04145c 0a2890 1246c4 2070ec 3ca0fc 80ccff d0eeff"),
    ramp("603400 946000 cc8e00 f8bc04 ffda24 fff07c fffcd4")
  ];
  const E = rgb("0c0c24");
  const tube = (R, r, base = 0.6) => (u, v, x, y) => {
    const n = v / r;
    let l = base - 0.32 * n - 0.18 * n * n;
    if (n < -0.24 && n > -0.62) l += 0.3;
    if (n > 0.7) l += 0.14;
    return tone(R, l, x, y);
  };

  function flight(R) {
    const edge = R[1];
    const vane = s => {
      const pts = [[84, s * 2], [95, s * 17], [116, s * 19.5], [121, s * 15], [112, s * 2]];
      part(() => poly(pts, (u, v, x, y) => {
        let l = (s < 0 ? 0.68 : 0.46) - (u - 100) * 0.004 - (Math.abs(v) - 9) * 0.006;
        const c = u - Math.abs(v) * 0.9;
        if (c > 93 && c < 97) return tone(STEEL, s < 0 ? 0.96 : 0.82, x, y);
        if (c > 100 && c < 102) l += 0.24;
        return tone(R, l, x, y);
      }), edge);
      curve([[86, s * 3.4], [96, s * 15.4], [115, s * 17.8]], R[s < 0 ? 16 : 13]);
    };
    vane(-1);
    vane(1);
    part(() => poly([[83, -1.4], [96, -3.6], [118, -3.6], [121, 0], [118, 3.6], [96, 3.6], [83, 1.4]], (u, v, x, y) =>
      tone(R, 0.9 - (v + 3.6) * 0.085, x, y)), edge);
    line(90, -1, 117, -1, R[18]);
  }

  function dart(R, glint) {
    // 針先
    part(() => cap(1, 0, 28, 0, 0.5, 2.1, tube(STEEL, 2.4, 0.68)), E);
    part(() => cap(68, 0, 88, 0, 2.6, 2.6, tube(STEEL, 3, 0.56)), E);
    flight(R);
    // 色の輪
    part(() => cap(72, 0, 76, 0, 3.4, 3.4, tube(R, 3.8, 0.66)), R[1]);
    // 握り（溝つきの銀軸）
    part(() => raster(27, -7, 70, 7, (u, v) => {
      if (u < 28 || u > 68) return false;
      const w = u < 34 ? 3 + (u - 28) * 0.6 : u > 64 ? 6.6 - (u - 64) * 0.7 : 6.6;
      return Math.abs(v) <= w;
    }, (u, v, x, y) => {
      const n = v / 6.6;
      let l = 0.6 - 0.32 * n - 0.2 * n * n;
      if (n < -0.2 && n > -0.6) l += 0.34;
      if (n > 0.66) l += 0.16;
      if (u > 36 && u < 60 && mod(u, 3.6) < 1.3) l -= 0.3;
      if (u > 60 && u < 63) l -= 0.18;
      const s = u - glint + v * 0.7;
      if (s > 0 && s < 5) l += 0.4;
      return tone(STEEL, l, x, y);
    }), E);
    for (const u of [31, 65]) part(() => cap(u, -4, u, 4, 1.1, 1.1, tube(BRASS, 5, 0.66)), BRASS[1]);
    part(() => cap(119, 0, 123, 0, 2.2, 1.6, tube(R, 2.6, 0.6)), R[1]);
    line(4, -0.5, 24, -1, WHITE);
  }

  function scene(t) {
    const tips = [[18, 101], [38, 121], [58, 141]];
    const ang = -Math.PI / 4, c = Math.cos(ang), s = Math.sin(ang);
    tips.forEach((p, i) => {
      const slide = Math.round(3.4 * Math.sin(t / 24 * TAU - i * 2.1));
      const k = mod(t - i * 16, 48);
      tf({ x: p[0] + c * slide, y: p[1] + s * slide, r: ang, sx: 0.93, sy: 0.93 }, () => dart(COLORS[i], k < 16 ? 2 + k * 8 : -30));
    });
    outline();
    const C = rgb("ffe45c"), W = rgb("704000");
    tips.forEach((p, i) => {
      const slide = Math.round(3.4 * Math.sin(t / 24 * TAU - i * 2.1));
      const x = Math.round(p[0] + c * slide + 3), y = Math.round(p[1] + s * slide - 3);
      twinkle(t, i * 16, Math.max(13, x), Math.min(148, y), 10, C, W);
    });
    twinkle(t, 10, 133, 112, 7, rgb("8cd8ff"), rgb("103880"));
    twinkle(t, 26, 36, 38, 7, rgb("ff9cb0"), rgb("801030"));
    twinkle(t, 40, 144, 134, 6, rgb("8cd8ff"), rgb("103880"));
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), T);
    let snap = memo[t];
    if (!snap) {
      fb.fill(0);
      tgt = fb; clip = false; m = [1, 0, 0, 1, 0, 0];
      scene(t);
      snap = memo[t] = fb.slice();
    }
    screen.set(snap);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_darts_three_hi;
}
]);
