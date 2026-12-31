window.pixelBatch("8341-hi",[
function(){
const meteorite_iron_katana_hi = (() => {
  // 星空の鍛え模様が浮かぶ隕鉄の日本刀　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上光源の球面陰影
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * 0.6 + v * 0.8 > 0.72 && z < 0.55) l += 0.16;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grad(x0, y0, x1, y1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => tone(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, 1);
  }
  // 太さが変わる丸棒（法線で陰影）
  function rod(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, r = r0 + (r1 - r0) * s + 0.3;
        const q = (ex * ex + ey * ey) / (r * r);
        if (q > 1) continue;
        const l = 0.18 + 0.82 * Math.max(0, -0.46 * ex / r - 0.56 * ey / r + 0.69 * Math.sqrt(1 - q));
        px(x, y, tone(ramp, l + (tex ? tex(x, y, s) : 0), x, y));
      }
    }
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }

  const steel = R("#07071a", "#10112e", "#1b1f48", "#2a3166", "#404a8a", "#6470ae", "#98a6d8", "#d4defa");
  const gold = R("#4a2a04", "#80500a", "#bc8414", "#e8b428", "#ffdc5c", "#fff4b0");
  const wrap = R("#100a24", "#1e1442", "#322268", "#4c3894", "#7058c0");
  const silver = R("#4a5070", "#7c84a6", "#b0b8d4", "#e0e6f6", "#ffffff");
  const G = [60, 102], T = [147, 16];
  const len = Math.hypot(T[0] - G[0], T[1] - G[1]), ux = (T[0] - G[0]) / len, uy = (T[1] - G[1]) / len, nx = -uy, ny = ux;
  // u は鍔からの距離、v は刃側が正。反りを持たせる
  const curve = u => -Math.sin(Math.max(0, Math.min(1, u / len)) * Math.PI) * 6;
  const at = (u, v) => [G[0] + ux * u + nx * (v - curve(u)), G[1] + uy * u + ny * (v - curve(u))];
  const half = u => u < len - 20 ? 9.5 - u / len * 1.5 : null;
  const sword = bake(() => {
    const back = [], edge = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30 * len;
      const w = 9.5 - u / len * 1.5;
      back.push(at(u, u > len - 8 ? -w * (len - u) / 8 - 1 : -w));
      edge.push(at(u, u > len - 26 ? w - (w + 1) * Math.pow((u - len + 26) / 26, 2) : w));
    }
    part(() => poly(back.concat(edge.reverse()), (x, y) => {
      const u = (x - G[0]) * ux + (y - G[1]) * uy, v = (x - G[0]) * nx + (y - G[1]) * ny + curve(u);
      const w = 9.5 - u / len * 1.5;
      if (v < -w + 2.6) return tone(steel, 0.8, x, y);
      if (v < -w + 4) return steel[1];
      const temper = w - 4.6 + Math.sin(u * 0.3) * 1.3 + noise(u * 0.2, 3) * 1.6;
      if (v > temper + 1) return tone(steel, 0.74 + (v - temper) * 0.04, x, y);
      if (v > temper) return steel[7];
      // 隕鉄の結晶文様
      const a = ((u * 0.5 + v * 0.866) % 9 + 9) % 9, b = ((u * 0.5 - v * 0.866) % 11 + 11) % 11;
      const cell = hash(Math.floor((u + v * 1.7) / 9), Math.floor((u - v * 1.7) / 11));
      let l = 0.2 + noise(u * 0.09, v * 0.2) * 0.2;
      if (a < 1.2 && cell > 0.3) l = 0.66;
      else if (b < 1.2 && cell < 0.68) l = 0.52;
      else if (hash(x, y) > 0.965) l = 0.92;
      return tone(steel, l, x, y);
    }), "#03030c", 2);
    // はばき
    part(() => poly([at(0, -11), at(11, -10), at(11, 10), at(0, 11)], grad(...at(5, -11), ...at(5, 11), gold.slice().reverse())), "#2a1602", 2);
    // 柄
    part(() => rod(...at(-6, 0), ...at(-50, 0), 8, 7.4, wrap), "#06030f", 2);
    for (let u = -12; u > -48; u -= 9) {
      part(() => poly([at(u, 0), at(u - 4.5, -5), at(u - 9, 0), at(u - 4.5, 5)], "#d8d0e8"), "#0a0618");
      part(() => ell(...at(u - 4.5, 0), 1.4, 1.4, "#8a82a8"), null);
      line(...at(u + 1, -8), ...at(u - 4, -5), "#7058c0"); line(...at(u + 1, 8), ...at(u - 4, 5), "#4c3894");
    }
    part(() => { rod(...at(-50, 0), ...at(-55, 0), 8.6, 7.6, gold); }, "#2a1602", 2);
    ell(...at(-53, 0), 2.4, 2.4, "#80500a"); px(...at(-53, -1), "#fff4b0");
    // 星鍔
    const c = at(-2, 0);
    part(() => ell(c[0], c[1], 19, 19, ball(c[0], c[1], 20, 20, gold)), "#2a1602", 2);
    part(() => ell(c[0], c[1], 15, 15, ball(c[0] + 4, c[1] + 5, 22, 22, steel)), "#4a2a04");
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - Math.PI / 2, r = i % 2 ? 5.5 : 13;
      star.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]);
    }
    part(() => poly(star, grad(c[0] - 10, c[1] - 12, c[0] + 10, c[1] + 12, silver.slice().reverse())), "#14142c");
    part(() => ell(c[0], c[1], 3.6, 3.6, ball(c[0], c[1], 4, 4, gold)), "#2a1602");
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + Math.PI / 2; ell(c[0] + Math.cos(a) * 17, c[1] + Math.sin(a) * 17, 1.4, 1.4, "#fff4b0"); }
  });
  function scene(t) {
    stamp(sword);
    // 峰を走る星光
    const head = (t % 32) / 24 * (len + 10);
    if (head < len + 10) {
      for (let i = 0; i < 26; i++) {
        const u = head - i;
        if (u < 8 || u > len - 7) continue;
        const w = 9.5 - u / len * 1.5, [x, y] = at(u, -w + 1.2);
        rect(x, y, 2, 2, i < 8 ? "#ffffff" : i < 16 ? "#c4e4ff" : "#7aa4f0");
      }
      if (head > 12 && head < len - 6) glint(...at(head - 3, -8), 8, "#e8f4ff", "#2a3166");
    }
    // 漂う星屑
    for (const [u, v, p] of [[30, -22, 0], [62, 20, 16], [96, -20, 8], [50, 24, 30], [84, 22, 40]]) {
      const k = (t + p) % 24, [x, y] = at(u, v);
      glint(x, y - k * 0.2, 5 * flash(t + p, 0, 12, 24), "#c4d4ff", "#2a3166");
    }
    glint(T[0] - 3, T[1] + 4, 7 * flash(t, 30, 12));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return meteorite_iron_katana_hi;
},
function(){
const angel_trumpet_bloom_hi = (() => {
  // 大きな黄金のラッパ花が垂れる木立花　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 制御点を通る滑らかな点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 太さが変わる丸棒（法線で陰影）
  function rod(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, r = r0 + (r1 - r0) * s + 0.3;
        const q = (ex * ex + ey * ey) / (r * r);
        if (q > 1) continue;
        const l = 0.18 + 0.82 * Math.max(0, -0.46 * ex / r - 0.56 * ey / r + 0.69 * Math.sqrt(1 - q));
        px(x, y, tone(ramp, l + (tex ? tex(x, y, s) : 0), x, y));
      }
    }
  }
  function tube(pts, r0, r1, ramp, tex) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      rod(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, ramp, tex);
    }
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const leaf = R("#05220e", "#093816", "#0e5220", "#196c2a", "#2c8a34", "#4caa3e", "#82cc52");
  const petal = R("#8a3c02", "#b85c04", "#e08408", "#f8ac14", "#ffcc2c", "#ffe25c", "#fff198", "#fffbd8");
  const stemG = R("#143c08", "#28600c", "#448814", "#6cac24", "#a0d040");
  function leafShape(bx, by, tx, ty, w, sway) {
    const ex = tx + sway, ey = ty + sway * 0.4;
    const dx = ex - bx, dy = ey - by, L = Math.hypot(dx, dy), px0 = -dy / L, py0 = dx / L;
    const m = (u, v) => [bx + dx * u + px0 * v, by + dy * u + py0 * v];
    part(() => poly(spline([m(0, 0), m(0.25, w * 0.8), m(0.55, w), m(0.85, w * 0.5), m(1, 0), m(0.82, -w * 0.55), m(0.5, -w), m(0.22, -w * 0.7), m(0, 0)], 6), (x, y) => {
      const u = ((x - bx) * dx + (y - by) * dy) / (L * L), v = ((x - bx) * px0 + (y - by) * py0) / w;
      return tone(leaf, 0.56 - v * 0.2 - u * 0.1 + (v > 0 ? 0.1 : -0.04) + (((u * 5 - Math.abs(v) * 1.1) % 1 + 1) % 1 < 0.14 ? -0.18 : 0), x, y);
    }), "#021206", 2);
    path([m(0, 0), m(0.5, w * 0.06), m(0.9, 0)], "#a0d040");
  }
  function bloom(x, y, ang, size) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const m = (u, v) => [x + (u * c - v * s) * size, y + (u * s + v * c) * size];
    const inv = (X, Y) => [((X - x) * c + (Y - y) * s) / size, (-(X - x) * s + (Y - y) * c) / size];
    const half = v => v < 34 ? 6 + v * 0.1 : 9.4 + Math.pow((v - 34) / 40, 1.7) * 26;
    const pts = [];
    for (let v = 18; v <= 70; v += 4) pts.push(m(-half(v), v));
    pts.push(m(-37, 75), m(-33, 82), m(-24, 74), m(-17, 76), m(-11, 87), m(-4, 77), m(0, 79), m(5, 77), m(12, 87), m(18, 76), m(25, 74), m(34, 82), m(37, 75));
    for (let v = 70; v >= 18; v -= 4) pts.push(m(half(v), v));
    part(() => poly(pts, (X, Y) => {
      const [u, v] = inv(X, Y), q = u / half(Math.min(v, 74));
      let l = 0.6 - q * 0.26 + Math.max(0, 0.16 - Math.abs(q + 0.35)) + (v - 40) / 260;
      for (const r of [-0.62, -0.2, 0.26, 0.68]) {
        if (Math.abs(q - r) < 0.05) l -= 0.24; else if (Math.abs(q - r - 0.11) < 0.05) l += 0.16;
      }
      if (v < 30) return tone(stemG, 0.85 - q * 0.3 - (30 - v) / 40, X, Y);
      if (v < 46 && bayer(X, Y) > (v - 30) / 16) return tone(stemG, 0.95 - q * 0.2, X, Y);
      return tone(petal, l, X, Y);
    }), "#4c1c00", 2);
    // 花の口
    const mouth = spline([m(-29, 72), m(-14, 67), m(0, 66), m(14, 67), m(29, 72), m(14, 76), m(0, 77), m(-14, 76), m(-29, 72)], 6);
    part(() => poly(mouth, (X, Y) => { const [u, v] = inv(X, Y); return tone(petal, 0.34 - (v < 71 ? 0.2 : 0) + Math.abs(u) / 120, X, Y); }), "#8a3c02");
    for (const u of [-6, 0, 6]) {
      path([m(u * 0.5, 70), m(u, 82 + (u === 0 ? 3 : 0))], "#fff198", 1);
      part(() => ell(...m(u, 83 + (u === 0 ? 3 : 0)), 2, 3, "#ffe25c", ang), "#8a3c02");
    }
    // 反り返る先端
    for (const [u, v, d] of [[-34, 80, -1], [-11, 85, -1], [12, 85, 1], [34, 80, 1]]) {
      part(() => tube(spline([m(u, v - 2), m(u + d * 4, v + 1), m(u + d * 7, v - 3), m(u + d * 4, v - 6)], 6), 2.2, 1, petal.slice(2)), "#4c1c00");
    }
    part(() => tube([m(0, 0), m(0, 10), m(0, 20)], 3, 5.5 * size, stemG), "#0a2002", 2);
    part(() => { for (const u of [-6, 0, 6]) poly([m(u - 3, 19), m(u + 3, 19), m(u * 1.3, 32)], tone(stemG, 0.7 - u / 30, 1, 1)); }, "#143c08");
  }
  function scene(t) {
    const o = 12;
    const s1 = wave(t, 48), s2 = wave(t, 48, -1.3);
    leafShape(80, 25 + o, 38, 12 + o, 13, s2);
    leafShape(80, 25 + o, 122, 12 + o, 13, s1);
    leafShape(78, 26 + o, 80, 54 + o, 10, s2 * 2);
    part(() => tube(spline([[19, 31 + o], [44, 25 + o], [80, 24 + o], [116, 27 + o], [145, 21 + o]], 8), 3, 3, R("#24120a", "#442410", "#684018", "#8c5c24", "#b07c38")), "#100602", 2);
    leafShape(48, 25 + o, 21, 56 + o, 12, s1 * 1.5);
    leafShape(112, 27 + o, 142, 55 + o, 12, s2 * 1.5);
    leafShape(36, 27 + o, 23, 13 + o, 8, s1);
    leafShape(128, 25 + o, 140, 11 + o, 7, s2);
    bloom(59, 32 + o, 0.07 + s1 * 0.06, 0.95);
    bloom(103, 34 + o, -0.08 + s2 * 0.06, 0.92);
    for (const [x, y, p] of [[82, 84, 0], [28, 112, 16], [136, 106, 32], [80, 146, 24]]) {
      glint(x + wave(t, 48, p) * 3, y - ((t + p) % 16) * 0.3, 5 * flash(t + p, 0, 12, 48), "#fff198", "#8a5c04");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return angel_trumpet_bloom_hi;
},
function(){
const mon_brass_keyhole_mimic_hi = (() => {
  // 黄金の鍵穴から目を覗かせる扉の妖怪　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 制御点を通る滑らかな点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上光源の球面陰影
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * 0.6 + v * 0.8 > 0.72 && z < 0.55) l += 0.16;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grad(x0, y0, x1, y1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => tone(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, 1);
  }
  // 太さが変わる丸棒（法線で陰影）
  function rod(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, r = r0 + (r1 - r0) * s + 0.3;
        const q = (ex * ex + ey * ey) / (r * r);
        if (q > 1) continue;
        const l = 0.18 + 0.82 * Math.max(0, -0.46 * ex / r - 0.56 * ey / r + 0.69 * Math.sqrt(1 - q));
        px(x, y, tone(ramp, l + (tex ? tex(x, y, s) : 0), x, y));
      }
    }
  }
  function tube(pts, r0, r1, ramp, tex) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      rod(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, ramp, tex);
    }
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const brass = R("#3a1e02", "#623804", "#8e5808", "#bc8010", "#e2aa20", "#facc40", "#ffe878", "#fff8c8");
  const dark = R("#08030c", "#140a1c", "#22102c", "#341a40");
  const gleam = R("#c86a04", "#f4a808", "#ffd428", "#fff27a", "#fffdd8");
  const red = R("#5a0414", "#9c0c24", "#d82438", "#ff5464", "#ff98a0");
  const tarnish = (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.16 + (hash(x, y) > 0.97 ? 0.16 : 0);
  const plate = bake(() => {
    const outline = [];
    for (let i = 0; i <= 96; i++) {
      const a = i / 96 * TAU, s = 1 + 0.045 * Math.cos(a * 10);
      outline.push([76 + Math.cos(a) * 49 * s, 82 + Math.sin(a) * 66 * s]);
    }
    part(() => poly(outline, ball(76, 82, 62, 80, brass, tarnish)), "#1c0c00", 2);
    // 内側の段差
    const ringOf = (rx, ry, hi, lo) => {
      for (let a = 0; a < 640; a++) {
        const q = a / 640 * TAU, c = Math.cos(q), s = Math.sin(q);
        const lit = c + s < 0;
        rect(76 + c * rx, 82 + s * ry, 2, 2, lit ? lo : hi);
        rect(76 + c * (rx - 2), 82 + s * (ry - 2), 1, 1, lit ? hi : lo);
      }
    };
    ringOf(43, 60, "#fff8c8", "#623804");
    // 唐草の彫り
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const m = p => p.map(([x, y]) => [76 + dx * x, 82 + dy * y]);
      const scroll = spline(m([[8, 53], [22, 50], [32, 40], [32, 30], [26, 28], [23, 34], [27, 37]]), 8);
      path(scroll, "#623804", 2); path(scroll.map(p => [p[0] + 1, p[1] + 2]), "#ffe878");
      const curl = spline(m([[36, 30], [39, 18], [34, 12], [31, 17], [34, 20]]), 8);
      path(curl, "#623804", 2); path(curl.map(p => [p[0] + 1, p[1] + 1]), "#ffe878");
    }
    // 鋲
    for (const [x, y] of [[76, 26], [76, 138], [39, 82], [113, 82]]) {
      part(() => ell(x, y, 5, 5, ball(x, y, 5, 5, brass)), "#3a1e02", 2);
      line(x - 3, y + 2, x + 3, y - 2, "#623804", 1);
    }
    // 鍵穴の縁と闇
    const hole = (g) => { ell(76, 68, 27 + g, 27 + g, "#000000"); poly([[62 - g, 84], [90 + g, 84], [99 + g, 125 + g], [53 - g, 125 + g]], "#000000"); };
    part(() => {
      ell(76, 68, 33, 33, ball(76, 68, 35, 35, brass.slice(2)));
      poly([[58, 84], [94, 84], [106, 131], [46, 131]], grad(50, 90, 104, 130, brass.slice(2).reverse()));
    }, "#3a1e02", 2);
    part(() => { hole(0); }, "#3a1e02", 2);
    for (let y = 38; y < 128; y++) for (let x = 46; x < 108; x++) {
      if (main[y * N + x] !== 0 && dst[y * N + x] !== rgb("#000000")) continue;
      if (dst[y * N + x] !== rgb("#000000")) continue;
      px(x, y, tone(dark, Math.max(0, (y - 70) / 80 + (x - 76) / 160), x, y));
    }
  });
  function scene(t) {
    stamp(plate);
    // 目
    const look = t < 10 ? 0 : t < 14 ? -(t - 10) : t < 22 ? -4 : t < 28 ? -4 + (t - 22) * 4 / 3 : t < 36 ? 4 : t < 40 ? 4 - (t - 36) : 0;
    const blink = t === 43 || t === 46 ? 0.5 : t === 44 || t === 45 ? 0.15 : 1;
    for (const [x, d] of [[63, 1], [89, -1]]) {
      const ry = Math.max(1.2, 10 * blink);
      part(() => ell(x, 66, 10.5, ry, ball(x + 2, 69, 15, 15, gleam), d * 0.2), "#7a3c00", 2);
      if (blink > 0.3) {
        ell(x + look, 67, 3.4, 7 * blink, "#1c0408");
        rect(x + look - 3, 61, 3, 3, "#ffffff"); px(x + look + 2, 70, "#fff27a");
      }
      line(x - d * 12, 52, x + d * 10, 58, "#341a40", 4);
    }
    // にやり口と舌
    const wag = Math.round(wave(t, 16) * 3), out = 9 + Math.round((wave(t, 24) + 1) * 3);
    part(() => poly(spline([[61, 90], [68, 95], [76, 96], [84, 95], [91, 90], [85, 103], [76, 106], [67, 103], [61, 90]], 6), "#3c0614"), "#9c0c24", 1);
    part(() => {
      poly(spline([[69, 101], [70 + wag * 0.3, 104 + out * 0.6], [73 + wag, 103 + out], [80 + wag, 103 + out], [83 + wag * 0.3, 104 + out * 0.6], [83, 101], [69, 101]], 6), ball(76 + wag * 0.5, 104, 12, 18, red.slice(1)));
    }, "#3c0408", 1);
    line(76, 102, 76 + wag * 0.6, 99 + out, "#9c0c24");
    for (const x of [66, 84]) part(() => poly([[x - 3, 93], [x + 3, 93], [x, 101]], "#fffbe8"), "#4a1020");
    // 鍵蓋
    const click = t >= 30 && t < 40 ? Math.sin((t - 30) / 10 * Math.PI * 2) * 0.16 : 0;
    const ang = -0.95 + wave(t, 48) * 0.1 + click;
    const hx = 108, hy = 38, cx = hx - Math.sin(ang) * 23, cy = hy + Math.cos(ang) * 23;
    part(() => tube([[hx, hy], [cx, cy]], 6, 9, brass), "#1c0c00", 2);
    part(() => ell(cx, cy, 18, 20, ball(cx, cy, 20, 22, brass, tarnish), ang), "#1c0c00", 2);
    part(() => ell(cx, cy, 11, 13, ball(cx + 5, cy + 6, 20, 22, brass.slice(1, 6)), ang), "#623804");
    part(() => { ell(cx, cy - 2, 3.4, 3.4, "#22102c"); poly([[cx - 2, cy], [cx + 2, cy], [cx + 4, cy + 8], [cx - 4, cy + 8]], "#22102c"); }, "#fff8c8");
    part(() => ell(hx, hy, 6, 6, ball(hx, hy, 6, 6, brass)), "#1c0c00", 2);
    ell(hx, hy, 2, 2, "#3a1e02");
    glint(46, 44, 7 * flash(t, 2, 10));
    glint(cx - 8, cy - 10, 6 * flash(t, 34, 10));
    glint(98, 134, 5 * flash(t, 18, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_brass_keyhole_mimic_hi;
},
function(){
const dental_rubber_dam_frame_hi = (() => {
  // 治療歯を守る青いラバーダム枠　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 制御点を通る滑らかな点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上光源の球面陰影
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * 0.6 + v * 0.8 > 0.72 && z < 0.55) l += 0.16;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grad(x0, y0, x1, y1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => tone(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, 1);
  }
  // 太さが変わる丸棒（法線で陰影）
  function rod(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, r = r0 + (r1 - r0) * s + 0.3;
        const q = (ex * ex + ey * ey) / (r * r);
        if (q > 1) continue;
        const l = 0.18 + 0.82 * Math.max(0, -0.46 * ex / r - 0.56 * ey / r + 0.69 * Math.sqrt(1 - q));
        px(x, y, tone(ramp, l + (tex ? tex(x, y, s) : 0), x, y));
      }
    }
  }
  function tube(pts, r0, r1, ramp, tex) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      rod(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, ramp, tex);
    }
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const silver = R("#2c3450", "#4c5678", "#7682a4", "#a8b4d0", "#d4dcf0", "#f4f8ff", "#ffffff");
  const rubber = R("#04547a", "#0878a4", "#14a0c8", "#30c4e0", "#60deee", "#9cf0f8", "#d8ffff");
  const U = spline([[30, 22], [27, 56], [31, 96], [42, 126], [60, 141], [82, 146], [104, 141], [122, 126], [133, 96], [137, 56], [134, 22]], 12);
  const frame = bake(() => {
    part(() => tube(U, 7, 7, silver), "#141a30", 2);
    path(U.slice(6, 70).map(p => [p[0] - 2, p[1] - 2]), "#ffffff");
    for (const x of [30, 134]) {
      part(() => ell(x, 20, 9, 9, ball(x, 20, 9, 9, silver)), "#141a30", 2);
      ell(x, 20, 3, 3, "#4c5678"); px(x - 1, 19, "#d4dcf0");
    }
  });
  const pegs = bake(() => {
    for (const i of [14, 30, 45, 61, 76, 92, 106]) {
      const [x, y] = U[i], a = Math.atan2(70 - y, 82 - x);
      part(() => rod(x, y, x + Math.cos(a) * 11, y + Math.sin(a) * 11, 2.6, 1.6, silver), "#141a30");
      part(() => ell(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 2.4, 2.4, ball(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 3, 3, silver)), "#141a30");
    }
  });
  function scene(t) {
    const w = wave(t, 48), sag = 7 + w * 5;
    const sheet = spline([[36, 36], [58, 36 + sag * 0.8], [82, 36 + sag], [106, 36 + sag * 0.8], [128, 36], [131 - w * 2, 72], [126 - w, 104], [112, 126], [82, 141], [52, 126], [38 + w, 104], [33 + w * 2, 72], [36, 36]], 8);
    part(() => poly(sheet, (x, y) => {
      const u = (x - 82) / 52, v = (y - 90) / 56;
      const fold = Math.sin((u * u * 2 + v) * 4.2 - t / 48 * TAU) * 0.08;
      const bulge = Math.max(0, 1 - Math.hypot(u + 0.25 - w * 0.12, v + 0.2) * 1.5) * (0.26 + w * 0.1);
      return tone(rubber, 0.52 - u * 0.16 - v * 0.14 + fold + bulge - Math.max(0, Math.abs(u) - 0.72) * 0.6, x, y);
    }), "#033450", 2);
    path(sheet.slice(1, 31).map(p => [p[0], p[1] + 3]), "#d8ffff", 2);
    // 中央の小穴と張りの筋
    const hx = 82 + Math.round(w), hy = 84 + Math.round(w * 2);
    for (let a = 0; a < 8; a++) {
      const q = a * TAU / 8 + 0.3;
      path([[hx + Math.cos(q) * 10, hy + Math.sin(q) * 10], [hx + Math.cos(q) * (18 + (a & 1) * 6), hy + Math.sin(q) * (18 + (a & 1) * 6)]], a > 3 ? "#9cf0f8" : "#14a0c8");
    }
    part(() => ell(hx, hy, 7, 7, grad(hx - 6, hy - 6, hx + 6, hy + 6, rubber.slice(2))), "#0878a4");
    part(() => ell(hx, hy, 4, 4, "#021c30"), "#04547a");
    px(hx + 1, hy + 2, "#4c5678"); px(hx + 2, hy + 1, "#4c5678");
    path(spline([[48, 56], [45, 76], [48, 96]], 8).map(p => [p[0] + w * 3, p[1]]), "#ffffff", 3);
    path(spline([[55, 104], [58, 110], [63, 115]], 8).map(p => [p[0] + w * 3, p[1]]), "#ffffff", 2);
    stamp(frame);
    stamp(pegs);
    // 銀枠を走る光
    const i = Math.floor((t % 24) / 24 * 150);
    if (i < U.length) glint(U[i][0] - 1, U[i][1] - 1, 7, "#e8f4ff", "#4c5678");
    glint(134, 16, 6 * flash(t, 30, 12));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dental_rubber_dam_frame_hi;
},
function(){
const electric_butter_warmer_dish_hi = (() => {
  // 塗れる柔らかさを保つ電動バター皿　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 制御点を通る滑らかな点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上光源の球面陰影
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * 0.6 + v * 0.8 > 0.72 && z < 0.55) l += 0.16;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 縦向きの円柱（左右方向に明暗）
  function cylX(x0, x1, ramp, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      let l = 0.12 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2));
      if (u > 0.82) l += 0.18;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grad(x0, y0, x1, y1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => tone(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, 1);
  }
  // 太さが変わる丸棒（法線で陰影）
  function rod(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, r = r0 + (r1 - r0) * s + 0.3;
        const q = (ex * ex + ey * ey) / (r * r);
        if (q > 1) continue;
        const l = 0.18 + 0.82 * Math.max(0, -0.46 * ex / r - 0.56 * ey / r + 0.69 * Math.sqrt(1 - q));
        px(x, y, tone(ramp, l + (tex ? tex(x, y, s) : 0), x, y));
      }
    }
  }
  function tube(pts, r0, r1, ramp, tex) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      rod(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, ramp, tex);
    }
  }
  // 面取りした板（左上の縁は明るく、右下の縁は暗い）
  function slab(p, ramp, base = 0.55, w = 3, tex) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    poly(p, (x, y) => {
      let l = base + 0.16 - ((x - a) / (c - a || 1) * 0.14 + (y - b) / (d - b || 1) * 0.2);
      if (!inside(p, x - w, y - w)) l += 0.24;
      else if (!inside(p, x + w, y + w)) l -= 0.24;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const china = R("#6a6488", "#948ead", "#beb8d0", "#e0dcea", "#f6f4fa", "#ffffff");
  const butter = R("#9a5a04", "#c8840c", "#eaae18", "#ffd02c", "#ffe458", "#fff292", "#fffbcc");
  const glass = R("#7a9cc4", "#a4c4e2", "#c6def2", "#e2f2fc", "#f6fcff");
  const lampC = R("#8a2c04", "#c85004", "#f4820c", "#ffae2c", "#ffd86c", "#fff4bc");
  const speckle = (x, y) => (hash(x, y) > 0.95 ? -0.12 : 0);
  const base = bake(() => {
    part(() => { for (const x of [38, 126]) ell(x, 148, 9, 4, ball(x, 148, 9, 4, R("#1c1a28", "#36344a", "#56546e"))); }, "#0c0a14", 2);
    part(() => {
      rect(18, 112, 129, 24, cylX(18, 147, china, speckle));
      ell(82, 136, 64, 13, cylX(18, 147, china, (x, y) => -0.08 + speckle(x, y)));
    }, "#2c2846", 2);
    part(() => ell(82, 112, 64, 15, grad(40, 98, 120, 128, china.slice(2).reverse())), "#4c4870", 2);
    ell(82, 111, 54, 11, "#c6c0d8"); ell(82, 112, 51, 9, grad(50, 104, 112, 120, china.slice(1, 5)));
    path(spline([[22, 128], [50, 139], [82, 142], [114, 139], [142, 128]], 8), "#e2ab34", 2);
    part(() => slab([[62, 127], [102, 127], [102, 138], [62, 138]], R("#2c2846", "#4c4870", "#6a6488", "#948ead"), 0.35, 2), "#1c1a28");
  });
  const block = bake(() => {
    part(() => poly([[48, 74], [100, 74], [100, 108], [48, 108]], grad(50, 76, 96, 116, butter.slice(2, 6).reverse(), (x, y) => (noise(x * 0.1, y * 0.4) - 0.5) * 0.14)), "#6a3802", 2);
    part(() => poly([[100, 74], [120, 62], [120, 96], [100, 108]], grad(100, 70, 118, 104, butter.slice(1, 4).reverse())), "#6a3802", 2);
    part(() => poly([[48, 74], [68, 62], [120, 62], [100, 74]], grad(60, 60, 108, 76, butter.slice(4).reverse(), (x, y) => (noise(x * 0.12, y * 0.3) - 0.5) * 0.18)), "#6a3802", 2);
    line(49, 75, 99, 75, "#fffbcc", 2); line(100, 76, 100, 106, "#ffe458");
    // ナイフで削った跡
    path(spline([[72, 70], [84, 66], [98, 68], [108, 65]], 8), "#c8840c", 2);
    path(spline([[72, 72], [84, 68], [98, 70], [108, 67]], 8), "#fffbcc");
    part(() => tube(spline([[58, 71], [64, 66], [74, 63], [78, 67], [72, 69]], 8), 2.5, 3.5, butter.slice(2)), "#8a5004");
  });
  function scene(t) {
    stamp(base);
    // ドーム
    const dome = [];
    for (let i = 0; i <= 40; i++) { const a = Math.PI + i / 40 * Math.PI; dome.push([82 + Math.cos(a) * 54, 82 + Math.sin(a) * 52]); }
    dome.push([136, 108], [122, 115], [100, 119], [82, 120], [64, 119], [42, 115], [28, 108]);
    part(() => poly(dome, (x, y) => tone(glass, 0.82 - (x - 82) / 170 - (y - 30) / 300 + (Math.hypot((x - 82) / 54, (y - 82) / 52) > 0.9 ? -0.34 : 0), x, y)), "#34588c", 2);
    ell(82, 110, 46, 8, "#d0e4f6");
    const glow = 0.5 + 0.5 * wave(t, 48);
    for (let y = 102; y <= 118; y++) for (let x = 40; x <= 124; x++) {
      const q = Math.hypot((x - 82) / 42, (y - 110) / 8);
      if (q < 1 && bayer(x, y) < (1 - q) * (0.35 + glow * 0.6)) px(x, y, "#ffd86c");
    }
    stamp(block);
    // 表面の艶
    const s = 40 + (t % 32) * 3.4;
    for (let y = 63; y < 107; y++) for (let k = 0; k < 7; k++) {
      const x = Math.round(s + (106 - y) * 0.5) + k;
      if (x < 49 || x > 119) continue;
      const top = y < 74 && x > 48 + (74 - y) * 1.7 && x < 100 + (74 - y) * 1.7;
      const face = y > 75 && x < 99;
      if ((top || face) && (k > 1 && k < 4 || bayer(x, y) < 0.3)) px(x, y, "#fffbcc");
    }
    // 熱の揺らぎ
    for (const [x0, ph] of [[40, 0], [132, 8]]) {
      const k = (t + ph) % 16, pts = [];
      for (let i = 0; i <= 10; i++) pts.push([x0 + Math.sin(i * 0.8 + t / 48 * TAU * 3) * 2.6, 96 - k - i * 2]);
      part(() => path(pts, "#ffae2c", 2), "#c85004");
    }
    // ガラスの反射と輪郭
    path(spline([[36, 98], [36, 74], [46, 52], [62, 40]], 10), "#ffffff", 4);
    path(spline([[43, 96], [43, 84], [45, 76]], 8), "#f6fcff", 2);
    path(spline([[104, 38], [118, 50], [127, 68]], 8), "#ffffff", 2);
    path(dome.slice(0, 41), "#5a84b4");
    path(spline([[28, 108], [42, 116], [64, 120], [82, 121], [100, 120], [122, 116], [136, 108]], 8), "#7a9cc4", 2);
    part(() => rect(76, 27, 12, 6, cylX(76, 88, glass)), "#34588c", 2);
    part(() => ell(82, 19, 10, 9, ball(82, 19, 10, 9, glass)), "#34588c", 2);
    ell(78, 16, 2.6, 2, "#ffffff");
    // ランプ
    part(() => ell(72, 132, 4, 4, ball(72, 132, 4, 4, glow > 0.5 ? lampC.slice(2) : lampC.slice(1, 5))), "#4a1402");
    if (glow > 0.6) { for (const [dx, dy] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) rect(72 + dx, 132 + dy, 1, 1, "#ffae2c"); }
    for (let i = 0; i < 3; i++) rect(82 + i * 6, 131, 3, 3, i < 1 + Math.floor(glow * 2.9) ? "#ffd86c" : "#8a2c04");
    glint(56, 48, 7 * flash(t, 6, 12));
    glint(108, 76, 6 * flash(t, 28, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_butter_warmer_dish_hi;
},
function(){
const brass_drawer_label_frames_hi = (() => {
  // 引き出しに貼る真鍮の見出し枠束　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上光源の球面陰影
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * 0.6 + v * 0.8 > 0.72 && z < 0.55) l += 0.16;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grad(x0, y0, x1, y1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => tone(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, 1);
  }
  // 面取りした板（左上の縁は明るく、右下の縁は暗い）
  function slab(p, ramp, base = 0.55, w = 3, tex) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    poly(p, (x, y) => {
      let l = base + 0.16 - ((x - a) / (c - a || 1) * 0.14 + (y - b) / (d - b || 1) * 0.2);
      if (!inside(p, x - w, y - w)) l += 0.24;
      else if (!inside(p, x + w, y + w)) l -= 0.24;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }

  const brass = R("#3c2002", "#663a04", "#945c08", "#c28410", "#e8ae24", "#ffd246", "#ffec8c", "#fffbd4");
  const paper = R("#c4ae86", "#e0d0ac", "#f4e8cc", "#fdf6e4", "#fffdf6");
  const brushed = (x, y) => (noise(x * 0.07, y * 1.1) - 0.5) * 0.18;
  function frameAt(x, y, seed) {
    return bake(() => {
      const w = 100, h = 40;
      const o = [[x + 8, y], [x + w - 8, y], [x + w - 6, y + 6], [x + w, y + 11], [x + w, y + h - 11], [x + w - 6, y + h - 6], [x + w - 8, y + h], [x + 8, y + h], [x + 6, y + h - 6], [x, y + h - 11], [x, y + 11], [x + 6, y + 6]];
      part(() => slab(o, brass, 0.56, 4, brushed), "#1e0e00", 2);
      part(() => slab([[x + 16, y + 6], [x + w - 16, y + 6], [x + w - 16, y + h - 6], [x + 16, y + h - 6]], brass, 0.3, 2), "#663a04");
      part(() => rect(x + 20, y + 10, w - 40, h - 20, grad(x + 20, y + 9, x + w - 20, y + h - 8, paper.slice().reverse(), (i, j) => (hash(i + seed, j) - 0.5) * 0.14)), "#8a5a14");
      line(x + 21, y + 10, x + w - 22, y + 10, "#c4ae86", 1);
      line(x + 21, y + 11, x + 21, y + h - 11, "#c4ae86", 1);
      for (let i = x + 26; i < x + w - 26; i += 6) rect(i, y + 23, 3, 1, "#c4746c");
      for (let i = x + 30; i < x + w - 32; i += 4) rect(i, y + 17, 2, 1, "#c4ae86");
      for (let i = x + 20; i < x + w - 20; i += 4) { px(i, y + 3, "#fffbd4"); px(i, y + h - 3, "#663a04"); }
      for (const rx of [x + 8, x + w - 8]) {
        part(() => ell(rx, y + h / 2, 5.4, 5.4, ball(rx, y + h / 2, 6, 6, brass)), "#3c2002", 2);
        line(rx - 3, y + h / 2 + 2, rx + 3, y + h / 2 - 2, "#663a04", 1);
      }
    });
  }
  const frames = [[22, 14], [42, 61], [20, 108]];
  const layers = frames.map(([x, y], i) => frameAt(x, y, i * 31));
  function scene(t) {
    frames.forEach(([x, y], i) => {
      const k = (t - i * 14 + 48) % 48;
      const pop = k < 10 ? Math.round(Math.sin(k / 10 * Math.PI) * 3) : 0;
      stamp(layers[i], 0, -pop);
      if (k < 20) {
        const head = x - 14 + k * 7;
        for (let j = 1; j < 39; j++) {
          const sx = Math.round(head + (39 - j) * 0.45);
          for (let d = 0; d < 11; d++) {
            const q = sx + d, idx = (y - pop + j) * N + q;
            if (q < x + 1 || q > x + 99 || !dst[idx]) continue;
            const inner = q > x + 19 && q < x + 80 && j > 9 && j < 30;
            if (d > 2 && d < 7) px(q, y - pop + j, inner ? "#ffffff" : "#fffbd4");
            else if (bayer(q, j) < 0.4 && d !== 8) px(q, y - pop + j, inner ? "#ffffff" : "#ffec8c");
          }
        }
      }
      glint(x + 93, y + 5 - pop, 8 * flash(t, i * 14 + 10, 12));
      glint(x + 10, y + 34 - pop, 5 * flash(t, i * 14 + 30, 8));
    });
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_drawer_label_frames_hi;
},
function(){
const glass_curio_pedestal_hi = (() => {
  // 硝子ドームが乗る木柱の展示台家具　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 制御点を通る滑らかな点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上光源の球面陰影
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * 0.6 + v * 0.8 > 0.72 && z < 0.55) l += 0.16;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 縦向きの円柱（左右方向に明暗）
  function cylX(x0, x1, ramp, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      let l = 0.12 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2));
      if (u > 0.82) l += 0.18;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grad(x0, y0, x1, y1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => tone(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, 1);
  }
  // 太さが変わる丸棒（法線で陰影）
  function rod(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, r = r0 + (r1 - r0) * s + 0.3;
        const q = (ex * ex + ey * ey) / (r * r);
        if (q > 1) continue;
        const l = 0.18 + 0.82 * Math.max(0, -0.46 * ex / r - 0.56 * ey / r + 0.69 * Math.sqrt(1 - q));
        px(x, y, tone(ramp, l + (tex ? tex(x, y, s) : 0), x, y));
      }
    }
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const wood = R("#1c0804", "#361208", "#56200c", "#783214", "#9a4a1c", "#be682a", "#e08c40");
  const gold = R("#6a3a02", "#a86804", "#e09c0c", "#ffc822", "#ffe45c", "#fff6a8", "#fffde4");
  const glass = R("#7898c4", "#a0c0e4", "#c4ddf4", "#e0f0fc", "#f4fbff");
  const grain = (x, y) => Math.sin(x * 0.8 + noise(x * 0.2, y * 0.06) * 7) * 0.08;
  function turned(cx, y, hw, h) {
    part(() => rect(cx - hw, y, hw * 2, h, cylX(cx - hw, cx + hw, wood, grain)), "#0e0200", 2);
    line(cx - hw + 3, y, cx + hw - 4, y, "#e08c40");
  }
  const stand = bake(() => {
    turned(82, 142, 44, 8);
    turned(82, 135, 35, 8);
    part(() => poly([[64, 135], [66, 122], [69, 112], [66, 104], [98, 104], [95, 112], [98, 122], [100, 135]], cylX(64, 100, wood, grain)), "#0e0200", 2);
    for (let x = 71; x < 96; x += 6) { path([[x, 112], [x - (82 - x) * 0.18, 133]], "#361208", 2); path([[x + 2, 112], [x + 2 - (82 - x) * 0.18, 133]], "#be682a"); }
    part(() => poly([[82, 115], [90, 124], [82, 132], [74, 124]], ball(82, 123, 10, 10, wood.slice(2))), "#1c0804");
    part(() => ell(82, 124, 3, 3, ball(82, 124, 3, 3, gold)), "#361208");
    turned(82, 103, 23, 6);
    turned(82, 94, 45, 9);
    for (let x = 42; x < 124; x += 8) { ell(x, 99, 2.4, 2, "#361208"); px(x - 1, 98, "#e08c40"); }
    part(() => ell(82, 93, 45, 8, grad(48, 84, 116, 102, wood.slice(2).reverse(), grain)), "#0e0200", 2);
    part(() => ell(82, 92, 38, 6, grad(50, 86, 114, 98, gold.slice(0, 5))), "#361208");
    ell(82, 91, 34, 5, "#56200c");
  });
  const domePts = [];
  for (let i = 0; i <= 40; i++) { const a = Math.PI + i / 40 * Math.PI; domePts.push([82 + Math.cos(a) * 35, 48 + Math.sin(a) * 32]); }
  domePts.push([117, 90], [104, 94], [82, 96], [60, 94], [47, 90]);
  const bell = bake(() => {
    part(() => poly(domePts, (x, y) => tone(glass, 0.84 - (x - 82) / 120 - (y - 20) / 400 + (Math.abs(x - 82) > 29 || Math.hypot(x - 82, y - 48) > 31 && y < 48 ? -0.32 : 0), x, y)), "#2e4c80", 2);
    part(() => rod(82, 78, 82, 90, 1.6, 1.6, gold), "#6a3a02");
    part(() => ell(82, 90, 11, 3, ball(82, 90, 11, 3, gold)), "#4a2202");
  });
  function scene(t) {
    stamp(stand);
    stamp(bell);
    // 回る星飾り
    const a = t / 48 * TAU, c = Math.cos(a), s = Math.sin(a);
    const cx = 82, cy = 54 + Math.round(wave(t, 24) * 2), sx = Math.max(0.16, Math.abs(c));
    const depth = Math.round(s * 4);
    const star = off => {
      const p = [];
      for (let i = 0; i < 10; i++) {
        const q = i * TAU / 10 - Math.PI / 2, r = i % 2 ? 10 : 23;
        p.push([cx + Math.cos(q) * r * sx + off, cy + Math.sin(q) * r]);
      }
      return p;
    };
    part(() => { for (let d = 0; d <= Math.abs(depth); d++) poly(star(d * Math.sign(depth)), gold[1]); }, "#4a2202", 2);
    const front = star(0), flip = c < 0;
    part(() => poly(front, gold[3]), "#8a5004");
    for (let i = 0; i < 10; i++) {
      const light = (i % 2 === 0) !== flip;
      const p = front[i], q = front[(i + 1) % 10];
      poly([[cx, cy], p, q], (x, y) => tone(gold, (light ? 0.78 : 0.48) - (y - cy) / 110 + c * 0.08, x, y));
    }
    for (let i = 0; i < 10; i += 2) line(cx, cy, front[i][0], front[i][1], "#fff6a8");
    line(cx, cy + 22, cx, 76, "#e09c0c", 2);
    for (const [u, v, p] of [[-22, -12, 0], [20, -18, 12], [24, 14, 24], [-20, 20, 36]]) glint(cx + u, cy + v, 4 * flash(t, p, 12), "#ffd022", "#8a5004");
    // ガラス前面
    path(spline([[53, 82], [52, 56], [57, 38], [68, 26]], 10), "#ffffff", 4);
    path(spline([[59, 80], [59, 68], [60, 62]], 8), "#f4fbff", 2);
    path(spline([[99, 26], [108, 38], [111, 54]], 8), "#ffffff", 2);
    path(spline([[47, 89], [60, 94], [82, 96], [104, 94], [117, 89]], 8), "#5478ac", 2);
    part(() => rect(77, 12, 10, 4, cylX(77, 87, glass)), "#2e4c80", 2);
    part(() => ell(82, 11, 6, 5, ball(82, 11, 6, 5, glass)), "#2e4c80", 2);
    px(80, 9, "#ffffff"); px(81, 9, "#ffffff");
    glint(62, 30, 6 * flash(t, 18, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glass_curio_pedestal_hi;
},
function(){
const automatic_card_shuffler_hi = (() => {
  // 二束を自動で混ぜる電動シャッフル機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上光源の球面陰影
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * 0.6 + v * 0.8 > 0.72 && z < 0.55) l += 0.16;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 縦向きの円柱（左右方向に明暗）
  function cylX(x0, x1, ramp, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      let l = 0.12 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2));
      if (u > 0.82) l += 0.18;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grad(x0, y0, x1, y1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => tone(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, 1);
  }
  // 面取りした板（左上の縁は明るく、右下の縁は暗い）
  function slab(p, ramp, base = 0.55, w = 3, tex) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    poly(p, (x, y) => {
      let l = base + 0.16 - ((x - a) / (c - a || 1) * 0.14 + (y - b) / (d - b || 1) * 0.2);
      if (!inside(p, x - w, y - w)) l += 0.24;
      else if (!inside(p, x + w, y + w)) l -= 0.24;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }

  const wood = R("#1e0a02", "#3a1606", "#5c2a0c", "#804014", "#a45c20", "#c67e34", "#e6a454");
  const black = R("#08060e", "#141220", "#242234", "#3a3850", "#5a5874", "#8886a4");
  const red = R("#540410", "#8c0a1a", "#c01628", "#e8343a", "#ff6a60", "#ffa898");
  const card = R("#9a94b0", "#c8c4d8", "#eceaf4", "#ffffff");
  const metal = R("#3c4058", "#686e88", "#9ca2ba", "#d0d6e6", "#ffffff");
  const grain = (x, y) => Math.sin(y * 0.9 + noise(x * 0.06, y * 0.18) * 7) * 0.09;
  const machine = bake(() => {
    part(() => { for (const x of [28, 136]) rect(x - 8, 143, 16, 8, cylX(x - 8, x + 8, black)); }, "#05030a", 2);
    part(() => slab([[24, 86], [140, 86], [152, 100], [152, 144], [12, 144], [12, 100]], wood, 0.5, 4, grain), "#0c0200", 2);
    part(() => slab([[24, 87], [140, 87], [150, 100], [14, 100]], black, 0.48, 2), "#05030a");
    part(() => slab([[52, 100], [112, 100], [118, 144], [46, 144]], black, 0.36, 3), "#05030a", 2);
    part(() => rect(58, 106, 48, 28, grad(58, 106, 58, 134, black.slice(0, 3))), "#000000", 2);
    line(58, 135, 105, 135, "#8886a4");
    part(() => ell(31, 121, 10, 10, ball(31, 121, 10, 10, metal)), "#1e0a02", 2);
    part(() => ell(31, 121, 6, 6, ball(31, 121, 6, 6, black)), "#242234");
    line(31, 121, 35, 117, "#ffffff", 2);
    part(() => ell(133, 121, 8, 8, ball(133, 121, 8, 8, metal)), "#1e0a02", 2);
    for (const x of [16, 148]) for (const y of [106, 139]) { ell(x, y, 2, 2, "#d0a040"); px(x - 1, y - 1, "#fff4b0"); }
    line(14, 102, 44, 102, "#e6a454"); line(120, 102, 150, 102, "#e6a454");
  });
  function quad(cx, cy, a, w, h) {
    const c = Math.cos(a), s = Math.sin(a);
    return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([u, v]) => [cx + u * c - v * s, cy + u * s + v * c]);
  }
  // 裏模様のある赤いカード
  function face(cx, cy, a, w, h) {
    part(() => poly(quad(cx, cy, a, w, h), "#ffffff"), "#2a0410", 2);
    const c = Math.cos(a), s = Math.sin(a);
    poly(quad(cx, cy, a, w - 3, h - 2), (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const d = ((Math.round(u + v * 2) % 7) + 7) % 7 === 0 || ((Math.round(u - v * 2) % 7) + 7) % 7 === 0;
      return d ? red[4] : tone(red, 0.52 - u / (w * 5) - v / (h * 8), x, y);
    });
    part(() => poly(quad(cx, cy, a, 4, Math.min(4, h - 3)), "#ffd45c"), "#8c0a1a");
  }
  function pile(cx, cy, a, t) {
    part(() => poly(quad(cx, cy + 9, a, 24, 11), (x, y) => (y & 1 ? card[3] : card[1])), "#2a0410", 2);
    face(cx, cy - 2, a, 24, 11);
  }
  function scene(t) {
    stamp(machine);
    pile(37, 75, 0.32, t);
    pile(127, 75, -0.32, t);
    // 中央に重なる札
    const n = (t % 6);
    for (let i = 0; i < 7; i++) {
      const y = 130 - i * 3 - (i === 6 ? Math.max(0, 3 - n) : 0);
      part(() => rect(62 + (i % 2) * 3, y, 38, 2, i % 2 ? red[3] : card[3]), "#08060e");
    }
    // 飛び込む札
    for (let j = 0; j < 4; j++) {
      const k = (t + j * 6) % 24, u = k / 18;
      if (u > 1) continue;
      const side = Math.floor((t + j * 6) / 6) % 2 === 0 ? -1 : 1;
      const d = (j % 2 ? 1 : -1);
      const dir = d;
      const x = 82 + dir * (42 - 42 * u), y = 66 - Math.sin(u * Math.PI) * 34 + u * u * 44;
      const a = -dir * (0.35 + Math.sin(u * Math.PI) * 0.8 - u * 0.35);
      face(x, y, a, 17 - u * 2, 8 - u * 3);
      if (u < 0.8) for (let m = 0; m < 2; m++) line(x + dir * (17 + m * 2), y - 2 + m * 7 + u * 3, x + dir * (22 + m * 2), y + m * 8, "#9a94b0");
    }
    const on = t % 12 < 7;
    part(() => ell(133, 121, 4, 4, on ? ball(133, 121, 4, 4, R("#1ca04c", "#38d868", "#90ffae", "#e8fff0")) : "#0c5a2c"), "#08060e");
    glint(31, 117, 6 * flash(t, 20, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return automatic_card_shuffler_hi;
},
function(){
const canal_bridge_warning_bell_hi = (() => {
  // 橋が上がる前に鳴る運河の赤灯警報柱　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 制御点を通る滑らかな点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上光源の球面陰影
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * 0.6 + v * 0.8 > 0.72 && z < 0.55) l += 0.16;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 縦向きの円柱（左右方向に明暗）
  function cylX(x0, x1, ramp, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      let l = 0.12 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2));
      if (u > 0.82) l += 0.18;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 横向きの円柱（上下方向に明暗）
  function cylY(y0, y1, ramp, tex) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      let l = 0.12 + 0.86 * Math.max(0, Math.cos((v + 0.42) * 1.2));
      if (v > 0.82) l += 0.18;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grad(x0, y0, x1, y1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => tone(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, 1);
  }
  // 太さが変わる丸棒（法線で陰影）
  function rod(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, r = r0 + (r1 - r0) * s + 0.3;
        const q = (ex * ex + ey * ey) / (r * r);
        if (q > 1) continue;
        const l = 0.18 + 0.82 * Math.max(0, -0.46 * ex / r - 0.56 * ey / r + 0.69 * Math.sqrt(1 - q));
        px(x, y, tone(ramp, l + (tex ? tex(x, y, s) : 0), x, y));
      }
    }
  }
  // 面取りした板（左上の縁は明るく、右下の縁は暗い）
  function slab(p, ramp, base = 0.55, w = 3, tex) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    poly(p, (x, y) => {
      let l = base + 0.16 - ((x - a) / (c - a || 1) * 0.14 + (y - b) / (d - b || 1) * 0.2);
      if (!inside(p, x - w, y - w)) l += 0.24;
      else if (!inside(p, x + w, y + w)) l -= 0.24;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }

  const silver = R("#323852", "#525a7a", "#7e88a8", "#aeb8d4", "#dae0f2", "#f8faff", "#ffffff");
  const iron = R("#08080f", "#141420", "#242436", "#3a3a52", "#585874", "#84849e");
  const lit = R("#a80410", "#e8141c", "#ff4a34", "#ff8c5c", "#ffd0a4", "#fff6e4");
  const off = R("#1c0208", "#36040e", "#540a16", "#741422", "#9a2a34", "#c4585c");
  const white = R("#6a6c8c", "#9a9cba", "#c8cade", "#eeeff8", "#ffffff");
  const water = R("#06244c", "#0a3c70", "#125a98", "#2080bc", "#44a8d8", "#90d8f0");
  const stone = R("#343042", "#524e62", "#767286", "#9e9aaa", "#c8c4ce");
  const post = bake(() => {
    part(() => slab([[58, 128], [106, 128], [114, 142], [50, 142]], stone, 0.55, 3, (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.3), "#14121e", 2);
    part(() => rect(73, 62, 18, 68, (x, y) => {
      const u = (x - 73) / 17 * 2 - 1, stripe = Math.floor((y + (x - 73) * 0.7) / 11) % 2;
      const l = 0.14 + 0.82 * Math.max(0, Math.cos((u + 0.38) * 1.2));
      return tone(stripe ? iron : white, stripe ? l * 0.9 : l, x, y);
    }), "#05050c", 2);
    part(() => rect(68, 126, 28, 7, cylX(68, 96, iron)), "#05050c", 2);
    part(() => rect(26, 84, 112, 8, cylY(84, 92, iron)), "#05050c", 2);
    part(() => { rod(48, 92, 73, 110, 2.6, 2.6, iron); rod(116, 92, 91, 110, 2.6, 2.6, iron); }, "#05050c");
    for (const x of [30, 70, 94, 134]) { ell(x, 88, 2, 2, "#84849e"); px(x - 1, 87, "#ffffff"); }
    part(() => rect(69, 56, 26, 8, cylX(69, 95, iron)), "#05050c", 2);
    part(() => rect(77, 48, 10, 10, cylX(77, 87, silver)), "#141a30");
  });
  function lamp(x, on) {
    const ramp = on ? lit : off;
    part(() => rod(x, 90, x, 98, 5, 5, iron), "#05050c");
    part(() => ell(x, 80, 20, 20, ball(x, 80, 20, 20, iron)), "#05050c", 2);
    part(() => ell(x, 80, 14, 14, (i, j) => {
      const q = Math.hypot(i - x, j - 80) / 14.4;
      return tone(ramp, (on ? 0.92 - q * q * 0.7 : 0.6 - q * 0.2) - (i - x + j - 80) / 90, i, j);
    }), on ? "#6a0208" : "#05050c", 2);
    for (let r = 5; r < 13; r += 4) for (let a = 0; a < 40; a++) {
      const q = a / 40 * TAU;
      if (bayer(a, r) < 0.6) px(x + Math.cos(q) * r, 80 + Math.sin(q) * r, ramp[on ? 3 : 1]);
    }
    ell(x - 5, 75, 3.4, 2.4, on ? "#ffffff" : "#c4585c", -0.7);
    // ひさし
    part(() => poly(spline([[x - 21, 76], [x - 17, 62], [x, 56], [x + 17, 62], [x + 21, 76], [x + 14, 68], [x, 65], [x - 14, 68], [x - 21, 76]], 6), cylX(x - 21, x + 21, iron)), "#05050c", 2);
    path(spline([[x - 15, 63], [x - 5, 59], [x + 4, 59]], 6), "#84849e");
  }
  function scene(t) {
    // 運河の水面
    part(() => poly([[18, 141], [146, 141], [154, 147], [146, 151], [18, 151], [10, 147]], grad(0, 141, 0, 153, water.slice(1, 4).reverse())), "#021230", 2);
    for (let i = 0; i < 9; i++) {
      const x = 22 + ((i * 29 + t * (i % 2 ? 1 : -1) * 0.5 + 120) % 112), y = 143 + (i * 5) % 7;
      rect(x, y, 9, 1, "#90d8f0"); rect(x + 3, y + 1, 7, 1, "#44a8d8");
    }
    stamp(post);
    const left = t % 24 < 12;
    lamp(38, left);
    lamp(126, !left);
    const rx = left ? 38 : 126;
    for (let y = 143; y < 151; y += 3) rect(rx - 7 + (y % 2) * 3, y, 11, 1, "#ff8c5c");
    // 光の放射
    const g = t % 12;
    const side = left ? -1 : 1;
    for (const a of [-0.5, 0, 0.5]) {
      const r0 = 22 + Math.min(2, g), r1 = r0 + (g < 8 ? 4 : 2);
      const c = Math.cos(a) * side, s = Math.sin(a);
      part(() => line(rx + c * r0, 80 + s * r0, rx + c * Math.min(r1, 27), 80 + s * Math.min(r1, 27), "#ff5a3c", 3), "#8c0a10");
    }
    // ベル
    const sh = [0, 2, 0, -2][t % 4];
    part(() => ell(82 - sh * 1.5, 48, 4, 4, ball(82 - sh * 1.5, 48, 4, 4, iron)), "#05050c");
    part(() => poly(spline([[58 + sh, 46], [63 + sh, 38], [65 + sh * 0.7, 24], [72 + sh * 0.5, 16], [82 + sh * 0.3, 13], [92 + sh * 0.5, 16], [99 + sh * 0.7, 24], [101 + sh, 38], [106 + sh, 46]], 8).concat([[94 + sh, 49], [70 + sh, 49]]), cylX(58, 106, silver)), "#141a30", 2);
    part(() => ell(82 + sh, 46, 25, 4, cylX(57, 107, silver)), "#141a30");
    line(63 + sh, 39, 101 + sh, 39, "#525a7a"); line(63 + sh, 41, 101 + sh, 41, "#ffffff");
    path(spline([[70 + sh, 34], [72 + sh, 24], [78 + sh * 0.5, 19]], 8), "#ffffff", 3);
    part(() => ell(82 + sh * 0.3, 11, 5, 4, ball(82, 11, 5, 4, silver)), "#141a30", 2);
    for (const d of [-1, 1]) for (let i = 0; i < 2; i++) {
      if ((t + i * 2) % 8 > 4) continue;
      const r = 32 + i * 9, pts = [];
      for (let a = -0.45; a <= 0.45; a += 0.09) pts.push([82 + d * Math.cos(a) * r, 32 + Math.sin(a) * r * 0.8]);
      part(() => path(pts, "#ffd45c", 2), "#8a5004");
    }
    glint(72, 26, 7 * flash(t, 14, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return canal_bridge_warning_bell_hi;
},
function(){
const kundt_dust_tube_wave_hi = (() => {
  // 音の定常波で粉が波打つクントの管　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 制御点を通る滑らかな点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 縦向きの円柱（左右方向に明暗）
  function cylX(x0, x1, ramp, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      let l = 0.12 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2));
      if (u > 0.82) l += 0.18;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 横向きの円柱（上下方向に明暗）
  function cylY(y0, y1, ramp, tex) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      let l = 0.12 + 0.86 * Math.max(0, Math.cos((v + 0.42) * 1.2));
      if (v > 0.82) l += 0.18;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 太さが変わる丸棒（法線で陰影）
  function rod(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, r = r0 + (r1 - r0) * s + 0.3;
        const q = (ex * ex + ey * ey) / (r * r);
        if (q > 1) continue;
        const l = 0.18 + 0.82 * Math.max(0, -0.46 * ex / r - 0.56 * ey / r + 0.69 * Math.sqrt(1 - q));
        px(x, y, tone(ramp, l + (tex ? tex(x, y, s) : 0), x, y));
      }
    }
  }
  function tube(pts, r0, r1, ramp, tex) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      rod(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, ramp, tex);
    }
  }
  // 面取りした板（左上の縁は明るく、右下の縁は暗い）
  function slab(p, ramp, base = 0.55, w = 3, tex) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    poly(p, (x, y) => {
      let l = base + 0.16 - ((x - a) / (c - a || 1) * 0.14 + (y - b) / (d - b || 1) * 0.2);
      if (!inside(p, x - w, y - w)) l += 0.24;
      else if (!inside(p, x + w, y + w)) l -= 0.24;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const wood = R("#2c1204", "#502408", "#783c10", "#a0581c", "#c87a2c", "#eaa448", "#ffca74");
  const glass = R("#86a8d0", "#aecaea", "#d0e4f8", "#ecf6ff", "#ffffff");
  const cork = R("#5a0408", "#8c0c10", "#bc1c18", "#e43c28", "#ff6c44", "#ffa474");
  const black = R("#0a0812", "#181524", "#2a263c", "#443f5c", "#68627e");
  const brass = R("#4a2a04", "#80500a", "#bc8414", "#e8b428", "#ffdc5c", "#fff4b0");
  const grain = (x, y) => Math.sin(y * 1.2 + noise(x * 0.07, y * 0.2) * 6) * 0.08;
  const rig = bake(() => {
    part(() => slab([[14, 134], [152, 134], [154, 146], [12, 146]], wood, 0.52, 3, grain), "#140600", 2);
    for (const x of [54, 122]) {
      part(() => rect(x - 6, 108, 12, 28, cylX(x - 6, x + 6, wood, grain)), "#140600", 2);
      part(() => slab([[x - 12, 104], [x + 12, 104], [x + 10, 113], [x - 10, 113]], wood, 0.6, 2, grain), "#140600", 2);
      part(() => slab([[x - 10, 131], [x + 10, 131], [x + 12, 136], [x - 12, 136]], wood, 0.66, 1), "#140600");
    }
    part(() => rect(20, 104, 10, 31, cylX(20, 30, black)), "#05030a", 2);
    part(() => tube(spline([[18, 92], [11, 104], [13, 126], [24, 141], [50, 149], [80, 148]], 8), 2, 2, black), "#05030a");
    // 管の胴
    part(() => rect(36, 58, 102, 46, (x, y) => {
      const v = (y - 58) / 45;
      return tone(glass, v < 0.1 ? 0.42 : v > 0.88 ? 0.3 : v > 0.72 ? 0.55 : 0.92 - (v > 0.45 ? 0.08 : 0), x, y);
    }), "#2a4470", 2);
    // 目盛り
    for (let x = 42; x < 136; x += 6) rect(x, 101, 1, (x - 42) % 30 === 0 ? 6 : 4, "#2a4470");
  });
  const caps = bake(() => {
    part(() => rect(136, 54, 12, 54, cylY(54, 108, brass)), "#2a1602", 2);
    part(() => rect(147, 62, 7, 38, cylY(62, 100, black)), "#05030a", 2);
    part(() => rect(12, 56, 14, 50, cylY(56, 106, black)), "#05030a", 2);
    part(() => poly([[25, 58], [36, 54], [36, 108], [25, 104]], cylY(54, 108, brass)), "#2a1602", 2);
    for (const x of [33, 139]) for (let y = 62; y < 104; y += 10) { ell(x, y, 1.6, 1.6, "#80500a"); px(x - 1, y - 1, "#fff4b0"); }
  });
  const heaps = [50, 74, 98, 122];
  function scene(t) {
    stamp(rig);
    // 左端の振動板
    const push = [0, 1, 2, 1, 0, -1, -2, -1][t % 8];
    part(() => ell(38 + push, 81, 4, 19, cylX(34 + push, 42 + push, black)), "#05030a");
    // 定在波の点線
    const amp = Math.cos(t / 12 * TAU);
    for (let x = 44; x < 134; x += 4) {
      const y = 76 + Math.sin((x - 50) / 24 * Math.PI) * 12 * amp;
      rect(x, y, 2, 2, "#68a0d8"); rect(x, 152 - y, 2, 1, "#a8c8ec");
    }
    // 粉の山
    for (let i = 0; i < heaps.length; i++) {
      const x = heaps[i], h = 17 + Math.round(wave(t, 12, i * Math.PI) * 2);
      part(() => poly(spline([[x - 13, 101], [x - 7, 96], [x - 3, 101 - h + 2], [x, 101 - h], [x + 3, 101 - h + 2], [x + 7, 96], [x + 13, 101]], 6),
        (i2, j) => tone(cork, 0.56 - (i2 - x) / 22 - (j - 90) / 46 + (hash(i2, j) - 0.5) * 0.45, i2, j)), "#3c0206");
    }
    // 腹で躍る粒
    for (let i = 0; i < 66; i++) {
      const g = i % 3, x = 56 + g * 24 + (hash(i, 1) - 0.5) * 14;
      const k = ((t + Math.floor(hash(i, 2) * 12) + g * 6) % 12) / 12;
      const hgt = 6 + hash(i, 3) * 28 * Math.cos((x - (62 + g * 24)) / 24 * Math.PI);
      const y = 99 - Math.sin(k * Math.PI) * hgt;
      if (hash(i, 4) > 0.55) { rect(x - 1, y - 1, 3, 3, cork[3]); px(x - 1, y - 1, cork[5]); rect(x, y + 2, 2, 1, cork[1]); }
      else rect(x, y, 2, 2, cork[2 + (i % 3)]);
    }
    rect(42, 101, 92, 2, "#bc1c18");
    // ガラスの反射
    rect(40, 62, 62, 2, "#ffffff"); rect(106, 62, 12, 2, "#ffffff"); rect(40, 66, 26, 1, "#ffffff"); rect(44, 99, 40, 1, "#ecf6ff");
    stamp(caps);
    // 入っていく音波
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 4) % 12, r = 5 + k * 1.2 + i * 0, pts = [];
      for (let a = -1.1; a <= 1.1; a += 0.14) pts.push([8 + i * 9 + k * 0.7 + Math.cos(a) * r, 34 + Math.sin(a) * r]);
      part(() => path(pts, i === 1 ? "#48c4ff" : "#8cdcff", 3), "#105090");
    }
    path([[38, 40], [43, 48], [43, 54]], "#2a8ad0", 2); path([[39, 50], [43, 55], [47, 50]], "#2a8ad0", 2);
    glint(143, 62, 6 * flash(t, 10, 10));
    glint(100, 62, 5 * flash(t, 34, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kundt_dust_tube_wave_hi;
}
]);
