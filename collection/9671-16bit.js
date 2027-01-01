window.pixelBatch("9671-16bit",[
function(){
const toy_plush_dog_brown_16bit = (() => {
  const FUR = ["#62301a", "#8c4a26", "#b56c36", "#d8934e", "#f0b974"];
  const EAR = ["#3c1a12", "#5e2c18", "#874422", "#aa6030"];
  const CREAM = ["#c99c78", "#ebc798", "#ffe4bc", "#fff5e0"];
  const BLUE = ["#16398a", "#2462cc", "#3c92f2", "#93d0ff"];

  function fuzz(cx, cy, rx, ry, ramp) {
    return (u, v, i, j) => {
      let l = lamb(u, v, cx, cy, rx + 1.5, ry + 1.5) + 0.06;
      const n = (i * 7 + j * 13) % 17;
      if (n === 0) l += 0.17;
      if (n === 8) l -= 0.17;
      return pick(ramp, l, i, j, 0.8);
    };
  }

  function puff(cx, cy, rx, ry, ramp) {
    const col = fuzz(cx, cy, rx, ry, ramp);
    ell(cx, cy, rx, ry, col);
    const n = Math.round((rx + ry) * 0.7);
    for (let k = 0; k < n; k++) {
      const a = k / n * TAU;
      ell(cx + Math.cos(a) * (rx - 0.6), cy + Math.sin(a) * (ry - 0.6), 1.5, 1.5, col);
    }
  }

  function tail(f) {
    const wag = Math.sin(f / 48 * TAU * 4) * 0.34;
    tf({ r: wag, px: 44, py: 51 }, () => {
      part(() => {
        chain([[44, 51], [52, 47], [56, 40]], 3.6, 2.4, fuzz(52, 45, 9, 9, FUR));
        ell(56, 40, 2.6, 2.8, CREAM[2]);
        dot(55, 39, CREAM[3]);
      });
    });
  }

  function body() {
    part(() => puff(33, 48, 13, 11, FUR));
    part(() => ell(33, 49, 7, 8, fuzz(32, 47, 8, 9, CREAM)));
    part(() => {
      puff(20, 56, 6, 4.4, FUR);
      puff(47, 56, 6, 4.4, FUR);
    });
    part(() => {
      for (const x of [19, 48]) {
        ell(x, 57, 2.6, 1.8, CREAM[1]);
        dot(x - 3, 54, CREAM[1]);
        dot(x, 53, CREAM[1]);
        dot(x + 3, 54, CREAM[1]);
      }
    }, null);
    part(() => cap(28, 47, 27, 57, 3.4, 4, fuzz(27, 52, 5, 9, FUR)));
    part(() => cap(38, 47, 39, 57, 3.4, 4, fuzz(39, 52, 5, 9, FUR)));
    for (const x of [27, 39]) {
      line(x - 1, 58, x - 1, 60, "#62301a");
      line(x + 2, 58, x + 2, 60, "#62301a");
    }
  }

  function ear(f, side) {
    const swing = Math.sin(f / 48 * TAU * 4 + 1) * 0.16;
    const x = 33 + side * 13;
    tf({ r: side * swing, px: x, py: 16 }, () => {
      part(() => {
        const col = (u, v, i, j) => {
          let l = 0.72 - (v - 16) * 0.024 - (u - x) * 0.025;
          if ((i * 5 + j * 11) % 13 === 0) l += 0.18;
          return pick(EAR, l, i, j, 0.7);
        };
        chain([[x, 16], [x + side * 5, 22], [x + side * 6, 31]], 4.4, 5.4, col);
      });
    });
  }

  function head(f) {
    part(() => {
      puff(33, 24, 16, 14, FUR);
      line(31, 10, 29, 8, FUR[3]);
      line(33, 10, 33, 7, FUR[3]);
      line(35, 10, 37, 8, FUR[3]);
    });
    part(() => poly([[32, 11], [34, 11], [35, 19], [38, 28], [28, 28], [31, 19]], fuzz(33, 20, 8, 12, CREAM)), null);
    ear(f, -1);
    ear(f, 1);
    part(() => puff(33, 30, 9, 6, CREAM), "#874422");
    const blink = f >= 20 && f < 23;
    for (const x of [26, 40]) {
      if (blink) {
        line(x - 2, 23, x + 2, 23, K);
        dot(x - 2, 22, K);
        dot(x + 2, 22, K);
      } else {
        ell(x, 22.5, 2.6, 3.1, K);
        rect(x - 1, 20, 2, 2, W);
        dot(x + 1, 24, "#d8a878");
      }
      line(x - 1, 17, x + 1, 17, FUR[4]);
    }
    part(() => {
      ell(33, 27.5, 3.8, 2.5, "#2a1622");
      rect(31, 26, 2, 1, "#c8b4cc");
    }, null);
    line(33, 30, 33, 32, "#62301a");
    path([[29, 32], [30, 33], [32, 33], [33, 32], [34, 33], [36, 33], [37, 32]], "#4a2016");
    const tongue = f % 24 < 12 ? 1 : 0;
    part(() => {
      rrect(31, 34, 35, 35 + tongue, 2, "#ff7088");
      dot(32, 34, "#ffb0bc");
    }, "#8c2440");
    ell(21, 28, 2.6, 1.5, "#f28a78");
    ell(45, 28, 2.6, 1.5, "#f28a78");
  }

  function collar(f) {
    part(() => {
      chain([[23, 37], [28, 40], [33, 40.5], [38, 40], [43, 37]], 1.9, 1.9, (u, v) => BLUE[v < 39.4 ? 3 : u < 36 ? 2 : 1]);
    });
    const s = Math.round(Math.sin(f / 48 * TAU * 4));
    part(() => {
      ell(33 + s, 45, 3.2, 3.2, sph(33 + s, 45, 3.5, 3.5, ["#a86a08", "#e8a414", "#ffd23f", "#fff2a0"]));
      dot(33 + s, 45, "#8c5408");
      dot(33 + s, 41, "#ffd23f");
    });
  }

  function art(f) {
    tail(f);
    body();
    const bob = Math.round(Math.sin(f / 48 * TAU * 2));
    tf({ y: bob }, () => head(f));
    collar(f);
  }

  function fx(f) {
    twinkle(f, 8, 11, 12, "#ffe45c", 3);
    twinkle(f, 32, 56, 17, "#ff9fb4", 3);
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
return toy_plush_dog_brown_16bit;
},
function(){
const toy_toy_car_yellow_16bit = (() => {
  const YEL = ["#985400", "#cc7e00", "#f7ac06", "#ffd21c", "#ffec66", "#fffbc8"];
  const RED = ["#7c0e24", "#b81a30", "#e83842", "#ff7c70"];
  const CHROME = ["#565c7e", "#8e97b8", "#c6cee4", "#ffffff"];
  const TIRE = ["#100c18", "#241e32", "#3c3452", "#5a5074"];

  function wheel(cx, cy, ang) {
    part(() => {
      ell(cx, cy, 8.6, 8.6, sph(cx, cy, 9.5, 9.5, TIRE));
      ell(cx, cy, 5, 5, CHROME[1]);
      ell(cx, cy, 4, 4, sph(cx, cy, 4.5, 4.5, CHROME, 0.4));
      for (let k = 0; k < 4; k++) {
        const a = ang + k * TAU / 4;
        line(cx + Math.cos(a) * 1.5, cy + Math.sin(a) * 1.5, cx + Math.cos(a) * 3.8, cy + Math.sin(a) * 3.8, "#474c6c");
      }
      ell(cx, cy, 1, 1, "#ffd21c");
      for (let k = 0; k < 6; k++) {
        const a = ang + k * TAU / 6 + 0.3;
        dot(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, TIRE[3]);
      }
    });
  }

  function seat(x) {
    part(() => {
      rrect(x, 21, x + 6, 36, 3, (u, v) => (u < x + 2 ? RED[3] : u < x + 5 ? RED[2] : RED[1]));
      line(x + 3, 24, x + 3, 33, RED[1]);
    });
  }

  function body(f) {
    seat(18);
    seat(29);
    part(() => {
      cap(46, 31, 41, 19, 1.5, 1.5, CHROME[2]);
      cap(41, 19, 37, 19, 1.3, 1.3, CHROME[1]);
      poly([[38, 22], [42, 21], [46, 30], [38, 30]], "#a8e4ff");
      line(40, 23, 43, 29, "#ffffff");
    });
    part(() => {
      ell(38, 28, 3, 4, TIRE[2], -0.5);
      ell(38, 28, 1.2, 2.2, "#c9a27a", -0.5);
    });
    part(() => {
      poly([[8, 33], [12, 29], [17, 31], [38, 31], [46, 29], [56, 32], [61, 36], [62, 43], [58, 47], [9, 47], [6, 43], [6, 37]], (u, v, i, j) => {
        let l = 0.86 - (v - 30) * 0.042 - (u - 30) * 0.002;
        if (v >= 36 && v < 37.5) l += 0.22;
        if (v > 44) l -= 0.1;
        return pick(YEL, l, i, j, 0.45);
      });
      line(17, 32, 37, 32, YEL[5]);
      line(47, 31, 55, 33, YEL[5]);
    });
    part(() => {
      line(23, 34, 23, 45, YEL[1]);
      line(40, 33, 40, 45, YEL[1]);
      line(23, 45, 40, 45, YEL[1]);
      rect(34, 35, 4, 2, CHROME[2]);
      rect(34, 35, 3, 1, CHROME[3]);
    }, null);
    part(() => {
      ell(31, 40, 3.4, 3.4, "#ffffff");
      ell(31, 40, 2, 2, "#e83842");
      dot(30, 39, "#ff9c90");
    }, "#985400");
    part(() => {
      for (const x of [17, 50]) {
        const arc = [];
        for (let k = 0; k <= 12; k++) {
          const a = Math.PI + k / 12 * Math.PI;
          arc.push([x + Math.cos(a) * 10.6, 47 + Math.sin(a) * 10.6]);
        }
        chain(arc, 1.4, 1.4, (u) => (u < x ? YEL[3] : YEL[2]));
      }
    });
    part(() => {
      ell(58.5, 37.5, 2.8, 3, sph(58, 37, 3.2, 3.4, ["#d89c30", "#ffe48a", "#fff8d0", "#ffffff"]));
    });
    part(() => {
      rrect(5, 36, 7, 40, 1, RED[2]);
      dot(5, 37, RED[3]);
    });
    part(() => {
      rrect(58, 43, 63, 46, 1, CHROME[2]);
      rect(59, 43, 3, 1, CHROME[3]);
      rrect(5, 43, 9, 46, 1, CHROME[1]);
    });
  }

  function art(f) {
    const ang = f / 48 * TAU * 3;
    const hop = Math.round(3 * Math.abs(Math.sin(f / 24 * TAU)));
    tf({ px: 34, py: 46, sx: 0.94, sy: 0.96 }, () => {
      part(() => {
        ell(21, 46, 6.6, 6.6, TIRE[1]);
        ell(54, 46, 6.6, 6.6, TIRE[1]);
      });
      tf({ y: -hop }, () => body(f));
    });
    wheel(18, 49, ang);
    wheel(49, 49, ang + 0.4);
  }

  function fx(f) {
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 4) % 12;
      const x = 6 - Math.floor(t / 4);
      rect(x, 49 + k * 4, 4 - Math.floor(t / 6), 1, "#8a8cb0");
    }
    twinkle(f, 14, 57, 37, "#ffe45c", 2, null);
    twinkle(f, 4, 50, 17, "#ffe45c", 4);
    twinkle(f, 26, 11, 20, "#ffd23f", 3);
    twinkle(f, 38, 27, 12, "#ffd23f", 3);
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
return toy_toy_car_yellow_16bit;
},
function(){
const toy_marbles_bag_16bit = (() => {
  const BLUE = ["#0c2064", "#1842ac", "#2c6ee0", "#58a6fa", "#bfe6ff"];
  const GREEN = ["#053c28", "#0b6c3c", "#19a04e", "#46d46a", "#cdfcb4"];
  const RED = ["#5c0820", "#9a1030", "#d42442", "#fa5c5a", "#ffc8b4"];
  const YEL = ["#7a4600", "#b87400", "#eca406", "#ffd02c", "#fff6b0"];
  const AQUA = ["#08405c", "#0c7294", "#16a8c8", "#44d8ea", "#d0fcff"];

  function marble(cx, cy, r, ramp, swirl, soft, ang) {
    part(() => {
      ell(cx, cy, r, r, (u, v, i, j) => {
        const x = (u - cx) / r, y = (v - cy) / r, d = Math.hypot(x, y);
        if (d > 0.86) return x + y > 0.55 && d < 0.98 ? ramp[2] : x + y < -0.2 ? ramp[1] : ramp[0];
        const caustic = x * 0.55 + y * 0.83;
        let l = 0.34 + caustic * 0.34;
        if (caustic > 0.5 && d > 0.5) l = 0.88;
        return pick(ramp, l, i, j, 0.7);
      });
      const cs = Math.cos(ang), sn = Math.sin(ang);
      raster(cx - r, cy - r, cx + r, cy + r, (u, v) => {
        const x = (u - cx) / r, y = (v - cy) / r;
        const p = x * cs + y * sn, q = y * cs - x * sn;
        if (Math.abs(p) > 0.68 || x * x + y * y > 0.6) return false;
        const wave = 0.3 * Math.sin(p * 4.4);
        const thick = 0.17 * (1 - p * p * 1.6);
        return Math.abs(q - wave) < thick || (Math.abs(q - wave - 0.36) < thick * 0.5 && p < 0.35);
      }, (u, v) => {
        const x = (u - cx) / r, y = (v - cy) / r;
        const p = x * cs + y * sn, q = y * cs - x * sn;
        return q - 0.3 * Math.sin(p * 4.4) < 0.02 ? swirl : soft;
      });
      const hx = cx - r * 0.4, hy = cy - r * 0.45;
      ell(hx, hy, r * 0.22, r * 0.15, "#ffffff", -0.7);
      dot(hx + r * 0.3, hy - r * 0.16, "#ffffff");
      dot(cx + r * 0.42, cy + r * 0.56, ramp[4]);
      dot(cx + r * 0.55, cy + r * 0.45, ramp[4]);
    });
  }

  function art(f) {
    const q = Math.sin(f / 48 * TAU), w = Math.sin(f / 48 * TAU * 2);
    const roll = Math.round(3 * q);
    const hop = f >= 12 && f < 24 ? Math.round(3 * Math.sin((f - 12) / 12 * Math.PI)) : 0;
    marble(33, 19 - hop, 11.4, GREEN, "#fff36b", "#e0a81c", 0.9 + w * 0.45);
    marble(18, 33, 11.6, BLUE, "#ffffff", "#8fd8ff", -0.6 - w * 0.4);
    marble(47, 30, 11.6, RED, "#ffe08a", "#ff9a3c", 2.2 + q * 0.6);
    marble(29, 48, 12.6, YEL, "#e8382c", "#ff8a2a", -1.1 + w * 0.35);
    marble(50 + roll, 49, 9.6, AQUA, "#ffffff", "#2a58d8", 0.4 + q * 3 / 9.6 * 2.6);
  }

  function fx(f) {
    twinkle(f, 0, 14, 28, "#8fe3ff", 4);
    twinkle(f, 10, 29, 14, "#fff36b", 4);
    twinkle(f, 20, 51, 25, "#ffd23f", 4);
    twinkle(f, 30, 24, 43, "#ffd23f", 4);
    twinkle(f, 39, 54 + Math.round(3 * Math.sin(f / 48 * TAU)), 45, "#8fe3ff", 3);
    twinkle(f, 16, 57, 11, "#ffe45c", 3);
    twinkle(f, 34, 9, 55, "#ffe45c", 3);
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
return toy_marbles_bag_16bit;
},
function(){
const toy_windmill_stick_16bit = (() => {
  const RED = ["#800c28", "#b81834", "#e22c40", "#ff5a54", "#ff9e8c"];
  const WHT = ["#9098bc", "#c2c9e2", "#e4e9f8", "#f8faff", "#ffffff"];
  const WOOD = ["#6a361c", "#98572a", "#c6823e", "#ecb466"];
  const CX = 33, CY = 27, R = 22;

  function blade(k, ang) {
    const a = ang + k * TAU / 4;
    const ramp = k % 2 ? WHT : RED;
    const P = (d, r) => [CX + Math.cos(a + d) * r, CY + Math.sin(a + d) * r];
    const light = (u, v, i, j, base) => pick(ramp, base - ((u - CX) + (v - CY)) * 0.009, i, j, 0.5);
    part(() => {
      poly([[CX, CY], P(0, R), P(0.5, R * 0.93), P(1.02, R * 0.66), P(1.45, R * 0.24)],
        (u, v, i, j) => light(u, v, i, j, 0.6));
      poly([[CX, CY], P(0, R), P(0.22, R * 0.62), P(0.6, R * 0.34)],
        (u, v, i, j) => light(u, v, i, j, 0.3));
      const edge = [P(0.04, R - 1.4), P(0.5, R * 0.86), P(0.98, R * 0.6)];
      path(edge, ramp[4]);
    });
  }

  function stick() {
    part(() => {
      cap(33, 28, 36, 59, 2.1, 2.1, cylx(32, 38, WOOD));
      line(34, 42, 35, 56, "#ecb466");
    });
    part(() => {
      cap(32, 48, 37, 47, 1.6, 1.6, "#e22c40");
      cap(32, 51, 37, 50, 1.6, 1.6, "#f4f6ff");
    });
  }

  function art(f) {
    const ang = f / 48 * TAU * 2;
    stick();
    for (let k = 0; k < 4; k++) blade(k, ang);
    part(() => {
      ell(CX, CY, 4.2, 4.2, sph(CX, CY, 4.6, 4.6, ["#965400", "#d68a04", "#ffc014", "#ffe254", "#fff8c0"]));
      rect(CX - 1, CY - 2, 2, 2, "#fff8c0");
      dot(CX + 1, CY + 1, "#965400");
    });
  }

  function fx(f) {
    const flow = f % 16;
    const streak = (x, y, len) => {
      line(x, y, x + len, y, "#4f8fd0");
      dot(x + len + 1, y + 1, "#4f8fd0");
      dot(x + len, y + 2, "#8cc4f0");
    };
    streak(5 + Math.floor(flow / 3), 50, 7);
    streak(8 + Math.floor(((f + 8) % 16) / 3), 57, 5);
    streak(46 + Math.floor(((f + 4) % 16) / 3), 54, 8);
    twinkle(f, 6, 56, 9, "#ffe45c", 3);
    twinkle(f, 30, 9, 9, "#8fe3ff", 3);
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
return toy_windmill_stick_16bit;
},
function(){
const toy_stacking_rings_16bit = (() => {
  const WOOD = ["#6a361c", "#98572a", "#c6823e", "#ecb466", "#ffdc9c"];
  const RINGS = [
    { y: 51, w: 22, h: 9, c: ["#7e0d24", "#bf1c34", "#ea3c44", "#ff7a6c", "#ffc6b8"] },
    { y: 43.5, w: 19.5, h: 8, c: ["#963a04", "#d45e0c", "#fb8a18", "#ffb44a", "#ffe2ac"] },
    { y: 36, w: 17, h: 8, c: ["#946000", "#d69a00", "#ffc814", "#ffe452", "#fff8c0"] },
    { y: 29, w: 14.5, h: 7, c: ["#0a5030", "#128448", "#24b460", "#6ae088", "#ccffd0"] },
    { y: 22.5, w: 12, h: 7, c: ["#102876", "#1c4abc", "#2e78e8", "#68acff", "#d0e8ff"] }
  ];
  const HOP = [0, 2, 3, 4, 5, 5, 5, 5, 4, 3, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  function ring(spec, dx, dy, grow, tilt) {
    const x = 34 + dx, y = spec.y + dy, hw = spec.w + grow, hh = spec.h / 2 - (grow ? 0.6 : 0);
    tf({ r: tilt, px: x, py: y }, () => {
      part(() => {
        rrect(x - hw, y - hh, x + hw, y + hh, hh, (u, v, i, j) => {
          const a = (u - x) / hw, b = (v - y) / hh;
          let l = 0.62 - 0.34 * b - 0.18 * a - 0.34 * a * a * a * a - 0.1 * b * b;
          if (b > -0.72 && b < -0.22 && a > -0.7 && a < -0.12) l = 0.95;
          if (b > 0.7 && a > -0.3 && a < 0.6) l += 0.14;
          return pick(spec.c, l, i, j, 0.45);
        });
        dot(x + hw * 0.1, y - hh * 0.45, spec.c[4]);
      });
    });
  }

  function art(f) {
    const t = f % 24;
    part(() => {
      ell(34, 58, 26, 3.6, (u, v) => (u < 20 ? WOOD[2] : u < 46 ? WOOD[1] : WOOD[0]));
      ell(34, 55.6, 26, 3, (u, v, i, j) => pick(WOOD, 0.74 - (u - 34) * 0.008, i, j, 0.5));
      line(14, 55, 26, 54, WOOD[4]);
    });
    part(() => rect(31, 10, 7, 46, cylx(31, 37, WOOD)));
    part(() => {
      ell(34, 10, 5.2, 5, sph(34, 10, 5.6, 5.4, WOOD, 0.5));
      rect(32, 7, 2, 2, WOOD[4]);
    });
    const jolt = t >= 11 && t < 16 ? [1, -1, 1, 0, 0][t - 11] : 0;
    for (let k = 0; k < 4; k++) ring(RINGS[k], k % 2 ? jolt : -jolt, 0, k === 3 && t === 11 ? 1 : 0, 0);
    const hop = HOP[t];
    const tilt = hop ? Math.sin(t / 11 * TAU) * 0.09 : 0;
    ring(RINGS[4], 0, -hop, t === 11 || t === 12 ? 1.2 : 0, tilt);
    if (hop < 3) {
      part(() => {
        ell(34, RINGS[4].y - 3.4 - hop, 4.6, 1.2, "#102876");
        rect(32, 15, 5, RINGS[4].y - 3 - hop - 15, cylx(31, 37, WOOD));
      }, null);
    } else {
      part(() => ell(34, RINGS[4].y - 3.4 - hop, 4, 1, "#102876"), null);
      part(() => rect(32, 15, 5, RINGS[4].y - 3 - hop - 15, cylx(31, 37, WOOD)));
    }
  }

  function fx(f) {
    const t = f % 24;
    if (t >= 2 && t < 10) {
      part(() => {
        rect(19, 26, 1, 3, "#d0e8ff");
        rect(49, 26, 1, 3, "#d0e8ff");
      }, "#1c4abc");
    }
    twinkle(f, 4, 53, 14, "#ffe45c", 4);
    twinkle(f, 20, 12, 22, "#8fe3ff", 4);
    twinkle(f, 36, 57, 37, "#ffd23f", 3);
    twinkle(f, 44, 10, 43, "#ff9fb4", 3);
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
return toy_stacking_rings_16bit;
},
function(){
const toy_spring_clown_16bit = (() => {
  const RED = ["#7a0c26", "#b01a32", "#de2e40", "#ff5c54", "#ff9e8a"];
  const GOLD = ["#a86606", "#e49c0c", "#ffc81a", "#ffe456", "#fff8b8"];
  const SKIN = ["#c87c6c", "#eda68c", "#ffc9ac", "#ffe2cc", "#fff4e6"];
  const BLUE = ["#14307a", "#2154bc", "#3480ea", "#6cb4ff"];
  const HAIR = ["#963c08", "#d8660c", "#ff9420", "#ffc050"];
  const STEEL = ["#545a7c", "#8c94b4", "#c8d0e6", "#ffffff"];

  function starShape(x, y, r, col) {
    const s = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r;
      s.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    poly(s, col);
  }

  function lid(f) {
    const flap = Math.sin(f / 48 * TAU * 4) * 0.06;
    tf({ r: flap, px: 15, py: 46 }, () => {
      part(() => {
        poly([[15, 46], [23, 42], [13, 27], [5, 31]], (u, v, i, j) => pick(RED, 0.78 - (u - 6) * 0.03 - (v - 30) * 0.006, i, j, 0.5));
        path([[6, 31], [13, 28], [22, 41]], GOLD[3]);
      });
      part(() => starShape(14, 36, 4.2, GOLD[2]), "#8a3a08");
    });
  }

  function opening() {
    part(() => poly([[15, 46], [23, 41], [55, 41], [48, 46]], (u, v) => (v < 43.5 ? "#2a1020" : "#4a1a2c")));
  }

  function box() {
    part(() => {
      rect(15, 46, 34, 16, (u, v, i, j) => pick(RED, 0.74 - (u - 15) * 0.008 - (v - 46) * 0.018, i, j, 0.5));
    });
    part(() => {
      poly([[49, 46], [55, 41], [55, 56], [49, 61]], (u, v) => (v < 50 ? RED[1] : RED[0]));
    });
    part(() => {
      starShape(22.5, 54, 4.6, GOLD[2]);
      starShape(33, 53, 3.4, GOLD[3]);
      starShape(42.5, 55, 4.6, GOLD[2]);
      starShape(52, 50.5, 2.6, GOLD[1]);
    }, "#8a3a08");
    part(() => {
      rect(15, 46, 34, 2, GOLD[2]);
      rect(16, 46, 20, 1, GOLD[4]);
      rect(15, 60, 34, 2, GOLD[1]);
      line(48, 46, 48, 61, GOLD[1]);
    }, null);
    for (const x of [16, 47]) {
      for (const y of [49, 58]) dot(x, y, GOLD[3]);
    }
  }

  function spring(bx, by) {
    part(() => {
      const top = by + 1, bottom = 45, n = 6, pts = [[34, bottom]];
      for (let k = 1; k <= n; k++) {
        const t = k / n;
        const x = 34 + (bx - 34) * t * t + (k % 2 ? -6.5 : 6.5);
        pts.push([x, bottom + (top - bottom) * t]);
      }
      pts.push([bx, top - 1]);
      for (let k = 1; k < pts.length; k++) {
        const a = pts[k - 1], b = pts[k];
        cap(a[0], a[1], b[0], b[1], 1.1, 1.1, STEEL[k % 2 ? 2 : 1]);
        if (k % 2) line(a[0], a[1] - 1, b[0], b[1] - 1, STEEL[3]);
      }
    });
  }

  function clown(x, y, lean, happy) {
    tf({ r: lean, px: x, py: y + 10 }, () => {
      part(() => {
        for (const s of [-1, 1]) {
          ell(x + s * 10.5, y - 1, 4, 4, sph(x + s * 10.5, y - 1, 4.6, 4.6, HAIR));
          ell(x + s * 11.5, y + 3, 3, 3, sph(x + s * 11.5, y + 3, 3.6, 3.6, HAIR));
        }
      });
      part(() => ell(x, y, 10.4, 9.6, sph(x, y, 11.5, 10.8, SKIN, 0.5)));
      part(() => {
        poly([[x - 8, y - 8], [x + 4, y - 16], [x + 8, y - 8]], (u, v, i, j) => pick(BLUE, 0.82 - (u - x + 8) * 0.04, i, j, 0.5));
        cap(x - 7, y - 8, x + 7, y - 8, 1.1, 1.1, GOLD[2]);
        dot(x - 1, y - 11, GOLD[3]);
        dot(x + 3, y - 10, "#ffffff");
        dot(x + 3, y - 13, GOLD[3]);
      });
      part(() => ell(x + 5, y - 15.5, 2.6, 2.6, sph(x + 5, y - 15.5, 3, 3, RED)));
      for (const s of [-1, 1]) {
        const ex = x + s * 4;
        if (happy) {
          path([[ex - 2, y - 2], [ex - 1, y - 3], [ex + 1, y - 3], [ex + 2, y - 2]], K);
        } else {
          rect(ex - 1, y - 4, 3, 4, K);
          rect(ex - 1, y - 4, 1, 2, W);
        }
        line(ex, y - 6, ex + s, y - 6, BLUE[1]);
        ell(x + s * 7, y + 2, 2, 1.4, "#ff7e8c");
      }
      part(() => {
        poly([[x - 5.5, y + 3], [x + 5.5, y + 3], [x + 3, y + 7], [x, y + 8], [x - 3, y + 7]], "#8c1830");
        rect(x - 4, y + 3, 9, 2, "#ffffff");
        rect(x - 2, y + 6, 5, 1, "#ff7088");
      }, "#b42a3c");
      part(() => {
        ell(x, y + 1, 1.8, 1.6, sph(x, y + 1, 2.4, 2.2, RED, 0.3));
        dot(x - 1, y, "#ffffff");
      });
    });
  }

  function collar(x, y) {
    part(() => {
      for (let k = -3; k <= 3; k++) {
        const col = k % 2 ? GOLD[2] : BLUE[2];
        poly([[x + k * 3 - 2.5, y], [x + k * 3 + 2.5, y], [x + k * 3.6, y + 5.5 - Math.abs(k) * 0.5]], col);
      }
    });
    part(() => {
      cap(x - 8, y, x + 8, y, 1.4, 1.4, "#f4f6ff");
      ell(x, y + 2, 1.6, 1.6, RED[2]);
    });
  }

  function art(f) {
    const b = Math.round(2 * Math.sin(f / 48 * TAU * 3));
    const s = Math.sin(f / 48 * TAU * 2);
    const hx = 34 + Math.round(3 * s);
    const hy = 25 - b;
    lid(f);
    opening();
    spring(hx, hy + 11);
    box();
    clown(hx, hy, s * 0.11, b >= 2);
    tf({ r: s * 0.08, px: hx, py: hy + 10 }, () => collar(hx, hy + 10));
  }

  function fx(f) {
    twinkle(f, 2, 56, 16, "#ffe45c", 4);
    twinkle(f, 18, 10, 14, "#8fe3ff", 3);
    twinkle(f, 34, 58, 32, "#ff9fb4", 3);
    const t = f % 16;
    part(() => {
      rect(8 + (t >> 3), 19 - (t >> 2), 2, 2, "#8fe3ff");
      rect(57 - (t >> 3), 27 - (t >> 2), 2, 2, "#ffd23f");
    });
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
return toy_spring_clown_16bit;
},
function(){
const play_board_pawn_set_16bit = (() => {
  const PAWNS = [
    ["#660a22", "#a4122e", "#d82a3a", "#fa5650", "#ffb4a0"],
    ["#0c1c62", "#1838a8", "#2862de", "#4e9afc", "#bce2ff"],
    ["#7e4e00", "#bc8000", "#f4b008", "#ffd834", "#fff9ba"],
    ["#06401e", "#0b7034", "#17a44a", "#40d466", "#c6fcb8"]
  ];
  const XS = [13, 27, 41, 55];
  const HOP = [2, 6, 9, 11, 12, 12, 11, 9, 6, 2, 0, 0];

  function tube(x, c) {
    return (u, v, i, j) => pick(c, 0.8 * Math.max(0, Math.cos(((u - x) / 5.5 + 0.4) * 1.15)), i, j, 0.5);
  }

  function pawn(x, y, c, squash) {
    tf({ px: x, py: y, sx: 1 + 0.1 * squash, sy: 1 - 0.1 * squash }, () => {
      part(() => {
        ell(x, y - 3, 5.8, 2.8, tube(x, c));
        rect(x - 5, y - 6, 11, 3, tube(x, c));
        ell(x, y - 6, 5, 1.8, c[3]);
      });
      part(() => poly([[x - 2.5, y - 20], [x + 2.5, y - 20], [x + 3, y - 14], [x + 5, y - 7], [x - 5, y - 7], [x - 3, y - 14]], tube(x, c)));
      part(() => ell(x, y - 19.5, 4.8, 1.8, (u) => (u < x - 2 ? c[4] : u < x + 2 ? c[3] : c[1])));
      part(() => ell(x, y - 26, 6, 6, sph(x, y - 26, 6.6, 6.6, c, 0.5)));
      rect(x - 3, y - 29, 2, 2, "#ffffff");
      dot(x - 1, y - 30, c[4]);
      dot(x - 4, y - 27, c[4]);
      dot(x + 3, y - 23, c[3]);
      line(x - 2, y - 17, x - 3, y - 10, c[4]);
    });
  }

  function hopOf(f, k) {
    const t = (f - k * 12 + 48) % 48;
    return t < 12 ? HOP[t] : 0;
  }

  function art(f) {
    for (let k = 0; k < 4; k++) {
      const t = (f - k * 12 + 48) % 48;
      const squash = t === 10 ? 1 : t === 11 || t === 47 ? 0.6 : 0;
      pawn(XS[k], 56 - hopOf(f, k), PAWNS[k], squash);
    }
  }

  function fx(f) {
    for (let k = 0; k < 4; k++) {
      const t = (f - k * 12 + 48) % 48, x = XS[k];
      if (hopOf(f, k) >= 6) {
        part(() => ell(x, 57, 4, 1, "#8a84a8"), "#4a4468");
      }
      if (t >= 10 && t < 14) {
        const s = t - 10;
        part(() => {
          rect(x - 7 - (s >> 1), 56 - s, 2, 1, "#fff6d8");
          rect(x + 5 + (s >> 1), 56 - s, 2, 1, "#fff6d8");
        });
      }
      if (t >= 2 && t < 9) star(x + 4, 8 + (k % 2) * 3, [1, 2, 3, 3, 2, 1, 1][t - 2], PAWNS[k][3]);
    }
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
return play_board_pawn_set_16bit;
},
function(){
const play_card_spade_ace_16bit = (() => {
  const INK = ["#100b1c", "#231c3a", "#3c3260", "#5e528c", "#9a8ccc"];
  const PAPER = ["#c4cbe4", "#e2e7f5", "#f6f8fe", "#ffffff"];

  function spade(f) {
    const sweep = ((f % 24) * 4) - 8;
    const col = (u, v, i, j) => {
      let l = 0.46 - (u - 34) * 0.018 - (v - 32) * 0.016;
      if (Math.abs((u - 20) + (v - 18) - sweep) < 2.2) l = 0.92;
      return pick(INK, l, i, j, 0.6);
    };
    part(() => {
      ell(28.6, 34, 6.6, 6.6, col);
      ell(39.4, 34, 6.6, 6.6, col);
      poly([[34, 17], [37, 22], [43, 28], [45.6, 32], [34, 37], [22.4, 32], [25, 28], [31, 22]], col);
      poly([[33, 36], [35, 36], [36, 43], [40, 47], [28, 47], [32, 43]], col);
    });
    path([[24, 33], [25, 30], [30, 25], [33, 21]], "#b4a8e4");
    dot(25, 35, "#b4a8e4");
    rect(27, 30, 2, 2, "#ffffff");
  }

  function pip(x, y, flip) {
    const rows = ["..#..", ".###.", "#####", "#####", "..#..", ".###."];
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < 5; i++) {
        if (rows[flip ? rows.length - 1 - j : j][i] === "#") dot(x + i, y + j, "#231c3a");
      }
    }
  }

  function card(f) {
    part(() => rrect(19, 11, 53, 59, 4, (u) => (u > 50 ? "#7d86ac" : "#98a0c4")));
    part(() => {
      rrect(17, 9, 51, 57, 4, (u, v, i, j) => pick(PAPER, 1.02 - (u - 17) * 0.008 - (v - 9) * 0.008, i, j, 0.5));
    });
    const edge = "#aab3da";
    line(22, 12, 46, 12, edge);
    line(22, 54, 46, 54, edge);
    line(20, 23, 20, 43, edge);
    line(48, 23, 48, 43, edge);
    dot(21, 13, edge);
    dot(47, 53, edge);
    pip(20, 14, false);
    pip(44, 47, true);
    spade(f);
  }

  function art(f) {
    const s = Math.sin(f / 48 * TAU);
    const bob = Math.round(Math.sin(f / 48 * TAU * 2));
    tf({ x: Math.round(s), y: bob, r: s * 0.09, px: 34, py: 34 }, () => card(f));
  }

  function fx(f) {
    twinkle(f, 2, 43, 21, "#8f9cff", 4);
    twinkle(f, 18, 26, 44, "#8f9cff", 3);
    twinkle(f, 10, 8, 16, "#ffe45c", 3);
    twinkle(f, 30, 59, 45, "#ffe45c", 3);
    twinkle(f, 40, 59, 13, "#8fe3ff", 3);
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
return play_card_spade_ace_16bit;
},
function(){
const play_card_heart_ace_16bit = (() => {
  const RED = ["#820826", "#b80e2c", "#e8203a", "#ff4c54", "#ff8a84", "#ffd0c8"];
  const CREAM = ["#e8d2c4", "#fbeee0", "#fff8ee", "#ffffff"];
  const GOLD = "#e8aa2c";

  function heart(f, beat) {
    const col = (u, v, i, j) => {
      let l = 0.52 - (u - 34) * 0.018 - (v - 31) * 0.02;
      if (Math.hypot(u - 28, v - 28) < 5) l += 0.12;
      return pick(RED, l, i, j, 0.6);
    };
    tf({ px: 34, py: 33, sx: 1 + beat, sy: 1 + beat }, () => {
      part(() => {
        ell(28.4, 28.6, 6.8, 6.8, col);
        ell(39.6, 28.6, 6.8, 6.8, col);
        poly([[22, 31], [34, 29], [46, 31], [43, 36], [35, 46], [33, 46], [25, 36]], col);
      }, "#4a0418");
      path([[24, 30], [24, 27], [26, 25], [29, 24]], "#ffd0c8");
      rect(26, 26, 3, 2, "#ffffff");
      dot(24, 32, "#ffd0c8");
      path([[44, 33], [39, 39], [35, 43]], "#b80e2c");
    });
  }

  function pip(x, y, flip) {
    const rows = [".#.#.", "#####", "#####", ".###.", "..#.."];
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < 5; i++) {
        if (rows[flip ? rows.length - 1 - j : j][i] === "#") dot(x + i, y + j, "#d81834");
      }
    }
  }

  function card(f) {
    part(() => rrect(16, 11, 48, 57, 4, (u) => (u < 19 ? "#c49a8c" : "#a87c78")));
    part(() => {
      rrect(18, 9, 50, 55, 4, (u, v, i, j) => pick(CREAM, 1.02 - (u - 18) * 0.008 - (v - 9) * 0.008, i, j, 0.5));
    });
    line(23, 12, 45, 12, GOLD);
    line(23, 52, 45, 52, GOLD);
    line(21, 22, 21, 42, GOLD);
    line(47, 22, 47, 42, GOLD);
    dot(22, 13, GOLD);
    dot(46, 51, GOLD);
    pip(21, 14, false);
    pip(43, 45, true);
    const t = f % 24;
    heart(f, t >= 12 && t < 15 ? 0.08 : t >= 17 && t < 20 ? 0.05 : 0);
  }

  function art(f) {
    const t = f % 24;
    const h = Math.round(4 * Math.sin(t / 24 * Math.PI));
    const squash = t === 0 ? 1 : t === 1 || t === 23 ? 0.5 : 0;
    tf({ y: 2 - h }, () => {
      tf({ r: 0.11, px: 34, py: 33 }, () => {
        tf({ px: 34, py: 55, sx: 1 + 0.05 * squash, sy: 1 - 0.05 * squash }, () => card(f));
      });
    });
  }

  function fx(f) {
    twinkle(f, 4, 43, 22, "#ffe45c", 4);
    twinkle(f, 16, 8, 20, "#ff8a84", 3);
    twinkle(f, 28, 60, 34, "#ff8a84", 3);
    twinkle(f, 38, 25, 43, "#ffd23f", 3);
    const t = f % 24;
    if (t < 3) {
      part(() => {
        rect(11 - t, 59, 3, 1, "#ffd0c8");
        rect(51 + t, 59, 3, 1, "#ffd0c8");
      });
    }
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
return play_card_heart_ace_16bit;
},
function(){
const play_darts_three_16bit = (() => {
  const STEEL = ["#474e70", "#757ea2", "#aab4d2", "#dce3f6", "#ffffff"];
  const FLIGHTS = [
    ["#7c0c24", "#b41830", "#e62e3e", "#ff6258", "#ffb0a0"],
    ["#0e2268", "#1a42b0", "#2a70e6", "#52a4ff", "#c0e4ff"],
    ["#8a5400", "#c48600", "#f8b608", "#ffdc34", "#fff8b4"]
  ];

  function dart(f, k, tx, ty, c) {
    const bob = Math.round(Math.sin(f / 48 * TAU * 2 + k * 2.1));
    const sweep = (f - k * 16 + 48) % 48;
    const glint = sweep < 14 ? sweep * 3.4 : -20;
    tf({ x: tx, y: ty + bob, r: -Math.PI / 4 }, () => {
      part(() => {
        cap(0, 0, 9, 0, 0.4, 0.9, (u) => (Math.abs(u - glint) < 2 ? "#ffffff" : STEEL[2]));
        cap(8, 0, 10, 0, 1.6, 1.6, STEEL[1]);
      });
      part(() => {
        rrect(10, -2.8, 23, 2.8, 2, (u, v) => {
          if (Math.abs(u - glint) < 1.6) return "#ffffff";
          let s = v < -1.8 ? 2 : v < -0.6 ? 4 : v < 0.8 ? 3 : v < 1.8 ? 2 : 1;
          if (u > 13 && u < 21 && Math.round(u) % 3 === 0) s = Math.max(0, s - 2);
          return STEEL[s];
        });
      });
      part(() => {
        cap(24, 0, 33, 0, 1.1, 1.1, (u, v) => (v < -0.2 ? c[3] : c[1]));
        cap(23, 0, 24, 0, 1.7, 1.7, STEEL[1]);
      });
      part(() => {
        poly([[29, 0], [35, -6.5], [46, -6.5], [42, 0]], (u, v, i, j) => pick(c, 0.82 + (v + 3) * 0.03 - (u - 36) * 0.022, i, j, 0.5));
        poly([[29, 0], [42, 0], [46, 6.5], [35, 6.5]], (u, v, i, j) => pick(c, 0.46 - v * 0.02 - (u - 36) * 0.016, i, j, 0.5));
        line(35, -5, 44, -5, c[4]);
        line(36, -3, 40, -3, "#ffffff");
        line(30, 0, 43, 0, c[0]);
        line(36, 4, 41, 4, c[3]);
      });
    });
  }

  function art(f) {
    dart(f, 0, 7, 43, FLIGHTS[0]);
    dart(f, 1, 16, 50, FLIGHTS[1]);
    dart(f, 2, 25, 57, FLIGHTS[2]);
  }

  function fx(f) {
    const tips = [[7, 43], [16, 50], [25, 57]];
    for (let k = 0; k < 3; k++) {
      const t = (f - k * 16 + 48) % 48;
      const p = tips[k], bob = Math.round(Math.sin(f / 48 * TAU * 2 + k * 2.1));
      if (t < 9) star(p[0] + 1, p[1] - 1 + bob, [1, 2, 3, 3, 3, 3, 2, 1, 1][t], "#ffe45c");
    }
    twinkle(f, 22, 56, 40, "#8fe3ff", 3);
    twinkle(f, 40, 16, 14, "#ffe45c", 3);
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
return play_darts_three_16bit;
}
]);
