window.pixelBatch("9791-hi",[
function(){
const ui_close_circle_hi = (() => {
  // 赤い閉じる丸　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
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
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function ellipse(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function union(...list) {
    return shape((x, y) => { let m = 1e9; for (const s of list) m = Math.min(m, s.d(x, y)); return m; },
      Math.min(...list.map(s => s.x0)), Math.min(...list.map(s => s.y0)), Math.max(...list.map(s => s.x1)), Math.max(...list.map(s => s.y1)));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 球面の明るさ（右下には照り返し）
  function ball(cx, cy, rx, ry, k = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      return 0.2 + k + 0.7 * Math.max(0, l) + (0.55 * u + 0.7 * v > 0.6 && z < 0.55 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 赤い閉じる丸：ぽんと弾むバッジと白いバツ印
  const red = ramp("42040e 6a0a18 961224 c41e2e e82e36 fc4c44 ff7460 ffa28c ffd8cc");
  const white = ramp("b88aa0 d2aabc e8c8d2 f8e2e6 fff2f2 ffffff");
  const cache = new Map();
  function badge(k) {
    let L = cache.get(k);
    if (L) return L;
    const R = 62 * k;
    const cross = (dx, dy) => union(box(82 + dx, 82 + dy, 34 * k, 9.5 * k, 8 * k, Math.PI / 4), box(82 + dx, 82 + dy, 34 * k, 9.5 * k, 8 * k, -Math.PI / 4));
    const back = layer(b => {
      paint(b, circle(82, 82, R), red, { lum: ball(82, 82, R * 1.04, R * 1.04, -0.14) });
      paint(b, circle(82, 82, R * 0.86), red, { lum: (x, y) => 0.26 + (x - 82 + y - 82) * 0.0036 / k });
      paint(b, circle(82, 82, R * 0.82), red, { lum: (x, y) => {
        const u = (x - 82) / (R * 0.82), v = (y - 82) / (R * 0.82), q = Math.hypot(u, v);
        return 0.55 - u * 0.14 - v * 0.2 - q * q * 0.08 + (q > 0.88 && u + v > 0.5 ? 0.16 : 0) + (noise(x * 0.07, y * 0.07) - 0.5) * 0.07;
      } });
      // 艶
      paint(b, cut(ellipse(82, 82 - R * 0.36, R * 0.6, R * 0.34), ellipse(82, 82 - R * 0.24, R * 0.68, R * 0.36)), red, { lum: () => 0.86 });
      paint(b, ellipse(82 - R * 0.62, 82 + R * 0.1, 3 * k, 6 * k, 0.25), red, { lum: () => 0.86 });
      paint(b, cross(3, 4), red, { lum: () => 0.14 });
    }, "#24040c");
    const mark = layer(b => {
      paint(b, cross(0, 0), white, { base: 0.82, grad: 0.3, bevel: 5, edge: 0.42 });
    }, "#6c0c1c", 1);
    L = { back, mark };
    cache.set(k, L);
    return L;
  }
  const pop = [1, 0.94, 0.9, 0.97, 1.05, 1.09, 1.06, 1, 0.96, 0.98, 1.02, 1.02, 1];
  badge(1);

  function draw(t) {
    const k = pop[t % 24] || 1;
    const L = badge(k);
    stamp(L.back);
    stamp(L.mark);
    const g = (t % 24 - 9) / 12;
    if (g >= 0 && g <= 1) {
      shine(L.mark, 70 + g * 140, 8, 0, 0, 0.9, 0.7);
      shine(L.back, 52 + g * 140, 6, 0, 0, 0.3, 0.7);
      // 光帯の下でもバツ印は明るく保つ
      shine(L.mark, 70 + g * 140, 8, 0, 0, 0.9, 0.7);
    }
    const p = t % 24;
    if (p >= 4 && p < 11) {
      const d = 66 + (p - 4) * 1.6;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
        paint(screen, capsule(82 + c * d, 82 + s * d, 82 + c * (d + 6), 82 + s * (d + 6), 2.2), red, { line: "#3c0610", lw: 1.2, lum: () => 0.72 });
      }
    }
    twinkle(t, 14, 109, 55, 12, "#ffd23c", "#8a1420");
    twinkle(t, 34, 52, 116, 8, "#ffd23c", "#8a1420");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_close_circle_hi;
},
function(){
const ui_plus_circle_hi = (() => {
  // 緑の追加プラス　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function ellipse(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function union(...list) {
    return shape((x, y) => { let m = 1e9; for (const s of list) m = Math.min(m, s.d(x, y)); return m; },
      Math.min(...list.map(s => s.x0)), Math.min(...list.map(s => s.y0)), Math.max(...list.map(s => s.x1)), Math.max(...list.map(s => s.y1)));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 球面の明るさ（右下には照り返し）
  function ball(cx, cy, rx, ry, k = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      return 0.2 + k + 0.7 * Math.max(0, l) + (0.55 * u + 0.7 * v > 0.6 && z < 0.55 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 緑の追加プラス：ぷるんと弾むエメラルドの押しボタン
  const green = ramp("022c22 054a34 08684a 0c8a58 12ac66 22cc74 48e488 86f4a8 c8ffd4");
  const white = ramp("7cbca0 a4d8bc c8ecd8 e4faec f6fff8 ffffff");
  const lime = ramp("2c9c50 7cdc58 d8fc80 fcffd8");
  const cache = new Map();
  function button(s) {
    let L = cache.get(s);
    if (L) return L;
    const rx = 56 * (1 + s), ry = 54 * (1 - s), base = 142, cy = base - 9 - ry;
    const plus = dy => union(box(82, cy + dy, 31 * (1 + s), 10 * (1 - s), 9 * (1 - s)), box(82, cy + dy, 10 * (1 + s), 31 * (1 - s), 9));
    const body = layer(b => {
      // 側面の厚み
      const wall = union(ellipse(82, cy + 9, rx, ry), box(82, cy + 4.5, rx, 4.5));
      paint(b, wall, green, { lum: (x, y) => {
        const u = clamp((x - 82) / rx, -1, 1);
        return 0.22 - u * 0.14 + (Math.abs(u + 0.6) < 0.12 ? 0.2 : 0) + (u > 0.82 ? 0.14 : 0);
      } });
      paint(b, ellipse(82, cy, rx, ry), green, { line: "#033826", lw: 1.2, lum: ball(82, cy, rx * 1.06, ry * 1.06, 0.02) });
      paint(b, cut(ellipse(82, cy, rx - 4, ry - 4), ellipse(82, cy - 2.6, rx - 4, ry - 4)), green, { lum: () => 0.84 });
      // ゼリー状の艶
      paint(b, ellipse(82 - rx * 0.4, cy - ry * 0.58, rx * 0.26, ry * 0.13, -0.6), green, { lum: () => 0.99 });
      paint(b, circle(82 - rx * 0.7, cy - ry * 0.24, 3), green, { lum: () => 0.99 });
      paint(b, ellipse(82 + rx * 0.55, cy + ry * 0.56, 2.4, 6, 0.75), green, { lum: () => 0.8 });
      paint(b, plus(3.5), green, { lum: () => 0.14 });
    }, "#04201c");
    const mark = layer(b => {
      paint(b, plus(0), white, { base: 0.82, grad: 0.3, bevel: 5, edge: 0.44 });
    }, "#065a3c", 1);
    L = { body, mark, cy };
    cache.set(s, L);
    return L;
  }
  const jelly = [0, 0.06, 0.1, 0.06, -0.02, -0.08, -0.06, 0, 0.04, 0.04, 0, -0.02];
  button(0);

  function draw(t) {
    const p = t % 24, s = jelly[p] || 0;
    const hop = p >= 4 && p < 10 ? [3, 6, 7, 6, 4, 2][p - 4] : 0;
    const L = button(s);
    stamp(L.body, 0, -hop);
    stamp(L.mark, 0, -hop);
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    for (const i of L.mark.fill) {
      const x = i % N, y = (i / N) | 0, q = 1 - Math.hypot(x - 82, y - L.cy) / 34;
      if (q > 0.25 && glow * q > 0.25) screen[i - hop * N] = lighten(screen[i - hop * N], Math.min(1, glow * q * 1.6), 0xffd0ffff);
    }
    // 弾んだ瞬間に散る光の線
    if (p >= 4 && p < 13) {
      const d = 62 + (p - 4) * 1.1, len = p < 10 ? 8 : 4;
      for (let i = 0; i < 6; i++) {
        const a = [-2.78, -2.18, -0.96, -0.36, 0.5, 2.64][i], c = Math.cos(a), n = Math.sin(a);
        paint(screen, capsule(82 + c * d, L.cy - hop + n * d, 82 + c * (d + len), L.cy - hop + n * (d + len), 2.6, 1.4), lime, { line: "#065a34", lw: 1.3, lum: () => 0.72 });
      }
    }
    twinkle(t, 14, 117, 52, 12);
    twinkle(t, 38, 47, 108, 9);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_plus_circle_hi;
},
function(){
const ui_edit_pencil_hi = (() => {
  // 鉛筆の編集印　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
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
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function union(...list) {
    return shape((x, y) => { let m = 1e9; for (const s of list) m = Math.min(m, s.d(x, y)); return m; },
      Math.min(...list.map(s => s.x0)), Math.min(...list.map(s => s.y0)), Math.max(...list.map(s => s.x1)), Math.max(...list.map(s => s.y1)));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 鉛筆の編集印：紙の上で書く青鉛筆と下線
  const paper = ramp("8c96bc aeb8d6 ccd4ea e4e9f6 f3f6fd ffffff");
  const blue = ramp("0c1660 142a92 1c44c4 2a64e8 3c86fc 5ea8ff 8ec8ff c6e6ff");
  const wood = ramp("7c4018 a8622a cc8a46 e6ae68 f8cc8c ffe6b4");
  const silver = ramp("42486a 666e90 8e96b4 b8c0d8 dce2f0 f8faff");
  const pink = ramp("781c44 a83058 d44a70 f46c8a ff94a8 ffbcc8 ffe2e6");
  const lead = ramp("0c0a1c 221e3c 45406a 7a74a4");
  const sheet = layer(b => {
    const page = poly([[24, 24], [31, 19], [113, 19], [120, 25], [120, 124], [101, 146], [30, 146], [23, 140]]);
    paint(b, page, paper, { base: 0.8, grad: 0.3, bevel: 5, edge: 0.3, tex: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.05 });
    for (let y = 42; y <= 112; y += 14) {
      paint(b, box(y < 70 ? 56 : 68, y, y < 70 ? 22 : 34, 0.9, 0.9), paper, { lum: () => 0.34 });
    }
    paint(b, box(32, 80, 0.7, 56), pink, { lum: () => 0.8 });
    // 右下の折れ角
    paint(b, poly([[104, 148], [122, 128], [122, 148]]), silver, { lum: () => 0.34 });
    paint(b, poly([[101, 146], [103, 127], [120, 124]]), paper, { line: "#46507c", lw: 1.4, lum: (x, y) => 0.9 - (x - 101) * 0.022 - (y - 127) * 0.008 });
  }, "#1c1a40");
  // 鉛筆の座標：a は先端から軸方向、b は軸に直角
  const k = Math.SQRT1_2;
  const at = (a, b) => [47 + (a + b) * k, 114 + (-a + b) * k];
  const local = (x, y) => [(x - 47 - y + 114) * k, (x - 47 + y - 114) * k];
  const P = list => poly(list.map(q => at(q[0], q[1])));
  const facet = (x, y) => {
    const b = local(x, y)[1];
    return b < -10 ? 0.8 : b < -4.5 ? 0.66 : b < -3.4 ? 0.88 : b < 4 ? 0.48 : b < 5 ? 0.66 : b < 10 ? 0.26 : 0.34;
  };
  const curveL = (lo, hi) => (x, y) => {
    const s = clamp(local(x, y)[1] / 13, -1, 1);
    return lo + hi * Math.max(0, -s * 0.66 + Math.sqrt(1 - s * s) * 0.6) + (s > 0.82 ? 0.14 : 0);
  };
  const pencil = layer(b => {
    paint(b, P([[0, 0], [29, -13], [25, -8.5], [30, -4.5], [25, 0], [30, 4.5], [25, 8.5], [29, 13]]), wood, { lum: (x, y) => curveL(0.28, 0.68)(x, y) + (noise(local(x, y)[0] * 0.12, local(x, y)[1] * 0.9) - 0.5) * 0.18 });
    paint(b, P([[24, -13], [94, -13], [94, 13], [24, 13], [30, 8.6], [24, 4.4], [30, 0], [24, -4.4], [30, -8.6]]), blue, { lum: (x, y) => facet(x, y) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.07 });
    paint(b, P([[0, 0], [10, -4.6], [10, 4.6]]), lead, { lum: (x, y) => 0.7 - local(x, y)[1] * 0.08 });
    paint(b, P([[93, -14], [109, -14], [109, 14], [93, 14]]), silver, { line: "#24244c", lw: 1.2, lum: (x, y) => {
      const a = local(x, y)[0];
      return curveL(0.24, 0.72)(x, y) - (Math.abs(a - 98) < 1 || Math.abs(a - 104) < 1 ? 0.3 : Math.abs(a - 99.8) < 0.9 || Math.abs(a - 105.8) < 0.9 ? -0.18 : 0);
    } });
    const rubber = union(P([[109, -13], [118, -13], [118, 13], [109, 13]]), P([[117, -13], [123, -12], [127, -8], [127, 8], [123, 12], [117, 13]]));
    paint(b, rubber, pink, { line: "#3c0c2c", lw: 1.2, lum: (x, y) => curveL(0.3, 0.6)(x, y) + (local(x, y)[0] > 123 ? 0.12 : 0) });
    paint(b, P([[34, -9], [86, -9], [86, -6.8], [34, -6.8]]), blue, { lum: () => 0.99 });
  }, "#141038");
  const rule = layer(b => {
    paint(b, capsule(38, 130, 92, 130, 4.6), blue, { base: 0.5, grad: 0.3, bevel: 3, edge: 0.5 });
  }, "#141038", 1);

  function draw(t) {
    stamp(sheet);
    stamp(rule);
    const g = (t % 24) / 16;
    if (g <= 1) shine(rule, 110 + g * 90, 7, 0, 0, 0.85, 0.6);
    const writing = t < 36;
    const dx = writing ? Math.round(4 * Math.sin(t * Math.PI / 6)) : 0;
    const dy = writing ? Math.round(-1.5 - 1.5 * Math.cos(t * Math.PI / 3)) : Math.round(-3 * Math.sin((t - 36) / 12 * Math.PI));
    // 鉛筆が紙に落とす影
    for (const i of pencil.fill) {
      const j = i + (dy + 7) * N + dx + 4, v = screen[j];
      if (v && ((v >> 16) & 255) > 180 && ((v >> 8) & 255) > 160) screen[j] = lighten(v, 0.22, 0xff70405a);
    }
    stamp(pencil, dx, dy);
    if (t >= 30) shine(pencil, 90 + (t - 30) * 9, 6, dx, dy, 0.55, 0.9);
    twinkle(t, 10, 100, 130, 10);
    twinkle(t, 26, 30, 32, 8, "#6cc0ff", "#142070");
    twinkle(t, 34, 144, 58, 9);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_edit_pencil_hi;
},
function(){
const ui_trash_can_red_hi = (() => {
  // 赤い削除ゴミ箱　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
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
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function ellipse(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function union(...list) {
    return shape((x, y) => { let m = 1e9; for (const s of list) m = Math.min(m, s.d(x, y)); return m; },
      Math.min(...list.map(s => s.x0)), Math.min(...list.map(s => s.y0)), Math.max(...list.map(s => s.x1)), Math.max(...list.map(s => s.y1)));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  function both(a, b) {
    return shape((x, y) => Math.max(a.d(x, y), b.d(x, y)), Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1));
  }
  // 縁をノイズで揺らして手描きらしくする
  function rough(s, f, amp) {
    return shape((x, y) => s.d(x, y) + (noise(x * f, y * f) - 0.5) * amp, s.x0 - amp / 2, s.y0 - amp / 2, s.x1 + amp / 2, s.y1 + amp / 2);
  }
  function turn(s, cx, cy, a) {
    const c = Math.cos(a), n = Math.sin(a);
    const q = [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]].map(([x, y]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c]);
    return shape((x, y) => s.d(cx + (x - cx) * c + (y - cy) * n, cy - (x - cx) * n + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 赤い削除ゴミ箱：蓋がパカッと開いて閉じる
  const red = ramp("3c0410 620a18 8c1022 b81a2a e02a32 f8463e ff6e58 ff9c84 ffd6c8");
  const paperRamp = ramp("8c94b8 b8c0da dce2f2 f8faff ffffff");
  const dark = ramp("14020a 24060f 380a16 50101e");
  const can = layer(b => {
    // 口の内側
    paint(b, ellipse(84, 63, 43, 9), dark, { line: "#7c1020", lw: 2.4, lum: (x, y) => 0.1 + (y - 58) * 0.06 });
  }, "#24040c");
  const body = layer(b => {
    const shell = union(poly([[41, 65], [127, 65], [120, 139], [48, 139]]), box(84, 139, 36, 8, 8));
    const wall = (x, y) => {
      const hw = 43 - (y - 65) * 0.09, u = clamp((x - 84) / hw, -1, 1);
      return 0.52 - u * 0.22 + Math.sqrt(1 - u * u) * 0.1 + (Math.abs(u + 0.74) < 0.08 ? 0.24 : 0) + (u > 0.86 ? 0.14 : 0) - (y > 138 ? (y - 138) * 0.02 : 0) + (y < 75 ? -(75 - y) * 0.016 : 0);
    };
    paint(b, shell, red, { lum: wall });
    // 縦の溝
    for (const [x, x2] of [[63, 66], [84, 84], [105, 102]]) {
      paint(b, capsule(x, 82, x2, 130, 5.5, 5), red, { lum: (i, j) => 0.18 + (i - x - (x2 - x) * (j - 82) / 48) * 0.022 });
      paint(b, capsule(x + 6.5, 82, x2 + 6, 130, 1.2), red, { lum: () => 0.8 });
    }
    paint(b, box(84, 137, 36, 2, 1), red, { lum: (x) => x < 84 ? 0.3 : 0.14 });
    // 縁の帯
    paint(b, box(84, 70, 46, 6.5, 4), red, { line: "#3c0410", lw: 1.4, lum: (x, y) => {
      const u = (x - 84) / 46;
      return 0.64 - u * 0.2 - (y - 70) * 0.05 + (Math.abs(u + 0.66) < 0.09 ? 0.22 : 0);
    } });
  }, "#24040c");
  const cache = new Map();
  const hx = 36, hy = 57;
  function lid(deg) {
    let L = cache.get(deg);
    if (L) return L;
    const a = -deg * Math.PI / 180;
    const T = s => turn(s, hx, hy, a);
    L = layer(b => {
      const grip = T(cut(box(84, 36, 19, 12, 6), box(84, 40, 11, 8.5, 3)));
      paint(b, grip, red, { bevel: 4, edge: 0.5, base: 0.5, line: "#24040c", lw: 1.2 });
      paint(b, T(box(84, 48, 45, 6, 5)), red, { base: 0.66, grad: 0.3, bevel: 4, edge: 0.4, line: "#3c0410", lw: 1.2 });
      paint(b, T(box(84, 55.5, 50, 4.5, 3)), red, { base: 0.5, grad: 0.34, bevel: 3, edge: 0.5, line: "#3c0410", lw: 1.4 });
      paint(b, T(capsule(47, 46, 76, 46, 1.2)), red, { lum: () => 0.95 });
      paint(b, T(capsule(72, 27, 84, 27, 1)), red, { lum: () => 0.95 });
      paint(b, T(circle(40, 56, 1.8)), red, { lum: () => 0.1 });
    }, "#24040c");
    cache.set(deg, L);
    return L;
  }
  lid(0);
  const swing = [0, 0, 0, 0, 0, 0, 2, 6, 11, 16, 18, 16, 15, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 14, 10, 6, 2, 0, 3, 0];

  function draw(t) {
    const deg = swing[t] || 0;
    stamp(can);
    const shake = t >= 36 && t < 42 ? [1, -2, 1, -1, 1, 0][t - 36] : 0;
    stamp(body, shake, 0);
    stamp(lid(deg), shake, 0);
    // 開いた口へ紙くずが落ちる
    if (t >= 12 && t < 27) {
      const p = (t - 12) / 14;
      const x = Math.round(142 - p * 30), y = Math.round(18 + p * p * 48);
      const wad = turn(rough(box(x, y, 8, 7, 3), 0.3, 6), x, y, p * 4);
      paint(screen, both(wad, box(100, 33, 70, 30)), paperRamp, { line: "#3c3c64", lw: 1.6, base: 0.7, bevel: 5, edge: 0.5, tex: (i, j) => (i - x + j - y) % 5 === 0 ? -0.24 : 0 });
    }
    const g = (t % 24) / 18;
    if (g <= 1) {
      shine(body, 80 + g * 130, 6, shake, 0, 0.4, 0.55);
      shine(lid(deg), 40 + g * 130, 6, shake, 0, 0.45, 0.55);
    }
    twinkle(t, 10, 26, 34, 10);
    twinkle(t, 28, 137, 112, 9);
    twinkle(t, 36, 132, 36, 10);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_trash_can_red_hi;
},
function(){
const ui_bell_muted_hi = (() => {
  // 通知オフのベル　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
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
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  function turn(s, cx, cy, a) {
    const c = Math.cos(a), n = Math.sin(a);
    const q = [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]].map(([x, y]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c]);
    return shape((x, y) => s.d(cx + (x - cx) * c + (y - cy) * n, cy - (x - cx) * n + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 球面の明るさ（右下には照り返し）
  function ball(cx, cy, rx, ry, k = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      return 0.2 + k + 0.7 * Math.max(0, l) + (0.55 * u + 0.7 * v > 0.6 && z < 0.55 ? 0.13 : 0);
    };
  }
  // 軸(x0,y0)-(x1,y1)・半径 r の円柱面の明るさ
  function tube(x0, y0, x1, y1, r, k = 0) {
    const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1), z = Math.sqrt(1 - s * s);
      const side = -s * (nx * 0.55 + ny * 0.75);
      return 0.22 + k + 0.66 * Math.max(0, side + z * 0.62) + (side < -0.7 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 通知オフのベル：静かに揺れる灰色の鐘と赤い取消線
  const grey = ramp("24263c 3a3e58 545a74 707690 8e94ac aeb4c8 ccd2e0 e8ecf5 ffffff");
  const red = ramp("4a0410 7a0c18 aa1622 d8242c f83c36 ff6450 ff9678 ffccb8");
  const half = y => {
    const pts = [[34, 6], [38, 17], [46, 26], [58, 30], [78, 32], [96, 35], [108, 41], [118, 49], [124, 53]];
    for (let i = 1; i < pts.length; i++) {
      if (y <= pts[i][0]) return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * clamp((y - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]), 0, 1);
    }
    return 53;
  };
  const right = [[34, 6], [38, 17], [46, 26], [58, 30], [78, 32], [96, 35], [108, 41], [118, 49], [124, 53]].map(([y, w]) => [82 + w, y]);
  const dome = poly(right.concat(right.slice().reverse().map(([x, y]) => [164 - x, y])));
  const cache = new Map();
  function bell(deg) {
    let L = cache.get(deg);
    if (L) return L;
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), px = 82, py = 26;
    const T = q => turn(q, px, py, a);
    const back = (x, y) => [px + (x - px) * c + (y - py) * s, py - (x - px) * s + (y - py) * c];
    const metal = (x, y) => {
      const [u0, v] = back(x, y), u = clamp((u0 - 82) / half(v), -1, 1), z = Math.sqrt(1 - u * u);
      let l = 0.24 + 0.52 * Math.max(0, -u * 0.62 + z * 0.62);
      if (Math.abs(u + 0.56) < 0.09) l += 0.24;
      if (Math.abs(u + 0.36) < 0.03) l += 0.16;
      if (u > 0.84) l += 0.18;
      if (v < 50) l += (50 - v) * 0.006;
      if (Math.abs(v - 104 - u * u * -3) < 1.4) l -= 0.22;
      if (Math.abs(v - 107 - u * u * -3) < 1.2) l += 0.18;
      return l + (noise(u0 * 0.5, v * 0.06) - 0.5) * 0.07;
    };
    L = layer(b => {
      paint(b, T(circle(82, 134, 12)), grey, { lum: (x, y) => { const [u, v] = back(x, y); return ball(82, 134, 13, 13, -0.08)(u, v); }, line: "#1c1c34", lw: 1.4 });
      paint(b, T(cut(circle(82, 28, 11), circle(82, 28, 4.5))), grey, { base: 0.5, bevel: 4, edge: 0.55 });
      paint(b, T(dome), grey, { lum: metal });
      paint(b, T(box(82, 38, 11, 3.5, 2)), grey, { line: "#3a3e58", lw: 1, lum: metal });
      // 裾の縁
      paint(b, T(box(82, 126, 58, 7, 6)), grey, { line: "#2c2e48", lw: 1.4, lum: (x, y) => {
        const [u0, v] = back(x, y), u = (u0 - 82) / 58;
        return 0.6 - u * 0.24 - (v - 126) * 0.052 + (Math.abs(u + 0.6) < 0.08 ? 0.26 : 0) + (u > 0.88 ? 0.1 : 0);
      } });
    }, "#181830");
    cache.set(deg, L);
    return L;
  }
  const P = [25, 31], Q = [129, 145];
  const gap = layer(b => {
    paint(b, capsule(P[0], P[1], Q[0], Q[1], 13), red, { lum: () => 0 });
  }, "#181830", 0);
  const slash = layer(b => {
    const bar = capsule(P[0], P[1], Q[0], Q[1], 9);
    paint(b, bar, red, { lum: tube(P[0], P[1], Q[0], Q[1], 9, 0.04) });
    paint(b, capsule(P[0] + 5, P[1] - 1, Q[0] - 16, Q[1] - 22, 1.5), red, { lum: () => 0.96 });
    paint(b, capsule(Q[0] - 11, Q[1] - 17, Q[0] - 7, Q[1] - 13, 1.5), red, { lum: () => 0.8 });
  }, "#24040e");
  bell(0);

  function draw(t) {
    const deg = Math.round(Math.sin(t * Math.PI / 12) * (t < 24 ? 3 : 2)) * 2;
    const L = bell(deg);
    stamp(L);
    // 取消線のまわりにすき間を空ける
    for (const i of gap.fill) screen[i] = 0;
    for (const i of gap.fill) {
      for (const j of [i - 1, i + 1, i - N, i + N]) if (screen[j] && L.buf[j]) { screen[j] = col("#181830"); }
    }
    stamp(slash);
    const g = (t % 24) / 16;
    if (g <= 1) {
      shine(slash, 40 + g * 240, 9, 0, 0, 0.75, 1);
      sparkle(P[0] + (Q[0] - P[0]) * g, P[1] + (Q[1] - P[1]) * g, 5 + 8 * Math.sin(g * Math.PI), "#ffd23c", "#70101c");
    }
    twinkle(t, 18, 132, 36, 10, "#ff9878", "#4c0814");
    twinkle(t, 42, 30, 108, 8, "#ff9878", "#4c0814");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_bell_muted_hi;
},
function(){
const ui_cloud_save_hi = (() => {
  // クラウド保存雲　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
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
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function union(...list) {
    return shape((x, y) => { let m = 1e9; for (const s of list) m = Math.min(m, s.d(x, y)); return m; },
      Math.min(...list.map(s => s.x0)), Math.min(...list.map(s => s.y0)), Math.max(...list.map(s => s.x1)), Math.max(...list.map(s => s.y1)));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  function both(a, b) {
    return shape((x, y) => Math.max(a.d(x, y), b.d(x, y)), Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // クラウド保存：雲の中へ白い矢印がすっと昇る
  const sky = ramp("123c84 1a56a8 2474c8 3292e0 46aef2 62c6fc 8adaff b8ecff e8fbff");
  const white = ramp("7ca0d4 a8c2e8 cadcf4 e6f0fc f8fbff ffffff");
  const form = union(circle(50, 89, 32), circle(84, 64, 41), circle(119, 89, 30), box(84, 103, 61, 19, 18));
  const cloud = layer(b => {
    paint(b, form, sky, { base: 0.56, grad: 0.42, bevel: 15, edge: 0.36, tex: (x, y) => (noise(x * 0.04, y * 0.05) - 0.5) * 0.1 });
    // もくもくの段
    for (const [x, y, r, a0, a1] of [[50, 89, 25, 3.3, 4.5], [84, 64, 33, 3.6, 4.9], [119, 89, 22, 4.6, 5.7]]) {
      const arc = both(cut(circle(x, y, r), circle(x, y, r - 3)), poly([[x, y], [x + Math.cos(a0) * r * 2, y + Math.sin(a0) * r * 2], [x + Math.cos(a1) * r * 2, y + Math.sin(a1) * r * 2]]));
      paint(b, arc, sky, { lum: () => 0.9 });
    }
    paint(b, circle(36, 98, 2.2), sky, { lum: () => 0.9 });
    paint(b, capsule(50, 116, 120, 116, 1.6), sky, { lum: () => 0.62 });
  }, "#0c1c4c");
  // 矢印が見えるのは雲の内側だけ
  const inside = new Uint8Array(N * N);
  for (const i of cloud.fill) if (form.d(i % N, (i / N) | 0) < -5) inside[i] = 1;
  const arrowShape = poly([[84, 53], [112, 82], [97, 82], [97, 108], [71, 108], [71, 82], [56, 82]]);
  const arrow = layer(b => {
    paint(b, shape((x, y) => arrowShape.d(x - 3, y - 4), 56, 53, 116, 113), sky, { lum: () => 0.24 });
    paint(b, arrowShape, white, { line: "#1a56a8", lw: 1.6, base: 0.8, grad: 0.34, bevel: 5, edge: 0.4 });
  }, "#1a56a8", 0);
  const bits = ramp("2474c8 46aef2 8adaff e8fbff");
  const scratch = new Uint32Array(N * N);

  function draw(t) {
    stamp(cloud);
    const off = t < 16 ? Math.round(-2.5 * Math.sin(t / 16 * Math.PI * 2)) : t < 32 ? -Math.round((t - 16) * 4.6) : Math.round((48 - t) * 4.6);
    const o = off * N;
    for (const i of arrow.idx) {
      const j = i + o;
      if (j >= 0 && j < N * N && inside[j]) screen[j] = arrow.buf[i];
    }
    const g = (t % 24) / 18;
    if (g <= 1) shine(cloud, 40 + g * 160, 7, 0, 0, 0.35, 0.7);
    // 下から雲へ吸い込まれる粒
    for (const [x, ph, r] of [[52, 0, 4], [72, 10, 3], [98, 5, 3.6], [116, 17, 2.8], [84, 20, 2.4]]) {
      const p = ((t + ph) % 24) / 24;
      const y = Math.round(149 - p * 19);
      paint(screen, box(x, y, r, r, 1.5), bits, { line: "#10306c", lw: 1.3, lum: (i, j) => 0.7 - (i - x + j - y) * 0.07 + (p > 0.7 ? 0.24 : 0) });
    }
    twinkle(t, 4, 133, 42, 12);
    twinkle(t, 22, 30, 46, 9);
    twinkle(t, 34, 143, 132, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_cloud_save_hi;
},
function(){
const ui_link_chain_hi = (() => {
  // リンク鎖マーク　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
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
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  function both(a, b) {
    return shape((x, y) => Math.max(a.d(x, y), b.d(x, y)), Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // リンク鎖マーク：斜めに組み合う二つの青い輪
  const blue = ramp("0a145c 10248a 183cb6 225ada 327cf4 4e9eff 7ac0ff b2deff e6f6ff");
  const k = Math.SQRT1_2;
  const ring = (cx, cy, m, shade) => {
    const L = 16, R = 23, w = 8.5;
    const x0 = cx - L * k, y0 = cy + L * k, x1 = cx + L * k, y1 = cy - L * k;
    const spine = capsule(x0, y0, x1, y1, R);
    const s = shape((x, y) => Math.abs(spine.d(x, y)) - w, spine.x0 - w, spine.y0 - w, spine.x1 + w, spine.y1 + w);
    const lum = (x, y) => {
      const d = spine.d(x, y), q = clamp(d / w, -1, 1), z = Math.sqrt(1 - q * q);
      const gx = spine.d(x + 1, y) - spine.d(x - 1, y), gy = spine.d(x, y + 1) - spine.d(x, y - 1), g = Math.hypot(gx, gy) || 1;
      const lit = -(gx * 0.55 + gy * 0.75) / g * q + z * 0.62;
      let l = 0.22 + shade + 0.56 * Math.max(0, lit);
      if (lit > 1.02) l += 0.3;
      if (q > 0.6 && gx + gy > 0.6) l += 0.17;
      return l + (noise(x * 0.06, y * 0.06) - 0.5) * 0.06;
    };
    return { s, lum };
  };
  const a = ring(57, 99, blue, -0.04), c = ring(107, 65, blue, 0.04);
  const chain = layer(b => {
    const style = q => ({ line: "#080c34", lw: 2.2, lum: q.lum });
    paint(b, a.s, blue, style(a));
    paint(b, c.s, blue, style(c));
    // 下側の交点だけ左の輪を手前に重ねる
    const knot = circle(88.5, 98, 13);
    paint(b, both(shape((x, y) => a.s.d(x, y) - 2.2, a.s.x0 - 3, a.s.y0 - 3, a.s.x1 + 3, a.s.y1 + 3), knot), blue, { lum: () => 0 });
    paint(b, both(a.s, circle(88.5, 98, 16)), blue, { lum: a.lum });
    // 映り込み
    for (const [x, y] of [[57, 99], [107, 65]]) {
      const gleam = both(cut(capsule(x - 11.3, y + 11.3, x + 11.3, y - 11.3, 26), capsule(x - 11.3, y + 11.3, x + 11.3, y - 11.3, 23.6)), poly([[x - 56, y + 14], [x + 20, y - 62], [x - 56, y - 62]]));
      paint(b, gleam, blue, { lum: () => 0.99 });
    }
  }, "#080c34");

  function draw(t) {
    const p = t % 24;
    const dy = [0, 1, 2, -2, -5, -6, -5, -3, 0, 2, 1, 0][p] || 0;
    stamp(chain, 0, dy);
    const g = (t % 24 - 6) / 14;
    if (g >= 0 && g <= 1) shine(chain, 20 + g * 190, 8, 0, dy, 0.6, 0.7);
    twinkle(t, 2, 88, 98 + dy, 13);
    twinkle(t, 14, 76, 66 + dy, 13);
    twinkle(t, 26, 88, 98 + dy, 9, "#8cdcff", "#10246c");
    twinkle(t, 30, 34, 40, 11, "#8cdcff", "#10246c");
    twinkle(t, 36, 132, 124, 10, "#8cdcff", "#10246c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_link_chain_hi;
},
function(){
const ui_pin_location_hi = (() => {
  // 赤い地図ピン　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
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
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function ellipse(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function union(...list) {
    return shape((x, y) => { let m = 1e9; for (const s of list) m = Math.min(m, s.d(x, y)); return m; },
      Math.min(...list.map(s => s.x0)), Math.min(...list.map(s => s.y0)), Math.max(...list.map(s => s.x1)), Math.max(...list.map(s => s.y1)));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  function both(a, b) {
    return shape((x, y) => Math.max(a.d(x, y), b.d(x, y)), Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }
  // base の高さを固定して縦に伸び縮みさせ、hop だけ持ち上げる
  function squash(L, sy, hop, base) {
    for (let y = 2; y < N - 2; y++) {
      const s = Math.round(base - (base - y - hop) / sy);
      if (s < 0 || s >= N) continue;
      for (let x = 2; x < N - 2; x++) {
        const v = L.buf[s * N + x];
        if (v) screen[y * N + x] = v;
      }
    }
  }

  // 赤い地図ピン：ぴょこんと弾むしずく型と丸影
  const red = ramp("40040e 6a0a18 981222 c61e2a ea302e ff5040 ff7a5c ffaa8c ffdccc");
  const white = ramp("a4829c c8a8bc e4ced8 f6eaee ffffff");
  const shade = ramp("5c5478 746c92 8e88ac");
  const ringColor = ramp("b41c2c f04438 ff9480");
  const pin = layer(b => {
    const drop = union(circle(82, 58, 40), poly([[48, 78.9], [82, 135], [116, 78.9], [82, 58]]));
    paint(b, drop, red, { lum: (x, y) => {
      const hw = y < 79 ? 40 : Math.max(3, 34 * (135 - y) / 56);
      const u = clamp((x - 82) / hw, -1, 1), v = y < 58 ? (y - 58) / 40 : (y - 58) / 130;
      const z = Math.sqrt(Math.max(0, 1 - u * u * 0.94 - (y < 58 ? v * v : 0)));
      let l = 0.2 + 0.58 * Math.max(0, -u * 0.5 - v * 0.6 + z * 0.66);
      if (u > 0.8) l += 0.16;
      return l + (noise(x * 0.07, y * 0.07) - 0.5) * 0.06;
    } });
    // 中央の白い丸穴
    paint(b, circle(82, 58, 19.5), red, { lum: (x, y) => 0.3 + (x - 82 + y - 58) * 0.008 });
    paint(b, circle(82, 58, 16), white, { line: "#560814", lw: 1.4, lum: (x, y) => {
      const d = Math.hypot(x - 82, y - 58);
      return 0.86 + (x - 82 + y - 58) * 0.004 - (d > 11 && x - 82 + y - 58 < -4 ? (d - 11) * 0.11 : 0);
    } });
    paint(b, both(cut(circle(82, 58, 34), circle(85, 61, 33.4)), poly([[40, 16], [92, 16], [40, 68]])), red, { lum: () => 0.96 });
    paint(b, circle(52, 70, 2.6), red, { lum: () => 0.96 });
    paint(b, capsule(57, 89, 70, 111, 1.4, 0.8), red, { lum: () => 0.82 });
  }, "#24040e");

  function draw(t) {
    const p = t % 24;
    const air = p >= 3 && p < 19 ? Math.sin((p - 3) / 16 * Math.PI) : 0;
    const sy = p < 3 ? [0.92, 0.9, 0.96][p] : p >= 19 ? [1.01, 0.99, 0.97, 0.95, 0.93][p - 19] : 1 + 0.025 * Math.sin((p - 3) / 16 * Math.PI);
    const hop = Math.round(air * 8);
    // 丸影と着地の波紋
    const rx = 30 - air * 10;
    paint(screen, ellipse(82, 143, rx, 7 - air * 2), shade, { lum: (x, y) => Math.hypot((x - 82) / rx, (y - 143) / 7) < 0.55 ? 0.1 : 0.55 + (x - 82) * 0.004 });
    if (p < 8) {
      const w = 32 + p * 5.6;
      const wave = cut(ellipse(82, 143, w, 7 + p * 0.3), ellipse(82, 143, w - (p < 5 ? 3 : 1.6), 7 + p * 0.3 - (p < 5 ? 2.2 : 1.2)));
      paint(screen, wave, ringColor, { lum: (x) => 0.6 - (x - 82) * 0.003 });
    }
    squash(pin, sy, hop, 135);
    const g = (p - 6) / 12;
    if (g >= 0 && g <= 1) {
      const pos = 30 + g * 170;
      for (const i of pin.fill) {
        const q = Math.abs((i % N) + ((i / N) | 0) * 0.7 - pos), j = i - hop * N;
        if (q < 7 && screen[j] === pin.buf[i]) screen[j] = lighten(screen[j], q < 3 ? 0.5 : 0.25);
      }
    }
    twinkle(t, 10, 128, 30, 11);
    twinkle(t, 28, 32, 50, 9);
    twinkle(t, 40, 126, 108, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_pin_location_hi;
},
function(){
const ui_calendar_month_hi = (() => {
  // 月間カレンダー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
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
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function both(a, b) {
    return shape((x, y) => Math.max(a.d(x, y), b.d(x, y)), Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 軸(x0,y0)-(x1,y1)・半径 r の円柱面の明るさ
  function tube(x0, y0, x1, y1, r, k = 0) {
    const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1), z = Math.sqrt(1 - s * s);
      const side = -s * (nx * 0.55 + ny * 0.75);
      return 0.22 + k + 0.66 * Math.max(0, side + z * 0.62) + (side < -0.7 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 月間カレンダー：赤い上帯と二つのリング、順に光る青い日
  const red = ramp("4a0612 7a0e1c aa1826 d8262e f63e38 ff6450 ff9278 ffc8b4");
  const paper = ramp("868cb0 a8aeca c8cee2 e2e6f4 f3f5fd ffffff");
  const cell = ramp("7a80a8 9aa0c4 b6bcda ccd2ea e0e4f6");
  const pink = ramp("c4546c e47888 f8a0a8 ffc4c6 ffe0e0");
  const blue = ramp("10206c 1a38a0 2456d4 3278f4 4e9cff 80c2ff c0e4ff ffffff");
  const silver = ramp("2e3050 4c5070 747a9a a0a6c0 ccd2e4 f0f3fc");
  const cellX = c => 34 + c * 24, cellY = r => 75 + r * 18;
  const board = layer(b => {
    // 重なったページの厚み
    paint(b, box(82, 93, 63, 54, 9), paper, { lum: (x, y) => (y % 3 === 0 ? 0.16 : 0.44) });
    const page = box(82, 87, 64, 56, 9);
    paint(b, page, paper, { line: "#565c88", lw: 1, base: 0.84, grad: 0.28, bevel: 4, edge: 0.3 });
    const top = both(page, box(82, 43, 70, 19));
    paint(b, top, red, { lum: (x, y) => 0.68 - (y - 31) * 0.012 - (x - 82) * 0.0016 + (y < 34 ? 0.18 : 0) + (noise(x * 0.05, y * 0.2) - 0.5) * 0.07 });
    paint(b, box(82, 63, 64, 1.5), red, { lum: () => 0.08 });
    paint(b, box(82, 65.8, 63, 1.2), paper, { lum: () => 0.3 });
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        const x = cellX(c), y = cellY(r), m = c === 0 ? pink : cell;
        const faded = (r === 0 && c === 0) || (r === 3 && c > 2);
        paint(b, box(x, y + 1, 9, 6.5, 2), paper, { lum: () => 0.2 });
        paint(b, box(x, y, 9, 6.5, 2), faded ? paper : m, { lum: (i, j) => (faded ? 0.62 : 0.72) - (j - y) * 0.05 - (i - x) * 0.008 + (j < y - 4 ? 0.2 : 0) });
      }
    }
    for (const x of [50, 114]) {
      paint(b, circle(x, 42, 6.5), red, { lum: (i, j) => (j < 42 ? 0.04 : 0.3) });
      paint(b, circle(x, 43.6, 4), red, { lum: () => 0.1 });
    }
    // 右下のめくれ
    paint(b, poly([[126, 146], [148, 124], [148, 148]]), paper, { lum: () => 0.14 });
    paint(b, poly([[124, 143], [129, 128], [146, 123]]), paper, { line: "#46507c", lw: 1.2, lum: (x, y) => 0.95 - (x - 124) * 0.014 - (y - 123) * 0.006 });
  }, "#1c1638");
  const rings = layer(b => {
    for (const x of [50, 114]) {
      paint(b, capsule(x, 19, x, 42, 6), silver, { line: "#1c1638", lw: 1.4, lum: tube(x, 19, x, 42, 6, 0.02) });
      paint(b, capsule(x - 2.4, 21, x - 2.4, 34, 0.8), silver, { lum: () => 0.99 });
    }
  }, "#1c1638");
  const days = [[1, 0], [3, 0], [2, 1], [4, 1], [1, 2], [3, 2], [0, 3], [2, 3]];
  const marks = days.map(([c, r]) => layer(b => {
    const x = cellX(c), y = cellY(r);
    paint(b, box(x, y, 11.5, 8.5, 3), blue, { base: 0.54, grad: 0.36, bevel: 4, edge: 0.45 });
    paint(b, capsule(x - 7, y - 5, x, y - 5, 1.2), blue, { lum: () => 0.99 });
    paint(b, circle(x + 1, y + 1, 2.4), paper, { lum: () => 0.99 });
  }, "#0c1450"));

  function draw(t) {
    stamp(board);
    const i = Math.floor(t / 6), p = t % 6;
    const [c, r] = days[i];
    const lift = [-3, -4, -2, -1, 0, 0][p];
    stamp(marks[i], 0, lift);
    if (p < 3) shine(marks[i], cellX(c) + cellY(r) * 0.6 - 9 + p * 9, 6, 0, lift, 0.85);
    stamp(rings, 0, t % 24 < 3 ? [-2, -1, 1][t % 24] : 0);
    if (p < 5) sparkle(cellX(c) + 11, cellY(r) - 9 + lift, [6, 10, 11, 8, 5][p], "#ffd23c", "#5c3208");
    const g = (t % 24) / 18;
    if (g <= 1) shine(board, 20 + g * 210, 6, 0, 0, 0.25, 0.7);
    // 上帯は飾り穴の間を光が走る
    twinkle(t, 8, 82, 46, 10);
    twinkle(t, 32, 139, 30, 9);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_calendar_month_hi;
},
function(){
const ui_clock_time_hi = (() => {
  // 青い時計アイコン　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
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
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function union(...list) {
    return shape((x, y) => { let m = 1e9; for (const s of list) m = Math.min(m, s.d(x, y)); return m; },
      Math.min(...list.map(s => s.x0)), Math.min(...list.map(s => s.y0)), Math.max(...list.map(s => s.x1)), Math.max(...list.map(s => s.y1)));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  function both(a, b) {
    return shape((x, y) => Math.max(a.d(x, y), b.d(x, y)), Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 球面の明るさ（右下には照り返し）
  function ball(cx, cy, rx, ry, k = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      return 0.2 + k + 0.7 * Math.max(0, l) + (0.55 * u + 0.7 * v > 0.6 && z < 0.55 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 青い時計アイコン：長い分針が滑らかに一周する
  const blue = ramp("0a1458 102482 1838ae 2254d4 3074ee 4896fc 70b8ff a8d8ff e2f4ff");
  const face = ramp("8e98c4 aeb8da cad2ec e2e8f8 f2f5fe ffffff");
  const navy = ramp("0a0c2c 161c4c 2a3478 4c5cac");
  const gold = ramp("7a4a0a b87c10 e8b024 ffd850 fff6b8");
  const cx = 82, cy = 82;
  const dial = layer(b => {
    paint(b, circle(cx, cy, 66), blue, { lum: (x, y) => {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) || 1, s = clamp((r - 58) / 8, -1, 1), z = Math.sqrt(1 - s * s);
      const lit = -(dx * 0.55 + dy * 0.75) / r * s + z * 0.62;
      let l = 0.22 + 0.56 * Math.max(0, lit);
      if (lit > 1.03) l += 0.26;
      if (s > 0.6 && dx + dy > 30) l += 0.17;
      return l;
    } });
    paint(b, circle(cx, cy, 52.5), blue, { lum: (x, y) => (x - cx + y - cy > 0 ? 0.68 : 0.08) });
    paint(b, circle(cx, cy, 50), face, { lum: (x, y) => {
      const q = Math.hypot(x - cx, y - cy);
      return 0.92 - (x - cx + y - cy) * 0.0022 - (q > 43 && x - cx + y - cy < 0 ? (q - 43) * 0.075 : 0) + (noise(x * 0.05, y * 0.05) - 0.5) * 0.04;
    } });
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, c = Math.sin(a), s = -Math.cos(a), major = i % 3 === 0;
      paint(b, capsule(cx + c * (major ? 36 : 40), cy + s * (major ? 36 : 40), cx + c * 44, cy + s * 44, major ? 2.6 : 1.3), major ? blue : navy, { lum: () => major ? 0.3 : 0.8 });
    }
    // 枠の映り込み
    paint(b, both(cut(circle(cx, cy, 61.5), circle(cx + 2.4, cy + 2.8, 61)), poly([[10, 10], [104, 10], [10, 104]])), blue, { lum: () => 0.96 });
    paint(b, circle(39, 112, 2.2), blue, { lum: () => 0.96 });
  }, "#080c30");
  function needle(a, tail, len, w0, w1, m, line, l) {
    const c = Math.sin(a), s = -Math.cos(a);
    const q = union(capsule(cx - c * tail, cy - s * tail, cx, cy, w0 * 0.8, w0), capsule(cx, cy, cx + c * len, cy + s * len, w0, w1));
    paint(screen, q, m, { line, lw: 1.3, lum: (x, y) => l + ((x - cx) * -s + (y - cy) * c < 0 ? 0.22 : 0) });
  }

  function draw(t) {
    stamp(dial);
    const g = (t % 48) / 20;
    if (g <= 1) shine(dial, 30 + g * 210, 8, 0, 0, 0.4, 0.8);
    const a = t * Math.PI / 24;
    // 分針が通った跡の淡い扇
    for (let i = 1; i <= 7; i++) {
      const q = a - i * 0.075, x = cx + Math.sin(q) * 32, y = cy - Math.cos(q) * 32;
      paint(screen, circle(x, y, i < 4 ? 1.7 : 1.1), face, { lum: () => 0.1 + i * 0.07 });
    }
    needle(-Math.PI / 3, 7, 27, 4.2, 2.2, navy, "#c8d0ee", 0.2);
    needle(a, 11, 42, 3.2, 1.2, blue, "#0a0c2c", 0.3);
    paint(screen, circle(cx, cy, 6), gold, { line: "#3a2004", lw: 1.4, lum: ball(cx, cy, 6.6, 6.6) });
    paint(screen, circle(cx, cy, 1.8), navy, { lum: () => 0.3 });
    twinkle(t, 4, 133, 30, 11, "#7cd0ff", "#10206c");
    twinkle(t, 20, 26, 130, 10);
    twinkle(t, 36, 141, 128, 8, "#7cd0ff", "#10206c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_clock_time_hi;
}
]);
