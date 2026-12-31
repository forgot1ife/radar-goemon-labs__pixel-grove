window.pixelBatch("8611-hi",[
function(){
const gui_ship_wind_compass_hi = (() => {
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

  // 追い風コンパスUI：真鍮枠の帆船と周回する青緑の風矢印
  const OL = rgb("1c1c34");
  const brass = ramp("4a2806 70440a 9c680e c89218 e8ba2c fada58 fff09c fffce0");
  const sea = ramp("08152e 0e2448 163864 205082 2c6c9e");
  const sail = ramp("8494b4 b4c2da dce6f2 f8fbff ffffff");
  const wind = ramp("075c66 0a8a8c 14b8ac 3adcc4 8cf6da e4fff6");
  const CX = 82, CY = 82;

  const dial = lay(() => {
    // 吊り環
    for (let a = 0; a < TAU; a += 0.02) for (let r = 4.5; r <= 8; r += 0.7) px(CX + Math.cos(a) * r, 21 + Math.sin(a) * r, r > 7 ? OL : brass[a > 3 && a < 5.5 ? 5 : 3]);
    paint(ell(CX, CY, 55, 55), { r: brass, b: 0.56, k: 0.85, s: 0.4, t: (x, y) => Math.sin(Math.atan2(y - CY, x - CX) * 2 - 1) * 0.12 + (hash(x, y) - 0.5) * 0.06 }, OL);
    paint(ell(CX, CY, 49, 49), { r: brass, b: 0.45, k: -0.7, g: -0.4 }, brass[1]);
    paint(ell(CX, CY, 44, 44), { r: brass, b: 0.7, k: 0.5, g: 0.35 }, brass[2]);
    paint(ell(CX, CY, 41, 41), { r: sea, b: 0.5, k: -0.3, g: 0.1, t: (x, y) => (noise(x * 0.08, y * 0.16) - 0.5) * 0.3 + (y - CY) * 0.004 }, OL);
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * TAU, long = i % 4 === 0;
      line(CX + Math.cos(a) * 39, CY + Math.sin(a) * 39, CX + Math.cos(a) * (long ? 33 : 36), CY + Math.sin(a) * (long ? 33 : 36), brass[long ? 6 : 3]);
    }
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + TAU / 16, x = CX + Math.cos(a) * 52, y = CY + Math.sin(a) * 52;
      disc(x, y, 2.2, brass[1]); disc(x - 0.5, y - 0.5, 1, brass[6]);
    }
  });

  const ship = lay(() => {
    // 帆柱
    for (const [x, top] of [[69, 57], [86, 49], [99, 66]]) line(x, top, x, 98, sail[1], 2);
    line(99, 88, 114, 80, sail[1], 2);
    const s = (p, b) => paint(poly(p, 5), { r: sail, b, k: 0.6, g: 0.45 }, sail[0]);
    s([[63, 61], [75, 61], [78, 68], [77, 74], [62, 74], [65, 68]], 0.75);
    s([[60, 77], [77, 77], [81, 85], [80, 93], [59, 93], [63, 85]], 0.8);
    s([[79, 53], [92, 53], [95, 60], [94, 66], [78, 66], [82, 60]], 0.78);
    s([[75, 69], [95, 69], [100, 80], [98, 93], [74, 93], [80, 80]], 0.82);
    s([[101, 70], [101, 90], [113, 82]], 0.66);
    s([[57, 70], [57, 92], [50, 90]], 0.66);
    // 旗
    paint(poly([[87, 45], [100, 47], [94, 50], [100, 53], [87, 53]]), { r: ramp("9a1c2c d8343c f8685c"), b: 0.6 }, OL);
    line(86, 44, 86, 52, sail[2]);
    // 船体
    paint(poly([[47, 95], [61, 99], [101, 99], [117, 91], [112, 103], [101, 110], [63, 110], [53, 104]], 5), { r: sail, b: 0.7, k: 0.7 }, OL);
    line(55, 102, 110, 102, sail[1]);
    for (let x = 65; x < 102; x += 9) { rect(x, 104, 3, 2, sea[2]); }
    line(47, 95, 36, 89, sail[2]);
  });

  function arrow(a0) {
    const R = 63;
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const a = a0 + i / 12 * 1.5;
      pts.push([CX + Math.cos(a) * R, CY + Math.sin(a) * R]);
    }
    paint(tube(pts, t => 1 + t * 4), { r: wind, c: (x, y, o) => tone(wind, clamp(0.15 + o.u / 98 * 0.7 - Math.abs(o.v) * 0.22 + 0.12, 0, 1), x, y) }, wind[0]);
    const a = a0 + 1.5, b = a + 0.27;
    const at = (ang, r) => [CX + Math.cos(ang) * r, CY + Math.sin(ang) * r];
    paint(poly([at(a, R - 9), at(b, R), at(a, R + 9), at(a + 0.04, R)], 5), { r: wind, b: 0.72, k: 0.7 }, wind[0]);
    for (let i = 4; i <= 11; i++) px(pts[i][0], pts[i][1], wind[5]);
  }

  return anim(48, (f, t) => {
    blit(dial);
    // 波
    for (let row = 0; row < 3; row++) {
      const y = 111 + row * 5, half = Math.sqrt(1600 - (y - CY) * (y - CY)) - 4;
      for (let x = Math.ceil(CX - half); x <= CX + half; x++) {
        const w = Math.sin((x + row * 5) * 0.42 - t * TAU * 2);
        px(x, y + Math.round(w * 1.6), w > 0.6 ? sea[4] : wind[1]);
        if (w > 0.85) px(x, y - 1 + Math.round(w * 1.6), sail[2]);
      }
    }
    blit(ship, 0, Math.sin(t * TAU) * 2);
    const turn = t * TAU / 3;
    for (let i = 0; i < 3; i++) {
      const a = turn + i * TAU / 3 - 1.9;
      arrow(a);
      for (let j = 1; j < 5; j++) disc(CX + Math.cos(a - j * 0.085) * 63, CY + Math.sin(a - j * 0.085) * 63, j < 3 ? 1 : 0, wind[4 - (j >> 1)]);
    }
    const p = Math.sin(t * TAU * 2);
    if (p > 0.2) spark(44, 43, Math.round(p * 6), brass[5]);
    glint(dial, 30 + t * 270, 5, 0.6);
  });
})();
return gui_ship_wind_compass_hi;
},
function(){
const veh_grape_harvest_tractor_hi = (() => {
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

  // ぶどう収穫トラクター：垣根をまたぐ背高の赤い農機
  const OL = rgb("24161e");
  const red = ramp("4e0a14 740f1c a01a22 c82a26 e44a32 f87a4c ffb080");
  const tire = ramp("14121e 222030 343246 48465c 605e74");
  const metal = ramp("3a4058 5a6280 8690aa b6c0d4 e4eaf4");
  const glass = ramp("123458 1e5480 3480b0 62b4d8 b0e4f4 ffffff");
  const leaf = ramp("10341c 1a5026 286e2c 3e8e30 62ae38 94cc48 c4e468");
  const grape = ramp("240c3e 3e1660 5c2482 7e38a4 a45cc4 d29ae8");
  const wood = ramp("3c200e 5c3416 80501e a6702c c8944a");

  const vine = lay(() => {
    for (const x of [58, 106]) paint(box(x - 2, 92, 5, 58, 2), { r: wood, b: 0.55 }, OL);
    line(52, 108, 112, 108, metal[1]);
    path(bez([82, 150], [74, 134], [92, 126], [82, 108], 12), wood[1], 5);
    path(bez([82, 150], [74, 134], [92, 126], [82, 108], 12), wood[3], 2);
    for (let i = 0; i < 64; i++) {
      const x = 58 + hash(i, 21) * 48, y = 98 + hash(i, 23) * 34, a = hash(i, 25) * TAU;
      paint(ell(x, y, 6.5, 4.5, a), { r: leaf, b: 0.36 + hash(i, 27) * 0.34 - (y - 110) * 0.006, k: 0.7 }, leaf[0]);
      line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 3, leaf[5]);
    }
    for (const [cx, cy] of [[66, 118], [83, 123], [99, 116]]) {
      for (let row = 0; row < 6; row++) {
        const n = [3, 4, 3, 3, 2, 1][row];
        for (let i = 0; i < n; i++) {
          const x = cx + (i - (n - 1) / 2) * 4.6, y = cy + row * 3.9;
          paint(ell(x, y, 2.8, 2.8), { r: grape, b: 0.55, k: 0.9, s: 0.4 }, grape[0]);
          px(x - 1, y - 1, grape[5]);
        }
      }
      line(cx, cy - 6, cx, cy - 2, wood[3], 2);
    }
  });

  const chassis = lay(() => {
    // 脚柱
    for (const [a, b] of [[[52, 66], [36, 120]], [[112, 66], [128, 120]]]) {
      paint(tube([a, [b[0], a[1] + 22], b], 7.5), { r: red, b: 0.52, k: 0.8, s: 0.4 }, OL);
      line(b[0] + (a[0] < 82 ? 3 : -3), 92, b[0] + (a[0] < 82 ? 3 : -3), 116, red[1]);
      for (let y = 94; y < 118; y += 9) disc(b[0], y, 1.3, metal[3]);
    }
    // 車体
    paint(poly([[34, 58], [130, 58], [134, 68], [124, 78], [40, 78], [30, 68]], 5), { r: red, b: 0.55, k: 0.8 }, OL);
    line(36, 62, 128, 62, red[5]);
    paint(box(62, 68, 40, 8, 2), { r: metal, b: 0.4 }, OL);
    for (let x = 66; x < 100; x += 4) line(x, 70, x, 73, OL);
    // 運転席
    paint(poly([[54, 22], [108, 22], [112, 58], [50, 58]], 4), { r: red, b: 0.58, k: 0.7 }, OL);
    paint(poly([[58, 27], [80, 27], [80, 54], [55, 54]], 2), { r: glass, b: 0.5, g: 0.6 }, OL);
    paint(poly([[84, 27], [104, 27], [107, 54], [84, 54]], 2), { r: glass, b: 0.46, g: 0.6 }, OL);
    for (const [x, w] of [[61, 2], [68, 1], [88, 2], [95, 1]]) line(x + 10, 30, x, 46, glass[4], w);
    paint(ell(93, 41, 4.5, 4.5), { r: ramp("6a3a28 a86844 e8b088"), b: 0.6 }, OL);
    paint(poly([[86, 54], [88, 46], [99, 46], [102, 54]]), { r: ramp("14465a 1e6c80 30949c"), b: 0.55 }, OL);
    paint(poly([[86, 39], [89, 34], [98, 35], [100, 39]]), { r: ramp("9a6a0a d8a016 f8d040"), b: 0.7 }, OL);
    paint(box(47, 15, 68, 9, 4), { r: metal, b: 0.75, k: 0.7 }, OL);
    paint(box(75, 8, 14, 8, 3), { r: ramp("9a4a00 e88408 ffc030 fff0a0"), b: 0.6, s: 0.4 }, OL);
    // 前照灯
    for (const x of [41, 123]) {
      paint(ell(x, 69, 6, 5), { r: ramp("b88a10 f0cc30 fff09c ffffff"), b: 0.6, s: 0.5 }, OL);
    }
    // 排気管とミラー
    line(48, 30, 38, 36, metal[1], 2); paint(box(33, 32, 7, 14, 2), { r: metal, b: 0.55 }, OL);
    line(114, 30, 124, 36, metal[1], 2); paint(box(122, 32, 7, 14, 2), { r: metal, b: 0.5 }, OL);
  });

  function wheel(cx, cy, rx, ry, rot, shade) {
    paint(ell(cx, cy, rx, ry), {
      r: tire, b: 0.5 + shade, k: 0.8,
      c: (x, y, o) => {
        const d = Math.hypot(o.u, o.v);
        if (d < 0.72) return 0;
        const a = Math.atan2(o.v, o.u) + rot + (d - 0.72) * 1.4;
        return ((a / TAU * 14) % 1 + 1) % 1 < 0.36 ? tire[d > 0.9 ? 0 : 1] : 0;
      }
    }, OL);
    paint(ell(cx, cy, rx * 0.62, ry * 0.62), { r: metal, b: 0.55 + shade, k: 0.8, s: 0.4 }, OL);
    paint(ell(cx, cy, rx * 0.42, ry * 0.42), { r: red, b: 0.55 + shade, k: -0.3 }, metal[0]);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU - rot;
      line(cx, cy, cx + Math.cos(a) * rx * 0.4, cy + Math.sin(a) * ry * 0.4, metal[3 + (shade < 0 ? -1 : 0)], 2);
    }
    disc(cx, cy, 2.6, metal[1]); px(cx - 1, cy - 1, metal[4]);
  }

  return anim(28, (f, t) => {
    const bob = Math.round(Math.sin(t * TAU * 2) * 2);
    const rot = t * TAU * 2 / 14 * 4;
    wheel(51, 121, 11, 20, rot, -0.18);
    wheel(113, 121, 11, 20, rot, -0.18);
    blit(vine);
    blit(chassis, 0, bob);
    wheel(30, 128, 18, 24, rot, 0);
    wheel(134, 128, 18, 24, rot, 0);
    const p = Math.sin(t * TAU * 2);
    if (p > 0) spark(82, 11 + bob, Math.round(p * 6), rgb("ffc030"));
  });
})();
return veh_grape_harvest_tractor_hi;
},
function(){
const med_sterile_tray_wrap_hi = (() => {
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

  // 滅菌パック：水色の不織布包みと白い封テープ
  const OL = rgb("17324e");
  const cloth = ramp("1e4a70 2b6590 3c83ae 55a2c8 74bedc 98d6ea c2ebf6 e8faff");
  const tape = ramp("8e9aa8 bcc6ce dde2e4 f4f6f2 ffffff");
  const green = ramp("0e4e28 1a7a3a 34a84c 6cd070");

  function fiber(x, y) {
    return (noise(x * 0.55, y * 0.55) - 0.5) * 0.13 + (hash(x, y) - 0.5) * 0.07 + ((x + y * 3) % 7 === 0 ? 0.045 : 0);
  }
  const pack = lay(() => {
    // 側面
    paint(poly([[14, 91], [80, 124], [81, 147], [18, 114], [13, 103]], 6), { r: cloth, b: 0.34, k: 0.7, t: fiber }, OL);
    paint(poly([[80, 124], [150, 87], [151, 101], [146, 111], [81, 147]], 6), { r: cloth, b: 0.48, k: 0.7, t: fiber }, OL);
    // 上面
    const top = [[14, 91], [20, 83], [76, 49], [86, 47], [95, 51], [146, 80], [150, 87], [142, 93], [86, 123], [80, 124], [74, 122], [19, 96]];
    paint(poly(top, 10), { r: cloth, b: 0.66, k: 0.8, g: 0.2, t: fiber }, OL);
    // 折り込みの三角布
    paint(poly([[18, 90], [80, 52], [99, 66], [79, 86]], 5), { r: cloth, b: 0.73, k: 0.6, t: fiber }, cloth[1]);
    paint(poly([[146, 86], [86, 51], [66, 64], [87, 88]], 5), { r: cloth, b: 0.62, k: 0.6, t: fiber }, cloth[1]);
    paint(poly([[18, 93], [62, 76], [96, 92], [80, 120], [74, 119]], 5), { r: cloth, b: 0.68, k: 0.7, t: fiber }, cloth[2]);
    paint(poly([[82, 121], [69, 93], [106, 76], [146, 89]], 5), { r: cloth, b: 0.6, k: 0.7, t: fiber }, cloth[2]);
    // しわ
    path(bez([22, 93], [40, 92], [52, 100], [66, 108], 10), cloth[3]);
    path(bez([142, 89], [120, 92], [108, 102], [96, 108], 10), cloth[2]);
    path(bez([26, 102], [40, 114], [54, 116], [70, 128], 10), cloth[1]);
    path(bez([96, 130], [112, 116], [124, 112], [142, 98], 10), cloth[2]);
  });
  const band = lay(() => {
    // 封テープ（上面から側面へ）
    paint(poly([[42, 67], [58, 58], [126, 100], [110, 109]], 3), { r: tape, b: 0.74, k: 0.5, g: 0.2 }, tape[0]);
    paint(poly([[110, 109], [126, 100], [127, 123], [111, 132]], 3), { r: tape, b: 0.48, k: 0.5 }, tape[0]);
    for (let i = 0; i < 7; i++) {
      const x = 56 + i * 9, y = 69 + i * 5.6;
      line(x, y - 5, x - 6, y + 2, i === 3 ? green[2] : tape[1], 2);
    }
    // 緑の確認印
    paint(ell(85, 86, 9, 6.5, 0.55), { r: green, b: 0.62, k: 0.7 }, green[0]);
    path([[81, 85], [84, 89], [90, 83]], tape[4], 2);
    paint(poly([[113, 114], [123, 108], [123, 116], [113, 122]]), { r: green, b: 0.55 }, green[0]);
    for (const y of [125, 128]) line(114, y, 123, y - 5, tape[0]);
  });

  return anim(36, (f, t) => {
    const b = Math.round((Math.sin(t * TAU) + 1) * 1.2) - 1;
    blit(pack, 0, -b);
    blit(band, 0, -b);
    if (t < 0.7) glint(band, 30 + t / 0.7 * 190, 11, 0.95, 0, -b);
    if (t < 0.7) glint(pack, 10 + t / 0.7 * 190, 6, 0.3, 0, -b);
    const p = Math.sin(t * TAU * 2);
    if (p > 0.2) spark(24, 76 - b, Math.round(p * 6), cloth[6]);
    if (-p > 0.2) spark(140, 70 - b, Math.round(-p * 6), cloth[6]);
    const q = Math.sin(t * TAU + 2);
    if (q > 0.3) spark(84, 36, Math.round(q * 7), cloth[5]);
  });
})();
return med_sterile_tray_wrap_hi;
},
function(){
const body_duck_serrated_bill_hi = (() => {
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

  // アヒルのくちばし：櫛歯が並ぶ山吹色の嘴がぱくぱく
  const OL = rgb("4a2008");
  const bill = ramp("7a2e06 a4480a cc680c ea8a10 fca818 ffc62c ffe25a fff4a4");
  const feather = ramp("8c90b0 b0b6d0 d0d6e8 eaeef8 fdfdff");
  const mouth = ramp("5a1420 84242e ae3a3c d4605a");
  const water = ramp("2a7ac0 54b0e8 a0dcfa ffffff");

  const head = lay(() => {
    paint(tube([[124, 80], [132, 112], [130, 140]], t => 23 + t * 3), { r: feather, b: 0.6, k: 0.75, t: (x, y) => (noise(x * 0.12, y * 0.3) - 0.5) * 0.24 }, OL);
    paint(ell(119, 68, 37, 36), { r: feather, b: 0.68, k: 0.75, t: (x, y) => (noise(x * 0.12, y * 0.3) - 0.5) * 0.2 }, OL);
    paint(ell(125, 95, 21, 17), { r: feather, b: 0.66, k: 0.5, t: (x, y) => (noise(x * 0.12, y * 0.3) - 0.5) * 0.2 });
    for (let i = 0; i < 60; i++) {
      const x = 98 + hash(i, 31) * 48, y = 40 + hash(i, 33) * 98;
      if (!T[Math.round(y) * N + Math.round(x)] || !T[Math.round(y + 4) * N + Math.round(x + 7)]) continue;
      line(x, y, x + 3, y + 3, feather[1]); line(x + 3, y + 3, x + 6, y + 3, feather[1]); line(x, y - 1, x + 3, y + 2, feather[4]);
    }
    path(bez([120, 30], [126, 16], [138, 20], [136, 26], 10), OL, 3);
    path(bez([120, 30], [126, 16], [138, 20], [136, 26], 10), feather[3]);
    paint(ell(118, 57, 10, 11), { r: ramp("9aa0bc c4cade eef0fa"), b: 0.55 }, feather[0]);
    disc(117, 57, 7.5, rgb("1a0e18")); disc(114, 54, 2.5, rgb("ffffff")); disc(120, 61, 1, feather[2]);
    paint(ell(120, 80, 7, 4), { r: ramp("e89ca0 f4b8b4"), b: 0.6 });
  });

  const upper = lay(() => {
    const pts = bez([98, 58], [78, 64], [70, 77], [46, 77], 14).concat(bez([46, 77], [16, 71], [6, 88], [12, 97], 12), bez([12, 97], [22, 106], [50, 97], [70, 97], 10), [[100, 99], [108, 92], [106, 72]]);
    paint(poly(pts, 13), { r: bill, b: 0.64, k: 0.72, g: 0.22, s: 0.4, t: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.08 }, OL);
    path(bez([96, 66], [80, 73], [68, 84], [40, 82], 16), bill[7], 2);
    path(bez([16, 93], [34, 99], [56, 92], [102, 93], 16), bill[2]);
    paint(ell(72, 80, 8, 3.2, -0.3), { r: bill, b: 0.2, g: 0.5 }, bill[1]);
    line(66, 85, 79, 81, bill[7]);
    paint(ell(17, 91, 6, 5, -0.3), { r: bill, b: 0.42, k: 0.8 }, bill[1]);
    // 上の櫛歯
    for (let x = 23; x <= 98; x += 3) {
      const y = x < 68 ? 98 + Math.round((x - 23) * 0.01) : 99;
      line(x, y - 1, x - 1, y + 4, rgb("fff4d0"));
      line(x + 1, y - 1, x, y + 3, rgb("b8803c"));
    }
  });

  const lower = lay(() => {
    const pts = [[26, 102], [44, 100], [100, 98], [108, 106], [92, 115]].concat(bez([92, 115], [68, 121], [30, 118], [20, 108], 14));
    paint(poly(pts, 9), { r: bill, b: 0.48, k: 0.75, t: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.08 }, OL);
    paint(poly([[30, 104], [100, 101], [92, 107], [62, 110], [40, 108]]), { r: mouth, b: 0.5, g: 0.5 }, OL);
    path(bez([44, 106], [62, 109], [76, 105], [92, 103], 10), mouth[3], 2);
    for (let x = 28; x <= 96; x += 3) {
      line(x, 103, x - 1, 99, rgb("f4e0b0"));
      line(x + 1, 103, x, 100, rgb("a86c30"));
    }
    path(bez([27, 112], [50, 120], [76, 118], [96, 110], 14), bill[2]);
  });

  function drop(x, y, r) {
    paint(tube([[x, y - r * 2.2], [x, y]], t => 0.3 + t * r), { r: water, b: 0.55, k: 0.9, s: 0.4 }, water[0]);
    px(x - 1, y - 1, water[3]);
  }

  return anim(36, (f, t) => {
    const open = Math.pow(Math.sin(t * TAU), 2);
    const mouthBack = poly([[22, 95], [100, 93], [105, 101], [58, 103 + open * 14], [28, 103 + open * 19]]);
    paint(mouthBack, { r: mouth, b: 0.2, g: 0.5 }, OL);
    blit(head);
    blitRot(lower, 104, 101, -open * 0.23);
    blit(upper);
    const k = (t * 2) % 1;
    if (k < 0.3) drop(17, 107 + k * 6, 1 + k * 8);
    else {
      const q = (k - 0.3) / 0.7;
      drop(17, Math.round(109 + q * q * 36), 3.4);
      if (q > 0.82) for (const s of [-1, 1]) { disc(17 + s * (q - 0.8) * 40, 148, 1, water[2]); }
    }
  });
})();
return body_duck_serrated_bill_hi;
},
function(){
const play_japanese_karuta_fly_hi = (() => {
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

  // 競技かるた：畳の上から弾かれて舞う一枚の絵札
  const OL = rgb("2a1a14");
  const mat = ramp("2c4a1c 436428 5e8034 7c9c42 9cb656 bccc72");
  const hem = ramp("0c2418 163c28 245838 347048");
  const paper = ramp("b8a888 dcd0b4 f2ead4 fffcee");
  const redc = ramp("6a0c18 a01420 d02830 f45048");
  const blue = ramp("16306a 2654a4 4484d0 80bcf0");
  const gold = ramp("8a5a08 c89014 f0c030 ffe478");
  const pink = ramp("a42c60 da5488 f894b4 ffd0dc");
  const green = ramp("14502a 228038 44ac48");

  // 札面の模様（a,b は札内の座標 -1..1）
  function face(kind, a, b, x, y) {
    const e = Math.max(Math.abs(a), Math.abs(b));
    if (e > 0.8) return tone(kind === 0 ? redc : kind === 3 ? redc : green, 0.62 - (a + b) * 0.2, x, y);
    if (e > 0.72) return gold[2];
    const X = a * 17, Y = b * 24;
    if (kind === 0) {
      const d = Math.hypot(X, Y + 5), ang = Math.atan2(Y + 5, X);
      if (d < 2.6) return gold[3];
      if (d < 9 + Math.cos(ang * 5) * 2.4) return pink[d < 6 ? 2 : 1];
      if (Y > 6 && Math.abs(((Y + Math.sin(X * 0.55) * 2) % 5)) < 1.4) return blue[Y > 12 ? 1 : 2];
    } else if (kind === 1) {
      for (const [ox, oy] of [[-8, 8], [0, 12], [8, 8], [-4, 2], [5, 2]]) {
        const d = Math.hypot(X - ox, Y - oy);
        if (d < 7 && Math.floor(d) % 2 === 0 && Y <= oy) return blue[d < 3 ? 3 : 1];
      }
      if (Math.hypot(X - 4, Y + 10) < 5.5) return redc[2];
    } else if (kind === 2) {
      if (Math.hypot(X + 3, Y + 8) < 7 && Math.hypot(X - 1, Y + 10) > 6) return gold[2];
      if (Y > 2 && Y < 19 && Math.abs(X) < (Y % 7) + 2) return green[Y % 7 < 2 ? 2 : 1];
      if (Math.abs(X) < 1.2 && Y >= 19) return redc[0];
    } else {
      for (const [ox, oy, r] of [[-5, -8, 6], [6, 1, 5], [-4, 11, 5.5]]) {
        const d = Math.hypot(X - ox, Y - oy), ang = Math.atan2(Y - oy, X - ox);
        if (d < 1.6) return redc[1];
        if (d < r * (0.62 + Math.abs(Math.cos(ang * 2.5)) * 0.45)) return gold[d < 3 ? 3 : 1];
      }
    }
    return tone(paper, 0.82 - (a + b) * 0.12 + (hash(x, y) - 0.5) * 0.14, x, y);
  }
  // c 中心、u 横半軸、v 縦半軸
  function card(cx, cy, ux, uy, vx, vy, kind, back) {
    const det = ux * vy - uy * vx;
    if (Math.abs(det) < 8) {
      line(cx - vx, cy - vy, cx + vx, cy + vy, OL, 4);
      line(cx - vx, cy - vy, cx + vx, cy + vy, redc[2], 2);
      return;
    }
    const q = [[cx - ux - vx, cy - uy - vy], [cx + ux - vx, cy + uy - vy], [cx + ux + vx, cy + uy + vy], [cx - ux + vx, cy - uy + vy]];
    paint(poly(q), {
      r: paper, c: (x, y) => {
        const dx = x - cx, dy = y - cy;
        const a = (dx * vy - dy * vx) / det, b = (dy * ux - dx * uy) / det;
        if (back) return Math.max(Math.abs(a), Math.abs(b)) > 0.84 ? redc[1] : tone(green, 0.5 - (a + b) * 0.2 + ((x + y) % 6 < 2 ? 0.25 : 0), x, y);
        return face(kind, a, b, x, y);
      }
    }, OL);
  }
  const flat = (cx, cy, rot, kind) => {
    const c = Math.cos(rot), s = Math.sin(rot);
    card(cx, cy + 3, c * 16, s * 9, -s * 20, c * 14, kind, false);
    card(cx, cy, c * 16, s * 9, -s * 20, c * 14, kind, false);
  };

  const table = lay(() => {
    const top = [[30, 80], [134, 80], [156, 144], [8, 144]];
    paint(poly([[8, 144], [156, 144], [156, 152], [8, 152]], 2), { r: hem, b: 0.4 }, OL);
    paint(poly(top), {
      r: mat, b: 0.56, g: 0.3, t: (x, y) => ((y % 3 === 0 ? -0.18 : 0) + ((x + Math.floor(y / 3) * 4) % 9 === 0 ? -0.14 : 0) + (hash(x >> 2, y) - 0.5) * 0.18)
    }, OL);
    for (const s of [0, 1]) {
      const p = s ? [[124, 80], [134, 80], [156, 144], [141, 144]] : [[30, 80], [40, 80], [23, 144], [8, 144]];
      paint(poly(p), { r: hem, b: 0.55, t: (x, y) => ((x + y) % 8 < 2 && (x - y + 400) % 8 < 2 ? 0.45 : 0) }, OL);
    }
    flat(52, 100, 0.1, 1);
    flat(112, 101, -0.14, 2);
    flat(47, 126, -0.12, 3);
    flat(117, 127, 0.16, 1);
    // 抜けた跡
    paint(poly([[68, 106], [96, 107], [97, 134], [67, 133]]), { r: mat, b: 0.34, t: (x, y) => (y % 3 === 0 ? -0.15 : 0) });
  });

  return anim(40, (f, t) => {
    blit(table);
    const fly = t < 0.12 ? 0 : t > 0.88 ? 0 : (t - 0.12) / 0.76;
    const h = Math.sin(fly * Math.PI);
    const cx = 82 + Math.sin(fly * TAU) * 20, cy = 119 - h * 77;
    const rot = fly * TAU;
    const flip = Math.cos(fly * TAU);
    const c = Math.cos(rot), s = Math.sin(rot);
    const w = 16 + h * 3, ht = 15 + h * 8;
    if (fly > 0) {
      const sw = 22 - h * 10;
      for (let y = 114; y < 130; y++) for (let x = 60; x < 106; x++) {
        if (Math.pow((x - cx) / sw, 2) + Math.pow((y - 121) / (sw * 0.3), 2) < 1 && (x + y) % 2) px(x, y, mat[0]);
      }
      for (let i = 1; i <= 3; i++) {
        const k = fly - i * 0.035;
        if (k <= 0) continue;
        const x = 82 + Math.sin(k * TAU) * 20, y = 119 - Math.sin(k * Math.PI) * 77;
        line(x - 9, y + 14, x - 4, y + 19, gold[3 - (i > 2 ? 1 : 0)], 2);
        line(x + 9, y + 14, x + 6, y + 19, gold[2], 1);
      }
    }
    card(cx, cy, c * w * (Math.abs(flip) * 0.75 + 0.25), s * w * 0.7, -s * ht * 1.1, c * ht, 0, flip < -0.15);
    if (t < 0.3) {
      const k = t / 0.3;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + 0.3, r = 17 + k * 20;
        if (k < 0.85) line(82 + Math.cos(a) * r, 119 + Math.sin(a) * r * 0.55, 82 + Math.cos(a) * (r + 7 * (1 - k)), 119 + Math.sin(a) * (r + 7 * (1 - k)) * 0.55, gold[3], 2);
      }
    }
    if (h > 0.8) spark(cx + 24, cy - 17, Math.round((h - 0.8) * 30), gold[3]);
  });
})();
return play_japanese_karuta_fly_hi;
},
function(){
const appl_electric_samovar_urn_hi = (() => {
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

  // 電気サモワール：銀の大壺と黒い注ぎレバー、上に小さな茶壺
  const OL = rgb("20223a");
  const silver = ramp("2a3050 434c6e 626e90 8a96b4 b2bed4 d8e2ee f2f7ff ffffff");
  const black = ramp("0e0c18 1c1a2a 302e44 4a4864 6c6a88");
  const pot = ramp("8a92b0 bcc4da e4e9f4 fafcff ffffff");
  const cobalt = ramp("14245c 22408c 3664bc 5e90dc");
  const lampc = ramp("5a0a10 a01018 e02420 ff6a40 ffd0a0");

  // 円筒の金属反射（u は -1..1）
  function chrome(u) {
    return (u < -0.82 ? -0.18 : u < -0.62 ? 0.06 : u < -0.42 ? 0.36 : u < -0.22 ? 0.08 : u < 0.2 ? -0.06 : u < 0.4 ? -0.2 : u < 0.62 ? -0.3 : u < 0.8 ? 0.14 : -0.1);
  }
  const urn = lay(() => {
    // 持ち手
    for (const s of [-1, 1]) {
      const h = bez([82 + s * 40, 72], [82 + s * 66, 70], [82 + s * 66, 100], [82 + s * 42, 98], 16);
      paint(tube(h, 5), { r: black, b: 0.55, k: 0.8, s: 0.5 }, OL);
      paint(box(82 + s * 41 - 4, 68, 9, 10, 2), { r: silver, b: 0.55 }, OL);
      paint(box(82 + s * 41 - 4, 93, 9, 10, 2), { r: silver, b: 0.5 }, OL);
    }
    // 台座
    paint(poly([[52, 128], [112, 128], [122, 142], [122, 150], [42, 150], [42, 142]], 4), { r: black, b: 0.45, k: 0.8, s: 0.4 }, OL);
    line(46, 143, 118, 143, black[4]);
    paint(box(56, 121, 52, 9, 3), { r: silver, b: 0.5, t: x => chrome((x - 82) / 27) }, OL);
    // 胴
    const body = bez([52, 58], [34, 74], [40, 112], [58, 123], 16).concat(bez([106, 123], [124, 112], [130, 74], [112, 58], 16));
    paint(poly(body, 5), { r: silver, b: 0.56, k: 0.35, g: 0.05, t: (x, y) => chrome((x - 82) / 42) + (y > 112 ? -0.14 : 0) }, OL);
    path(bez([43, 74], [60, 82], [104, 82], [121, 74], 20), silver[1]);
    path(bez([43, 76], [60, 84], [104, 84], [121, 76], 20), silver[7]);
    path(bez([46, 108], [64, 116], [100, 116], [118, 108], 20), silver[1]);
    path(bez([46, 110], [64, 118], [100, 118], [118, 110], 20), silver[6]);
    // 蓋と受け
    paint(ell(82, 58, 31, 7.5), { r: silver, b: 0.62, k: 0.7, t: x => chrome((x - 82) / 31) * 0.5 }, OL);
    paint(poly([[64, 56], [70, 48], [94, 48], [100, 56]], 3), { r: silver, b: 0.55, t: x => chrome((x - 82) / 18) }, OL);
    paint(ell(82, 48, 17, 4), { r: silver, b: 0.4 }, OL);
    // 小茶壺
    paint(tube(bez([66, 36], [52, 36], [56, 24], [48, 22], 12), t => 4.5 - t * 2.2), { r: pot, b: 0.6 }, OL);
    paint(tube(bez([98, 28], [113, 24], [114, 44], [97, 42], 14), 2.8), { r: pot, b: 0.55 }, OL);
    paint(ell(82, 35, 20, 13), { r: pot, b: 0.66, k: 0.75, s: 0.4 }, OL);
    for (let i = -2; i <= 2; i++) {
      const x = 82 + i * 8;
      disc(x, 37, 2.2, cobalt[1]); px(x - 1, 36, cobalt[3]);
      px(x + 4, 37, cobalt[2]); px(x, 41, cobalt[2]);
    }
    path(bez([64, 30], [74, 34], [90, 34], [100, 30], 12), cobalt[2]);
    paint(ell(82, 23, 11, 3.5), { r: pot, b: 0.7 }, OL);
    paint(ell(82, 18, 4, 3.6), { r: cobalt, b: 0.6, s: 0.5 }, OL);
    // 注ぎ口
    paint(box(75, 92, 14, 14, 4), { r: silver, b: 0.56, t: x => chrome((x - 82) / 8) * 0.6 }, OL);
    paint(tube([[82, 101], [82, 111], [82, 115]], 4), { r: silver, b: 0.55, k: 0.9 }, OL);
    disc(82, 117, 2, OL);
    paint(tube([[82, 96], [82, 84]], 3), { r: black, b: 0.6 }, OL);
    paint(ell(82, 83, 10, 4.5), { r: black, b: 0.55, s: 0.6 }, OL);
    disc(82, 98, 2.2, black[2]);
    // 温度の目盛り窓
    paint(ell(61, 135, 5, 4), { r: silver, b: 0.6 }, OL);
    line(61, 135, 63, 132, lampc[2]);
  });

  function steam(x0, y0, ph, t) {
    for (let i = 0; i < 20; i++) {
      const k = i / 20;
      const y = y0 - k * 17;
      const x = x0 + Math.sin(k * 6 - t * TAU * 2 + ph) * (1 + k * 4);
      const r = 1 + Math.sin(k * Math.PI) * 1.8;
      if (((k * 2 - t * 2 + ph + 4) % 1) > 0.72) continue;
      disc(x, y, r, pot[1]);
      disc(x - 0.5, y - 0.5, r - 1, pot[3]);
    }
  }

  return anim(36, (f, t) => {
    blit(urn);
    steam(48, 19, 0, t);
    steam(94, 19, 2.4, t);
    const glow = (Math.sin(t * TAU * 2) + 1) / 2;
    disc(104, 135, 5.5, OL);
    disc(104, 135, 4, lampc[glow > 0.5 ? 2 : 1]);
    disc(103, 134, 1.6, lampc[glow > 0.5 ? 4 : 2]);
    if (glow > 0.7) for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU;
      line(104 + Math.cos(a) * 7, 135 + Math.sin(a) * 7, 104 + Math.cos(a) * 9, 135 + Math.sin(a) * 9, lampc[3]);
    }
    glint(urn, 30 + t * 250, 5, 0.6);
  });
})();
return appl_electric_samovar_urn_hi;
},
function(){
const stat_slide_index_card_box_hi = (() => {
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

  // 情報カードの索引箱：色見出しのカードと浮き上がる青
  const OL = rgb("2e160e");
  const wood = ramp("3a180a 562610 753818 955020 b26a2c cc883e e4a95a f6cc80");
  const card = ramp("8a8298 b6aec0 d8d2dc f0ece8 fffdf4");
  const tabs = [ramp("8a101c c4242c ee5040 ff8c70"), ramp("9a6200 d89c0c fccc28 ffee80"), ramp("12327c 1f56b8 3c86e4 80bcff")];
  const brass = ramp("6a4208 a87410 e0ac28 fce070");

  function grain(x, y) {
    return Math.sin((y + noise(x * 0.04, y * 0.09) * 11) * 0.95) * 0.095 + (hash(x, y) - 0.5) * 0.07;
  }
  function indexCard(cx, y, col, tabPos) {
    const tx = cx - 42 + tabPos * 28;
    paint(poly([[tx, y - 10], [tx + 3, y - 13], [tx + 25, y - 13], [tx + 28, y - 10], [tx + 28, y + 2], [tx, y + 2]], 2), { r: tabs[col], b: 0.62, g: 0.35 }, OL);
    line(tx + 7, y - 7, tx + 20, y - 7, tabs[col][3], 2);
    paint(poly([[cx - 45, y], [cx + 45, y], [cx + 46, Math.min(y + 40, 140)], [cx - 46, Math.min(y + 40, 140)]]), { r: card, b: 0.78, g: 0.4, t: (a, b) => (hash(a, b) - 0.5) * 0.08 }, card[0]);
    line(cx - 43, y + 1, cx + 43, y + 1, card[4]);
    line(cx - 40, y + 5, cx + 40, y + 5, tabs[0][3]);
    for (let ly = y + 10; ly < y + 26; ly += 5) line(cx - 40, ly, cx + 40, ly, rgb("9cc0e0"));
  }
  const BX = 82;
  const back = lay(() => {
    // 開いた蓋
    paint(poly([[31, 26], [133, 26], [138, 30], [134, 80], [30, 80], [26, 30]], 5), { r: wood, b: 0.55, k: 0.7, t: grain }, OL);
    paint(poly([[36, 33], [128, 33], [127, 76], [37, 76]], 4), { r: wood, b: 0.36, k: -0.5, g: -0.2, t: grain }, wood[1]);
    paint(box(62, 41, 40, 17, 2), { r: brass, b: 0.6 }, OL);
    paint(box(66, 45, 32, 9), { r: card, b: 0.8 }, brass[0]);
    for (let x = 70; x < 94; x += 5) line(x, 49, x + 2, 49, card[0]);
    for (const x of [46, 112]) paint(box(x, 75, 10, 9, 2), { r: brass, b: 0.55 }, OL);
    // 箱の内側
    paint(poly([[30, 80], [134, 80], [144, 118], [20, 118]]), { r: wood, b: 0.14, g: 0.2 }, OL);
    indexCard(80, 80, 0, 0);
    indexCard(81, 87, 1, 1);
  });
  const front = lay(() => {
    indexCard(82, 101, 0, 2);
    indexCard(83, 108, 1, 0);
    // 側板と前板
    paint(poly([[30, 80], [35, 82], [27, 117], [19, 117]], 2), { r: wood, b: 0.62, t: grain }, OL);
    paint(poly([[129, 82], [134, 80], [145, 117], [137, 117]], 2), { r: wood, b: 0.42, t: grain }, OL);
    paint(poly([[19, 114], [145, 114], [143, 146], [139, 150], [25, 150], [21, 146]], 5), { r: wood, b: 0.58, k: 0.75, g: 0.3, t: grain }, OL);
    line(23, 119, 141, 119, wood[7]);
    line(23, 143, 141, 143, wood[2]);
    // 真鍮の名札と角金具
    paint(box(64, 124, 36, 17, 3), { r: brass, b: 0.6, s: 0.4 }, OL);
    paint(box(69, 128, 26, 9), { r: card, b: 0.82 }, brass[0]);
    line(73, 132, 90, 132, card[1], 2);
    for (const x of [21, 134]) {
      paint(box(x, 135, 9, 14, 2), { r: brass, b: 0.52 }, OL);
      disc(x + 4, 139, 1.4, brass[0]); disc(x + 4, 145, 1.4, brass[0]);
    }
  });

  return anim(36, (f, t) => {
    const rise = Math.pow(Math.sin(t * Math.PI), 2);
    blit(back);
    indexCard(82, 94 - Math.round(rise * 28), 2, 1);
    blit(front);
    const tx = 82 - 42 + 28 + 14, ty = 94 - Math.round(rise * 28) - 13;
    if (rise > 0.75) {
      spark(tx + 20, ty - 1, Math.round((rise - 0.75) * 22), tabs[2][3]);
      spark(tx - 20, ty + 3, Math.round((rise - 0.75) * 16), tabs[1][2]);
    }
    glint(front, 40 + t * 230, 5, 0.4);
  });
})();
return stat_slide_index_card_box_hi;
},
function(){
const furn_iron_bed_frame_brass_hi = (() => {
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

  // 白い鍛鉄ベッド：四つの真鍮玉と青い格子布団
  const OL = rgb("24243c");
  const iron = ramp("5c6284 8288a8 adb4cc d4d9e8 f0f2fa ffffff");
  const brass = ramp("5a3404 8a5a08 bc8810 e8b828 fcdc58 fff4a8 ffffff");
  const quilt = ramp("10245c 1a3a84 2856ac 3c76cc 5e9ae2 8cc0f0");
  const pale = ramp("6a86b8 92b0d8 bcd6f0 dcecfc f6fbff");
  const pillow = ramp("9aa2c2 c2c9de e2e7f2 f8fafd ffffff");

  function rod(p, r, shade = 0) {
    paint(tube(p, r), { r: iron, b: 0.62 + shade, k: 0.75, s: 0.35 }, OL);
  }
  function ball(x, y, r) {
    paint(ell(x, y, r, r), { r: brass, b: 0.56, k: 0.85, s: 0.6, t: (a, b, o) => (o.v > 0.55 && o.v < 0.8 ? 0.2 : 0) }, OL);
    disc(x - r * 0.35, y - r * 0.4, 1.4, brass[6]);
  }
  const head = lay(() => {
    // 頭側の枠
    rod(bez([32, 42], [50, 8], [114, 8], [132, 42], 24), 3.2);
    rod([[32, 62], [132, 62]], 2.6, -0.08);
    for (const x of [48, 64, 82, 100, 116]) {
      const top = 42 - 25 * Math.sin((x - 32) / 100 * Math.PI);
      rod([[x, top + 2], [x, 90]], 2, -0.06);
    }
    rod(bez([64, 44], [66, 28], [80, 30], [82, 44], 10), 1.4);
    rod(bez([100, 44], [98, 28], [84, 30], [82, 44], 10), 1.4);
    for (const x of [32, 132]) {
      rod([[x, 40], [x, 110]], 4.2);
      paint(box(x - 6, 37, 13, 6, 2), { r: brass, b: 0.55 }, OL);
      ball(x, 29, 8.5);
    }
    ball(64, 19, 6.5);
    ball(100, 19, 6.5);
  });
  const legs = lay(() => {
    for (const x of [19, 145]) {
      rod([[x, 108], [x, 151]], 4.5);
      paint(box(x - 5, 147, 11, 7, 2), { r: brass, b: 0.5 }, OL);
      paint(ell(x, 108, 6.5, 5), { r: brass, b: 0.6, s: 0.5 }, OL);
    }
    rod([[23, 143], [141, 143]], 2.8, -0.1);
    rod(bez([23, 143], [56, 126], [108, 126], [141, 143], 20), 2, -0.05);
    for (const x of [52, 82, 112]) rod([[x, 130], [x, 142]], 1.6, -0.1);
  });

  function checker(u, v, x, y, side) {
    const a = Math.floor(u * 9), b = Math.floor(v * 6);
    const k = ((a & 1) + (b & 1));
    let val = k === 2 ? 0.28 : k === 1 ? 0.6 : 0.88;
    val += side + (hash(x, y) - 0.5) * 0.07;
    return val;
  }
  function bedding(puff) {
    const yTop = 71 - puff, wTop = 47;
    // 敷き布団
    paint(poly([[34, 72], [130, 72], [147, 118], [17, 118]], 3), { r: pillow, b: 0.6 }, OL);
    // 掛け布団
    const top = [[35, yTop + 14]].concat(bez([35, yTop + 14], [60, yTop + 9 - puff], [104, yTop + 9 - puff], [129, yTop + 14], 14), [[149 + puff * 0.5, 116], [15 - puff * 0.5, 116]]);
    paint(poly(top), {
      r: quilt, c: (x, y) => {
        const v = (y - yTop - 10) / (116 - yTop - 10);
        const half = wTop + (67 - wTop) * v;
        const u = (x - 82) / half;
        const soft = Math.sin(u * 9 * Math.PI) * Math.sin(v * 6 * Math.PI);
        return tone(quilt, checker(u + 1, v, x, y, -u * 0.12 + Math.abs(soft) * 0.08 - 0.02), x, y);
      }
    }, OL);
    // 前垂れ
    const drape = [[15 - puff * 0.5, 115], [149 + puff * 0.5, 115], [147, 130]];
    for (let i = 0; i <= 12; i++) drape.push([147 - i * 10.9, 130 + (i % 2 ? 4 : 0)]);
    paint(poly(drape, 2), {
      r: quilt, c: (x, y) => tone(quilt, checker((x - 82) / 67 + 1, (y - 115) / 34 + 1, x, y, -0.2 - (x - 82) * 0.0012), x, y)
    }, OL);
    line(18, 115, 146, 115, quilt[5], 2);
    // 折り返しと枕
    paint(poly([[34, yTop + 15], [60, yTop + 10 - puff], [104, yTop + 10 - puff], [130, yTop + 15], [132, yTop + 22], [104, yTop + 18 - puff], [60, yTop + 18 - puff], [32, yTop + 22]], 3), { r: pale, b: 0.75 }, OL);
    for (const cx of [58, 106]) {
      const w = 21 + puff * 0.6, h = 10 + puff * 0.7, cy = 73 - puff;
      const p = bez([cx - w, cy - h], [cx - w * 0.3, cy - h * 0.6], [cx + w * 0.3, cy - h * 0.6], [cx + w, cy - h], 10)
        .concat(bez([cx + w, cy - h], [cx + w * 0.82, cy], [cx + w * 0.82, cy], [cx + w, cy + h], 8), bez([cx + w, cy + h], [cx + w * 0.3, cy + h * 0.65], [cx - w * 0.3, cy + h * 0.65], [cx - w, cy + h], 10), bez([cx - w, cy + h], [cx - w * 0.82, cy], [cx - w * 0.82, cy], [cx - w, cy - h], 8));
      paint(poly(p, 9), { r: pillow, b: 0.72, k: 0.85 }, OL);
      path(bez([cx - w + 7, cy + 2], [cx - 6, cy + 5], [cx + 5, cy + 1], [cx + w - 8, cy + 3], 10), pillow[1]);
    }
  }

  const puffed = [];
  return anim(36, (f, t) => {
    const puff = Math.round((1 - Math.cos(t * TAU)) * 1.5);
    blit(head);
    if (!puffed[puff]) puffed[puff] = lay(() => bedding(puff));
    blit(puffed[puff]);
    blit(legs);
    const spots = [[29, 26], [62, 17], [98, 17], [129, 26]];
    spots.forEach((p, i) => {
      const q = Math.sin(t * TAU * 2 - i * 1.4);
      if (q > 0.55) spark(p[0], p[1], Math.round((q - 0.55) * 16), brass[5]);
    });
  });
})();
return furn_iron_bed_frame_brass_hi;
},
function(){
const dev_spring_reverb_tank_hi = (() => {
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

  // スプリングリバーブ：銀の開口ケースに二本の長いばね
  const OL = rgb("1c1e30");
  const silver = ramp("2c3248 454e68 667090 8e99b4 b6c0d4 dae2ee f6f9ff");
  const inside = ramp("12101e 1c1a2c 282840 363854 4a4c6a");
  const red = ramp("5c0a14 8e1420 c42428 ee4a38 ff8a68");
  const copper = ramp("7a3a10 b4621c e09030 ffc060");

  const tank = lay(() => {
    // 奥壁と内底
    paint(poly([[14, 54], [150, 54], [154, 62], [154, 116], [10, 116], [10, 62]], 3), { r: silver, b: 0.62, k: 0.8, t: (x, y) => (hash(x >> 3, y) - 0.5) * 0.14 }, OL);
    paint(poly([[20, 61], [144, 61], [146, 111], [18, 111]]), { r: inside, b: 0.5, g: -0.35 }, OL);
    line(21, 62, 143, 62, inside[0], 2);
    // 前壁（手前の立ち上がり）
    paint(poly([[10, 111], [154, 111], [154, 132], [150, 138], [14, 138], [10, 132]], 4), { r: silver, b: 0.52, k: 0.8, g: 0.2, t: (x, y) => (hash(x >> 3, y) - 0.5) * 0.16 + (Math.abs(x - 44) < 8 ? 0.2 : 0) }, OL);
    line(12, 112, 152, 112, silver[6]);
    for (const x of [20, 144]) {
      paint(ell(x, 125, 4, 4), { r: silver, b: 0.45, s: 0.5 }, OL);
      line(x - 2, 127, x + 2, 123, OL);
    }
    paint(box(58, 119, 48, 12, 2), { r: inside, b: 0.55 }, silver[0]);
    for (let i = 0; i < 4; i++) { disc(66 + i * 10, 125, 2.6, copper[i % 2 ? 1 : 2]); px(65 + i * 10, 124, copper[3]); }
    // 端子
    for (const x of [15, 149]) {
      paint(ell(x, 74, 4.5, 6), { r: copper, b: 0.55, s: 0.4 }, OL);
      paint(ell(x, 98, 4.5, 6), { r: copper, b: 0.55, s: 0.4 }, OL);
    }
  });

  const coils = lay(() => {
    for (const x of [21, 127]) {
      for (const y of [65, 89]) {
        paint(box(x, y - 1, 16, 23, 3), { r: silver, b: 0.42 }, OL);
        paint(box(x + 3, y + 2, 10, 17, 3), { r: red, b: 0.56, k: 0.85, s: 0.4, t: (a, b) => (b % 3 === 0 ? -0.22 : 0.05) }, OL);
      }
    }
  });

  function spring(y0, amp, ph) {
    const x0 = 41, x1 = 123;
    const at = x => {
      const u = (x - x0) / (x1 - x0);
      return y0 + Math.sin(u * Math.PI) * Math.sin(u * TAU * 2 - ph) * amp;
    };
    line(36, y0, x0, y0, silver[5], 2);
    line(x1, y0, 128, y0, silver[5], 2);
    const turns = 19, pitch = (x1 - x0) / turns;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < turns; i++) {
        const xa = x0 + i * pitch;
        for (let s = 0; s <= 24; s++) {
          const a = s / 24 * Math.PI + (pass ? 0 : Math.PI);
          const x = xa + (a / TAU) * pitch + Math.sin(a) * 2.4;
          const y = at(x) - Math.cos(a) * 7;
          if (pass === 0) {
            px(x, y + 1, inside[0]); px(x, y, silver[2]);
          } else {
            const bright = Math.sin(x * 0.16 - ph) ;
            px(x + 1, y, silver[1]);
            px(x, y, silver[bright > 0.55 ? 6 : s < 8 ? 5 : s < 17 ? 4 : 3]);
            if (bright > 0.8) px(x - 1, y, silver[5]);
          }
        }
      }
    }
  }

  return anim(24, (f, t) => {
    blit(tank);
    const ph = t * TAU;
    spring(76, 6, ph * 2);
    spring(100, 5, ph * 2 + 2.6);
    blit(coils);
    // 響きの弧
    for (let i = 0; i < 3; i++) {
      const k = (t + i / 3) % 1;
      const r = 6 + k * 22;
      for (let a = -0.75; a <= 0.75; a += 0.03) {
        if (k < 0.85) {
          px(82 + Math.sin(a) * (r + 14), 50 - Math.cos(a) * r, silver[k < 0.4 ? 3 : 4]);
          if (k < 0.45) px(82 + Math.sin(a) * (r + 14), 51 - Math.cos(a) * r, silver[5]);
        }
      }
    }
    glint(tank, 30 + t * 240, 5, 0.5);
  });
})();
return dev_spring_reverb_tank_hi;
},
function(){
const street_european_morris_column_hi = (() => {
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

  // 緑の丸屋根の円筒広告塔：絵柄ポスターと飾り尖塔
  const OL = rgb("0e241c");
  const green = ramp("082a20 0e3e2e 165640 207052 2e8c66 4aaa7e 7accA0 b4ecc8".toLowerCase());
  const gold = ramp("7a5008 b88810 ecc030 fff088");
  const red = ramp("6e101c a81c28 dc3a34 f87058");
  const blue = ramp("142a6c 2248a4 3a74d4 74acf0");
  const yel = ramp("9a6408 d8980c fccc2c fff090");
  const cream = ramp("a8987c d4c6a4 f0e6c8 fffaea");
  const CX = 82, R = 36;

  const col = lay(() => {
    // 台座
    paint(poly([[42, 141], [122, 141], [126, 145], [126, 151], [38, 151], [38, 145]], 3), { r: green, b: 0.42, k: 0.8 }, OL);
    paint(box(45, 132, 75, 12, 3), { r: green, b: 0.55, t: x => -Math.pow((x - CX) / R, 2) * 0.3 }, OL);
    line(47, 134, 117, 134, green[5]);
    // 胴体
    paint(box(CX - R, 56, R * 2 + 1, 78), { r: green, b: 0.45 }, OL);
    // ポスター（円筒に巻き付ける）
    paint(box(CX - R + 3, 61, R * 2 - 5, 66), {
      r: cream, c: (x, y) => {
        const u = Math.asin(clamp((x - CX) / R, -1, 1));
        const s = u * R, Y = y - 61;
        const shade = -Math.max(0, u) * 0.34 - Math.max(0, -u - 1) * 0.3 + (u < -0.3 && u > -0.7 ? 0.14 : 0);
        const T_ = (r, v) => tone(r, v + shade, x, y);
        if (s < -16) {
          // 青い夜空と月、塔の絵
          if (Math.hypot(s + 28, Y - 14) < 7) return T_(yel, 0.75);
          const w = (Y - 22) * 0.24;
          if (Y > 22 && Y < 54 && Math.abs(s + 30) < w) return T_(cream, 0.7 - (s + 30) * 0.02);
          if (Y > 54) return T_(red, 0.5);
          return T_(blue, 0.3 + Y * 0.008 + (hash(x, y) > 0.96 ? 0.7 : 0));
        }
        if (s < -13) return 0;
        if (s < 17) {
          // 赤地に大きな花と踊り手
          if (Y < 9) return T_(cream, 0.75);
          const d = Math.hypot(s - 2, Y - 26), a = Math.atan2(Y - 26, s - 2);
          if (d < 4) return T_(yel, 0.7);
          if (d < 11 + Math.cos(a * 6) * 3) return T_(cream, d < 8 ? 0.95 : 0.6);
          if (Y > 40 && Y < 62 && Math.abs(s - 2) < (Y - 40) * 0.55 + 1) return T_(blue, 0.5 + Math.sin(s * 0.9) * 0.2);
          if (Math.hypot(s - 2, Y - 39) < 3) return T_(cream, 0.6);
          return T_(red, 0.6 - Y * 0.002);
        }
        if (s < 20) return 0;
        // 黄色地の太陽と波
        if (Math.hypot(s - 34, Y - 20) < 8) return T_(red, 0.62);
        if (Y > 36) return T_(blue, ((Y + Math.sin(s * 0.5) * 3) % 8 < 3) ? 0.9 : 0.55);
        return T_(yel, 0.62 + (Math.floor((Math.atan2(Y - 20, s - 34) + 4) * 5) % 2) * 0.16);
      }
    }, OL);
    // 胴の上下の飾り帯
    for (const y of [52, 126]) {
      paint(box(CX - R - 3, y, R * 2 + 7, 8, 2), { r: green, b: 0.56, t: x => -Math.pow((x - CX - 8) / R, 2) * 0.24 }, OL);
      for (let i = -3; i <= 3; i++) {
        const x = CX + Math.sin(i * 0.38) * (R - 1);
        disc(x, y + 4, 1.5, gold[2]); px(x - 1, y + 3, gold[3]);
      }
    }
    // 軒の波形飾り
    for (let i = 0; i < 10; i++) {
      const x = CX - 40.5 + i * 9;
      paint(ell(x, 50, 4.5, 4.5), { r: green, b: 0.46 - (i - 4) * 0.03 }, OL);
      disc(x, 52, 1.2, gold[2]);
    }
    paint(box(CX - 46, 43, 93, 8, 2), { r: green, b: 0.62, t: x => -Math.pow((x - CX - 8) / 46, 2) * 0.3 }, OL);
    line(CX - 43, 45, CX + 43, 45, gold[2]);
    // 丸屋根
    const dome = bez([CX - 41, 43], [CX - 40, 12], [CX - 12, 20], [CX, 14], 16).concat(bez([CX, 14], [CX + 12, 20], [CX + 40, 12], [CX + 41, 43], 16));
    paint(poly(dome, 16), { r: green, b: 0.58, k: 0.9, s: 0.5, g: 0.25 }, OL);
    // 鱗屋根
    for (let row = 0; row < 4; row++) {
      const y = 25 + row * 5;
      for (let x = CX - 38 + (row % 2) * 4; x < CX + 38; x += 8) {
        if (!T[(y + 2) * N + x] || !T[(y + 2) * N + x + 7]) continue;
        path([[x, y], [x + 2, y + 2], [x + 4, y + 2], [x + 6, y]], green[1]);
        px(x + 2, y + 1, green[5]);
      }
    }
    paint(box(CX - 5, 13, 11, 6, 2), { r: green, b: 0.55 }, OL);
    paint(ell(CX, 11, 4.5, 4), { r: gold, b: 0.6, s: 0.5 }, OL);
    paint(poly([[CX - 2, 8], [CX, 3], [CX + 2, 8]]), { r: gold, b: 0.7 }, OL);
  });

  return anim(48, (f, t) => {
    blit(col);
    glint(col, -10 + t * 280, 7, 0.45);
    const a = Math.sin(t * TAU * 2), b = Math.sin(t * TAU * 2 + 2.2), c = Math.sin(t * TAU * 2 + 4.2);
    if (a > 0.3) spark(CX - 1, 10, Math.round(a * 5), gold[2]);
    if (b > 0.5) spark(46, 45, Math.round(b * 5), gold[3]);
    if (c > 0.5) spark(116, 45, Math.round(c * 5), gold[3]);
  });
})();
return street_european_morris_column_hi;
}
]);
