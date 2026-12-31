window.pixelBatch("8601-hi",[
function(){
const sport_weightlifting_belt_hi = (() => {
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

  // 重量挙げベルト：背中側が幅広の厚革リングと二本爪の銀バックル
  const OL = rgb("2a0f16");
  const leather = ramp("3a1218 551a1c 6f241f 8a3024 a4412b bd5834 d47a49");
  const suede = ramp("4a2420 6b382a 8a4f36 a86a45 c28758 d9a672");
  const edge = ramp("6b2a1c 9a4a2a c67440 e3a062 f4c98a");
  const silver = ramp("3c4258 5b6580 8490a8 adb8cb d3dbe6 f2f6fa ffffff");
  const thread = rgb("f4d7a0"), threadD = rgb("b88a58");
  const CX = 82, CY = 80, RX = 66, RY = 29;

  function bandHeight(sinT) { return 30 + 26 * (1 - sinT) / 2; }
  function half(dir) {
    for (let x = CX - RX; x <= CX + RX; x++) {
      const u = (x - CX) / RX, s = Math.sqrt(Math.max(0, 1 - u * u));
      const mid = CY + dir * RY * s, h = bandHeight(dir * s);
      const top = Math.round(mid - h / 2), bot = Math.round(mid + h / 2);
      for (let y = top; y <= bot; y++) {
        const d = y - top, e = bot - y;
        const grain = (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) - 0.5) * 0.08;
        let c;
        if (dir < 0) {
          const v = 0.42 + u * 0.28 + 0.2 * s - 0.2 * (d / h) + grain * 1.3;
          c = tone(suede, v, x, y);
          if (d < 5) c = tone(edge, 0.62 - u * 0.3 - d * 0.07, x, y);
          if (e < 3) c = tone(edge, 0.25, x, y);
          if ((d === 9 || e === 7) && (x + 200) % 7 < 4) c = threadD;
        } else {
          const curve = -u * 0.34 + 0.24 * s;
          let v = 0.42 + curve + grain - 0.14 * (d / h);
          const crease = noise(x * 0.13, y * 0.5);
          if (crease > 0.72) v -= 0.12;
          if (Math.abs(u + 0.48) < 0.09) v += 0.2;
          c = tone(leather, v, x, y);
          if (d < 4) c = tone(edge, 0.78 - u * 0.25 - d * 0.13, x, y);
          if (e < 2) c = leather[0];
          if ((d === 7 || e === 5) && (x + 200) % 6 < 4) c = thread;
          if ((d === 8 || e === 6) && (x + 200) % 6 < 4) c = leather[0];
        }
        if (d === 0 || e === 0 || Math.abs(u) > 0.99) c = OL;
        px(x, y, c);
      }
    }
  }

  const ring = lay(() => {
    half(-1);
    half(1);
    // 尾革（穴あきの舌）
    paint(poly([[82, 96], [126, 91], [135, 97], [138, 106], [130, 114], [82, 123]], 4), { r: leather, b: 0.62, t: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.18 }, OL);
    for (let x = 90; x <= 126; x += 7) {
      const y = 109 - (x - 82) * 0.11;
      paint(ell(x, y, 2.4, 2.8), { r: ramp("1c080c 2a0f16 3a1218"), b: 0.3 }, edge[2]);
    }
    for (let x = 88; x < 130; x += 6) {
      line(x, 100 - (x - 82) * 0.1, x + 3, 99.7 - (x - 82) * 0.1, thread);
      line(x, 118 - (x - 82) * 0.16, x + 3, 117.5 - (x - 82) * 0.16, thread);
    }
    // 革ループ
    paint(poly([[96, 90], [106, 89], [108, 124], [98, 126]], 4), { r: leather, b: 0.55 }, OL);
    line(99, 94, 101, 121, thread); line(104, 93, 106, 120, threadD);
  });

  const buckle = lay(() => {
    const frame = [[47, 87], [84, 84], [88, 87], [89, 130], [86, 134], [50, 137], [46, 133], [44, 91]];
    paint(poly(frame, 4), { r: silver, b: 0.58, k: 0.9, s: 0.5, t: (x, y) => 0.14 * Math.sin((x - y) * 0.16) }, OL);
    paint(poly([[53, 94], [79, 92], [80, 127], [55, 129]]), { r: leather, b: 0.42, g: 0.3, t: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.2 }, rgb("39405a"));
    // 中桟と二本爪
    for (const y of [102, 119]) {
      paint(tube([[54, y], [88, y - 2]], 3.2), { r: silver, b: 0.66, k: 0.8, s: 0.5 }, OL);
      disc(53, y, 3, silver[3]); disc(53, y - 1, 1, silver[6]);
    }
    paint(tube([[80, 93], [80, 128]], 3), { r: silver, b: 0.6, k: 0.8 }, OL);
    for (const [x, y] of [[49, 91], [84, 89], [85, 130], [50, 133]]) {
      disc(x, y, 1.6, silver[1]); px(x - 1, y - 1, silver[6]);
    }
  });

  return anim(36, (f, t) => {
    const bob = Math.round(Math.sin(t * TAU) * 2.4), tilt = Math.sin(t * TAU) * 0.035;
    blitRot(ring, CX, CY, tilt, 0, bob);
    const bx = Math.round(-(100 - CY) * Math.sin(tilt)), by = bob + Math.round((66 - CX) * Math.sin(tilt));
    blit(buckle, bx, by);
    glint(buckle, -10 + t * 260, 9, 0.85, bx, by);
    const p = Math.sin(t * TAU * 2);
    if (p > 0) spark(49 + bx, 90 + by, Math.round(p * 6), silver[5]);
    if (-p > 0) spark(84 + bx, 119 + by, Math.round(-p * 5), silver[5]);
  });
})();
return sport_weightlifting_belt_hi;
},
function(){
const cloth_japanese_snow_straw_boots_hi = (() => {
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

  // わら深靴：編み目のある稲藁の長靴一足と赤い布紐
  const OL = rgb("4a2410");
  const straw = ramp("6e3d16 8c5419 aa6e1f c68c2a dcaa3c edc75a f8e088 fff2ba");
  const red = ramp("5a0f1c 861626 ad2230 d23a37 ee6448");
  const dark = ramp("2b1509 3d200d 55300f 6e4417");

  function weave(x, y) {
    const row = Math.floor((y + Math.sin(x * 0.09) * 2) / 6);
    const fy = y + Math.sin(x * 0.09) * 2 - row * 6;
    const slant = row % 2 ? 1 : -1;
    const ph = ((x + slant * fy * 0.9 + row * 3 + 600) % 6) / 6;
    let v = Math.sin(ph * Math.PI) * 0.26 - 0.13;
    if (fy < 1.2) v -= 0.3;
    else if (fy < 2.4) v += 0.08;
    v += (hash(x, y >> 1) - 0.5) * 0.14;
    return v;
  }

  function boot(ox, oy, flip) {
    const P = a => a.map(q => [ox + q[0] * flip, oy + q[1]]);
    // 本体（筒から爪先へ）
    const body = P([[-24, 2], [22, 2], [23, 40], [24, 62], [22, 82], [16, 91], [-8, 94], [-30, 93], [-37, 86], [-36, 74], [-28, 66], [-22, 58], [-23, 36]]);
    paint(poly(body, 14), { r: straw, b: 0.58, k: 0.66, g: 0.3, t: weave }, OL);
    // 靴底の太い編み縄
    paint(tube(P([[-34, 87], [-22, 93], [0, 93], [19, 87]]), 4.2), { r: straw, b: 0.42, t: (x, y, o) => Math.sin(o.u * 1.1 + o.v * 2.5) * 0.2 }, OL);
    // 爪先の縦締め
    for (let i = 0; i < 4; i++) {
      path(P([[-31 + i * 5, 71 + i * -1], [-30 + i * 6, 79], [-28 + i * 7, 86]]), straw[1]);
      path(P([[-32 + i * 5, 71 + i * -1], [-31 + i * 6, 79], [-29 + i * 7, 86]]), straw[5]);
    }
    // 足首の締め縄
    paint(tube(P([[-23, 57], [-8, 63], [10, 63], [23, 58]]), 3.4), { r: straw, b: 0.52, t: (x, y, o) => Math.sin((o.u + o.v * 4) * 1.3) * 0.22 }, OL);
    // 履き口
    paint(ell(ox - 1 * flip, oy + 2, 23, 8), { r: straw, b: 0.72, t: (x, y) => (hash(x >> 1, y) - 0.5) * 0.3 }, OL);
    paint(ell(ox - 1 * flip, oy + 2.5, 16, 5), { r: dark, b: 0.35, g: 0.6 }, OL);
    // 飛び出す藁の穂先
    for (let i = 0; i < 15; i++) {
      const a = -Math.PI + i * (Math.PI / 14);
      const x = ox - flip + Math.cos(a) * 21, y = oy + 2 + Math.sin(a) * 6;
      const len = 4 + hash(i, ox) * 6, lean = (hash(ox, i) - 0.5) * 5;
      line(x, y, x + lean, y - len, OL, 2);
      line(x, y, x + lean, y - len + 1, straw[4 + (i % 3)]);
    }
    // 赤い布紐
    paint(tube(P([[-24, 13], [-10, 17], [8, 17], [23, 12]]), 4), { r: red, b: 0.55, t: (x, y, o) => ((Math.floor(o.u + o.v * 3) % 4) === 0 ? -0.2 : 0) }, rgb("3c0a14"));
    const kx = ox - 8 * flip, ky = oy + 17;
    paint(tube(P([[-8, 18], [-13, 27], [-12, 36]]), t => 2.8 - t), { r: red, b: 0.55 }, rgb("3c0a14"));
    paint(tube(P([[-7, 18], [-2, 26], [-4, 33]]), t => 2.6 - t), { r: red, b: 0.48 }, rgb("3c0a14"));
    paint(ell(kx - 5 * flip, ky - 1, 5.5, 3.2, -0.35), { r: red, b: 0.62 }, rgb("3c0a14"));
    paint(ell(kx + 5 * flip, ky - 1, 5.5, 3.2, 0.35), { r: red, b: 0.55 }, rgb("3c0a14"));
    paint(ell(kx, ky, 3.2, 3.4), { r: red, b: 0.7, s: 0.3 }, rgb("3c0a14"));
  }

  const right = lay(() => { boot(111, 36, 1); rim(OL); });
  const left = lay(() => { boot(58, 49, 1); rim(OL); });
  const snow = ramp("8fb4d8 c4ddf2 ffffff");

  function puff(x, y, k) {
    if (k <= 0 || k >= 1) return;
    for (let i = -2; i <= 2; i++) {
      if (!i) continue;
      disc(x + i * (7 + k * 6), y - Math.sin(k * Math.PI) * (6 - Math.abs(i) * 2), (1 - k) * (3.6 - Math.abs(i)), snow[2 - (Math.abs(i) > 1 ? 1 : 0)]);
    }
  }

  return anim(32, (f, t) => {
    const a = t < 0.5 ? Math.sin(t * 2 * Math.PI) : 0;
    const b = t >= 0.5 ? Math.sin((t - 0.5) * 2 * Math.PI) : 0;
    blit(right, 0, -b * 7);
    blit(left, 0, -a * 7);
    puff(52, 145, (t - 0.5) * 4);
    puff(108, 133, t * 4);
  });
})();
return cloth_japanese_snow_straw_boots_hi;
},
function(){
const drink_taiwan_winter_melon_tea_hi = (() => {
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

  // 冬瓜茶：氷と白タピオカ入りの琥珀色グラス
  const OL = rgb("33222e");
  const tea = ramp("3f1608 5c2208 7c340a 9e480c bd6412 d8841c eea634 f9c65c");
  const glass = ramp("4d6d8a 7a9db8 a8c8dc d2e8f2 f4fdff");
  const pearl = ramp("a08c7c c9b8a4 ecdfc8 fffaf0");
  const CX = 82;
  function halfW(y) { return 43 - (y - 30) * 0.1; }

  const back = lay(() => {
    // 液体
    const liq = poly([[CX - halfW(44) + 3, 44], [CX + halfW(44) - 3, 44], [CX + halfW(138) - 3, 136], [CX + 24, 143], [CX - 24, 143], [CX - halfW(138) + 3, 136]]);
    paint(liq, {
      r: tea, b: 0.5, g: 0.05, t: (x, y) => {
        const u = (x - CX) / halfW(y);
        return 0.34 * Math.pow(Math.max(0, 1 - Math.abs(u - 0.38) * 1.7), 2) - 0.3 * u * u + (y - 90) * 0.0022 + (noise(x * 0.09, y * 0.05) - 0.5) * 0.18;
      }
    });
    // タピオカ
    const spots = [[58, 132], [70, 135], [83, 137], [96, 134], [107, 130], [64, 124], [77, 127], [90, 126], [101, 121], [56, 119], [71, 116], [85, 117], [95, 111], [63, 108]];
    spots.forEach(([x, y], i) => {
      paint(ell(x, y, 5.6, 5.4), { r: pearl, b: 0.6 - (i > 9 ? 0.14 : 0), k: 0.8, s: 0.4 }, tea[2]);
      px(x - 2, y - 2, pearl[3]); px(x - 1, y - 2, pearl[3]);
    });
    // 液面
    paint(ell(CX, 44, halfW(44) - 3, 9), { r: tea, b: 0.78, g: 0.3, t: (x, y) => (noise(x * 0.2, y * 0.3) - 0.5) * 0.16 }, tea[7]);
  });

  function cube(x, y, s, rot) {
    return lay(() => {
      const c = Math.cos(rot), n = Math.sin(rot);
      const P = a => a.map(q => [x + (q[0] * c - q[1] * n) * s, y + (q[0] * n + q[1] * c) * s]);
      const ice = ramp("b0621c d28a30 e8ac4c f8cf78 ffe9b0 fffbe8");
      paint(poly(P([[-1, -0.6], [-0.2, -1.1], [1, -0.7], [1.05, 0.55], [0.25, 1], [-0.95, 0.65]]), 4), { r: ice, b: 0.42, k: 0.75, t: (a, b) => (noise(a * 0.22, b * 0.22) - 0.5) * 0.34 }, ice[3]);
      path(P([[-1, -0.6], [0.2, -0.3], [1, -0.7]]), ice[4]);
      path(P([[0.2, -0.3], [0.25, 1]]), ice[3]);
      path(P([[-0.75, -0.35], [-0.7, 0.35]]), ice[5]);
    });
  }
  const ice = [cube(66, 52, 15, -0.25), cube(99, 58, 14, 0.4), cube(80, 74, 13, 0.15)];

  const front = lay(() => {
    // グラス壁の厚み
    for (let y = 26; y <= 148; y++) {
      const w = halfW(y) - (y > 142 ? (y - 142) * 1.2 : 0);
      px(CX - w - 1, y, OL); px(CX + w + 1, y, OL);
      px(CX - w, y, glass[1]); px(CX + w, y, glass[0]);
      px(CX - w + 1, y, glass[3]); px(CX + w - 1, y, glass[2]);
      if (y < 40) { px(CX - w + 2, y, glass[4]); px(CX + w - 2, y, glass[2]); }
    }
    // 厚い底
    paint(ell(CX, 147, halfW(147) - 5, 6), { r: glass, b: 0.45, g: 0.5 }, OL);
    line(CX - 22, 146, CX + 4, 149, glass[4]);
    // 口縁
    for (let a = 0; a < TAU; a += 0.008) {
      const x = CX + Math.cos(a) * (halfW(26) + 0.5), y = 26 + Math.sin(a) * 9.5;
      px(x, y - 2, OL);
      px(x, y - 1, a > Math.PI ? glass[2] : glass[4]);
      px(x, y, a > Math.PI ? glass[1] : glass[3]);
      px(x, y + 1, OL);
    }
    // 縦の反射
    for (let y = 50; y < 126; y++) {
      const x = CX - halfW(y) + 7;
      if (y % 47 > 6) { px(x, y, glass[4]); px(x + 1, y, glass[4]); px(x + 2, y, glass[3]); }
      if (y > 62 && y < 108) px(CX + halfW(y) - 6, y, tea[7]);
    }
  });

  function drop(x, y, r) {
    paint(tube([[x, y - r * 2], [x, y]], t => 0.4 + t * r), { r: glass, b: 0.7, k: 0.8, s: 0.4 }, glass[0]);
    px(x - 1, y - 1, glass[4]);
  }
  const dew = [[47, 72, 1.6], [52, 98, 1.2], [113, 64, 1.4], [108, 88, 1.8], [111, 116, 1.2], [56, 138, 1.4], [49, 114, 1], [103, 46, 1]];

  return anim(48, (f, t) => {
    blit(back);
    ice.forEach((c, i) => blit(c, 0, Math.sin(t * TAU + i * 2.1) * 1.8));
    blit(front);
    for (const d of dew) drop(d[0], d[1], d[2]);
    // 伝い落ちる一筋の雫
    const dy = 40 + Math.pow(t, 1.6) * 96;
    for (let y = 40; y < dy - 5; y += 1) if (y > dy - 34 && y % 3) px(106 + Math.round(Math.sin(y * 0.11)), y, glass[3]);
    drop(106 + Math.round(Math.sin(dy * 0.11)), Math.round(dy), 2.6);
    const s1 = Math.sin(t * TAU), s2 = Math.sin(t * TAU + 2.4);
    if (s1 > 0.2) spark(60, 49, Math.round(s1 * 6), tea[7]);
    if (s2 > 0.2) spark(101, 56, Math.round(s2 * 5), tea[7]);
  });
})();
return drink_taiwan_winter_melon_tea_hi;
},
function(){
const toy_wooden_balance_boat_hi = (() => {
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

  // 揺れる青い舟と、象・キリン・ライオンの木製動物
  const OL = rgb("2b1a2c");
  const blue = ramp("162a5c 1d3f82 2659a6 3377c4 4f98da 7cbcea b4e0f7");
  const wood = ramp("6b3a1e 8e522a ae6d38 cb8c4c e2ab68 f2c98c fce4b4");
  const gray = ramp("38425c 4e5c78 697a96 889ab2 a9bacd cbd9e4");
  const gold = ramp("8a5210 b47416 d8981f efb932 fbd65a ffee9a");
  const mane = ramp("5c2410 823612 a84e16 c96a1e e08a2c");

  function grain(scale) {
    return (x, y) => Math.sin((y + noise(x * 0.06, y * 0.1) * 9) * scale) * 0.09 + (hash(x, y) - 0.5) * 0.07;
  }

  const all = lay(() => {
    // 舟の内側の縁
    paint(poly(bez([19, 100], [44, 116], [120, 116], [145, 100], 16).concat(bez([145, 100], [118, 94], [46, 94], [19, 100], 16))), { r: blue, b: 0.22, g: 0.2 }, OL);

    // 象
    paint(box(39, 93, 10, 17, 3), { r: gray, b: 0.42 }, OL);
    paint(box(65, 93, 10, 17, 3), { r: gray, b: 0.38 }, OL);
    paint(ell(57, 87, 24, 18), { r: gray, b: 0.56, t: grain(0.8) }, OL);
    paint(box(51, 96, 10, 14, 3), { r: gray, b: 0.58 }, OL);
    paint(tube(bez([30, 86], [18, 92], [20, 108], [30, 103], 10), t => 5.6 - t * 3), { r: gray, b: 0.6, t: (x, y, o) => (o.u % 5 < 1 ? -0.15 : 0) }, OL);
    paint(ell(37, 82, 14, 14), { r: gray, b: 0.66 }, OL);
    paint(ell(47, 82, 8, 12, -0.2), { r: gray, b: 0.48 }, OL);
    paint(ell(47, 83, 4.5, 8, -0.2), { r: ramp("8a5a6e b07a8a d29ca4"), b: 0.55 });
    disc(33, 78, 2, OL); px(32, 77, rgb("ffffff"));
    line(32, 91, 36, 96, rgb("fff6e0"), 2);
    line(79, 80, 83, 88, gray[1], 2);

    // キリン（象の背に乗る）
    for (const x of [50, 57, 67, 74]) paint(box(x, 56, 5, 16, 2), { r: gold, b: x % 2 ? 0.42 : 0.56 }, OL);
    const spots = (x, y) => (noise(x * 0.23 + 3, y * 0.23) > 0.6 ? tone(mane, 0.5 - (x - 62) * 0.006, x, y) : 0);
    paint(tube([[56, 57], [50, 40], [47, 26]], t => 6.5 - t * 2), { r: gold, b: 0.66, c: spots }, OL);
    paint(ell(63, 57, 16, 10), { r: gold, b: 0.66, c: spots }, OL);
    path([[78, 54], [83, 62], [82, 69]], OL, 3); disc(82, 70, 2, mane[1]);
    paint(ell(43, 23, 11, 7.5, 0.3), { r: gold, b: 0.7 }, OL);
    paint(ell(35, 26, 5, 4.6, 0.3), { r: wood, b: 0.8 }, OL);
    paint(ell(53, 19, 5, 2.8, -0.5), { r: gold, b: 0.52 }, OL);
    for (const x of [44, 50]) { line(x, 18, x, 12, OL, 3); line(x, 17, x, 13, gold[2]); disc(x, 11, 2, mane[2]); }
    disc(43, 21, 1.6, OL); px(42, 20, rgb("ffffff"));
    px(33, 26, OL); line(33, 29, 37, 30, mane[0]);
    for (let i = 0; i < 6; i++) disc(56 - i * 1.6, 49 - i * 4.6, 1.8, mane[2]);

    // ライオン
    path(bez([121, 100], [138, 102], [140, 80], [132, 78], 10), OL, 5);
    path(bez([121, 100], [138, 102], [140, 80], [132, 78], 10), gold[2], 3);
    disc(132, 77, 4, mane[2]);
    paint(ell(112, 98, 18, 13), { r: gold, b: 0.56, t: grain(1.1) }, OL);
    paint(box(96, 98, 8, 14, 3), { r: gold, b: 0.62 }, OL);
    paint(box(119, 100, 9, 12, 3), { r: gold, b: 0.46 }, OL);
    const pts = [];
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * TAU, r = i % 2 ? 16.5 : 21;
      pts.push([100 + Math.cos(a) * r, 77 + Math.sin(a) * r]);
    }
    paint(poly(pts, 6), { r: mane, b: 0.55, k: 0.8, t: (x, y) => Math.sin(Math.atan2(y - 77, x - 100) * 22) * 0.14 }, OL);
    disc(89, 65, 4, gold[2]); disc(112, 65, 4, gold[1]);
    paint(ell(100, 78, 12, 12), { r: gold, b: 0.72, k: 0.45 }, mane[0]);
    paint(ell(100, 84, 7, 5), { r: wood, b: 0.9, k: 0.3 });
    for (const x of [94, 106]) { disc(x, 75, 1.8, OL); px(x - 1, 74, rgb("ffffff")); }
    paint(poly([[96, 80], [104, 80], [100, 84]]), { r: mane, b: 0.1 });
    path([[96, 87], [100, 85], [104, 87]], mane[0]);
    line(100, 84, 100, 86, mane[0]);

    // 甲板の手前と舟体
    const top = bez([19, 100], [44, 119], [120, 119], [145, 100], 20);
    const hull = top.concat([[148, 104]], bez([148, 104], [132, 160], [32, 160], [16, 104], 24));
    paint(poly(hull, 12), { r: blue, b: 0.56, k: 0.72, g: 0.3, t: grain(0.75) }, OL);
    path(bez([20, 102], [44, 121], [120, 121], [144, 102], 24), wood[5], 3);
    path(bez([20, 104], [44, 123], [120, 123], [144, 104], 24), wood[2]);
    path(bez([27, 119], [54, 138], [110, 138], [137, 119], 24), blue[1]);
    path(bez([27, 120], [54, 139], [110, 139], [137, 120], 24), blue[5]);
    for (let i = 0; i < 6; i++) {
      const x = 40 + i * 17, y = 128 + Math.round(6 - Math.pow(i - 2.5, 2) * 1.1);
      paint(ell(x, y, 4, 4), { r: ramp("b8c4d8 dce8f4 ffffff"), b: 0.65 }, blue[1]);
      disc(x, y, 1, gold[3]);
    }
    rim(OL);
  });

  return anim(40, (f, t) => {
    blitRot(all, 82, 124, Math.sin(t * TAU) * 0.11, Math.round(Math.sin(t * TAU) * 2), -1);
  });
})();
return toy_wooden_balance_boat_hi;
},
function(){
const deco_swedish_wooden_rooster_hi = (() => {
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

  // 北欧の木彫り鶏：白木に赤青黄の花の絵付け
  const OL = rgb("42221c");
  const birch = ramp("8a5c3c ab7c52 c89c6c dfba8a eed3a8 f9e8c6 fff8e6");
  const red = ramp("6a0c1e 96162a c22432 e2463a f4745a");
  const blue = ramp("14265e 1f4490 2e66b8 4a8ed8 82bcf0");
  const yel = ramp("a86408 d08c10 eeb41e fcd640 fff088");
  const leaf = ramp("17502e 25723a 3e9444 68b654");
  const base = ramp("5a1420 7e1e28 a42c30 c6443a de6a4c");

  function grain(x, y) {
    return Math.sin((x * 0.25 + y + noise(x * 0.05, y * 0.07) * 14) * 0.75) * 0.075 + (hash(x, y) - 0.5) * 0.05;
  }
  function flower(x, y, r, col, n = 6) {
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU - 0.4;
      paint(ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.7, r * 0.5, a), { r: col, b: 0.62, k: 0.4 }, col[0]);
    }
    paint(ell(x, y, r * 0.55, r * 0.55), { r: col === yel ? red : yel, b: 0.7 }, col[0]);
    px(x - 1, y - 1, rgb("fffbe0"));
  }
  function leafAt(x, y, a, s) {
    paint(ell(x, y, s, s * 0.45, a), { r: leaf, b: 0.58 }, leaf[0]);
    line(x - Math.cos(a) * s * 0.7, y - Math.sin(a) * s * 0.7, x + Math.cos(a) * s * 0.7, y + Math.sin(a) * s * 0.7, leaf[3]);
  }

  const body = lay(() => {
    // 台座
    paint(poly([[34, 138], [122, 138], [130, 152], [26, 152]], 4), { r: base, b: 0.55 }, OL);
    paint(ell(78, 138, 46, 5), { r: base, b: 0.78 }, OL);
    for (let x = 36; x < 124; x += 11) { disc(x, 146, 2, yel[3]); disc(x + 5, 146, 1, rgb("fff4d8")); }
    // 脚
    for (const x of [66, 90]) paint(box(x, 118, 9, 20, 3), { r: yel, b: 0.5 }, OL);
    // 尾羽
    const tails = [[[104, 90], [140, 76], [151, 52], [140, 42]], [[106, 84], [130, 54], [136, 30], [120, 24]], [[104, 80], [114, 56], [114, 28], [97, 26]]];
    const cols = [blue, red, yel];
    [[[108, 100], [146, 100], [154, 82], [146, 68]]].concat(tails).forEach((p, i) => {
      const col = i === 0 ? birch : cols[i - 1];
      paint(tube(bez(p[0], p[1], p[2], p[3], 12), t => 4 + Math.sin(t * Math.PI * 0.9) * 8), {
        r: col, b: 0.62, t: (x, y, o) => (Math.abs(o.v) < 0.13 ? 0.28 : (Math.floor(o.u * 0.55 - Math.abs(o.v) * 3) % 3 === 0 ? -0.14 : 0))
      }, OL);
    });
    // 胴
    const pts = bez([50, 66], [28, 84], [30, 122], [70, 127], 14).concat(bez([70, 127], [104, 132], [128, 110], [126, 88], 12), bez([126, 88], [108, 100], [86, 94], [76, 64], 10));
    paint(poly(pts, 16), { r: birch, b: 0.68, k: 0.62, g: 0.3, t: grain }, OL);
    // 彫りの羽根
    for (let i = 0; i < 4; i++) {
      path(bez([42 + i * 3, 108 + i * 4], [50 + i * 4, 120 + i], [60 + i * 5, 122], [66 + i * 6, 120], 8), birch[2]);
    }
    // 翼
    const wing = bez([64, 94], [74, 82], [108, 90], [120, 98], 10).concat(bez([120, 98], [108, 124], [70, 122], [64, 94], 12));
    paint(poly(wing, 7), { r: birch, b: 0.78, k: 0.6, t: grain }, birch[0]);
    path(bez([69, 96], [78, 88], [104, 94], [113, 99], 10), red[2], 2);
    path(bez([72, 107], [84, 118], [100, 114], [112, 103], 10), blue[2], 2);
    leafAt(78, 104, -0.6, 7); leafAt(101, 107, 0.5, 7);
    flower(90, 103, 6.5, red);
    for (let x = 108; x < 118; x += 5) disc(x, 101, 1.4, yel[2]);
    // 胸の花
    leafAt(45, 108, 1.1, 6); leafAt(56, 112, 0.2, 6);
    flower(49, 98, 5, blue, 5);
    flower(114, 88, 3.6, yel, 5);
    for (const [x, y] of [[58, 84], [50, 86], [65, 118], [96, 123], [38, 100]]) { disc(x, y, 1.5, red[2]); px(x - 1, y - 1, red[4]); }
  });

  const head = lay(() => {
    // とさか
    for (const [x, y, r] of [[47, 28, 8], [59, 22, 9], [71, 27, 7.5]]) paint(ell(x, y, r, r + 2), { r: red, b: 0.6, s: 0.3 }, OL);
    paint(poly([[46, 76], [45, 56], [42, 42], [50, 32], [66, 31], [74, 40], [75, 56], [82, 72], [72, 80], [56, 80]], 9), { r: birch, b: 0.72, t: grain }, OL);
    // くちばしと肉垂
    paint(poly([[44, 41], [24, 49], [43, 54]], 3), { r: yel, b: 0.68 }, OL);
    line(29, 49, 43, 48, yel[0]);
    paint(ell(46, 61, 5.5, 9, 0.25), { r: red, b: 0.6, s: 0.3 }, OL);
    paint(ell(56, 45, 6.5, 6.5), { r: blue, b: 0.55 }, OL);
    disc(56, 45, 4, rgb("fffaf0")); disc(55, 45, 2.5, rgb("1c1020")); px(54, 44, rgb("ffffff"));
    // 首の帯模様
    path(bez([46, 66], [56, 72], [68, 70], [76, 63], 10), red[2], 3);
    path(bez([47, 72], [58, 78], [70, 76], [80, 70], 10), blue[2], 2);
    for (const [x, y] of [[53, 66], [62, 68], [70, 65]]) disc(x, y, 1.2, yel[3]);
    flower(67, 46, 3.4, red, 5);
  });

  return anim(48, (f, t) => {
    blit(body);
    blitRot(head, 62, 76, Math.sin(t * TAU) * 0.1, 0, 0);
    const a = Math.sin(t * TAU * 2), b = Math.sin(t * TAU * 2 + 2.6);
    if (a > 0.4) spark(90, 103, Math.round(a * 5), yel[4]);
    if (b > 0.4) spark(127, 41, Math.round(b * 5), yel[4]);
  });
})();
return deco_swedish_wooden_rooster_hi;
},
function(){
const mat_raw_pyromorphite_green_hi = (() => {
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

  // 緑鉛鉱：褐色の母岩に群生する黄緑の六角樽結晶
  const OL = rgb("23301a");
  const RO = rgb("2a1612");
  const rock = ramp("2e1a16 45281c 5e3a24 784f30 93683f ad8254 c9a070 e2c090");
  const gem = ramp("2c4a08 47700a 66990c 88bd10 a9d818 c9ee2c e4fb58 f6ffa4");

  const rockLayer = lay(() => {
    const main = [[17, 122], [26, 100], [40, 94], [58, 82], [86, 80], [108, 88], [132, 92], [150, 110], [149, 126], [139, 142], [116, 150], [84, 147], [58, 152], [30, 144], [18, 134]];
    paint(poly(main, 14), { r: rock, b: 0.46, k: 0.8, g: 0.3, t: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.5 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.25 }, RO);
    // 割れ面
    const facets = [[[20, 124], [34, 116], [44, 132], [30, 142]], [[48, 130], [70, 124], [78, 144], [58, 149]], [[86, 132], [112, 128], [114, 147], [90, 144]], [[122, 120], [144, 112], [145, 128], [132, 140]]];
    facets.forEach((p, i) => paint(poly(p, 5), { r: rock, b: 0.4 + (i % 2) * 0.14, k: 0.8, t: (x, y) => (noise(x * 0.25 + 9, y * 0.25) - 0.5) * 0.34 }));
    for (let i = 0; i < 240; i++) {
      const x = 19 + Math.floor(hash(i, 3) * 128), y = 92 + Math.floor(hash(i, 7) * 58);
      if (T[y * N + x] && T[(y + 2) * N + x]) { px(x, y, rock[6 + (i % 2)]); px(x, y + 1, rock[1]); }
    }
  });

  const tips = [];
  function crystal(x, y, len, w, ang, shade) {
    const s = Math.sin(ang), c = Math.cos(ang);
    // 軸方向 a、横方向 b
    const P = (a, b) => [x + s * a + c * b, y - c * a + s * b];
    const body = [P(0, -w * 0.78), P(len * 0.45, -w), P(len, -w * 0.76), P(len, w * 0.76), P(len * 0.45, w), P(0, w * 0.78)];
    paint(poly(body), {
      r: gem, b: 0.5 + shade, g: 0.08, t: (px0, py0) => {
        const dx = px0 - x, dy = py0 - y;
        const b = (dx * c + dy * s) / w, a = (dx * s - dy * c) / len;
        let v = b < -0.34 ? 0.18 : b < 0.34 ? 0.02 : -0.24;
        if (Math.abs(b + 0.52) < 0.14 && a > 0.2) v += 0.22;
        return v + (a - 0.6) * 0.3;
      }
    }, OL);
    path([P(2, -w * 0.3), P(len - 2, -w * 0.3)], gem[6]);
    path([P(2, w * 0.38), P(len - 2, w * 0.38)], gem[2]);
    const cap = [];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      cap.push(P(len + Math.sin(a) * w * 0.38, Math.cos(a) * w * 0.78));
    }
    paint(poly(cap), { r: gem, b: 0.8 + shade, g: 0.3 }, OL);
    path([cap[3], cap[4], cap[5]], gem[7]);
    const tip = P(len, -w * 0.2);
    px(tip[0], tip[1], gem[2]); px(tip[0] + 1, tip[1], gem[3]);
    tips.push(P(len + 1, -w * 0.4));
  }

  const gems = lay(() => {
    const list0 = [
      [50, 98, 36, 8, -0.55, -0.12], [70, 92, 52, 9, -0.2, -0.08], [96, 90, 58, 10, 0.12, -0.06], [117, 96, 42, 8.5, 0.48, -0.1],
      [40, 108, 24, 7, -0.9, -0.02], [128, 108, 23, 7, 0.9, -0.06],
      [57, 108, 32, 9, -0.38, 0.06], [83, 104, 42, 11, -0.04, 0.08], [108, 109, 33, 9.5, 0.34, 0.02],
      [42, 121, 18, 6.5, -0.7, 0.05], [72, 119, 22, 8, -0.22, 0.12], [96, 122, 24, 8, 0.22, 0.1], [124, 119, 20, 7, 0.62, 0.02],
      [58, 130, 11, 5, -0.4, 0.1], [112, 131, 12, 5, 0.3, 0.04], [85, 133, 9, 5, 0.05, 0.14], [33, 126, 9, 4.5, -0.8, 0],
      [136, 122, 9, 4.5, 0.8, 0]
    ];
    for (const g of list0) crystal(...g);
    // 苔状の小結晶
    for (let i = 0; i < 46; i++) {
      const x = 28 + hash(i, 11) * 108, y = 108 + hash(i, 13) * 28;
      paint(ell(x, y, 2.4, 2), { r: gem, b: 0.45 + hash(i, 5) * 0.35, k: 0.8 }, OL);
      px(x - 1, y - 1, gem[6]);
    }
  });

  return anim(36, (f, t) => {
    blit(rockLayer);
    blit(gems);
    for (let i = 0; i < tips.length; i++) {
      const p = Math.sin(t * TAU * 2 + (i % 3) * TAU / 3);
      if (p > 0.45) spark(tips[i][0], tips[i][1], Math.round(p * 4), gem[6]);
    }
    glint(gems, 10 + t * 260, 7, 0.55);
  });
})();
return mat_raw_pyromorphite_green_hi;
},
function(){
const inst_indian_veena_twin_hi = (() => {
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

  // ヴィーナ：二つの丸い共鳴胴と龍頭を持つ南インドの弦楽器
  const OL = rgb("2c0f14");
  const wood = ramp("32100f 4e1a12 6e2815 8f3b1a ad5522 c8742f e29a48 f4c272");
  const gold = ramp("70440a 9c6a0e c99416 e8ba2a f8da55 fff0a0");
  const ivory = ramp("8a6a52 c0a486 e4d2b0 fbf3da");

  function grain(x, y) {
    return Math.sin((y * 0.9 - x * 0.3 + noise(x * 0.05, y * 0.05) * 16) * 0.8) * 0.09 + (hash(x, y) - 0.5) * 0.06;
  }
  function bowl(cx, cy, r) {
    paint(ell(cx, cy, r, r), { r: wood, b: 0.55, k: 0.75, s: 0.55, t: grain }, OL);
    for (let a = 0; a < TAU; a += 0.01) {
      px(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5), gold[a > 2 && a < 5.3 ? 4 : 2]);
      px(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6), wood[0]);
    }
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU;
      disc(cx + Math.cos(a) * (r - 9.5), cy + Math.sin(a) * (r - 9.5), 1.2, ivory[i % 2 + 2]);
    }
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + 0.2;
      paint(ell(cx + Math.cos(a) * r * 0.28, cy + Math.sin(a) * r * 0.28, r * 0.17, r * 0.09, a), { r: gold, b: 0.55 }, gold[0]);
    }
    disc(cx, cy, 3.4, gold[1]); disc(cx, cy, 2, gold[4]); px(cx - 1, cy - 1, gold[5]);
  }

  const inst = lay(() => {
    // 龍頭（左端）
    const neck = bez([46, 66], [30, 58], [14, 66], [24, 90], 14);
    paint(tube(neck, t => 8 - t * 2), { r: wood, b: 0.56, t: (x, y, o) => (o.u % 6 < 1.3 ? -0.18 : 0.04) }, OL);
    paint(ell(27, 95, 11, 9, 0.6), { r: gold, b: 0.55, s: 0.4 }, OL);
    paint(poly([[24, 99], [40, 108], [37, 112], [20, 106]], 3), { r: gold, b: 0.62 }, OL);
    paint(poly([[17, 99], [28, 108], [22, 116], [15, 109]], 3), { r: gold, b: 0.42 }, OL);
    for (const [x, y] of [[29, 104], [33, 106], [23, 107]]) { px(x, y, ivory[3]); px(x, y + 1, ivory[2]); }
    disc(27, 92, 3, ivory[3]); disc(28, 93, 1.6, OL);
    for (let i = 0; i < 4; i++) paint(poly([[15 + i * 2, 82 + i * -5], [11 + i * 4, 72 - i * 5], [23 + i * 4, 79 - i * 4]]), { r: gold, b: 0.5 }, gold[0]);
    // 小さい瓢（左下）
    paint(tube([[48, 74], [48, 90]], 4.5), { r: gold, b: 0.5 }, OL);
    bowl(50, 107, 23);
    // 糸巻き
    for (const [x, y, d] of [[40, 62, -1], [52, 66, -1], [43, 68, 1], [57, 74, 1]]) {
      paint(tube([[x, y + d * 2], [x - 2, y + d * 15]], 2.2), { r: wood, b: 0.6 }, OL);
      paint(ell(x - 2, y + d * 16, 4, 3.4), { r: gold, b: 0.6, s: 0.4 }, OL);
    }
    // 大胴（右）
    bowl(118, 104, 32);
    // 棹
    paint(poly([[38, 62], [126, 90], [122, 106], [34, 74]], 4), { r: wood, b: 0.6, k: 0.6, t: grain }, OL);
    line(39, 63, 126, 91, gold[4]); line(35, 73, 121, 104, gold[2]);
    for (let i = 0; i < 16; i++) {
      const u = 0.08 + i * 0.053;
      const x = 38 + 84 * u, y0 = 62 + 27.5 * u, y1 = 74 + 30 * u;
      line(x + 1, y0, x - 2, y1 - 2, gold[3]);
      line(x + 2, y0 + 1, x - 1, y1 - 2, wood[0]);
    }
    // 駒と緒留め
    paint(poly([[115, 85], [128, 89], [124, 108], [111, 103]], 3), { r: ivory, b: 0.65 }, OL);
    paint(poly([[132, 98], [146, 108], [134, 112]], 3), { r: gold, b: 0.55 }, OL);
  });

  function ring(cx, cy, r, k) {
    if (k <= 0.02 || k >= 0.98) return;
    const n = Math.round(r * 5);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      if (Math.floor(i / 6) % 3 === 2 && k > 0.4) continue;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (!T[Math.round(y) * N + Math.round(x)]) {
        px(x, y, gold[k < 0.5 ? 4 : 3]);
        if (k < 0.55) px(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), gold[k < 0.25 ? 5 : 3]);
      }
    }
  }

  return anim(36, (f, t) => {
    blit(inst);
    for (let s = 0; s < 4; s++) {
      const y0 = 64.5 + s * 2.8, y1 = 91 + s * 3.6;
      const amp = 1.6 * Math.abs(Math.sin(t * TAU + s * 1.3));
      for (let i = 0; i <= 160; i++) {
        const u = i / 160;
        const w = Math.sin(u * Math.PI) * amp * Math.sin(t * TAU * 6 + s * 2);
        px(40 + 80 * u, y0 + (y1 - y0) * u + w, s % 2 ? ivory[3] : gold[5]);
      }
      line(120, y1, 136, 103 + s * 2, gold[4]);
    }
    for (let j = 0; j < 2; j++) {
      const k = (t * 2 + j * 0.5) % 1;
      ring(118, 104, 34 + k * 3, k);
      ring(50, 107, 26 + k * 12, k);
    }
    const p = Math.sin(t * TAU);
    if (p > 0.3) spark(29, 90, Math.round(p * 5), gold[4]);
    glint(inst, 40 + t * 220, 6, 0.35);
  });
})();
return inst_indian_veena_twin_hi;
},
function(){
const tool_wood_drawknife_curved_hi = (() => {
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

  // 両手引きの銑：湾曲した鋼刃と二本の丸い木柄
  const OL = rgb("221a2a");
  const steel = ramp("2e3650 46506c 66728e 8c98b2 b4bfd2 d8e0ec f4f8ff ffffff");
  const iron = ramp("262838 383c50 50566c 6c738a 8d94a8");
  const wood = ramp("4e250f 6e3814 8f4e1b b06a27 cc8a39 e4ab55 f6cc7e fde6b0");

  function grain(x, y) {
    return Math.sin((x * 1.1 + noise(x * 0.07, y * 0.04) * 8) * 0.9) * 0.085 + (hash(x, y) - 0.5) * 0.06;
  }
  function handle(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    const P = k => [a[0] + dx * k, a[1] + dy * k];
    paint(tube([a, P(0.2)], 4.5), { r: iron, b: 0.6, k: 0.8 }, OL);
    paint(tube([P(0.18), P(0.4), P(0.62), P(0.85), b], t => 7 + Math.sin(t * Math.PI * 0.95) * 5.5), { r: wood, b: 0.56, k: 0.75, s: 0.4, t: grain }, OL);
    for (const k of [0.22, 0.28, 0.82]) {
      const c = P(k), w = k > 0.5 ? 9.5 : 8;
      paint(tube([[c[0] - dy / l * w, c[1] + dx / l * w], [c[0] + dy / l * w, c[1] - dx / l * w]], 1.8), { r: k > 0.5 ? wood : steel, b: k > 0.5 ? 0.3 : 0.55 }, OL);
    }
    const e = P(1.04);
    paint(ell(e[0], e[1], 6, 5), { r: iron, b: 0.6, s: 0.5 }, OL);
    disc(e[0] - 1, e[1] - 1, 1.5, steel[5]);
  }

  const top = bez([20, 52], [44, 84], [120, 84], [144, 52], 30);
  const low = bez([142, 67], [118, 107], [46, 107], [22, 67], 30);
  const tool = lay(() => {
    // 中子
    paint(tube([[23, 56], [15, 68], [20, 78]], 5), { r: iron, b: 0.55 }, OL);
    paint(tube([[141, 56], [149, 68], [144, 78]], 5), { r: iron, b: 0.5 }, OL);
    handle([20, 76], [33, 134]);
    handle([144, 76], [131, 134]);
    // 刃
    paint(poly(top.concat(low), 3), {
      r: steel, b: 0.5, k: 0.7, g: 0.1,
      t: (x, y) => {
        const u = (x - 82) / 62;
        const spine = 76 - u * u * 23;
        const d = y - spine;
        const v = d < 4 ? -0.34 : d < 9 ? -0.18 : d < 11 ? -0.4 : 0.1;
        return v + (Math.abs(x - 58) < 5 || Math.abs(x - 104) < 2 ? 0.2 : 0) + (hash(x >> 3, y) - 0.5) * 0.08;
      }
    }, OL);
    path(bez([23, 66], [47, 102], [117, 102], [141, 66], 30), steel[6]);
    path(bez([22, 68], [46, 108], [118, 108], [142, 68], 30), OL);
    path(bez([24, 54], [46, 84], [118, 84], [140, 54], 30), steel[4]);
    path(bez([23, 62], [46, 96], [118, 96], [141, 62], 30), steel[0]);
    for (const x of [25, 139]) { disc(x, 62, 2.6, iron[1]); px(x - 1, 61, steel[6]); }
  });
  const blade = lay(() => paint(poly(top.concat(low)), { r: steel, b: 0.5 }));

  function shaving(x, y, turns, r, k) {
    if (k <= 0) return;
    const pts = [];
    const n = Math.round(30 * turns * Math.min(1, k * 1.4));
    for (let i = 0; i <= n; i++) {
      const a = i / 30 * TAU, rr = r - i / (30 * turns) * r * 0.55;
      pts.push([x + Math.cos(a) * rr + i * 0.09, y + Math.sin(a) * rr * 0.8]);
    }
    path(pts, rgb("7a461c"), 4);
    path(pts, wood[6], 2);
    path(pts, wood[7], 1);
  }

  return anim(36, (f, t) => {
    const pull = (1 - Math.cos(t * TAU)) / 2;
    const dy = Math.round(pull * 13);
    blit(tool, 0, dy - 2);
    glint(blade, 20 + ((t * 2) % 1) * 190, 9, 0.9, 0, dy - 2);
    const k = t < 0.75 ? Math.min(1, t * 2.2) : (1 - t) * 4;
    shaving(62, 112 + dy * 0.8, 2.2, 10 * k + 1, k);
    shaving(95, 117 + dy * 0.7, 1.8, 8 * k + 1, k);
    shaving(80, 134 + dy * 0.5, 1.4, 6 * k + 1, k - 0.3);
    if (t > 0.3 && t < 0.62) spark(82 + (t - 0.46) * 190, 91 + dy, Math.round(6 - Math.abs(t - 0.46) * 34), steel[5]);
  });
})();
return tool_wood_drawknife_curved_hi;
},
function(){
const daily_wood_spaghetti_spoon_hi = (() => {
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

  // オリーブ木のパスタ掬い：丸い歯と中央の水切り穴
  const OL = rgb("35180c");
  const olive = ramp("3e1e0c 5e3212 80491a a36424 c28434 dba34c eec273 fbe0a2");

  function grain(x, y) {
    const d = (x - y) * 0.707, a = (x + y) * 0.707;
    const w = d + noise(a * 0.04, d * 0.1) * 13 + noise(a * 0.12, d * 0.2) * 3;
    const s = Math.sin(w * 0.52);
    return (s > 0.82 ? -0.3 : s > 0.6 ? -0.13 : s < -0.7 ? 0.09 : 0) + (hash(x, y) - 0.5) * 0.06;
  }
  const HXc = 56, HYc = 56, A = Math.PI / 4;
  const C45 = Math.SQRT1_2;
  const L2 = (a, b) => [HXc + a * C45 - b * C45, HYc + a * C45 + b * C45];

  const spoon = lay(() => {
    // 歯
    const teeth = [1.62, 2.16, 2.7, 3.2, 3.72, 4.26, 4.8];
    for (const q of teeth) {
      const a = q;
      const p0 = L2(Math.cos(a) * 30, Math.sin(a) * 23), p1 = L2(Math.cos(a) * 43, Math.sin(a) * 35);
      paint(tube([p0, p1], t => 6.4 - t * 1.6), { r: olive, b: 0.6, k: 0.75, s: 0.35, t: grain }, OL);
    }
    // 柄
    const h = [L2(26, 0), L2(48, -2), L2(72, 1), L2(96, 0), L2(116, 0)];
    paint(tube(h, t => 12 - Math.sin(t * Math.PI) * 4.6 + (t > 0.85 ? (t - 0.85) * 12 : 0)), { r: olive, b: 0.58, k: 0.75, s: 0.45, t: grain }, OL);
    // 頭
    paint(ell(HXc, HYc, 34, 27, A), { r: olive, b: 0.62, k: 0.6, g: 0.28, t: grain }, OL);
    // くぼみ
    paint(ell(HXc - 1, HYc - 1, 27, 20, A), {
      r: olive, b: 0.52, k: -0.35, g: -0.3, t: grain
    });
    // 水切り穴
    paint(ell(HXc, HYc, 13, 11, A), { r: olive, b: 0.18, g: 0.9 }, OL);
    const hole = ell(HXc + 1.6, HYc + 1.6, 9.5, 7.5, A), inner = ell(HXc, HYc, 11.5, 9.5, A);
    const o = {};
    for (let y = 36; y < 78; y++) for (let x = 36; x < 78; x++) {
      if (hole.hit(x, y, o) && inner.hit(x, y, o)) T[y * N + x] = 0;
      else if (hole.hit(x - 1, y - 1, o) && inner.hit(x, y, o)) px(x, y, OL);
    }
    for (let a = 0.2; a < 1.9; a += 0.02) {
      const p = L2(Math.cos(a + 0.2) * 15, Math.sin(a + 0.2) * 13);
      px(p[0], p[1], olive[7]);
    }
    // 吊り穴と革ひも
    const e = L2(112, 0);
    disc(e[0], e[1], 4, OL); disc(e[0], e[1], 2.4, olive[1]);
    path(bez(e, [e[0] + 16, e[1] - 4], [e[0] + 12, e[1] - 26], [e[0] - 2, e[1] - 10], 14), OL, 4);
    path(bez(e, [e[0] + 16, e[1] - 4], [e[0] + 12, e[1] - 26], [e[0] - 2, e[1] - 10], 14), rgb("a8402c"), 2);
    rim(OL);
  });

  return anim(36, (f, t) => {
    const ang = Math.sin(t * TAU) * 0.055;
    blitRot(spoon, 118, 118, ang);
    glint(spoon, 20 + ((t * 1.4) % 1.4) * 200, 8, 0.45);
    const p = Math.sin(t * TAU * 2);
    if (p > 0.3) spark(42, 36, Math.round(p * 5), olive[7]);
    if (-p > 0.3) spark(100, 96, Math.round(-p * 4), olive[7]);
  });
})();
return daily_wood_spaghetti_spoon_hi;
},
function(){
const fx_goldfish_water_ripple_hi = (() => {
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

  // 金魚の水輪：同心円の波紋を泳ぎ巡る紅白の光魚影
  const water = ramp("1c5c9a 2a86c4 46aee0 76d0f0 aae8fa dcf8ff ffffff");
  const red = ramp("7a0f22 ad1c28 dc3528 f8602c ff9446 ffc878");
  const white = ramp("7c8cb0 aab8d4 d6dff0 f4f7ff ffffff");
  const CX = 82, CY = 82;

  function ripple(r, c, gap, phase, thick) {
    const n = Math.round(r * 7);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      const w = Math.sin(a * gap + phase);
      if (w < -0.55) continue;
      const rr = r + Math.sin(a * 6 + phase) * 0.8;
      const x = CX + Math.cos(a) * rr, y = CY + Math.sin(a) * rr * 0.94;
      px(x, y, w > 0.5 ? water[Math.min(6, c + 1)] : water[c]);
      if (thick && w > 0.1) px(CX + Math.cos(a) * (rr - 1), CY + Math.sin(a) * (rr - 1) * 0.94, water[Math.max(0, c - 1)]);
    }
  }

  const pool = lay(() => {
    for (let y = 60; y < 106; y++) for (let x = 56; x < 110; x++) {
      const d = Math.hypot(x - CX, (y - CY) / 0.94);
      if (d < 23 && (x + y * 2) % 4 === 0 && noise(x * 0.14, y * 0.14) > 0.34) px(x, y, water[d < 12 ? 4 : 3]);
    }
  });

  function fish(a0, pal, patch, flick) {
    const R = 43, pts = [];
    for (let i = 0; i <= 10; i++) {
      const k = i / 10, a = a0 - k * 0.92;
      const wag = Math.sin(flick - k * 3.4) * k * k * 6;
      pts.push([CX + Math.cos(a) * (R + wag), CY + Math.sin(a) * (R + wag) * 0.94]);
    }
    const head = pts[0], neck = pts[2], tail = pts[10];
    const dirAt = i => {
      const p = pts[i], q = pts[Math.max(0, i - 1)];
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      return [dx / l, dy / l];
    };
    // 尾びれ
    const [tx, ty] = dirAt(10);
    const sway = Math.sin(flick - 3.8) * 5;
    for (const s of [-1, 1]) {
      const tip = [tail[0] - tx * 19 - ty * (s * 13 + sway), tail[1] - ty * 19 + tx * (s * 13 + sway)];
      const mid = [tail[0] - tx * 7 - ty * s * 3, tail[1] - ty * 7 + tx * s * 3];
      paint(poly([pts[9], [tail[0] - tx * 4 - ty * s * 8, tail[1] - ty * 4 + tx * s * 8], tip, mid], 3), { r: pal, b: 0.72, k: 0.4 }, pal[1]);
      line(tail[0], tail[1], tip[0] + tx * 4, tip[1] + ty * 4, pal[pal.length - 1]);
    }
    // 胸びれ
    const [nx, ny] = dirAt(3);
    for (const s of [-1, 1]) {
      const b = pts[3];
      paint(poly([[b[0] - ny * s * 6, b[1] + nx * s * 6], [b[0] - nx * 6 - ny * s * 17, b[1] - ny * 6 + nx * s * 17], [b[0] - nx * 11 - ny * s * 8, b[1] - ny * 11 + nx * s * 8]], 3), { r: pal, b: 0.75 }, pal[1]);
    }
    // 胴
    paint(tube(pts, t => t < 0.18 ? 6 + t * 16 : Math.max(1.5, 9.2 - (t - 0.18) * 10)), {
      r: pal, b: 0.62, k: 0.8, s: 0.5,
      c: patch ? (x, y, o) => (noise(x * 0.11 + 4, y * 0.11 + 2) > 0.55 || o.u < 5 && o.u > -1 && noise(x * 0.3, y * 0.3) > 0.45 ? tone(red, 0.62 - o.nx * 0.2 - o.ny * 0.25, x, y) : 0) : null,
      t: (x, y, o) => (o.u > 9 && (Math.floor(o.u / 3) + Math.floor(o.v * 2.4)) % 2 === 0 ? -0.1 : 0.03)
    }, pal[1]);
    // 背びれと目
    path(pts.slice(2, 8), pal[pal.length - 2]);
    const [hx, hy] = dirAt(1);
    for (const s of [-1, 1]) {
      const ex = head[0] - hx * 3 - hy * s * 4.6, ey = head[1] - hy * 3 + hx * s * 4.6;
      disc(ex, ey, 1.8, rgb("1a1030"));
      px(ex - 1, ey - 1, white[4]);
    }
    return neck;
  }

  return anim(48, (f, t) => {
    blit(pool);
    for (let i = 0; i < 4; i++) {
      const k = (t + i / 4) % 1;
      const r = 12 + k * 57;
      ripple(r, k < 0.35 ? 3 : k < 0.7 ? 2 : 1, 3 + i % 2, i * 2 + t * TAU, k < 0.8);
    }
    ripple(9 + Math.sin(t * TAU) * 2, 4, 2, -t * TAU, true);
    spark(CX - 4, CY - 3, Math.round(3 + Math.sin(t * TAU * 2) * 2), water[4]);
    const a = t * TAU;
    fish(a, red, false, t * TAU * 3);
    fish(a + Math.PI, white, true, t * TAU * 3 + 1.7);
    for (let i = 0; i < 14; i++) {
      const k = (t * 2 + hash(i, 2)) % 1;
      const ang = hash(i, 5) * TAU, r = 18 + hash(i, 9) * 46;
      const x = CX + Math.cos(ang) * r, y = CY + Math.sin(ang) * r * 0.94 - k * 9;
      if (k < 0.7) {
        const s = 1.2 + (i % 3) * 0.8;
        for (let q = 0; q < TAU; q += 0.4) px(x + Math.cos(q) * s, y + Math.sin(q) * s, water[3]);
        px(x - 1, y - 1, water[6]);
      } else spark(x, y, Math.round((1 - k) * 10), water[4]);
    }
  });
})();
return fx_goldfish_water_ripple_hi;
}
]);
