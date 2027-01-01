window.pixelBatch("9661-hi",[
function(){
const sport_baseball_bat_hi = (() => {
  // 木製バットと球　12fps・48コマ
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

  const WOOD = ramp("5c2a12 8a4a1e b47434 d49a50 ebbb72 f8d898 fff2cc");
  const GRIP = ramp("160a10 2e141a 4c2420 6e3a28 94563a bc7c52");
  const HIDE = ramp("5e5a8c 8a8cb4 b8bcd8 dcdeec f2f2f8 ffffff");
  const KX = 27, KY = 132, ANG = Math.atan2(-103, 107), LEN = 147;
  const BX = 112, BYY = 112, BR = 23;

  function girth(u) {
    if (u < 2) return 6 + u;
    if (u < 7) return 8.4;
    if (u < 11) return 8.4 - (u - 7) * 0.85;
    if (u < 52) return 5;
    if (u < 114) return 5 + 9 * (0.5 - 0.5 * Math.cos((u - 52) / 62 * Math.PI));
    if (u < LEN - 10) return 14;
    const k = (u - (LEN - 10)) / 10.4;
    return 14 * Math.sqrt(Math.max(0, 1 - k * k));
  }

  function bat(shine) {
    tf({ x: KX, y: KY, r: ANG }, () => {
      part(() => raster(0, -15, LEN, 15, (u, v) => u >= 0 && u <= LEN && Math.abs(v) <= girth(u), (u, v, x, y) => {
        const n = Math.max(-1, Math.min(1, v / (girth(u) || 1)));
        let l = 0.66 - 0.32 * n - 0.17 * n * n;
        if (n < -0.34 && n > -0.66) l += 0.15;
        if (n > 0.82) l += 0.09;
        // 木目（長手方向の年輪と、打球部の山形模様）
        const g = mod(v + noise(u * 0.045, 3.1) * 6 + noise(u * 0.13, v * 0.2) * 1.4, 5.2);
        if (g < 0.95) l -= 0.12; else if (g < 1.9) l += 0.045;
        const q = Math.hypot((u - 118) / 6.5, v - 5 + noise(u * 0.09, 7) * 2.5);
        if (u > 74 && u < 141 && q < 11 && mod(q, 3.4) < 0.75) l -= 0.11;
        if (hash(Math.round(u * 1.4), Math.round(v * 1.7)) > 0.962) l -= 0.13;
        if (u > LEN - 6) l -= 0.08;
        const s = u - shine + v * 0.9;
        if (s > 0 && s < 6) l += 0.22; else if (s > 9 && s < 11) l += 0.16;
        return tone(WOOD, l, x, y);
      }), rgb("3c1808"));
      deco(() => {
        // 焼き印の楕円
        raster(84, -8, 106, 7, (u, v) => {
          const d = ((u - 95) / 10) ** 2 + ((v + 0.5) / 5.6) ** 2;
          return d <= 1 && d > 0.62;
        }, rgb("8a4418"));
        line(89, -0.5, 101, -0.5, rgb("8a4418"));
        line(91, 2, 99, 2, rgb("a85c26"));
        line(92, -3, 98, -3, rgb("a85c26"));
        // ノブの溝
        line(7.5, -8, 7.5, 8, rgb("6e3414"));
        line(9, -7, 9, 7, rgb("f2cc88"));
      });
      part(() => raster(12, -6, 49, 6, (u, v) => u >= 12 && u <= 49 && Math.abs(v) <= 5.8, (u, v, x, y) => {
        const n = v / 5.8, p = mod(u + v * 1.1, 6.4);
        let l = 0.62 - 0.36 * n - 0.16 * n * n;
        if (p < 1.3) l -= 0.3; else if (p < 2.7) l += 0.16;
        if (hash(Math.round(u * 2), Math.round(v * 2)) > 0.9) l -= 0.08;
        return tone(GRIP, l, x, y);
      }), rgb("180a0c"));
      for (let u = 17; u < 46; u += 6.4) dot(u, -2.5, rgb("e8b888"));
    });
  }

  function baseball(t) {
    const k = t % 24, p = k / 24;
    const h = Math.round(17 * 4 * p * (1 - p));
    const sq = k === 0 ? 1 : k === 1 || k === 23 ? 0.5 : 0;
    const spin = 0.42 + 0.26 * Math.sin(t / 24 * TAU);
    tf({ y: -h, px: BX, py: BYY + BR, sx: 1 + 0.1 * sq, sy: 1 - 0.11 * sq }, () => {
      part(() => ell(BX, BYY, BR, BR, (u, v, x, y) => {
        const a = (u - BX) / BR, b = (v - BYY) / BR;
        let l = 0.2 + 0.86 * lamb(a, b);
        if (a * a + b * b > 0.68 && a + b > 0.55) l += 0.16;
        const g = hash(Math.round(u), Math.round(v));
        if (g > 0.9) l -= 0.06; else if (g < 0.07) l += 0.06;
        return tone(HIDE, l, x, y);
      }), rgb("322c5c"));
      tf({ r: spin, px: BX, py: BYY }, () => deco(() => {
        for (const side of [-1, 1]) {
          const seam = [];
          for (let i = -8; i <= 8; i++) {
            const s = i / 8;
            seam.push([BX + side * BR * (0.34 + 0.36 * s * s), BYY + s * BR * 0.93]);
          }
          curve(seam, rgb("b8a8c4"));
          for (let i = 1; i < 16; i += 2) {
            const c = seam[i], d = seam[i + 1];
            const tx = d[0] - c[0], ty = d[1] - c[1], len = Math.hypot(tx, ty) || 1;
            const ax = tx / len, ay = ty / len;
            for (const w of [-1, 1]) {
              const ex = c[0] - ay * 4.2 * w - ax * 2.4, ey = c[1] + ax * 4.2 * w - ay * 2.4;
              line(c[0], c[1], ex, ey, rgb(w * side > 0 ? "d81c30" : "a80c24"));
              dot(c[0] - ay * 2 * w - ax * 0.4, c[1] + ax * 2 * w - ay * 0.4, rgb("f04a50"));
            }
          }
        }
      }));
      ell(BX - 9, BYY - 11, 4, 2.6, WHITE, -0.7);
      dot(BX - 2, BYY - 15, WHITE, 2);
    });
    if (k < 5) {
      part(() => {
        for (const s of [-1, 1]) {
          const x = BX + s * (19 + k * 3), y = BYY + BR - 1;
          line(x, y, x + s * (7 - k), y - 1, rgb("ffd45c"), 2);
          line(x - s * 2, y - 6 - k, x + s * (4 - k), y - 9 - k * 2, rgb("ffe890"), 2);
        }
      }, rgb("8a5410"));
    }
  }

  function scene(t) {
    bat(t * 6.5 - 34);
    baseball(t);
    outline();
    twinkle(t, 24, 126, 27, 9, rgb("ffd45c"), rgb("6a3408"));
    twinkle(t, 34, 70, 70, 6, rgb("ffe890"), rgb("6a3408"));
    twinkle(t, 6, 139, 88, 5, rgb("ffd45c"), rgb("6a3408"));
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
return sport_baseball_bat_hi;
},
function(){
const sport_ice_skates_hi = (() => {
  // 白いスケート靴　12fps・48コマ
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

  const LEA = ramp("5c5c92 8486b4 adb2d6 d2d8ee ebeefa fbfcff ffffff");
  const FAR = ramp("484878 6a6c9e 9296c0 b8bee0 d6daf0 ebeef9 f8f9ff");
  const STEEL = ramp("222848 4a5480 7c88ae b4c0da e2e8f8 ffffff");
  const SOLE = ramp("2c140e 56301a 80502a ae763e d8a45c");
  const LINE = rgb("34305e");
  const BOOT = spline([[54, 5], [65, 9], [78, 7], [93, 4], [96, 16], [90, 34], [91, 50], [98, 63], [100, 74],
    [97, 79], [60, 79], [22, 78], [11, 75], [6, 67], [8, 59], [18, 53], [34, 49], [46, 41], [51, 29], [52, 15]], true, 5);

  function boot(R) {
    part(() => ell(73, 8, 20, 6.5, rgb("8a4c78")), LINE);
    // 舌革
    part(() => poly(spline([[50, 4], [58, -3], [68, 1], [66, 12], [58, 24], [50, 20]], true, 4), (u, v, x, y) =>
      tone(R, 0.9 - (u - 50) * 0.016 - (v + 2) * 0.006, x, y)), LINE);
    part(() => poly(BOOT, (u, v, x, y) => {
      let l = 0.78 - (u - 52) * 0.0042 - (v - 34) * 0.0022;
      const shin = 61 + Math.sin(v * 0.055) * 5;
      if (v < 52 && Math.abs(u - shin - 6) < 4) l += 0.16;
      if (u > 85 - Math.sin(v * 0.07) * 5 && v < 58) l -= 0.17;
      if (v > 66) l -= (v - 66) * 0.012;
      const toe = ((u - 21) / 14) ** 2 + ((v - 61) / 6.5) ** 2;
      if (toe < 1) l += 0.2 * (1 - toe);
      const ankle = ((u - 76) / 20) ** 2 + ((v - 56) / 17) ** 2;
      if (ankle < 1) l += 0.1 * (1 - ankle);
      l += (noise(u * 0.55, v * 0.55) - 0.5) * 0.08;
      return tone(R, l, x, y);
    }), LINE);
    deco(() => {
      // しわと縫い目
      curve(spline([[50, 40], [60, 47], [72, 46], [80, 40]], false), R[6]);
      curve(spline([[51, 41.5], [60, 48.5], [72, 47.5]], false), R[14]);
      curve(spline([[46, 45], [56, 54], [68, 55]], false), R[7]);
      curve(spline([[47, 46.5], [56, 55.5]], false), R[15]);
      curve(spline([[86, 44], [80, 49], [78, 56]], false), R[6]);
      curve(spline([[33, 51], [36, 62], [34, 73]], false), R[6]);
      curve(spline([[35, 51], [38, 62], [36, 73]], false), R[17]);
      for (const p of spline([[95, 48], [82, 52], [74, 62], [72, 72]], false, 5)) if (mod(Math.round(p[1]), 3) === 0) dot(p[0], p[1], R[3], 2);
      for (let u = 14; u < 97; u += 5) line(u, 73, u + 2, 73, R[5]);
      curve(spline([[92, 10], [87, 30], [87, 46]], false), R[9]);
    });
    // 履き口のクッション
    part(() => path(spline([[54, 6], [65, 10], [78, 8], [93, 5]], false, 5), 4.2, (u, v, x, y) =>
      tone(R, 0.95 - mod(u, 9) * 0.02 - Math.max(0, v - 7) * 0.09, x, y)), LINE);
    // ソールとかかと
    part(() => poly([[10, 76], [24, 79], [97, 79], [98, 85], [74, 86], [68, 83], [22, 83], [12, 80]], (u, v, x, y) => {
      let l = 0.85 - (v - 78) * 0.09 - (u - 50) * 0.002;
      if (noise(u * 0.3, v * 1.4) > 0.6) l -= 0.14;
      return tone(SOLE, l, x, y);
    }), rgb("1c0c08"));
    // 鳩目と靴ひも
    const A = [[63, 16], [61, 24], [58, 32], [53, 39], [46, 46], [37, 52]];
    const B = [[53, 15], [53, 23], [51, 30], [46, 36], [40, 43], [30, 50]];
    for (let i = 0; i < 6; i++) {
      part(() => ell(A[i][0], A[i][1], 2, 2, STEEL[9]), rgb("262c4c"));
      dot(A[i][0] - 1, A[i][1] - 1, WHITE);
    }
    for (let i = 0; i < 5; i++) {
      part(() => cap(A[i][0], A[i][1], B[i + 1][0], B[i + 1][1], 1.3, 1.3, R[13]), rgb("6a6494"));
      part(() => cap(B[i][0], B[i][1], A[i + 1][0], A[i + 1][1], 1.3, 1.3, WHITE), rgb("6a6494"));
    }
    part(() => cap(A[0][0], A[0][1], B[0][0], B[0][1], 1.5, 1.5, WHITE), rgb("6a6494"));
  }

  function bow(sw) {
    const E = rgb("5c5888");
    for (const s of [-1, 1]) {
      part(() => path(spline([[58, 14], [58 + s * 9, 4 + s * 2], [58 + s * 17, 8 + s * 2], [58 + s * 12, 15 + s], [58, 14]], false, 6), 2.1,
        (u, v, x, y) => tone(LEA, 1 - (v - 6) * 0.035, x, y)), E);
    }
    part(() => path(spline([[57, 15], [50 + sw * 0.4, 22], [49 + sw, 32]], false, 6), 1.7, LEA[17]), E);
    part(() => path(spline([[60, 15], [67 + sw * 0.3, 23], [67 + sw, 30]], false, 6), 1.7, LEA[14]), E);
    part(() => ell(58.5, 14, 3.4, 3, orb(58.5, 14, 4, 3.6, LEA, 0.5, 0.6)), E);
  }

  function blade(gx) {
    const E = rgb("1a1e3c");
    const metal = (u, v, x, y) => {
      let l = v < 92 ? 0.72 : v < 94.5 ? 0.3 : v < 96.5 ? 0.93 : 0.55;
      l += Math.sin(u * 0.11) * 0.09;
      const s = u - v * 0.7 - gx;
      if (s > -4 && s < 4) return WHITE;
      if (s > 7 && s < 9) l += 0.4;
      return tone(STEEL, l, x, y);
    };
    part(() => {
      poly([[22, 83], [42, 83], [36, 87], [35, 93], [29, 93], [27, 87]], metal);
      poly([[73, 86], [95, 85], [89, 89], [87, 93], [81, 93], [79, 89]], metal);
    }, E);
    part(() => poly([[7, 88], [12, 89], [16, 93], [103, 92], [106, 95], [101, 99], [20, 99], [13, 98], [16, 96], [10, 96], [14, 93], [8, 92]], metal), E);
    deco(() => {
      line(20, 97, 100, 97, WHITE);
      line(22, 93.5, 98, 93.5, STEEL[3]);
    });
    dot(31, 86, WHITE, 2);
    dot(83, 88, WHITE, 2);
  }

  function skate(key, R, ox, oy, sw, gx) {
    tf({ x: ox, y: oy, sx: 1.1, sy: 1.1 }, () => blade(gx));
    stamp(key, () => tf({ x: ox, y: oy, sx: 1.1, sy: 1.1 }, () => boot(R)), 0, 0);
    tf({ x: ox, y: oy, sx: 1.1, sy: 1.1 }, () => bow(sw));
  }

  function scene(t) {
    const a = t / 24 * TAU;
    const d1 = -Math.round(4 * Math.max(0, Math.sin(a - 1.5))), d2 = -Math.round(4 * Math.max(0, Math.sin(a)));
    const gx = mod(t, 24) * 9 - 110;
    tf({ y: d1 }, () => {
      tf({ x: 33, y: 16, sx: 1.1, sy: 1.1 }, () => blade(gx));
      stamp("far", () => tf({ x: 33, y: 16, sx: 1.1, sy: 1.1 }, () => boot(FAR)), 0, d1);
      tf({ x: 33, y: 16, sx: 1.1, sy: 1.1 }, () => bow(Math.round(2 * Math.sin(a - 1))));
    });
    tf({ y: d2 }, () => {
      tf({ x: 13, y: 36, sx: 1.1, sy: 1.1 }, () => blade(gx + 14));
      stamp("near", () => tf({ x: 13, y: 36, sx: 1.1, sy: 1.1 }, () => boot(LEA)), 0, d2);
      tf({ x: 13, y: 36, sx: 1.1, sy: 1.1 }, () => bow(Math.round(2.4 * Math.sin(a + 0.6))));
    });
    outline();
    const C = rgb("8cd8ff"), E = rgb("1c3c80");
    twinkle(t, 4, 24, 138 + d2, 8, C, E);
    twinkle(t, 18, 128, 142 + d2, 7, C, E);
    twinkle(t, 30, 141, 114 + d1, 7, C, E);
    twinkle(t, 40, 28, 56, 6, C, E);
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
return sport_ice_skates_hi;
},
function(){
const sport_inline_skates_hi = (() => {
  // インラインスケート　12fps・48コマ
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

  const BLUE = ramp("0a1048 10247a 1844b0 206ade 3896f8 78c4ff d0f0ff");
  const DEEP = ramp("080a30 0c1656 142c80 1c46a8 2c66cc 5494e8 a8d4ff");
  const YEL = ramp("6c3400 a66200 dc9400 ffc20c ffdc38 fff088 fffcd8");
  const ALU = ramp("262a44 484e70 747c9c a4acc6 d2d8e8 f8faff");
  const BLK = ramp("0a0810 18141f 2a2434 443c52 68607a 9890a8");
  const E = rgb("10103c");
  const SHELL = spline([[52, 6], [62, 9], [76, 6], [92, 4], [96, 18], [91, 34], [94, 48], [101, 60], [102, 70],
    [96, 77], [60, 78], [20, 77], [8, 73], [4, 64], [9, 57], [20, 52], [34, 48], [45, 40], [50, 26]], true, 5);

  function plastic(R, cx, cy) {
    return (u, v, x, y) => {
      let l = 0.62 - (u - cx) * 0.0048 - (v - cy) * 0.0042;
      return tone(R, l + (hash(Math.round(u), Math.round(v)) > 0.93 ? 0.05 : 0), x, y);
    };
  }

  function boot(R, D) {
    part(() => ell(72, 7, 21, 6.5, BLK[5]), E);
    part(() => poly(spline([[50, 8], [52, -2], [64, -1], [70, 10], [62, 20], [52, 18]], true, 4), (u, v, x, y) =>
      tone(BLK, 0.8 - (u - 50) * 0.02, x, y)), E);
    part(() => poly(SHELL, plastic(R, 52, 42)), E);
    deco(() => {
      // つま先と背面の光の帯
      curve(spline([[10, 62], [16, 57], [28, 53], [40, 47]], false), R[17], 2);
      curve(spline([[13, 66], [18, 62], [24, 60]], false), R[15]);
      curve(spline([[57, 26], [56, 38], [50, 46]], false), R[14], 2);
      curve(spline([[88, 36], [90, 50], [97, 62]], false), R[13], 2);
      for (let u = 28; u < 44; u += 5) cap(u, 66, u + 3, 58, 1.3, 1.3, R[3]);
    });
    // つま先ガードとかかとカップ
    part(() => poly(spline([[4, 64], [9, 58], [18, 62], [26, 70], [24, 77], [8, 73]], true, 4), plastic(D, 8, 60)), E);
    part(() => poly(spline([[74, 56], [88, 52], [101, 61], [102, 71], [96, 77], [72, 77], [68, 68]], true, 4), plastic(D, 80, 62)), E);
    deco(() => curve(spline([[73, 58], [87, 54], [98, 61]], false), D[16]));
    // 足首のカフ
    part(() => poly(spline([[52, 9], [72, 13], [93, 5], [96, 18], [91, 33], [74, 37], [52, 30], [50, 24]], true, 5), plastic(R, 66, 20)), E);
    deco(() => {
      curve(spline([[54, 27], [70, 33], [89, 29]], false), R[2], 2);
      curve(spline([[54, 30], [70, 36], [89, 32]], false), R[14]);
    });
    // ストラップとバックル
    const strap = (pts, r) => part(() => path(spline(pts, false, 6), r, (u, v, x, y) =>
      tone(BLK, 0.45 + (mod(u + v, 5) < 1 ? 0.25 : 0) - (v % 2) * 0.03, x, y)), E);
    strap([[52, 17], [68, 22], [95, 15]], 4.2);
    strap([[34, 50], [48, 52], [66, 46], [74, 38]], 3.6);
    for (const [bx, by] of [[66, 21.5], [49, 51.5]]) {
      part(() => poly([[bx - 7, by - 5], [bx + 7, by - 4], [bx + 6, by + 5], [bx - 8, by + 4]], (u, v, x, y) =>
        tone(ALU, 0.95 - (v - by + 5) * 0.06 - (u - bx) * 0.012, x, y)), E);
      line(bx - 4, by, bx + 3, by + 0.5, ALU[3], 2);
      dot(bx - 5, by - 3, WHITE, 2);
    }
    part(() => ell(83, 38, 5.5, 5.5, orb(83, 38, 6, 6, ALU, 0.3, 0.75)), E);
    line(81, 36, 85, 40, ALU[2], 2);
    // ひも
    for (let i = 0; i < 3; i++) {
      const x = 48 - i * 4, y = 30 + i * 5.5;
      part(() => cap(x - 2, y - 2, x + 8, y + 2, 1.1, 1.1, WHITE), rgb("3c3878"));
      dot(x + 9, y + 2, ALU[14], 2);
    }
  }

  function chassis() {
    part(() => poly([[16, 77], [97, 77], [98, 82], [92, 90], [82, 85], [72, 90], [62, 85], [50, 90], [40, 85], [28, 90], [18, 85]], (u, v, x, y) => {
      let l = 0.92 - (v - 77) * 0.05 - (u - 40) * 0.0022;
      if (v > 80 && v < 82) l -= 0.3;
      return tone(ALU, l, x, y);
    }), E);
  }

  function wheel(cx, cy, a) {
    part(() => ell(cx, cy, 12, 12, (u, v, x, y) => {
      const p = (u - cx) / 12, q = (v - cy) / 12, d = Math.hypot(p, q);
      let l = 0.2 + 0.74 * lamb(p * 0.92, q * 0.92);
      if (d > 0.8 && p + q > 0.4) l += 0.14;
      if (d > 0.68 && d < 0.77) l -= 0.18;
      return tone(YEL, l, x, y);
    }), rgb("3a1c04"));
    part(() => ell(cx, cy, 6.4, 6.4, (u, v, x, y) => tone(BLK, 0.5 - (u - cx + v - cy) * 0.05, x, y)), rgb("5a3000"));
    for (let k = 0; k < 5; k++) {
      const b = a + k * TAU / 5;
      cap(cx, cy, cx + Math.cos(b) * 5.2, cy + Math.sin(b) * 5.2, 1.1, 0.8, ALU[11]);
    }
    ell(cx, cy, 2.2, 2.2, ALU[14]);
    dot(cx - 1, cy - 1, WHITE);
    // 回転が分かるタイヤの刻印
    const s = a * 0.5 * 2;
    dot(cx + Math.cos(s) * 9.2, cy + Math.sin(s) * 9.2, YEL[18], 2);
    dot(cx + Math.cos(s + Math.PI) * 9.2, cy + Math.sin(s + Math.PI) * 9.2, YEL[5], 2);
  }

  function skate(key, ox, oy, dy, a, R, D) {
    tf({ x: ox, y: oy + dy, sx: 1.08, sy: 1.08 }, () => {
      chassis();
      for (let i = 0; i < 4; i++) wheel(22 + i * 23.4, 91, a + i * 0.6);
    });
    stamp(key, () => tf({ x: ox, y: oy, sx: 1.08, sy: 1.08 }, () => boot(R, D)), 0, dy);
  }

  function scene(t) {
    const a = t * TAU / 24;
    const d1 = -Math.round(5 * Math.max(0, Math.sin(t / 24 * TAU - 1.3))), d2 = -Math.round(5 * Math.max(0, Math.sin(t / 24 * TAU)));
    skate("far", 37, 17, d1, a + 0.3, DEEP, DEEP);
    skate("near", 14, 33, d2, a, BLUE, DEEP);
    outline();
    // 走行線
    part(() => {
      for (let i = 0; i < 3; i++) {
        const p = mod(t + i * 4, 12);
        const x = 133 + p * 1.3 + (i === 1 ? 4 : 0), y = 133 + i * 6;
        line(x, y, Math.min(153, x + 12 - p * 0.7), y, rgb("b8e4ff"), 2);
      }
    }, rgb("2860b0"));
    const C = rgb("ffe45c"), W = rgb("6a3c00");
    twinkle(t, 6, 27, 58, 7, C, W);
    twinkle(t, 22, 140, 38, 7, C, W);
    twinkle(t, 36, 46, 24, 6, C, W);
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
return sport_inline_skates_hi;
},
function(){
const sport_surfboard_stripe_hi = (() => {
  // ストライプサーフボード　12fps・48コマ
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

  const AQUA = ramp("0a4676 0e6ea2 159ac2 2cc0d8 60dce8 a0f2f0 e4fffc");
  const PEARL = ramp("6a74a8 98a2cc c2cae8 e4e9f8 f8faff ffffff");
  const ORG = ramp("7a2400 b04204 e0660c ff8a18 ffaa40 ffd07c");
  const SEA = ramp("08205c 0c367e 1052a4 1874c6 2a98e0 58c0f0 a8e8fc");
  const SURF = ramp("0c4a90 1676c0 24a4e0 48ccee 88e6f6 ccfaff");
  const FOAM = ramp("78a8dc a8d0f4 d4ecfc eefaff ffffff");
  const PROFILE = [[-66, 0], [-62, 4.5], [-54, 9.5], [-42, 15.5], [-26, 20.5], [-8, 23], [10, 23], [28, 20.5], [44, 16], [54, 11.5], [59, 7], [60, 0]];

  function half(v) {
    for (let i = 1; i < PROFILE.length; i++) {
      const a = PROFILE[i - 1], b = PROFILE[i];
      if (v <= b[0]) return v < a[0] ? 0 : a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]);
    }
    return 0;
  }

  function board(sweep) {
    part(() => raster(-7, 50, 9, 68, (u, v) => inPoly([[-3, 55], [3, 55], [9, 68], [1, 64]], u, v), PEARL[5]), rgb("102050"));
    part(() => raster(-24, -66, 24, 60, (u, v) => v >= -66 && v <= 60 && Math.abs(u) <= half(v), (u, v, x, y) => {
      const n = u / (half(v) || 1);
      let l = 0.7 - 0.25 * n - 0.22 * n * n - v * 0.0012;
      if (n < -0.58 && n > -0.78) l += 0.24;
      if (n > 0.84) l += 0.12;
      const s = v + u * 0.62 + Math.sin(u * 0.09) * 2;
      let R = AQUA;
      if (s > -30 && s < -13) R = PEARL;
      else if (s > -10 && s < -3) R = ORG;
      else if (s > 0 && s < 3) R = PEARL;
      else if (s > 17 && s < 29) R = ORG;
      else if (s > 32 && s < 36) R = PEARL;
      else if (R === AQUA && noise(u * 0.16, v * 0.05) > 0.66) l += 0.07;
      const k = v - u * 0.9 - sweep;
      if (k > 0 && k < 7) l += 0.24; else if (k > 11 && k < 13) l += 0.18;
      return tone(R, l, x, y);
    }), rgb("0c1c48"));
    deco(() => {
      // 中央の木の芯線
      line(-0.5, -62, -0.5, 58, rgb("c48a48"));
      line(0.8, -62, 0.8, 58, rgb("7a4a22"));
      // 丸いエンブレム
      ell(0, -41, 8, 8, PEARL[12]);
      ell(0, -41, 6, 6, rgb("14507e"));
      ell(0, -42.5, 3.6, 3.6, ORG[10]);
      for (let i = -5; i <= 5; i++) dot(i, -39 + Math.round(Math.sin(i * 1.1) * 1.2), PEARL[14]);
      curve(spline([[-17, -22], [-19.5, -2], [-19, 14]], false), WHITE, 2);
      curve(spline([[-9, -54], [-13, -45]], false), WHITE, 2);
    });
  }

  function backWave(t) {
    const ph = t / 24 * TAU;
    const top = x => 117 + 6 * Math.sin(x * 0.082 + ph) + 2.5 * Math.sin(x * 0.19 - ph);
    part(() => raster(16, 104, 150, 144, (u, v) => {
      const e = (u - 83) / 66;
      return Math.abs(e) <= 1 && v >= top(u) + e * e * e * e * 16 && v <= 134 + 9 * Math.sqrt(1 - e * e);
    }, (u, v, x, y) => {
      const d = v - top(u);
      let l = 0.72 - d * 0.022;
      if (d < 3) l = 0.92;
      return tone(SEA, l, x, y);
    }), rgb("061440"));
  }

  function frontWave(t) {
    const ph = t / 24 * TAU;
    const top = x => 129 + 5 * Math.sin(x * 0.093 - ph) + 2 * Math.sin(x * 0.23 + ph);
    part(() => raster(18, 116, 148, 148, (u, v) => {
      const e = (u - 82) / 63;
      return Math.abs(e) <= 1 && v >= top(u) + e * e * e * e * 10 && v <= 135 + 12 * Math.sqrt(1 - e * e);
    }, (u, v, x, y) => {
      const d = v - top(u);
      let l = 0.82 - d * 0.04;
      if (mod(d + Math.sin(u * 0.16 - ph) * 3, 7) < 1.3) l += 0.2;
      return tone(SURF, l, x, y);
    }), rgb("082c6c"));
    // 巻き波の頭
    const curl = spline([[22, 134], [21, 120], [28, 110], [40, 108], [48, 114], [47, 121], [41, 122], [39, 117]], false, 6);
    const sway = Math.round(2 * Math.sin(ph));
    tf({ x: sway, y: Math.round(Math.sin(ph + 1) * 2) }, () => {
      part(() => path(curl, 8, (u, v, x, y) => tone(SURF, 0.9 - (v - 106) * 0.028 - (u - 24) * 0.006, x, y), 2.2), rgb("082c6c"));
      part(() => {
        for (let i = 4; i < curl.length; i += 4) {
          const c = curl[i], r = 4.4 - i / curl.length * 2.4;
          ell(c[0] - 1, c[1] - 5 + i * 0.07, r, r, orb(c[0] - 1, c[1] - 5, r + 1, r + 1, FOAM, 0.45, 0.65));
        }
      }, rgb("2860a8"));
    });
    // 泡立つ波頭
    const shift = t * 30 / 48;
    part(() => {
      for (let i = 0; i < 8; i++) {
        const x = 46 + mod(i * 13.5 + shift, 94);
        const r = 3.2 + Math.sin((x - 46) / 94 * Math.PI) * 1.8;
        const e = (x - 82) / 63, y = top(x) + e * e * e * e * 10 + 1;
        ell(x, y, r, r * 0.75, orb(x, y, r + 1, r, FOAM, 0.45, 0.65));
      }
    }, rgb("2860a8"));
  }

  function scene(t) {
    const a = t / 48 * TAU;
    backWave(t);
    tf({ x: 84, y: 75 + Math.round(3 * Math.sin(a * 2)), r: 0.3 + 0.075 * Math.sin(a * 2 + 1.3) }, () => board(t * 7 - 130));
    frontWave(t);
    outline();
    part(() => {
      const drops = [[30, 118, -10, 24], [52, 126, -7, 16], [112, 124, 9, 26], [126, 122, 14, 18], [100, 128, 4, 14], [40, 112, -8, 22], [132, 128, 9, 30]];
      drops.forEach((d, i) => {
        const p = mod(t + i * 7, 24) / 24;
        const x = d[0] + d[2] * p, y = d[1] - d[3] * 4 * p * (1 - p);
        const r = p < 0.75 ? 2.2 - p : 1;
        ell(x, y, r, r + 0.4, FOAM[8]);
        dot(x - 1, y - 1, WHITE);
      });
    }, rgb("1c5cb0"));
    const C = rgb("8ce8ff"), E = rgb("14408c");
    twinkle(t, 3, 126, 36, 9, C, E);
    twinkle(t, 19, 45, 46, 7, C, E);
    twinkle(t, 33, 136, 82, 7, C, E);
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
return sport_surfboard_stripe_hi;
},
function(){
const sport_yoga_mat_hi = (() => {
  // 丸めたヨガマット　12fps・48コマ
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

  const MAT = ramp("2a0e4c 46207a 6434a4 8450c6 a674de c69cf0 e8d0ff");
  const BAND = ramp("06040a 120e1a 221c2e 383046 585070 8a80a0");
  const CLIP = ramp("30344c 585e7a 8a90ac bcc2d8 eef0fa");

  function body(shine) {
    part(() => raster(-46, -31, 60, 31, (u, v) => {
      if (Math.abs(v) > 30) return false;
      if (u >= -46 && u <= 46) return true;
      return u > 46 && ((u - 46) / 13) ** 2 + (v / 30) ** 2 <= 1;
    }, (u, v, x, y) => {
      const n = v / 30;
      let l = 0.66 - 0.34 * n - 0.22 * n * n;
      if (n < -0.44 && n > -0.68) l += 0.16;
      if (n > 0.84) l += 0.08;
      const rim = u - 46 - 13 * Math.sqrt(Math.max(0, 1 - n * n));
      if (u > 46 && rim > -4) l -= 0.14;
      // すべり止めの凹凸
      const col = Math.floor((u + 60) / 5);
      const gu = mod(u + 60, 5), gv = mod(v + (col & 1) * 2.5 + 40, 5);
      if (gu < 1.4 && gv < 1.4) l -= 0.1; else if (gu >= 1.4 && gu < 2.6 && gv >= 1.4 && gv < 2.6) l += 0.08;
      l += (noise(u * 0.7, v * 0.7) - 0.5) * 0.07;
      const s = u - shine + v * 0.55;
      if (s > 0 && s < 7) l += 0.18; else if (s > 10 && s < 12) l += 0.12;
      return tone(MAT, l, x, y);
    }), rgb("200838"));
    deco(() => {
      // 巻き終わりの端（厚みのある折り返し）
      const edge = [];
      for (let u = -46; u <= 58; u += 4) edge.push([u, 12 + Math.sin(u * 0.045) * 1.6]);
      curve(edge, MAT[2], 2);
      curve(edge.map(p => [p[0], p[1] - 1.6]), MAT[17]);
      curve(edge.map(p => [p[0], p[1] + 3]), MAT[5]);
    });
  }

  function spiral() {
    part(() => ell(-46, 0, 14, 30, (u, v, x, y) => {
      const p = (u + 46) / 14, q = v / 30, r = Math.hypot(p, q);
      const s = r * 3.6 - Math.atan2(q, p) / TAU, f = s - Math.floor(s);
      let l = 0.74 - q * 0.22 - p * 0.08;
      if (r < 0.14) l = 0.04;
      else if (f < 0.2) l = 0.14 - q * 0.05;
      else if (f < 0.42) l += 0.2;
      else if (f > 0.84) l -= 0.14;
      if (r > 0.93) l = 0.62 - q * 0.3;
      l += (hash(x, y) - 0.5) * 0.06;
      return tone(MAT, l, x, y);
    }), rgb("200838"));
  }

  function strap(c) {
    part(() => raster(c - 6, -33, c + 13, 33, (u, v) => {
      if (Math.abs(v) > 31.5) return false;
      const k = u - c - 7 * Math.sqrt(Math.max(0, 1 - (v / 31.5) ** 2));
      return Math.abs(k) <= 4.6;
    }, (u, v, x, y) => {
      const n = v / 31.5, k = u - c - 7 * Math.sqrt(Math.max(0, 1 - n * n));
      let l = 0.5 - 0.3 * n - 0.14 * n * n;
      if (n < -0.4 && n > -0.66) l += 0.22;
      if (k < -3.2) l += 0.16;
      if (Math.abs(Math.abs(k) - 2.4) < 0.6 && mod(v, 4) < 2) l += 0.3;
      return tone(BAND, l, x, y);
    }), rgb("08040c"));
  }

  function buckle(c) {
    part(() => poly([[c - 1, -12], [c + 13, -12], [c + 14, 3], [c, 3]], (u, v, x, y) =>
      tone(CLIP, 0.96 - (v + 12) * 0.045 - (u - c) * 0.01, x, y)), rgb("0c0a18"));
    part(() => poly([[c + 3, -8], [c + 10, -8], [c + 10, -1], [c + 3, -1]], BAND[4]), CLIP[3]);
    line(c + 6.5, -8, c + 6.5, -1, CLIP[10], 2);
    dot(c, -10, WHITE, 2);
  }

  function handle(sw) {
    const pts = spline([[-17, -29], [-13, -43 + sw * 0.4], [2, -50 + sw], [19, -44 + sw * 0.4], [25, -29]], false, 7);
    part(() => path(pts, 3.8, BAND[5]), rgb("06040a"));
    curve(pts.map(p => [p[0] - 0.8, p[1] - 1.8]), BAND[12]);
    for (let i = 2; i < pts.length - 2; i += 3) dot(pts[i][0], pts[i][1] + 1, BAND[11]);
    for (const x of [-17, 25]) {
      part(() => ell(x, -29.5, 4.4, 3.2, orb(x, -29.5, 5, 4, CLIP, 0.3, 0.7)), rgb("0c0a18"));
    }
  }

  function scene(t) {
    const k = t % 24;
    const h = k < 16 ? Math.round(10 * Math.sin(k / 16 * Math.PI)) : 0;
    const sq = k === 16 ? 1 : k === 17 ? 0.7 : k === 18 || k === 15 ? 0.35 : 0;
    const sw = k < 16 ? Math.round(3 * Math.sin(k / 16 * Math.PI)) : -Math.round(sq * 3);
    tf({ y: -h, px: 82, py: 136, sx: 1 + 0.055 * sq, sy: 1 - 0.07 * sq }, () => {
      tf({ x: 82, y: 93, r: -0.36, sx: 1.08, sy: 1.08 }, () => {
        handle(sw);
        body(t * 5 - 100);
        spiral();
        strap(-22);
        strap(21);
        buckle(-20);
      });
    });
    outline();
    if (k >= 16 && k < 22) {
      const d = k - 16;
      part(() => {
        for (const s of [-1, 1]) {
          ell(72 + s * (40 + d * 3), 139 - d, 3.6 - d * 0.45, 2.6 - d * 0.3, rgb("e8d8ff"));
          ell(72 + s * (30 + d * 4), 144 - d * 0.5, 2.6 - d * 0.35, 1.8 - d * 0.2, rgb("d0b4f8"));
        }
      }, rgb("5a3490"));
    }
    const C = rgb("e8b8ff"), E = rgb("4a1c80");
    twinkle(t, 4, 38, 45, 9, C, E);
    twinkle(t, 20, 134, 34, 8, C, E);
    twinkle(t, 34, 137, 120, 7, C, E);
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
return sport_yoga_mat_hi;
},
function(){
const sport_kettlebell_blue_hi = (() => {
  // 青いケトルベル　12fps・48コマ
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

  const IRON = ramp("08103c 0e2064 143694 1c52c4 2a74e4 4ca0f6 90d0ff e4f8ff");
  const STEEL = ramp("2a2e46 4c5272 7a82a0 acb4ca dce2ee ffffff");
  const E = rgb("080c30");
  const ARCH = spline([[54, 74], [48, 54], [53, 37], [66, 30], [82, 28], [98, 30], [111, 37], [116, 54], [110, 74]], false, 8);
  const GRIP = spline([[62, 32], [72, 29], [82, 28], [92, 29], [102, 32]], false, 8);

  function handle() {
    part(() => path(ARCH, 9.4, IRON[5]), E);
    deco(() => {
      path(ARCH.map(p => [p[0] - 1.2, p[1] - 1.4]), 7, IRON[9]);
      path(ARCH.map(p => [p[0] - 2.2, p[1] - 2.6]), 4, IRON[13]);
      curve(ARCH.slice(4, 26).map(p => [p[0] - 4, p[1] - 3.6]), IRON[19], 2);
      curve(ARCH.slice(3, -3).map(p => [p[0] < 82 ? p[0] + 6.6 : p[0] + 5.2, p[1] + 5.6]), IRON[10]);
    });
    part(() => path(GRIP, 8.6, (u, v, x, y) => {
      const mid = 28 + ((u - 82) / 20) ** 2 * 4;
      const n = (v - mid) / 8.6;
      let l = 0.72 - 0.36 * n - 0.2 * n * n;
      if (n < -0.3 && n > -0.6) l += 0.24;
      // 滑り止めの綾目
      const a = mod(u + v, 4), b = mod(u - v, 4);
      if (a < 1 || b < 1) l -= 0.19; else if (a < 2 && b < 2) l += 0.1;
      return tone(STEEL, l, x, y);
    }), rgb("10142c"));
    // 握りの両端の継ぎ輪
    for (const s of [-1, 1]) {
      part(() => cap(82 + s * 21.5, 24.5, 82 + s * 19, 41, 2.2, 2.2, (u, v, x, y) => tone(IRON, 0.92 - (v - 24) * 0.04, x, y)), E);
    }
  }

  function bell() {
    part(() => {
      ell(58, 72, 12, 14, IRON[9], -0.5);
      ell(106, 72, 12, 14, IRON[5], 0.5);
    }, E);
    part(() => raster(32, 52, 132, 140, (u, v) => v <= 138 && ((u - 82) / 49) ** 2 + ((v - 100) / 46) ** 2 <= 1, (u, v, x, y) => {
      const p = (u - 82) / 49, q = (v - 100) / 46, d = p * p + q * q;
      let l = 0.12 + 0.72 * lamb(p * 0.96, q * 0.96);
      if (d > 0.74 && p + q > 0.45 && d < 0.93) l += 0.2;
      if (v > 133) l -= 0.14;
      const g = hash(Math.round(u), Math.round(v));
      if (g > 0.93) l += 0.07; else if (g < 0.06) l -= 0.07;
      return tone(IRON, l, x, y);
    }), E);
    deco(() => {
      // 光の映り込み
      ell(59, 81, 9, 6, IRON[17], -0.7);
      ell(57, 79, 5, 3.2, IRON[21], -0.7);
      ell(68, 71, 2.2, 1.8, WHITE);
      curve(spline([[52, 98], [50, 110], [55, 121]], false), IRON[13], 2);
      curve(spline([[96, 134], [113, 126], [124, 110]], false), IRON[15], 2);
      line(52, 135, 112, 135, IRON[4], 2);
    });
    // 中央の盛り上がった銘板
    part(() => ell(84, 101, 20, 20, (u, v, x, y) => {
      const p = (u - 84) / 20, q = (v - 101) / 20, d = Math.hypot(p, q);
      let l = 0.55 - (p + q) * 0.12;
      if (d > 0.82) l = 0.52 - (p + q) * 0.42;
      else if (d > 0.68) l = 0.45 + (p + q) * 0.28;
      return tone(IRON, l, x, y);
    }), IRON[3]);
    // 星の刻印
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.6 : 11;
      star.push([84 + Math.cos(a) * r, 102 + Math.sin(a) * r]);
    }
    part(() => poly(star, (u, v, x, y) => tone(STEEL, 0.95 - (u - 76) * 0.018 - (v - 92) * 0.016, x, y)), IRON[2]);
    line(84, 92, 84, 101, WHITE);
  }

  function scene(t) {
    const H = [0, 0, 0, 0, 1, 4, 9, 13, 15, 16, 16, 16, 16, 15, 12, 7, 2, 0, 0, 0, 0, 0, 0, 0];
    const k = t % 24, h = H[k];
    const sq = k === 17 ? 1 : k === 18 ? 0.65 : k === 19 ? 0.25 : k === 3 ? 0.45 : 0;
    stamp("k" + sq, () => tf({ px: 82, py: 140, sx: 1 + 0.07 * sq, sy: 1 - 0.08 * sq }, () => {
      handle();
      bell();
    }), 0, -h);
    const sweep = mod(t, 24) * 12 - 80;
    gleam(sweep, 8, 0.6);
    gleam(sweep + 12, 2, 0.6);
    outline();
    if (k >= 5 && k < 14) {
      part(() => {
        const len = k < 9 ? (k - 4) * 3 : (14 - k) * 3;
        for (const [x, y] of [[60, 142], [82, 146], [104, 142]]) line(x, y - Math.min(len, h), x, y, rgb("b8e8ff"), 2);
      }, rgb("2458b8"));
    }
    if (k >= 17 && k < 22) {
      const d = k - 17;
      part(() => {
        for (const s of [-1, 1]) {
          ell(82 + s * (48 + d * 3), 139 - d * 2, 4.4 - d * 0.6, 3.4 - d * 0.5, rgb("e4ecff"));
          ell(82 + s * (38 + d * 4), 144 - d, 3 - d * 0.4, 2.2 - d * 0.3, rgb("c4d0f4"));
        }
      }, rgb("4c5c9c"));
    }
    const C = rgb("8cd8ff"), W = rgb("102c80");
    twinkle(t, 8, 38, 42, 8, C, W);
    twinkle(t, 26, 132, 50, 9, C, W);
    twinkle(t, 40, 30, 96, 6, C, W);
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
return sport_kettlebell_blue_hi;
},
function(){
const sport_archery_target_hi = (() => {
  // アーチェリーの的　12fps・48コマ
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

  const RINGS = [
    [11.5, ramp("a86800 d89400 ffc010 ffd838 ffee80 fffbc8")],
    [22.5, ramp("6c0818 a41024 d42030 f23c40 ff6a5c ffa090")],
    [33.5, ramp("08306c 0c509c 1474c8 2496e8 50bcfc 98dcff")],
    [44.5, ramp("0c0a12 16131f 25212f 3a3546 545064 7a768c")],
    [57, ramp("8c88a0 b4b0c4 d8d5e0 efedf2 fcfbfd ffffff")]
  ];
  const STRAW = ramp("4a2c08 7a5010 a87a1c d4a630 eecc58 fce890");
  const FEA = ramp("0a1c70 1238a8 1c60d8 3090f8 68bcff c0e8ff");
  const WOOD = ramp("542810 8a4a1c b87430 dca050 f6cc80");
  const CX = 74, CY = 91;

  function board() {
    // わらの厚み
    part(() => ell(CX + 7, CY + 5, 56, 56, (u, v, x, y) => {
      const a = Math.atan2(v - CY - 5, u - CX - 7), r = Math.hypot(u - CX - 7, v - CY - 5);
      let l = 0.46 - Math.cos(a - 0.9) * 0.08 + (noise(a * 40, r * 0.18) - 0.5) * 0.6;
      if (mod(r, 6) < 1.2) l -= 0.14;
      return tone(STRAW, l, x, y);
    }), rgb("2a1604"));
    part(() => ell(CX, CY, 56, 56, (u, v, x, y) => {
      const dx = u - CX, dy = v - CY, r = Math.hypot(dx, dy);
      let i = 0;
      while (i < 4 && r > RINGS[i][0]) i++;
      const R = RINGS[i][1], inner = i ? RINGS[i - 1][0] : 0;
      let l = 0.62 - (dx + dy) * 0.0034;
      if (r - inner < 1.1 && i) l += i === 3 ? 0.4 : 0.22;
      else if (RINGS[i][0] - r < 1.1) l -= 0.18;
      // 同心円に巻いた表面の織り
      if (mod(r + noise(Math.atan2(dy, dx) * 14, r * 0.4) * 1.6, 3.8) < 1) l -= 0.09;
      l += (hash(x, y) - 0.5) * 0.08;
      return tone(R, l, x, y);
    }), rgb("1c1028"));
    deco(() => {
      const holes = [[-22, -12], [14, 27], [-6, -38], [31, 6], [-35, 20]];
      for (const h of holes) {
        ell(CX + h[0], CY + h[1], 1.4, 1.4, rgb("2a1c14"));
        dot(CX + h[0] + 1, CY + h[1] + 2, rgb("f8f0e0"));
      }
      curve(spline([[CX - 48, CY - 6], [CX - 38, CY - 33], [CX - 12, CY - 49]], false), WHITE, 2);
    });
  }

  function arrow(ang, flex) {
    tf({ x: CX, y: CY, r: ang }, () => {
      part(() => cap(1, 0, 90, 0, 1.7, 2.6, (u, v, x, y) => {
        let l = 0.76 - v * 0.2;
        if (noise(u * 0.12, v * 1.3) > 0.62) l -= 0.18;
        return tone(WOOD, l, x, y);
      }), rgb("26100a"));
      // 三枚の羽根
      const vane = (s, f) => {
        const pts = [[54, s * 2], [62, s * (12 + f * 0.3)], [68, s * (17 + f)], [89, s * (18 + f)], [85, s * 9], [82, s * 2]];
        part(() => poly(pts, (u, v, x, y) => {
          let l = (s < 0 ? 0.74 : 0.52) - (u - 56) * 0.004 - Math.abs(v) * 0.004;
          if (mod(u - Math.abs(v) * 0.95, 4.2) < 1.1) l -= 0.2;
          if (Math.abs(v) > 12.5 && Math.abs(v) < 14.6) l += 0.34;
          return tone(FEA, l, x, y);
        }), rgb("060c38"));
        line(63, s * (12 + f * 0.3), 68, s * (16 + f), FEA[14]);
        line(68, s * (16.4 + f), 87, s * (17.2 + f), FEA[13]);
      };
      vane(-1, flex);
      vane(1, -flex);
      part(() => poly([[55, -1], [62, -4], [87, -4.5], [86, 4.5], [62, 4]], (u, v, x, y) =>
        tone(FEA, 0.86 - (v + 4) * 0.075 - (mod(u, 4) < 1 ? 0.14 : 0), x, y)), rgb("060c38"));
      line(57, -0.5, 86, -0.5, WHITE);
      part(() => cap(89, 0, 95, 0, 3, 3, (u, v, x, y) => tone(RINGS[1][1], 0.7 - v * 0.14, x, y)), rgb("2a0408"));
      line(92, -1, 96, -1, rgb("400810"));
      line(50, -2.4, 50, 2.4, RINGS[0][1][9], 2);
    });
  }

  function scene(t) {
    const k = t % 24;
    const amp = 0.012 + 0.062 * Math.exp(-k / 6.5);
    const wob = amp * Math.sin(k * 2.35);
    const flex = (0.6 + 2.2 * Math.exp(-k / 8)) * Math.sin(k * 2.62 + 0.8);
    const jolt = k === 0 ? 2 : k === 1 ? 1 : 0;
    stamp("face", board, jolt, jolt >> 1);
    // 矢の影
    deco(() => {
      const ex = CX + 4 + Math.cos(-0.73 + wob) * 46, ey = CY + 9 + Math.sin(-0.73 + wob) * 40;
      cap(CX + 1, CY + 2, ex, ey, 1.2, 1.6, (u, v, x, y) => {
        const c = tgt[y * N + x];
        return c ? (c - ((c >>> 2) & 0x003f3f3f)) >>> 0 : 0;
      });
      ell(CX + 0.5, CY + 1, 4.4, 3.4, rgb("7a4a10"));
      ell(CX, CY, 2.8, 2.2, rgb("241008"));
    });
    arrow(-0.77 + wob, flex);
    outline();
    if (k < 5) {
      part(() => {
        for (let i = 0; i < 6; i++) {
          const a = 0.35 + i * TAU / 6, r0 = 8 + k * 2.6, r1 = r0 + 7 - k;
          line(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0, CX + Math.cos(a) * r1, CY + Math.sin(a) * r1, WHITE, 2);
        }
      }, rgb("7a4a00"));
    }
    const C = rgb("ffe45c"), E = rgb("704000");
    twinkle(t, 5, 26, 36, 8, C, E);
    twinkle(t, 29, 132, 130, 8, C, E);
    twinkle(t, 17, 98, 24, 6, rgb("8cd8ff"), rgb("103880"));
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
return sport_archery_target_hi;
},
function(){
const sport_gold_trophy_cup_hi = (() => {
  // 優勝トロフィー杯　12fps・48コマ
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

  const GOLD = ramp("4a1e04 7c3c04 ae6408 da900c f8bc18 ffdc48 fff09c fffce0");
  const BLK = ramp("07050c 120e1c 1f1a2e 322b46 4c4464 746c90");
  const RED = ramp("4c0414 84081c bc1428 e62c38 ff5c54 ff9c8c");
  const E = rgb("3a1402");
  const PROF = [[36, 37], [46, 36.5], [58, 34], [70, 28.5], [81, 20], [90, 11], [96, 7.5]];

  function width(v) {
    for (let i = 1; i < PROF.length; i++) {
      const a = PROF[i - 1], b = PROF[i];
      if (v <= b[0]) return a[1] + (b[1] - a[1]) * Math.max(0, v - a[0]) / (b[0] - a[0]);
    }
    return 7.5;
  }
  // 金属の縦方向の映り込み
  function metal(n, v) {
    const K = [[-1, 0.2], [-0.8, 0.55], [-0.62, 0.98], [-0.48, 0.9], [-0.3, 0.6], [-0.05, 0.56], [0.18, 0.34],
      [0.38, 0.28], [0.56, 0.52], [0.74, 0.82], [0.86, 0.56], [1, 0.26]];
    let l = 0.26;
    for (let i = 1; i < K.length; i++) {
      if (n <= K[i][0]) {
        l = K[i - 1][1] + (K[i][1] - K[i - 1][1]) * Math.max(0, n - K[i - 1][0]) / (K[i][0] - K[i - 1][0]);
        break;
      }
    }
    return l + (noise(n * 9, v * 0.09) - 0.5) * 0.1;
  }
  const gold = (cx, hw, shift = 0) => (u, v, x, y) => tone(GOLD, metal((u - cx) / hw, v) + shift, x, y);

  function handles() {
    for (const s of [-1, 1]) {
      const pts = spline([[82 + s * 33, 46], [82 + s * 49, 42], [82 + s * 56, 52], [82 + s * 52, 66], [82 + s * 40, 74], [82 + s * 24, 78]], false, 8);
      part(() => path(pts, 5.2, GOLD[s < 0 ? 9 : 6], 4), E);
      deco(() => {
        path(pts.map(p => [p[0] - 1, p[1] - 1.2]), 2.8, GOLD[s < 0 ? 14 : 11]);
        curve(pts.slice(4, -8).map(p => [p[0] - 1.8, p[1] - 2.6]), GOLD[19]);
      });
      part(() => ell(82 + s * 51, 66, 3.4, 3.4, orb(82 + s * 51, 66, 4, 4, GOLD, 0.2, 0.85)), E);
    }
  }

  function pedestal() {
    part(() => poly([[46, 130], [118, 130], [121, 134], [121, 147], [43, 147], [43, 134]], (u, v, x, y) => {
      let l = v < 134 ? 0.66 - (u - 60) * 0.003 : 0.42 - (u - 60) * 0.004 - (v - 134) * 0.01;
      if (noise((u + v) * 0.09, (u - v) * 0.28) > 0.66) l += 0.14;
      return tone(BLK, l, x, y);
    }), rgb("030208"));
    part(() => poly([[55, 118], [109, 118], [112, 122], [112, 130], [52, 130], [52, 122]], (u, v, x, y) => {
      let l = v < 122 ? 0.82 - (u - 60) * 0.004 : 0.5 - (u - 56) * 0.005;
      if (noise((u + v) * 0.11, (u - v) * 0.3) > 0.68) l += 0.12;
      return tone(BLK, l, x, y);
    }), rgb("030208"));
    deco(() => {
      line(44, 134.5, 120, 134.5, BLK[11]);
      line(53, 122.5, 111, 122.5, BLK[12]);
    });
    // 金の銘板
    part(() => poly([[64, 135], [100, 135], [100, 144], [64, 144]], (u, v, x, y) =>
      tone(GOLD, 0.88 - (u - 64) * 0.011 - (v - 135) * 0.028 + (mod(u - v, 22) < 5 ? 0.18 : 0), x, y)), E);
    line(72, 138, 92, 138, GOLD[4]);
    line(76, 141, 88, 141, GOLD[4]);
    for (const x of [67, 97]) dot(x, 139, GOLD[3], 2);
  }

  function cup(sweep) {
    part(() => poly([[72, 108], [92, 108], [101, 115], [103, 119], [61, 119], [63, 115]], gold(82, 22)), E);
    deco(() => line(63, 115.5, 101, 115.5, GOLD[18]));
    part(() => poly([[78, 94], [86, 94], [88, 101], [86, 106], [91, 110], [73, 110], [78, 106], [76, 101]], gold(82, 10)), E);
    part(() => ell(82, 101, 10.5, 5.4, gold(82, 10.5, 0.05)), E);
    part(() => raster(44, 36, 120, 97, (u, v) => v >= 36 && v <= 96 && Math.abs(u - 82) <= width(v), (u, v, x, y) => {
      let l = metal((u - 82) / width(v), v);
      if (v > 82) l -= (v - 82) * 0.01;
      if (v > 44 && v < 46.5) l -= 0.22;
      if (v >= 46.5 && v < 48) l += 0.16;
      const s = u + (v - 60) * 0.7 - sweep;
      if (s > 0 && s < 8) l += 0.3; else if (s > 12 && s < 15) l += 0.2;
      return tone(GOLD, l, x, y);
    }), E);
    // 月桂樹と星
    for (const s of [-1, 1]) {
      const stem = spline([[82 + s * 4, 78], [82 + s * 17, 72], [82 + s * 21, 60], [82 + s * 17, 52]], false, 6);
      curve(stem, GOLD[4]);
      for (let i = 2; i < stem.length; i += 4) {
        const p = stem[i];
        part(() => {
          ell(p[0] + s * 3, p[1] - 1, 3.6, 1.8, GOLD[s < 0 ? 17 : 13], -s * 0.9);
        }, GOLD[4]);
      }
    }
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.8 : 11.5;
      star.push([82 + Math.cos(a) * r, 62 + Math.sin(a) * r]);
    }
    part(() => poly(star, (u, v, x, y) => tone(GOLD, (u < 82 ? 0.98 : 0.74) - (v - 52) * 0.012, x, y)), GOLD[3]);
    // 口の部分
    part(() => ell(82, 36, 39, 7.6, (u, v, x, y) => tone(GOLD, 0.8 - (u - 62) * 0.006 - (v - 33) * 0.02, x, y)), E);
    part(() => ell(82, 35.5, 33, 4.8, (u, v, x, y) => tone(GOLD, 0.12 + (v - 31) * 0.055 + Math.max(0, u - 90) * 0.007, x, y)), GOLD[4]);
    curve(spline([[46, 37], [56, 41.5], [70, 43]], false), GOLD[20], 2);
    ell(62, 52, 2.4, 6, WHITE, 0.15);
    dot(61, 62, WHITE, 2);
  }

  function ribbon(f) {
    const edge = rgb("2c020a");
    for (const s of [-1, 1]) {
      const w = f * (s < 0 ? 1 : -0.7);
      part(() => poly(spline([[82 + s * 2, 95], [82 + s * 12, 102], [82 + s * 19 + w, 115], [82 + s * 24 + w * 1.4, 127],
        [82 + s * 17 + w * 1.4, 123], [82 + s * 12 + w * 1.4, 129], [82 + s * 9 + w, 115], [82, 100]], true, 4), (u, v, x, y) =>
        tone(RED, (s < 0 ? 0.68 : 0.5) + Math.sin(v * 0.24 + s) * 0.2 - (v - 95) * 0.003, x, y)), edge);
    }
    for (const s of [-1, 1]) {
      part(() => poly(spline([[82, 93], [82 + s * 9, 85], [82 + s * 20, 86], [82 + s * 21, 96], [82 + s * 11, 100], [82, 97]], true, 5), (u, v, x, y) =>
        tone(RED, 0.72 - (v - 86) * 0.026 - Math.abs(u - 82 - s * 12) * 0.016, x, y)), edge);
      curve(spline([[82 + s * 5, 94], [82 + s * 11, 91], [82 + s * 16, 92]], false), RED[3], 2);
    }
    part(() => ell(82, 95, 5.6, 5, orb(82, 95, 7, 6.4, RED, 0.3, 0.75)), edge);
  }

  function scene(t) {
    const a = t / 24 * TAU;
    const dy = -Math.round(2.4 * Math.max(0, Math.sin(a)));
    stamp("base", pedestal);
    tf({ y: dy }, () => {
      handles();
      cup(mod(t, 24) * 8 - 8 + 24);
      ribbon(2.4 * Math.sin(a * 2));
    });
    outline();
    const C = rgb("ffe04c"), W = rgb("8a4c00");
    twinkle(t, 0, 130, 27, 12, C, W);
    twinkle(t, 12, 32, 33, 10, C, W);
    twinkle(t, 24, 136, 90, 9, C, W);
    twinkle(t, 36, 30, 98, 9, C, W);
    twinkle(t, 6, 80, 18, 7, C, W);
    twinkle(t, 30, 104, 16, 7, C, W);
    twinkle(t, 18, 107, 66, 6, C, W);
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
return sport_gold_trophy_cup_hi;
},
function(){
const toy_wooden_horse_hi = (() => {
  // 木馬のゆりかご　12fps・48コマ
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

  const WOOD = ramp("4a200c 743814 9c5420 c47830 e29c4c f4be74 ffdea4");
  const FARW = ramp("2e1208 4a2010 6a3016 8c4620 ac602e c88044 e0a466");
  const ROCK = ramp("46140c 6e2412 963818 bc5222 da7436 f09c58 ffc88c");
  const MANE = ramp("1c0a08 381610 5a2614 7e3a1a a25426 c47838");
  const RED = ramp("52061a 8a0a22 c01830 e83440 ff6458 ffa494");
  const GOLD = ramp("8a5200 c48400 f2b414 ffd848 fff4a8");
  const E = rgb("2a0e06");

  // 木目のある面
  function grain(R, base, flow) {
    return (u, v, x, y) => {
      let l = base - (u - 80) * 0.0017 - (v - 88) * 0.0038;
      const g = mod((flow ? u * 0.95 - v * 0.3 : v + u * 0.08) + noise(u * 0.07, v * 0.11) * 7, 6);
      if (g < 1.1) l -= 0.12; else if (g < 2.2) l += 0.05;
      if (hash(Math.round(u * 0.9), Math.round(v * 0.9)) > 0.955) l -= 0.1;
      return tone(R, l, x, y);
    };
  }
  function tubeWood(x0, y0, x1, y1, r, R, base) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    return (u, v, x, y) => {
      let n = ((u - x0) * -dy + (v - y0) * dx) / L / r;
      if (dy < 0) n = -n;
      let l = base + n * 0.28 - n * n * 0.14;
      if (mod(n * r * 1.3 + noise(u * 0.06, v * 0.09) * 6, 5) < 0.9) l -= 0.11;
      return tone(R, l, x, y);
    };
  }

  function rocker(R, dx, dy, base) {
    const pts = spline([[17 + dx, 117 + dy], [28 + dx, 131 + dy], [50 + dx, 140 + dy], [80 + dx, 143 + dy], [110 + dx, 140 + dy], [134 + dx, 131 + dy], [147 + dx, 116 + dy]], false, 9);
    part(() => path(pts, 5, R[9]), E);
    deco(() => {
      path(pts.map(p => [p[0], p[1] - 2]), 2.4, R[Math.round(base * 18)]);
      curve(pts.map(p => [p[0], p[1] - 3.6]), R[Math.min(18, Math.round(base * 18) + 4)]);
      curve(pts.map(p => [p[0], p[1] + 2.6]), R[5]);
    });
    for (const p of [pts[0], pts[pts.length - 1]]) {
      part(() => ell(p[0], p[1], 6.4, 6.4, orb(p[0], p[1], 7, 7, R, 0.2, 0.8)), E);
      dot(p[0] - 2, p[1] - 3, R[17], 2);
    }
  }

  function leg(x0, y0, x1, y1, R, base) {
    part(() => cap(x0, y0, x1, y1, 7.4, 5.4, tubeWood(x0, y0, x1, y1, 7, R, base)), E);
    const bx = x0 + (x1 - x0) * 0.82, by = y0 + (y1 - y0) * 0.82;
    part(() => cap(bx, by, x1, y1, 6.6, 6.2, tubeWood(x0, y0, x1, y1, 7, MANE, base)), E);
  }

  function tail(sw) {
    const strands = [[-9, 24, 0], [-4, 30, 3], [1, 33, -2]];
    strands.forEach((s, i) => {
      const pts = spline([[47, 82], [32 + s[0] * 0.2, 80 + s[2]], [25 + s[0] + sw * 0.5, 94 + s[2]], [30 + s[0] + sw, 92 + s[1]]], false, 8);
      part(() => path(pts, 5, MANE[7 + i * 3], 1.2), E);
      curve(pts.slice(3, -4).map(p => [p[0] - 1, p[1] - 1.4]), MANE[11 + i * 2]);
    });
  }

  function horse(sw) {
    rocker(FARW, -5, -11, 0.45);
    leg(62, 94, 48, 126, FARW, 0.5);
    leg(96, 92, 108, 126, FARW, 0.46);
    tail(sw);
    rocker(ROCK, 0, 0, 0.66);
    // 首
    part(() => poly(spline([[86, 82], [94, 62], [100, 46], [110, 38], [122, 46], [118, 66], [116, 90], [100, 96]], true, 5), grain(WOOD, 0.7, true)), E);
    // 胴
    part(() => path([[58, 89], [80, 91], [100, 89]], 20, grain(WOOD, 0.66, false)), E);
    deco(() => {
      curve(spline([[46, 80], [58, 72], [76, 74], [96, 71], [108, 77]], false), WOOD[16], 2);
      curve(spline([[44, 98], [60, 108], [84, 109], [104, 103]], false), WOOD[5], 2);
      curve(spline([[99, 79], [106, 90], [100, 102]], false), WOOD[5]);
      curve(spline([[55, 84], [49, 93], [54, 103]], false), WOOD[5]);
      ell(104, 96, 4, 3, WOOD[7]); ell(104, 96, 2.2, 1.5, WOOD[4]);
    });
    leg(56, 98, 40, 135, WOOD, 0.66);
    leg(100, 98, 118, 135, WOOD, 0.62);
    for (const [x, y] of [[56, 98], [100, 98]]) {
      part(() => ell(x, y, 4.2, 4.2, orb(x, y, 5, 5, GOLD, 0.25, 0.8)), E);
      dot(x - 1, y - 2, GOLD[12], 2);
    }
    // 鞍の下の飾り布
    part(() => poly(spline([[58, 74], [76, 70], [94, 72], [96, 90], [86, 100], [74, 102], [62, 98], [56, 88]], true, 4), (u, v, x, y) =>
      tone(GOLD, 0.82 - (u - 56) * 0.007 - (v - 70) * 0.008, x, y)), E);
    part(() => poly(spline([[60, 75], [76, 72], [91, 74], [92, 88], [84, 96], [74, 98], [64, 94], [59, 86]], true, 4), (u, v, x, y) =>
      tone(RED, 0.72 - (u - 60) * 0.006 - (v - 74) * 0.011 + (mod(u + v, 8) < 1 || mod(u - v, 8) < 1 ? 0.14 : 0), x, y)), RED[3]);
    for (let i = 0; i < 8; i++) {
      const x = 61 + i * 4.6, y = 97 + Math.sin(i / 7 * Math.PI) * 6;
      part(() => cap(x, y, x + sw * 0.25, y + 4, 1.4, 1, GOLD[i % 2 ? 9 : 6]), E);
    }
    // 鞍
    part(() => poly(spline([[60, 66], [66, 70], [78, 72], [88, 64], [94, 70], [90, 80], [74, 82], [62, 78]], true, 5), (u, v, x, y) =>
      tone(RED, 0.9 - (v - 66) * 0.035 - (u - 60) * 0.005, x, y)), E);
    curve(spline([[62, 69], [68, 73], [78, 74], [88, 67]], false), RED[13], 2);
    curve(spline([[63, 78], [74, 80], [88, 79]], false), GOLD[9], 2);
    // あぶみ
    part(() => cap(77, 80, 78, 103, 1.8, 1.8, MANE[9]), E);
    part(() => path([[78, 103], [71, 114], [86, 114], [78, 103]], 1.7, (u, v, x, y) => tone(GOLD, 0.95 - (u - 71) * 0.025 - (v - 103) * 0.025, x, y)), E);
    part(() => cap(71, 115, 86, 115, 2, 2, GOLD[5]), E);
    // たてがみ
    const locks = [[107, 38, 92, 43], [101, 45, 86, 53], [97, 54, 82, 62], [94, 62, 79, 72], [92, 70, 80, 80]];
    locks.forEach((k, i) => {
      const pts = spline([[k[0] + 3, k[1]], [(k[0] + k[2]) / 2, k[3] - 8], [k[2] + sw * 0.35, k[3] + 1]], false, 8);
      part(() => path(pts, 5.4, MANE[i % 2 ? 7 : 10], 1), E);
      curve(pts.slice(2, -3).map(p => [p[0], p[1] - 2]), MANE[i % 2 ? 11 : 14]);
    });
    // 耳（奥）
    part(() => poly([[116, 40], [124, 19], [129, 40]], grain(FARW, 0.55, true)), E);
    // 頭
    part(() => {
      ell(113, 49, 14, 13, grain(WOOD, 0.76, true));
      cap(114, 50, 134, 63, 12.4, 8.4, grain(WOOD, 0.73, true));
    }, E);
    part(() => ell(134.5, 64, 8.6, 8, (u, v, x, y) => tone(WOOD, 0.98 - (u - 126) * 0.02 - (v - 58) * 0.026, x, y), 0.6), WOOD[4]);
    ell(138, 61, 1.8, 2.2, MANE[2], 0.5);
    curve(spline([[127, 71], [133, 70], [141, 67]], false), MANE[3]);
    part(() => poly([[105, 42], [106, 21], [117, 38]], grain(WOOD, 0.74, true)), E);
    part(() => poly([[108, 38], [108.5, 27], [114, 37]], RED[11]), WOOD[5]);
    part(() => ell(117, 49, 4.2, 5, rgb("1c0c14")), WOOD[4]);
    dot(115, 46, WHITE, 2);
    dot(119, 51, rgb("e8c8b8"));
    curve(spline([[111, 43], [117, 40.5], [123, 44]], false), MANE[4], 2);
    ell(121, 58, 3.6, 2, RED[12]);
    // 前髪と手綱
    part(() => path(spline([[113, 37], [120, 35], [126, 42 - sw * 0.2]], false, 6), 4, MANE[10], 1), E);
    curve(spline([[132, 55], [124, 72], [108, 76], [94, 68]], false), RED[5], 2);
    curve(spline([[126, 56], [130, 66], [127, 72]], false), RED[8], 3);
    part(() => ell(127, 57, 2.2, 2.2, GOLD[9]), E);
    // 頭を貫く持ち手
    part(() => cap(109, 57, 104, 55, 4.6, 4.6, tubeWood(109, 57, 104, 55, 4.6, FARW, 0.6)), E);
    part(() => ell(103.5, 55, 5.4, 5.4, orb(103.5, 55, 6.2, 6.2, ROCK, 0.34, 0.76)), E);
    ell(103.5, 55, 2, 2, ROCK[6]);
    dot(100.5, 51.5, WHITE, 2);
  }

  function scene(t) {
    const a = t / 24 * TAU, s = Math.sin(a);
    // 揺れを7段階にして、同じ姿勢は一度だけ描く
    const lean = Math.round(3 * s);
    stamp("h" + lean, () => tf({ x: lean, r: lean * 0.037, px: 82, py: 112, sx: 0.93, sy: 0.93 }, () => horse(-lean * 1.6)));
    outline();
    const C = rgb("ffe45c"), W = rgb("704000");
    twinkle(t, 4, 30, 40, 9, C, W);
    twinkle(t, 20, 68, 30, 7, C, W);
    twinkle(t, 34, 143, 96, 7, C, W);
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
return toy_wooden_horse_hi;
},
function(){
const toy_plush_cat_calico_hi = (() => {
  // 三毛猫ぬいぐるみ　12fps・48コマ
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

  const FUR = ramp("76688e a296b4 ccc2d6 e8e2ea f8f4f2 ffffff");
  const ORG = ramp("6c2a0c 9c4612 c8681c e68a2c faae4c ffd288");
  const BLK = ramp("0e0a18 1c1628 2e263c 463c56 645874 8a7e98");
  const PINK = ramp("a83868 d4587e f67c94 ffa4ae ffccca");
  const RED = ramp("5c0418 940a24 cc1c34 f23c44 ff7464 ffb0a0");
  const E = rgb("3a2448");

  // 布地の色分け：三毛のブチ
  function coat(u, v, x, y, l, orange, black) {
    const jit = (noise(u * 0.16, v * 0.16) - 0.5) * 0.5 + (noise(u * 0.55, v * 0.55) - 0.5) * 0.2;
    let R = FUR;
    for (const p of orange) if (((u - p[0]) / p[2]) ** 2 + ((v - p[1]) / p[3]) ** 2 + jit < 1) R = ORG;
    for (const p of black) if (((u - p[0]) / p[2]) ** 2 + ((v - p[1]) / p[3]) ** 2 + jit < 1) R = BLK;
    // 短い毛の流れ
    const h = noise(u * 0.85 + v * 0.3, v * 0.36 - u * 0.12);
    l += (h - 0.5) * 0.26 + (hash(Math.round(u), Math.round(v)) > 0.92 ? 0.08 : 0);
    if (R === BLK) l -= 0.1;
    return tone(R, l, x, y);
  }
  function furry(cx, cy, rx, ry, orange, black, base = 0.3) {
    const hit = (u, v) => {
      const p = (u - cx) / rx, q = (v - cy) / ry, d = Math.hypot(p, q);
      if (d < 0.94) return true;
      if (d > 1.07) return false;
      const a = Math.atan2(q, p);
      return d <= 0.975 + noise(a * rx * 0.34, cy) * 0.09;
    };
    part(() => raster(cx - rx * 1.1, cy - ry * 1.1, cx + rx * 1.1, cy + ry * 1.1, hit, (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry;
      let l = base + 0.7 * lamb(p * 0.9, q * 0.9);
      if (p * p + q * q > 0.7 && p + q > 0.5) l += 0.1;
      return coat(u, v, x, y, l, orange, black);
    }), E);
  }

  function tail(sw) {
    const pts = spline([[104, 128], [126, 132], [138, 120 - sw * 0.3], [133 + sw * 0.6, 104], [139 + sw, 91]], false, 9);
    part(() => path(pts, 9.4, (u, v, x, y) => {
      let l = 0.82 - (u - 120) * 0.009 - (v - 108) * 0.005;
      return coat(u, v, x, y, l, [[139, 122, 15, 14]], [[136 + sw, 92, 15, 13]]);
    }, 7.6), E);
  }

  function body() {
    furry(80, 112, 33, 31, [[54, 108, 17, 20]], [[108, 124, 19, 17]], 0.34);
    deco(() => {
      curve(spline([[62, 122], [66, 136], [76, 141]], false), FUR[6], 2);
      curve(spline([[98, 122], [94, 136], [84, 141]], false), FUR[6], 2);
    });
    for (const [x, s] of [[55, -1], [105, 1]]) {
      furry(x, 135, 17, 11.5, s < 0 ? [] : [[116, 132, 12, 10]], [], 0.42);
      part(() => ell(x + s * 2, 137, 6, 4.4, orb(x + s * 2, 137, 7, 5.4, PINK, 0.34, 0.66)), PINK[2]);
      for (let i = -1; i <= 1; i++) ell(x + s * 2 + i * 6, 130.5 + Math.abs(i), 2.3, 2, PINK[9]);
    }
    for (const s of [-1, 1]) {
      part(() => cap(80 + s * 22, 100, 80 + s * 12, 123, 9.6, 8.6, (u, v, x, y) =>
        coat(u, v, x, y, 0.88 - (u - 70) * 0.004 - (v - 100) * 0.008 - (s > 0 ? 0.08 : 0), s < 0 ? [[54, 100, 13, 12]] : [], [])), E);
      for (let i = -1; i <= 1; i += 2) curve([[80 + s * 12 + i * 3, 126], [80 + s * 12 + i * 3.2, 131]], FUR[3]);
    }
  }

  function ribbon(sw) {
    const edge = rgb("34020e");
    for (const s of [-1, 1]) {
      part(() => poly([[80 + s * 2, 100], [80 + s * 7 + sw * 0.4, 114], [80 + s * 12 + sw, 119], [80 + s * 14 + sw * 0.5, 111], [80 + s * 8, 99]], (u, v, x, y) =>
        tone(RED, 0.66 - (v - 100) * 0.014 - (s > 0 ? 0.14 : 0), x, y)), edge);
      part(() => poly(spline([[80, 97], [80 + s * 10, 89], [80 + s * 21, 90], [80 + s * 22, 101], [80 + s * 11, 105], [80, 101]], true, 5), (u, v, x, y) =>
        tone(RED, 0.82 - (v - 90) * 0.028 - Math.abs(u - 80 - s * 13) * 0.014, x, y)), edge);
      curve(spline([[80 + s * 5, 98], [80 + s * 12, 95], [80 + s * 17, 96]], false), RED[3], 2);
    }
    part(() => ell(80, 99, 6, 5.6, orb(80, 99, 7, 7, RED, 0.3, 0.75)), edge);
    dot(77, 96, WHITE, 2);
  }

  function ear(s, orange, black, tw) {
    const tipx = 80 + s * (38 + tw), tipy = 17 - tw;
    const pts = spline([[80 + s * 40, 52], [tipx + s, tipy + 8], [tipx, tipy], [tipx - s * 7, tipy + 2], [80 + s * 9, 32]], false, 7);
    pts.push([80 + s * 24, 56]);
    part(() => poly(pts, (u, v, x, y) => coat(u, v, x, y, 0.84 - (u - 40) * 0.0032 - (v - 16) * 0.005, orange, black)), E);
    part(() => poly([[80 + s * 34, 42], [tipx - s * 3, tipy + 8], [80 + s * 17, 35]], (u, v, x, y) =>
      tone(PINK, 0.9 - (v - 22) * 0.014, x, y)), PINK[2]);
    for (let i = 0; i < 3; i++) line(80 + s * (20 + i * 4), 37 + i * 2, 80 + s * (26 + i * 3), 29 + i * 3, FUR[13]);
  }

  function eyes(x, shut) {
    if (shut) {
      curve(spline([[x - 6.5, 67], [x, 71], [x + 6.5, 67]], false), rgb("241030"), 2);
      return;
    }
    part(() => ell(x, 68, 6.4, 7.6, (u, v, i, j) => {
      const q = (v - 68) / 7.6;
      return tone(BLK, q < 0.2 ? 0.02 : 0.02 + (q - 0.2) * 0.9, i, j);
    }), rgb("1a0a24"));
    ell(x - 2, 64.6, 2.6, 2.8, WHITE);
    dot(x + 2, 71, WHITE, 2);
    dot(x - 3, 71.5, rgb("8c88c8"));
  }

  function head(t) {
    const tw = t >= 20 && t < 26 ? [1, 3, 4, 3, 1, 0][t - 20] : 0;
    const orange = [[46, 40, 27, 27]], black = [[118, 38, 23, 24]];
    ear(-1, orange, black, 0);
    ear(1, orange, black, tw);
    furry(80, 63, 43, 36, orange, black, 0.34);
    deco(() => {
      for (let v = 29; v < 52; v += 6) line(80, v, 80, v + 3, FUR[5]);
      curve(spline([[52, 44], [60, 36], [72, 32]], false), ORG[15], 2);
    });
    part(() => ell(80, 80, 17, 11.5, (u, v, x, y) => coat(u, v, x, y, 0.98 - (u - 64) * 0.005 - (v - 70) * 0.009, [], [])), 0);
    const shut = t >= 34 && t < 37;
    eyes(62, shut);
    eyes(98, shut);
    part(() => poly(spline([[75, 74], [80, 73], [85, 74], [83, 77.5], [80, 79.5], [77, 77.5]], true, 4), PINK[7]), PINK[1]);
    dot(77, 74, PINK[12], 2);
    const lip = rgb("5a2848");
    curve([[80, 80], [80, 83]], lip);
    curve(spline([[72, 82], [74, 85.5], [78, 85.5], [80, 83], [82, 85.5], [86, 85.5], [88, 82]], false), lip, 1);
    for (const s of [-1, 1]) {
      deco(() => ell(80 + s * 29, 79, 7, 4, (u, v, x, y) => (x + y) % 2 ? PINK[8] : PINK[11]));
      for (let i = -1; i <= 1; i++) {
        curve(spline([[80 + s * 22, 80 + i * 3], [80 + s * 35, 79 + i * 5], [80 + s * 47, 80 + i * 8]], false), rgb("8c7ca0"));
      }
      for (let i = 0; i < 3; i++) dot(80 + s * (11 + i * 3), 79 + (i % 2) * 3, rgb("a090b0"));
    }
  }

  function scene(t) {
    const a = t / 48 * TAU;
    const sw = Math.round(3 * Math.sin(a * 2)) * 2.4;
    const lean = Math.round(4 * Math.sin(a)), tilt = 0.024 * lean;
    const bob = Math.round(Math.max(0, Math.sin(a * 4)));
    const face = t >= 34 && t < 37 ? 34 : t >= 20 && t < 26 ? t : 0;
    stamp("tail" + sw, () => tf({ x: -5 }, () => tail(sw)));
    stamp("body", () => tf({ x: -5 }, body));
    stamp("head" + lean + "_" + face, () => tf({ x: -5 }, () => tf({ r: tilt, px: 80, py: 98 }, () => head(face))), 0, bob);
    tf({ x: -5 }, () => tf({ r: tilt * 0.35, px: 80, py: 99 }, () => ribbon(Math.round(Math.sin(a * 2 + 1) * 3))));
    outline();
    const C = rgb("ff9cc0"), W = rgb("7a1c48");
    twinkle(t, 6, 20, 80, 7, C, W);
    twinkle(t, 26, 137, 57, 8, C, W);
    twinkle(t, 38, 80, 12, 6, C, W);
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
return toy_plush_cat_calico_hi;
}
]);
