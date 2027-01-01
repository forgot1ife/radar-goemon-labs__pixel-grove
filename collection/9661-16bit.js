window.pixelBatch("9661-16bit",[
function(){
const sport_baseball_bat_16bit = (() => {
  const WOOD = ["#6e3a1c", "#9c5d2a", "#c9863f", "#e9b566", "#ffd994", "#fff0c4"];
  const HIDE = ["#8b90b4", "#b4bbd6", "#dbe0ee", "#f4f5fb", "#ffffff"];
  const TAPE = ["#34182a", "#5a2a34", "#86413c"];
  const BX = 48, BY = 49, BR = 10.5;

  function radius(u) {
    if (u < 4) return 4.2;
    if (u < 20) return 2.5;
    if (u < 42) return 2.5 + (u - 20) / 22 * 4.6;
    return 7.1;
  }

  function bat(f) {
    tf({ x: 11, y: 55, r: -0.8 }, () => {
      const shine = (f - 3) * 4;
      part(() => {
        const top = [], bot = [];
        for (const u of [4, 20, 42, 53]) { top.push([u, -radius(u)]); bot.unshift([u, radius(u)]); }
        const color = (u, v, i, j) => {
          const r = radius(u), n = v / r;
          let l = 0.56 - 0.42 * n - 0.12 * n * n;
          if (n > -0.62 && n < -0.3) l += 0.16;
          if (u > 26 && Math.abs(v - 1.7 - Math.sin(u * 0.19) * 1.5) < 0.55) l -= 0.2;
          if (u > 30 && u < 50 && Math.abs(v + 3.6 - Math.sin(u * 0.13 + 2) * 1.2) < 0.55) l -= 0.17;
          if (Math.abs(u - shine - v * 0.5) < 2) l += 0.3;
          return pick(WOOD, l, i, j, 0.5);
        };
        poly(top.concat(bot), color);
        ell(52.5, 0, 4.6, 7.1, color);
      });
      part(() => {
        rect(4, -2, 16, 5, (u, v) => {
          const stripe = ((Math.round(u) + Math.round(v)) % 4 + 4) % 4 < 2;
          return v < -0.5 ? TAPE[stripe ? 2 : 1] : TAPE[stripe ? 1 : 0];
        });
      });
      part(() => ell(2, 0, 2.6, 4.4, sph(2, 0, 3, 5, WOOD)));
      part(() => {
        ell(41, 0, 4.2, 2.6, "#b52d36");
        ell(41, 0, 2.2, 1.2, "#ffe3ac");
      }, "#7a2a22");
    });
  }

  function ball(f) {
    const p = (f % 24) / 24;
    const h = Math.round(36 * p * (1 - p));
    const squash = f % 24 === 0 ? 1 : f % 24 === 1 || f % 24 === 23 ? 0.5 : 0;
    const spin = Math.sin(f / 48 * TAU * 2) * 0.35;
    tf({ y: -h + Math.round(squash), px: BX, py: BY, sx: 1 + 0.1 * squash, sy: 1 - 0.1 * squash }, () => {
      part(() => ell(BX, BY, BR, BR, sph(BX, BY, BR + 0.5, BR + 0.5, HIDE, 0.5)));
      tf({ r: spin, px: BX, py: BY }, () => {
        for (const side of [-1, 1]) {
          const seam = [];
          for (let k = -4; k <= 4; k++) {
            const t = k / 4.3;
            seam.push([BX + side * (3 + 4.2 * t * t), BY + t * 9.2]);
          }
          path(seam, "#c4202e");
          for (let k = 1; k < 8; k += 2) {
            const q = seam[k];
            dot(q[0] - 1.4, q[1], "#e8454a");
            dot(q[0] + 1.4, q[1] - 0.4, "#e8454a");
          }
        }
      });
      rect(BX - 6, BY - 6, 2, 2, W);
    });
  }

  function art(f) {
    bat(f);
    ball(f);
  }

  function fx(f) {
    const t = f % 24;
    if (t < 4) {
      part(() => {
        const s = t;
        rect(36 - s * 2, 58 - (s >> 1), 2, 2, "#fff0c4");
        rect(59 + s, 58 - (s >> 1), 2, 2, "#fff0c4");
        if (t < 2) { dot(35 - s, 54, "#ffd994"); dot(61 + s, 54, "#ffd994"); }
      });
    }
    twinkle(f, 14, 53, 9, "#ffd23f", 4);
    twinkle(f, 34, 27, 27, "#ffd23f", 3);
  }

  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd";
  const TAU = Math.PI * 2;
  let cur = main;
  let m = [1, 0, 0, 1, 0, 0];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = rgb(c);
  }
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, test, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const xa = a * x0 + e, xb = a * x1 + e, xc = c * y0, xd = c * y1;
    const ya = b * x0 + f, yb = b * x1 + f, yc = d * y0, yd = d * y1;
    const i0 = Math.max(1, Math.floor(Math.min(xa, xb) + Math.min(xc, xd) - 1));
    const i1 = Math.min(N - 2, Math.ceil(Math.max(xa, xb) + Math.max(xc, xd) + 1));
    const j0 = Math.max(1, Math.floor(Math.min(ya, yb) + Math.min(yc, yd) - 1));
    const j1 = Math.min(N - 2, Math.ceil(Math.max(ya, yb) + Math.max(yc, yd) + 1));
    const det = a * d - b * c, fnc = typeof col === "function";
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const u = (d * (i - e) - c * (j - f)) / det, v = (a * (j - f) - b * (i - e)) / det;
        if (test(u, v)) put(i, j, fnc ? col(u, v, i, j) : col);
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang) {
    const a = rx + 0.3, b = ry + 0.3, R = Math.max(a, b);
    const cs = Math.cos(ang || 0), sn = Math.sin(ang || 0);
    raster(cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / a, q = ((v - cy) * cs - (u - cx) * sn) / b;
      return p * p + q * q <= 1;
    }, col);
  }
  function segDist(u, v, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1)));
    const ex = u - x0 - dx * t, ey = v - y0 - dy * t;
    return (ex * ex + ey * ey);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const dx = x1 - x0, dy = y1 - y0;
      let t = ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const w = r0 + (r1 - r0) * t + 0.25;
      return segDist(u, v, x0, y0, x1, y1) <= w * w;
    }, col);
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function poly(p, col) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => {
      let inside = false;
      const y = v + 0.011;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && u < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (inside) return true;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], bx = p[j][0], by = p[j][1];
        if ((u < ax - 0.3 && u < bx - 0.3) || (u > ax + 0.3 && u > bx + 0.3)) continue;
        if ((v < ay - 0.3 && v < by - 0.3) || (v > ay + 0.3 && v > by + 0.3)) continue;
        if (segDist(u, v, ax, ay, bx, by) <= 0.09) return true;
      }
      return false;
    }, col);
  }
  function rect(x, y, w, h, col) {
    raster(x, y, x + w - 1, y + h - 1, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, col);
  }
  function rrect(x0, y0, x1, y1, r, col) {
    raster(x0, y0, x1, y1, (u, v) => {
      if (u < x0 - 0.3 || u > x1 + 0.3 || v < y0 - 0.3 || v > y1 + 0.3) return false;
      const dx = Math.max(x0 + r - u, 0, u - x1 + r), dy = Math.max(y0 + r - v, 0, v - y1 + r);
      return dx * dx + dy * dy <= (r + 0.3) * (r + 0.3);
    }, col);
  }
  function at(x, y) {
    return [Math.round(m[0] * x + m[2] * y + m[4]), Math.round(m[1] * x + m[3] * y + m[5])];
  }
  function dot(x, y, col) {
    const p = at(x, y);
    put(p[0], p[1], col);
  }
  function line(x0, y0, x1, y1, col) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let i = 0; i <= n; i++) {
      put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), col);
    }
  }
  function path(p, col) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, i, j, d) {
    let k = l * ramp.length;
    if (d) k += ((BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5) * d;
    k = Math.floor(k);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function lamb(u, v, cx, cy, rx, ry) {
    const x = (u - cx) / rx, y = (v - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    return 0.1 + 0.9 * Math.max(0, -0.45 * x - 0.6 * y + 0.66 * z);
  }
  function sph(cx, cy, rx, ry, ramp, d = 0.6) {
    return (u, v, i, j) => pick(ramp, lamb(u, v, cx, cy, rx, ry), i, j, d);
  }
  function cylx(x0, x1, ramp, d = 0.5) {
    return (u, v, i, j) => pick(ramp, Math.max(0, Math.cos(((u - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), i, j, d);
  }
  function part(fn, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let k = N; k < N * N - N; k++) {
      if (layer[k]) prev[k] = layer[k];
      else if (e && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) prev[k] = e;
    }
  }
  function outline() {
    layer.set(main);
    const e = rgb(K);
    for (let k = N; k < N * N - N; k++) {
      if (!layer[k] && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) main[k] = e;
    }
  }
  function star(x, y, r, col = "#ffe45c", edge = K) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? col : W;
        dot(x + k, y, c);
        dot(x, y + k, c);
      }
      if (r > 2) for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + s[0], y + s[1], col);
    }, edge);
  }
  function twinkle(f, when, x, y, col, max = 4, edge = K) {
    const t = (f - when + 48) % 48;
    if (t < 10) star(x, y, Math.min(max, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][t]), col, edge);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    m = [1, 0, 0, 1, 0, 0];
    art(f);
    outline();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_baseball_bat_16bit;
},
function(){
const sport_ice_skates_16bit = (() => {
  const FRONT = ["#7f89ad", "#aab4d4", "#d4daec", "#f0f3fc", "#ffffff"];
  const BACK = ["#636b92", "#848db2", "#adb5d2", "#d0d5e8", "#eceff8"];
  const STEEL = ["#4a5276", "#7884a6", "#aebad6", "#e2e9f8", "#ffffff"];

  function skate(f, ox, oy, lea, rear) {
    const gx = ((f + (rear ? 12 : 0)) % 24) * 4 - 16;
    const steel = (l) => (u, v, i, j) => (Math.abs(u - gx + (v - 33)) < 1.8 ? "#ffffff" : STEEL[rear ? Math.max(0, l - 1) : l]);
    tf({ x: ox, y: oy }, () => {
      part(() => {
        poly([[5, 29], [11, 29], [10, 34], [6, 34]], steel(2));
        poly([[25, 29], [31, 29], [30, 34], [26, 34]], steel(2));
        rect(7, 30, 1, 3, STEEL[3]);
        rect(27, 30, 1, 3, STEEL[3]);
      });
      part(() => {
        poly([[2, 33], [34, 33], [37, 29], [40, 29], [39, 34], [35, 37], [3, 37], [1, 35]], (u, v, i, j) => {
          const l = v <= 33.5 ? 3 : v <= 35 ? 2 : 1;
          return steel(l)(u, v, i, j);
        });
        dot(38, 28, STEEL[3]);
        dot(40, 31, STEEL[2]);
      });
      part(() => {
        poly([[2, 27], [37, 26], [36, 29], [33, 30], [3, 30], [2, 29]], (u, v) => (v < 28 ? "#e3b684" : "#b07f58"));
        rect(2, 29, 9, 2, "#8c5f45");
      });
      part(() => {
        const toe = [[3, 1], [15, 0], [17, 8], [19, 13], [27, 15], [34, 18], [37, 23], [37, 26], [2, 27], [1, 20], [3, 11]];
        poly(toe, (u, v, i, j) => {
          let l = 0.82 - (v - 8) * 0.014 - (u - 10) * 0.006;
          if (u < 6) l -= 0.18;
          if (v > 23) l -= 0.16;
          l += Math.max(0, 0.45 - Math.hypot(u - 29, v - 19) / 11);
          return pick(lea, l, i, j, 0.55);
        });
        poly([[11, 2], [15, 2], [17, 9], [19, 13], [25, 16], [23, 19], [17, 16], [13, 10]], lea[1]);
        path([[3, 18], [8, 20], [11, 23], [12, 26]], lea[1]);
        path([[27, 26], [28, 21], [33, 19]], lea[1]);
        dot(5, 22, lea[1]);
        dot(8, 24, lea[1]);
      });
      part(() => ell(9, 1, 6, 1.6, "#ff9fbb"), K);
      rect(6, 1, 7, 1, "#c95c86");
      const laces = [[12, 4], [13, 8], [15, 12], [18, 15], [22, 17]];
      for (let k = 0; k < laces.length; k++) {
        const p = laces[k];
        line(p[0] - 3, p[1] + 1, p[0] + 3, p[1] - 1, "#ffffff");
        line(p[0] - 2, p[1] + 2, p[0] + 3, p[1], "#59628c");
        dot(p[0] - 4, p[1] + 1, "#3b3558");
        dot(p[0] + 3, p[1] - 1, "#3b3558");
      }
      const sway = Math.round(Math.sin(f / 48 * TAU * 4 + (rear ? 2 : 0)));
      part(() => {
        ell(10, 3, 3.2, 1.8, lea[4], 0.45);
        ell(19, 2, 3.2, 1.8, lea[4], -0.45);
        rect(9, 3, 2, 1, "#8d96bc");
        rect(19, 2, 2, 1, "#8d96bc");
      });
      part(() => {
        chain([[14, 5], [10, 8], [9 + sway, 12]], 0.8, 0.6, lea[3]);
        chain([[15, 5], [19, 6], [21 + sway, 10]], 0.8, 0.6, lea[4]);
        ell(15, 4, 1.6, 1.6, lea[4]);
      });
    });
  }

  function art(f) {
    const a = Math.round(2 * Math.abs(Math.sin(f / 24 * Math.PI)));
    const b = Math.round(2 * Math.abs(Math.cos(f / 24 * Math.PI)));
    skate(f, 21, 9 - b, BACK, true);
    skate(f, 7, 23 - a, FRONT, false);
  }

  function fx(f) {
    twinkle(f, 8, 46, 52, "#8fe3ff", 4);
    twinkle(f, 30, 59, 37, "#8fe3ff", 3);
    twinkle(f, 40, 10, 14, "#ffe45c", 3);
  }

  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd";
  const TAU = Math.PI * 2;
  let cur = main;
  let m = [1, 0, 0, 1, 0, 0];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = rgb(c);
  }
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, test, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const xa = a * x0 + e, xb = a * x1 + e, xc = c * y0, xd = c * y1;
    const ya = b * x0 + f, yb = b * x1 + f, yc = d * y0, yd = d * y1;
    const i0 = Math.max(1, Math.floor(Math.min(xa, xb) + Math.min(xc, xd) - 1));
    const i1 = Math.min(N - 2, Math.ceil(Math.max(xa, xb) + Math.max(xc, xd) + 1));
    const j0 = Math.max(1, Math.floor(Math.min(ya, yb) + Math.min(yc, yd) - 1));
    const j1 = Math.min(N - 2, Math.ceil(Math.max(ya, yb) + Math.max(yc, yd) + 1));
    const det = a * d - b * c, fnc = typeof col === "function";
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const u = (d * (i - e) - c * (j - f)) / det, v = (a * (j - f) - b * (i - e)) / det;
        if (test(u, v)) put(i, j, fnc ? col(u, v, i, j) : col);
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang) {
    const a = rx + 0.3, b = ry + 0.3, R = Math.max(a, b);
    const cs = Math.cos(ang || 0), sn = Math.sin(ang || 0);
    raster(cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / a, q = ((v - cy) * cs - (u - cx) * sn) / b;
      return p * p + q * q <= 1;
    }, col);
  }
  function segDist(u, v, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1)));
    const ex = u - x0 - dx * t, ey = v - y0 - dy * t;
    return (ex * ex + ey * ey);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const dx = x1 - x0, dy = y1 - y0;
      let t = ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const w = r0 + (r1 - r0) * t + 0.25;
      return segDist(u, v, x0, y0, x1, y1) <= w * w;
    }, col);
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function poly(p, col) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => {
      let inside = false;
      const y = v + 0.011;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && u < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (inside) return true;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], bx = p[j][0], by = p[j][1];
        if ((u < ax - 0.3 && u < bx - 0.3) || (u > ax + 0.3 && u > bx + 0.3)) continue;
        if ((v < ay - 0.3 && v < by - 0.3) || (v > ay + 0.3 && v > by + 0.3)) continue;
        if (segDist(u, v, ax, ay, bx, by) <= 0.09) return true;
      }
      return false;
    }, col);
  }
  function rect(x, y, w, h, col) {
    raster(x, y, x + w - 1, y + h - 1, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, col);
  }
  function rrect(x0, y0, x1, y1, r, col) {
    raster(x0, y0, x1, y1, (u, v) => {
      if (u < x0 - 0.3 || u > x1 + 0.3 || v < y0 - 0.3 || v > y1 + 0.3) return false;
      const dx = Math.max(x0 + r - u, 0, u - x1 + r), dy = Math.max(y0 + r - v, 0, v - y1 + r);
      return dx * dx + dy * dy <= (r + 0.3) * (r + 0.3);
    }, col);
  }
  function at(x, y) {
    return [Math.round(m[0] * x + m[2] * y + m[4]), Math.round(m[1] * x + m[3] * y + m[5])];
  }
  function dot(x, y, col) {
    const p = at(x, y);
    put(p[0], p[1], col);
  }
  function line(x0, y0, x1, y1, col) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let i = 0; i <= n; i++) {
      put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), col);
    }
  }
  function path(p, col) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, i, j, d) {
    let k = l * ramp.length;
    if (d) k += ((BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5) * d;
    k = Math.floor(k);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function lamb(u, v, cx, cy, rx, ry) {
    const x = (u - cx) / rx, y = (v - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    return 0.1 + 0.9 * Math.max(0, -0.45 * x - 0.6 * y + 0.66 * z);
  }
  function sph(cx, cy, rx, ry, ramp, d = 0.6) {
    return (u, v, i, j) => pick(ramp, lamb(u, v, cx, cy, rx, ry), i, j, d);
  }
  function cylx(x0, x1, ramp, d = 0.5) {
    return (u, v, i, j) => pick(ramp, Math.max(0, Math.cos(((u - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), i, j, d);
  }
  function part(fn, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let k = N; k < N * N - N; k++) {
      if (layer[k]) prev[k] = layer[k];
      else if (e && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) prev[k] = e;
    }
  }
  function outline() {
    layer.set(main);
    const e = rgb(K);
    for (let k = N; k < N * N - N; k++) {
      if (!layer[k] && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) main[k] = e;
    }
  }
  function star(x, y, r, col = "#ffe45c", edge = K) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? col : W;
        dot(x + k, y, c);
        dot(x, y + k, c);
      }
      if (r > 2) for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + s[0], y + s[1], col);
    }, edge);
  }
  function twinkle(f, when, x, y, col, max = 4, edge = K) {
    const t = (f - when + 48) % 48;
    if (t < 10) star(x, y, Math.min(max, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][t]), col, edge);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    m = [1, 0, 0, 1, 0, 0];
    art(f);
    outline();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_ice_skates_16bit;
},
function(){
const sport_inline_skates_16bit = (() => {
  const BLUE = ["#10255e", "#1a429c", "#2463cf", "#3f8df0", "#84c8ff", "#d0efff"];
  const DEEP = ["#0c1a44", "#132f74", "#1b489f", "#2a66c4", "#5a96df", "#9cc8f2"];
  const YEL = ["#9a5c06", "#da8e0c", "#ffbe1a", "#ffe04c", "#fff6ac"];
  const METAL = ["#3b3f5e", "#666d8e", "#9aa3c0", "#d5dbee", "#ffffff"];

  function wheel(cx, cy, ang) {
    part(() => {
      ell(cx, cy, 4.4, 4.4, sph(cx, cy, 5, 5, YEL, 0.4));
      ell(cx, cy, 2.1, 2.1, "#4a3050");
      for (let k = 0; k < 3; k++) {
        const a = ang + k * TAU / 3;
        dot(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, "#8a4a08");
        dot(cx + Math.cos(a) * 1.7, cy + Math.sin(a) * 1.7, "#fff6ac");
      }
      rect(cx, cy, 1, 1, METAL[3]);
    });
  }

  function strap(a, b, c, d) {
    part(() => {
      cap(a, b, c, d, 0.8, 0.8, "#37304f");
      line(a, b - 1, c, d - 1, "#8c84b0");
    }, null);
  }

  function skate(f, ox, oy, hue, rear) {
    tf({ x: ox, y: oy }, () => {
      const ang = f / 48 * TAU * 2 * (rear ? 1 : 1) + (rear ? 0.9 : 0);
      for (const x of [5, 15, 25, 35]) wheel(x, 33, ang * 1 + x);
      part(() => {
        poly([[3, 25], [36, 24], [38, 28], [36, 30], [33, 28], [29, 31], [23, 28], [19, 31], [13, 28], [9, 31], [4, 30]], (u, v) =>
          v < 27 ? METAL[3] : v < 29 ? METAL[2] : METAL[1]);
      });
      part(() => poly([[1, 22], [5, 24], [3, 29], [0, 28]], "#4b4468"));
      part(() => {
        const shell = [[2, 8], [17, 8], [19, 13], [27, 15], [34, 18], [38, 22], [37, 25], [3, 26], [1, 18]];
        poly(shell, (u, v, i, j) => {
          let l = 0.7 - (v - 16) * 0.022 - (u - 14) * 0.007;
          l += Math.max(0, 0.45 - Math.hypot(u - 30, v - 19) / 10);
          l += Math.max(0, 0.3 - Math.hypot(u - 7, v - 13) / 14);
          if (v > 23) l -= 0.2;
          return pick(hue, l, i, j, 0.5);
        });
        path([[4, 21], [12, 22], [18, 19], [26, 21], [35, 22]], hue[0]);
        path([[4, 20], [12, 21], [18, 18]], hue[4]);
        for (const x of [28, 31, 34]) line(x, 18, x - 1, 19, hue[0]);
      });
      part(() => {
        poly([[3, 1], [16, 0], [17, 9], [2, 10]], (u, v, i, j) => pick(hue, 0.72 - (u - 4) * 0.028 - v * 0.012, i, j, 0.5));
        rect(5, 2, 2, 6, hue[4]);
      });
      part(() => {
        rrect(3, -1, 16, 1, 1, "#453c66");
        rect(5, -1, 9, 1, "#7a70a0");
      });
      strap(3, 6, 16, 5);
      strap(14, 18, 23, 13);
      strap(3, 14, 16, 13);
      part(() => {
        rrect(14, 3, 18, 6, 1, METAL[2]);
        rect(15, 4, 3, 1, METAL[4]);
        rrect(20, 13, 23, 16, 1, METAL[2]);
        rect(21, 14, 2, 1, METAL[4]);
      });
      ell(8, 18, 2.4, 2.4, "#ffd23f");
      ell(8, 18, 1, 1, W);
    });
  }

  function art(f) {
    const a = Math.round(3 * Math.abs(Math.sin(f / 24 * Math.PI)));
    const b = Math.round(3 * Math.abs(Math.sin(f / 24 * Math.PI + 1.3)));
    skate(f, 21, 9 - b, DEEP, true);
    skate(f, 6, 24 - a, BLUE, false);
  }

  function fx(f) {
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 4) % 12;
      const x = 6 - Math.floor(t / 3);
      rect(x, 39 + k * 6, 4 - Math.floor(t / 4), 1, "#4f8fd0");
    }
    twinkle(f, 10, 40, 36, "#8fe3ff", 3);
    twinkle(f, 32, 57, 12, "#ffe45c", 3);
  }

  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd";
  const TAU = Math.PI * 2;
  let cur = main;
  let m = [1, 0, 0, 1, 0, 0];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = rgb(c);
  }
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, test, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const xa = a * x0 + e, xb = a * x1 + e, xc = c * y0, xd = c * y1;
    const ya = b * x0 + f, yb = b * x1 + f, yc = d * y0, yd = d * y1;
    const i0 = Math.max(1, Math.floor(Math.min(xa, xb) + Math.min(xc, xd) - 1));
    const i1 = Math.min(N - 2, Math.ceil(Math.max(xa, xb) + Math.max(xc, xd) + 1));
    const j0 = Math.max(1, Math.floor(Math.min(ya, yb) + Math.min(yc, yd) - 1));
    const j1 = Math.min(N - 2, Math.ceil(Math.max(ya, yb) + Math.max(yc, yd) + 1));
    const det = a * d - b * c, fnc = typeof col === "function";
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const u = (d * (i - e) - c * (j - f)) / det, v = (a * (j - f) - b * (i - e)) / det;
        if (test(u, v)) put(i, j, fnc ? col(u, v, i, j) : col);
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang) {
    const a = rx + 0.3, b = ry + 0.3, R = Math.max(a, b);
    const cs = Math.cos(ang || 0), sn = Math.sin(ang || 0);
    raster(cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / a, q = ((v - cy) * cs - (u - cx) * sn) / b;
      return p * p + q * q <= 1;
    }, col);
  }
  function segDist(u, v, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1)));
    const ex = u - x0 - dx * t, ey = v - y0 - dy * t;
    return (ex * ex + ey * ey);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const dx = x1 - x0, dy = y1 - y0;
      let t = ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const w = r0 + (r1 - r0) * t + 0.25;
      return segDist(u, v, x0, y0, x1, y1) <= w * w;
    }, col);
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function poly(p, col) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => {
      let inside = false;
      const y = v + 0.011;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && u < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (inside) return true;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], bx = p[j][0], by = p[j][1];
        if ((u < ax - 0.3 && u < bx - 0.3) || (u > ax + 0.3 && u > bx + 0.3)) continue;
        if ((v < ay - 0.3 && v < by - 0.3) || (v > ay + 0.3 && v > by + 0.3)) continue;
        if (segDist(u, v, ax, ay, bx, by) <= 0.09) return true;
      }
      return false;
    }, col);
  }
  function rect(x, y, w, h, col) {
    raster(x, y, x + w - 1, y + h - 1, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, col);
  }
  function rrect(x0, y0, x1, y1, r, col) {
    raster(x0, y0, x1, y1, (u, v) => {
      if (u < x0 - 0.3 || u > x1 + 0.3 || v < y0 - 0.3 || v > y1 + 0.3) return false;
      const dx = Math.max(x0 + r - u, 0, u - x1 + r), dy = Math.max(y0 + r - v, 0, v - y1 + r);
      return dx * dx + dy * dy <= (r + 0.3) * (r + 0.3);
    }, col);
  }
  function at(x, y) {
    return [Math.round(m[0] * x + m[2] * y + m[4]), Math.round(m[1] * x + m[3] * y + m[5])];
  }
  function dot(x, y, col) {
    const p = at(x, y);
    put(p[0], p[1], col);
  }
  function line(x0, y0, x1, y1, col) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let i = 0; i <= n; i++) {
      put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), col);
    }
  }
  function path(p, col) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, i, j, d) {
    let k = l * ramp.length;
    if (d) k += ((BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5) * d;
    k = Math.floor(k);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function lamb(u, v, cx, cy, rx, ry) {
    const x = (u - cx) / rx, y = (v - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    return 0.1 + 0.9 * Math.max(0, -0.45 * x - 0.6 * y + 0.66 * z);
  }
  function sph(cx, cy, rx, ry, ramp, d = 0.6) {
    return (u, v, i, j) => pick(ramp, lamb(u, v, cx, cy, rx, ry), i, j, d);
  }
  function cylx(x0, x1, ramp, d = 0.5) {
    return (u, v, i, j) => pick(ramp, Math.max(0, Math.cos(((u - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), i, j, d);
  }
  function part(fn, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let k = N; k < N * N - N; k++) {
      if (layer[k]) prev[k] = layer[k];
      else if (e && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) prev[k] = e;
    }
  }
  function outline() {
    layer.set(main);
    const e = rgb(K);
    for (let k = N; k < N * N - N; k++) {
      if (!layer[k] && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) main[k] = e;
    }
  }
  function star(x, y, r, col = "#ffe45c", edge = K) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? col : W;
        dot(x + k, y, c);
        dot(x, y + k, c);
      }
      if (r > 2) for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + s[0], y + s[1], col);
    }, edge);
  }
  function twinkle(f, when, x, y, col, max = 4, edge = K) {
    const t = (f - when + 48) % 48;
    if (t < 10) star(x, y, Math.min(max, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][t]), col, edge);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    m = [1, 0, 0, 1, 0, 0];
    art(f);
    outline();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_inline_skates_16bit;
},
function(){
const sport_surfboard_stripe_16bit = (() => {
  const SKY = ["#1e739e", "#34a8d6", "#66cdef", "#b4efff"];
  const PEARL = ["#a7b4d4", "#dbe4f6", "#f6f9ff", "#ffffff"];
  const ORANGE = ["#b0470c", "#e8701a", "#ff962e", "#ffc77a"];

  function width(u) {
    const q = Math.max(0, 1 - (u / 28) * (u / 28));
    return 9.6 * Math.pow(q, 0.55) * (u > 0 ? 1 - 0.2 * u / 28 : 1);
  }

  function board(f) {
    const rock = Math.sin(f / 48 * TAU * 2) * 0.08;
    const bob = Math.round(2 * Math.sin(f / 48 * TAU * 2 + 1.4));
    const shine = ((f % 24) * 3.4) - 38;
    tf({ x: 35, y: 30 + bob, r: -0.9 + rock }, () => {
      part(() => {
        const top = [], bot = [];
        for (let u = -28; u <= 28; u += 4) { top.push([u, -width(u)]); bot.unshift([u, width(u)]); }
        poly(top.concat(bot), (u, v) => {
          const w = width(u) || 1, n = v / w;
          const s = u - v * 0.7;
          let ramp = SKY;
          if (s > -13 && s <= 15) ramp = PEARL;
          if (s > -8 && s <= 1) ramp = ORANGE;
          if (s > 4 && s <= 8) ramp = ORANGE;
          if (s > 19) ramp = PEARL;
          let k = n > 0.6 ? 0 : n > 0.1 ? 1 : n > -0.45 ? 2 : n > -0.72 ? 3 : 2;
          if (Math.abs(u + v * 0.6 - shine) < 1.6) k = Math.min(3, k + 2);
          return ramp[k];
        });
        line(-26, 0, -15, 0, "#1d5f86");
        line(10, 0, 26, 0, "#5a86b8");
        ell(16, 0, 3.6, 3.6, "#ff962e");
        ell(16, 0, 1.8, 1.8, "#ffe45c");
        dot(15, -1, W);
      });
    });
  }

  function crest(f, x) {
    return 50 + 2.6 * Math.sin(x / 5.5 - f / 48 * TAU * 4) + 1.2 * Math.sin(x / 3 + f / 48 * TAU * 2);
  }

  function wave(f) {
    part(() => {
      raster(6, 42, 62, 62, (u, v) => {
        const q = (u - 34) / 28.5;
        return Math.abs(q) <= 1 && v >= crest(f, u) && v <= 61.5 - 7 * q * q * q * q;
      }, (u, v, i, j) => {
        const d = v - crest(f, u);
        if (d < 1.6) return "#ffffff";
        if (d < 3.2) return "#b9f1ff";
        const band = Math.sin(u / 4 + v / 2.2 - f / 48 * TAU * 4);
        if (band > 0.82 && d < 9) return "#7fdcff";
        return pick(["#153e8c", "#1c66bf", "#2b8fe0", "#4ab7f2"], 1 - (d - 2) / 11, i, j, 0.8);
      });
    }, "#132450");
    part(() => {
      const r = Math.round(Math.sin(f / 48 * TAU * 2));
      poly([[7, 54], [8, 47 + r], [11, 43 + r], [16, 40 + r], [21, 41 + r], [24, 45 + r], [20, 44 + r], [17, 45 + r], [16, 48 + r], [18, 51], [22, 54]], (u, v) =>
        (u + v * 0.6 < 41 ? "#4ab7f2" : u + v * 0.6 < 46 ? "#2b8fe0" : "#1c66bf"));
      chain([[8, 49 + r], [10, 44 + r], [15, 41 + r], [20, 41 + r], [23, 44 + r]], 1.3, 0.8, "#ffffff");
      path([[11, 50 + r], [12, 46 + r], [16, 43 + r]], "#b9f1ff");
      rect(21, 46 + r, 2, 1, "#ffffff");
      rect(18, 47 + r, 1, 2, "#b9f1ff");
    }, "#132450");
  }

  function art(f) {
    board(f);
    wave(f);
  }

  function fx(f) {
    const drops = [[10, 41, -4, 9], [22, 46, -3, 8], [46, 46, 3, 10], [54, 47, 6, 9], [39, 47, 1, 6]];
    for (let k = 0; k < drops.length; k++) {
      const d = drops[k], t = ((f + k * 5) % 24) / 24;
      if (t > 0.8) continue;
      const x = Math.round(d[0] + d[2] * t), y = Math.round(d[1] - d[3] * 4 * t * (1 - t));
      const s = t < 0.5 ? 2 : 1;
      part(() => rect(x, y, s, s, "#dff9ff"), "#1c66bf");
    }
    twinkle(f, 6, 52, 11, "#ffe45c", 4);
    twinkle(f, 28, 17, 20, "#8fe3ff", 3);
  }

  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd";
  const TAU = Math.PI * 2;
  let cur = main;
  let m = [1, 0, 0, 1, 0, 0];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = rgb(c);
  }
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, test, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const xa = a * x0 + e, xb = a * x1 + e, xc = c * y0, xd = c * y1;
    const ya = b * x0 + f, yb = b * x1 + f, yc = d * y0, yd = d * y1;
    const i0 = Math.max(1, Math.floor(Math.min(xa, xb) + Math.min(xc, xd) - 1));
    const i1 = Math.min(N - 2, Math.ceil(Math.max(xa, xb) + Math.max(xc, xd) + 1));
    const j0 = Math.max(1, Math.floor(Math.min(ya, yb) + Math.min(yc, yd) - 1));
    const j1 = Math.min(N - 2, Math.ceil(Math.max(ya, yb) + Math.max(yc, yd) + 1));
    const det = a * d - b * c, fnc = typeof col === "function";
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const u = (d * (i - e) - c * (j - f)) / det, v = (a * (j - f) - b * (i - e)) / det;
        if (test(u, v)) put(i, j, fnc ? col(u, v, i, j) : col);
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang) {
    const a = rx + 0.3, b = ry + 0.3, R = Math.max(a, b);
    const cs = Math.cos(ang || 0), sn = Math.sin(ang || 0);
    raster(cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / a, q = ((v - cy) * cs - (u - cx) * sn) / b;
      return p * p + q * q <= 1;
    }, col);
  }
  function segDist(u, v, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1)));
    const ex = u - x0 - dx * t, ey = v - y0 - dy * t;
    return (ex * ex + ey * ey);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const dx = x1 - x0, dy = y1 - y0;
      let t = ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const w = r0 + (r1 - r0) * t + 0.25;
      return segDist(u, v, x0, y0, x1, y1) <= w * w;
    }, col);
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function poly(p, col) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => {
      let inside = false;
      const y = v + 0.011;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && u < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (inside) return true;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], bx = p[j][0], by = p[j][1];
        if ((u < ax - 0.3 && u < bx - 0.3) || (u > ax + 0.3 && u > bx + 0.3)) continue;
        if ((v < ay - 0.3 && v < by - 0.3) || (v > ay + 0.3 && v > by + 0.3)) continue;
        if (segDist(u, v, ax, ay, bx, by) <= 0.09) return true;
      }
      return false;
    }, col);
  }
  function rect(x, y, w, h, col) {
    raster(x, y, x + w - 1, y + h - 1, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, col);
  }
  function rrect(x0, y0, x1, y1, r, col) {
    raster(x0, y0, x1, y1, (u, v) => {
      if (u < x0 - 0.3 || u > x1 + 0.3 || v < y0 - 0.3 || v > y1 + 0.3) return false;
      const dx = Math.max(x0 + r - u, 0, u - x1 + r), dy = Math.max(y0 + r - v, 0, v - y1 + r);
      return dx * dx + dy * dy <= (r + 0.3) * (r + 0.3);
    }, col);
  }
  function at(x, y) {
    return [Math.round(m[0] * x + m[2] * y + m[4]), Math.round(m[1] * x + m[3] * y + m[5])];
  }
  function dot(x, y, col) {
    const p = at(x, y);
    put(p[0], p[1], col);
  }
  function line(x0, y0, x1, y1, col) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let i = 0; i <= n; i++) {
      put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), col);
    }
  }
  function path(p, col) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, i, j, d) {
    let k = l * ramp.length;
    if (d) k += ((BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5) * d;
    k = Math.floor(k);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function lamb(u, v, cx, cy, rx, ry) {
    const x = (u - cx) / rx, y = (v - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    return 0.1 + 0.9 * Math.max(0, -0.45 * x - 0.6 * y + 0.66 * z);
  }
  function sph(cx, cy, rx, ry, ramp, d = 0.6) {
    return (u, v, i, j) => pick(ramp, lamb(u, v, cx, cy, rx, ry), i, j, d);
  }
  function cylx(x0, x1, ramp, d = 0.5) {
    return (u, v, i, j) => pick(ramp, Math.max(0, Math.cos(((u - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), i, j, d);
  }
  function part(fn, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let k = N; k < N * N - N; k++) {
      if (layer[k]) prev[k] = layer[k];
      else if (e && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) prev[k] = e;
    }
  }
  function outline() {
    layer.set(main);
    const e = rgb(K);
    for (let k = N; k < N * N - N; k++) {
      if (!layer[k] && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) main[k] = e;
    }
  }
  function star(x, y, r, col = "#ffe45c", edge = K) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? col : W;
        dot(x + k, y, c);
        dot(x, y + k, c);
      }
      if (r > 2) for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + s[0], y + s[1], col);
    }, edge);
  }
  function twinkle(f, when, x, y, col, max = 4, edge = K) {
    const t = (f - when + 48) % 48;
    if (t < 10) star(x, y, Math.min(max, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][t]), col, edge);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    m = [1, 0, 0, 1, 0, 0];
    art(f);
    outline();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_surfboard_stripe_16bit;
},
function(){
const sport_yoga_mat_16bit = (() => {
  const MAT = ["#3f2066", "#5c3290", "#7d4cb8", "#a06fd8", "#c49af0", "#e8d2ff"];
  const BAND = ["#171226", "#2f2946", "#534a74", "#8880ac"];

  function mat(f) {
    const shine = ((f % 48) * 2.2) - 34;
    part(() => {
      ell(19, 0, 6, 13, (u, v, i, j) => pick(MAT, 0.36 - v / 40, i, j, 0.5));
      rect(-19, -13, 39, 27, (u, v, i, j) => {
        const n = v / 13.5;
        let l = 0.56 - 0.34 * n - 0.14 * n * n;
        if (n > -0.68 && n < -0.36) l += 0.2;
        if ((Math.round(u) * 3 + Math.round(v) * 5) % 11 === 0) l -= 0.1;
        if (Math.abs(u - shine + v * 0.4) < 2) l += 0.18;
        return pick(MAT, l, i, j, 0.55);
      });
    });
    part(() => {
      line(-16, 7, 19, 7, MAT[0]);
      line(-16, 8, 19, 8, MAT[4]);
      line(-16, 9, 19, 9, MAT[3]);
    }, null);
    part(() => {
      ell(-19, 0, 7, 13, (u, v, i, j) => pick(MAT, 0.82 - (u + 19) * 0.02 - v * 0.022, i, j, 0.4));
      const roll = [];
      for (let k = 0; k <= 48; k++) {
        const t = k / 48, a = t * TAU * 2.6 + 1.3, r = 1 + 10.4 * t;
        roll.push([-19 + Math.cos(a) * r * 0.52, Math.sin(a) * r]);
      }
      path(roll, MAT[0]);
      ell(-19, 0, 1, 1.6, "#2a1246");
    });
    for (const s of [-8, 10]) {
      part(() => {
        const band = [], back = [];
        for (let v = -13; v <= 13; v += 2) {
          const bend = 2.4 * (1 - (v / 13) * (v / 13));
          band.push([s - 2 + bend, v]);
          back.unshift([s + 2 + bend, v]);
        }
        poly(band.concat(back), (u, v) => BAND[v < -8 ? 2 : v < -3 ? 3 : v < 5 ? 1 : 0]);
      });
    }
    const lift = Math.round(Math.sin(f / 48 * TAU * 4));
    part(() => {
      chain([[-7, -12], [-6, -18 - lift], [-2, -22 - lift], [4, -22 - lift], [9, -18 - lift], [11, -12]], 1.8, 1.8, "#2f2946");
      path([[-6, -18 - lift], [-2, -23 - lift], [4, -23 - lift], [8, -20 - lift]], "#8880ac");
    });
    part(() => {
      for (const s of [-6, 12]) {
        rrect(s - 2, -2, s + 2, 3, 1, "#cfd5ea");
        rect(s - 1, 0, 3, 2, "#545b80");
        rect(s - 1, -1, 2, 1, "#ffffff");
      }
    });
  }

  function art(f) {
    const t = f % 24;
    const h = Math.round(5 * Math.sin(t / 24 * Math.PI));
    const squash = t === 0 ? 1 : t === 1 || t === 23 ? 0.5 : 0;
    tf({ y: -h }, () => {
      tf({ x: 35, y: 41, r: -0.22 }, () => {
        tf({ sx: 1 + 0.05 * squash, sy: 1 - 0.07 * squash }, () => mat(f));
      });
    });
  }

  function fx(f) {
    const t = f % 24;
    if (t < 3) {
      rect(10 - t * 2, 59, 3, 1, "#8a68b8");
      rect(53 + t * 2, 55, 3, 1, "#8a68b8");
    }
    twinkle(f, 8, 53, 19, "#e8b0ff", 4);
    twinkle(f, 24, 13, 23, "#ffe45c", 3);
    twinkle(f, 38, 54, 54, "#e8b0ff", 3);
  }

  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd";
  const TAU = Math.PI * 2;
  let cur = main;
  let m = [1, 0, 0, 1, 0, 0];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = rgb(c);
  }
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, test, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const xa = a * x0 + e, xb = a * x1 + e, xc = c * y0, xd = c * y1;
    const ya = b * x0 + f, yb = b * x1 + f, yc = d * y0, yd = d * y1;
    const i0 = Math.max(1, Math.floor(Math.min(xa, xb) + Math.min(xc, xd) - 1));
    const i1 = Math.min(N - 2, Math.ceil(Math.max(xa, xb) + Math.max(xc, xd) + 1));
    const j0 = Math.max(1, Math.floor(Math.min(ya, yb) + Math.min(yc, yd) - 1));
    const j1 = Math.min(N - 2, Math.ceil(Math.max(ya, yb) + Math.max(yc, yd) + 1));
    const det = a * d - b * c, fnc = typeof col === "function";
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const u = (d * (i - e) - c * (j - f)) / det, v = (a * (j - f) - b * (i - e)) / det;
        if (test(u, v)) put(i, j, fnc ? col(u, v, i, j) : col);
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang) {
    const a = rx + 0.3, b = ry + 0.3, R = Math.max(a, b);
    const cs = Math.cos(ang || 0), sn = Math.sin(ang || 0);
    raster(cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / a, q = ((v - cy) * cs - (u - cx) * sn) / b;
      return p * p + q * q <= 1;
    }, col);
  }
  function segDist(u, v, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1)));
    const ex = u - x0 - dx * t, ey = v - y0 - dy * t;
    return (ex * ex + ey * ey);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const dx = x1 - x0, dy = y1 - y0;
      let t = ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const w = r0 + (r1 - r0) * t + 0.25;
      return segDist(u, v, x0, y0, x1, y1) <= w * w;
    }, col);
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function poly(p, col) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => {
      let inside = false;
      const y = v + 0.011;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && u < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (inside) return true;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], bx = p[j][0], by = p[j][1];
        if ((u < ax - 0.3 && u < bx - 0.3) || (u > ax + 0.3 && u > bx + 0.3)) continue;
        if ((v < ay - 0.3 && v < by - 0.3) || (v > ay + 0.3 && v > by + 0.3)) continue;
        if (segDist(u, v, ax, ay, bx, by) <= 0.09) return true;
      }
      return false;
    }, col);
  }
  function rect(x, y, w, h, col) {
    raster(x, y, x + w - 1, y + h - 1, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, col);
  }
  function rrect(x0, y0, x1, y1, r, col) {
    raster(x0, y0, x1, y1, (u, v) => {
      if (u < x0 - 0.3 || u > x1 + 0.3 || v < y0 - 0.3 || v > y1 + 0.3) return false;
      const dx = Math.max(x0 + r - u, 0, u - x1 + r), dy = Math.max(y0 + r - v, 0, v - y1 + r);
      return dx * dx + dy * dy <= (r + 0.3) * (r + 0.3);
    }, col);
  }
  function at(x, y) {
    return [Math.round(m[0] * x + m[2] * y + m[4]), Math.round(m[1] * x + m[3] * y + m[5])];
  }
  function dot(x, y, col) {
    const p = at(x, y);
    put(p[0], p[1], col);
  }
  function line(x0, y0, x1, y1, col) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let i = 0; i <= n; i++) {
      put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), col);
    }
  }
  function path(p, col) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, i, j, d) {
    let k = l * ramp.length;
    if (d) k += ((BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5) * d;
    k = Math.floor(k);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function lamb(u, v, cx, cy, rx, ry) {
    const x = (u - cx) / rx, y = (v - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    return 0.1 + 0.9 * Math.max(0, -0.45 * x - 0.6 * y + 0.66 * z);
  }
  function sph(cx, cy, rx, ry, ramp, d = 0.6) {
    return (u, v, i, j) => pick(ramp, lamb(u, v, cx, cy, rx, ry), i, j, d);
  }
  function cylx(x0, x1, ramp, d = 0.5) {
    return (u, v, i, j) => pick(ramp, Math.max(0, Math.cos(((u - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), i, j, d);
  }
  function part(fn, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let k = N; k < N * N - N; k++) {
      if (layer[k]) prev[k] = layer[k];
      else if (e && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) prev[k] = e;
    }
  }
  function outline() {
    layer.set(main);
    const e = rgb(K);
    for (let k = N; k < N * N - N; k++) {
      if (!layer[k] && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) main[k] = e;
    }
  }
  function star(x, y, r, col = "#ffe45c", edge = K) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? col : W;
        dot(x + k, y, c);
        dot(x, y + k, c);
      }
      if (r > 2) for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + s[0], y + s[1], col);
    }, edge);
  }
  function twinkle(f, when, x, y, col, max = 4, edge = K) {
    const t = (f - when + 48) % 48;
    if (t < 10) star(x, y, Math.min(max, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][t]), col, edge);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    m = [1, 0, 0, 1, 0, 0];
    art(f);
    outline();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_yoga_mat_16bit;
},
function(){
const sport_kettlebell_blue_16bit = (() => {
  const BLUE = ["#0f245a", "#193f92", "#2160c8", "#3887ea", "#72b8ff", "#cfeaff"];
  const GOLD = ["#a8660a", "#e39a12", "#ffc81f", "#ffe25a"];
  const LIFT = [0, 0, 0, 0, 1, 2, 3, 4, 5, 5, 5, 5, 5, 5, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0];

  function bell(f) {
    part(() => {
      raster(18, 10, 50, 37, (u, v) => {
        const ox = (u - 34) / 15.3, oy = (v - 25) / 14.3;
        const ix = (u - 34) / 9.6, iy = (v - 25) / 8.8;
        return ox * ox + oy * oy <= 1 && ix * ix + iy * iy > 1 && v <= 36;
      }, (u, v, i, j) => {
        const dx = (u - 34) / 12.4, dy = (v - 25) / 11.5;
        const rho = Math.hypot(dx, dy) || 1;
        let l = 0.66 - 0.28 * (dy + dx * 0.6) / rho - Math.abs(rho - 1) * 0.7;
        return pick(BLUE, l, i, j, 0.5);
      });
      chain([[25, 17], [29, 13], [35, 12]], 0.5, 0.5, BLUE[5]);
    });
    part(() => {
      raster(15, 25, 53, 59, (u, v) => {
        const x = (u - 34) / 17.8, y = (v - 44) / 16.8;
        return x * x + y * y <= 1 && v <= 56.5;
      }, (u, v, i, j) => {
        let l = lamb(u, v, 34, 43, 19, 19);
        if (v > 53) l -= 0.12;
        if (u > 45 && v > 46 && Math.hypot(u - 34, v - 44) > 14.5) l += 0.22;
        return pick(BLUE, l, i, j, 0.7);
      });
    });
    part(() => {
      rrect(23, 55, 45, 58, 1, BLUE[1]);
      rect(25, 55, 12, 1, BLUE[3]);
    });
    part(() => {
      ell(35, 44, 8, 8, (u, v, i, j) => pick(GOLD, 0.62 - (v - 44) * 0.04 - (u - 35) * 0.03, i, j, 0.5));
      ell(35, 44, 5.8, 5.8, "#15367f");
      const s = [];
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 2.3 : 5;
        s.push([35 + Math.cos(a) * r, 44.4 + Math.sin(a) * r]);
      }
      poly(s, "#fff6c2");
      dot(34, 43, W);
    }, "#0f245a");
    ell(24, 36, 3.6, 2.4, BLUE[4], -0.7);
    ell(23, 35, 2, 1.2, BLUE[5], -0.7);
    rect(20, 42, 1, 3, BLUE[5]);
  }

  function art(f) {
    const t = f % 24;
    const squash = t === 20 ? 1 : t === 19 || t === 21 ? 0.5 : 0;
    tf({ y: -LIFT[t], px: 34, py: 58, sx: 1 + 0.07 * squash, sy: 1 - 0.06 * squash }, () => bell(f));
  }

  function fx(f) {
    const t = f % 24;
    if (LIFT[t] >= 3 && t < 14) {
      const y = 62 - LIFT[t];
      rect(23, y, 1, 3, "#5c8fd8");
      rect(34, y + 1, 1, 3, "#5c8fd8");
      rect(45, y, 1, 3, "#5c8fd8");
    }
    if (t >= 19 && t < 23) {
      const s = t - 19;
      part(() => {
        rect(14 - s, 57 - s, 3, 2, "#eef4ff");
        rect(52 + s, 57 - s, 3, 2, "#eef4ff");
        dot(12 - s, 53 - s, "#eef4ff");
        dot(56 + s, 53 - s, "#eef4ff");
      });
    }
    twinkle(f, 10, 55, 16, "#8fe3ff", 4);
    twinkle(f, 34, 12, 22, "#ffe45c", 3);
  }

  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd";
  const TAU = Math.PI * 2;
  let cur = main;
  let m = [1, 0, 0, 1, 0, 0];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = rgb(c);
  }
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, test, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const xa = a * x0 + e, xb = a * x1 + e, xc = c * y0, xd = c * y1;
    const ya = b * x0 + f, yb = b * x1 + f, yc = d * y0, yd = d * y1;
    const i0 = Math.max(1, Math.floor(Math.min(xa, xb) + Math.min(xc, xd) - 1));
    const i1 = Math.min(N - 2, Math.ceil(Math.max(xa, xb) + Math.max(xc, xd) + 1));
    const j0 = Math.max(1, Math.floor(Math.min(ya, yb) + Math.min(yc, yd) - 1));
    const j1 = Math.min(N - 2, Math.ceil(Math.max(ya, yb) + Math.max(yc, yd) + 1));
    const det = a * d - b * c, fnc = typeof col === "function";
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const u = (d * (i - e) - c * (j - f)) / det, v = (a * (j - f) - b * (i - e)) / det;
        if (test(u, v)) put(i, j, fnc ? col(u, v, i, j) : col);
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang) {
    const a = rx + 0.3, b = ry + 0.3, R = Math.max(a, b);
    const cs = Math.cos(ang || 0), sn = Math.sin(ang || 0);
    raster(cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / a, q = ((v - cy) * cs - (u - cx) * sn) / b;
      return p * p + q * q <= 1;
    }, col);
  }
  function segDist(u, v, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1)));
    const ex = u - x0 - dx * t, ey = v - y0 - dy * t;
    return (ex * ex + ey * ey);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const dx = x1 - x0, dy = y1 - y0;
      let t = ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const w = r0 + (r1 - r0) * t + 0.25;
      return segDist(u, v, x0, y0, x1, y1) <= w * w;
    }, col);
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function poly(p, col) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => {
      let inside = false;
      const y = v + 0.011;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && u < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (inside) return true;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], bx = p[j][0], by = p[j][1];
        if ((u < ax - 0.3 && u < bx - 0.3) || (u > ax + 0.3 && u > bx + 0.3)) continue;
        if ((v < ay - 0.3 && v < by - 0.3) || (v > ay + 0.3 && v > by + 0.3)) continue;
        if (segDist(u, v, ax, ay, bx, by) <= 0.09) return true;
      }
      return false;
    }, col);
  }
  function rect(x, y, w, h, col) {
    raster(x, y, x + w - 1, y + h - 1, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, col);
  }
  function rrect(x0, y0, x1, y1, r, col) {
    raster(x0, y0, x1, y1, (u, v) => {
      if (u < x0 - 0.3 || u > x1 + 0.3 || v < y0 - 0.3 || v > y1 + 0.3) return false;
      const dx = Math.max(x0 + r - u, 0, u - x1 + r), dy = Math.max(y0 + r - v, 0, v - y1 + r);
      return dx * dx + dy * dy <= (r + 0.3) * (r + 0.3);
    }, col);
  }
  function at(x, y) {
    return [Math.round(m[0] * x + m[2] * y + m[4]), Math.round(m[1] * x + m[3] * y + m[5])];
  }
  function dot(x, y, col) {
    const p = at(x, y);
    put(p[0], p[1], col);
  }
  function line(x0, y0, x1, y1, col) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let i = 0; i <= n; i++) {
      put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), col);
    }
  }
  function path(p, col) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, i, j, d) {
    let k = l * ramp.length;
    if (d) k += ((BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5) * d;
    k = Math.floor(k);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function lamb(u, v, cx, cy, rx, ry) {
    const x = (u - cx) / rx, y = (v - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    return 0.1 + 0.9 * Math.max(0, -0.45 * x - 0.6 * y + 0.66 * z);
  }
  function sph(cx, cy, rx, ry, ramp, d = 0.6) {
    return (u, v, i, j) => pick(ramp, lamb(u, v, cx, cy, rx, ry), i, j, d);
  }
  function cylx(x0, x1, ramp, d = 0.5) {
    return (u, v, i, j) => pick(ramp, Math.max(0, Math.cos(((u - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), i, j, d);
  }
  function part(fn, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let k = N; k < N * N - N; k++) {
      if (layer[k]) prev[k] = layer[k];
      else if (e && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) prev[k] = e;
    }
  }
  function outline() {
    layer.set(main);
    const e = rgb(K);
    for (let k = N; k < N * N - N; k++) {
      if (!layer[k] && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) main[k] = e;
    }
  }
  function star(x, y, r, col = "#ffe45c", edge = K) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? col : W;
        dot(x + k, y, c);
        dot(x, y + k, c);
      }
      if (r > 2) for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + s[0], y + s[1], col);
    }, edge);
  }
  function twinkle(f, when, x, y, col, max = 4, edge = K) {
    const t = (f - when + 48) % 48;
    if (t < 10) star(x, y, Math.min(max, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][t]), col, edge);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    m = [1, 0, 0, 1, 0, 0];
    art(f);
    outline();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_kettlebell_blue_16bit;
},
function(){
const sport_archery_target_16bit = (() => {
  const RINGS = [
    [23, ["#b4bbd4", "#e6e9f4", "#ffffff"]],
    [18.4, ["#15121f", "#2a2538", "#4c4664"]],
    [13.8, ["#144a9c", "#2174d8", "#55a8f6"]],
    [9.2, ["#9c1228", "#d8283a", "#ff5c58"]],
    [4.6, ["#d28a00", "#ffc814", "#ffec6a"]]
  ];
  const WOOD = ["#5e301c", "#8a4c26", "#b97535", "#e0a558"];
  const CX = 30, CY = 36;

  function target(f) {
    part(() => {
      cap(17, 50, 10, 61, 2.4, 2, cylx(9, 20, WOOD));
      cap(43, 50, 50, 61, 2.4, 2, cylx(42, 53, WOOD));
    });
    part(() => ell(CX + 3, CY + 1, 23, 23, (u, v, i, j) => pick(WOOD, 0.62 - (v - CY) / 60, i, j, 0.5)));
    part(() => {
      for (let k = 0; k < RINGS.length; k++) {
        const r = RINGS[k][0], ramp = RINGS[k][1];
        ell(CX, CY, r, r, (u, v) => {
          const d = ((u - CX) + (v - CY)) / (r * 1.4);
          return ramp[d < -0.5 ? 2 : d > 0.5 ? 0 : 1];
        });
      }
      for (let k = 1; k < RINGS.length; k++) {
        const r = RINGS[k][0] + 0.6, edge = k === 1 ? "#8890b0" : k === 2 ? "#7a7298" : k === 3 ? "#0e3270" : "#8a1a1c";
        for (let n = 0; n < 120; n++) {
          const a = n / 120 * TAU;
          dot(CX + Math.cos(a) * r, CY + Math.sin(a) * r, edge);
        }
      }
      rect(CX - 1, CY - 1, 3, 3, "#ffe452");
    });
  }

  function arrow(f) {
    const t = f % 24;
    const amp = 0.012 + 0.09 * Math.exp(-t / 6);
    const q = [0, 1, 0, -1][f % 4] * amp;
    part(() => ell(CX - 1, CY + 1, 2.4, 1.8, "#3a1420"), null);
    tf({ r: q, px: CX, py: CY }, () => {
      tf({ x: CX, y: CY, r: -0.72 }, () => {
        part(() => {
          rect(0, -1, 29, 3, (u, v) => (v < -0.4 ? "#f4d39a" : v < 0.6 ? "#c98e4c" : "#8a5428"));
          rect(0, -1, 3, 3, "#aeb8d0");
        });
        const tip = Math.round(q * 18);
        part(() => {
          poly([[18, -1], [23, -7 + tip], [32, -7 + tip], [28, -1]], (u, v) => (v < -4 ? "#7ccaff" : "#2f8ae6"));
          poly([[18, 1], [23, 7 + tip], [32, 7 + tip], [28, 1]], (u, v) => (v > 4 ? "#1b4fae" : "#2472d4"));
          line(22, -2, 26, -6 + tip, "#c4eaff");
          line(26, -2, 29, -5 + tip, "#c4eaff");
          line(22, 2, 26, 6 + tip, "#7ab8f4");
          line(26, 2, 29, 5 + tip, "#7ab8f4");
        });
        part(() => {
          rect(27, -1, 6, 3, (u, v) => (v < 0 ? "#f4d39a" : "#a96c34"));
          rrect(32, -2, 34, 2, 1, "#e8404a");
        });
      });
    });
  }

  function art(f) {
    target(f);
    arrow(f);
  }

  function fx(f) {
    const t = f % 24;
    if (t < 6) {
      const r = 6 + t * 2;
      part(() => {
        for (const a of [2.5, 3.4, 1.7, 4.4]) {
          line(CX + Math.cos(a) * r, CY + Math.sin(a) * r, CX + Math.cos(a) * (r + 3), CY + Math.sin(a) * (r + 3), t < 3 ? "#ffffff" : "#ffe45c");
        }
      });
    }
    twinkle(f, 1, CX - 2, CY + 2, "#ffe45c", 3);
    twinkle(f, 20, 12, 15, "#8fe3ff", 3);
  }

  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd";
  const TAU = Math.PI * 2;
  let cur = main;
  let m = [1, 0, 0, 1, 0, 0];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = rgb(c);
  }
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, test, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const xa = a * x0 + e, xb = a * x1 + e, xc = c * y0, xd = c * y1;
    const ya = b * x0 + f, yb = b * x1 + f, yc = d * y0, yd = d * y1;
    const i0 = Math.max(1, Math.floor(Math.min(xa, xb) + Math.min(xc, xd) - 1));
    const i1 = Math.min(N - 2, Math.ceil(Math.max(xa, xb) + Math.max(xc, xd) + 1));
    const j0 = Math.max(1, Math.floor(Math.min(ya, yb) + Math.min(yc, yd) - 1));
    const j1 = Math.min(N - 2, Math.ceil(Math.max(ya, yb) + Math.max(yc, yd) + 1));
    const det = a * d - b * c, fnc = typeof col === "function";
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const u = (d * (i - e) - c * (j - f)) / det, v = (a * (j - f) - b * (i - e)) / det;
        if (test(u, v)) put(i, j, fnc ? col(u, v, i, j) : col);
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang) {
    const a = rx + 0.3, b = ry + 0.3, R = Math.max(a, b);
    const cs = Math.cos(ang || 0), sn = Math.sin(ang || 0);
    raster(cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / a, q = ((v - cy) * cs - (u - cx) * sn) / b;
      return p * p + q * q <= 1;
    }, col);
  }
  function segDist(u, v, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1)));
    const ex = u - x0 - dx * t, ey = v - y0 - dy * t;
    return (ex * ex + ey * ey);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const dx = x1 - x0, dy = y1 - y0;
      let t = ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const w = r0 + (r1 - r0) * t + 0.25;
      return segDist(u, v, x0, y0, x1, y1) <= w * w;
    }, col);
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function poly(p, col) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => {
      let inside = false;
      const y = v + 0.011;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && u < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (inside) return true;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], bx = p[j][0], by = p[j][1];
        if ((u < ax - 0.3 && u < bx - 0.3) || (u > ax + 0.3 && u > bx + 0.3)) continue;
        if ((v < ay - 0.3 && v < by - 0.3) || (v > ay + 0.3 && v > by + 0.3)) continue;
        if (segDist(u, v, ax, ay, bx, by) <= 0.09) return true;
      }
      return false;
    }, col);
  }
  function rect(x, y, w, h, col) {
    raster(x, y, x + w - 1, y + h - 1, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, col);
  }
  function rrect(x0, y0, x1, y1, r, col) {
    raster(x0, y0, x1, y1, (u, v) => {
      if (u < x0 - 0.3 || u > x1 + 0.3 || v < y0 - 0.3 || v > y1 + 0.3) return false;
      const dx = Math.max(x0 + r - u, 0, u - x1 + r), dy = Math.max(y0 + r - v, 0, v - y1 + r);
      return dx * dx + dy * dy <= (r + 0.3) * (r + 0.3);
    }, col);
  }
  function at(x, y) {
    return [Math.round(m[0] * x + m[2] * y + m[4]), Math.round(m[1] * x + m[3] * y + m[5])];
  }
  function dot(x, y, col) {
    const p = at(x, y);
    put(p[0], p[1], col);
  }
  function line(x0, y0, x1, y1, col) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let i = 0; i <= n; i++) {
      put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), col);
    }
  }
  function path(p, col) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, i, j, d) {
    let k = l * ramp.length;
    if (d) k += ((BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5) * d;
    k = Math.floor(k);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function lamb(u, v, cx, cy, rx, ry) {
    const x = (u - cx) / rx, y = (v - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    return 0.1 + 0.9 * Math.max(0, -0.45 * x - 0.6 * y + 0.66 * z);
  }
  function sph(cx, cy, rx, ry, ramp, d = 0.6) {
    return (u, v, i, j) => pick(ramp, lamb(u, v, cx, cy, rx, ry), i, j, d);
  }
  function cylx(x0, x1, ramp, d = 0.5) {
    return (u, v, i, j) => pick(ramp, Math.max(0, Math.cos(((u - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), i, j, d);
  }
  function part(fn, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let k = N; k < N * N - N; k++) {
      if (layer[k]) prev[k] = layer[k];
      else if (e && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) prev[k] = e;
    }
  }
  function outline() {
    layer.set(main);
    const e = rgb(K);
    for (let k = N; k < N * N - N; k++) {
      if (!layer[k] && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) main[k] = e;
    }
  }
  function star(x, y, r, col = "#ffe45c", edge = K) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? col : W;
        dot(x + k, y, c);
        dot(x, y + k, c);
      }
      if (r > 2) for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + s[0], y + s[1], col);
    }, edge);
  }
  function twinkle(f, when, x, y, col, max = 4, edge = K) {
    const t = (f - when + 48) % 48;
    if (t < 10) star(x, y, Math.min(max, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][t]), col, edge);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    m = [1, 0, 0, 1, 0, 0];
    art(f);
    outline();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_archery_target_16bit;
},
function(){
const sport_gold_trophy_cup_16bit = (() => {
  const GOLD = ["#6e3508", "#a55c0e", "#d68d16", "#f7b628", "#ffd954", "#fff4ba"];
  const BASE = ["#120c1c", "#261d3a", "#40345c", "#6c5e94"];
  const RED = ["#86102a", "#c41c34", "#ee404a", "#ff8f86"];

  function half(v) {
    const q = Math.max(0, (v - 14) / 25);
    return Math.max(4, 16.5 * Math.sqrt(Math.max(0, 1 - q * q)));
  }

  function goldAt(f, x0, x1) {
    const sweep = ((f % 24) * 4) - 14;
    return (u, v, i, j) => {
      let l = Math.max(0, Math.cos(((u - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
      l = 0.12 + l * 0.72 - (v - 24) * 0.004;
      if (Math.abs(u + v * 0.7 - sweep - 30) < 2.2) l += 0.4;
      return pick(GOLD, l, i, j, 0.5);
    };
  }

  function cup(f) {
    for (const s of [-1, 1]) {
      part(() => {
        chain([[34 + s * 14, 19], [34 + s * 21, 17], [34 + s * 24, 21], [34 + s * 22, 27], [34 + s * 17, 31], [34 + s * 11, 32]], 2.1, 2.1,
          (u, v, i, j) => pick(GOLD, (s < 0 ? 0.76 : 0.52) - (v - 24) * 0.02, i, j, 0.5));
        path([[34 + s * 15, 18], [34 + s * 21, 16], [34 + s * 24, 20]], GOLD[5]);
      });
    }
    part(() => {
      rect(31, 37, 7, 9, goldAt(f, 31, 37));
      poly([[27, 47], [29, 44], [39, 44], [41, 47]], goldAt(f, 27, 41));
    });
    part(() => ell(34, 41, 5.4, 2.4, goldAt(f, 29, 39)));
    part(() => {
      const left = [], right = [];
      for (let v = 14; v <= 38; v += 2) { left.push([34 - half(v), v]); right.unshift([34 + half(v), v]); }
      poly(left.concat(right), goldAt(f, 17, 51));
    });
    part(() => {
      ell(34, 13, 18, 4, (u, v) => (v < 13 ? GOLD[5] : u < 34 ? GOLD[4] : GOLD[3]));
      ell(34, 13, 14.6, 2.4, (u, v) => (v < 12.6 ? GOLD[0] : u < 30 ? GOLD[2] : GOLD[1]));
    });
  }

  function ribbon(f) {
    const sway = Math.round(2 * Math.sin(f / 48 * TAU * 2));
    part(() => {
      const a = [], b = [];
      for (let u = -15; u <= 15; u += 3) {
        const dip = 3 * (1 - (u / 15) * (u / 15));
        a.push([34 + u, 20 + dip]);
        b.unshift([34 + u, 24 + dip]);
      }
      poly(a.concat(b), (u) => RED[u < 24 ? 3 : u < 38 ? 2 : u < 45 ? 1 : 0]);
    });
    part(() => {
      poly([[32, 27], [28 + sway, 38], [31 + sway, 36], [33 + sway, 39], [35, 27]], RED[1]);
      poly([[34, 27], [37 + sway, 39], [39 + sway, 36], [42 + sway, 38], [37, 26]], RED[2]);
    });
    part(() => {
      poly([[34, 25], [27, 20], [24, 21], [25, 29], [28, 30]], (u, v) => (v < 24 ? RED[3] : RED[2]));
      poly([[34, 25], [41, 20], [44, 21], [43, 29], [40, 30]], (u, v) => (v < 24 ? RED[2] : RED[1]));
      line(27, 25, 31, 25, RED[0]);
      line(37, 25, 41, 25, RED[0]);
    });
    part(() => {
      rrect(32, 23, 36, 27, 1, RED[2]);
      rect(32, 23, 2, 2, RED[3]);
    });
  }

  function base() {
    part(() => {
      rect(23, 48, 23, 7, cylx(23, 45, BASE));
      rect(24, 48, 21, 1, BASE[3]);
    });
    part(() => {
      rect(18, 55, 33, 7, cylx(18, 50, BASE));
      rect(19, 55, 31, 1, BASE[3]);
    });
    part(() => {
      rrect(27, 57, 41, 60, 1, GOLD[3]);
      rect(28, 57, 13, 1, GOLD[5]);
      rect(30, 59, 9, 1, GOLD[1]);
    });
  }

  function art(f) {
    base();
    cup(f);
    ribbon(f);
  }

  function fx(f) {
    twinkle(f, 0, 22, 16, "#ffe45c", 4, "#a55c0e");
    twinkle(f, 12, 55, 9, "#ffe45c", 4);
    twinkle(f, 24, 10, 40, "#ffe45c", 4);
    twinkle(f, 36, 55, 45, "#ffe45c", 4);
    twinkle(f, 18, 45, 32, "#ffe45c", 3, null);
    twinkle(f, 42, 12, 9, "#ffd23f", 3);
  }

  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd";
  const TAU = Math.PI * 2;
  let cur = main;
  let m = [1, 0, 0, 1, 0, 0];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = rgb(c);
  }
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, test, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const xa = a * x0 + e, xb = a * x1 + e, xc = c * y0, xd = c * y1;
    const ya = b * x0 + f, yb = b * x1 + f, yc = d * y0, yd = d * y1;
    const i0 = Math.max(1, Math.floor(Math.min(xa, xb) + Math.min(xc, xd) - 1));
    const i1 = Math.min(N - 2, Math.ceil(Math.max(xa, xb) + Math.max(xc, xd) + 1));
    const j0 = Math.max(1, Math.floor(Math.min(ya, yb) + Math.min(yc, yd) - 1));
    const j1 = Math.min(N - 2, Math.ceil(Math.max(ya, yb) + Math.max(yc, yd) + 1));
    const det = a * d - b * c, fnc = typeof col === "function";
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const u = (d * (i - e) - c * (j - f)) / det, v = (a * (j - f) - b * (i - e)) / det;
        if (test(u, v)) put(i, j, fnc ? col(u, v, i, j) : col);
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang) {
    const a = rx + 0.3, b = ry + 0.3, R = Math.max(a, b);
    const cs = Math.cos(ang || 0), sn = Math.sin(ang || 0);
    raster(cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / a, q = ((v - cy) * cs - (u - cx) * sn) / b;
      return p * p + q * q <= 1;
    }, col);
  }
  function segDist(u, v, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1)));
    const ex = u - x0 - dx * t, ey = v - y0 - dy * t;
    return (ex * ex + ey * ey);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const dx = x1 - x0, dy = y1 - y0;
      let t = ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const w = r0 + (r1 - r0) * t + 0.25;
      return segDist(u, v, x0, y0, x1, y1) <= w * w;
    }, col);
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function poly(p, col) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => {
      let inside = false;
      const y = v + 0.011;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && u < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (inside) return true;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], bx = p[j][0], by = p[j][1];
        if ((u < ax - 0.3 && u < bx - 0.3) || (u > ax + 0.3 && u > bx + 0.3)) continue;
        if ((v < ay - 0.3 && v < by - 0.3) || (v > ay + 0.3 && v > by + 0.3)) continue;
        if (segDist(u, v, ax, ay, bx, by) <= 0.09) return true;
      }
      return false;
    }, col);
  }
  function rect(x, y, w, h, col) {
    raster(x, y, x + w - 1, y + h - 1, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, col);
  }
  function rrect(x0, y0, x1, y1, r, col) {
    raster(x0, y0, x1, y1, (u, v) => {
      if (u < x0 - 0.3 || u > x1 + 0.3 || v < y0 - 0.3 || v > y1 + 0.3) return false;
      const dx = Math.max(x0 + r - u, 0, u - x1 + r), dy = Math.max(y0 + r - v, 0, v - y1 + r);
      return dx * dx + dy * dy <= (r + 0.3) * (r + 0.3);
    }, col);
  }
  function at(x, y) {
    return [Math.round(m[0] * x + m[2] * y + m[4]), Math.round(m[1] * x + m[3] * y + m[5])];
  }
  function dot(x, y, col) {
    const p = at(x, y);
    put(p[0], p[1], col);
  }
  function line(x0, y0, x1, y1, col) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let i = 0; i <= n; i++) {
      put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), col);
    }
  }
  function path(p, col) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, i, j, d) {
    let k = l * ramp.length;
    if (d) k += ((BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5) * d;
    k = Math.floor(k);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function lamb(u, v, cx, cy, rx, ry) {
    const x = (u - cx) / rx, y = (v - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    return 0.1 + 0.9 * Math.max(0, -0.45 * x - 0.6 * y + 0.66 * z);
  }
  function sph(cx, cy, rx, ry, ramp, d = 0.6) {
    return (u, v, i, j) => pick(ramp, lamb(u, v, cx, cy, rx, ry), i, j, d);
  }
  function cylx(x0, x1, ramp, d = 0.5) {
    return (u, v, i, j) => pick(ramp, Math.max(0, Math.cos(((u - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), i, j, d);
  }
  function part(fn, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let k = N; k < N * N - N; k++) {
      if (layer[k]) prev[k] = layer[k];
      else if (e && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) prev[k] = e;
    }
  }
  function outline() {
    layer.set(main);
    const e = rgb(K);
    for (let k = N; k < N * N - N; k++) {
      if (!layer[k] && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) main[k] = e;
    }
  }
  function star(x, y, r, col = "#ffe45c", edge = K) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? col : W;
        dot(x + k, y, c);
        dot(x, y + k, c);
      }
      if (r > 2) for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + s[0], y + s[1], col);
    }, edge);
  }
  function twinkle(f, when, x, y, col, max = 4, edge = K) {
    const t = (f - when + 48) % 48;
    if (t < 10) star(x, y, Math.min(max, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][t]), col, edge);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    m = [1, 0, 0, 1, 0, 0];
    art(f);
    outline();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_gold_trophy_cup_16bit;
},
function(){
const toy_wooden_horse_16bit = (() => {
  const WOOD = ["#6a341a", "#96522a", "#c1793a", "#e3a456", "#f9cc80", "#ffe7b4"];
  const FAR = ["#4a2416", "#6c3a20", "#8e5228", "#ae6c34"];
  const MANE = ["#3a1a14", "#64301c", "#8c4a28", "#b86c38"];
  const RED = ["#86102a", "#c41c34", "#ee404a", "#ff8f86"];

  function grain(ramp, base, sx, sy) {
    return (u, v, i, j) => {
      let l = base - (u - sx) * 0.008 - (v - sy) * 0.028;
      if (Math.abs(Math.sin(v * 0.95 + Math.sin(u * 0.22) * 1.6)) < 0.16) l -= 0.14;
      return pick(ramp, l, i, j, 0.5);
    };
  }

  function rockerY(x) {
    const q = (x - 34) / 37;
    return 23 + 37 * Math.sqrt(1 - q * q);
  }

  function rocker(dy, ramp, shift) {
    part(() => {
      const top = [], bot = [];
      for (let k = 0; k <= 10; k++) {
        const x = 11 + k * 4.6;
        top.push([x + shift, rockerY(x) - 3 + dy]);
        bot.unshift([x + shift, rockerY(x) + 1.5 + dy]);
      }
      poly(top.concat(bot), (u, v) => {
        const d = v - dy - rockerY(u - shift);
        return ramp[d < -1.8 ? 3 : d < 0 ? 2 : 1];
      });
      ell(11 + shift, rockerY(11) - 1 + dy, 2.6, 2.6, ramp[2]);
      ell(57 + shift, rockerY(57) - 1 + dy, 2.6, 2.6, ramp[1]);
    });
  }

  function horse(f) {
    const flick = Math.round(2 * Math.sin(f / 48 * TAU * 4));
    rocker(-4, FAR, 1);
    part(() => {
      cap(26, 40, 23, 53, 3, 2.4, FAR[2]);
      cap(43, 40, 48, 53, 3, 2.4, FAR[2]);
    });
    part(() => {
      chain([[18, 33], [12, 34], [9, 39 + flick], [10, 46 + flick]], 3, 2, (u, v, i, j) => pick(MANE, 0.75 - (v - 32) * 0.035, i, j, 0.6));
      path([[15, 33], [11, 36 + flick], [11, 43 + flick]], MANE[3]);
    });
    part(() => {
      cap(21, 40, 17, 56, 3.6, 2.8, grain(WOOD, 0.62, 20, 46));
      cap(39, 40, 44, 56, 3.6, 2.8, grain(WOOD, 0.6, 41, 46));
    });
    part(() => ell(30, 38, 15, 9.5, grain(WOOD, 0.66, 30, 36)));
    part(() => poly([[35, 37], [40, 20], [49, 20], [45, 41]], grain(WOOD, 0.68, 42, 28)));
    part(() => {
      cap(46, 19, 55, 25.5, 6.4, 4.6, grain(WOOD, 0.7, 49, 20));
    });
    part(() => {
      ell(54, 26, 4.2, 3.8, grain(WOOD, 0.88, 54, 26));
      dot(56, 25, "#4a2416");
      line(51, 28, 55, 28, "#6a341a");
    }, "#6a341a");
    part(() => {
      poly([[42, 16], [42, 7], [47, 13]], WOOD[3]);
      poly([[43, 14], [43, 10], [45, 13]], "#d8705a");
    });
    part(() => {
      chain([[45, 13], [41, 16], [38, 21], [36, 27], [34, 31]], 2.6, 2.4, (u, v, i, j) => pick(MANE, 0.82 - (v - 14) * 0.03, i, j, 0.6));
      for (let k = 0; k < 4; k++) {
        const x = 41 - k * 2, y = 16 + k * 4.5;
        line(x, y, x - 4 + (flick > 0 ? 1 : 0), y + 2, MANE[2]);
        line(x, y + 1, x - 4, y + 3, MANE[1]);
      }
      chain([[45, 13], [50, 15], [51, 18]], 1.8, 1, MANE[2]);
    });
    part(() => {
      rect(48, 18, 3, 5, K);
      rect(47, 19, 5, 3, K);
      rect(48, 19, 2, 2, W);
    }, "#ffe7b4");
    part(() => {
      line(47, 16, 50, 16, "#4a2416");
    }, null);
    part(() => {
      cap(51, 21, 53, 29, 0.7, 0.7, RED[2]);
      cap(51, 28, 38, 31, 0.6, 0.6, RED[1]);
      ell(52, 24, 1.4, 1.4, "#ffd23f");
    }, "#4a1420");
    part(() => {
      poly([[22, 32], [38, 32], [39, 38], [35, 41], [25, 41], [21, 38]], (u, v) => (v < 36 ? RED[1] : RED[0]));
      path([[23, 37], [26, 39], [34, 39], [37, 37]], "#ffd23f");
    });
    part(() => {
      poly([[21, 28], [24, 27], [27, 30], [33, 30], [36, 26], [39, 27], [39, 32], [35, 35], [25, 35], [21, 32]], (u, v) =>
        (v < 29 ? RED[3] : v < 33 ? RED[2] : RED[1]));
      line(24, 34, 36, 34, "#ffd23f");
      line(26, 31, 32, 31, RED[3]);
    });
    part(() => {
      line(30, 35, 30, 43, "#4a2416");
      poly([[28, 43], [33, 43], [33, 47], [28, 47]], "#c6cee4");
      rect(30, 44, 2, 2, "#4a3a58");
    });
    rocker(0, WOOD, 0);
    part(() => {
      ell(17, 56, 1.5, 1.5, "#ffd23f");
      ell(44, 56.5, 1.5, 1.5, "#ffd23f");
    }, "#6a341a");
  }

  function art(f) {
    const s = Math.sin(f / 48 * TAU * 2);
    tf({ x: Math.round(s), r: s * 0.095, px: 34, py: 40 }, () => horse(f));
  }

  function fx(f) {
    const s = Math.sin(f / 48 * TAU * 2), c = Math.cos(f / 48 * TAU * 2);
    if (Math.abs(c) > 0.7) {
      const left = c < 0;
      part(() => {
        const x = left ? 61 : 5;
        rect(x, 36, 2, 1, "#c1793a");
        rect(x, 41, 3, 1, "#c1793a");
      }, null);
    }
    twinkle(f, 6, 11, 17, "#ffe45c", 3);
    twinkle(f, 30, 26, 15, "#ffd23f", 3);
  }

  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd";
  const TAU = Math.PI * 2;
  let cur = main;
  let m = [1, 0, 0, 1, 0, 0];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = rgb(c);
  }
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, test, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const xa = a * x0 + e, xb = a * x1 + e, xc = c * y0, xd = c * y1;
    const ya = b * x0 + f, yb = b * x1 + f, yc = d * y0, yd = d * y1;
    const i0 = Math.max(1, Math.floor(Math.min(xa, xb) + Math.min(xc, xd) - 1));
    const i1 = Math.min(N - 2, Math.ceil(Math.max(xa, xb) + Math.max(xc, xd) + 1));
    const j0 = Math.max(1, Math.floor(Math.min(ya, yb) + Math.min(yc, yd) - 1));
    const j1 = Math.min(N - 2, Math.ceil(Math.max(ya, yb) + Math.max(yc, yd) + 1));
    const det = a * d - b * c, fnc = typeof col === "function";
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const u = (d * (i - e) - c * (j - f)) / det, v = (a * (j - f) - b * (i - e)) / det;
        if (test(u, v)) put(i, j, fnc ? col(u, v, i, j) : col);
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang) {
    const a = rx + 0.3, b = ry + 0.3, R = Math.max(a, b);
    const cs = Math.cos(ang || 0), sn = Math.sin(ang || 0);
    raster(cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / a, q = ((v - cy) * cs - (u - cx) * sn) / b;
      return p * p + q * q <= 1;
    }, col);
  }
  function segDist(u, v, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1)));
    const ex = u - x0 - dx * t, ey = v - y0 - dy * t;
    return (ex * ex + ey * ey);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const dx = x1 - x0, dy = y1 - y0;
      let t = ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const w = r0 + (r1 - r0) * t + 0.25;
      return segDist(u, v, x0, y0, x1, y1) <= w * w;
    }, col);
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function poly(p, col) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => {
      let inside = false;
      const y = v + 0.011;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && u < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (inside) return true;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], bx = p[j][0], by = p[j][1];
        if ((u < ax - 0.3 && u < bx - 0.3) || (u > ax + 0.3 && u > bx + 0.3)) continue;
        if ((v < ay - 0.3 && v < by - 0.3) || (v > ay + 0.3 && v > by + 0.3)) continue;
        if (segDist(u, v, ax, ay, bx, by) <= 0.09) return true;
      }
      return false;
    }, col);
  }
  function rect(x, y, w, h, col) {
    raster(x, y, x + w - 1, y + h - 1, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, col);
  }
  function rrect(x0, y0, x1, y1, r, col) {
    raster(x0, y0, x1, y1, (u, v) => {
      if (u < x0 - 0.3 || u > x1 + 0.3 || v < y0 - 0.3 || v > y1 + 0.3) return false;
      const dx = Math.max(x0 + r - u, 0, u - x1 + r), dy = Math.max(y0 + r - v, 0, v - y1 + r);
      return dx * dx + dy * dy <= (r + 0.3) * (r + 0.3);
    }, col);
  }
  function at(x, y) {
    return [Math.round(m[0] * x + m[2] * y + m[4]), Math.round(m[1] * x + m[3] * y + m[5])];
  }
  function dot(x, y, col) {
    const p = at(x, y);
    put(p[0], p[1], col);
  }
  function line(x0, y0, x1, y1, col) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let i = 0; i <= n; i++) {
      put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), col);
    }
  }
  function path(p, col) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, i, j, d) {
    let k = l * ramp.length;
    if (d) k += ((BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5) * d;
    k = Math.floor(k);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function lamb(u, v, cx, cy, rx, ry) {
    const x = (u - cx) / rx, y = (v - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    return 0.1 + 0.9 * Math.max(0, -0.45 * x - 0.6 * y + 0.66 * z);
  }
  function sph(cx, cy, rx, ry, ramp, d = 0.6) {
    return (u, v, i, j) => pick(ramp, lamb(u, v, cx, cy, rx, ry), i, j, d);
  }
  function cylx(x0, x1, ramp, d = 0.5) {
    return (u, v, i, j) => pick(ramp, Math.max(0, Math.cos(((u - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), i, j, d);
  }
  function part(fn, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let k = N; k < N * N - N; k++) {
      if (layer[k]) prev[k] = layer[k];
      else if (e && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) prev[k] = e;
    }
  }
  function outline() {
    layer.set(main);
    const e = rgb(K);
    for (let k = N; k < N * N - N; k++) {
      if (!layer[k] && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) main[k] = e;
    }
  }
  function star(x, y, r, col = "#ffe45c", edge = K) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? col : W;
        dot(x + k, y, c);
        dot(x, y + k, c);
      }
      if (r > 2) for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + s[0], y + s[1], col);
    }, edge);
  }
  function twinkle(f, when, x, y, col, max = 4, edge = K) {
    const t = (f - when + 48) % 48;
    if (t < 10) star(x, y, Math.min(max, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][t]), col, edge);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    m = [1, 0, 0, 1, 0, 0];
    art(f);
    outline();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_wooden_horse_16bit;
},
function(){
const toy_plush_cat_calico_16bit = (() => {
  const WHITE = ["#a895b4", "#cfc0d6", "#efe6ee", "#fdf9fb", "#ffffff"];
  const RUST = ["#8c3c12", "#bd601a", "#e4872a", "#ffac48", "#ffce80"];
  const INK = ["#1c1424", "#2e2439", "#463955", "#665878", "#857698"];
  const RED = ["#86102a", "#c41c34", "#ee404a", "#ff8f86"];

  function fur(cx, cy, rx, ry, patches) {
    return (u, v, i, j) => {
      let ramp = WHITE;
      const wob = Math.sin(u * 1.3) * 0.08 + Math.sin(v * 1.7) * 0.08;
      for (const p of patches) {
        const a = (u - p[0]) / p[2], b = (v - p[1]) / p[3];
        if (a * a + b * b + wob <= 1) ramp = p[4];
      }
      return pick(ramp, lamb(u, v, cx, cy, rx + 1.5, ry + 1.5) + 0.08, i, j, 0.7);
    };
  }

  function tail(f) {
    const s = Math.sin(f / 48 * TAU * 2);
    const pts = [[43, 54], [51, 55], [56 + s, 50], [56 + 2 * s, 43], [53 + 4 * s, 38]];
    part(() => {
      chain(pts, 4, 3, (u, v, i, j) => {
        const ramp = v < 42 ? INK : v < 49 ? RUST : WHITE;
        return pick(ramp, 0.68 - (u - 54) * 0.05 - (v - 46) * 0.008, i, j, 0.6);
      });
    });
  }

  function body(f) {
    part(() => ell(32, 48, 14, 11.5, fur(32, 47, 14, 12, [[21, 45, 8, 8, RUST], [44, 52, 7, 7, INK]])));
    part(() => {
      ell(19, 56, 6, 4.4, fur(19, 55, 6, 5, [[15, 55, 4, 5, RUST]]));
      ell(46, 56, 6, 4.4, fur(46, 55, 6, 5, []));
    });
    part(() => {
      for (const x of [18, 46]) {
        ell(x, 57, 2.4, 1.6, "#ff9fb4");
        dot(x - 3, 55, "#ff9fb4");
        dot(x, 54, "#ff9fb4");
        dot(x + 3, 55, "#ff9fb4");
      }
    }, null);
    part(() => cap(27, 45, 27, 57, 3.6, 4, fur(27, 52, 5, 9, [])));
    part(() => cap(37, 45, 37, 57, 3.6, 4, fur(37, 52, 5, 9, [])));
    for (const x of [27, 37]) {
      line(x - 1, 58, x - 1, 60, "#a895b4");
      line(x + 2, 58, x + 2, 60, "#a895b4");
    }
  }

  function head(f) {
    const patches = [[20, 14, 13, 12, RUST], [47, 16, 11, 11, INK]];
    const skin = fur(32, 24, 18, 15, patches);
    part(() => {
      poly([[15, 21], [14, 6], [27, 12]], (u, v, i, j) => pick(RUST, 0.72 - (u - 16) * 0.02, i, j, 0.5));
      poly([[49, 21], [50, 6], [37, 12]], (u, v, i, j) => pick(INK, 0.66 - (u - 42) * 0.02, i, j, 0.5));
      poly([[18, 17], [17, 9], [24, 13]], "#ff9fb4");
      poly([[46, 17], [47, 9], [40, 13]], "#e0768e");
    });
    part(() => ell(32, 25, 18.4, 14.6, skin));
    for (let y = 11; y <= 18; y += 3) line(32, y, 32, y + 1, "#a895b4");
    const blink = f >= 30 && f < 33;
    for (const x of [23, 40]) {
      if (blink) {
        line(x - 2, 26, x, 27, K);
        line(x, 27, x + 2, 26, K);
      } else {
        ell(x, 25.5, 2.8, 3.4, K);
        rect(x - 1, 23, 2, 2, W);
        dot(x + 1, 27, "#b9d8ff");
      }
    }
    ell(18, 31, 3, 1.6, "#ff9fb4");
    ell(46, 31, 3, 1.6, "#ff9fb4");
    poly([[30, 30], [34, 30], [32, 32]], "#e6567a");
    path([[32, 33], [31, 34], [29, 34], [28, 33]], K);
    path([[32, 33], [33, 34], [35, 34], [36, 33]], K);
    const w = Math.round(Math.sin(f / 48 * TAU * 4) * 0.8);
    line(19, 29, 13, 28 - w, "#6a567c");
    line(19, 32, 13, 34 + w, "#6a567c");
    line(45, 29, 51, 28 - w, "#6a567c");
    line(45, 32, 51, 34 + w, "#6a567c");
  }

  function ribbon(f) {
    const s = Math.round(Math.sin(f / 48 * TAU * 2 + 1));
    part(() => {
      chain([[21, 38], [26, 41], [32, 42], [38, 41], [43, 38]], 1.7, 1.7, (u) => RED[u < 27 ? 3 : u < 37 ? 2 : 1]);
    });
    part(() => {
      poly([[24, 40], [18 + s, 38], [18 + s, 46]], RED[2]);
      poly([[24, 41], [30, 38], [30, 46]], RED[1]);
      ell(24, 42, 2.2, 2.2, RED[2]);
      line(19 + s, 39, 22, 41, RED[3]);
      poly([[23, 43], [20 + s, 49], [24 + s, 48]], RED[1]);
    });
    part(() => {
      ell(35 + s, 45, 2.8, 2.8, sph(35 + s, 45, 3, 3, ["#a86a08", "#e8a414", "#ffd23f", "#fff2a0"]));
      line(35 + s, 46, 35 + s, 47, "#6a3c08");
    });
  }

  function art(f) {
    tail(f);
    body(f);
    const tilt = Math.sin(f / 48 * TAU) * 0.1;
    tf({ r: tilt, px: 32, py: 38 }, () => head(f));
    ribbon(f);
  }

  function fx(f) {
    twinkle(f, 12, 57, 14, "#ffe45c", 3);
    twinkle(f, 36, 9, 45, "#ff9fb4", 3);
  }

  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd";
  const TAU = Math.PI * 2;
  let cur = main;
  let m = [1, 0, 0, 1, 0, 0];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = rgb(c);
  }
  function tf(o, fn) {
    const p = m, r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0;
    const a = Math.cos(r) * sx, b = Math.sin(r) * sx, c = -Math.sin(r) * sy, d = Math.cos(r) * sy;
    const e = px + (o.x || 0) - a * px - c * py, f = py + (o.y || 0) - b * px - d * py;
    m = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * c + p[2] * d, p[1] * c + p[3] * d,
      p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
    fn();
    m = p;
  }
  function raster(x0, y0, x1, y1, test, col) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
    const xa = a * x0 + e, xb = a * x1 + e, xc = c * y0, xd = c * y1;
    const ya = b * x0 + f, yb = b * x1 + f, yc = d * y0, yd = d * y1;
    const i0 = Math.max(1, Math.floor(Math.min(xa, xb) + Math.min(xc, xd) - 1));
    const i1 = Math.min(N - 2, Math.ceil(Math.max(xa, xb) + Math.max(xc, xd) + 1));
    const j0 = Math.max(1, Math.floor(Math.min(ya, yb) + Math.min(yc, yd) - 1));
    const j1 = Math.min(N - 2, Math.ceil(Math.max(ya, yb) + Math.max(yc, yd) + 1));
    const det = a * d - b * c, fnc = typeof col === "function";
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const u = (d * (i - e) - c * (j - f)) / det, v = (a * (j - f) - b * (i - e)) / det;
        if (test(u, v)) put(i, j, fnc ? col(u, v, i, j) : col);
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang) {
    const a = rx + 0.3, b = ry + 0.3, R = Math.max(a, b);
    const cs = Math.cos(ang || 0), sn = Math.sin(ang || 0);
    raster(cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const p = ((u - cx) * cs + (v - cy) * sn) / a, q = ((v - cy) * cs - (u - cx) * sn) / b;
      return p * p + q * q <= 1;
    }, col);
  }
  function segDist(u, v, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1)));
    const ex = u - x0 - dx * t, ey = v - y0 - dy * t;
    return (ex * ex + ey * ey);
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const dx = x1 - x0, dy = y1 - y0;
      let t = ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const w = r0 + (r1 - r0) * t + 0.25;
      return segDist(u, v, x0, y0, x1, y1) <= w * w;
    }, col);
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function poly(p, col) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    raster(x0, y0, x1, y1, (u, v) => {
      let inside = false;
      const y = v + 0.011;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && u < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (inside) return true;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], bx = p[j][0], by = p[j][1];
        if ((u < ax - 0.3 && u < bx - 0.3) || (u > ax + 0.3 && u > bx + 0.3)) continue;
        if ((v < ay - 0.3 && v < by - 0.3) || (v > ay + 0.3 && v > by + 0.3)) continue;
        if (segDist(u, v, ax, ay, bx, by) <= 0.09) return true;
      }
      return false;
    }, col);
  }
  function rect(x, y, w, h, col) {
    raster(x, y, x + w - 1, y + h - 1, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, col);
  }
  function rrect(x0, y0, x1, y1, r, col) {
    raster(x0, y0, x1, y1, (u, v) => {
      if (u < x0 - 0.3 || u > x1 + 0.3 || v < y0 - 0.3 || v > y1 + 0.3) return false;
      const dx = Math.max(x0 + r - u, 0, u - x1 + r), dy = Math.max(y0 + r - v, 0, v - y1 + r);
      return dx * dx + dy * dy <= (r + 0.3) * (r + 0.3);
    }, col);
  }
  function at(x, y) {
    return [Math.round(m[0] * x + m[2] * y + m[4]), Math.round(m[1] * x + m[3] * y + m[5])];
  }
  function dot(x, y, col) {
    const p = at(x, y);
    put(p[0], p[1], col);
  }
  function line(x0, y0, x1, y1, col) {
    const a = at(x0, y0), b = at(x1, y1);
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let i = 0; i <= n; i++) {
      put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), col);
    }
  }
  function path(p, col) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, i, j, d) {
    let k = l * ramp.length;
    if (d) k += ((BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5) * d;
    k = Math.floor(k);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function lamb(u, v, cx, cy, rx, ry) {
    const x = (u - cx) / rx, y = (v - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    return 0.1 + 0.9 * Math.max(0, -0.45 * x - 0.6 * y + 0.66 * z);
  }
  function sph(cx, cy, rx, ry, ramp, d = 0.6) {
    return (u, v, i, j) => pick(ramp, lamb(u, v, cx, cy, rx, ry), i, j, d);
  }
  function cylx(x0, x1, ramp, d = 0.5) {
    return (u, v, i, j) => pick(ramp, Math.max(0, Math.cos(((u - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), i, j, d);
  }
  function part(fn, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let k = N; k < N * N - N; k++) {
      if (layer[k]) prev[k] = layer[k];
      else if (e && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) prev[k] = e;
    }
  }
  function outline() {
    layer.set(main);
    const e = rgb(K);
    for (let k = N; k < N * N - N; k++) {
      if (!layer[k] && (layer[k - 1] || layer[k + 1] || layer[k - N] || layer[k + N])) main[k] = e;
    }
  }
  function star(x, y, r, col = "#ffe45c", edge = K) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? col : W;
        dot(x + k, y, c);
        dot(x, y + k, c);
      }
      if (r > 2) for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + s[0], y + s[1], col);
    }, edge);
  }
  function twinkle(f, when, x, y, col, max = 4, edge = K) {
    const t = (f - when + 48) % 48;
    if (t < 10) star(x, y, Math.min(max, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][t]), col, edge);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    m = [1, 0, 0, 1, 0, 0];
    art(f);
    outline();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_plush_cat_calico_16bit;
}
]);
