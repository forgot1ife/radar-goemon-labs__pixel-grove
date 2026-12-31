window.pixelBatch("8531-hi",[
function(){
const food_japanese_hiyayakko_tofu_hi = (() => {
  // 葱と鰹節と生姜が躍る涼しげな冷奴の小鉢　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.34 + (bias || 0);
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, k = 1 - s;
      r.push([k * k * a[0] + 2 * k * s * b[0] + s * s * c[0], k * k * a[1] + 2 * k * s * b[1] + s * s * c[1]]);
    }
    return r;
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  function grain(s, a) { return (x, y) => vn(x * s, y * s) * a + hs(x, y) * a * 0.35; }
  function speck(a) { return (x, y) => { const h = hs(x, y); return h > 0.45 ? a : h < -0.45 ? -a : vn(x * 0.3, y * 0.3) * a * 0.6; }; }
  const indigo = M("080a24 121848 1e2c70 30489c 5474c8 a8c4f4", speck(0.16), 1);
  const silk = M("8c84a0 b8b4c8 dcdae4 f4f2f2 fffefa ffffff", grain(0.35, 0.04));
  const scal = M("0c3c1c 1c6c28 3ca434 7cd048 c8f480", grain(0.3, 0.1));
  const ginger = M("8c5410 c48820 ecbc3c fcdc6c fff2a8", speck(0.14));
  const bonito = M("7c3428 b05c44 d88c70 f4bca0 fce0cc", (x, y) => vn(x * 0.12 + y * 0.3, y * 0.25 - x * 0.1) * 0.55);
  const soy = M("1c0804 4a1c08 843c10 c87428", null, 1);
  function plate() {
    part(() => {
      poly([[11, 108], [82, 141], [82, 151], [11, 118]], indigo, 0.42, 0.2);
      poly([[82, 141], [153, 108], [153, 118], [82, 151]], indigo, 0.24, 0.2);
      poly([[82, 75], [153, 108], [82, 141], [11, 108]], indigo, 0.56, 0.45);
      poly([[82, 83], [137, 108], [82, 133], [27, 108]], indigo, 0.4, -0.3, -0.12);
    });
    for (const [x, y] of [[30, 108], [50, 118], [116, 118], [134, 109], [63, 90], [103, 91], [82, 137]]) {
      dot(x, y, 2, 1, "#a8c4f4");
      put(x, y, C("#ffffff"));
    }
  }
  function tofu() {
    part(() => {
      poly([[46, 72], [82, 89], [82, 125], [46, 108]], silk, 0.68, 0.22, 0.1);
      poly([[82, 89], [118, 72], [118, 108], [82, 125]], silk, 0.4, 0.22, 0.1);
      poly([[82, 55], [118, 72], [82, 89], [46, 72]], silk, 0.9, 0.16, 0.06);
      line(47, 73, 81, 89, "#ffffff");
      line(83, 89, 117, 73, "#dcdae4");
    });
    // 醤油のたれ
    part(() => {
      poly([[92, 74], [112, 70], [117, 73], [101, 82], [92, 80]], soy, 0.55);
      cap(106, 79, 106, 98, 3, 2, soy);
      ell(106, 99, 3, 4, soy);
      cap(97, 81, 97, 90, 2.5, 2, soy);
    }, "#3a1404");
    line(100, 75, 108, 73, "#f8c878");
    ell(86, 134, 9, 3, soy);
  }
  function onion(x, y) {
    part(() => {
      ell(x, y + 2, 5.5, 4, scal, 0, -0.18);
      ell(x, y, 5.5, 4, scal);
      dot(x, y, 2.4, 1.4, "#e8f8c0");
      put(x, y, C("#7cd048"));
    });
  }
  function scene(f, t) {
    blit(still("plate", plate, 0));
    blit(still("tofu", tofu, 0));
    part(() => {
      ell(66, 70, 11, 7, ginger);
      ell(68, 64, 7, 6, ginger, 0, 0.05);
      ell(69, 59, 4, 4, ginger, 0, 0.1);
    });
    for (const [x, y] of [[86, 76], [96, 68], [78, 79], [104, 73], [90, 70], [95, 77]]) onion(x, y);
    for (let i = 0; i < 9; i++) {
      const s = Math.sin(TAU * t * 2 + i * 1.7) * (2 + (i % 3));
      const bx = 82 + (i - 4) * 4, by = 66 - (i % 2) * 4;
      const tx = 82 + (i - 4) * 9 + s, ty = 36 + Math.abs(i - 4) * 5 - (i % 3) * 6 + Math.cos(TAU * t * 2 + i) * 2;
      part(() => {
        poly([[bx - 3, by], [(bx + tx) / 2 - 9, (by + ty) / 2 + 2], [tx - 4, ty + 3], [tx + 3, ty], [(bx + tx) / 2 + 7, (by + ty) / 2 - 3], [bx + 4, by - 1]], bonito, 0.5 + (i % 3) * 0.1, 0.4);
        path(bez([bx, by - 2], [(bx + tx) / 2 + 2 - s, (by + ty) / 2], [tx, ty + 4], 6), "#fce0cc");
      }, "#6c2c24");
    }
    for (let i = 0; i < 3; i++) {
      const p = (t + i / 3) % 1;
      const x = 14 + p * 22, y = 40 + i * 14;
      if (p < 0.8) path(bez([x, y], [x + 7, y - 4], [x + 14, y], 8), "#7ca8d8");
    }
    spark(58, 84, [0, 0, 1, 3, 1, 0, 0, 0][Math.floor(f / 3) % 8], "#c8e4ff");
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_japanese_hiyayakko_tofu_hi;
},
function(){
const med_spinal_board_hi = (() => {
  // 救急搬送に使う橙色の全身固定板　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.34 + (bias || 0);
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  function gleam(pos, w, k) {
    const white = C("#ffffff"), ol = C(OL);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x, c = L.p[i];
        if (!c || c === ol) continue;
        const d = Math.abs(x + y * 0.55 - pos);
        if (d < w) L.p[i] = mix(c, white, d < w * 0.45 ? k : k * 0.5);
      }
    }
  }
  function grain(s, a) { return (x, y) => vn(x * s, y * s) * a + hs(x, y) * a * 0.35; }
  function speck(a) { return (x, y) => { const h = hs(x, y); return h > 0.45 ? a : h < -0.45 ? -a : vn(x * 0.3, y * 0.3) * a * 0.6; }; }
  function brush(ang, a) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return (x, y) => vn((x * ca + y * sa) * 0.04, (y * ca - x * sa) * 0.75) * a;
  }
  const orange = M("6c1c04 a83404 dc5408 fc7c14 ffac48 ffe0a8", speck(0.04), 1);
  const strap = M("08080e 16161e 2a2a36 484856 6c6c7c", (x, y) => ((x - y + 164) % 3 === 0 ? -0.1 : 0.04));
  const steel = M("34344c 646884 989cb4 ccd4e4 ffffff", brush(0.6, 0.2), 1);
  const pad = M("0c1c5c 1838a0 2c64dc 54a0fc a8d4ff", grain(0.4, 0.07), 1);
  const CA = Math.cos(-0.98), SA = Math.sin(-0.98);
  function P(u, v) { return [80 + u * CA - v * SA, 83 + u * SA + v * CA]; }
  function stad(du, dv, r) {
    const pts = [];
    for (const [cu, cv, a] of [[du - r, dv - r, 0], [-du + r, dv - r, 1], [-du + r, -dv + r, 2], [du - r, -dv + r, 3]]) {
      for (let i = 0; i <= 5; i++) {
        const g = (a + i / 5) * Math.PI / 2;
        pts.push(P(cu + Math.cos(g) * r, cv + Math.sin(g) * r));
      }
    }
    return pts;
  }
  function deck() {
    part(() => {
      const top = stad(71, 27, 18);
      poly(top.map(q => [q[0] + 6, q[1] + 5]), orange, 0.24, 0.2);
      poly(top, orange, 0.58, 0.4, 0.22);
    });
    const inner = stad(64, 20, 14);
    for (let i = 0; i < inner.length; i++) {
      const a = inner[i], b = inner[(i + 1) % inner.length];
      line(a[0], a[1], b[0], b[1], "#a83404");
    }
    // 持ち手穴
    for (const v of [-22.5, 22.5]) {
      for (const u of [-50, -16, 20]) {
        part(() => {
          const a = P(u - 7, v), b = P(u + 7, v);
          cap(a[0], a[1], b[0], b[1], 3.2, 3.2, M("140804 2c1006 4a1c08"));
        }, "#ffac48");
      }
    }
  }
  function scene(f, t) {
    const click = f % 24 < 4 ? 1.6 : 0;
    blit(still("deck", deck, 0));
    // 頭部固定枕
    for (const s of [-1, 1]) {
      part(() => {
        const q = [P(39, s * 5), P(62, s * 5), P(62, s * 19), P(39, s * 19)];
        poly(q.map(p => [p[0] + 3, p[1] + 3]), pad, 0.25);
        poly(q, pad, 0.6, 0.4);
        const a = P(43, s * 12), b = P(58, s * 12);
        cap(a[0], a[1], b[0], b[1], 3.6, 3.6, pad, 0.08);
      });
    }
    for (const u of [-38, -6, 27]) {
      part(() => {
        poly([P(u - 6, -30), P(u + 6, -30), P(u + 6, 30), P(u - 6, 30)], strap, 0.55, 0.3);
        poly([P(u - 6, 27), P(u + 6, 27), P(u + 6, 30), P(u - 6, 30)], strap, 0.2);
        for (const e of [-3.5, 3.5]) {
          const a = P(u + e, -28), b = P(u + e, 28);
          line(a[0], a[1], b[0], b[1], "#6c6c7c");
        }
      });
      const k = click * (u === -6 ? 1 : 0.7);
      part(() => {
        poly([P(u - 8, -8 - k), P(u + 8, -8 - k), P(u + 8, 8 - k), P(u - 8, 8 - k)], steel, 0.62, 0.5, 0.24);
        poly([P(u - 4, -3 - k), P(u + 4, -3 - k), P(u + 4, 3 - k), P(u - 4, 3 - k)], M("7c1010 c42820 f45844 ffa090"), 0.55);
      });
    }
    const g = (f / 48) * 300 - 40;
    if (g < 260) gleam(g, 7, 0.55);
    const a = P(-6, -10), sp = f % 24 >= 2 && f % 24 < 9 ? [1, 3, 5, 4, 3, 2, 1][f % 24 - 2] : 0;
    spark(a[0] - 3, a[1] - 3, sp, "#ffe680");
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_spinal_board_hi;
},
function(){
const body_crab_eyestalk_hi = (() => {
  // ぴょこんと伸びるカニの二本眼柄　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, k = 1 - s;
      r.push([k * k * a[0] + 2 * k * s * b[0] + s * s * c[0], k * k * a[1] + 2 * k * s * b[1] + s * s * c[1]]);
    }
    return r;
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1, R = Math.max(r0, r1);
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b - R); y <= d + R; y++) {
      for (let x = Math.floor(a - R); x <= c + R; x++) {
        let best = 1.0001, nx = 0, ny = 0;
        for (let i = 0; i < n; i++) {
          const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
          let s = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = r0 + (r1 - r0) * (i + s) / n + 0.2;
          const k = (ex * ex + ey * ey) / (w * w);
          if (k < best) { best = k; nx = ex / w; ny = ey / w; }
        }
        if (best > 1) continue;
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - best)) + 0.4) / 1.34 + (bias || 0);
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function grain(s, a) { return (x, y) => vn(x * s, y * s) * a + hs(x, y) * a * 0.35; }
  function speck(a) { return (x, y) => { const h = hs(x, y); return h > 0.45 ? a : h < -0.45 ? -a : vn(x * 0.3, y * 0.3) * a * 0.6; }; }
  const shell = M("5c0c08 961c0c cc3c10 f0661c ff9438 ffc870", speck(0.11), 1);
  const stalk = M("6c1408 a82c0c dc5418 fc8430 ffb860", grain(0.6, 0.08), 1);
  const belly = M("a86030 dc9c5c f8cc8c ffe8bc", grain(0.4, 0.06));
  const eye = M("04020a 0e081c 1c1430 383060 70689c", null, 1);
  function shellBase() {
    part(() => {
      for (let i = 0; i < 9; i++) {
        const x = 27 + i * 14, y = 115 - Math.sin(Math.PI * (i + 0.5) / 10) * 15;
        poly([[x - 7, y + 8], [x + (i - 4) * 1.5 - 1, y - 7], [x + 7, y + 8]], shell, 0.6, 0.4);
      }
      const pts = [];
      for (let i = 0; i <= 24; i++) pts.push([82 - Math.cos(i / 24 * Math.PI) * 68, 126 - Math.sin(i / 24 * Math.PI) * 28]);
      for (let i = 0; i <= 16; i++) pts.push([150 - i * 136 / 16, 126 + Math.sin(i / 16 * Math.PI) * 21]);
      poly(pts, shell, 0.48, 0.5);
      ell(82, 118, 56, 20, shell);
    });
    part(() => {
      const pts = [];
      for (let i = 0; i <= 16; i++) pts.push([34 + i * 6, 134 + Math.sin(i / 16 * Math.PI) * 4]);
      for (let i = 16; i >= 0; i--) pts.push([34 + i * 6, 135 + Math.sin(i / 16 * Math.PI) * 12]);
      poly(pts, belly, 0.6, 0.4);
    }, "#6c1408");
    for (const [x, y, r] of [[44, 116, 3], [52, 108, 2], [114, 109, 3], [124, 118, 2], [70, 104, 2], [100, 106, 1.5], [36, 124, 2], [130, 126, 2]]) {
      ell(x, y, r, r, stalk, 0, 0.12);
      put(x - 1, y - 1, C("#ffe0a0"));
    }
    path(bez([69, 122], [82, 134], [95, 122], 12), "#4a0804", 2);
    dot(56, 124, 6, 3, "#ff7c70");
    dot(108, 124, 6, 3, "#ff7c70");
  }
  function scene(f, t) {
    const s = Math.sin(TAU * t * 2), look = Math.round(Math.sin(TAU * t) * 5);
    for (const side of [-1, 1]) {
      const e = s * side * 11;
      const bx = 82 + side * 24, tx = 82 + side * 38 + look * 0.6, ty = 46 - e;
      part(() => {
        tube(bez([bx, 108], [bx + side * 2, 80], [tx, ty + 10], 8), 8, 6, stalk);
        for (let i = 1; i < 4; i++) {
          const k = i / 4, x = bx + (tx - bx) * k * k + side * 2 * 2 * k * (1 - k), y = 108 + (ty + 10 - 108) * k;
          path(bez([x - 7, y], [x, y + 4], [x + 7, y], 6), "#961c0c");
          path(bez([x - 6, y + 2], [x, y + 6], [x + 6, y + 2], 6), "#ffb860");
        }
        ell(bx, 107, 11, 7, shell);
      });
      part(() => { ell(tx, ty + 8, 9, 7, stalk); });
      part(() => { ell(tx, ty - 6, 18, 18, eye); });
      dot(tx - 6 + look, ty - 12, 4.5, 4.5, "#ffffff");
      dot(tx + 4 + look, ty, 2, 2, "#c8c0f8");
      put(Math.round(tx + 8 + look), ty - 5, C("#ffffff"));
      if (f % 48 >= 44 && f % 48 < 47 && side === 1) {
        part(() => { ell(tx, ty - 6, 18, 18, stalk); });
        path(bez([tx - 11, ty - 5], [tx, ty + 2], [tx + 11, ty - 5], 8), "#4a0804", 2);
      }
    }
    blit(still("shell", shellBase, 0));
    for (let i = 0; i < 4; i++) {
      const p = (t + i / 4) % 1;
      const x = 82 + Math.sin(TAU * (p + i * 0.3)) * 6 + (i % 2 ? 6 : -6), y = 96 - p * 68, r = 2 + (i % 2) * 2;
      part(() => { dot(x, y, r, r, "#a8dcf8"); }, "#4c8cc0");
      put(Math.round(x - r / 2), Math.round(y - r / 2), C("#ffffff"));
    }
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_crab_eyestalk_hi;
},
function(){
const play_arcade_ticket_ribbon_hi = (() => {
  // 景品と交換する連なる赤い抽選券束　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rbox(x0, y0, w, h, r, m, bias, grad) {
    if (bias === undefined) bias = 0.58;
    if (grad === undefined) grad = 0.3;
    for (let y = Math.round(y0); y < y0 + h; y++) {
      for (let x = Math.round(x0); x < x0 + w; x++) {
        const qx = x < x0 + r ? x0 + r : x > x0 + w - 1 - r ? x0 + w - 1 - r : x;
        const qy = y < y0 + r ? y0 + r : y > y0 + h - 1 - r ? y0 + h - 1 - r : y;
        const nx = (x - qx) / (r + 0.3), ny = (y - qy) / (r + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        let t = bias + (-0.5 * nx - 0.62 * ny) * 0.4 + (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55) * grad;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  const box = M("14104c 242480 3844b4 5c70e0 98acf8 e0e8ff", null, 1);
  const gold = M("7c4808 bc7c10 f0b428 ffdc58 fff6b8", null, 1);
  const dim2 = M("3c2408 6c4410 9c6c20 c49c48");
  function machine() {
    part(() => {
      rbox(24, 13, 116, 37, 9, box, 0.56, 0.45);
      rbox(30, 18, 104, 15, 5, M("08061c 141038 24205c"), 0.4);
      rbox(46, 39, 72, 8, 3, M("04020c 100c24 201c3c"), 0.35);
      line(48, 47, 115, 47, "#98acf8");
      for (const x of [30, 36, 128, 134]) { dot(x, 41, 1, 3, "#14104c"); }
    });
  }
  const PITCH = 26;
  function cx(y) { return 82 + 25 * Math.sin((y - 45) / 104 * TAU * 1.25) * Math.min(1, (y - 45) / 26); }
  function ribbon(off) {
    const red = C("#e82c34"), hi = C("#ff6c60"), lo = C("#a41028"), dk = C("#6c0820");
    const cream = C("#ffe8c0"), creamD = C("#d89c70");
    for (let y = 45; y <= 150; y++) {
      const c = cx(y), slope = (cx(y + 2) - cx(y - 2)) / 4;
      const hw = 32 - Math.min(6, Math.abs(slope) * 4);
      const s = ((y - off) % PITCH + PITCH) % PITCH;
      const near = Math.min(s, PITCH - s);
      for (let x = Math.ceil(c - hw); x <= c + hw; x++) {
        const u = (x - c) / hw, side = (1 - Math.abs(u)) * hw;
        if (near * near + side * side < 20) continue;
        let tone = slope * 0.9 - u * 0.35 + BY[((y & 3) << 2) | (x & 3)] * 0.5;
        let col = tone > 0.34 ? hi : tone > -0.34 ? red : tone > -0.8 ? lo : dk;
        if (side < 2) col = dk;
        else if (near >= 3.5 && side >= 4 && (near < 5 || side < 6)) col = tone > -0.3 ? cream : creamD;
        if (near < 1.2) col = ((x >> 2) & 1) ? cream : dk;
        put(x, y, col);
      }
    }
  }
  function scene(f, t) {
    const off = f / 48 * PITCH * 3;
    part(() => {
      ribbon(off);
      for (let k = -4; k < 9; k++) {
        const y = Math.round(off + k * PITCH + 13);
        if (y < 51 || y > 142) continue;
        const x = Math.round(cx(y));
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.6 : 8;
          pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
        }
        poly(pts, gold, 0.68, 0.5, 0.22);
      }
    });
    blit(still("machine", machine, 0));
    for (let i = 0; i < 6; i++) {
      const on = (Math.floor(f / 4) + i) % 3 === 0, x = 41 + i * 16.4;
      part(() => { ell(x, 25, 4.5, 4.5, on ? gold : dim2, 0, on ? 0.18 : 0); }, "#08061c");
      if (on) { put(Math.round(x) - 1, 23, C("#ffffff")); spark(x, 25, 0); }
    }
    spark(cx(78) - 24, 78, [0, 1, 3, 5, 3, 1, 0, 0][Math.floor(f / 2) % 8], "#ffe680");
    spark(cx(122) + 24, 122, [0, 0, 0, 0, 1, 3, 4, 2][Math.floor(f / 2) % 8], "#ffe680");
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_arcade_ticket_ribbon_hi;
},
function(){
const appl_bread_proofer_box_hi = (() => {
  // パン生地を温め発酵させる折りたたみ発酵器　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rbox(x0, y0, w, h, r, m, bias, grad) {
    if (bias === undefined) bias = 0.58;
    if (grad === undefined) grad = 0.3;
    for (let y = Math.round(y0); y < y0 + h; y++) {
      for (let x = Math.round(x0); x < x0 + w; x++) {
        const qx = x < x0 + r ? x0 + r : x > x0 + w - 1 - r ? x0 + w - 1 - r : x;
        const qy = y < y0 + r ? y0 + r : y > y0 + h - 1 - r ? y0 + h - 1 - r : y;
        const nx = (x - qx) / (r + 0.3), ny = (y - qy) / (r + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        let t = bias + (-0.5 * nx - 0.62 * ny) * 0.4 + (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55) * grad;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, k = 1 - s;
      r.push([k * k * a[0] + 2 * k * s * b[0] + s * s * c[0], k * k * a[1] + 2 * k * s * b[1] + s * s * c[1]]);
    }
    return r;
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  function grain(s, a) { return (x, y) => vn(x * s, y * s) * a + hs(x, y) * a * 0.35; }
  function speck(a) { return (x, y) => { const h = hs(x, y); return h > 0.45 ? a : h < -0.45 ? -a : vn(x * 0.3, y * 0.3) * a * 0.6; }; }
  function brush(ang, a) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return (x, y) => vn((x * ca + y * sa) * 0.04, (y * ca - x * sa) * 0.75) * a;
  }
  const white = M("6c6c90 9c9cb8 c8cada e6e8f0 f8f9fc ffffff", grain(0.5, 0.025));
  const dough = M("9c6428 c89048 e8bc74 fcdca0 fff0c8", speck(0.07), 1);
  const tray = M("2c2830 504850 807478 b4a8a4 e8dcd0", brush(0, 0.18), 1);
  const dark = M("0c0c1c 181830 282848 404064");
  const lamp = M("8c3c08 d4700c ffac20 ffdc60 fff4b0", null, 1);
  function cabinet() {
    part(() => {
      poly([[126, 30], [147, 18], [147, 132], [126, 146]], white, 0.3, 0.3);
      poly([[21, 30], [42, 18], [147, 18], [126, 30]], white, 0.84, 0.15);
      for (let i = 0; i < 6; i++) line(132, 98 + i * 6, 141, 92 + i * 6, "#6c6c90", 2);
    });
    part(() => { rbox(17, 28, 110, 119, 6, white, 0.66, 0.3); });
    part(() => { rbox(26, 37, 92, 80, 5, M("606484 8488a8 b4b8d0"), 0.55); rbox(31, 42, 82, 70, 3, dark, 0.4); });
    part(() => { rbox(26, 123, 92, 17, 4, M("a4a8c4 c4c8dc e0e2ee"), 0.55); rbox(32, 126, 40, 11, 2, dark, 0.2); });
    for (const x of [30, 108]) part(() => { rbox(x, 148, 14, 5, 2, dark, 0.7); });
  }
  function scene(f, t) {
    const g = (1 - Math.cos(TAU * t)) / 2;
    blit(still("cabinet", cabinet, 0));
    // 庫内の温かい光
    for (let y = 43; y <= 110; y++) {
      for (let x = 32; x <= 111; x++) {
        const dx = (x - 72) / 46, dy = (y - 46) / 72;
        let v = 1 - Math.sqrt(dx * dx + dy * dy) * 0.85 + g * 0.08 + BY[((y & 3) << 2) | (x & 3)] * 0.14;
        const c = v > 0.78 ? "#ffcc68" : v > 0.64 ? "#ec9c38" : v > 0.48 ? "#c46c24" : v > 0.32 ? "#8c421c" : v > 0.16 ? "#602a18" : "#3c1814";
        put(x, y, C(c));
      }
    }
    for (const x of [35, 108]) line(x, 44, x, 110, "#3c1814", 2);
    for (let y = 58; y < 100; y += 16) { line(33, y, 39, y, "#e8dcd0"); line(105, y, 111, y, "#e8dcd0"); }
    part(() => { rbox(56, 43, 32, 6, 2, lamp, 0.65 + g * 0.2); });
    part(() => {
      poly([[37, 92], [107, 92], [111, 101], [33, 101]], tray, 0.6, 0.3);
      rbox(33, 101, 79, 5, 1, tray, 0.42);
    }, "#2c1410");
    for (const [x, r] of [[54, 0], [90, 1]]) {
      const rx = 15 + g * 4 - r, ry = 11 + g * 7 - r * 0.5;
      part(() => {
        const pts = [];
        for (let i = 0; i <= 18; i++) {
          const a = Math.PI + i / 18 * Math.PI;
          pts.push([x + Math.cos(a) * rx, 95 + Math.sin(a) * ry * 1.4]);
        }
        pts.push([x + rx - 3, 99], [x - rx + 3, 99]);
        poly(pts, dough, 0.46, 0.2);
        ell(x, 90 - g * 3, rx - 2, ry - 1, dough);
      }, "#6c3410");
      path(bez([x - 6, 88 - g * 6], [x - 1, 85 - g * 7], [x + 3, 88 - g * 6], 6), "#c89048");
      dot(x - 5, 86 - g * 6, 3, 2, "#fff6dc");
    }
    // ガラスの反射と取っ手
    for (let i = 0; i < 26; i++) {
      put(40 + i, 74 - i, C("#ffe8c8"));
      if (i < 18) { put(48 + i, 78 - i, C("#ffe8c8")); put(49 + i, 78 - i, C("#ffe8c8")); }
    }
    part(() => { rbox(120, 46, 6, 58, 3, tray, 0.72); });
    // 表示と温度ランプ
    const seg = C("#60f8b0");
    [[35, "1110111"], [47, "1111111"]].forEach(([x], n) => {
      const bits = n ? "1111111" : "1101101";
      const S = [[x + 1, 128, x + 5, 128], [x + 6, 128, x + 6, 131], [x + 6, 132, x + 6, 135], [x + 1, 135, x + 5, 135], [x, 132, x, 135], [x, 128, x, 131], [x + 1, 131, x + 5, 131]];
      S.forEach((q, i) => { if (bits[i] === "1") line(q[0], q[1], q[2], q[3], seg); });
    });
    dot(59, 129, 1, 1, seg); dot(64, 129, 1.4, 1.4, "#60f8b0");
    for (let i = 0; i < 4; i++) line(61, 132 + i, 68, 132 + i, i < 1 + Math.floor(g * 3.9) ? "#60f8b0" : "#284c48");
    const on = Math.floor(f / 6) % 2 === 0;
    part(() => { ell(84, 131, 4.5, 4.5, lamp, 0, on ? 0.2 : -0.25); }, "#44446c");
    if (on) spark(84, 131, 2, "#ffdc60");
    part(() => { ell(104, 131, 8, 8, white, 0, -0.05); line(104, 131, 104 + Math.round(5 * Math.sin(g * 1.6 - 0.8)), 131 - Math.round(5 * Math.cos(g * 1.6 - 0.8)), "#c43020", 2); });
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return appl_bread_proofer_box_hi;
},
function(){
const stat_brass_seal_chop_box_hi = (() => {
  // 印鑑と朱肉が収まる漆塗りの印箱　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.34 + (bias || 0);
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rbox(x0, y0, w, h, r, m, bias, grad) {
    if (bias === undefined) bias = 0.58;
    if (grad === undefined) grad = 0.3;
    for (let y = Math.round(y0); y < y0 + h; y++) {
      for (let x = Math.round(x0); x < x0 + w; x++) {
        const qx = x < x0 + r ? x0 + r : x > x0 + w - 1 - r ? x0 + w - 1 - r : x;
        const qy = y < y0 + r ? y0 + r : y > y0 + h - 1 - r ? y0 + h - 1 - r : y;
        const nx = (x - qx) / (r + 0.3), ny = (y - qy) / (r + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        let t = bias + (-0.5 * nx - 0.62 * ny) * 0.4 + (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55) * grad;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, k = 1 - s;
      r.push([k * k * a[0] + 2 * k * s * b[0] + s * s * c[0], k * k * a[1] + 2 * k * s * b[1] + s * s * c[1]]);
    }
    return r;
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  function wood(ang, freq, amp) {
    const ca = Math.cos(ang), sa = Math.sin(ang), k = amp || 1;
    return (x, y) => {
      const u = x * ca + y * sa, v = y * ca - x * sa;
      const w = v * freq + vn(u * 0.045, v * 0.12) * 5;
      const f = w - Math.floor(w);
      return ((f < 0.2 ? -0.13 : f < 0.34 ? 0.07 : 0) + vn(u * 0.18, v * 0.9) * 0.12) * k;
    };
  }
  function grain(s, a) { return (x, y) => vn(x * s, y * s) * a + hs(x, y) * a * 0.35; }
  function speck(a) { return (x, y) => { const h = hs(x, y); return h > 0.45 ? a : h < -0.45 ? -a : vn(x * 0.3, y * 0.3) * a * 0.6; }; }
  const lac = M("06040a 120a12 221420 3c2434 68445c b894ac", grain(0.08, 0.05), 1);
  const velvet = M("3c040c 6c0c18 9c1824 cc2c30 ec5848", speck(0.09));
  const brass = M("5c3008 9a6414 d09a24 f4cc44 ffec90 fffce0", null, 1);
  const ivory = M("8c7458 bca480 e4d0a8 f8ecd0 fffcf0", wood(0.0, 0.3, 0.4), 1);
  const vermil = M("6c0404 a80c0c e02414 ff5430 ffa878 ffe0d0", speck(0.08), 1);
  const china = M("6c7494 a4acc4 d4dae8 f4f6fc ffffff", null, 1);
  function base() {
    part(() => {
      poly([[10, 117], [154, 117], [150, 140], [14, 140]], lac, 0.42, 0.35, 0.3);
      poly([[24, 82], [140, 82], [154, 117], [10, 117]], lac, 0.62, 0.3, 0.24);
      poly([[30, 87], [134, 87], [145, 112], [19, 112]], velvet, 0.42, -0.25, -0.18);
      line(14, 140, 149, 140, "#68445c");
      line(12, 120, 152, 120, "#d09a24");
      for (const x of [16, 146]) poly([[x - 4, 118], [x + 4, 118], [x + 3, 138], [x - 3, 138]], brass, 0.55, 0.4);
    });
    part(() => { rbox(72, 115, 20, 16, 3, brass); dot(82, 122, 2.5, 2.5, "#3c1c04"); line(82, 123, 82, 127, "#3c1c04"); });
  }
  function scene(f, t) {
    const sw = Math.round(Math.sin(TAU * t) * 3);
    part(() => {
      poly([[24, 82], [140, 82], [144, 20 + sw], [20, 20 + sw]], lac, 0.5, 0.4, 0.3);
      poly([[31, 75], [133, 75], [136, 27 + sw], [28, 27 + sw]], velvet, 0.5, 0.45, -0.18);
      for (const [a, b] of [[[31, 75], [133, 75]], [[133, 75], [136, 27 + sw]], [[136, 27 + sw], [28, 27 + sw]], [[28, 27 + sw], [31, 75]]]) line(a[0], a[1], b[0], b[1], "#d09a24");
    });
    // 蒔絵の花
    const fy = 50 + Math.round(sw * 0.5);
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * TAU / 5;
        ell(82 + Math.cos(a) * 10, fy + Math.sin(a) * 10, 7.5, 7.5, brass);
      }
      ell(82, fy, 5, 5, brass, 0, -0.25);
      dot(82, fy, 1.5, 1.5, "#fffce0");
    }, "#5c1408");
    path(bez([92, fy + 6], [108, fy + 14], [124, fy + 4], 10), "#f4cc44");
    path(bez([72, fy + 6], [56, fy + 16], [42, fy + 8], 10), "#f4cc44");
    for (const [x, y] of [[108, fy + 10], [118, fy + 7], [56, fy + 11], [46, fy + 9]]) part(() => { ell(x, y - 3, 5, 2.6, brass, -0.5); }, 0);
    for (const [x, y] of [[44, 38], [120, 40], [110, 33], [56, 34]]) { put(x, y + sw, C("#f4cc44")); put(x + 1, y + sw, C("#ffec90")); }
    for (const x of [38, 122]) part(() => { rbox(x - 6, 79, 12, 6, 2, brass); });
    blit(still("base", base, 0));
    // 象牙の印鑑
    part(() => { cap(34, 101, 68, 94, 8, 8, ivory); });
    part(() => { ell(34, 101, 6, 8.4, ivory, -0.2, -0.12); ell(34, 101, 3.6, 5.4, vermil, -0.2); });
    part(() => { cap(58, 96, 62, 95, 8.6, 8.6, brass); });
    // 朱肉
    part(() => {
      ell(110, 103, 28, 13, china, 0, -0.12);
      ell(110, 98, 28, 13, china);
      ell(110, 97, 22, 9.5, vermil, 0, -0.06);
      ell(110, 95, 18, 7, vermil, 0, 0.04);
    });
    path(bez([88, 104], [110, 116], [132, 104], 12), "#3c68b4");
    const gx = Math.round(Math.sin(TAU * t) * 9);
    path(bez([102 + gx, 93], [108 + gx, 90], [116 + gx, 92], 8), "#ffe0d0", 2);
    spark(100 + gx, 95, f % 24 < 12 ? [0, 1, 2, 3, 4, 3][f % 12 >> 1] : 0, "#ffa878");
    spark(130, 26 + sw, f % 48 >= 24 && f % 48 < 36 ? [2, 3, 5, 3][(f >> 1) % 4] : 0, "#ffec90");
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_brass_seal_chop_box_hi;
},
function(){
const furn_stained_glass_banker_lamp_hi = (() => {
  // 深い緑の硝子笠が灯る古典バンカーズ灯　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.34 + (bias || 0);
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, k = 1 - s;
      r.push([k * k * a[0] + 2 * k * s * b[0] + s * s * c[0], k * k * a[1] + 2 * k * s * b[1] + s * s * c[1]]);
    }
    return r;
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1, R = Math.max(r0, r1);
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b - R); y <= d + R; y++) {
      for (let x = Math.floor(a - R); x <= c + R; x++) {
        let best = 1.0001, nx = 0, ny = 0;
        for (let i = 0; i < n; i++) {
          const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
          let s = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = r0 + (r1 - r0) * (i + s) / n + 0.2;
          const k = (ex * ex + ey * ey) / (w * w);
          if (k < best) { best = k; nx = ex / w; ny = ey / w; }
        }
        if (best > 1) continue;
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - best)) + 0.4) / 1.34 + (bias || 0);
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  function grain(s, a) { return (x, y) => vn(x * s, y * s) * a + hs(x, y) * a * 0.35; }
  function brush(ang, a) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return (x, y) => vn((x * ca + y * sa) * 0.04, (y * ca - x * sa) * 0.75) * a;
  }
  const brass = M("4a2404 885408 c48c1c ecbc38 ffe47c fffad8", brush(1.5708, 0.14), 1);
  const green = M("021a14 05362a 0a5a3c 12864e 28b468 6ce094 d0ffe0", grain(0.12, 0.08), 1);
  const glow = M("c8a030 f0d060 fff0a0 fffbe0");
  function stand() {
    part(() => {
      ell(82, 143, 48, 10, brass, 0, -0.14);
      ell(82, 137, 45, 10, brass);
      ell(82, 134, 30, 7, brass, 0, 0.1);
      ell(82, 130, 17, 6, brass);
      for (let x = 46; x <= 118; x += 8) dot(x, 141 + Math.sqrt(1 - ((x - 82) / 46) ** 2) * 3, 1, 1, "#fffad8");
    });
    part(() => {
      cap(82, 128, 82, 72, 5.5, 5, brass);
      for (const [y, r] of [[123, 11], [112, 8], [78, 9]]) ell(82, y, r, 4.5, brass);
      ell(82, 101, 8, 10, brass);
    });
    part(() => {
      tube(bez([78, 84], [50, 80], [34, 58], 10), 3.4, 3.4, brass);
      tube(bez([86, 84], [114, 80], [130, 58], 10), 3.4, 3.4, brass);
    });
  }
  function shadeGlass() {
    part(() => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI + i / 24 * Math.PI;
        pts.push([82 + Math.cos(a) * 64, 64 + Math.sin(a) * 36]);
      }
      for (let i = 0; i <= 12; i++) pts.push([146 - i * 128 / 12, 66 + Math.sin(i / 12 * Math.PI) * 5]);
      for (let y = 27; y <= 71; y++) for (let x = 18; x <= 146; x++) {
        const u = (x - 82) / 64, top = 64 - 36 * Math.sqrt(Math.max(0, 1 - u * u)), bot = 66 + 5 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y < top || y > bot) continue;
        const v = (y - top) / (bot - top + 1);
        let t = 0.66 - v * 0.62 - u * 0.2 + Math.max(0, 1 - Math.abs(v - 0.2) * 7) * 0.3 * (1 - u * u);
        const rib = ((Math.asin(Math.max(-1, Math.min(1, u))) * 9) % 1 + 1) % 1;
        t += rib < 0.18 ? -0.14 : rib < 0.34 ? 0.1 : 0;
        if (v > 0.86) t += 0.22;
        put(x, y, shade(green, t, x, y));
      }
    });
    part(() => {
      tube(bez([18, 66], [82, 77], [146, 66], 20), 3, 3, brass);
      for (const x of [21, 143]) { ell(x, 63, 8, 9, brass); ell(x, 63, 3, 3, brass, 0, -0.2); }
      ell(82, 27, 13, 5, brass);
      ell(82, 21, 5, 5, brass);
    });
  }
  function scene(f, t) {
    const sw = Math.sin(TAU * t * 2) * 5, warm = (1 - Math.cos(TAU * t)) / 2;
    blit(still("stand", stand, 0));
    blit(still("shade", shadeGlass, 0));
    // 笠の下の灯り
    for (let x = 34; x <= 130; x++) {
      const u = (x - 82) / 48, y = 75 + Math.round((1 - u * u) * 2);
      put(x, y, shade(glow, 0.95 - u * u * 0.6 + warm * 0.1, x, y));
      if (Math.abs(u) < 0.8) put(x, y + 1, shade(glow, 0.62 - u * u * 0.5 + warm * 0.1, x, y + 1));
    }
    for (let i = 0; i < 26; i++) {
      const x = 36 + ((i * 37) % 93), y = 81 + ((i * 17) % 24);
      if (Math.abs(x - 82) < 14 || (i + Math.floor(f / 4)) % 3 === 0) continue;
      put(x, y, C("#f0d060"));
      if (warm > 0.5 && i % 2) put(x + 1, y, C("#fff0a0"));
    }
    part(() => {
      const ex = 112 + sw, ey = 106 - Math.abs(sw) * 0.2;
      for (let i = 0; i <= 9; i++) ell(112 + sw * (i / 9) ** 2, 73 + (ey - 73) * i / 9, 2, 2, brass, 0, i % 2 ? 0.15 : -0.05);
      ell(ex, ey + 6, 4.5, 6, brass);
    }, "#3a1c04");
    const gx = 38 + ((t * 2) % 1) * 84;
    if (f % 24 < 18) { const u = (gx - 82) / 64; spark(gx, 71 - 36 * Math.sqrt(1 - u * u), [1, 2, 3, 4, 3, 2][(f >> 1) % 6], "#d0ffe0"); }
    spark(79, 19, warm > 0.8 ? 3 : 0, "#ffe47c");
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_stained_glass_banker_lamp_hi;
},
function(){
const dev_polaroid_printer_dock_hi = (() => {
  // スマホ写真を焼き出す小さな携帯プリンター　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function rbox(x0, y0, w, h, r, m, bias, grad) {
    if (bias === undefined) bias = 0.58;
    if (grad === undefined) grad = 0.3;
    for (let y = Math.round(y0); y < y0 + h; y++) {
      for (let x = Math.round(x0); x < x0 + w; x++) {
        const qx = x < x0 + r ? x0 + r : x > x0 + w - 1 - r ? x0 + w - 1 - r : x;
        const qy = y < y0 + r ? y0 + r : y > y0 + h - 1 - r ? y0 + h - 1 - r : y;
        const nx = (x - qx) / (r + 0.3), ny = (y - qy) / (r + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        let t = bias + (-0.5 * nx - 0.62 * ny) * 0.4 + (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55) * grad;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  function grain(s, a) { return (x, y) => vn(x * s, y * s) * a + hs(x, y) * a * 0.35; }
  const shellW = M("6c7c9c 9cacc8 c4d4e8 e4eef8 ffffff", grain(0.5, 0.025), 1);
  const aqua = M("1c5474 3484a4 58b0cc 8cd4e4 c4f0f4 eefcff", null, 1);
  const slot = M("04080f 0c1424 1c2840 34446c");
  const paper = M("a8a0a4 d4ccc8 f4eee4 fffcf4 ffffff", grain(0.8, 0.03));
  function rear() {
    part(() => {
      rbox(25, 78, 114, 42, 16, shellW, 0.74, 0.25);
      rbox(42, 86, 80, 9, 4, slot, 0.4);
    });
  }
  function front() {
    part(() => {
      rbox(19, 95, 126, 49, 15, shellW, 0.62, 0.35);
      rbox(19, 113, 126, 31, 14, aqua, 0.6, 0.35);
      line(22, 113, 141, 113, "#1c5474");
      line(22, 114, 141, 114, "#eefcff");
      rbox(40, 93, 84, 4, 2, slot, 0.45);
    });
    part(() => { ell(82, 129, 13, 13, shellW); ell(82, 129, 9, 9, M("08102c 142458 2c4490 5878c8 b0d0ff", null, 1)); dot(78, 125, 2.4, 2, "#ffffff"); put(86, 133, C("#b0d0ff")); });
    for (let i = 0; i < 4; i++) { line(108 + i * 6, 123, 108 + i * 6, 135, "#1c5474", 2); }
    for (const x of [32, 122]) part(() => { rbox(x, 143, 12, 5, 2, slot, 0.8); });
  }
  function scene(f, t) {
    const g = (1 - Math.cos(TAU * t)) / 2;
    const top = Math.round(58 - g * 40);
    blit(still("rear", rear, 0));
    part(() => {
      const x = 47;
      for (let y = top; y < 93; y++) {
        for (let i = 0; i < 70; i++) put(x + i, y, shade(paper, 0.82 - i / 70 * 0.2 + (i < 2 ? 0.15 : 0), x + i, y));
      }
      const px0 = x + 6, py0 = top + 6, pw = 58;
      for (let y = py0; y < Math.min(93, py0 + 58); y++) {
        for (let i = 0; i < pw; i++) {
          const X = px0 + i, v = y - py0, b = BY[((y & 3) << 2) | (X & 3)];
          let c = v + b * 8 < 10 ? "#3c8ce0" : v + b * 8 < 20 ? "#64b0f0" : "#a4dcfc";
          const m1 = 14 + Math.abs(i - 19) * 0.95, m2 = 21 + Math.abs(i - 43) * 0.8;
          if (v >= m2) c = i > 43 ? "#5468a0" : "#7c94c4";
          if (v >= m2 && v < m2 + 5 - (i % 3)) c = "#f4f8ff";
          if (v >= m1) c = i > 19 ? "#3c4c84" : "#6478b0";
          if (v >= m1 && v < m1 + 6 - (i % 4)) c = i > 19 ? "#c8d8f4" : "#ffffff";
          const hill = 37 + Math.sin(i * 0.13) * 4 + b * 2;
          if (v >= hill) c = v > hill + 8 ? "#2c7c34" : "#4cac40";
          if (v >= hill + 2 && hs(i, v) > 0.42) c = hs(i + 9, v) > 0 ? "#ffe45c" : "#94dc58";
          const sd = (i - 47) * (i - 47) + (v - 10) * (v - 10);
          if (sd < 30) c = sd < 12 ? "#fff8c0" : "#ffcc34";
          put(X, y, C(c));
        }
      }
    });
    blit(still("front", front, 0));
    const on = Math.floor(f / 4) % 3 !== 2;
    part(() => { ell(35, 128, 6, 6, M(on ? "0c6c2c 18b44c 48f47c c0ffd0" : "082c18 105028 1c7438 3c9c58", null, 1)); }, "#1c5474");
    if (on) spark(33, 126, f % 12 < 4 ? 3 : 1, "#80ffa0");
    const gl = f / 48 * 260 - 20;
    part(() => {
      for (let k = 0; k < 8; k++) {
        const y = 100 + k, x = Math.round(gl - k);
        if (x > 30 && x < 130) for (let i = 0; i < 4; i++) put(x + i, y, C("#ffffff"));
      }
    }, 0);
    spark(123, top + 4, [0, 0, 1, 3, 5, 3, 1, 0][Math.floor(f / 3) % 8], "#8cd4e4");
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_polaroid_printer_dock_hi;
},
function(){
const street_milk_churn_stand_hi = (() => {
  // 道端に牛乳缶を並べて待つ木製の集荷台　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.34 + (bias || 0);
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rbox(x0, y0, w, h, r, m, bias, grad) {
    if (bias === undefined) bias = 0.58;
    if (grad === undefined) grad = 0.3;
    for (let y = Math.round(y0); y < y0 + h; y++) {
      for (let x = Math.round(x0); x < x0 + w; x++) {
        const qx = x < x0 + r ? x0 + r : x > x0 + w - 1 - r ? x0 + w - 1 - r : x;
        const qy = y < y0 + r ? y0 + r : y > y0 + h - 1 - r ? y0 + h - 1 - r : y;
        const nx = (x - qx) / (r + 0.3), ny = (y - qy) / (r + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        let t = bias + (-0.5 * nx - 0.62 * ny) * 0.4 + (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55) * grad;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, k = 1 - s;
      r.push([k * k * a[0] + 2 * k * s * b[0] + s * s * c[0], k * k * a[1] + 2 * k * s * b[1] + s * s * c[1]]);
    }
    return r;
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1, R = Math.max(r0, r1);
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b - R); y <= d + R; y++) {
      for (let x = Math.floor(a - R); x <= c + R; x++) {
        let best = 1.0001, nx = 0, ny = 0;
        for (let i = 0; i < n; i++) {
          const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
          let s = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = r0 + (r1 - r0) * (i + s) / n + 0.2;
          const k = (ex * ex + ey * ey) / (w * w);
          if (k < best) { best = k; nx = ex / w; ny = ey / w; }
        }
        if (best > 1) continue;
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - best)) + 0.4) / 1.34 + (bias || 0);
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  function gleam(pos, w, k) {
    const white = C("#ffffff"), ol = C(OL);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x, c = L.p[i];
        if (!c || c === ol) continue;
        const d = Math.abs(x + y * 0.55 - pos);
        if (d < w) L.p[i] = mix(c, white, d < w * 0.45 ? k : k * 0.5);
      }
    }
  }
  function wood(ang, freq, amp) {
    const ca = Math.cos(ang), sa = Math.sin(ang), k = amp || 1;
    return (x, y) => {
      const u = x * ca + y * sa, v = y * ca - x * sa;
      const w = v * freq + vn(u * 0.045, v * 0.12) * 5;
      const f = w - Math.floor(w);
      return ((f < 0.2 ? -0.13 : f < 0.34 ? 0.07 : 0) + vn(u * 0.18, v * 0.9) * 0.12) * k;
    };
  }
  function brush(ang, a) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return (x, y) => vn((x * ca + y * sa) * 0.04, (y * ca - x * sa) * 0.75) * a;
  }
  const tin = M("2c3454 525c80 848ea8 b4bccc dce2ec ffffff", brush(1.5708, 0.12), 1);
  const timber = M("3c1c08 6c3810 a46420 cc8c38 ecb860 fcdc94", wood(0.02, 0.2, 1));
  const timberV = M("2c1404 542c0c 844c18 ac7028 d09848", wood(1.55, 0.2, 1));
  const leaf = M("143818 24602c 3c8c3c 68b84c a4dc6c");
  const tag = M("a89870 d8c89c f8ecc8 fffae8");
  function deck() {
    part(() => {
      for (const x of [25, 130]) cap(x, 116, x, 143, 5, 5, timberV);
      cap(30, 118, 76, 142, 2.8, 2.8, timberV, -0.08);
      cap(128, 118, 88, 142, 2.8, 2.8, timberV, -0.08);
      for (const x of [72, 92]) cap(x, 118, x, 141, 4, 4, timberV, -0.05);
    });
    part(() => {
      poly([[20, 100], [144, 100], [153, 112], [11, 112]], timber, 0.76, 0.2);
      poly([[11, 112], [153, 112], [153, 122], [11, 122]], timber, 0.46, 0.3);
      for (let x = 34; x < 150; x += 24) line(x - (x - 82) * 0.1, 101, x, 111, "#6c3810");
      for (const x of [16, 40, 123, 148]) { dot(x, 117, 1.5, 1.5, "#3c1c08"); put(x - 1, 116, C("#fcdc94")); }
    });
    for (const x of [20, 134, 142]) part(() => {
      poly([[x - 6, 148], [x - 5, 136], [x - 1, 147]], leaf, 0.45);
      poly([[x - 3, 148], [x + 1, 132], [x + 3, 148]], leaf, 0.7);
      poly([[x + 1, 148], [x + 6, 138], [x + 5, 148]], leaf, 0.55);
    });
  }
  function churn(cx) {
    const body = (y, hw, bias) => {
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const u = (x - cx) / hw;
        let t = 0.62 - u * 0.34 - u * u * 0.22 + bias;
        if (u > -0.62 && u < -0.34) t += 0.26;
        if (u > 0.82) t += 0.12;
        put(x, y, shade(tin, t, x, y));
      }
    };
    part(() => {
      for (const s of [-1, 1]) tube(bez([cx + s * 15, 52], [cx + s * 33, 50], [cx + s * 23, 72], 10), 2.6, 2.6, tin, -0.05);
    });
    part(() => {
      for (let y = 63; y <= 108; y++) body(y, 25 - (y > 104 ? y - 104 : 0) * 0.6, 0);
      for (let y = 50; y < 63; y++) body(y, 14 + 11 * Math.sin((y - 50) / 13 * Math.PI / 2), 0.04);
      for (let y = 40; y < 50; y++) body(y, 14, -0.02);
      for (const y of [70, 99]) {
        line(cx - 26, y, cx + 26, y, "#dce2ec", 2);
        line(cx - 26, y + 2, cx + 26, y + 2, "#525c80");
      }
    });
    part(() => { ell(cx, 39, 18, 5, tin); ell(cx, 35, 13, 6, tin, 0, 0.05); cap(cx - 5, 27, cx + 5, 27, 2.6, 2.6, tin); line(cx, 28, cx, 31, "#848ea8", 3); });
  }
  function churns() {
    churn(52);
    churn(112);
    part(() => { rbox(101, 77, 22, 15, 2, tag, 0.7); line(104, 82, 119, 82, "#8c5424", 2); line(104, 87, 114, 87, "#8c5424"); }, "#525c80");
    part(() => { ell(52, 84, 8, 8, M("7c4808 bc7c10 f0b428 ffdc58 fff6b8", null, 1)); line(49, 84, 55, 84, "#7c4808"); line(52, 81, 52, 87, "#7c4808"); }, "#525c80");
  }
  function scene(f, t) {
    blit(still("deck", deck, 0));
    const g = f / 48 * 300 - 40;
    part(() => {
      blit(still("churns", churns, 0));
      if (g < 230) gleam(g, 8, 0.7);
    }, 0);
    const r = 7 + Math.round(Math.sin(TAU * t * 2) * 1.5);
    part(() => { ell(27, 31, 6, 6, M("e09010 ffc020 ffe45c fffac0")); }, "#c87408");
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + t * TAU / 8;
      line(27 + Math.cos(a) * 9, 31 + Math.sin(a) * 9, 27 + Math.cos(a) * (r + 5), 31 + Math.sin(a) * (r + 5), "#f0a418", 2);
    }
    spark(42, 66, f % 48 >= 8 && f % 48 < 20 ? [2, 3, 5, 6, 4, 2][(f - 8) >> 1] : 0, "#c8e0ff");
    spark(102, 57, f % 48 >= 26 && f % 48 < 38 ? [2, 3, 5, 6, 4, 2][(f - 26) >> 1] : 0, "#c8e0ff");
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_milk_churn_stand_hi;
},
function(){
const sci_double_cone_uphill_hi = (() => {
  // 下り坂を逆さに登るように見える二重円錐実験　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.34 + (bias || 0);
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  function wood(ang, freq, amp) {
    const ca = Math.cos(ang), sa = Math.sin(ang), k = amp || 1;
    return (x, y) => {
      const u = x * ca + y * sa, v = y * ca - x * sa;
      const w = v * freq + vn(u * 0.045, v * 0.12) * 5;
      const f = w - Math.floor(w);
      return ((f < 0.2 ? -0.13 : f < 0.34 ? 0.07 : 0) + vn(u * 0.18, v * 0.9) * 0.12) * k;
    };
  }
  function speck(a) { return (x, y) => { const h = hs(x, y); return h > 0.45 ? a : h < -0.45 ? -a : vn(x * 0.3, y * 0.3) * a * 0.6; }; }
  const rail = M("3c1c08 6c3810 a46420 cc8c38 ecb860 fcdc94", wood(-0.3, 0.3, 0.8), 1);
  const postW = M("2c1404 542c0c 844c18 ac7028 d09848 ecc47c", wood(1.55, 0.22, 1));
  const slate = M("1c1c34 30304c 484868 686890 9494b8", speck(0.06));
  const red = M("4c040c 880818 c41820 ec3c34 ff7c64 ffc8b8", null, 1);
  const APEX = [20, 124], BACK = [138, 54], FRONT = [148, 104];
  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  function rig() {
    part(() => {
      poly([[10, 128], [62, 108], [154, 126], [100, 149]], slate, 0.6, 0.3);
      poly([[10, 128], [100, 149], [100, 153], [10, 133]], slate, 0.3, 0.1);
      poly([[100, 149], [154, 126], [154, 131], [100, 153]], slate, 0.16, 0.1);
    });
    part(() => { cap(138, 56, 138, 122, 5, 5, postW); ell(138, 122, 8, 4, postW); });
    part(() => { cap(APEX[0], APEX[1], BACK[0], BACK[1], 4.5, 4.5, rail, -0.05); ell(BACK[0], BACK[1], 6.5, 6.5, rail); });
  }
  function nearRig() {
    part(() => { cap(148, 106, 148, 134, 5, 5, postW); ell(148, 134, 8, 4, postW); });
    part(() => { cap(APEX[0], APEX[1], FRONT[0], FRONT[1], 5, 5, rail); ell(FRONT[0], FRONT[1], 7, 7, rail); });
    part(() => { ell(APEX[0], APEX[1] + 1, 9, 7, rail); dot(APEX[0], APEX[1], 2, 2, "#3c1c08"); });
  }
  function scene(f, t) {
    const g = (1 - Math.cos(TAU * t)) / 2, k = 0.22 + g * 0.54;
    const b = lerp(APEX, BACK, k), fr = lerp(APEX, FRONT, k);
    const mid = [(b[0] + fr[0]) / 2, (b[1] + fr[1]) / 2 - 12];
    const ax = 0.27, ay = 0.963, half = 36;
    const tipB = [mid[0] - ax * half, mid[1] - ay * half], tipF = [mid[0] + ax * half, mid[1] + ay * half];
    const rim = [];
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU;
      rim.push([mid[0] + Math.cos(a) * 23 * ay + Math.sin(a) * 9 * ax, mid[1] - Math.cos(a) * 23 * ax + Math.sin(a) * 9 * ay]);
    }
    blit(still("rig", rig, 0));
    blit(still("near", nearRig, 0));
    const spin = g * TAU * 2.5;
    part(() => {
      for (let i = 0; i < 24; i++) {
        const p = rim[i], q = rim[(i + 1) % 24];
        const a = (i + 0.5) / 24 * TAU, stripe = Math.floor(((a + spin) % TAU) / (TAU / 8)) % 2;
        const light = 0.55 - Math.cos(a) * 0.3 - Math.sin(a) * 0.08 + (stripe ? 0.2 : -0.04);
        if (Math.sin(a) < 0.35) poly([tipB, p, q], red, light + 0.04, 0.1, 0);
      }
      for (let i = 0; i < 24; i++) {
        const p = rim[i], q = rim[(i + 1) % 24];
        const a = (i + 0.5) / 24 * TAU, stripe = Math.floor(((a + spin) % TAU) / (TAU / 8)) % 2;
        const light = 0.44 - Math.cos(a) * 0.3 - Math.sin(a) * 0.14 + (stripe ? 0.2 : -0.04);
        if (Math.sin(a) > -0.35) poly([p, q, tipF], red, light, 0.1, 0);
      }
    });
    for (let i = 0; i <= 12; i++) line(rim[i][0], rim[i][1], rim[i + 1][0], rim[i + 1][1], "#ffc8b8");
    for (const tip of [tipB, tipF]) part(() => { ell(tip[0], tip[1], 3.5, 3.5, M("5c3008 9a6414 d09a24 f4cc44 ffec90", null, 1)); });
    line(mid[0] - 12, mid[1] - 12, mid[0] - 7, mid[1] - 22, "#ffe0d8", 2);
    // 上り方向を示す光の粒
    for (let i = 0; i < 3; i++) {
      const p = (t * 2 + i / 3) % 1, q = lerp([72, 46], [112, 24], p);
      const c = p < 0.8 ? "#3c7cd8" : "#8cbcf0";
      line(q[0], q[1], q[0] - 7, q[1] - 1, c, 2);
      line(q[0], q[1], q[0] - 2, q[1] + 6, c, 2);
    }
    spark(tipB[0] + 12, tipB[1] + 6, [0, 1, 3, 4, 3, 1, 0, 0][Math.floor(f / 3) % 8], "#ffd0a0");
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_double_cone_uphill_hi;
}
]);
