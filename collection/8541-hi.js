window.pixelBatch("8541-hi",[
function(){
const terr_salt_evaporation_pans_hi = (() => {
  // 白と桃色に区切られた海辺の塩田段床　12fps・48コマ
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
  function grain(s, a) { return (x, y) => vn(x * s, y * s) * a + hs(x, y) * a * 0.35; }
  function speck(a) { return (x, y) => { const h = hs(x, y); return h > 0.45 ? a : h < -0.45 ? -a : vn(x * 0.3, y * 0.3) * a * 0.6; }; }
  const earth = M("2c140c 4c2814 744420 9c6430 c08c48 e0b46c", speck(0.16));
  const soil = M("1c0c08 3c1c10 5c3018 7c4824 9c6434", (x, y) => vn(x * 0.12, y * 0.45) * 0.4 + hs(x, y) * 0.12);
  const salt = M("8c9cc4 bcc8e4 e4ecf8 fcfcff ffffff", speck(0.1), 1);
  function P(u, v, z) { return [82 + (u - v) * 0.9, 60 + (u + v) * 0.45 - (z || 0)]; }
  function quad(u0, v0, u1, v1, z) { return [P(u0, v0, z), P(u1, v0, z), P(u1, v1, z), P(u0, v1, z)]; }
  const PANS = [
    [5, 5, 36, 36, "1c5478 2c7ca4 48a4c4 74c8d8 a8e4e8"],
    [40, 5, 71, 36, "a8546c d07c90 ecA0ac fcc4c8 ffe4e4"],
    [5, 40, 36, 71, "9ca8cc c4d0e8 e4ecf8 f8faff ffffff"],
    [40, 40, 71, 71, "24688c 3c94ac 60bcc4 94dcd8 ccf4ec"]
  ].map(p => [p[0], p[1], p[2], p[3], M(p[4].toLowerCase(), grain(0.09, 0.14))]);
  function tile() {
    part(() => {
      poly([P(0, 76), P(76, 76), P(76, 76, -18), P(0, 76, -18)], soil, 0.66, 0.2);
      poly([P(76, 76), P(76, 0), P(76, 0, -18), P(76, 76, -18)], soil, 0.38, 0.2);
      poly(quad(0, 0, 76, 76), earth, 0.68, 0.2, 0.2);
    });
    for (const [u0, v0, u1, v1, m] of PANS) {
      poly(quad(u0, v0, u1, v1), earth, 0.24, 0.05, 0);
      poly(quad(u0 + 2.5, v0 + 2.5, u1, v1), m, 0.56, 0.4, 0);
      const a = P(u0, v1), b = P(u1, v1), c = P(u1, v0);
      line(a[0], a[1], b[0], b[1], "#e0b46c");
      line(c[0], c[1], b[0], b[1], "#e0b46c");
      for (let i = 0; i < 9; i++) {
        const u = u0 + 3 + (i % 2) * 2 + i * 3.2, q = P(Math.min(u, u1 - 1), v0 + 3.5 + (i % 3));
        dot(q[0], q[1], 1.6, 1, "#ffffff");
      }
    }
  }
  function pile(u, v, r, h) {
    const c = P(u, v);
    part(() => {
      poly([[c[0] - r, c[1]], [c[0], c[1] - h], [c[0], c[1] + r * 0.5], [c[0] - r * 0.6, c[1] + r * 0.36]], salt, 0.78, 0.2, 0.1);
      poly([[c[0], c[1] - h], [c[0] + r, c[1]], [c[0] + r * 0.6, c[1] + r * 0.36], [c[0], c[1] + r * 0.5]], salt, 0.36, 0.2, 0.05);
    }, "#6c7cac");
    put(Math.round(c[0] - 1), Math.round(c[1] - h + 3), C("#ffffff"));
  }
  function scene(f, t) {
    blit(still("tile", tile, 0));
    for (let n = 0; n < 4; n++) {
      const [u0, v0, u1, v1] = PANS[n];
      for (let i = 0; i < 4; i++) {
        const p = (t * 2 + i * 0.25 + n * 0.1) % 1;
        const u = u0 + 6 + ((i * 7 + n * 3) % 19), v = v0 + 6 + p * (v1 - v0 - 10);
        const a = P(u, v), len = 3 + Math.sin(p * Math.PI) * 6;
        line(a[0] - len, a[1], a[0] + len, a[1], n === 2 ? "#a8b8e0" : "#e8fcff");
      }
    }
    pile(52, 58, 9, 11); pile(62, 50, 11, 15); pile(22, 56, 13, 17); pile(16, 66, 8, 9);
    // 塩かき棒
    const sl = Math.sin(TAU * t) * 6, head = P(56 + sl, 20), grip = P(66 + sl, -8, 24);
    part(() => {
      cap(head[0], head[1] - 2, grip[0], grip[1], 2, 2, M("6c3810 a46420 cc8c38 ecb860"));
      cap(head[0] - 9, head[1] - 4, head[0] + 8, head[1] + 4, 2.8, 2.8, M("4c2814 845020 b4782c e0b46c", wood(0.46, 0.3)));
    });
    const gl = [[62, 50, 15], [22, 56, 17], [20, 20, 2], [58, 14, 2], [52, 58, 11], [66, 62, 2]];
    for (let i = 0; i < 6; i++) {
      const c = P(gl[i][0], gl[i][1], gl[i][2]), ph = (f + i * 8) % 48;
      if (ph < 10) spark(c[0], c[1], [1, 2, 3, 4, 5, 4, 3, 2, 2, 1][ph], "#d0e8ff");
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
return terr_salt_evaporation_pans_hi;
},
function(){
const bg_submarine_kelp_ruin_hi = (() => {
  // 沈んだ古代神殿の石柱へ陽光が射す海底景　12fps・48コマ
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
  function speck(a) { return (x, y) => { const h = hs(x, y); return h > 0.45 ? a : h < -0.45 ? -a : vn(x * 0.3, y * 0.3) * a * 0.6; }; }
  const marble = M("2c4c50 4c7474 789c94 a8c4b4 d4e4d0 f4fcec", speck(0.09));
  const moss = M("0c3424 186038 2c8c44 58b450 98d868", speck(0.2));
  const sand = M("24463c 40685c 6c8c6c 9cac7c c8cc98 ece4b8", speck(0.14));
  const rock = M("0c2028 183840 2c5458 487470 6c9488", speck(0.12));
  const SEA = ["#052430", "#073440", "#094850", "#0c5c60", "#117470", "#1c8c80", "#34a890", "#64c8a8"];
  function clip(x, y) {
    const qx = x < 24 ? 24 : x > 139 ? 139 : x, qy = y < 26 ? 26 : y > 137 ? 137 : y;
    return (x - qx) * (x - qx) + (y - qy) * (y - qy) <= 144.5;
  }
  function sea() {
    part(() => {
      for (let y = 14; y <= 149; y++) for (let x = 12; x <= 151; x++) {
        if (!clip(x, y)) continue;
        const v = (1 - (y - 14) / 135) * 6 + (1 - Math.abs(x - 70) / 90) - 0.6 + BY[((y & 3) << 2) | (x & 3)] * 1.2;
        put(x, y, C(SEA[Math.max(0, Math.min(7, Math.round(v)))]));
      }
    });
    // 遠景の柱
    for (const [x, top, w] of [[64, 62, 9], [96, 74, 8]]) {
      for (let y = top; y < 128; y++) for (let i = 0; i < w; i++) put(x + i, y, C(i < 3 ? "#1c7c74" : i < 6 ? "#146c68" : "#0c5458"));
      for (let i = -3; i < w + 3; i++) { put(x + i, top, C("#34988c")); put(x + i, top + 1, C("#1c7c74")); put(x + i, top + 2, C("#146c68")); }
    }
  }
  function column(x, top, w, broken) {
    part(() => {
      for (let y = top; y <= 128; y++) for (let i = 0; i < w; i++) {
        if (broken && y < top + 9 && y - top < Math.abs((i % 8) - 4) * 2 + i * 0.3) continue;
        const u = i / (w - 1) * 2 - 1, flute = (i % 5);
        let t = 0.66 - u * 0.34 - u * u * 0.14 + (flute === 0 ? -0.2 : flute === 1 ? 0.1 : 0);
        if (y % 23 === 4) t -= 0.25;
        put(x + i, y, shade(marble, t, x + i, y));
      }
      if (!broken) {
        rbox(x - 5, top - 6, w + 10, 7, 2, marble, 0.66);
        rbox(x - 8, top - 12, w + 16, 7, 2, marble, 0.74);
        for (const s of [x - 3, x + w + 2]) { ell(s, top + 1, 4.5, 4.5, marble); put(s, top + 1, C("#2c4c50")); }
      }
      rbox(x - 4, 124, w + 8, 7, 2, marble, 0.56);
      rbox(x - 7, 130, w + 14, 7, 2, marble, 0.48);
    }, "#06262c");
    for (let i = 0; i < 26; i++) {
      const mx = x + Math.round((hs(i, x) + 0.5) * (w - 2));
      const my = (broken ? top + 12 : top - 11) + (i < 12 ? Math.round((hs(i, 7) + 0.5) * 5) : Math.round((hs(i, 9) + 0.5) * (120 - top)));
      ell(mx, my, 2 + (i % 3), 1.6 + (i % 2), moss);
    }
  }
  function ruin() {
    column(28, 48, 19);
    column(115, 66, 18, true);
    part(() => {
      const pts = [[12, 133], [40, 128], [70, 134], [100, 130], [128, 135], [151, 129], [151, 137], [150, 143], [145, 148], [139, 149], [24, 149], [17, 147], [13, 142], [12, 137]];
      poly(pts, sand, 0.58, 0.35, 0.2);
    }, "#06262c");
    part(() => { ell(96, 138, 13, 7, rock); ell(108, 141, 7, 5, rock); }, "#06262c");
    part(() => { cap(60, 141, 80, 137, 6, 6, marble, -0.08); ell(60, 141, 3.5, 6, marble, -0.2, 0.1); line(66, 135, 68, 145, "#4c7474"); line(73, 133, 75, 143, "#4c7474"); }, "#06262c");
  }
  function kelp(x, h, ph, t, m) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const k = i / 10;
      pts.push([x + Math.sin(TAU * t + k * 4 + ph) * 6 * k, 142 - h * k]);
    }
    part(() => {
      tube(pts, 2.2, 1, m);
      for (let i = 2; i <= 9; i++) {
        const s = i % 2 ? 1 : -1, p = pts[i];
        ell(p[0] + s * 4.5, p[1] - 2, 6, 2.6, m, -s * 0.7);
      }
    }, "#06262c");
  }
  function fish(x, y, flip, wag, m) {
    if (x < 28 || x > 140) return;
    part(() => {
      ell(x, y, 7, 4, m);
      poly([[x - flip * 5, y], [x - flip * 12, y - 4 + wag], [x - flip * 12, y + 4 + wag]], m, 0.5);
    }, "#06262c");
    put(Math.round(x + flip * 4), Math.round(y - 1), C("#06101c"));
    put(Math.round(x + flip * 3), Math.round(y - 2), C("#ffffff"));
  }
  function scene(f, t) {
    blit(still("sea", sea, OL));
    // 水面からの光条
    const beams = [[58, 6], [86, 10], [118, 5], [150, 8]].map(([pos, w]) => [pos + Math.sin(TAU * t + pos) * 3, w]);
    const lit = C("#e0fff0");
    for (let y = 16; y <= 134; y++) {
      const shift = y * 0.45 + Math.sin(TAU * t + y * 0.02) * 4, fade = 1 - (y - 16) / 140;
      for (const [pos, w] of beams) {
        for (let x = Math.max(14, Math.ceil(pos - shift - w)); x <= Math.min(149, pos - shift + w); x++) {
          const i = y * N + x, c = L.p[i];
          if (!c || ((x < 26 || x > 137) && !clip(x - 1, y - 1))) continue;
          const k = (1 - Math.abs(x + shift - pos) / w) * fade;
          if (k + BY[((y & 3) << 2) | (x & 3)] * 0.35 > 0.16) L.p[i] = mix(c, lit, k > 0.55 ? 0.34 : 0.18);
        }
      }
    }
    // 水面のゆらめき
    for (let x = 20; x < 144; x++) {
      const y = 18 + Math.round(Math.sin(x * 0.2 + TAU * t * 2) * 1.5 + Math.sin(x * 0.07 - TAU * t));
      put(x, y, C("#c8fce4"));
      if (Math.sin(x * 0.31 - TAU * t * 2) > 0.4) put(x, y + 3, C("#8ce4c8"));
    }
    blit(still("ruin", ruin, 0));
    kelp(24, 60, 0, t, moss); kelp(54, 36, 2, t, moss); kelp(136, 74, 4, t, moss); kelp(127, 40, 1, t, moss);
    const blue = M("1438a0 2468e0 40a4f8 8cdcff e0faff", null, 1);
    for (const [ph, y, dx] of [[0, 60, 0], [0, 72, -13], [0, 50, -17], [0.5, 96, 0], [0.5, 106, -15]]) {
      const p = (t + ph) % 1;
      fish(10 + p * 164 + dx, y + Math.sin(TAU * t * 2 + y) * 3, 1, Math.sin(TAU * t * 6 + y) * 1.5, blue);
    }
    for (let i = 0; i < 6; i++) {
      const p = (t + i / 6) % 1, x = 84 + (i % 3) * 8 + Math.sin(TAU * p * 2 + i) * 3, y = 130 - p * 106;
      const r = i % 2 ? 2 : 1.4;
      dot(x, y, r, r, "#a8ecdc");
      put(Math.round(x - 1), Math.round(y - 1), C("#ffffff"));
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
return bg_submarine_kelp_ruin_hi;
},
function(){
const sport_boxing_headgear_hi = (() => {
  // 額と頬をしっかり守る青いボクシング防具帽　12fps・48コマ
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
  function grain(s, a) { return (x, y) => vn(x * s, y * s) * a + hs(x, y) * a * 0.35; }
  function speck(a) { return (x, y) => { const h = hs(x, y); return h > 0.45 ? a : h < -0.45 ? -a : vn(x * 0.3, y * 0.3) * a * 0.6; }; }
  const leather = M("06103c 0c2070 1838a8 2860d8 4890f8 90c4ff e0f2ff", speck(0.035), 1);
  const inner = M("06040c 100c1c 1c182c 2c2844", grain(0.5, 0.1));
  const whiteP = M("8c90b0 bcc0d8 e4e6f2 ffffff", grain(0.5, 0.03), 1);
  const redP = M("7c0c14 c01c24 f04440 ff8c80", null, 1);
  const steel = M("30304c 646884 a4a8c0 e4e8f4", null, 1);
  function stitch(pts, c) {
    for (let i = 0; i < pts.length - 1; i += 2) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c);
  }
  function helmet() {
    part(() => {
      ell(82, 76, 57, 56, leather, 0, -0.03);
      rbox(30, 74, 104, 52, 22, leather, 0.46);
    });
    part(() => {
      const pts = [[55, 74], [62, 66], [82, 63], [102, 66], [109, 74], [108, 112], [96, 128], [68, 128], [56, 112]];
      poly(pts, inner, 0.45, -0.4, -0.2);
    });
    // 耳当て
    for (const s of [-1, 1]) {
      part(() => { ell(82 + s * 49, 90, 15, 21, leather, 0, 0.02); });
      part(() => { ell(82 + s * 50, 90, 8, 11, leather, 0, -0.18); ell(82 + s * 50, 90, 4, 6, inner); for (let k = -1; k < 2; k++) dot(82 + s * 56, 90 + k * 9, 1, 1, "#90c4ff"); }, "#06103c");
    }
    // 頬パッド
    for (const s of [-1, 1]) {
      part(() => {
        tube(bez([82 + s * 39, 83], [82 + s * 38, 124], [82 + s * 15, 128], 14), 12, 9.5, leather, s < 0 ? 0.04 : -0.06);
      });
      stitch(bez([82 + s * 39, 85], [82 + s * 38, 123], [82 + s * 16, 127], 28), "#90c4ff");
    }
    // あご当てとベルト
    part(() => { rbox(68, 126, 28, 15, 7, leather, 0.55); stitch(bez([72, 134], [82, 138], [93, 134], 12), "#90c4ff"); });
    part(() => { rbox(75, 140, 14, 7, 2, steel, 0.66); line(79, 143, 84, 143, "#30304c", 2); });
    // 額パッド
    part(() => {
      const pts = bez([34, 56], [82, 33], [130, 56], 16).concat(bez([121, 76], [82, 59], [43, 76], 16));
      poly(pts, leather, 0.62, 0.45, 0.22);
    });
    stitch(bez([39, 57], [82, 38], [125, 57], 30), "#90c4ff");
    stitch(bez([47, 71], [82, 58], [117, 71], 26), "#90c4ff");
    part(() => { rbox(66, 45, 32, 19, 5, whiteP, 0.64); ell(82, 54, 5.5, 5.5, redP); }, "#06103c");
    // 頭頂の編み上げ
    for (let i = 0; i < 4; i++) {
      const y = 23 + i * 5;
      line(77, y, 87, y + 4, "#e4e6f2", 2);
      line(87, y, 77, y + 4, "#bcc0d8", 2);
      for (const x of [75, 89]) dot(x, y, 1.5, 1.5, "#06103c");
    }
    path(bez([68, 25], [52, 30], [38, 46], 10), "#06103c", 2);
    path(bez([96, 25], [112, 30], [126, 46], 10), "#06103c", 2);
  }
  function scene(f, t) {
    const hop = Math.abs(Math.sin(TAU * t * 2)) * 4;
    const rx = 40 - hop * 2;
    for (let y = 148; y <= 155; y++) for (let x = 36; x <= 128; x++) {
      const u = (x - 82) / rx, v = (y - 151.5) / 4;
      if (u * u + v * v <= 1 && ((x + y) & 1)) put(x, y, C("#5c6488"));
    }
    const g = f / 48 * 310 - 40;
    part(() => {
      blit(still("helmet", helmet, 0), 0, -hop);
      if (g < 240) gleam(g, 8, 0.6);
    }, 0);
    spark(46, 42 - hop, f % 48 >= 6 && f % 48 < 18 ? [2, 3, 5, 6, 4, 2][(f % 48 - 6) >> 1] : 0, "#c8e4ff");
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
return sport_boxing_headgear_hi;
},
function(){
const cloth_conical_non_la_hi = (() => {
  // ヤシ葉を美しく編んだベトナムの円錐笠　12fps・48コマ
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
  const straw = M("6c4410 9c6c1c c89830 e8c050 f8da74 ffee9c fffacc", grain(0.6, 0.07), 1);
  const under = M("3c2008 603810 845418 a87428", grain(0.6, 0.1));
  const ribbon = M("5c0410 940c1c cc1c2c f04844 ff9080", brush(1.5708, 0.2), 1);
  function cone(sw, rock) {
    const ax = 82 + sw, ay = 22, bx = 82, by = 92, rx = 68, ry = 19;
    const rimY = (u) => by + u * rock + ry * Math.sqrt(Math.max(0, 1 - u * u));
    part(() => {
      ell(bx, by, rx, ry, under, Math.atan(rock / rx), -0.05);
      for (let i = 1; i < 14; i++) {
        const a = i / 14 * Math.PI;
        line(bx + sw * 0.3, by - 8, bx - Math.cos(a) * (rx - 3), by - Math.cos(a) * rock + Math.sin(a) * (ry - 2), "#3c2008");
      }
    });
    part(() => {
      const pts = [[ax, ay], [bx + rx, by + rock]];
      for (let i = 1; i < 24; i++) {
        const u = Math.cos(i / 24 * Math.PI);
        pts.push([bx + u * rx, by + u * rock + Math.sin(i / 24 * Math.PI) * 8]);
      }
      pts.push([bx - rx, by - rock]);
      for (let y = ay - 1; y <= by + 14; y++) for (let x = bx - rx; x <= bx + rx; x++) {
        const k = (y - ay) / (by - ay);
        if (k < 0) continue;
        let u = 0, v = k;
        // 円錐面上の座標を逆算
        for (let n = 0; n < 3; n++) {
          u = (x - ax - (bx - ax) * v) / (rx * v + 0.01);
          const cu = u < -1 ? -1 : u > 1 ? 1 : u;
          v = (y - ay) / (by + cu * rock + Math.sqrt(1 - cu * cu) * 8 - ay);
        }
        if (v > 1.005 || Math.abs(u) > 1.02) continue;
        const ang = Math.asin(u < -1 ? -1 : u > 1 ? 1 : u);
        let tone = 0.66 - u * 0.3 - u * u * 0.12 + Math.max(0, 1 - Math.abs(u + 0.4) * 3) * 0.14;
        const rib = ((ang * 11) % 1 + 1) % 1, ring = (v * 13) % 1;
        if (rib < 0.13) tone -= 0.16;
        else if (rib < 0.28) tone += 0.07;
        if (ring < 0.16 && v > 0.1) tone -= 0.17 - ((x >> 1) % 2) * 0.2;
        put(x, y, shade(straw, tone, x, y));
      }
    });
    part(() => {
      const pts = [];
      for (let i = 0; i <= 28; i++) {
        const u = -Math.cos(i / 28 * Math.PI);
        pts.push([bx + u * rx, by + u * rock + Math.sqrt(1 - u * u) * 8]);
      }
      tube(pts, 2.2, 2.2, straw, -0.08);
    }, "#5c380c");
    part(() => { ell(ax, ay + 2, 4.5, 4, straw, 0, -0.1); });
  }
  function scene(f, t) {
    const s = Math.sin(TAU * t), rock = Math.round(s * 4), sw = Math.round(s * 3);
    const flut = Math.sin(TAU * t * 2) * 6;
    blit(still("cone" + sw + "_" + rock, () => cone(sw, rock), 0));
    const knot = [82 + flut * 0.5, 128];
    part(() => {
      tube(bez([37, 101 - rock], [44, 126], knot, 14), 3, 3, ribbon);
      tube(bez([127, 101 + rock], [120, 126], knot, 14), 3, 3, ribbon, -0.08);
    });
    part(() => {
      tube(bez(knot, [70 + flut, 136], [66 + flut * 1.6, 151], 10), 3.6, 4.6, ribbon);
      tube(bez(knot, [94 + flut, 134], [98 + flut * 1.3, 148], 10), 3.6, 4.6, ribbon, -0.08);
    });
    part(() => {
      ell(knot[0] - 9, knot[1] - 1, 10, 6, ribbon, 0.35);
      ell(knot[0] + 9, knot[1] - 1, 10, 6, ribbon, -0.35, -0.08);
      ell(knot[0], knot[1], 5, 5, ribbon, 0, 0.06);
    });
    for (let i = 0; i < 2; i++) {
      const p = (t + i * 0.5) % 1;
      if (p < 0.7) { const x = 112 + p * 26, y = 30 + i * 16; path(bez([x, y], [x + 7, y - 4], [x + 13, y], 8), "#6c9cd0", 2); }
    }
    spark(66 + sw, 56, [0, 0, 1, 3, 5, 3, 1, 0][Math.floor(f / 3) % 8], "#fff2a8");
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
return cloth_conical_non_la_hi;
},
function(){
const drink_japanese_yuzu_shochu_pot_hi = (() => {
  // 黒ぢょかから注ぐ南九州の温かな焼酎杯　12fps・48コマ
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
  const kuro = M("040308 0e0c16 1c1a2a 302e44 504c6c 8884a8 dcdcf8", grain(0.4, 0.07), 1);
  const bamboo = M("4c2c08 7c5010 ac7c20 d4a83c f0d068 fff0a8", (x, y) => ((x + y) % 5 === 0 ? -0.18 : 0) + vn(x * 0.3, y * 0.3) * 0.1, 1);
  const chinaW = M("6c7498 a0a8c4 d0d6e8 f0f4fc ffffff", null, 1);
  const yuzu = M("7c5004 b88408 e8b814 fcdc30 fff074 fffcc8", speck(0.13), 1);
  const trayW = M("240c04 481c08 743410 9c5020 c47834", wood(0.03, 0.26, 1));
  const leafY = M("0c3818 1c6428 34943c 68c450", null, 1);
  function set() {
    part(() => {
      poly([[19, 126], [145, 126], [151, 141], [13, 141]], trayW, 0.62, 0.3);
      poly([[13, 141], [151, 141], [149, 150], [15, 150]], trayW, 0.34, 0.3);
    });
    // 注ぎ口
    part(() => { tube(bez([99, 110], [122, 106], [134, 79], 12), 10, 5, kuro); ell(134, 79, 6, 3.4, kuro, 0.5, 0.1); });
    part(() => {
      tube(bez([28, 100], [16, 36], [68, 44], 16), 3.4, 3.4, bamboo);
      tube(bez([68, 44], [112, 40], [100, 96], 16), 3.4, 3.4, bamboo);
    });
    part(() => {
      for (const x of [36, 64, 92]) rbox(x - 4, 128, 10, 9, 3, kuro, 0.4);
      ell(64, 108, 49, 27, kuro);
    });
    path(bez([17, 108], [64, 124], [111, 108], 24), "#504c6c");
    path(bez([22, 114], [64, 130], [106, 114], 24), "#1c1a2a");
    part(() => { ell(64, 86, 31, 10, kuro, 0, 0.04); ell(64, 82, 24, 8, kuro, 0, 0.1); });
    part(() => { ell(64, 72, 8, 6, kuro, 0, 0.1); });
    path(bez([28, 104], [30, 92], [44, 88], 10), "#dcdcf8", 2);
    for (const x of [27, 101]) part(() => { ell(x, 96, 5, 6, kuro, 0, 0.1); });
    part(() => { for (let i = 0; i < 7; i++) line(58 + i * 4, 37 + Math.abs(i - 3) * 0.6, 56 + i * 4, 48 + Math.abs(i - 3) * 0.4, i % 2 ? "#7c5010" : "#f0d068", 2); }, "#4c2c08");
  }
  function choko() {
    part(() => {
      ell(122, 141, 12, 4, chinaW, 0, -0.1);
      poly([[102, 118], [142, 118], [137, 134], [129, 141], [115, 141], [107, 134]], chinaW, 0.6, 0.6);
      ell(122, 118, 20, 6.5, chinaW, 0, 0.1);
      ell(122, 118, 17, 4.6, M("8cacc4 b8d4e4 dcf0f8 ffffff"), 0, -0.1);
    });
    path(bez([104, 124], [122, 131], [140, 124], 16), "#2448a8", 2);
    path(bez([106, 130], [122, 136], [138, 130], 16), "#5480d8");
  }
  function fruit() {
    part(() => { ell(28, 135, 16, 14, yuzu); dot(30, 122, 3, 2, "#8c6c10"); });
    part(() => { ell(39, 121, 9, 4.5, leafY, -0.45); line(33, 124, 45, 118, "#1c6428"); });
  }
  function scene(f, t) {
    blit(still("set", set, 0));
    blit(still("choko", choko, 0));
    blit(still("fruit", fruit, 0));
    for (const [x, y, h, ph, w] of [[60, 34, 24, 0, 2], [73, 36, 17, 0.5, 2], [137, 70, 34, 0.25, 2], [122, 108, 20, 0.7, 1]]) {
      for (let i = 0; i < h; i++) {
        const k = i / h, p = (k - t * 2 + ph + 4) % 1;
        if (p > 0.72) continue;
        const X = Math.round(x + Math.sin(k * 7 - TAU * t * 2 + ph * 6) * 4 * (0.4 + k)), Y = y - i;
        put(X, Y, C("#8c94b8"));
        if (w > 1 && k < 0.7) put(X + 1, Y, C("#c4cce4"));
      }
    }
    const gx = Math.round(Math.sin(TAU * t) * 5);
    line(114 + gx, 118, 120 + gx, 117, "#ffffff", 2);
    spark(36 + gx, 96, f % 24 < 12 ? [0, 1, 3, 4, 3, 1][f % 12 >> 1] : 0, "#c8c8ff");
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
return drink_japanese_yuzu_shochu_pot_hi;
},
function(){
const toy_wooden_hammer_ball_bench_hi = (() => {
  // 上から玉を叩き落とす木製の玉落とし台　12fps・48コマ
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
  const beech = M("5c2c0c 8c4c18 bc7830 dca04c f4c878 ffe8ac", wood(0.02, 0.22, 0.8), 1);
  const beechS = M("5c2c0c 8c4c18 bc7830 dca04c f4c878", wood(1.55, 0.2, 0.8));
  const cavity = M("140804 2c1408 48240c 683810");
  const rb = M("5c0410 a0101c e02c2c ff6450 ffb4a0 ffffff", null, 1);
  const bb = M("0c1c64 1838b0 2c6cec 54a8ff b4e0ff ffffff", null, 1);
  const yb = M("7c4c00 bc8400 f4bc10 ffdc40 fff4a0 ffffff", null, 1);
  const headW = M("4c080c 841418 bc2c24 e45438 ff9470", wood(0.6, 0.25, 0.6), 1);
  function bench() {
    part(() => {
      poly([[124, 90], [140, 76], [140, 133], [124, 150]], beechS, 0.32, 0.25);
      poly([[10, 90], [27, 76], [140, 76], [124, 90]], beech, 0.82, 0.14);
      for (const x of [40, 70, 100]) { ell(x, 83, 13, 5, cavity); line(x - 8, 88, x + 8, 88, "#ffe8ac"); }
    });
    part(() => {
      rbox(10, 90, 115, 61, 3, beech, 0.6);
      rbox(22, 101, 91, 40, 4, cavity, 0.4);
      poly([[22, 112], [113, 132], [113, 139], [22, 119]], beech, 0.66, 0.2);
      poly([[22, 133], [113, 133], [113, 140], [22, 140]], beechS, 0.45, 0.2);
      for (const x of [16, 118]) for (const y of [96, 145]) { dot(x, y, 2.5, 2.5, "#5c2c0c"); put(x - 1, y - 1, C("#ffe8ac")); }
    });
  }
  function ball(x, y, m, rot) {
    part(() => {
      ell(x, y, 12, 12, m);
      dot(x - 4, y - 5, 2.5, 2, "#ffffff");
      if (rot !== undefined) dot(x + Math.cos(rot) * 7, y + Math.sin(rot) * 7, 2, 2, "#ffb4a0");
    });
  }
  function scene(f, t) {
    const sink = f >= 12 && f < 20 ? (f - 12) / 8 : 0;
    blit(still("bench", bench, 0));
    ball(70, 73, bb);
    ball(100, 73, yb);
    if (f < 12) ball(40, 73, rb);
    else if (f < 20) {
      ball(40, 73 + sink * 18, rb);
      part(() => { poly([[27, 83], [33, 87], [40, 88], [47, 87], [53, 83], [56, 90], [56, 94], [24, 94], [24, 90]], beech, 0.6, 0.2); }, 0);
      path(bez([27, 83], [40, 93], [53, 83], 12), "#5c2c0c");
    } else if (f < 23) ball(40, 112, rb);
    else if (f < 34) {
      const k = (f - 23) / 10, x = 40 + k * 103;
      ball(x, Math.min(137, 114 + k * 25) - (k > 0.8 ? Math.sin((k - 0.8) * 5 * Math.PI) * 4 : 0), rb, k * 9);
      line(x - 18, 128 + k * 8, x - 14, 129 + k * 8, "#ffe8ac", 2);
    } else {
      const k = Math.min(1, (f - 34) / 13), a = 1 - k;
      const x = a * a * 143 + 2 * a * k * 92 + k * k * 40, y = a * a * 137 + 2 * a * k * 2 + k * k * 73;
      ball(x, y, rb, -k * 8);
    }
    if (f >= 22 && f < 25) spark(26, 128, 4, "#ffe8ac");
    // 木づち
    let a;
    if (f < 6) a = -0.15 - f / 6 * 0.45;
    else if (f < 9) a = -0.6;
    else if (f < 12) a = -0.6 - (f - 8) / 4 * 0.95;
    else if (f < 16) a = -1.55 + (f - 12) * 0.05;
    else if (f < 30) a = -1.35 + (f - 16) / 14 * 1.2;
    else a = -0.15;
    const px0 = 98, py0 = 30, len = 56;
    const dir = [Math.cos(Math.PI + a * 0.82), Math.sin(Math.PI + a * 0.82)];
    const hx = px0 + dir[0] * len, hy = py0 + dir[1] * len;
    const gx = px0 - dir[0] * 34, gy = py0 - dir[1] * 6;
    part(() => { cap(hx, hy, gx, gy, 4.5, 5, beech); ell(gx, gy, 6, 6, beech); });
    const nx = -dir[1], ny = dir[0];
    part(() => {
      cap(hx - nx * 12, hy - ny * 12, hx + nx * 12, hy + ny * 12, 10, 10, headW);
      for (const s of [-10, 10]) { ell(hx + nx * s, hy + ny * s, 3, 10.5, beech, Math.atan2(ny, nx)); }
    });
    if (f >= 11 && f < 15) {
      spark(22, 62, 6 - (f - 11), "#ffe45c");
      spark(60, 56, 5 - (f - 11), "#ffe45c");
      line(24, 72, 16, 68, "#f0a020", 2);
      line(56, 68, 62, 63, "#f0a020", 2);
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
return toy_wooden_hammer_ball_bench_hi;
},
function(){
const deco_brass_dragonfly_hook_hi = (() => {
  // 羽を広げた真鍮のトンボ形壁掛け飾り　12fps・48コマ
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
  function speck(a) { return (x, y) => { const h = hs(x, y); return h > 0.45 ? a : h < -0.45 ? -a : vn(x * 0.3, y * 0.3) * a * 0.6; }; }
  const brass = M("3c1c04 6c4008 a47014 d4a428 f4d050 ffec90 fffbe0", speck(0.07), 1);
  const pane = M("4c8c94 74b4b0 a0d8cc ccf0e0 f0fff4", (x, y) => vn(x * 0.06 + y * 0.02, y * 0.09) * 0.4, 1);
  const gem = M("04241c 0a5440 14906c 38d09c a0fcd4 ffffff", null, 1);
  function wing(side, upper, flap) {
    const root = [82 + side * 7, upper ? 56 : 68];
    const ang = upper ? -0.33 : 0.34, len = (upper ? 64 : 55) + flap, wid = upper ? 15 : 14;
    const at = (s, o) => {
      const x = Math.cos(ang) * s - Math.sin(ang) * o, y = Math.sin(ang) * s + Math.cos(ang) * o;
      return [root[0] + side * x, root[1] + y];
    };
    const half = s => wid * Math.pow(Math.sin(Math.PI * Math.min(0.97, Math.pow(s / len, 1.35) * 0.95 + 0.03)), 0.7);
    const top = [], bot = [];
    for (let i = 0; i <= 16; i++) {
      const s = i / 16 * len;
      top.push(at(s, -half(s)));
      bot.push(at(s, half(s)));
    }
    const outline = top.concat(bot.slice().reverse());
    part(() => {
      poly(outline, pane, upper ? 0.66 : 0.54, 0.35, 0);
      const vein = (pts, r) => tube(pts, r, r * 0.7, brass);
      vein([at(0, 0), at(len * 0.35, -2), at(len * 0.65, -1), at(len * 0.93, 0)], 1.6);
      for (const k of [0.24, 0.45, 0.66, 0.82]) {
        vein([at(len * k - 6, 0), at(len * k, -half(len * k) * 0.55), at(len * k + 5, -half(len * k + 5))], 1);
        vein([at(len * k - 6, 0), at(len * k, half(len * k) * 0.55), at(len * k + 5, half(len * k + 5))], 1);
      }
      for (let i = 0; i < outline.length; i++) {
        const a = outline[i], b = outline[(i + 1) % outline.length];
        cap(a[0], a[1], b[0], b[1], 2.2, 2.2, brass, side < 0 ? 0.08 : -0.04);
      }
    }, "#2c1404");
  }
  function body() {
    // 先がくるんと丸まる尾（小物掛け）
    const tail = [[82, 76], [82, 96], [82, 112], [83, 124]];
    for (let i = 1; i <= 16; i++) {
      const a = Math.PI - i / 16 * Math.PI * 1.65;
      tail.push([96 + Math.cos(a) * 13, 129 + Math.sin(a) * 13]);
    }
    part(() => { tube(tail, 7.5, 3.6, brass); ell(tail[tail.length - 1][0], tail[tail.length - 1][1], 5, 5, brass); });
    for (let y = 86; y <= 121; y += 8) {
      path(bez([76, y], [82, y + 4], [89, y], 8), "#6c4008");
      path(bez([76, y + 2], [82, y + 6], [89, y + 2], 8), "#ffec90");
    }
    part(() => { ell(82, 63, 13, 18, brass); });
    part(() => { ell(82, 61, 6.5, 8, gem); });
    put(80, 57, C("#ffffff"));
    for (const s of [-1, 1]) part(() => {
      tube(bez([82 + s * 8, 72], [82 + s * 21, 78], [82 + s * 19, 89], 8), 2, 1.5, brass);
      tube(bez([82 + s * 5, 30], [82 + s * 9, 18], [82 + s * 18, 17], 8), 1.4, 1.2, brass);
      ell(82 + s * 18, 17, 3, 3, brass);
    });
    part(() => { ell(82, 40, 14, 11, brass); });
    for (const s of [-1, 1]) {
      part(() => { ell(82 + s * 11, 37, 10.5, 10.5, brass); ell(82 + s * 11, 37, 8, 8, gem); });
      dot(82 + s * 11 - 3, 34, 2, 2, "#ffffff");
    }
    part(() => { ell(82, 49, 4, 4, brass); line(80, 49, 84, 49, "#3c1c04"); });
  }
  function scene(f, t) {
    const flap = Math.round(Math.sin(TAU * t * 4) * 2);
    const g = f / 48 * 320 - 40;
    part(() => {
      for (const s of [-1, 1]) { wing(s, false, -flap); wing(s, true, flap); }
      blit(still("body", body, 0));
      if (g < 240) gleam(g, 7, 0.6);
    }, 0);
    spark(30, 36, f % 48 >= 10 && f % 48 < 22 ? [2, 3, 5, 6, 4, 2][(f % 48 - 10) >> 1] : 0, "#ffec90");
    spark(132, 78, f % 48 >= 30 && f % 48 < 42 ? [2, 3, 5, 6, 4, 2][(f % 48 - 30) >> 1] : 0, "#a0fcd4");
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
return deco_brass_dragonfly_hook_hi;
},
function(){
const mat_stibnite_silver_blades_hi = (() => {
  // 銀灰色の鋭い剣結晶が放射する輝安鉱塊　12fps・48コマ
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
  function speck(a) { return (x, y) => { const h = hs(x, y); return h > 0.45 ? a : h < -0.45 ? -a : vn(x * 0.3, y * 0.3) * a * 0.6; }; }
  function brush(ang, a) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return (x, y) => vn((x * ca + y * sa) * 0.04, (y * ca - x * sa) * 0.75) * a;
  }
  const lit = M("4c5474 707c9c 98a4c0 c4d0e4 eaf2ff ffffff", brush(1.45, 0.16), 1);
  const mid = M("2c3048 464e6c 646e90 8892b0 b0bcd4 dce6f8", brush(1.45, 0.2), 1);
  const dk = M("0e0e1c 1c1e32 30344c 484e6a 68708c", brush(1.45, 0.18), 1);
  const rockA = M("140c10 2a1e22 463438 685054 8c7270 b09890", speck(0.2));
  const BASE = [82, 128];
  function blade(tx, ty, bx, by, w) {
    const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    let nx = -uy, ny = ux;
    if (nx < 0) { nx = -nx; ny = -ny; }
    const at = (s, o) => [bx + ux * s + nx * o, by + uy * s + ny * o];
    part(() => {
      const nk = len - w * 1.7;
      poly([at(0, -w), at(nk, -w), at(len, 0), at(nk - 2, -w * 0.3), at(0, -w * 0.3)], lit, 0.68, 0.45, 0.1);
      poly([at(0, -w * 0.3), at(nk - 2, -w * 0.3), at(len, 0), at(nk + 3, w * 0.4), at(0, w * 0.4)], mid, 0.6, 0.55, 0.05);
      poly([at(0, w * 0.4), at(nk + 3, w * 0.4), at(len, 0), at(nk, w), at(0, w)], dk, 0.55, 0.4, 0.05);
      const a = at(4, -w * 0.3), b = at(nk - 2, -w * 0.3), c = at(nk * 0.3, w * 0.1), d = at(nk * 0.82, w * 0.1);
      line(a[0], a[1], b[0], b[1], "#ffffff");
      line(c[0], c[1], d[0], d[1], "#464e6c");
      for (let i = 1; i < 4; i++) {
        const p = at(nk * (i * 0.24), -w), q = at(nk * (i * 0.24) + 3, -w * 0.3);
        line(p[0], p[1], q[0], q[1], "#98a4c0");
      }
    }, "#10101c");
  }
  function crystals() {
    blade(56, 30, 74, 122, 6.5);
    blade(108, 36, 90, 122, 6.5);
    blade(82, 14, 82, 126, 9.5);
    blade(26, 52, 72, 128, 7);
    blade(140, 58, 92, 128, 7.5);
    blade(98, 24, 86, 130, 7);
    blade(46, 56, 76, 132, 7.5);
    blade(14, 92, 66, 134, 6.5);
    blade(152, 96, 98, 134, 6);
    blade(116, 72, 92, 134, 6.5);
    blade(62, 80, 78, 136, 5.5);
  }
  function rocks() {
    part(() => {
      poly([[20, 142], [30, 126], [50, 122], [64, 132], [84, 126], [104, 133], [118, 121], [136, 126], [147, 141], [132, 150], [92, 153], [46, 151]], rockA, 0.46, 0.5, 0.2);
    });
    for (const [pts, b] of [
      [[[26, 140], [38, 127], [55, 131], [50, 147], [36, 147]], 0.6],
      [[[54, 138], [68, 131], [84, 139], [78, 151], [60, 149]], 0.5],
      [[[82, 141], [98, 132], [112, 140], [104, 151], [88, 151]], 0.42],
      [[[108, 136], [122, 126], [141, 138], [128, 148], [114, 147]], 0.34]
    ]) part(() => {
      poly(pts, rockA, b, 0.5, 0.22);
      line(pts[1][0], pts[1][1] + 2, pts[3][0] - 4, pts[3][1] - 4, "#2a1e22");
    });
    for (const [x, y] of [[44, 134], [96, 142], [125, 134], [70, 144]]) { poly([[x - 4, y], [x, y - 6], [x + 4, y], [x, y + 3]], mid, 0.7, 0.5); }
  }
  function scene(f, t) {
    const g = f / 48 * 330 - 40;
    part(() => {
      blit(still("crystals", crystals, 0));
      if (g < 250) gleam(g, 10, 0.72);
    }, 0);
    blit(still("rocks", rocks, 0));
    const tips = [[82, 16], [27, 53], [139, 59], [98, 26], [47, 57], [108, 38]];
    for (let i = 0; i < 6; i++) {
      const ph = (f + i * 8) % 48;
      if (ph < 10) spark(tips[i][0], tips[i][1], [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][ph], "#c0d0ff");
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
return mat_stibnite_silver_blades_hi;
},
function(){
const inst_chinese_guqin_seven_hi = (() => {
  // 七本の絹弦が張られた漆黒の古琴グチン　12fps・48コマ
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
  function fur(ang, a) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return (x, y) => {
      const u = x * ca + y * sa, v = y * ca - x * sa;
      return vn(u * 0.2, v * 0.85) * a + vn(u * 0.07, v * 0.2) * a * 0.5;
    };
  }
  const urushi = M("040206 0c0810 18121e 282030 443850 74668c b8acd0", wood(-0.5, 0.2, 0.55), 1);
  const nacre = M("7c8cc4 a8d0e8 d8f4f0 ffffff ffe8f8", speck(0.2), 1);
  const boneG = M("7c6444 b49c70 e4d0a4 fcf0d0", null, 1);
  const tass = M("5c0410 940c1c cc1c2c f45448 ffa090", fur(1.57, 0.4), 1);
  const CA = Math.cos(-0.5), SA = Math.sin(-0.5);
  function P(u, v) { return [83 + u * CA - v * SA, 81 + u * SA + v * CA]; }
  const HALF = [[-70, 17], [-62, 21], [-42, 21], [-34, 18], [-26, 20], [-6, 20], [34, 17], [46, 14], [54, 18], [68, 19], [73, 15]];
  function outline(grow, dy) {
    const top = HALF.map(([u, w]) => P(u, -w - grow)), bot = HALF.slice().reverse().map(([u, w]) => P(u, w + grow));
    return top.concat(bot).map(p => [p[0], p[1] + dy]);
  }
  function bodyQ() {
    part(() => {
      poly(outline(0, 11), urushi, 0.14, 0.2, 0);
      poly(outline(0, 8), urushi, 0.3, 0.3, 0);
      poly(outline(0, 0), urushi, 0.44, 0.45, 0.24);
    });
    // 岳山と龍齦
    for (const u of [-61, 62]) part(() => {
      const a = P(u, -17), b = P(u, 17);
      cap(a[0], a[1] - 2, b[0], b[1] - 2, 2.8, 2.8, boneG);
    });
    // 十三の螺鈿の徽
    for (let i = 0; i < 13; i++) {
      const u = -50 + i * 8.3, p = P(u, -17), r = i === 6 ? 3.2 : (i === 0 || i === 12) ? 1.8 : 2.3;
      ell(p[0], p[1], r, r, nacre);
    }
    // 龍鱗の断紋
    for (let i = 0; i < 22; i++) {
      const u = -56 + (i * 31) % 112, p = P(u, 16.5 + (i % 3) - 1);
      line(p[0], p[1], p[0] + 2, p[1] + 1, "#74668c");
    }
  }
  function scene(f, t) {
    blit(still("body", bodyQ, 0));
    const active = Math.floor(f / 48 * 7 * 1) % 7;
    const prog = (f / 48 * 7) % 1;
    for (let i = 0; i < 7; i++) {
      const v = -11.5 + i * 4.3, on = i === active;
      const amp = on ? Math.sin(prog * Math.PI * 3.5) * (1 - prog) * 3 : 0;
      const pts = [];
      for (let k = 0; k <= 16; k++) {
        const u = -61 + k / 16 * 123, p = P(u, v + Math.sin(k / 16 * Math.PI) * amp);
        pts.push([p[0], p[1] - 3]);
      }
      path(pts, on ? "#fff4c0" : i < 3 ? "#d4b870" : "#c0c4dc");
      if (on && Math.abs(amp) > 0.6) {
        const ghost = [];
        for (let k = 0; k <= 16; k++) {
          const u = -61 + k / 16 * 123, p = P(u, v - Math.sin(k / 16 * Math.PI) * amp);
          ghost.push([p[0], p[1] - 3]);
        }
        path(ghost, "#a89460");
      }
    }
    const s = Math.sin(TAU * t) * 3;
    const root = P(-66, 15);
    part(() => {
      const x = root[0] - 4, y = root[1];
      tube(bez([root[0], y], [x - 3, y + 3], [x + s * 0.5, y + 9], 8), 1.6, 1.6, tass);
      ell(x + s * 0.5, y + 11, 4, 4, tass);
      poly([[x + s * 0.5 - 3, y + 13], [x + s * 0.5 + 3, y + 13], [x + s + 7, y + 29], [x + s - 7, y + 29]], tass, 0.55, 0.4);
      line(x + s * 0.5 - 4, y + 14, x + s * 0.5 + 4, y + 14, "#f4cc44", 2);
    });
    for (let i = 0; i < 2; i++) {
      const p = (t + i * 0.5) % 1;
      if (p < 0.05 || p > 0.9) continue;
      const x = 30 + i * 28 + Math.sin(TAU * p) * 6, y = 68 - p * 40 - i * 4;
      part(() => {
        dot(x, y, 4, 3, i ? "#7c5cd8" : "#3c7cd8");
        line(x + 3, y, x + 3, y - 13, i ? "#7c5cd8" : "#3c7cd8", 2);
        line(x + 4, y - 13, x + 9, y - 9, i ? "#a890f0" : "#70b0f8", 2);
      });
    }
    const hi = P(-50 + active * 16.6, -17);
    spark(hi[0], hi[1], [1, 2, 4, 5, 4, 2, 1][Math.min(6, Math.floor(prog * 7))], "#d8f4ff");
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
return inst_chinese_guqin_seven_hi;
},
function(){
const daily_copper_tamagoyaki_pan_hi = (() => {
  // 四角い赤銅の玉子焼き鍋と木柄　12fps・48コマ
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
  function speck(a) { return (x, y) => { const h = hs(x, y); return h > 0.45 ? a : h < -0.45 ? -a : vn(x * 0.3, y * 0.3) * a * 0.6; }; }
  function brush(ang, a) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return (x, y) => vn((x * ca + y * sa) * 0.04, (y * ca - x * sa) * 0.75) * a;
  }
  const copper = M("380e08 64200c 983c14 cc6024 ee8c40 ffb870 ffe4c0", speck(0.09), 1);
  const tinI = M("3c4460 606a88 8890ac b0b8d0 d8dff0 ffffff", brush(0.46, 0.18), 1);
  const hinoki = M("7c4c20 ac7838 d4a45c f0c880 fce4ac fff6d8", wood(-0.62, 0.3, 0.7), 1);
  const dkw = M("240c04 481c08 743410 a05420");
  const T = [[54, 57], [132, 90], [90, 122], [14, 89]];
  function mixP(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  function pan() {
    const down = p => [p[0], p[1] + 21];
    part(() => {
      poly([T[3], T[2], [90, 143], [16, 110]], copper, 0.62, 0.35, 0.1);
      poly([T[2], T[1], [130, 111], [90, 143]], copper, 0.38, 0.3, 0.05);
      poly(T, copper, 0.8, 0.3, 0.18);
    });
    const c = [71, 90];
    const inn = T.map(p => mixP(p, c, 0.11));
    const floor = inn.map(p => [p[0], p[1] + 11]);
    part(() => {
      poly(inn, tinI, 0.44, 0.1, 0);
      poly([inn[3], inn[0], floor[0], floor[3]], tinI, 0.3, 0.2, 0);
      poly([inn[0], inn[1], floor[1], floor[0]], tinI, 0.5, 0.3, 0);
      const bottom = [floor[0], mixP(floor[1], floor[0], 0.1), [inn[2][0], inn[2][1] - 2], floor[3]];
      poly([floor[0], [floor[1][0] - 12, floor[1][1] - 4], bottom[2], [floor[3][0] + 12, floor[3][1] - 4]], tinI, 0.72, 0.45, 0.14);
    }, "#64200c");
    for (let i = 0; i < 4; i++) line(T[i][0], T[i][1], T[(i + 1) % 4][0], T[(i + 1) % 4][1], i === 2 || i === 3 ? "#ffe4c0" : "#ffb870", 2);
    for (const k of [0.18, 0.5, 0.82]) {
      const a = mixP(T[3], T[2], k);
      dot(a[0], a[1] + 8, 2, 2, "#ffe4c0");
      put(Math.round(a[0]) + 1, Math.round(a[1]) + 9, C("#64200c"));
    }
  }
  function handle() {
    part(() => {
      poly([[104, 77], [116, 87], [113, 92], [102, 84]], copper, 0.6, 0.4);
      cap(110, 82, 120, 68, 6.5, 6.5, copper);
    });
    part(() => { cap(123, 64, 142, 37, 7.5, 9, hinoki); });
    part(() => { cap(119, 69, 125, 61, 8.2, 8.4, copper); line(116, 64, 127, 73, "#64200c"); });
    part(() => { ell(142, 37, 5, 3.4, hinoki, 0.66, 0.1); dot(142, 37, 1.6, 1.6, "#240c04"); });
  }
  function scene(f, t) {
    const g = f / 48 * 300 - 40;
    part(() => {
      blit(still("pan", pan, 0));
      blit(still("handle", handle, 0));
      if (g < 230) gleam(g, 8, 0.65);
    }, 0);
    for (const [x, y, ph] of [[50, 76, 0], [68, 80, 0.4], [84, 88, 0.7]]) {
      for (let i = 0; i < 40; i++) {
        const k = i / 40, p = (k * 1.5 - t * 3 + ph + 6) % 1;
        if (p > 0.55) continue;
        const X = Math.round(x + Math.sin(k * 8 - TAU * t * 2 + ph * 7) * 3.5 * (0.4 + k)), Y = y - i;
        put(X, Y, C("#a0a8c8"));
        if (k < 0.65) put(X + 1, Y, C("#d8e0f4"));
      }
    }
    spark(20, 90, f % 48 >= 12 && f % 48 < 24 ? [2, 3, 4, 5, 3, 2][(f % 48 - 12) >> 1] : 0, "#ffe4c0");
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
return daily_copper_tamagoyaki_pan_hi;
}
]);
