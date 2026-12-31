window.pixelBatch("8331-hi",[
function(){
const tennis_umpire_high_chair_hi = (() => {
  // コート脇で見下ろす白い高い審判椅子　12fps・48コマ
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
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const white = R("#585a7e", "#8589a8", "#b3b8d0", "#d8dcea", "#f2f4fa", "#ffffff");
  const green = R("#0a3424", "#10563a", "#197a4c", "#27a062", "#4cc47c", "#96e8a8");
  const metal = R("#34374e", "#5c6078", "#8c92aa", "#c2c8da", "#f4f6ff");
  const court = R("#0c4a32", "#126042", "#1a7852", "#249064");
  const chair = bake(() => {
    part(() => slab([[24, 138], [136, 138], [150, 152], [12, 152]], court, 0.55, 1, (x, y) => (hash(x, y) - 0.5) * 0.3), "#062418", 2);
    poly([[24, 144], [141, 144], [144, 147], [21, 147]], "#f2f4fa");
    // 奥の脚
    part(() => { rod(64, 70, 54, 138, 3, 3, white); rod(100, 70, 110, 138, 3, 3, white); rod(58, 112, 106, 112, 2, 2, white); }, "#34374e");
    part(() => { rod(57, 74, 34, 143, 4.5, 4.5, white); rod(107, 74, 130, 143, 4.5, 4.5, white); }, "#20203a", 2);
    for (let i = 0; i < 6; i++) {
      const y = 82 + i * 11, k = (y - 74) / 69, x0 = 58 - 23 * k, x1 = 106 + 23 * k;
      part(() => slab([[x0, y], [x1, y], [x1, y + 4], [x0, y + 4]], white, 0.56, 1), "#20203a");
      line(x0 + 3, y + 5, x1 - 3, y + 5, "#585a7e");
    }
    for (const x of [33, 130]) part(() => slab([[x - 6, 142], [x + 6, 142], [x + 7, 147], [x - 7, 147]], metal, 0.42, 1), "#14141e");
    // 背もたれと座面
    part(() => slab([[62, 36], [102, 36], [102, 68], [62, 68]], white, 0.5, 3), "#20203a", 2);
    for (let x = 68; x < 100; x += 8) part(() => rect(x, 41, 4, 22, cylX(x, x + 4, green)), "#585a7e");
    part(() => slab([[58, 60], [106, 60], [108, 68], [56, 68]], green, 0.64, 2), "#062418");
    part(() => slab([[52, 68], [112, 68], [112, 77], [52, 77]], white, 0.56, 2), "#20203a", 2);
    for (const x of [54, 110]) {
      part(() => { rect(x - 2, 52, 5, 17, cylX(x - 2, x + 3, metal)); }, "#20203a");
      part(() => rod(x - 6, 52, x + 6, 52, 3, 3, white), "#20203a");
    }
    part(() => slab([[60, 76], [104, 76], [100, 84], [64, 84]], green, 0.4, 2), "#062418");
    ell(82, 79, 4, 3, "#f9d666"); px(81, 78, "#ffffff");
  });
  function scene(t) {
    stamp(chair);
    const s = wave(t, 48) * 3;
    part(() => { rod(58, 66, 55 + s * 0.6, 26, 2, 2, metal); rod(106, 66, 109 + s * 0.6, 26, 2, 2, metal); }, "#20203a");
    // 日除けの庇
    const roof = [[52 + s, 14], [112 + s, 14], [128 + s, 30], [36 + s, 30]];
    part(() => poly(roof, (x, y) => {
      const u = (x - 82 - s) / (30 + (y - 14)), band = Math.floor((u + 1.5) * 4.5);
      return tone(band % 2 ? green : white, (band % 2 ? 0.66 : 0.82) - (y - 14) / 48 - u * 0.18, x, y);
    }), "#14182c", 2);
    for (let i = 0; i < 9; i++) {
      const x = 40 + i * 10.5 + s, flap = Math.round(wave(t, 16, -i * 0.8) * 1.6);
      part(() => { rect(x - 5, 31, 10, 3 + flap, i % 2 ? green[3] : white[4]); ell(x, 34 + flap, 4.6, 3.4, i % 2 ? green[2] : white[3]); }, "#14182c");
    }
    line(54 + s, 16, 108 + s, 16, "#ffffff");
    // 脇のボール
    const hop = Math.round(Math.abs(wave(t, 48)) * 3);
    part(() => ell(142, 134 - hop, 8, 8, ball(142, 134 - hop, 8, 8, R("#66780c", "#94ac10", "#c4dc1c", "#e6f644", "#fbffa8"), (x, y) => (hash(x, y) - 0.5) * 0.18)), "#2a3404");
    path(spline([[136, 129 - hop], [140, 133 - hop], [139, 140 - hop]], 6), "#ffffff");
    glint(108 + s, 18, 5 * flash(t, 30, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tennis_umpire_high_chair_hi;
},
function(){
const japanese_hachimaki_twist_hi = (() => {
  // 紅白にねじり巻いた祭りのねじり鉢巻　12fps・48コマ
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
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

  const red = R("#4e0614", "#7e0c1c", "#b01624", "#dc2a2c", "#f6503e", "#ff8a66", "#ffc0a0");
  const white = R("#76708e", "#a29cb6", "#c9c5d8", "#e6e3ee", "#f8f6fb", "#ffffff");
  const weave = (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.05 : 0.02);
  // ねじり縄：中心線に沿って紅白の螺旋を付ける
  const best = new Float32Array(N * N).fill(9), used = [];
  function cord(pts, width, phase) {
    let len = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      if (i) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const tx = b[0] - a[0], ty = b[1] - a[1], m = Math.hypot(tx, ty) || 1;
      const r = typeof width === "function" ? width(i / (pts.length - 1)) : width;
      const cx = pts[i][0], cy = pts[i][1];
      for (let y = Math.floor(cy - r); y <= cy + r; y++) {
        for (let x = Math.floor(cx - r); x <= cx + r; x++) {
          const q = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r);
          const key = y * N + x;
          if (q > 1 || best[key] <= q) continue;
          if (best[key] === 9) used.push(key);
          best[key] = q;
          const side = ((x - cx) * -ty / m + (y - cy) * tx / m) / r;
          const twist = (len + phase + Math.asin(Math.max(-1, Math.min(1, side))) * r * 0.9) / 11;
          const f = twist - Math.floor(twist);
          const isRed = (Math.floor(twist) & 1) === 0;
          let l = 0.22 + 0.72 * Math.max(0, -0.46 * (x - cx) / r - 0.56 * (y - cy) / r + 0.69 * Math.sqrt(1 - q));
          if (f < 0.13 || f > 0.9) l -= 0.3;
          else if (f < 0.45) l += 0.1;
          px(x, y, tone(isRed ? red : white, l + weave(x, y), x, y));
        }
      }
    }
    for (const key of used) best[key] = 9;
    used.length = 0;
  }
  function arcPts(a0, a1) {
    const out = [];
    for (let i = 0; i <= 90; i++) {
      const a = a0 + (a1 - a0) * i / 90;
      out.push([82 + Math.cos(a) * 58, 58 + Math.sin(a) * 34]);
    }
    return out;
  }
  const ring = bake(() => {
    part(() => cord(arcPts(Math.PI * 0.96, Math.PI * 2.04), 10, 0), "#26081a", 2);
    part(() => cord(arcPts(-0.04, Math.PI * 1.04), 12, 5), "#26081a", 2);
  });
  function scene(t) {
    stamp(ring);
    const beat = Math.abs(wave(t, 24));
    const beat2 = Math.abs(wave(t, 24, 0.7));
    for (const [dir, b, ph] of [[-1, beat, 0], [1, beat2, 6]]) {
      const ex = 82 + dir * (34 + b * 10), ey = 141 - b * 14;
      const pts = spline([[82 + dir * 6, 94], [82 + dir * 22, 103 - b * 4], [82 + dir * (27 + b * 4), 121 - b * 8], [ex, ey]], 16);
      part(() => cord(pts, s => 8 + s * 2, ph), "#26081a", 2);
      // 房
      const base = pts[pts.length - 1], prev = pts[pts.length - 8];
      const ang = Math.atan2(base[1] - prev[1], base[0] - prev[0]);
      part(() => {
        for (let k = -3; k <= 3; k++) {
          const a = ang + k * 0.17 + wave(t, 12, k) * 0.05;
          line(base[0] + Math.cos(ang + 1.57) * k * 2.6, base[1] + Math.sin(ang + 1.57) * k * 2.6,
            base[0] + Math.cos(a) * 14 + Math.cos(ang + 1.57) * k * 2.6, Math.min(150, base[1] + Math.sin(a) * 14) + Math.sin(ang + 1.57) * k, dir < 0 ? (k & 1 ? "#f6503e" : "#b01624") : (k & 1 ? "#ffffff" : "#c9c5d8"), 2);
        }
      }, "#26081a");
    }
    // 結び目
    const ky = Math.round(beat * 2);
    part(() => cord(spline([[68, 86 - ky], [80, 98], [94, 100 - ky]], 20), 8, 3), "#26081a", 2);
    part(() => cord(spline([[96, 86 - ky], [84, 95], [72, 104 - ky]], 20), 8, 14), "#26081a", 2);
    glint(44, 36, 6 * flash(t, 4, 10));
    glint(124, 72, 5 * flash(t, 28, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_hachimaki_twist_hi;
},
function(){
const japanese_kuromoji_tea_hi = (() => {
  // 爽やかな香り枝が浮かぶ黒文字茶杯　12fps・48コマ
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

  const tea = R("#8a4a04", "#b86c08", "#dc9410", "#f4b820", "#ffd444", "#ffe880", "#fff6b8");
  const glass = R("#5a7aa4", "#86a8cc", "#b4d2ea", "#daeefa", "#ffffff");
  const coaster = R("#2c1206", "#4c240c", "#723a14", "#98541e", "#bc742e", "#da9848");
  const bark = R("#14280c", "#254416", "#3c6420", "#59872c", "#80ac3c", "#b0d25c");
  const cup = bake(() => {
    part(() => ell(78, 134, 58, 15, grad(30, 122, 120, 150, coaster.slice().reverse())), "#1c0a02", 2);
    for (let r = 14; r < 52; r += 9) for (let a = 0; a < 220; a++) {
      const q = a / 220 * TAU;
      if (hash(a >> 3, r) > 0.25) px(78 + Math.cos(q) * r * (1 + noise(a * 0.1, r) * 0.06), 133 + Math.sin(q) * r * 0.24, "#723a14");
    }
    // 取っ手
    part(() => tube(spline([[118, 76], [139, 74], [146, 90], [134, 108], [112, 114]], 8), 5.5, 5, glass), "#2c4670", 2);
    const bodyPts = spline([[34, 66], [37, 92], [46, 116], [62, 130], [80, 133], [98, 130], [114, 116], [123, 92], [126, 66]], 10);
    part(() => poly(bodyPts, (x, y) => {
      const u = (x - 80) / 46;
      return tone(glass, 0.78 - u * 0.24 - (y - 66) / 260 + (Math.abs(u) > 0.86 ? -0.28 : 0), x, y);
    }), "#2c4670", 2);
    const liquid = spline([[39, 80], [42, 96], [50, 113], [64, 125], [80, 128], [96, 125], [110, 113], [118, 96], [121, 80]], 10);
    part(() => poly(liquid, (x, y) => {
      const u = (x - 80) / 42, v = (y - 80) / 48;
      return tone(tea, 0.44 - u * 0.18 + v * 0.12 + Math.max(0, 0.34 - Math.hypot(x - 96, y - 112) / 80) - (Math.abs(u) > 0.84 ? 0.2 : 0), x, y);
    }), "#a86008");
    part(() => ell(80, 80, 41, 9, grad(50, 72, 110, 90, R("#f4b820", "#ffd444", "#ffe880", "#fff6b8").reverse())), "#b86c08");
  });
  const front = bake(() => {
    // 縁と映り込み
    for (let a = 0; a < 720; a++) {
      const q = a / 720 * TAU, x = 80 + Math.cos(q) * 46, y = 66 + Math.sin(q) * 11;
      const c = Math.sin(q) > 0 ? "#ffffff" : "#b4d2ea";
      rect(x, y - 1, 2, 2, c); px(x, y + 1, "#5a7aa4"); px(x, y - 2, "#2c4670");
    }
    path(spline([[42, 74], [46, 96], [55, 115]], 8), "#ffffff", 4);
    path(spline([[60, 119], [64, 122], [69, 124]], 8), "#ffffff", 3);
    path(spline([[118, 76], [115, 94], [108, 108]], 8), "#fff6b8", 2);
  });
  function scene(t) {
    stamp(cup);
    const bob = Math.round(wave(t, 24) * 2), tilt = wave(t, 48) * 4;
    const a = [48, 90 + bob + tilt], b = [126, 50 + bob - tilt];
    part(() => {
      rod(a[0], a[1], b[0], b[1], 5, 4, bark, (x, y) => (hash(x >> 1, y >> 1) > 0.82 ? 0.3 : 0));
      rod(96, a[1] + (b[1] - a[1]) * 0.62, 100, 44 + bob - tilt, 2.6, 2, bark);
    }, "#0c1a06", 2);
    part(() => { ell(a[0], a[1], 4, 5, "#f4dca0", 1.1); ell(a[0], a[1], 2, 2.6, "#c09450", 1.1); }, "#4c240c");
    part(() => ell(110, 42 + bob - tilt, 11, 5.5, ball(110, 42 + bob - tilt, 11, 6, bark), -0.45), "#0c1a06");
    line(101, 46 + bob - tilt, 118, 38 + bob - tilt, "#b0d25c");
    // 浮かぶ部分の波紋
    for (let k = -14; k <= 14; k++) if (Math.abs(k) > 5) px(66 + k, 84 + bob + Math.round(Math.abs(k) * -0.2), "#fff6b8");
    stamp(front);
    for (const [x0, y0, ph, h] of [[52, 56, 0, 40], [72, 52, 16, 38], [142, 58, 32, 36]]) {
      const k = (t + ph) % 48, pts = [];
      for (let s = 0; s <= 16; s++) {
        const u = s / 16, y = y0 - k * 0.5 - u * (h - 12);
        if (y > 12) pts.push([x0 + Math.sin(u * 5 - t / 48 * TAU * 2 + ph) * 4, y]);
      }
      const n = Math.round(pts.length * Math.min(1, k / 10, (48 - k) / 14));
      if (n > 2) part(() => path(pts.slice(0, n), "#ffffff", k > 30 ? 2 : 3), "#8c9cc4");
    }
    glint(52, 92, 6 * flash(t, 10, 12));
    glint(116, 120, 5 * flash(t, 34, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_kuromoji_tea_hi;
},
function(){
const bath_squirting_whale_hi = (() => {
  // お腹を押すと潮を吹くお風呂クジラ　12fps・48コマ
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

  const skin = R("#06356e", "#0a5296", "#0e76bc", "#189cda", "#35c0ee", "#70dcfa", "#b8f2ff", "#eafdff");
  const belly = R("#6c94c0", "#9cc0e0", "#c8e2f4", "#e6f4fd", "#ffffff");
  function scene(t) {
    const k = (t + 40) % 48;
    const squish = k < 8 ? k / 8 : k < 14 ? 1 : k < 24 ? 1 - (k - 14) / 10 : 0;
    const spray = t >= 2 && t < 30 ? (t - 2) / 28 : -1;
    const rx = 52 + squish * 6, ry = 37 - squish * 6, cx = 70, cy = 148 - ry;
    // 尾びれ
    const flick = Math.round(wave(t, 24) * 3);
    part(() => tube(spline([[cx + rx - 14, cy + 6], [cx + rx + 4, cy - 2], [134, cy - 18 + flick], [136, cy - 30 + flick]], 8), 15, 6, skin), "#062350", 2);
    part(() => {
      poly(spline([[136, cy - 28 + flick], [124, cy - 34 + flick], [112, cy - 48 + flick], [128, cy - 46 + flick], [137, cy - 38 + flick], [142, cy - 50 + flick], [153, cy - 56 + flick], [152, cy - 40 + flick], [142, cy - 28 + flick], [136, cy - 28 + flick]], 6),
        ball(132, cy - 40 + flick, 24, 16, skin));
    }, "#062350", 2);
    // 胴
    part(() => ell(cx, cy, rx, ry, ball(cx, cy - 2, rx + 2, ry + 3, skin)), "#062350", 2);
    const seam = x => cy + 8 + Math.sin((x - cx) / rx * 2.4) * 5;
    for (let y = cy; y <= cy + ry; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 0.95 || y < seam(x)) continue;
        px(x, y, y < seam(x) + 2 ? "#0e5c9a" : tone(belly, 0.9 - u * 0.2 - Math.max(0, v - 0.4) * 0.9 - Math.max(0, u - 0.4) * 0.5, x, y));
      }
    }
    for (let j = 1; j < 4; j++) for (let x = cx - rx + 16 + j * 5; x < cx + rx - 20 - j * 8; x++) {
      const y = seam(x) + j * 6;
      if ((x - cx) ** 2 / (rx * rx) + (y - cy) ** 2 / (ry * ry) < 0.86) px(x, y, "#9cc0e0");
    }
    // 艶
    ell(cx - rx * 0.46, cy - ry * 0.56, 11, 6, "#b8f2ff", -0.5);
    ell(cx - rx * 0.5, cy - ry * 0.59, 7, 3.4, "#ffffff", -0.5);
    ell(cx - rx * 0.72, cy - ry * 0.28, 2.6, 2.6, "#ffffff");
    // 顔
    const ex = cx - rx * 0.52, ey = cy - ry * 0.08;
    if (squish > 0.7) {
      path([[ex - 5, ey - 3], [ex + 2, ey], [ex - 5, ey + 3]], "#071a38", 2);
    } else {
      part(() => ell(ex, ey, 5, 6, "#0a1430"), null);
      ell(ex - 1, ey - 2, 2, 2.4, "#ffffff"); px(ex + 2, ey + 3, "#70dcfa");
    }
    for (let y = -3; y <= 3; y++) for (let x = -6; x <= 6; x++) {
      if (x * x / 36 + y * y / 9 < 1 && (x + y) % 2 === 0) px(ex + 7 + x, ey + 10 + y, "#ff8cb4");
    }
    path(spline([[cx - rx + 4, ey + 9], [cx - rx + 12, ey + 14], [cx - rx + 20, ey + 11]], 6), "#062350", 2);
    // 胸びれ
    part(() => poly(spline([[cx - 2, cy + 10], [cx + 16, cy + 14], [cx + 22, cy + 28 - flick], [cx + 6, cy + 24], [cx - 2, cy + 10]], 8), ball(cx + 8, cy + 16, 18, 14, skin)), "#062350", 2);
    // 潮吹き穴
    const bx = cx + 2, by = cy - ry + 3;
    part(() => ell(bx, by, 7, 3, "#0a5296"), "#062350");
    ell(bx, by, 4, 1, "#041a3c");
    // 水のアーチ
    if (spray >= 0) {
      const top = by - 2, reach = Math.min(1, spray * 2.2), fall = Math.max(0, spray - 0.62) / 0.38;
      for (const dir of [-1, 1]) {
        const pts = [];
        for (let s = 0; s <= 20; s++) {
          const u = s / 20;
          if (u > reach || u < fall) continue;
          pts.push([bx + dir * u * 40, top - Math.sin(u * 2.3) * 46 + u * u * 8 + fall * 14]);
        }
        if (pts.length > 1) part(() => { path(pts, "#8ee4ff", 5); path(pts, "#ffffff", 2); }, "#1878b4");
        if (spray > 0.3) {
          for (let d = 0; d < 3; d++) {
            const x = bx + dir * (30 + d * 9), y = top - 30 + spray * 36 + d * d * 4;
            part(() => ell(x, y, 3 - d * 0.5, 4 - d * 0.5, "#8ee4ff"), "#1878b4");
            px(x - 1, y - 1, "#ffffff");
          }
        }
      }
      if (spray < 0.7) part(() => rod(bx, top, bx, top - 22 * reach, 3, 2, belly), "#1878b4");
    } else {
      glint(bx + 20, by - 18, 6 * flash(t, 36, 10));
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
return bath_squirting_whale_hi;
},
function(){
const amber_cicada_netsuke_hi = (() => {
  // 琥珀を彫り出した幸運のセミ型根付　12fps・48コマ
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

  const amber = R("#48140a", "#76280a", "#a8480a", "#d26e0c", "#ee9816", "#ffbe2c", "#ffdc5c", "#fff0a8", "#fffbe0");
  const cord = R("#220a44", "#3a1270", "#561ea0", "#7830cc", "#9e54ea", "#ca90ff");
  const braid = (x, y) => (((x + y) % 6 < 2) ? -0.18 : ((x - y + 600) % 6 < 2) ? 0.1 : 0);
  function wingShape(d) {
    return spline([[82 + d * 6, 76], [82 + d * 30, 74], [82 + d * 46, 92], [82 + d * 42, 120], [82 + d * 26, 146], [82 + d * 16, 148], [82 + d * 8, 118], [82 + d * 2, 88], [82 + d * 6, 76]], 10);
  }
  function carve(glow) {
    return bake(() => {
      const core = (x, y) => Math.max(0, 1 - Math.hypot((x - 82) / 30, (y - 100) / 36)) * (0.14 + glow * 0.09);
      // 脚
      part(() => {
        for (const d of [-1, 1]) {
          tube([[82 + d * 18, 70], [82 + d * 34, 62], [82 + d * 40, 50]], 3.5, 2, amber);
          tube([[82 + d * 22, 82], [82 + d * 46, 80], [82 + d * 54, 94]], 3.5, 2, amber);
        }
      }, "#2a0a04", 2);
      // 腹
      part(() => ell(82, 108, 19, 32, ball(82, 106, 20, 34, amber, core)), "#3a1004", 2);
      for (let y = 98; y < 136; y += 8) path(spline([[65, y - 2], [82, y + 4], [99, y - 2]], 8), "#8a3408", 2);
      // 翅
      for (const d of [-1, 1]) {
        const shape = wingShape(d);
        part(() => poly(shape, (x, y) => {
          const u = d * (x - 82), l = 0.5 + (y - 76) / 260 - d * 0.08 + core(x, y) + Math.max(0, 0.22 - Math.abs(u - 30 + (y - 90) * 0.35) / 60) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.12;
          if (u < 14 && bayer(x, y) < 0.45) return tone(amber, l - 0.22, x, y);
          return tone(amber, l, x, y);
        }), "#3a1004", 2);
        const vein = (p, w) => path(spline(p.map(q => [82 + d * q[0], q[1]]), 10), "#8a3408", w);
        vein([[7, 79], [28, 82], [41, 96], [37, 122], [24, 143]], 2);
        vein([[7, 80], [20, 96], [27, 118], [20, 143]], 2);
        vein([[7, 82], [11, 104], [16, 126], [18, 144]], 1);
        vein([[24, 90], [36, 92], [44, 98]], 1);
        vein([[22, 102], [32, 108], [40, 112]], 1);
        vein([[26, 116], [32, 124], [36, 128]], 1);
        vein([[18, 112], [25, 116]], 1);
        path(spline([[10, 76], [30, 76], [43, 93]].map(q => [82 + d * q[0], q[1]]), 10), "#fff0a8", 2);
      }
      // 胸部と頭
      part(() => ell(82, 76, 24, 16, ball(82, 76, 25, 18, amber, core)), "#3a1004", 2);
      path(spline([[66, 72], [74, 84], [82, 78], [90, 84], [98, 72]], 8), "#8a3408", 2);
      path(spline([[68, 70], [76, 80], [82, 74], [88, 80], [96, 70]], 8), "#ffdc5c");
      part(() => ell(82, 61, 22, 10, ball(82, 61, 23, 12, amber)), "#3a1004", 2);
      for (const x of [59, 105]) {
        part(() => ell(x, 60, 8, 9, ball(x, 60, 8, 9, amber.slice(0, 6))), "#2a0a04", 2);
        ell(x - 3, 56, 2, 2, "#fff0a8");
      }
      for (const x of [76, 82, 88]) { ell(x, 57, 1.6, 1.6, "#48140a"); px(x - 1, 56, "#ffbe2c"); }
      ell(74, 70, 5, 2, "#fff0a8", -0.3); ell(72, 98, 2, 7, "#fff0a8", 0.2);
    });
  }
  const bodies = [0, 1, 2, 3].map(carve);
  function scene(t) {
    const sway = wave(t, 48) * 5;
    // 組み紐の輪と房紐
    part(() => tube(spline([[77, 52], [62, 38], [62, 20], [82, 13], [102, 20], [102, 38], [87, 52]], 12), 4.5, 4.5, cord, braid), "#120424", 2);
    for (const d of [-1, 1]) {
      const s = sway * (d > 0 ? 1 : 0.7);
      part(() => tube(spline([[82 + d * 6, 46], [82 + d * 34, 30], [82 + d * 54 + s * 0.4, 38], [82 + d * 58 + s, 56]], 12), 3, 3, cord, braid), "#120424", 2);
      const x = 82 + d * 58 + s;
      part(() => ell(x, 58, 6, 5, ball(x, 58, 6, 5, cord)), "#120424");
      part(() => { for (let k = -3; k <= 3; k++) line(x + k, 62, x + k * 2 + s * 0.4, 74 + (k & 1) * 2, k & 1 ? "#9e54ea" : "#561ea0", 2); }, "#120424");
      line(x - 5, 62, x + 5, 62, "#ffd45c", 2);
    }
    stamp(bodies[Math.min(3, Math.floor((0.5 + 0.5 * wave(t, 24)) * 4))]);
    part(() => ell(82, 48, 9, 6, ball(82, 48, 9, 6, cord)), "#120424", 2);
    line(75, 49, 89, 49, "#ffd45c", 2);
    glint(60, 90, 7 * flash(t, 6, 12));
    glint(108, 118, 5 * flash(t, 30, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return amber_cicada_netsuke_hi;
},
function(){
const raw_kozo_mulberry_bark_hi = (() => {
  // 和紙の原料となる白く晒した楮樹皮束　12fps・48コマ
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

  const fiber = R("#8a7e8c", "#b4a8a8", "#d8ccbc", "#ece4d4", "#faf5ea", "#ffffff");
  const straw = R("#5a3808", "#8a5c12", "#bc8a20", "#e2b63c", "#f8d868", "#fff2ac");
  const ux = 0.866, uy = -0.5, nx = 0.5, ny = 0.866;
  const at = (d, o) => [82 + ux * d + nx * o, 84 + uy * d + ny * o];
  const strands = [];
  for (let i = 0; i < 30; i++) {
    const o = ((i * 13) % 30 - 14.5) / 14.5;
    strands.push({ o, a: -55 - hash(i, 1) * 9, b: 53 + hash(i, 2) * 10, w: 3 + (hash(i, 3) > 0.6 ? 1 : 0), ph: hash(i, 4) * TAU, s: 1 + (i % 4), back: i < 11 });
  }
  // 丸い筆先の形を先に作り、画素へ直接置く
  const DISC = [1, 1, 2, 3, 4, 5, 6].map(w => {
    const r = (w - 1) / 2, out = [];
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= (r + 0.35) * (r + 0.35)) out.push(y * N + x);
    return out;
  });
  function fiberLine(pts, disc, color, shift) {
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const at0 = Math.round(y0 + (y1 - y0) * k / n) * N + Math.round(x0 + (x1 - x0) * k / n) + shift;
        for (let j = 0; j < disc.length; j++) main[at0 + disc[j]] = color;
      }
    }
  }
  function strand(s, t) {
    const f = Math.sin(t / 24 * TAU + s.ph), g = Math.sin(t / 24 * TAU + s.ph + 2);
    const pts = spline([at(s.a, s.o * 30 + f * 3), at(s.a * 0.55, s.o * 17 + f), at(-8, s.o * 8), at(12, s.o * 8), at(s.b * 0.58, s.o * 18 + g), at(s.b, s.o * 32 + g * 3.5)], 7);
    const light = fiber[s.back ? 2 : 3 + (s.s > 2 ? 1 : 0)], mid = fiber[s.back ? 1 : 2];
    fiberLine(pts, DISC[s.w + 2], rgb(s.back ? "#5c5064" : "#766a7c"), 0);
    fiberLine(pts, DISC[s.w], mid, 0);
    fiberLine(pts, DISC[s.w - 1], light, -N - 1);
    fiberLine(pts.slice(2, -2).filter((p, i) => (i + s.s * 3) % 9 < 3), DISC[1], fiber[5], -N - 1);
  }
  const tie = bake(() => {
    const band = (d0, d1) => {
      part(() => poly([at(d0, -15), at((d0 + d1) / 2, -17), at(d1, -15), at(d1, 15), at((d0 + d1) / 2, 17), at(d0, 15)], (x, y) => {
        const o = ((x - 82) * nx + (y - 84) * ny) / 17;
        const d = (x - 82) * ux + (y - 84) * uy;
        const tw = ((d * 1.6 + o * 9) % 5 + 5) % 5;
        return tone(straw, 0.72 - o * 0.34 - (o < -0.85 ? 0.2 : 0) + (tw < 1.4 ? -0.26 : 0.04), x, y);
      }), "#2c1a02", 2);
    };
    band(-12, -4); band(-3, 5); band(6, 13);
    const k = at(1, 14);
    part(() => { tube(spline([k, at(-6, 34), at(-2, 52)], 8), 3, 2, straw, (x, y) => (y % 5 === 0 ? -0.2 : 0)); tube(spline([k, at(10, 32), at(18, 46)], 8), 3, 2, straw, (x, y) => (y % 5 === 0 ? -0.2 : 0)); }, "#2c1a02", 2);
    part(() => ell(k[0], k[1], 8, 7, ball(k[0], k[1], 8, 7, straw)), "#2c1a02", 2);
    line(k[0] - 4, k[1] - 2, k[0] + 4, k[1] + 3, "#8a5c12", 2);
    path([at(-2, 52), at(-4, 58)], "#e2b63c"); path([at(-2, 52), at(2, 58)], "#bc8a20"); path([at(18, 46), at(23, 51)], "#e2b63c");
  });
  function scene(t) {
    for (const s of strands) strand(s, t);
    stamp(tie);
    const k = at(1, 14);
    glint(k[0] - 3, k[1] - 4, 6 * flash(t, 12, 10));
    glint(46, 92, 6 * flash(t, 32, 12), "#fff7d0", "#766a7c");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_kozo_mulberry_bark_hi;
},
function(){
const hawaiian_ipu_heke_hi = (() => {
  // 二つのひょうたんを繋いだハワイ打楽器　12fps・48コマ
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

  const gourd = R("#240c04", "#421804", "#68280a", "#8e3e0e", "#b45a14", "#d47c20", "#eea23a", "#ffc868", "#ffe8b0");
  const cordR = R("#4a0610", "#8a1018", "#c22020", "#ee4a2c", "#ff8a54");
  const gold = R("#7a4c04", "#c08a0c", "#f4c524", "#ffe868");
  const mottle = (x, y) => (noise(x * 0.12, y * 0.09) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? -0.16 : 0);
  const ipu = bake(() => {
    // 下のひょうたん
    part(() => ell(80, 104, 44, 39, ball(80, 102, 47, 42, gourd, mottle)), "#160602", 2);
    // 彫り文様の帯
    const curve = (x, base) => base + Math.cos((x - 80) / 46 * 1.35) * 9 - 9;
    for (let x = 39; x <= 121; x++) {
      for (const [base, h] of [[104, 2], [122, 2]]) {
        const y = curve(x, base);
        rect(x, y, 1, h, "#421804"); px(x, y + h, "#eea23a");
      }
      const k = ((x - 39) % 14), tri = k < 7 ? k : 13 - k;
      const y = curve(x, 106);
      for (let j = 0; j <= tri * 1.3; j++) px(x, y + j + 1, j < 2 ? "#2c0e02" : "#421804");
      for (let j = 0; j <= (6 - tri) * 1.3; j++) px(x, curve(x, 121) - j, "#421804");
    }
    // 上のひょうたん
    part(() => ell(80, 50, 27, 25, ball(80, 48, 29, 28, gourd, mottle)), "#160602", 2);
    part(() => ell(80, 27, 10, 5, ball(80, 27, 11, 6, gourd.slice(2))), "#160602");
    ell(80, 27, 7, 3, "#240c04"); ell(80, 28, 5, 1.6, "#0c0200");
    // 接ぎ目の巻き
    part(() => poly([[62, 68], [98, 68], [101, 78], [59, 78]], cylX(59, 101, gourd.slice(1, 7), (x, y) => ((x + y * 2) % 6 < 2 ? -0.22 : 0.06))), "#160602", 2);
    line(60, 73, 100, 73, "#240c04");
    ell(66, 37, 7, 4, "#ffe8b0", -0.6); ell(63, 36, 3, 2, "#fffdf0", -0.6);
    ell(54, 83, 9, 5, "#ffe8b0", -0.7); ell(51, 82, 4, 2.4, "#fffdf0", -0.7);
    path(spline([[112, 120], [102, 132], [90, 138]], 8), "#b45a14", 2);
  });
  function scene(t) {
    const k = t % 24;
    const lift = k < 14 ? Math.round(Math.sin(k / 14 * Math.PI) * 11) : 0;
    const sq = k >= 14 && k < 17 ? 1 : 0;
    stamp(ipu, 0, sq * 2 - lift + 3);
    const dy = sq * 2 - lift + 3;
    const sw = wave(t, 24, -1) * 3;
    part(() => tube(spline([[98, 72 + dy], [118, 66 + dy], [131 + sw, 80 + dy], [129 + sw, 100 + dy], [119 + sw * 0.6, 98 + dy], [112, 82 + dy], [99, 76 + dy]], 12), 3.4, 3.4, cordR, (x, y) => ((x + y) % 5 < 2 ? -0.2 : 0)), "#2a0206", 2);
    part(() => ell(100, 74 + dy, 6, 6, ball(100, 74 + dy, 6, 6, gold)), "#2a1602");
    const bx = 130 + sw, by = 102 + dy;
    part(() => { for (let i = -3; i <= 3; i++) line(bx + i, by, bx + i * 2.2 + sw * 0.5, by + 14 + (i & 1) * 2, i & 1 ? "#f4c524" : "#c08a0c", 2); }, "#4a2c02");
    line(bx - 5, by, bx + 5, by, "#ee4a2c", 3);
    // 着地の音紋
    if (k >= 14) {
      const q = (k - 14) / 10;
      for (const d of [-1, 1]) {
        for (let i = 0; i < 2; i++) {
          const r = 17 + q * 12 + i * 9;
          if (i && q < 0.2) continue;
          const pts = [];
          for (let a = -0.45; a <= 0.45; a += 0.09) pts.push([80 + d * (Math.cos(a) * r + 26 - i * 2), 136 + Math.sin(a) * r * 0.55]);
          part(() => path(pts, q > 0.65 ? "#ffe8b0" : "#ffc040", q > 0.65 ? 2 : 3), "#8a4a06");
        }
      }
    }
    glint(56, 90 + dy, 6 * flash(t, 3, 9, 24));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hawaiian_ipu_heke_hi;
},
function(){
const ui_time_skip_dial_hi = (() => {
  // 太陽と月が入れ替わる時間経過待ちUI　12fps・48コマ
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

  const gold = R("#4a2804", "#7e4c08", "#b87c10", "#e4ac20", "#ffd648", "#fff09a", "#fffbe0");
  const day = R("#1a7ad8", "#2c98ea", "#48b4f6", "#70ccfc", "#9ce0ff", "#ccf0ff");
  const night = R("#0a0a2a", "#12144a", "#1e226a", "#2c348c", "#4450ae");
  const silver = R("#5a628a", "#8c96bc", "#bcc6e2", "#e4eaf8", "#ffffff");
  const cx = 82, cy = 84;
  const frame = bake(() => {
    part(() => {
      for (let y = -59; y <= 59; y++) for (let x = -59; x <= 59; x++) {
        const r = Math.hypot(x, y);
        if (r > 58.5 || r < 45) continue;
        const u = (r - 51.5) / 7, lit = (-x * 0.6 - y * 0.8) / r;
        px(cx + x, cy + y, tone(gold, 0.54 + lit * 0.3 * (u > 0 ? 1 : -0.7) - Math.abs(u) * 0.12 + (Math.abs(u) < 0.25 ? 0.14 : 0), cx + x, cy + y));
      }
    }, "#241002", 2);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 - Math.PI / 2, x = cx + Math.cos(a) * 52, y = cy + Math.sin(a) * 52;
      part(() => ell(x, y, 2.6, 2.6, ball(x, y, 3, 3, gold)), "#4a2804");
      px(x - 1, y - 1, "#fffbe0");
    }
  });
  function arrows(off) {
    for (const base of [0, Math.PI]) {
      const a0 = base + off - 0.55, a1 = base + off + 0.5;
      const pts = [];
      for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; pts.push([cx + Math.cos(a) * 63, cy + Math.sin(a) * 63]); }
      part(() => {
        tube(pts, 2, 4.5, silver);
        const c = Math.cos(a1), s = Math.sin(a1);
        const tip = [cx + Math.cos(a1 + 0.24) * 62, cy + Math.sin(a1 + 0.24) * 62];
        poly([[cx + c * 71, cy + s * 71], tip, [cx + c * 55, cy + s * 55]], grad(cx + c * 55 - 8, cy + s * 55 - 8, cx + c * 71 + 8, cy + s * 71 + 8, silver.slice(1).reverse()));
      }, "#1c2040", 2);
    }
  }
  function scene(t) {
    const ease = u => u * u * (3 - 2 * u);
    const half = t < 24 ? 0 : 1, k = t % 24;
    const rot = Math.PI * (half + ease(Math.max(0, Math.min(1, (k - 6) / 14))));
    const ca = Math.cos(rot), sa = Math.sin(rot);
    // 盤面
    part(() => {
      for (let y = -45; y <= 45; y++) for (let x = -45; x <= 45; x++) {
        const r = Math.hypot(x, y);
        if (r > 45.4) continue;
        const v = -x * sa + y * ca, shade = r > 41 ? 0.22 : 0;
        if (v < -1) px(cx + x, cy + y, tone(day, 0.94 + v / 62 - shade, cx + x, cy + y));
        else if (v > 1) px(cx + x, cy + y, tone(night, 0.86 - v / 56 - shade, cx + x, cy + y));
        else px(cx + x, cy + y, "#fff09a");
      }
    }, "#4a2804");
    const at = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    const sun = at(0, -23), moon = at(0, 23);
    part(() => {
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + t / 48 * TAU / 2;
        line(sun[0] + Math.cos(a) * 13, sun[1] + Math.sin(a) * 13, sun[0] + Math.cos(a) * 17, sun[1] + Math.sin(a) * 17, "#ffd648", 2);
      }
      ell(sun[0], sun[1], 10, 10, ball(sun[0], sun[1], 11, 11, gold.slice(2)));
    }, "#b86004");
    const cloud = at(-21, -15);
    part(() => { ell(cloud[0], cloud[1], 9, 4, "#ffffff"); ell(cloud[0] - 2, cloud[1] - 3, 5, 4, "#ffffff"); ell(cloud[0] + 5, cloud[1] - 1, 4, 3, "#e8f8ff"); }, "#5aa4d8");
    part(() => {
      for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) {
        if (Math.hypot(x, y) > 12.4 || Math.hypot(x - 7, y + 4) < 11) continue;
        px(moon[0] + x, moon[1] + y, tone(silver, 0.86 - (x + y) / 40, moon[0] + x, moon[1] + y));
      }
    }, "#3a4478");
    for (const [u, v, p] of [[-24, 15, 0], [22, 18, 9], [-10, 34, 17], [28, 7, 5], [12, 36, 13]]) {
      const [x, y] = at(u, v), r = (t + p) % 16 < 8 ? 2 : 1;
      rect(x - r, y, r * 2 + 1, 1, "#e4eaf8"); rect(x, y - r, 1, r * 2 + 1, "#e4eaf8");
    }
    path([[cx - 32, cy - 22], [cx - 24, cy - 31], [cx - 14, cy - 36]], "#ffffff", 2);
    stamp(frame);
    arrows(t / 48 * Math.PI - 0.1);
    part(() => poly([[cx - 9, 20], [cx + 9, 20], [cx, 37]], grad(cx - 9, 20, cx + 9, 30, R("#ff8a66", "#f23c30", "#b01018"))), "#3a0208", 2);
    ell(cx - 3, 23, 3, 1.4, "#ffd0c0");
    glint(cx - 35, cy - 36, 7 * flash(t, 0, 10, 24));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_time_skip_dial_hi;
},
function(){
const quarry_narrow_loco_hi = (() => {
  // 採石場を走る小さな緑の背低蒸気車　12fps・48コマ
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

  const green = R("#04241a", "#084030", "#0e6044", "#168258", "#28a46c", "#52c888", "#96e6b0");
  const iron = R("#0c0c16", "#1a1a2a", "#2c2e42", "#44485e", "#666c86", "#9aa0b8");
  const brass = R("#4a2a04", "#80500a", "#bc8414", "#e8b428", "#ffdc5c", "#fff4b0");
  const red = R("#3c0408", "#700c10", "#a81a18", "#d83424", "#f86844");
  const steam = R("#9ca6c8", "#c8d0e8", "#e8ecfa", "#ffffff");
  const stone = R("#3c3844", "#5e5a66", "#86828c", "#b0acb0", "#d6d2cc");
  const loco = bake(() => {
    // 台枠
    part(() => rect(18, 112, 126, 11, cylY(112, 123, red)), "#1c0204", 2);
    part(() => { rect(14, 112, 8, 13, cylY(112, 125, iron)); rect(142, 114, 7, 9, cylY(114, 123, iron)); ell(13, 118, 3, 5, ball(13, 118, 3, 5, iron)); }, "#05050a");
    // 運転室
    part(() => {
      rect(98, 62, 8, 50, cylX(98, 106, green));
      rect(133, 62, 9, 50, cylX(133, 142, green));
      slab([[98, 88], [142, 88], [142, 112], [98, 112]], green, 0.5, 3);
    }, "#021810", 2);
    part(() => rect(106, 63, 27, 25, grad(106, 63, 133, 88, R("#0c0c16", "#1a1a2a", "#2c2e42"))), null);
    part(() => { rod(116, 88, 122, 72, 2, 2, brass); ell(123, 70, 3.4, 3.4, ball(123, 70, 3.4, 3.4, red)); ell(112, 77, 4, 4, ball(112, 77, 4, 4, brass)); }, "#05050a");
    px(111, 76, "#1a1a2a");
    part(() => poly(spline([[90, 64], [96, 54], [120, 50], [144, 54], [150, 64], [90, 64]], 8), cylY(50, 66, green)), "#021810", 2);
    line(94, 62, 146, 62, "#e8b428", 2);
    line(101, 92, 139, 92, "#ffdc5c"); line(101, 108, 139, 108, "#bc8414");
    part(() => ell(120, 100, 8, 5, ball(120, 100, 8, 5, brass)), "#2a1602");
    line(116, 100, 124, 100, "#4a2a04");
    // ボイラー
    part(() => rect(36, 76, 62, 34, cylY(76, 110, green)), "#021810", 2);
    for (const x of [52, 76]) { rect(x, 76, 4, 34, cylY(76, 110, brass)); rect(x + 4, 76, 1, 34, "#04241a"); }
    part(() => rect(24, 76, 17, 34, cylY(76, 110, iron)), "#05050a", 2);
    part(() => ell(25, 93, 7, 19, ball(25, 90, 9, 21, iron)), "#05050a", 2);
    for (let a = 0; a < 8; a++) px(25 + Math.cos(a * TAU / 8) * 5, 93 + Math.sin(a * TAU / 8) * 15, "#9aa0b8");
    line(24, 93, 29, 93, "#e8b428", 2);
    part(() => rect(26, 66, 10, 9, cylX(26, 36, iron)), "#05050a");
    part(() => ell(31, 66, 7, 6, ball(31, 66, 7, 6, brass)), "#2a1602");
    part(() => ell(31, 66, 3.6, 3.2, "#fffbd0"), "#4a2a04");
    // 煙突
    part(() => { poly([[45, 76], [61, 76], [58, 68], [48, 68]], cylX(45, 61, brass)); rect(48, 56, 10, 13, cylX(48, 58, brass)); poly([[43, 49], [63, 49], [60, 57], [46, 57]], cylX(43, 63, brass)); }, "#2a1602", 2);
    ell(53, 49, 9, 2, "#4a2a04");
    // 蒸気だめと汽笛
    part(() => { rect(66, 68, 17, 10, cylX(66, 83, brass)); ell(74, 68, 8.5, 7, ball(74, 68, 9, 8, brass)); }, "#2a1602", 2);
    part(() => { rect(88, 66, 3, 11, cylX(88, 91, brass)); ell(89, 65, 3, 3, ball(89, 65, 3, 3, brass)); }, "#2a1602");
    path([[41, 82], [95, 82]], "#96e6b0");
    path([[40, 88], [94, 88]], "#fff4b0");
    for (let x = 24; x < 140; x += 9) { px(x, 116, "#f86844"); px(x, 117, "#3c0408"); }
  });
  const track = bake(() => {
    for (let x = 19; x < 140; x += 17) part(() => slab([[x, 144], [x + 11, 144], [x + 11, 153], [x, 153]], R("#2a1406", "#4c2a0e", "#704418", "#946026", "#b8823a"), 0.55, 2), "#140802");
    for (let i = 0; i < 60; i++) {
      const x = 19 + i * 2.1, y = 148 + hash(i, 5) * 3;
      part(() => ell(x, y, 2 + hash(i, 1) * 2, 2, ball(x, y, 3, 2, stone)), "#24202c");
    }
    part(() => rect(15, 141, 133, 5, cylY(141, 146, R("#44485e", "#666c86", "#9aa0b8", "#d6dcec"))), "#0c0c16");
  });
  function wheel(x, y, r, a) {
    part(() => ell(x, y, r, r, ball(x, y, r, r, iron)), "#05050a", 2);
    part(() => ell(x, y, r - 4, r - 4, "#0c0c16"), null);
    part(() => { for (let i = 0; i < 6; i++) rod(x, y, x + Math.cos(a + i * TAU / 6) * (r - 4), y + Math.sin(a + i * TAU / 6) * (r - 4), 1.3, 1.3, red); }, null);
    part(() => ell(x, y, 4, 4, ball(x, y, 4, 4, brass)), "#2a1602");
  }
  function scene(t) {
    stamp(track);
    const bob = t % 8 < 4 ? 0 : 1;
    stamp(loco, 0, bob);
    const a = t / 48 * TAU * 2;
    const ws = [[46, 127, 14], [80, 127, 14], [120, 127, 14]];
    for (const [x, y, r] of ws) wheel(x, y, r, a);
    const px0 = Math.cos(a) * 7, py0 = Math.sin(a) * 7;
    part(() => rod(46 + px0, 127 + py0, 120 + px0, 127 + py0, 2.6, 2.6, R("#5a6078", "#8c92aa", "#c2c8da", "#f4f6ff")), "#14182c");
    part(() => rod(24, 122, 46 + px0, 127 + py0, 2, 2, iron), "#05050a");
    for (const [x] of ws) part(() => ell(x + px0, 127 + py0, 2.6, 2.6, brass[4]), "#2a1602");
    part(() => slab([[18, 101], [42, 101], [42, 113], [18, 113]], iron, 0.5, 3), "#05050a", 2);
    // 蒸気の輪
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48;
      const u = k / 48, x = 53 + u * u * 46, y = 42 - u * 22, rx = 5 + u * 11, ry = 3 + u * 7;
      part(() => {
        const w = u > 0.72 ? 1.8 : 3.4;
        for (let q = 0; q < 64; q++) {
          if (u > 0.8 && q % 16 < 5) continue;
          const b = q / 64 * TAU;
          ell(x + Math.cos(b) * rx, y + Math.sin(b) * ry, w / 1.6, w / 1.6, tone(steam, 0.8 - Math.sin(b) * 0.4, q, i));
        }
      }, "#6c769c");
    }
    glint(70, 66 + bob, 6 * flash(t, 14, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return quarry_narrow_loco_hi;
},
function(){
const caribbean_gingerbread_villa_hi = (() => {
  // 白い木彫り縁飾りの南国カラフル邸　12fps・48コマ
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

  const mint = R("#0c5a54", "#168478", "#26ac98", "#48ccb0", "#7ee4c8", "#b8f6e0");
  const coral = R("#701424", "#a42434", "#d43c48", "#f26260", "#ff9280", "#ffc0a8");
  const lace = R("#8a92b8", "#b8c0dc", "#e0e6f6", "#ffffff");
  const roof = R("#40101c", "#681a26", "#922834", "#ba3c3e", "#dc5c48", "#f4885c");
  const teal = R("#06343c", "#0a5460", "#127a82", "#22a0a0", "#4cc4bc");
  const leaf = R("#06301a", "#0c4e24", "#187030", "#2c943a", "#54bc44", "#92e060");
  const sun = R("#8a5a08", "#d89a14", "#ffc830", "#ffe680", "#fff8c8");
  const planks = (x, y) => (y % 5 === 0 ? -0.2 : y % 5 === 1 ? 0.08 : 0) + (hash(x >> 3, y) - 0.5) * 0.05;
  function lacing(x0, x1, y) {
    part(() => {
      rect(x0, y, x1 - x0, 4, "#ffffff");
      for (let x = x0 + 3; x < x1 - 2; x += 7) { ell(x, y + 5, 3, 3, "#ffffff"); rect(x - 1, y + 8, 2, 2, "#e0e6f6"); }
    }, "#4c5484");
    for (let x = x0 + 3; x < x1 - 2; x += 7) { px(x, y + 5, "#4c5484"); px(x - 1, y + 5, "#8a92b8"); px(x + 3, y + 2, "#8a92b8"); }
  }
  const house = bake(() => {
    // 地面
    part(() => slab([[16, 142], [142, 142], [147, 150], [12, 150]], R("#5c3c14", "#8c6424", "#b88c40", "#dcb464", "#f4d890"), 0.6, 2, (x, y) => (hash(x, y) - 0.5) * 0.24), "#2c1a06", 2);
    // 2階
    part(() => rect(36, 56, 86, 32, grad(36, 60, 130, 96, mint.slice(1).reverse(), planks)), "#043430", 2);
    // 1階
    part(() => rect(32, 92, 94, 46, grad(32, 96, 134, 146, coral.slice(1).reverse(), planks)), "#400814", 2);
    part(() => rect(30, 136, 98, 7, cylY(136, 143, R("#5e5a70", "#8c889c", "#b8b4c4", "#e4e0ec"), (x, y) => (x % 11 === 0 ? -0.3 : 0))), "#24202c");
    // 屋根
    part(() => poly([[79, 11], [130, 56], [28, 56]], (x, y) => {
      const row = Math.floor((y - 11) / 6), u = ((x + (row & 1) * 4) % 8 + 8) % 8, v = (y - 11) % 6;
      return tone(roof, 0.68 - (x - 79) / 150 - (v > 3 && (u < 1.5 || u > 6.5) ? 0.3 : 0) - (v === 5 ? 0.2 : 0) + (v === 0 ? 0.14 : 0), x, y);
    }), "#22060e", 2);
    part(() => { for (const d of [-1, 1]) rod(79, 12, 79 + d * 54, 58, 3.6, 3.6, lace); }, "#4c5484");
    part(() => {
      for (const d of [-1, 1]) for (let i = 1; i < 10; i++) {
        const x = 79 + d * i * 5.4, y = 17 + i * 4.6;
        ell(x, y, 3, 3, "#ffffff");
      }
    }, "#4c5484");
    for (const d of [-1, 1]) for (let i = 1; i < 10; i++) px(79 + d * i * 5.4, 18 + i * 4.6, "#4c5484");
    part(() => { rod(79, 9, 79, 16, 2, 2, lace); ell(79, 9, 3, 3, ball(79, 9, 3, 3, sun)); }, "#4c5484");
    // 丸窓
    part(() => ell(79, 37, 10, 10, "#ffffff"), "#4c5484", 2);
    ell(79, 37, 7, 7, grad(72, 30, 86, 44, R("#c8f0ff", "#68bcee", "#2c78c0")));
    line(79, 30, 79, 44, "#ffffff", 1); line(72, 37, 86, 37, "#ffffff", 1); px(75, 33, "#ffffff"); px(76, 33, "#ffffff");
    for (const d of [-1, 1]) part(() => ell(79 + d * 17, 46, 3, 3, "#ffffff"), "#4c5484");
    lacing(30, 130, 55);
    // ベランダの庇
    part(() => poly([[30, 88], [128, 88], [138, 100], [20, 100]], (x, y) => tone(roof, 0.74 - (y - 88) / 30 - (x % 9 === 0 ? 0.3 : 0) + (x % 9 === 1 ? 0.12 : 0), x, y)), "#22060e", 2);
    // 扉
    part(() => rect(68, 111, 22, 25, cylX(68, 90, teal)), "#02161c", 2);
    part(() => ell(79, 111, 11, 6, "#ffe680"), "#02161c");
    for (const a of [-1.1, -0.4, 0.4, 1.1]) line(79, 113, 79 + Math.sin(a) * 9, 113 - Math.cos(a) * 5, "#d89a14");
    line(79, 115, 79, 135, "#06343c");
    for (const x of [71, 82]) for (const y of [118, 127]) slab([[x, y], [x + 5, y], [x + 5, y + 6], [x, y + 6]], teal, 0.6, 1);
    ell(76, 125, 1.4, 1.4, "#ffc830"); ell(82, 125, 1.4, 1.4, "#ffc830");
    // 1階の窓
    for (const x of [40, 101]) {
      part(() => rect(x, 112, 17, 17, "#ffffff"), "#400814", 2);
      rect(x + 2, 114, 13, 13, grad(x + 2, 114, x + 15, 127, R("#fff8c8", "#ffc830", "#d89a14")));
      line(x + 8, 114, x + 8, 126, "#ffffff"); line(x + 2, 120, x + 14, 120, "#ffffff");
    }
    // 柱と手すり
    for (const x of [27, 62, 96, 131]) {
      part(() => rect(x - 2, 100, 5, 40, cylX(x - 2, x + 3, lace)), "#4c5484");
      part(() => { for (const d of [-1, 1]) { const q = x + d * 5; if (q > 24 && q < 135) { ell(q, 104, 3, 3, "#ffffff"); px(x + d * 8, 101, "#ffffff"); px(x + d * 3, 108, "#ffffff"); } } }, "#4c5484");
    }
    lacing(21, 137, 99);
    for (const [a, b] of [[29, 61], [98, 130]]) {
      part(() => { rect(a, 128, b - a, 2, "#ffffff"); for (let x = a + 2; x < b; x += 5) rect(x, 130, 2, 7, "#e0e6f6"); }, "#4c5484");
    }
    part(() => slab([[64, 138], [94, 138], [97, 144], [61, 144]], lace, 0.6, 2), "#4c5484");
  });
  function scene(t) {
    stamp(house);
    const s = wave(t, 24);
    // 2階の窓と鎧戸
    for (const x of [46, 94]) {
      part(() => rect(x, 66, 18, 20, "#ffffff"), "#043430", 2);
      rect(x + 2, 68, 14, 16, grad(x + 2, 68, x + 16, 84, R("#c8f0ff", "#68bcee", "#2c78c0", "#1a5090")));
      line(x + 9, 68, x + 9, 83, "#ffffff", 1); line(x + 2, 75, x + 15, 75, "#ffffff"); line(x + 4, 73, x + 7, 70, "#ffffff");
      for (const d of [-1, 1]) {
        const w = Math.round(8 + s * d * 2), hx = d < 0 ? x - 2 : x + 20;
        const x0 = d < 0 ? hx - w : hx;
        part(() => rect(x0, 65, w, 22, (i, j) => tone(coral, (j % 4 === 0 ? 0.28 : j % 4 === 1 ? 0.82 : 0.6) - (d > 0 ? 0.12 : 0), i, j)), "#400814", 2);
      }
      part(() => rect(x - 2, 87, 22, 3, "#ffffff"), "#4c5484");
    }
    // 軒飾りの影
    const sh = Math.round(s * 1.5);
    for (let x = 36; x < 122; x++) if ((x + sh + 70) % 7 < 4) { px(x, 65, "#168478"); if ((x + sh + 70) % 7 > 0 && (x + sh + 70) % 7 < 3) px(x, 66, "#168478"); }
    for (let x = 34; x < 124; x++) if ((x - sh + 70) % 7 < 4) { px(x, 110, "#a42434"); }
    // ヤシと花
    const sway = wave(t, 48) * 4;
    part(() => tube(spline([[138, 144], [141, 116], [137 + sway * 0.4, 92], [133 + sway, 74]], 8), 4, 2.4, R("#3c2008", "#603810", "#8c581c", "#b47c30", "#d8a450"), (x, y) => (y % 6 === 0 ? -0.25 : 0)), "#180a02", 2);
    for (const [dx, dy, lift] of [[-20, 6, -12], [-14, -12, -16], [3, -18, -14], [15, -8, -14], [14, 14, -8]]) {
      const x = 133 + sway, y = 74;
      const pts = spline([[x, y], [x + dx * 0.5, y + dy * 0.5 + lift * 0.5], [x + dx + sway * 0.5, y + dy]], 9);
      part(() => { for (let i = 0; i < pts.length; i++) { const r = Math.sin((i + 1) / (pts.length + 1) * Math.PI) * 5; line(pts[i][0], pts[i][1], pts[i][0] - 1, pts[i][1] + r, leaf[2 + (i % 2)], 2); line(pts[i][0], pts[i][1], pts[i][0], pts[i][1] - r * 0.4, leaf[4], 2); } path(pts, leaf[5]); }, "#021808");
    }
    part(() => { ell(132 + sway, 76, 3, 3, "#8c581c"); ell(137 + sway, 77, 3, 3, "#603810"); }, "#180a02");
    for (const [x, y] of [[20, 137], [31, 140], [118, 141]]) {
      part(() => { ell(x, y, 8, 6, ball(x, y, 9, 7, leaf)); ell(x + 6, y + 3, 6, 4, ball(x + 6, y + 3, 6, 4, leaf)); }, "#021808", 2);
      part(() => { ell(x - 2, y - 3, 2.4, 2.4, "#ff74a8"); ell(x + 6, y + 1, 2, 2, "#ffc830"); }, "#701430");
      px(x - 2, y - 3, "#fff8c8");
    }
    glint(79, 10, 4 * flash(t, 8, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return caribbean_gingerbread_villa_hi;
}
]);
