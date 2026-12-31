window.pixelBatch("8621-hi",[
function(){
const sci_bernoulli_ball_funnel_hi = (() => {
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let T = screen;
  const stamp = new Int32Array(N * N), list = new Int32Array(N * N);
  let gen = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = { u: 0, v: 0, nx: 0, ny: 0, nz: 1 };
  const LX = -0.50, LY = -0.62, LZ = 0.605, HX = -0.28, HY = -0.35, HZ = 0.894;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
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
  function tone(r, v, x, y) {
    const i = Math.floor(v * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    T[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) / 2), Math.round(y - (w - 1) / 2), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  function bez(a, b, c, d, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function spark(x, y, s, c, core = rgb("ffffff")) {
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= s; i++) {
      const k = i <= s / 2 ? core : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    if (s > 3) { px(x + 1, y + 1, c); px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    px(x, y, core);
  }
  function ell(cx, cy, rx, ry, rot = 0) {
    const cr = Math.cos(rot), sr = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    return {
      x0: cx - m, y0: cy - m, x1: cx + m, y1: cy + m,
      hit(x, y, o) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * cr + dy * sr) / ax, v = (dy * cr - dx * sr) / ay, d = u * u + v * v;
        if (d > 1) return false;
        o.u = u; o.v = v; o.nx = u * cr - v * sr; o.ny = u * sr + v * cr; o.nz = Math.sqrt(1 - d);
        return true;
      }
    };
  }
  function tube(p, rf) {
    const rad = typeof rf === "number" ? () => rf : rf;
    const seg = [];
    let total = 0, mr = 0;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i + 1 < p.length; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], l = Math.hypot(dx, dy) || 0.01;
      seg.push([p[i][0], p[i][1], dx, dy, l, total]);
      total += l;
    }
    for (let i = 0; i <= 20; i++) mr = Math.max(mr, rad(i / 20));
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    return {
      x0: x0 - mr, y0: y0 - mr, x1: x1 + mr, y1: y1 + mr,
      hit(x, y, o) {
        let best = 9;
        for (let i = 0; i < seg.length; i++) {
          const s = seg[i];
          let k = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4]);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const ex = x - s[0] - s[2] * k, ey = y - s[1] - s[3] * k;
          if (Math.abs(ex) > mr + 0.5 || Math.abs(ey) > mr + 0.5) continue;
          const along = s[5] + s[4] * k, r = rad(along / total) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d < best) {
            best = d; o.u = along; o.v = s[2] * ey - s[3] * ex < 0 ? -d : d;
            o.nx = ex / r; o.ny = ey / r;
          }
        }
        if (best > 1) return false;
        o.nz = Math.sqrt(1 - best * best);
        return true;
      }
    };
  }
  function poly(p, bev = 0) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    return {
      x0, y0, x1, y1,
      hit(x, y, o) {
        let inside = false, best = 1e9, bx = 0, by = 0;
        const sy = y + 0.01, sx = x + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[j], b = p[i];
          if ((a[1] > sy) !== (b[1] > sy) && sx < (b[0] - a[0]) * (sy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
          if (bev) {
            const dx = b[0] - a[0], dy = b[1] - a[1];
            let k = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
            k = k < 0 ? 0 : k > 1 ? 1 : k;
            const ex = a[0] + dx * k - x, ey = a[1] + dy * k - y, d = ex * ex + ey * ey;
            if (d < best) { best = d; bx = ex; by = ey; }
          }
        }
        if (!inside) return false;
        o.u = x; o.v = y; o.nx = 0; o.ny = 0; o.nz = 1;
        if (bev) {
          const d = Math.sqrt(best);
          if (d < bev && d > 0.001) {
            const k = (1 - d / bev) * 0.9;
            o.nx = bx / d * k; o.ny = by / d * k; o.nz = Math.sqrt(1 - k * k);
          }
        }
        return true;
      }
    };
  }
  function box(x, y, w, h, bev = 0) {
    return poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], bev);
  }
  function paint(s, m, ol) {
    const r = m.r, b = m.b === undefined ? 0.55 : m.b, k = m.k === undefined ? 0.6 : m.k;
    const g = m.g === undefined ? 0.18 : m.g, sp = m.s || 0, t = m.t, c = m.c;
    const ax = Math.max(2, Math.floor(s.x0)), bx = Math.min(N - 3, Math.ceil(s.x1));
    const ay = Math.max(2, Math.floor(s.y0)), by = Math.min(N - 3, Math.ceil(s.y1));
    const mx = (s.x0 + s.x1) / 2, my = (s.y0 + s.y1) / 2;
    const w = Math.max(1, s.x1 - s.x0), h = Math.max(1, s.y1 - s.y0);
    let n = 0;
    gen++;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        if (!s.hit(x, y, O)) continue;
        const i = y * N + x;
        stamp[i] = gen; list[n++] = i;
        if (c) {
          const cc = c(x, y, O);
          if (cc) { T[i] = cc; continue; }
        }
        let v = b + k * (O.nx * LX + O.ny * LY + O.nz * LZ - LZ) - g * ((x - mx) / w + (y - my) / h);
        if (sp) {
          const d = O.nx * HX + O.ny * HY + O.nz * HZ;
          if (d > 0.8) v += sp * Math.pow(d, 24);
        }
        if (t) v += t(x, y, O);
        T[i] = tone(r, v, x, y);
      }
    }
    if (ol) {
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (stamp[i - 1] !== gen || stamp[i + 1] !== gen || stamp[i - N] !== gen || stamp[i + N] !== gen) T[i] = ol;
      }
    }
  }
  function rim(c) {
    let n = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!T[i] && (T[i - 1] || T[i + 1] || T[i - N] || T[i + N])) list[n++] = i;
      }
    }
    for (let j = 0; j < n; j++) T[list[j]] = c;
  }
  function bounds(L) {
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!L[y * N + x]) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function lay(fn) {
    const L = new Uint32Array(N * N), prev = T;
    T = L; fn(); T = prev;
    return bounds(L);
  }
  function blit(L, dx = 0, dy = 0) {
    const b = L.bb;
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = b[1]; y <= b[3]; y++) {
      const ty = y + dy;
      if (ty < 2 || ty > N - 3) continue;
      for (let x = b[0]; x <= b[2]; x++) {
        const c = L[y * N + x], tx = x + dx;
        if (c && tx >= 2 && tx <= N - 3) T[ty * N + tx] = c;
      }
    }
  }
  function blitRot(L, ax, ay, ang, dx = 0, dy = 0) {
    const b = L.bb, c = Math.cos(ang), s = Math.sin(ang);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]]) {
      const X = ax + (q[0] - ax) * c - (q[1] - ay) * s + dx, Y = ay + (q[0] - ax) * s + (q[1] - ay) * c + dy;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x - dx - ax, v = y - dy - ay;
        const sx = Math.round(ax + u * c + v * s), sy = Math.round(ay - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const k = L[sy * N + sx];
        if (k) T[y * N + x] = k;
      }
    }
  }
  function glint(L, pos, width, amt, dx = 0, dy = 0) {
    const b = L.bb, white = rgb("fffdf0");
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const d = Math.abs(x + y * 0.6 - pos);
        if (d > width || !L[y * N + x]) continue;
        const i = (y + dy) * N + x + dx, c = T[i];
        if (c && (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 170) T[i] = mix(c, white, d < width * 0.45 ? amt : amt * 0.5);
      }
    }
  }
  function anim(total, render) {
    return function (frame = 0) {
      const f = ((Math.floor(frame) % total) + total) % total;
      screen.fill(0);
      T = screen;
      render(f, f / total);
      ctx.putImageData(image, 0, 0);
      return canvas;
    };
  }

  // ベルヌーイの実験：逆さのガラス漏斗に吸いついて浮く白い球
  const OL = rgb("1e2e4a");
  const glass = ramp("3c6088 5c86ac 86b0d0 b6d8ec e0f4fc ffffff");
  const ballc = ramp("70789c 9ca4c2 c8cee2 eceff8 ffffff");
  const air = ramp("14589c 2088cc 3cb8e8 84dcf8 d4f6ff");
  const rubber = ramp("7a2410 ac3a16 d85a1e f08638 ffb466");

  function halfW(y) {
    if (y < 52) return 7;
    const k = (y - 52) / 56;
    return 7 + 50 * Math.pow(k, 0.85);
  }
  const back = lay(() => {
    // ガラス内側の淡い映り込み
    for (let y = 54; y <= 107; y++) {
      const w = halfW(y);
      for (let x = Math.ceil(82 - w + 3); x <= 82 + w - 3; x++) {
        const u = (x - 82) / w;
        if (Math.abs(u) > 0.72 && (x + y) % 2 === 0) px(x, y, glass[u < 0 ? 4 : 3]);
        else if (Math.abs(u) > 0.5 && (x + y * 2) % 4 === 0) px(x, y, glass[4]);
      }
    }
  });
  const front = lay(() => {
    // 漏斗の壁
    for (let y = 36; y <= 108; y++) {
      const w = Math.round(halfW(y)), wn = Math.round(halfW(y + 1));
      const span = Math.max(1, wn - w + 1);
      for (let i = 0; i < span; i++) {
        for (const s of [-1, 1]) {
          const x = 82 + s * (w + i);
          px(x + s, y, OL);
          px(x, y, glass[s < 0 ? 3 : 1]);
          px(x - s, y, glass[s < 0 ? 5 : 2]);
          px(x - s * 2, y, glass[s < 0 ? 2 : 3]);
        }
      }
    }
    // 口縁（奥と手前の楕円）
    for (let a = 0; a < TAU; a += 0.006) {
      const x = 82 + Math.cos(a) * 58, y = 108 + Math.sin(a) * 10;
      const near = a < Math.PI;
      px(x, y - 1, near ? glass[5] : glass[2]);
      px(x, y, near ? glass[3] : glass[1]);
      px(x, y + 1, near ? glass[1] : glass[0]);
      if (near) px(x, y + 2, OL);
    }
    // 長い反射
    for (let y = 62; y < 102; y++) {
      const x = 82 - halfW(y) + 7;
      if (y < 88 || y > 93) { px(x, y, glass[5]); px(x + 1, y, glass[4]); }
      if (y > 74 && y < 96) px(82 + halfW(y) - 8, y, glass[4]);
    }
    // 管とゴムの吹き口
    paint(box(75, 20, 15, 18, 1), { r: glass, c: x => glass[x < 78 ? 3 : x < 80 ? 5 : x < 86 ? 4 : 2] }, OL);
    paint(tube(bez([82, 22], [82, 2], [112, 6], [136, 22], 16), 6.5), { r: rubber, b: 0.55, k: 0.85, s: 0.4, t: (x, y, o) => (o.u % 9 < 1.4 ? -0.18 : 0) }, OL);
    paint(tube([[134, 21], [146, 30]], 8), { r: ramp("2c3450 4c5878 7884a4 b0bcd4 eef2fa"), b: 0.55, k: 0.85, s: 0.4 }, OL);
    disc(146, 30, 4, OL); disc(146, 30, 2.4, glass[0]);
    paint(box(73, 18, 19, 7, 3), { r: rubber, b: 0.5, k: 0.8 }, OL);
    paint(box(73, 35, 19, 5, 2), { r: glass, b: 0.5 }, OL);
  });

  function stream(p, t, offset) {
    let len = 0;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.ceil(l * 1.5);
      for (let j = 0; j < n; j++) {
        const s = len + l * j / n;
        const ph = (((s - t * 72 + offset) % 18) + 18) % 18;
        if (ph > 11) continue;
        const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n;
        px(x, y, air[ph > 8 ? 3 : ph > 3 ? 2 : 1]);
        if (ph > 4) px(x + 1, y, air[ph > 8 ? 3 : 1]);
      }
      len += l;
    }
  }

  return anim(48, (f, t) => {
    blit(back);
    blit(front);
    const bx = Math.round(Math.sin(t * TAU * 6) * 1.6 + Math.sin(t * TAU) * 1.5);
    const by = Math.round(Math.sin(t * TAU * 8) * 1.2 + Math.sin(t * TAU * 2) * 2);
    // 気流
    for (const s of [-1, 1]) {
      stream(bez([82 + s * 3, 26], [82 + s * 2, 70], [82 + s * 30, 72], [82 + s * 32, 96], 20), t, s * 4);
      stream(bez([82 + s * 32, 96], [82 + s * 36, 116], [82 + s * 52, 116], [82 + s * 66, 138], 16), t, s * 4 + 4);
      stream(bez([82 + s * 1, 30], [82 + s * 1, 62], [82 + s * 16, 68], [82 + s * 24, 84], 16), t, 9 + s * 3);
      stream(bez([82 + s * 20, 119], [82 + s * 22, 134], [82 + s * 30, 140], [82 + s * 36, 150], 14), t, 12);
    }
    const cx = 82 + bx, cy = 101 + by;
    paint(ell(cx, cy, 23, 23), { r: ballc, b: 0.7, k: 0.85, g: 0.12, s: 0.4, t: (x, y, o) => (o.v > 0.72 && o.u < 0.3 ? 0.14 : 0) }, OL);
    disc(cx - 8, cy - 10, 3, ballc[4]); disc(cx - 13, cy - 3, 1, ballc[4]);
    path(bez([cx - 20, cy + 6], [cx - 6, cy + 14], [cx + 8, cy + 14], [cx + 20, cy + 4], 14), ballc[1]);
    // 手前の口縁を重ねる
    for (let a = 0.05; a < Math.PI - 0.05; a += 0.006) {
      const x = 82 + Math.cos(a) * 58, y = 108 + Math.sin(a) * 10;
      px(x, y - 1, glass[5]); px(x, y, glass[3]); px(x, y + 1, glass[1]); px(x, y + 2, OL);
    }
    // 吸い上げと震えの線
    for (const s of [-1, 1]) {
      const wob = Math.sin(t * TAU * 6 + s) * 2;
      path(bez([cx + s * 29, cy - 8 + wob], [cx + s * 33, cy - 3], [cx + s * 33, cy + 4], [cx + s * 29, cy + 9 + wob], 8), air[1], 2);
    }
    const p = Math.sin(t * TAU * 2);
    if (p > 0.2) spark(38, 92, Math.round(p * 5), glass[2]);
  });
})();
return sci_bernoulli_ball_funnel_hi;
},
function(){
const terr_tufa_moss_waterfall_hi = (() => {
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let T = screen;
  const stamp = new Int32Array(N * N), list = new Int32Array(N * N);
  let gen = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = { u: 0, v: 0, nx: 0, ny: 0, nz: 1 };
  const LX = -0.50, LY = -0.62, LZ = 0.605, HX = -0.28, HY = -0.35, HZ = 0.894;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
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
  function tone(r, v, x, y) {
    const i = Math.floor(v * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    T[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) / 2), Math.round(y - (w - 1) / 2), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  function bez(a, b, c, d, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function spark(x, y, s, c, core = rgb("ffffff")) {
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= s; i++) {
      const k = i <= s / 2 ? core : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    if (s > 3) { px(x + 1, y + 1, c); px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    px(x, y, core);
  }
  function ell(cx, cy, rx, ry, rot = 0) {
    const cr = Math.cos(rot), sr = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    return {
      x0: cx - m, y0: cy - m, x1: cx + m, y1: cy + m,
      hit(x, y, o) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * cr + dy * sr) / ax, v = (dy * cr - dx * sr) / ay, d = u * u + v * v;
        if (d > 1) return false;
        o.u = u; o.v = v; o.nx = u * cr - v * sr; o.ny = u * sr + v * cr; o.nz = Math.sqrt(1 - d);
        return true;
      }
    };
  }
  function tube(p, rf) {
    const rad = typeof rf === "number" ? () => rf : rf;
    const seg = [];
    let total = 0, mr = 0;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i + 1 < p.length; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], l = Math.hypot(dx, dy) || 0.01;
      seg.push([p[i][0], p[i][1], dx, dy, l, total]);
      total += l;
    }
    for (let i = 0; i <= 20; i++) mr = Math.max(mr, rad(i / 20));
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    return {
      x0: x0 - mr, y0: y0 - mr, x1: x1 + mr, y1: y1 + mr,
      hit(x, y, o) {
        let best = 9;
        for (let i = 0; i < seg.length; i++) {
          const s = seg[i];
          let k = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4]);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const ex = x - s[0] - s[2] * k, ey = y - s[1] - s[3] * k;
          if (Math.abs(ex) > mr + 0.5 || Math.abs(ey) > mr + 0.5) continue;
          const along = s[5] + s[4] * k, r = rad(along / total) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d < best) {
            best = d; o.u = along; o.v = s[2] * ey - s[3] * ex < 0 ? -d : d;
            o.nx = ex / r; o.ny = ey / r;
          }
        }
        if (best > 1) return false;
        o.nz = Math.sqrt(1 - best * best);
        return true;
      }
    };
  }
  function poly(p, bev = 0) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    return {
      x0, y0, x1, y1,
      hit(x, y, o) {
        let inside = false, best = 1e9, bx = 0, by = 0;
        const sy = y + 0.01, sx = x + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[j], b = p[i];
          if ((a[1] > sy) !== (b[1] > sy) && sx < (b[0] - a[0]) * (sy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
          if (bev) {
            const dx = b[0] - a[0], dy = b[1] - a[1];
            let k = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
            k = k < 0 ? 0 : k > 1 ? 1 : k;
            const ex = a[0] + dx * k - x, ey = a[1] + dy * k - y, d = ex * ex + ey * ey;
            if (d < best) { best = d; bx = ex; by = ey; }
          }
        }
        if (!inside) return false;
        o.u = x; o.v = y; o.nx = 0; o.ny = 0; o.nz = 1;
        if (bev) {
          const d = Math.sqrt(best);
          if (d < bev && d > 0.001) {
            const k = (1 - d / bev) * 0.9;
            o.nx = bx / d * k; o.ny = by / d * k; o.nz = Math.sqrt(1 - k * k);
          }
        }
        return true;
      }
    };
  }
  function box(x, y, w, h, bev = 0) {
    return poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], bev);
  }
  function paint(s, m, ol) {
    const r = m.r, b = m.b === undefined ? 0.55 : m.b, k = m.k === undefined ? 0.6 : m.k;
    const g = m.g === undefined ? 0.18 : m.g, sp = m.s || 0, t = m.t, c = m.c;
    const ax = Math.max(2, Math.floor(s.x0)), bx = Math.min(N - 3, Math.ceil(s.x1));
    const ay = Math.max(2, Math.floor(s.y0)), by = Math.min(N - 3, Math.ceil(s.y1));
    const mx = (s.x0 + s.x1) / 2, my = (s.y0 + s.y1) / 2;
    const w = Math.max(1, s.x1 - s.x0), h = Math.max(1, s.y1 - s.y0);
    let n = 0;
    gen++;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        if (!s.hit(x, y, O)) continue;
        const i = y * N + x;
        stamp[i] = gen; list[n++] = i;
        if (c) {
          const cc = c(x, y, O);
          if (cc) { T[i] = cc; continue; }
        }
        let v = b + k * (O.nx * LX + O.ny * LY + O.nz * LZ - LZ) - g * ((x - mx) / w + (y - my) / h);
        if (sp) {
          const d = O.nx * HX + O.ny * HY + O.nz * HZ;
          if (d > 0.8) v += sp * Math.pow(d, 24);
        }
        if (t) v += t(x, y, O);
        T[i] = tone(r, v, x, y);
      }
    }
    if (ol) {
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (stamp[i - 1] !== gen || stamp[i + 1] !== gen || stamp[i - N] !== gen || stamp[i + N] !== gen) T[i] = ol;
      }
    }
  }
  function rim(c) {
    let n = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!T[i] && (T[i - 1] || T[i + 1] || T[i - N] || T[i + N])) list[n++] = i;
      }
    }
    for (let j = 0; j < n; j++) T[list[j]] = c;
  }
  function bounds(L) {
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!L[y * N + x]) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function lay(fn) {
    const L = new Uint32Array(N * N), prev = T;
    T = L; fn(); T = prev;
    return bounds(L);
  }
  function blit(L, dx = 0, dy = 0) {
    const b = L.bb;
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = b[1]; y <= b[3]; y++) {
      const ty = y + dy;
      if (ty < 2 || ty > N - 3) continue;
      for (let x = b[0]; x <= b[2]; x++) {
        const c = L[y * N + x], tx = x + dx;
        if (c && tx >= 2 && tx <= N - 3) T[ty * N + tx] = c;
      }
    }
  }
  function blitRot(L, ax, ay, ang, dx = 0, dy = 0) {
    const b = L.bb, c = Math.cos(ang), s = Math.sin(ang);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]]) {
      const X = ax + (q[0] - ax) * c - (q[1] - ay) * s + dx, Y = ay + (q[0] - ax) * s + (q[1] - ay) * c + dy;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x - dx - ax, v = y - dy - ay;
        const sx = Math.round(ax + u * c + v * s), sy = Math.round(ay - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const k = L[sy * N + sx];
        if (k) T[y * N + x] = k;
      }
    }
  }
  function glint(L, pos, width, amt, dx = 0, dy = 0) {
    const b = L.bb, white = rgb("fffdf0");
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const d = Math.abs(x + y * 0.6 - pos);
        if (d > width || !L[y * N + x]) continue;
        const i = (y + dy) * N + x + dx, c = T[i];
        if (c && (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 170) T[i] = mix(c, white, d < width * 0.45 ? amt : amt * 0.5);
      }
    }
  }
  function anim(total, render) {
    return function (frame = 0) {
      const f = ((Math.floor(frame) % total) + total) % total;
      screen.fill(0);
      T = screen;
      render(f, f / total);
      ctx.putImageData(image, 0, 0);
      return canvas;
    };
  }

  // 苔むす石灰段：丸い緑の苔と幾筋もの白い糸の滝
  const OL = rgb("14261a");
  const stone = ramp("2a2420 3e362e 574c3e 72644e 8e7e60 ab9a74 c8b890 e2d6b0");
  const moss = ramp("0c3014 154a1a 226622 348428 4ea230 72be38 a0d848 d0ee70");
  const water = ramp("3a88b0 66b4d4 9cdcee d4f4fc ffffff");

  const lips = [];
  function tier(cx, y, w, h, seed) {
    // 石灰の段：丸くふくらむ岩肌
    const face = [[cx - w, y + 2], [cx + w, y + 2], [cx + w + 4, y + h * 0.6]];
    for (let i = 0; i <= 8; i++) face.push([cx + w - i * w / 4 + (hash(i, seed) - 0.5) * 6, y + h + 2 + (hash(seed, i) - 0.5) * 8]);
    face.push([cx - w - 4, y + h * 0.55]);
    const pores = (x, p) => (noise(x * 0.4, p * 0.4) - 0.5) * 0.3 + (hash(x, p) > 0.9 ? -0.22 : 0) + (noise(x * 0.3, p * 0.08) - 0.5) * 0.22;
    paint(poly(face, 7), { r: stone, b: 0.56, k: 0.7, g: 0.3, t: pores }, OL);
    const n = Math.round(w / 10);
    for (let i = 0; i <= n; i++) {
      const x = cx - w + 7 + (w * 2 - 14) * i / n + (hash(i, seed + 1) - 0.5) * 5;
      paint(ell(x, y + h * 0.62 + (hash(i, seed + 3) - 0.5) * 6, 6 + hash(i, seed + 4) * 4, h * 0.3), { r: stone, b: 0.62, k: 0.75, t: pores }, i % 2 ? stone[1] : 0);
    }
    // 上面を覆う苔（波打つ縁）
    const cap = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, x = cx - w - 3 + u * (w * 2 + 6);
      cap.push([x, y - 3 - Math.abs(Math.sin(u * w / 5.5 + seed)) * 4 - Math.sin(u * Math.PI) * 2]);
    }
    for (let i = 24; i >= 0; i--) {
      const u = i / 24, x = cx - w - 3 + u * (w * 2 + 6);
      cap.push([x, y + 5 + (i % 3 === 1 ? 7 + hash(i, seed + 5) * 5 : hash(i, seed + 6) * 3)]);
    }
    paint(poly(cap, 6), {
      r: moss, b: 0.56, k: 0.75, g: 0.2,
      t: (p, q) => (noise(p * 0.22, q * 0.3) - 0.5) * 0.4 + (noise(p * 0.7, q * 0.7) - 0.5) * 0.25 + (hash(p, q) > 0.9 ? 0.18 : 0) - (q - y) * 0.022
    }, moss[0]);
    for (let i = 0; i < w / 3; i++) {
      const x = cx - w + 5 + hash(i, seed + 11) * (w * 2 - 10);
      lips.push([Math.round(x), y - 1 + Math.round(hash(i, seed + 13) * 5), h + 2 + Math.round(hash(i, seed + 15) * 7), hash(i, seed + 17)]);
    }
  }
  const layers = [];
  [[84, 26, 26, 30, 3], [66, 54, 42, 29, 23], [94, 83, 50, 29, 41], [80, 112, 64, 26, 67]].forEach(a => {
    const from = lips.length;
    const L = lay(() => tier(...a));
    layers.push([L, lips.slice(from)]);
  });
  const pool = lay(() => {
    paint(ell(82, 141, 70, 11), { r: water, b: 0.34, k: -0.2, g: 0.5 }, OL);
    for (const [x, y, rx] of [[21, 139, 9], [142, 138, 10], [36, 150, 7], [126, 149, 8]]) {
      paint(ell(x, y, rx, rx * 0.65), { r: stone, b: 0.52, k: 0.85, t: (a, b) => (noise(a * 0.4, b * 0.4) - 0.5) * 0.3 }, OL);
      paint(ell(x, y - 3, rx * 0.75, rx * 0.35), { r: moss, b: 0.6, k: 0.7 }, moss[0]);
    }
  });

  return anim(24, (f, t) => {
    for (const [L, strands] of layers) {
      blit(L);
      for (const [x, y0, len, ph] of strands) {
        let cx = x;
        for (let y = y0; y < y0 + len && y < 144; y++) {
          const q = (((y - f * 1 - Math.floor(ph * 12)) % 12) + 12) % 12;
          if (ph > 0.5 && y > y0 + len * 0.6) cx = x + 1;
          px(cx, y, water[q < 2 ? 4 : q < 5 ? 3 : q < 9 ? 2 : 1]);
          if (ph > 0.72) px(cx + 1, y, water[q < 4 ? 3 : 1]);
        }
      }
    }
    blit(pool);
    // 水煙と波紋
    for (let i = 0; i < 22; i++) {
      const x = 26 + i * 5.3 + (hash(i, 51) - 0.5) * 4;
      const k = (t * 2 + hash(i, 53)) % 1;
      disc(x, 139 - Math.sin(k * Math.PI) * 3, 1 + Math.sin(k * Math.PI) * 2, water[k < 0.5 ? 4 : 3]);
      const s = (t + hash(i, 55)) % 1;
      if (i % 3 === 0) for (let a = 0.3; a < 2.9; a += 0.18) px(x + Math.cos(a) * (3 + s * 8), 143 + Math.sin(a) * (2 + s * 4), water[s < 0.5 ? 3 : 2]);
    }
    for (let i = 0; i < 5; i++) {
      const k = Math.sin(t * TAU * 2 + i * 1.3);
      if (k > 0.5) spark(34 + i * 24, 50 + (i * 37) % 70, Math.round(k * 4), water[3]);
    }
  });
})();
return terr_tufa_moss_waterfall_hi;
},
function(){
const bg_stained_glass_workshop_hi = (() => {
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let T = screen;
  const stamp = new Int32Array(N * N), list = new Int32Array(N * N);
  let gen = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = { u: 0, v: 0, nx: 0, ny: 0, nz: 1 };
  const LX = -0.50, LY = -0.62, LZ = 0.605, HX = -0.28, HY = -0.35, HZ = 0.894;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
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
  function tone(r, v, x, y) {
    const i = Math.floor(v * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    T[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) / 2), Math.round(y - (w - 1) / 2), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  function bez(a, b, c, d, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function spark(x, y, s, c, core = rgb("ffffff")) {
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= s; i++) {
      const k = i <= s / 2 ? core : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    if (s > 3) { px(x + 1, y + 1, c); px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    px(x, y, core);
  }
  function ell(cx, cy, rx, ry, rot = 0) {
    const cr = Math.cos(rot), sr = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    return {
      x0: cx - m, y0: cy - m, x1: cx + m, y1: cy + m,
      hit(x, y, o) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * cr + dy * sr) / ax, v = (dy * cr - dx * sr) / ay, d = u * u + v * v;
        if (d > 1) return false;
        o.u = u; o.v = v; o.nx = u * cr - v * sr; o.ny = u * sr + v * cr; o.nz = Math.sqrt(1 - d);
        return true;
      }
    };
  }
  function tube(p, rf) {
    const rad = typeof rf === "number" ? () => rf : rf;
    const seg = [];
    let total = 0, mr = 0;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i + 1 < p.length; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], l = Math.hypot(dx, dy) || 0.01;
      seg.push([p[i][0], p[i][1], dx, dy, l, total]);
      total += l;
    }
    for (let i = 0; i <= 20; i++) mr = Math.max(mr, rad(i / 20));
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    return {
      x0: x0 - mr, y0: y0 - mr, x1: x1 + mr, y1: y1 + mr,
      hit(x, y, o) {
        let best = 9;
        for (let i = 0; i < seg.length; i++) {
          const s = seg[i];
          let k = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4]);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const ex = x - s[0] - s[2] * k, ey = y - s[1] - s[3] * k;
          if (Math.abs(ex) > mr + 0.5 || Math.abs(ey) > mr + 0.5) continue;
          const along = s[5] + s[4] * k, r = rad(along / total) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d < best) {
            best = d; o.u = along; o.v = s[2] * ey - s[3] * ex < 0 ? -d : d;
            o.nx = ex / r; o.ny = ey / r;
          }
        }
        if (best > 1) return false;
        o.nz = Math.sqrt(1 - best * best);
        return true;
      }
    };
  }
  function poly(p, bev = 0) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    return {
      x0, y0, x1, y1,
      hit(x, y, o) {
        let inside = false, best = 1e9, bx = 0, by = 0;
        const sy = y + 0.01, sx = x + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[j], b = p[i];
          if ((a[1] > sy) !== (b[1] > sy) && sx < (b[0] - a[0]) * (sy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
          if (bev) {
            const dx = b[0] - a[0], dy = b[1] - a[1];
            let k = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
            k = k < 0 ? 0 : k > 1 ? 1 : k;
            const ex = a[0] + dx * k - x, ey = a[1] + dy * k - y, d = ex * ex + ey * ey;
            if (d < best) { best = d; bx = ex; by = ey; }
          }
        }
        if (!inside) return false;
        o.u = x; o.v = y; o.nx = 0; o.ny = 0; o.nz = 1;
        if (bev) {
          const d = Math.sqrt(best);
          if (d < bev && d > 0.001) {
            const k = (1 - d / bev) * 0.9;
            o.nx = bx / d * k; o.ny = by / d * k; o.nz = Math.sqrt(1 - k * k);
          }
        }
        return true;
      }
    };
  }
  function box(x, y, w, h, bev = 0) {
    return poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], bev);
  }
  function paint(s, m, ol) {
    const r = m.r, b = m.b === undefined ? 0.55 : m.b, k = m.k === undefined ? 0.6 : m.k;
    const g = m.g === undefined ? 0.18 : m.g, sp = m.s || 0, t = m.t, c = m.c;
    const ax = Math.max(2, Math.floor(s.x0)), bx = Math.min(N - 3, Math.ceil(s.x1));
    const ay = Math.max(2, Math.floor(s.y0)), by = Math.min(N - 3, Math.ceil(s.y1));
    const mx = (s.x0 + s.x1) / 2, my = (s.y0 + s.y1) / 2;
    const w = Math.max(1, s.x1 - s.x0), h = Math.max(1, s.y1 - s.y0);
    let n = 0;
    gen++;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        if (!s.hit(x, y, O)) continue;
        const i = y * N + x;
        stamp[i] = gen; list[n++] = i;
        if (c) {
          const cc = c(x, y, O);
          if (cc) { T[i] = cc; continue; }
        }
        let v = b + k * (O.nx * LX + O.ny * LY + O.nz * LZ - LZ) - g * ((x - mx) / w + (y - my) / h);
        if (sp) {
          const d = O.nx * HX + O.ny * HY + O.nz * HZ;
          if (d > 0.8) v += sp * Math.pow(d, 24);
        }
        if (t) v += t(x, y, O);
        T[i] = tone(r, v, x, y);
      }
    }
    if (ol) {
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (stamp[i - 1] !== gen || stamp[i + 1] !== gen || stamp[i - N] !== gen || stamp[i + N] !== gen) T[i] = ol;
      }
    }
  }
  function rim(c) {
    let n = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!T[i] && (T[i - 1] || T[i + 1] || T[i - N] || T[i + N])) list[n++] = i;
      }
    }
    for (let j = 0; j < n; j++) T[list[j]] = c;
  }
  function bounds(L) {
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!L[y * N + x]) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function lay(fn) {
    const L = new Uint32Array(N * N), prev = T;
    T = L; fn(); T = prev;
    return bounds(L);
  }
  function blit(L, dx = 0, dy = 0) {
    const b = L.bb;
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = b[1]; y <= b[3]; y++) {
      const ty = y + dy;
      if (ty < 2 || ty > N - 3) continue;
      for (let x = b[0]; x <= b[2]; x++) {
        const c = L[y * N + x], tx = x + dx;
        if (c && tx >= 2 && tx <= N - 3) T[ty * N + tx] = c;
      }
    }
  }
  function blitRot(L, ax, ay, ang, dx = 0, dy = 0) {
    const b = L.bb, c = Math.cos(ang), s = Math.sin(ang);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]]) {
      const X = ax + (q[0] - ax) * c - (q[1] - ay) * s + dx, Y = ay + (q[0] - ax) * s + (q[1] - ay) * c + dy;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x - dx - ax, v = y - dy - ay;
        const sx = Math.round(ax + u * c + v * s), sy = Math.round(ay - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const k = L[sy * N + sx];
        if (k) T[y * N + x] = k;
      }
    }
  }
  function glint(L, pos, width, amt, dx = 0, dy = 0) {
    const b = L.bb, white = rgb("fffdf0");
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const d = Math.abs(x + y * 0.6 - pos);
        if (d > width || !L[y * N + x]) continue;
        const i = (y + dy) * N + x + dx, c = T[i];
        if (c && (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 170) T[i] = mix(c, white, d < width * 0.45 ? amt : amt * 0.5);
      }
    }
  }
  function anim(total, render) {
    return function (frame = 0) {
      const f = ((Math.floor(frame) % total) + total) % total;
      screen.fill(0);
      T = screen;
      render(f, f / total);
      ctx.putImageData(image, 0, 0);
      return canvas;
    };
  }

  // ステンドグラス工房：高窓の朝日と色ガラス棚、虹色の影が落ちる作業台
  const OL = rgb("241428");
  const wall = ramp("2e2030 453040 5e4250 7a5860 967070 b28c80 cca890");
  const wood = ramp("2c1408 44200c 603212 7e461a 9c5e24 bc7a32 da9c4a f0c478");
  const sky = ramp("7ab0dc a4d0ee ccecf8 f4fbf0 fffce0");
  const panes = [ramp("6a0c1c ac1c28 e43c34 ff7c60"), ramp("12287a 1e4cbc 3884ec 7cc0ff"), ramp("9a6000 da9c08 ffd020 fff080"), ramp("0c5630 14904a 34c468 88f0a0"), ramp("4a1470 7c2cac b058d8 e0a0f8")];
  const metal = ramp("303448 50566e 7c849c b4bcd0 e8ecf6");

  const room = lay(() => {
    // 壁
    paint(box(10, 12, 145, 100), {
      r: wall, b: 0.46, g: 0.14, k: 0, t: (x, y) => {
        const row = Math.floor(y / 9), off = (row % 2) * 9;
        return ((y % 9 === 0 || (x + off) % 19 === 0) ? -0.2 : (hash(Math.floor((x + off) / 19), row) - 0.5) * 0.18) + (hash(x, y) - 0.5) * 0.08 + Math.max(0, 0.34 - Math.hypot(x - 82, y - 42) / 190);
      }
    }, OL);
    // 高窓
    const arch = [[46, 66], [46, 34]].concat(bez([46, 34], [48, 10], [116, 10], [118, 34], 20), [[118, 66]]);
    paint(poly(arch), { r: wood, b: 0.56 }, OL);
    const inner = [[51, 62], [51, 35]].concat(bez([51, 35], [53, 15], [111, 15], [113, 35], 20), [[113, 62]]);
    paint(poly(inner), { r: sky, b: 0.55, k: 0, g: -0.35, t: (x, y) => (noise(x * 0.09, y * 0.14) - 0.5) * 0.3 }, OL);
    for (const x of [66, 82, 98]) line(x, 20, x, 62, wood[3], 2);
    line(51, 36, 113, 36, wood[3], 2); line(51, 50, 113, 50, wood[3], 2);
    paint(box(42, 63, 81, 6, 2), { r: wood, b: 0.72 }, OL);
    // 吊りランプ
    line(28, 13, 28, 22, metal[1]);
    paint(poly([[20, 32], [24, 22], [32, 22], [36, 32]], 3), { r: metal, b: 0.5, k: 0.85 }, OL);
    disc(28, 34, 3, sky[4]);
    // 壁掛け工具
    paint(box(128, 18, 22, 4, 1), { r: wood, b: 0.55 }, OL);
    line(132, 22, 132, 38, metal[3], 2); paint(box(130, 36, 5, 10, 2), { r: wood, b: 0.66 }, OL);
    line(140, 22, 144, 40, metal[2], 2); line(146, 22, 140, 40, metal[3], 2);
    paint(ell(139, 43, 3, 4), { r: panes[0], b: 0.55 }, OL); paint(ell(146, 43, 3, 4), { r: panes[0], b: 0.55 }, OL);
    // 板ガラスの棚
    paint(box(12, 93, 141, 6, 2), { r: wood, b: 0.6 }, OL);
    let x = 16;
    const heights = [44, 38, 48, 34, 42, 46, 36, 30, 26, 24, 28, 24, 30, 36, 46, 40, 50, 36, 44, 38, 42];
    for (let i = 0; i < 21 && x < 146; i++) {
      const w = 5 + (i % 3 === 1 ? 2 : 0), h = heights[i], col = panes[[0, 1, 2, 3, 0, 4, 1, 2, 3][i % 9]];
      const top = 93 - h;
      paint(box(x, top, w, h), { r: col, c: (a, b) => tone(col, 0.62 - (b - top) / h * 0.34 + ((a - x + (b - top) * 0.3) % 9 < 1.6 ? 0.4 : 0) + (noise(a * 0.3, b * 0.08) - 0.5) * 0.3, a, b) }, OL);
      px(x + 1, top + 1, col[3]); line(x + 1, top + 1, x + 1, top + h * 0.45, col[3]);
      x += w + 1;
      if (i % 6 === 5) { paint(box(x, 56, 3, 37), { r: wood, b: 0.5 }, OL); x += 4; }
    }
    // 棚下の引き出し壁
    paint(box(10, 99, 145, 13), { r: wood, b: 0.26, k: 0 }, OL);
    // 作業台の天板と脚
    paint(poly([[20, 108], [144, 108], [155, 134], [9, 134]]), { r: wood, b: 0.66, k: 0, g: 0.12, t: (x, y) => ((y % 6 === 0 ? -0.22 : 0) + Math.sin((x * 0.14 + noise(x * 0.04, y * 0.3) * 6) * 2) * 0.07 + (hash(x, y) - 0.5) * 0.08) }, OL);
    paint(box(9, 134, 147, 8, 2), { r: wood, b: 0.46 }, OL);
    paint(box(13, 142, 138, 11), { r: wall, b: 0.14, k: 0 }, OL);
    for (const lx of [17, 136]) paint(box(lx, 141, 11, 13, 2), { r: wood, b: 0.48 }, OL);
    line(28, 148, 136, 148, wood[2], 3);
    // 台の上の道具とガラス片
    const shard = (p, c) => { paint(poly(p, 3), { r: panes[c], b: 0.66, k: 0.8 }, OL); line(p[0][0] + 1, p[0][1], p[1][0] - 1, p[1][1], panes[c][3]); };
    shard([[25, 118], [42, 113], [46, 126], [30, 130]], 1);
    shard([[44, 116], [54, 112], [58, 122]], 0);
    shard([[118, 122], [134, 117], [138, 129], [122, 130]], 3);
    paint(tube([[104, 128], [122, 114]], 2.4), { r: metal, b: 0.6 }, OL);
    paint(tube([[97, 133], [106, 126]], 3.6), { r: panes[0], b: 0.55 }, OL);
    paint(box(132, 103, 12, 13, 3), { r: metal, b: 0.55, k: 0.85 }, OL);
    line(136, 103, 141, 90, wood[5], 2); line(139, 103, 146, 94, metal[3], 2);
  });

  const spots = [[56, 114, 1], [68, 122, 2], [82, 113, 0], [92, 124, 3], [104, 116, 4], [72, 130, 1]];

  return anim(48, (f, t) => {
    blit(room);
    // 朝日の光条
    const sway = Math.sin(t * TAU) * 4;
    for (let y = 40; y < 128; y++) {
      const k = (y - 40) / 88;
      for (const [off, w] of [[-20, 9], [0, 12], [22, 8]]) {
        const c = 82 + off + k * (off * 0.55 + 16) + sway * k;
        for (let x = Math.ceil(c - w / 2); x < c + w / 2; x++) {
          const d = BAYER[(y & 3) * 4 + (x & 3)];
          const i = y * N + x;
          if (d < 4 - k * 2 && T[i]) T[i] = mix(T[i], sky[4], 0.45);
        }
      }
    }
    // 虹色の影
    spots.forEach(([x, y, c], i) => {
      const sx = x + sway * 0.8 + Math.sin(t * TAU * 2 + i) * 1.2;
      const pulse = 0.42 + Math.sin(t * TAU * 2 + i * 1.7) * 0.14;
      for (let j = -4; j <= 4; j++) for (let q = -9; q <= 9; q++) {
        const a = Math.round(sx + q + j * 0.6), b = y + j;
        const m = Math.abs(q) / 9 + Math.abs(j) / 5;
        const idx = b * N + a;
        if (m < 1.1 && b > 109 && b < 133 && T[idx]) {
          if (m < 0.75 || (a + b) % 2) T[idx] = mix(T[idx], panes[c][2], pulse);
        }
      }
      const s = Math.sin(t * TAU * 2 + i * 2.1);
      if (s > 0.6) spark(sx - 2, y - 1, Math.round((s - 0.6) * 10), panes[c][3]);
    });
    // 舞う埃
    for (let i = 0; i < 30; i++) {
      const k = (t + hash(i, 61)) % 1;
      const x = 48 + hash(i, 63) * 82 + Math.sin(k * TAU + i) * 3;
      const y = 44 + ((hash(i, 65) * 70 + k * 70) % 70);
      px(x, y, sky[4]);
      if (i % 5 === 0) { px(x + 1, y, sky[3]); px(x, y + 1, sky[3]); }
    }
  });
})();
return bg_stained_glass_workshop_hi;
},
function(){
const sport_baseball_home_plate_hi = (() => {
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let T = screen;
  const stamp = new Int32Array(N * N), list = new Int32Array(N * N);
  let gen = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = { u: 0, v: 0, nx: 0, ny: 0, nz: 1 };
  const LX = -0.50, LY = -0.62, LZ = 0.605, HX = -0.28, HY = -0.35, HZ = 0.894;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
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
  function tone(r, v, x, y) {
    const i = Math.floor(v * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    T[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) / 2), Math.round(y - (w - 1) / 2), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  function bez(a, b, c, d, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function spark(x, y, s, c, core = rgb("ffffff")) {
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= s; i++) {
      const k = i <= s / 2 ? core : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    if (s > 3) { px(x + 1, y + 1, c); px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    px(x, y, core);
  }
  function ell(cx, cy, rx, ry, rot = 0) {
    const cr = Math.cos(rot), sr = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    return {
      x0: cx - m, y0: cy - m, x1: cx + m, y1: cy + m,
      hit(x, y, o) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * cr + dy * sr) / ax, v = (dy * cr - dx * sr) / ay, d = u * u + v * v;
        if (d > 1) return false;
        o.u = u; o.v = v; o.nx = u * cr - v * sr; o.ny = u * sr + v * cr; o.nz = Math.sqrt(1 - d);
        return true;
      }
    };
  }
  function tube(p, rf) {
    const rad = typeof rf === "number" ? () => rf : rf;
    const seg = [];
    let total = 0, mr = 0;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i + 1 < p.length; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], l = Math.hypot(dx, dy) || 0.01;
      seg.push([p[i][0], p[i][1], dx, dy, l, total]);
      total += l;
    }
    for (let i = 0; i <= 20; i++) mr = Math.max(mr, rad(i / 20));
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    return {
      x0: x0 - mr, y0: y0 - mr, x1: x1 + mr, y1: y1 + mr,
      hit(x, y, o) {
        let best = 9;
        for (let i = 0; i < seg.length; i++) {
          const s = seg[i];
          let k = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4]);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const ex = x - s[0] - s[2] * k, ey = y - s[1] - s[3] * k;
          if (Math.abs(ex) > mr + 0.5 || Math.abs(ey) > mr + 0.5) continue;
          const along = s[5] + s[4] * k, r = rad(along / total) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d < best) {
            best = d; o.u = along; o.v = s[2] * ey - s[3] * ex < 0 ? -d : d;
            o.nx = ex / r; o.ny = ey / r;
          }
        }
        if (best > 1) return false;
        o.nz = Math.sqrt(1 - best * best);
        return true;
      }
    };
  }
  function poly(p, bev = 0) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    return {
      x0, y0, x1, y1,
      hit(x, y, o) {
        let inside = false, best = 1e9, bx = 0, by = 0;
        const sy = y + 0.01, sx = x + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[j], b = p[i];
          if ((a[1] > sy) !== (b[1] > sy) && sx < (b[0] - a[0]) * (sy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
          if (bev) {
            const dx = b[0] - a[0], dy = b[1] - a[1];
            let k = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
            k = k < 0 ? 0 : k > 1 ? 1 : k;
            const ex = a[0] + dx * k - x, ey = a[1] + dy * k - y, d = ex * ex + ey * ey;
            if (d < best) { best = d; bx = ex; by = ey; }
          }
        }
        if (!inside) return false;
        o.u = x; o.v = y; o.nx = 0; o.ny = 0; o.nz = 1;
        if (bev) {
          const d = Math.sqrt(best);
          if (d < bev && d > 0.001) {
            const k = (1 - d / bev) * 0.9;
            o.nx = bx / d * k; o.ny = by / d * k; o.nz = Math.sqrt(1 - k * k);
          }
        }
        return true;
      }
    };
  }
  function box(x, y, w, h, bev = 0) {
    return poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], bev);
  }
  function paint(s, m, ol) {
    const r = m.r, b = m.b === undefined ? 0.55 : m.b, k = m.k === undefined ? 0.6 : m.k;
    const g = m.g === undefined ? 0.18 : m.g, sp = m.s || 0, t = m.t, c = m.c;
    const ax = Math.max(2, Math.floor(s.x0)), bx = Math.min(N - 3, Math.ceil(s.x1));
    const ay = Math.max(2, Math.floor(s.y0)), by = Math.min(N - 3, Math.ceil(s.y1));
    const mx = (s.x0 + s.x1) / 2, my = (s.y0 + s.y1) / 2;
    const w = Math.max(1, s.x1 - s.x0), h = Math.max(1, s.y1 - s.y0);
    let n = 0;
    gen++;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        if (!s.hit(x, y, O)) continue;
        const i = y * N + x;
        stamp[i] = gen; list[n++] = i;
        if (c) {
          const cc = c(x, y, O);
          if (cc) { T[i] = cc; continue; }
        }
        let v = b + k * (O.nx * LX + O.ny * LY + O.nz * LZ - LZ) - g * ((x - mx) / w + (y - my) / h);
        if (sp) {
          const d = O.nx * HX + O.ny * HY + O.nz * HZ;
          if (d > 0.8) v += sp * Math.pow(d, 24);
        }
        if (t) v += t(x, y, O);
        T[i] = tone(r, v, x, y);
      }
    }
    if (ol) {
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (stamp[i - 1] !== gen || stamp[i + 1] !== gen || stamp[i - N] !== gen || stamp[i + N] !== gen) T[i] = ol;
      }
    }
  }
  function rim(c) {
    let n = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!T[i] && (T[i - 1] || T[i + 1] || T[i - N] || T[i + N])) list[n++] = i;
      }
    }
    for (let j = 0; j < n; j++) T[list[j]] = c;
  }
  function bounds(L) {
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!L[y * N + x]) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function lay(fn) {
    const L = new Uint32Array(N * N), prev = T;
    T = L; fn(); T = prev;
    return bounds(L);
  }
  function blit(L, dx = 0, dy = 0) {
    const b = L.bb;
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = b[1]; y <= b[3]; y++) {
      const ty = y + dy;
      if (ty < 2 || ty > N - 3) continue;
      for (let x = b[0]; x <= b[2]; x++) {
        const c = L[y * N + x], tx = x + dx;
        if (c && tx >= 2 && tx <= N - 3) T[ty * N + tx] = c;
      }
    }
  }
  function blitRot(L, ax, ay, ang, dx = 0, dy = 0) {
    const b = L.bb, c = Math.cos(ang), s = Math.sin(ang);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]]) {
      const X = ax + (q[0] - ax) * c - (q[1] - ay) * s + dx, Y = ay + (q[0] - ax) * s + (q[1] - ay) * c + dy;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x - dx - ax, v = y - dy - ay;
        const sx = Math.round(ax + u * c + v * s), sy = Math.round(ay - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const k = L[sy * N + sx];
        if (k) T[y * N + x] = k;
      }
    }
  }
  function glint(L, pos, width, amt, dx = 0, dy = 0) {
    const b = L.bb, white = rgb("fffdf0");
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const d = Math.abs(x + y * 0.6 - pos);
        if (d > width || !L[y * N + x]) continue;
        const i = (y + dy) * N + x + dx, c = T[i];
        if (c && (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 170) T[i] = mix(c, white, d < width * 0.45 ? amt : amt * 0.5);
      }
    }
  }
  function anim(total, render) {
    return function (frame = 0) {
      const f = ((Math.floor(frame) % total) + total) % total;
      screen.fill(0);
      T = screen;
      render(f, f / total);
      ctx.putImageData(image, 0, 0);
      return canvas;
    };
  }

  // 本塁板：土に埋まる白い五角形と落ちて弾む白球
  const OL = rgb("2e1408");
  const dirt = ramp("4a200e 683012 884418 a45a22 bc722e d08c40 e2a85a f0c480");
  const white = ramp("7a809c a8aec4 ced3e2 eceef4 fbfcfd ffffff");
  const black = ramp("0c0a14 1a1824 2e2c3c 4a4858");
  const ballc = ramp("8a8498 bab4c0 e0dce0 f6f4ee ffffff");
  const red = rgb("cc2430");

  const ground = lay(() => {
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU, k = 1 + (hash(i, 71) - 0.5) * 0.16;
      pts.push([82 + Math.cos(a) * 68 * k, 114 + Math.sin(a) * 32 * k]);
    }
    paint(poly(pts.map(p => [p[0], p[1] + 3])), { r: dirt, b: 0.2 }, OL);
    paint(poly(pts, 2), { r: dirt, b: 0.54, k: 0.4, g: 0.12, t: (x, y) => (noise(x * 0.07, y * 0.14) - 0.5) * 0.24 + (hash(x, y) - 0.5) * 0.3 + (Math.sin((y + x * 0.22 + noise(x * 0.05, y * 0.05) * 6) * 1.05) > 0.8 ? -0.1 : 0) }, dirt[1]);
    for (let i = 0; i < 150; i++) {
      const x = 19 + hash(i, 73) * 126, y = 82 + hash(i, 75) * 64;
      if (!T[Math.round(y + 2) * N + Math.round(x)] || !T[Math.round(y - 2) * N + Math.round(x)]) continue;
      px(x, y, dirt[6 + (i % 2)]); px(x, y + 1, dirt[1]);
      if (i % 6 === 0) { px(x + 1, y, dirt[5]); px(x + 1, y + 1, dirt[1]); }
    }
    // 白線の名残
    for (let x = 17; x < 34; x++) for (let y = 110; y < 115; y++) if (hash(x, y) > 0.42 && T[y * N + x]) px(x, y, white[x > 28 ? 1 : 2]);
    for (let x = 131; x < 147; x++) for (let y = 110; y < 115; y++) if (hash(x, y) > 0.42 && T[y * N + x]) px(x, y, white[x < 137 ? 1 : 2]);
  });
  const outer = [[42, 92], [122, 92], [134, 115], [82, 141], [30, 115]];
  const inner = [[46, 95], [118, 95], [129, 114], [82, 138], [35, 114]];
  const plate = lay(() => {
    paint(poly(outer.map(p => [p[0], p[1] + 4])), { r: black, b: 0.2 }, OL);
    paint(poly(outer, 3), { r: black, b: 0.55, k: 0.9 }, OL);
    paint(poly(inner, 6), { r: white, b: 0.74, k: 0.7, g: 0.25, t: (x, y) => (noise(x * 0.16, y * 0.3) - 0.5) * 0.2 + (hash(x, y) > 0.94 ? -0.14 : 0) }, white[0]);
    for (let i = 0; i < 26; i++) {
      const x = 52 + hash(i, 81) * 62, y = 102 + hash(i, 83) * 24;
      px(x, y, dirt[5]);
      if (i % 3 === 0) px(x + 1, y, dirt[6]);
    }
    path(bez([56, 100], [70, 103], [90, 99], [104, 101], 10), white[5]);
    line(62, 118, 74, 123, white[1]);
  });

  return anim(36, (f, t) => {
    blit(ground);
    const hit = f >= 16 && f < 20 ? [2, 3, 1, 1][f - 16] : 0;
    blit(plate, 0, hit > 1 ? 1 : 0);
    // 球の高さ（落下して弾み、また上がる）
    const k = f <= 16 ? f / 16 : (36 - f) / 20;
    const h = f <= 16 ? 1 - k * k : 1 - k * k;
    const by = Math.round(103 - h * 74);
    const r = 15;
    const sr = 7 + (1 - h) * 11;
    for (let y = 108; y < 122; y++) for (let x = 60; x < 106; x++) {
      if (Math.pow((x - 85) / sr, 2) + Math.pow((y - 115) / (sr * 0.34), 2) < 1 && (h < 0.4 || (x + y) % 2)) px(x, y, white[h < 0.2 ? 0 : 1]);
    }
    const sq = f === 16 ? 3 : f === 17 ? 1 : 0;
    paint(ell(82, by + sq, r + sq, r - sq), { r: ballc, b: 0.7, k: 0.85, s: 0.4 }, OL);
    const rot = t * TAU;
    for (const s of [-1, 1]) {
      const off = s * (8 + Math.sin(rot) * 3);
      const seam = bez([82 + off * 0.9, by - 11], [82 + off - s * 8, by - 4], [82 + off - s * 8, by + 4], [82 + off * 0.9, by + 11], 12);
      seam.forEach((p, i) => {
        if (i % 2) return;
        line(p[0] - 2, p[1] - 1, p[0], p[1], red);
        line(p[0] + 2, p[1] - 1, p[0], p[1], red);
      });
    }
    // 土煙
    if (f >= 16 && f < 30) {
      const q = (f - 16) / 14;
      for (let i = 0; i < 14; i++) {
        const s = i % 2 ? 1 : -1;
        const x = 82 + s * (14 + q * (22 + hash(i, 91) * 30) + hash(i, 93) * 8);
        const y = 118 - Math.sin(q * Math.PI * 0.8) * (6 + hash(i, 95) * 18) + q * 5;
        const rad = (1 - q) * (3 + hash(i, 97) * 4.5);
        if (rad > 0.6) {
          disc(x, y, rad, dirt[5]);
          disc(x - 1, y - 1, rad * 0.62, dirt[6]);
          disc(x - 1, y - 2, rad * 0.25, dirt[7]);
        }
      }
    }
    if (h > 0.85) spark(108, by - 6, Math.round((h - 0.85) * 36), rgb("ffe478"));
  });
})();
return sport_baseball_home_plate_hi;
},
function(){
const cloth_scottish_tam_glengarry_hi = (() => {
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let T = screen;
  const stamp = new Int32Array(N * N), list = new Int32Array(N * N);
  let gen = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = { u: 0, v: 0, nx: 0, ny: 0, nz: 1 };
  const LX = -0.50, LY = -0.62, LZ = 0.605, HX = -0.28, HY = -0.35, HZ = 0.894;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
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
  function tone(r, v, x, y) {
    const i = Math.floor(v * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    T[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) / 2), Math.round(y - (w - 1) / 2), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  function bez(a, b, c, d, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function spark(x, y, s, c, core = rgb("ffffff")) {
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= s; i++) {
      const k = i <= s / 2 ? core : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    if (s > 3) { px(x + 1, y + 1, c); px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    px(x, y, core);
  }
  function ell(cx, cy, rx, ry, rot = 0) {
    const cr = Math.cos(rot), sr = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    return {
      x0: cx - m, y0: cy - m, x1: cx + m, y1: cy + m,
      hit(x, y, o) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * cr + dy * sr) / ax, v = (dy * cr - dx * sr) / ay, d = u * u + v * v;
        if (d > 1) return false;
        o.u = u; o.v = v; o.nx = u * cr - v * sr; o.ny = u * sr + v * cr; o.nz = Math.sqrt(1 - d);
        return true;
      }
    };
  }
  function tube(p, rf) {
    const rad = typeof rf === "number" ? () => rf : rf;
    const seg = [];
    let total = 0, mr = 0;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i + 1 < p.length; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], l = Math.hypot(dx, dy) || 0.01;
      seg.push([p[i][0], p[i][1], dx, dy, l, total]);
      total += l;
    }
    for (let i = 0; i <= 20; i++) mr = Math.max(mr, rad(i / 20));
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    return {
      x0: x0 - mr, y0: y0 - mr, x1: x1 + mr, y1: y1 + mr,
      hit(x, y, o) {
        let best = 9;
        for (let i = 0; i < seg.length; i++) {
          const s = seg[i];
          let k = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4]);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const ex = x - s[0] - s[2] * k, ey = y - s[1] - s[3] * k;
          if (Math.abs(ex) > mr + 0.5 || Math.abs(ey) > mr + 0.5) continue;
          const along = s[5] + s[4] * k, r = rad(along / total) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d < best) {
            best = d; o.u = along; o.v = s[2] * ey - s[3] * ex < 0 ? -d : d;
            o.nx = ex / r; o.ny = ey / r;
          }
        }
        if (best > 1) return false;
        o.nz = Math.sqrt(1 - best * best);
        return true;
      }
    };
  }
  function poly(p, bev = 0) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    return {
      x0, y0, x1, y1,
      hit(x, y, o) {
        let inside = false, best = 1e9, bx = 0, by = 0;
        const sy = y + 0.01, sx = x + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[j], b = p[i];
          if ((a[1] > sy) !== (b[1] > sy) && sx < (b[0] - a[0]) * (sy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
          if (bev) {
            const dx = b[0] - a[0], dy = b[1] - a[1];
            let k = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
            k = k < 0 ? 0 : k > 1 ? 1 : k;
            const ex = a[0] + dx * k - x, ey = a[1] + dy * k - y, d = ex * ex + ey * ey;
            if (d < best) { best = d; bx = ex; by = ey; }
          }
        }
        if (!inside) return false;
        o.u = x; o.v = y; o.nx = 0; o.ny = 0; o.nz = 1;
        if (bev) {
          const d = Math.sqrt(best);
          if (d < bev && d > 0.001) {
            const k = (1 - d / bev) * 0.9;
            o.nx = bx / d * k; o.ny = by / d * k; o.nz = Math.sqrt(1 - k * k);
          }
        }
        return true;
      }
    };
  }
  function box(x, y, w, h, bev = 0) {
    return poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], bev);
  }
  function paint(s, m, ol) {
    const r = m.r, b = m.b === undefined ? 0.55 : m.b, k = m.k === undefined ? 0.6 : m.k;
    const g = m.g === undefined ? 0.18 : m.g, sp = m.s || 0, t = m.t, c = m.c;
    const ax = Math.max(2, Math.floor(s.x0)), bx = Math.min(N - 3, Math.ceil(s.x1));
    const ay = Math.max(2, Math.floor(s.y0)), by = Math.min(N - 3, Math.ceil(s.y1));
    const mx = (s.x0 + s.x1) / 2, my = (s.y0 + s.y1) / 2;
    const w = Math.max(1, s.x1 - s.x0), h = Math.max(1, s.y1 - s.y0);
    let n = 0;
    gen++;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        if (!s.hit(x, y, O)) continue;
        const i = y * N + x;
        stamp[i] = gen; list[n++] = i;
        if (c) {
          const cc = c(x, y, O);
          if (cc) { T[i] = cc; continue; }
        }
        let v = b + k * (O.nx * LX + O.ny * LY + O.nz * LZ - LZ) - g * ((x - mx) / w + (y - my) / h);
        if (sp) {
          const d = O.nx * HX + O.ny * HY + O.nz * HZ;
          if (d > 0.8) v += sp * Math.pow(d, 24);
        }
        if (t) v += t(x, y, O);
        T[i] = tone(r, v, x, y);
      }
    }
    if (ol) {
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (stamp[i - 1] !== gen || stamp[i + 1] !== gen || stamp[i - N] !== gen || stamp[i + N] !== gen) T[i] = ol;
      }
    }
  }
  function rim(c) {
    let n = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!T[i] && (T[i - 1] || T[i + 1] || T[i - N] || T[i + N])) list[n++] = i;
      }
    }
    for (let j = 0; j < n; j++) T[list[j]] = c;
  }
  function bounds(L) {
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!L[y * N + x]) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  function lay(fn) {
    const L = new Uint32Array(N * N), prev = T;
    T = L; fn(); T = prev;
    return bounds(L);
  }
  function blit(L, dx = 0, dy = 0) {
    const b = L.bb;
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = b[1]; y <= b[3]; y++) {
      const ty = y + dy;
      if (ty < 2 || ty > N - 3) continue;
      for (let x = b[0]; x <= b[2]; x++) {
        const c = L[y * N + x], tx = x + dx;
        if (c && tx >= 2 && tx <= N - 3) T[ty * N + tx] = c;
      }
    }
  }
  function blitRot(L, ax, ay, ang, dx = 0, dy = 0) {
    const b = L.bb, c = Math.cos(ang), s = Math.sin(ang);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]]) {
      const X = ax + (q[0] - ax) * c - (q[1] - ay) * s + dx, Y = ay + (q[0] - ax) * s + (q[1] - ay) * c + dy;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = x - dx - ax, v = y - dy - ay;
        const sx = Math.round(ax + u * c + v * s), sy = Math.round(ay - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const k = L[sy * N + sx];
        if (k) T[y * N + x] = k;
      }
    }
  }
  function glint(L, pos, width, amt, dx = 0, dy = 0) {
    const b = L.bb, white = rgb("fffdf0");
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const d = Math.abs(x + y * 0.6 - pos);
        if (d > width || !L[y * N + x]) continue;
        const i = (y + dy) * N + x + dx, c = T[i];
        if (c && (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 170) T[i] = mix(c, white, d < width * 0.45 ? amt : amt * 0.5);
      }
    }
  }
  function anim(total, render) {
    return function (frame = 0) {
      const f = ((Math.floor(frame) % total) + total) % total;
      screen.fill(0);
      T = screen;
      render(f, f / total);
      ctx.putImageData(image, 0, 0);
      return canvas;
    };
  }

  // グレンガリー帽：紺の船形フェルトに市松帯、赤い房と二本の黒リボン
  const OL = rgb("0a0c1e");
  const felt = ramp("0e1434 16204c 202e68 2c4086 3c56a2 5272bc 7696d4");
  const white = ramp("8a90aa c4c8da eef0f6 ffffff");
  const red = ramp("5a0812 8c101c c01c28 e83c38 ff7860");
  const ribbon = ramp("0a0814 16141f 26243a 3c3a58 5a5880");
  const metal = ramp("4a5068 8890a8 c4cce0 f8fbff");

  function cloth(x, y) { return (noise(x * 0.4, y * 0.4) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.11; }
  // 帯の下端と上端
  function bandBottom(x) { return 103 + Math.sin((x - 12) / 118 * Math.PI) * 9 - (x - 12) * 0.045; }

  const cap = lay(() => {
    // 奥側の折り山
    const farTop = bez([26, 68], [40, 30], [72, 34], [92, 44], 16).concat(bez([92, 44], [108, 52], [122, 56], [131, 64], 10), [[126, 88], [30, 88]]);
    paint(poly(farTop, 9), { r: felt, b: 0.32, k: 0.6, t: cloth }, OL);
    // 手前の胴
    const near = bez([15, 90], [14, 54], [44, 34], [70, 44], 18).concat(bez([70, 44], [94, 56], [116, 62], [134, 68], 14), [[136, 92]]);
    for (let x = 134; x >= 18; x -= 8) near.push([x, bandBottom(x) - 12]);
    paint(poly(near, 14), { r: felt, b: 0.52, k: 0.8, g: 0.28, t: cloth }, OL);
    // 中央の割れ目と縫い目
    path(bez([22, 76], [30, 50], [56, 43], [72, 49], 18), felt[1], 2);
    path(bez([72, 49], [94, 60], [112, 64], [131, 70], 14), felt[1], 2);
    path(bez([23, 79], [31, 53], [56, 46], [72, 52], 18), felt[5]);
    path(bez([72, 52], [94, 63], [112, 67], [130, 73], 14), felt[5]);
    // 市松の帯
    const band = [];
    for (let x = 14; x <= 138; x += 8) band.push([x, bandBottom(x) - 19]);
    for (let x = 138; x >= 14; x -= 8) band.push([x, bandBottom(x)]);
    paint(poly(band), {
      r: white, c: (x, y) => {
        const d = bandBottom(x) - y;
        if (d < 3 || d > 17) return d < 1.5 || d > 18 ? red[0] : red[2];
        const col = Math.floor((x - 14) / 7), row = Math.floor((d - 3) / 4.8);
        const shade = -(x - 70) * 0.0022 + cloth(x, y);
        return (col + row) & 1 ? tone(red, 0.6 + shade, x, y) : tone(white, 0.74 + shade, x, y);
      }
    }, OL);
    // 下縁の黒い縁取り
    const hem = [];
    for (let x = 14; x <= 138; x += 8) hem.push([x, bandBottom(x) + 2.5]);
    paint(tube(hem, 3.2), { r: ribbon, b: 0.45, k: 0.8 }, OL);
  });

  const badge = lay(() => {
    // 左側の黒い花形章
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, r = i % 2 ? 13 : 16;
      pts.push([47 + Math.cos(a) * r, 80 + Math.sin(a) * r]);
    }
    paint(poly(pts, 6), { r: ribbon, b: 0.5, k: 0.9, t: (x, y) => Math.sin(Math.atan2(y - 80, x - 47) * 12) * 0.2 }, OL);
    paint(ell(47, 80, 8, 8), { r: metal, b: 0.55, k: 0.9, s: 0.5 }, OL);
    paint(ell(47, 80, 4, 4), { r: ribbon, b: 0.4 }, metal[0]);
    path([[44, 82], [47, 76], [50, 82]], metal[3]);
    line(36, 92, 58, 68, metal[2], 2); disc(58, 68, 2, metal[3]);
  });

  const tuft = lay(() => {
    // 赤い房
    for (let i = 0; i < 70; i++) {
      const a = hash(i, 101) * TAU, r = Math.sqrt(hash(i, 103)) * 10;
      paint(ell(57 + Math.cos(a) * r * 1.1, 55 + Math.sin(a) * r * 0.85, 4, 4), { r: red, b: 0.54 - Math.sin(a) * r * 0.022 - Math.cos(a) * r * 0.012, k: 0.6 }, i < 30 ? red[0] : red[1]);
    }
    for (let i = 0; i < 40; i++) {
      const a = hash(i, 107) * TAU, r = 3 + hash(i, 109) * 9;
      const x = 57 + Math.cos(a) * r, y = 55 + Math.sin(a) * r * 0.8;
      line(x, y, x + Math.cos(a) * 3, y + Math.sin(a) * 3, red[Math.sin(a) < 0 ? 4 : 2]);
    }
  });

  function tail(x0, y0, x1, y1, ph, t) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const k = i / 10;
      pts.push([x0 + (x1 - x0) * k + Math.sin(k * 2.6 - t * TAU * 2 + ph) * k * 3,
        y0 + (y1 - y0) * k + Math.sin(k * 6 - t * TAU * 2 + ph) * k * 6]);
    }
    paint(tube(pts, k => 4.5 + k * 2.2), { r: ribbon, b: 0.45, k: 0.6, t: (x, y, o) => Math.sin(o.u * 0.19 - t * TAU * 2 + ph) * 0.3 }, OL);
    path(pts.slice(1, 10), ribbon[3]);
    const e = pts[10], p = pts[9];
    const dx = e[0] - p[0], dy = e[1] - p[1], l = Math.hypot(dx, dy) || 1;
    const ux = dx / l, uy = dy / l;
    // 燕尾の切れ込み
    for (let d = 0; d < 8; d++) {
      for (let w = -d / 2; w <= d / 2; w += 0.5) {
        const x = Math.round(e[0] + ux * (d - 1) - uy * w), y = Math.round(e[1] + uy * (d - 1) + ux * w);
        if (x > 1 && x < N - 2 && y > 1 && y < N - 2) T[y * N + x] = 0;
      }
    }
  }

  return anim(36, (f, t) => {
    const bob = Math.round(Math.sin(t * TAU) * 1.5);
    tail(132, 84 + bob, 150, 141, 2.2, t);
    tail(128, 94 + bob, 126, 144, 0, t);
    blit(cap, 0, bob);
    paint(ell(131, 89 + bob, 5.5, 6.5), { r: ribbon, b: 0.55, k: 0.9, s: 0.4 }, OL);
    blit(badge, 0, bob);
    blit(tuft, 0, bob);
    glint(badge, 20 + t * 220, 5, 0.8, 0, bob);
    const p = Math.sin(t * TAU * 2);
    if (p > 0.3) spark(43, 76 + bob, Math.round(p * 6), metal[2]);
  });
})();
return cloth_scottish_tam_glengarry_hi;
},
function(){
const drink_thai_pink_nom_yen_hi = (() => {
  // 鮮やかな桃色が愛らしいタイの甘い冷乳杯　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : tone(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function lathe(cx, prof, m, mod) {
    const y0 = prof[0][0], y1 = prof[prof.length - 1][0];
    let w = 0;
    for (const q of prof) w = Math.max(w, q[1]);
    scan(cx - w, y0, cx + w, y1, (x, y) => {
      if (y < y0 || y > y1) return 0;
      let i = 1;
      while (i < prof.length - 1 && prof[i][0] < y) i++;
      const a = prof[i - 1], b = prof[i], hw = a[1] + (b[1] - a[1]) * ((y - a[0]) / (b[0] - a[0] || 1));
      const u = (x - cx) / (hw || 1);
      if (u < -1 || u > 1) return 0;
      const slope = clamp((b[1] - a[1]) / (b[0] - a[0] || 1), -1.5, 1.5);
      let t = lambert(u, -slope * 0.45, Math.sqrt(1 - u * u));
      if (u > 0.82) t += 0.12;
      if (m.spec && u > -0.55 && u < -0.34) t += 0.25 * m.spec;
      if (mod) t = mod(x, y, u, t);
      return t === null ? 0 : tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i > 0 ? i - 1 : 0], b = p[i], d = p[i + 1], e = p[i + 2 < p.length ? i + 2 : i + 1];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        const h0 = -0.5 * t3 + t2 - 0.5 * t, h1 = 1.5 * t3 - 2.5 * t2 + 1, h2 = -1.5 * t3 + 2 * t2 + 0.5 * t, h3 = 0.5 * t3 - 0.5 * t2;
        out.push([h0 * a[0] + h1 * b[0] + h2 * d[0] + h3 * e[0], h0 * a[1] + h1 * b[1] + h2 * d[1] + h3 * e[1]]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変化する立体の管
  // 楕円の帯（a0..a1の範囲）
  function ring(cx, cy, rx, ry, th, m, rot, a0, a1) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + th, flat = typeof m === "string" ? hex(m) : 0;
    let bx0 = cx - R, by0 = cy - R, bx1 = cx + R, by1 = cy + R;
    if (a0 !== undefined) {
      bx0 = by0 = S; bx1 = by1 = 0;
      for (let i = 0; i <= 8; i++) {
        const t = a0 + (a1 - a0) * i / 8, p = Math.cos(t) * rx, q = Math.sin(t) * ry, x = cx + p * ca - q * sa, y = cy + p * sa + q * ca;
        bx0 = Math.min(bx0, x - th - 2); bx1 = Math.max(bx1, x + th + 2); by0 = Math.min(by0, y - th - 2); by1 = Math.max(by1, y + th + 2);
      }
    }
    scan(bx0, by0, bx1, by1, (x, y) => {
      const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
      const q = Math.sqrt(u * u / (rx * rx) + v * v / (ry * ry));
      if (q < 0.05) return 0;
      const len = Math.sqrt(u * u + v * v), d = (len - len / q) / (th / 2);
      if (d < -1 || d > 1) return 0;
      if (a0 !== undefined) {
        let an = Math.atan2(v / ry, u / rx);
        an = ((an - a0) % TAU + TAU) % TAU;
        if (an > a1 - a0) return 0;
      }
      if (flat) return flat;
      const nx = (x - cx) / (len || 1) * d, ny = (y - cy) / (len || 1) * d;
      let t = lambert(nx, ny, Math.sqrt(1 - d * d));
      if (m.spec) t += Math.pow(Math.max(0, Math.cos(Math.atan2(v, u) - 4)), 12) * 0.3 * m.spec;
      return tone(m, t, x, y);
    });
  }
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function wisp(f, len, x, y, h, seed, c1, c2) {
    for (let k = 0; k < h; k++) {
      const p = ((k / h - f / len + seed) % 1 + 1) % 1;
      if (p > 0.72) continue;
      const sx = x + Math.sin(k * 0.17 - f / len * TAU + seed * 9) * (2 + k * 0.06);
      const w = Math.round(Math.sin(p / 0.72 * Math.PI) * 3.2 * (1 - k / h * 0.4));
      for (let i = 0; i < w; i++) put(sx + i - w / 2, y - k, hex(i === 0 || i === w - 1 ? c2 : c1));
    }
  }
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const MILK = M("#a8275f #cf3b78 #ea5793 #f77bab #ff9fc2 #ffc4da", "soft");
  const SYRUP = M("#6e0f3c #98164c #bd245f #db3c76", "soft", 0.5);
  const CREAM = M("#d9a7b0 #efcbc8 #fbe6dc #fff8ee", "soft");
  const ICE = M("#6f9ec4 #9cc7e2 #c4e3f2 #e6f6fc #ffffff", "speck", 0.8);
  const GLASS = M("#6d8fae #93b7d1 #bedaea #e3f2f9", "none");
  const STRAW = M("#6b0c1c #a5152a #dc2b3c #f76a6e", "none", 0.8);
  const hw = y => 37 - (y - 52) * 0.098;
  const CX = 80;
  function ice(x, y, w, h, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    part(() => {
      poly([P(-w, -h * 0.6), P(-w * 0.2, -h), P(w, -h * 0.5), P(w * 0.2, -h * 0.05)], ICE, 0.25, 0.3);
      poly([P(-w, -h * 0.6), P(w * 0.2, -h * 0.05), P(w * 0.1, h), P(-w * 0.85, h * 0.55)], ICE, 0.05, 0.4);
      poly([P(w * 0.2, -h * 0.05), P(w, -h * 0.5), P(w * 0.9, h * 0.6), P(w * 0.1, h)], ICE, -0.18, 0.3);
      path([P(-w * 0.8, -h * 0.55), P(w * 0.15, -h * 0.05), P(w * 0.1, h * 0.7)], "#ffffff", 1);
    }, "#4f7298");
  }
  function back() {
    // 厚底と内壁
    part(() => {
      lathe(CX, [[52, 37], [140, 28.4], [147, 27], [151, 22]], GLASS);
    }, "#3c587c");
    // 中身
    area(CX - 36, 62, CX + 36, 139, MILK, (x, y) => {
      const w = hw(y) - 3, u = (x - CX) / w;
      if (Math.abs(u) > 1 || y < 62 + 2.5 * Math.sin(x * 0.19) || y > 138 - u * u * 4) return null;
      return 0.68 - u * u * 0.34 - u * 0.14 - (y - 62) * 0.0022 + Math.sin((x + y * 0.6) * 0.09 + noise(x * 0.05, y * 0.05) * 6) * 0.1;
    });
    // 底に沈むシロップ
    area(CX - 34, 108, CX + 34, 139, SYRUP, (x, y) => {
      const w = hw(y) - 3, u = (x - CX) / w;
      const top = 120 + 7 * Math.sin(x * 0.13 + 1) + 5 * noise(x * 0.14, 3.3) - Math.max(0, u - 0.3) * 14;
      if (Math.abs(u) > 1 || y < top || y > 138 - u * u * 4) return null;
      return 0.62 - u * u * 0.3 - u * 0.18 + (y - top < 2.5 ? 0.3 : 0);
    });
    // 底からとろりと立ちのぼる練乳
    area(CX - 33, 70, CX + 33, 134, CREAM, (x, y) => {
      const w = hw(y) - 3.5, u = (x - CX) / w;
      if (Math.abs(u) > 1 || y > 134 - u * u * 4) return null;
      const n = noise(x * 0.06 + Math.sin(y * 0.07) * 1.4, y * 0.028) * 0.75 + noise(x * 0.17, y * 0.09) * 0.25;
      const d = (y - 70) / 64 * 0.5 + n - 0.82;
      if (d < 0 || (d < 0.05 && hash(x, y) > d * 20)) return null;
      return 0.22 + d * 1.5 - u * 0.2;
    });
    // 液面の泡
    for (let i = 0; i < 26; i++) {
      const x = CX - 30 + i * 2.4 + hash(i, 4) * 2, y = 61 + 2.5 * Math.sin(x * 0.19) + hash(i, 9) * 4;
      ell(x, y, 1.4 + hash(i, 2), 1.2 + hash(i, 1), M("#f08ab4 #ffc0d8 #fff0f6", "none"));
    }
  }
  function front() {
    // ガラスの反射と縁
    for (let y = 56; y < 144; y++) {
      const w = hw(y);
      put(CX - w + 1, y, hex("#e8f6ff")); put(CX - w + 2, y, hex("#b4d4ea"));
      put(CX + w - 1, y, hex("#d4ecfa")); put(CX + w - 2, y, hex("#8fb4d2"));
      if (y > 66 && y < 132 && (y < 108 || y > 113)) {
        for (let k = 0; k < 4; k++) put(CX - w + 6 + k, y, hex(k < 2 ? "#ffffff" : "#ffd6e8"));
        put(CX - w + 12, y, hex("#ffc0da"));
      }
      if (y > 92 && y < 134) put(CX + w - 7, y, hex("#ffb4d2"));
    }
    ring(CX, 53, 36, 6, 3.4, GLASS, 0, 0, Math.PI);
    curve([[CX - 35, 54], [CX - 20, 58], [CX, 59.5], [CX + 20, 58], [CX + 35, 54]], "#ffffff", 1);
    curve([[CX - 24, 144], [CX - 8, 147], [CX + 12, 147], [CX + 24, 144]], "#ffffff", 1);
    curve([[CX - 26, 140], [CX, 143], [CX + 26, 140]], "#7fa6c6", 1);
    for (const [x, y, r] of [[52, 74, 2.4], [109, 86, 2], [57, 112, 1.8], [103, 126, 2.6], [96, 70, 1.6], [66, 131, 1.6]]) {
      ell(x, y, r, r * 1.3, M("#d8739f #ffb8d4 #ffffff", "none", 1));
      put(x - 1, y - 1, hex("#ffffff"));
    }
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("back", back);
    // 赤いストロー
    part(() => {
      cap(115, 16, 90, 80, 4.6, 4.6, STRAW);
      cap(115, 16, 120, 14, 4.6, 4.2, STRAW);
      for (let i = 0; i < 6; i++) line(111 - i * 3.9 - 3, 22 + i * 10 - 2, 111 - i * 3.9 + 5, 22 + i * 10 + 1, "#ff9a94", 2);
    }, "#3c0814");
    const bob = Math.round(Math.sin(a) * 1.2);
    ice(56, 52 + bob, 13, 11, -0.25);
    ice(101, 54 - bob, 12, 10, 0.35);
    ice(70, 40, 12, 11, 0.2);
    ice(88, 44 + bob, 13, 10, -0.4);
    ice(62, 62 - bob, 10, 9, 0.5);
    ice(79, 58, 14, 11, -0.1);
    ice(97, 66 + bob, 9, 8, -0.5);
    ice(79, 30, 8, 7, 0.6);
    cached("front", front);
    // 水滴がつたう
    const dy = f < 36 ? f * f / 26 : -1;
    if (dy >= 0) {
      for (let k = 1; k < 7 && k < dy; k++) put(106, 76 + dy - k - 2, hex("#ffd8ea"));
      ell(106, 76 + dy, 2, 2.8, M("#e884ac #ffc8de #ffffff", "none", 1));
    }
    wisp(f, 48, 45, 62, 40, 0.1, "#eaf6ff", "#a9cde6");
    wisp(f, 48, 122, 74, 40, 0.55, "#eaf6ff", "#a9cde6");
    wisp(f, 48, 58, 36, 26, 0.8, "#eaf6ff", "#a9cde6");
    twinkle(f, 48, 2, 63, 43, 6, "#bfe8ff");
    twinkle(f, 48, 18, 92, 40, 5, "#bfe8ff");
    twinkle(f, 48, 32, 77, 55, 6, "#bfe8ff");
    twinkle(f, 48, 40, 55, 100, 4, "#ffd0e8");
    return show();
  };
})();
return drink_thai_pink_nom_yen_hi;
},
function(){
const toy_windup_tin_train_oval_hi = (() => {
  // 楕円レールを回る小さなブリキのぜんまい汽車　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : tone(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  // 太さが変化する立体の管
  // 楕円の帯（a0..a1の範囲）
  function ring(cx, cy, rx, ry, th, m, rot, a0, a1) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + th, flat = typeof m === "string" ? hex(m) : 0;
    let bx0 = cx - R, by0 = cy - R, bx1 = cx + R, by1 = cy + R;
    if (a0 !== undefined) {
      bx0 = by0 = S; bx1 = by1 = 0;
      for (let i = 0; i <= 8; i++) {
        const t = a0 + (a1 - a0) * i / 8, p = Math.cos(t) * rx, q = Math.sin(t) * ry, x = cx + p * ca - q * sa, y = cy + p * sa + q * ca;
        bx0 = Math.min(bx0, x - th - 2); bx1 = Math.max(bx1, x + th + 2); by0 = Math.min(by0, y - th - 2); by1 = Math.max(by1, y + th + 2);
      }
    }
    scan(bx0, by0, bx1, by1, (x, y) => {
      const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
      const q = Math.sqrt(u * u / (rx * rx) + v * v / (ry * ry));
      if (q < 0.05) return 0;
      const len = Math.sqrt(u * u + v * v), d = (len - len / q) / (th / 2);
      if (d < -1 || d > 1) return 0;
      if (a0 !== undefined) {
        let an = Math.atan2(v / ry, u / rx);
        an = ((an - a0) % TAU + TAU) % TAU;
        if (an > a1 - a0) return 0;
      }
      if (flat) return flat;
      const nx = (x - cx) / (len || 1) * d, ny = (y - cy) / (len || 1) * d;
      let t = lambert(nx, ny, Math.sqrt(1 - d * d));
      if (m.spec) t += Math.pow(Math.max(0, Math.cos(Math.atan2(v, u) - 4)), 12) * 0.3 * m.spec;
      return tone(m, t, x, y);
    });
  }
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const BASE = M("#3a1f1a #5c3524 #835031 #a86f42 #c99358", "wood");
  const GRASS = M("#173d24 #27612f #3a853a #5aa844 #86c653", "speck");
  const STEEL = M("#4c5670 #77849e #a7b4ca #d8e2ee #ffffff", "none", 0.8);
  const TIE = M("#2e1712 #4f2a1c #704028", "wood");
  const LEAF = M("#0f3a26 #1b5c33 #2c8240 #4aa94a #84d15c", "pores");
  const WALL = M("#9a7a58 #c8a878 #ead2a0 #fff0c8", "brush");
  const ROOF = M("#5e1420 #8f2028 #c23430 #e45a44", "wood");
  const RED = M("#4a0c14 #83141c #bd2326 #e6463a #ff8a68", "none", 0.9);
  const BLUE = M("#101c52 #1b3488 #2a58bd #4486e0 #86bcf8", "none", 0.9);
  const GOLD = M("#6e4310 #a96f18 #dca42c #f8d35a #fff3b0", "none", 1);
  const CX = 82, CY = 98, RX = 58, RY = 36;
  function scenery() {
    // 木の台座
    part(() => {
      const SIDE = M("#2a1412 #462619 #653a24", "wood");
      ell(CX, CY + 10, 72, 45, SIDE);
      area(CX - 72, CY + 2, CX + 72, CY + 10, SIDE, x => 0.62 - (x - CX) / 260);
      ell(CX, CY + 2, 72, 45, BASE);
    }, "#1d0c10");
    part(() => ell(CX, CY + 1, 68, 41.5, GRASS), "#2a3018");
    // 線路：枕木とレール2本
    for (let i = 0; i < 46; i++) {
      const t = i / 46 * TAU, c = Math.cos(t), s = Math.sin(t);
      part(() => cap(CX + c * (RX - 8), CY + s * (RY - 6), CX + c * (RX + 8), CY + s * (RY + 6), 1.7, 1.7, TIE), "#24100c");
    }
    for (const d of [-4.5, 4.5]) part(() => ring(CX, CY, RX + d, RY + d * 0.75, 2.6, STEEL, 0), "#30384e");
    for (let i = 0; i < 60; i++) {
      const x = CX - 40 + hash(i, 1) * 80, y = CY - 18 + hash(i, 2) * 36;
      if (((x - CX) / 44) ** 2 + ((y - CY) / 24) ** 2 > 1) continue;
      line(x, y, x - 1, y - 2, "#9fdc62"); line(x + 2, y, x + 3, y - 2, "#2c6c30");
    }
  }
  function station() {
    part(() => {
      poly([[84, 76], [106, 76], [106, 96], [84, 96]], WALL, 0, 0.4);
      poly([[106, 76], [115, 70], [115, 89], [106, 96]], WALL, -0.25, 0.2);
      for (const x of [87, 99]) { poly([[x, 80], [x + 5, 80], [x + 5, 86], [x, 86]], M("#2a4c78 #5a92c0 #b8e4f4", "none"), 0.1); line(x + 2, 80, x + 2, 86, "#fff4d8"); }
      poly([[92, 85], [98, 85], [98, 96], [92, 96]], TIE, 0.2); put(96, 91, hex("#ffd84c"));
      line(108, 79, 112, 76, "#5a92c0", 2); line(108, 84, 112, 81, "#2a4c78", 2);
    }, "#3a1c14");
    part(() => {
      poly([[80, 77], [95, 60], [110, 77]], ROOF, 0.05, 0.3);
      poly([[95, 60], [104, 55], [119, 70], [110, 77]], ROOF, -0.2, 0.3);
      for (let k = 1; k < 4; k++) line(95 + k * 4, 60 + k * 4 - 2, 104 + k * 4, 55 + k * 4 - 2, "#701624");
      line(95, 60, 104, 55, "#ffa070");
    }, "#35080e");
    part(() => ell(95, 71, 4, 4, M("#b8a890 #fff8e0", "none")), "#4a2a1c");
    line(95, 71, 95, 69, "#201018"); line(95, 71, 97, 71, "#201018");
  }
  function tree() {
    part(() => cap(61, 97, 61, 82, 3.4, 2.6, TIE), "#1c0c08");
    for (const [x, y, r] of [[52, 79, 10], [70, 78, 10], [61, 73, 13], [55, 63, 10], [67, 62, 10], [61, 52, 10]])
      part(() => ell(x, y, r, r * 0.9, LEAF), "#0a2a1c");
    for (const [x, y] of [[55, 60], [68, 70], [58, 76], [64, 50]]) { ell(x, y, 2, 2, RED); put(x - 1, y - 1, hex("#ffd0c0")); }
  }
  // 線路面の向きに合わせて立体の箱を投影する
  function car(t, len, wid, z0, z1, m, deco) {
    const px = CX + Math.cos(t) * RX, py = CY + Math.sin(t) * RY;
    let fx = -Math.sin(t) * RX, fy = Math.cos(t) * RY / 0.62;
    const l = Math.hypot(fx, fy); fx /= l; fy /= l;
    const at = (u, v, z) => [px + u * fx - v * fy, py + (u * fy + v * fx) * 0.62 - z];
    const faces = [];
    const c = [[len, -wid], [len, wid], [-len, wid], [-len, -wid]];
    for (let i = 0; i < 4; i++) {
      const a = c[i], b = c[(i + 1) % 4];
      const ny = ((a[0] + b[0]) * fy + (a[1] + b[1]) * fx), nx = ((a[0] + b[0]) * fx - (a[1] + b[1]) * fy);
      if (ny > 0.01) faces.push([[at(a[0], a[1], z0), at(b[0], b[1], z0), at(b[0], b[1], z1), at(a[0], a[1], z1)], -0.08 - nx / (Math.hypot(nx, ny) || 1) * 0.2]);
    }
    part(() => {
      for (const q of faces) poly(q[0], m, q[1], 0.25);
      poly(c.map(p => at(p[0], p[1], z1)), m, 0.18, 0.25);
    }, "#1c0c24");
    if (deco) deco(at);
  }
  function wheels(t, len) {
    for (const u of [-len * 0.65, len * 0.65]) for (const s of [-1, 1]) {
      const px = CX + Math.cos(t) * RX, py = CY + Math.sin(t) * RY;
      let fx = -Math.sin(t) * RX, fy = Math.cos(t) * RY / 0.62;
      const l = Math.hypot(fx, fy); fx /= l; fy /= l;
      const x = px + u * fx - s * 7 * fy, y = py + (u * fy + s * 7 * fx) * 0.62 - 3;
      cached("wheel", () => part(() => { ell(20, 20, 3.6, 3.6, GOLD); put(20, 20, hex("#3a1c10")); }, "#2a140a"), Math.round(x) - 20, Math.round(y) - 20);
    }
  }
  function loco(t, f) {
    wheels(t, 11);
    car(t, 12, 7, 3, 8, GOLD);
    const px = CX + Math.cos(t) * RX, py = CY + Math.sin(t) * RY;
    let fx = -Math.sin(t) * RX, fy = Math.cos(t) * RY / 0.62;
    const l = Math.hypot(fx, fy); fx /= l; fy /= l;
    const at = (u, z) => [px + u * fx, py + u * fy * 0.62 - z];
    const boiler = () => {
      const a = at(-1, 14), b = at(11, 14);
      part(() => cap(a[0], a[1], b[0], b[1], 6.6, 6.6, RED), "#2a060c");
      const n = at(11, 14);
      part(() => ell(n[0], n[1], 4.4, 4.4, M("#1a1420 #3a3448 #6a6680", "none", 1)), "#0c0810");
      put(n[0] - 1, n[1] - 1, hex("#ffe680")); put(n[0], n[1], hex("#ffd040"));
      const s = at(7, 19);
      part(() => { cap(s[0], s[1], s[0], s[1] - 6, 2.4, 2.4, BLUE); ell(s[0], s[1] - 7, 3.8, 2.2, GOLD); }, "#140c30");
      const d = at(2, 20);
      part(() => ell(d[0], d[1], 3, 3, GOLD), "#4a2a08");
    };
    const cab = () => {
      car(t + 0, 1, 1, 0, 0, GOLD);
      const k = t - 7.5 / Math.hypot(Math.sin(t) * RX, Math.cos(t) * RY);
      car(k, 5.5, 7, 8, 23, BLUE, p => {
        const w = p(0, 7.2, 17), w2 = p(0, -7.2, 17), q = w[1] > w2[1] ? w : w2;
        poly([[q[0] - 3, q[1] - 3], [q[0] + 3, q[1] - 3], [q[0] + 3, q[1] + 3], [q[0] - 3, q[1] + 3]], M("#f4d880 #fff6c0", "none"), 0);
      });
      car(k, 7, 8.5, 23, 26, RED);
    };
    if (fy > 0) { cab(); boiler(); } else { boiler(); cab(); }
  }
  function wagon(t) {
    wheels(t, 9);
    car(t, 10, 7, 4, 14, BLUE, at => {
      for (const s of [-7.2, 7.2]) {
        const a = at(-8, s, 9), b = at(8, s, 9);
        if (a[1] + b[1] > 2 * (CY + Math.sin(t) * RY - 9)) line(a[0], a[1], b[0], b[1], "#ffd84c");
      }
    });
    car(t, 8, 5.5, 14, 17, GOLD);
  }
  return function (frame = 0) {
    const f = begin(frame, 48), t = f / 48 * TAU + 1.95;
    cached("floor", scenery);
    const items = [
      [CY + Math.sin(t) * RY, () => loco(t, f)],
      [CY + Math.sin(t - 0.5) * RY, () => wagon(t - 0.5)],
      [CY - 2, () => cached("station", station)],
      [CY - 1, () => cached("tree", tree)]
    ];
    items.sort((a, b) => a[0] - b[0]);
    for (const it of items) it[1]();
    // ぜんまい汽車の煙
    for (let k = 3; k >= 0; k--) {
      const age = (f % 12 + k * 12) / 48, u = t - age * 1.1;
      const x = CX + Math.cos(u) * RX, y = CY + Math.sin(u) * RY - 33 - age * 20;
      const r = 1.8 + Math.sin(age * Math.PI) * 2.2;
      const n = Math.round(r * 2);
      if (age < 0.85) cached("smoke" + n, () => part(() => ell(20, 20, n / 2, n * 0.42, M("#a8a8c4 #d8dcec #ffffff", "soft")), "#72708e"), Math.round(x) - 20, Math.round(y) - 20);
    }
    twinkle(f, 48, 6, 30, 108, 5);
    twinkle(f, 48, 30, 134, 92, 5);
    return show();
  };
})();
return toy_windup_tin_train_oval_hi;
},
function(){
const deco_glass_jellyfish_paperweight_hi = (() => {
  // 透明な硝子球の中で青いクラゲが舞う置物　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : tone(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function lathe(cx, prof, m, mod) {
    const y0 = prof[0][0], y1 = prof[prof.length - 1][0];
    let w = 0;
    for (const q of prof) w = Math.max(w, q[1]);
    scan(cx - w, y0, cx + w, y1, (x, y) => {
      if (y < y0 || y > y1) return 0;
      let i = 1;
      while (i < prof.length - 1 && prof[i][0] < y) i++;
      const a = prof[i - 1], b = prof[i], hw = a[1] + (b[1] - a[1]) * ((y - a[0]) / (b[0] - a[0] || 1));
      const u = (x - cx) / (hw || 1);
      if (u < -1 || u > 1) return 0;
      const slope = clamp((b[1] - a[1]) / (b[0] - a[0] || 1), -1.5, 1.5);
      let t = lambert(u, -slope * 0.45, Math.sqrt(1 - u * u));
      if (u > 0.82) t += 0.12;
      if (m.spec && u > -0.55 && u < -0.34) t += 0.25 * m.spec;
      if (mod) t = mod(x, y, u, t);
      return t === null ? 0 : tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i > 0 ? i - 1 : 0], b = p[i], d = p[i + 1], e = p[i + 2 < p.length ? i + 2 : i + 1];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        const h0 = -0.5 * t3 + t2 - 0.5 * t, h1 = 1.5 * t3 - 2.5 * t2 + 1, h2 = -1.5 * t3 + 2 * t2 + 0.5 * t, h3 = 0.5 * t3 - 0.5 * t2;
        out.push([h0 * a[0] + h1 * b[0] + h2 * d[0] + h3 * e[0], h0 * a[1] + h1 * b[1] + h2 * d[1] + h3 * e[1]]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変化する立体の管
  function tube(p, r0, r1, m) {
    const q = spline(p), n = q.length - 1;
    for (let i = 0; i < n; i += 3) {
      const j = Math.min(n, i + 3);
      cap(q[i][0], q[i][1], q[j][0], q[j][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * j / n, m);
    }
  }
  // 楕円の帯（a0..a1の範囲）
  function ring(cx, cy, rx, ry, th, m, rot, a0, a1) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + th, flat = typeof m === "string" ? hex(m) : 0;
    let bx0 = cx - R, by0 = cy - R, bx1 = cx + R, by1 = cy + R;
    if (a0 !== undefined) {
      bx0 = by0 = S; bx1 = by1 = 0;
      for (let i = 0; i <= 8; i++) {
        const t = a0 + (a1 - a0) * i / 8, p = Math.cos(t) * rx, q = Math.sin(t) * ry, x = cx + p * ca - q * sa, y = cy + p * sa + q * ca;
        bx0 = Math.min(bx0, x - th - 2); bx1 = Math.max(bx1, x + th + 2); by0 = Math.min(by0, y - th - 2); by1 = Math.max(by1, y + th + 2);
      }
    }
    scan(bx0, by0, bx1, by1, (x, y) => {
      const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
      const q = Math.sqrt(u * u / (rx * rx) + v * v / (ry * ry));
      if (q < 0.05) return 0;
      const len = Math.sqrt(u * u + v * v), d = (len - len / q) / (th / 2);
      if (d < -1 || d > 1) return 0;
      if (a0 !== undefined) {
        let an = Math.atan2(v / ry, u / rx);
        an = ((an - a0) % TAU + TAU) % TAU;
        if (an > a1 - a0) return 0;
      }
      if (flat) return flat;
      const nx = (x - cx) / (len || 1) * d, ny = (y - cy) / (len || 1) * d;
      let t = lambert(nx, ny, Math.sqrt(1 - d * d));
      if (m.spec) t += Math.pow(Math.max(0, Math.cos(Math.atan2(v, u) - 4)), 12) * 0.3 * m.spec;
      return tone(m, t, x, y);
    });
  }
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const SEA = M("#0b0c2e #131a4a #1d2e6a #2a4688 #3c62a4 #5a88c0", "soft");
  const BASE = M("#2c5278 #4a7ea4 #76aac8 #a8d4e4 #d8f2f8 #ffffff", "none", 0.8);
  const BELL = M("#4a3a96 #6c5cc0 #9486e0 #beb6f4 #e2e0ff #ffffff", "soft", 0.8);
  const CORE = M("#7a2e98 #a846b8 #d872d0 #f4aee8 #ffe4fc", "soft", 1);
  const ARM = M("#6a3aa0 #9c5cc4 #cc8ce0 #f0c4f4", "none");
  const CX = 82, CY = 77, R = 62;
  function dome() {
    part(() => area(CX - R, CY - R, CX + R, CY + 58, SEA, (x, y) => {
      const dx = (x - CX) / R, dy = (y - CY) / R, d = dx * dx + dy * dy;
      if (d > 1 || y > 134) return null;
      const glow = Math.max(0, 1 - Math.hypot(x - CX, (y - 66) * 1.1) / 46);
      return 0.22 + glow * 0.38 + dy * 0.12 - dx * 0.06 + (d > 0.86 ? (d - 0.86) * 2.6 : 0);
    }), "#14123a");
    ring(CX, CY, R - 1.5, R - 1.5, 2, M("#4a6ab0 #7aa4d8 #c4e4fa", "none"), 0, 2.2, 7.3);
  }
  function base() {
    part(() => {
      lathe(CX, [[126, 50], [131, 58], [138, 59], [146, 55], [151, 42]], BASE);
    }, "#1c2c50");
    part(() => ell(CX, 128, 49, 8.5, M("#3a5c94 #5c8cbc #94c4e0 #cdeef8", "soft")), "#27406a");
    for (let i = 0; i < 42; i++) {
      const x = CX - 46 + hash(i, 6) * 92, y = 124 + hash(i, 8) * 8;
      if (((x - CX) / 47) ** 2 + ((y - 128) / 7) ** 2 > 1) continue;
      put(x, y, hex("#e8fcff")); put(x + 1, y, hex("#9cd4ec"));
    }
    curve([[30, 138], [50, 144], [82, 146], [114, 144], [134, 138]], "#e8fcff", 1);
    curve([[36, 134], [56, 139], [82, 140]], "#c4ecf8", 2);
  }
  function glare() {
    ring(CX, CY, R - 7, R - 7, 4.5, "#bfe2ff", 0, 3.45, 4.35);
    ring(CX, CY, R - 7, R - 7, 2, "#ffffff", 0, 3.55, 4.15);
    ring(CX, CY, R - 7, R - 7, 3.5, "#bfe2ff", 0, 4.52, 4.66);
    ring(CX, CY, R - 6, R - 6, 2, "#7cb0e4", 0, 0.25, 1);
    ell(38, 90, 2.4, 6, "#a8d4fa", 0.15);
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("dome", dome);
    const pulse = Math.sin(a * 2), bob = Math.round(Math.sin(a) * 3);
    const bx = CX, by = 66 + bob, w = 30 - pulse * 3, h = 25 + pulse * 2.4;
    // 外側の細い触手
    for (let i = 0; i < 9; i++) {
      const u = (i - 4) / 4, x = bx + u * (w - 4), len = 34 + hash(i, 3) * 16 - Math.abs(u) * 6;
      const p = [];
      for (let k = 0; k <= 5; k++) p.push([x + u * k * 1.4 + Math.sin(a * 2 - k * 1.1 + i) * k * 0.9, by + 4 + len * k / 5]);
      curve(p, i % 2 ? "#8fa0ee" : "#c99cf0", 1);
    }
    // ひらひらした口腕
    for (const [s, c] of [[-1, 0], [1, 2], [0, 4]]) {
      const p = [];
      for (let k = 0; k <= 4; k++) p.push([bx + s * (7 + k * 1.6) + Math.sin(a * 2 - k * 1.5 + c) * 3.6, by + k * 10.5]);
      part(() => tube(p, 4, 0.8, ARM), "#3a2470");
      curve(p, "#fbdcff", 1);
    }
    // 傘
    part(() => {
      area(bx - w, by - h, bx + w, by + 8, BELL, (x, y) => {
        const u = (x - bx) / w, v = (y - by) / h;
        const lip = 3 + 3.2 * Math.abs(Math.sin(u * 9.5));
        if (u * u + (v < 0 ? v * v : 0) > 1 || y > by + lip * (1 - u * u * 0.6)) return null;
        const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return 0.36 + (1 - nz) * 0.3 - u * 0.2 - v * 0.24 + (v > -0.05 ? 0.14 : 0);
      });
    }, "#322468");
    // 内側の光る器官
    for (const [dx, dy, rx, ry] of [[-9, -9, 6.5, 5], [9, -9, 6.5, 5], [0, -13, 6, 6], [0, -5, 5, 4]])
      part(() => ell(bx + dx, by + dy - pulse, rx, ry, CORE), "#8e5cc8");
    for (let i = -3; i <= 3; i++) curve([[bx + i * 2, by - h + 4], [bx + i * 6.4, by - h * 0.45], [bx + i * 8.6, by]], "#d4ccfc", 1);
    ell(bx - w * 0.46, by - h * 0.62, 6.5, 3, "#ffffff", -0.62);
    ell(bx - w * 0.68, by - h * 0.28, 1.6, 1.6, "#ffffff");
    for (let i = -5; i <= 5; i++) {
      const u = i / 5.6, x = bx + u * w, y = by + 1 + 2.4 * (1 - u * u);
      ell(x, y, 1.3, 1.3, (f + i * 4 + 48) % 24 < 9 ? "#ffffff" : "#e88ce8");
    }
    // 小泡
    for (let i = 0; i < 11; i++) {
      const p = (f / 48 + hash(i, 5)) % 1;
      const x = CX + (i % 2 ? 1 : -1) * (26 + hash(i, 7) * 22) + Math.sin(a * 2 + i) * 1.6, y = 120 - p * 72 - hash(i, 2) * 8;
      const r = 1.2 + hash(i, 9) * 2.6;
      ring(x, y, r, r, 1.4, "#8cc0f0");
      put(x - r * 0.4, y - r * 0.4, hex("#ffffff"));
    }
    cached("glare", glare);
    cached("base", base);
    twinkle(f, 48, 4, 49, 41, 7, "#c8e8ff");
    twinkle(f, 48, 20, 108, 62, 5, "#f4c8ff");
    twinkle(f, 48, 34, 62, 130, 5, "#c8f4ff");
    return show();
  };
})();
return deco_glass_jellyfish_paperweight_hi;
},
function(){
const mat_raw_amazonite_block_hi = (() => {
  // 白い縞が走る爽やかな青緑の天河石原石　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 太さが変化する立体の管
  // 楕円の帯（a0..a1の範囲）
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const STONE = M("#0d3f48 #145e62 #1f827c #31a896 #4ecab0 #7fe4c8 #b4f6de #e6fff2", "stone");
  const ROCK = M("#2c2630 #463c46 #665a60 #8a7c7c #b0a298", "stone");
  const VEIN = M("#4cae9c #8cdcc8 #cdf8ea #ffffff", "speck");
  // 1面：地の色、白い格子状の筋、縁の欠け
  function face(p, bias, dirA, dirB, seed) {
    part(() => {
      poly(p, STONE, bias, 0.34);
      let a = S, b = S, c = 0, d = 0;
      for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
      for (let y = b | 0; y <= d; y++) for (let x = a | 0; x <= c; x++) {
        if (!inside(p, x, y) || !inside(p, x + 2, y + 2) || !inside(p, x - 2, y - 2)) continue;
        const u = x * dirA[0] + y * dirA[1] + noise(x * 0.09 + seed, y * 0.09) * 7;
        const v = x * dirB[0] + y * dirB[1] + noise(x * 0.13, y * 0.13 + seed) * 4;
        const k = Math.floor(u / 10);
        const s = ((u % 10) + 10) % 10;
        if (s < 1.9 && noise(x * 0.07 + k, y * 0.07 + seed) > 0.3) put(x, y, tone(VEIN, 0.62 + bias * 0.9 + (s < 0.9 ? 0.2 : 0), x, y));
        else if ((((v % 15) + 15) % 15) < 1.1 && noise(x * 0.15, y * 0.15 + k) > 0.52) put(x, y, tone(VEIN, 0.4 + bias * 0.9, x, y));
        else if (s > 1.9 && s < 2.9 && noise(x * 0.07 + k, y * 0.07 + seed) > 0.45) put(x, y, tone(STONE, 0.34 + bias, x, y));
      }
    }, "#0a2e36");
  }
  function block() {
    // 母岩
    part(() => poly([[14, 132], [30, 120], [66, 134], [112, 130], [148, 122], [152, 138], [128, 149], [76, 153], [34, 148]], ROCK, -0.05, 0.6), "#1c1620");
    for (let i = 0; i < 26; i++) {
      const x = 24 + hash(i, 1) * 118, y = 138 + hash(i, 2) * 10;
      line(x, y, x + 3, y - 1, "#beb0a4"); line(x, y + 1, x + 3, y, "#382e38");
    }
    // 奥の結晶
    face([[104, 38], [122, 28], [142, 40], [126, 50]], 0.2, [0.9, 0.45], [0.2, -1], 8);
    face([[104, 38], [126, 50], [124, 118], [104, 110]], -0.02, [1, 0.12], [0.3, 1], 5);
    face([[126, 50], [142, 40], [144, 112], [124, 118]], -0.24, [0.8, -0.6], [0.5, 0.9], 6);
    // 主結晶
    face([[24, 48], [58, 20], [108, 30], [114, 36], [78, 62], [66, 60]], 0.24, [0.55, 0.85], [0.95, -0.3], 1);
    face([[24, 48], [66, 60], [78, 62], [76, 142], [64, 144], [22, 122], [20, 62]], 0.0, [1, -0.34], [0.2, 1], 2);
    face([[78, 62], [114, 36], [116, 106], [106, 118], [76, 142]], -0.23, [0.75, 0.68], [-0.4, 0.9], 3);
    // 劈開の段差
    part(() => {
      poly([[24, 92], [38, 96], [38, 112], [24, 108]], STONE, 0.08, 0.3);
      poly([[38, 96], [45, 93], [45, 108], [38, 112]], STONE, -0.2, 0.3);
      poly([[24, 92], [31, 89], [45, 93], [38, 96]], STONE, 0.3, 0.2);
    }, "#0a3c42");
    line(78, 62, 76, 140, "#a8f4dc"); line(79, 62, 77, 139, "#0e5458");
    line(26, 48, 66, 60, "#eafff6"); line(66, 60, 77, 62, "#eafff6"); line(78, 62, 112, 37, "#d0ffec");
    line(26, 47, 57, 21, "#f4fffa");
    path([[88, 76], [96, 88], [93, 96], [100, 108]], "#0e5058"); path([[89, 76], [97, 88], [94, 96], [101, 108]], "#8ceacc");
    // 手前の小結晶
    face([[108, 108], [126, 100], [142, 108], [124, 118]], 0.24, [0.6, 0.8], [1, -0.2], 9);
    face([[108, 108], [124, 118], [123, 140], [108, 132]], 0.02, [1, -0.2], [0.2, 1], 10);
    face([[124, 118], [142, 108], [142, 128], [123, 140]], -0.22, [0.8, 0.6], [-0.3, 1], 11);
    face([[14, 124], [25, 116], [36, 123], [26, 130]], 0.22, [0.6, 0.8], [1, -0.2], 12);
    face([[14, 124], [26, 130], [27, 142], [17, 137]], 0, [1, -0.2], [0.2, 1], 13);
    face([[26, 130], [36, 123], [37, 135], [27, 142]], -0.22, [0.8, 0.6], [-0.3, 1], 14);
  }
  const WHITE = hex("#f4fffc");
  return function (frame = 0) {
    const f = begin(frame, 48);
    cached("block", block);
    // 劈開面を斜めに通る光
    const pos = f * 9 - 40;
    if (f < 34) {
      for (let y = 18; y < 144; y++) for (let x = 14; x < 146; x++) {
        const i = y * S + x, c = g[i];
        if (!c || (c >> 8 & 255) < 90 || (c >> 8 & 255) <= (c & 255) + 20) continue;
        const d = x + y * 0.55 - pos;
        if (d > -2 && d < 9) g[i] = mix(c, WHITE, d > 1 && d < 6 ? 0.62 : 0.34);
        else if (d > 13 && d < 16) g[i] = mix(c, WHITE, 0.38);
      }
    }
    twinkle(f, 48, 6, 36, 45, 9, "#b8ffe8");
    twinkle(f, 48, 16, 79, 62, 8, "#b8ffe8");
    twinkle(f, 48, 26, 113, 38, 7, "#b8ffe8");
    twinkle(f, 48, 36, 127, 104, 6, "#b8ffe8");
    twinkle(f, 48, 42, 44, 108, 5, "#b8ffe8");
    return show();
  };
})();
return mat_raw_amazonite_block_hi;
},
function(){
const inst_persian_tar_hourglass_hi = (() => {
  // ひょうたん二重胴が美しいペルシャ弦楽器タール　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i > 0 ? i - 1 : 0], b = p[i], d = p[i + 1], e = p[i + 2 < p.length ? i + 2 : i + 1];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        const h0 = -0.5 * t3 + t2 - 0.5 * t, h1 = 1.5 * t3 - 2.5 * t2 + 1, h2 = -1.5 * t3 + 2 * t2 + 0.5 * t, h3 = 0.5 * t3 - 0.5 * t2;
        out.push([h0 * a[0] + h1 * b[0] + h2 * d[0] + h3 * e[0], h0 * a[1] + h1 * b[1] + h2 * d[1] + h3 * e[1]]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変化する立体の管
  // 楕円の帯（a0..a1の範囲）
  function ring(cx, cy, rx, ry, th, m, rot, a0, a1) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + th, flat = typeof m === "string" ? hex(m) : 0;
    let bx0 = cx - R, by0 = cy - R, bx1 = cx + R, by1 = cy + R;
    if (a0 !== undefined) {
      bx0 = by0 = S; bx1 = by1 = 0;
      for (let i = 0; i <= 8; i++) {
        const t = a0 + (a1 - a0) * i / 8, p = Math.cos(t) * rx, q = Math.sin(t) * ry, x = cx + p * ca - q * sa, y = cy + p * sa + q * ca;
        bx0 = Math.min(bx0, x - th - 2); bx1 = Math.max(bx1, x + th + 2); by0 = Math.min(by0, y - th - 2); by1 = Math.max(by1, y + th + 2);
      }
    }
    scan(bx0, by0, bx1, by1, (x, y) => {
      const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
      const q = Math.sqrt(u * u / (rx * rx) + v * v / (ry * ry));
      if (q < 0.05) return 0;
      const len = Math.sqrt(u * u + v * v), d = (len - len / q) / (th / 2);
      if (d < -1 || d > 1) return 0;
      if (a0 !== undefined) {
        let an = Math.atan2(v / ry, u / rx);
        an = ((an - a0) % TAU + TAU) % TAU;
        if (an > a1 - a0) return 0;
      }
      if (flat) return flat;
      const nx = (x - cx) / (len || 1) * d, ny = (y - cy) / (len || 1) * d;
      let t = lambert(nx, ny, Math.sqrt(1 - d * d));
      if (m.spec) t += Math.pow(Math.max(0, Math.cos(Math.atan2(v, u) - 4)), 12) * 0.3 * m.spec;
      return tone(m, t, x, y);
    });
  }
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const WOOD = M("#2a0e0a #4e1e10 #7a3418 #a85422 #d07c34 #f0aa58", "wood", 0.8);
  const SKIN = M("#b09878 #d4c0a0 #ecdfc2 #f8f0da #fffbee", "speck");
  const EBONY = M("#0c080e #1e141c #34242c #52383c #7a5850", "grain", 1);
  const BONE = M("#a89068 #d8c498 #f4e8c4 #fffbe8", "none", 0.8);
  // 胴の中心から棹の先へ向かう軸で配置する
  const OX = 50, OY = 117, L = Math.hypot(1, -0.93), AX = 1 / L, AY = -0.93 / L;
  const P = (u, v) => [OX + u * AX - v * AY, OY + u * AY + v * AX];
  const lobes = [[0, 27], [38, 19]];
  function bodyShape(shrink) {
    const pts = [];
    const half = u => {
      const a = Math.max(0, 1 - (u / 29) ** 2), b = Math.max(0, 1 - ((u - 39) / 21) ** 2);
      let w = Math.max(27 * Math.sqrt(a), 20 * Math.sqrt(b));
      if (u > 14 && u < 34) w = Math.max(w, 10);
      return w - shrink;
    };
    const u0 = -29 + shrink, u1 = 60 - shrink;
    for (let i = 0; i <= 56; i++) { const u = u0 + (u1 - u0) * i / 56; pts.push(P(u, Math.max(0, half(u)))); }
    for (let i = 56; i >= 0; i--) { const u = u0 + (u1 - u0) * i / 56; pts.push(P(u, -Math.max(0, half(u)))); }
    return pts;
  }
  function instrument() {
    // 胴の厚み
    for (let d = 9; d >= 1; d -= 2) part(() => poly(bodyShape(0).map(p => [p[0] + d, p[1] + d * 0.45]), WOOD, -0.24, 0.7), "#1e0806");
    part(() => poly(bodyShape(0), WOOD, 0.08, 0.7), "#2a0c08");
    part(() => poly(bodyShape(4.5), SKIN, 0.06, 0.4), "#5a2410");
    const rim = bodyShape(2.2);
    for (let i = 0; i < rim.length; i += 3) { const p = rim[i]; put(p[0], p[1], hex(i % 2 ? "#fff0cc" : "#3a1408")); }
    // 長い棹
    part(() => {
      poly([P(52, 6.5), P(122, 4.6), P(122, -4.6), P(52, -6.5)], EBONY, 0.04, 0.5);
      for (const v of [-5, 5]) line(...P(54, v), ...P(120, v * 0.8), "#d8c498");
    }, "#0a0408");
    for (let k = 0; k < 13; k++) {
      const u = 62 + k * 4.9 - k * k * 0.06;
      line(...P(u, 5), ...P(u, -5), "#c8b488"); line(...P(u + 1, 5), ...P(u + 1, -5), "#2a1c20");
    }
    // 糸蔵と糸巻き
    part(() => poly([P(120, 6), P(142, 5), P(146, 0), P(142, -5), P(120, -6)], WOOD, 0, 0.6), "#1e0806");
    line(...P(124, 0), ...P(140, 0), "#1a0806", 3);
    for (const [u, s] of [[126, 1], [134, 1], [141, 1], [128, -1], [137, -1]]) {
      part(() => {
        cap(...P(u, s * 5), ...P(u, s * 12), 2, 2, EBONY);
        ell(...P(u, s * 13.5), 3.8, 3.8, BONE);
      }, "#24100c");
      put(...P(u, s * 13.5), hex("#8a6c44"));
    }
    part(() => cap(...P(120, 6), ...P(120, -6), 1.6, 1.6, BONE), "#3a2414");
    // 駒と緒止め
    part(() => cap(...P(-9, 9), ...P(-9, -9), 2.4, 2.4, BONE), "#4a2c18");
    part(() => poly([P(-21, 6), P(-30, 3), P(-30, -3), P(-21, -6)], EBONY, 0.1), "#0a0408");
    part(() => ell(...P(-30, 0), 2.6, 2.6, BONE), "#3a2414");
    // 響き穴の装飾
    for (const [u, v] of [[10, 13], [10, -13]]) {
      for (let k = 0; k < 6; k++) { const t = k / 6 * TAU, q = P(u + Math.cos(t) * 3.4, v + Math.sin(t) * 3.4); ell(q[0], q[1], 1.2, 1.2, "#6a3014"); }
      ell(...P(u, v), 1.8, 1.8, "#3a140a");
    }
    for (let i = -4; i <= 4; i++) { const q = P(42 - Math.abs(i) * 0.7, i * 2.4); put(q[0], q[1], hex("#8a5024")); put(q[0] + 1, q[1], hex("#8a5024")); }
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("body", instrument);
    // 震える弦
    const env = 0.35 + 0.65 * Math.abs(Math.cos(a));
    for (let s = 0; s < 4; s++) {
      const v = (s - 1.5) * 2.3, pts = [];
      for (let u = -22; u <= 122; u += 4) {
        const k = u < -9 ? 0 : Math.sin((u + 9) / 131 * Math.PI);
        pts.push(P(u, v * (u < -9 ? 1 : 1 - (u + 9) / 420) + k * Math.sin(f / 48 * TAU * 8 + s * 1.7) * 2.1 * env));
      }
      path(pts, s % 2 ? "#fff6d0" : "#d8a848", 1);
    }
    // 音の波紋
    for (let k = 0; k < 3; k++) {
      const p = ((f / 24 + k / 3) % 1), r = 14 + p * 22;
      const c = p < 0.4 ? "#ffd860" : p < 0.7 ? "#f0a840" : "#c88038";
      if (p < 0.92) {
        ring(62, 128, r + 14, r, 2, c, -0.75, 0.45, 1.55);
        ring(50, 92, r, r, 2, c, 0, 3.4, 4.3);
      }
    }
    // 音符
    for (const [x, y, ph] of [[34, 56, 0], [122, 108, 0.5]]) {
      const p = (f / 48 + ph) % 1, nx = x + Math.sin(p * TAU) * 4, ny = y - p * 22;
      if (p < 0.85) part(() => {
        ell(nx, ny, 4, 3, M("#5a3ab0 #9470e0 #d0b8ff", "none", 1), -0.4);
        line(nx + 3, ny - 1, nx + 3, ny - 15, "#7c56cc", 2);
        curve([[nx + 3, ny - 15], [nx + 8, ny - 11], [nx + 8, ny - 6]], "#7c56cc", 2);
      }, "#241050");
    }
    twinkle(f, 48, 8, 45, 100, 5);
    twinkle(f, 48, 30, 133, 30, 6);
    return show();
  };
})();
return inst_persian_tar_hourglass_hi;
}
]);
