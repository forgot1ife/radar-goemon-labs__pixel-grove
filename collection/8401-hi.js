window.pixelBatch("8401-hi",[
function(){
const electric_fruit_peeler_spin_hi = (() => {
  // 林檎を回して皮を剥く電動皮むき機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const soft = (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.1;
  const brushed = (x, y) => (noise(x / 14, y / 1.2) - 0.5) * 0.18;
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylV(x0, x1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylH(y0, y1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (y - y0) / (y1 - y0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function lin(x0, y0, x1, y1, r, tex = none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) + tex(x, y), x, y);
  }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  function spline(p, n = 10) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, f, w = 1) { path(spline(p), f, w); }
  // 折れ線に沿った丸い管（半径 r0→r1）
  function tube(p, r0, r1, r, tex = none) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + (Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || 0.001));
    const total = lens[p.length - 1], m = Math.max(r0, r1) + 1, hit = new Map();
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], L = lens[i] - lens[i - 1];
      for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
          let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (L * L);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, w = r0 + (r1 - r0) * (lens[i - 1] + t * L) / total + 0.3, k = (ex * ex + ey * ey) / (w * w);
          if (k > 1) continue;
          const key = y * 1024 + x, old = hit.get(key);
          if (!old || k < old[0]) hit.set(key, [k, ex / w, ey / w, x, y]);
        }
      }
    }
    for (const [k, nx, ny, x, y] of hit.values()) {
      const l = 0.12 + 0.84 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * Math.sqrt(1 - k));
      px(x, y, tone(r, l + tex(x, y), x, y));
    }
  }
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const WHITE = R("6a6c8a 9ea2bc c9cddd e8ebf4 ffffff"), SILVER = R("33384e 5d6782 929db6 c7d0e0 f6f9ff");
  const RED = R("4e0a1e 801226 b31c2c e0342e f9653c ffa267"), FLESH = R("b98a48 dcb366 f2d68c fcecb4 fffbe0");
  const LEAF = R("1e4a2a 2f7a34 56aa3c 9ad85a"), WOOD = R("3a1c14 693420 9a5830");
  function apple(f) {
    const cx = 66, cy = 70, rx = 38, ry = 35, spin = f / 48 * TAU;
    part(() => {
      for (let y = cy - ry - 1; y <= cy + ry + 1; y++) {
        for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const dimple = Math.max(0, 1 - Math.abs(u) * 3.2) * (v < 0 ? 0.13 : 0.06);
          if (u * u + v * v > 1 - dimple * 2) continue;
          const w = Math.sqrt(Math.max(0.02, 1 - v * v));
          const lon = Math.asin(Math.max(-1, Math.min(1, u / w))) + spin;
          const turn = ((lon / TAU) % 1 + 1) % 1;
          const edge = -0.02 + turn * 0.2;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
          if (v < edge) {
            const facet = ((v * 6.5 + turn) % 1 + 1) % 1;
            px(x, y, tone(FLESH, l * 0.8 + 0.22 + (facet < 0.14 ? -0.17 : facet < 0.26 ? 0.1 : 0) + (hash(x, y) - 0.5) * 0.08, x, y));
          } else {
            const streak = noise(lon * 9, v * 2.5) - 0.5;
            const dotted = noise(lon * 17, v * 19) > 0.8 ? 0.2 : 0;
            px(x, y, tone(RED, l + streak * 0.22 + dotted - (v - edge < 0.05 ? 0.2 : 0), x, y));
          }
        }
      }
      ell(cx - 17, cy - 17, 6, 4, "#fffef2", -0.6);
      px(cx - 9, cy - 23, "#ffffff"); px(cx - 22, cy - 8, "#ffffff");
    }, "#3c0a1c");
  }
  function ribbon(f) {
    const front = [], phase = f / 48 * TAU * 2;
    for (let i = 0; i <= 38; i++) {
      const s = i / 38, a = s * TAU * 3.2 - phase;
      front.push([98 - s * 6 + Math.sin(a) * (7 + 9 * s), 74 + s * 66 + Math.cos(a) * 4, Math.cos(a)]);
    }
    for (const side of [false, true]) {
      part(() => {
        for (let i = 1; i < front.length; i++) {
          const p = front[i - 1], q = front[i];
          if ((q[2] >= 0) !== side) continue;
          const w = 4.2 - i / 19;
          tube([p, q], w, w, side ? RED : FLESH);
        }
      }, "#4a0c1e", side);
    }
  }
  function scene(f, a) {
    still("column", () => {
      poly([[118, 24], [133, 24], [135, 132], [117, 132]], cylV(117, 135, WHITE));
      for (let y = 44; y < 120; y += 6) rect(127, y, 5, 2, "#8a90ac");
      rect(121, 30, 3, 96, "#ffffff");
    }, "#373552");
    part(() => { ell(126, 20, 10, 9, sph(126, 20, 10, 9, RED)); ell(123, 17, 2, 2, "#ffd8c8"); }, "#3c0a1c");
    still("base", () => {
      poly([[22, 132], [142, 132], [148, 140], [148, 146], [142, 150], [22, 150], [16, 146], [16, 140]], lin(40, 132, 60, 160, WHITE, soft));
      rect(20, 139, 124, 1, "#ffffff");
      rect(28, 150, 12, 4, "#4a4c68"); rect(122, 150, 12, 4, "#4a4c68");
      ell(34, 144, 5, 4, sph(34, 144, 5, 4, LEAF)); px(32, 142, "#e8ffd0");
      for (let x = 48; x < 70; x += 4) rect(x, 143, 2, 4, "#9ea2bc");
    }, "#373552");
    still("spindle", () => {
      poly([[62, 102], [70, 102], [71, 133], [61, 133]], cylV(61, 71, SILVER, brushed));
      ell(66, 132, 14, 5, cylV(52, 80, SILVER));
      for (const x of [56, 66, 76]) poly([[x - 2, 107], [x, 96], [x + 2, 107]], cylV(x - 2, x + 2, SILVER));
      rect(52, 106, 29, 4, cylH(106, 110, SILVER));
    }, "#26283e");
    apple(f);
    part(() => {
      tube([[64, 36], [66, 28], [70, 21]], 2.6, 1.8, WOOD);
      poly([[70, 30], [78, 19], [91, 17], [96, 22], [86, 31], [76, 33]], lin(72, 18, 92, 34, LEAF));
      curve([[71, 30], [80, 25], [93, 21]], "#c8f080");
    }, "#1c2c1c");
    const step = Math.floor((f % 24) / 2);
    still("ribbon" + step, () => ribbon(step * 2), null, false);
    const bob = Math.round(Math.sin(a * 2) * 1.6);
    part(() => {
      tube([[121, 62], [112, 58 + bob], [103, 68 + bob]], 3.4, 3, SILVER, brushed);
      ell(120, 62, 6, 6, sph(120, 62, 6, 6, SILVER)); px(119, 61, "#232338"); px(120, 62, "#232338"); px(121, 63, "#232338");
      poly([[97, 63 + bob], [106, 66 + bob], [105, 88 + bob], [97, 85 + bob]], lin(97, 63, 108, 80, SILVER, brushed));
      line(99, 68 + bob, 99, 82 + bob, "#ffffff"); line(102, 69 + bob, 102, 83 + bob, "#333850", 2);
    }, "#1c1e32");
    twink(f, 6, 98, 62, 6); twink(f, 28, 46, 50, 5, "#ffd0a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_fruit_peeler_spin_hi;
},
function(){
const watercolor_masking_pen_hi = (() => {
  // 絵の具を弾く青いマスキング液ペン　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const soft = (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.1;
  const brushed = (x, y) => (noise(x / 14, y / 1.2) - 0.5) * 0.18;
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  // 折れ線に沿った丸い管（半径 r0→r1）
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const BODY = R("6c7090 a2a8c2 cdd3e4 ebf0fa ffffff"), AQUA = R("0a4268 0c6c9c 1aa2c8 46d0e4 9cf0f4 e8ffff");
  const METAL = R("2c3048 59627e 8f9ab4 c9d2e4 ffffff");
  const at = (s, o = 0) => [44 + s * 96 + o * 0.66, 108 - s * 90 + o * 0.73];
  const band = (s0, s1, w, fill) => poly([at(s0, -w), at(s1, -w), at(s1, w), at(s0, w)], fill);
  const across = (w, r, tex = none) => (x, y) => {
    const u = Math.max(-1, Math.min(1, ((x - 44) * 0.66 + (y - 108) * 0.73) / w));
    return tone(r, 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.76 * Math.sqrt(1 - u * u)) + tex(x, y), x, y);
  };
  function scene(f, a) {
    still("barrel", () => {
      band(0.14, 0.76, 13, across(13, BODY, soft));
      path([at(0.17, -8), at(0.73, -8)], "#ffffff", 2);
      band(0.3, 0.56, 12, across(13, AQUA));
      path([at(0.32, -7), at(0.54, -7)], "#d8ffff");
      const d = at(0.43, 1);
      ell(d[0], d[1], 6, 6, "#ffffff"); poly([at(0.43, -5), at(0.54, 1), at(0.43, 7)], "#ffffff");
      ell(d[0] + 1, d[1] + 1, 3, 3, sph(d[0], d[1], 4, 4, AQUA));
      for (let s = 0.6; s < 0.73; s += 0.035) path([at(s, -11), at(s, 11)], "#9aa0bc");
    }, "#2a2c4a");
    still("cap", () => {
      band(0.76, 1.0, 15, across(15, AQUA));
      const e = at(1.0);
      ell(e[0], e[1], 15, 6, across(15, AQUA), 0.835);
      band(0.76, 0.8, 16, across(16, METAL, brushed));
      path([at(0.82, -10), at(0.96, -10)], "#e8ffff", 2);
      band(0.83, 1.05, 3, across(3, AQUA));
      for (let k = 0; k < 3; k++) path([at(0.85 + k * 0.045, 6), at(0.85 + k * 0.045, 13)], "#0c6c9c", 2);
    }, "#0a2444");
    still("grip", () => {
      poly([at(0.02, -5), at(0.14, -11), at(0.14, 11), at(0.02, 5)], across(10, AQUA));
      for (let s = 0.05; s < 0.13; s += 0.028) path([at(s, -6), at(s, 7)], "#0c6c9c");
      band(0.135, 0.165, 14, across(14, METAL));
      band(-0.035, 0.02, 4, across(4, METAL, brushed));
      path([at(-0.035), at(-0.13)], "#8f9ab4", 2);
      path([at(-0.04, -1), at(-0.12, -1)], "#f4f8ff");
    }, "#1c2040");
    // 描かれていく防染液の線
    const head = Math.min(1, f / 30), tail = f < 36 ? 0 : (f - 36) / 12;
    const stroke = s => [30 + s * 104, 140 + Math.sin(s * 9) * 6 - s * 6];
    if (head > tail) part(() => {
      for (let s = tail; s <= head; s += 0.008) {
        const p = stroke(s), r = 3.2 + Math.sin(s * 23) * 0.8;
        ell(p[0], p[1], r, r, "#38b8d8");
      }
      for (let s = tail; s <= head; s += 0.008) { const p = stroke(s); ell(p[0], p[1] - 1, 1.6, 1.4, "#96ecf2"); }
      for (let s = tail + 0.03; s < head - 0.03; s += 0.13) { const p = stroke(s); rect(p[0], p[1] - 2, 3, 1, "#ffffff"); }
      const h = stroke(head);
      ell(h[0], h[1], 5, 4.5, sph(h[0], h[1], 5, 5, AQUA));
    }, "#0c5c84");
    // ぽとりと落ちる液滴
    const t = f % 16, tip = at(-0.14);
    const y = tip[1] + 2 + (t < 7 ? 0 : (t - 7) * (t - 7) * 0.22);
    const x = tip[0] - 1, r = t < 7 ? 1.5 + t * 0.55 : 5;
    if (y < 136) part(() => {
      poly([[x - r * 0.8, y + r * 0.4], [x, y - r * 1.2], [x + r * 0.8, y + r * 0.4]], "#46d0e4");
      ell(x, y + r * 0.7, r, r, sph(x, y + r * 0.7, r, r, AQUA));
      px(x - 2, y, "#ffffff");
    }, "#0c5c84", false);
    else for (const s of [-1, 1]) part(() => ell(x + s * (8 + (t % 4) * 2), 132 - (t % 4), 1.5, 1.5, "#9cf0f4"), "#0c5c84", false);
    twink(f, 4, 118, 46, 7, "#9cf0f4", "#0c6c9c"); twink(f, 24, 62, 56, 5, "#9cf0f4", "#0c6c9c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return watercolor_masking_pen_hi;
},
function(){
const revolving_lazy_susan_table_hi = (() => {
  // 中央に回転ガラス盤が乗る丸円卓　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const soft = (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.1;
  const woodH = (x, y) => { const w = (y + noise(x / 22, y / 9) * 9) % 6; return (w < 1.2 ? -0.17 : w < 2.2 ? 0.07 : 0) + (noise(x / 9, y / 1.5) - 0.5) * 0.14; };
  const woodV = (x, y) => woodH(y, x);
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylV(x0, x1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function flat(r, l, tex = none) { return (x, y) => tone(r, l + tex(x, y), x, y); }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  function spline(p, n = 10) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, f, w = 1) { path(spline(p), f, w); }
  // 折れ線に沿った丸い管（半径 r0→r1）
  function tube(p, r0, r1, r, tex = none) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + (Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || 0.001));
    const total = lens[p.length - 1], m = Math.max(r0, r1) + 1, hit = new Map();
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], L = lens[i] - lens[i - 1];
      for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
          let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (L * L);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, w = r0 + (r1 - r0) * (lens[i - 1] + t * L) / total + 0.3, k = (ex * ex + ey * ey) / (w * w);
          if (k > 1) continue;
          const key = y * 1024 + x, old = hit.get(key);
          if (!old || k < old[0]) hit.set(key, [k, ex / w, ey / w, x, y]);
        }
      }
    }
    for (const [k, nx, ny, x, y] of hit.values()) {
      const l = 0.12 + 0.84 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * Math.sqrt(1 - k));
      px(x, y, tone(r, l + tex(x, y), x, y));
    }
  }
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const ROSE = R("240810 46101a 6e1c22 992c28 bd4a32 dc7548 f0a468"), PORC = R("7c86b0 b6c2dc e2eaf6 ffffff");
  const BLUE = R("172a6c 2c52aa 5c8ade"), TEA = R("4a7a30 86b840 c8e870"), BUN = R("b0763c e0ac62 f8d494 fff0c8"), GOLD = R("7a4a10 c08a24 f0c448 fff2a0");
  function legs() {
    for (const s of [-1, 1]) tube(spline([[82 + s * 10, 98], [82 + s * 22, 122], [82 + s * 38, 138], [82 + s * 52, 144]]), 7, 4.5, ROSE, woodV);
    poly([[70, 90], [94, 90], [90, 112], [98, 134], [82, 142], [66, 134], [74, 112]], cylV(66, 98, ROSE, woodV));
    ell(82, 112, 13, 5, cylV(69, 95, GOLD));
    tube([[82, 132], [82, 148]], 7, 8, ROSE, woodV);
  }
  function top() {
    for (let x = 10; x <= 154; x++) {
      const u = (x - 82) / 72, w = Math.sqrt(Math.max(0, 1 - u * u));
      for (let y = Math.round(72 + 33 * w); y <= Math.round(72 + 33 * w) + 11; y++) px(x, y, cylV(10, 154, ROSE, woodH));
    }
    ell(82, 72, 72, 33, (x, y) => {
      const u = (x - 82) / 72, v = (y - 72) / 33, d = Math.sqrt(u * u + v * v);
      const ring = ((d * 17 + noise(x / 13, y / 6) * 2.6) % 2);
      let l = 0.58 - u * 0.16 - v * 0.14 + (ring < 0.45 ? -0.14 : 0) + (noise(x / 3, y / 1.4) - 0.5) * 0.1;
      if (d > 0.9) l += d > 0.96 ? (v > 0 ? 0.26 : 0.1) : -0.22;
      return tone(ROSE, l, x, y);
    });
    for (let x = 16; x < 150; x += 9) { const u = (x - 82) / 72; rect(x, 78 + 33 * Math.sqrt(1 - u * u), 3, 2, "#e0a040"); }
  }
  function teapot(x, y) {
    part(() => {
      tube([[x + 9, y - 6], [x + 17, y - 9], [x + 19, y - 16]], 3, 2, PORC);
      curve([[x - 9, y - 12], [x - 17, y - 11], [x - 16, y - 3], [x - 9, y - 2]], "#c4d0e8", 3);
      ell(x, y - 7, 12, 10, sph(x, y - 7, 12, 10, PORC));
      curve([[x - 11, y - 8], [x - 4, y - 5], [x + 4, y - 9], [x + 11, y - 6]], "#2c52aa", 2);
      for (const k of [-6, 1, 7]) { ell(x + k, y - 3, 1.6, 1.6, "#2c52aa"); px(x + k, y - 3, "#e2eaf6"); }
      ell(x, y - 16, 6, 3, sph(x, y - 16, 6, 3, PORC)); ell(x, y - 20, 2, 2, sph(x, y - 20, 2, 2, GOLD));
    }, "#1c1c40");
  }
  function cup(x, y) {
    part(() => {
      poly([[x - 7, y - 10], [x + 7, y - 10], [x + 4, y], [x - 4, y]], cylV(x - 7, x + 7, PORC));
      ell(x, y - 10, 7, 3, "#f8fbff"); ell(x, y - 10, 5, 2, sph(x, y - 10, 5, 2, TEA));
      rect(x - 5, y - 6, 11, 2, cylV(x - 6, x + 6, BLUE));
    }, "#1c1c40");
  }
  function buns(x, y) {
    part(() => {
      ell(x, y - 1, 16, 6, cylV(x - 16, x + 16, PORC)); ell(x, y - 2, 12, 4, "#8ca4d0");
      for (const [i, j] of [[-6, -4], [6, -4], [0, -8], [0, -2]]) {
        ell(x + i, y + j, 5.5, 4.5, sph(x + i, y + j, 6, 5, BUN, soft));
        px(x + i, y + j - 3, "#d8403c"); px(x + i + 1, y + j - 3, "#d8403c");
      }
    }, "#3a2430");
  }
  function scene(f, a) {
    still("legs", legs, "#1c060c");
    still("top", top, "#1c060c");
    still("glassRim", () => {
      ell(82, 69, 50, 22, flat(R("3c7a80 6cb4b8 a8e0dc"), 0.45));
    }, "#2a0c14");
    // 透ける回転ガラス盤
    part(() => {
      for (let y = 46; y <= 90; y++) for (let x = 34; x <= 130; x++) {
        const u = (x - 82) / 47, v = (y - 68) / 20.5, d = u * u + v * v;
        if (d > 1) continue;
        const under = fb[y * N + x] || C("#6e1c22");
        const ang = Math.atan2(v, u) - a, band = Math.cos(ang * 2);
        let c = mix(under, C("#b8f0ea"), 0.34 + (band > 0.82 ? 0.4 : band > 0.6 ? 0.18 : 0));
        if ((d > 0.3 && d < 0.34 && Math.sin(ang * 3) > 0) || d > 0.93) c = mix(c, C("#f4ffff"), 0.6);
        px(x, y, c);
      }
    }, "#c8f4f0", false);
    const items = [[teapot, 0], [cup, TAU * 0.27], [buns, TAU * 0.52], [cup, TAU * 0.77]]
      .map(([fn, o]) => [fn, 82 + Math.cos(a + o) * 34, 70 + Math.sin(a + o) * 14])
      .sort((p, q) => p[2] - q[2]);
    for (const [fn, x, y] of items) fn(Math.round(x), Math.round(y));
    twink(f, 6, 46, 66, 7, "#c8fff8"); twink(f, 22, 108, 84, 6, "#c8fff8"); twink(f, 38, 112, 54, 5, "#c8fff8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return revolving_lazy_susan_table_hi;
},
function(){
const fiber_optic_splicer_hi = (() => {
  // 蒼い放電で光線を繋ぐ光融着機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const speck = (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.16 : hash(x, y) < 0.08 ? -0.14 : 0);
  const brushed = (x, y) => (noise(x / 14, y / 1.2) - 0.5) * 0.18;
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylV(x0, x1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylH(y0, y1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (y - y0) / (y1 - y0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function lin(x0, y0, x1, y1, r, tex = none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) + tex(x, y), x, y);
  }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  // 折れ線に沿った丸い管（半径 r0→r1）
  function tube(p, r0, r1, r, tex = none) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + (Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || 0.001));
    const total = lens[p.length - 1], m = Math.max(r0, r1) + 1, hit = new Map();
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], L = lens[i] - lens[i - 1];
      for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
          let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (L * L);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, w = r0 + (r1 - r0) * (lens[i - 1] + t * L) / total + 0.3, k = (ex * ex + ey * ey) / (w * w);
          if (k > 1) continue;
          const key = y * 1024 + x, old = hit.get(key);
          if (!old || k < old[0]) hit.set(key, [k, ex / w, ey / w, x, y]);
        }
      }
    }
    for (const [k, nx, ny, x, y] of hit.values()) {
      const l = 0.12 + 0.84 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * Math.sqrt(1 - k));
      px(x, y, tone(r, l + tex(x, y), x, y));
    }
  }
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const YEL = R("6a3c08 a86a0a e0a012 ffcc24 ffe566 fff6b0"), DARK = R("0e0c18 1e1c2e 343248 525070 7a7898");
  const STEEL = R("333a52 626c88 98a4bc ccd6e6 ffffff"), BLUEJ = R("12246c 2450b8 4a8cf0 a0d0ff"), ORNG = R("7a2408 c4460c f57818 ffb45c");
  function lid() {
    part(() => {
      poly([[40, 12], [124, 12], [130, 18], [134, 76], [30, 76], [34, 18]], lin(40, 12, 100, 90, YEL, speck));
      poly([[44, 20], [120, 20], [124, 68], [40, 68]], lin(44, 20, 130, 80, DARK));
      rect(50, 14, 64, 2, "#fff6b0");
      for (const x of [40, 118]) { rect(x, 72, 8, 6, cylH(72, 78, DARK)); }
    }, "#1c1008");
    still("screenFrame", () => { poly([[50, 25], [114, 25], [116, 62], [48, 62]], "#04222c"); }, "#525070", false);
  }
  function screen(f, a) {
    const fuse = f >= 16 && f < 28;
    for (let y = 27; y <= 60; y += 4) rect(51, y, 62, 1, "#0a3440");
    for (let x = 58; x <= 108; x += 10) rect(x, 27, 1, 34, "#0a3440");
    const gap = f < 16 ? Math.round(10 - f * 0.6) : f < 40 ? 0 : Math.round((f - 40) * 1.25);
    for (const [y, k] of [[34, 0], [48, 1]]) {
      rect(52, y, 30 - gap, 5, cylH(y, y + 5, R("0c6c74 20b0a8 6cf0d0 e0fff4")));
      rect(82 + gap, y, 30 - gap, 5, cylH(y, y + 5, R("0c6c74 20b0a8 6cf0d0 e0fff4")));
      if (fuse) ell(82, y + 2, 2 + (f % 4 < 2 ? 2 : 1), 4, "#ffffff");
      rect(53, y - 3 + k * 10, 6, 1, "#f8d040");
    }
    const bar = Math.round(Math.min(1, f / 40) * 56);
    rect(54, 56, 56, 3, "#123c34"); rect(54, 56, bar, 3, f >= 40 ? "#8cff70" : "#38e0a0");
  }
  function body() {
    poly([[20, 82], [144, 82], [152, 104], [12, 104]], lin(30, 80, 60, 130, YEL, speck));
    poly([[12, 104], [152, 104], [150, 142], [142, 150], [22, 150], [14, 142]], lin(20, 100, 50, 170, YEL.slice(0, 8), speck));
    rect(13, 104, 138, 2, "#fff6b0");
    poly([[34, 85], [130, 85], [136, 101], [28, 101]], lin(40, 85, 60, 110, DARK));
    for (const x of [14, 138]) {
      poly([[x, 106], [x + 12, 106], [x + 12, 150], [x + 2, 148]], cylV(x, x + 12, DARK, speck));
      for (let y = 112; y < 144; y += 7) rect(x + 2, y, 8, 2, "#0e0c18");
    }
    poly([[34, 112], [130, 112], [128, 142], [36, 142]], lin(34, 112, 100, 160, DARK));
    for (let k = 0; k < 4; k++) {
      const x = 46 + k * 16;
      ell(x, 124, 6, 5, sph(x, 124, 6, 5, k === 3 ? ORNG : STEEL));
      rect(x - 4, 133, 9, 2, "#7a7898");
    }
    ell(115, 126, 8, 8, sph(115, 126, 8, 8, R("5c0c18 a81c24 e84034 ff9070")));
    for (let x = 40; x < 126; x += 6) line(x, 147, x + 3, 147, "#1e1c2e", 2);
  }
  function scene(f, a) {
    lid();
    screen(f, a);
    still("body", body, "#1c1008");
    still("holders", () => {
      for (const [x, ramp] of [[36, ORNG], [112, BLUEJ]]) {
        rect(x, 86, 17, 15, lin(x, 86, x + 22, 106, STEEL, brushed));
        rect(x + 2, 84, 13, 5, cylH(84, 89, ramp));
        rect(x + 4, 96, 3, 3, "#333a52"); rect(x + 10, 96, 3, 3, "#333a52");
      }
      ell(82, 94, 14, 7, cylV(68, 96, STEEL));
      ell(82, 93, 9, 4, "#1e1c2e");
      for (const x of [70, 92]) rect(x, 88, 3, 9, cylV(x, x + 3, STEEL));
    }, "#0e0c18");
    part(() => {
      tube([[6 + 6, 98], [22, 90], [40, 91], [56, 92]], 2.6, 2.4, ORNG);
      tube([[152, 98], [142, 90], [124, 91], [108, 92]], 2.6, 2.4, BLUEJ);
      line(57, 92, 80, 92, "#f4fbff"); line(84, 92, 107, 92, "#f4fbff");
      line(57, 93, 80, 93, "#8cb0d0"); line(84, 93, 107, 93, "#8cb0d0");
    }, "#1c1830", false);
    const k = pulse(f, 13, 17, 26, 31);
    if (k > 0) {
      const r = 3 + 9 * k;
      part(() => {
        for (let i = 0; i < 8; i++) {
          const t = i / 8 * TAU + f * 0.7, len = r * (i % 2 ? 1.5 : 0.95) * (0.7 + hash(i, f) * 0.6);
          const mx = 82 + Math.cos(t + 0.3) * len * 0.5, my = 92 + Math.sin(t + 0.3) * len * 0.5;
          path([[82, 92], [mx, my], [82 + Math.cos(t) * len, 92 + Math.sin(t) * len]], "#8cd8ff");
        }
        ell(82, 92, r * 0.5, r * 0.45, "#c8f0ff"); ell(82, 92, r * 0.28, r * 0.25, "#ffffff");
      }, "#2868e8", false);
    } else {
      px(82, 92, f % 8 < 4 ? "#8cd8ff" : "#2868e8");
    }
    ell(46, 112 - 4, 2, 2, f % 24 < 12 ? "#8cff70" : "#2c7a34");
    twink(f, 34, 122, 16, 6, "#fff2a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fiber_optic_splicer_hi;
},
function(){
const tactile_bronze_city_map_hi = (() => {
  // 街並みが青銅で浮き立つ触れる立体地図　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const speck = (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.16 : hash(x, y) < 0.08 ? -0.14 : 0);
  const soft = (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.1;
  const stone = (x, y) => (noise(x / 4, y / 4) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.15 : hash(x, y) < 0.07 ? -0.15 : 0);
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylV(x0, x1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function lin(x0, y0, x1, y1, r, tex = none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) + tex(x, y), x, y);
  }
  function flat(r, l, tex = none) { return (x, y) => tone(r, l + tex(x, y), x, y); }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  function spline(p, n = 10) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, f, w = 1) { path(spline(p), f, w); }
  // 折れ線に沿った丸い管（半径 r0→r1）
  function tube(p, r0, r1, r, tex = none) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + (Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || 0.001));
    const total = lens[p.length - 1], m = Math.max(r0, r1) + 1, hit = new Map();
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], L = lens[i] - lens[i - 1];
      for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
          let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (L * L);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, w = r0 + (r1 - r0) * (lens[i - 1] + t * L) / total + 0.3, k = (ex * ex + ey * ey) / (w * w);
          if (k > 1) continue;
          const key = y * 1024 + x, old = hit.get(key);
          if (!old || k < old[0]) hit.set(key, [k, ex / w, ey / w, x, y]);
        }
      }
    }
    for (const [k, nx, ny, x, y] of hit.values()) {
      const l = 0.12 + 0.84 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * Math.sqrt(1 - k));
      px(x, y, tone(r, l + tex(x, y), x, y));
    }
  }
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const BRONZE = R("2a1408 4e2a0c 7a4810 a86c18 d29a2c f0c450 ffe890 fffbd8"), GRANITE = R("34364a 565a70 7e8298 a8acc0 d0d4e2 f2f4fa");
  const RIVER = R("0c3c46 146470 249098 5cc0bc"), PATINA = R("1c4a40 2c7460 4ca684 8cd4ac");
  const roofs = [];
  function house(x, y, w, h, d) {
    roofs.push([x + w / 2, y - h - d * 0.6]);
    part(() => {
      poly([[x, y - h], [x + w * 0.6, y - h], [x + w * 0.6, y], [x, y]], lin(x, y - h, x + w, y + 2, BRONZE.slice(3, 11), speck));
      poly([[x + w * 0.6, y - h], [x + w, y - h - 4], [x + w, y - 4], [x + w * 0.6, y]], flat(BRONZE, 0.28, speck));
      poly([[x - 1, y - h], [x + w * 0.3, y - h - d], [x + w * 0.62, y - h]], flat(BRONZE, 0.72, soft));
      poly([[x + w * 0.3, y - h - d], [x + w * 0.72, y - h - d - 3], [x + w + 1, y - h - 4], [x + w * 0.62, y - h]], lin(x, y - h - d, x + w, y - h, BRONZE.slice(4), speck));
      line(x + w * 0.3, y - h - d, x + w * 0.72, y - h - d - 3, "#fff4b0");
      for (let i = x + 2; i < x + w * 0.6 - 2; i += 4) rect(i, y - h + 3, 2, 3, "#3a1e08");
      rect(x + w * 0.75, y - h + 1, 2, 3, "#ffd860");
    }, "#2a1406");
  }
  function tree(x, y, r) {
    part(() => { ell(x, y - r, r, r, sph(x, y - r, r, r, BRONZE, (i, j) => speck(i, j) * 2)); rect(x - 1, y - 1, 2, 3, "#4e2a0c"); }, "#2a1406");
  }
  function board() {
    part(() => {
      poly([[34, 28], [130, 28], [152, 106], [12, 106]], lin(40, 20, 120, 130, GRANITE, stone));
      poly([[12, 106], [152, 106], [150, 118], [14, 118]], lin(20, 104, 30, 124, GRANITE.slice(0, 8), stone));
      rect(14, 107, 137, 1, "#f2f4fa");
      for (let x = 30; x < 136; x += 7) { rect(x, 111, 3, 2, "#34364a"); px(x + 1, 114, "#34364a"); }
    }, "#1c1c2e");
    part(() => {
      poly([[39, 33], [125, 33], [143, 100], [21, 100]], lin(30, 30, 140, 110, BRONZE.slice(1, 10), speck));
      path([[41, 35], [123, 35], [140, 98], [24, 98], [41, 35]], "#ffe890");
      for (const s of [[[30, 82], [70, 72], [130, 80]], [[58, 36], [62, 60], [46, 98]], [[104, 36], [112, 66], [128, 98]]]) {
        curve(s, "#4e2a0c", 4); curve(s.map(p => [p[0], p[1] - 1]), "#f0c450", 1);
      }
    }, "#2a1406", false);
    part(() => {
      const r = spline([[94, 34], [84, 48], [94, 62], [82, 78], [88, 98]]);
      tube(r, 3, 6, RIVER, (x, y) => (Math.sin((x + y * 2) / 3) > 0.75 ? 0.25 : 0));
    }, "#2a1406", false);
  }
  function scene(f, a) {
    still("post", () => {
      poly([[68, 112], [96, 112], [92, 144], [72, 144]], cylV(66, 98, GRANITE, stone));
      poly([[52, 142], [112, 142], [118, 152], [46, 152]], lin(60, 138, 90, 162, GRANITE, stone));
      ell(82, 142, 22, 4, cylV(60, 104, GRANITE));
    }, "#1c1c2e");
    still("city", () => {
      roofs.length = 0;
      board();
      house(44, 49, 14, 8, 6); house(62, 47, 13, 7, 5); house(99, 50, 15, 9, 6);
      part(() => {
        poly([[72, 30], [80, 30], [80, 58], [72, 58]], cylV(71, 82, BRONZE));
        poly([[70, 31], [76, 12], [82, 31]], lin(70, 14, 86, 30, BRONZE.slice(4), soft));
        rect(75, 36, 3, 6, "#3a1e08"); ell(76, 48, 2, 2, "#ffe890"); rect(75, 9, 2, 5, "#ffe890"); rect(73, 10, 6, 2, "#ffe890");
      }, "#2a1406");
      tree(114, 62, 5); tree(123, 66, 4); tree(36, 68, 5);
      house(46, 68, 18, 10, 8); house(68, 69, 13, 8, 6); house(101, 74, 19, 11, 8);
      part(() => { poly([[77, 71], [101, 67], [103, 73], [79, 77]], flat(BRONZE, 0.7, speck)); curve([[77, 71], [89, 64], [101, 67]], "#ffe890", 2); }, "#2a1406");
      tree(62, 82, 4); tree(127, 88, 5);
      house(32, 92, 20, 10, 9); house(58, 94, 15, 12, 8); house(96, 94, 17, 9, 9); house(118, 96, 14, 10, 7);
      tree(80, 90, 4); tree(46, 98, 3);
    }, "#1c1c2e");
    // 斜めの陽光
    const s = f * 5.5 - 40;
    for (let y = 33; y <= 99; y++) for (let x = 24; x <= 142; x++) {
      const d = x + y * 0.55 - 40 - s, i = y * N + x, c = fb[i];
      if (c && d > 0 && d < 12) fb[i] = mix(c, C("#fff6c0"), d < 4 || d > 8 ? 0.2 : 0.42);
    }
    const pts = [[51, 36], [76, 13], [108, 36], [57, 50], [112, 55], [44, 72], [104, 76]];
    pts.forEach((p, i) => twink(f, i * 6 + 2, p[0], p[1], 6, "#ffe890"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tactile_bronze_city_map_hi;
},
function(){
const photoelectric_zinc_spark_hi = (() => {
  // 紫光で電子が飛び出す光電効果実験　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const woodH = (x, y) => { const w = (y + noise(x / 22, y / 9) * 9) % 6; return (w < 1.2 ? -0.17 : w < 2.2 ? 0.07 : 0) + (noise(x / 9, y / 1.5) - 0.5) * 0.14; };
  const brushed = (x, y) => (noise(x / 14, y / 1.2) - 0.5) * 0.18;
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylV(x0, x1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function lin(x0, y0, x1, y1, r, tex = none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) + tex(x, y), x, y);
  }
  function flat(r, l, tex = none) { return (x, y) => tone(r, l + tex(x, y), x, y); }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  // 折れ線に沿った丸い管（半径 r0→r1）
  function tube(p, r0, r1, r, tex = none) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + (Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || 0.001));
    const total = lens[p.length - 1], m = Math.max(r0, r1) + 1, hit = new Map();
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], L = lens[i] - lens[i - 1];
      for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
          let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (L * L);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, w = r0 + (r1 - r0) * (lens[i - 1] + t * L) / total + 0.3, k = (ex * ex + ey * ey) / (w * w);
          if (k > 1) continue;
          const key = y * 1024 + x, old = hit.get(key);
          if (!old || k < old[0]) hit.set(key, [k, ex / w, ey / w, x, y]);
        }
      }
    }
    for (const [k, nx, ny, x, y] of hit.values()) {
      const l = 0.12 + 0.84 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * Math.sqrt(1 - k));
      px(x, y, tone(r, l + tex(x, y), x, y));
    }
  }
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const ZINC = R("2a3048 444c68 68728e 929cb4 bcc6d8 e2e9f4 ffffff"), VIO = R("2c0a5c 5418a8 7c30e0 a864ff d0a8ff f4e8ff");
  const WOODZ = R("3a1c10 663418 94521e bc7830 dca050"), ELEC = R("0c2c78 1c5cc8 3c9cf4 8cd8ff e8fcff"), BLK = R("12101c 26243a 45425e 6c6a8a");
  function scene(f, a) {
    still("base", () => {
      poly([[34, 128], [146, 128], [152, 138], [28, 138]], lin(40, 120, 60, 148, WOODZ, woodH));
      poly([[28, 138], [152, 138], [150, 151], [30, 151]], lin(40, 134, 44, 158, WOODZ.slice(0, 6), woodH));
      for (const x of [48, 128]) poly([[x, 112], [x + 9, 112], [x + 10, 130], [x - 1, 130]], cylV(x - 1, x + 10, BLK));
    }, "#20100c");
    still("plate", () => {
      poly([[62, 82], [149, 94], [116, 122], [24, 106]], lin(50, 76, 120, 130, ZINC, (x, y) => brushed(x, y) + (noise(x / 8, y / 8) > 0.72 ? 0.1 : 0)));
      poly([[24, 106], [116, 122], [116, 129], [24, 113]], flat(ZINC, 0.34, brushed));
      poly([[116, 122], [149, 94], [149, 101], [116, 129]], flat(ZINC, 0.18, brushed));
      path([[25, 106], [62, 83], [148, 94]], "#ffffff");
      path([[25, 107], [115, 122]], "#e2e9f4");
      for (const [x, y] of [[40, 105], [68, 87], [140, 96], [112, 117]]) { ell(x, y, 3, 2, "#444c68"); px(x - 1, y - 1, "#ffffff"); }
    }, "#161a2c");
    const hitx = 86, hity = 101;
    const on = f >= 4 && f < 44;
    if (on) {
      const flick = f % 6 < 3 ? 1 : 0;
      part(() => {
        for (let y = 30; y <= 112; y++) for (let x = 24; x <= 100; x++) {
          const dx = hitx - 36, dy = hity - 40, L = Math.hypot(dx, dy);
          const s = ((x - 36) * dx + (y - 40) * dy) / (L * L), d = ((x - 36) * dy - (y - 40) * dx) / L;
          const w = 8 + s * 6 + flick;
          if (s < 0.04 || s > 1 || Math.abs(d) > w) continue;
          const k = 1 - Math.abs(d) / w, wave = Math.sin(s * 22 - f * TAU / 8) * 0.12;
          if (k < 0.22 && (x + y) % 2) continue;
          px(x, y, tone(VIO, 0.3 + k * 0.65 + wave, x, y));
        }
      }, "#5418a8", false);
      part(() => {
        ell(hitx, hity, 17 + flick, 7, "#a864ff"); ell(hitx, hity, 12, 5, "#d0a8ff"); ell(hitx, hity, 6, 3, "#ffffff");
      }, "#5418a8", false);
    }
    still("lamp", () => {
      tube([[26, 28], [44, 46]], 12, 12, BLK, brushed);
      tube([[21, 23], [27, 29]], 9, 11, ZINC);
      tube([[41, 43], [45, 47]], 14, 14, ZINC, brushed);
      ell(48, 50, 5, 10, sph(48, 50, 8, 12, VIO), -0.78);
      path([[25, 22], [38, 34]], "#8c8aa8", 2);
      for (let k = 0; k < 3; k++) line(29 + k * 5, 41 + k * 5, 35 + k * 5, 35 + k * 5, "#12101c", 2);
    }, "#0c0a18");
    // 跳び出す電子
    const orbits = [[58, -48, 0], [36, -76, 8], [12, -86, 16], [58, -26, 24], [-22, -54, 32], [48, -62, 40]];
    for (const [vx, vy, o] of orbits) {
      const t = ((f - o + 48) % 48) / 24;
      if (t > 1) continue;
      const at = s => [hitx + vx * s, hity - 6 + vy * s * 1.55 - vy * s * s * 0.7];
      for (let k = 3; k >= 1; k--) {
        const s = t - k * 0.06;
        if (s > 0) { const p = at(s); part(() => ell(p[0], p[1], 3.2 - k * 0.7, 3.2 - k * 0.7, ["", "#8cd8ff", "#3c9cf4", "#1c5cc8"][k]), null, false); }
      }
      const p = at(t), r = t > 0.85 ? 3.5 : 5.5;
      part(() => { ell(p[0], p[1], r, r, sph(p[0], p[1], r, r, ELEC)); rect(p[0] - 2, p[1] - 1, 5, 1, "#ffffff"); }, "#0c1c58", false);
    }
    twink(f, 10, 124, 100, 7, "#d0a8ff", "#5418a8"); twink(f, 32, 58, 92, 6, "#d0a8ff", "#5418a8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return photoelectric_zinc_spark_hi;
},
function(){
const coral_microatoll_ring_hi = (() => {
  // ドーナツ状に育つ浅瀬の環状サンゴ床　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  // 折れ線に沿った丸い管（半径 r0→r1）
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const SEA = R("0c5c6c 108a8c 22b4a8 4cd8c0 90f0d8 d8fff0"), LAGOON = R("0a6478 0e98a4 28c4c0 6ce4d4 b8fce8");
  const PINK = R("6c1840 a82c5c dc4c78 f87c94 ffb4b8"), ORG = R("7c2c10 b44c14 e4741c f8a234 ffd070"), DEAD = R("5c4a48 8c766a bca48c e0ccac f8ecd0");
  function polyp(x, y, r, ramp) {
    part(() => {
      ell(x, y, r, r * 0.86, sph(x, y, r, r * 0.86, ramp, (i, j) => (hash(i >> 1, j >> 1) > 0.66 ? 0.2 : hash(i, j) < 0.2 ? -0.18 : 0)));
      for (let k = 0; k < 5; k++) {
        const t = k / 5 * TAU + x, qx = x + Math.cos(t) * r * 0.5, qy = y - 1 + Math.sin(t) * r * 0.4;
        px(qx, qy, ramp[ramp.length - 1]); px(qx + 1, qy, ramp[1]);
      }
    }, "#4a1430", false);
  }
  function ringPieces() {
    const list = [];
    for (let i = 0; i < 30; i++) {
      const t = i / 30 * TAU;
      list.push([82 + Math.cos(t) * 53, 84 + Math.sin(t) * 34, 10.5 + hash(i, 1) * 2.5, i % 5 < 3 ? ORG : PINK]);
    }
    for (let i = 0; i < 30; i++) {
      const t = (i + 0.5) / 30 * TAU;
      list.push([82 + Math.cos(t) * 58, 89 + Math.sin(t) * 38, 7 + hash(i, 2) * 3, i % 4 < 2 ? PINK : ORG]);
    }
    for (let i = 0; i < 28; i++) {
      const t = (i + 0.3) / 28 * TAU;
      list.push([82 + Math.cos(t) * 44, 81 + Math.sin(t) * 26, 6.5 + hash(i, 3) * 2, DEAD]);
    }
    return list.sort((p, q) => p[1] - q[1]);
  }
  function scene(f, a) {
    still("water", () => {
      ell(82, 89, 70, 49, (x, y) => {
        const d = Math.hypot((x - 82) / 70, (y - 89) / 49);
        const ca = noise(x / 7 + noise(x / 9, y / 9) * 2, y / 4);
        return tone(SEA, 0.62 - (y - 90) / 190 + (Math.abs(ca - 0.5) < 0.05 ? 0.3 : 0) - (d > 0.92 ? 0.16 : 0), x, y);
      });
    }, "#0a4054", false);
    still("lagoon", () => {
      ell(82, 82, 46, 28, (x, y) => tone(LAGOON, 0.3 + (y - 54) / 90 + (noise(x / 8, y / 4) > 0.66 ? 0.18 : 0), x, y));
      for (let i = 0; i < 40; i++) { const x = 46 + hash(i, 5) * 72, y = 68 + hash(5, i) * 30; rect(x, y, 2, 1, "#c8e8c0"); }
    }, null, false);
    still("ring", () => { for (const p of ringPieces()) polyp(p[0], p[1], p[2], p[3]); }, "#30102c", false);
    // 内側へ寄せる白い小波
    for (let k = 0; k < 2; k++) {
      const s = ((f + k * 24) % 48) / 48, rx = 6 + s * 30, ry = 3 + s * 17;
      for (let i = 0; i < 160; i++) {
        const t = i / 160 * TAU;
        if (Math.sin(t * 5 + k * 2) < -0.35 + s * 0.6) continue;
        const x = 82 + Math.cos(t) * rx, y = 83 + Math.sin(t) * ry;
        px(x, y, "#f4fffc"); px(x, y + 1, "#8cf0e0");
      }
    }
    const fx = Math.round(80 + Math.cos(a) * 18), fy = Math.round(84 + Math.sin(a) * 8), d = Math.sin(a) < 0 ? 1 : -1;
    part(() => {
      ell(fx, fy, 6, 3.5, sph(fx, fy, 6, 4, ORG));
      poly([[fx - d * 5, fy], [fx - d * 11, fy - 4 + (f % 8 < 4 ? 1 : 0)], [fx - d * 11, fy + 4 - (f % 8 < 4 ? 1 : 0)]], "#f8a234");
      rect(fx - 1, fy - 3, 2, 7, "#ffffff"); px(fx + d * 4, fy - 1, "#14101c");
    }, "#3c1c24", false);
    for (let i = 0; i < 4; i++) {
      const s = ((f + i * 12) % 48) / 48, x = [22, 134, 34, 124][i], y = [96, 74, 124, 128][i];
      rect(x - 2 - s * 6, y, 5 + s * 6, 1, "#d8fff0"); rect(x + 4, y + 3, 4 + (1 - s) * 4, 1, "#90f0d8");
    }
    twink(f, 8, 40, 64, 6, "#d8fff0"); twink(f, 30, 122, 110, 5, "#d8fff0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_microatoll_ring_hi;
},
function(){
const bg_moss_overgrown_greenhouse_hi = (() => {
  // 蔦と青い小花が鉄骨を覆う光差す廃温室　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const soft = (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.1;
  const stone = (x, y) => (noise(x / 4, y / 4) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.15 : hash(x, y) < 0.07 ? -0.15 : 0);
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function lin(x0, y0, x1, y1, r, tex = none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) + tex(x, y), x, y);
  }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  function spline(p, n = 10) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  // 折れ線に沿った丸い管（半径 r0→r1）
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }

  const IRON = R("7c84a0 b0b8cc dce2ee ffffff"), GLASS = R("1c4c54 2c6c6c 48908c 74b8a8 a8dcc4 e4fce4");
  const IVY = R("0c2c20 16482a 286c30 4c9838 80c444 c0e870"), BLOOM = R("182c7c 2c54c0 4c8cf0 90c4ff e0f4ff"), BRICK = R("3c2428 684038 985c48 bc8060 d8a880");
  const inArch = (x, y, m) => x >= 14 + m && x <= 150 - m && y <= 150 - m && (y >= 76 || Math.hypot(x - 82, (y - 76) * 1.06) <= 68 - m);
  function leaf(x, y, r, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    poly([[x - c * r, y - s * r], [x - s * r * 0.6, y + c * r * 0.6], [x + c * r, y + s * r], [x + s * r * 0.6, y - c * r * 0.6]], lin(x - r, y - r, x + r, y + r, IVY, soft));
    line(x - c * r * 0.6, y - s * r * 0.6, x + c * r * 0.6, y + s * r * 0.6, "#c0e870");
  }
  function vine(pts, n, seed) {
    const q = spline(pts, 16);
    part(() => {
      path(q, "#16482a", 2);
      for (let i = 0; i < n; i++) {
        const p = q[Math.floor((i + 0.5) / n * (q.length - 1))];
        for (const s of [-1, 1]) leaf(p[0] + s * (2 + hash(i, seed) * 5), p[1] + (hash(seed, i) - 0.5) * 9, 4 + hash(i, seed + 1) * 2.5, hash(i + s, seed) * 3 - 1.5);
      }
    }, "#0a2018");
  }
  function flower(x, y, r) {
    part(() => {
      for (let k = 0; k < 5; k++) { const t = k / 5 * TAU - 1.57; ell(x + Math.cos(t) * r, y + Math.sin(t) * r, r * 0.75, r * 0.75, sph(x, y, r * 2.2, r * 2.2, BLOOM)); }
      ell(x, y, 1.2, 1.2, "#fff6a0");
    }, "#14205c");
  }
  function scene(f, a) {
    still("back", () => {
      for (let y = 8; y <= 150; y++) for (let x = 14; x <= 150; x++) {
        if (!inArch(x, y, 0)) continue;
        let l = 0.82 - (y - 8) / 190 + (noise(x / 11, y / 11) - 0.5) * 0.18;
        if (((x + y * 0.5) % 34) < 6) l += 0.12;
        if (y > 92 && noise(x / 6, y / 6) > 0.45) l -= 0.3 + (noise(x / 3, y / 3) - 0.5) * 0.3;
        px(x, y, tone(GLASS, l, x, y));
      }
    }, "#0c2028", false);
    still("frame", () => {
      for (let y = 8; y <= 126; y++) for (let x = 14; x <= 150; x++) {
        if (!inArch(x, y, 0)) continue;
        const rim = !inArch(x, y, 5);
        const bar = (x - 14) % 27 < 3 || (y % 30) < 2 || (y < 76 && Math.abs(Math.hypot(x - 82, (y - 76) * 1.06) - 40) < 1.6);
        if (rim) px(x, y, tone(IRON, x < 82 ? 0.85 : 0.5, x, y));
        else if (bar) px(x, y, (x - 14) % 27 === 0 || y % 30 === 0 ? "#ffffff" : "#b0b8cc");
      }
      for (const [ang, len] of [[-2.45, 0], [-1.95, 0], [-1.57, 0], [-1.19, 0], [-0.7, 0]]) line(82 + Math.cos(ang) * 40, 76 + Math.sin(ang) * 37, 82 + Math.cos(ang) * 64, 76 + Math.sin(ang) * 60, "#dce2ee", 2);
    }, "#283c4c");
    still("broken", () => {
      poly([[96, 34], [108, 30], [103, 42], [116, 45], [106, 52], [99, 48], [93, 54]], "#0c2c34");
      path([[93, 54], [99, 48], [106, 52], [116, 45], [103, 42], [108, 30]], "#e4fce4");
      poly([[45, 62], [52, 74], [44, 72]], "#0c2c34"); path([[45, 62], [52, 74]], "#e4fce4");
    }, null, false);
    still("floor", () => {
      poly([[14, 128], [150, 128], [150, 150], [14, 150]], lin(20, 122, 30, 160, BRICK, stone));
      for (let y = 134; y < 150; y += 8) { rect(14, y, 137, 1, "#3c2428"); for (let x = 18 + (y % 16); x < 148; x += 18) rect(x, y - 7, 1, 7, "#3c2428"); }
      for (let i = 0; i < 150; i++) {
        const x = 17 + hash(i, 9) * 128, h = hash(9, i);
        const edge = Math.abs(x - 82) / 68;
        leaf(x, 130 - h * (4 + edge * edge * 28), 3 + h * 2.5, hash(i, i) * 3);
      }
    }, "#0a2018");
    still("vines", () => {
      vine([[26, 136], [23, 96], [26, 62], [40, 32], [66, 18], [92, 17]], 26, 3);
      vine([[137, 138], [140, 108], [136, 80], [140, 58], [126, 32]], 18, 7);
      vine([[64, 16], [58, 34], [62, 52]], 6, 11);
      vine([[124, 28], [112, 40], [118, 62]], 5, 13);
      for (const [x, y, r] of [[24, 82, 3], [34, 42, 3.4], [60, 18, 3], [60, 50, 2.6], [136, 74, 3], [139, 112, 3.2], [126, 34, 2.6], [28, 118, 3.4], [44, 126, 2.6], [112, 130, 3], [134, 126, 2.4], [24, 60, 2.6], [116, 60, 2.4]]) flower(x, y, r);
    }, "#0a2018");
    // 光条
    for (let y = 16; y <= 130; y++) for (let x = 30; x <= 132; x++) {
      const d = x + y * 0.42, i = y * N + x, c = fb[i];
      const beam = (d > 74 && d < 88) || (d > 104 && d < 112);
      if (c && beam && inArch(x, y, 5) && (BAYER[(y & 3) * 4 + (x & 3)] < 6 + 4 * Math.sin(a - y / 30))) fb[i] = mix(c, C("#fffbd0"), 0.45);
    }
    for (let i = 0; i < 16; i++) {
      const s = ((f / 48) + hash(i, 21)) % 1;
      const x = 34 + hash(21, i) * 94 + Math.sin(s * TAU + i) * 6, y = 22 + s * 108;
      if (i % 3) { rect(x, y, 2, 2, i % 2 ? "#fffbd0" : "#e0f4ff"); }
      else part(() => { ell(x, y, 3, 1.8, "#90c4ff", s * 9 + i); px(x, y, "#e0f4ff"); }, "#2c54c0", false);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_moss_overgrown_greenhouse_hi;
},
function(){
const printmaker_ink_brayer_hi = (() => {
  // 版木へインクを転がす赤いゴムローラー　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const soft = (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.1;
  const woodH = (x, y) => { const w = (y + noise(x / 22, y / 9) * 9) % 6; return (w < 1.2 ? -0.17 : w < 2.2 ? 0.07 : 0) + (noise(x / 9, y / 1.5) - 0.5) * 0.14; };
  const brushed = (x, y) => (noise(x / 14, y / 1.2) - 0.5) * 0.18;
  const none = () => 0;
  // 塗り方
  function cylH(y0, y1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (y - y0) / (y1 - y0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function lin(x0, y0, x1, y1, r, tex = none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) + tex(x, y), x, y);
  }
  function flat(r, l, tex = none) { return (x, y) => tone(r, l + tex(x, y), x, y); }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  function spline(p, n = 10) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, f, w = 1) { path(spline(p), f, w); }
  // 折れ線に沿った丸い管（半径 r0→r1）
  function tube(p, r0, r1, r, tex = none) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + (Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || 0.001));
    const total = lens[p.length - 1], m = Math.max(r0, r1) + 1, hit = new Map();
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], L = lens[i] - lens[i - 1];
      for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
          let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (L * L);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, w = r0 + (r1 - r0) * (lens[i - 1] + t * L) / total + 0.3, k = (ex * ex + ey * ey) / (w * w);
          if (k > 1) continue;
          const key = y * 1024 + x, old = hit.get(key);
          if (!old || k < old[0]) hit.set(key, [k, ex / w, ey / w, x, y]);
        }
      }
    }
    for (const [k, nx, ny, x, y] of hit.values()) {
      const l = 0.12 + 0.84 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * Math.sqrt(1 - k));
      px(x, y, tone(r, l + tex(x, y), x, y));
    }
  }
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const RUB = R("4a0612 861020 c41c2c ee3c36 ff7052 ffb494"), CHROME = R("2c3048 545c7c 8a94b0 c0cade eef4ff ffffff");
  const EBONY = R("0c0a14 1e1a2c 38324e 5c5478 8c84a8"), BLOCK = R("40200e 6e3a16 9c5a22 c48034 e4a850 f8cc78");
  function scene(f, a) {
    still("block", () => {
      poly([[24, 112], [132, 112], [154, 134], [12, 134]], lin(30, 100, 130, 150, BLOCK, woodH));
      poly([[12, 134], [154, 134], [154, 148], [12, 148]], lin(20, 130, 24, 154, BLOCK.slice(0, 7), woodH));
      path([[13, 134], [153, 134]], "#f8cc78");
      for (let x = 22; x < 150; x += 26) curve([[x, 139], [x + 8, 143], [x + 16, 139]], "#40200e", 2);
      poly([[36, 116], [122, 116], [138, 130], [28, 130]], (x, y) => tone(EBONY, 0.14 + (noise(x / 5, y / 2) > 0.62 ? 0.28 : 0) + (noise(x / 2, y) > 0.8 ? 0.2 : 0), x, y));
      for (const [x, y] of [[44, 122], [104, 120]]) { curve([[x, y + 4], [x + 8, y - 2], [x + 18, y + 3]], "#8c84a8"); }
    }, "#1c0c08");
    const dx = Math.round(Math.sin(a) * 4);
    const x0 = 30 + dx, x1 = 112 + dx, cy = 96, r = 24;
    still("frame" + dx, () => {
      tube([[x0 - 4, cy], [x0 - 9, cy - 4], [x0 - 4, cy - 34], [70 + dx, cy - 44]], 4, 4, CHROME, brushed);
      tube([[x1 + 8, cy - 4], [x1 + 8, cy - 32], [80 + dx, cy - 45]], 4, 4, CHROME, brushed);
    }, "#161a30");
    part(() => {
      for (let y = cy - r; y <= cy + r; y++) for (let x = x0; x <= x1 + 8; x++) {
        const v = (y - cy) / r, bulge = 8 * Math.sqrt(1 - v * v);
        if (x < x0 + 8 - bulge || x > x1 + bulge) continue;
        const z = Math.sqrt(1 - v * v), ang = Math.asin(v) + a * 2;
        let l = 0.08 + 0.72 * Math.max(0, -0.55 * v + 0.74 * z) + (v > 0.82 ? 0.18 : 0);
        const band = Math.cos(ang * 2);
        if (band > 0.9) l += 0.26; else if (band > 0.7) l += 0.12;
        l += (hash(Math.round(x), Math.floor(ang * 14)) > 0.9 ? 0.09 : 0);
        px(x, y, tone(RUB, l, x, y));
      }
      rect(x0 + 8, cy - 14, x1 - x0 - 20, 2, "#ffb494"); rect(x0 + 14, cy - 10, 18, 1, "#ff7052");
    }, "#2c0410");
    part(() => {
      const ex = x1;
      ell(ex, cy, 8, r, flat(RUB, 0.3, soft));
      ell(ex, cy, 5, 15, cylH(cy - 15, cy + 15, CHROME));
      for (let k = 0; k < 3; k++) { const t = a * 2 + k * TAU / 3; line(ex, cy, ex + Math.cos(t) * 4, cy + Math.sin(t) * 12, "#2c3048"); }
      ell(ex, cy, 2.5, 4, "#eef4ff");
      tube([[x1 + 3, cy], [x1 + 9, cy - 2]], 3, 3, CHROME);
    }, "#2c0410", false);
    still("grip" + dx, () => {
      tube([[75 + dx, cy - 45], [88 + dx, cy - 56]], 7, 6, CHROME, brushed);
      tube([[88 + dx, cy - 56], [106 + dx, cy - 68], [126 + dx, cy - 80]], 8, 10, EBONY, woodH);
      tube([[86 + dx, cy - 55], [91 + dx, cy - 58]], 8.5, 8.5, CHROME);
      path([[96 + dx, cy - 66], [122 + dx, cy - 83]], "#8c84a8", 2);
      ell(127 + dx, cy - 80, 3, 3, "#c0cade");
    }, "#0c0a18");
    for (let i = 0; i < 4; i++) {
      const s = ((f + i * 12) % 24) / 24;
      ell(x0 + 10 + i * 24 - s * 4, cy + r + 2 + s * 2, 1.5, 1, "#1e1a2c");
    }
    twink(f, 6, 52 + dx, 82, 7, "#ffd0b8"); twink(f, 26, 92 + dx, 86, 5, "#ffd0b8"); twink(f, 40, 56 + dx, 56, 5, "#eef4ff", "#545c7c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return printmaker_ink_brayer_hi;
},
function(){
const char_canal_lock_keeper_hi = (() => {
  // 水門の歯車ハンドルを回す運河の水門守　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const speck = (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.16 : hash(x, y) < 0.08 ? -0.14 : 0);
  const woodH = (x, y) => { const w = (y + noise(x / 22, y / 9) * 9) % 6; return (w < 1.2 ? -0.17 : w < 2.2 ? 0.07 : 0) + (noise(x / 9, y / 1.5) - 0.5) * 0.14; };
  const woodV = (x, y) => woodH(y, x);
  const weave = (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.09 : 0.04) + (noise(x / 7, y / 7) - 0.5) * 0.12;
  const brushed = (x, y) => (noise(x / 14, y / 1.2) - 0.5) * 0.18;
  const stone = (x, y) => (noise(x / 4, y / 4) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.15 : hash(x, y) < 0.07 ? -0.15 : 0);
  const fur = (x, y) => (noise(x / 1.3 + y / 5, y / 3.2) - 0.5) * 0.3;
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylV(x0, x1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylH(y0, y1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (y - y0) / (y1 - y0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function lin(x0, y0, x1, y1, r, tex = none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) + tex(x, y), x, y);
  }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  function spline(p, n = 10) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, f, w = 1) { path(spline(p), f, w); }
  // 折れ線に沿った丸い管（半径 r0→r1）
  function tube(p, r0, r1, r, tex = none) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + (Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || 0.001));
    const total = lens[p.length - 1], m = Math.max(r0, r1) + 1, hit = new Map();
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], L = lens[i] - lens[i - 1];
      for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
          let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (L * L);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, w = r0 + (r1 - r0) * (lens[i - 1] + t * L) / total + 0.3, k = (ex * ex + ey * ey) / (w * w);
          if (k > 1) continue;
          const key = y * 1024 + x, old = hit.get(key);
          if (!old || k < old[0]) hit.set(key, [k, ex / w, ey / w, x, y]);
        }
      }
    }
    for (const [k, nx, ny, x, y] of hit.values()) {
      const l = 0.12 + 0.84 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * Math.sqrt(1 - k));
      px(x, y, tone(r, l + tex(x, y), x, y));
    }
  }
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const SKIN = R("8a4434 bc6c4c e09470 f4b890 ffd8b4"), NAVY = R("0c1440 182868 2c4498 4c6cc8 80a0e8");
  const SHIRT = R("8890b0 c0c8dc eef2fa ffffff"), IRONL = R("161826 30344a 50566e 787f98 a8b0c4 dce2ee");
  const OAK = R("2c180c 4c2a14 744420 9c6430 c08844"), HAIR = R("24100c 4a2414 74401c"), FOAM = R("1448a0 2478d0 4cb0f0 a0e0ff ffffff");
  function gear(cx, cy, rot) {
    part(() => {
      for (let y = cy - 34; y <= cy + 34; y++) for (let x = cx - 34; x <= cx + 34; x++) {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), t = Math.atan2(dy, dx) - rot;
        const tooth = Math.cos(t * 12) > 0.25 ? 33 : 28;
        const spoke = d < 23 && Math.abs(Math.sin(t * 3)) * d < 4.2;
        if (d > tooth || (d > 10 && d < 22 && !spoke)) continue;
        const lit = -(dx + dy * 1.2) / (d * 1.6 || 1);
        let l = 0.5 + lit * 0.22 + (hash(x - cx, y - cy) - 0.5) * 0.18;
        if (d > 26 && d < 28) l += lit * 0.4;
        if (d > 20 && d < 22.5) l -= lit * 0.4;
        px(x, y, tone(IRONL, l, x, y));
      }
      ell(cx, cy, 8, 8, sph(cx, cy, 8, 8, IRONL)); ell(cx, cy, 3, 3, "#161826"); px(cx - 1, cy - 1, "#dce2ee");
      for (let k = 0; k < 6; k++) { const t = rot + k * TAU / 6 + TAU / 12; px(cx + Math.cos(t) * 25, cy + Math.sin(t) * 25, "#161826"); }
    }, "#0a0a14");
  }
  function scene(f, a) {
    const rot = a, cx = 108, cy = 82;
    const bob = Math.round(Math.sin(a * 2) * 1.5);
    still("gate", () => {
      for (const x of [88, 112, 136]) {
        poly([[x, 100], [x + 16, 100], [x + 16, 140], [x, 140]], cylV(x - 2, x + 18, OAK, woodV));
        rect(x + 6, 120, 3, 3, "#dce2ee");
      }
      poly([[82, 108], [154, 108], [154, 115], [82, 115]], cylH(108, 115, IRONL, brushed));
      poly([[102, 78], [114, 78], [115, 102], [101, 102]], cylV(101, 115, IRONL, speck));
      poly([[14, 138], [86, 138], [86, 150], [14, 150]], lin(20, 134, 30, 156, R("40445c 686e86 949ab0 bcc2d4"), stone));
      for (let x = 30; x < 80; x += 18) rect(x, 141, 1, 9, "#40445c");
    }, "#140c10");
    // 脚と胴
    still("legs", () => {
      tube([[38, 112], [32, 126], [28, 136]], 7, 6, NAVY, weave);
      tube([[50, 112], [58, 125], [62, 136]], 7, 6, NAVY, weave);
      for (const x of [27, 63]) { ell(x + 2, 140, 10, 5, sph(x + 2, 140, 10, 6, HAIR)); rect(x - 5, 143, 16, 2, "#1c100c"); }
    }, "#100a20");
    part(() => {
      poly([[32, 70 + bob], [56, 68 + bob], [62, 84], [56, 114], [32, 114], [28, 88]], (x, y) => {
        const l = 0.95 - (x - 28) / 50 + weave(x, y) * 0.5;
        return ((y - bob) % 8) < 4 ? tone(NAVY, l * 0.8, x, y) : tone(SHIRT, l, x, y);
      });
      rect(32, 108, 25, 5, "#4a2414"); rect(41, 108, 7, 5, "#f0c448"); rect(43, 110, 3, 1, "#4a2414");
    }, "#100a20");
    still("gear" + (f % 8), () => gear(cx, cy, (f % 8) / 48 * TAU), null, false);
    // 頭
    part(() => {
      const hx = 46, hy = 52 + bob;
      ell(hx, hy, 17, 17, sph(hx, hy, 19, 19, SKIN));
      ell(hx - 11, hy + 2, 8, 12, sph(hx - 8, hy, 12, 14, HAIR, fur));
      ell(hx - 7, hy + 4, 3.5, 4.5, sph(hx - 7, hy + 4, 5, 6, SKIN));
      ell(hx + 8, hy + 1, 2, 3, "#201018"); px(hx + 7, hy - 1, "#ffffff");
      rect(hx + 4, hy - 5, 9, 2, "#4a2414");
      ell(hx + 16, hy + 4, 4, 3, sph(hx + 16, hy + 4, 4, 3, SKIN));
      curve([[hx + 1, hy + 10], [hx + 9, hy + 8], [hx + 17, hy + 10]], "#4a2414", 4);
      curve([[hx + 5, hy + 13], [hx + 9, hy + 14], [hx + 13, hy + 13]], "#8a3030");
      ell(hx + 3, hy + 7, 3, 1.5, "#f08878");
    }, "#2c1018");
    part(() => {
      const hx = 45, hy = 39 + bob;
      ell(hx, hy - 4, 19, 10, sph(hx, hy - 4, 19, 12, NAVY, weave));
      poly([[hx - 18, hy - 3], [hx + 18, hy - 3], [hx + 17, hy + 3], [hx - 17, hy + 3]], cylV(hx - 18, hx + 18, NAVY));
      poly([[hx + 8, hy + 3], [hx + 30, hy + 5], [hx + 28, hy + 8], [hx + 8, hy + 7]], "#182030");
      rect(hx - 16, hy - 1, 33, 2, "#f0c448");
      ell(hx + 9, hy - 7, 4, 4, sph(hx + 9, hy - 7, 4, 4, R("7a4a10 c08a24 f0c448 fff2a0")));
    }, "#060a20");
    // 腕とハンドルを握る手
    const h1 = [cx + Math.cos(rot + 3.5) * 27, cy + Math.sin(rot + 3.5) * 27];
    const wob = Math.sin(a) * 6;
    const hands = [[86 + Math.cos(a) * 5, 68 + Math.sin(a) * 7], [88 - Math.cos(a) * 4, 94 - Math.sin(a) * 6]];
    hands.forEach((h, i) => {
      part(() => {
        const sh = [44 + i * 8, 76 + i * 6 + bob];
        const el = [62 + i * 6 + wob * 0.3, i ? 100 : 86];
        tube([sh, el], 7.5, 5.5, SHIRT, (x, y) => (((y - bob) % 8) < 4 ? -0.45 : 0));
        tube([el, h], 5, 4, SKIN);
        ell(h[0], h[1], 6, 6, sph(h[0], h[1], 6, 6, SKIN));
        for (let k = -1; k <= 1; k++) rect(h[0] + 1, h[1] + k * 3, 4, 1, "#bc6c4c");
      }, "#2c1018");
    });
    part(() => { ell(h1[0], h1[1], 3, 3, sph(h1[0], h1[1], 3, 3, IRONL)); }, "#0a0a14", false);
    // 水しぶき
    part(() => {
      for (let x = 84; x <= 154; x++) {
        const y = 133 + Math.sin(x / 6 + a * 2) * 3 + Math.sin(x / 3.1 - a * 3) * 1.5;
        for (let j = Math.round(y); j <= 150; j++) px(x, j, tone(FOAM, j - y < 2 ? 0.95 : j - y < 4 ? 0.65 : 0.45 - (j - y) / 50 + (hash((x + f) >> 3, j >> 1) > 0.75 ? 0.28 : 0), x, j));
      }
    }, "#0c2c68");
    for (let i = 0; i < 12; i++) {
      const s = ((f + i * 7) % 24) / 24;
      const x = 92 + i * 5 + (hash(i, 4) - 0.5) * 14 * s, y = 132 - Math.sin(s * Math.PI) * (8 + hash(4, i) * 14);
      part(() => ell(x, y, 2.2 - s, 2.6 - s, i % 3 ? "#a0e0ff" : "#ffffff"), "#1448a0", false);
    }
    twink(f, 12, 94, 56, 6, "#eef4ff", "#50566e");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_canal_lock_keeper_hi;
}
]);
